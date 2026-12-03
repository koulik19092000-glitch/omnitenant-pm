// scripts/audit_webpage_live.mjs

async function fetchUrl(url, options = {}) {
  try {
    const res = await fetch(url, options);
    const text = await res.text();
    return { ok: true, status: res.status, headers: Object.fromEntries(res.headers.entries()), text };
  } catch (err) {
    return { ok: false, error: err.cause ? `${err.message} (${err.cause})` : err.message };
  }
}

async function runAudit() {
  console.log('=== STARTING LIVE WEB PAGE & INTEGRATION AUDIT ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, name, detail = '') {
    if (condition) {
      console.log(`[PASS] ${name}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name}${detail ? ` -> ${detail}` : ''}`);
      failed++;
    }
  }

  // 1. Frontend Dev Server Check (trying localhost:3000)
  const frontendRes = await fetchUrl('http://localhost:3000');
  if (frontendRes.ok) {
    assert(frontendRes.status === 200, 'Frontend server returns HTTP 200 OK');
    assert(frontendRes.text.includes('id="root"'), 'Frontend HTML contains root div');
    assert(frontendRes.text.includes('main.tsx'), 'Frontend HTML references main.tsx entrypoint');
  } else {
    assert(false, 'Frontend fetch on http://localhost:3000', frontendRes.error);
  }

  // 2. Frontend Entrypoint & Module Resolution
  const mainTsx = await fetchUrl('http://localhost:3000/src/main.tsx');
  if (mainTsx.ok) {
    assert(mainTsx.status === 200, 'Vite successfully compiles and serves /src/main.tsx');
  } else {
    assert(false, 'Vite /src/main.tsx compile and serve', mainTsx.error);
  }

  // 3. App Component Resolution
  const appTsx = await fetchUrl('http://localhost:3000/src/App.tsx');
  if (appTsx.ok) {
    assert(appTsx.status === 200, 'Vite successfully compiles and serves /src/App.tsx');
  } else {
    assert(false, 'Vite /src/App.tsx compile and serve', appTsx.error);
  }

  // 4. Backend Health Check
  const health = await fetchUrl('http://localhost:5000/api/health');
  if (health.ok) {
    assert(health.status === 200, 'Backend API health check returns HTTP 200');
    try {
      const data = JSON.parse(health.text);
      assert(data.status === 'HEALTHY', `Backend status is HEALTHY (received: ${data.status})`);
      assert(data.database.includes('POSTGRESQL') || data.database.includes('HYBRID'), `Backend reports database: ${data.database}`);
    } catch (e) {
      assert(false, 'Backend health parse JSON', e.message);
    }
  } else {
    assert(false, 'Backend health check on http://localhost:5000', health.error);
  }

  // 5. Backend Projects Endpoint
  const projects = await fetchUrl('http://localhost:5000/api/projects', {
    headers: { 'x-tenant-id': 'tenant-main' }
  });
  if (projects.ok) {
    assert(projects.status === 200, 'Backend /api/projects returns HTTP 200 for tenant-main');
    try {
      const data = JSON.parse(projects.text);
      const list = Array.isArray(data) ? data : data.data;
      assert(Array.isArray(list) && list.length > 0, `Projects response has valid projects (count: ${list.length})`);
    } catch (e) {
      assert(false, 'Backend projects parse JSON', e.message);
    }
  } else {
    assert(false, 'Backend projects on http://localhost:5000', projects.error);
  }

  // 6. Backend Tasks Endpoint
  const tasks = await fetchUrl('http://localhost:5000/api/tasks', {
    headers: { 'x-tenant-id': 'tenant-main' }
  });
  if (tasks.ok) {
    assert(tasks.status === 200, 'Backend /api/tasks returns HTTP 200 for tenant-main');
    try {
      const data = JSON.parse(tasks.text);
      const list = Array.isArray(data) ? data : data.data;
      assert(Array.isArray(list) && list.length > 0, `Tasks response has valid tasks (count: ${list.length})`);
    } catch (e) {
      assert(false, 'Backend tasks parse JSON', e.message);
    }
  } else {
    assert(false, 'Backend tasks on http://localhost:5000', tasks.error);
  }

  // 7. Vite Proxy Endpoint (/api/health through port 3000)
  const proxyHealth = await fetchUrl('http://localhost:3000/api/health');
  if (proxyHealth.ok) {
    assert(proxyHealth.status === 200, 'Vite reverse proxy forwards /api/health to backend (HTTP 200)');
  } else {
    assert(false, 'Vite reverse proxy /api/health', proxyHealth.error);
  }

  console.log(`\n=== AUDIT COMPLETE: ${passed} PASSED, ${failed} FAILED ===\n`);
  process.exit(failed > 0 ? 1 : 0);
}

runAudit();
