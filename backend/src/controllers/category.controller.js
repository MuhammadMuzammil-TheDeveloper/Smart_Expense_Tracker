import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listCategories = async (req, res) => {
  const categories = await categoryService.listCategories(req.user.id, req.query);
  sendSuccess(res, { message: 'Categories', data: { categories } });
};

export const createCategory = async (req, res) => {
  const category = await categoryService.createCategory(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Category added', data: { category } });
};

export const updateCategory = async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.user.id, req.body);
  sendSuccess(res, { message: 'Category saved', data: { category } });
};

export const deleteCategory = async (req, res) => {
  await categoryService.deleteCategory(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Category deleted' });
};
