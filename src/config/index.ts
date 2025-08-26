import { env } from './env';
import { initializeConfig } from './utils';

// Base configuration that applies to all environments
const baseConfig = {
  app: {
    name: 'Express TypeScript Starter',
    version: '1.0.0',
    description: 'A modern Express.js starter template with TypeScript',
  },
  server: {
    port: env.PORT,
    host: 'localhost',
  },
  api: {
    version: env.API_VERSION,
    prefix: env.API_PREFIX,
  },
  security: {
    bcryptRounds: env.BCRYPT_ROUNDS,
    jwt: {
      secret: env.JWT_SECRET,
      expiresIn: env.JWT_EXPIRES_IN,
    },
  },
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  },
  upload: {
    maxFileSize: env.MAX_FILE_SIZE,
    uploadDir: env.UPLOAD_DIR,
  },
} as const;

// Development-specific configuration
const developmentConfig = {
  ...baseConfig,
  database: {
    url: env.DATABASE_URL,
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    name: `${env.DATABASE_NAME}_dev`,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
  },
  redis: {
    url: env.REDIS_URL,
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  },
  cors: {
    origin: env.ALLOWED_ORIGINS,
    credentials: true,
  },
  logging: {
    level: env.LOG_LEVEL,
    format: env.LOG_FORMAT,
  },
  email: {
    service: env.EMAIL_SERVICE,
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    user: env.EMAIL_USER,
    password: env.EMAIL_PASSWORD,
    from: env.EMAIL_FROM,
  },
  // Development-specific settings
  debug: true,
  cache: false,
  minifyAssets: false,
} as const;

// Production-specific configuration
const productionConfig = {
  ...baseConfig,
  database: {
    url: env.DATABASE_URL,
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    name: env.DATABASE_NAME,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
  },
  redis: {
    url: env.REDIS_URL,
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  },
  cors: {
    origin: env.ALLOWED_ORIGINS,
    credentials: true,
  },
  logging: {
    level: 'warn',
    format: 'combined',
  },
  email: {
    service: env.EMAIL_SERVICE,
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    user: env.EMAIL_USER,
    password: env.EMAIL_PASSWORD,
    from: env.EMAIL_FROM,
  },
  // Production-specific settings
  debug: false,
  cache: true,
  minifyAssets: true,
} as const;

// Testing-specific configuration
const testingConfig = {
  ...baseConfig,
  server: {
    ...baseConfig.server,
    port: 0, // Use random port for tests
  },
  database: {
    url: env.DATABASE_URL,
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    name: `${env.DATABASE_NAME}_test`,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
  },
  redis: {
    url: env.REDIS_URL,
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  },
  cors: {
    origin: '*',
    credentials: false,
  },
  logging: {
    level: 'error',
    format: 'dev',
  },
  email: {
    service: 'test',
    host: 'localhost',
    port: 587,
    user: 'test@example.com',
    password: 'password',
    from: 'test@example.com',
  },
  // Testing-specific settings
  debug: false,
  cache: false,
  minifyAssets: false,
} as const;

// Export the appropriate configuration based on NODE_ENV
const configs = {
  development: developmentConfig,
  production: productionConfig,
  testing: testingConfig,
} as const;

export const config = configs[env.NODE_ENV];

// Initialize the config in utils to avoid circular dependency
initializeConfig(config);

// Export individual configurations for testing purposes
export { developmentConfig, productionConfig, testingConfig };

// Export environment variable for easy access
export { env };

// Re-export utility functions
export * from './utils';

// Type exports
export type Config = typeof config;
export type Environment = keyof typeof configs;
