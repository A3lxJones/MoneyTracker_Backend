import { Router } from 'express';
import authRoutes from './auth.routes';
import exportsRoutes from './exports.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
    res.json({
        success: true,
        data: {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            storage: 'file-based',
        },
    });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/exports', exportsRoutes);

export default router;
