export function initAccordionComments() {
    // Buscar todas las listas de respuestas anidadas ('children')
    const childrenLists = document.querySelectorAll('.rs-comment-list .children');
    
    if (!childrenLists.length) return;

    childrenLists.forEach(list => {
        // Obtenemos el número de respuestas directas (usualmente li.comment o div.comment)
        const replies = list.children;
        const totalReplies = replies.length;

        // Si hay una o más respuestas, aplicamos la lógica de acordeón
        if (totalReplies > 0) {
            // Ocultar por defecto
            list.style.display = 'none';

            // Crear el botón
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'rs-replies-toggle';
            
            // Texto inicial
            const btnText = totalReplies === 1 ? 'Ver 1 respuesta' : `Ver ${totalReplies} respuestas`;
            toggleBtn.innerHTML = `<span class="rs-replies-toggle__text">${btnText}</span> <span class="rs-replies-toggle__icon">▼</span>`;

            // Escuchar el clic
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const isHidden = list.style.display === 'none';
                
                if (isHidden) {
                    list.style.display = 'block';
                    toggleBtn.innerHTML = `<span class="rs-replies-toggle__text">Ocultar respuestas</span> <span class="rs-replies-toggle__icon" style="transform: rotate(180deg);">▼</span>`;
                    toggleBtn.classList.add('is-open');
                } else {
                    list.style.display = 'none';
                    toggleBtn.innerHTML = `<span class="rs-replies-toggle__text">${btnText}</span> <span class="rs-replies-toggle__icon">▼</span>`;
                    toggleBtn.classList.remove('is-open');
                }
            });

            // Insertar el botón justo antes de la lista '.children'
            list.parentNode.insertBefore(toggleBtn, list);
        }
    });
}
