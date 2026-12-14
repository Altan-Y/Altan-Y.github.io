(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main > section[id]')];
  const nav = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sectionIds = new Set(sections.map(section => section.id));
  const resolveRoute = () => {
    const id = location.hash.slice(1);
    if (!id) return 'home';
    if (sectionIds.has(id)) return id;
    const target = document.getElementById(id);
    return target?.closest('main > section[id]')?.id || null;
  };
  const renderRoute = (scroll = false) => {
    const route = resolveRoute();
    if (!route) return;
    sections.forEach(section => {
      section.hidden = section.id !== route && !(route === 'home' && section.id === 'projects');
    });
    nav.forEach(link => {
      if (link.getAttribute('href') === '#' + route) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if (scroll) {
      const target = document.getElementById(location.hash.slice(1));
      if (target && !sectionIds.has(target.id)) target.scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
    }
  };
  renderRoute(true);
  window.addEventListener('hashchange', () => renderRoute(true));
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (link.getAttribute('href') === location.hash && sectionIds.has(location.hash.slice(1))) {
        event.preventDefault();
        renderRoute(true);
      }
    });
  });
  const dialog = document.getElementById('image-viewer');
  const full = document.getElementById('image-full');
  const caption = document.getElementById('image-caption');
  const count = document.getElementById('image-count');
  const prev = dialog.querySelector('.lightbox-prev');
  const next = dialog.querySelector('.lightbox-next');
  const close = dialog.querySelector('.lightbox-close');
  let group = [], position = 0, opener = null;
  function showImage() {
    const link = group[position];
    const label = link.dataset.caption || link.querySelector('img')?.alt || 'Project image';
    full.src = link.href;
    full.alt = label;
    caption.textContent = label;
    count.textContent = (position + 1) + ' / ' + group.length;
    prev.hidden = next.hidden = group.length < 2;
  }
  function move(delta) {
    if (group.length > 1) {
      position = (position + delta + group.length) % group.length;
      showImage();
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-lightbox]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    opener = link;
    const card = link.closest('.project-card');
    const all = [...(card || document).querySelectorAll('a[data-lightbox]')];
    group = all.filter((item,index) => all.findIndex(other => other.href === item.href) === index);
    position = Math.max(0,group.findIndex(item => item.href === link.href));
    showImage();
    dialog.showModal();
  });
  close.addEventListener('click', () => dialog.close());
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('close', () => {
    full.removeAttribute('src');
    opener?.focus({preventScroll:true});
  });
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
