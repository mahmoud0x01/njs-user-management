import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

// --------------- Global Middleware ---------------
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// --------------- Health Check ---------------
app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --------------- API Routes ---------------
app.use('/api', routes);

// --------------- 404 Handler ---------------
app.all('*', (req, res) => {
    res.status(404).json({
        status: 'error',
        message: `Route ${req.method} ${req.originalUrl} not found.`,
    });
});

// --------------- Global Error Handler ---------------
app.use(errorHandler);

export default app;
