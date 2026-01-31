import Joi from 'joi';

export const validateSchema = (data: any, schema: Joi.ObjectSchema): { valid: boolean; errors?: string[] } => {
  const result = schema.validate(data, { abortEarly: false });
  
  if (result.error) {
    return {
      valid: false,
      errors: result.error.details.map(d => d.message)
    };
  }
  
  return { valid: true };
};

// Common schemas
export const schemas = {
  user: Joi.object({
    id: Joi.number().required(),
    name: Joi.string().required(),
    username: Joi.string().required(),
    email: Joi.string().email().required(),
    address: Joi.object({
      street: Joi.string(),
      suite: Joi.string(),
      city: Joi.string(),
      zipcode: Joi.string(),
      geo: Joi.object({
        lat: Joi.string(),
        lng: Joi.string()
      })
    }),
    phone: Joi.string(),
    website: Joi.string(),
    company: Joi.object({
      name: Joi.string(),
      catchPhrase: Joi.string(),
      bs: Joi.string()
    })
  }),

  post: Joi.object({
    userId: Joi.number().required(),
    id: Joi.number().required(),
    title: Joi.string().required(),
    body: Joi.string().required()
  }),

  comment: Joi.object({
    postId: Joi.number().required(),
    id: Joi.number().required(),
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    body: Joi.string().required()
  })
};
