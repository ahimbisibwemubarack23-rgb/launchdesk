import * as Joi from 'joi';

export const validationSchema = Joi.object({
  // Application
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development'),
  PORT: Joi.number().default(5000),
  APP_URL: Joi.string().uri().required(),
  FRONTEND_URL: Joi.string().uri().required(),
  API_URL: Joi.string().uri().required(),
  CORS_ORIGIN: Joi.string().uri().required(),

  // Security
  JWT_SECRET: Joi.string().min(32).required(),
  APP_SECRET: Joi.string().min(32).required(),

  // Database
  DATABASE_URL: Joi.string()
    .uri()
    .pattern(/postgresql:\/\//)
    .required(),

  // Redis
  REDIS_URL: Joi.string()
    .uri()
    .pattern(/redis:\/\//)
    .required(),

  // Email (SMTP)
  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().required(),
  SMTP_PASS: Joi.string().required(),

  // Email From Addresses
  EMAIL_FROM_SYSTEM: Joi.string().email().required(),
  EMAIL_FROM_NO_REPLY: Joi.string().email().required(),
  EMAIL_FROM_INFO: Joi.string().email().required(),
  EMAIL_FROM_ADMIN: Joi.string().email().required(),

  // Optional: Analytics
  GA_MEASUREMENT_ID: Joi.string().optional(),
  SENTRY_DSN: Joi.string().uri().optional(),
});