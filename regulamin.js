// Regulamin i polityka prywatności: treść stoi w HTML-u, z panelu przychodzą telefon, ogłoszenie i odsyłacze.
(() => {
  'use strict';
  const { getContent, loadContent, syncPage, phone, telHref, fixHash } = Spalona;

  function sync(content) {
    syncPage(content);
    // Twarde spacje, żeby numer nie łamał się w środku.
    const number = phone(content).replaceAll(' ', '\u00a0');
    document.querySelectorAll('[data-tel]').forEach(link => {
      link.href = telHref(number);
      link.textContent = (link.dataset.tel + ' ' + number).trim();
    });
  }
  sync(getContent());
  loadContent().then(content => {
    sync(content);
    fixHash();
  });

  // Spis treści na wąskim ekranie jest zwinięty.
  const index = document.querySelector('.rules-index');
  if (!index) return;
  const compact = matchMedia('(max-width: 900px)');
  const fold = () => { index.open = !compact.matches; };
  fold();
  compact.addEventListener('change', fold);
})();
