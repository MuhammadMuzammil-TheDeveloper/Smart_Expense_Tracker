import * as analyticsService from '../services/analytics.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAnalytics = async (req, res) => {
  const data = await analyticsService.getAnalytics(req.user.id, req.query);
  sendSuccess(res, { message: 'Analytics', data });
};
