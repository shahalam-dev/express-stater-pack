// Debug version of server.ts to identify the issue
console.log('🔍 Starting debug server...');

try {
  console.log('1️⃣ Loading basic modules...');

  // Test dotenv loading
  console.log('📋 Loading dotenv...');
  require('dotenv').config();
  console.log('✅ dotenv loaded');

  // Test app import
  console.log('📱 Loading app...');
  const app = require('./dist/app.js').default;
  console.log('✅ app loaded');

  // Test config import (this might be the issue)
  console.log('⚙️ Loading config...');
  const {
    config,
    printConfigSummary,
    validateRequiredEnvVars,
  } = require('./dist/config');
  console.log('✅ config loaded');

  // Test validation
  console.log('🔍 Validating environment variables...');
  validateRequiredEnvVars();
  console.log('✅ Environment validation passed');

  // Test config summary
  console.log('📊 Printing config summary...');
  printConfigSummary();
  console.log('✅ Config summary printed');

  // Start server
  console.log('🚀 Starting server...');
  const server = app.listen(config.server.port, () => {
    console.log(`✅ Server running on port ${config.server.port}`);
  });

  server.on('error', (error) => {
    console.error('❌ Server error:', error);
  });
} catch (error) {
  console.error('❌ Error occurred at step:', error.message);
  console.error('📚 Full error:', error);
  console.error('🔍 Stack trace:', error.stack);
  process.exit(1);
}

console.log('🎉 Debug server completed');
