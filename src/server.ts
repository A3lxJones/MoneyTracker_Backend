import app from './app';
import { env, validateEnv } from './config/env';
import { initStorage } from './config/storage';
import { logger } from './utils/logger';

// Start server
async function start(): Promise<void> {
    try {
        // Validate environment variables
        validateEnv();

        // Initialize file storage
        initStorage();

        // Start Express server
        const server = app.listen(env.PORT, () => {
            logger.info(`🚀 Server running on http://localhost:${env.PORT}`);
            logger.info(`📝 Environment: ${env.NODE_ENV}`);
            logger.info(`💾 Using file-based storage`);
        });

        // Graceful shutdown handlers
        const shutdown = (signal: string) => {
            logger.info(`${signal} received. Shutting down gracefully...`);

            server.close(() => {
                logger.info('Server closed');
                process.exit(0);
            });

            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
}

start();
