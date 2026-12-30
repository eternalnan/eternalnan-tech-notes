const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const OUT = path.join(__dirname, '..', 'preview');
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-preview-'));
const port = 9333;
const SITE = process.env.SITE || 'http://127.0.0.1:4000';
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find(t => t.type === 'page');
      if (page) return page;
    } catch (e) {}
    await sleep(250);
  }
  throw new Error('no CDP target');
}

(async () => {
  const page = await getTarget();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let nextId = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error))); else p.resolve(msg.result);
    } else {
      for (const l of [...listeners]) l(msg);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId; pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const waitEvent = (method, timeout = 20000) => new Promise((resolve, reject) => {
    const t = setTimeout(() => { const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); reject(new Error('timeout ' + method)); }, timeout);
    const l = msg => { if (msg.method === method) { clearTimeout(t); listeners.splice(listeners.indexOf(l), 1); resolve(msg.params); } };
    listeners.push(l);
  });
  const evalv = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || ''));
    return r.result.value;
  };
  const navigate = async url => {
    const loaded = waitEvent('Page.loadEventFired');
    await send('Page.navigate', { url });
    await loaded;
    await sleep(1300);
  };
  const shot = async (name, full = false) => {
    let params = { format: 'png' };
    if (full) {
      const m = await send('Page.getLayoutMetrics');
      const cs = m.cssContentSize || m.contentSize;
      params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: cs.width, height: Math.min(cs.height, 5000), scale: 1 } };
    }
    const r = await send('Page.captureScreenshot', params);
    fs.writeFileSync(path.join(OUT, name), Buffer.from(r.data, 'base64'));
    console.log('saved', name);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  const report = {};

  // 1. Home light
  await navigate(SITE + '/');
  report.home = await evalv(`({
    title: document.title,
    theme: document.documentElement.getAttribute('data-theme'),
    siteTitle: (document.querySelector('#site-title') || {}).textContent,
    menuItems: [...document.querySelectorAll('#page-header #menus a')].map(a => a.textContent.trim()),
    postCount: document.querySelectorAll('#recent-posts .recent-post-item').length,
    postTitles: [...document.querySelectorAll('#recent-posts .post-title-link')].map(a => a.textContent.trim()),
    homeCategories: [...document.querySelectorAll('#recent-posts .post-meta-categories a')].map(a => a.textContent.trim()),
    homeTags: [...document.querySelectorAll('#recent-posts .post-meta-tags a')].map(a => a.textContent.trim()),
    searchBtn: !!document.querySelector('#search-button > .search'),
    darkBtn: !!document.getElementById('darkmode'),
    asideCards: [...document.querySelectorAll('.card-widget .item-headline')].map(e => e.textContent.trim()),
    externalScripts: [...document.querySelectorAll('script[src]')].map(s => s.src).filter(u => !u.startsWith(location.origin)),
    externalLinks: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(u => !u.startsWith(location.origin)),
  })`);
  await shot('home-light.png', true);

  // 2. Toggle dark mode by clicking the theme button
  await evalv(`document.getElementById('darkmode').click()`);
  await sleep(700);
  report.darkToggle = await evalv(`({ theme: document.documentElement.getAttribute('data-theme'), stored: localStorage.getItem('theme'), bodyBg: getComputedStyle(document.body).backgroundColor })`);
  await shot('home-dark.png', true);

  // 3. Post page (light then dark)
  await evalv(`localStorage.setItem('theme','light')`);
  await navigate(SITE + '/2026/12/30/hello-world/');
  report.post = await evalv(`({
    title: document.title,
    theme: document.documentElement.getAttribute('data-theme'),
    h1: (document.querySelector('#article-container #article h1') || document.querySelector('h1')).textContent.trim(),
    toc: !!document.querySelector('#card-toc'),
    tocItems: [...document.querySelectorAll('#card-toc .toc-link')].map(a => a.textContent.trim()),
    codeBlocks: document.querySelectorAll('figure.highlight').length,
    categories: [...document.querySelectorAll('.post-meta-categories a')].map(a => a.textContent.trim()),
    tags: [...document.querySelectorAll('.post-meta-tags a')].map(a => a.textContent.trim()),
  })`);
  await shot('post-light.png', true);
  await evalv(`document.getElementById('darkmode').click()`);
  await sleep(600);
  await shot('post-dark.png', true);
  await evalv(`localStorage.setItem('theme','light')`);

  // 4. Categories & tags pages
  await navigate(SITE + '/categories/');
  report.categoriesPage = await evalv(`({
    theme: document.documentElement.getAttribute('data-theme'),
    items: [...document.querySelectorAll('.category-list a, .category-list-item a')].map(a => a.textContent.trim()).filter((v,i,arr)=>v && arr.indexOf(v)===i),
    bodyText: document.querySelector('#article-container') ? document.querySelector('#article-container').innerText.slice(0,200) : ''
  })`);
  await shot('categories-light.png', true);
  await navigate(SITE + '/tags/');
  report.tagsPage = await evalv(`({
    items: [...document.querySelectorAll('.tag-cloud-list a, .tag-list a')].map(a => a.textContent.trim()),
  })`);
  await shot('tags-light.png', true);

  // 5. Search
  await navigate(SITE + '/');
  await evalv(`document.querySelector('#search-button > .search').click()`);
  await sleep(900);
  report.searchOpen = await evalv(`({ dialog: !!document.querySelector('#local-search .search-dialog'), openClass: (document.querySelector('#local-search .search-dialog') || {}).className || '', placeholder: (document.querySelector('.local-search-input input') || {}).placeholder || '' })`);
  await evalv(`(() => { const i = document.querySelector('.local-search-input input'); i.value = 'Git'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  await sleep(1200);
  report.searchGit = await evalv(`({ stats: (document.getElementById('local-search-stats')||{}).innerText || '', results: [...document.querySelectorAll('#local-search-results .local-search-hit-item a')].map(a => a.textContent.trim()) })`);
  await evalv(`(() => { const i = document.querySelector('.local-search-input input'); i.value = '不存在的关键词xyz'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  await sleep(900);
  report.searchNone = await evalv(`(document.getElementById('local-search-stats')||{}).innerText || ''`);
  await evalv(`(() => { const i = document.querySelector('.local-search-input input'); i.value = 'Hexo'; i.dispatchEvent(new Event('input', { bubbles: true })); return i.value; })()`);
  await sleep(900);
  await shot('search-light.png');

  // 6. Mobile home
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await navigate(SITE + '/');
  report.mobile = await evalv(`({ width: innerWidth, menuButton: !!document.getElementById('page-name') || !!document.querySelector('.site-page'), hasToggle: !!document.getElementById('mobile-toc-button') || !!document.getElementById('sidebar-secret-btn') || !!document.getElementById('menu-mask'), scrollW: document.documentElement.scrollWidth })`);
  await shot('mobile-home.png');

  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  ws.close();
  proc.kill();
  await sleep(400);
  process.exit(0);
})().catch(err => { console.error('VERIFY FAILED', err); try { proc.kill(); } catch (e) {} process.exit(1); });