async function testSpa() {
  const routes = ['/kanban', '/projects', '/settings', '/team'];
  for (const r of routes) {
    const res = await fetch('https://dashing-melomakarona-61d812.netlify.app' + r);
    const body = await res.text();
    console.log(`Route ${r} -> Status: ${res.status}, Serves App: ${body.includes('id="root"')}`);
  }
}
testSpa().catch(console.error);
