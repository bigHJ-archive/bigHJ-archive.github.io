/* ==========================================================================
   Filterable Absolute-Positioned JS Masonry Engine (.card-list.mode_masonry)
   - Breakpoints: >=840px (3 cols, gutter 38px, rowGap 40px)
                  >=600px (2 cols, gutter 24px, rowGap 32px)
                  <600px  (1 col,  gutter 0px,  rowGap 30px)
   - Clicking any promotion card opens the full-screen detail modal with live promo
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMultiline(str) {
    return escapeHtml(str).replace(/\n/g, '<br>');
  }

  function buildCardHtml(item, mode, idx) {
    const classes = ['card', 'card--has-media'];
    if (item.tall) classes.push('card--tall');
    if (item.round) classes.push('card--round');
    if (item.reverse) classes.push('card--reverse');

    const fallbackHref = `./detail.html?slug=${encodeURIComponent(item.slug)}${mode === 'work' ? '&opener=work' : ''}`;
    const isPriority = idx < 6;
    const imgAttrs = isPriority
      ? 'loading="eager" fetchpriority="high" decoding="async"'
      : 'loading="lazy" decoding="async"';

    let mediaHtml = '';
    if (item.poster) {
      mediaHtml += `<img class="card__media-img" src="${escapeHtml(item.poster)}" alt="${escapeHtml(item.title)}" ${imgAttrs}>`;
    }
    if (item.video) {
      mediaHtml += `<video class="card__media-video" data-smart-video data-video-src="${escapeHtml(item.video)}" muted loop playsinline preload="none"></video>`;
    }

    return `
      <li class="${classes.join(' ')}" data-slug="${escapeHtml(item.slug)}" data-category="${escapeHtml(item.category)}" data-tall="${item.tall ? '1' : '0'}">
        <a href="${fallbackHref}" class="card__link" data-promo-trigger="${escapeHtml(item.slug)}" aria-label="${escapeHtml(item.title)}">
          <div class="card__inner" style="--card-bg-color:${escapeHtml(item.bgColor)}; --card-fg-color:${escapeHtml(item.fgColor)};">
            <span class="card__keyword">${formatMultiline(item.keyword)}</span>
            <div class="card__body">${mediaHtml}</div>
            <span class="card__tagline">${formatMultiline(item.tagline)}</span>
          </div>
        </a>
      </li>
    `;
  }

  function initMasonryFeed() {
    const list = document.getElementById('masonryList');
    const filterHost = document.getElementById('filterBar');
    if (!list || !Array.isArray(window.PORTFOLIO_PROJECTS)) return;

    const mode = list.getAttribute('data-feed-mode') || 'home';
    const allProjects = window.PORTFOLIO_PROJECTS;
    const categories = window.PORTFOLIO_CATEGORIES || [{ id: 'all', label: 'all' }];
    let activeCategory = 'all';

    function getFilteredProjects() {
      if (activeCategory === 'all') return allProjects;
      return allProjects.filter((p) => p.category === activeCategory);
    }

    function renderFilterBar() {
      if (!filterHost) return;
      filterHost.innerHTML = categories.map((cat) => {
        const count = cat.id === 'all'
          ? allProjects.length
          : allProjects.filter((p) => p.category === cat.id).length;
        const isActive = cat.id === activeCategory;
        return `
          <button type="button" class="filter-chip ${isActive ? 'is-active' : ''}" data-filter="${escapeHtml(cat.id)}" aria-pressed="${isActive ? 'true' : 'false'}">
            <span>${escapeHtml(cat.label)}</span>
            <span class="filter-chip__count">${count}</span>
          </button>
        `;
      }).join('');

      filterHost.querySelectorAll('.filter-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-filter') || 'all';
          if (next === activeCategory) return;
          activeCategory = next;
          renderFilterBar();
          renderCards();
        });
      });
    }

    function layout() {
      const containerWidth = list.clientWidth;
      if (!containerWidth) return;

      const cards = Array.from(list.children);
      const vw = window.innerWidth;
      let cols = 3;
      let colGap = 38;
      let rowGap = 40;

      if (vw < 600) {
        cols = 1;
        colGap = 0;
        rowGap = 30;
      } else if (vw < 840) {
        cols = 2;
        colGap = 24;
        rowGap = 32;
      }

      const cardWidth = (containerWidth - colGap * (cols - 1)) / cols;
      const colHeights = new Array(cols).fill(0);

      cards.forEach((card) => {
        const isTall = card.getAttribute('data-tall') === '1';
        const cardHeight = isTall ? cardWidth * (1440 / 960) : cardWidth;

        let targetCol = 0;
        for (let c = 1; c < cols; c++) {
          if (colHeights[c] < colHeights[targetCol]) {
            targetCol = c;
          }
        }

        const x = targetCol * (cardWidth + colGap);
        const y = colHeights[targetCol];

        card.style.width = `${cardWidth}px`;
        card.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        colHeights[targetCol] = y + cardHeight + rowGap;
      });

      const totalHeight = Math.max(0, Math.max(...colHeights) - rowGap);
      list.style.height = `${Math.ceil(totalHeight)}px`;
    }

    function renderCards() {
      const items = getFilteredProjects();
      list.innerHTML = items.map((item, idx) => buildCardHtml(item, mode, idx)).join('');

      layout();

      if (window.PORTFOLIO && typeof window.PORTFOLIO.initSmartVideos === 'function') {
        window.PORTFOLIO.initSmartVideos();
      }
    }

    /* Single delegated click listener guarantees reliable modal opening on every card */
    list.addEventListener('click', (e) => {
      const anchor = e.target.closest('[data-promo-trigger]');
      if (!anchor || !list.contains(anchor)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const slug = anchor.getAttribute('data-promo-trigger');
      const project = allProjects.find((p) => p.slug === slug);
      if (project && window.PORTFOLIO && typeof window.PORTFOLIO.openPromoModal === 'function') {
        window.PORTFOLIO.openPromoModal(project, anchor);
      }
    });

    renderFilterBar();
    renderCards();

    let lastObservedWidth = list.clientWidth;
    let layoutRaf = null;
    const scheduleLayout = () => {
      if (layoutRaf !== null) return;
      layoutRaf = window.requestAnimationFrame(() => {
        layoutRaf = null;
        layout();
      });
    };

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => {
        const w = entries[0] ? Math.round(entries[0].contentRect.width) : list.clientWidth;
        if (w && w !== lastObservedWidth) {
          lastObservedWidth = w;
          scheduleLayout();
        }
      });
      ro.observe(list);
    }
    window.addEventListener('resize', scheduleLayout);

    /* Open modal automatically if URL contains #project=<slug> */
    if (window.location.hash.startsWith('#project=')) {
      const slug = decodeURIComponent(window.location.hash.replace('#project=', ''));
      const found = allProjects.find((p) => p.slug === slug);
      if (found && window.PORTFOLIO) {
        window.PORTFOLIO.openPromoModal(found, null);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', initMasonryFeed);
})();
