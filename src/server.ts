import app from './app';
import { env } from './config/env';
import prisma from './config/prisma';

const startServer = async (): Promise<void> => {
    try {
        // Verify database connection
        await prisma.$connect();
        console.log('✅ Database connected successfully.');

        app.listen(env.PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${env.PORT}`);
            console.log(`📋 Health check: http://localhost:${env.PORT}/api/health`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        await prisma.$disconnect();
        process.exit(1);
    }
};

// Graceful shutdown
const shutdown = async (): Promise<void> => {
    console.log('\n🛑 Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
