/* ==========================================================================
   Capitalmente — JS Híbrido (Header camaleónico + Scroll Word Reveal + Modal + Método)
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function track(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...params });
  }

  // 1. Header camaleónico (muta tagline -> logo y adapta contraste claro/oscuro)
  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const bands = Array.from(document.querySelectorAll('[data-theme-band]'));

    function update() {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 80);

      let light = false;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= 48 && rect.bottom > 48) {
          light = band.getAttribute('data-theme-band') === 'light';
          break;
        }
      }
      header.classList.toggle('is-light-mode', light);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // 2. Scroll word-by-word illumination (Sección Manifiesto — estilo monads.ch)
  function initScrubText() {
    const el = document.getElementById('scrub-text');
    const sec = document.getElementById('manifiesto');
    if (!el || !sec) return;

    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="scrub-word">${w}</span>`).join(' ');
    const spans = Array.from(el.querySelectorAll('.scrub-word'));

    if (reducedMotion) {
      spans.forEach((s) => s.classList.add('is-lit'));
      return;
    }

    function onScroll() {
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.95)));
      const litCount = Math.round(progress * spans.length);
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < litCount));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 3. Metodología interactiva 01-05 (estilo zipcio How we work)
  function initHowWeWork() {
    const stages = [
      { tag: 'FASE 01 · DIAGNÓSTICO', num: '01', title: 'Conocemos tu negocio', desc: 'Escuchamos tu operación real, revisamos clientes, ventas y cuellos de botella antes de proponer nada.' },
      { tag: 'FASE 02 · HALLAZGOS', num: '02', title: 'Identificamos qué mejorar', desc: 'Separamos síntomas de causas raíz para que no gastes en parches ni herramientas desconectadas.' },
      { tag: 'FASE 03 · ESTRATEGIA', num: '03', title: 'Diseñamos un plan', desc: 'Definimos prioridades, tiempos y alcances realistas según el momento actual de tu empresa.' },
      { tag: 'FASE 04 · EJECUCIÓN', num: '04', title: 'Construimos e implementamos', desc: 'Bajamos el plan a tierra: oferta comercial, procesos, web, apps o automatizaciones junto a tu equipo.' },
      { tag: 'FASE 05 · DATOS', num: '05', title: 'Medimos y mejoramos', desc: 'Revisamos resultados reales con indicadores simples para ajustar y sostener el crecimiento.' }
    ];

    const steps = Array.from(document.querySelectorAll('[data-how-idx]'));
    const tagEl = document.getElementById('how-stage-tag');
    const numEl = document.getElementById('how-stage-num');
    const titleEl = document.getElementById('how-stage-title');
    const descEl = document.getElementById('how-stage-desc');
    if (!steps.length || !titleEl) return;

    function activate(idx) {
      const s = stages[idx];
      if (!s) return;
      steps.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === idx)));
      if (tagEl) tagEl.textContent = s.tag;
      if (numEl) numEl.textContent = s.num;
      titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
    }

    steps.forEach((btn) => {
      const idx = Number(btn.getAttribute('data-how-idx'));
      btn.addEventListener('click', () => activate(idx));
      btn.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) activate(idx);
      });
    });
  }

  // 4. Modal Bento <dialog> + Drawer Móvil
  function initOverlays() {
    const modal = document.getElementById('contact-modal');
    const closeBtn = document.getElementById('close-contact');

    if (modal) {
      document.querySelectorAll('[data-open-contact]').forEach((btn) => {
        btn.addEventListener('click', () => modal.showModal());
      });
      if (closeBtn) closeBtn.addEventListener('click', () => modal.close());
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.close();
      });
    }

    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggle && drawer) {
      function setOpen(open) {
        toggle.setAttribute('aria-expanded', String(open));
        drawer.hidden = !open;
        if (header) header.classList.toggle('is-menu-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
      }
      toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
      drawer.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) setOpen(false); });
    }
  }

  // 5. Reveals + Analítica GA4/GTM
  function initRevealsAndTracking() {
    const reveals = document.querySelectorAll('[data-reveal]');
    if (!reducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-ready');
      const obs = new IntersectionObserver((entries, o) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
      reveals.forEach((el) => obs.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    document.querySelectorAll('[data-wa-commercial]').forEach((el) => {
      el.addEventListener('click', () => track('whatsapp_click', { cta_location: el.getAttribute('data-wa-location') || 'unknown' }));
    });
    document.querySelectorAll('[data-wa-channel]').forEach((el) => {
      el.addEventListener('click', () => track('whatsapp_channel_click', { cta_location: el.getAttribute('data-wa-location') || 'unknown' }));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initScrubText();
    initHowWeWork();
    initOverlays();
    initRevealsAndTracking();
  });
})();
