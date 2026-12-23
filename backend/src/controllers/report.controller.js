import * as reportService from '../services/report.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getReport = async (req, res) => {
  const report = await reportService.getReport(req.user.id, req.query);
  sendSuccess(res, { message: 'Report', data: { report } });
};

// format: "pdf" or "csv"
export const downloadReport = (format) => async (req, res) => {
  const file = await reportService.createReportFile(req.user, req.query, format);
  res.attachment(file.fileName).type(file.contentType).send(file.content);
};
