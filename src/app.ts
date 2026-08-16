import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { env } from "@/config/env";
import { expressErrorHandler } from "@/helpers/error-handler.helper";
import { runStartupChecks } from "@/config/startup-checks";

const app = express();

app.use(helmet());

const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(compression());
app.use(cookieParser(env.COOKIE_SECRET));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Seven Star Security Backend API",
    docs: "/api/docs/ui",
    health: "/api/health",
    version: "1.0.0",
  });
});

import { router as authRoutes } from "@/routes/auth.routes";
import { router as adminBranchRoutes } from "@/routes/admin/branches.routes";
import { router as adminBranchStaffRoutes } from "@/routes/admin/branch-staff.routes";
import { router as adminClientRoutes } from "@/routes/admin/clients.routes";
import { router as adminLeadershipRoutes } from "@/routes/admin/leadership.routes";
import { router as adminExecutiveRoutes } from "@/routes/admin/executive.routes";
import { router as adminVigilanceRoutes } from "@/routes/admin/vigilance.routes";
import { router as adminSocialRoutes } from "@/routes/admin/social-media.routes";
import { router as adminGalleryRoutes } from "@/routes/admin/gallery.routes";
import { router as adminContactRoutes } from "@/routes/admin/contact.routes";
import { router as adminNewsletterRoutes } from "@/routes/admin/newsletter.routes";
import { router as adminBackupRoutes } from "@/routes/admin/backup.routes";
import { router as adminStaffRoutes } from "@/routes/admin/staff.routes";
import { router as adminSettingsRoutes } from "@/routes/admin/settings.routes";
import { router as adminSecurityRoutes } from "@/routes/admin/security.routes";
import { router as adminSystemRoutes } from "@/routes/admin/system.routes";
import { router as adminDashboardRoutes } from "@/routes/admin/dashboard.routes";
import { router as publicBranchRoutes } from "@/routes/public/branches.routes";
import { router as publicBranchStaffRoutes } from "@/routes/public/branch-staff.routes";
import { router as publicClientRoutes } from "@/routes/public/clients.routes";
import { router as publicLeadershipRoutes } from "@/routes/public/leadership.routes";
import { router as publicExecutiveRoutes } from "@/routes/public/executive.routes";
import { router as publicVigilanceRoutes } from "@/routes/public/vigilance.routes";
import { router as publicGalleryRoutes } from "@/routes/public/gallery.routes";
import { router as publicContactRoutes } from "@/routes/public/contact.routes";
import { router as publicNewsletterRoutes } from "@/routes/public/newsletter.routes";
import { router as publicSocialRoutes } from "@/routes/public/social-media.routes";
import { router as publicStaffRoutes } from "@/routes/public/staff.routes";
import { router as adminPdfRoutes } from "@/routes/admin/pdf.routes";
import { router as publicPdfRoutes } from "@/routes/public/pdf.routes";
import { router as uploadRoutes } from "@/routes/upload.routes";
import { router as healthRoutes } from "@/routes/health.routes";
import { router as metricsRoutes } from "@/routes/metrics.routes";
import { router as docsRoutes } from "@/routes/docs.routes";
import { router as testRoutes } from "@/routes/test.routes";

app.use("/api/auth", authRoutes);
app.use("/api/admin/branches", adminBranchRoutes);
app.use("/api/admin/branch-staff", adminBranchStaffRoutes);
app.use("/api/admin/clients", adminClientRoutes);
app.use("/api/admin/staff", adminStaffRoutes);
app.use("/api/admin/leadership", adminLeadershipRoutes);
app.use("/api/admin/executive", adminExecutiveRoutes);
app.use("/api/admin/vigilance", adminVigilanceRoutes);
app.use("/api/admin/social-media", adminSocialRoutes);
app.use("/api/admin/pdfs", adminPdfRoutes);
app.use("/api/admin/gallery", adminGalleryRoutes);
app.use("/api/admin/contact", adminContactRoutes);
app.use("/api/admin/newsletter", adminNewsletterRoutes);
app.use("/api/admin/backups", adminBackupRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);
app.use("/api/admin/security", adminSecurityRoutes);
app.use("/api/admin/system", adminSystemRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/branches", publicBranchRoutes);
app.use("/api/branch-staff", publicBranchStaffRoutes);
app.use("/api/clients", publicClientRoutes);
app.use("/api/staff", publicStaffRoutes);
app.use("/api/leadership", publicLeadershipRoutes);
app.use("/api/executive", publicExecutiveRoutes);
app.use("/api/vigilance", publicVigilanceRoutes);
app.use("/api/gallery", publicGalleryRoutes);
app.use("/api/contact", publicContactRoutes);
app.use("/api/newsletter", publicNewsletterRoutes);
app.use("/api/social-media", publicSocialRoutes);
app.use("/api/pdfs", publicPdfRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/test", testRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/docs", docsRoutes);

app.use(expressErrorHandler);

if (process.env.NODE_ENV !== "test") {
  runStartupChecks();
}

export default app;
