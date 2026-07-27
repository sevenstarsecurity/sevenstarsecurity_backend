import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join } from "path";

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith(".ts")) files.push(full);
  }
  return files;
}

const routeFiles = walk("src/routes");
const fixes = {
  // Fix mangled service imports
  "clientservice.service": "client.service",
  "leadershipservice.service": "leadership.service",
  "socialservice.service": "social.service",
  "vigilanceservice.service": "vigilance.service",
  "backupservice.service": "backup.service",
  "securityservice.service": "security.service",
  // Fix validation schema names
  "createLeadershipSchema": "createLeaderSchema",
  "updateLeadershipSchema": "updateLeaderSchema",
  "leadershipQuerySchema": "leaderQuerySchema",
  "createSocialSchema": "createSocialLinkSchema",
  "updateSocialSchema": "updateSocialLinkSchema",
  "createGallerySchema": "createGalleryImageSchema",
  "updateGallerySchema": "updateGalleryImageSchema",
  "backupQuerySchema": "queryBackupSchema",
  "auditQuerySchema": "queryAuditSchema",
  "loginQuerySchema": "queryLoginSchema",
  "eventQuerySchema": "queryEventSchema",
  "createVideoSchema": "createGalleryVideoSchema",
  "updateVideoSchema": "updateGalleryVideoSchema",
  "subscribeSchema": "createSubscriberSchema",
  "unsubscribeSchema": "updateSubscriberSchema",
  "uploadImageSchema": "imageUploadSchema",
  // Fix service method names
  "getBackupLogs": "queryBackupLogs",
  "getBackupLogById": "getBackupJob",
  "getContactStats": "getStats",
  "getSubscriberStats": "getStats",
  "getSubscriberById": "getById",
  "getChartData": "getCharts",
  "getStorageMetrics": "getStorage",
  "getSecurityDashboard": "getDashboard",
  "getRateLimitStatus": "getRateLimit",
  "getSystemInfo": "getInfo",
  "toggleMaintenance": "updateMaintenance",
  "getPublicBranchById": "getBranchById",
  "getActiveLeaders": "getActiveMembers",
  "getActiveExecutives": "getExecutives",
  "getPublicImages": "getImages",
  "getPublicVideos": "getVideos",
  "getProfile": "getById",
  "getAuditLogs": "queryAuditLogs",
  "getAuditLogById": "getAuditLog",
  "getSecurityEventById": "getEvent",
  "resolveSecurityEvent": "resolveEvent",
  "getAdminLeaderships": "getItems",
  "createLeadership": "createItem",
  "getLeadershipById": "getItem",
  "updateLeadership": "updateItem",
  "deleteLeadership": "deleteItem",
  "toggleLeadershipStatus": "toggleStatus",
  "reorderLeaderships": "reorderItems",
  "getImageStats": "getStats",
  "bulkCreateImages": "bulkCreate",
  "bulkDeleteImages": "bulkDelete",
  "toggleBranchStatus": "toggleStatus",
  "getStaffByBranch": "getStaffByBranchId",
  "toggleStaffStatus": "toggleStatus",
  "updateContactStatus": "updateStatus",
  "verifySubscription": "verifySubscriber",
  "updateSchedule": "updateBackupSchedule",
  "updateBackupStatus": "updateLogStatus",
  "updateSetting": "updateValue",
  "updateFeatureFlags": "updateFeatures",
  "toggleMaintenance": "updateMaintenanceMode",
  "reorderLeaderships": "reorderItems",
};

let changedCount = 0;
for (const file of routeFiles) {
  let content = readFileSync(file, "utf-8");
  let changed = false;
  for (const [from, to] of Object.entries(fixes)) {
    if (content.includes(from)) {
      content = content.replaceAll(from, to);
      changed = true;
    }
  }
  if (changed) {
    writeFileSync(file, content, "utf-8");
    changedCount++;
    console.log(`  Fixed: ${file.replaceAll("\\", "/")}`);
  }
}
console.log(`\nFixed ${changedCount} route files`);
