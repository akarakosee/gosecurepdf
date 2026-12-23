#!/usr/bin/env node
// Zero-dependency IndexNow URL submitter for GoSecurePDF (Node 18+).
// Usage:
//   node web/scripts/indexnow-submit.mjs --dry-run
//   node web/scripts/indexnow-submit.mjs
//   node web/scripts/indexnow-submit.mjs https://www.gosecurepdf.com/merge-pdf

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const publicDir = path.join(webRoot, 'public');
const sitemapPath = path.join(webRoot, 'dist', 'sitemap-0.xml');

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000;
const KEY_FILE_RE = /^([0-9a-f]{32})\.txt$/;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const urlArgs = args.filter((a) => /^https?:\/\//.test(a));

function resolveKey() {
  const candidates = fs
    .readdirSync(publicDir)
    .filter((name) => KEY_FILE_RE.test(name));
  if (candidates.length === 0) {
    throw new Error(`No 32-char hex IndexNow key file found in ${publicDir}`);
  }
  if (candidates.length > 1) {
    throw new Error(`Multiple IndexNow key files found in ${publicDir}: ${candidates.join(', ')}`);
  }
  const filename = candidates[0];
  const expected = filename.replace(/\.txt$/, '');
  const content = fs.readFileSync(path.join(publicDir, filename), 'utf8').trim();
  if (content !== expected) {
    throw new Error(`Key file ${filename} content mismatch (expected ${expected}, got ${content})`);
  }
  return expected;
}

function readUrls() {
  if (urlArgs.length > 0) {
    return [...new Set(urlArgs)];
  }
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Sitemap not found at ${sitemapPath}. Run npm run build first or pass URLs as args.`);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  return [...new Set(locs)];
}

async function main() {
  const key = resolveKey();
  const urlList = readUrls();
  if (urlList.length === 0) {
    throw new Error('No URLs found to submit.');
  }

  const host = new URL(urlList[0]).host;
  const keyLocation = `https://${host}/${key}.txt`;

  if (dryRun) {
    console.log(JSON.stringify({
      mode: 'dry-run',
      endpoint: ENDPOINT,
      host,
      key,
      keyLocation,
      count: urlList.length,
      sample: urlList.slice(0, 5),
      tail: urlList.slice(-2),
    }, null, 2));
    return;
  }

  for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
    const batch = urlList.slice(i, i + BATCH_SIZE);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList: batch }),
    });
    const text = await res.text();
    console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: HTTP ${res.status} (${batch.length} URLs)${text ? ` - ${text}` : ''}`);
    if (!res.ok) {
      process.exitCode = 1;
      return;
    }
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
