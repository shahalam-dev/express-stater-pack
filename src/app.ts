import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getCorsConfig, getLoggingConfig, isProduction } from './config';
import routes from './routes';

const app = express();

// Security middleware
app.use(helmet());

// Compression middleware
app.use(compression());

// CORS middleware with configuration
app.use(cors(getCorsConfig()));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware with configuration
const loggingConfig = getLoggingConfig();
app.use(morgan(loggingConfig.format, { skip: loggingConfig.skip }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api', routes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  });
});

// Global error handler
app.use(
  (
    err: Error & { status?: number; name?: string },
    _req: express.Request,
    res: express.Response,
    // eslint-disable-next-line no-unused-vars
    _next: express.NextFunction
  ) => {
    console.error('Error:', err);

    const isDev = !isProduction();

    res.status(err.status || 500).json({
      error: err.name || 'Internal Server Error',
      message: err.message || 'Something went wrong',
      ...(isDev && { stack: err.stack }),
      timestamp: new Date().toISOString(),
    });
  }
);

export default app;
