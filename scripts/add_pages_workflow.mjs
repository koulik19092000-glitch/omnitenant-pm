import { execSync } from 'child_process';
import fs from 'fs';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';
const branch = 'gh-pages';

const workflowContent = `name: Deploy to GitHub Pages

on:
  push:
    branches:
      - gh-pages
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Pages
        uses: actions/configure-pages@v5
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;

async function addWorkflow() {
  console.log('Adding deploy workflow to gh-pages branch...');

  // Check if file exists in gh-pages
  let sha = undefined;
  const fileRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/.github/workflows/deploy.yml?ref=${branch}`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  if (fileRes.ok) {
    const data = await fileRes.json();
    sha = data.sha;
  }

  const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/.github/workflows/deploy.yml`, {
    method: 'PUT',
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Add GitHub Pages deployment workflow',
      content: Buffer.from(workflowContent).toString('base64'),
      branch: branch,
      sha: sha
    })
  });

  if (!putRes.ok) throw new Error('Workflow commit failed: ' + (await putRes.text()));
  const putData = await putRes.json();
  console.log('Workflow committed! SHA:', putData.commit.sha);
}

addWorkflow().catch(console.error);
