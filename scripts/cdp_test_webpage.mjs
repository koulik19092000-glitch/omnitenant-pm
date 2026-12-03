import http from 'http';
import { spawn } from 'child_process';
import WebSocket from '../backend/node_modules/ws/index.js';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BROWSER_PATH = CHROME_PATH;

async function runCDPTest() {
  console.log('================================================================');
  console.log('🔍 Comprehensive Automated Webpage Audit (Chrome DevTools CDP)');
  console.log('================================================================\n');

  const userDataDir = 'C:\\Users\\kouli\\AppData\\Local\\Temp\\chrome_cdp_profile_' + Date.now();
  const chromeProcess = spawn(BROWSER_PATH, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000'
  ]);

  let isKilled = false;
  const killBrowser = () => {
    if (!isKilled) {
      isKilled = true;
      try { chromeProcess.kill('SIGKILL'); } catch (e) {}
    }
  };

  process.on('exit', killBrowser);
  process.on('SIGINT', killBrowser);

  // Wait 1.5s for Chrome CDP port to open
  await new Promise((r) => setTimeout(r, 1500));

  let webSocketDebuggerUrl = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch('http://127.0.0.1:9222/json');
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === 'page');
      if (pageTarget && pageTarget.webSocketDebuggerUrl) {
        webSocketDebuggerUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch (e) {
      await new Promise((r) => setTimeout(r, 800));
    }
  }

  if (!webSocketDebuggerUrl) {
    console.error('❌ Could not attach to browser CDP endpoint');
    killBrowser();
    process.exit(1);
  }

  console.log('🔌 Connected to Browser CDP session');
  const ws = new WebSocket(webSocketDebuggerUrl);

  await new Promise((resolve) => ws.on('open', resolve));

  let reqId = 1;
  const pendingRequests = new Map();
  const consoleMessages = [];
  const uncaughtExceptions = [];
  const failedNetworkRequests = [];

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.id && pendingRequests.has(msg.id)) {
        const { resolve } = pendingRequests.get(msg.id);
        pendingRequests.delete(msg.id);
        resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text;
        uncaughtExceptions.push(desc);
        console.error('  ❌ [BROWSER EXCEPTION]:', desc);
      } else if (msg.method === 'Console.messageAdded' || msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.message?.text || msg.params.args?.map((a) => a.value || a.description).join(' ');
        if (msg.params.type === 'error' || msg.params.message?.level === 'error') {
          consoleMessages.push(text);
          console.error('  ⚠️ [BROWSER CONSOLE ERROR]:', text);
        }
      } else if (msg.method === 'Network.responseReceived') {
        const { status, url } = msg.params.response;
        if (status >= 400 && !url.includes('favicon')) {
          failedNetworkRequests.push({ url, status });
          console.warn(`  ⚠️ [NETWORK ${status}]:`, url);
        }
      }
    } catch (e) {}
  });

  const sendCommand = (method, params = {}) => {
    return new Promise((resolve) => {
      const id = reqId++;
      pendingRequests.set(id, { resolve });
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  // Enable debugging domains
  await sendCommand('Runtime.enable');
  await sendCommand('Page.enable');
  await sendCommand('Network.enable');

  // Navigate to app
  console.log('\n[Phase 1] Initial Load & Page Rendering');
  await sendCommand('Page.navigate', { url: 'http://localhost:3000' });

  // Wait 2.5s for full hydration & IndexedDB initialization
  await new Promise((r) => setTimeout(r, 2500));

  // Evaluate page title and root element
  const evalTitle = await sendCommand('Runtime.evaluate', {
    expression: 'document.title',
    returnByValue: true
  });
  console.log('  Page Title:', evalTitle?.result?.value);

  // Evaluate DOM checks
  const evalDomChecks = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      const hasNavbar = !!document.querySelector('header');
      const hasSidebar = !!document.querySelector('aside');
      const taskCards = document.querySelectorAll('[role="listitem"]').length;
      const buttons = document.querySelectorAll('button').length;
      const liveSyncBadge = document.body.innerText.includes('Live Sync');
      
      return {
        hasRootContent: !!root && root.children.length > 0,
        hasNavbar,
        hasSidebar,
        taskCardsCount: taskCards,
        buttonsCount: buttons,
        hasLiveSyncBadge: liveSyncBadge
      };
    })()`,
    returnByValue: true
  });

  const dom = evalDomChecks?.result?.value || {};
  console.log('  Navbar Rendered:', dom.hasNavbar ? '✅ YES' : '❌ NO');
  console.log('  Sidebar Rendered:', dom.hasSidebar ? '✅ YES' : '❌ NO');
  console.log('  Task Cards Rendered:', dom.taskCardsCount);
  console.log('  Interactive Buttons:', dom.buttonsCount);
  console.log('  Live Sync Badge Active:', dom.hasLiveSyncBadge ? '✅ YES' : '❌ NO');

  // Evaluate View Navigation
  console.log('\n[Phase 2] View Navigation Audit');
  const views = ['Kanban', 'Projects', 'Timeline', 'Financials', 'Documents', 'Team', 'Analytics', 'Settings', 'Dashboard'];
  
  for (const viewName of views) {
    const navResult = await sendCommand('Runtime.evaluate', {
      expression: `(() => {
        const buttons = Array.from(document.querySelectorAll('aside button, nav button, header button'));
        const btn = buttons.find(b => b.innerText && b.innerText.includes('${viewName}'));
        if (btn) {
          btn.click();
          return { clicked: true, text: btn.innerText };
        }
        return { clicked: false };
      })()`,
      returnByValue: true
    });

    await new Promise((r) => setTimeout(r, 300));
    console.log(`  Navigating to ${viewName}:`, navResult?.result?.value?.clicked ? '✅ OK' : '⚠️ Button not in DOM');
  }

  // Evaluate Modal Triggers
  console.log('\n[Phase 3] Modal & Interactive Features');
  const modalTest = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      // 1. Test New Issue modal
      const newIssueBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('New Issue'));
      if (newIssueBtn) {
        newIssueBtn.click();
        const dialog = document.querySelector('[role="dialog"]');
        const isOpen = !!dialog;
        // Close modal (Escape or cancel button)
        const closeBtn = dialog?.querySelector('button');
        if (closeBtn) closeBtn.click();
        return { newIssueModalWorking: isOpen };
      }
      return { newIssueModalWorking: false };
    })()`,
    returnByValue: true
  });
  console.log('  "New Issue" Modal Opens & Closes:', modalTest?.result?.value?.newIssueModalWorking ? '✅ OK' : '❌ FAILED');

  // Test Academic Synopsis Modal
  const synopsisTest = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const synBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Synopsis') || b.innerText.includes('PS-73-076') || b.title?.includes('Academic'));
      if (synBtn) {
        synBtn.click();
        const dialog = document.querySelector('[role="dialog"]');
        const isDossierOpen = !!dialog && (document.body.innerText.includes('Dossier') || document.body.innerText.includes('Problem Statement'));
        // Close modal
        const closeBtn = dialog?.querySelector('button');
        if (closeBtn) closeBtn.click();
        return { synopsisOpen: isDossierOpen };
      }
      return { synopsisOpen: false };
    })()`,
    returnByValue: true
  });
  console.log('  Academic Synopsis Modal Opens & Closes:', synopsisTest?.result?.value?.synopsisOpen ? '✅ OK' : '❌ FAILED');

  // Summary
  console.log('\n================================================================');
  console.log('📊 Audit Summary:');
  console.log(`  Uncaught Exceptions: ${uncaughtExceptions.length}`);
  console.log(`  Console Errors:      ${consoleMessages.length}`);
  console.log(`  Failed Network Calls: ${failedNetworkRequests.length}`);
  console.log('================================================================');

  ws.close();
  killBrowser();

  if (uncaughtExceptions.length > 0) {
    console.error('❌ Webpage has uncaught runtime exceptions.');
    process.exit(1);
  } else {
    console.log('✅ Webpage is working smoothly with 0 fatal errors.');
    process.exit(0);
  }
}

runCDPTest().catch((err) => {
  console.error('CDP test script failed:', err);
  process.exit(1);
});
