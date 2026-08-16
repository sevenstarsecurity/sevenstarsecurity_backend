"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const env_1 = require("./config/env");
const error_handler_helper_1 = require("./helpers/error-handler.helper");
const startup_checks_1 = require("./config/startup-checks");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
const allowedOrigins = env_1.env.CORS_ORIGIN.split(",").map((o) => o.trim());
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use((0, cookie_parser_1.default)(env_1.env.COOKIE_SECRET));
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "Seven Star Security Backend API",
        docs: "/api/docs/ui",
        health: "/api/health",
        version: "1.0.0",
    });
});
const auth_routes_1 = require("./routes/auth.routes");
const branches_routes_1 = require("./routes/admin/branches.routes");
const branch_staff_routes_1 = require("./routes/admin/branch-staff.routes");
const clients_routes_1 = require("./routes/admin/clients.routes");
const leadership_routes_1 = require("./routes/admin/leadership.routes");
const executive_routes_1 = require("./routes/admin/executive.routes");
const vigilance_routes_1 = require("./routes/admin/vigilance.routes");
const social_media_routes_1 = require("./routes/admin/social-media.routes");
const gallery_routes_1 = require("./routes/admin/gallery.routes");
const contact_routes_1 = require("./routes/admin/contact.routes");
const newsletter_routes_1 = require("./routes/admin/newsletter.routes");
const backup_routes_1 = require("./routes/admin/backup.routes");
const staff_routes_1 = require("./routes/admin/staff.routes");
const settings_routes_1 = require("./routes/admin/settings.routes");
const security_routes_1 = require("./routes/admin/security.routes");
const system_routes_1 = require("./routes/admin/system.routes");
const dashboard_routes_1 = require("./routes/admin/dashboard.routes");
const branches_routes_2 = require("./routes/public/branches.routes");
const branch_staff_routes_2 = require("./routes/public/branch-staff.routes");
const clients_routes_2 = require("./routes/public/clients.routes");
const leadership_routes_2 = require("./routes/public/leadership.routes");
const executive_routes_2 = require("./routes/public/executive.routes");
const vigilance_routes_2 = require("./routes/public/vigilance.routes");
const gallery_routes_2 = require("./routes/public/gallery.routes");
const contact_routes_2 = require("./routes/public/contact.routes");
const newsletter_routes_2 = require("./routes/public/newsletter.routes");
const social_media_routes_2 = require("./routes/public/social-media.routes");
const staff_routes_2 = require("./routes/public/staff.routes");
const pdf_routes_1 = require("./routes/admin/pdf.routes");
const pdf_routes_2 = require("./routes/public/pdf.routes");
const upload_routes_1 = require("./routes/upload.routes");
const health_routes_1 = require("./routes/health.routes");
const metrics_routes_1 = require("./routes/metrics.routes");
const docs_routes_1 = require("./routes/docs.routes");
const test_routes_1 = require("./routes/test.routes");
app.use("/api/auth", auth_routes_1.router);
app.use("/api/admin/branches", branches_routes_1.router);
app.use("/api/admin/branch-staff", branch_staff_routes_1.router);
app.use("/api/admin/clients", clients_routes_1.router);
app.use("/api/admin/staff", staff_routes_1.router);
app.use("/api/admin/leadership", leadership_routes_1.router);
app.use("/api/admin/executive", executive_routes_1.router);
app.use("/api/admin/vigilance", vigilance_routes_1.router);
app.use("/api/admin/social-media", social_media_routes_1.router);
app.use("/api/admin/pdfs", pdf_routes_1.router);
app.use("/api/admin/gallery", gallery_routes_1.router);
app.use("/api/admin/contact", contact_routes_1.router);
app.use("/api/admin/newsletter", newsletter_routes_1.router);
app.use("/api/admin/backups", backup_routes_1.router);
app.use("/api/admin/settings", settings_routes_1.router);
app.use("/api/admin/security", security_routes_1.router);
app.use("/api/admin/system", system_routes_1.router);
app.use("/api/admin/dashboard", dashboard_routes_1.router);
app.use("/api/branches", branches_routes_2.router);
app.use("/api/branch-staff", branch_staff_routes_2.router);
app.use("/api/clients", clients_routes_2.router);
app.use("/api/staff", staff_routes_2.router);
app.use("/api/leadership", leadership_routes_2.router);
app.use("/api/executive", executive_routes_2.router);
app.use("/api/vigilance", vigilance_routes_2.router);
app.use("/api/gallery", gallery_routes_2.router);
app.use("/api/contact", contact_routes_2.router);
app.use("/api/newsletter", newsletter_routes_2.router);
app.use("/api/social-media", social_media_routes_2.router);
app.use("/api/pdfs", pdf_routes_2.router);
app.use("/api/uploads", upload_routes_1.router);
app.use("/api/test", test_routes_1.router);
app.use("/api/health", health_routes_1.router);
app.use("/api/metrics", metrics_routes_1.router);
app.use("/api/docs", docs_routes_1.router);
app.use(error_handler_helper_1.expressErrorHandler);
if (process.env.NODE_ENV !== "test") {
    (0, startup_checks_1.runStartupChecks)();
}
exports.default = app;
//# sourceMappingURL=app.js.map