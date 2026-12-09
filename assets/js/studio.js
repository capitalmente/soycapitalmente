if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('traced');
        observer.unobserve(entry.target);
      }
    }
  }, {threshold: 0.15});
  document.querySelectorAll('.route, .projects article').forEach(item => observer.observe(item));
}
