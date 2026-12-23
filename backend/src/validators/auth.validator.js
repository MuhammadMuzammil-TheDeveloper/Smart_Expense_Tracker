import Joi from 'joi';

const email = Joi.string().trim().lowercase().email().max(254).required().label('Email');

const newPassword = Joi.string()
  .min(8)
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  .max(72, 'utf8')
  .pattern(/[A-Za-z]/)
  .pattern(/\d/)
  .required()
  .label('Password')
  .messages({
    'string.pattern.base': 'Password must contain at least one letter and one number',
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password is too long',
  });

// Fields that are not listed here (such as "role") are rejected.
export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().label('Name').messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be 60 characters or fewer',
  }),
  email,
  password: newPassword,
});

export const loginSchema = Joi.object({
  email,
  password: Joi.string().required().label('Password'),
});

export const forgotPasswordSchema = Joi.object({ email });

export const resetPasswordSchema = Joi.object({
  token: Joi.string().hex().length(64).required().label('Reset token').messages({
    'string.hex': 'This reset link is not valid',
    'string.length': 'This reset link is not valid',
  }),
  password: newPassword,
});
