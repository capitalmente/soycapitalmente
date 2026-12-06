import { initProjectWebGL } from './webgl-hover.js';
const ScrollTrigger = window.ScrollTrigger;

export function renderProjects() {
    const container = document.getElementById('js-projects-list');
    const projectsData = window.PROJECTS_DATA || [];
    
    if (!container || !projectsData.length) return; // Guard
    
    const fragment = document.createDocumentFragment();
    
    projectsData.forEach((project, index) => {
        const item = document.createElement('article');
        item.className = 'project-item fadein';
        item.setAttribute('data-thumb-id', project.id);
        item.setAttribute('data-c', 'drag');
        
        const padIndex = String(index + 1).padStart(2, '0');
        
        item.innerHTML = `
            <span class="project-item__index">(${padIndex})</span>
            <h3 class="project-item__title">${project.title}</h3>
            <div class="project-item__meta">
                <span class="project-item__subtitle">${project.subtitle || ''}</span>
                <span class="project-item__badge project-item__badge--${project.color}">${(project.color || '').toUpperCase()}</span>
            </div>
        `;
        fragment.appendChild(item);
    });
    
    container.appendChild(fragment);
    
    initProjectWebGL();
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
}
