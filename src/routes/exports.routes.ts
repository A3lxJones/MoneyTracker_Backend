import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { saveBackup, getBackup, listBackups, BackupData } from '../config/storage';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validator';
import Joi from 'joi';

const router = Router();

// All export routes require authentication
router.use(authenticate);

// Validation schema for backup data
const backupSchema = Joi.object({
    accounts: Joi.array().required(),
    transactions: Joi.array().required(),
    categories: Joi.array().required(),
});

// POST /api/exports - Upload/save backup data
router.post('/', validate(backupSchema), async (req, res) => {
    const userId = req.user!.userId;

    const backupData: BackupData = {
        accounts: req.body.accounts,
        transactions: req.body.transactions,
        categories: req.body.categories,
        exportedAt: new Date().toISOString(),
        version: '1.0.0',
    };

    const filename = saveBackup(userId, backupData);

    res.status(201).json({
        success: true,
        data: {
            filename,
            message: 'Backup saved successfully',
        },
    });
});

// GET /api/exports - List all backups for user
router.get('/', async (req, res) => {
    const userId = req.user!.userId;
    const backups = listBackups(userId);

    res.json({
        success: true,
        data: {
            backups: backups.map((filename) => ({
                filename,
                timestamp: parseInt(filename.split('_')[1].replace('.json', '')),
            })),
        },
    });
});

// GET /api/exports/:filename - Download specific backup
router.get('/:filename', async (req, res) => {
    const userId = req.user!.userId;
    const { filename } = req.params;

    const backup = getBackup(userId, filename);

    if (!backup) {
        throw new AppError('Backup not found', 404);
    }

    res.json({
        success: true,
        data: backup,
    });
});

// GET /api/exports/latest - Get most recent backup
router.get('/latest/download', async (req, res) => {
    const userId = req.user!.userId;
    const backups = listBackups(userId);

    if (backups.length === 0) {
        throw new AppError('No backups found', 404);
    }

    // Sort by timestamp (descending) and get latest
    const latest = backups.sort((a, b) => {
        const timestampA = parseInt(a.split('_')[1].replace('.json', ''));
        const timestampB = parseInt(b.split('_')[1].replace('.json', ''));
        return timestampB - timestampA;
    })[0];

    const backup = getBackup(userId, latest);

    res.json({
        success: true,
        data: backup,
    });
});

export default router;
