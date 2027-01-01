(() => {
  const menu = document.querySelector('.jw-menu');
  if (!menu) return;
  const current = location.pathname.replace(/-(result|report)(\.html)?$/, '.html').replace(/(\/[^./]+)$/, '$1.html');
  for (const link of document.querySelectorAll('.jw2-header nav a')) {
    if (link.pathname === current) link.setAttribute('aria-current', 'page');
  }
  const close = () => { menu.open = false; };
  document.addEventListener('click', event => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) close();
  });
  document.addEventListener('focusin', event => {
    if (menu.open && !menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      close();
      menu.querySelector('summary').focus();
    }
  });
  // A first load can finish while the visitor is already using the menu.
  window.addEventListener('pageshow', event => { if (event.persisted) close(); });
})();
