import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../config/auth';
import { AppError } from './errorHandler';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}

// Authentication middleware
export function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('No token provided', 401);
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = verifyToken(token);
        req.user = decoded;

        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
        } else {
            next(new AppError('Invalid or expired token', 401));
        }
    }
}

// Optional authentication (doesn't fail if no token)
export function optionalAuth(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            req.user = verifyToken(token);
        }

        next();
    } catch {
        // Token invalid, but continue without user
        next();
    }
}
