import * as healthRepository from '../repositories/health.repository.js';
import { ApiError } from '../utils/ApiError.js';

// Services hold the business rules. Here: the API is healthy only when its database is connected.
export const getHealth = () => {
  if (!healthRepository.isDatabaseConnected()) {
    throw new ApiError(503, 'API is running, but the database is not connected');
  }

  return {
    status: 'ok',
    database: 'connected',
    timestamp: new Date().toISOString(),
  };
};
