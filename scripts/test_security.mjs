/**
 * Security Verification Test Suite
 * Tests Rate Limiting, Input Sanitization, XSS Neutralization, and Security Headers.
 */

async function runSecurityTests() {
  console.log('====================================================');
  console.log('🔒 Starting OmniTenant PM Security & Penetration Tests');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // --- Test 1: Security Headers & X-Powered-By suppression ---
  console.log('[Test Group 1] Security Headers Verification');
  try {
    const res = await fetch('http://localhost:5000/api/health');
    assert(res.status === 200, 'Health endpoint responds with 200 OK');
    assert(res.headers.get('x-content-type-options') === 'nosniff', 'Header X-Content-Type-Options is nosniff');
    assert(res.headers.get('x-frame-options') === 'DENY', 'Header X-Frame-Options is DENY');
    assert(res.headers.get('x-xss-protection') === '1; mode=block', 'Header X-XSS-Protection is enabled');
    assert(res.headers.get('x-powered-by') === null, 'Header X-Powered-By is suppressed');
    assert(res.headers.has('ratelimit-limit'), 'Global RateLimit-Limit header is returned');
    assert(res.headers.has('ratelimit-remaining'), 'Global RateLimit-Remaining header is returned');
  } catch (err) {
    assert(false, `Test 1 failed with error: ${err.message}`);
  }

  // --- Test 2: Input Sanitization — Prototype Pollution Rejection ---
  console.log('\n[Test Group 2] Prototype Pollution Defense');
  try {
    const res = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'PROJECT_MANAGER',
        'x-tenant-id': 'tenant-main'
      },
      body: '{"title": "Harmless Task", "projectId": "proj-1", "__proto__": {"isAdmin": true}}'
    });
    const data = await res.json();
    assert(res.status === 400, `Prototype pollution rejected with 400 Bad Request (got ${res.status})`);
    assert(data.error?.includes('Malformed') || data.message?.includes('Prototype pollution'), 'Descriptive error message returned');
  } catch (err) {
    assert(false, `Test 2 failed: ${err.message}`);
  }

  // --- Test 3: Input Sanitization — XSS Stripping ---
  console.log('\n[Test Group 3] XSS Tag Neutralization');
  try {
    const res = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'PROJECT_MANAGER',
        'x-tenant-id': 'tenant-main'
      },
      body: JSON.stringify({
        title: 'Task with <script>alert("XSS")</script>Injected Tag',
        description: 'Test <img src=x onerror=alert(1)> description',
        projectId: 'proj-1'
      })
    });
    const data = await res.json();
    assert(res.status === 201, 'Task created with sanitized payload');
    assert(!data.data.title.includes('<script>'), 'Script tag stripped from title');
    assert(!data.data.description.includes('onerror='), 'Event handler onerror stripped from description');
  } catch (err) {
    assert(false, `Test 3 failed: ${err.message}`);
  }

  // --- Test 4: Oversized Payload Rejection (50KB limit) ---
  console.log('\n[Test Group 4] Oversized Payload Rejection');
  try {
    const largeString = 'A'.repeat(60 * 1024); // 60KB
    const res = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'PROJECT_MANAGER',
        'x-tenant-id': 'tenant-main'
      },
      body: JSON.stringify({
        title: 'Oversized Task',
        projectId: 'proj-1',
        description: largeString
      })
    });
    assert(res.status === 413, `Oversized payload rejected with 413 Payload Too Large (got ${res.status})`);
  } catch (err) {
    assert(false, `Test 4 failed: ${err.message}`);
  }

  // --- Test 5: Malformed JSON Syntax Handling ---
  console.log('\n[Test Group 5] Malformed JSON Syntax Handling');
  try {
    const res = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': 'PROJECT_MANAGER',
        'x-tenant-id': 'tenant-main'
      },
      body: '{ title: broken json, without quotes }'
    });
    const data = await res.json();
    assert(res.status === 400, `Malformed JSON rejected with 400 Bad Request (got ${res.status})`);
    assert(data.error?.includes('Malformed'), 'Clean JSON error returned without stack trace leak');
  } catch (err) {
    assert(false, `Test 5 failed: ${err.message}`);
  }

  // --- Test 6: Strict Login Route Rate Limiting (Max 5 attempts / 15 min) ---
  console.log('\n[Test Group 6] Login Route Rate Limiting (Max 5 attempts / 15 min)');
  try {
    let lastStatus = 0;
    let rateLimitExceeded = false;
    let retryAfterHeader = null;

    // Send 6 consecutive login requests
    for (let i = 1; i <= 6; i++) {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'koulik@workspace.saaspm.io',
          password: 'wrong-password'
        })
      });

      lastStatus = res.status;
      const remaining = res.headers.get('ratelimit-remaining');

      if (i <= 5) {
        console.log(`    Attempt ${i}: Status ${res.status} (Remaining: ${remaining})`);
      } else {
        rateLimitExceeded = res.status === 429;
        retryAfterHeader = res.headers.get('retry-after');
        console.log(`    Attempt 6 (Exceeded): Status ${res.status} (Retry-After: ${retryAfterHeader}s)`);
      }
    }

    assert(rateLimitExceeded, '6th login attempt within 15 minutes is blocked with 429 Too Many Requests');
    assert(retryAfterHeader !== null, '429 response includes standard Retry-After header');
  } catch (err) {
    assert(false, `Test 6 failed: ${err.message}`);
  }

  console.log('\n====================================================');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runSecurityTests();
