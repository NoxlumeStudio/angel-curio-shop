/* PWA lifecycle manager for 天使の珍品商
 * Handles:
 * - Scoped Service Worker registration (./sw.js, scope: ./) for GitHub Pages subdirectories
 * - Safe automatic update detection without mid-gameplay reloads
 * - Harmonious Title-screen Install button (beforeinstallprompt / iOS guide / unsupported guide)
 * - Offline status & background media cache readiness notifications
 * - Safe orientation lock attempt on Smartphone PWA
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else api.mount(root);
})(typeof window !== 'undefined' ? window : globalThis, () => {
  const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;

  function detectEnvironment(win) {
    const nav = win.navigator || {};
    const ua = String(nav.userAgent || '');
    const platform = String(nav.platform || '');
    const maxTouch = Number(nav.maxTouchPoints) || 0;

    const isIOS = /iPhone|iPod/i.test(ua);
    const isIPad = /iPad/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
    const isAndroid = /Android/i.test(ua);
    const isStandalone = !!(
      nav.standalone === true ||
      win.matchMedia?.('(display-mode: standalone)').matches ||
      win.matchMedia?.('(display-mode: fullscreen)').matches
    );

    const coarse = !!win.matchMedia?.('(pointer: coarse)').matches;
    const screenW = Number(win.screen?.width) || Number(win.innerWidth) || 1920;
    const screenH = Number(win.screen?.height) || Number(win.innerHeight) || 1080;
    const shortEdge = Math.min(screenW, screenH);
    const longEdge = Math.max(screenW, screenH);

    const isSmartphone =
      isIOS ||
      (/Android/i.test(ua) && /Mobile/i.test(ua)) ||
      /Windows Phone|IEMobile/i.test(ua) ||
      (coarse && !isIPad && shortEdge <= 540 && longEdge <= 1024);

    return {
      isIOS,
      isIPad,
      isAppleMobile: isIOS || isIPad,
      isAndroid,
      isStandalone,
      isSmartphone,
      isSmartphonePWA: isSmartphone && isStandalone,
      isInIframe: (() => {
        try {
          return win.self !== win.top;
        } catch {
          return true;
        }
      })()
    };
  }

  function tryLockLandscape(win) {
    try {
      const orientation = win.screen?.orientation;
      if (orientation && typeof orientation.lock === 'function') {
        const res = orientation.lock('landscape');
        if (res && typeof res.catch === 'function') {
          return res.then(() => true).catch(() => false);
        }
        return Promise.resolve(true);
      }
    } catch {}
    return Promise.resolve(false);
  }

  function buildInstallGuide(env, hasNativePrompt) {
    if (hasNativePrompt) {
      return {
        mode: 'native',
        title: 'アプリとしてインストール',
        steps: ['「インストール」を押すとホーム画面やアプリ一覧に追加されます。'],
        note: '通常のブラウザーからも引き続きプレイできます。'
      };
    }
    if (env.isAppleMobile) {
      return {
        mode: 'ios',
        title: 'ホーム画面に追加する方法（iPhone / iPad）',
        steps: [
          'Safariの画面下部（iPadは上部）にある「共有ボタン（□↑）」をタップします。',
          '表示されたメニューを下にスクロールし、「ホーム画面に追加」を選択します。',
          '右上の「追加」をタップすると、ホーム画面から直接アプリとして起動できます。'
        ],
        note: '※ iPhone/iPadではSafariとホーム画面アプリでセーブ保存領域が分かれる場合があります。データを引き継ぐ際は、ゲーム内「設定」のセーブ書き出し／読み込み機能をご利用ください。'
      };
    }
    if (env.isAndroid) {
      return {
        mode: 'android-manual',
        title: 'アプリとしてインストールする方法（Android）',
        steps: [
          'Chromeなどのブラウザー右上にあるメニュー（︙）をタップします。',
          '「アプリをインストール」または「ホーム画面に追加」を選択してください。'
        ],
        note: '※ LINEやSNSなどのアプリ内ブラウザーで開いている場合は、一度Chromeで開き直すとインストールできます。通常のブラウザーのままでもプレイ可能です。'
      };
    }
    return {
      mode: 'unsupported',
      title: 'アプリのインストールについて',
      steps: [
        'お使いのブラウザーまたは表示環境では、直接のインストール機能に対応していません。',
        'Google Chrome / Microsoft Edge（PC・Android）または Safari（iPhone・iPad）で開くと、アプリとしてホーム画面やデスクトップに追加できます。'
      ],
      note: 'インストールしなくても、このまま通常のブラウザーゲームとしてすべての機能をお遊びいただけます。'
    };
  }

  function mount(win) {
    const doc = win.document;
    const installBtn = doc.getElementById('pwa-install-btn');
    const installModal = doc.getElementById('pwa-install-modal');
    const installModalTitle = doc.getElementById('pwa-install-title');
    const installModalSteps = doc.getElementById('pwa-install-steps');
    const installModalNote = doc.getElementById('pwa-install-note');
    const installModalClose = doc.getElementById('pwa-install-close');

    const updateBanner = doc.getElementById('pwa-update-banner');
    const updateApplyBtn = doc.getElementById('pwa-update-apply');
    const updateLaterBtn = doc.getElementById('pwa-update-later');

    const statusBadge = doc.getElementById('pwa-status-badge');

    let currentScreen = 'title';
    let deferredPrompt = null;
    let registration = null;
    let waitingWorker = null;
    let updateDismissedThisTitle = false;
    let applyingUpdate = false;
    let reloadingForUpdate = false;
    let lastUpdateCheckAt = 0;
    let appVersion = '';
    let cacheStatus = {
      version: '',
      cached: 0,
      total: 0,
      complete: false,
      quotaLimited: false
    };

    function getEnv() {
      return detectEnvironment(win);
    }

    function syncInstallButton() {
      if (!installBtn) return;
      const env = getEnv();
      const shouldShow = currentScreen === 'title' && !env.isStandalone;
      installBtn.hidden = !shouldShow;
      installBtn.dataset.nativePrompt = deferredPrompt ? 'true' : 'false';
      win.dispatchEvent(new CustomEvent('pwa-ui-changed'));
    }

    function syncUpdateBanner() {
      if (!updateBanner) return;
      const canShow = !!waitingWorker && currentScreen === 'title' && !updateDismissedThisTitle;
      updateBanner.hidden = !canShow;
    }

    function syncStatusBadge() {
      if (!statusBadge) return;
      const isOnline = win.navigator?.onLine !== false;
      if (!isOnline) {
        statusBadge.textContent = 'オフライン動作中（キャッシュ利用）';
        statusBadge.dataset.state = 'offline';
        statusBadge.hidden = false;
        return;
      }
      if (cacheStatus.total > 0 && !cacheStatus.complete && !cacheStatus.quotaLimited && currentScreen === 'title') {
        statusBadge.textContent = `オフライン用データ準備中 (${cacheStatus.cached}/${cacheStatus.total})`;
        statusBadge.dataset.state = 'caching';
        statusBadge.hidden = false;
        return;
      }
      statusBadge.hidden = true;
    }

    function openInstallGuide() {
      if (!installModal || !installModalTitle || !installModalSteps || !installModalNote) return;
      const env = getEnv();
      const guide = buildInstallGuide(env, false);
      installModalTitle.textContent = guide.title;
      installModalSteps.innerHTML = '';
      for (const step of guide.steps) {
        const li = doc.createElement('li');
        li.textContent = step;
        installModalSteps.appendChild(li);
      }
      installModalNote.textContent = guide.note;
      installModal.hidden = false;
      installModalClose?.focus();
    }

    function closeInstallGuide() {
      if (installModal) installModal.hidden = true;
    }

    async function handleInstallClick() {
      const env = getEnv();
      if (env.isStandalone) {
        syncInstallButton();
        return false;
      }
      if (deferredPrompt) {
        try {
          const promptEvt = deferredPrompt;
          deferredPrompt = null;
          await promptEvt.prompt();
          const choice = await promptEvt.userChoice;
          syncInstallButton();
          return choice?.outcome === 'accepted';
        } catch {
          deferredPrompt = null;
          openInstallGuide();
          return false;
        }
      }
      openInstallGuide();
      return false;
    }

    function markWaitingWorker(worker) {
      if (!worker) return;
      waitingWorker = worker;
      updateDismissedThisTitle = false;
      syncUpdateBanner();
      notifyGameFrame();
    }

    function applyPendingUpdate() {
      if (!waitingWorker || applyingUpdate) return false;
      applyingUpdate = true;
      try {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
        return true;
      } catch {
        applyingUpdate = false;
        return false;
      }
    }

    async function checkForUpdate(force = false) {
      if (!registration) return { checked: false, hasUpdate: !!waitingWorker };
      if (win.navigator?.onLine === false) return { checked: false, offline: true, hasUpdate: !!waitingWorker };
      const now = Date.now();
      if (!force && now - lastUpdateCheckAt < 15000) {
        return { checked: false, hasUpdate: !!waitingWorker };
      }
      lastUpdateCheckAt = now;
      try {
        await registration.update();
        if (registration.waiting) {
          markWaitingWorker(registration.waiting);
        }
        return { checked: true, hasUpdate: !!waitingWorker };
      } catch {
        return { checked: false, hasUpdate: !!waitingWorker };
      }
    }

    function notifyGameFrame() {
      try {
        const frame = doc.getElementById('game-frame');
        frame?.contentWindow?.postMessage(
          {
            type: 'pwa-state-sync',
            state: getPublicState()
          },
          win.location.origin
        );
      } catch {}
    }

    function requestSWStatus(worker) {
      try {
        worker?.postMessage({ type: 'GET_PWA_STATUS' });
      } catch {}
    }

    function requestWarmMedia(worker) {
      try {
        if (win.navigator?.onLine !== false) {
          worker?.postMessage({ type: 'WARM_MEDIA_CACHE' });
        }
      } catch {}
    }

    async function registerServiceWorker() {
      if (!('serviceWorker' in win.navigator)) return;
      if (win.location.protocol !== 'https:' && win.location.hostname !== 'localhost' && win.location.hostname !== '127.0.0.1') {
        return;
      }
      try {
        registration = await win.navigator.serviceWorker.register('./sw.js', {
          scope: './',
          updateViaCache: 'none'
        });

        if (registration.waiting && win.navigator.serviceWorker.controller) {
          markWaitingWorker(registration.waiting);
        }

        if (registration.active) {
          requestSWStatus(registration.active);
          win.setTimeout(() => requestWarmMedia(registration.active), 2500);
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed') {
              if (win.navigator.serviceWorker.controller) {
                // New version fully precached and waiting safely — never interrupt active play
                markWaitingWorker(installing);
              } else {
                // First-time install complete
                requestSWStatus(installing);
                win.setTimeout(() => requestWarmMedia(installing), 1500);
              }
            }
          });
        });

        win.navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (applyingUpdate && !reloadingForUpdate) {
            reloadingForUpdate = true;
            win.location.reload();
          }
        });

        win.navigator.serviceWorker.addEventListener('message', (event) => {
          const d = event.data;
          if (!d || typeof d !== 'object') return;
          if (d.type === 'PWA_STATUS' || d.type === 'PWA_ACTIVATED') {
            if (d.version) appVersion = d.version;
            if (d.cacheStatus) cacheStatus = { ...cacheStatus, ...d.cacheStatus };
            syncStatusBadge();
            notifyGameFrame();
          } else if (d.type === 'PWA_CACHE_STATUS') {
            if (d.version) appVersion = d.version;
            cacheStatus = {
              version: d.version || appVersion,
              cached: Number(d.cached) || 0,
              total: Number(d.total) || 0,
              complete: !!d.complete,
              quotaLimited: !!d.quotaLimited
            };
            syncStatusBadge();
            notifyGameFrame();
          }
        });

        // Initial silent update check after page settles
        win.setTimeout(() => {
          checkForUpdate(false);
        }, 4000);

        win.setInterval(() => {
          if (doc.visibilityState === 'visible') {
            checkForUpdate(false);
          }
        }, UPDATE_CHECK_INTERVAL_MS);
      } catch {}
    }

    function setScreen(nextScreen) {
      const normalized = nextScreen === 'title' || nextScreen === 'novel' ? nextScreen : 'gameplay';
      if (normalized === currentScreen) return;
      currentScreen = normalized;
      if (currentScreen === 'title') {
        updateDismissedThisTitle = false;
      }
      syncInstallButton();
      syncUpdateBanner();
      syncStatusBadge();
    }

    function getPublicState() {
      const env = getEnv();
      return {
        ...env,
        online: win.navigator?.onLine !== false,
        canNativeInstall: !!deferredPrompt,
        hasUpdate: !!waitingWorker,
        version: appVersion,
        cacheStatus: { ...cacheStatus }
      };
    }

    // Install prompt lifecycle
    win.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      syncInstallButton();
      notifyGameFrame();
    });

    win.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      closeInstallGuide();
      syncInstallButton();
      notifyGameFrame();
    });

    // Online / Offline & Foreground resume hooks
    win.addEventListener('online', () => {
      syncStatusBadge();
      notifyGameFrame();
      checkForUpdate(true);
      if (registration?.active && !cacheStatus.complete) {
        requestWarmMedia(registration.active);
      }
    });

    win.addEventListener('offline', () => {
      syncStatusBadge();
      notifyGameFrame();
    });

    doc.addEventListener('visibilitychange', () => {
      if (doc.visibilityState === 'visible') {
        const env = getEnv();
        if (env.isSmartphonePWA) {
          tryLockLandscape(win);
        }
        checkForUpdate(false);
      }
    });

    // Button listeners
    installBtn?.addEventListener('click', handleInstallClick);
    installModalClose?.addEventListener('click', closeInstallGuide);
    installModal?.addEventListener('click', (e) => {
      if (e.target === installModal) closeInstallGuide();
    });
    updateApplyBtn?.addEventListener('click', () => {
      applyPendingUpdate();
    });
    updateLaterBtn?.addEventListener('click', () => {
      updateDismissedThisTitle = true;
      syncUpdateBanner();
    });

    // Expose clean bridge for whole-canvas.js and same-origin game.js Settings modal
    win.__ANGEL_PWA__ = {
      getState: getPublicState,
      setScreen,
      promptInstall: handleInstallClick,
      checkForUpdate,
      applyUpdate: applyPendingUpdate,
      tryLockLandscape: () => tryLockLandscape(win)
    };

    // On Smartphone PWA launch, safely request landscape orientation
    const initialEnv = getEnv();
    if (initialEnv.isSmartphonePWA) {
      tryLockLandscape(win);
    }

    syncInstallButton();
    syncUpdateBanner();
    syncStatusBadge();

    if (doc.readyState === 'complete') {
      registerServiceWorker();
    } else {
      win.addEventListener('load', registerServiceWorker, { once: true });
    }
  }

  return {
    detectEnvironment,
    tryLockLandscape,
    buildInstallGuide,
    mount
  };
});
