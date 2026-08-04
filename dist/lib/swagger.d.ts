export declare const swaggerSpec: {
    openapi: string;
    info: {
        title: string;
        version: string;
        description: string;
        contact: {
            name: string;
            email: string;
        };
        license: {
            name: string;
        };
    };
    servers: {
        url: string;
        description: string;
    }[];
    components: {
        securitySchemes: {
            BearerAuth: {
                type: string;
                scheme: string;
                bearerFormat: string;
                description: string;
            };
        };
        schemas: {
            ErrorResponse: {
                type: string;
                properties: {
                    success: {
                        type: string;
                        example: boolean;
                    };
                    message: {
                        type: string;
                        example: string;
                    };
                    statusCode: {
                        type: string;
                        example: number;
                    };
                    errors: {
                        type: string;
                        nullable: boolean;
                        example: {
                            field: string[];
                        };
                    };
                };
            };
            SuccessResponse: {
                type: string;
                properties: {
                    success: {
                        type: string;
                        example: boolean;
                    };
                    message: {
                        type: string;
                        example: string;
                    };
                    data: {
                        type: string;
                        nullable: boolean;
                    };
                    statusCode: {
                        type: string;
                        example: number;
                    };
                };
            };
            PaginatedResponse: {
                type: string;
                properties: {
                    success: {
                        type: string;
                        example: boolean;
                    };
                    message: {
                        type: string;
                    };
                    data: {
                        type: string;
                        items: {
                            type: string;
                        };
                    };
                    meta: {
                        type: string;
                        properties: {
                            page: {
                                type: string;
                                example: number;
                            };
                            limit: {
                                type: string;
                                example: number;
                            };
                            total: {
                                type: string;
                                example: number;
                            };
                            totalPages: {
                                type: string;
                                example: number;
                            };
                            hasNextPage: {
                                type: string;
                                example: boolean;
                            };
                            hasPrevPage: {
                                type: string;
                                example: boolean;
                            };
                        };
                    };
                    statusCode: {
                        type: string;
                        example: number;
                    };
                };
            };
            LoginInput: {
                type: string;
                required: string[];
                properties: {
                    email: {
                        type: string;
                        format: string;
                        example: string;
                    };
                    password: {
                        type: string;
                        format: string;
                        example: string;
                    };
                };
            };
            LoginResponse: {
                type: string;
                properties: {
                    success: {
                        type: string;
                    };
                    message: {
                        type: string;
                    };
                    data: {
                        type: string;
                        properties: {
                            admin: {
                                type: string;
                                properties: {
                                    id: {
                                        type: string;
                                        format: string;
                                    };
                                    email: {
                                        type: string;
                                        format: string;
                                    };
                                    name: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                    lastLoginAt: {
                                        type: string;
                                        format: string;
                                        nullable: boolean;
                                    };
                                };
                            };
                            accessToken: {
                                type: string;
                            };
                        };
                    };
                    statusCode: {
                        type: string;
                        example: number;
                    };
                };
            };
            PdfDocumentResponse: {
                type: string;
                properties: {
                    id: {
                        type: string;
                        format: string;
                    };
                    title: {
                        type: string;
                        example: string;
                    };
                    description: {
                        type: string;
                        nullable: boolean;
                    };
                    fileUrl: {
                        type: string;
                        format: string;
                        example: string;
                    };
                    displayOrder: {
                        type: string;
                        example: number;
                    };
                    isActive: {
                        type: string;
                        example: boolean;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                    updatedAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            StaffResponse: {
                type: string;
                properties: {
                    id: {
                        type: string;
                        format: string;
                    };
                    name: {
                        type: string;
                        example: string;
                    };
                    role: {
                        type: string;
                        example: string;
                    };
                    imageUrl: {
                        type: string;
                        format: string;
                    };
                    cloudinaryId: {
                        type: string;
                    };
                    displayOrder: {
                        type: string;
                        example: number;
                    };
                    isActive: {
                        type: string;
                        example: boolean;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                    updatedAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            BranchStaffResponse: {
                type: string;
                properties: {
                    id: {
                        type: string;
                        format: string;
                    };
                    branchId: {
                        type: string;
                        format: string;
                        example: string;
                    };
                    name: {
                        type: string;
                        example: string;
                    };
                    designation: {
                        type: string;
                        example: string;
                    };
                    displayOrder: {
                        type: string;
                        example: number;
                    };
                    isActive: {
                        type: string;
                        example: boolean;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                    updatedAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            DashboardResponse: {
                type: string;
                properties: {
                    success: {
                        type: string;
                    };
                    data: {
                        type: string;
                        properties: {
                            overview: {
                                type: string;
                            };
                            charts: {
                                type: string;
                            };
                            recentActivity: {
                                type: string;
                            };
                            systemHealth: {
                                type: string;
                            };
                            quickActions: {
                                type: string;
                            };
                            storage: {
                                type: string;
                            };
                            generatedAt: {
                                type: string;
                                format: string;
                            };
                            cached: {
                                type: string;
                            };
                        };
                    };
                    statusCode: {
                        type: string;
                        example: number;
                    };
                };
            };
        };
    };
    paths: {
        "/auth/login": {
            post: {
                tags: string[];
                summary: string;
                description: string;
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                $ref: string;
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: string;
                                };
                            };
                        };
                    };
                    "401": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: string;
                                };
                            };
                        };
                    };
                    "429": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: string;
                                };
                            };
                        };
                    };
                };
            };
        };
        "/auth/logout": {
            post: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                    "401": {
                        description: string;
                    };
                };
            };
        };
        "/auth/me": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                    "401": {
                        description: string;
                    };
                };
            };
        };
        "/auth/refresh": {
            post: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                    "401": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard": {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: string;
                                };
                            };
                        };
                    };
                    "401": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard/overview": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard/charts": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard/recent-activity": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard/system": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/dashboard/storage": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/clients": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/branches": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/leadership": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/executive": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/vigilance": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/gallery": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/gallery/videos": {
            get: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/contact": {
            post: {
                tags: string[];
                summary: string;
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/newsletter/subscribe": {
            post: {
                tags: string[];
                summary: string;
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/newsletter/unsubscribe": {
            post: {
                tags: string[];
                summary: string;
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/settings": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/backups": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/backups/manual": {
            post: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/backups/schedule": {
            post: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/system/maintenance": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            patch: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/system/features": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            patch: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/security/audit": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        format?: undefined;
                    };
                    description: string;
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        format: string;
                    };
                    description: string;
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/security/logins": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum?: undefined;
                    };
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum: string[];
                    };
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/security/events": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum?: undefined;
                    };
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum: string[];
                    };
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/security/health": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/security/dashboard": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/pdfs": {
            get: {
                tags: string[];
                summary: string;
                description: string;
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    type: string;
                                    items: {
                                        $ref: string;
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        "/pdfs/{id}/download": {
            get: {
                tags: string[];
                summary: string;
                description: string;
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                    "404": {
                        description: string;
                    };
                };
            };
        };
        "/admin/pdfs": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum?: undefined;
                    };
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum: string[];
                    };
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            post: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    title: {
                                        type: string;
                                    };
                                    description: {
                                        type: string;
                                    };
                                    fileUrl: {
                                        type: string;
                                        format: string;
                                        example: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/admin/pdfs/{id}": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            put: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                properties: {
                                    title: {
                                        type: string;
                                    };
                                    description: {
                                        type: string;
                                    };
                                    fileUrl: {
                                        type: string;
                                        format: string;
                                        example: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            delete: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/pdfs/{id}/status": {
            patch: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/pdfs/reorder": {
            put: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                items: {
                                    type: string;
                                    required: string[];
                                    properties: {
                                        id: {
                                            type: string;
                                            format: string;
                                        };
                                        displayOrder: {
                                            type: string;
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/pdfs/stats": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/staff": {
            get: {
                tags: string[];
                summary: string;
                description: string;
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    type: string;
                                    items: {
                                        $ref: string;
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        "/admin/staff": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum?: undefined;
                    };
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum: string[];
                    };
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            post: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    file: {
                                        type: string;
                                        format: string;
                                    };
                                    name: {
                                        type: string;
                                    };
                                    role: {
                                        type: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/admin/staff/{id}": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            put: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: string;
                                properties: {
                                    file: {
                                        type: string;
                                        format: string;
                                    };
                                    name: {
                                        type: string;
                                    };
                                    role: {
                                        type: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            delete: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/staff/{id}/status": {
            patch: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/staff/reorder": {
            put: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    orderedIds: {
                                        type: string;
                                        items: {
                                            type: string;
                                            required: string[];
                                            properties: {
                                                id: {
                                                    type: string;
                                                    format: string;
                                                };
                                                displayOrder: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/branch-staff": {
            get: {
                tags: string[];
                summary: string;
                description: string;
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    type: string;
                                    items: {
                                        $ref: string;
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        "/branch-staff/{branchId}": {
            get: {
                tags: string[];
                summary: string;
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                        content: {
                            "application/json": {
                                schema: {
                                    type: string;
                                    items: {
                                        $ref: string;
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        "/admin/branch-staff": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: ({
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        format: string;
                        enum?: undefined;
                    };
                    description: string;
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        format?: undefined;
                        enum?: undefined;
                    };
                    description?: undefined;
                } | {
                    in: string;
                    name: string;
                    schema: {
                        type: string;
                        enum: string[];
                        format?: undefined;
                    };
                    description?: undefined;
                })[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            post: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    branchId: {
                                        type: string;
                                        format: string;
                                    };
                                    name: {
                                        type: string;
                                    };
                                    designation: {
                                        type: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "201": {
                        description: string;
                    };
                };
            };
        };
        "/admin/branch-staff/reorder": {
            put: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    orderedIds: {
                                        type: string;
                                        items: {
                                            type: string;
                                            required: string[];
                                            properties: {
                                                id: {
                                                    type: string;
                                                    format: string;
                                                };
                                                displayOrder: {
                                                    type: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/branch-staff/{id}": {
            get: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            put: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                properties: {
                                    branchId: {
                                        type: string;
                                        format: string;
                                    };
                                    name: {
                                        type: string;
                                    };
                                    designation: {
                                        type: string;
                                    };
                                    displayOrder: {
                                        type: string;
                                    };
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
            delete: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
        "/admin/branch-staff/{id}/status": {
            patch: {
                tags: string[];
                summary: string;
                security: {
                    BearerAuth: never[];
                }[];
                parameters: {
                    in: string;
                    name: string;
                    required: boolean;
                    schema: {
                        type: string;
                        format: string;
                    };
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        "application/json": {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    isActive: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    "200": {
                        description: string;
                    };
                };
            };
        };
    };
};
//# sourceMappingURL=swagger.d.ts.map