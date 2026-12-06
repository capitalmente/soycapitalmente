/* ==========================================================================
   Capitalmente — JS Nativo Ligero (Dirección C)
   Cero dependencias · Accesible · Respeto total a prefers-reduced-motion
   ========================================================================== */

(() => {
  'use strict';

  /**
   * Configuración centralizada.
   * IMPORTANTE: Colocar el número oficial de WhatsApp comercial con código de país
   * sin espacios ni signos (ej. '5215512345678') antes de publicar en producción.
   */
  const CAPITALMENTE_CONFIG = {
    whatsappCommercialNumber: '525551396193',
    whatsappChannelUrl: 'https://whatsapp.com/channel/0029Vb9878Q89inkoKxi5h0y'
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Helper de analítica GA4 / GTM (sin datos personales)
  function trackEvent(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      page_path: window.location.pathname,
      ...params
    });
  }

  // 2. Conexión centralizada de botones de WhatsApp comercial
  function initWhatsAppLinks() {
    const number = CAPITALMENTE_CONFIG.whatsappCommercialNumber.replace(/\D/g, '');
    const waLinks = document.querySelectorAll('[data-wa-commercial]');

    waLinks.forEach((link) => {
      const msg = link.getAttribute('data-wa-message') ||
        'Hola, conocí Capitalmente y me gustaría platicar sobre mi negocio.';
      const location = link.getAttribute('data-wa-location') || 'unknown';

      if (number) {
        link.setAttribute('href', `https://wa.me/${number}?text=${encodeURIComponent(msg)}`);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }

      link.addEventListener('click', () => {
        trackEvent('whatsapp_click', {
          cta_location: location,
          cta_label: link.textContent.trim()
        });
      });
    });

    document.querySelectorAll('[data-wa-channel]').forEach((link) => {
      link.addEventListener('click', () => {
        trackEvent('whatsapp_channel_click', {
          cta_location: link.getAttribute('data-wa-location') || 'unknown',
          channel_name: 'capitalmente_whatsapp_channel'
        });
      });
    });

    document.querySelectorAll('[data-cta-track]').forEach((link) => {
      link.addEventListener('click', () => {
        trackEvent('cta_click', {
          cta_location: link.getAttribute('data-cta-track'),
          cta_label: link.textContent.trim(),
          destination_url: link.getAttribute('href') || ''
        });
      });
    });
  }

  // 3. Menú móvil accesible (focus management + Escape)
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const toggleLabel = document.getElementById('menu-toggle-label');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      if (toggleLabel) toggleLabel.textContent = open ? 'Cerrar' : 'Menú';
      drawer.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      if (!open) toggle.focus();
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('[data-drawer-close]').forEach((el) => {
      el.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
      }
    });
  }

  // 4. Diagrama interactivo de 6 nodos (Sección 04 — Diferenciación)
  function initSystemNodes() {
    const nodesData = [
      {
        title: '01 · Clientes',
        text: 'Entendemos quién compra, qué busca resolver, con qué alternativas te compara y qué dudas frenan su decisión antes de invertir en campañas o diseño.'
      },
      {
        title: '02 · Estrategia',
        text: 'Definimos prioridades claras, oferta y orden de ejecución para que tu empresa no gaste tiempo ni dinero en iniciativas desconectadas.'
      },
      {
        title: '03 · Ventas',
        text: 'Acompañamos el proceso comercial desde el primer contacto hasta el cierre para convertir mejor el interés real en ingresos constantes.'
      },
      {
        title: '04 · Procesos',
        text: 'Ordenamos cómo trabaja tu equipo en el día a día para reducir errores manuales, evitar cuellos de botella y dejar de depender solo del dueño.'
      },
      {
        title: '05 · Tecnología',
        text: 'Elegimos o construimos páginas web, aplicaciones, sistemas internos y automatizaciones prácticas que realmente se adaptan a tu operación.'
      },
      {
        title: '06 · Datos',
        text: 'Conectamos la información clave para medir resultados reales, evaluar inversiones comerciales y mejorar con evidencia en lugar de suposiciones.'
      }
    ];

    const buttons = Array.from(document.querySelectorAll('[data-node-idx]'));
    const titleEl = document.getElementById('diff-detail-title');
    const textEl = document.getElementById('diff-detail-text');
    if (!buttons.length || !titleEl || !textEl) return;

    function selectNode(idx) {
      const item = nodesData[idx];
      if (!item) return;
      buttons.forEach((btn, i) => {
        btn.setAttribute('aria-selected', String(i === idx));
      });
      titleEl.textContent = item.title;
      textEl.textContent = item.text;
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectNode(Number(btn.getAttribute('data-node-idx')));
      });
      btn.addEventListener('keydown', (e) => {
        const current = Number(btn.getAttribute('data-node-idx'));
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = (current + 1) % buttons.length;
          selectNode(next);
          buttons[next].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = (current - 1 + buttons.length) % buttons.length;
          selectNode(prev);
          buttons[prev].focus();
        }
      });
    });
  }

  // 5. Header scroll + Botón flotante contextual de WhatsApp
  function initScrollUI() {
    const header = document.getElementById('site-header');
    const waFloat = document.getElementById('wa-float');
    const heroSentinel = document.getElementById('hero-cta-sentinel');
    const closingSentinel = document.getElementById('closing-cta-sentinel');

    if (header) {
      const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (waFloat && heroSentinel && closingSentinel && 'IntersectionObserver' in window) {
      let heroVisible = true;
      let closingVisible = false;

      const updateFloat = () => {
        const shouldShow = !heroVisible && !closingVisible;
        waFloat.classList.toggle('is-shown', shouldShow);
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroSentinel) heroVisible = entry.isIntersecting;
          if (entry.target === closingSentinel) closingVisible = entry.isIntersecting;
        });
        updateFloat();
      }, { threshold: 0.1 });

      observer.observe(heroSentinel);
      observer.observe(closingSentinel);
    }
  }

  // 6. Revelado sutil de secciones + observación de eventos analíticos
  function initRevealAndTracking() {
    const revealEls = document.querySelectorAll('[data-reveal]');

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-ready');
      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // Eventos de vista de servicios, casos y artículos
    if ('IntersectionObserver' in window) {
      const seen = new Set();
      const trackObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const service = el.getAttribute('data-observe-service');
          const caseName = el.getAttribute('data-observe-case');
          const articleTitle = el.getAttribute('data-article-title');

          if (service && !seen.has(`service:${service}`)) {
            seen.add(`service:${service}`);
            trackEvent('service_view', { service_name: service, section_id: el.id });
          }
          if (caseName && !seen.has(`case:${caseName}`)) {
            seen.add(`case:${caseName}`);
            trackEvent('case_study_view', { case_name: caseName, view_mode: 'home_preview' });
          }
          if (articleTitle && !seen.has(`article:${articleTitle}`)) {
            seen.add(`article:${articleTitle}`);
            trackEvent('article_view', { article_title: articleTitle });
          }
        });
      }, { threshold: 0.45 });

      document.querySelectorAll('[data-observe-service], [data-observe-case], [data-article-title]')
        .forEach((el) => trackObserver.observe(el));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initWhatsAppLinks();
    initMobileMenu();
    initSystemNodes();
    initScrollUI();
    initRevealAndTracking();
  });
})();
