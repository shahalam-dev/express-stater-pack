#!/usr/bin/env node

/**
 * Test script to demonstrate the error handling and logging system
 *
 * This script makes various requests to test different error scenarios
 */

const http = require('http');

const { URL } = require('url');

const { setTimeout } = require('timers');

const BASE_URL = 'http://localhost:3000';

// Test cases
const testCases = [
  {
    name: 'Health Check',
    method: 'GET',
    path: '/health',
    expected: 200,
  },
  {
    name: 'Get All Users',
    method: 'GET',
    path: '/api/users',
    expected: 200,
  },
  {
    name: 'Get Valid User',
    method: 'GET',
    path: '/api/users/1',
    expected: 200,
  },
  {
    name: 'Get Invalid User (Not Found)',
    method: 'GET',
    path: '/api/users/999',
    expected: 404,
  },
  {
    name: 'Get User with Invalid ID (Validation Error)',
    method: 'GET',
    path: '/api/users/abc',
    expected: 400,
  },
  {
    name: 'Create Valid User',
    method: 'POST',
    path: '/api/users',
    body: JSON.stringify({ name: 'Test User', email: 'test@example.com' }),
    expected: 201,
  },
  {
    name: 'Create User Missing Data (Validation Error)',
    method: 'POST',
    path: '/api/users',
    body: JSON.stringify({ name: 'Test User' }), // Missing email
    expected: 400,
  },
  {
    name: 'Non-existent Route (404)',
    method: 'GET',
    path: '/api/nonexistent',
    expected: 404,
  },
  {
    name: 'Security Test - Directory Traversal',
    method: 'GET',
    path: '/api/../../../etc/passwd',
    expected: 404, // Should be caught by not found handler
  },
  {
    name: 'Security Test - Script Injection',
    method: 'GET',
    path: '/api/users?search=<script>alert("xss")</script>',
    expected: 200, // Should log suspicious activity
  },
];

function makeRequest(testCase) {
  return new Promise((resolve, reject) => {
    const url = new URL(testCase.path, BASE_URL);

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: testCase.method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Error-Handling-Test-Script/1.0',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (testCase.body) {
      req.write(testCase.body);
    }

    req.end();
  });
}

async function runTests() {
  console.log('🚀 Starting Error Handling & Logging Tests\n');
  console.log('Make sure your server is running on http://localhost:3000\n');

  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.name}`);
      const response = await makeRequest(testCase);

      const success = response.statusCode === testCase.expected;

      if (success) {
        console.log(`✅ PASSED - Status: ${response.statusCode}`);
        console.log(
          `   Request ID: ${response.headers['x-request-id'] || 'N/A'}`
        );
        passed++;
      } else {
        console.log(
          `❌ FAILED - Expected: ${testCase.expected}, Got: ${response.statusCode}`
        );
        failed++;
      }

      // Show response body for failed requests or validation errors
      if (!success || response.statusCode >= 400) {
        try {
          const parsed = JSON.parse(response.body);
          console.log(`   Response: ${JSON.stringify(parsed, null, 2)}`);
        } catch {
          console.log(`   Response: ${response.body}`);
        }
      }

      console.log(''); // Empty line for readability

      // Small delay between requests
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch (error) {
      console.log(`❌ ERROR - ${error.message}`);
      failed++;
    }
  }

  console.log('\n=== Test Results ===');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📊 Total: ${testCases.length}\n`);

  console.log('💡 Tips:');
  console.log(
    '- Check your server logs to see the structured logging in action'
  );
  console.log('- Look for request IDs in both responses and logs');
  console.log('- Security events should be logged as warnings');
  console.log('- Performance metrics are included in response logs\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(console.error);
