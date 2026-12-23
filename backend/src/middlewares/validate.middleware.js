import { ApiError } from '../utils/ApiError.js';

// Checks one part of the request against a Joi schema and replaces it with the cleaned values.
// source: 'body' (default), 'query' or 'params'
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const { value, error } = schema.validate(req[source] ?? {}, {
      abortEarly: false,
      errors: { wrap: { label: false } },
    });

    if (error) {
      const errors = error.details.map(({ path, message }) => ({
        field: path.join('.'),
        message,
      }));
      const message =
        source === 'body' ? 'Please correct the highlighted fields' : 'The request is not valid';
      throw new ApiError(400, message, errors);
    }

    // Express 5 makes req.query read-only, so a plain assignment would not work for it.
    Object.defineProperty(req, source, { value, writable: true, configurable: true });
    next();
  };
