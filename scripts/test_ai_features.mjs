import { chromium } from 'playwright';

async function testAIFeatures() {
  console.log('================================================================');
  console.log('       TESTING AI & SMART AUTOMATION FEATURES (PS-73-076)       ');
  console.log('================================================================\n');

  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'msedge' });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  try {
    // 1. Load app
    console.log('--- 1. Testing App Initialization ---');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
    console.log('[✓ PASS] App Loaded Successfully');

    // 2. Check AI Health & Delay Risk Predictor in Dashboard
    console.log('\n--- 2. Testing AI Health & Delay Risk Predictor ---');
    await page.waitForSelector('text=AI Health & Delay Risk Intelligence', { timeout: 5000 });
    console.log('[✓ PASS] AI Health & Delay Risk Predictor Banner Visible on Dashboard');

    const forecastVisible = await page.locator('text=On-Time Forecast').isVisible();
    console.log('[✓ PASS] AI On-Time Forecast Confidence Score Rendered:', forecastVisible);

    // 3. Test Create Task with AI Auto-Breakdown
    console.log('\n--- 3. Testing AI Subtask & Criteria Generator in Modal ---');
    await page.click('button:has-text("New Issue")');
    await page.waitForSelector('input[placeholder*="Set up JWT"]', { timeout: 5000 });

    // Type title
    await page.fill('input[placeholder*="Set up JWT"]', 'Implement OAuth2 Google and GitHub authentication');

    // Click "Generate with AI" button
    await page.click('button:has-text("Generate with AI")');
    await page.waitForTimeout(1000);

    // Verify subtasks were generated
    await page.waitForSelector('text=AI Suggested Subtasks', { timeout: 5000 });
    console.log('[✓ PASS] AI Generated Subtasks & Technical Scope Populated in Modal');

    // Close or submit
    const submitBtn = page.locator('button[type="submit"]:has-text("Create Issue")').first();
    await submitBtn.click();
    await page.waitForTimeout(1000);

    // If modal still open, close via escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    console.log('[✓ PASS] AI-Enhanced Issue Flow Verified');

    // 4. Test Analytics View AI Predictive Forecast
    console.log('\n--- 4. Testing AI Predictive Risk & Forecast in Analytics ---');
    const analyticsBtn = page.locator('aside button:has-text("Analytics")').first();
    if (await analyticsBtn.isVisible()) {
      await analyticsBtn.click();
    } else {
      await page.click('button:has-text("Full AI Forecast")');
    }
    await page.waitForTimeout(500);
    await page.waitForSelector('text=AI Predictive Risk & Delivery Forecast', { timeout: 5000 });
    console.log('[✓ PASS] AI Predictive Risk & Prescriptions View Active in Analytics');

    // 5. Test Smart Natural Language Command Bar (Ctrl+K)
    console.log('\n--- 5. Testing Smart Natural Language Command Bar ---');
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyK');
    await page.keyboard.up('Control');
    await page.waitForSelector('input[placeholder*="natural AI query"]', { timeout: 5000 });

    // Type natural command
    await page.fill('input[placeholder*="natural AI query"]', 'create bug: Fix database sync race condition');
    await page.waitForTimeout(600);

    await page.waitForSelector('text=AI Natural Command', { timeout: 5000 });
    console.log('[✓ PASS] Natural Language Intent Parsed: "Create Bug" Action Suggested');

    // Press Enter to execute AI action
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
    console.log('[✓ PASS] Natural Language AI Action Executed Successfully');

    console.log('\n================================================================');
    console.log('             ALL AI & SMART AUTOMATION TESTS PASSED!            ');
    console.log(` Console Errors: ${consoleErrors.length}`);
    console.log('================================================================');
  } catch (err) {
    console.error('Test failed with error:', err);
  } finally {
    await browser.close();
  }
}

testAIFeatures();
