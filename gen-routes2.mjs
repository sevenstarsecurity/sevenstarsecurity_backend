import { writeFileSync } from "fs";

const rDir = "src/routes";

function write(filePath, content) {
  writeFileSync(`${rDir}/${filePath}`, content, "utf-8");
  console.log(`  ${filePath}`);
}

write("auth.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { AuthService } from "@/services/auth.service";
import { validateBody } from "@/validation";
import { loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "@/validations/auth.validation";
import { expressAuth } from "@/middleware/auth";

const router = Router();

router.post("/login", asyncHandler(async (req) => {
  const body = await validateBody(req, loginSchema);
  const result = await AuthService.login(body, req);
  return ResponseHelper.success(result, "Login successful");
}));

router.post("/logout", expressAuth, asyncHandler(async (req) => {
  await AuthService.logout((req as any).user.sub, req);
  return ResponseHelper.deleted("Logout successful");
}));

router.get("/me", expressAuth, asyncHandler(async (req) => {
  const admin = await AuthService.getMe((req as any).user.sub);
  return ResponseHelper.success(admin, "Profile retrieved");
}));

router.post("/refresh", asyncHandler(async (req) => {
  const { refreshToken } = req.body;
  const result = await AuthService.refreshTokens(refreshToken);
  return ResponseHelper.success(result, "Tokens refreshed");
}));

router.post("/change-password", expressAuth, asyncHandler(async (req) => {
  const body = await validateBody(req, changePasswordSchema);
  await AuthService.changePassword((req as any).user.sub, body, req);
  return ResponseHelper.success(null, "Password changed successfully");
}));

router.post("/forgot-password", asyncHandler(async (req) => {
  const body = await validateBody(req, forgotPasswordSchema);
  await AuthService.forgotPassword(body.email);
  return ResponseHelper.success(null, "Password reset email sent");
}));

router.post("/reset-password", asyncHandler(async (req) => {
  const body = await validateBody(req, resetPasswordSchema);
  await AuthService.resetPassword(body);
  return ResponseHelper.success(null, "Password reset successfully");
}));

export { router };
`);

write("docs.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/lib/swagger";

const router = Router();

router.use("/ui", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

router.get("/", asyncHandler(async (_req) => {
  return { success: true, data: swaggerSpec, statusCode: 200 };
}));

export { router };
`);

write("health.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { prisma } from "@/lib/prisma";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const start = Date.now();
  let dbStatus = "healthy";
  let dbLatency = null;
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw\`SELECT 1\`;
    dbLatency = Date.now() - dbStart;
    if (dbLatency > 500) dbStatus = "degraded";
  } catch { dbStatus = "unhealthy"; }
  return {
    success: true,
    data: {
      status: dbStatus === "unhealthy" ? "degraded" : "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: { database: dbStatus },
      responseTime: Date.now() - start,
    },
    statusCode: dbStatus === "unhealthy" ? 503 : 200,
  };
}));

export { router };
`);

write("metrics.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { getPrometheusMetrics } from "@/lib/monitoring";

const router = Router();

router.get("/", asyncHandler(async (_req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(getPrometheusMetrics());
}));

export { router };
`);

write("test.routes.ts", `import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get("/protected", expressAuth, asyncHandler(async (req) => {
  return ResponseHelper.success({ user: (req as any).user, message: "You have accessed a protected route" });
}));

router.post("/upload", upload.single("file"), asyncHandler(async (req) => {
  return ResponseHelper.success({ file: req.file ? { name: req.file.originalname, size: req.file.size, type: req.file.mimetype } : null, body: req.body }, "Upload test");
}));

export { router };
`);

write("upload.routes.ts", `import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { UploadService } from "@/services/upload.service";
import { validateBody } from "@/validation";
import { imageUploadSchema } from "@/validations/upload.validation";

const router = Router();
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.use(expressAuth, expressAdmin);

router.get("/folders", asyncHandler(async (_req) => {
  const { CLOUDINARY_FOLDER_MAP, FOLDER_NAMES } = require("@/constants/upload.constants");
  return ResponseHelper.success({ folders: FOLDER_NAMES, folderMap: CLOUDINARY_FOLDER_MAP }, "Folders retrieved");
}));

router.post("/image", upload.single("file"), asyncHandler(async (req) => {
  const body = await validateBody(req, imageUploadSchema);
  const file = req.file;
  if (!file) return ResponseHelper.error("File is required", 400);
  const result = await UploadService.uploadImage(file.buffer, file.originalname, body.folder, (req as any).user.sub, req);
  return ResponseHelper.created(result, "Image uploaded successfully");
}));

router.post("/images", upload.array("files", 10), asyncHandler(async (req) => {
  const body = await validateBody(req, imageUploadSchema);
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) return ResponseHelper.error("Files are required", 400);
  const uploads = files.map((f) => ({ file: f.buffer, filename: f.originalname }));
  const results = await UploadService.uploadImages(uploads, body.folder, (req as any).user.sub, req);
  return ResponseHelper.created(results, "Images uploaded successfully");
}));

export { router };
`);

// ── Admin Branches ──────────────────────────────────────────
write("admin/branches.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BranchService } from "@/services/branch.service";
import { StaffService } from "@/services/staff.service";
import { validateBody, validateQuery } from "@/validation";
import { createBranchSchema, updateBranchSchema, branchQuerySchema } from "@/validations/branch.validation";
import { createStaffSchema, updateStaffSchema } from "@/validations/staff.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, branchQuerySchema);
  const result = await BranchService.getAdminBranches(q);
  return ResponseHelper.pagination(result.branches, result.pagination, "Branches retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createBranchSchema);
  const branch = await BranchService.createBranch(body, (req as any).user.sub, req);
  return ResponseHelper.created(branch, "Branch created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const branch = await BranchService.getBranchById(req.params.id);
  return ResponseHelper.success(branch, "Branch retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateBranchSchema);
  const branch = await BranchService.updateBranch(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(branch, "Branch updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await BranchService.deleteBranch(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Branch deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const branch = await BranchService.updateBranchStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(branch, "Branch status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await BranchService.reorderBranches(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Branches reordered");
}));

router.get("/:id/staff", asyncHandler(async (req) => {
  const staff = await StaffService.getStaffByBranchId(req.params.id);
  return ResponseHelper.success(staff, "Staff retrieved");
}));

router.post("/:id/staff", asyncHandler(async (req) => {
  const body = await validateBody(req, createStaffSchema);
  const staff = await StaffService.createStaff(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.created(staff, "Staff created");
}));

router.get("/:id/staff/:staffId", asyncHandler(async (req) => {
  const staff = await StaffService.getStaffById(req.params.staffId);
  return ResponseHelper.success(staff, "Staff retrieved");
}));

router.put("/:id/staff/:staffId", asyncHandler(async (req) => {
  const body = await validateBody(req, updateStaffSchema);
  const staff = await StaffService.updateStaff(req.params.staffId, body, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff updated");
}));

router.delete("/:id/staff/:staffId", asyncHandler(async (req) => {
  await StaffService.deleteStaff(req.params.staffId, (req as any).user.sub, req);
  return ResponseHelper.deleted("Staff deleted");
}));

router.patch("/:id/staff/:staffId/status", asyncHandler(async (req) => {
  const staff = await StaffService.updateStaffStatus(req.params.staffId, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff status updated");
}));

router.patch("/:id/staff/reorder", asyncHandler(async (req) => {
  await StaffService.reorderStaff(req.params.id, req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Staff reordered");
}));

export { router };
`);

// ── Admin Clients ──────────────────────────────────────────
write("admin/clients.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { ClientService } from "@/services/client.service";
import { validateBody, validateQuery } from "@/validation";
import { createClientSchema, updateClientSchema, clientQuerySchema } from "@/validations/client.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, clientQuerySchema);
  const result = await ClientService.getAdminClients(q);
  return ResponseHelper.pagination(result.clients, result.pagination, "Clients retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createClientSchema);
  const client = await ClientService.createClient(body, (req as any).user.sub, req);
  return ResponseHelper.created(client, "Client created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const client = await ClientService.getClientById(req.params.id);
  return ResponseHelper.success(client, "Client retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateClientSchema);
  const client = await ClientService.updateClient(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(client, "Client updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await ClientService.deleteClient(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Client deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const client = await ClientService.updateClientStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(client, "Client status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await ClientService.reorderClients(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Clients reordered");
}));

export { router };
`);

// ── Admin Leadership ──────────────────────────────────────────
write("admin/leadership.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { LeadershipService } from "@/services/leadership.service";
import { validateBody, validateQuery } from "@/validation";
import { createLeaderSchema, updateLeaderSchema, leaderQuerySchema } from "@/validations/leadership.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, leaderQuerySchema);
  const result = await LeadershipService.getAdminMembers(q);
  return ResponseHelper.pagination(result.members, result.pagination, "Leadership retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createLeaderSchema);
  const member = await LeadershipService.createLeader(body, (req as any).user.sub, req);
  return ResponseHelper.created(member, "Leader created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const member = await LeadershipService.getMemberById(req.params.id);
  return ResponseHelper.success(member, "Leader retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateLeaderSchema);
  const member = await LeadershipService.updateLeader(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(member, "Leader updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await LeadershipService.deleteLeader(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Leader deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const member = await LeadershipService.updateMemberStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(member, "Leader status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await LeadershipService.reorderLeaders(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Leaders reordered");
}));

export { router };
`);

// ── Admin Executive ──────────────────────────────────────────
write("admin/executive.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { LeadershipService } from "@/services/leadership.service";
import { validateBody, validateQuery } from "@/validation";
import { createLeaderSchema, updateLeaderSchema, leaderQuerySchema } from "@/validations/leadership.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, leaderQuerySchema);
  const result = await LeadershipService.getExecutives(q);
  return ResponseHelper.pagination(result.executives, result.pagination, "Executives retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createLeaderSchema);
  const exec = await LeadershipService.createExecutive(body, (req as any).user.sub, req);
  return ResponseHelper.created(exec, "Executive created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const exec = await LeadershipService.getMemberById(req.params.id);
  return ResponseHelper.success(exec, "Executive retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateLeaderSchema);
  const exec = await LeadershipService.updateExecutive(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(exec, "Executive updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await LeadershipService.deleteExecutive(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Executive deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const exec = await LeadershipService.updateMemberStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(exec, "Executive status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await LeadershipService.reorderExecutives(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Executives reordered");
}));

export { router };
`);

// ── Admin Vigilance ──────────────────────────────────────────
write("admin/vigilance.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { VigilanceService } from "@/services/vigilance.service";
import { validateBody, validateQuery } from "@/validation";
import { createVigilanceSchema, updateVigilanceSchema, vigilanceQuerySchema } from "@/validations/vigilance.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, vigilanceQuerySchema);
  const result = await VigilanceService.getAdminImages(q);
  return ResponseHelper.pagination(result.images, result.pagination, "Vigilance images retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createVigilanceSchema);
  const image = await VigilanceService.createImage(body, (req as any).user.sub, req);
  return ResponseHelper.created(image, "Image created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const image = await VigilanceService.getImageById(req.params.id);
  return ResponseHelper.success(image, "Image retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateVigilanceSchema);
  const image = await VigilanceService.updateImage(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await VigilanceService.deleteImage(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Image deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const image = await VigilanceService.updateImageStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await VigilanceService.reorderImages(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Images reordered");
}));

export { router };
`);

// ── Admin Social Media ──────────────────────────────────────────
write("admin/social-media.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SocialService } from "@/services/social.service";
import { validateBody, validateQuery } from "@/validation";
import { createSocialLinkSchema, updateSocialLinkSchema, socialLinkQuerySchema } from "@/validations/social.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, socialLinkQuerySchema);
  const result = await SocialService.getAdminLinks(q);
  return ResponseHelper.pagination(result.links, result.pagination, "Links retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createSocialLinkSchema);
  const link = await SocialService.createLink(body, (req as any).user.sub, req);
  return ResponseHelper.created(link, "Link created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const link = await SocialService.getLinkById(req.params.id);
  return ResponseHelper.success(link, "Link retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateSocialLinkSchema);
  const link = await SocialService.updateLink(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(link, "Link updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await SocialService.deleteLink(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Link deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const link = await SocialService.updateLinkStatus(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(link, "Link status updated");
}));

router.patch("/reorder", asyncHandler(async (req) => {
  await SocialService.reorderLinks(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Links reordered");
}));

export { router };
`);

// ── Admin Gallery ──────────────────────────────────────────
write("admin/gallery.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { GalleryImageService } from "@/services/gallery-image.service";
import { GalleryVideoService } from "@/services/gallery-video.service";
import { validateBody, validateQuery } from "@/validation";
import { createGalleryImageSchema, updateGalleryImageSchema, createGalleryVideoSchema, updateGalleryVideoSchema, galleryQuerySchema } from "@/validations/gallery.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/images", asyncHandler(async (req) => {
  const q = await validateQuery(req, galleryQuerySchema);
  const result = await GalleryImageService.getAdminImages(q);
  return ResponseHelper.pagination(result.images, result.pagination, "Images retrieved");
}));

router.post("/images", asyncHandler(async (req) => {
  const body = await validateBody(req, createGalleryImageSchema);
  const image = await GalleryImageService.createImage(body, (req as any).user.sub, req);
  return ResponseHelper.created(image, "Image created");
}));

router.post("/images/bulk", asyncHandler(async (req) => {
  const images = await GalleryImageService.createBulkImages(req.body.images, (req as any).user.sub, req);
  return ResponseHelper.created(images, "Images created");
}));

router.post("/images/bulk-delete", asyncHandler(async (req) => {
  await GalleryImageService.deleteBulkImages(req.body.ids, (req as any).user.sub, req);
  return ResponseHelper.deleted("Images deleted");
}));

router.patch("/images/reorder", asyncHandler(async (req) => {
  await GalleryImageService.reorderImages(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Images reordered");
}));

router.get("/images/stats", asyncHandler(async (_req) => {
  const stats = await GalleryImageService.getGalleryStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/images/:id", asyncHandler(async (req) => {
  const image = await GalleryImageService.getImageById(req.params.id);
  return ResponseHelper.success(image, "Image retrieved");
}));

router.put("/images/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateGalleryImageSchema);
  const image = await GalleryImageService.updateImage(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image updated");
}));

router.delete("/images/:id", asyncHandler(async (req) => {
  await GalleryImageService.deleteImage(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Image deleted");
}));

router.get("/videos", asyncHandler(async (req) => {
  const q = await validateQuery(req, galleryQuerySchema);
  const result = await GalleryVideoService.getAdminVideos(q);
  return ResponseHelper.pagination(result.videos, result.pagination, "Videos retrieved");
}));

router.post("/videos", asyncHandler(async (req) => {
  const body = await validateBody(req, createGalleryVideoSchema);
  const video = await GalleryVideoService.createVideo(body, (req as any).user.sub, req);
  return ResponseHelper.created(video, "Video created");
}));

router.get("/videos/:id", asyncHandler(async (req) => {
  const video = await GalleryVideoService.getVideoById(req.params.id);
  return ResponseHelper.success(video, "Video retrieved");
}));

router.put("/videos/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateGalleryVideoSchema);
  const video = await GalleryVideoService.updateVideo(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(video, "Video updated");
}));

router.delete("/videos/:id", asyncHandler(async (req) => {
  await GalleryVideoService.deleteVideo(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Video deleted");
}));

export { router };
`);

// ── Admin Contact ──────────────────────────────────────────
write("admin/contact.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { ContactService } from "@/services/contact.service";
import { validateQuery } from "@/validation";
import { contactQuerySchema } from "@/validations/contact.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, contactQuerySchema);
  const result = await ContactService.getAdminContacts(q);
  return ResponseHelper.pagination(result.contacts, result.pagination, "Contacts retrieved");
}));

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await ContactService.getStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const contact = await ContactService.getContactById(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.success(contact, "Contact retrieved");
}));

router.patch("/:id", asyncHandler(async (req) => {
  const contact = await ContactService.updateStatus(req.params.id, req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(contact, "Contact updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await ContactService.deleteContact(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Contact deleted");
}));

router.patch("/bulk-status", asyncHandler(async (req) => {
  await ContactService.bulkUpdateStatus(req.body.ids, req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Contacts updated");
}));

export { router };
`);

// ── Admin Newsletter ──────────────────────────────────────────
write("admin/newsletter.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { NewsletterService } from "@/services/newsletter.service";
import { validateQuery } from "@/validation";
import { newsletterQuerySchema } from "@/validations/newsletter.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, newsletterQuerySchema);
  const result = await NewsletterService.getAdminSubscribers(q);
  return ResponseHelper.pagination(result.subscribers, result.pagination, "Subscribers retrieved");
}));

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await NewsletterService.getStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/export", asyncHandler(async (req) => {
  const csv = await NewsletterService.exportSubscribers((req as any).user.sub, req);
  return { success: true, data: csv, statusCode: 200 };
}));

router.get("/:id", asyncHandler(async (req) => {
  const subscriber = await NewsletterService.getById(req.params.id);
  return ResponseHelper.success(subscriber, "Subscriber retrieved");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await NewsletterService.deleteSubscriber(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Subscriber deleted");
}));

export { router };
`);

// ── Admin Settings ──────────────────────────────────────────
write("admin/settings.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SettingsService } from "@/services/settings.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (_req) => {
  const settings = await SettingsService.getAllSettings();
  return ResponseHelper.success(settings, "Settings retrieved");
}));

router.get("/:key", asyncHandler(async (req) => {
  const setting = await SettingsService.getSetting(req.params.key);
  return ResponseHelper.success(setting, "Setting retrieved");
}));

router.put("/:key", asyncHandler(async (req) => {
  const setting = await SettingsService.updateSetting(req.params.key, req.body.value, (req as any).user.sub, req);
  return ResponseHelper.updated(setting, "Setting updated");
}));

export { router };
`);

// ── Admin Backup ──────────────────────────────────────────
write("admin/backup.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BackupService } from "@/services/backup.service";
import { validateQuery } from "@/validation";
import { queryBackupSchema } from "@/validations/infrastructure.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, queryBackupSchema);
  const result = await BackupService.getBackupHistory(q);
  return ResponseHelper.pagination(result.logs, result.pagination, "Backup logs retrieved");
}));

router.post("/manual", asyncHandler(async (req) => {
  const result = await BackupService.triggerManualBackup((req as any).user.sub, req);
  return ResponseHelper.created(result, "Manual backup completed");
}));

router.post("/schedule", asyncHandler(async (req) => {
  const config = await BackupService.createOrUpdateSchedule(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(config, "Backup schedule updated");
}));

router.get("/schedule", asyncHandler(async (_req) => {
  const schedule = await BackupService.getSchedule();
  return ResponseHelper.success(schedule, "Schedule retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const log = await BackupService.getBackupJob(req.params.id);
  return ResponseHelper.success(log, "Backup log retrieved");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const log = await BackupService.updateScheduleStatus(req.params.id, req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(log, "Backup status updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await BackupService.deleteBackupJob(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Backup log deleted");
}));

export { router };
`);

// ── Admin Security ──────────────────────────────────────────
write("admin/security.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SecurityService } from "@/services/security.service";
import { validateQuery } from "@/validation";
import { queryAuditSchema, queryLoginSchema, queryEventSchema } from "@/validations/infrastructure.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/audit", asyncHandler(async (req) => {
  const q = await validateQuery(req, queryAuditSchema);
  const result = await SecurityService.queryAuditLogs(q);
  return ResponseHelper.pagination(result.logs, result.pagination, "Audit logs retrieved");
}));

router.get("/audit/:id", asyncHandler(async (req) => {
  const log = await SecurityService.getAuditLogEntry(req.params.id);
  return ResponseHelper.success(log, "Audit log retrieved");
}));

router.get("/logins", asyncHandler(async (req) => {
  const q = await validateQuery(req, queryLoginSchema);
  const result = await SecurityService.queryLoginHistory(q);
  return ResponseHelper.pagination(result.logins, result.pagination, "Login history retrieved");
}));

router.get("/events", asyncHandler(async (req) => {
  const q = await validateQuery(req, queryEventSchema);
  const result = await SecurityService.querySecurityEvents(q);
  return ResponseHelper.pagination(result.events, result.pagination, "Security events retrieved");
}));

router.patch("/events/:id/resolve", asyncHandler(async (req) => {
  const event = await SecurityService.resolveEvent(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.updated(event, "Security event resolved");
}));

router.get("/health", asyncHandler(async (_req) => {
  const checks = await SecurityService.runHealthChecks();
  return ResponseHelper.success(checks, "Health checks completed");
}));

router.get("/dashboard", asyncHandler(async (_req) => {
  const data = await SecurityService.getDashboard();
  return ResponseHelper.success(data, "Security dashboard retrieved");
}));

router.get("/rate-limit", asyncHandler(async (_req) => {
  const data = await SecurityService.getRateLimitAnalytics();
  return ResponseHelper.success(data, "Rate limit status retrieved");
}));

export { router };
`);

// ── Admin System ──────────────────────────────────────────
write("admin/system.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { DashboardService } from "@/services/dashboard.service";
import { MaintenanceService } from "@/services/maintenance.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/info", asyncHandler(async (_req) => {
  const info = {
    uptime: process.uptime(),
    nodeVersion: process.version,
    platform: process.platform,
    memoryUsage: process.memoryUsage(),
  };
  return ResponseHelper.success(info, "System info retrieved");
}));

router.get("/maintenance", asyncHandler(async (_req) => {
  const status = await MaintenanceService.getMaintenanceStatus();
  return ResponseHelper.success(status, "Maintenance status retrieved");
}));

router.patch("/maintenance", asyncHandler(async (req) => {
  const result = await MaintenanceService.updateMaintenance(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(result, "Maintenance mode updated");
}));

router.get("/features", asyncHandler(async (_req) => {
  const features = await MaintenanceService.getFeatureFlags();
  return ResponseHelper.success(features, "Feature flags retrieved");
}));

router.patch("/features", asyncHandler(async (req) => {
  const result = await MaintenanceService.updateFeatureFlags(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(result, "Feature flags updated");
}));

export { router };
`);

// ── Admin Dashboard ──────────────────────────────────────────
write("admin/dashboard.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { DashboardService } from "@/services/dashboard.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (_req) => {
  const data = await DashboardService.getFullDashboard();
  return ResponseHelper.success(data, "Dashboard retrieved");
}));

router.get("/overview", asyncHandler(async (_req) => {
  const data = await DashboardService.getOverview();
  return ResponseHelper.success(data, "Overview retrieved");
}));

router.get("/charts", asyncHandler(async (_req) => {
  const data = await DashboardService.getCharts();
  return ResponseHelper.success(data, "Chart data retrieved");
}));

router.get("/recent-activity", asyncHandler(async (_req) => {
  const data = await DashboardService.getRecentActivity();
  return ResponseHelper.success(data, "Recent activity retrieved");
}));

router.get("/system", asyncHandler(async (_req) => {
  const data = await DashboardService.getSystemHealth();
  return ResponseHelper.success(data, "System health retrieved");
}));

router.get("/storage", asyncHandler(async (_req) => {
  const data = await DashboardService.getStorage();
  return ResponseHelper.success(data, "Storage metrics retrieved");
}));

export { router };
`);

// ── Public Routes ──────────────────────────────────────────
write("public/branches.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { BranchService } from "@/services/branch.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const branches = await BranchService.getActiveBranches();
  return ResponseHelper.success(branches, "Branches retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const branch = await BranchService.getActiveBranchById(req.params.id);
  return ResponseHelper.success(branch, "Branch retrieved");
}));

export { router };
`);

write("public/clients.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { ClientService } from "@/services/client.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const clients = await ClientService.getActiveClients();
  return ResponseHelper.success(clients, "Clients retrieved");
}));

export { router };
`);

write("public/leadership.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { LeadershipService } from "@/services/leadership.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const leaders = await LeadershipService.getActiveMembers();
  return ResponseHelper.success(leaders, "Leaders retrieved");
}));

export { router };
`);

write("public/executive.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { LeadershipService } from "@/services/leadership.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const executives = await LeadershipService.getExecutives();
  return ResponseHelper.success(executives, "Executives retrieved");
}));

export { router };
`);

write("public/vigilance.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { VigilanceService } from "@/services/vigilance.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const images = await VigilanceService.getActiveImages();
  return ResponseHelper.success(images, "Vigilance images retrieved");
}));

export { router };
`);

write("public/gallery.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { GalleryImageService } from "@/services/gallery-image.service";
import { GalleryVideoService } from "@/services/gallery-video.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const images = await GalleryImageService.getActiveImages();
  return ResponseHelper.success(images, "Gallery images retrieved");
}));

router.get("/videos", asyncHandler(async (_req) => {
  const videos = await GalleryVideoService.getActiveVideos();
  return ResponseHelper.success(videos, "Gallery videos retrieved");
}));

export { router };
`);

write("public/contact.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { ContactService } from "@/services/contact.service";
import { validateBody } from "@/validation";
import { createContactSchema } from "@/validations/contact.validation";

const router = Router();

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createContactSchema);
  const contact = await ContactService.submitContact(body, req);
  return ResponseHelper.created(contact, "Contact submitted");
}));

export { router };
`);

write("public/newsletter.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { NewsletterService } from "@/services/newsletter.service";
import { validateBody } from "@/validation";
import { createSubscriberSchema } from "@/validations/newsletter.validation";

const router = Router();

router.post("/subscribe", asyncHandler(async (req) => {
  const body = await validateBody(req, createSubscriberSchema);
  const subscriber = await NewsletterService.subscribe(body.email, req);
  return ResponseHelper.created(subscriber, "Subscribed");
}));

router.post("/unsubscribe", asyncHandler(async (req) => {
  const { token } = req.body;
  await NewsletterService.unsubscribeByToken(token, req);
  return ResponseHelper.deleted("Unsubscribed");
}));

router.get("/verify", asyncHandler(async (req) => {
  const token = req.query.token as string;
  await NewsletterService.verifyToken(token);
  return ResponseHelper.success(null, "Email verified");
}));

export { router };
`);

write("public/social-media.routes.ts", `import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { SocialService } from "@/services/social.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const links = await SocialService.getActiveLinks();
  return ResponseHelper.success(links, "Social media links retrieved");
}));

export { router };
`);

// Clean up temp file
try { require("fs").unlinkSync("fix-routes.mjs"); } catch {}
console.log("\n✅ All route files regenerated successfully");
