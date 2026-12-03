import { execSync } from 'child_process';
const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';

async function inspectDb() {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data/db.json`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  const fileData = await res.json();
  const db = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf8'));
  console.log('GitHub Backend data/db.json Summary:');
  console.log(' - Exported at:', db.exportedAt);
  console.log(' - Total Tenants:', (db.tenants || []).length);
  console.log(' - Tenants:', (db.tenants || []).map(t => t.name).join(', '));
  console.log(' - Total Projects:', (db.projects || []).length);
  console.log(' - Projects:', (db.projects || []).map(p => p.name).join(', '));
  console.log(' - Total Tasks:', (db.tasks || []).length);
  console.log(' - Recent 3 Tasks:');
  for (const t of (db.tasks || []).slice(0, 3)) {
    console.log(`     * [${t.status}] ${t.title} (${t.priority})`);
  }
}
inspectDb().catch(console.error);
