import app from './app';
import { config, printConfigSummary, validateRequiredEnvVars } from './config';

// Validate required environment variables
try {
  validateRequiredEnvVars();
} catch (error) {
  console.error('❌ Configuration Error:', error);
  process.exit(1);
}

// Print configuration summary in development
printConfigSummary();

const server = app.listen(config.server.port, () => {
  console.log(`🚀 Server running in ${config.app.name}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 URL: http://${config.server.host}:${config.server.port}`);
  console.log(
    `📋 API: http://${config.server.host}:${config.server.port}${config.api.prefix}/${config.api.version}`
  );
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

export default server;
