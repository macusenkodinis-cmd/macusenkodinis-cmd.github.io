// Generates public/og-image.png (1200x630) and public/apple-touch-icon.png from the running dev server.
// Usage: npm run dev (in another terminal), then: node scripts/make-og.mjs [http://127.0.0.1:5173/]
// Needs Microsoft Edge or Chrome installed (set BROWSER=path to override).
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { existsSync } from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:5173/';
const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) throw new Error('No Chrome/Edge found. Set BROWSER=/path/to/browser');

const browser = await puppeteer.launch({ executablePath, headless: true });
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();

await sharp('public/favicon.svg', { density: 600 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
console.log('og-image.png and apple-touch-icon.png written to public/');
