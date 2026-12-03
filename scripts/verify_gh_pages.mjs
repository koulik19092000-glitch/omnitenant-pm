async function verifyLive() {
  const url = 'https://koulik19092000-glitch.github.io/omniflow-backend-database/';
  console.log('Fetching:', url);
  const res = await fetch(url);
  console.log('Status:', res.status, res.statusText);
  const html = await res.text();
  console.log('HTML length:', html.length);
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  console.log('Title:', titleMatch ? titleMatch[1] : 'none');

  // Check script tags
  const scripts = [...html.matchAll(/src=["']([^"']+)["']/g)].map(m => m[1]);
  console.log('Scripts:', scripts);
  for (const s of scripts) {
    const sUrl = s.startsWith('http') ? s : url + s.replace(/^\.?\//, '');
    const sRes = await fetch(sUrl);
    console.log(s, '-> Status:', sRes.status);
  }
}
verifyLive().catch(console.error);
