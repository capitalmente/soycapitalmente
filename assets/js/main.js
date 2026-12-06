/* ==========================================================================
   Capitalmente — Motion & Interacciones (GSAP + ScrollTrigger + Lenis)
   Respeto estricto a prefers-reduced-motion · Fallback sin errores si CDN falla
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function track(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...params });
  }

  // 1. Lenis Smooth Scroll + GSAP ScrollTrigger
  function initMotion() {
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    if (!reducedMotion && typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (hasGSAP) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
      window.__cmLenis = lenis;
    }

    if (!hasGSAP || reducedMotion) return;

    const gsap = window.gsap;

    // Entrada escalonada del Hero (sin preloader bloqueante)
    gsap.from('.js-hero-line', {
      yPercent: 105,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power4.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.js-hero-card', {
      scale: 0.9,
      opacity: 0,
      duration: 0.85,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // Parallax cinemático en #manifiesto
    gsap.to('.js-parallax', {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: {
        trigger: '#manifiesto',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    // Reveals limpios en scroll
    gsap.utils.toArray('.js-fade-up').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  // 2. Header adaptativo claro/oscuro según banda visible
  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const bands = Array.from(document.querySelectorAll('[data-band]'));

    function update() {
      let dark = false;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= 48 && rect.bottom > 48) {
          dark = band.getAttribute('data-band') === 'dark';
          break;
        }
      }
      header.classList.toggle('is-on-dark', dark);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // 3. Iluminación palabra por palabra en #manifiesto sincronizada al scroll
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
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.92)));
      const litCount = Math.round(progress * spans.length);
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < litCount));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 4. How We Work 01-05 con intercambio visual (estilo zipcio)
  function initHowWeWork() {
    const stages = [
      { tag: 'PASO 01 · DIAGNÓSTICO', num: '01', title: 'Conocemos tu negocio', desc: 'Escuchamos tu operación real, clientes y cuellos de botella antes de proponer soluciones.', img: './assets/img/method-prisms.jpg' },
      { tag: 'PASO 02 · HALLAZGOS', num: '02', title: 'Identificamos qué mejorar', desc: 'Separamos síntomas de causas raíz para no gastar en parches ni herramientas desconectadas.', img: './assets/img/hero-card.jpg' },
      { tag: 'PASO 03 · ESTRATEGIA', num: '03', title: 'Diseñamos un plan', desc: 'Definimos prioridades, tiempos y alcances realistas acordes al tamaño de tu empresa.', img: './assets/img/steffshopper-editorial.jpg' },
      { tag: 'PASO 04 · EJECUCIÓN', num: '04', title: 'Construimos e implementamos', desc: 'Bajamos el plan a oferta comercial, procesos, web, apps o automatizaciones junto a tu equipo.', img: './assets/img/cinema-bg.jpg' },
      { tag: 'PASO 05 · DATOS', num: '05', title: 'Medimos y mejoramos', desc: 'Evaluamos resultados con indicadores simples para ajustar y sostener el crecimiento.', img: './assets/img/method-prisms.jpg' }
    ];

    const steps = Array.from(document.querySelectorAll('[data-how-idx]'));
    const imgEl = document.getElementById('how-img');
    const tagEl = document.getElementById('how-tag');
    const numEl = document.getElementById('how-num');
    const titleEl = document.getElementById('how-title');
    const descEl = document.getElementById('how-desc');
    if (!steps.length || !titleEl) return;

    function activate(idx) {
      const s = stages[idx];
      if (!s) return;
      steps.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === idx)));
      if (tagEl) tagEl.textContent = s.tag;
      if (numEl) numEl.textContent = s.num;
      titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (imgEl && imgEl.getAttribute('src') !== s.img) imgEl.setAttribute('src', s.img);
    }

    steps.forEach((btn) => {
      const idx = Number(btn.getAttribute('data-how-idx'));
      btn.addEventListener('click', () => activate(idx));
      btn.addEventListener('mouseenter', () => { if (window.innerWidth >= 1024) activate(idx); });
    });
  }

  // 5. Modal <dialog> + Drawer Móvil + Analítica
  function initOverlaysAndTracking() {
    const header = document.getElementById('site-header');
    const modal = document.getElementById('contact-modal');
    const closeBtn = document.getElementById('close-contact');

    if (modal) {
      document.querySelectorAll('[data-open-contact]').forEach((btn) => {
        btn.addEventListener('click', () => {
          modal.showModal();
          if (window.__cmLenis) window.__cmLenis.stop();
        });
      });
      const closeModal = () => {
        modal.close();
        if (window.__cmLenis) window.__cmLenis.start();
      };
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      modal.addEventListener('cancel', () => { if (window.__cmLenis) window.__cmLenis.start(); });
    }

    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggle && drawer) {
      function setOpen(open) {
        toggle.setAttribute('aria-expanded', String(open));
        drawer.hidden = !open;
        if (header) header.classList.toggle('is-menu-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
        if (window.__cmLenis) open ? window.__cmLenis.stop() : window.__cmLenis.start();
      }
      toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
      drawer.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) setOpen(false); });
    }

    document.querySelectorAll('[data-wa-commercial]').forEach((el) => {
      el.addEventListener('click', () => track('whatsapp_click', { cta_location: el.getAttribute('data-wa-location') || 'unknown' }));
    });
    document.querySelectorAll('[data-wa-channel]').forEach((el) => {
      el.addEventListener('click', () => track('whatsapp_channel_click', { cta_location: el.getAttribute('data-wa-location') || 'unknown' }));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMotion();
    initHeader();
    initScrubText();
    initHowWeWork();
    initOverlaysAndTracking();
  });
})();
