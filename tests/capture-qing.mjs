import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser } from './browser.mjs';

const baseUrl = process.env.QING_MAP_URL || 'http://127.0.0.1:4173/qing/';
const out = path.join(process.cwd(), 'qing', 'screenshots');
fs.mkdirSync(out, { recursive: true });
const browser = await launchBrowser();
const errors = [];
const attach = (page) => {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
};
const waitForMap = async (page) => {
  attach(page);
  await page.goto(`${baseUrl}?fresh=${Date.now()}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction('window.__LUZHOU_READY__ === true', { timeout: 120000 });
  await page.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 60000 });
  await new Promise((resolve) => setTimeout(resolve, 2400));
};
const settle = async (page, ms = 1300) => {
  await page.waitForFunction('window.__LUZHOU__ && window.__LUZHOU__.controls.enabled === true', { timeout: 30000 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, ms));
};
const save = async (page, name) => {
  await page.screenshot({ path: path.join(out, name) });
  console.log('saved qing/' + name);
};
try {
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  await waitForMap(page);
  await save(page, 'overview.png');
  const clean = await page.addStyleTag({ content: '#left-panel, #info-panel, .top-toolbar, .mobile-bar, .map-chrome, .hint { display:none !important; }' });
  await new Promise((resolve) => setTimeout(resolve, 350));
  await save(page, 'overview-clean.png');
  await clean.evaluate((node) => node.remove());
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await new Promise((resolve) => setTimeout(resolve, 800));
  for (const [id, name] of [
    ['gongyuan', 'gongyuan.png'],
    ['tianhougong', 'tianhougong.png'],
    ['xianxue', 'xianxue.png'],
    ['xiaoyaojin', 'xiaoyaojin.png'],
    ['jindouwei', 'jindouwei.png'],
    ['fangshengchi', 'fangshengchi.png'],
    ['baogongci', 'baogongci.png'],
    ['zhenhuailou', 'zhenhuailou.png'],
    ['wenchanggong', 'wenchanggong.png'],
    ['baiheguan', 'baiheguan.png'],
    ['luohansi', 'luohansi.png'],
    ['luzhouying', 'luzhouying.png'],
  ]) {
    await page.evaluate((hotspotId) => window.__LUZHOU__.focusHotspot(hotspotId), id);
    await settle(page);
    await save(page, name);
  }
  await page.evaluate(() => document.querySelector('#btn-notes').click());
  await new Promise((resolve) => setTimeout(resolve, 800));
  await save(page, 'sources.png');
  await page.evaluate(() => document.querySelector('#drawer-close').click());
  await new Promise((resolve) => setTimeout(resolve, 500));
  await page.close();

  const mobile = await browser.newPage();
  await mobile.setCacheEnabled(false);
  await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await waitForMap(mobile);
  await save(mobile, 'mobile.png');
  await mobile.evaluate(() => document.querySelector('#mobile-menu').click());
  await new Promise((resolve) => setTimeout(resolve, 700));
  await save(mobile, 'mobile-guide.png');
  await mobile.close();
  if (errors.length) throw new Error(errors.join(' | '));
  console.log('Qing preview capture complete');
} finally {
  await browser.close();
}
