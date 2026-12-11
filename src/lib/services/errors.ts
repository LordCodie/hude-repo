import { AppError, type AppErrorCode } from "../errors/app-error";

export class DomainError extends AppError {
  constructor(
    message: string,
    code:
      | "INVALID_STATE"
      | "NOT_FOUND"
      | "FORBIDDEN"
      | "CONFLICT",
  ) {
    const status =
      code === "NOT_FOUND"
        ? 404
        : code === "FORBIDDEN"
          ? 403
          : 409;
    super(message, code as AppErrorCode, status);
    this.name = "DomainError";
  }
}

export class InvalidStateError extends DomainError {
  constructor(message: string) {
    super(message, "INVALID_STATE");
    this.name = "InvalidStateError";
  }
}

export class ResourceNotFoundError extends DomainError {
  constructor(message: string) {
    super(message, "NOT_FOUND");
    this.name = "ResourceNotFoundError";
  }
}

export class ResourceConflictError extends DomainError {
  constructor(message: string) {
    super(message, "CONFLICT");
    this.name = "ResourceConflictError";
  }
}

export class ForbiddenDomainError extends DomainError {
  constructor(message: string) {
    super(message, "FORBIDDEN");
    this.name = "ForbiddenDomainError";
  }
}
