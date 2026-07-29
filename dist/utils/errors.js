"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerError = exports.TooManyRequestsError = exports.ConflictError = exports.NotFoundError = exports.ValidationError = exports.ForbiddenError = exports.AuthorizationError = exports.AuthenticationError = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    errors;
    isOperational;
    constructor(message, statusCode = 500, errors, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
class AuthenticationError extends AppError {
    constructor(message = "Authentication failed", errors) {
        super(message, 401, errors);
    }
}
exports.AuthenticationError = AuthenticationError;
class AuthorizationError extends AppError {
    constructor(message = "Access forbidden", errors) {
        super(message, 403, errors);
    }
}
exports.AuthorizationError = AuthorizationError;
class ForbiddenError extends AppError {
    constructor(message = "Forbidden action", errors) {
        super(message, 403, errors);
    }
}
exports.ForbiddenError = ForbiddenError;
class ValidationError extends AppError {
    constructor(message = "Validation failed", errors) {
        super(message, 422, errors);
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends AppError {
    constructor(message = "Resource not found", errors) {
        super(message, 404, errors);
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends AppError {
    constructor(message = "Resource conflict", errors) {
        super(message, 409, errors);
    }
}
exports.ConflictError = ConflictError;
class TooManyRequestsError extends AppError {
    constructor(message = "Too many requests. Please try again later.", errors) {
        super(message, 429, errors);
    }
}
exports.TooManyRequestsError = TooManyRequestsError;
class InternalServerError extends AppError {
    constructor(message = "Internal server error", errors) {
        super(message, 500, errors, false);
    }
}
exports.InternalServerError = InternalServerError;
//# sourceMappingURL=errors.js.map