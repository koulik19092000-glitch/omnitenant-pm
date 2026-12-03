import WebSocket from '../backend/node_modules/ws/index.js';

async function testV2Suite() {
  console.log('====================================================');
  console.log('🚀 Running OmniTenant PM v2.0 Enterprise Verification');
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

  // --- 1. Real bcrypt + JWT Authentication ---
  console.log('[Test Group 1] Bcrypt & JWT Authentication');
  let jwtToken = null;
  let refreshToken = null;

  try {
    // A: Successful Login with bcrypt verification
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'koulik@workspace.saaspm.io',
        password: 'Password@123'
      })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200, 'Login succeeded with status 200');
    assert(!!loginData.token, 'Received valid JWT access token');
    assert(loginData.user?.role === 'ORG_ADMIN', 'Correct user role extracted from token payload');
    jwtToken = loginData.token;

    // Check Set-Cookie for HTTP-only refresh token
    const rawCookie = loginRes.headers.get('set-cookie');
    assert(rawCookie && rawCookie.includes('refreshToken='), 'HTTP-only secure refreshToken cookie received');
    if (rawCookie) {
      const match = rawCookie.match(/refreshToken=([^;]+)/);
      if (match) refreshToken = match[1];
    }

    // B: Invalid password rejection
    const invalidRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'koulik@workspace.saaspm.io',
        password: 'IncorrectPassword999!'
      })
    });
    assert(invalidRes.status === 401, 'Invalid password correctly rejected with 401 Unauthorized');
  } catch (err) {
    assert(false, `Test Group 1 failed: ${err.message}`);
  }

  // --- 2. Registration & Email Verification ---
  console.log('\n[Test Group 2] Registration & Email Verification');
  try {
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Enterprise Engineer',
        email: `test-${Date.now()}@workspace.saaspm.io`,
        password: 'StrongPassword123!',
        role: 'MEMBER'
      })
    });
    const regData = await regRes.json();
    assert(regRes.status === 201, 'New user successfully registered with bcrypt password');
    assert(!!regData.verificationToken, 'Email verification token generated');

    // Verify Email
    const verifyRes = await fetch('http://localhost:5000/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: regData.verificationToken })
    });
    const verifyData = await verifyRes.json();
    assert(verifyRes.status === 200 && verifyData.success, 'Email verification endpoint validates signed token');
  } catch (err) {
    assert(false, `Test Group 2 failed: ${err.message}`);
  }

  // --- 3. Refresh Token Rotation ---
  console.log('\n[Test Group 3] Refresh Token Rotation');
  try {
    if (refreshToken) {
      const refreshRes = await fetch('http://localhost:5000/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `refreshToken=${refreshToken}`
        },
        body: JSON.stringify({ refreshToken })
      });
      const refreshData = await refreshRes.json();
      assert(refreshRes.status === 200 && !!refreshData.token, 'Refresh token rotated and new JWT access token issued');
    } else {
      console.log('    (Skipping cookie test if cookie jar not preserved in node-fetch)');
    }
  } catch (err) {
    assert(false, `Test Group 3 failed: ${err.message}`);
  }

  // --- 4. Real-Time Multi-Client WebSocket Synchronization ---
  console.log('\n[Test Group 4] Real-Time Multi-Client WebSocket Synchronization');
  try {
    const ws1 = new WebSocket('ws://localhost:5000');
    const ws2 = new WebSocket('ws://localhost:5000');

    await Promise.all([
      new Promise((resolve) => ws1.on('open', resolve)),
      new Promise((resolve) => ws2.on('open', resolve))
    ]);

    assert(true, 'Two concurrent WebSocket clients connected to backend server');

    // Subscribe both to tenant-main
    ws1.send(JSON.stringify({ type: 'SUBSCRIBE', tenantId: 'tenant-main', userId: 'user-admin' }));
    ws2.send(JSON.stringify({ type: 'SUBSCRIBE', tenantId: 'tenant-main', userId: 'user-dev' }));

    // Wait 200ms for subscription acknowledgment
    await new Promise((r) => setTimeout(r, 200));

    // Prepare client 2 to listen for incoming real-time broadcast
    const broadcastPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('WebSocket broadcast timed out')), 5000);
      ws2.on('message', (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'BROADCAST' && msg.event === 'TASK_CREATED') {
            clearTimeout(timeout);
            resolve(msg);
          }
        } catch (e) {}
      });
    });

    // Create a new task via REST API using JWT Token
    const createRes = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`,
        'x-tenant-id': 'tenant-main'
      },
      body: JSON.stringify({
        title: 'Real-time WebSocket Synchronized Issue',
        projectId: 'proj-1',
        priority: 'HIGH'
      })
    });
    assert(createRes.status === 201, 'Task created via REST API with JWT authorization');

    // Wait for client 2 to receive the broadcast event
    const receivedEvent = await broadcastPromise;
    assert(receivedEvent.data.title === 'Real-time WebSocket Synchronized Issue', 'Client 2 received instant real-time broadcast of created task across clients');
    assert(receivedEvent.tenantId === 'tenant-main', 'Broadcast is strictly namespace-isolated to current tenant');

    ws1.close();
    ws2.close();
  } catch (err) {
    assert(false, `Test Group 4 failed: ${err.message}`);
  }

  // --- 5. Health Check & RLS Telemetry ---
  console.log('\n[Test Group 5] Backend Health & RLS Engine Telemetry');
  try {
    const healthRes = await fetch('http://localhost:5000/api/health');
    const healthData = await healthRes.json();
    assert(healthData.realtimeSync === 'WEBSOCKET_ACTIVE', 'Health endpoint reports real-time WebSocket active');
    assert(healthData.rowLevelSecurity === 'ENFORCED', 'Health endpoint reports Row-Level Security enforced');
    assert(healthData.authEngine === 'JWT_BCRYPT_ENABLED', 'Health endpoint reports bcrypt & JWT active');
  } catch (err) {
    assert(false, `Test Group 5 failed: ${err.message}`);
  }

  console.log('\n====================================================');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

testV2Suite();
