import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { logger } from './config/logger';
import {
  globalErrorHandler,
  notFoundHandler,
  rateLimitLogger,
  requestId,
  requestLogger,
  responseLogger,
  securityLogger,
} from './middlewares';
import routes from './routes'; // Fix import name

// Custom extended request interface
interface ExtendedRequest extends express.Request {
  requestId: string;
  startTime: number;
}

const app = express();

// Basic security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  })
);

// Request parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// HTTP request logger (Morgan) - for basic access logs
app.use(morgan('combined'));

// Custom logging and security middleware
app.use(requestId); // Generate unique request ID
app.use(requestLogger); // Log incoming requests
app.use(responseLogger); // Log outgoing responses
app.use(securityLogger); // Security monitoring
app.use(rateLimitLogger); // Rate limiting logs

// Health check endpoint
app.get('/health', (req: express.Request, res: express.Response) => {
  // Type assertion for requestId property
  const extendedReq = req as ExtendedRequest;

  logger.info('Health check accessed', { requestId: extendedReq.requestId });

  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    requestId: extendedReq.requestId,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes
app.use('/api', routes); // Fix route usage

// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(globalErrorHandler);

export default app;
