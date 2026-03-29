import { chromium } from 'playwright';
import { spawn } from 'child_process';
import waitOn from 'wait-on';

(async () => {
  console.log('Starting dev server...');
  const child = spawn('cmd', ['/c', 'npm', 'run', 'dev'], { stdio: 'ignore' });
  
  try {
    console.log('Waiting for network...');
    await waitOn({ resources: ['http://localhost:5173'], timeout: 10000 });
    
    console.log('Launching browser...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log(`BROWSER ERROR: ${msg.text()}`);
      }
    });
    
    page.on('pageerror', err => {
      console.log(`PAGE ERROR: ${err.message}`);
    });
    
    console.log('Navigating to app...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
    
    await new Promise(r => setTimeout(r, 2000));
    await browser.close();
  } catch (err) {
    console.error('Test failed', err);
  } finally {
    child.kill();
    process.exit(0);
  }
})();
