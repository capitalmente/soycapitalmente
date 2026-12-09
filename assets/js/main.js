/* ==========================================================================
   Capitalmente — Interacciones Editoriales (Hoja en Blanco)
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

  /* ── 1. Navbar borde sutil al hacer scroll ──────────────────────────── */
  function initNavScroll() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;

    function update() {
      nav.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ── 2. Ciclo suave de imágenes inline en el Hero ───────────────────── */
  function initHeroCycle() {
    const box = document.getElementById('hero-cycle');
    if (!box || reducedMotion) return;
    const imgs = Array.from(box.querySelectorAll('img'));
    if (imgs.length < 2) return;

    let current = 0;
    window.setInterval(() => {
      imgs[current].classList.remove('is-active');
      current = (current + 1) % imgs.length;
      imgs[current].classList.add('is-active');
    }, 2400);
  }

  /* ── 3. Acordeón monumental de Soluciones (estilo shortscut) ────────── */
  function initServiceAccordion() {
    const rows = Array.from(document.querySelectorAll('.svc-row'));
    if (!rows.length) return;

    rows.forEach((row) => {
      const btn = row.querySelector('[data-svc-toggle]');
      if (!btn) return;
      btn.addEventListener('click', () => {
        rows.forEach((r) => {
          const isTarget = r === row;
          r.classList.toggle('is-active', isTarget);
          const t = r.querySelector('[data-svc-toggle]');
          if (t) t.setAttribute('aria-expanded', String(isTarget));
        });
      });
    });
  }

  /* ── 4. Selector interactivo de Tracks de Metodología ───────────────── */
  function initMethodologyTracks() {
    const clips = Array.from(document.querySelectorAll('[data-clip]'));
    const readout = document.getElementById('clip-readout');
    if (!clips.length || !readout) return;

    const descriptions = [
      '<strong>01 · Investigar:</strong> Comprendemos el contexto, las personas, los procesos y las necesidades reales. Entregables posibles: investigación inicial, mapa de contexto e identificación de necesidades.',
      '<strong>02 · Diagnosticar:</strong> Diferenciamos síntomas de causas raíz, identificamos riesgos y priorizamos oportunidades viables. Entregables posibles: diagnóstico, hipótesis y priorización.',
      '<strong>03 · Diseñar:</strong> Definimos la solución, su alcance, experiencia y criterios de evaluación. Entregables posibles: estrategia, blueprint, arquitectura, prototipo y roadmap.',
      '<strong>04 · Construir:</strong> Desarrollamos e implementamos las soluciones acordadas con foco en adopción. Entregables posibles: sistemas, interfaces, herramientas, procesos y documentación.',
      '<strong>05 · Optimizar:</strong> Medimos comportamiento real, aprendemos y refinamos con evidencia. Entregables posibles: indicadores, hallazgos, experimentos y plan de mejora.',
      '<strong>Iteración continua:</strong> Los hallazgos de la etapa 05 retroalimentan nuevas decisiones en las etapas 01 y 02 — el proceso nunca es una cascada irreversible.'
    ];

    clips.forEach((clip) => {
      clip.addEventListener('click', () => {
        const idx = Number(clip.getAttribute('data-clip'));
        clips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === idx)));
        if (descriptions[idx]) readout.innerHTML = descriptions[idx];
      });
    });
  }

  /* ── 5. Reloj analógico + digital en vivo (Ciudad de México) ────────── */
  function initClock() {
    const hHand = document.getElementById('clock-hour');
    const mHand = document.getElementById('clock-min');
    const sHand = document.getElementById('clock-sec');
    const textEl = document.getElementById('cdmx-time');
    if (!textEl) return;

    function tick() {
      try {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Mexico_City',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).formatToParts(now);

        const h = Number(parts.find((p) => p.type === 'hour')?.value || 0);
        const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
        const s = Number(parts.find((p) => p.type === 'second')?.value || 0);

        if (hHand) hHand.setAttribute('transform', `rotate(${((h % 12) + m / 60) * 30} 32 32)`);
        if (mHand) mHand.setAttribute('transform', `rotate(${(m + s / 60) * 6} 32 32)`);
        if (sHand) sHand.setAttribute('transform', `rotate(${s * 6} 32 32)`);

        const label = new Intl.DateTimeFormat('es-MX', {
          timeZone: 'America/Mexico_City',
          hour: '2-digit',
          minute: '2-digit',
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          hour12: false
        }).format(now);
        textEl.textContent = `${label} (GMT-6)`;
      } catch (_) {
        textEl.textContent = 'GMT-6';
      }
    }

    tick();
    window.setInterval(tick, reducedMotion ? 30000 : 1000);
  }

  /* ── 6. Menú Móvil Accesible ────────────────────────────────────────── */
  function initMobileDrawer() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open, restoreFocus = false) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Cerrar' : 'Menú';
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

  /* ── 7. Plan de Analítica Canónico GA4/GTM (Cero PII, sin duplicados) ─ */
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
    initNavScroll();
    initHeroCycle();
    initServiceAccordion();
    initMethodologyTracks();
    initClock();
    initMobileDrawer();
    initAnalytics();
  });
})();
