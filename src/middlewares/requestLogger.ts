import { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../config/logger';

// Custom extended request interface
interface ExtendedRequest extends Request {
  requestId: string;
  startTime: number;
}

// Generate unique request ID middleware
export const requestId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const extendedReq = req as ExtendedRequest;
  extendedReq.requestId = uuidv4();
  extendedReq.startTime = Date.now();
  res.setHeader('X-Request-ID', extendedReq.requestId);
  next();
};

// Enhanced request logging middleware
export const requestLogger = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const extendedReq = req as ExtendedRequest;
  const { method, originalUrl, ip, headers } = req;

  // Log incoming request
  logger.info('Incoming request', {
    requestId: extendedReq.requestId,
    request: {
      method,
      url: originalUrl,
      ip,
      userAgent: headers['user-agent'],
      contentType: headers['content-type'],
      contentLength: headers['content-length'],
      referer: headers.referer,
      origin: headers.origin,
    },
    timestamp: new Date().toISOString(),
  });

  next();
};

// Enhanced response logging middleware
export const responseLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const extendedReq = req as ExtendedRequest;

  // Store original res.end function
  const originalEnd = res.end.bind(res);

  // Override res.end to capture response details
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  res.end = function (...args: any[]) {
    const responseTime = Date.now() - extendedReq.startTime;

    // Log response details
    logger.info('Outgoing response', {
      requestId: extendedReq.requestId,
      request: {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
      },
      response: {
        statusCode: res.statusCode,
        statusMessage: res.statusMessage,
        contentLength: res.get('content-length'),
        contentType: res.get('content-type'),
      },
      performance: {
        responseTime: `${responseTime}ms`,
        responseTimeMs: responseTime,
      },
      timestamp: new Date().toISOString(),
    });

    // Call original end function with all arguments
    return originalEnd(...args);
  };

  next();
};

// Security logging middleware
export const securityLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const extendedReq = req as ExtendedRequest;

  const suspiciousPatterns = [
    /(\.\.\/)|(\.\.\\)/, // Directory traversal
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, // Script injection
    /union\s+(all\s+)?select/i, // SQL injection
    /(exec(\s|\+)+(s|x)p\w+)/i, // Command injection
  ];

  const { originalUrl, method, ip, headers } = req;

  // Check for suspicious patterns in URL
  const isSuspicious = suspiciousPatterns.some((pattern) =>
    pattern.test(originalUrl)
  );

  if (isSuspicious) {
    logger.warn('Suspicious request detected', {
      requestId: extendedReq.requestId,
      security: {
        type: 'suspicious_pattern',
        severity: 'medium',
        pattern_matched: true,
      },
      request: {
        method,
        url: originalUrl,
        ip,
        userAgent: headers['user-agent'],
        referer: headers.referer,
      },
      timestamp: new Date().toISOString(),
    });
  }

  // Log potential brute force attempts (multiple failed auth attempts)
  if (res.statusCode === 401 || res.statusCode === 403) {
    logger.warn('Authentication failure', {
      requestId: extendedReq.requestId,
      security: {
        type: 'auth_failure',
        severity: 'high',
        status_code: res.statusCode,
      },
      request: {
        method,
        url: originalUrl,
        ip,
        userAgent: headers['user-agent'],
      },
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

// Rate limiting logging
export const rateLimitLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const extendedReq = req as ExtendedRequest;

  // This would typically be used with express-rate-limit
  const rateLimitHeaders = {
    limit: res.get('X-RateLimit-Limit'),
    remaining: res.get('X-RateLimit-Remaining'),
    reset: res.get('X-RateLimit-Reset'),
  };

  if (rateLimitHeaders.limit) {
    logger.info('Rate limit info', {
      requestId: extendedReq.requestId,
      rateLimit: rateLimitHeaders,
      request: {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
      },
      timestamp: new Date().toISOString(),
    });
  }

  next();
};
