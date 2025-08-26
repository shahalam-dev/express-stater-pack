# Error Handling & Logging System

This Express TypeScript starter now includes a comprehensive error handling and logging system with the following features:

## 📋 Features

### ✅ Global Error Handler Middleware

- **Consistent Error Responses**: Standardized error response format across the application
- **Environment-aware**: Shows stack traces only in development mode
- **HTTP Status Code Mapping**: Automatic mapping of different error types to appropriate HTTP status codes
- **Request Context**: Includes request information in error responses

### ✅ Custom Error Classes

- **AppError**: Base error class with status codes and operational flags
- **ValidationError**: For input validation failures (400)
- **NotFoundError**: For resource not found scenarios (404)
- **UnauthorizedError**: For authentication failures (401)
- **ForbiddenError**: For authorization failures (403)
- **ConflictError**: For resource conflicts (409)
- **InternalServerError**: For server errors (500)
- **BadRequestError**: For malformed requests (400)

### ✅ Structured Logging with Winston

- **Multiple Transports**: Console logging for development, file rotation for production
- **Log Levels**: Error, warn, info, debug levels with environment-based configuration
- **Daily File Rotation**: Automatic log file rotation with size and age limits
- **Exception & Rejection Handling**: Automatic logging of uncaught exceptions and promise rejections
- **Structured Data**: JSON-formatted logs with consistent metadata

### ✅ Request/Response Logging Middleware

- **Request ID Tracking**: Unique ID for each request across the entire request lifecycle
- **Performance Metrics**: Response time tracking and logging
- **Security Logging**: Detection and logging of suspicious request patterns
- **Rate Limit Logging**: Integration with rate limiting for monitoring
- **Request/Response Details**: Comprehensive logging of HTTP request and response data

## 🚀 Usage Examples

### Using Custom Errors

```typescript
import { NotFoundError, ValidationError } from '../errors';

// In your controller
export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError('User ID is required');
    }

    const user = await userService.findById(id);

    if (!user) {
      throw new NotFoundError(\`User with ID \${id}\`);
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error); // Pass to global error handler
  }
};
```

### Using Async Handler Wrapper

```typescript
import { asyncHandler } from '../middlewares';

// Automatically catches and forwards async errors
export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const users = await userService.findAll();

  // If this throws, it's automatically caught
  if (!users) {
    throw new InternalServerError('Failed to fetch users');
  }

  res.json({ success: true, data: users });
});
```

### Structured Logging

```typescript
import { logger } from '../config/logger';

// Log with context
logger.info('User action completed', {
  requestId: req.requestId,
  userId: user.id,
  action: 'profile_update',
  duration: Date.now() - startTime,
});

// Error logging
logger.error('Database connection failed', {
  requestId: req.requestId,
  error: error.message,
  stack: error.stack,
  database: 'users',
});
```

## 📁 Project Structure

```
src/
├── errors/
│   ├── AppError.ts       # Base error class and custom error types
│   └── index.ts          # Error exports
├── config/
│   └── logger/
│       ├── winston.ts    # Winston logger configuration
│       └── index.ts      # Logger exports
├── middlewares/
│   ├── errorHandler.ts   # Global error handler middleware
│   ├── requestLogger.ts  # Request/response logging middleware
│   └── index.ts          # Middleware exports
└── app.ts               # Main app with middleware setup
```

## 🔧 Configuration

### Environment Variables

```bash
# Logging Configuration
LOG_LEVEL=info                    # error, warn, info, debug
NODE_ENV=development             # development, production
SERVICE_NAME=express-starter     # Service identifier in logs

# Optional: Custom log directory
LOG_DIR=./logs
```

### Winston Logger Features

- **Development**: Console logging with colors and readable format
- **Production**: File logging with daily rotation
- **Log Retention**: 14 days by default, configurable
- **File Size Limits**: 20MB per file, automatically rotated
- **Exception Handling**: Uncaught exceptions logged to separate file
- **Rejection Handling**: Unhandled promise rejections logged

## 📊 Log File Structure

```
logs/
├── combined-2024-01-15.log    # All logs
├── error-2024-01-15.log       # Error level logs only
├── exceptions-2024-01-15.log  # Uncaught exceptions
└── rejections-2024-01-15.log  # Unhandled rejections
```

## 🔍 Request ID Tracking

Every request gets a unique UUID that appears in:

- Response headers (\`X-Request-ID\`)
- All log entries for that request
- Error responses
- Performance metrics

This enables easy correlation between logs, errors, and user reports.

## 🛡️ Security Features

### Suspicious Pattern Detection

The system automatically detects and logs:

- Directory traversal attempts (\`../\`, \`..\\\`)
- Script injection attempts (\`<script>\`)
- SQL injection patterns (\`UNION SELECT\`)
- Command injection attempts

### Authentication Monitoring

- Logs all authentication failures (401/403 responses)
- Includes IP, User-Agent, and request details
- Suitable for integration with intrusion detection systems

## 🎯 Error Response Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "message": "User with ID 999 not found",
    "code": "NOT_FOUND",
    "statusCode": 404,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "path": "/api/users/999",
    "method": "GET",
    "stack": "Error stack (development only)"
  }
}
```

## 🧪 Testing

Run the included test script to verify error handling:

```bash
# Start your server first
npm run dev

# In another terminal, run tests
node test-error-handling.js
```

The test script covers:

- ✅ Successful requests
- ❌ Not found errors (404)
- ❌ Validation errors (400)
- 🔒 Security pattern detection
- 📊 Performance logging
- 🆔 Request ID tracking

## 📈 Production Considerations

1. **Log Aggregation**: Consider using log aggregation services (ELK stack, Splunk, etc.)
2. **Monitoring**: Set up alerts for error rates and patterns
3. **Performance**: Monitor log file sizes and rotation
4. **Security**: Regularly review security logs for suspicious patterns
5. **Retention**: Adjust log retention based on compliance requirements

## 🔄 Integration with Monitoring

The structured logs are designed to integrate with:

- **APM Tools**: New Relic, DataDog, AppDynamics
- **Log Management**: ELK Stack, Splunk, CloudWatch
- **Error Tracking**: Sentry, Rollbar, Bugsnag
- **Metrics**: Prometheus, Grafana

## 📚 Best Practices

1. **Always use custom error classes** instead of generic Error objects
2. **Include request context** in all log messages
3. **Use appropriate log levels** (error for actual errors, warn for security events)
4. **Don't log sensitive data** (passwords, tokens, personal information)
5. **Use async handlers** for route handlers to avoid unhandled promise rejections
6. **Monitor error rates** and set up alerts for unusual patterns

## 🤝 Contributing

When adding new error types:

1. Extend the \`AppError\` class
2. Use appropriate HTTP status codes
3. Include descriptive error codes
4. Update the exports in \`errors/index.ts\`
5. Add documentation and examples
