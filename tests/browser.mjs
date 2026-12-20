import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function playwrightCacheChoices() {
  const cacheRoot = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  if (!fs.existsSync(cacheRoot)) return [];
  const found = [];
  for (const entry of fs.readdirSync(cacheRoot)) {
    if (entry.startsWith('chromium_headless_shell-')) {
      const choice = path.join(cacheRoot, entry, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
      if (fs.existsSync(choice)) found.push(choice);
    }
    if (entry.startsWith('chromium-')) {
      const choice = path.join(cacheRoot, entry, 'chrome-win64', 'chrome.exe');
      if (fs.existsSync(choice)) found.push(choice);
    }
  }
  return found;
}

export function resolveChromePath() {
  const explicit = process.env.CHROME_PATH;
  if (explicit) return explicit;
  const candidates = [];
  if (process.platform === 'win32') {
    candidates.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    );
    candidates.push(...playwrightCacheChoices());
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    );
  } else {
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  }
  const match = candidates.find((candidate) => candidate && fs.existsSync(candidate));
  if (!match) {
    throw new Error('No Chrome/Chromium found. Set CHROME_PATH to a Chromium-based browser executable.');
  }
  return match;
}

export async function launchBrowser() {
  return puppeteer.launch({
    executablePath: resolveChromePath(),
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--disable-crash-reporter',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--force-device-scale-factor=1',
      '--hide-scrollbars',
    ],
  });
}
