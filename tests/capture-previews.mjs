import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(__dirname, '..');
const shots = path.join(project, 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const baseUrl = process.env.MAP_URL || 'http://127.0.0.1:4173/';

const browser = await launchBrowser();
const errors = [];

const waitForMap = async (page) => {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
  await page.waitForFunction(
    'window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true && Math.abs(window.__LUZHOU__.camera.position.distanceTo(window.__LUZHOU__.controls.target) - 500) < 35',
    { timeout: 60000 },
  );
  await new Promise((resolve) => setTimeout(resolve, 800));
};
const settle = async (page, delay = 1100) => {
  await page.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 30000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, delay));
};
const save = async (page, name) => {
  const file = path.join(shots, name);
  await page.screenshot({ path: file });
  console.log('saved', name);
};

const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
await waitForMap(page);
await save(page, 'overview.png');

// label-only overview, useful as a clean cartographic plate
const cleanTag = await page.addStyleTag({
  content: '#left-panel, #info-panel, .top-toolbar, .mobile-bar, .map-chrome, .hint { display:none !important; }',
});
await new Promise((resolve) => setTimeout(resolve, 400));
await save(page, 'overview-clean.png');
await cleanTag.evaluate((node) => node.remove());
await new Promise((resolve) => setTimeout(resolve, 300));

await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await new Promise((resolve) => setTimeout(resolve, 400));

for (const [id, name] of [
  ['weiwu', 'weiwu.png'],
  ['gongchen', 'gongchen.png'],
  ['fushu', 'fushu.png'],
  ['fuxue', 'fuxue.png'],
  ['lvzhouwei', 'lvzhouwei.png'],
  ['chayuan', 'chayuan.png'],
  ['xianxue', 'xianxue.png'],
  ['jiuqu', 'jiuqu.png'],
  ['feishui', 'feishui.png'],
  ['silihe', 'silihe.png'],
  ['banqiaohe', 'banqiaohe.png'],
  ['zhenhuailou', 'zhenhuailou.png'],
  ['sipailou', 'sipailou.png'],
  ['mingjiao', 'mingjiao.png'],
  ['jiaochang', 'jiaochang.png'],
  ['jindouwei', 'jindouwei.png'],
  ['baogongci', 'baogongci.png'],
  ['xiaoyaojin', 'xiaoyaojin.png'],
  ['jingxianshuyuan', 'jingxianshuyuan.png'],
  ['dongyuemiao', 'dongyuemiao.png'],
  ['wanshousi', 'wanshousi.png'],
  ['tianwangsi', 'tianwangsi.png'],
  ['fangshengchi', 'fangshengchi.png'],
  ['yongfengcang', 'yongfengcang.png'],
  ['shenmingting', 'shenmingting.png'],
  ['gongguan', 'gongguan.png'],
  ['nantan', 'nantan.png'],
  ['xitan', 'xitan.png'],
]) {
  await page.evaluate((hotspotId) => window.__LUZHOU__.focusHotspot(hotspotId), id);
  await settle(page);
  await save(page, name);
}

await page.evaluate(() => document.querySelector('#btn-notes').click());
await new Promise((resolve) => setTimeout(resolve, 700));
await save(page, 'sources.png');
await page.evaluate(() => document.querySelector('#drawer-close').click());
await new Promise((resolve) => setTimeout(resolve, 500));
await page.close();

const mobile = await browser.newPage();
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await waitForMap(mobile);
await save(mobile, 'mobile.png');
await mobile.evaluate(() => document.querySelector('#mobile-menu').click());
await new Promise((resolve) => setTimeout(resolve, 650));
await save(mobile, 'mobile-guide.png');
await mobile.close();

await browser.close();
if (errors.length) {
  console.error('browser errors:', errors);
  process.exitCode = 1;
} else {
  console.log('preview capture complete');
}
