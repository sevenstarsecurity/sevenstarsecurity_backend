"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpec = void 0;
const swaggerDefinition = {
    openapi: "3.0.3",
    info: {
        title: "Seven Star Security Backend API",
        version: "1.0.0",
        description: "Enterprise-grade REST API for Seven Star Security",
        contact: {
            name: "Seven Star Security",
            email: "info@sevenstarsecurity.com",
        },
        license: {
            name: "Proprietary",
        },
    },
    servers: [
        {
            url: "https://sevenstar-backend.com/api",
            description: "Production server",
        },
        {
            url: "http://localhost:3000/api",
            description: "Development server",
        },
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Enter your JWT access token",
            },
        },
        schemas: {
            ErrorResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: false },
                    message: { type: "string", example: "An error occurred" },
                    statusCode: { type: "integer", example: 400 },
                    errors: { type: "object", nullable: true, example: { field: ["error message"] } },
                },
            },
            SuccessResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Operation successful" },
                    data: { type: "object", nullable: true },
                    statusCode: { type: "integer", example: 200 },
                },
            },
            PaginatedResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                    data: { type: "array", items: { type: "object" } },
                    meta: {
                        type: "object",
                        properties: {
                            page: { type: "integer", example: 1 },
                            limit: { type: "integer", example: 10 },
                            total: { type: "integer", example: 100 },
                            totalPages: { type: "integer", example: 10 },
                            hasNextPage: { type: "boolean", example: true },
                            hasPrevPage: { type: "boolean", example: false },
                        },
                    },
                    statusCode: { type: "integer", example: 200 },
                },
            },
            LoginInput: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: { type: "string", format: "email", example: "admin@sevenstar.com" },
                    password: { type: "string", format: "password", example: "Admin@SevenStar2024!" },
                },
            },
            LoginResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: {
                        type: "object",
                        properties: {
                            admin: {
                                type: "object",
                                properties: {
                                    id: { type: "string", format: "uuid" },
                                    email: { type: "string", format: "email" },
                                    name: { type: "string" },
                                    isActive: { type: "boolean" },
                                    lastLoginAt: { type: "string", format: "date-time", nullable: true },
                                },
                            },
                            accessToken: { type: "string" },
                        },
                    },
                    statusCode: { type: "integer", example: 200 },
                },
            },
            PdfDocumentResponse: {
                type: "object",
                properties: {
                    id: { type: "string", format: "uuid" },
                    title: { type: "string", example: "Company Brochure" },
                    description: { type: "string", nullable: true },
                    fileUrl: { type: "string", format: "url", example: "https://drive.google.com/file/d/1AbCdEfGh/view" },
                    displayOrder: { type: "integer", example: 1 },
                    isActive: { type: "boolean", example: true },
                    createdAt: { type: "string", format: "date-time" },
                    updatedAt: { type: "string", format: "date-time" },
                },
            },
            StaffResponse: {
                type: "object",
                properties: {
                    id: { type: "string", format: "uuid" },
                    name: { type: "string", example: "Rajesh Thapa" },
                    role: { type: "string", example: "Regional Manager" },
                    imageUrl: { type: "string", format: "url" },
                    cloudinaryId: { type: "string" },
                    displayOrder: { type: "integer", example: 1 },
                    isActive: { type: "boolean", example: true },
                    createdAt: { type: "string", format: "date-time" },
                    updatedAt: { type: "string", format: "date-time" },
                },
            },
            BranchStaffResponse: {
                type: "object",
                properties: {
                    id: { type: "string", format: "uuid" },
                    branchId: { type: "string", format: "uuid", example: "b1f2..." },
                    name: { type: "string", example: "Sita Gurung" },
                    designation: { type: "string", example: "Branch Manager" },
                    displayOrder: { type: "integer", example: 1 },
                    isActive: { type: "boolean", example: true },
                    createdAt: { type: "string", format: "date-time" },
                    updatedAt: { type: "string", format: "date-time" },
                },
            },
            DashboardResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean" },
                    data: {
                        type: "object",
                        properties: {
                            overview: { type: "object" },
                            charts: { type: "object" },
                            recentActivity: { type: "object" },
                            systemHealth: { type: "object" },
                            quickActions: { type: "object" },
                            storage: { type: "object" },
                            generatedAt: { type: "string", format: "date-time" },
                            cached: { type: "boolean" },
                        },
                    },
                    statusCode: { type: "integer", example: 200 },
                },
            },
        },
    },
    paths: {
        "/auth/login": {
            post: {
                tags: ["Authentication"],
                summary: "Admin login",
                description: "Authenticate an admin user and receive JWT tokens",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } },
                    },
                },
                responses: {
                    "200": {
                        description: "Login successful",
                        content: {
                            "application/json": { schema: { $ref: "#/components/schemas/LoginResponse" } },
                        },
                    },
                    "401": {
                        description: "Invalid credentials",
                        content: {
                            "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
                        },
                    },
                    "429": {
                        description: "Too many login attempts",
                        content: {
                            "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
                        },
                    },
                },
            },
        },
        "/auth/logout": {
            post: {
                tags: ["Authentication"],
                summary: "Admin logout",
                description: "Invalidate the current session",
                security: [{ BearerAuth: [] }],
                responses: {
                    "200": { description: "Logout successful" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/auth/me": {
            get: {
                tags: ["Authentication"],
                summary: "Get current admin profile",
                security: [{ BearerAuth: [] }],
                responses: {
                    "200": { description: "Admin profile retrieved" },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/auth/refresh": {
            post: {
                tags: ["Authentication"],
                summary: "Refresh JWT tokens",
                responses: {
                    "200": { description: "Tokens refreshed" },
                    "401": { description: "Invalid refresh token" },
                },
            },
        },
        "/dashboard": {
            get: {
                tags: ["Dashboard"],
                summary: "Get full dashboard",
                description: "Returns all dashboard sections in a single request",
                security: [{ BearerAuth: [] }],
                responses: {
                    "200": {
                        description: "Dashboard data retrieved",
                        content: {
                            "application/json": { schema: { $ref: "#/components/schemas/DashboardResponse" } },
                        },
                    },
                    "401": { description: "Unauthorized" },
                },
            },
        },
        "/dashboard/overview": {
            get: {
                tags: ["Dashboard"],
                summary: "Get overview counts",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Overview data" } },
            },
        },
        "/dashboard/charts": {
            get: {
                tags: ["Dashboard"],
                summary: "Get chart data",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Chart data" } },
            },
        },
        "/dashboard/recent-activity": {
            get: {
                tags: ["Dashboard"],
                summary: "Get recent activity logs",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Recent activity" } },
            },
        },
        "/dashboard/system": {
            get: {
                tags: ["Dashboard"],
                summary: "Get system health",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "System health" } },
            },
        },
        "/dashboard/storage": {
            get: {
                tags: ["Dashboard"],
                summary: "Get storage metrics",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Storage metrics" } },
            },
        },
        "/clients": {
            get: {
                tags: ["Clients"],
                summary: "Get active clients (public)",
                responses: { "200": { description: "Active clients" } },
            },
        },
        "/branches": {
            get: {
                tags: ["Branches"],
                summary: "Get active branches (public)",
                responses: { "200": { description: "Active branches" } },
            },
        },
        "/leadership": {
            get: {
                tags: ["Leadership"],
                summary: "Get active leaders (public)",
                responses: { "200": { description: "Active leaders" } },
            },
        },
        "/executive": {
            get: {
                tags: ["Leadership"],
                summary: "Get active executives (public)",
                responses: { "200": { description: "Active executives" } },
            },
        },
        "/vigilance": {
            get: {
                tags: ["Vigilance"],
                summary: "Get active vigilance images (public)",
                responses: { "200": { description: "Active vigilance images" } },
            },
        },
        "/gallery": {
            get: {
                tags: ["Gallery"],
                summary: "Get gallery images (public)",
                responses: { "200": { description: "Gallery images" } },
            },
        },
        "/gallery/videos": {
            get: {
                tags: ["Gallery"],
                summary: "Get gallery videos (public)",
                responses: { "200": { description: "Gallery videos" } },
            },
        },
        "/contact": {
            post: {
                tags: ["Communication"],
                summary: "Submit contact form (public)",
                responses: { "201": { description: "Contact submitted" } },
            },
        },
        "/newsletter/subscribe": {
            post: {
                tags: ["Communication"],
                summary: "Subscribe to newsletter (public)",
                responses: { "201": { description: "Subscribed" } },
            },
        },
        "/newsletter/unsubscribe": {
            post: {
                tags: ["Communication"],
                summary: "Unsubscribe from newsletter (public)",
                responses: { "200": { description: "Unsubscribed" } },
            },
        },
        "/settings": {
            get: {
                tags: ["Infrastructure"],
                summary: "Get all settings",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Settings retrieved" } },
            },
        },
        "/backups": {
            get: {
                tags: ["Infrastructure"],
                summary: "Get backup history",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Backup history" } },
            },
        },
        "/backups/manual": {
            post: {
                tags: ["Infrastructure"],
                summary: "Trigger manual backup",
                security: [{ BearerAuth: [] }],
                responses: { "201": { description: "Backup completed" } },
            },
        },
        "/backups/schedule": {
            post: {
                tags: ["Infrastructure"],
                summary: "Create or update backup schedule",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Schedule updated" } },
            },
        },
        "/system/maintenance": {
            get: {
                tags: ["Infrastructure"],
                summary: "Get maintenance mode status",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Maintenance status" } },
            },
            patch: {
                tags: ["Infrastructure"],
                summary: "Toggle maintenance mode",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Maintenance mode updated" } },
            },
        },
        "/system/features": {
            get: {
                tags: ["Infrastructure"],
                summary: "Get feature flags",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Feature flags" } },
            },
            patch: {
                tags: ["Infrastructure"],
                summary: "Update feature flags",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Feature flags updated" } },
            },
        },
        "/security/audit": {
            get: {
                tags: ["Security"],
                summary: "Query audit logs",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "page", schema: { type: "integer" }, description: "Page number" },
                    { in: "query", name: "limit", schema: { type: "integer" }, description: "Items per page" },
                    { in: "query", name: "module", schema: { type: "string" }, description: "Filter by module" },
                    { in: "query", name: "search", schema: { type: "string" }, description: "Search text" },
                    { in: "query", name: "startDate", schema: { type: "string", format: "date" }, description: "Start date filter" },
                    { in: "query", name: "endDate", schema: { type: "string", format: "date" }, description: "End date filter" },
                ],
                responses: { "200": { description: "Audit logs" } },
            },
        },
        "/security/logins": {
            get: {
                tags: ["Security"],
                summary: "Query login history",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "page", schema: { type: "integer" } },
                    { in: "query", name: "limit", schema: { type: "integer" } },
                    { in: "query", name: "status", schema: { type: "string", enum: ["SUCCESS", "FAILED"] } },
                ],
                responses: { "200": { description: "Login history" } },
            },
        },
        "/security/events": {
            get: {
                tags: ["Security"],
                summary: "Query security events",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "page", schema: { type: "integer" } },
                    { in: "query", name: "limit", schema: { type: "integer" } },
                    { in: "query", name: "severity", schema: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] } },
                    { in: "query", name: "resolved", schema: { type: "string", enum: ["true", "false"] } },
                ],
                responses: { "200": { description: "Security events" } },
            },
        },
        "/security/health": {
            get: {
                tags: ["Security"],
                summary: "Run health checks",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Health check results" } },
            },
        },
        "/security/dashboard": {
            get: {
                tags: ["Security"],
                summary: "Get security dashboard",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "Security dashboard" } },
            },
        },
        "/pdfs": {
            get: {
                tags: ["PDF Documents"],
                summary: "List active PDF documents (public)",
                description: "Returns all active PDF documents for public download",
                responses: {
                    "200": {
                        description: "Active PDF documents",
                        content: {
                            "application/json": {
                                schema: { type: "array", items: { $ref: "#/components/schemas/PdfDocumentResponse" } },
                            },
                        },
                    },
                },
            },
        },
        "/pdfs/{id}/download": {
            get: {
                tags: ["PDF Documents"],
                summary: "Get PDF download link (public)",
                description: "Returns a direct force-download Google Drive link for an active PDF document",
                parameters: [
                    { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } },
                ],
                responses: {
                    "200": { description: "Download link generated" },
                    "404": { description: "PDF document not found or inactive" },
                },
            },
        },
        "/admin/pdfs": {
            get: {
                tags: ["PDF Documents"],
                summary: "List PDF documents (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "page", schema: { type: "integer" } },
                    { in: "query", name: "limit", schema: { type: "integer" } },
                    { in: "query", name: "search", schema: { type: "string" } },
                    { in: "query", name: "status", schema: { type: "string", enum: ["active", "inactive", "all"] } },
                ],
                responses: { "200": { description: "Paginated PDF documents" } },
            },
            post: {
                tags: ["PDF Documents"],
                summary: "Create a PDF document with a Google Drive link (admin)",
                description: "JSON body with a public Google Drive `fileUrl`, `title`, optional `description`, `displayOrder` and `isActive`",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "fileUrl"],
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    fileUrl: { type: "string", format: "url", example: "https://drive.google.com/file/d/1AbCdEfGh/view" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "201": { description: "PDF document created" } },
            },
        },
        "/admin/pdfs/{id}": {
            get: {
                tags: ["PDF Documents"],
                summary: "Get a single PDF document (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "PDF document retrieved" } },
            },
            put: {
                tags: ["PDF Documents"],
                summary: "Update a PDF document (admin)",
                description: "JSON body with any of: `title`, `description`, `fileUrl`, `displayOrder`, `isActive`",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    fileUrl: { type: "string", format: "url", example: "https://drive.google.com/file/d/1AbCdEfGh/view" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "PDF document updated" } },
            },
            delete: {
                tags: ["PDF Documents"],
                summary: "Delete a PDF document (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "PDF document deleted" } },
            },
        },
        "/admin/pdfs/{id}/status": {
            patch: {
                tags: ["PDF Documents"],
                summary: "Enable or disable a PDF document (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["isActive"],
                                properties: { isActive: { type: "boolean" } },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Status updated" } },
            },
        },
        "/admin/pdfs/reorder": {
            put: {
                tags: ["PDF Documents"],
                summary: "Reorder PDF documents (admin)",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "array",
                                items: {
                                    type: "object",
                                    required: ["id", "displayOrder"],
                                    properties: {
                                        id: { type: "string", format: "uuid" },
                                        displayOrder: { type: "integer" },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "PDF documents reordered" } },
            },
        },
        "/admin/pdfs/stats": {
            get: {
                tags: ["PDF Documents"],
                summary: "Get PDF statistics (admin)",
                security: [{ BearerAuth: [] }],
                responses: { "200": { description: "PDF statistics (total, active)" } },
            },
        },
        "/staff": {
            get: {
                tags: ["Staff"],
                summary: "List active staff (public)",
                description: "Returns all active staff members with their Cloudinary image URLs",
                responses: {
                    "200": {
                        description: "Active staff members",
                        content: {
                            "application/json": {
                                schema: { type: "array", items: { $ref: "#/components/schemas/StaffResponse" } },
                            },
                        },
                    },
                },
            },
        },
        "/admin/staff": {
            get: {
                tags: ["Staff"],
                summary: "List staff (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "page", schema: { type: "integer" } },
                    { in: "query", name: "limit", schema: { type: "integer" } },
                    { in: "query", name: "search", schema: { type: "string" } },
                    { in: "query", name: "status", schema: { type: "string", enum: ["active", "inactive", "all"] } },
                ],
                responses: { "200": { description: "Paginated staff members" } },
            },
            post: {
                tags: ["Staff"],
                summary: "Create a staff member with an image (admin)",
                description: "Multipart/form-data with a `file` (image, uploaded to Cloudinary), `name`, `role`",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["name", "role", "imageUrl", "cloudinaryId"],
                                properties: {
                                    file: { type: "string", format: "binary" },
                                    name: { type: "string" },
                                    role: { type: "string" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "201": { description: "Staff member created" } },
            },
        },
        "/admin/staff/{id}": {
            get: {
                tags: ["Staff"],
                summary: "Get a single staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "Staff member retrieved" } },
            },
            put: {
                tags: ["Staff"],
                summary: "Update a staff member (admin)",
                description: "Multipart/form-data. Send a new `file` to replace the image, or plain fields to update metadata",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                properties: {
                                    file: { type: "string", format: "binary" },
                                    name: { type: "string" },
                                    role: { type: "string" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Staff member updated" } },
            },
            delete: {
                tags: ["Staff"],
                summary: "Delete a staff member (admin)",
                description: "Deletes the record and the Cloudinary image asset",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "Staff member deleted" } },
            },
        },
        "/admin/staff/{id}/status": {
            patch: {
                tags: ["Staff"],
                summary: "Enable or disable a staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["isActive"],
                                properties: { isActive: { type: "boolean" } },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Status updated" } },
            },
        },
        "/admin/staff/reorder": {
            put: {
                tags: ["Staff"],
                summary: "Reorder staff members (admin)",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["orderedIds"],
                                properties: {
                                    orderedIds: {
                                        type: "array",
                                        items: {
                                            type: "object",
                                            required: ["id", "displayOrder"],
                                            properties: {
                                                id: { type: "string", format: "uuid" },
                                                displayOrder: { type: "integer" },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Staff members reordered" } },
            },
        },
        "/branch-staff": {
            get: {
                tags: ["Branch Staff"],
                summary: "List active branch staff (public)",
                description: "Returns all active branch staff members grouped by branch",
                responses: {
                    "200": {
                        description: "Active branch staff members",
                        content: {
                            "application/json": {
                                schema: { type: "array", items: { $ref: "#/components/schemas/BranchStaffResponse" } },
                            },
                        },
                    },
                },
            },
        },
        "/branch-staff/{branchId}": {
            get: {
                tags: ["Branch Staff"],
                summary: "List active staff for a branch (public)",
                parameters: [{ in: "path", name: "branchId", required: true, schema: { type: "string", format: "uuid" } }],
                responses: {
                    "200": {
                        description: "Active branch staff members",
                        content: {
                            "application/json": {
                                schema: { type: "array", items: { $ref: "#/components/schemas/BranchStaffResponse" } },
                            },
                        },
                    },
                },
            },
        },
        "/admin/branch-staff": {
            get: {
                tags: ["Branch Staff"],
                summary: "List branch staff (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [
                    { in: "query", name: "branchId", schema: { type: "string", format: "uuid" }, description: "Filter by branch" },
                    { in: "query", name: "page", schema: { type: "integer" } },
                    { in: "query", name: "limit", schema: { type: "integer" } },
                    { in: "query", name: "search", schema: { type: "string" } },
                    { in: "query", name: "status", schema: { type: "string", enum: ["active", "inactive", "all"] } },
                ],
                responses: { "200": { description: "Paginated branch staff members" } },
            },
            post: {
                tags: ["Branch Staff"],
                summary: "Create a branch staff member (admin)",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["branchId", "name", "designation"],
                                properties: {
                                    branchId: { type: "string", format: "uuid" },
                                    name: { type: "string" },
                                    designation: { type: "string" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "201": { description: "Branch staff member created" } },
            },
        },
        "/admin/branch-staff/reorder": {
            put: {
                tags: ["Branch Staff"],
                summary: "Reorder branch staff members (admin)",
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["orderedIds"],
                                properties: {
                                    orderedIds: {
                                        type: "array",
                                        items: {
                                            type: "object",
                                            required: ["id", "displayOrder"],
                                            properties: {
                                                id: { type: "string", format: "uuid" },
                                                displayOrder: { type: "integer" },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Branch staff members reordered" } },
            },
        },
        "/admin/branch-staff/{id}": {
            get: {
                tags: ["Branch Staff"],
                summary: "Get a single branch staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "Branch staff member retrieved" } },
            },
            put: {
                tags: ["Branch Staff"],
                summary: "Update a branch staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    branchId: { type: "string", format: "uuid" },
                                    name: { type: "string" },
                                    designation: { type: "string" },
                                    displayOrder: { type: "integer" },
                                    isActive: { type: "boolean" },
                                },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Branch staff member updated" } },
            },
            delete: {
                tags: ["Branch Staff"],
                summary: "Delete a branch staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                responses: { "200": { description: "Branch staff member deleted" } },
            },
        },
        "/admin/branch-staff/{id}/status": {
            patch: {
                tags: ["Branch Staff"],
                summary: "Enable or disable a branch staff member (admin)",
                security: [{ BearerAuth: [] }],
                parameters: [{ in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["isActive"],
                                properties: { isActive: { type: "boolean" } },
                            },
                        },
                    },
                },
                responses: { "200": { description: "Status updated" } },
            },
        },
    },
};
exports.swaggerSpec = swaggerDefinition;
//# sourceMappingURL=swagger.js.map