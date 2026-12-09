/* ==========================================================================
   Capitalmente — Motor Interactivo HUD + Lente SPOT + Partículas + GA4
   Cero CDN externos · Cero scroll hijacking · Cero PII en dataLayer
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

  /* ── 1. Lente óptico interactivo en Hero (inspirado en SPOT) ────────── */
  function initHeroLens() {
    const lens = document.getElementById('hero-lens');
    const pupil = document.getElementById('hero-pupil');
    if (!lens || !pupil || reducedMotion) return;

    window.addEventListener('pointermove', (e) => {
      const rect = lens.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const maxOffset = rect.width * 0.16;
      const dx = Math.cos(angle) * maxOffset;
      const dy = Math.sin(angle) * maxOffset;
      pupil.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    }, { passive: true });
  }

  /* ── 2. Selector de pilares del Hero con corchetes [ ] (diegogomes.nl) ─ */
  function initPillarTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-pillar]'));
    const copyEl = document.getElementById('hero-pillar-copy');
    if (!tabs.length || !copyEl) return;

    const copies = [
      'Investigamos cómo deciden tus clientes, definimos tu propuesta de valor y priorizamos oportunidades comerciales antes de invertir presupuesto.',
      'Identificamos qué limita el crecimiento de tu empresa y diseñamos los sistemas, estrategias y soluciones digitales que necesita para avanzar.',
      'Instrumentamos analítica real, centralizamos información operativa y aplicamos automatización o IA solo cuando la evidencia lo justifica.'
    ];

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.getAttribute('data-pillar'));
        tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === idx)));
        if (copies[idx]) copyEl.textContent = copies[idx];
      });
    });
  }

  /* ── 3. Barra de progreso HUD inferior + capítulo activo ────────────── */
  function initHudProgress() {
    const bar = document.getElementById('hud-progress');
    const label = document.getElementById('hud-chapter');
    const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
    if (!bar) return;

    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;

      if (label && chapters.length) {
        const mid = window.innerHeight * 0.35;
        let current = chapters[0].getAttribute('data-chapter');
        for (const ch of chapters) {
          if (ch.getBoundingClientRect().top <= mid) {
            current = ch.getAttribute('data-chapter');
          }
        }
        if (current) label.textContent = current;
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ── 4. Wordmark de partículas estilo diegogomes.nl en el Footer ────── */
  function initParticleWordmark() {
    const canvas = document.getElementById('particle-wordmark');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.fillStyle = '#FFFFFF';
      octx.font = '700 94px "Space Grotesk", Arial, sans-serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('CAPITALMENTE', w / 2 - 14, h / 2 + 4);

      const data = octx.getImageData(0, 0, w, h).data;
      const step = 4;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] > 110) {
            const jitterX = (((x * 17 + y * 31) % 5) - 2) * 0.45;
            const jitterY = (((x * 13 + y * 29) % 5) - 2) * 0.45;
            const alpha = 0.45 + (((x + y) % 10) / 18);
            ctx.fillStyle = `rgba(237, 236, 241, ${alpha.toFixed(2)})`;
            ctx.fillRect(x + jitterX, y + jitterY, 2, 2);
          }
        }
      }

      // Punto cuadrado acento al final del wordmark (diegogomes.nl)
      ctx.fillStyle = '#2DD4BF';
      ctx.fillRect(w - 110, h - 38, 16, 16);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render);
    } else {
      render();
    }
  }

  /* ── 5. Reloj en vivo CDMX ──────────────────────────────────────────── */
  function initClock() {
    const el = document.getElementById('cdmx-clock');
    if (!el) return;

    function tick() {
      try {
        el.textContent = new Intl.DateTimeFormat('es-MX', {
          timeZone: 'America/Mexico_City',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
      } catch (_) {
        el.textContent = 'GMT-6';
      }
    }

    tick();
    window.setInterval(tick, 30000);
  }

  /* ── 6. Menú Móvil Accesible ────────────────────────────────────────── */
  function initMobileDrawer() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open, restoreFocus = false) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Cerrar ×' : 'Menú =';
      drawer.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';

      if (open) {
        const first = drawer.querySelector('a, button');
        if (first) first.focus();
      } else if (restoreFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', () => {
      const next = toggle.getAttribute('aria-expanded') !== 'true';
      setOpen(next, !next);
    });

    drawer.querySelectorAll('[data-menu-close]').forEach((el) => {
      el.addEventListener('click', () => setOpen(false, false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) setOpen(false, true);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && !drawer.hidden) setOpen(false, false);
    }, { passive: true });
  }

  /* ── 7. Plan de Eventos Canónicos GA4/GTM (Cero PII, sin duplicados) ── */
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

    const solutions = document.querySelectorAll('[data-solution-id]:not(a)');
    if (solutions.length && 'IntersectionObserver' in window) {
      const seen = new Set();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-solution-id');
          if (!id || seen.has(id)) return;
          seen.add(id);
          pushEvent('view_solution', {
            section_id: 'soluciones',
            solution_id: id
          });
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.45 });

      solutions.forEach((el) => observer.observe(el));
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
    initHeroLens();
    initPillarTabs();
    initHudProgress();
    initParticleWordmark();
    initClock();
    initMobileDrawer();
    initAnalytics();
  });
})();
