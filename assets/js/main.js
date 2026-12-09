/* ==========================================================================
   Capitalmente — Interacciones Accesibles y Plan de Medición Canónico (GA4/GTM)
   Cero dependencias externas · Cero scroll hijacking · Cero PII en dataLayer
   ========================================================================== */

(() => {
  'use strict';

  const body = document.body;
  const pageType = body ? body.getAttribute('data-page-type') || 'unknown' : 'unknown';

  function pushEvent(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    const payload = {
      event: eventName,
      page_type: pageType,
      page_path: window.location.pathname
    };

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        payload[key] = value;
      }
    });

    window.dataLayer.push(payload);
  }

  /* ── 1. Menú Móvil Accesible (Focus + Escape + Scroll Lock) ─────────── */
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    function setOpen(isOpen, restoreFocus = false) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      menu.hidden = !isOpen;
      document.body.style.overflow = isOpen ? 'hidden' : '';

      if (isOpen) {
        const firstLink = menu.querySelector('a, button');
        if (firstLink) firstLink.focus();
      } else if (restoreFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', () => {
      const nextState = toggle.getAttribute('aria-expanded') !== 'true';
      setOpen(nextState, !nextState);
    });

    menu.querySelectorAll('[data-menu-close]').forEach((el) => {
      el.addEventListener('click', () => setOpen(false, false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && !menu.hidden) {
        setOpen(false, false);
      }
    }, { passive: true });
  }

  /* ── 2. Plan de Eventos Canónicos sin Duplicación ni PII ────────────── */
  function initAnalytics() {
    // 2a. view_case_study (una sola vez al cargar una página de caso de estudio)
    if (pageType === 'case_study') {
      const projectId = body.getAttribute('data-project-id');
      if (projectId) {
        pushEvent('view_case_study', {
          section_id: 'case_hero',
          project_id: projectId
        });
      }
    }

    // 2b. view_solution (una sola vez por línea de solución cuando es visible >= 50%)
    const solutionBlocks = document.querySelectorAll('[data-solution-id]:not(a)');
    if (solutionBlocks.length && 'IntersectionObserver' in window) {
      const seenSolutions = new Set();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const solutionId = entry.target.getAttribute('data-solution-id');
          if (!solutionId || seenSolutions.has(solutionId)) return;
          seenSolutions.add(solutionId);
          pushEvent('view_solution', {
            section_id: 'soluciones',
            solution_id: solutionId
          });
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.45 });

      solutionBlocks.forEach((block) => observer.observe(block));
    }

    // 2c. click_whatsapp_commercial (evento canónico para CTA comercial; sin duplicar click_primary_cta)
    document.querySelectorAll('[data-wa-commercial]').forEach((el) => {
      el.addEventListener('click', () => {
        pushEvent('click_whatsapp_commercial', {
          section_id: el.getAttribute('data-section-id') || 'unknown',
          cta_id: el.getAttribute('data-cta-id') || 'whatsapp_commercial',
          cta_text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
          cta_position: el.getAttribute('data-cta-position') || 'unknown',
          project_id: el.getAttribute('data-project-id') || undefined,
          solution_id: el.getAttribute('data-solution-id') || undefined,
          destination_type: 'whatsapp_commercial'
        });
      });
    });

    // 2d. click_whatsapp_channel (canal informativo claramente diferenciado)
    document.querySelectorAll('[data-wa-channel]').forEach((el) => {
      el.addEventListener('click', () => {
        pushEvent('click_whatsapp_channel', {
          section_id: el.getAttribute('data-section-id') || 'unknown',
          cta_id: el.getAttribute('data-cta-id') || 'whatsapp_channel',
          cta_text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
          cta_position: el.getAttribute('data-cta-position') || 'unknown',
          destination_type: 'whatsapp_channel'
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initAnalytics();
  });
})();
