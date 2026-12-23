import * as budgetService from '../services/budget.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listBudgets = async (req, res) => {
  const data = await budgetService.listBudgets(req.user.id, req.query.month);
  sendSuccess(res, { message: 'Budgets', data });
};

export const createBudget = async (req, res) => {
  const budget = await budgetService.createBudget(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Budget added', data: { budget } });
};

export const copyPreviousMonth = async (req, res) => {
  const copied = await budgetService.copyPreviousMonth(req.user.id, req.body.month);
  sendSuccess(res, { message: 'Budgets copied', data: { copied } });
};

export const updateBudget = async (req, res) => {
  const budget = await budgetService.updateBudget(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Budget saved', data: { budget } });
};

export const deleteBudget = async (req, res) => {
  await budgetService.deleteBudget(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Budget deleted' });
};
