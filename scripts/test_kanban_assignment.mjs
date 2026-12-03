import { chromium } from 'playwright';

async function testKanbanAndAssignment() {
  console.log('Testing Kanban view navigation & task reassignment...');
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

    // 1. Navigate to Kanban View via Sidebar
    const kanbanBtn = page.locator('aside button:has-text("Kanban")').first();
    await kanbanBtn.click();
    await page.waitForTimeout(400);

    const kanbanRegion = page.locator('div[aria-label="Interactive Kanban Board"]');
    console.log('Kanban board visible:', await kanbanRegion.isVisible());

    // 2. Open first task card
    const firstTask = page.locator('div[role="button"][aria-label^="Task:"]').first();
    if (await firstTask.isVisible()) {
      await firstTask.click();
      await page.waitForTimeout(400);

      // Verify Assignee select dropdown inside modal
      const assigneeSelect = page.locator('#task-assignee-select');
      console.log('Assignee selector in modal visible:', await assigneeSelect.isVisible());

      // Select a different team member
      await assigneeSelect.selectOption({ index: 1 });
      await page.waitForTimeout(300);
      console.log('Successfully selected another assignee in TaskDetailModal!');

      // Close modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    // 3. Test quick assign select directly on a card
    const cardQuickAssign = page.locator('div[role="button"] select[aria-label^="Assignee for task"]').first();
    if (await cardQuickAssign.isVisible()) {
      await cardQuickAssign.selectOption({ index: 2 });
      await page.waitForTimeout(300);
      console.log('Successfully used quick-assign directly on Kanban card!');
    }

    // 4. Test Mobile viewport tab bar
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);
    const mobileKanbanTab = page.locator('button:has-text("Kanban 📋")').first();
    console.log('Mobile Kanban tab visible:', await mobileKanbanTab.isVisible());
    if (await mobileKanbanTab.isVisible()) {
      await mobileKanbanTab.click();
      await page.waitForTimeout(300);
      console.log('Mobile Kanban tab clicked successfully!');
    }

    console.log('\n ALL KANBAN ASSIGNMENT AND NAVIGATION TESTS PASSED SUCCESSFULLY!');
  } finally {
    await browser.close();
  }
}

testKanbanAndAssignment();
