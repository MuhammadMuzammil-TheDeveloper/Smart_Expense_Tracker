import Joi from 'joi';

// For routes such as /categories/:id
export const idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required().label('Id').messages({
    'string.hex': 'Id is not valid',
    'string.length': 'Id is not valid',
  }),
});
