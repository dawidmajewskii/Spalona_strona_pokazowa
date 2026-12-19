// === Łowisko Spalona — Stanowiska (podstrona poglądowa) ===
// Renderuje karty widocznych stanowisk z listy z panelu (zakładka „Stanowiska”),
// a bez niej z listy wbudowanej SPAL_STATION_LIST (data.js) — zgodnej z zewnętrznym
// systemem rezerwacji; listę liczy SPAL_stations w store.js. Każda karta ma numer,
// strefę, informację o liczbie osób i przycisk prowadzący wprost do rezerwacji
// danego stanowiska. Kliknięcie zdjęcia otwiera lightbox ze wszystkimi ujęciami.
(function () {
  'use strict';
  var picker = window.SPAL_picker || function (select) { return select; };

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;

  // Folder zdjęć stanowisk — tu tylko dla zapasowej listy (store.js bez modułu SPAL_stations).
  // UWAGA: właściwa ścieżka siedzi w SPAL_stationPhoto (store.js); tę samą mają też
  // wdrozenie/zbuduj-paczke.ps1 i JSON-LD w stanowiska.html.
  var PHOTO_DIR = 'Img/Stanowiska/';

  // ---------- helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  // UWAGA: kopia safeUrl() z app.js, gallery.js i regulamin.js (w admin.js odrzucony adres daje '',
  // nie '#') — zmieniaj wszystkie kopie razem.
  function safeUrl(u) { u = String(u == null ? '' : u).replace(/[\x00-\x1f\x7f]/g, '').trim(); if (!u) return '#'; if (/^[\/\\]{2}/.test(u)) return '#'; if (/^(https?:|mailto:|tel:)/i.test(u)) return u; if (/^[a-z][a-z0-9+.\-]*:/i.test(u)) return '#'; return u; }
  function content() { return (typeof getContent === 'function') ? getContent() : (typeof SITE !== 'undefined' ? SITE : {}); }

  // Własny zestaw ikon (app.js nie jest tu ładowany): elementy SVG w siatce 24×24, sam obrys.
  var ICONS = {
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    photo: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  };
  // Dopisek do nazwy dostępnej linków wychodzących do systemu rezerwacji.
  // Jedno miejsce — po usunięciu ikonki „link zewnętrzny" to jedyny nośnik tej
  // informacji dla czytników ekranu.
  var NEW_TAB = ' (otwiera system rezerwacji w nowej karcie)';

  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  // ---------- dane ----------
  var ZONES = window.SPAL_ZONES || [];
  var items = [];          // { i, code, label, zone, pax, url, photos[], thumb }
  var cards = [];
  var state = { zone: '', capacity: '' };

  // Zapas na store.js starszy niż moduł SPAL_stations (pamięć przeglądarki, niepełne wgranie):
  // sama lista wbudowana z data.js, bez zmian z panelu.
  function fallbackList() {
    return (window.SPAL_STATION_LIST || []).filter(function (st) { return !st.hidden; }).map(function (st) {
      var code = String(st.code);
      return {
        code: code, label: /^\d/.test(code) ? 'Stanowisko ' + code : code, zone: st.zone, pax: st.pax || 1,
        url: window.SPAL_STATION_URL ? window.SPAL_STATION_URL(st) : (window.SPAL_BOOKING_URL || '#'),
        photos: (st.photos || []).map(function (f) { return PHOTO_DIR + f; }),
        thumb: (st.photos && st.photos[0]) ? PHOTO_DIR + '800/' + st.photos[0] : null,
      };
    });
  }
  // Karty: widoczne stanowiska w kolejności z panelu. thumb — lżejsza kopia 800 px okładki
  // (tylko zdjęcie wbudowane, które ma taką kopię); wgrane w panelu jej nie ma.
  function toItems(D) {
    var list = window.SPAL_stations ? window.SPAL_stations(D) : fallbackList();
    return list.map(function (s, i) {
      return { i: i, code: s.code, label: s.label, zone: s.zone, pax: s.pax, requirement: s.requirement, url: s.url, photos: s.photos, thumb: s.thumb };
    });
  }
  function normalize() { items = toItems(content()); }
  // Strefy z co najmniej jedną kartą: kolejność SPAL_ZONES, strefy spoza niej na końcu.
  function zonesOf(list) {
    if (window.SPAL_stationZones) return window.SPAL_stationZones(list);
    return ZONES.filter(function (z) { return list.some(function (it) { return it.zone === z; }); });
  }

  // „7" -> „Stanowisko 7"; „Pod Wyspą" zostaje bez przedrostka (SPAL_stationLabel w store.js)
  function label(it) { return it.label; }

  // ---------- budowa kart ----------
  // Okładka 800 lub 1280 px zależnie od szerokości kadru i gęstości ekranu.
  var COVER_SIZES = '(max-width: 620px) 110vw, (max-width: 880px) 65vw, min(40vw,620px)';

  function cardHTML(it) {
    var alt = label(it);
    // srcset tylko przy kopii 800 px; brakującą kopię (zapomnianą po dopisaniu
    // zdjęcia w data.js) łapie słuchacz 'error' w bind() i wraca do pełnego src.
    var srcset = it.thumb
      ? ' srcset="' + esc(it.thumb) + ' 800w, ' + esc(it.photos[0]) + ' 1280w" sizes="' + COVER_SIZES + '"'
      : '';
    var preview = !it.photos.length && SPAL_plan.preview(it.code);
    var media = it.photos.length
      ? '<img class="gcard__img" src="' + esc(it.photos[0]) + '"' + srcset + ' alt="' + esc(alt) + '" loading="lazy" decoding="async" />'
      : preview || '<div class="gcard__ph" role="img" aria-label="' + esc(alt + ', zdjęcie w przygotowaniu') + '">' + icon('pin', 40) + '</div>';
    var more = it.photos.length > 1
      ? '<span class="scard__count">' + icon('photo', 13) + it.photos.length + '</span>' : '';
    var pax = it.pax > 1 ? '2 osoby' : '1 osoba';
    var mapURL = 'index.html?stanowisko=' + encodeURIComponent(it.code) + '#stanowiska';
    if (window.SPAL_pageLink) mapURL = window.SPAL_pageLink(mapURL);
    var note = it.requirement ? '<span class="spot-requirement" id="requirement-' + it.i + '">' + esc(it.requirement) + '</span>' : '';
    var describedBy = note ? ' aria-describedby="requirement-' + it.i + '"' : '';
    return '<div class="gcard__frame" tabindex="0" role="button"' + describedBy + ' aria-label="' + esc((preview ? 'Pokaż na mapie, ' : 'Powiększ zdjęcia: ') + alt) + '">' + media +
      '<span class="gcard__scrim" aria-hidden="true"></span>' + more +
      note +
      // <div>, nie <figcaption>: podpis może być tylko bezpośrednim dzieckiem <figure>,
      // a tu leży w ramce (role="button", nazwę niesie jej aria-label).
      '<div class="gcard__foot gcard__foot--station">' +
        '<span class="scard__num">' + esc(label(it)) + '</span>' +
        '<span class="scard__zone">' + esc([it.zone, pax].filter(Boolean).join(' · ')) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="scard__meta">' +
        '<a class="scard__map" href="' + esc(mapURL) + '" aria-label="' + esc('Na mapie, ' + label(it)) + '">' +
          icon('pin', 17) + 'Na mapie</a>' +
        '<a class="scard__book" href="' + esc(it.url) + '"' + describedBy + ' target="_blank" rel="noopener noreferrer" ' +
           'aria-label="' + esc('Rezerwuj: ' + alt + NEW_TAB) + '">' +
          icon('cal', 15) + '<span>Rezerwuj</span>' +
        '</a>' +
      '</div>';
  }

  function buildCards() {
    var grid = $('#stGrid'); if (!grid) return;
    grid.innerHTML = '';
    // Bez stanowisk siatka znika — pusty #stGrid trzyma w styles.css rezerwę 200vh.
    grid.hidden = !items.length;
    cards = items.map(function (it, i) {
      var fig = document.createElement('figure');
      fig.className = 'gcard scard tilt reveal';
      fig.setAttribute('data-i', String(i));
      fig.innerHTML = cardHTML(it);
      grid.appendChild(fig);
      return fig;
    });
    applyFilter();
  }

  // ---------- filtr stref ----------
  function buildZoneBar() {
    var bar = $('#stZones'); if (!bar) return;
    // Bez stanowisk pasek (filtr i licznik) znika — zostaje komunikat #stEmpty.
    var sbar = bar.closest('.st-bar'); if (sbar) sbar.hidden = !items.length;
    var counts = Object.create(null);
    items.forEach(function (it) { counts[it.zone] = (counts[it.zone] || 0) + 1; });
    bar.replaceChildren(new Option('Wszystkie strefy', ''));
    bar.options[0].dataset.count = items.length;
    zonesOf(items).forEach(function (zone) {
      var opt = new Option(zone, zone);
      opt.dataset.count = counts[zone];
      bar.add(opt);
    });
    bar.value = state.zone;
    $('#stCapacity').value = state.capacity;
    picker(bar);
    picker($('#stCapacity'));
  }

  var emptyEl = $('#stEmpty'), EMPTY_TXT = emptyEl ? emptyEl.textContent : '';
  function applyFilter() {
    var shown = 0;
    items.forEach(function (it, i) {
      var show = (!state.zone || it.zone === state.zone) && (!state.capacity || it.pax === Number(state.capacity));
      if (cards[i]) cards[i].hidden = !show;
      if (show) shown++;
    });
    if (emptyEl) {
      emptyEl.hidden = shown > 0;
      // EDYCJA: komunikat, gdy w panelu nie zostało żadne widoczne stanowisko.
      var et = items.length ? EMPTY_TXT : 'Stanowiska są chwilowo niedostępne. Wolne terminy sprawdzisz w kalendarzu rezerwacji.';
      if (emptyEl.textContent !== et) emptyEl.textContent = et;
    }
    // EDYCJA: tekst licznika (#stCount, na ekranie ukryty — słyszą go czytniki ekranu): cała lista —
    // „23 stanowiska” (odmiana w SPAL_stationCopy, store.js), przy filtrze „5 z 23 stanowisk”.
    $('#stGrid').dataset.count = String(shown);
    $('#stClear').hidden = !state.zone && !state.capacity;
    var cnt = $('#stCount');
    if (cnt) cnt.textContent = (shown === items.length)
      ? (window.SPAL_stationCopy ? window.SPAL_stationCopy(items.length, 0, 'count') : items.length + ' stanowisk')
      : shown + ' z ' + items.length + ' stanowisk';
  }

  function filterStations() {
    state.zone = $('#stZones').value;
    state.capacity = $('#stCapacity').value;
    applyFilter();
  }

  // ---------- tilt 3D (spokojny: 5°) ----------
  function initTilt() {
    if (reduce || !finePointer) return;
    var tilted = null;
    document.addEventListener('mousemove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.gcard') : null;
      if (card !== tilted && tilted) { tilted.style.transform = ''; tilted.classList.remove('tilting'); tilted = null; }
      if (!card) return;
      tilted = card; card.classList.add('tilting');
      var r = card.getBoundingClientRect();
      // EDYCJA: mnożnik 5 = zakres wychylenia 5° (±2,5° od środka); perspektywa 900 px, uniesienie 6 px.
      var rx = (0.5 - (e.clientY - r.top) / r.height) * 5, ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
      card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
    }, { passive: true });
  }

  // ---------- reveal ----------
  function initReveal() {
    var els = document.querySelectorAll('.reveal:not(.in)');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); el.classList.add('is-settled'); }); return; }
    var i = 0;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        obs.unobserve(el);
        // Jak w app.js: po animacji (800 ms + opóźnienie kaskady) zdejmujemy inline
        // transition-delay i nadajemy is-settled, żeby CSS oddał kartom szybkie
        // przejście transformu — inaczej tilt 3D goni kursor z 800 ms bezwładności.
        // UWAGA: 900 ms musi przekraczać przejście .reveal w styles.css (0,8 s) — zmieniaj razem.
        setTimeout(function () { el.style.transitionDelay = ''; el.classList.add('is-settled'); }, 900 + (parseInt(el.style.transitionDelay, 10) || 0));
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    // EDYCJA: kaskada wjazdu — 60 ms na kolejny element .reveal, najwyżej 540 ms;
    // moment wjazdu ustala rootMargin obserwatora wyżej.
    els.forEach(function (el) { el.style.transitionDelay = (Math.min(i++, 9) * 60) + 'ms'; obs.observe(el); });
  }

  // ---------- lightbox: stanowiska (wiele ujęć) oraz mapy ----------
  // Model ujęcia: { src, title, sub, url } — wspólny dla zdjęć stanowisk i map.
  function stationShots(it) {
    if (!it.photos.length && SPAL_plan.has(it.code)) {
      return [{ src: MAPS[0].src, isMap: true, title: label(it), sub: it.zone, requirement: it.requirement, url: it.url, selected: it.i }];
    }
    if (!it.photos.length) return [{ src: null, title: label(it), sub: it.zone, requirement: it.requirement, url: it.url }];
    return it.photos.map(function (src, k) {
      return {
        src: src, title: label(it), url: it.url, requirement: it.requirement,
        sub: it.zone + (it.photos.length > 1 ? ' · ujęcie ' + (k + 1) + '/' + it.photos.length : ''),
      };
    });
  }

  function stageHTML(sh, pos, total) {
    var media = sh.src
      ? '<img class="lightbox__img' + (sh.isMap ? ' lightbox__img--map' : '') + '" src="' + esc(sh.src) + '" alt="' + esc(sh.title) + '" />'
      : '<div class="lightbox__img lightbox__img--ph" role="img" aria-label="Zdjęcie w przygotowaniu">' + icon('pin', 64) + '</div>';
    var book = sh.url
      ? '<a class="lightbox__book" href="' + esc(sh.url) + '" target="_blank" rel="noopener noreferrer" ' +
           'aria-label="' + esc('Rezerwuj: ' + sh.title + NEW_TAB) + '">' +
          icon('cal', 16) + '<span>Rezerwuj to stanowisko</span></a>'
      : '';
    return '<div class="lightbox__media">' + media + '</div>' +
      '<div class="lightbox__meta">' +
        '<p class="lightbox__species">' + esc(sh.sub || '') + '</p>' +
        // Tytuł to tu zawsze tekst („Stanowisko 9a", „Mapa twardości dna"), a nie
        // waga jak w galerii — stąd mniejszy wariant --map (ten sam co przy mapach na
        // stronie głównej). Pełny rozmiar łamał nazwę na 2–3 wiersze w panelu 340 px.
        '<p class="lightbox__weight lightbox__weight--map">' + esc(sh.title) + '</p>' +
        '<p class="lightbox__requirement"' + (sh.requirement ? '' : ' hidden') + '>' + esc(sh.requirement) + '</p>' +
        book +
        '<p class="lightbox__counter"><b>' + (pos + 1) + '</b> / ' + total + '</p>' +
      '</div>';
  }

  // Mechanika nakładki siedzi w lightbox.js; tutaj zostaje budowanie sceny,
  // bo tylko ta podstrona ma w panelu przycisk „Rezerwuj to stanowisko".
  var lightbox = null;
  var lbShots = [];

  function initLightbox() {
    // UWAGA: SPAL_Lightbox pochodzi z lightbox.js — w stanowiska.html musi być wczytany wcześniej.
    lightbox = SPAL_Lightbox.create({
      count: function () { return lbShots.length; },
      item: function (i) { return lbShots[i] || null; },
      render: function (stage, sh, pos, total) {
        stage.innerHTML = stageHTML(sh, pos, total);
        if (sh.src === MAPS[0].src && items.length) {
          var mark = SPAL_plan.mount(stage.querySelector('.lightbox__media'), items, sh.selected, function (i) {
            var it = items[i], meta = stage.querySelector('.lightbox__meta');
            mark(i);
            meta.querySelector('.lightbox__weight').textContent = label(it);
            var note = meta.querySelector('.lightbox__requirement');
            note.textContent = it.requirement || '';
            note.hidden = !it.requirement;
            meta.querySelector('.lightbox__species').textContent = it.zone + ' · ' + (it.pax === 1 ? '1 osoba' : '2 osoby');
            var book = meta.querySelector('.lightbox__book');
            if (!book) {
              book = document.createElement('a');
              book.className = 'lightbox__book';
              book.target = '_blank';
              book.rel = 'noopener noreferrer';
              meta.insertBefore(book, meta.querySelector('.lightbox__counter'));
            }
            book.href = it.url;
            book.textContent = 'Sprawdź terminy';
            book.setAttribute('aria-label', 'Sprawdź terminy, ' + label(it) + NEW_TAB);
          });
        }
      },
      src: function (sh) { return sh && sh.src; },
      // Całe <main id="tresc"> zamiast listy sekcji: obejmuje też sekcję CTA
      // rezerwacji i każdą przyszłą sekcję, a nie rusza aria-hidden dekoracji
      // w środku (.wave-top). Nakładka #galLightbox leży POZA <main>.
      bg: ['.skip-link', '#nav', '#tresc', '.footer'],
      // Lista z serwera przyszła przy otwartej nakładce — karty przebudowujemy dopiero teraz.
      // setTimeout: lightbox.js oddaje fokus karcie dopiero po onClose, a rebuild() go przenosi.
      onClose: function () {
        if (pendingNext) setTimeout(function () { if (pendingNext) applyItems(pendingNext); }, 0);
      },
    });
  }
  function openLightbox(shots, pos, trigger) {
    if (!shots || !shots.length || !lightbox) return;   // nie mutuj stanu, gdy nic się nie otworzy
    lbShots = shots;
    lightbox.open(pos, trigger);
  }

  // ---------- mapy łowiska ----------
  // w/h = natywne wymiary pliku: atrybuty width/height rezerwują miejsce, zanim
  // leniwie ładowana mapa dotrze (bez nich ramka ma 0 px wysokości i sekcja skacze).
  // TE SAME TRZY MAPY stoją jako statyczny markup w stanowiska.html (#mapGrid) —
  // dla wyszukiwarek i przeglądarek bez JS. Zmiana pliku, tytułu lub opisu tutaj
  // = ta sama zmiana tam. Ten skrypt i tak przebudowuje siatkę i dopisuje obsługę
  // klawiatury (role="button", tabindex), której statyczny markup celowo nie ma.
  // UWAGA: te same mapy (pliki, wymiary) stoją też w index.html (#homeMaps) — zmieniaj razem.
  var MAPS = [
    { src: 'Img/Mapy/mapa-stanowisk-v2.webp',    w: 1588, h: 2560, title: 'Mapa łowiska',       sub: 'Wybierz numer stanowiska na planie' },
    { src: 'Img/Mapy/mapa-glebokosci.webp',    w: 1222, h: 1291, title: 'Mapa głębokości',    sub: 'Sprawdź, jak głęboko jest przy stanowisku' },
    { src: 'Img/Mapy/mapa-twardosci-dna.webp', w: 1129, h: 1291, title: 'Mapa twardości dna', sub: 'Zobacz, gdzie jest muł, a gdzie twarde dno' },
  ];

  function buildMaps() {
    var wrap = $('#mapGrid'); if (!wrap) return;
    wrap.innerHTML = MAPS.map(function (m, i) {
      return '<figure class="mapcard reveal" data-map="' + i + '" tabindex="0" role="button" ' +
        'aria-label="' + esc('Powiększ: ' + m.title) + '">' +
        '<div class="mapcard__frame"><img class="mapcard__img" src="' + esc(m.src) + '" width="' + m.w + '" height="' + m.h + '" alt="' + esc(m.title + ' | Łowisko Spalona') + '" loading="lazy" decoding="async" /></div>' +
        '<figcaption class="mapcard__cap"><b>' + esc(m.title) + '</b><span>' + esc(m.sub) + '</span></figcaption>' +
        '</figure>';
    }).join('');
    // isMap: mapy skalujemy w nakładce inaczej niż fotografie — patrz .lightbox__img--map
    var shots = MAPS.map(function (m) { return { src: m.src, title: m.title, sub: m.sub, url: null, isMap: true }; });
    wrap.addEventListener('click', function (e) {
      var f = e.target.closest('.mapcard'); if (!f) return;
      openLightbox(shots, +f.getAttribute('data-map'), f);
    });
    wrap.addEventListener('keydown', function (e) {
      var f = e.target.closest('.mapcard'); if (!f) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(shots, +f.getAttribute('data-map'), f); }
    });
  }

  // ---------- zdarzenia siatki ----------
  function bind() {
    var grid = $('#stGrid');
    if (grid) {
      // Brak kopii 800 px (Img/Stanowiska/800/) — np. nowe zdjęcie dopisane w data.js
      // bez pomniejszenia. Nieudany kandydat srcset NIE wraca sam do src, więc
      // zdejmujemy srcset i przeglądarka ładuje pełne zdjęcie. 'error' nie bąbelkuje,
      // dlatego słuchamy w fazie przechwytywania (true) na całej siatce.
      grid.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t.tagName === 'IMG' && t.hasAttribute('srcset')) t.removeAttribute('srcset');
      }, true);
      grid.addEventListener('click', function (e) {
        var frame = e.target.closest('.gcard__frame'); if (!frame) return;   // przycisk „Rezerwuj" jest poza ramką
        var card = frame.closest('.gcard'); if (card) openCardLightbox(card);
      });
      grid.addEventListener('keydown', function (e) {
        var frame = e.target.closest('.gcard__frame'); if (!frame) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          var card = frame.closest('.gcard'); if (card) openCardLightbox(card);
        }
      });
    }
    $('#stZones').addEventListener('change', filterStations);
    $('#stCapacity').addEventListener('change', filterStations);
    $('#stClear').addEventListener('click', function () {
      $('#stZones').value = $('#stCapacity').value = '';
      filterStations();
      picker($('#stCapacity'));
      picker($('#stZones')).focus({ preventScroll: true });
    });
  }
  function openCardLightbox(card) {
    var it = items[+card.getAttribute('data-i')];
    if (it) openLightbox(stationShots(it), 0, card.querySelector('.gcard__frame') || card);
  }

  // ---------- nawigacja / stopka ----------
  // UWAGA: initNav() ma odpowiedniki w app.js, gallery.js i regulamin.js — zmieniaj we wszystkich.
  function initNav() {
    var nav = $('#nav'), navLinks = $('#navLinks'), navToggle = $('#navToggle');
    if (nav) {
      // EDYCJA: próg przewinięcia (px), od którego pasek dostaje klasę .is-solid (tło i cień).
      var onScroll = function () { nav.classList.toggle('is-solid', window.scrollY > 40); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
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
  function initFooter() {
    var D = content();
    // SPAL_FB_URL (store.js) — jedno źródło adresu dla czterech stron: puste pole
    // w panelu daje link domyślny z data.js, a nie martwe „#". Zapas `D.facebook`
    // (dawne zachowanie) na wypadek store.js starszego niż ten plik — niepełne
    // wgranie przez FTP albo 7-dniowa pamięć podręczna JS (komentarz w .htaccess).
    var fbUrl = window.SPAL_FB_URL ? window.SPAL_FB_URL(D) : D.facebook;
    var fb = $('#fbBtn'); if (fb) { fb.href = safeUrl(fbUrl); fb.innerHTML = icon('fb', 20) + ' Facebook'; }
  }

  // ---------- poprawka kotwicy po renderze ----------
  // Bliźniak fixHashScroll() z app.js. Wejście na stanowiska.html#mapy (karty map
  // na stronie głównej przy Ctrl/środkowym kliknięciu i bez JS, zapisane linki):
  // przeglądarka potrafi przewinąć do #mapy (i narysować stronę), zanim skrypty
  // z końca <body> się wykonają — #stGrid nad celem jest wtedy jeszcze pusty,
  // a karty wstawione przez render() spychają cel o tysiące pikseli. Poprawiamy
  // pozycję raz, po renderze — ale TYLKO gdy gość jeszcze niczego nie ruszył:
  // kogoś, kto już przewija, klika albo pisze, nie szarpiemy.
  var touched = false;
  var TOUCH_EVENTS = ['wheel', 'touchstart', 'mousedown', 'keydown'];
  function onTouched() {
    touched = true;
    TOUCH_EVENTS.forEach(function (t) { window.removeEventListener(t, onTouched, { capture: true }); });
  }
  TOUCH_EVENTS.forEach(function (t) { window.addEventListener(t, onTouched, { capture: true, passive: true }); });

  function fixHashScroll() {
    if (touched || location.hash.length < 2) return;
    // Przeładowanie i „wstecz" przywracają pozycję, na której gość był — tam
    // kotwica z adresu nie jest już jego wyborem.
    try {
      var navEntry = performance.getEntriesByType('navigation')[0];
      if (navEntry && navEntry.type !== 'navigate') return;
    } catch (e) {}
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e2) { return; }
    var target = document.getElementById(id);
    if (!target) return;
    // Skokiem, nie płynnie (html ma scroll-behavior: smooth): to poprawka pozycji,
    // nie nawigacja. Płynny scrollIntoView() przejeżdżał z animacją przez tysiące
    // pikseli świeżych kart — na telefonie po 1,2 s strona była jeszcze w drodze.
    // Nie { behavior: 'instant' }: ta wartość doszła do specyfikacji późno, a nieznana
    // wartość w opcjach kończy się w przeglądarce wyjątkiem, nie cichym pominięciem.
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    target.scrollIntoView();
    root.style.scrollBehavior = prev;
  }

  // ---------- liczby w tekstach i JSON-LD ----------
  // Lead (#stLead) i <title> w HTML-u opisują listę wbudowaną; jej liczby stoją też w atrybutach
  // data-st-n / data-st-z. Inne liczby na liście z panelu → zdanie z SPAL_stationCopy (store.js);
  // te same → tekst z HTML-u (przywracany, gdy lista wróciła do tamtych liczb).
  var leadEl = $('#stLead'), leadStatic = leadEl ? leadEl.textContent : '', titleStatic = document.title;
  var ldEl = $('#stLd'), ldStatic = ldEl ? ldEl.textContent : '';
  function attrNum(el, a) { return el ? parseInt(el.getAttribute(a), 10) : NaN; }
  function syncTexts() {
    if (!leadEl || !window.SPAL_stationCopy) return;
    var sn = attrNum(leadEl, 'data-st-n'), sz = attrNum(leadEl, 'data-st-z');
    if (isNaN(sn) || isNaN(sz)) return;
    var n = items.length, z = zonesOf(items).length, same = n === sn && z === sz;
    var lead = same ? leadStatic : window.SPAL_stationCopy(n, z, 'lead');
    var title = same ? titleStatic : (n ? titleStatic.replace(/\d+ miejsc\S*, \d+ stref\S*/, window.SPAL_stationCopy(n, z, 'short'))
                                        : titleStatic.replace(/\s*\|\s*\d+ miejsc.*$/, ''));
    if (leadEl.textContent !== lead) leadEl.textContent = lead;
    if (document.title !== title) document.title = title;
  }
  // JSON-LD (#stLd) z HTML-u opisuje listę wbudowaną — dla robotów bez JS. Gdy lista z panelu
  // jest inna, piszemy w stronie jej odpowiednik; przy liście wbudowanej wraca tekst z HTML-u.
  function ldKey(list) { return JSON.stringify(list.map(function (it) { return [it.code, it.zone, it.pax, it.url, it.photos[0] || '']; })); }
  function syncJsonLd() {
    if (!ldEl || !window.SPAL_stations) return;
    if (ldKey(items) === ldKey(toItems({}))) { if (ldEl.textContent !== ldStatic) ldEl.textContent = ldStatic; return; }
    var data; try { data = JSON.parse(ldStatic); } catch (e) { return; }
    var canon = ($('link[rel="canonical"]') || {}).href || location.href;
    var first = data.itemListElement && data.itemListElement[0] && data.itemListElement[0].item;
    var cip = (first && first.containedInPlace) || { '@id': new URL('./#lowisko', canon).href };
    data.itemListElement = items.map(function (it, k) {
      var name = /^stanowisk/i.test(it.code) ? it.code : 'Stanowisko ' + it.code;
      var place = { '@type': 'Place', name: name, description: name + ' w strefie „' + it.zone + '”, ' + (it.pax > 1 ? 'dwuosobowe' : 'jednoosobowe') + '.', url: it.url };
      if (it.photos[0] && !/^data:/i.test(it.photos[0])) place.image = new URL(it.photos[0], canon).href;
      place.containedInPlace = cip;
      return { '@type': 'ListItem', position: k + 1, item: place };
    });
    data.numberOfItems = data.itemListElement.length;
    // '<' jako \u003c: „</script>” w oznaczeniu nie zamknie bloku w zapisanej kopii strony (JSON zostaje ten sam).
    var txt = '\n' + JSON.stringify(data, null, 2).replace(/</g, '\\u003c') + '\n';
    if (ldEl.textContent !== txt) ldEl.textContent = txt;
  }

  // ---------- start ----------
  function render() {
    // Odsyłacze „Aktualności" (nagłówek i stopka) prowadzą do sekcji na stronie
    // głównej, którą app.js chowa, gdy w panelu nie został żaden wpis — bez tego
    // gość lądowałby na górze strony głównej (WCAG 2.4.4). Na początku render():
    // wyjątek w dalszej części (np. brak lightbox.js) nie może tego zatrzymać.
    // Warunek, bo store.js starszy niż ten plik (patrz initFooter) nie ma tej
    // funkcji — wtedy odsyłacze zostają widoczne, jak dotąd.
    if (window.SPAL_toggleNewsLinks) window.SPAL_toggleNewsLinks(content());
    normalize();
    buildZoneBar();
    buildCards();
    buildMaps();
    initReveal();
    initTilt();
    initLightbox();
    initFooter();
    bind();
    syncTexts();
    syncJsonLd();
    fixHashScroll();   // na końcu: karty i mapy już stoją, więc wysokości są ostateczne
  }

  // ---------- odświeżenie po spóźnionej odpowiedzi api.php ----------
  // render() biegnie raz — po odpowiedzi serwera albo po WAIT_MS (start niżej) na danych
  // lokalnych (getContent: pamięć przeglądarki albo data.js). Spóźniona odpowiedź poprawia
  // tutaj stopkę, odsyłacze „Aktualności” i listę stanowisk.
  // NIGDY drugi render(): bind(), buildMaps() i initLightbox() podpinają słuchacze,
  // więc po drugim wywołaniu jedno kliknięcie otwierałoby nakładkę dwa razy.
  // Ta sama lista (kody, strefy, pax, linki) — podmieniamy tylko WNĘTRZE kart, których
  // zdjęcia się zmieniły: sam <figure> zostaje, a z nim stan animacji wjazdu (.in),
  // filtr strefy (hidden) i delegowane słuchacze siatki. Inna lista — rebuild().
  function photoKey(it) { return it.photos.join('|'); }
  function sig(list) { return JSON.stringify(list.map(function (it) { return [it.code, it.zone, it.pax, it.url]; })); }
  var pendingNext = null;   // lista, która czeka na zamknięcie nakładki
  function refresh() {
    initFooter();
    if (window.SPAL_toggleNewsLinks) window.SPAL_toggleNewsLinks(content());
    var next = toItems(content());
    if (lightbox && lightbox.isOpen()) { pendingNext = next; return; }   // karty dopiero po zamknięciu nakładki
    applyItems(next);
  }
  function applyItems(next) {
    pendingNext = null;
    var old = items;
    items = next;
    if (sig(next) === sig(old) && cards.length === old.length) {
      next.forEach(function (it, i) {
        var card = cards[i];
        if (!card || photoKey(it) === photoKey(old[i])) return;
        // Fokus klawiatury w podmienianej karcie (odpowiedź przyszła, gdy gość już
        // przechodził Tabem po kartach) wraca na ten sam element nowego wnętrza —
        // inaczej spadłby na <body> i Tab zaczynałby od początku strony.
        var a = document.activeElement;
        var sel = (a && card.contains(a)) ? (a.classList.contains('scard__book') ? '.scard__book' : a.classList.contains('scard__map') ? '.scard__map' : '.gcard__frame') : '';
        card.innerHTML = cardHTML(it);
        if (sel) { var f = card.querySelector(sel); if (f) f.focus(); }
      });
    } else rebuild(old);
    syncTexts();
    syncJsonLd();
  }
  // Pasek stref i karty od nowa. Słuchacze siatki są delegowane (bind()), więc zostają.
  // Nowe karty stają od razu, bez animacji wjazdu, a fokus z siatki wraca na ten sam element
  // karty o tym samym oznaczeniu (albo na aktywny przycisk strefy, gdy takiej karty już nie ma).
  function rebuild(old) {
    var a = document.activeElement, grid = $('#stGrid'), bar = picker($('#stZones'));
    var code = null, sel = '', inBar = false;
    if (a && grid && grid.contains(a)) {
      var fig = a.closest('.gcard'), was = fig ? old[+fig.getAttribute('data-i')] : null;
      if (was) { code = was.code; sel = a.classList.contains('scard__book') ? '.scard__book' : a.classList.contains('scard__map') ? '.scard__map' : '.gcard__frame'; }
    } else if (a && bar && bar.contains(a)) inBar = true;
    if (state.zone && zonesOf(items).indexOf(state.zone) < 0) state.zone = '';
    buildZoneBar();
    buildCards();
    cards.forEach(function (c) { c.classList.add('in', 'is-settled'); });
    var target = null;
    if (code !== null) items.forEach(function (it, i) { if (!target && it.code === code && !cards[i].hidden) target = cards[i].querySelector(sel); });
    if (!target && (code !== null || inBar) && bar) target = bar;
    if (target) target.focus();
    fixHashScroll();
  }

  // Od razu, bez czekania na api.php: menu działa na statycznym markupie nagłówka
  // (jak w app.js i regulamin.js). Wcześniej initNav() siedział w render(), więc
  // przy wolnym lub zawieszonym api.php menu na telefonie było martwe. Tylko TU —
  // drugie wywołanie w render() podpięłoby przełącznik dwa razy i kliknięcie
  // otwierałoby i od razu zamykało menu.
  initNav();
  // Rok w stopce nie zależy od treści — nie czeka na serwer. W HTML-u stoi rok
  // wpisany na stałe (dla gości i robotów bez JS); tutaj go tylko aktualizujemy.
  var yearEl = $('#year'); if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Karty czekają na treść z serwera najwyżej WAIT_MS: lista stanowisk przychodzi z panelu
  // (content.json), więc bez czekania gość widziałby najpierw listę wbudowaną z data.js,
  // a po chwili inną (karty znikające albo zmieniające kolejność pod palcem). Dawniej
  // render() czekał bez limitu: przy wolnym api.php siatka stała pusta (zmierzone: 3 s
  // opóźnienia = karty po 3,3 s), przy zawieszonym — na zawsze; teraz po WAIT_MS karty
  // rysują się z danych lokalnych, a spóźnioną odpowiedź wnosi refresh(). Pusta siatka
  // ma w tym czasie rezerwę wysokości w styles.css (#stGrid:empty, tylko przy włączonym
  // JS) — bez niej trzy mapy spod siatki (loading="lazy") wpadały od razu w zasięg
  // ładowania (ok. 200–280 KB, których nikt jeszcze nie oglądał), a po wstawieniu kart
  // sekcja #mapy skakała w dół.
  // try/catch jak w showSite() w app.js: wyjątek w render() (np. brak lightbox.js)
  // zostawia już zbudowane karty, a spóźniona odpowiedź i tak trafi do refresh().
  // loadContent() sam nie odrzuca (przy braku backendu schodzi do localStorage/SITE);
  // drugi argument then tylko pilnuje, żeby start przebiegł w każdym razie.
  // EDYCJA: najdłużej tyle ms karty czekają na treść z serwera — potem rysują się z danych lokalnych.
  var WAIT_MS = 1500, started = false, waitT = 0;
  function start() {
    if (started) return;
    started = true; clearTimeout(waitT);
    try { render(); } catch (e) { if (window.console) console.error(e); }
  }
  function arrived() { if (!started) start(); else refresh(); }
  if (window.loadContent) { waitT = setTimeout(start, WAIT_MS); loadContent().then(arrived, arrived); } else start();
})();
