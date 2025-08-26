# Environment & Configuration Management

This project uses a comprehensive environment and configuration management system built with Zod for validation and type safety.

## 🗂️ Configuration Structure

```
src/config/
├── env.ts        # Environment variable validation with Zod
├── index.ts      # Main configuration with environment-specific settings
└── utils.ts      # Utility functions for configuration management
```

## 🔧 Environment Variables

Copy `.env.example` to `.env` and configure your environment variables:

```bash
cp .env.example .env
```

### Required Variables by Environment

**Development:**

- No required variables (defaults provided)

**Production:**

- `JWT_SECRET` - Must be at least 32 characters long

**Testing:**

- No required variables (uses test-specific defaults)

## 📋 Available Environment Variables

### Server Configuration

- `NODE_ENV` - Application environment (development/production/testing)
- `PORT` - Server port (default: 3000)

### Database Configuration

- `DATABASE_URL` - Complete database connection string (optional)
- `DATABASE_HOST` - Database host (default: localhost)
- `DATABASE_PORT` - Database port (default: 5432)
- `DATABASE_NAME` - Database name (default: express_app)
- `DATABASE_USER` - Database user (default: root)
- `DATABASE_PASSWORD` - Database password (default: empty)

### JWT Configuration

- `JWT_SECRET` - Secret key for JWT tokens (required in production)
- `JWT_EXPIRES_IN` - Token expiration time (default: 24h)

### CORS Configuration

- `ALLOWED_ORIGINS` - Comma-separated list of allowed origins

### Logging Configuration

- `LOG_LEVEL` - Log level (error/warn/info/debug, default: info)
- `LOG_FORMAT` - Morgan log format (combined/common/dev/short/tiny, default: dev)

### Rate Limiting

- `RATE_LIMIT_WINDOW_MS` - Time window in milliseconds (default: 900000)
- `RATE_LIMIT_MAX_REQUESTS` - Max requests per window (default: 100)

### Security

- `BCRYPT_ROUNDS` - BCrypt hashing rounds (default: 12)

### Redis Configuration

- `REDIS_URL` - Complete Redis connection string (optional)
- `REDIS_HOST` - Redis host (default: localhost)
- `REDIS_PORT` - Redis port (default: 6379)
- `REDIS_PASSWORD` - Redis password (optional)

### Email Configuration

- `EMAIL_SERVICE` - Email service provider
- `EMAIL_HOST` - SMTP host
- `EMAIL_PORT` - SMTP port
- `EMAIL_USER` - SMTP username
- `EMAIL_PASSWORD` - SMTP password
- `EMAIL_FROM` - Default sender email

### File Upload

- `MAX_FILE_SIZE` - Maximum file size in bytes (default: 5MB)
- `UPLOAD_DIR` - Upload directory (default: ./uploads)

### API Configuration

- `API_VERSION` - API version (default: v1)
- `API_PREFIX` - API prefix (default: /api)

## 🚀 Usage Examples

### Basic Usage

```typescript
import { config, env } from './config';

// Access configuration
console.log(`Server running on port ${config.server.port}`);
console.log(`Environment: ${env.NODE_ENV}`);
```

### Using Utility Functions

```typescript
import {
  isDevelopment,
  isProduction,
  getServerUrl,
  getApiBaseUrl,
  getCorsConfig,
  getRateLimitConfig,
} from './config';

// Environment checks
if (isDevelopment()) {
  console.log('Running in development mode');
}

if (isProduction()) {
  console.log('Running in production mode');
}

// Get URLs
const serverUrl = getServerUrl(); // http://localhost:5500
const apiBaseUrl = getApiBaseUrl(); // http://localhost:5500/api/v1

// Get configurations for middleware
app.use(cors(getCorsConfig()));
app.use(rateLimit(getRateLimitConfig()));
```

### Database Connection

```typescript
import { getDatabaseUrl, config } from './config';

// Get connection URL (uses DATABASE_URL if available, otherwise builds from parts)
const connectionUrl = getDatabaseUrl();

// Or access individual database config
const dbConfig = config.database;
console.log(`Connecting to ${dbConfig.host}:${dbConfig.port}/${dbConfig.name}`);
```

### Email Configuration

```typescript
import { getEmailConfig } from './config';
import nodemailer from 'nodemailer';

const emailConfig = getEmailConfig();
const transporter = nodemailer.createTransporter(emailConfig);
```

## 🏗️ Environment-Specific Configuration

The system automatically loads different configurations based on `NODE_ENV`:

- **Development**: Debug enabled, detailed logging, development database
- **Production**: Optimized settings, minimal logging, production database
- **Testing**: Isolated settings, minimal logging, test database

## ✅ Validation

Environment variables are validated using Zod schemas with:

- Type checking and transformation
- Custom validation rules
- Helpful error messages
- Default values

Invalid configuration will prevent the application from starting with clear error messages.

## 🔒 Security Best Practices

1. **Never commit sensitive data** - Use `.env.example` for documentation
2. **Use strong JWT secrets** - Minimum 32 characters in production
3. **Validate origins** - Set specific allowed origins for CORS
4. **Configure rate limiting** - Protect against abuse
5. **Use environment-specific settings** - Different configs for dev/prod/test

## 🚨 Troubleshooting

### Common Issues

1. **"Environment validation failed"**
   - Check that all required environment variables are set
   - Verify variable names and formats match the schema

2. **"Module not found" errors**
   - Ensure all configuration files are properly exported
   - Check for circular dependencies

3. **Type errors**
   - Verify environment variables match expected types
   - Check that transformations are working correctly

### Debug Configuration

In development mode, the configuration summary is automatically printed on startup:

```
🔧 Configuration Summary:
  Environment: development
  Server: http://localhost:5500
  API Base: http://localhost:5500/api/v1
  Debug: true
  Cache: false
  Log Level: info
```
