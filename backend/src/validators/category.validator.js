import Joi from 'joi';
import { CATEGORY_ICONS, CATEGORY_TYPES } from '../models/category.model.js';
import { visibleTextField } from './common.validator.js';

const name = visibleTextField('Enter a name')
  .max(30)
  .label('Name')
  .messages({
    'string.max': 'Name must be 30 characters or fewer',
  });

const type = Joi.string()
  .valid(...CATEGORY_TYPES)
  .label('Type');

const icon = Joi.string()
  .valid(...CATEGORY_ICONS)
  .label('Icon')
  .messages({ 'any.only': 'Choose one of the available icons' });

export const listCategoriesSchema = Joi.object({ type });

export const createCategorySchema = Joi.object({
  name: name.required(),
  type: type.required(),
  icon: icon.default('tag'),
});

// The type is fixed after creation, because transactions will depend on it.
export const updateCategorySchema = Joi.object({ name, icon })
  .min(1)
  .messages({ 'object.min': 'Send a name or an icon to change' });
