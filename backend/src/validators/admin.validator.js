import Joi from 'joi';
import { ROLES } from '../models/user.model.js';

const role = Joi.string()
  .valid(...Object.values(ROLES))
  .label('Role');

export const listUsersSchema = Joi.object({
  // MongoDB cannot search for a null character.
  search: Joi.string().trim().replace(/\0/g, '').max(100).allow(''),
  role,
  status: Joi.string().valid('active', 'blocked'),
  page: Joi.number().integer().min(1).max(100_000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

export const updateUserSchema = Joi.object({
  role,
  isBlocked: Joi.boolean().strict().label('Blocked'),
})
  .min(1)
  .messages({ 'object.min': 'Send a role or a blocked state to change' });
