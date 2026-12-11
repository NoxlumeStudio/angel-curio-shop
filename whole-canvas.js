/* Unified 1920x1080 viewport scaler, Fullscreen API controller, Smartphone PWA screen control,
   and portrait guide. Preserves exact 16:9 aspect ratio (100% full-size during gameplay),
   pointer coordinates, and game/save state. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else api.mount(root);
})(typeof window !== 'undefined' ? window : globalThis, () => {
  const design = { width: 1920, height: 1080 };

  function clampPositive(n, fallback) {
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  function isStandaloneMode(win) {
    try {
      if (win.navigator?.standalone === true) return true;
      if (win.matchMedia?.('(display-mode: fullscreen)').matches) return true;
      if (win.matchMedia?.('(display-mode: standalone)').matches) return true;
    } catch {}
    return false;
  }

  function isIOSDevice(win) {
    const ua = String(win.navigator?.userAgent || '');
    const platform = String(win.navigator?.platform || '');
    const maxTouch = Number(win.navigator?.maxTouchPoints) || 0;
    return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
  }

  function isSmartphoneDevice(win) {
    const ua = String(win.navigator?.userAgent || '');
    const platform = String(win.navigator?.platform || '');
    const maxTouch = Number(win.navigator?.maxTouchPoints) || 0;
    const isIPad = /iPad/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
    if (isIPad) return false;
    if (/iPhone|iPod|Windows Phone|IEMobile/i.test(ua)) return true;
    if (/Android/i.test(ua) && /Mobile/i.test(ua)) return true;
    const coarse = !!win.matchMedia?.('(pointer: coarse)').matches;
    const sw = clampPositive(win.screen?.width || win.innerWidth, design.width);
    const sh = clampPositive(win.screen?.height || win.innerHeight, design.height);
    const shortEdge = Math.min(sw, sh);
    const longEdge = Math.max(sw, sh);
    return coarse && shortEdge <= 540 && longEdge <= 1024;
  }

  function shouldShowFullscreenButton(info) {
    // Requirement 4:
    // - Smartphone PWA: hide Fullscreen toggle button & collapse its space cleanly.
    // - PC Browser, PC PWA, Smartphone Browser: preserve Fullscreen toggle on Title screen.
    if (info.screen !== 'title') return false;
    if (info.isSmartphone && info.standalone) return false;
    return true;
  }

  function computeLayout(opts) {
    const vw = clampPositive(opts.viewportWidth, design.width);
    const vh = clampPositive(opts.viewportHeight, design.height);
    const safe = {
      top: Math.max(0, Number(opts.safe?.top) || 0),
      right: Math.max(0, Number(opts.safe?.right) || 0),
      bottom: Math.max(0, Number(opts.safe?.bottom) || 0),
      left: Math.max(0, Number(opts.safe?.left) || 0)
    };
    const screen = opts.screen || 'title';
    // Outer Fullscreen button is shown on the Title screen only (and hidden on Smartphone PWA);
    // during gameplay/novel or Smartphone PWA, the game stage gets 100% of the viewport with zero lane.
    const showButton = screen === 'title' && opts.showButton !== false;
    const btnWidth = clampPositive(opts.buttonWidth, 184);
    const btnHeight = clampPositive(opts.buttonHeight, 44);

    const availW = Math.max(1, vw - safe.left - safe.right);
    const availH = Math.max(1, vh - safe.top - safe.bottom);

    const baseScale = Math.min(availW / design.width, availH / design.height);
    const baseW = design.width * baseScale;
    const baseH = design.height * baseScale;
    const topLetterbox = Math.max(0, (availH - baseH) / 2);
    const rightPillarbox = Math.max(0, (availW - baseW) / 2);

    let laneHeight = 0;
    let compactLane = false;
    let buttonPlacement = 'none';

    if (showButton) {
      if (topLetterbox >= btnHeight + 20) {
        buttonPlacement = 'top-letterbox';
      } else if (rightPillarbox >= btnWidth + 16) {
        buttonPlacement = 'right-pillarbox';
      } else {
        // Open stained-glass area to the right of the title logo (x >= 1670 in 1920x1080)
        // or above the logo (y <= 65 in 1920x1080)
        const clearRight = (design.width - 1670) * baseScale + rightPillarbox;
        const clearTop = 65 * baseScale + topLetterbox;
        if (clearRight >= btnWidth + 20 || clearTop >= btnHeight + 26) {
          buttonPlacement = 'title-overlay';
        } else {
          compactLane = availH < 520;
          const desiredLane = compactLane ? 48 : Math.max(60, btnHeight + 18);
          laneHeight = Math.min(desiredLane, Math.max(44, Math.floor(availH * 0.14)));
          buttonPlacement = 'dedicated-lane';
        }
      }
    }

    const stageAvailH = Math.max(1, availH - laneHeight);
    const scale = Math.min(availW / design.width, stageAvailH / design.height);
    const width = design.width * scale;
    const height = design.height * scale;
    const left = safe.left + (availW - width) / 2;
    const top = safe.top + laneHeight + (stageAvailH - height) / 2;

    const effectiveBtnH = compactLane ? Math.min(btnHeight, 36) : btnHeight;
    let buttonTop = safe.top + 22;
    let buttonRight = safe.right + 12;

    if (buttonPlacement === 'top-letterbox') {
      const desired = top - effectiveBtnH - 12;
      buttonTop = Math.max(safe.top + 12, desired);
      buttonRight = Math.max(safe.right + 12, vw - (left + width));
    } else if (buttonPlacement === 'right-pillarbox') {
      buttonTop = Math.max(safe.top + 24, top + 24);
      buttonRight = safe.right + 14;
    } else if (buttonPlacement === 'dedicated-lane') {
      const bottomPad = compactLane ? 4 : 6;
      buttonTop = Math.max(safe.top + (compactLane ? 6 : 12), safe.top + laneHeight - effectiveBtnH - bottomPad);
      buttonRight = safe.right + 12;
    } else if (buttonPlacement === 'title-overlay') {
      const stageRightInset = Math.max(0, vw - (left + width));
      const clearRight = (design.width - 1670) * scale + Math.max(0, (availW - width) / 2);
      const preferredTop =
        clearRight >= btnWidth + 20
          ? top + Math.round(Math.min(36, Math.max(20, height * 0.032)))
          : safe.top + 16;
      buttonTop = Math.max(safe.top + 16, preferredTop);
      buttonRight = Math.max(safe.right + 14, stageRightInset + Math.round(Math.min(22, Math.max(12, width * 0.012))));
    }

    const installTop =
      buttonPlacement === 'none'
        ? Math.max(safe.top + 14, top + Math.round(Math.min(32, Math.max(16, height * 0.028))))
        : buttonTop;
    const installLeft = Math.max(
      safe.left + 12,
      buttonPlacement === 'dedicated-lane' || buttonPlacement === 'right-pillarbox'
        ? safe.left + 12
        : left + Math.round(Math.min(22, Math.max(12, width * 0.012)))
    );

    return {
      scale,
      width,
      height,
      left,
      top,
      availW,
      availH,
      laneHeight,
      compactLane,
      buttonPlacement,
      buttonTop,
      buttonRight,
      installTop,
      installLeft,
      safe
    };
  }

  function shouldSuggestLandscape(info) {
    const w = clampPositive(info.width, 1920);
    const h = clampPositive(info.height, 1080);
    if (w >= h) return false;
    const screenMin = Math.min(
      clampPositive(info.screenWidth, w),
      clampPositive(info.screenHeight, h)
    );
    return (!!info.isSmartphone || !!info.coarse || w <= 540) && screenMin <= 1024;
  }

  function getFullscreenElement(doc) {
    return (
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement ||
      null
    );
  }

  function isFullscreenSupported(doc) {
    const el = doc.documentElement;
    if (!el) return false;
    const hasRequest = !!(
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen
    );
    if (!hasRequest) return false;
    if (typeof doc.fullscreenEnabled === 'boolean') return doc.fullscreenEnabled;
    if (typeof doc.webkitFullscreenEnabled === 'boolean') return doc.webkitFullscreenEnabled;
    if (typeof doc.mozFullScreenEnabled === 'boolean') return doc.mozFullScreenEnabled;
    if (typeof doc.msFullscreenEnabled === 'boolean') return doc.msFullscreenEnabled;
    return true;
  }

  function requestDocFullscreen(doc) {
    const el = doc.documentElement;
    const fn =
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen;
    if (!fn) return Promise.reject(new Error('Fullscreen API is not supported'));
    try {
      const res = fn.call(el, { navigationUI: 'hide' });
      return res && typeof res.then === 'function' ? res : Promise.resolve();
    } catch {
      try {
        const res = fn.call(el);
        return res && typeof res.then === 'function' ? res : Promise.resolve();
      } catch (err) {
        return Promise.reject(err);
      }
    }
  }

  function exitDocFullscreen(doc) {
    const fn =
      doc.exitFullscreen ||
      doc.webkitExitFullscreen ||
      doc.mozCancelFullScreen ||
      doc.msExitFullscreen;
    if (!fn) return Promise.reject(new Error('Exit Fullscreen API is not supported'));
    try {
      const res = fn.call(doc);
      return res && typeof res.then === 'function' ? res : Promise.resolve();
    } catch (err) {
      return Promise.reject(err);
    }
  }

  function tryLockLandscapeSafe(win) {
    try {
      const orientation = win.screen?.orientation;
      if (orientation && typeof orientation.lock === 'function') {
        const res = orientation.lock('landscape');
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch {}
  }

  function readSafeInsets(win, probe) {
    if (!probe || typeof win.getComputedStyle !== 'function') {
      return { top: 0, right: 0, bottom: 0, left: 0 };
    }
    const cs = win.getComputedStyle(probe);
    return {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0
    };
  }

  function mount(win) {
    const doc = win.document;
    const frame = doc.getElementById('game-frame');
    const holder = doc.getElementById('canvas-holder');
    const probe = doc.getElementById('safe-probe');
    const fsWrap = doc.getElementById('fs-control-wrap');
    const fsHint = doc.getElementById('fs-recommend-hint');
    const fsBtn = doc.getElementById('fs-toggle-btn');
    const fsLane = doc.getElementById('fs-lane');
    const fsIconExpand = doc.getElementById('fs-icon-expand');
    const fsIconExit = doc.getElementById('fs-icon-exit');
    const fsLabel = doc.getElementById('fs-btn-label');
    const installBtn = doc.getElementById('pwa-install-btn');
    const rotateGuide = doc.getElementById('rotate-guide');
    const rotateTitle = doc.getElementById('rotate-title');
    const rotateBody = doc.getElementById('rotate-body');
    const rotateDismissBtn = doc.getElementById('rotate-dismiss-btn');
    const fsNotice = doc.getElementById('fs-notice');
    const fsNoticeTitle = doc.getElementById('fs-notice-title');
    const fsNoticeBody = doc.getElementById('fs-notice-body');
    const fsNoticeClose = doc.getElementById('fs-notice-close');

    if (!frame || !holder) return;

    let currentScreen = 'title';
    let rotateDismissed = false;
    let rafId = 0;
    let noticeTimer = 0;
    let settleTimers = [];

    const query = new URLSearchParams(win.location.search);
    query.delete('canvas-preview');
    frame.src =
      'desktop-game.html' +
      (query.size ? '?' + query.toString() : '') +
      (win.location.hash || '');

    function hideNotice() {
      if (noticeTimer) {
        win.clearTimeout(noticeTimer);
        noticeTimer = 0;
      }
      if (fsNotice) fsNotice.hidden = true;
    }

    function showNotice(title, body, autoHideMs = 6000) {
      if (!fsNotice || !fsNoticeTitle || !fsNoticeBody) return;
      hideNotice();
      fsNoticeTitle.textContent = title;
      fsNoticeBody.textContent = body;
      fsNotice.hidden = false;
      if (autoHideMs > 0) {
        noticeTimer = win.setTimeout(hideNotice, autoHideMs);
      }
    }

    function getState() {
      const standalone = isStandaloneMode(win);
      const isSmartphone = isSmartphoneDevice(win);
      return {
        active: !!getFullscreenElement(doc),
        supported: isFullscreenSupported(doc),
        standalone,
        isIOS: isIOSDevice(win),
        isSmartphone,
        isSmartphonePWA: standalone && isSmartphone
      };
    }

    function syncFullscreenButton() {
      if (!fsBtn) return;
      const st = getState();
      const shouldShow = shouldShowFullscreenButton({
        screen: currentScreen,
        standalone: st.standalone,
        isSmartphone: st.isSmartphone,
        supported: st.supported
      });

      if (fsWrap) {
        fsWrap.hidden = !shouldShow;
        fsWrap.dataset.fullscreen = st.active ? 'true' : 'false';
      }
      if (fsHint) {
        fsHint.hidden = !(shouldShow && !st.active);
      }

      fsBtn.hidden = !shouldShow;
      fsBtn.dataset.fullscreen = st.active ? 'true' : 'false';
      fsBtn.setAttribute('aria-pressed', st.active ? 'true' : 'false');
      fsBtn.setAttribute(
        'aria-label',
        st.active ? '全画面表示を解除' : '全画面表示に切り替え'
      );
      if (fsIconExpand) {
        if (st.active) fsIconExpand.setAttribute('hidden', '');
        else fsIconExpand.removeAttribute('hidden');
      }
      if (fsIconExit) {
        if (st.active) fsIconExit.removeAttribute('hidden');
        else fsIconExit.setAttribute('hidden', '');
      }
      if (fsLabel) fsLabel.textContent = st.active ? 'EXIT FULLSCREEN' : 'FULLSCREEN';

      doc.documentElement.dataset.pwaMode = st.standalone ? 'standalone' : 'browser';
      doc.documentElement.dataset.device = st.isSmartphone ? 'smartphone' : 'desktop';
    }

    function measureViewport() {
      const vv = win.visualViewport;
      const docW = doc.documentElement.clientWidth || win.innerWidth || design.width;
      const docH = doc.documentElement.clientHeight || win.innerHeight || design.height;
      const zoomScale = vv && Number.isFinite(vv.scale) ? vv.scale : 1;
      const vw = vv && zoomScale <= 1.02 ? Math.min(docW, vv.width) : docW;
      const vh = vv && zoomScale <= 1.02 ? Math.min(docH, vv.height) : docH;
      return {
        width: Math.max(1, Math.round(vw)),
        height: Math.max(1, Math.round(vh))
      };
    }

    function paint() {
      syncFullscreenButton();
      const st = getState();
      const vp = measureViewport();
      const safe = readSafeInsets(win, probe);
      const showButton = !!(fsBtn && !fsBtn.hidden);
      const btnRect = showButton ? fsBtn.getBoundingClientRect() : null;
      const btnWidth = btnRect && btnRect.width > 40 ? btnRect.width : 186;
      const btnHeight = btnRect && btnRect.height > 20 ? btnRect.height : 44;

      const layout = computeLayout({
        viewportWidth: vp.width,
        viewportHeight: vp.height,
        safe,
        screen: currentScreen,
        showButton,
        buttonWidth: btnWidth,
        buttonHeight: btnHeight
      });

      holder.style.left = `${layout.left}px`;
      holder.style.top = `${layout.top}px`;
      holder.style.width = `${layout.width}px`;
      holder.style.height = `${layout.height}px`;
      frame.style.width = `${design.width}px`;
      frame.style.height = `${design.height}px`;
      frame.style.transform = `scale(${layout.scale})`;

      if (fsLane) {
        if (layout.laneHeight > 0 && showButton) {
          fsLane.hidden = false;
          fsLane.style.height = `${safe.top + layout.laneHeight}px`;
        } else {
          fsLane.hidden = true;
        }
      }

      if (fsBtn && showButton) {
        fsBtn.classList.toggle('compact-lane', layout.compactLane);
        fsBtn.dataset.placement = layout.buttonPlacement;
        const anchorEl = fsWrap || fsBtn;
        anchorEl.style.top = `${layout.buttonTop}px`;
        anchorEl.style.right = `${layout.buttonRight}px`;
      }

      if (installBtn && !installBtn.hidden) {
        installBtn.classList.toggle('compact-lane', layout.compactLane);
        installBtn.style.top = `${layout.installTop}px`;
        installBtn.style.left = `${layout.installLeft}px`;
      }

      if (rotateGuide) {
        const coarse = !!win.matchMedia?.('(pointer: coarse)').matches;
        const suggest = shouldSuggestLandscape({
          width: vp.width,
          height: vp.height,
          coarse,
          isSmartphone: st.isSmartphone,
          screenWidth: win.screen?.width || vp.width,
          screenHeight: win.screen?.height || vp.height
        });
        if (!suggest) {
          // Reset dismissal once rotated back to landscape so future portrait rotation guides cleanly
          rotateDismissed = false;
        }
        if (rotateTitle && rotateBody) {
          if (st.isSmartphonePWA) {
            rotateTitle.textContent = '端末を横向きにしてください';
            rotateBody.textContent = 'アプリ版では横画面・全画面でのプレイが標準です。端末の画面回転ロックがオンの場合は解除して横向きにしてください。';
          } else {
            rotateTitle.textContent = '横画面でのプレイをおすすめします';
            rotateBody.textContent = '端末を横向きに回転すると、ゲーム画面全体を大きく見やすく表示できます。';
          }
        }
        rotateGuide.dataset.pwa = st.isSmartphonePWA ? 'true' : 'false';
        rotateGuide.hidden = !suggest || rotateDismissed;
      }

      doc.documentElement.dataset.scale = layout.scale.toFixed(4);
      doc.documentElement.dataset.screen = currentScreen;
      notifyChild();
    }

    function notifyChild() {
      try {
        frame.contentWindow?.postMessage(
          {
            type: 'unified-viewport-sync',
            fullscreen: !!getFullscreenElement(doc),
            state: getState()
          },
          win.location.origin
        );
      } catch {}
    }

    function schedule(withSettle = false) {
      if (!rafId) {
        rafId = win.requestAnimationFrame(() => {
          rafId = 0;
          paint();
        });
      }
      if (withSettle) {
        for (const id of settleTimers) win.clearTimeout(id);
        settleTimers = [
          win.setTimeout(paint, 120),
          win.setTimeout(paint, 340)
        ];
      }
    }

    function toggleFullscreen() {
      hideNotice();
      const inFullscreen = !!getFullscreenElement(doc);
      if (inFullscreen) {
        return exitDocFullscreen(doc)
          .then(() => {
            schedule(true);
            return true;
          })
          .catch(() => {
            showNotice(
              '全画面の解除に失敗しました',
              'ブラウザーの「Esc」キーまたは戻る操作で全画面を解除できます。'
            );
            return false;
          });
      }

      if (!isFullscreenSupported(doc)) {
        if (isIOSDevice(win)) {
          showNotice(
            'iPhoneでの全画面表示について',
            'Safariの共有ボタン（□↑）から「ホーム画面に追加」をして起動すると、アドレスバーなしの全画面Webアプリとしてプレイできます。このまま通常表示でも問題なく遊べます。',
            0
          );
        } else {
          showNotice(
            '全画面表示に対応していない環境です',
            'お使いのブラウザーまたは表示環境では全画面APIを利用できません。通常表示のまま快適にお遊びいただけます。'
          );
        }
        return Promise.resolve(false);
      }

      return requestDocFullscreen(doc)
        .then(() => {
          if (isSmartphoneDevice(win)) tryLockLandscapeSafe(win);
          schedule(true);
          return true;
        })
        .catch(() => {
          if (isIOSDevice(win)) {
            showNotice(
              'iPhoneでの全画面表示について',
              '共有ボタン（□↑）→「ホーム画面に追加」から起動すると、全画面Webアプリとしてプレイできます。このまま通常表示でも遊べます。',
              0
            );
          } else {
            showNotice(
              '全画面表示に切り替えられませんでした',
              'ブラウザーの設定や埋め込み制限により全画面を開始できませんでした。通常表示のままプレイを続けられます。'
            );
          }
          return false;
        });
    }

    // Synchronous bridge for the same-origin in-game settings modal so user gesture activation is preserved
    win.__ANGEL_FULLSCREEN__ = {
      toggle: toggleFullscreen,
      getState
    };

    if (fsBtn) {
      fsBtn.addEventListener('click', toggleFullscreen);
    }
    if (fsNoticeClose) {
      fsNoticeClose.addEventListener('click', hideNotice);
    }
    if (rotateDismissBtn) {
      rotateDismissBtn.addEventListener('click', () => {
        rotateDismissed = true;
        if (rotateGuide) rotateGuide.hidden = true;
      });
    }

    frame.addEventListener('load', () => {
      paint();
    });

    win.addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || e.origin !== win.location.origin) return;
      const d = e.data;
      if (d?.type === 'game-screen-state' && typeof d.screen === 'string') {
        const next = d.screen === 'title' || d.screen === 'novel' ? d.screen : 'gameplay';
        if (next !== currentScreen) {
          currentScreen = next;
          win.__ANGEL_PWA__?.setScreen(currentScreen);
          schedule(false);
        }
      }
    });

    const onResize = () => schedule(false);
    const onTransition = () => schedule(true);

    win.addEventListener('resize', onResize, { passive: true });
    win.addEventListener('orientationchange', onTransition, { passive: true });
    win.addEventListener('pwa-ui-changed', onResize, { passive: true });
    win.visualViewport?.addEventListener('resize', onResize, { passive: true });
    win.visualViewport?.addEventListener('scroll', onResize, { passive: true });

    for (const evt of [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ]) {
      doc.addEventListener(evt, onTransition);
    }

    // Watch display-mode changes (e.g. installing PWA while page is open)
    try {
      const mql = win.matchMedia('(display-mode: standalone)');
      mql?.addEventListener?.('change', onTransition);
    } catch {}

    // Attempt safe landscape lock on Smartphone PWA launch
    if (getState().isSmartphonePWA) {
      tryLockLandscapeSafe(win);
    }

    paint();
    win.setTimeout(paint, 60);
  }

  return {
    design,
    computeLayout,
    shouldSuggestLandscape,
    shouldShowFullscreenButton,
    isFullscreenSupported,
    isStandaloneMode,
    isIOSDevice,
    isSmartphoneDevice,
    mount
  };
});
