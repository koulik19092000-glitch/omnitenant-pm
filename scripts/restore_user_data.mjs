import { execSync } from 'child_process';
import fs from 'fs';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';
const path = 'data/db.json';

async function restore() {
  const recoveredDb = JSON.parse(fs.readFileSync('backend/data/recovered_user_db.json', 'utf8'));
  recoveredDb.exportedAt = new Date().toISOString();

  // Get current SHA from GitHub
  const getRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  if (!getRes.ok) throw new Error('Failed to get current SHA: ' + (await getRes.text()));
  const fileData = await getRes.json();
  const sha = fileData.sha;

  const base64Content = Buffer.from(JSON.stringify(recoveredDb, null, 2), 'utf8').toString('base64');
  const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'User-Agent': 'OmniFlow',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Restore Acharya ERP project and tasks [verified]',
      content: base64Content,
      sha: sha
    })
  });

  if (!putRes.ok) throw new Error('Failed to put file: ' + (await putRes.text()));
  const result = await putRes.json();
  console.log('Restored successfully! Commit SHA:', result.commit.sha);
  console.log('Project: acharya erp, Tasks:', recoveredDb.tasks.length);
}

restore().catch(console.error);
