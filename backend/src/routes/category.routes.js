import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
} from '../validators/category.validator.js';
import { idParamSchema } from '../validators/common.validator.js';

const router = Router();

// Every category route needs a logged-in user.
router.use(authenticate);

router.get('/', validate(listCategoriesSchema, 'query'), categoryController.listCategories);
router.post('/', validate(createCategorySchema), categoryController.createCategory);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateCategorySchema),
  categoryController.updateCategory
);
router.delete('/:id', validate(idParamSchema, 'params'), categoryController.deleteCategory);

export default router;
