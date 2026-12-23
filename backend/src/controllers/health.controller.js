import * as healthService from '../services/health.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

// Controllers translate between HTTP and the service layer.
export const getHealth = (req, res) => {
  const data = healthService.getHealth();
  sendSuccess(res, { message: 'API is healthy', data });
};
