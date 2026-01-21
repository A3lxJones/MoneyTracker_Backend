import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from './errorHandler';

// Validation source types
type ValidationSource = 'body' | 'query' | 'params';

// Generic validation middleware factory
export function validate(
    schema: Joi.ObjectSchema,
    source: ValidationSource = 'body'
) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            const messages = error.details.map((detail) => detail.message).join(', ');
            throw new AppError(`Validation error: ${messages}`, 400);
        }

        // Replace with validated and sanitized value
        req[source] = value;
        next();
    };
}

// Common validation schemas
export const commonSchemas = {
    uuid: Joi.string().uuid({ version: 'uuidv4' }),
    email: Joi.string().email().lowercase().trim(),
    password: Joi.string().min(8).max(128),
    pagination: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
    dateRange: Joi.object({
        startDate: Joi.date().iso(),
        endDate: Joi.date().iso().min(Joi.ref('startDate')),
    }),
};
