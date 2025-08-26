import type { Request } from 'express';
import { env } from './env';

// We'll get the config from index after it's defined to avoid circular dependency
let config: Config | undefined;

// Define the Config type interface to avoid circular dependency
interface Config {
  app: {
    name: string;
    version: string;
    description: string;
  };
  server: {
    port: number;
    host: string;
  };
  api: {
    version: string;
    prefix: string;
  };
  security: {
    bcryptRounds: number;
    jwt: {
      secret?: string;
      expiresIn: string;
    };
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  database: {
    url?: string;
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  redis: {
    url?: string;
    host: string;
    port: number;
    password?: string;
  };
  email: {
    service?: string;
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    from?: string;
  };
  cors: {
    origin: string[] | string;
    credentials: boolean;
  };
  logging: {
    level: string;
    format: string;
  };
  upload: {
    maxFileSize: number;
    uploadDir: string;
  };
  debug: boolean;
  cache: boolean;
}

/**
 * Initialize the config reference
 */
export const initializeConfig = (configObject: Config): void => {
  config = configObject;
};

/**
 * Check if the application is running in development mode
 */
export const isDevelopment = (): boolean => env.NODE_ENV === 'development';

/**
 * Check if the application is running in production mode
 */
export const isProduction = (): boolean => env.NODE_ENV === 'production';

/**
 * Check if the application is running in testing mode
 */
export const isTesting = (): boolean => env.NODE_ENV === 'testing';

/**
 * Get the current environment
 */
export const getEnvironment = (): string => env.NODE_ENV;

/**
 * Check if debugging is enabled
 */
export const isDebugEnabled = (): boolean => config?.debug || false;

/**
 * Check if caching is enabled
 */
export const isCacheEnabled = (): boolean => config?.cache || false;

/**
 * Get the full server URL
 */
export const getServerUrl = (): string =>
  `http://${config?.server.host || 'localhost'}:${config?.server.port || 3000}`;

/**
 * Get the full API base URL
 */
export const getApiBaseUrl = (): string =>
  `${getServerUrl()}${config?.api.prefix || '/api'}/${config?.api.version || 'v1'}`;

/**
 * Validate required environment variables based on the current environment
 */
export const validateRequiredEnvVars = (): void => {
  const requiredVars: Record<string, string[]> = {
    development: [],
    production: ['JWT_SECRET'],
    testing: [],
  };

  const required = requiredVars[env.NODE_ENV] || [];
  const missing = required.filter((varName) => !process.env[varName]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables for ${env.NODE_ENV}: ${missing.join(', ')}`
    );
  }
};

/**
 * Get database connection string
 */
export const getDatabaseUrl = (): string => {
  if (config?.database?.url) {
    return config.database.url;
  }

  const { host, port, name, user, password } = config?.database || {};
  if (!host || !port || !name) {
    return '';
  }
  const auth = password ? `${user}:${password}` : user;
  return `postgresql://${auth}@${host}:${port}/${name}`;
};

/**
 * Get Redis connection string
 */
export const getRedisUrl = (): string => {
  if (config?.redis?.url) {
    return config.redis.url;
  }

  const { host, port, password } = config?.redis || {};
  if (!host || !port) {
    return '';
  }
  const auth = password ? `:${password}@` : '';
  return `redis://${auth}${host}:${port}`;
};

/**
 * Get CORS configuration
 */
export const getCorsConfig = () => ({
  origin: config?.cors?.origin || ['http://localhost:3000'],
  credentials: config?.cors?.credentials || true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
  ],
});

/**
 * Get rate limiting configuration
 */
export const getRateLimitConfig = () => ({
  windowMs: config?.rateLimit?.windowMs || 900000,
  max: config?.rateLimit?.maxRequests || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Get logging configuration for Morgan
 */
export const getLoggingConfig = () => ({
  format: config?.logging?.format || 'dev',
  skip: (req: Request) => {
    // Skip logging for health checks in production
    if (isProduction() && req.originalUrl === '/health') {
      return true;
    }
    return false;
  },
});

/**
 * Get email configuration
 */
export const getEmailConfig = () => ({
  service: config?.email?.service,
  host: config?.email?.host,
  port: config?.email?.port,
  secure: config?.email?.port === 465, // true for 465, false for other ports
  auth: {
    user: config?.email?.user,
    pass: config?.email?.password,
  },
});

/**
 * Print configuration summary (for debugging)
 */
export const printConfigSummary = (): void => {
  if (isDevelopment()) {
    console.log('\n🔧 Configuration Summary:');
    console.log(`  Environment: ${env.NODE_ENV}`);
    console.log(`  Server: ${getServerUrl()}`);
    console.log(`  API Base: ${getApiBaseUrl()}`);
    console.log(`  Debug: ${config?.debug}`);
    console.log(`  Cache: ${config?.cache}`);
    console.log(`  Log Level: ${config?.logging?.level}`);
    console.log('');
  }
};
