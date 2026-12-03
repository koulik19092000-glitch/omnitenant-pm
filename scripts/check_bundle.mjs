async function checkBundleDetails() {
  const url = 'https://sprightly-puppy-108bf6.netlify.app/assets/index-BgosASb0.js';
  const res = await fetch(url);
  const code = await res.text();

  console.log('Script length:', code.length);
  console.log('Has gho_ token:', code.includes('gho_'));
  console.log('Has koulik19092000-glitch:', code.includes('koulik19092000-glitch'));
  console.log('Has omniflow-backend-database:', code.includes('omniflow-backend-database'));

  // Find occurrences around koulik19092000-glitch
  const idx = code.indexOf('koulik19092000-glitch');
  if (idx !== -1) {
    console.log('Context around username:');
    console.log(code.substring(Math.max(0, idx - 150), Math.min(code.length, idx + 250)));
  }
}

checkBundleDetails().catch(console.error);
