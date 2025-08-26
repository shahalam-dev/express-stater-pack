// Minimal test server
console.log('🔍 Starting minimal server test...');

try {
  console.log('📦 Loading dependencies...');
  const express = require('express');
  console.log('✅ Express loaded');

  console.log('🔧 Creating app...');
  const app = express();

  console.log('🛣️  Adding basic route...');
  app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Basic server working' });
  });

  console.log('🚀 Starting server...');
  const port = process.env.PORT || 3000;

  const server = app.listen(port, () => {
    console.log(`✅ Server running on port ${port}`);
    console.log(`🌐 Visit: http://localhost:${port}/health`);
  });

  server.on('error', (error) => {
    console.error('❌ Server error:', error);
  });
} catch (error) {
  console.error('❌ Error occurred:', error);
  console.error('📚 Stack trace:', error.stack);
  process.exit(1);
}

console.log('🎉 Server initialization completed');
