async function fullAudit() {
  const base = 'https://koulik19092000-glitch.github.io/omniflow-backend-database/';
  const res = await fetch(base);
  console.log('1. Entrypoint HTML HTTP Status:', res.status);
  const html = await res.text();
  console.log('2. Has #root element:', html.includes('id="root"'));

  const cssMatch = html.match(/href="(\.\/assets\/[^"]+\.css)"/);
  if (cssMatch) {
    const cssUrl = base + cssMatch[1].replace('./', '');
    const cssRes = await fetch(cssUrl);
    console.log('3. CSS Asset:', cssMatch[1], '-> Status:', cssRes.status);
  }

  const jsMatch = html.match(/src="(\.\/assets\/[^"]+\.js)"/);
  if (jsMatch) {
    const jsUrl = base + jsMatch[1].replace('./', '');
    const jsRes = await fetch(jsUrl);
    console.log('4. Main JS Bundle:', jsMatch[1], '-> Status:', jsRes.status);
    const jsText = await jsRes.text();
    console.log('5. Has auto-hydration engine:', jsText.includes('isCloudHydrated'));
    console.log('6. Has GitHub Backend REST client:', jsText.includes('omniflow-backend-database'));
    console.log('7. Has Gmail Invite compose engine:', jsText.includes('mail.google.com/mail'));
    console.log('8. Has Acharya project seed fallback:', jsText.includes('acharya'));
  }
}
fullAudit().catch(console.error);
