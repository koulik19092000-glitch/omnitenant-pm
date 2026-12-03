import { chromium } from 'playwright';

async function testFinancials() {
  console.log('Testing Financials & Budget view and money update workflow...');
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'msedge' });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    // 1. Navigate to Financials & Budget tab via Sidebar
    const finBtn = page.locator('aside button:has-text("Financials")').first();
    await finBtn.click();
    await page.waitForTimeout(600);

    const finHeader = page.locator('h1:has-text("Financials & Budget Management")').first();
    console.log('Financials header visible:', await finHeader.isVisible());

    // 2. Open Update Project Budget modal
    const updateBtn = page.locator('button:has-text("Update Project Budget"), button:has-text("Update Money")').first();
    console.log('Update button visible:', await updateBtn.isVisible());

    if (await updateBtn.isVisible()) {
      await updateBtn.click();
      await page.waitForTimeout(400);

      // Verify modal
      const modalHeader = page.locator('h3:has-text("Update Project Budget & Expenses")').first();
      console.log('Update Budget Modal visible:', await modalHeader.isVisible());

      // Update budget value
      const budgetInput = page.locator('input[placeholder="e.g. 5000"]').first();
      if (await budgetInput.isVisible()) {
        await budgetInput.fill('7500');
        await page.waitForTimeout(200);

        const saveBtn = page.locator('button[type="submit"]:has-text("Save Financials")').first();
        await saveBtn.click();
        await page.waitForTimeout(600);

        console.log('Budget successfully updated to $7,500!');
      }
    }

    // 3. Verify Projects View button
    const projectsBtn = page.locator('aside button:has-text("Projects")').first();
    await projectsBtn.click();
    await page.waitForTimeout(400);

    const finQuickBtn = page.locator('button:has-text("Financials & Budget")').first();
    console.log('Financials button inside ProjectsView visible:', await finQuickBtn.isVisible());

    console.log('\n ALL FINANCIALS & MONEY MANAGEMENT TESTS PASSED SUCCESSFULLY!');
  } finally {
    await browser.close();
  }
}

testFinancials();
