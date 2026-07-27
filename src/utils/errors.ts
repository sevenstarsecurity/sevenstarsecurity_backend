export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: any;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, errors?: any, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Authentication failed", errors?: any) {
    super(message, 401, errors);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = "Access forbidden", errors?: any) {
    super(message, 403, errors);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden action", errors?: any) {
    super(message, 403, errors);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", errors?: any) {
    super(message, 422, errors);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", errors?: any) {
    super(message, 404, errors);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict", errors?: any) {
    super(message, 409, errors);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests. Please try again later.", errors?: any) {
    super(message, 429, errors);
  }
}

export class InternalServerError extends AppError {
  constructor(message = "Internal server error", errors?: any) {
    super(message, 500, errors, false);
  }
}
