async function checkSite() {
  const url = 'https://sprightly-puppy-108bf6.netlify.app';
  console.log(`Checking site: ${url}...`);

  const res = await fetch(url);
  console.log('Site status:', res.status, res.statusText);
  const html = await res.text();
  console.log('HTML length:', html.length);

  // Check script tags
  const scriptRegex = /<script[^>]+src="([^">]+)"/g;
  let match;
  const scripts = [];
  while ((match = scriptRegex.exec(html)) !== null) {
    scripts.push(match[1]);
  }
  console.log('Scripts found:', scripts);

  // Download and inspect primary JS bundle
  for (const scriptPath of scripts) {
    const fullScriptUrl = scriptPath.startsWith('http') ? scriptPath : url + scriptPath;
    console.log(`Fetching script: ${fullScriptUrl}...`);
    const sRes = await fetch(fullScriptUrl);
    console.log('Script status:', sRes.status);
    const sText = await sRes.text();
    console.log(`Script size: ${sText.length} bytes`);

    // Check if it contains github backend references
    const hasGitHubBackend = sText.includes('omniflow-backend-database') || sText.includes('koulik19092000-glitch') || sText.includes('api.github.com');
    const hasAutoSync = sText.includes('omni_github_backend_config_v1') || sText.includes('syncWithGitHub');
    console.log(' - References GitHub API:', sText.includes('api.github.com'));
    console.log(' - References user koulik19092000-glitch:', sText.includes('koulik19092000-glitch'));
    console.log(' - References omniflow-backend-database:', sText.includes('omniflow-backend-database'));
    console.log(' - Contains GitHub sync engine:', hasAutoSync);
  }

  // Check if Netlify function /api/sync is deployed
  console.log('Testing /api/sync endpoint...');
  try {
    const syncRes = await fetch(url + '/api/sync');
    console.log('/api/sync status:', syncRes.status);
    const syncBody = await syncRes.text();
    console.log('/api/sync body:', syncBody.substring(0, 300));
  } catch (e) {
    console.log('/api/sync error:', e.message);
  }
}

checkSite().catch(console.error);
