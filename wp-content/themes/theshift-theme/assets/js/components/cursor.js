const gsap = window.gsap;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initCursor() {
    // Apagar en modo edición visual de Elementor
    if (document.body.classList.contains('elementor-editor-active')) return;

    const cursor = document.querySelector('.ui-cursor');
    if (!cursor) return; // Guard

    if (!canHover || isReducedMotion) {
        cursor.remove();
        document.documentElement.classList.remove('has-custom-cursor');
        return;
    }

    document.documentElement.classList.add('has-custom-cursor');

    const dot = cursor.querySelector('.ui-cursor__dot');
    const ring = cursor.querySelector('.ui-cursor__ring');
    const label = cursor.querySelector('.ui-cursor__label');

    if (typeof gsap === 'undefined') return;

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.15, ease: 'power2.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.15, ease: 'power2.out' });

    window.addEventListener('pointermove', (e) => {
        xTo(e.clientX);
        yTo(e.clientY);
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
        const el = e.target.closest('a, button, [data-c]');
        if (!el) return;

        const state = el.getAttribute('data-c') || 'default';
        document.body.setAttribute('data-cursor', state);

        if (state === 'click') {
            gsap.to(ring, {
                width: 64, height: 64, top: -32, left: -32,
                borderColor: 'rgba(255,255,255,0.8)', duration: 0.3
            });
            gsap.to(dot, { scale: 0.5, duration: 0.3 });
            gsap.to(label, { opacity: 0, duration: 0.2 });
        }

        if (state === 'drag') {
            gsap.to(ring, {
                width: 80, height: 80, top: -40, left: -40,
                borderColor: '#2DE38A', duration: 0.3
            });
            label.textContent = 'VIEW';
            gsap.to(label, { opacity: 1, duration: 0.2 });
        }
    });

    document.addEventListener('pointerout', (e) => {
        const el = e.target.closest('a, button, [data-c]');
        if (!el) return;

        document.body.removeAttribute('data-cursor');
        gsap.to(ring, {
            width: 40, height: 40, top: -20, left: -20,
            borderColor: 'rgba(255,255,255,0.5)', duration: 0.3
        });
        gsap.to(dot, { scale: 1, duration: 0.3 });
        gsap.to(label, { opacity: 0, duration: 0.2 });
    });
}
