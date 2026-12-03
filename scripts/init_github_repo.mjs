import { execSync } from 'child_process';
import fs from 'fs';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';

async function setupRepo() {
  console.log(`Checking repository: ${owner}/${repo}...`);
  let res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });

  if (res.status === 404) {
    console.log('Creating repository on GitHub...');
    const createRes = await fetch('https://api.github.com/user/repos', {
      method: 'POST',
      headers: {
        'Authorization': `token ${token}`,
        'User-Agent': 'OmniFlow',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: repo,
        description: 'OmniFlow live cloud backend database store',
        private: false,
        auto_init: true
      })
    });
    if (!createRes.ok) {
      const err = await createRes.text();
      throw new Error(`Failed to create repo: ${err}`);
    }
    const created = await createRes.json();
    console.log(`Repository created successfully at: ${created.html_url}`);
  } else if (res.ok) {
    const existing = await res.json();
    console.log(`Repository already exists at: ${existing.html_url}`);
  } else {
    throw new Error(`Unexpected status: ${res.status}`);
  }

  // Now seed data/db.json into the repo!
  const localDbPath = 'backend/data/db.json';
  let dbContent = '{}';
  if (fs.existsSync(localDbPath)) {
    dbContent = fs.readFileSync(localDbPath, 'utf8');
  }

  // Check if file exists in repo
  const fileRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data/db.json`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });

  let sha = undefined;
  if (fileRes.ok) {
    const fileData = await fileRes.json();
    sha = fileData.sha;
    console.log('Existing data/db.json found with SHA:', sha);
  } else {
    console.log('data/db.json does not exist in repo yet. Creating initial commit...');
  }

  const base64Content = Buffer.from(dbContent, 'utf8').toString('base64');
  const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data/db.json`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'User-Agent': 'OmniFlow',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Initial OmniFlow cloud backend state sync [skip ci]',
      content: base64Content,
      sha: sha
    })
  });

  if (!putRes.ok) {
    const putErr = await putRes.text();
    throw new Error(`Failed to put file: ${putErr}`);
  }

  const putData = await putRes.json();
  console.log('data/db.json successfully synced to GitHub! Commit SHA:', putData.commit.sha);
  console.log(`Live DB endpoint: https://raw.githubusercontent.com/${owner}/${repo}/main/data/db.json`);
}

setupRepo().catch(console.error);
