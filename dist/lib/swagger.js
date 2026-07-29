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
    },
};
exports.swaggerSpec = swaggerDefinition;
//# sourceMappingURL=swagger.js.map