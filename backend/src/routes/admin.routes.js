import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ROLES } from '../models/user.model.js';
import { listUsersSchema, updateUserSchema } from '../validators/admin.validator.js';
import { createCategorySchema, updateCategorySchema } from '../validators/category.validator.js';
import { idParamSchema } from '../validators/common.validator.js';

const router = Router();
const validateId = validate(idParamSchema, 'params');

// Every route in this file is for admins only.
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/statistics', adminController.getStatistics);

router.get('/users', validate(listUsersSchema, 'query'), adminController.listUsers);
router.patch('/users/:id', validateId, validate(updateUserSchema), adminController.updateUser);

router.get('/categories', adminController.listCategories);
router.post('/categories', validate(createCategorySchema), adminController.createCategory);
router.patch(
  '/categories/:id',
  validateId,
  validate(updateCategorySchema),
  adminController.updateCategory
);
router.delete('/categories/:id', validateId, adminController.deleteCategory);

export default router;
