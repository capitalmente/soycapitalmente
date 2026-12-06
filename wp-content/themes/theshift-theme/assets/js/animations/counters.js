const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

export function initCounters() {
    const stats = document.querySelectorAll('.js-count');
    if (!stats.length) return; // Guard

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    
    stats.forEach((el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        if (isNaN(target)) return;
        const suffix = el.textContent.trim().replace(/[0-9]/g, '');
        const counter = { value: 0 };
        gsap.to(counter, {
            value: target, duration: 1.8, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => { el.textContent = Math.round(counter.value) + suffix; }
        });
    });
}
