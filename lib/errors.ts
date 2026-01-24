export class PostError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'PostError';
  }
}

export class PostNotFoundError extends PostError {
  constructor(slug: string) {
    super(`Post with slug "${slug}" not found`, 'POST_NOT_FOUND', 404);
    this.name = 'PostNotFoundError';
  }
}

export class PostValidationError extends PostError {
  constructor(message: string) {
    super(message, 'POST_VALIDATION_ERROR', 400);
    this.name = 'PostValidationError';
  }
}

export class PostStorageError extends PostError {
  constructor(message: string) {
    super(message, 'POST_STORAGE_ERROR', 500);
    this.name = 'PostStorageError';
  }
}

