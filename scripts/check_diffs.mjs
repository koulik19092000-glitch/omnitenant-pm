import { execSync } from 'child_process';
const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const owner = 'koulik19092000-glitch';
const repo = 'omniflow-backend-database';

async function checkCommitDiffs() {
  const commitShas = ['de30dbc', '5c4c398', '2cc2ca8', '0f7c5b4', '86475d2'];
  for (const sha of commitShas) {
    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data/db.json?ref=${sha}`, {
        headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
      });
      if (res.ok) {
        const fileData = await res.json();
        const content = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf8'));
        console.log(`Commit ${sha}: Projects=${content.projects?.length || 0}, Tasks=${content.tasks?.length || 0}, Tenants=${content.tenants?.length || 0}, Users=${content.users?.length || 0}`);
        if (content.projects?.length > 0) {
          console.log(`   Projects: ${content.projects.map(p => p.name).join(', ')}`);
        }
      } else {
        console.log(`Commit ${sha} error: ${res.status}`);
      }
    } catch (e) {
      console.log(`Commit ${sha} failed: ${e.message}`);
    }
  }
}
checkCommitDiffs().catch(console.error);
