import { launchBrowser } from './browser.mjs';

const baseUrl = process.env.MAP_URL || 'http://127.0.0.1:4173/';
const browser = await launchBrowser();
const results = [];
const check = (name, condition, detail = '') => {
  results.push({ name, ok: Boolean(condition), detail });
  if (!condition) throw new Error(`check failed: ${name}${detail ? ` (${detail})` : ''}`);
};

const waitReady = async (page) => {
  await page.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
  await page.waitForFunction(
    'window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true && Math.abs(window.__LUZHOU__.camera.position.distanceTo(window.__LUZHOU__.controls.target) - 500) < 35',
    { timeout: 60000 },
  );
  await new Promise((resolve) => setTimeout(resolve, 500));
};
const settle = async (page) => {
  await page.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 30000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 500));
};

const errors = [];
const page = await browser.newPage();
page.setDefaultNavigationTimeout(120000);
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
await waitReady(page);

const initial = await page.evaluate(() => {
  const left = document.querySelector('#left-panel');
  const info = document.querySelector('#info-panel');
  return {
    title: document.title,
    selectedId: window.__LUZHOU__.selectedId,
    infoTitle: document.querySelector('.info-title')?.textContent,
    labels: document.querySelectorAll('.map-label:not(.is-hidden)').length,
    tourCount: document.querySelectorAll('.tour-item').length,
    layerCount: document.querySelectorAll('.layer-item').length,
    leftOverflow: left.scrollHeight - left.clientHeight,
    infoOverflow: info.scrollHeight - info.clientHeight,
    stats: window.__LUZHOU__.city.stats,
    hotspotCount: window.__LUZHOU__.hotspots.length,
    hasWanliAdditions: ['xianxue', 'chayuan'].every((id) => window.__LUZHOU__.hotspots.some((item) => item.id === id)),
    hasRecentAdditions: ['jingxianshuyuan', 'dongyuemiao', 'yongfengcang', 'huimincang', 'nantan', 'gongguan']
      .every((id) => window.__LUZHOU__.hotspots.some((item) => item.id === id)),
    hasRiverAdditions: ['silihe', 'banqiaohe'].every((id) => window.__LUZHOU__.hotspots.some((item) => item.id === id)),
    hasFangshengchi: window.__LUZHOU__.hotspots.some((item) => item.id === 'fangshengchi'),
  };
});
check('document title', initial.title.includes('庐州城图'), initial.title);
check('overview info card shown', initial.infoTitle === '庐州府城', initial.infoTitle);
check('no selection on open', initial.selectedId === null);
check('tour has 8 stops', initial.tourCount === 8, initial.tourCount);
check('layers include 地名', initial.layerCount === 7, initial.layerCount);
check('left panel fits viewport', initial.leftOverflow <= 1, String(initial.leftOverflow));
check('overview card fits viewport', initial.infoOverflow <= 1, String(initial.infoOverflow));
check('labels are projected', initial.labels >= 8, String(initial.labels));
check('town houses generated', initial.stats.townHouses > 1500, initial.stats.townHouses);
check('seven gates generated', initial.stats.gates === 7, initial.stats.gates);
check('Wanli-map additions registered', initial.hasWanliAdditions);
check('Recent clear-reading additions registered', initial.hasRecentAdditions);
check('Sili and Banqiao river markers registered', initial.hasRiverAdditions);
check('Fangzheng release pond registered behind Tianwang Temple', initial.hasFangshengchi);
check('hotspot catalog count', initial.hotspotCount === 67, String(initial.hotspotCount));

// 0. 3D picking through the canvas (labels hidden)
await page.evaluate(() => document.querySelector('#layer-labels').click());
await new Promise((resolve) => setTimeout(resolve, 350));
const gatePoint = await page.evaluate(() => {
  const api = window.__LUZHOU__;
  const hotspot = api.hotspots.find((item) => item.id === 'nanxun');
  const Vector3 = api.camera.position.constructor;
  const point = new Vector3(hotspot.target[0], hotspot.target[1], hotspot.target[2]).project(api.camera);
  return {
    x: (point.x * 0.5 + 0.5) * window.innerWidth,
    y: (-point.y * 0.5 + 0.5) * window.innerHeight,
  };
});
await page.mouse.click(gatePoint.x, gatePoint.y);
await settle(page);
let picked = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  labelsOn: document.querySelector('#layer-labels').checked,
}));
check('canvas raycast selects a gate', picked.id === 'nanxun', `${picked.id} @ ${gatePoint.x.toFixed(0)},${gatePoint.y.toFixed(0)}`);
check('raycast opens the gate card', picked.title === '南薰门', picked.title);
await page.evaluate(() => document.querySelector('#layer-labels').click());
await new Promise((resolve) => setTimeout(resolve, 300));
await page.evaluate(() => document.querySelector('#btn-overview').click());
await settle(page);

// 1. label click -> selection, info and camera
await page.evaluate(() => document.querySelector('.map-label[data-id="weiwu"]').click());
await settle(page);
let selected = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
  labelSelected: document.querySelector('.map-label[data-id="weiwu"]').classList.contains('is-selected'),
  hash: location.hash,
  distance: +window.__LUZHOU__.camera.position.distanceTo(window.__LUZHOU__.controls.target).toFixed(1),
}));
check('label click selects Weiwu', selected.id === 'weiwu', selected.id);
check('label click updates info card', selected.title === '威武门', selected.title);
check('selected info card opens', selected.infoOpen);
check('selected label gets highlight', selected.labelSelected);
check('selection writes hash', selected.hash === '#weiwu', selected.hash);
check('camera moves closer on selection', selected.distance < 200, String(selected.distance));

// 2. layer visibility
await page.evaluate(() => {
  const input = document.querySelector('#layer-water');
  input.click();
});
await new Promise((resolve) => setTimeout(resolve, 450));
const waterOff = await page.evaluate(() => ({
  visible: window.__LUZHOU__.city.groups.water.visible,
  labelHidden: document.querySelector('.map-label[data-id="jindouhe"]').classList.contains('is-hidden'),
  checked: document.querySelector('#layer-water').checked,
}));
check('water layer can be hidden', waterOff.visible === false && waterOff.checked === false);
check('water labels hide with layer', waterOff.labelHidden);
await page.evaluate(() => document.querySelector('#layer-water').click());
await new Promise((resolve) => setTimeout(resolve, 300));

// 3. tour navigation and source drawer
await page.evaluate(() => document.querySelectorAll('.tour-item')[1].click());
await settle(page);
selected = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  active: document.querySelector('.tour-item.is-active .tour-title')?.textContent,
  hash: location.hash,
}));
check('tour item selection', selected.id === 'zhenhuailou', selected.id);
check('tour active item', selected.active === '镇淮楼', selected.active);
await page.evaluate(() => document.querySelector('.info-sources .source-chip').click());
await new Promise((resolve) => setTimeout(resolve, 500));
let drawer = await page.evaluate(() => ({
  open: document.querySelector('#drawer').classList.contains('is-open'),
  aria: document.querySelector('#drawer').getAttribute('aria-hidden'),
  sourceTargets: document.querySelectorAll('.source-item').length,
  referenceFigure: Boolean(document.querySelector('.reference-figure img')),
  referenceFigures: document.querySelectorAll('.reference-figure img').length,
  sourceScroll: document.querySelector('.drawer-content').scrollTop,
}));
check('source drawer opens', drawer.open && drawer.aria === 'false');
check('source drawer lists sources', drawer.sourceTargets === 30, drawer.sourceTargets);
check('source drawer embeds 1803 reference map', drawer.referenceFigure);
check('source drawer embeds both primary maps', drawer.referenceFigures === 2, String(drawer.referenceFigures));
await page.evaluate(() => document.querySelector('#drawer-close').click());
await new Promise((resolve) => setTimeout(resolve, 650));
drawer = await page.evaluate(() => ({
  open: document.querySelector('#drawer').classList.contains('is-open'),
  aria: document.querySelector('#drawer').getAttribute('aria-hidden'),
}));
check('source drawer closes', drawer.open === false && drawer.aria === 'true');

// 4. next stop via the info card
await page.evaluate(() => document.querySelector('[data-tour-delta="1"]').click());
await settle(page);
selected = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
}));
check('info card next stop', selected.id === 'shizi', selected.id);
check('next stop title', selected.title === '十字街', selected.title);

// 5. auto tour start / stop
await page.evaluate(() => document.querySelector('#btn-autotour').click());
await new Promise((resolve) => setTimeout(resolve, 350));
let auto = await page.evaluate(() => ({
  active: window.__LUZHOU__.autoTourActive,
  pressed: document.querySelector('#btn-autotour').getAttribute('aria-pressed'),
  className: document.querySelector('#btn-autotour').className,
}));
check('auto tour starts', auto.active === true && auto.pressed === 'true' && auto.className.includes('is-active'));
await page.evaluate(() => document.querySelector('#btn-autotour').click());
await new Promise((resolve) => setTimeout(resolve, 250));
auto = await page.evaluate(() => ({
  active: window.__LUZHOU__.autoTourActive,
  pressed: document.querySelector('#btn-autotour').getAttribute('aria-pressed'),
}));
check('auto tour stops', auto.active === false && auto.pressed === 'false');

// 6. overview button
await page.evaluate(() => document.querySelector('#btn-overview').click());
await settle(page);
let overview = await page.evaluate(() => ({
  selected: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  distance: +window.__LUZHOU__.camera.position.distanceTo(window.__LUZHOU__.controls.target).toFixed(1),
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
}));
check('overview clears selection', overview.selected === null);
check('overview restores info card', overview.title === '庐州府城' && overview.infoOpen);
check('overview restores camera distance', overview.distance > 430 && overview.distance < 560, String(overview.distance));

// new county school: card, provenance chip, and focus
await page.evaluate(() => window.__LUZHOU__.focusHotspot('xianxue'));
await settle(page);
const xianxueCard = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  sourceText: document.querySelector('.info-sources')?.textContent || '',
}));
check('county school card opens', xianxueCard.id === 'xianxue' && xianxueCard.title === '合肥县学', `${xianxueCard.id}/${xianxueCard.title}`);
check('county school cites Wanli map', xianxueCard.sourceText.includes('庐州府治之图'), xianxueCard.sourceText);

// the second intra-mural watercourse and the relocated / corrected Bao shrine
await page.evaluate(() => window.__LUZHOU__.focusHotspot('jiuqu'));
await settle(page);
const jiuquCard = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  sourceText: document.querySelector('.info-sources')?.textContent || '',
}));
check('Nine-Bend stream card opens', jiuquCard.id === 'jiuqu' && jiuquCard.title === '九曲水', `${jiuquCard.id}/${jiuquCard.title}`);
check('Nine-Bend stream cites water-and-bridges source', jiuquCard.sourceText.includes('水与桥'), jiuquCard.sourceText);
await page.evaluate(() => window.__LUZHOU__.focusHotspot('baogongci'));
await settle(page);
const baoCard = await page.evaluate(() => ({
  title: document.querySelector('.info-title')?.textContent,
  text: document.querySelector('#info-panel')?.innerText || '',
  target: window.__LUZHOU__.hotspots.find((item) => item.id === 'baogongci')?.target || [],
}));
check('Bao shrine card records Ming date and south-east location', baoCard.title === '包公祠' && baoCard.text.includes('南薰门外偏东') && baoCard.text.includes('嘉靖十八年（1539）'), baoCard.title);
check('Bao academy sits on a sandbar within the moat', baoCard.text.includes('护城河的沙洲') && baoCard.target[2] === 94, JSON.stringify(baoCard.target));

// 7. mobile layout, menu, sheet and label visibility
const mobile = await browser.newPage();
mobile.setDefaultNavigationTimeout(120000);
mobile.on('pageerror', (error) => errors.push(`mobile: ${error.message}`));
mobile.on('console', (message) => { if (message.type() === 'error') errors.push(`mobile: ${message.text()}`); });
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto(baseUrl, { waitUntil: 'domcontentloaded' });
await waitReady(mobile);
let mobileState = await mobile.evaluate(() => ({
  menuVisible: getComputedStyle(document.querySelector('.mobile-bar')).display !== 'none',
  leftOpen: document.querySelector('#left-panel').classList.contains('is-open'),
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
  overflowX: document.documentElement.scrollWidth - window.innerWidth,
  labels: document.querySelectorAll('.map-label:not(.is-hidden)').length,
}));
check('mobile menu visible', mobileState.menuVisible);
check('mobile panels start closed', mobileState.leftOpen === false && mobileState.infoOpen === false);
check('mobile has no horizontal overflow', mobileState.overflowX <= 1, String(mobileState.overflowX));
check('mobile labels present', mobileState.labels >= 4, String(mobileState.labels));
await mobile.evaluate(() => document.querySelector('#mobile-menu').click());
await new Promise((resolve) => setTimeout(resolve, 450));
mobileState = await mobile.evaluate(() => ({
  leftOpen: document.querySelector('#left-panel').classList.contains('is-open'),
  expanded: document.querySelector('#mobile-menu').getAttribute('aria-expanded'),
}));
check('mobile menu opens guide', mobileState.leftOpen && mobileState.expanded === 'true');
await mobile.evaluate(() => document.querySelectorAll('.tour-item')[4].click());
await settle(mobile);
mobileState = await mobile.evaluate(() => ({
  selected: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  leftOpen: document.querySelector('#left-panel').classList.contains('is-open'),
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
  overflowX: document.documentElement.scrollWidth - window.innerWidth,
}));
check('mobile tour selection', mobileState.selected === 'mingjiao', mobileState.selected);
check('mobile info sheet opens', mobileState.infoOpen);
check('mobile guide closes after selection', mobileState.leftOpen === false);
check('mobile sheet causes no horizontal overflow', mobileState.overflowX <= 1, String(mobileState.overflowX));
await mobile.evaluate(() => document.querySelector('#info-close').click());
await new Promise((resolve) => setTimeout(resolve, 400));
const mobileClosed = await mobile.evaluate(() => ({
  selected: window.__LUZHOU__.selectedId,
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
}));
check('mobile info sheet closes', mobileClosed.infoOpen === false && mobileClosed.selected === null);

// free the WebGL pages before opening one more
await mobile.close();
await page.close();

// 8. deep link via hash
const deep = await browser.newPage();
deep.setDefaultNavigationTimeout(120000);
deep.on('pageerror', (error) => errors.push(`deep-link: ${error.message}`));
deep.on('console', (message) => { if (message.type() === 'error') errors.push(`deep-link: ${message.text()}`); });
await deep.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
await deep.goto(`${baseUrl}#weiwu`, { waitUntil: 'domcontentloaded' });
await deep.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
await deep.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 60000 });
await new Promise((resolve) => setTimeout(resolve, 500));
const deepState = await deep.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  infoOpen: document.querySelector('#info-panel').classList.contains('is-open'),
  hash: location.hash,
}));
check('deep link selects hotspot', deepState.id === 'weiwu' && deepState.title === '威武门', deepState.id);
check('deep link opens card', deepState.infoOpen && deepState.hash === '#weiwu');

await browser.close();
check('no browser errors', errors.length === 0, errors.join(' | '));
console.log(JSON.stringify({ ok: true, checks: results.length, errors, results }, null, 2));
