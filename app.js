// === Łowisko Spalona, strona główna: render treści i animacje ===
(function () {
  'use strict';
  var picker = window.SPAL_picker || function (select) { return select; };

  // ---------- ikony SVG i pomocniki ----------
  // Elementy SVG ikon dla icon() (siatka 24×24, obrys); klucz = nazwa ikony, np. z pola „icon” w danych.
  var P = {
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
    fish: '<path d="M15 7c3.1 0 6 2.2 7 5-1.1 2.8-3.9 5-7 5-4.6 0-8.7-2.2-11-5l-2 3V9l2 3C6.3 9.2 10.4 7 15 7Z"/><circle cx="16.6" cy="10.6" r=".9" fill="currentColor" stroke="none"/>',
    waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    phone: '<path d="M13.8 19a2 2 0 0 0 2.4-.3l.9-.9a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-.5.5a12 12 0 0 1-4.6-4.6l.5-.5a1 1 0 0 0 0-1.4L5.6 4.7a1 1 0 0 0-1.4 0l-.9.9a2 2 0 0 0-.3 2.4A18 18 0 0 0 13.8 19Z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    // ikony kafelków sekcji „Dlaczego my" — kopia tych samych ścieżek
    // żyje w admin.js (panel nie ładuje app.js); dopisując ikonę, dodaj ją w obu plikach
    // i jej nazwę do SPAL_AMENITY_ICONS w data.js (stamtąd panel bierze listę ikon do wyboru).
    shower: '<path d="M12 3v4"/><path d="M5 11a7 7 0 0 1 14 0Z"/><path d="M8 15v2M12 15v3M16 15v2"/>',
    parking: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 17V8h3.5a2.5 2.5 0 0 1 0 5H10"/>',
    plug: '<path d="M9 3v6M15 3v6"/><path d="M6 9h12v3a6 6 0 0 1-12 0Z"/><path d="M12 18v3"/>',
    shelter: '<path d="M3 11 12 4l9 7"/><path d="M5 11v9M19 11v9"/><path d="M3 20h18"/>',
    lamp: '<path d="M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11Z"/><path d="M10 20h4"/>',
    wifi: '<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor" stroke="none"/>',
    droplet: '<path d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3Z"/>',
    bin: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    fire: '<path d="M12 3c4 4 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2.5-5 .2 1.2.8 2 1.5 2.3C11.3 7.5 11.5 5.2 12 3Z"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M14 8a5 5 0 0 1 0 8"/><path d="M17 5a9 9 0 0 1 0 14"/>',
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // safeUrl — WSPÓLNY helper: kopie o identycznym zachowaniu żyją w gallery.js,
  // stanowiska.js i regulamin.js (app.js nie jest na tamtych podstronach ładowany).
  // TE CZTERY KOPIE MUSZĄ POZOSTAĆ ZGODNE — każda poprawka tutaj ma trafić do
  // pozostałych trzech i odwrotnie. Rozjazd już raz kosztował dziurę: ta kopia jako
  // jedyna nie czyściła znaków sterujących, więc "java<TAB>script:alert(1)" przechodziło
  // obok testu schematu — a ten sam helper karmi tu atrybuty href (Facebook z panelu).
  function safeUrl(u) {
    // Znaki sterujące usuwamy PRZED testem schematu: przeglądarka i tak je pomija,
    // rozpoznając "javascript:", więc test musi widzieć adres tak samo jak ona.
    u = String(u == null ? '' : u).replace(/[\x00-\x1F\x7F]/g, '').trim();
    if (!u) return '#';
    // Adres protocol-relative nie ma schematu, ale MA obcą domenę: '//evil.tld/x.jpg'
    // ściągnąłby zasób spoza witryny, a pola z panelu mają wskazywać plik lokalny.
    // „/\” i „\/” przeglądarka czyta tak samo jak „//”.
    if (/^[\/\\]{2}/.test(u)) return '#';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u)) return '#';
    return u;
  }
  function $(s, r) { return (r || document).querySelector(s); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bieżąca treść: getContent() ze store.js (content.json / pamięć przeglądarki), awaryjnie SITE z data.js.
  function content() { return (typeof getContent === 'function') ? getContent() : (typeof SITE !== 'undefined' ? SITE : {}); }
  // EDYCJA: krok opóźnienia wjazdu kolejnych kart (80 ms); statyczne karty #cards i #offers
  // w index.html mają te opóźnienia wpisane na stałe — zmieniaj razem.
  function delay(i) { return ' style="transition-delay:' + (i * 80) + 'ms"'; }
  // najcięższy karp w galerii, liczony na żywo (parasol: Karp + Karp pełnołuski) —
  // wartość zapasowa kafelka „Rekord karpia" przy pustym polu (renderLanding)
  function karpRecord(D) {
    var max = 0;
    (D.gallery || []).forEach(function (g) {
      var sp = g && g.species;
      if (sp === 'Karp' || sp === 'Karp pełnołuski') { var w = Number(g.weight) || 0; if (w > max) max = w; }
    });
    return max > 0 ? max : null;
  }

  // Największe ryby według gatunku, aktualizowane po zmianie galerii.
  function speciesShowcase() {
    var list = window.SPAL_SHOWCASE_SPECIES || window.SPAL_SPECIES || [];
    return Array.prototype.slice.call(list);
  }

  function fmtKg(w) { var n = Number(w) || 0; return (n % 1 ? n.toFixed(1) : String(n)).replace('.', ',') + ' kg'; }

  // Zachowaj pierwszeństwo wpisów ze zdjęciem przy wyborze okazu.
  function speciesRecord(D, species) {
    var withPhoto = null, any = null;
    (D.gallery || []).forEach(function (g) {
      if (!g || g.species !== species) return;
      var w = Number(g.weight) || 0;
      if (!any || w > (Number(any.weight) || 0)) any = g;
      if (g.img && (!withPhoto || w > (Number(withPhoto.weight) || 0))) withPhoto = g;
    });
    return withPhoto || any;
  }

  // Na głównej mapy, statuetki, połowy i zdjęcia stanowisk używają tej samej nakładki.
  var viewer, shots = [], scheduleSpots = function () {};
  function openShots(list, pos, trigger) {
    if (!viewer || !list.length) return;
    shots = list;
    viewer.open(pos, trigger);
  }
  function initViewer() {
    if (!window.SPAL_Lightbox) return;
    viewer = SPAL_Lightbox.create({
      count: function () { return shots.length; },
      item: function (i) { return shots[i]; },
      src: function (shot) { return shot && shot.src; },
      render: function (stage, shot, i, total) {
        var media = document.createElement('div'), info = document.createElement('div');
        media.className = 'lightbox__media';
        info.className = 'lightbox__meta';
        var image = new Image();
        image.className = 'lightbox__img' + (shot.map ? ' lightbox__img--map' : '') + (shot.trophy ? ' trophy' : '');
        image.src = shot.src;
        image.alt = shot.alt || shot.title;
        media.append(image);
        if (shot.plan) shot.plan(media);
        function line(cls, value) {
          if (!value) return;
          var el = document.createElement('p');
          el.className = cls;
          el.textContent = value;
          info.append(el);
        }
        line('lightbox__species', shot.sub);
        line('lightbox__weight lightbox__weight--map', shot.title);
        line('lightbox__requirement', shot.requirement);
        line('lightbox__details', shot.details);
        if (shot.url) {
          var book = document.createElement('a');
          book.className = 'lightbox__book';
          book.href = safeUrl(shot.url);
          book.target = '_blank';
          book.rel = 'noopener noreferrer';
          book.textContent = 'Rezerwuj to stanowisko';
          info.append(book);
        }
        line('lightbox__counter', (i + 1) + ' / ' + total);
        $('#lbPrev').hidden = $('#lbNext').hidden = total < 2;
        stage.replaceChildren(media, info);
      },
      bg: ['.skip-link', '#site'],
      onOpen: function () { scheduleSpots(); },
      onClose: function () { scheduleSpots(); }
    });
    var links = Array.from($('.podium').querySelectorAll('a'));
    var trophies = links.map(function (a) {
      return { src: a.href, title: $('img', a).alt, trophy: true };
    });
    links.forEach(function (a, i) {
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', function (e) {
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openShots(trophies, i, a);
      });
    });
  }

  function fishingShot(g) {
    var date = parseDate(g.date);
    var meta = [g.station ? window.SPAL_stationLabel(g.station) : '',
      date ? pad2(date.d) + '.' + pad2(date.m) + '.' + date.y : ''].filter(Boolean).join(' · ');
    return {
      src: safeUrl(g.img),
      title: [g.species, Number(g.weight) > 0 ? fmtKg(g.weight) : ''].filter(Boolean).join(' ') || 'Połów',
      sub: meta, details: g.angler || g.label || ''
    };
  }

  function renderBigfish(D) {
    var section = $('#polowy'), records = $('#records'), grid = $('#highlights');
    var photos = (D.gallery || []).filter(function (g) { return g && safeUrl(g.img) !== '#'; });
    var best = speciesShowcase().map(function (sp) {
      return { name: sp, fish: speciesRecord(D, sp) };
    }).filter(function (r) { return r.fish && Number(r.fish.weight) > 0; })
      .sort(function (a, b) { return b.fish.weight - a.fish.weight; });
    section.hidden = !photos.length && !best.length;
    records.hidden = !best.length;
    records.innerHTML = '<h2 id="bigfishHead">Rekordy łowiska</h2>';
    var recordShots = best.filter(function (r) { return safeUrl(r.fish.img) !== '#'; });
    best.forEach(function (rec) {
      var index = recordShots.indexOf(rec);
      var item = document.createElement(index < 0 ? 'span' : 'button');
      item.innerHTML = '<b>' + esc(fmtKg(rec.fish.weight)) + '</b>' + esc(rec.name);
      if (index >= 0) {
        item.setAttribute('aria-haspopup', 'dialog');
        item.onclick = function () { openShots(recordShots.map(function (r) { return fishingShot(r.fish); }), index, item); };
      }
      records.append(item);
    });
    // Największy połów otwiera układ, potem inne stanowisko karpiowe i amur.
    photos.sort(function (a, b) { return (Number(b.weight) || 0) - (Number(a.weight) || 0); });
    var picks = [];
    function pick(g) { if (g && !picks.some(function (p) { return p.img === g.img; }) && picks.length < 3) picks.push(g); }
    pick(photos[0]);
    pick(photos.find(function (g) { return g.station && g.station !== picks[0].station && g.species === picks[0].species; }));
    pick(photos.find(function (g) { return g.species === 'Amur'; }));
    photos.forEach(pick);
    var selected = picks.map(fishingShot);
    grid.replaceChildren();
    grid.hidden = !selected.length;
    selected.forEach(function (g, i) {
      var b = document.createElement('button');
      b.className = 'catch';
      b.setAttribute('aria-haspopup', 'dialog');
      b.innerHTML = '<img loading="lazy" decoding="async" alt="" src="' + esc(g.src) + '">' +
        '<span><b>' + esc(g.title) + '</b>' + esc(g.sub) + '</span>';
      b.onclick = function () { openShots(selected, i, b); };
      grid.append(b);
    });
  }

  // ---------- Aktualności ----------
  // Cała sekcja żyje z danych (data.js -> content.json -> panel), więc gospodarz
  // dopisuje nowinkę sam. Kolejność w danych nie ma znaczenia — układamy od
  // najnowszej daty, żeby wpis dopisany na końcu listy i tak trafił na górę.

  var MONTHS_PL = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
    'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

  // Własny parser zamiast Date.parse/Intl: data ma wyglądać identycznie w każdej
  // przeglądarce, niezależnie od języka systemu gościa i strefy czasowej.
  function parseDate(v) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(v == null ? '' : v).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(y, mo - 1, d);
    // odsiewa daty, których kalendarz nie zna (np. 2026-02-31) — literówka
    // w panelu nie może wypisać na stronie nieistniejącego dnia
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(v) { var p = parseDate(v); return p ? p.y + '-' + pad2(p.m) + '-' + pad2(p.d) : ''; }
  function plDate(v) { var p = parseDate(v); return p ? p.d + ' ' + MONTHS_PL[p.m - 1] + ' ' + p.y : ''; }

  // Sortujemy KOPIĘ listy — ten sam obiekt treści czyta panel, więc nie wolno go
  // przestawiać pod ręką edytującemu.
  function newsSorted(list) {
    return list.map(function (n, i) { return { n: n, i: i, k: isoDate(n.date) }; })
      .sort(function (a, b) {
        if (a.k !== b.k) {
          if (!a.k) return 1;            // wpisy bez czytelnej daty lądują na końcu
          if (!b.k) return -1;
          return a.k < b.k ? 1 : -1;     // ISO porównuje się leksykograficznie
        }
        return a.i - b.i;                // remis rozstrzyga kolejność z panelu
      })
      .map(function (x) { return x.n; });
  }

  // ---------- film w karcie: wzorzec „facade" ----------
  // Do <iframe> wpuszczamy WYŁĄCZNIE YouTube'a i Facebooka. Adres pochodzi
  // z panelu i z content.json, więc jest treścią jak każda inna — gdyby ktoś
  // wkleił tam dowolny link, osadzenie go w ramce byłoby dziurą w witrynie.
  // Hosty odtwarzaczy, którym wolno dopisać brakujący schemat (patrz normUrl).
  var EMBED_HOST_RE = /^(?:www\.|m\.|web\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|facebook\.com|fb\.watch)(?:[:\/?#]|$)/i;

  // normUrl — adres skopiowany z paska przeglądarki albo z aplikacji bywa wklejany
  // bez schematu ("youtube.com/watch?v=..."). Wcześniej taki wpis po cichu tracił
  // film, bo wszystko poniżej wymaga jawnego http(s)://. Schemat dopisujemy WYŁĄCZNIE
  // przed znanym hostem odtwarzacza — niczego innego nie ruszamy.
  function normUrl(u) {
    u = String(u == null ? '' : u).trim();
    if (!u) return '';
    // ma już schemat albo jest protocol-relative — zostawiamy bez zmian
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u) || /^\/\//.test(u)) return u;
    return EMBED_HOST_RE.test(u) ? 'https://' + u : u;
  }

  function urlHost(u) {
    var m = /^https?:\/\/([^\/?#]+)/i.exec(normUrl(u));
    if (!m) return '';
    // porównujemy sam host, bez portu i bez popularnych prefiksów — dzięki temu
    // „youtube.com.zlosliwa-domena.pl" nie przejdzie za YouTube'a
    return m[1].toLowerCase().replace(/:\d+$/, '').replace(/^(www|m|web)\./, '');
  }

  // ytId — identyfikator filmu ze wszystkich form adresu YouTube'a
  // (watch?v=, youtu.be/, /embed/, /shorts/). '' gdy to nie YouTube.
  function ytId(url) {
    var u = normUrl(url);
    var host = urlHost(u), id = '';
    if (!host) return '';
    var path = (/^https?:\/\/[^\/?#]+([^?#]*)/i.exec(u) || ['', ''])[1].replace(/^\//, '');
    var query = (/\?([^#]*)/.exec(u) || ['', ''])[1];
    if (host === 'youtu.be') {
      id = path.split('/')[0];
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      // Segment ścieżki i nazwa parametru są nieczułe na wielkość liter (.../WATCH?V=...),
      // ale SAM IDENTYFIKATOR filmu już nie — YouTube rozróżnia "aB" i "Ab".
      var seg = path.split('/'), s0 = (seg[0] || '').toLowerCase();
      if (s0 === 'watch') { var q = /(?:^|&)v=([^&]*)/i.exec(query); id = q ? q[1] : ''; }
      else if (s0 === 'embed' || s0 === 'shorts' || s0 === 'live' || s0 === 'v') id = seg[1] || '';
    }
    try { id = decodeURIComponent(id); } catch (e) {}
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
  }

  // fbVideoEmbed — adres odtwarzacza Facebooka. '' gdy to nie film.
  // Sam host NIE WYSTARCZA: link do fanpage'a (ten z data.js, /p/Lowisko-Spalona-Karp-...)
  // też pochodzi z facebook.com — dostawał przycisk odtwarzania, a po kliknięciu
  // wstawiał ramkę z komunikatem o błędzie. Wymagamy więc kształtu adresu filmu.
  function fbVideoEmbed(url) {
    var u = normUrl(url);
    var host = urlHost(u);
    if (host !== 'facebook.com' && host !== 'fb.watch') return '';
    // fb.watch/<kod> to skrót z aplikacji — tam sam host jest sygnałem, że to film.
    if (host === 'facebook.com') {
      var path = (/^https?:\/\/[^\/?#]+([^?#]*)/i.exec(u) || ['', ''])[1];
      var query = (/\?([^#]*)/.exec(u) || ['', ''])[1];
      // /videos/, /watch, /reel/ albo parametr v= — reszta adresów z facebook.com
      // (fanpage, /posts/, /photo) filmem nie jest i przycisku nie dostaje.
      var looksLikeVideo = /\/videos?(\/|$)/i.test(path) || /\/watch(\/|$)/i.test(path) ||
        /\/reels?(\/|$)/i.test(path) || /(?:^|&)v=[^&]/i.test(query);
      if (!looksLikeVideo) return '';
    }
    return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) +
      '&show_text=false&autoplay=1';
  }

  // Adres ramki budujemy dopiero po kliknięciu — do tego czasu gość nie łączy się
  // z serwerami YouTube'a ani Facebooka (prywatność i szybsze wejście na stronę).
  function videoEmbedSrc(url) {
    var yt = ytId(url);
    if (yt) return 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0';
    return fbVideoEmbed(url);
  }

  var PLAY_SVG = '<svg class="newscard__playic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.9a1 1 0 0 1 1.52-.85l11.6 7.1a1 1 0 0 1 0 1.7l-11.6 7.1A1 1 0 0 1 7 19.1z"/></svg>';

  function newsKind(n) {
    if (ytId(n.video) || fbVideoEmbed(n.video)) return 'film';
    return /^(big\s*fish|konkurs|zawody)\b/i.test(String(n.tag || '').trim()) ? 'konkurs' : 'ogloszenie';
  }

  function newsMediaHTML(n) {
    var video = String(n.video == null ? '' : n.video).trim();
    var yt = ytId(video);
    var fb = yt ? '' : fbVideoEmbed(video);
    var img = n.img ? safeUrl(n.img) : '';
    if (img === '#') img = '';
    // Zero zapytań do podmiotów trzecich przed kliknięciem (RODO/PKE):
    // także dla YouTube nie pobieramy automatycznie miniatury z i.ytimg.com —
    // kartę ilustruje lokalne zdjęcie wgrane w panelu albo ciemne tło z przyciskiem.
    var thumb = img;
    if (!thumb && !yt && !fb) return '';             // ani zdjęcia, ani filmu do pokazania
    var html = '<div class="newscard__media">';
    // Zdjęcie wpisu opisuje pole "alt" z panelu (puste = zdjęcie dekoracyjne).
    if (thumb) html += '<img class="newscard__img" src="' + esc(thumb) + '" alt="' + esc(n.alt || '') + '" loading="lazy" />';
    if (yt || fb) {
      var prov = yt ? 'YouTube' : 'Facebook';
      html += '<button class="newscard__play" type="button" data-video="' + esc(video) +
        '" aria-label="Odtwórz film (' + prov + ', serwis zewnętrzny): ' + esc(n.title || 'aktualność') + '">' + PLAY_SVG + '</button>' +
        '<span class="newscard__extnote" aria-hidden="true">' + prov + ' · połączenie po kliknięciu</span>';
    }
    return html + '</div>';
  }

  function newsCardHTML(n, i) {
    var iso = isoDate(n.date), pl = plDate(n.date), yt = ytId(n.video);
    // Niepoprawna data = brak <time>; sama karta zostaje, bo treść jest ważniejsza.
    var meta = (n.tag ? '<span class="newscard__tag">' + esc(n.tag) + '</span>' : '') +
      (iso ? '<time class="newscard__date" datetime="' + esc(iso) + '">' + esc(pl) + '</time>' : '');
    return '<article class="newscard reveal"' + delay(i) + '>' +
      newsMediaHTML(n) +
      '<div class="newscard__body">' +
      (meta ? '<p class="newscard__meta">' + meta + '</p>' : '') +
      (n.title ? '<h3 class="newscard__title">' + esc(n.title) + '</h3>' : '') +
      (n.text ? '<p class="newscard__text">' + esc(n.text) + '</p>' : '') +
      (yt ? '<a class="text newscard__link" href="https://www.youtube.com/watch?v=' + yt +
        '" target="_blank" rel="noopener noreferrer">Otwórz w YouTube <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg></a>' : '') +
      '</div></article>';
  }

  // Pusta sekcja jest chowana (sec.hidden), ale odsyłacz "Aktualności"
  // w nagłówku oraz stopce zostawał widoczny i prowadził donikąd
  // (WCAG 2.4.4). Selektor z $= łapie też 'index.html#aktualnosci' i '/#aktualnosci'.
  // Odsyłacze chowa dziś SPAL_toggleNewsLinks ze store.js — ta sama funkcja na
  // wszystkich czterech stronach: podstrony (gallery.js, stanowiska.js, regulamin.js)
  // wołają ją same po wczytaniu treści, więc i tam link do pustej sekcji znika
  // (wcześniej to było znane ograniczenie — app.js działa tylko na stronie głównej).
  // Ta lokalna kopia zostaje wyłącznie jako zapas na store.js starszy niż app.js
  // (niepełne wgranie przez FTP albo 7-dniowa pamięć podręczna JS — .htaccess).
  function toggleSectionLinks(hash, visible) {
    document.querySelectorAll('a[href$="#' + hash + '"]').forEach(function (a) { a.hidden = !visible; });
  }

  function renderNews(D) {
    var wrap = $('#news'); if (!wrap) return;
    var sec = $('#aktualnosci');
    // pusty wpis (sam szkielet dodany w panelu) nie ma czego pokazać.
    // TEN WARUNEK MUSI ZOSTAĆ IDENTYCZNY z SPAL_hasNews w store.js — według niego
    // podstrony chowają odsyłacze, a tutaj według listy chowamy samą sekcję; rozjazd
    // dałby odsyłacz do ukrytej sekcji albo sekcję bez odsyłacza.
    // Array.isArray: news z zepsutego importu (tekst zamiast listy) nie może rzucić
    // wyjątkiem — renderLanding() stanąłby w pół drogi, bez liczb, oferty i kontaktu.
    var list = (Array.isArray(D.news) ? D.news : []).filter(function (n) { return n && (n.title || n.text || n.img || n.video); });
    // Zero wpisów to osierocony nagłówek i dziura w rytmie strony — chowamy sekcję.
    // Przypisanie działa w OBIE strony i tak ma zostać: domyślnie (data.js) wpisów
    // nie ma, więc w index.html sekcja i odsyłacze „Aktualności” mają od startu
    // [hidden] (gość bez JS nie dostaje pustego nagłówka ani martwego linku), a gdy
    // gospodarz doda wpis w panelu, dopiero ta linia i SPAL_toggleNewsLinks niżej
    // je ODKRYWAJĄ (hidden = false).
    if (sec) sec.hidden = !list.length;
    if (window.SPAL_toggleNewsLinks) window.SPAL_toggleNewsLinks(D);
    else toggleSectionLinks('aktualnosci', !!list.length);
    var sorted = newsSorted(list), filters = $('#newsFilters');
    function show(kind) {
      var selected = kind === 'all' ? sorted : sorted.filter(function (n) { return newsKind(n) === kind; });
      // Usunięcie ramki zatrzymuje film po przełączeniu na inną kategorię.
      wrap.innerHTML = selected.map(newsCardHTML).join('');
      // Okładka z opisem obok, jeśli drugi wpis jest tekstowy lub mamy tylko film.
      var first = wrap.children[0], second = wrap.children[1];
      wrap.classList.toggle('news--lead', !!(first && first.querySelector('.newscard__media') &&
        first.querySelector('.newscard__body:not(:empty)') && !(second && second.querySelector('.newscard__media'))));
      revealScan(wrap);
    }
    show('all');
    if (!filters) return;
    filters.replaceChildren();
    var labels = { all: 'Wszystkie', film: 'Filmy', konkurs: 'Konkursy', ogloszenie: 'Ogłoszenia' };
    var kinds = Object.keys(labels).filter(function (k) {
      return k === 'all' || sorted.some(function (n) { return newsKind(n) === k; });
    });
    filters.hidden = kinds.length < 3;
    if (filters.hidden) return;
    kinds.forEach(function (kind) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = labels[kind];
      button.setAttribute('aria-controls', 'news');
      button.setAttribute('aria-pressed', String(kind === 'all'));
      button.addEventListener('click', function () {
        if (button.getAttribute('aria-pressed') === 'true') return;
        filters.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        show(kind);
      });
      filters.appendChild(button);
    });
  }

  // ---------- Kafelki „Dlaczego my" ----------
  // Jedna siatka #cards z jednej listy (SITE.features). Dawniej były dwie: kafelki główne
  // i za nimi udogodnienia (amenities) — content.json zapisany przed połączeniem list ma
  // jeszcze ten klucz, więc jego kafelki idą na koniec, jak dawniej.
  // Kolejność bierzemy wprost z danych — to gospodarz decyduje w panelu, co jest
  // najważniejsze; żadnego sortowania po naszej stronie.
  // Opóźnienie wjazdu modulo 5 (0–320 ms): tyle kafelków mieści rząd na komputerze,
  // więc każdy rząd wjeżdża tą samą falą, a dziesiąty kafelek nie czeka 720 ms.
  function iconName(n) {
    // hasOwnProperty, a nie "P[n]": P dziedziczy po Object.prototype, więc nazwa
    // 'constructor' czy 'toString' przechodziła test i renderowała pusty <svg>.
    return Object.prototype.hasOwnProperty.call(P, n) ? n : 'leaf';
  }
  // Zdjęcie, tytuł i opis pod warunkiem: kafelek, któremu gospodarz wyczyścił w panelu
  // opis, nie może zostawić pustego <p> (a bez tytułu — pustego nagłówka <h3>, który
  // czytnik ekranu ogłasza jako „nagłówek, pusty"). Bez zdjęcia — sama ikona.
  function cardHTML(a, i) {
    var img = a.img ? safeUrl(a.img) : '';
    if (img === '#') img = '';
    return '<article class="card reveal"' + delay(i % 5) + '>' +
      (img ? '<div class="card__media"><img class="card__img" src="' + esc(img) + '" alt="" loading="lazy" /></div>' : '') +
      '<span class="card__ic">' + icon(iconName(a.icon)) + '</span>' +
      (a.title ? '<h3 class="card__title">' + esc(a.title) + '</h3>' : '') +
      (a.desc ? '<p class="card__desc">' + esc(a.desc) + '</p>' : '') +
      '</article>';
  }

  // #cards ma w index.html wpisane na stałe te same karty (bez JS, dla crawlera
  // i żeby kotwice z podstron trafiały w cel) — tu je podmieniamy. Gdy lista jest
  // pusta, zostaje statyczny markup (ta sama zasada co przy nagłówku hero).
  // Array.isArray i filtry odrzucające null: renderCards() idzie w renderLanding() jako
  // pierwszy, więc wyjątek z jednego zepsutego pola (np. ręcznie poprawiony plik
  // wczytany przez „Importuj JSON": features jako tekst, null w liście) zatrzymałby
  // wszystko za nim — wielkie ryby, aktualności, liczby, ofertę i kontakt.
  function renderCards(D) {
    var wrap = $('#cards'); if (!wrap) return;
    // Kafelek bez tytułu, opisu i zdjęcia (sam szkielet dodany w panelu albo wyczyszczony)
    // nie ma czego pokazać. Dawne udogodnienia (amenities ze starego content.json) — na końcu.
    // UWAGA: ten sam warunek „wypełniony” ma tileFilled w admin.js — zmieniaj razem.
    var tiles = (Array.isArray(D.features) ? D.features : []).concat(Array.isArray(D.amenities) ? D.amenities : [])
      .filter(function (a) { return a && (a.title || a.desc || a.img); });
    if (!tiles.length) return;
    wrap.innerHTML = tiles.map(cardHTML).join('');
    revealScan(wrap);
  }

  // Jeden nasłuch na kontenerze, nie po jednym na karcie: karty są przerysowywane
  // przy każdym renderLanding(), a kontener #news zostaje ten sam.
  function initNewsVideo() {
    var wrap = $('#news'); if (!wrap || wrap.dataset.videoBound) return;
    wrap.dataset.videoBound = '1';
    wrap.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.newscard__play') : null;
      if (!btn) return;
      var media = btn.closest('.newscard__media'); if (!media) return;
      // Strażnik na dwa szybkie kliknięcia (mysz + Enter, podwójny tap): raz
      // uruchomiony kafelek nie buduje drugiej ramki, która zaczęłaby film od zera.
      if (media.classList.contains('is-playing') || media.querySelector('iframe')) return;
      var src = videoEmbedSrc(btn.getAttribute('data-video') || '');
      if (!src) return;                       // adres spoza YouTube'a i Facebooka — nic nie osadzamy
      var card = btn.closest('.newscard');
      var t = card ? card.querySelector('.newscard__title') : null;
      var title = (t ? t.textContent : '') || 'Film z łowiska';
      // Bez atrybutu style — wymiary ramki daje reguła .newscard__frame w arkuszu.
      // Twarde min-height:200px wygrywało z arkuszem i przy szerokości okna ok.
      // 641-880 px ramka była wyższa niż kafelek (.newscard__media ma aspect-ratio
      // 16/9 i overflow:hidden), więc pasek sterowania YouTube'a był ucinany od dołu.
      media.innerHTML = '<iframe class="newscard__frame" tabindex="-1" src="' + esc(src) + '" title="' + esc(title) +
        '" loading="lazy" frameborder="0"' +
        ' allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      media.classList.add('is-playing');
      // Fokus wędruje do odtwarzacza: przycisk, który go wywołał, właśnie zniknął,
      // więc bez tego klawiatura i czytnik ekranu wróciłyby na początek strony.
      // Dlaczego tak, a nie zwykłe fr.focus() w try/catch: ramka jest cross-origin
      // i świeżo wstawiona — focus() bywa w tej samej klatce ignorowany BEZ wyjątku,
      // więc catch nic nie łapie, a activeElement zostaje <body>. Stąd tabindex="-1"
      // na ramce (element bez niego nie zawsze przyjmuje fokus programowy),
      // wywołanie w requestAnimationFrame i SPRAWDZENIE wyniku: gdy ramki nie udało
      // się sfokusować, fokus dostaje kontener kafelka — zawsze w tym samym miejscu
      // strony, więc Tab prowadzi dalej do następnej karty, a nie na jej początek.
      var fr = media.querySelector('iframe');
      if (!fr) return;
      requestAnimationFrame(function () {
        try { fr.focus(); } catch (err) {}
        if (document.activeElement === fr) return;
        media.setAttribute('tabindex', '-1');
        try { media.focus(); } catch (err2) {}
      });
    });
  }

  // ---------- render strony ----------
  function renderLanding(D) {
    D = D || {};
    var about = D.about, aboutEl = document.getElementById('aboutContent');
    if (aboutEl && about && typeof about === 'object') {
      var points = String(about.points || '').split('\n').filter(function (x) { return x.trim(); });
      var paragraphs = String(about.description || '').split(/\n\s*\n/).filter(function (x) { return x.trim(); });
      aboutEl.innerHTML = '<h2>' + esc(about.title) + '</h2>' +
        (points.length ? '<ul class="ticks">' + points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }
    var hero = D.hero || {};
    var ht = $('#heroTitle');
    if (ht && hero.title) {
      // Zachowaj łamanie oryginalnego nagłówka i pisownię tekstów wpisanych w panelu.
      var title = hero.title === 'PASJA, NATURA I' ? 'Pasja, natura<br>i' : esc(hero.title);
      var accent = hero.accent === 'WIELKIE KARPIE' ? 'wielkie karpie' : esc(hero.accent);
      ht.innerHTML = title + (accent ? ' <i class="ink-gold">' + accent + '</i>' : '');
    }

    // #cards („Dlaczego my") i #offers mają w index.html wpisane
    // na stałe karty z data.js — renderCards() i render oferty niżej je podmieniają.
    renderCards(D);

    renderBigfish(D);

    // Aktualności jadą przez renderLanding() razem z resztą strony — raz, po
    // odpowiedzi api.php albo po 4 s bez niej (panel ma osobny adres i tej
    // funkcji nie woła).
    renderNews(D);

    var kr = karpRecord(D);
    var stats = $('#stats');
    // „Rekord karpia" pokazuje wartość WPISANĄ w panelu (sprawdzony rekord łowiska);
    // wagę najcięższego karpia z galerii strona podstawia tylko przy PUSTYM polu.
    // Dawniej galeria nadpisywała wpisaną wartość — pierwszy dodany połów (np. 12 kg)
    // „zastępował" znany rekord. Kafelek z pustym polem, gdy w galerii nie ma karpia
    // z wagą, pokazałby „0 kg" — pomijamy go. Rekordu nie ma w data.js: galeria
    // startuje pusta, a gospodarz doda kafelek w panelu (zakładka „Liczby").
    // Kafelek „Stanowisk” pokazuje liczbę WIDOCZNYCH stanowisk z listy (SPAL_stations w store.js,
    // zapas: SPAL_STATIONS z data.js), nie wpisaną wartość; przy zerze widocznych go nie ma.
    // UWAGA: te reguły MUSZĄ ZOSTAĆ ZGODNE z admin.js statAuto (podgląd w panelu) — zmiana tu = zmiana tam.
    // UWAGA: kafelki rozpoznajemy po etykiecie — bez słów „rekord” i „karp” (albo „stanowisk”)
    // w nazwie z panelu automatyczna wartość przestaje działać.
    var isRecordStat = function (s) { return /rekord/i.test(s.label || '') && /karp/i.test(s.label || ''); };
    var isStationStat = function (s) { return /stanowisk/i.test(s.label || ''); };
    var isBlank = function (v) { return String(v == null ? '' : v).trim() === ''; };
    var stl = window.SPAL_stations ? window.SPAL_stations(D) : null, nSt = stl ? stl.length : window.SPAL_STATIONS;
    function visibleStat(s) {
      if (!s) return false;
      var byRecord = kr != null && isRecordStat(s) && isBlank(s.value);
      return s && !(isRecordStat(s) && isBlank(s.value) && kr == null) && !(isStationStat(s) && nSt === 0 && !byRecord);
    }
    var statList = (D.stats || []).filter(visibleStat);
    if (!statList.length && typeof SITE !== 'undefined') statList = SITE.stats.filter(visibleStat);
    var statIcons = Array.from(stats.querySelectorAll('svg'));
    if (stats && statList.length) stats.innerHTML = statList.map(function (s, i) {
      // „Stanowisk" — liczba widocznych stanowisk, „Rekord karpia" — patrz wyżej.
      var val = s.value;
      if (kr != null && isRecordStat(s) && isBlank(s.value)) val = kr;
      else if (isStationStat(s) && nSt != null) val = nSt;
      var txt = String(s.label || ''), unit = s.suffix === 'kg' ? ' kg' : s.suffix;
      var kind = /powierzch|hektar/i.test(txt) ? 0 : isStationStat(s) ? 1 :
        /głęb/i.test(txt) ? 2 : /ryb|karp|amur/i.test(txt) ? 3 : i % 4;
      return '<div class="stat">' + statIcons[kind].outerHTML + '<div><div class="stat__num" data-target="' + esc(val) +
        '" data-suffix="' + esc(unit) + '">' + esc(val) + esc(unit) + '</div>' +
        '<div class="stat__label">' + esc(txt) + '</div></div></div>';
    }).join('');

    initSpots(stl);
    var offers = $('#offers');
    if (offers && (D.offers || []).length) offers.innerHTML = D.offers.map(function (o) {
      var features = (o.features || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      return '<details class="offer' + (o.featured ? ' offer--hot' : '') + '">' +
        '<summary><span class="offer__name">' + esc(o.name) +
        (o.badge ? '<small class="offer__badge">' + esc(o.badge) + '</small>' : '') + '</span>' +
        '<span class="offer__price"><strong>' + esc(o.price) + '</strong> <small>' + esc(o.unit) + '</small></span></summary>' +
        '<ul class="offer__feats">' + features + '</ul>' +
        '<a href="' + esc(safeUrl(window.SPAL_BOOKING_URL)) + '" class="js-book text offer__btn" target="_blank" rel="noopener noreferrer">Zarezerwuj stanowisko ' + icon('arrow') + '</a></details>';
    }).join('');

    // Pomocniki SPAL_* (telefon, link tel:, Facebook) żyją w store.js — jedno źródło
    // prawdy dla tej karty, stopek podstron i przycisku „Zadzwoń" w regulaminie.
    // Każde wywołanie ma obok zapas z dawną logiką: store.js starszy niż app.js
    // (niepełne wgranie przez FTP albo 7-dniowa pamięć podręczna JS — .htaccess)
    // tych funkcji nie ma, a karta Kontakt nie może przez to rzucić wyjątkiem.
    // Facebook: puste pole w panelu → link domyślny z data.js, nie martwe „#".
    var fbUrl = window.SPAL_FB_URL ? window.SPAL_FB_URL(D) : D.facebook;

    var contact = $('#contact');
    if (contact) {
      var k = D.contact || {};
      // Awaryjnie: jeśli zapisana treść (panel / pamięć przeglądarki) wciąż ma
      // domyślne placeholdery, pokaż telefon i adres z data.js.
      var kd = (typeof SITE !== 'undefined' && SITE.contact) ? SITE.contact : {};
      var phone = window.SPAL_PHONE ? window.SPAL_PHONE(D) : ((!k.phone || k.phone === '000 000 000') ? kd.phone : k.phone);
      var address = (!k.address || /adres wkr(o|ó)tce/i.test(k.address)) ? kd.address : k.address;
      // Numer z panelu bywa wpisany jako „+48 535…", „0048 535…" albo z nawiasami
      // i myślnikami — samo zdjęcie spacji dawało wtedy „tel:+48+48535…", którego
      // telefon nie wybierze. Zostawiamy cyfry, zdejmujemy własny prefiks kraju.
      var tel = window.SPAL_TEL ? window.SPAL_TEL(phone)
        : 'tel:+48' + String(phone || '').replace(/[^\d+]/g, '').replace(/^(\+48|0048)/, '');
      // SMS i połączenie korzystają z jednego numeru ustawionego w panelu.
      var sms = $('#contactSms');
      if (sms) {
        sms.hidden = !/^tel:\+48\d{9}$/.test(tel);
        if (sms.hidden) sms.removeAttribute('href');
        else sms.href = tel.replace(/^tel:/, 'sms:');
      }
      // Opis numeru i godziny NIE mają zapasu z data.js (w przeciwieństwie do
      // telefonu i adresu): puste pole w panelu to świadome „nie pokazuj". Wcześniej
      // zostawał wtedy pusty <em> albo sam nagłówek „Godziny" bez niczego pod nim.
      var phoneLabel = String(k.phoneLabel == null ? '' : k.phoneLabel).trim();
      var hours = String(k.hours == null ? '' : k.hours).trim();
      contact.innerHTML =
        '<div class="cline"><span class="cline__ic">' + icon('phone') + '</span><span>' +
          '<a href="' + esc(safeUrl(tel)) + '"><strong>' + esc(phone) + '</strong></a>' +
          (phoneLabel ? '<em>' + esc(phoneLabel) + '</em>' : '') + '</span></div>' +
        // UWAGA: cel trasy w Google Maps jest wpisany na stałe — zmiana adresu w panelu go nie zmienia.
        // EDYCJA: przy zmianie adresu popraw go tutaj, w data.js, w index.html (meta, JSON-LD, kontakt,
        // mapa), w stopkach wszystkich stron, w 404.html i w notatkach zakładki „Kontakt” (admin.js).
        '<a class="cline" href="https://www.google.com/maps/dir/?api=1&destination=Akacjowa+89%2C+59-216+Spalona" target="_blank" rel="noopener noreferrer" aria-label="Wyznacz trasę do: ' + esc(address) + '"><span class="cline__ic">' + icon('pin') + '</span><span><strong>Dojazd</strong><em>' + esc(address) + '</em></span></a>' +
        (hours ? '<div class="cline"><span class="cline__ic">' + icon('clock') + '</span><span><strong>Godziny</strong><em>' + esc(hours) + '</em></span></div>' : '') +
        // EDYCJA: podpis linku do Facebooka jest wpisany na stałe (panel go nie zmienia).
        '<a class="cline" href="' + esc(safeUrl(fbUrl)) + '" target="_blank" rel="noopener noreferrer"><span class="cline__ic">' + icon('fb') + '</span><span><strong>Facebook</strong><em>Śledź nas na bieżąco</em></span></a>';
    }

    // setAttribute, nie fb.href: przypisanie do właściwości omijało esc() i szło do
    // DOM-u wprost — safeUrl zwraca tu wartość z panelu, więc ustawiamy ją jednym,
    // jawnym wywołaniem, tak samo jak w atrybucie budowanym wyżej z esc(safeUrl(...)).
    var fb = $('#fbBtn'); if (fb) { fb.setAttribute('href', safeUrl(fbUrl)); fb.innerHTML = icon('fb') + ' Facebook'; }
  }

  // Liczba statystyki po polsku (przecinek dziesiętny); setStatsFinal wpisuje od razu wartości
  // końcowe — wariant bez animacji licznika przy ograniczonym ruchu.
  function fmtStatNum(v, dec) { return dec ? v.toFixed(1).replace('.', ',') : String(Math.round(v)); }
  function setStatsFinal() { document.querySelectorAll('.stat__num').forEach(function (el) { var t = parseFloat(el.getAttribute('data-target')) || 0; el.textContent = fmtStatNum(t, (t % 1 !== 0) ? 1 : 0) + (el.getAttribute('data-suffix') || ''); }); }

  // ---------- animacje ----------
  var revealObs = null;
  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); el.classList.add('is-settled'); }); return; }
    if (!revealObs) revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        revealObs.unobserve(el);
        // Po animacji zdejmujemy inline transition-delay i nadajemy is-settled — CSS
        // (.card/.offer.reveal.is-settled, .newscard) oddaje wtedy kartom
        // szybkie przejście transformu; inaczej podniesienie przy najechaniu
        // dziedziczy 800 ms z .reveal.
        // Czekamy 900 ms PLUS opóźnienie kafelka (do 320 ms w „Dlaczego my"):
        // is-settled wcześniej ucinałby wjazd w połowie i karta doskakiwała.
        // UWAGA: 900 ms musi przekraczać przejście .reveal w styles.css (0,8 s) — zmieniaj razem.
        var wait = 900 + (parseInt(el.style.transitionDelay, 10) || 0);
        setTimeout(function () { el.style.transitionDelay = ''; el.classList.add('is-settled'); }, wait);
      });
      // EDYCJA: rootMargin (linia niżej) — element wjeżdża, gdy minie dolne 8% wysokości okna.
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { revealObs.observe(el); });
  }

  // Karty aktualności i „Dlaczego my" powstają w renderLanding(). Dziś render idzie
  // zawsze PRZED initReveal() (patrz showSite), więc obserwator i tak je obejmie,
  // ale gdyby kolejność się zmieniła, świeżo wstrzykniętej karty nikt by nie
  // obserwował — a .reveal startuje z opacity 0 i zostałaby niewidoczna aż do
  // przeładowania strony. To zabezpieczenie, żeby kolejność nie miała znaczenia.
  function revealScan(root) {
    var list = (root || document).querySelectorAll('.reveal:not(.in)');
    if (reduce) { list.forEach(function (el) { el.classList.add('in'); el.classList.add('is-settled'); }); return; }
    if (!revealObs) return;   // initReveal() jeszcze nie ruszył — obejmie te karty przy starcie
    list.forEach(function (el) { revealObs.observe(el); });
  }

  // Licznik statystyki: od 0 do data-target z wyhamowaniem pod koniec (ease-out, potęga 3).
  function animateCount(el) {
    // EDYCJA: dur — czas odliczania w ms.
    var target = parseFloat(el.getAttribute('data-target')) || 0, suffix = el.getAttribute('data-suffix') || '', dur = 1400, start = null;
    var dec = (target % 1 !== 0) ? 1 : 0;
    function step(ts) { if (!start) start = ts; var p = Math.min((ts - start) / dur, 1); el.textContent = fmtStatNum(target * (1 - Math.pow(1 - p, 3)), dec) + suffix; if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  // ---------- nawigacja: tło po przewinięciu i menu mobilne ----------
  // UWAGA: initNav() ma odpowiedniki w gallery.js, stanowiska.js i regulamin.js — zmieniaj we wszystkich.
  // Ta wersja nie sprawdza null: bez #nav, #navLinks lub #navToggle wyjątek przerwie start całego skryptu.
  function initNav() {
    var nav = $('#nav'), navLinks = $('#navLinks'), navToggle = $('#navToggle');
    // EDYCJA: próg przewinięcia (px), od którego pasek dostaje klasę .is-solid (tło i cień).
    function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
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

  // ---------- lightbox map (sekcja „Stanowiska" na stronie głównej) ----------
  // Mapy są w markupie jako <a href="stanowiska.html#mapy"> — link zostaje jako
  // działający fallback bez JS oraz dla Ctrl/⌘/środkowego kliknięcia. Zwykłe
  // kliknięcie przechwytujemy i otwieramy powiększenie na miejscu.
  // Dane czytamy z DOM-u, żeby nie tworzyć drugiego źródła prawdy obok index.html.
  function collectMaps(grid) {
    return Array.prototype.map.call(grid.querySelectorAll('.mapcard'), function (a) {
      var img = a.querySelector('.mapcard__img');
      var cap = a.querySelector('.mapcard__cap');
      var b = cap && cap.querySelector('b'), sub = cap && cap.querySelector('span');
      return {
        src: img ? img.getAttribute('src') : '',
        alt: (img && img.getAttribute('alt')) || '',
        title: b ? b.textContent : '',
        sub: sub ? sub.textContent : '',
      };
    });
  }

  function initSpots(list) {
    var section = $('#stanowiska'), explorer = $('#spotExplorer');
    if (!explorer || !viewer) return;
    var maps = collectMaps($('#homeMaps'));
    maps.forEach(function (m) { m.map = true; });
    if (!list || !list.length) {
      $('#stCtaTitle').textContent = 'Mapy łowiska';
      document.querySelectorAll('#homeMaps .mapcard').forEach(function (card, i) {
        card.addEventListener('click', function (e) {
          if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          openShots(maps, i, card);
        });
      });
      return;
    }
    var layer = $('.layer'), layers = Array.from(section.querySelectorAll('.types button'));
    var choice = $('#stationChoice'), shore = $('#shore'), photo = $('.photo');
    var requirement = $('#spotRequirement'), caption = $('#spotCaption');
    var toggle = $('#rotateSpots');
    var requested = new URLSearchParams(location.search).get('stanowisko');
    var current = list.findIndex(function (s) { return s.code === requested; });
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var playing = current < 0 && !motion.matches && list.length > 1;
    var timer, visible = !('IntersectionObserver' in window);
    var mode = 0;
    var hint = $('#spotHint');
    var defaultHint = hint.textContent;
    var narrow = window.matchMedia('(max-width: 719px), (pointer: coarse) and (orientation: landscape) and (max-height: 500px)');
    var marked;
    function updateHint() {
      if (mode) hint.textContent = 'Kliknij mapę, żeby ją powiększyć.';
      else if (!marked) hint.textContent = 'To stanowisko nie ma jeszcze oznaczenia na planie.';
      else hint.textContent = narrow.matches && hint.dataset.mobileHint || defaultHint;
    }
    explorer.hidden = hint.hidden = $('.types').hidden = false;
    $('#homeMaps').hidden = true;
    toggle.hidden = $('.arrows').hidden = list.length < 2;

    function display(i, animate) {
      current = (i + list.length) % list.length;
      var s = list[current], url = s.thumb || s.photos[0];
      choice.selectedIndex = current;
      picker(choice);
      caption.textContent = s.label;
      requirement.textContent = s.requirement || '';
      requirement.hidden = !s.requirement;
      if (s.requirement) $('#forSpot').setAttribute('aria-describedby', requirement.id);
      else $('#forSpot').removeAttribute('aria-describedby');
      var old = $('.outgoing', photo);
      if (old) old.remove();
      if (animate && !motion.matches && shore.animate && url && !shore.hidden && shore.naturalWidth) {
        old = shore.cloneNode();
        old.removeAttribute('id');
        old.className = 'outgoing';
        old.alt = '';
        photo.append(old);
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in-out' })
          .onfinish = function () { old.remove(); };
      }
      var preview = !url && SPAL_plan.preview(s.code);
      var noPhoto = $('#noPhoto');
      shore.hidden = !url;
      photo.disabled = !url && !preview;
      noPhoto.hidden = !!url;
      noPhoto.innerHTML = preview || 'Brak zdjęcia stanowiska';
      if (url) {
        if (shore.getAttribute('src') !== url) shore.src = url;
      } else shore.removeAttribute('src');
      shore.alt = s.label;
      photo.setAttribute('aria-label', (url ? 'Powiększ zdjęcie, ' : preview ? 'Pokaż na mapie, ' : 'Brak zdjęcia, ') + s.label);
      $('#zone').textContent = s.zone;
      $('#zone').parentElement.hidden = !s.zone;
      $('#people').textContent = s.pax === 1 ? '1 osoba' : '2 osoby';
      $('#forSpot').href = safeUrl(s.url);
      $('#forSpot').setAttribute('aria-label', 'Sprawdź terminy, ' + s.label);
      marked = markSpot(current);
      updateHint();
    }
    function schedule() {
      clearTimeout(timer);
      if (!playing || !visible || document.hidden || mode || viewer.isOpen()) return;
      timer = setTimeout(function () { display(current + 1, true); schedule(); }, 3000);
    }
    scheduleSpots = schedule;
    function play(on) {
      playing = on;
      toggle.title = on ? 'Zatrzymaj pokaz stanowisk' : 'Wznów pokaz stanowisk';
      toggle.setAttribute('aria-label', toggle.title);
      toggle.classList.toggle('paused', !on);
      $('.info', explorer).setAttribute('aria-live', on ? 'off' : 'polite');
      schedule();
    }
    function choose(i) { play(false); display(i); }
    function mapMode(i) {
      mode = i;
      layers.forEach(function (el, k) { el.setAttribute('aria-pressed', String(k === i)); });
      layer.hidden = !i;
      $('.lake').inert = !!i;
      if (i) {
        $('img', layer).src = maps[i].src;
        $('img', layer).alt = maps[i].alt;
      }
      display(current);
      schedule();
    }
    list.forEach(function (s, i) {
      var option = new Option(s.label, i);
      if (s.requirement) option.dataset.note = s.requirement;
      choice.add(option);
    });
    var lake = $('.lake');
    var markSpot = SPAL_plan.mount(lake, list, current, choose, { zoom: false });
    // Po wejściu klawiaturą na plan zatrzymaj zmianę aktywnego numeru.
    lake.addEventListener('focusin', function () { if (playing) play(false); });
    maps[0].plan = function (media) {
      SPAL_plan.mount(media, list, current, function (i) {
        viewer.close();
        if (mode) mapMode(0);
        choose(i);
        var target = narrow.matches ? $('.arrows button', explorer) : choiceButton;
        if (target.closest('[hidden]')) target = $('#forSpot');
        target.focus({ preventScroll: true });
        $('.spot-preview').scrollIntoView({ block: 'center' });
      });
    };
    // Gdy na serwerze brakuje kopii 800 px, użyj pełnego zdjęcia.
    shore.onerror = function () {
      var s = list[current];
      if (s.thumb && shore.getAttribute('src') === s.thumb) shore.src = s.photos[0];
      else { shore.hidden = true; $('#noPhoto').hidden = false; }
    };
    display(current >= 0 ? current : Math.min(3, list.length - 1));
    var choiceButton = picker(choice);
    var selector = choiceButton.closest('.picker') || choice;
    function updateChoice() {
      // Na telefonie zostają mapa i strzałki. Lista zachowuje wybór po obrocie ekranu.
      if (narrow.matches && selector.contains(document.activeElement)) {
        ($('.arrows:not([hidden]) button', explorer) || $('#forSpot')).focus({ preventScroll: true });
      }
      picker(choice);
      selector.hidden = narrow.matches;
      caption.hidden = !narrow.matches;
      updateHint();
    }
    updateChoice();
    narrow.addEventListener('change', updateChoice);
    choiceButton.onfocus = choiceButton.onpointerdown = function () { play(false); };
    choice.onchange = function () { choose(choice.selectedIndex); };
    toggle.onclick = function () { play(!playing); };
    explorer.querySelectorAll('.arrows button').forEach(function (el, i) {
      el.onclick = function () { choose(current + (i ? 1 : -1)); };
    });
    layers.forEach(function (el, i) { el.onclick = function () { mapMode(i); }; });
    layer.onclick = function () { openShots(maps, mode, layer); };
    // Nie zmieniaj docelowego stanowiska w trakcie klikania lub przechodzenia klawiaturą.
    $('#forSpot').onfocus = $('#forSpot').onpointerdown = function () { play(false); };
    photo.onclick = function () {
      play(false);
      var s = list[current];
      if (!s.photos.length) { openShots(maps, 0, photo); return; }
      openShots(s.photos.map(function (url) {
        return { src: url, title: s.label, sub: s.zone, requirement: s.requirement, url: s.url };
      }), 0, photo);
    };
    play(playing);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', function () { if (motion.matches) play(false); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; schedule(); }).observe(explorer);
    }
  }

  // ---------- poprawka kotwicy po renderze ----------
  // Wejście z kotwicą (index.html#kontakt z nagłówka podstrony): przeglądarka
  // przewija do celu zaraz po wczytaniu, a renderLanding() podmienia potem sekcje
  // treścią z content.json. Gdy ta różni się od markupu wpisanego w HTML (np.
  // gospodarz dopisał w panelu aktualność ze zdjęciem), wszystko poniżej zmienia
  // wysokość i cel ucieka z ekranu. Poprawiamy pozycję raz, po renderze — ale
  // TYLKO gdy gość jeszcze niczego nie ruszył: kogoś, kto już przewija, klika albo
  // pisze, przy wolnym api.php nie szarpiemy z powrotem do kotwicy.
  // Bliźniacza kopia siedzi w stanowiska.js (wejście na stanowiska.html#mapy).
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
    // nie nawigacja — gość nie powinien oglądać przejazdu przez przebudowane sekcje.
    // Nie { behavior: 'instant' }: ta wartość doszła do specyfikacji późno, a nieznana
    // wartość w opcjach kończy się w przeglądarce wyjątkiem, nie cichym pominięciem.
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    target.scrollIntoView();
    root.style.scrollBehavior = prev;
  }

  // Zgoda dotyczy tylko tej mapy i tego wyświetlenia strony.
  function initMapFacade() {
    var card = $('#mapCard'), choice = $('#mapChoice'), local = $('#mapLocal');
    var stage = $('#mapStage'), loading = $('#mapLoading'), tools = $('#mapTools');
    var btn = $('#mapLoadBtn'), off = $('#mapOff'), copy = $('#mapCopy');
    var address = $('#mapAddress'), feedback = $('#mapFeedback');
    if (!card || !choice || !local || !stage || !loading || !tools || !btn || !off ||
        !copy || !address || !feedback || card.dataset.mapBound) return;
    var src = card.dataset.mapSrc || '';
    // Bez poprawnego adresu ramki nadal działa zwykły link do mapy.
    if (!/^https:\/\/www\.google\.com\/maps\/embed\?(?:origin=mfe&)?pb=.+$/.test(src)) return;
    card.dataset.mapBound = '1';
    var facade = $('.map-card__facade', card);
    var frame = null, timer;

    function showChoice() {
      local.hidden = tools.hidden = true;
      choice.hidden = false;
    }

    function removeMap() {
      clearTimeout(timer);
      if (frame) frame.remove();
      frame = null;
      stage.hidden = off.hidden = true;
      facade.hidden = false;
    }

    function showAddress(message) {
      removeMap();
      choice.hidden = true;
      tools.hidden = !message;
      local.hidden = false;
      feedback.textContent = message || 'Wpisz adres w swojej nawigacji lub skopiuj go poniżej.';
      if (!message || card.contains(document.activeElement) || document.activeElement === document.body) {
        copy.focus({ preventScroll: true });
      }
    }

    function unavailable() {
      if (frame) showAddress('Nie udało się wczytać mapy. Skopiuj adres lub otwórz go w Google Maps.');
    }

    showChoice();
    // Po powrocie przyciskiem „Wstecz” przeglądarka może przywrócić cały dokument z pamięci.
    window.addEventListener('pagehide', function (e) {
      if (!e.persisted || !frame) return;
      removeMap();
      showChoice();
    });
    $('#mapDecline').addEventListener('click', function () { showAddress(); });
    off.addEventListener('click', function () { showAddress(); });
    $('#mapChange').addEventListener('click', function () {
      showChoice();
      btn.focus({ preventScroll: true });
    });
    copy.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        feedback.textContent = 'Adres skopiowany. Wklej go w swojej nawigacji.';
      } catch (e) {
        if (local.hidden) return;
        var selection = window.getSelection();
        if (selection) selection.selectAllChildren(address);
        feedback.textContent = 'Skopiuj zaznaczony adres i wklej go w nawigacji.';
      }
    });
    document.addEventListener('securitypolicyviolation', function (e) {
      if (e.disposition === 'enforce' && e.effectiveDirective === 'frame-src' &&
          /^https:\/\/www\.google\.com(?:\/|$)/.test(e.blockedURI)) unavailable();
    });
    btn.addEventListener('click', function () {
      if (frame || choice.hidden) return;
      if (navigator.onLine === false) {
        showAddress('Brak połączenia z internetem. Możesz skopiować adres do nawigacji.');
        return;
      }
      var map = document.createElement('iframe');
      map.className = 'map-card__frame';
      map.title = 'Dojazd do łowiska Spalona, ' + address.textContent;
      map.allowFullscreen = true;
      map.referrerPolicy = 'strict-origin-when-cross-origin';
      map.src = src;
      // Przeglądarka zgłasza load również dla niektórych blokad ramki.
      // Dlatego link do Google Maps pozostaje dostępny poza nią przez cały czas.
      map.addEventListener('load', function () {
        if (frame !== map) return;
        clearTimeout(timer);
        loading.hidden = true;
      }, { once: true });
      frame = map;
      facade.hidden = true;
      stage.hidden = loading.hidden = tools.hidden = off.hidden = false;
      timer = setTimeout(unavailable, 15000);
      stage.appendChild(map);
      map.focus({ preventScroll: true });
    });
  }

  // ---------- start ----------
  // Od razu, bez czekania na api.php: nawigacja, lightbox map, fasada mapy i odtwarzacz
  // aktualności działają na statycznym markupie (#news to stały kontener, karty
  // w nim podmienia renderLanding). Wcześniej wszystko to startowało dopiero po
  // odpowiedzi serwera — przy wolnym łączu menu na telefonie było martwe.
  initNav(); initViewer(); initNewsVideo(); initMapFacade();
  // Rok w stopce nie zależy od treści — nie czeka na serwer ani na udany render.
  // W HTML-u stoi rok wpisany na stałe (dla gości i robotów bez JS — puste
  // „© ” wyglądało na błąd); tutaj go tylko aktualizujemy.
  var yearEl = $('#year'); if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Po renderze: animacje wjazdu i licznik statystyk muszą objąć karty, które
  // renderLanding() właśnie wstawił (licznik startuje od „0" w nowym markupie).
  function initAfterRender() {
    initReveal();
    var statsSec = $('#liczby');
    if (statsSec) {
      if (reduce || !('IntersectionObserver' in window)) setStatsFinal();
      // EDYCJA: threshold 0.4 — licznik rusza, gdy widać 40% sekcji #liczby.
      else { var so = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { statsSec.querySelectorAll('.stat__num').forEach(animateCount); so.disconnect(); } }); }, { threshold: 0.4 }); so.observe(statsSec); }
    }
  }

  function showSite() {
    // Jedno zepsute pole treści (np. features oferty zapisane jako tekst, a nie
    // lista) nie może zostawić strony niewidocznej: bez try/catch wyjątek przerywał
    // start i 31 z 34 elementów .reveal zostawało z opacity 0. Sekcja, której render
    // się wywrócił, zostaje ze statycznym markupem z index.html.
    try { renderLanding(content()); } catch (e) { if (window.console) console.error(e); }
    initAfterRender();
    fixHashScroll();
  }

  // Bez nasłuchiwania hashchange: witryna nie ma tras opartych na #, a każde
  // kliknięcie w kotwicę (#oferta, #kontakt) przebudowywało pół strony głównej,
  // resetując animacje i licznik statystyk.
  // loadContent(4000): po 4 s bez odpowiedzi api.php strona bierze treść awaryjną
  // (pamięć przeglądarki / data.js) — sekcje nie mogą czekać na serwer bez końca.
  // Galeria czeka najwyżej 6 s (gallery.js), stanowiska najwyżej 1,5 s (WAIT_MS w stanowiska.js),
  // a regulamin nie czeka wcale (odpowiedź serwera tylko odświeża stopkę). Bez limitu
  // woła loadContent() wyłącznie panel — powód w komentarzu przy loadContent w store.js.
  if (window.loadContent) { loadContent(4000).then(showSite, showSite); } else { showSite(); }
})();
