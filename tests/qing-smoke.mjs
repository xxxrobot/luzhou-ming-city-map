import { launchBrowser } from './browser.mjs';
import { QING_CENSUS_SITES } from '../qing/src/qing-census.js';
import { LAKES, WATERWAYS, HOTSPOTS, SITE_AREAS } from '../qing/src/layout.js';

const baseUrl = process.env.QING_MAP_URL || 'http://127.0.0.1:4173/qing/';
const browser = await launchBrowser();
const results = [];
const check = (name, condition, detail = '') => {
  results.push({ name, ok: Boolean(condition), detail: String(detail) });
  if (!condition) throw new Error(`check failed: ${name}${detail ? ` (${detail})` : ''}`);
};
const settle = async (page, ms = 650) => {
  await page.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 30000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, ms));
};
const waitReady = async (page) => {
  await page.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
  await page.waitForFunction(
    'window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true && Math.abs(window.__LUZHOU__.camera.position.distanceTo(window.__LUZHOU__.controls.target) - 500) < 40',
    { timeout: 60000 },
  );
  // Let the opening camera animation, label measurement and collision layout settle.
  await new Promise((resolve) => setTimeout(resolve, 2200));
};
const errors = [];
const page = await browser.newPage();
await page.setCacheEnabled(false);
page.setDefaultNavigationTimeout(120000);
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(`${baseUrl}?fresh=${Date.now()}`, { waitUntil: 'domcontentloaded' });
await waitReady(page);

const initial = await page.evaluate(() => {
  const left = document.querySelector('#left-panel');
  const info = document.querySelector('#info-panel');
  const ids = window.__LUZHOU__.hotspots.map((h) => h.id);
  return {
    title: document.title,
    selectedId: window.__LUZHOU__.selectedId,
    wordmark: document.querySelector('.brand h1')?.textContent,
    infoTitle: document.querySelector('.info-title')?.textContent,
    infoAlias: document.querySelector('.info-alias')?.textContent,
    infoText: document.querySelector('#info-panel')?.innerText || '',
    labels: [...document.querySelectorAll('.map-label:not(.is-hidden)')].map((n) => n.textContent.trim()),
    renamed: Object.fromEntries(['xiaoyaojin', 'zhenhuailou', 'sipailou'].map((id) => [id, window.__LUZHOU__.hotspots.find((h) => h.id === id)?.name])),
    tourCount: document.querySelectorAll('.tour-item').length,
    layers: document.querySelectorAll('.layer-item').length,
    leftOverflow: left.scrollHeight - left.clientHeight,
    infoOverflow: info.scrollHeight - info.clientHeight,
    count: ids.length,
    ids,
    stats: window.__LUZHOU__.city.stats,
    jindouwei: (() => { const h = window.__LUZHOU__.hotspots.find((x) => x.id === 'jindouwei'); return { position: h.position, alias: h.alias, body: h.body }; })(),
    timers: Object.keys(window.__LUZHOU__),
  };
});
check('Qing title', initial.title === '庐州府城 · 清嘉庆八年', initial.title);
check('Qing wordmark', initial.wordmark === '庐州府城', initial.wordmark);
check('Qing overview opens on load', initial.selectedId === null && initial.infoTitle === '庐州府城' && initial.infoAlias.includes('1803'), `${initial.infoTitle}/${initial.infoAlias}`);
check('overview explicitly says Qing Jiaqing and not Ming', initial.infoText.includes('清嘉庆八年（1803）') && initial.infoText.includes('不再把嘉靖'), '');
check('overview mentions new Qing topics', initial.infoText.includes('贡院') && initial.infoText.includes('天后宫') && initial.infoText.includes('窦家池'), '');
check('Qing tour has eight stops', initial.tourCount === 8, initial.tourCount);
check('layers complete', initial.layers === 7, initial.layers);
check('Qing hotspot count', initial.count === 69, initial.count);
check('Qing new landmarks registered', ['gongyuan', 'tianhougong'].every((id) => initial.ids.includes(id)), initial.ids.join(','));
check('Qing recognized census buildings registered', QING_CENSUS_SITES.length === 34 && QING_CENSUS_SITES.every((site) => initial.ids.includes(site.id)), `${QING_CENSUS_SITES.length} recognized sites`);
check('Qing hotspot ids unique', new Set(initial.ids).size === initial.ids.length, initial.ids.length);
// Jindouwei belongs south of the Jindou canal AND north of the prefectural office; it is not Gongdatang.
// The temple release pond is a separate, non-overlapping water body.
const jw = LAKES.jindouwei;
const fp = LAKES.fangshengchi;
const fushuArea = SITE_AREAS.find((area) => area.id === 'fushu');
const canalByLake = WATERWAYS.jindou.filter(([x]) => x >= -90 && x <= -45);
const jwNorthBank = jw.center[1] - jw.radii[1] * 1.07;
const jwSouthBank = jw.center[1] + jw.radii[1] * 1.07;
check('Jindouwei moved south of Jindou canal', jw.center[1] > Math.max(...canalByLake.map(([, z]) => z)) && jwNorthBank > Math.max(...canalByLake.map(([, z]) => z)), `${jw.center.join(',')}, north bank ${jwNorthBank.toFixed(2)}`);
check('Jindouwei lies north of Luzhou prefectural office', jw.center[0] > fushuArea.x1 && jw.center[0] < fushuArea.x2 && jwSouthBank < fushuArea.z1, `lake south bank ${jwSouthBank.toFixed(2)} < office north ${fushuArea.z1}`);
check('Jindouwei is not in the southwest Gongdatang location', jw.center[1] < -30 && jw.center[1] > -55, `${jw.center.join(',')}`);
check('Jindouwei hotspot follows relocated lake', HOTSPOTS.find((h) => h.id === 'jindouwei').alias.includes('金斗河南') && initial.jindouwei.position[0] === jw.center[0] && initial.jindouwei.position[2] === jw.center[1], `${initial.jindouwei.position.join(',')}/${initial.jindouwei.alias}`);
const lakeGap = (() => {
  const a = jw, b = fp, ar = a.radii.map((r) => r * 1.07), br = b.radii.map((r) => r * 1.07);
  const gx = Math.max(0, Math.abs(a.center[0] - b.center[0]) - ar[0] - br[0]);
  const gz = Math.max(0, Math.abs(a.center[1] - b.center[1]) - ar[1] - br[1]);
  return Math.hypot(gx, gz);
})();
check('Jindouwei and release pond are separate non-overlapping lakes', lakeGap > 20 && !(Math.abs(jw.center[0] - fp.center[0]) < jw.radii[0] + fp.radii[0] && Math.abs(jw.center[1] - fp.center[1]) < jw.radii[1] + fp.radii[1]), `bank gap ${lakeGap.toFixed(1)} units`);
check('Release pond is present in Qing edition as a distinct site', initial.ids.includes('fangshengchi') && HOTSPOTS.find((h) => h.id === 'fangshengchi').alias.includes('寺属护生池沼'), '');
check('Ming-specific sites not carried into Qing set', ['lvzhouwei', 'chayuan', 'jingxianshuyuan'].every((id) => !initial.ids.includes(id)), '');
check('Qing renamed names present', initial.renamed.xiaoyaojin === '窦家池' && initial.renamed.zhenhuailou === '镇淮楼' && initial.renamed.sipailou === '四牌楼', JSON.stringify(initial.renamed));
check('left panel fits', initial.leftOverflow <= 1, initial.leftOverflow);
check('overview card fits', initial.infoOverflow <= 1, initial.infoOverflow);
check('labels visible', initial.labels.length >= 8, initial.labels.length);
check('seven gates and two water gates generated', initial.stats.gates === 7 && initial.stats.waterGates === 2, JSON.stringify(initial.stats));
check('town houses generated', initial.stats.townHouses > 1500, initial.stats.townHouses);

// Qing highlights
for (const [id, title, must] of [
  ['gongyuan', '庐州府试院', ['贡院', '大书院', '嘉庆《合肥县志》']],
  ['tianhougong', '天后宫', ['嘉庆七年', '妈祖', '县桥东']],
  ['xianxue', '合肥县学', ['清代', '贡院', '咸丰四年']],
  ['baogongci', '包公祠', ['清嘉庆', '护城河', '香花墩']],
  ['xiaoyaojin', '窦家池', ['嘉庆八年', '逍遥津']],
  ['baiheguan', '白鹤观', ['教弩台西', '老君像', '白鹤观巷']],
  ['wanshousi', '万寿寺', ['时雍门', '岁丰桥南']],
  ['wenchanggong', '文昌宫', ['文昌帝君', '文昌宫巷']],
  ['sanfangmiao', '三坊庙', ['五显庙', '三坊庙巷']],
  ['luzhouying', '庐州营', ['绿营', '贡院', '隔街相望']],
  ['huoshenmiao', '火神庙', ['火德真君', '祈禳', '示意']],
  ['fangshengchi', '放生池', ['天王寺后', '金斗圩', '互不相连', '不重叠']],
]) {
  await page.evaluate((hotspotId) => window.__LUZHOU__.focusHotspot(hotspotId), id);
  await settle(page);
  const card = await page.evaluate(() => ({
    id: window.__LUZHOU__.selectedId,
    title: document.querySelector('.info-title')?.textContent,
    text: document.querySelector('#info-panel')?.innerText || '',
    sources: [...document.querySelectorAll('.info-sources .source-chip')].map((n) => n.textContent),
  }));
  check(`${id} card opens`, card.id === id && card.title === title, `${card.id}/${card.title}`);
  check(`${id} has Qing-specific content`, must.every((s) => card.text.includes(s)), must.join(','));
  check(`${id} cites sources`, card.sources.length >= 1, JSON.stringify(card.sources));
}

// Tour & drawer
await page.evaluate(() => window.__LUZHOU__.overview());
await settle(page, 1800);
await page.evaluate(() => document.querySelectorAll('.tour-item')[3].click());
await settle(page);
const tourState = await page.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  active: document.querySelector('.tour-item.is-active .tour-title')?.textContent,
}));
check('Qing tour stop 4 opens Gongyuan', tourState.id === 'gongyuan' && tourState.title === '庐州府试院', JSON.stringify(tourState));
check('Qing tour active label', String(tourState.active || '').includes('贡院'), tourState.active);
await page.evaluate(() => document.querySelector('.info-sources .source-chip').click());
await new Promise((resolve) => setTimeout(resolve, 600));
const drawer = await page.evaluate(() => ({
  open: document.querySelector('#drawer').classList.contains('is-open'),
  sources: document.querySelectorAll('.source-item').length,
  referenceFigures: document.querySelectorAll('.reference-figure img').length,
  timeline: document.querySelectorAll('.timeline-item').length,
  current: document.querySelector('.timeline-item.is-current')?.innerText || '',
  text: document.querySelector('#drawer-content')?.innerText || '',
  top: document.querySelector('.drawer-content').scrollTop,
}));
check('Qing sources drawer opens', drawer.open);
check('Qing sources listed', drawer.sources === 29, drawer.sources);
check('Qing reference figures shown', drawer.referenceFigures === 2, drawer.referenceFigures);
check('Qing timeline shown and current is 1803', drawer.timeline === 9 && drawer.current.includes('1803'), `${drawer.timeline}/${drawer.current.slice(0, 40)}`);
check('drawer explains Qing scope and exclusions', drawer.text.includes('不是把明嘉靖版换一个年号') && drawer.text.includes('庐州府试院（贡院）') && drawer.text.includes('天后宫（福建会馆）') && drawer.text.includes('与明嘉靖版的不同取舍'), '');
await page.evaluate(() => document.querySelector('#drawer-close').click());
await new Promise((resolve) => setTimeout(resolve, 500));

// Water layer toggling still works in the copy.
await page.evaluate(() => window.__LUZHOU__.overview());
await settle(page, 1800);
await page.evaluate(() => document.querySelector('#layer-water').click());
await page.waitForFunction(
  "document.querySelector('.map-label[data-id=\"jindouhe\"]')?.classList.contains('is-hidden') === true",
  { timeout: 8000 },
).catch(() => {});
await new Promise((resolve) => setTimeout(resolve, 200));
const waterOff = await page.evaluate(() => ({
  visible: window.__LUZHOU__.city.groups.water.visible,
  labelHidden: !window.__LUZHOU__.hotspots.find((h) => h.id === 'jindouhe' && h.layer === 'water' && h.priority === 1) || document.querySelector('.map-label[data-id="jindouhe"]').classList.contains('is-hidden'),
  checked: document.querySelector('#layer-water').checked,
}));
check('water layer can be hidden', waterOff.visible === false && waterOff.checked === false, JSON.stringify(waterOff));
check('water labels hide with layer', waterOff.labelHidden, JSON.stringify(waterOff));
await page.evaluate(() => document.querySelector('#layer-water').click());

// Mobile overview and info sheet.
const mobile = await browser.newPage();
await mobile.setCacheEnabled(false);
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto(`${baseUrl}?fresh=${Date.now()}`, { waitUntil: 'domcontentloaded' });
await waitReady(mobile);
const mobileInitial = await mobile.evaluate(() => ({
  title: document.title,
  selected: window.__LUZHOU__.selectedId,
  labels: document.querySelectorAll('.map-label:not(.is-hidden)').length,
  overflowX: document.documentElement.scrollWidth - window.innerWidth,
  menuPresent: Boolean(document.querySelector('#mobile-menu')),
}));
check('Qing mobile loads', mobileInitial.title === '庐州府城 · 清嘉庆八年' && mobileInitial.selected === null && mobileInitial.menuPresent, JSON.stringify(mobileInitial));
check('Qing mobile labels and no horizontal overflow', mobileInitial.labels >= 3 && mobileInitial.overflowX <= 1, JSON.stringify(mobileInitial));
await mobile.close();
await page.close();

// Deep link into a Qing-only landmark.
const deep = await browser.newPage();
await deep.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
deep.on('pageerror', (error) => errors.push(`deep: ${error.message}`));
await deep.goto(`${baseUrl}#gongyuan`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await deep.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
await deep.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 60000 });
await new Promise((resolve) => setTimeout(resolve, 1000));
const deepState = await deep.evaluate(() => ({
  id: window.__LUZHOU__.selectedId,
  title: document.querySelector('.info-title')?.textContent,
  hash: location.hash,
  open: document.querySelector('#info-panel').classList.contains('is-open'),
}));
check('Qing deep link opens Gongyuan', deepState.id === 'gongyuan' && deepState.title === '庐州府试院' && deepState.hash === '#gongyuan' && deepState.open, JSON.stringify(deepState));
await deep.close();
await browser.close();
check('no browser errors', errors.length === 0, errors.join(' | '));
console.log(JSON.stringify({ ok: true, checks: results.length, errors, results }, null, 2));
