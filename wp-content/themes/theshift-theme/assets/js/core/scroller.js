const gsap = window.gsap;
const Lenis = window.Lenis;

export let lenis = null;

export function initLenis() {
    // Apagar en modo edición visual de Elementor para no romper el drag & drop
    if (document.body.classList.contains('elementor-editor-active')) return;

    if (typeof Lenis === 'undefined' || typeof gsap === 'undefined') return;

    lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
    });

    window.lenis = lenis;

    gsap.ticker.add((time) => {
        if (lenis) lenis.raf(time * 1000);
    });
}
