import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';
import { isConnectionError } from '../utils/mongoErrors.js';

// Central error handler. Express recognises it by its four parameters, so keep "next".
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ApiError) {
    return sendError(res, error);
  }

  // Bad requests rejected by express.json(), such as malformed JSON or an oversized body.
  if (error.type === 'entity.parse.failed') {
    return sendError(res, { statusCode: 400, message: 'Request body is not valid JSON' });
  }
  if (error.type === 'entity.too.large') {
    return sendError(res, { statusCode: 413, message: 'Request body is too large' });
  }

  // Other requests Express cannot read, such as an unknown character set or a broken address.
  if (error.status >= 400 && error.status < 500) {
    return sendError(res, {
      statusCode: error.status,
      message: 'The request could not be understood',
    });
  }

  // The connection broke while the request was running. See also database.middleware.js.
  if (isConnectionError(error)) {
    console.error('Database not available:', error.name);
    return sendError(res, {
      statusCode: 503,
      message: 'The database is not available right now. Please try again shortly.',
    });
  }

  // Anything else is unexpected: log it here, but never send the details to the client.
  console.error(error);
  return sendError(res, { statusCode: 500, message: 'Something went wrong on the server' });
};
