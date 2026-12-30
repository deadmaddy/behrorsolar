// Direct certificate links remain available without scripting.
(() => {
  const viewer = document.querySelector('#panel-view');
  if (!viewer?.showModal) return;
  const full = viewer.querySelector('img');
  const close = viewer.querySelector('button');
  const zoom = viewer.querySelector('#panel-zoom');
  zoom.addEventListener('click', () => {
    zoom.textContent = full.parentElement.classList.toggle('view-large') ? 'Fit to screen' : 'Enlarge';
  });
  close.addEventListener('click', () => viewer.close());
  document.querySelectorAll('.cert-card a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      full.alt = link.closest('figure').querySelector('img').alt;
      full.src = link.closest('figure').querySelector('img').src;
      full.hidden = false;
      full.parentElement.classList.remove('view-large');
      zoom.hidden = window.innerWidth > 970;
      zoom.textContent = 'Enlarge';
      viewer.showModal();
      full.parentElement.scrollTo(0, 0);
      close.focus();
    });
  });
})();
