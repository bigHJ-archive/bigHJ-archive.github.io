/* ==========================================================================
   Common Shell & Interaction Runtime
   - Scroll-hide header (.is_hidden)
   - Full-Screen Menu Overlay (.menu)
   - Full-Screen Promotion Detail Modal (.promo-modal) with Fixed Close Button
   - Back-to-Top (.top-button.is_visible)
   - Subpage Close (X) opener branching
   - [data-fx] IntersectionObserver & Smart Video Observer
   ========================================================================== */

(function () {
  'use strict';

  /* 추후 메뉴·서브페이지(About/Work/Contact) 업데이트 시 true로 전환 */
  const ENABLE_MENU = false;

  const LOGO_SVG = `
    <svg viewBox="0 0 152 27" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Portfolio">
      <text x="0" y="21" fill="currentColor" font-family="'Inter Tight','Poppins',sans-serif" font-weight="800" font-size="22" letter-spacing="2.2">PORTFOLIO</text>
    </svg>
  `;

  const CLOSE_SVG = `
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="7" y1="7" x2="33" y2="33" stroke="currentColor" stroke-width="2.4"/>
      <line x1="33" y1="7" x2="7" y2="33" stroke="currentColor" stroke-width="2.4"/>
    </svg>
  `;

  const TOP_ARROW_SVG = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 15L12 8L19 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
    </svg>
  `;

  let promoModalEl = null;
  let promoSummaryEl = null;
  let promoStageEl = null;
  let promoCloseBtn = null;
  let lastTriggerEl = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildSummaryHtml(project) {
    const bgUrl = project.poster ? escapeHtml(project.poster) : '';
    const eyebrow = `${escapeHtml(project.categoryLabel || 'promotion')} · ${escapeHtml(project.launch || '')}`;
    const title = escapeHtml(project.title || project.slug);
    const desc = escapeHtml(project.summary || '');
    const client = escapeHtml(project.client || 'THE NORTH FACE');
    const division = escapeHtml(project.division || 'Promotion Design');
    const launch = escapeHtml(project.launch || '2025');
    const role = escapeHtml(project.role || 'Promotion & KV Design');
    const sourceName = escapeHtml(project.sourceFile || project.title || project.slug);

    return `
      <div class="promo-summary__bg" style="background-image: url('${bgUrl}');" aria-hidden="true"></div>
      <div class="promo-summary__dim" aria-hidden="true"></div>
      <div class="promo-summary__inner">
        <div class="promo-summary__grid">
          <div class="promo-summary__main">
            <span class="promo-summary__eyebrow">${eyebrow}</span>
            <h2 class="promo-summary__title">${title}</h2>
            <p class="promo-summary__desc">${desc}</p>
          </div>
          <dl class="promo-summary__meta">
            <div class="promo-meta__item">
              <dt class="promo-meta__label">client</dt>
              <dd class="promo-meta__value">${client}</dd>
            </div>
            <div class="promo-meta__item">
              <dt class="promo-meta__label">division</dt>
              <dd class="promo-meta__value">${division}</dd>
            </div>
            <div class="promo-meta__item">
              <dt class="promo-meta__label">launch</dt>
              <dd class="promo-meta__value">${launch}</dd>
            </div>
            <div class="promo-meta__item">
              <dt class="promo-meta__label">role</dt>
              <dd class="promo-meta__value">${role}</dd>
            </div>
          </dl>
        </div>
        <div class="promo-summary__footer">
          <span class="promo-summary__source">archive · ${sourceName}</span>
        </div>
      </div>
    `;
  }

  function getCurrentPage() {
    const p = window.location.pathname.toLowerCase();
    if (p.endsWith('work.html')) return 'work';
    if (p.endsWith('about.html')) return 'about';
    if (p.endsWith('contact.html')) return 'contact';
    if (p.endsWith('detail.html')) return 'detail';
    return 'home';
  }

  /* 1. Feed Header (+ Optional Menu Overlay controlled by ENABLE_MENU) */
  function initFeedShell() {
    const headerHost = document.getElementById('site-header-host');
    if (!headerHost) return;

    const current = getCurrentPage();
    const menuTriggerHtml = ENABLE_MENU
      ? `<button type="button" class="menu-button" id="menuOpenBtn" aria-label="Open Menu" aria-expanded="false" aria-controls="fullMenu">
          <span class="menu-button__line"></span>
          <span class="menu-button__line"></span>
        </button>`
      : '';

    const menuOverlayHtml = ENABLE_MENU
      ? `<div class="menu" id="fullMenu" role="dialog" aria-modal="true" aria-label="Site Navigation">
        <div class="menu__top">
          <div class="menu__header">
            <a href="./index.html" class="site-logo" aria-label="Home">
              ${LOGO_SVG}
            </a>
            <button type="button" class="menu__close" id="menuCloseBtn" aria-label="Close Menu">
              ${CLOSE_SVG}
            </button>
          </div>
          <p class="menu__slogan">promotion design<br>THE NORTH FACE</p>
        </div>

        <div class="menu__body">
          <nav class="menu__nav" aria-label="Primary">
            <a href="./about.html" class="menu__link ${current === 'about' ? 'is-current' : ''}">ab<span class="menu__glyph">o</span>ut</a>
            <a href="./work.html" class="menu__link ${current === 'work' ? 'is-current' : ''}">w<span class="menu__glyph">o</span>rk</a>
            <a href="./contact.html" class="menu__link ${current === 'contact' ? 'is-current' : ''}">c<span class="menu__glyph">o</span>ntact</a>
          </nav>
        </div>

        <div class="menu__extra">
          <a href="./contact.html#brochure" class="menu__brochure" id="brochureLink">
            <span>portfolio pdf</span>
            <span aria-hidden="true">↓</span>
          </a>
          <span class="menu__copy">© 2026 Portfolio. All rights reserved.</span>
        </div>
      </div>`
      : '';

    headerHost.innerHTML = `
      <header class="site-header" id="siteHeader">
        <a href="./index.html" class="site-logo" aria-label="Home">
          ${LOGO_SVG}
        </a>
        ${menuTriggerHtml}
      </header>
      <div class="slogan-bar">
        <p class="slogan">promotion design<br>THE NORTH FACE</p>
      </div>
      ${menuOverlayHtml}
    `;

    const header = document.getElementById('siteHeader');

    if (ENABLE_MENU) {
      const menu = document.getElementById('fullMenu');
      const openBtn = document.getElementById('menuOpenBtn');
      const closeBtn = document.getElementById('menuCloseBtn');

      function openMenu() {
        menu.classList.add('is-open');
        document.body.classList.add('is-menu-open');
        openBtn.setAttribute('aria-expanded', 'true');
        closeBtn.focus();
      }

      function closeMenu() {
        menu.classList.remove('is-open');
        document.body.classList.remove('is-menu-open');
        openBtn.setAttribute('aria-expanded', 'false');
        openBtn.focus();
      }

      openBtn.addEventListener('click', openMenu);
      closeBtn.addEventListener('click', closeMenu);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
          closeMenu();
        }
      });
    }

    let lastScrollY = window.scrollY || 0;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (y > 80 && y > lastScrollY) {
          header.classList.add('is_hidden');
        } else {
          header.classList.remove('is_hidden');
        }
        lastScrollY = y;
        ticking = false;
      });
    }, { passive: true });
  }

  /* 2. Full-Screen Promotion Detail Modal with Blurred Summary + Fixed Close Button */
  function ensurePromoModal() {
    if (promoModalEl) return;

    promoModalEl = document.createElement('div');
    promoModalEl.className = 'promo-modal';
    promoModalEl.id = 'promoModal';
    promoModalEl.setAttribute('role', 'dialog');
    promoModalEl.setAttribute('aria-modal', 'true');
    promoModalEl.setAttribute('aria-label', 'Project Promotion Detail');
    promoModalEl.innerHTML = `
      <button type="button" class="promo-modal__close" id="promoModalClose" aria-label="Close project detail">
        ${CLOSE_SVG}
      </button>
      <section class="promo-summary" id="promoModalSummary" aria-label="Project Summary"></section>
      <div class="promo-modal__stage" id="promoModalStage"></div>
    `;
    document.body.appendChild(promoModalEl);

    promoSummaryEl = document.getElementById('promoModalSummary');
    promoStageEl = document.getElementById('promoModalStage');
    promoCloseBtn = document.getElementById('promoModalClose');

    promoCloseBtn.addEventListener('click', () => closePromoModal(true));
    promoModalEl.addEventListener('scroll', syncParentScrollToIframe, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && promoModalEl.classList.contains('is-open')) {
        closePromoModal(true);
      }
    });

    const syncFromHash = () => {
      if (window.location.hash.startsWith('#project=')) {
        const slug = decodeURIComponent(window.location.hash.replace('#project=', ''));
        if (Array.isArray(window.PORTFOLIO_PROJECTS)) {
          const found = window.PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
          if (found && (!promoModalEl.classList.contains('is-open') || promoModalEl.getAttribute('data-active-slug') !== slug)) {
            openPromoModal(found, null, false);
          }
        }
      } else if (promoModalEl.classList.contains('is-open')) {
        closePromoModal(false);
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
  }

  let messageBridgeBound = false;
  let parentScrollRaf = null;

  function syncParentScrollToIframe() {
    const modalIframe = document.getElementById('promoModalIframe');
    if (modalIframe && promoModalEl && promoStageEl && promoModalEl.classList.contains('is-open')) {
      const stageTop = promoStageEl.offsetTop || 0;
      const scrollY = Math.max(0, promoModalEl.scrollTop - stageTop);
      const viewportH = promoModalEl.clientHeight || window.innerHeight || 900;
      try {
        modalIframe.contentWindow.postMessage({
          type: 'PORTFOLIO_PARENT_SCROLL',
          scrollY,
          viewportH
        }, '*');
      } catch (_) {}
      return;
    }

    const detailIframe = document.getElementById('detailLiveIframe');
    const detailStage = document.getElementById('detailLiveStage');
    if (detailIframe && detailStage) {
      const stageTop = detailStage.offsetTop || 0;
      const scrollY = Math.max(0, (window.scrollY || 0) - stageTop);
      const viewportH = window.innerHeight || 900;
      try {
        detailIframe.contentWindow.postMessage({
          type: 'PORTFOLIO_PARENT_SCROLL',
          scrollY,
          viewportH
        }, '*');
      } catch (_) {}
    }
  }

  function scheduleParentScrollSync() {
    if (parentScrollRaf !== null) return;
    parentScrollRaf = window.requestAnimationFrame(() => {
      parentScrollRaf = null;
      syncParentScrollToIframe();
    });
  }

  function ensureEmbedMessageBridge() {
    if (messageBridgeBound) return;
    messageBridgeBound = true;

    window.addEventListener('scroll', syncParentScrollToIframe, { passive: true });
    window.addEventListener('resize', syncParentScrollToIframe, { passive: true });

    window.addEventListener('message', (e) => {
      const data = e && e.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'PORTFOLIO_IFRAME_HEIGHT' && typeof data.height === 'number' && data.height > 100) {
        const h = `${Math.ceil(data.height)}px`;
        const modalIframe = document.getElementById('promoModalIframe');
        if (modalIframe && (!e.source || modalIframe.contentWindow === e.source)) {
          modalIframe.style.height = h;
          syncParentScrollToIframe();
        }
        const detailIframe = document.getElementById('detailLiveIframe');
        if (detailIframe && (!e.source || detailIframe.contentWindow === e.source)) {
          detailIframe.style.height = h;
          syncParentScrollToIframe();
        }
      } else if (data.type === 'PORTFOLIO_SCROLL_TO' && typeof data.top === 'number') {
        const behavior = data.behavior === 'smooth' ? 'smooth' : 'auto';
        if (promoModalEl && promoStageEl && promoModalEl.classList.contains('is-open')) {
          promoModalEl.scrollTo({ top: promoStageEl.offsetTop + Math.max(0, data.top), behavior });
        } else {
          const detailStage = document.getElementById('detailLiveStage');
          if (detailStage) {
            window.scrollTo({ top: detailStage.offsetTop + Math.max(0, data.top), behavior });
          }
        }
      } else if (data.type === 'PORTFOLIO_CLOSE_MODAL') {
        if (promoModalEl && promoModalEl.classList.contains('is-open')) {
          closePromoModal(true);
        }
      }
    });
  }

  function openPromoModal(project, triggerEl, pushHistory) {
    if (!project || !project.promoUrl) return;
    ensurePromoModal();
    ensureEmbedMessageBridge();
    lastTriggerEl = triggerEl || document.activeElement;

    promoModalEl.setAttribute('data-active-slug', project.slug || '');
    promoSummaryEl.innerHTML = buildSummaryHtml(project);

    /* Mount a fresh auto-height iframe each time for seamless single scroll */
    promoStageEl.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.className = 'promo-modal__iframe';
    iframe.id = 'promoModalIframe';
    iframe.setAttribute('title', project.title || project.slug);
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('allow', 'autoplay; fullscreen');
    iframe.addEventListener('load', () => {
      try {
        const win = iframe.contentWindow;
        const idoc = iframe.contentDocument;
        if (idoc && idoc.body) {
          const h = Math.max(idoc.body.scrollHeight, idoc.documentElement.scrollHeight);
          if (h > 100) iframe.style.height = `${Math.ceil(h)}px`;
        }
        if (win) {
          win.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && promoModalEl.classList.contains('is-open')) {
              closePromoModal(true);
            }
          });
        }
      } catch (_) {}
      syncParentScrollToIframe();
      setTimeout(syncParentScrollToIframe, 250);
    });
    iframe.src = project.promoUrl;
    promoStageEl.appendChild(iframe);

    promoModalEl.scrollTop = 0;
    promoModalEl.classList.add('is-open');
    document.documentElement.classList.add('is-modal-open');
    document.body.classList.add('is-modal-open');

    /* Pause background feed videos while modal is open */
    document.querySelectorAll('video[data-smart-video]').forEach((v) => v.pause());

    if (pushHistory !== false) {
      try {
        const targetHash = `#project=${encodeURIComponent(project.slug)}`;
        if (window.location.hash !== targetHash) {
          history.pushState({ modalSlug: project.slug }, '', targetHash);
        }
      } catch (_) {}
    }

    try {
      promoCloseBtn.focus({ preventScroll: true });
    } catch (_) {
      promoCloseBtn.focus();
    }
  }

  function closePromoModal(syncHistory) {
    if (!promoModalEl || !promoModalEl.classList.contains('is-open')) return;

    promoModalEl.classList.remove('is-open');
    promoModalEl.removeAttribute('data-active-slug');
    document.documentElement.classList.remove('is-modal-open');
    document.body.classList.remove('is-modal-open');
    if (promoStageEl) {
      promoStageEl.innerHTML = '';
    }

    if (syncHistory && window.location.hash.startsWith('#project=')) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (_) {}
    }

    initSmartVideos();

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      try {
        lastTriggerEl.focus({ preventScroll: true });
      } catch (_) {
        lastTriggerEl.focus();
      }
    }
  }

  /* 3. Subpage Fixed Close Button */
  function initSubpageClose() {
    const closeHost = document.getElementById('subpage-close-host');
    if (!closeHost) return;

    const params = new URLSearchParams(window.location.search);
    const opener = params.get('opener');
    const targetHref = opener === 'work' ? './work.html' : './index.html';

    closeHost.innerHTML = `
      <div class="subpage-close-header">
        <a href="${targetHref}" class="subpage-close-btn" id="subpageCloseBtn" aria-label="Close and return">
          ${CLOSE_SVG}
        </a>
      </div>
    `;
  }

  /* 4. Floating Back-to-Top Button */
  function initTopButton() {
    if (getCurrentPage() === 'detail') return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'top-button';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.innerHTML = TOP_ARROW_SVG;
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const toggle = () => {
      const y = window.scrollY || 0;
      btn.classList.toggle('is_visible', y > 320);
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  /* 5. [data-fx] IntersectionObserver */
  function initScrollFx() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('[data-fx]');
    if (!targets.length) return;

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-fx-in'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-fx-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    targets.forEach((el) => {
      if (el.getAttribute('data-fx-hero') === 'true') {
        requestAnimationFrame(() => el.classList.add('is-fx-in'));
      } else {
        observer.observe(el);
      }
    });
  }

  /* 6. Smart Video Observer (Deferred src injection + play only in viewport) */
  let videoObserver = null;
  function initSmartVideos() {
    const videos = document.querySelectorAll('video[data-smart-video]');
    if (!videos.length) return;

    if (videoObserver) {
      videoObserver.disconnect();
    }

    videos.forEach((v) => {
      if (v.readyState >= 3) {
        v.classList.add('can-play');
      } else {
        v.addEventListener('canplay', () => v.classList.add('can-play'), { once: true });
      }
    });

    if (!('IntersectionObserver' in window)) {
      videos.forEach((v) => {
        if (!v.getAttribute('src') && v.dataset.videoSrc) {
          v.src = v.dataset.videoSrc;
        }
        v.play().catch(() => {});
      });
      return;
    }

    videoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && !document.body.classList.contains('is-modal-open')) {
          if (!video.getAttribute('src') && video.dataset.videoSrc) {
            video.src = video.dataset.videoSrc;
            video.load();
          }
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { rootMargin: '160px 0px', threshold: 0.01 });

    videos.forEach((v) => videoObserver.observe(v));
  }

  window.PORTFOLIO = {
    initScrollFx,
    initSmartVideos,
    openPromoModal,
    closePromoModal,
    buildSummaryHtml,
    LOGO_SVG,
    CLOSE_SVG
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensureEmbedMessageBridge();
    initFeedShell();
    initSubpageClose();
    initTopButton();
    initScrollFx();
    initSmartVideos();
  });
})();
