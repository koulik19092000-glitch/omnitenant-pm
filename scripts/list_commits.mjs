import { execSync } from 'child_process';
const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';

async function listCommits() {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=10`, {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  const commits = await res.json();
  console.log(`Commits on repository ${owner}/${repo}:`);
  for (const c of commits) {
    console.log(` - [${c.sha.substring(0, 7)}] ${c.commit.message} (${c.commit.author.date})`);
  }
}
listCommits().catch(console.error);
