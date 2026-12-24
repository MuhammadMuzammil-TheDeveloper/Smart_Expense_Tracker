import * as adminService from '../services/admin.service.js';
import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getStatistics = async (req, res) => {
  const statistics = await adminService.getStatistics();
  sendSuccess(res, { message: 'Statistics', data: statistics });
};

export const listUsers = async (req, res) => {
  const data = await adminService.listUsers(req.query);
  sendSuccess(res, { message: 'Users', data });
};

export const updateUser = async (req, res) => {
  const user = await adminService.updateUser(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'User saved', data: { user } });
};

export const listCategories = async (req, res) => {
  const categories = await categoryService.listDefaultCategories();
  sendSuccess(res, { message: 'Default categories', data: { categories } });
};

export const createCategory = async (req, res) => {
  const category = await categoryService.createDefaultCategory(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Category added', data: { category } });
};

export const updateCategory = async (req, res) => {
  const category = await categoryService.updateDefaultCategory(req.params.id, req.body);
  sendSuccess(res, { message: 'Category saved', data: { category } });
};

export const deleteCategory = async (req, res) => {
  await categoryService.deleteDefaultCategory(req.params.id);
  sendSuccess(res, { message: 'Category deleted' });
};
