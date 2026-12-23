// Every API response has the same outer shape, so the frontend can handle them all alike.
// Success: { success: true, message, data }
// Error:   { success: false, message, errors }

export const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null } = {}) =>
  res.status(statusCode).json({ success: true, message, data });

export const sendError = (res, { statusCode = 500, message, errors = [] }) =>
  res.status(statusCode).json({ success: false, message, errors });
