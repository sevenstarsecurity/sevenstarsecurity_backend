/* eslint-disable no-console */
/**
 * Data migration: Aiven PostgreSQL -> cPanel MySQL.
 *
 * Two modes:
 *
 *   1) Direct insert into MySQL (when DATABASE_URL is reachable):
 *        npm run migrate:data
 *
 *   2) Generate a MySQL import file (when MySQL is not reachable from here):
 *        npm run migrate:dump
 *      Produces: prisma/mysql-data-import.sql  (data only, FK-safe order)
 *      Combine with prisma/mysql-schema.sql (from `prisma migrate diff`) into
 *      mysql-full-import.sql and import via phpMyAdmin.
 *
 * Requirements:
 *   - DATABASE_URL points to the target MySQL database (schema must exist)
 *   - SOURCE_DATABASE_URL points to the source Aiven PostgreSQL database
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { Pool } from "pg";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const SOURCE_URL = process.env.SOURCE_DATABASE_URL;
const ADMIN_RESET_PASSWORD = "Admin@SevenStar2024!";
const DUMP_MODE = process.argv.includes("--dump");
const DUMP_FILE = "prisma/mysql-data-import.sql";

if (!SOURCE_URL) {
  console.error("❌ SOURCE_DATABASE_URL is not set in .env");
  process.exit(1);
}

const sourceUrl = new URL(SOURCE_URL);
const requiresSsl = Boolean(sourceUrl.searchParams.get("sslmode"));
sourceUrl.searchParams.delete("sslmode");

const sourcePool = new Pool({
  connectionString: sourceUrl.toString(),
  ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
});

const prisma = new PrismaClient();

// ── Table migration order (FK-safe: parents before children) ────────────────
const TABLES: { model: string; table: string }[] = [
  { model: "admin", table: "admins" },
  { model: "systemSetting", table: "system_settings" },
  { model: "backupConfig", table: "backup_configs" },
  { model: "socialMediaLink", table: "social_media_links" },
  { model: "newsletterSubscriber", table: "newsletter_subscribers" },
  { model: "client", table: "clients" },
  { model: "leadershipMember", table: "leadership_members" },
  { model: "vigilanceImage", table: "vigilance_images" },
  { model: "branch", table: "branches" },
  { model: "staff", table: "staff" },
  { model: "galleryImage", table: "gallery_images" },
  { model: "galleryVideo", table: "gallery_videos" },
  { model: "pdfDocument", table: "pdf_documents" },
  { model: "branchStaff", table: "branch_staff" },
  { model: "contactSubmission", table: "contact_submissions" },
  { model: "activityLog", table: "activity_logs" },
  { model: "loginHistory", table: "login_history" },
  { model: "securityEvent", table: "security_events" },
  { model: "healthCheck", table: "health_checks" },
  { model: "backupLog", table: "backup_logs" },
];

// Fields that PostgreSQL returns as strings but MySQL expects as integers/bigints.
const BIGINT_FIELDS = new Set(["sizeBytes"]);
// JSON columns in the schema.
const JSON_FIELDS = new Set(["oldData", "newData", "metadata"]);

function mysqlEscapeString(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\x00/g, "\\0");
}

function mysqlLiteral(key: string, value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") return String(value);
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return `'${value.toISOString().slice(0, 19).replace("T", " ")}'`;
  if (JSON_FIELDS.has(key) && typeof value === "object") {
    return `'${mysqlEscapeString(JSON.stringify(value))}'`;
  }
  if (typeof value === "object" && value !== null) {
    return `'${mysqlEscapeString(JSON.stringify(value))}'`;
  }
  if (BIGINT_FIELDS.has(key) && /^-?\d+$/.test(String(value))) return String(value);
  return `'${mysqlEscapeString(String(value))}'`;
}

function normalizeRow(row: Record<string, unknown>, table: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === null || value === undefined) {
      out[key] = null;
    } else if (BIGINT_FIELDS.has(key) && typeof value === "string" && /^-?\d+$/.test(value)) {
      out[key] = BigInt(value);
    } else if (value instanceof Date) {
      out[key] = value;
    } else if (typeof value === "boolean") {
      out[key] = value;
    } else if (typeof value === "object") {
      // Postgres json/jsonb columns are already parsed into plain objects by `pg`
      out[key] = value;
    } else {
      out[key] = value;
    }
  }
  return out;
}

function adminResetHash(): string {
  return bcrypt.hashSync(ADMIN_RESET_PASSWORD, 12);
}

async function migrateTableDirect(model: string, table: string): Promise<number> {
  const result = await sourcePool.query(`SELECT * FROM "${table}"`);
  const rows = result.rows;
  if (rows.length === 0) {
    console.log(`   - ${table}: 0 rows (skip)`);
    return 0;
  }
  const data = rows.map((r) => normalizeRow(r, table));
  const chunkSize = 500;
  let inserted = 0;
  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    const res = await (prisma as any)[model].createMany({
      data: chunk,
      skipDuplicates: true,
    });
    inserted += res.count;
  }
  console.log(`   - ${table}: ${inserted}/${rows.length} rows`);
  return inserted;
}

async function dumpTable(table: string, lines: string[]): Promise<number> {
  const result = await sourcePool.query(`SELECT * FROM "${table}"`);
  const rows = result.rows;
  if (rows.length === 0) return 0;

  const columns = Object.keys(rows[0]).map((c) => `\`${c}\``).join(", ");
  const valuesPerRow: string[] = [];
  for (const rawRow of rows) {
    const row = normalizeRow(rawRow, table);
    const values = Object.keys(rawRow).map((key) => mysqlLiteral(key, row[key]));
    valuesPerRow.push(`(${values.join(", ")})`);
  }

  // Batch 500 rows per INSERT to keep statements under the packet limit
  for (let i = 0; i < valuesPerRow.length; i += 500) {
    const batch = valuesPerRow.slice(i, i + 500);
    lines.push(`INSERT INTO \`${table}\` (${columns}) VALUES\n${batch.join(",\n")};`);
  }
  return rows.length;
}

async function main(): Promise<void> {
  console.log(DUMP_MODE ? "📦 Generating MySQL import file..." : "🚀 Starting Aiven PostgreSQL -> MySQL migration...\n");

  // 1. Source connectivity check
  try {
    await sourcePool.query("SELECT 1");
    console.log("✅ Source (PostgreSQL): connected");
  } catch (err) {
    console.error("❌ Source (PostgreSQL) connection failed:", (err as Error).message);
    process.exit(1);
  }

  const adminHash = adminResetHash();

  if (DUMP_MODE) {
    const lines: string[] = [];
    lines.push("-- Seven Star Backend — MySQL DATA import (generated by npm run migrate:dump)");
    lines.push("-- Import order is FK-safe. Run AFTER the Prisma schema has been created");
    lines.push("-- (see prisma/mysql-schema.sql or `npx prisma db push`).");
    lines.push("SET NAMES utf8mb4;");
    lines.push("SET FOREIGN_KEY_CHECKS = 0;");
    lines.push("");

    let total = 0;
    for (const { table } of TABLES) {
      try {
        const n = await dumpTable(table, lines);
        total += n;
        console.log(`   - ${table}: ${n} rows`);
      } catch (err) {
        console.error(`   ⚠️  ${table} failed (continuing):`, (err as Error).message);
      }
    }

    lines.push("");
    lines.push(`UPDATE \`admins\` SET \`passwordHash\` = '${mysqlEscapeString(adminHash)}';`);
    lines.push("SET FOREIGN_KEY_CHECKS = 1;");
    lines.push("");
    writeFileSync(DUMP_FILE, lines.join("\n"), "utf-8");
    console.log(`\n✅ Dump written to ${DUMP_FILE} (${total} total rows)`);
    console.log(`   Admin passwords reset to bcrypt hash of "${ADMIN_RESET_PASSWORD}"`);
    return;
  }

  // 2. Target connectivity check (direct mode)
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("✅ Target (MySQL): connected");
  } catch (err) {
    console.error("❌ Target (MySQL) connection failed:", (err as Error).message);
    console.error("   If MySQL is unreachable, use `npm run migrate:dump` instead.");
    process.exit(1);
  }

  // 3. Migrate each table
  for (const { model, table } of TABLES) {
    try {
      await migrateTableDirect(model, table);
    } catch (err) {
      console.error(`   ⚠️  ${table} failed (continuing):`, (err as Error).message);
    }
  }

  // 4. Reset admin passwords to bcrypt so login works with the bcrypt codebase
  console.log("\n🔑 Resetting admin passwords to bcrypt hash...");
  const adminReset = await prisma.admin.updateMany({
    data: { passwordHash: adminHash },
  });
  console.log(`✅ ${adminReset.count} admin password(s) reset to bcrypt (${ADMIN_RESET_PASSWORD})`);

  console.log("\n🎉 Migration complete.");
}

main()
  .catch((err) => {
    console.error("❌ Migration error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await sourcePool.end();
    await prisma.$disconnect();
  });