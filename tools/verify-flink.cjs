const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path'); const os = require('os');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const OUT = path.join(__dirname, '..', 'preview'); fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-flink-')); const port = 9336;
const proc = spawn(EDGE, ['--headless=new','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--disable-extensions','about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function target() { for (let i=0;i<60;i++){ try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const t = l.find(x => x.type === 'page'); if (t) return t; } catch {} await sleep(250); } throw new Error('no target'); }
(async () => {
  const page = await target(); const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let n = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } else for (const l of [...listeners]) l(m); };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++n; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const waitEvent = (method, timeout = 25000) => new Promise((resolve, reject) => { const t = setTimeout(() => reject(new Error('timeout ' + method)), timeout); const l = msg => { if (msg.method === method) { clearTimeout(t); listeners.splice(listeners.indexOf(l), 1); resolve(msg.params); } }; listeners.push(l); });
  const evalv = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.exceptionDetails ? null : r.result.value; };
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(path.join(OUT, name), Buffer.from(r.data, 'base64')); console.log('saved', name); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  const loaded = waitEvent('Page.loadEventFired');
  await send('Page.navigate', { url: 'https://eternalnan-tech-notes.pages.dev/flink/' }); await loaded; await sleep(2000);
  console.log('page', JSON.stringify(await evalv(`({ title: document.title, url: location.href, cards: document.querySelectorAll('.flink-list-item').length, names: [...document.querySelectorAll('.flink-item-name')].map(e => e.textContent), menu: [...document.querySelectorAll('#menus a')].map(a => a.textContent.trim()) })`)));
  await shot('flink-light.png');
  await evalv(`document.getElementById('darkmode') && document.getElementById('darkmode').click()`); await sleep(700);
  console.log('theme', await evalv(`document.documentElement.getAttribute('data-theme')`));
  await shot('flink-dark.png');
  ws.close(); proc.kill(); await sleep(300); process.exit(0);
})().catch(e => { console.error('FAIL', e); try { proc.kill(); } catch {} process.exit(1); });