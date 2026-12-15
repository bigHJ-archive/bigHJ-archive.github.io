/* ==========================================================================
   Direct Project Detail Page (detail.html?slug=...)
   Mounts actual live promotion page inside full-screen viewport + fixed close X
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const summaryHost = document.getElementById('detailSummary');
    const stage = document.getElementById('detailLiveStage');
    const iframe = document.getElementById('detailLiveIframe');
    const closeBtn = document.getElementById('detailFixedClose');
    if (!iframe || !Array.isArray(window.PORTFOLIO_PROJECTS)) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const opener = params.get('opener');

    const project = window.PORTFOLIO_PROJECTS.find((p) => p.slug === slug) || window.PORTFOLIO_PROJECTS[0];
    document.title = `${project.title} — Portfolio`;

    if (summaryHost && window.PORTFOLIO && typeof window.PORTFOLIO.buildSummaryHtml === 'function') {
      summaryHost.innerHTML = window.PORTFOLIO.buildSummaryHtml(project);
    }

    iframe.setAttribute('title', project.title);
    iframe.src = project.promoUrl;

    if (closeBtn) {
      closeBtn.setAttribute('href', './index.html');
    }
  });
})();
