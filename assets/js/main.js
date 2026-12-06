/* ==========================================================================
   Capitalmente — JS Nativo Ligero (Canvas ambiental + Consola Interactiva + GA4)
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    waNumber: '525551396193',
    waChannel: 'https://whatsapp.com/channel/0029Vb9878Q89inkoKxi5h0y'
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function trackEvent(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...params });
  }

  // 1. Canvas ambiental ligero en el Hero (se pausa fuera de viewport)
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-stars');
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0, raf = 0, isVisible = true;
    const points = [];
    const count = window.innerWidth < 768 ? 24 : 46;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < count; i++) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
        c: i % 3 === 0 ? '#2DE38A' : '#00E5FF'
      });
    }

    function draw() {
      if (!isVisible) return;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.x = (p.x + p.vx + width) % width;
        p.y = (p.y + p.vy + height) % height;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.45;
        ctx.fill();

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = '#00E5FF';
            ctx.globalAlpha = (1 - dist / 130) * 0.14;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }

    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
      if (isVisible) raf = requestAnimationFrame(draw);
      else cancelAnimationFrame(raf);
    }, { threshold: 0.05 });

    observer.observe(canvas.parentElement);
    raf = requestAnimationFrame(draw);
  }

  // 2. Consola Interactiva tipo ChatGPT ("¿Qué quieres destrabar hoy?")
  function initPromptLab() {
    const scenarios = [
      {
        tag: 'DIAGNÓSTICO // VENTAS',
        title: 'Hay meses buenos y meses flojos, pero no sabes qué los mueve.',
        bullets: [
          'Investigamos por qué te eligen tus clientes y dónde se enfría el cierre.',
          'Ordenamos tu oferta y seguimiento comercial para dejar de depender de la suerte.'
        ],
        ctaLabel: 'Destrabar mis ventas por WhatsApp',
        waMsg: 'Hola, quiero destrabar las ventas en mi negocio para crecer con constancia.'
      },
      {
        tag: 'DIAGNÓSTICO // OPERACIÓN',
        title: 'Todo vive en WhatsApp, Excel y la cabeza de dos personas.',
        bullets: [
          'Mapeamos dónde se pierde tiempo y dónde ocurren los errores manuales.',
          'Construimos flujos, sistemas internos o automatizaciones que tu equipo sí usa.'
        ],
        ctaLabel: 'Ordenar mi operación por WhatsApp',
        waMsg: 'Hola, quiero dejar de depender de procesos manuales en Excel y WhatsApp en mi negocio.'
      },
      {
        tag: 'DIAGNÓSTICO // INVERSIÓN Y DATOS',
        title: 'Inviertes en anuncios o herramientas sin saber qué deja utilidad real.',
        bullets: [
          'Conectamos marketing, ventas y finanzas en indicadores fáciles de leer.',
          'Identificamos qué campañas o proyectos multiplicar y cuáles detener.'
        ],
        ctaLabel: 'Revisar mis números por WhatsApp',
        waMsg: 'Hola, quiero claridad en mis números para saber en qué sí vale la pena invertir en mi negocio.'
      },
      {
        tag: 'DIAGNÓSTICO // WEB Y PRODUCTO',
        title: 'Necesitas una web, app o plataforma que realmente impulse tu negocio.',
        bullets: [
          'Primero alineamos propuesta de valor, experiencia de usuario y objetivo comercial.',
          'Diseñamos y desarrollamos tu plataforma rápida, moderna y lista para convertir.'
        ],
        ctaLabel: 'Cotizar web o app por WhatsApp',
        waMsg: 'Hola, quiero construir o rediseñar una página web, app o sistema para mi empresa.'
      }
    ];

    const pills = Array.from(document.querySelectorAll('[data-prompt-idx]'));
    const tagEl = document.getElementById('console-tag');
    const titleEl = document.getElementById('console-title');
    const bulletsEl = document.getElementById('console-bullets');
    const ctaEl = document.getElementById('console-cta');
    const ctaLabelEl = document.getElementById('console-cta-label');
    if (!pills.length || !titleEl || !bulletsEl || !ctaEl) return;

    function select(idx) {
      const s = scenarios[idx];
      if (!s) return;
      pills.forEach((p, i) => p.setAttribute('aria-selected', String(i === idx)));
      if (tagEl) tagEl.textContent = s.tag;
      titleEl.textContent = s.title;
      bulletsEl.innerHTML = s.bullets.map((b) => `<li>${b}</li>`).join('');
      if (ctaLabelEl) ctaLabelEl.textContent = s.ctaLabel;
      ctaEl.setAttribute('href', `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(s.waMsg)}`);
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => select(Number(pill.getAttribute('data-prompt-idx'))));
    });
  }

  // 3. Sistema de 6 nodos (Sección Diferenciación)
  function initSystemNodes() {
    const data = [
      { t: '01 · Clientes', d: 'Entendemos quién compra, con qué te compara y qué dudas frenan su decisión antes de invertir.' },
      { t: '02 · Estrategia', d: 'Definimos prioridades claras, oferta y orden de ejecución para no desperdiciar presupuesto.' },
      { t: '03 · Ventas', d: 'Acompañamos el proceso comercial del primer contacto al cierre para dar constancia a tus ingresos.' },
      { t: '04 · Procesos', d: 'Ordenamos el día a día para reducir errores manuales y que el negocio no dependa solo de ti.' },
      { t: '05 · Tecnología', d: 'Construimos webs, apps y automatizaciones prácticas que tu equipo adopta sin fricción.' },
      { t: '06 · Datos', d: 'Medimos lo que importa para tomar decisiones con evidencia y mejorar cada trimestre.' }
    ];

    const btns = Array.from(document.querySelectorAll('[data-node-idx]'));
    const tEl = document.getElementById('diff-detail-title');
    const dEl = document.getElementById('diff-detail-text');
    if (!btns.length || !tEl || !dEl) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-node-idx'));
        btns.forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
        tEl.textContent = data[idx].t;
        dEl.textContent = data[idx].d;
      });
    });
  }

  // 4. Menú móvil accesible
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const label = document.getElementById('menu-toggle-label');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Cerrar' : 'Menú';
      drawer.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      if (!open) toggle.focus();
    }

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    drawer.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) setOpen(false); });
  }

  // 5. Header scroll + Botón flotante contextual + Reveals + Analítica
  function initScrollAndTracking() {
    const header = document.getElementById('site-header');
    const waFloat = document.getElementById('wa-float');
    const heroSentinel = document.getElementById('hero-cta-sentinel');
    const closingSentinel = document.getElementById('closing-cta-sentinel');

    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (waFloat && heroSentinel && closingSentinel && 'IntersectionObserver' in window) {
      let heroIn = true, closingIn = false;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.target === heroSentinel) heroIn = e.isIntersecting;
          if (e.target === closingSentinel) closingIn = e.isIntersecting;
        });
        waFloat.classList.toggle('is-shown', !heroIn && !closingIn);
      }, { threshold: 0.1 });
      obs.observe(heroSentinel);
      obs.observe(closingSentinel);
    }

    const reveals = document.querySelectorAll('[data-reveal]');
    if (!reducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-ready');
      const rObs = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach((el) => rObs.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // Tracking de clics
    document.querySelectorAll('[data-wa-commercial]').forEach((el) => {
      el.addEventListener('click', () => trackEvent('whatsapp_click', {
        cta_location: el.getAttribute('data-wa-location') || 'unknown'
      }));
    });
    document.querySelectorAll('[data-wa-channel]').forEach((el) => {
      el.addEventListener('click', () => trackEvent('whatsapp_channel_click', {
        cta_location: el.getAttribute('data-wa-location') || 'unknown'
      }));
    });
    document.querySelectorAll('[data-cta-track]').forEach((el) => {
      el.addEventListener('click', () => trackEvent('cta_click', {
        cta_location: el.getAttribute('data-cta-track')
      }));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroCanvas();
    initPromptLab();
    initSystemNodes();
    initMobileMenu();
    initScrollAndTracking();
  });
})();
