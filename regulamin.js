// === Łowisko Spalona — Regulamin (podstrona statyczna) ===
// Obsługuje nawigację (menu mobilne, cień paska), stopkę (link Facebook z treści
// serwera + bieżący rok) oraz dwie rzeczy zależne od panelu: przycisk „Zadzwoń"
// pod regulaminem (#regTel — numer z zakładki „Kontakt") i chowanie odsyłaczy
// „Aktualności", gdy w panelu nie został żaden wpis.
// Treść regulaminu jest w HTML i zostaje statyczna — także pkt 5 (numer, osoba
// i godziny rezerwacji): podmiana samych cyfr mogłaby skleić nowy numer ze starym
// nazwiskiem w tekście o charakterze prawnym. Panel mówi o tym w zakładce „Kontakt".
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  // UWAGA: kopia safeUrl() z app.js, gallery.js i stanowiska.js (w admin.js odrzucony adres daje '',
  // nie '#') — zmieniaj wszystkie kopie razem.
  function safeUrl(u) {
    // Escape'y zamiast surowych bajtów sterujących wpisanych wprost w plik —
    // te ostatnie znikają przy pierwszym zapisie w edytorze normalizującym treść.
    u = String(u == null ? '' : u).replace(/[\x00-\x1F\x7F]/g, '').trim();
    if (!u) return '#';
    // '//evil.tld/x.jpg' nie ma schematu, ale ma obcą domenę — odrzucamy
    if (/^[\/\\]{2}/.test(u)) return '#';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u)) return '#';
    return u;
  }
  function content() { return (typeof getContent === 'function') ? getContent() : (typeof SITE !== 'undefined' ? SITE : {}); }

  // UWAGA: initNav() ma odpowiedniki w app.js, gallery.js i stanowiska.js — zmieniaj we wszystkich.
  function initNav() {
    var nav = $('#nav'), navLinks = $('#navLinks'), navToggle = $('#navToggle');
    if (nav) {
      // EDYCJA: próg przewinięcia (px), od którego pasek dostaje klasę .is-solid (tło i cień).
      var onScroll = function () { nav.classList.toggle('is-solid', window.scrollY > 40); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    if (navToggle && navLinks) {
      // Menu mobilne: otwarte blokuje przewijanie strony i ją przyciemnia (klasa nav-open
      // na <html>, styles.css). Zamyka je przycisk, wybór linku, stuknięcie w przyciemnienie,
      // Esc i wyjście fokusem poza pasek.
      var isOpen = function () { return navLinks.classList.contains('is-open'); };
      var setOpen = function (open) {
        navLinks.classList.toggle('is-open', open);
        navToggle.classList.toggle('is-x', open);
        navToggle.setAttribute('aria-expanded', String(open));
        // EDYCJA: etykiety przycisku menu; początkowa stoi też przy #navToggle w HTML stron publicznych.
        navToggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
        document.documentElement.classList.toggle('nav-open', open);
      };
      navToggle.addEventListener('click', function () { setOpen(!isOpen()); });
      navLinks.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
      // Przyciemnienie to .nav::after — stuknięcie w nie ma za cel sam pasek #nav.
      if (nav) nav.addEventListener('click', function (e) { if (e.target === nav && isOpen()) setOpen(false); });
      var bar = navLinks.parentNode;
      // Esc wraca na przycisk menu, jeśli fokus był w pasku albo nigdzie. Esc obsłużony już
      // gdzie indziej (defaultPrevented: lista stanowisk, nakładka) menu nie zamyka.
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || !isOpen()) return;
        var a = document.activeElement;
        setOpen(false);
        if (!a || a === document.body || bar.contains(a)) navToggle.focus();
      });
      // Tab za „Rezerwacją” wychodzi z paska — menu się zamyka, zamiast zostawiać fokus
      // na elementach strony schowanych pod panelem.
      bar.addEventListener('focusout', function (e) { if (isOpen() && e.relatedTarget && !bar.contains(e.relatedTarget)) setOpen(false); });
      // Obrót tabletu albo poszerzenie okna ponad próg hamburgera zamyka menu — inaczej
      // po powrocie strona byłaby zablokowana pod niewidocznym panelem.
      // UWAGA: 880px = próg hamburgera w styles.css (@media max-width: 880px) — zmieniaj razem.
      var mq = window.matchMedia ? window.matchMedia('(max-width: 880px)') : null;
      var onMq = function (ev) { if (!ev.matches && isOpen()) setOpen(false); };
      if (mq && mq.addEventListener) mq.addEventListener('change', onMq); else if (mq && mq.addListener) mq.addListener(onMq);
    }
  }

  // Woła się dwa razy: od razu (treść z pamięci przeglądarki albo data.js) i po
  // odpowiedzi api.php — więc wszystko tutaj musi dać się bezpiecznie powtórzyć.
  // Pomocniki SPAL_* żyją w store.js (jedno źródło prawdy dla czterech stron).
  // Każde wywołanie jest pod warunkiem: store.js starszy niż ten plik (niepełne
  // wgranie przez FTP albo 7-dniowa pamięć podręczna JS — komentarz w .htaccess)
  // ich nie ma, a strona ma wtedy działać jak dotąd, a nie rzucić wyjątkiem.
  function initFooter() {
    var D = content();
    // Puste pole Facebooka w panelu → link domyślny z data.js zamiast martwego „#".
    // Zapas `D.facebook` to dawne zachowanie.
    var fbUrl = window.SPAL_FB_URL ? window.SPAL_FB_URL(D) : D.facebook;
    var fb = $('#fbBtn');
    if (fb) {
      fb.href = safeUrl(fbUrl);
      // Ikona na sztywno — ta sama ścieżka co klucz fb w app.js, gallery.js, stanowiska.js i admin.js.
      fb.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/></svg> Facebook';
    }

    // Przycisk „Zadzwoń" pod regulaminem idzie za numerem z panelu — wcześniej
    // po zmianie numeru w zakładce „Kontakt" strona główna pokazywała nowy, a tutaj
    // (gdzie gość czyta zasady rezerwacji) został stary. Numer i link liczą te same
    // funkcje co karta Kontakt w app.js: SPAL_PHONE (zapas z data.js przy pustym
    // polu) i SPAL_TEL (cyfry, bez zdublowanego +48). Bez nich — statyczny HTML.
    var tel = $('#regTel');
    if (tel && window.SPAL_PHONE && window.SPAL_TEL) {
      var raw = window.SPAL_PHONE(D);
      var phone = String(raw == null ? '' : raw).trim();
      // Pusty numer (np. same spacje w panelu) — zostawiamy to, co stoi w HTML-u,
      // zamiast przycisku „Zadzwoń: " z linkiem donikąd.
      if (phone) {
        tel.setAttribute('href', safeUrl(window.SPAL_TEL(phone)));
        // EDYCJA: etykieta przycisku; wersja bez JS stoi w regulamin.html przy #regTel.
        // Grupy cyfr sklejone twardą spacją (U+00A0) i twardym dywizem (U+2011): wąski
        // telefon łamał numer w środku („535 774” / „263”). Słowa (np. „lub”) dalej się łamią.
        tel.textContent = 'Zadzwoń: ' + phone.replace(/(\d)\s+(?=\d)/g, '$1\u00a0').replace(/(\d)-(?=\d)/g, '$1\u2011');
      }
    }

    // Odsyłacze „Aktualności" (nagłówek, stopka) prowadzą do sekcji strony głównej,
    // którą app.js chowa, gdy nie ma żadnego wpisu (WCAG 2.4.4).
    if (window.SPAL_toggleNewsLinks) window.SPAL_toggleNewsLinks(D);

    // W HTML-u stoi rok wpisany na stałe (dla gości i robotów bez JS) — tu tylko aktualizacja.
    var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear());
  }

  function start() {
    initNav();
    initFooter();
    // odśwież stopkę, przycisk „Zadzwoń" i odsyłacze danymi z serwera (gdy backend dostępny)
    if (window.loadContent) loadContent().then(initFooter).catch(function () {});
  }

  start();
})();

// Bez JavaScriptu spis pozostaje dostępny i rozwinięty.
(function () {
  var index = document.querySelector('.rules-index');
  if (!index) return;
  var compact = window.matchMedia('(max-width: 960px)');
  function adjustIndex() { index.open = !compact.matches; }
  adjustIndex();
  if (compact.addEventListener) compact.addEventListener('change', adjustIndex);
})();
