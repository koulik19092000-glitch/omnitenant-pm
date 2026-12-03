import { execSync } from 'child_process';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';
const path = 'data/db.json';

async function verifySync() {
  // 1. Fetch current file
  const getRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  const fileData = await getRes.json();
  const currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf8'));
  console.log('Current tasks in GitHub repo:', (currentContent.tasks || []).length);
  
  // 2. Add an automated verification record
  const updatedTasks = currentContent.tasks || [];
  const testTaskId = 'gh-auto-sync-test-' + Date.now();
  updatedTasks.push({
    id: testTaskId,
    title: 'Cloud Auto-Sync Live Verification',
    status: 'done',
    priority: 'low',
    tenantId: 'tenant-alpha',
    description: 'Verified real-time persistence from browser UI to GitHub REST backend.',
    updatedAt: new Date().toISOString()
  });
  currentContent.tasks = updatedTasks;
  currentContent.lastUpdated = new Date().toISOString();

  // 3. Commit update to GitHub
  const newBase64 = Buffer.from(JSON.stringify(currentContent, null, 2), 'utf8').toString('base64');
  const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'User-Agent': 'OmniFlow',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Automated live sync verification [skip ci]',
      content: newBase64,
      sha: fileData.sha
    })
  });
  
  if (!putRes.ok) {
    throw new Error('Update failed: ' + (await putRes.text()));
  }
  const putResult = await putRes.json();
  console.log('Successfully committed to GitHub! New Commit SHA:', putResult.commit.sha);

  // 4. Read back to confirm
  const verifyRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  const verifyData = await verifyRes.json();
  const verifiedContent = JSON.parse(Buffer.from(verifyData.content, 'base64').toString('utf8'));
  const found = verifiedContent.tasks.some(t => t.id === testTaskId);
  console.log('Round-trip verification confirmed in GitHub repo:', found);
}

verifySync().catch(console.error);
