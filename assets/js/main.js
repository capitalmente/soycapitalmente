/* ==========================================================================
   Capitalmente — Motion & Interacciones Originales (GSAP + ScrollTrigger + Lenis)
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function track(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...params });
  }

  // 1. Lenis + GSAP choreography
  function initMotion() {
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    if (hasGSAP) window.gsap.registerPlugin(window.ScrollTrigger);

    if (!reducedMotion && typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({
        duration: 1.0,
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

    gsap.from('.js-hero-line', {
      yPercent: 105,
      opacity: 0,
      duration: 0.72,
      stagger: 0.09,
      ease: 'power4.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.js-hero-fade', {
      y: 18,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      delay: 0.22,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.js-hero-visual', {
      scale: 0.95,
      opacity: 0,
      duration: 0.85,
      delay: 0.14,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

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

    gsap.utils.toArray('.js-fade-up').forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.65,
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

  // 2. Floating Dock Header adaptativo
  function initDockHeader() {
    const dock = document.getElementById('header-dock');
    if (!dock) return;
    const bands = Array.from(document.querySelectorAll('[data-band]'));

    function update() {
      let light = false;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= 52 && rect.bottom > 52) {
          light = band.getAttribute('data-band') === 'light';
          break;
        }
      }
      dock.classList.toggle('is-light', light);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // 3. Interludio: iluminación por palabra + barra lateral de progreso
  function initInterlude() {
    const el = document.getElementById('scrub-text');
    const sec = document.getElementById('manifiesto');
    const rail = document.getElementById('interlude-rail-fill');
    if (!el || !sec) return;

    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="scrub-word">${w}</span>`).join(' ');
    const spans = Array.from(el.querySelectorAll('.scrub-word'));

    if (reducedMotion) {
      spans.forEach((s) => s.classList.add('is-lit'));
      if (rail) rail.style.height = '100%';
      return;
    }

    function onScroll() {
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.84 - rect.top) / (vh * 0.88)));
      const litCount = Math.round(progress * spans.length);
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < litCount));
      if (rail) rail.style.height = `${Math.round(progress * 100)}%`;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 4. Stepper Horizontal Interactivo 01 -> 05
  function initStepper() {
    const stepsData = [
      { k: 'Paso 01 de 05', t: 'Conocemos tu negocio', d: 'Escuchamos tu operación real, revisamos cómo vendes hoy y entendemos tus metas antes de proponer cambios.', img: './assets/img/method-prisms.jpg' },
      { k: 'Paso 02 de 05', t: 'Identificamos qué mejorar', d: 'Separamos síntomas de causas raíz para no gastar presupuesto en parches ni herramientas desconectadas.', img: './assets/img/cm-hero.jpg' },
      { k: 'Paso 03 de 05', t: 'Diseñamos un plan a tu medida', d: 'Definimos prioridades, tiempos y alcances realistas acordes al momento actual de tu empresa.', img: './assets/img/cm-commerce.jpg' },
      { k: 'Paso 04 de 05', t: 'Construimos e implementamos', d: 'Bajamos el plan a tierra: oferta comercial, procesos, web, apps o automatizaciones junto a tu equipo.', img: './assets/img/cinema-bg.jpg' },
      { k: 'Paso 05 de 05', t: 'Medimos y mejoramos', d: 'Evaluamos resultados con indicadores simples y claros para ajustar y sostener el crecimiento.', img: './assets/img/method-prisms.jpg' }
    ];

    const tabs = Array.from(document.querySelectorAll('[data-step-idx]'));
    const bar = document.getElementById('stepper-bar');
    const img = document.getElementById('step-img');
    const kicker = document.getElementById('step-kicker');
    const title = document.getElementById('step-title');
    const desc = document.getElementById('step-desc');
    if (!tabs.length || !title) return;

    function select(idx) {
      const s = stepsData[idx];
      if (!s) return;
      tabs.forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
      if (bar) bar.style.width = `${((idx + 1) / stepsData.length) * 100}%`;
      if (kicker) kicker.textContent = s.k;
      title.textContent = s.t;
      if (desc) desc.textContent = s.d;
      if (img && img.getAttribute('src') !== s.img) {
        img.setAttribute('src', s.img);
        img.setAttribute('alt', `${s.k} — ${s.t}`);
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => select(Number(tab.getAttribute('data-step-idx'))));
    });
  }

  // 5. Modal + Drawer Móvil + Analítica
  function initOverlays() {
    const dock = document.getElementById('header-dock');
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
        if (dock) dock.classList.toggle('is-menu-open', open);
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
    initDockHeader();
    initInterlude();
    initStepper();
    initOverlays();
  });
})();
