export class AppError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super("not_found", message, 404);
  }
}

export class ValidationError extends AppError {
  readonly details?: unknown;

  constructor(message = "Invalid input", details?: unknown) {
    super("validation_error", message, 400);
    this.details = details;
  }
}

