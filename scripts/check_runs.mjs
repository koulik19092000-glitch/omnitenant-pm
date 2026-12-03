import { execSync } from 'child_process';
const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
async function checkRuns() {
  const res = await fetch('https://api.github.com/repos/koulik19092000-glitch/omniflow-backend-database/actions/runs', {
    headers: { 'Authorization': `token ${token}`, 'User-Agent': 'OmniFlow' }
  });
  const data = await res.json();
  console.log('Total runs:', data.total_count);
  for (const r of (data.workflow_runs || []).slice(0, 3)) {
    console.log(` - [${r.status}/${r.conclusion}] ${r.name} (event: ${r.event}, url: ${r.html_url})`);
  }
}
checkRuns().catch(console.error);
