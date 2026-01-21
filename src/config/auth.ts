import jwt from 'jsonwebtoken';
import { env } from './env';

export interface JwtPayload {
    userId: string;
    email: string;
    iat?: number;
    exp?: number;
}

// Generate JWT token
export function generateToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: '7d',
    });
}

// Verify JWT token
export function verifyToken(token: string): JwtPayload {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}

// Decode token without verification (for debugging)
export function decodeToken(token: string): JwtPayload | null {
    return jwt.decode(token) as JwtPayload | null;
}
