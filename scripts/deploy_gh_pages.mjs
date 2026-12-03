import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';
const branch = 'gh-pages';

async function deployGhPages() {
  console.log(`Starting automated deployment to ${owner}/${repo} on branch [${branch}]...`);

  // 1. Create 404.html from index.html for SPA fallback on GitHub Pages
  fs.copyFileSync('frontend/dist/index.html', 'frontend/dist/404.html');
  // Disable Jekyll processing so Vite assets and _redirects/_headers are preserved
  fs.writeFileSync('frontend/dist/.nojekyll', '');

  // 2. Check if gh-pages branch exists
  let branchSha = null;
  const branchRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${branch}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });

  if (branchRes.ok) {
    const branchData = await branchRes.json();
    branchSha = branchData.object.sha;
    console.log(`Found existing branch ${branch} with SHA:`, branchSha);
  } else {
    console.log(`Branch ${branch} does not exist yet. Getting main branch SHA...`);
    const mainRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/main`, {
      headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
    });
    const mainData = await mainRes.json();
    branchSha = mainData.object.sha;

    // Create branch
    const createBranchRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs`, {
      method: 'POST',
      headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: branchSha })
    });
    if (!createBranchRes.ok) throw new Error('Failed to create branch: ' + (await createBranchRes.text()));
    console.log(`Created branch ${branch}`);
  }

  // 3. Collect all files in frontend/dist
  const distDir = path.resolve('frontend/dist');
  function getAllFiles(dir, base = '') {
    let results = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const fullPath = path.join(dir, file);
      const relPath = base ? `${base}/${file}` : file;
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(getAllFiles(fullPath, relPath));
      } else {
        results.push({ relPath, fullPath });
      }
    }
    return results;
  }

  const files = getAllFiles(distDir);
  console.log(`Uploading ${files.length} distribution assets as blobs...`);

  // 4. Create blobs for each file
  const treeItems = [];
  for (const f of files) {
    const content = fs.readFileSync(f.fullPath);
    const base64 = content.toString('base64');
    const blobRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: base64, encoding: 'base64' })
    });
    if (!blobRes.ok) throw new Error(`Blob creation failed for ${f.relPath}: ` + (await blobRes.text()));
    const blobData = await blobRes.json();
    treeItems.push({
      path: f.relPath,
      mode: '100644',
      type: 'blob',
      sha: blobData.sha
    });
    console.log(`Uploaded: ${f.relPath}`);
  }

  // Also include data/db.json in gh-pages so the backend store stays available on this branch too
  const localDb = fs.readFileSync('backend/data/recovered_user_db.json');
  const dbBlobRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
    method: 'POST',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: localDb.toString('base64'), encoding: 'base64' })
  });
  if (dbBlobRes.ok) {
    const dbBlob = await dbBlobRes.json();
    treeItems.push({ path: 'data/db.json', mode: '100644', type: 'blob', sha: dbBlob.sha });
  }

  // 5. Create git tree
  console.log('Creating Git tree...');
  const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({ tree: treeItems })
  });
  if (!treeRes.ok) throw new Error('Tree creation failed: ' + (await treeRes.text()));
  const treeData = await treeRes.json();
  console.log('Tree created:', treeData.sha);

  // 6. Create commit
  console.log('Creating Git commit...');
  const commitRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Automated production deployment of OmniFlow frontend [skip ci]',
      tree: treeData.sha,
      parents: branchSha ? [branchSha] : []
    })
  });
  if (!commitRes.ok) throw new Error('Commit failed: ' + (await commitRes.text()));
  const commitData = await commitRes.json();
  console.log('Commit created:', commitData.sha);

  // 7. Update branch ref
  console.log(`Updating ref refs/heads/${branch}...`);
  const updateRefRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
    method: 'PATCH',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: commitData.sha, force: true })
  });
  if (!updateRefRes.ok) throw new Error('Update ref failed: ' + (await updateRefRes.text()));
  console.log('Branch successfully updated!');

  // 8. Enable GitHub Pages on the repository
  console.log('Configuring GitHub Pages...');
  const pagesRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pages`, {
    method: 'POST',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: { branch: branch, path: '/' }
    })
  });

  if (pagesRes.ok) {
    const pageData = await pagesRes.json();
    console.log('GitHub Pages enabled! URL:', pageData.html_url);
  } else {
    // If pages already enabled, get existing status
    const getPagesRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pages`, {
      headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
    });
    if (getPagesRes.ok) {
      const pageData = await getPagesRes.json();
      console.log('GitHub Pages already active! URL:', pageData.html_url);
    } else {
      console.log('Pages response:', await pagesRes.text());
    }
  }

  console.log('DEPLOYMENT COMPLETE!');
  console.log(`Your live production frontend: https://${owner}.github.io/${repo}/`);
}

deployGhPages().catch(console.error);
