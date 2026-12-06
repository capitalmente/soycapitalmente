const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

import { initPreloader } from './animations/hero.js';
import { initLenis } from './core/scroller.js';
import { initCursor } from './components/cursor.js';
import { initScrollAnimations } from './animations/scroll.js';
import { renderProjects } from './components/projects.js';
import { initCounters } from './animations/counters.js';
import { initProjectWebGL } from './components/webgl-hover.js';
import { initAccordionComments } from './components/comments.js';
import { initNeuralNet } from './animations/neural-net.js';


function boot() {
    initPreloader(); 
    
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    try {
        initLenis();
        initCursor();
        initScrollAnimations();
        
        renderProjects();
        if (!document.getElementById('js-projects-list')) {
            initProjectWebGL();
        }
        
        initCounters();
        initAccordionComments();
        initNeuralNet();

    } catch (e) {
        console.error("TheShift Theme - Error en la inicialización de módulos:", e);
    }

    window.addEventListener('load', () => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
} else {
    boot();
}