/* Service Worker for 天使の珍品商 (PWA / GitHub Pages subdirectory compatible)
 *
 * Isolation guarantees:
 * - Scoped strictly to ./ (never interferes with sibling games on the same domain).
 * - All Cache Storage names use the game-unique prefix `angel-curio-shop-pwa-`.
 * - Cleanup ONLY deletes obsolete caches matching `angel-curio-shop-pwa-*`.
 * - Never touches localStorage, sessionStorage, or IndexedDB (save data is fully preserved).
 *
 * Update guarantees:
 * - Atomic core precache during `install`; failed fetch aborts install so the old version stays intact.
 * - Never calls `skipWaiting()` automatically during active gameplay; waits for client `SKIP_WAITING`
 *   at a safe moment (Title screen or explicit user confirmation) to avoid mid-play reload or version mismatch.
 * - Reuses unchanged media assets from the previous version's media cache by content hash before cleanup.
 */

const CACHE_PREFIX = 'angel-curio-shop-pwa-';
const FONT_CACHE = `${CACHE_PREFIX}fonts-v1`;
const META_CACHE = `${CACHE_PREFIX}meta-v1`;

/* PWA_AUTO_SYNC_START */
const APP_VERSION = "1.0.0-4fd89e3df1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./desktop-game.html",
  "./style.css",
  "./manifest.webmanifest",
  "./pwa-manager.js",
  "./whole-canvas.js",
  "./whole-canvas-touch.js",
  "./game.js",
  "./bgm.js",
  "./se.js",
  "./guide.js",
  "./opening.js",
  "./events.js",
  "./story-events.js",
  "./ledger-screen.js",
  "./codex-data.js",
  "./ending-scripts.js",
  "./demand.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/ui_title_background.webp",
  "./assets/ui_shop_background.webp",
  "./assets/lisette_portrait.png"
];
const MEDIA_ASSETS = [
  "./assets/audio/bgm_ending_01.ogg",
  "./assets/audio/bgm_ending_02.ogg",
  "./assets/audio/bgm_ending_03.ogg",
  "./assets/audio/bgm_ending_04.ogg",
  "./assets/audio/bgm_opening.ogg",
  "./assets/audio/bgm_shop.ogg",
  "./assets/character_customer_artisan.png",
  "./assets/character_customer_collector.png",
  "./assets/character_customer_healer.png",
  "./assets/character_customer_noble.png",
  "./assets/character_customer_researcher.png",
  "./assets/character_customer_seer.png",
  "./assets/character_npc_auctioneer.png",
  "./assets/character_npc_contract_elder.png",
  "./assets/character_npc_covered_guest.png",
  "./assets/character_npc_debt_collector.png",
  "./assets/character_npc_discount_peddler.png",
  "./assets/character_npc_fake_peddler.png",
  "./assets/character_npc_grandmother.png",
  "./assets/character_npc_hooded_guest.png",
  "./assets/character_npc_masked_collector.png",
  "./assets/character_npc_neighbor_merchant.png",
  "./assets/character_npc_noble_messenger.png",
  "./assets/character_npc_passerby.png",
  "./assets/character_npc_regular.png",
  "./assets/character_npc_return_customer.png",
  "./assets/character_npc_smuggler.png",
  "./assets/character_npc_wingless_child.png",
  "./assets/opening_01.webp",
  "./assets/opening_02.webp",
  "./assets/opening_03.webp",
  "./assets/opening_04.webp",
  "./assets/product_ark.png",
  "./assets/product_blood.png",
  "./assets/product_bone.png",
  "./assets/product_core.png",
  "./assets/product_dust.png",
  "./assets/product_ear.png",
  "./assets/product_eye.png",
  "./assets/product_feather.png",
  "./assets/product_golden_hair.png",
  "./assets/product_halo.png",
  "./assets/product_halo_shard.png",
  "./assets/product_little_finger.png",
  "./assets/product_memory.png",
  "./assets/product_nail.png",
  "./assets/product_nose.png",
  "./assets/product_oil.png",
  "./assets/product_silver_bone.png",
  "./assets/product_skin.png",
  "./assets/product_spinal_cord.png",
  "./assets/product_tear.png",
  "./assets/product_teeth.png",
  "./assets/product_tongue.png",
  "./assets/product_trapped_soul.png",
  "./assets/product_voice.png",
  "./assets/still_debt_collector.webp",
  "./assets/still_ending_01.webp",
  "./assets/still_ending_02.webp",
  "./assets/still_ending_03.webp",
  "./assets/still_ending_04.webp",
  "./assets/still_s01_crying_feather.webp",
  "./assets/still_s04_sealed_eye.webp",
  "./assets/ui_encyclopedia_clean_game_background.webp",
  "./assets/ui_ledger_background.webp",
  "./assets/ui_ledger_background_ver95.webp",
  "./assets/ui_market_auction.webp",
  "./assets/ui_market_background.webp",
  "./assets/ui_market_heaven.webp",
  "./assets/ui_market_panel_left.webp",
  "./assets/ui_market_panel_right.webp",
  "./assets/ui_market_peddler.webp"
];
const ASSET_HASHES = {
  "./index.html": "e7e91a041a5a",
  "./desktop-game.html": "c974fc3d3bbf",
  "./style.css": "cd0ee0bd2962",
  "./manifest.webmanifest": "9088b3c8b6d9",
  "./pwa-manager.js": "4e36d71fcc7b",
  "./whole-canvas.js": "19e343b70e56",
  "./whole-canvas-touch.js": "f36e3c1928a7",
  "./game.js": "43391afa8884",
  "./bgm.js": "f77a6bbee23e",
  "./se.js": "6db94e99350a",
  "./guide.js": "b495b13732f1",
  "./opening.js": "5a6958379361",
  "./events.js": "7c6cf446ee5c",
  "./story-events.js": "b9753f2894f0",
  "./ledger-screen.js": "d363508932b9",
  "./codex-data.js": "166e00b42932",
  "./ending-scripts.js": "c7bc4705630c",
  "./demand.js": "fa4c8c5e6e5e",
  "./assets/icons/icon-192.png": "1387f4572dcf",
  "./assets/icons/icon-512.png": "8056645e9c45",
  "./assets/icons/icon-maskable-512.png": "a8deab2fdc93",
  "./assets/icons/apple-touch-icon-180.png": "049e9f47e6aa",
  "./assets/ui_title_background.webp": "af1e2542749d",
  "./assets/ui_shop_background.webp": "e7dd43a46fa7",
  "./assets/lisette_portrait.png": "094770374eae",
  "./assets/audio/bgm_ending_01.ogg": "dbe64f830ccd",
  "./assets/audio/bgm_ending_02.ogg": "7a2efc027524",
  "./assets/audio/bgm_ending_03.ogg": "2b2c868421e8",
  "./assets/audio/bgm_ending_04.ogg": "5ba1617e0130",
  "./assets/audio/bgm_opening.ogg": "8c2abdf2412f",
  "./assets/audio/bgm_shop.ogg": "e6501344f8b0",
  "./assets/character_customer_artisan.png": "4efc946b1bc8",
  "./assets/character_customer_collector.png": "c682cd95ca9c",
  "./assets/character_customer_healer.png": "2d3f73dabc9f",
  "./assets/character_customer_noble.png": "764863d5b465",
  "./assets/character_customer_researcher.png": "5b8185eb54fd",
  "./assets/character_customer_seer.png": "8c0b71608feb",
  "./assets/character_npc_auctioneer.png": "08b7e9966225",
  "./assets/character_npc_contract_elder.png": "54bb625c4038",
  "./assets/character_npc_covered_guest.png": "408754f6e2b0",
  "./assets/character_npc_debt_collector.png": "2d60d1e16e1d",
  "./assets/character_npc_discount_peddler.png": "c86983b6672f",
  "./assets/character_npc_fake_peddler.png": "ed1850eb185c",
  "./assets/character_npc_grandmother.png": "5bb9f7d9490e",
  "./assets/character_npc_hooded_guest.png": "766d77c2ad0d",
  "./assets/character_npc_masked_collector.png": "670a5068f2ad",
  "./assets/character_npc_neighbor_merchant.png": "de2b4f44346a",
  "./assets/character_npc_noble_messenger.png": "84b4e36ccce8",
  "./assets/character_npc_passerby.png": "f7d1e7d5348a",
  "./assets/character_npc_regular.png": "49c61de20320",
  "./assets/character_npc_return_customer.png": "4e8c8e6f3bc2",
  "./assets/character_npc_smuggler.png": "888ce4bdb0c0",
  "./assets/character_npc_wingless_child.png": "8babdc9cf7ab",
  "./assets/opening_01.webp": "574a106c3182",
  "./assets/opening_02.webp": "2f4f660e92da",
  "./assets/opening_03.webp": "31ec43a5de87",
  "./assets/opening_04.webp": "386168c776a7",
  "./assets/product_ark.png": "8bd5a02d379f",
  "./assets/product_blood.png": "4cc3842df33e",
  "./assets/product_bone.png": "f6cc7b98c2df",
  "./assets/product_core.png": "732a74bdee15",
  "./assets/product_dust.png": "be7d17fd46e1",
  "./assets/product_ear.png": "cff35fc5d867",
  "./assets/product_eye.png": "b83b83380f9a",
  "./assets/product_feather.png": "3dc90514e283",
  "./assets/product_golden_hair.png": "964f6739add3",
  "./assets/product_halo.png": "90984a4335ed",
  "./assets/product_halo_shard.png": "f39e53f6101f",
  "./assets/product_little_finger.png": "ad0a911c817a",
  "./assets/product_memory.png": "e2115b5a3765",
  "./assets/product_nail.png": "1690d25cf5f1",
  "./assets/product_nose.png": "9dee04953bd2",
  "./assets/product_oil.png": "706ee4cd630f",
  "./assets/product_silver_bone.png": "d7e043c62a3f",
  "./assets/product_skin.png": "3876faa8ac00",
  "./assets/product_spinal_cord.png": "29f64f57a2bd",
  "./assets/product_tear.png": "b783ad5aa420",
  "./assets/product_teeth.png": "193d19484b82",
  "./assets/product_tongue.png": "a23780ca98f9",
  "./assets/product_trapped_soul.png": "06ae25d41971",
  "./assets/product_voice.png": "20d221a2c690",
  "./assets/still_debt_collector.webp": "e83e4e45813f",
  "./assets/still_ending_01.webp": "d34d0a8abf52",
  "./assets/still_ending_02.webp": "a83743f80923",
  "./assets/still_ending_03.webp": "de7106c1c1ee",
  "./assets/still_ending_04.webp": "0dca8bde6aa3",
  "./assets/still_s01_crying_feather.webp": "a71af4e8bf17",
  "./assets/still_s04_sealed_eye.webp": "4ab570b61258",
  "./assets/ui_encyclopedia_clean_game_background.webp": "f64d12480523",
  "./assets/ui_ledger_background.webp": "a5dcc07d7bf3",
  "./assets/ui_ledger_background_ver95.webp": "21ea64917e58",
  "./assets/ui_market_auction.webp": "e954532eee32",
  "./assets/ui_market_background.webp": "c06823dfbb14",
  "./assets/ui_market_heaven.webp": "176fae9dba98",
  "./assets/ui_market_panel_left.webp": "ef1be7343def",
  "./assets/ui_market_panel_right.webp": "3df2a7feba27",
  "./assets/ui_market_peddler.webp": "f3d388dd2e70"
};
/* PWA_AUTO_SYNC_END */

const CORE_CACHE = `${CACHE_PREFIX}core-${APP_VERSION}`;
const MEDIA_CACHE = `${CACHE_PREFIX}media-${APP_VERSION}`;
const META_HASHES_KEY = './__pwa-media-hashes__.json';

let warmMediaPromise = null;
let lastMediaStatus = {
  version: APP_VERSION,
  cached: 0,
  total: MEDIA_ASSETS.length,
  complete: MEDIA_ASSETS.length === 0,
  quotaLimited: false
};

function toScopedUrl(relPath) {
  return new URL(relPath, self.registration.scope).href;
}

function isSameScope(requestUrl) {
  return requestUrl.startsWith(self.registration.scope);
}

function isFontRequest(urlObj) {
  return (
    urlObj.hostname === 'fonts.googleapis.com' ||
    urlObj.hostname === 'fonts.gstatic.com'
  );
}

async function broadcastMessage(payload) {
  try {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      client.postMessage(payload);
    }
  } catch {}
}

async function readPreviousMediaHashes() {
  try {
    const meta = await caches.open(META_CACHE);
    const res = await meta.match(toScopedUrl(META_HASHES_KEY));
    if (!res) return {};
    const parsed = await res.json();
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeMediaHashes(hashes) {
  try {
    const meta = await caches.open(META_CACHE);
    await meta.put(
      toScopedUrl(META_HASHES_KEY),
      new Response(JSON.stringify(hashes), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      })
    );
  } catch {}
}

async function fetchFresh(url) {
  const req = new Request(url, { cache: 'reload', credentials: 'same-origin' });
  const res = await fetch(req);
  if (!res || !res.ok) {
    throw new Error(`Failed to precache ${url}: ${res ? res.status : 'network error'}`);
  }
  return res;
}

async function precacheCore() {
  const cache = await caches.open(CORE_CACHE);
  const batchSize = 6;
  for (let i = 0; i < CORE_ASSETS.length; i += batchSize) {
    const chunk = CORE_ASSETS.slice(i, i + batchSize);
    await Promise.all(
      chunk.map(async (relPath) => {
        const url = toScopedUrl(relPath);
        const res = await fetchFresh(url);
        await cache.put(url, res);
      })
    );
  }
}

async function findPreviousMediaCache() {
  const names = await caches.keys();
  const prev = names.filter(
    (name) => name.startsWith(`${CACHE_PREFIX}media-`) && name !== MEDIA_CACHE
  );
  if (!prev.length) return null;
  return caches.open(prev[prev.length - 1]);
}

async function warmMediaCache() {
  if (warmMediaPromise) return warmMediaPromise;

  warmMediaPromise = (async () => {
    const total = MEDIA_ASSETS.length;
    if (total === 0) {
      lastMediaStatus = {
        version: APP_VERSION,
        cached: 0,
        total: 0,
        complete: true,
        quotaLimited: false
      };
      await broadcastMessage({ type: 'PWA_CACHE_STATUS', ...lastMediaStatus });
      return lastMediaStatus;
    }

    const mediaCache = await caches.open(MEDIA_CACHE);
    const prevHashes = await readPreviousMediaHashes();
    const prevCache = await findPreviousMediaCache();
    const storedHashes = {};
    let cached = 0;
    let quotaLimited = false;

    const batchSize = 3;
    for (let i = 0; i < MEDIA_ASSETS.length; i += batchSize) {
      if (quotaLimited) break;
      const chunk = MEDIA_ASSETS.slice(i, i + batchSize);
      await Promise.all(
        chunk.map(async (relPath) => {
          if (quotaLimited) return;
          const url = toScopedUrl(relPath);
          const expectedHash = ASSET_HASHES[relPath] || '';

          try {
            const existing = await mediaCache.match(url);
            if (existing) {
              cached++;
              storedHashes[relPath] = expectedHash;
              return;
            }

            // Reuse unchanged asset from previous version's media cache to avoid re-downloading
            if (prevCache && expectedHash && prevHashes[relPath] === expectedHash) {
              const prevRes = await prevCache.match(url);
              if (prevRes) {
                await mediaCache.put(url, prevRes.clone());
                cached++;
                storedHashes[relPath] = expectedHash;
                return;
              }
            }

            const res = await fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' }));
            if (res && res.ok) {
              await mediaCache.put(url, res);
              cached++;
              storedHashes[relPath] = expectedHash;
            }
          } catch (err) {
            if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
              quotaLimited = true;
            }
          }
        })
      );

      lastMediaStatus = {
        version: APP_VERSION,
        cached,
        total,
        complete: cached >= total,
        quotaLimited
      };
      if (i % 9 === 0 || cached >= total || quotaLimited) {
        await broadcastMessage({ type: 'PWA_CACHE_STATUS', ...lastMediaStatus });
      }
    }

    if (Object.keys(storedHashes).length > 0) {
      await writeMediaHashes({ ...prevHashes, ...storedHashes });
    }

    lastMediaStatus = {
      version: APP_VERSION,
      cached,
      total,
      complete: cached >= total,
      quotaLimited
    };
    await broadcastMessage({ type: 'PWA_CACHE_STATUS', ...lastMediaStatus });
    return lastMediaStatus;
  })().finally(() => {
    warmMediaPromise = null;
  });

  return warmMediaPromise;
}

async function cleanupObsoleteCaches() {
  const keep = new Set([CORE_CACHE, MEDIA_CACHE, FONT_CACHE, META_CACHE]);
  const names = await caches.keys();
  const deletions = names
    .filter((name) => name.startsWith(CACHE_PREFIX) && !keep.has(name))
    .map((name) => caches.delete(name));
  await Promise.all(deletions);
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheCore());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Carry over unchanged media files before deleting obsolete caches
      await warmMediaCache().catch(() => {});
      await cleanupObsoleteCaches();
      await self.clients.claim();
      await broadcastMessage({
        type: 'PWA_ACTIVATED',
        version: APP_VERSION,
        cacheStatus: lastMediaStatus
      });
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'WARM_MEDIA_CACHE') {
    event.waitUntil(warmMediaCache().catch(() => {}));
    return;
  }

  if (data.type === 'GET_PWA_STATUS') {
    const payload = {
      type: 'PWA_STATUS',
      version: APP_VERSION,
      cachePrefix: CACHE_PREFIX,
      cacheStatus: lastMediaStatus
    };
    if (event.source && typeof event.source.postMessage === 'function') {
      event.source.postMessage(payload);
    } else if (event.ports && event.ports[0]) {
      event.ports[0].postMessage(payload);
    }
  }
});

async function handleFontFetch(request) {
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) {
        cache.put(request, res.clone()).catch(() => {});
      }
      return res;
    })
    .catch(() => null);

  if (cached) return cached;
  const fresh = await networkPromise;
  if (fresh) return fresh;
  // Graceful empty CSS/font response offline so layout falls back to system serif cleanly
  return new Response('', {
    status: 200,
    headers: { 'Content-Type': 'text/css; charset=utf-8' }
  });
}

async function handleSameScopeFetch(request, urlObj) {
  // Always fetch pwa-version.json fresh from network for reliable update detection
  if (urlObj.pathname.endsWith('/pwa-version.json') || urlObj.pathname === '/pwa-version.json') {
    try {
      return await fetch(new Request(request, { cache: 'no-store' }));
    } catch {
      return new Response(JSON.stringify({ version: APP_VERSION, offline: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }
  }

  const coreCache = await caches.open(CORE_CACHE);
  const coreHit =
    (await coreCache.match(request)) ||
    (await coreCache.match(request, { ignoreSearch: true }));
  if (coreHit) return coreHit;

  const mediaCache = await caches.open(MEDIA_CACHE);
  const mediaHit =
    (await mediaCache.match(request)) ||
    (await mediaCache.match(request, { ignoreSearch: true }));
  if (mediaHit) return mediaHit;

  try {
    const networkRes = await fetch(request);
    if (networkRes && networkRes.ok && networkRes.type === 'basic') {
      mediaCache.put(request, networkRes.clone()).catch(() => {});
    }
    return networkRes;
  } catch {
    if (request.mode === 'navigate' || request.destination === 'document') {
      const fallback =
        (await coreCache.match(toScopedUrl('./index.html'))) ||
        (await coreCache.match(toScopedUrl('./')));
      if (fallback) return fallback;
    }
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let urlObj;
  try {
    urlObj = new URL(request.url);
  } catch {
    return;
  }

  if (isFontRequest(urlObj)) {
    event.respondWith(handleFontFetch(request));
    return;
  }

  if (isSameScope(request.url)) {
    event.respondWith(handleSameScopeFetch(request, urlObj));
  }
});
