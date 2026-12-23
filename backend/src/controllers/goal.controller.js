import * as goalService from '../services/goal.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listGoals = async (req, res) => {
  const data = await goalService.listGoals(req.user.id);
  sendSuccess(res, { message: 'Savings goals', data });
};

export const createGoal = async (req, res) => {
  const goal = await goalService.createGoal(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Goal added', data: { goal } });
};

export const updateGoal = async (req, res) => {
  const goal = await goalService.updateGoal(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Goal saved', data: { goal } });
};

export const addSavings = async (req, res) => {
  const goal = await goalService.addSavings(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Savings added', data: { goal } });
};

export const deleteGoal = async (req, res) => {
  await goalService.deleteGoal(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Goal deleted' });
};
