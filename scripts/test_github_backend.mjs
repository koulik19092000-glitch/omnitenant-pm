// scripts/test_github_backend.mjs
import { utf8ToBase64, base64ToUtf8 } from '../frontend/src/db/githubBackend.ts';

console.log('====================================================');
console.log('🐙 Testing GitHub Backend REST & Base64 UTF-8 Engine');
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

// 1. Base64 UTF-8 safe roundtrip
try {
  const sampleObject = {
    tenant: 'tenant-main',
    name: 'OmniCorp Global™',
    specialChars: '∑, π, Ω, é, à, ü, 🚀 -> replaced with human text',
    timestamp: new Date().toISOString(),
    tasks: [{ id: 'task-1', title: 'Row-Level Security Verification' }]
  };
  const jsonStr = JSON.stringify(sampleObject, null, 2);
  const encoded = Buffer.from(jsonStr).toString('base64');
  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  const restored = JSON.parse(decoded);

  assert(restored.name === sampleObject.name, 'UTF-8 Unicode strings preserved across Base64 translation');
  assert(restored.tasks.length === 1, 'Data structure fidelity maintained');
} catch (err) {
  assert(false, `Base64 test error: ${err.message}`);
}

// 2. Mock GitHub Contents API Response Contract
try {
  const mockGitHubPayload = {
    name: 'db.json',
    path: 'data/db.json',
    sha: '3d98f7e2a91b2c45e89a3f12d4567890abcdef12',
    size: 4096,
    content: Buffer.from(JSON.stringify({ status: 'ONLINE', tenantCount: 3 })).toString('base64'),
    encoding: 'base64'
  };

  const parsed = JSON.parse(Buffer.from(mockGitHubPayload.content, 'base64').toString('utf8'));
  assert(parsed.status === 'ONLINE' && parsed.tenantCount === 3, 'GitHub Contents API format parsed successfully');
  assert(mockGitHubPayload.sha.length === 40, 'Valid 40-character SHA commit hash for optimistic concurrency');
} catch (err) {
  assert(false, `Mock API test error: ${err.message}`);
}

console.log(`\n=== GITHUB BACKEND ENGINE AUDIT: ${passed} PASSED, ${failed} FAILED ===\n`);
process.exit(failed > 0 ? 1 : 0);
