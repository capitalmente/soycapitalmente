/**
 * assets/js/animations/hero.js
 *
 * GSAP entrance animation for the hero section.
 * Includes scroll indicator fade-in and auto-hide on scroll.
 *
 * @package TheShift
 */

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function animateHeroEntrance() {
    const heroText = document.querySelector('.hero__line .hero__text');
    if (!heroText) return; // Guard — no hero on this page

    if (isReducedMotion || typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // H1 lines slide up sequentially
    tl.from('.hero__line .hero__text', {
        yPercent: 100,
        duration: 1.2,
        stagger: 0.1,
        ease: 'power4.out',
        clearProps: 'transform'
    });

    // Right column elements fade in
    tl.to(['.hero__subtitle', '.hero__arch-wrapper', '.hero__cta'], {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.12,
        clearProps: 'transform'
    }, '-=0.4');

    // Scroll indicator fade in (after main elements settle)
    const scrollHint = document.querySelector('.hero__scroll-hint');
    if (scrollHint) {
        tl.to(scrollHint, {
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out'
        }, '-=0.2');

        // Fade out scroll indicator as user starts scrolling
        if (typeof ScrollTrigger !== 'undefined') {
            gsap.to(scrollHint, {
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.hero--editorial',
                    start: 'top top',
                    end: '15% top',
                    scrub: true
                }
            });
        }
    }
}

export function initPreloader() {
    const htmlEl = document.documentElement;
    htmlEl.classList.remove('is-loading', 'is-splash-before');
    htmlEl.classList.add('is-loaded');

    requestAnimationFrame(() => {
        animateHeroEntrance();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
}
