import { Router } from 'express';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { authenticate } from '../middleware/auth.middleware';
import { generateToken } from '../config/auth';
import { findUserByEmail, findUserById, createUser, updateUser, StoredUser } from '../config/storage';
import { AppError } from '../middleware/errorHandler';
import { validate, commonSchemas } from '../middleware/validator';
import Joi from 'joi';

const router = Router();

// Validation schemas
const registerSchema = Joi.object({
    email: commonSchemas.email.required(),
    password: commonSchemas.password.required(),
    name: Joi.string().max(255).optional(),
});

const loginSchema = Joi.object({
    email: commonSchemas.email.required(),
    password: Joi.string().required(),
});

const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: commonSchemas.password.required(),
});

// POST /api/auth/register - Create account
router.post('/register', validate(registerSchema), async (req, res) => {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = findUserByEmail(email);
    if (existingUser) {
        throw new AppError('Email already registered', 400);
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Create user
    const now = new Date().toISOString();
    const user: StoredUser = {
        id: uuidv4(),
        email: email.toLowerCase(),
        password_hash,
        name,
        created_at: now,
        updated_at: now,
    };

    createUser(user);

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email });

    res.status(201).json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            token,
        },
    });
});

// POST /api/auth/login - Login
router.post('/login', validate(loginSchema), async (req, res) => {
    const { email, password } = req.body;

    // Find user
    const user = findUserByEmail(email);
    if (!user) {
        throw new AppError('Invalid email or password', 401);
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
        throw new AppError('Invalid email or password', 401);
    }

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email });

    res.json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            token,
        },
    });
});

// POST /api/auth/logout - Logout
router.post('/logout', authenticate, async (_req, res) => {
    // With JWT, logout is handled client-side by removing the token
    res.json({
        success: true,
        data: { message: 'Logged out successfully' },
    });
});

// GET /api/auth/me - Current user
router.get('/me', authenticate, async (req, res) => {
    const user = findUserById(req.user!.userId);

    if (!user) {
        throw new AppError('User not found', 404);
    }

    res.json({
        success: true,
        data: {
            id: user.id,
            email: user.email,
            name: user.name,
            created_at: user.created_at,
        },
    });
});

// POST /api/auth/change-password - Update password
router.post('/change-password', authenticate, validate(changePasswordSchema), async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = findUserById(req.user!.userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
        throw new AppError('Current password is incorrect', 401);
    }

    // Hash new password and update
    const password_hash = await bcrypt.hash(newPassword, 12);
    updateUser(user.id, { password_hash });

    res.json({
        success: true,
        data: { message: 'Password changed successfully' },
    });
});

export default router;
