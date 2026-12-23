// An error whose message is safe to send to the client.
// Throw it from any layer: throw new ApiError(404, 'Transaction not found')
export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
