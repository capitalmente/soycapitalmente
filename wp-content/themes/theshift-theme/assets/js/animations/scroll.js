const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const SplitType = window.SplitType;

export function initScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const fadeEls = gsap.utils.toArray('.fadein');
    if (fadeEls.length) {
        fadeEls.forEach((el) => {
            gsap.fromTo(el, { opacity: 0, y: 24 }, {
                opacity: 1, y: 0, duration: 0.7, ease: 'power2.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
            });
        });
    }

    if (typeof SplitType !== 'undefined') {
        const splitEls = gsap.utils.toArray('.js-split-l');
        if (splitEls.length) {
            splitEls.forEach((el) => {
                if (el.closest('.hero')) return;
                const split = new SplitType(el, { types: 'lines', lineClass: 'line-child' });
                if (split.lines) {
                    split.lines.forEach(line => {
                        const wrapper = document.createElement('div');
                        wrapper.style.overflow = 'hidden';
                        wrapper.style.display = 'block';
                        line.parentNode.insertBefore(wrapper, line);
                        wrapper.appendChild(line);
                    });
                    gsap.from(split.lines, {
                        yPercent: 100, duration: 1, ease: 'power4.out', stagger: 0.1,
                        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
                    });
                }
            });
        }
    }

    const lineEls = gsap.utils.toArray('.pillar__line');
    if (lineEls.length) {
        lineEls.forEach((line) => {
            gsap.from(line, {
                scaleY: 0, transformOrigin: 'top center', duration: 1, ease: 'power2.out',
                scrollTrigger: { trigger: line.closest('.pillar'), start: 'top 82%', once: true }
            });
        });
    }
}
