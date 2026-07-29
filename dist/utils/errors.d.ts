export declare class AppError extends Error {
    readonly statusCode: number;
    readonly errors?: any;
    readonly isOperational: boolean;
    constructor(message: string, statusCode?: number, errors?: any, isOperational?: boolean);
}
export declare class AuthenticationError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class AuthorizationError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class ForbiddenError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class ValidationError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class NotFoundError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class ConflictError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class TooManyRequestsError extends AppError {
    constructor(message?: string, errors?: any);
}
export declare class InternalServerError extends AppError {
    constructor(message?: string, errors?: any);
}
//# sourceMappingURL=errors.d.ts.map