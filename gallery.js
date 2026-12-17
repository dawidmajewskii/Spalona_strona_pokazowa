// === Łowisko Spalona — Galeria połowów ===
// Osobna podstrona (galeria.html). Renderuje siatkę pionowych zdjęć z podpisem
// (gatunek, waga, data, łowca), filtr gatunków, sortowanie (najnowsze / największe),
// pieczęć „Big Fish" na najcięższej rybie w bieżącym filtrze, tilt 3D, animację FLIP
// i lightbox.
// Słowa „rekord" strona celowo tu nie używa: galeria to połowy dodane w panelu
// (za zgodą łowców), a nie pełna ewidencja łowiska — pierwszy dodany połów nie może
// ogłaszać się rekordem łowiska.
(function () {
  'use strict';

  // Ustalane raz przy starcie: reduce wyłącza animacje (FLIP, tilt, reveal, odliczanie w hero);
  // finePointer ogranicza tilt do precyzyjnego wskaźnika (mysz, gładzik).
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;

  // ---------- helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  // UWAGA: przepuszcza http(s):, mailto:, tel: i adresy względne; resztę (też „//…”) zamienia na „#”.
  // Kopie w app.js, stanowiska.js i regulamin.js (w admin.js odrzut daje '', nie '#') — zmieniaj razem.
  function safeUrl(u) { u = String(u == null ? '' : u).replace(/[\x00-\x1f\x7f]/g, '').trim(); if (!u) return '#'; if (/^[\/\\]{2}/.test(u)) return '#'; if (/^(https?:|mailto:|tel:)/i.test(u)) return u; if (/^[a-z][a-z0-9+.\-]*:/i.test(u)) return '#'; return u; }
  // Bieżąca treść: getContent() ze store.js (content.json / pamięć przeglądarki), awaryjnie SITE z data.js.
  function content() { return (typeof getContent === 'function') ? getContent() : (typeof SITE !== 'undefined' ? SITE : {}); }

  // ikony (galeria ma własny zestaw — app.js nie jest tu ładowany)
  var ICONS = {
    fish: '<path d="M15 7c3.1 0 6 2.2 7 5-1.1 2.8-3.9 5-7 5-4.6 0-8.7-2.2-11-5l-2 3V9l2 3C6.3 9.2 10.4 7 15 7Z"/><circle cx="16.6" cy="10.6" r=".9" fill="currentColor" stroke="none"/>',
    user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>',
  };
  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  var MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  function fmtWeight(w) {
    var n = Number(w);
    if (!isFinite(n) || n <= 0) return '—';
    n = Math.round(n * 10) / 10;
    return (n % 1 === 0) ? String(n) : n.toFixed(1).replace('.', ',');
  }
  function parseDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return m ? { y: +m[1], mo: +m[2], d: +m[3], key: m[1] + m[2] + m[3] } : null;
  }
  function fmtDateShort(iso) { var p = parseDate(iso); return p ? (String(p.d).padStart(2, '0') + '.' + String(p.mo).padStart(2, '0') + '.' + p.y) : ''; }
  function fmtDateLong(iso) { var p = parseDate(iso); return p ? (p.d + ' ' + MONTHS[p.mo - 1] + ' ' + p.y) : ''; }
  function plural(n, one, few, many) {
    var d = n % 10, dd = n % 100;
    if (n === 1) return one;
    return (d >= 2 && d <= 4 && (dd < 10 || dd >= 20)) ? few : many;
  }

  // ---------- dane ----------
  // EDYCJA: gatunki zmieniaj w data.js (SPAL_SPECIES); ta lista to tylko zapas — trzymaj ją zgodną.
  // „Karp” obejmuje też „Karp pełnołuski” — ta reguła jest wpisana na sztywno w matchesSpecies().
  var SPECIES = (window.SPAL_SPECIES || ['Karp', 'Karp pełnołuski', 'Amur']);
  // podpisy liczb w hero (initHeroMeta); gatunek spoza słownika dostaje „najcięższy: …"
  var HEAVIEST_LABEL = { 'Karp': 'najcięższy karp', 'Amur': 'najcięższy amur' };
  var items = [];          // znormalizowane wpisy { img, species, weight, date, angler, station, i }
  var state = { species: 'all', station: 'all', sort: 'new' };
  var cards = [];          // trwałe elementy kart (równolegle do items)
  var view = [];           // indeksy (do items) aktualnie WIDOCZNYCH wpisów w kolejności wyświetlania
  var recordIdx = -1;      // indeks najcięższego wpisu w bieżącym filtrze (pieczęć „Big Fish")

  // Ujednolica wpisy content.gallery (przycięte teksty, waga jako liczba, puste stanowisko = null);
  // bez pola angler łowcę bierze z pola label.
  function normalize() {
    var g = (content().gallery || []);
    items = g.map(function (o, i) {
      o = o || {};
      var st = (o.station != null) ? String(o.station).trim() : '';
      return {
        i: i,
        img: o.img || null,
        species: (o.species != null ? String(o.species).trim() : ''),
        weight: Number(o.weight) || 0,
        date: (o.date != null ? String(o.date).trim() : ''),
        angler: (o.angler != null ? String(o.angler).trim() : (o.label ? String(o.label).trim() : '')),
        station: st !== '' ? st : null,
      };
    });
  }

  // Hierarchia gatunków: filtr „Karp" obejmuje też „Karp pełnołuski";
  // „Karp pełnołuski" pokazuje tylko karpie pełnołuskie.
  function matchesSpecies(itemSp, filter) {
    if (filter === 'all') return true;
    if (filter === 'Karp') return itemSp === 'Karp' || itemSp === 'Karp pełnołuski';
    return itemSp === filter;
  }
  // liczba wpisów danego gatunku; opcjonalnie zawężona do aktywnego filtra stanowisk
  function countBySpecies(sp, stFilter) {
    var sf = (stFilter === undefined) ? 'all' : stFilter;
    return items.filter(function (it) { return matchesSpecies(it.species, sp) && matchesStation(it.station, sf); }).length;
  }
  function speciesList() {
    // chipy = zdefiniowane gatunki, które mają wpisy (trzymamy stały zestaw filtra)
    return SPECIES.filter(function (s) { return countBySpecies(s) > 0; });
  }

  // ---- filtr stanowisk ----
  function matchesStation(itemSt, filter) {
    if (filter === 'all') return true;
    return itemSt != null && String(itemSt) === String(filter);
  }
  // liczba wpisów danego stanowiska; opcjonalnie zawężona do aktywnego filtra gatunków
  function countByStation(st, spFilter) {
    var sf = (spFilter === undefined) ? 'all' : spFilter;
    return items.filter(function (it) { return it.station != null && String(it.station) === String(st) && matchesSpecies(it.species, sf); }).length;
  }
  function stationList() {
    // stanowiska, które mają przynajmniej jeden połów — w kolejności z listy stanowisk (panel,
    // SPAL_stations w store.js; także ukryte — połowy z nich zostają w galerii)
    var set = {};
    items.forEach(function (it) { if (it.station != null) set[it.station] = 1; });
    var codes = window.SPAL_stations
      ? window.SPAL_stations(content(), true).map(function (s) { return s.code; })
      : (window.SPAL_STATION_CODES || []).map(String);
    var known = codes.filter(function (c) { return set[c]; });
    // oznaczenia spoza listy (np. stanowisko usunięte w panelu) trafiają na koniec
    var rest = Object.keys(set).filter(function (c) { return codes.indexOf(c) < 0; }).sort();
    return known.concat(rest);
  }

  function matches(it) {
    return matchesSpecies(it.species, state.species) && matchesStation(it.station, state.station);
  }

  // Indeksy items wg state.sort, malejąco: 'weight' — waga, potem data; 'new' — data, potem waga.
  // Daty porównywane jako tekst RRRR-MM-DD; przy remisie decyduje kolejność wpisów z panelu.
  function sortedIndexes() {
    var idx = items.map(function (_, i) { return i; });
    if (state.sort === 'weight') {
      idx.sort(function (a, b) {
        var d = items[b].weight - items[a].weight;
        if (d) return d;
        var dk = (items[b].date || '').localeCompare(items[a].date || '');
        if (dk) return dk;
        return a - b;
      });
    } else { // 'new'
      idx.sort(function (a, b) {
        var dk = (items[b].date || '').localeCompare(items[a].date || '');
        if (dk) return dk;
        var w = items[b].weight - items[a].weight;
        if (w) return w;
        return a - b;
      });
    }
    return idx;
  }

  // ---------- budowa kart ----------
  // „24,1 kg" albo '' — połów bez wagi (panel pozwala go zapisać, np. samo zdjęcie)
  // nie dostaje „— kg", które na karcie wyglądało jak błąd strony.
  function kgText(it) { return it.weight > 0 ? fmtWeight(it.weight) + ' kg' : ''; }

  function cardHTML(it) {
    var alt = [it.species, kgText(it), it.station ? 'stanowisko ' + it.station : '', it.angler, fmtDateShort(it.date)].filter(Boolean).join(', ');
    var imgSrc = it.img ? safeUrl(it.img) : '';
    if (imgSrc === '#') imgSrc = '';
    var media = imgSrc
      ? '<img class="gcard__img" src="' + esc(imgSrc) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async" />'
      // „Połów bez zdjęcia", a nie „Zdjęcie w przygotowaniu": zdjęcia może nie być
      // celowo (np. łowca nie zgodził się na wizerunek).
      : '<div class="gcard__ph" role="img" aria-label="' + esc('Połów bez zdjęcia' + (alt ? ': ' + alt : '')) + '">' + icon('fish', 40) + '</div>';
    var tags = (it.species || it.station != null)
      ? '<div class="gcard__tags">' +
          (it.species ? '<span class="gcard__species">' + icon('fish', 15) + '<span>' + esc(it.species) + '</span></span>' : '') +
          (it.station != null ? '<span class="gcard__station">' + icon('pin', 14) + '<span>' + esc(/^\d/.test(String(it.station)) ? 'Stan. ' + it.station : it.station) + '</span></span>' : '') +
        '</div>'
      : '';
    var weight = it.weight > 0 ? '<span class="gcard__weight">' + esc(fmtWeight(it.weight)) + '<i>kg</i></span>' : '';
    var meta = '<span class="gcard__metaline">' +
      (it.angler ? '<span class="gcard__angler">' + icon('user', 14) + '<span>' + esc(it.angler) + '</span></span>' : '<span></span>') +
      (it.date ? '<span class="gcard__date">' + icon('cal', 14) + '<span>' + esc(fmtDateShort(it.date)) + '</span></span>' : '') +
      '</span>';
    return '<div class="gcard__frame">' + media +
      '<span class="gcard__scrim" aria-hidden="true"></span>' + tags +
      '<span class="gcard__seal" aria-hidden="true">' + icon('trophy', 15) + '<b>Big Fish</b></span>' +
      // <div>, nie <figcaption>: podpis może być tylko bezpośrednim dzieckiem <figure>,
      // a tu leży w ramce. Nazwę karty i tak niesie aria-label na <figure>.
      // stopka tylko wtedy, gdy ma treść — połów z samym zdjęciem (bez wagi, łowcy
      // i daty) dostawał pusty, ciemny pasek przy dolnej krawędzi zdjęcia
      ((weight || it.angler || it.date) ? '<div class="gcard__foot">' + weight + meta + '</div>' : '') +
      '</div>';
  }

  // Karty powstają RAZ dla wszystkich wpisów; filtr i sortowanie (apply) tylko je przestawiają i ukrywają.
  // UWAGA: atrybut data-i (indeks w items) czyta openCardLightbox().
  function buildCards() {
    var grid = $('#galGrid');
    grid.innerHTML = '';
    cards = items.map(function (it, i) {
      var fig = document.createElement('figure');
      fig.className = 'gcard tilt reveal';
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.setAttribute('data-i', String(i));
      // „łowca: …", nie „złowił …" — forma bez rodzaju, jak etykieta „Łowca" w powiększeniu
      var label = [it.species, kgText(it), it.angler ? 'łowca: ' + it.angler : '', fmtDateShort(it.date)].filter(Boolean).join(', ');
      fig.setAttribute('aria-label', 'Powiększ: ' + label);
      fig.innerHTML = cardHTML(it);
      grid.appendChild(fig);
      return fig;
    });
  }

  // ---------- toolbar: chipy + sort ----------
  function renderChips() {
    var wrap = $('#galSpecies');
    var chips = ['all'].concat(speciesList());
    // liczniki uwzględniają aktywny filtr stanowisk (fasetowo), żeby chip nie obiecywał
    // wyników, których po połączeniu filtrów nie ma
    wrap.innerHTML = chips.map(function (sp) {
      var active = state.species === sp;
      var label = sp === 'all' ? 'Wszystkie' : sp;
      var count = sp === 'all'
        ? items.filter(function (it) { return matchesStation(it.station, state.station); }).length
        : countBySpecies(sp, state.station);
      var empty = !active && sp !== 'all' && count === 0;
      return '<button type="button" class="gal-chip' + (active ? ' is-active' : '') + (empty ? ' is-empty' : '') + '" data-species="' + esc(sp) + '" aria-pressed="' + active + '">' +
        icon('fish', 15) + '<span>' + esc(label) + '</span><b>' + count + '</b></button>';
    }).join('');
  }

  // Filtr stanowisk jako WŁASNA lista rozwijana (listbox) — natywnego <select>
  // nie da się ostylować po rozwinięciu, więc budujemy własny komponent zgodny
  // z wyglądem strony. Liczniki w opcjach uwzględniają filtr gatunków (fasetowo).
  function stationLabel(st) {
    if (st === 'all') return 'Wszystkie stanowiska';
    return /^\d/.test(String(st)) ? 'Stanowisko ' + st : String(st);
  }
  function renderStationFilter() {
    var wrap = $('#galStations'); if (!wrap) return;
    var list = stationList();
    // ukryj cały pasek stanowisk, gdy żaden połów nie ma przypisanego stanowiska
    var group = wrap.closest ? wrap.closest('.gal-toolbar__group') : null;
    if (group) group.hidden = list.length === 0;
    var allCount = items.filter(function (it) { return matchesSpecies(it.species, state.species); }).length;
    // id opcji po pozycji (0 = „Wszystkie”), nie po oznaczeniu: id ze spacją (z „Pod Wyspą”)
    // jest w HTML-u niepoprawne, a wskazuje je aria-activedescendant przycisku.
    function optHTML(val, count, k) {
      var active = String(state.station) === String(val);
      return '<button type="button" role="option" tabindex="-1" class="gal-dd__opt' + (active ? ' is-active' : '') + '"' +
        ' id="galDDopt-' + k + '" data-station="' + esc(val) + '" aria-selected="' + active + '">' +
        '<span class="gal-dd__optlbl">' + esc(stationLabel(val)) + '</span><b class="gal-dd__optcount">' + count + '</b></button>';
    }
    var optsHTML = optHTML('all', allCount, 0);
    list.forEach(function (st, k) { optsHTML += optHTML(st, countByStation(st, state.species), k + 1); });
    wrap.innerHTML =
      '<div class="gal-dd" id="galStationDD">' +
        '<button type="button" class="gal-dd__btn" id="galStationBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="galStationPanel">' +
          icon('pin', 15) + '<span class="gal-dd__val">' + esc(stationLabel(state.station)) + '</span>' +
          '<svg class="gal-dd__chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
        '</button>' +
        '<div class="gal-dd__panel" id="galStationPanel" role="listbox" aria-label="Filtr stanowisk" hidden>' + optsHTML + '</div>' +
      '</div>';
  }

  // ---------- sterowanie listą rozwijaną stanowisk ----------
  // Elementy szukane przy każdym wywołaniu, bo renderStationFilter() podmienia cały markup listy.
  function ddEls() {
    var root = $('#galStations');
    return {
      dd: root && root.querySelector('.gal-dd'),
      btn: root && root.querySelector('.gal-dd__btn'),
      panel: root && root.querySelector('.gal-dd__panel'),
      opts: root ? [].slice.call(root.querySelectorAll('.gal-dd__opt')) : [],
    };
  }
  // Podświetlenie opcji z klawiatury: focus zostaje na przycisku, opcję wskazuje aria-activedescendant.
  function ddHighlight(opt) {
    var e = ddEls();
    e.opts.forEach(function (o) { o.classList.toggle('is-highlight', o === opt); });
    if (opt) { if (opt.scrollIntoView) opt.scrollIntoView({ block: 'nearest' }); if (e.btn) e.btn.setAttribute('aria-activedescendant', opt.id || ''); }
    else if (e.btn) e.btn.removeAttribute('aria-activedescendant');
  }
  function ddOpen() {
    var e = ddEls(); if (!e.dd || e.dd.classList.contains('is-open')) return;
    e.dd.classList.add('is-open');
    e.btn.setAttribute('aria-expanded', 'true');
    e.panel.hidden = false;
    ddHighlight(e.panel.querySelector('.gal-dd__opt.is-active') || e.opts[0]);
  }
  function ddClose(focusBtn) {
    var e = ddEls(); if (!e.dd || !e.dd.classList.contains('is-open')) return;
    e.dd.classList.remove('is-open');
    e.btn.setAttribute('aria-expanded', 'false');
    e.panel.hidden = true;
    ddHighlight(null);
    if (focusBtn && e.btn) e.btn.focus();
  }
  function ddMove(dir) {
    var e = ddEls(); if (!e.opts.length) return;
    var cur = e.dd.querySelector('.gal-dd__opt.is-highlight');
    var i = cur ? e.opts.indexOf(cur) : -1;
    ddHighlight(e.opts[(i + dir + e.opts.length) % e.opts.length]);
  }
  function ddSelect(st) {
    if (String(st) !== String(state.station)) {
      state.station = st;
      var e = ddEls();
      if (e.btn) { var v = e.btn.querySelector('.gal-dd__val'); if (v) v.textContent = stationLabel(st); }
      e.opts.forEach(function (o) {
        var on = o.getAttribute('data-station') === String(st);
        o.classList.toggle('is-active', on); o.setAttribute('aria-selected', String(on));
      });
      renderChips();   // odśwież liczniki gatunków pod nowy filtr stanowiska
      apply(true);
    }
    ddClose(true);
  }

  // EDYCJA: etykiety przycisków sortowania; nowa wartość data-sort wymaga gałęzi w sortedIndexes().
  function renderSort() {
    var wrap = $('#galSort');
    wrap.innerHTML =
      '<div class="gal-seg" data-sort="' + state.sort + '">' +
        '<button type="button" class="gal-seg__btn" data-sort="new" aria-pressed="' + (state.sort === 'new') + '">Od najnowszych</button>' +
        '<button type="button" class="gal-seg__btn" data-sort="weight" aria-pressed="' + (state.sort === 'weight') + '">Największe</button>' +
        '<span class="gal-seg__pill" aria-hidden="true"></span>' +
      '</div>';
    positionPill();
  }

  // Przesuwa pigułkę pod aktywny przycisk sortowania (mierzy jego szerokość i położenie)
  // i ustawia aria-pressed; wołana też przy zmianie rozmiaru okna (bind).
  function positionPill() {
    var seg = $('#galSort .gal-seg'); if (!seg) return;
    var active = seg.querySelector('.gal-seg__btn[data-sort="' + state.sort + '"]');
    var pill = seg.querySelector('.gal-seg__pill');
    if (!active || !pill) return;
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
    seg.querySelectorAll('.gal-seg__btn').forEach(function (b) {
      var on = b.getAttribute('data-sort') === state.sort;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  // ---------- render / FLIP ----------
  function computeRecord(visibleIdx) {
    recordIdx = -1;
    // „Big Fish" (najcięższy) spośród jednego połowu nic nie mówi — pieczęć dopiero od dwóch
    // połowów Z WAGĄ (połów bez wagi nie jest z czym porównać).
    var weighed = visibleIdx.filter(function (i) { return items[i].weight > 0; });
    if (weighed.length < 2) return;
    var best = 0;
    weighed.forEach(function (i) {
      if (items[i].weight > best) { best = items[i].weight; recordIdx = i; }
    });
  }

  // Odświeża siatkę wg bieżących filtrów i sortu: kolejność, widoczność, pieczęć, licznik,
  // stan pusty i view[] dla lightboxa. animate — przestawienie kart animacją FLIP.
  function apply(animate) {
    var grid = $('#galGrid');
    var order = sortedIndexes();
    var visibleIdx = order.filter(function (i) { return matches(items[i]); });
    computeRecord(visibleIdx);

    // FIRST — pozycje aktualnie widocznych kart (przed mutacją)
    var doFlip = animate && !reduce;
    var first = {};
    if (doFlip) {
      cards.forEach(function (c, i) { if (!c.classList.contains('is-hidden')) first[i] = c.getBoundingClientRect(); });
    }

    var wasVisible = {};
    cards.forEach(function (c, i) { wasVisible[i] = !c.classList.contains('is-hidden'); });

    // MUTACJA — kolejność wg sortu + widoczność wg filtra + pieczęć „Big Fish"
    order.forEach(function (i) { grid.appendChild(cards[i]); });
    cards.forEach(function (c, i) {
      var vis = matches(items[i]);
      // ukrywana karta w trakcie FLIP — wyczyść inline styl, by nie „zamroziło"
      // tiltu (transitioncancel nie odpali handlera clear)
      if (!vis && (c.style.transform || c.style.transition)) { c.style.transition = ''; c.style.transform = ''; }
      c.classList.toggle('is-hidden', !vis);
      c.classList.toggle('gcard--record', i === recordIdx);
    });

    // LAST + INVERT + PLAY
    if (doFlip) {
      var entering = [];
      cards.forEach(function (c, i) {
        var visNow = !c.classList.contains('is-hidden');
        if (!visNow) return;
        if (first[i]) {
          var last = c.getBoundingClientRect();
          var dx = first[i].left - last.left, dy = first[i].top - last.top;
          if (dx || dy) {
            c.style.transition = 'none';
            c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          }
        } else if (!wasVisible[i]) {
          entering.push(c);
          c.classList.add('is-entering');
        }
      });
      // wymuś reflow, potem zagraj
      void grid.offsetWidth;
      cards.forEach(function (c) {
        if (c.classList.contains('is-hidden')) return;
        if (c.style.transform) {
          // EDYCJA: czas przesuwania kart (FLIP); krzywa --ease z :root w styles.css.
          c.style.transition = 'transform .5s var(--ease)';
          c.style.transform = '';
          var clear = function (e) {
            // ignoruj bąblujące zdarzenia z dzieci (np. zoom .gcard__img) i inne właściwości
            if (e && (e.target !== c || e.propertyName !== 'transform')) return;
            c.style.transition = '';
            c.removeEventListener('transitionend', clear);
            c.removeEventListener('transitioncancel', clear);
          };
          c.addEventListener('transitionend', clear);
          c.addEventListener('transitioncancel', clear);
        }
      });
      // Dwie klatki: przeglądarka musi najpierw narysować stan .is-entering (styles.css),
      // inaczej przejście wejścia karty nie ruszy.
      entering.forEach(function (c) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove('is-entering'); }); });
      });
    }

    // widok dla lightboxa (tylko widoczne, w kolejności)
    // Uwaga: scena otwartej nakładki NIE jest tu odświeżana. Dziś rozjazd jest
    // niemożliwy, bo toolbar leży pod inertem i pod nakładką (z-index 120), ale
    // gdyby filtr dało się zmienić przy otwartym lightboxie — furtką jest lightbox.render().
    view = visibleIdx.slice();

    // licznik + stan pusty
    var count = $('#galCount');
    if (count) {
      var n = visibleIdx.length;
      var word = plural(n, 'połów', 'połowy', 'połowów');
      var parts = [n + ' ' + word];
      if (state.species !== 'all') parts.push(state.species);
      if (state.station !== 'all') parts.push(/^\d/.test(String(state.station)) ? 'stanowisko ' + state.station : String(state.station));
      count.textContent = parts.join(' · ');
    }
    var empty = $('#galEmpty'); if (empty) empty.hidden = visibleIdx.length > 0;
    $('#galGrid').style.display = visibleIdx.length ? '' : 'none';

    // Galeria w ogóle bez wpisów (np. przed pierwszymi zdjęciami z panelu): pasek
    // filtrów, licznik „0 połowów" i przycisk „Pokaż wszystkie" nie mają wtedy
    // czego filtrować ani resetować — chowamy je (w galeria.html mają [hidden]
    // od startu, tu dostają go w obie strony), komunikat stanu pustego mówi
    // o galerii, a nie o filtrach, a #galEmptyCta daje gościowi następny krok.
    // [hidden] ma w CSS !important, więc wygrywa z display:flex paska.
    var none = !items.length;
    var tb = $('#galToolbar'); if (tb) tb.hidden = none;
    if (count) count.hidden = none;
    // Pusta galeria z serwera to co innego niż treść awaryjna: gdy api.php nie
    // odpowiedział w 6 s albo zwrócił błąd, store.js schodzi do data.js (pusta
    // galeria), choć na serwerze połowy mogą być — wtedy nie mówimy „nie ma zdjęć".
    // Bez contentSource (store.js starszy niż ten plik) — komunikat o braku zdjęć.
    var failed = none && typeof window.contentSource === 'function' && window.contentSource() !== 'server';
    // EDYCJA: teksty komunikatu stanu pustego (akapit w #galEmpty w galeria.html).
    var ep = empty && empty.querySelector('p');
    if (ep) {
      ep.textContent = !none ? 'Brak połowów dla wybranych filtrów.'
        : failed ? 'Nie udało się wczytać galerii. Spróbuj odświeżyć stronę za chwilę.'
        : 'Nie ma tu jeszcze zdjęć połowów.';
    }
    var rb = $('#galReset'); if (rb) rb.hidden = none;
    var cta = $('#galEmptyCta'); if (cta) cta.hidden = !none;
  }

  // ---------- tilt 3D (własny, spokojniejszy: 5°) ----------
  function initTilt() {
    if (reduce || !finePointer) return;
    var tilted = null;
    document.addEventListener('mousemove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.gcard') : null;
      if (card !== tilted && tilted) { tilted.style.transform = ''; tilted.classList.remove('tilting'); tilted = null; }
      if (!card || card.classList.contains('is-hidden')) return;
      if (card.style.transition && card.style.transition.indexOf('transform') !== -1) return; // nie koliduj z FLIP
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

  // ---------- lightbox ----------
  function stageHTML(it, pos, total) {
    var isRec = it.i === recordIdx;
    var imgSrc = it.img ? safeUrl(it.img) : '';
    if (imgSrc === '#') imgSrc = '';
    var media = imgSrc
      ? '<img class="lightbox__img" src="' + esc(imgSrc) + '" alt="' + esc([it.species, kgText(it), it.angler].filter(Boolean).join(', ')) + '" />'
      : '<div class="lightbox__img lightbox__img--ph" role="img" aria-label="Połów bez zdjęcia">' + icon('fish', 64) + '</div>';
    // Wstęga jak pieczęć na karcie: najcięższy w bieżącym filtrze (bez gatunku —
    // stoi obok, w opisie).
    var ribbon = isRec ? '<span class="lightbox__ribbon">' + icon('trophy', 15) + ' Big Fish</span>' : '';
    return '<div class="lightbox__media">' + media + ribbon + '</div>' +
      '<div class="lightbox__meta">' +
        (it.species ? '<p class="lightbox__species">' + esc(it.species) + '</p>' : '') +
        (it.weight > 0 ? '<p class="lightbox__weight">' + esc(fmtWeight(it.weight)) + '<i>kg</i></p>' : '') +
        '<dl class="lightbox__facts">' +
          (it.angler ? '<div><dt>' + icon('user', 16) + 'Łowca</dt><dd>' + esc(it.angler) + '</dd></div>' : '') +
          (it.station != null ? '<div><dt>' + icon('pin', 16) + 'Stanowisko</dt><dd>' + esc(it.station) + '</dd></div>' : '') +
          (it.date ? '<div><dt>' + icon('cal', 16) + 'Data połowu</dt><dd>' + esc(fmtDateLong(it.date)) + '</dd></div>' : '') +
        '</dl>' +
        '<p class="lightbox__counter"><b>' + (pos + 1) + '</b> / ' + total + '</p>' +
      '</div>';
  }

  // Mechanika nakładki siedzi w lightbox.js. Tutaj zostaje wyłącznie budowanie
  // sceny (stageHTML powyżej), bo panel galerii — wstęga „Big Fish", waga z <i>kg</i>
  // i lista faktów — jest unikalny dla tej podstrony.
  var lightbox = null;

  function initLightbox() {
    // UWAGA: SPAL_Lightbox pochodzi z lightbox.js — w galeria.html musi być wczytany wcześniej.
    lightbox = SPAL_Lightbox.create({
      // Lista czytana NA ŻYWO z view[]: licznik „n / total", klawisz End i wstęga
      // „Big Fish" mają odpowiadać AKTUALNEMU filtrowi, a nie stanowi z chwili otwarcia.
      count: function () { return view.length; },
      // view[] trzyma indeksy, a indeks 0 jest fałszywy — sprawdzamy != null, nie prawdziwość.
      item: function (i) { var v = view[i]; return v != null ? items[v] : null; },
      render: function (stage, it, pos, total) { stage.innerHTML = stageHTML(it, pos, total); },
      src: function (it) { return it && it.img; },
      // Całe <main id="tresc"> zamiast listy sekcji: obejmuje każdą obecną i przyszłą
      // sekcję strony, a nie rusza aria-hidden dekoracji w środku (.wave-top).
      // Nakładka #galLightbox leży POZA <main>, więc sama nie trafia pod inert.
      bg: ['.skip-link', '#nav', '#tresc', '.footer'],
      // Karuzela hero (hero.js) nie przewija się za nakładką — tak jak na stronie
      // głównej. Bez hero.js SPAL_Hero nie istnieje i nic nie zatrzymujemy.
      onOpen: function () { if (window.SPAL_Hero) window.SPAL_Hero.stop(); },
      onClose: function () { if (window.SPAL_Hero) window.SPAL_Hero.start(); },
    });
  }
  function openLightbox(pos, trigger) { if (lightbox) lightbox.open(pos, trigger); }

  // ---------- zdarzenia toolbara + siatki ----------
  function bind() {
    $('#galSpecies').addEventListener('click', function (e) {
      var b = e.target.closest('.gal-chip'); if (!b) return;
      var sp = b.getAttribute('data-species'); if (sp === state.species) return;
      state.species = sp;
      $('#galSpecies').querySelectorAll('.gal-chip').forEach(function (c) {
        var on = c.getAttribute('data-species') === sp;
        c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on));
      });
      renderStationFilter();   // odśwież liczniki stanowisk pod nowy filtr gatunku
      apply(true);
    });
    var stationsWrap = $('#galStations');
    if (stationsWrap) {
      stationsWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('.gal-dd__btn');
        if (btn) { var dd = stationsWrap.querySelector('.gal-dd'); if (dd && dd.classList.contains('is-open')) ddClose(); else ddOpen(); return; }
        var opt = e.target.closest('.gal-dd__opt');
        if (opt) ddSelect(opt.getAttribute('data-station'));
      });
      stationsWrap.addEventListener('keydown', function (e) {
        var dd = stationsWrap.querySelector('.gal-dd'); if (!dd) return;
        if (!dd.classList.contains('is-open')) {
          if (e.target.closest('.gal-dd__btn') && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ddOpen(); }
          return;
        }
        if (e.key === 'Escape') { e.preventDefault(); ddClose(true); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(-1); }
        else if (e.key === 'Home') { e.preventDefault(); ddHighlight(ddEls().opts[0]); }
        else if (e.key === 'End') { e.preventDefault(); var o = ddEls().opts; ddHighlight(o[o.length - 1]); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var hl = dd.querySelector('.gal-dd__opt.is-highlight'); if (hl) ddSelect(hl.getAttribute('data-station')); }
        else if (e.key === 'Tab') { ddClose(false); }
      });
      // klik poza listą — zamknij
      document.addEventListener('click', function (e) {
        if (!e.target.closest || !e.target.closest('#galStations')) ddClose(false);
      });
    }
    $('#galSort').addEventListener('click', function (e) {
      var b = e.target.closest('.gal-seg__btn'); if (!b) return;
      var s = b.getAttribute('data-sort'); if (s === state.sort) return;
      state.sort = s;
      var seg = $('#galSort .gal-seg'); if (seg) seg.setAttribute('data-sort', s);
      positionPill();
      apply(true);
    });
    var grid = $('#galGrid');
    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.gcard'); if (!card || card.classList.contains('is-hidden')) return;
      openCardLightbox(card);
    });
    grid.addEventListener('keydown', function (e) {
      var card = e.target.closest('.gcard'); if (!card) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCardLightbox(card); }
    });
    var reset = $('#galReset');
    if (reset) reset.addEventListener('click', function () {
      state.species = 'all';
      state.station = 'all';
      renderChips();
      renderStationFilter();
      apply(true);
      // apply() chowa #galEmpty razem z tym przyciskiem — focus spadłby na <body>.
      // Przenosimy go na pierwszy chip („Wszystkie"), czyli na aktywny już filtr.
      var chip = $('#galSpecies .gal-chip'); if (chip) chip.focus();
    });
    window.addEventListener('resize', positionPill, { passive: true });
  }
  function openCardLightbox(card) {
    var pos = view.indexOf(+card.getAttribute('data-i'));
    if (pos >= 0) openLightbox(pos, card);
  }

  // ---------- sticky toolbar (cień po przyklejeniu) ----------
  function initSticky() {
    var toolbar = $('#galToolbar'); if (!toolbar) return;
    var sentinel = document.createElement('span');
    sentinel.className = 'gal-toolbar__sentinel';
    toolbar.parentNode.insertBefore(sentinel, toolbar);
    if (!('IntersectionObserver' in window)) return;
    // UWAGA: -85px = top: 84px paska .gal-toolbar (styles.css) + 1 px znacznika.
    // Po zmianie top w CSS popraw tę wartość, inaczej cień is-stuck pojawi się w złym momencie.
    // Na telefonie i niskim ekranie poziomo pasek nie jest przyklejony — CSS gasi tam is-stuck.
    new IntersectionObserver(function (entries) {
      toolbar.classList.toggle('is-stuck', !entries[0].isIntersecting);
    }, { rootMargin: '-85px 0px 0px 0px', threshold: 1 }).observe(sentinel);
  }

  // ---------- nawigacja (port z app.js) ----------
  // UWAGA: initNav() ma odpowiedniki w app.js, stanowiska.js i regulamin.js — zmieniaj we wszystkich.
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
        // EDYCJA: etykiety przycisku menu; początkowa stoi też przy #navToggle w HTML czterech stron.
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
      // UWAGA: 1120px = próg hamburgera w styles.css (@media max-width: 1120px) — zmieniaj razem.
      var mq = window.matchMedia ? window.matchMedia('(max-width: 1120px)') : null;
      var onMq = function (ev) { if (!ev.matches && isOpen()) setOpen(false); };
      if (mq && mq.addEventListener) mq.addEventListener('change', onMq); else if (mq && mq.addListener) mq.addListener(onMq);
    }
  }

  // ---------- hero: licznik + stopka ----------
  function initHeroMeta() {
    var el = $('#galHeroMeta'); if (!el) return;
    var total = items.length;
    // Pusta galeria: niewidoczna rezerwa (.is-pending) ZOSTAJE, więc nagłówek stoi tam,
    // gdzie gość zobaczył go przy pierwszym rysowaniu. Dawniej chowaliśmy blok i po
    // odpowiedzi api.php nagłówek zjeżdżał o ok. 100 px na telefonie (przesunięcie LCP,
    // CLS do 0,15) przy każdej wizycie, aż do pierwszego połowu. Tak samo wygląda strona bez JS.
    if (!total) return;
    // kafelki: liczba połowów + waga najcięższej ryby gatunku. „Najcięższy karp"
    // obejmuje pełnołuskie (matchesSpecies, jak filtr „Karp" i kafelek „Rekord karpia"
    // na stronie głównej), więc „Karp pełnołuski" nie ma osobnej liczby — byłaby
    // albo taka sama, albo sprzeczna z „najcięższym karpiem".
    var stats = ['<div class="gal-stat"><span class="gal-stat__value" data-count="' + total + '">0</span>' +
      '<span class="gal-stat__label">' + plural(total, 'połów', 'połowy', 'połowów') + '</span></div>'];
    SPECIES.forEach(function (sp) {
      if (sp !== 'Karp' && SPECIES.indexOf('Karp') >= 0 && matchesSpecies(sp, 'Karp')) return;
      var max = items.reduce(function (m, it) { return (matchesSpecies(it.species, sp) && it.weight > m) ? it.weight : m; }, 0);
      if (max <= 0) return;
      stats.push('<div class="gal-stat"><span class="gal-stat__value">' + esc(fmtWeight(max)) + '<i>kg</i></span>' +
        '<span class="gal-stat__label">' + esc(HEAVIEST_LABEL[sp] || 'najcięższy: ' + sp) + '</span></div>');
    });
    el.innerHTML = stats.join('');
    // Blok od początku zajmuje miejsce liczb (.is-pending w galeria.html), więc
    // pokazanie ich nie przesuwa nagłówka hero.
    el.classList.remove('is-pending');
    var num = el.querySelector('[data-count]');
    if (num) countUp(num, total);
  }
  function countUp(el, target) {
    if (reduce) { el.textContent = String(target); return; }
    // EDYCJA: czas odliczania liczby połowów w hero (ms); tempo zwalnia pod koniec (krzywa sześcienna).
    var dur = 1200, start = null;
    function stepFn(ts) { if (!start) start = ts; var p = Math.min((ts - start) / dur, 1); el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(stepFn); }
    requestAnimationFrame(stepFn);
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

  // ---------- start ----------
  function render() {
    // Odsyłacze „Aktualności" (nagłówek i stopka) prowadzą do sekcji na stronie
    // głównej, którą app.js chowa, gdy w panelu nie został żaden wpis — bez tego
    // gość lądowałby na górze strony głównej (WCAG 2.4.4). Na początku render():
    // wyjątek w dalszej części (np. brak lightbox.js) nie może tego zatrzymać.
    // Warunek, bo store.js starszy niż ten plik (patrz initFooter) nie ma tej
    // funkcji — wtedy odsyłacze zostają widoczne, jak dotąd.
    if (window.SPAL_toggleNewsLinks) window.SPAL_toggleNewsLinks(content());
    // UWAGA: brak #galSpecies, #galSort lub #galGrid w galeria.html też przerwie render() wyjątkiem.
    normalize();
    renderChips();
    renderStationFilter();
    buildCards();
    apply(false);
    // renderSort PO apply(): pasek filtrów ma w galeria.html [hidden] od startu i odkrywa
    // go dopiero apply(). positionPill() mierzy przycisk (offsetWidth) — w ukrytym pasku
    // dostawał 0 i pigułka aktywnego sortowania zostawała niewidoczna do pierwszego kliknięcia.
    renderSort();
    initReveal();
    initTilt();
    initSticky();
    initLightbox();
    initHeroMeta();
    initFooter();
    bind();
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

  // then(render, render), nie then(render).catch(render): loadContent() sam nie
  // odrzuca (przy braku backendu schodzi do localStorage/SITE), więc .catch łapałby
  // tylko wyjątek z wnętrza render() i uruchamiał go drugi raz — z podwójnie
  // podpiętymi zdarzeniami na w połowie zbudowanej stronie.
  // loadContent(6000), nie bez limitu: siatka połowów pochodzi z serwera, więc
  // czekamy na niego (render z danych lokalnych, a potem drugi z serwera mignąłby
  // komunikatem o pustej galerii przed prawdziwymi zdjęciami), ale zawieszone
  // api.php zostawiało pod nagłówkiem pustą stronę na zawsze. Po 6 s schodzimy
  // do treści awaryjnej (pamięć przeglądarki / data.js). Dłużej niż 4 s strony
  // głównej, bo tam sekcje stoją w statycznym HTML-u, a tutaj bez odpowiedzi nie
  // ma czego pokazać. render() biegnie i tak dokładnie raz.
  if (window.loadContent) { loadContent(6000).then(render, render); }
  else { render(); }
})();
