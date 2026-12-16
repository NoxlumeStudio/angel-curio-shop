#!/usr/bin/env node
/**
 * Automated PWA version & precache manifest generator for 天使の珍品商.
 *
 * Scans the static game files & assets, computes per-file SHA-256 hashes and a
 * combined build version hash, writes ./pwa-version.json, and updates the
 * auto-synced manifest block in ./sw.js so GitHub Pages updates are detected
 * automatically without manual cache list editing.
 *
 * Usage:
 *   npm run pwa:sync
 *   (also executed automatically by `npm run build`)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SW_PATH = path.join(ROOT, 'sw.js');
const VERSION_JSON_PATH = path.join(ROOT, 'pwa-version.json');
const PKG_PATH = path.join(ROOT, 'package.json');

const APP_ID = 'angel-curio-shop';

// Core files required for guaranteed atomic offline boot & zero code/UI mismatch.
const CORE_ROOT_FILES = [
  'index.html',
  'desktop-game.html',
  'style.css',
  'manifest.webmanifest',
  'favicon.ico',
  'pwa-manager.js',
  'whole-canvas.js',
  'whole-canvas-touch.js',
  'game.js',
  'bgm.js',
  'se.js',
  'guide.js',
  'opening.js',
  'events.js',
  'story-events.js',
  'ledger-screen.js',
  'codex-data.js',
  'ending-scripts.js',
  'demand.js'
];

// Essential visual assets bundled into the atomic core precache.
const CORE_ASSET_FILES = [
  'assets/icons/favicon.svg',
  'assets/icons/favicon-16x16.png',
  'assets/icons/favicon-32x32.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'assets/icons/apple-touch-icon-180.png',
  'assets/ui_title_background.webp',
  'assets/ui_shop_background.webp',
  'assets/lisette_portrait.png'
];

const ALLOWED_MEDIA_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg',
  '.ogg', '.mp3', '.wav', '.m4a', '.woff2', '.woff'
]);

function walkDir(dir, baseDir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkDir(full, baseDir));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_MEDIA_EXTS.has(ext)) {
        results.push(path.relative(baseDir, full).split(path.sep).join('/'));
      }
    }
  }
  return results.sort();
}

function hashFile(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

function main() {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const baseVer = String(pkg.version || '1.0.0').replace(/[^0-9A-Za-z._-]/g, '');

  const coreRelSet = new Set();
  const coreAssets = ['./'];
  const fileHashes = {};

  for (const rel of [...CORE_ROOT_FILES, ...CORE_ASSET_FILES]) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      coreRelSet.add(rel);
      const url = `./${rel}`;
      coreAssets.push(url);
      fileHashes[url] = hashFile(rel);
    }
  }

  // Discover all remaining media assets automatically (supports future asset additions!)
  const allAssetFiles = walkDir(path.join(ROOT, 'assets'), ROOT);
  const mediaAssets = [];
  for (const rel of allAssetFiles) {
    if (coreRelSet.has(rel)) continue;
    const url = `./${rel}`;
    mediaAssets.push(url);
    fileHashes[url] = hashFile(rel);
  }

  // Also detect any newly added root .js or .css runtime files (excluding server/sw/config/tests)
  const EXCLUDED_ROOT_JS = new Set(['server.js', 'sw.js']);
  for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const name = entry.name;
    if (name.startsWith('.') || EXCLUDED_ROOT_JS.has(name)) continue;
    if ((name.endsWith('.js') || name.endsWith('.css')) && !coreRelSet.has(name)) {
      coreRelSet.add(name);
      const url = `./${name}`;
      coreAssets.push(url);
      fileHashes[url] = hashFile(name);
    }
  }

  const masterHash = crypto.createHash('sha256');
  for (const key of Object.keys(fileHashes).sort()) {
    masterHash.update(`${key}:${fileHashes[key]}\n`);
  }
  const contentHash = masterHash.digest('hex').slice(0, 10);
  const version = `${baseVer}-${contentHash}`;

  const manifestData = {
    appId: APP_ID,
    version,
    contentHash,
    generatedAt: new Date().toISOString(),
    coreCount: coreAssets.length,
    mediaCount: mediaAssets.length,
    coreAssets,
    mediaAssets,
    fileHashes
  };

  fs.writeFileSync(VERSION_JSON_PATH, JSON.stringify(manifestData, null, 2) + '\n', 'utf8');

  if (!fs.existsSync(SW_PATH)) {
    throw new Error('sw.js not found. Create sw.js before running sync-pwa.mjs.');
  }

  const swContent = fs.readFileSync(SW_PATH, 'utf8');
  const startMarker = '/* PWA_AUTO_SYNC_START */';
  const endMarker = '/* PWA_AUTO_SYNC_END */';
  const startIdx = swContent.indexOf(startMarker);
  const endIdx = swContent.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error('Auto-sync markers not found in sw.js');
  }

  const generatedBlock = [
    startMarker,
    `const APP_VERSION = ${JSON.stringify(version)};`,
    `const CORE_ASSETS = ${JSON.stringify(coreAssets, null, 2)};`,
    `const MEDIA_ASSETS = ${JSON.stringify(mediaAssets, null, 2)};`,
    `const ASSET_HASHES = ${JSON.stringify(fileHashes, null, 2)};`,
    endMarker
  ].join('\n');

  const nextSw =
    swContent.slice(0, startIdx) +
    generatedBlock +
    swContent.slice(endIdx + endMarker.length);

  fs.writeFileSync(SW_PATH, nextSw, 'utf8');

  console.log(
    `[pwa:sync] Updated PWA manifest & sw.js -> version=${version} (core=${coreAssets.length}, media=${mediaAssets.length})`
  );
}

main();
