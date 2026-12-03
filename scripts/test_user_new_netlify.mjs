async function testNewNetlify() {
  const url = 'https://dashing-melomakarona-61d812.netlify.app';
  console.log(`Checking live URL: ${url}...`);

  // 1. Fetch main page
  const res = await fetch(url);
  console.log('1. Main Page Status:', res.status, res.statusText);
  const html = await res.text();
  console.log('2. HTML Length:', html.length);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  console.log('3. Title:', title);
  console.log('4. Root container present:', html.includes('id="root"'));

  // 2. Extract and test scripts
  const scripts = [...html.matchAll(/src=["']([^"']+)["']/g)].map(m => m[1]);
  console.log('5. Scripts found:', scripts);

  let hasGitHubBackend = false;
  let hasGmailCompose = false;
  let hasHydration = false;

  for (const s of scripts) {
    const sUrl = s.startsWith('http') ? s : url + (s.startsWith('/') ? s : '/' + s.replace(/^\.?\//, ''));
    console.log(`Testing script: ${sUrl}...`);
    const sRes = await fetch(sUrl);
    console.log(` - Status: ${sRes.status}, Content-Type: ${sRes.headers.get('content-type')}`);
    const sText = await sRes.text();
    console.log(` - Size: ${sText.length} bytes`);

    if (sText.includes('omniflow-backend-database')) hasGitHubBackend = true;
    if (sText.includes('mail.google.com/mail')) hasGmailCompose = true;
    if (sText.includes('Initial state loaded from GitHub cloud store') || sText.includes('pullDatabase')) hasHydration = true;
  }

  // 3. Extract and test stylesheets
  const styles = [...html.matchAll(/href=["']([^"']+\.css)["']/g)].map(m => m[1]);
  console.log('6. Stylesheets found:', styles);
  for (const c of styles) {
    const cUrl = c.startsWith('http') ? c : url + (c.startsWith('/') ? c : '/' + c.replace(/^\.?\//, ''));
    const cRes = await fetch(cUrl);
    console.log(` - CSS Status: ${cRes.status}, Content-Type: ${cRes.headers.get('content-type')}`);
  }

  // 4. Summary of GitHub backend connectivity
  console.log('\n=== CONNECTIVITY AUDIT SUMMARY ===');
  console.log('GitHub Backend configured in bundle:', hasGitHubBackend);
  console.log('Startup Cloud Hydration engine:', hasHydration);
  console.log('Gmail Invite engine active:', hasGmailCompose);

  // 5. Check if password protection or claim is interfering
  const isProtected = html.includes('Password protected site') || res.status === 401;
  console.log('Is Password Protected / Locked:', isProtected);
}

testNewNetlify().catch(console.error);
