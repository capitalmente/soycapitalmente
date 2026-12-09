/* ==========================================================================
   Capitalmente — Interacciones Modernas, Constelación Sutil y Analítica GA4
   Cero dependencias externas · Cero scroll hijacking · Cero PII en dataLayer
   ========================================================================== */

(() => {
  'use strict';

  const body = document.body;
  const pageType = body ? body.getAttribute('data-page-type') || 'unknown' : 'unknown';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* ── 1. Barra de progreso superior (2px, pasiva, sin scroll hijacking) ─ */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ── 2. Red nodal geométrica sutil en Hero (inspirada en designwithblack) */
  function initHeroConstellation() {
    const canvas = document.getElementById('hero-constellation');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = null;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 16 : 30;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: ((i * 197.3) % width),
        y: ((i * 113.7) % height),
        vx: (((i % 5) - 2) * 0.14) || 0.12,
        vy: (((i % 3) - 1) * 0.12) || -0.1
      }));
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 768 ? 130 : 185;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.28;
            ctx.strokeStyle = `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(248, 250, 252, 0.5)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    resize();
    drawFrame();

    window.addEventListener('resize', () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resize();
      drawFrame();
    }, { passive: true });
  }

  /* ── 3. Selector interactivo de situaciones (getspot.live + deckerj.com) ─ */
  function initSituationsSplit() {
    const buttons = Array.from(document.querySelectorAll('[data-situation]'));
    const tagEl = document.getElementById('situation-tag');
    const diagEl = document.getElementById('situation-diagram');
    const capEl = document.getElementById('situation-caption');
    if (!buttons.length || !tagEl || !diagEl || !capEl) return;

    const states = [
      {
        tag: '01 · Estabilidad comercial',
        caption: 'Detectar en qué punto del recorrido comercial se frenan las oportunidades evita gastar más en tráfico antes de corregir la fuga.',
        html: `<div class="diag-bars" aria-hidden="true">
          <div class="diag-bar" style="height: 92%;"></div>
          <div class="diag-bar" style="height: 82%;"></div>
          <div class="diag-bar diag-bar--alert" style="height: 44%;"></div>
          <div class="diag-bar" style="height: 36%;"></div>
          <div class="diag-bar" style="height: 28%;"></div>
        </div>`
      },
      {
        tag: '02 · Operación y delegación',
        caption: 'Pasar de decisiones concentradas en una sola persona a procesos claros permite delegar sin perder calidad de atención.',
        html: `<div class="diag-nodes" aria-hidden="true">
          <span class="diag-pill diag-pill--accent">Criterios documentados</span>
          <span class="diag-pill">Flujo comercial</span>
          <span class="diag-pill diag-pill--teal">Equipo autónomo</span>
          <span class="diag-pill">Seguimiento claro</span>
        </div>`
      },
      {
        tag: '03 · Control de información',
        caption: 'Conectar clientes, pedidos y seguimiento en un sistema central elimina capturas repetidas y pérdida de contexto entre áreas.',
        html: `<div class="diag-nodes" aria-hidden="true">
          <span class="diag-pill">Hojas sueltas</span>
          <span class="diag-pill">Chats</span>
          <span style="font-family: var(--font-mono); color: var(--accent);">→</span>
          <span class="diag-pill diag-pill--teal">Sistema centralizado</span>
        </div>`
      },
      {
        tag: '04 · Inversión y datos',
        caption: 'Instrumentar eventos reales distingue clics curiosos de conversaciones e intenciones comerciales que sí justifican inversión.',
        html: `<div class="diag-bars" aria-hidden="true">
          <div class="diag-bar" style="height: 32%;"></div>
          <div class="diag-bar diag-bar--alert" style="height: 88%;"></div>
          <div class="diag-bar" style="height: 52%;"></div>
          <div class="diag-bar diag-bar--alert" style="height: 76%;"></div>
        </div>`
      },
      {
        tag: '05 · Digitalización práctica',
        caption: 'Implementar por fases verificables asegura adopción real del equipo sin frenar la operación diaria ni sobredimensionar software.',
        html: `<div class="diag-nodes" aria-hidden="true">
          <span class="diag-pill diag-pill--accent">Fase 1 · Ordenar</span>
          <span class="diag-pill diag-pill--teal">Fase 2 · Sistematizar</span>
          <span class="diag-pill">Fase 3 · Automatizar</span>
        </div>`
      },
      {
        tag: '06 · Validación de oferta',
        caption: 'Contrastar hipótesis con clientes reales y prototipos ligeros reduce el riesgo antes de comprometer desarrollo o inventario.',
        html: `<div class="diag-nodes" aria-hidden="true">
          <span class="diag-pill">Suposición inicial</span>
          <span style="font-family: var(--font-mono); color: var(--accent);">vs</span>
          <span class="diag-pill diag-pill--teal">Hipótesis validada</span>
        </div>`
      }
    ];

    function activate(idx) {
      const state = states[idx];
      if (!state) return;
      buttons.forEach((btn, i) => {
        btn.setAttribute('aria-selected', String(i === idx));
      });
      tagEl.textContent = state.tag;
      diagEl.innerHTML = state.html;
      capEl.textContent = state.caption;
    }

    buttons.forEach((btn) => {
      const idx = Number(btn.getAttribute('data-situation'));
      btn.addEventListener('click', () => activate(idx));
    });
  }

  /* ── 4. Reloj local CDMX en vivo (toque deckerj.com / designwithblack) ── */
  function initClock() {
    const el = document.getElementById('cdmx-clock');
    if (!el) return;

    function tick() {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('es-MX', {
          timeZone: 'America/Mexico_City',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(now);
        el.textContent = formatted;
      } catch (_) {
        el.textContent = '09:00–18:00';
      }
    }

    tick();
    window.setInterval(tick, 30000);
  }

  /* ── 5. Menú Móvil Accesible (Focus + Escape + Scroll Lock) ─────────── */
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

  /* ── 6. Plan de Eventos Canónicos sin Duplicación ni PII ────────────── */
  function initAnalytics() {
    if (pageType === 'case_study') {
      const projectId = body.getAttribute('data-project-id');
      if (projectId) {
        pushEvent('view_case_study', {
          section_id: 'case_hero',
          project_id: projectId
        });
      }
    }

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
    initScrollProgress();
    initHeroConstellation();
    initSituationsSplit();
    initClock();
    initMobileMenu();
    initAnalytics();
  });
})();
