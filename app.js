// === Łowisko Spalona — strona główna: render treści i animacje ===
// (karuzela hero jest w hero.js — ta sama stoi też na podstronach)
(function () {
  'use strict';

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

  // ---------- „Co u nas pływa" — okazy poszczególnych gatunków z galerii ----------
  // Karta w sekcji „O łowisku" pokazuje po jednym gatunku na slajd. Zawartość
  // liczona jest na żywo z galerii połowów, więc gdy gospodarz doda w panelu
  // cięższą rybę, strona główna podmienia okaz sama — bez ruszania kodu.
  function speciesShowcase() {
    var list = window.SPAL_SHOWCASE_SPECIES || window.SPAL_SPECIES || [];
    return Array.prototype.slice.call(list);
  }

  function fmtKg(w) { var n = Number(w) || 0; return (n % 1 ? n.toFixed(1) : String(n)).replace('.', ',') + ' kg'; }

  // Okaz gatunku: najcięższa ryba, ale wpis ze zdjęciem ma pierwszeństwo —
  // lepiej pokazać nieco mniejszą rybę niż pustą zaślepkę. Dlatego karta mówi
  // „Okaz z galerii", a nie „Rekord łowiska" (fillBigfishSlide).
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

  // Slajd bez połowu z wagą pokazuje samą nazwę gatunku: podpis (.bigfish__meta)
  // jest pusty i ukryty — tak samo w statycznych slajdach w index.html i w gałęzi
  // „bez wagi" w fillBigfishSlide. Dawne wypełniacze („Rekord łowiska: wkrótce”,
  // potem „Zarybiany regularnie”) twierdziły rzeczy, których nikt nie potwierdził.
  // EDYCJA: szablon tylko dla gatunków bez slajdu w index.html — napis „Co u nas pływa” popraw w obu plikach.
  function bigfishSlideHTML(sp) {
    return '<article class="bigfish__slide is-empty" data-species="' + esc(sp) + '">' +
      '<div class="bigfish__media"><img class="bigfish__img" alt="" hidden loading="lazy" decoding="async" /></div>' +
      '<div class="bigfish__cap"><p class="bigfish__kicker">Co u nas pływa</p>' +
      '<p class="bigfish__name">' + esc(sp) + '</p>' +
      '<p class="bigfish__meta" hidden></p></div></article>';
  }

  function fillBigfishSlide(slide, rec) {
    var img = slide.querySelector('.bigfish__img');
    var meta = slide.querySelector('.bigfish__meta');
    var sp = slide.getAttribute('data-species') || '';
    var src = rec && rec.img ? safeUrl(rec.img) : '';
    var kg = rec && Number(rec.weight) ? fmtKg(rec.weight) : '';

    if (img) {
      if (src && src !== '#') {
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        img.alt = sp + (kg ? ' o wadze ' + kg : '') + ' złowiony w Łowisku Spalona';
        img.hidden = false;
        slide.classList.remove('is-empty');
      } else {
        img.removeAttribute('src'); img.alt = ''; img.hidden = true;
        slide.classList.add('is-empty');
      }
    }
    if (meta) {
      // „Okaz z galerii", a nie „Rekord łowiska": speciesRecord woli wpis ze zdjęciem
      // od cięższego bez zdjęcia, a galeria to nie pełna ewidencja łowiska.
      // „Łowca:" — forma bez rodzaju, jak w powiększeniu na podstronie galerii.
      meta.innerHTML = kg
        ? 'Okaz z galerii: <b>' + esc(kg) + '</b>' + (rec.angler ? '<span class="bigfish__angler">Łowca: ' + esc(rec.angler) + '</span>' : '')
        : '';
      meta.hidden = !kg;
    }
  }

  var bigfish = null;   // { go, next, prev } — ustawiane przez renderBigfish

  // Slajdy zmieniają się WYŁĄCZNIE ręcznie: kropką albo gestem przeciągnięcia (jak hero
  // tuż nad kartą). Wcześniej karta sama przewijała gatunki co 5,2 s, a jedynym
  // „hamulcem" było najechanie kursorem albo fokus — WCAG 2.2.2 (poziom A) wymaga dla
  // ruchu trwającego ponad 5 s widocznego sposobu zatrzymania, a wstrzymania pod
  // kursorem nie da się odkryć. Zamiast dokładać do małej karty drugi przycisk pauzy
  // (jak w hero) — bez automatu: pierwszy gatunek widać od razu, pozostałe są pod kropkami.
  function renderBigfish(D) {
    var wrap = $('#bigfish'); if (!wrap) return;
    var stage = $('#bigfishStage'), dotsWrap = $('#bigfishDots');
    if (!stage || !dotsWrap) return;

    // Slajdy siedzą w statycznym HTML-u (SEO), ale gdy lista gatunków się zmieni,
    // dorabiamy brakujące i usuwamy zbędne — kolejność zawsze wg listy.
    var order = speciesShowcase();
    if (!order.length) return;
    var have = {};
    Array.prototype.forEach.call(stage.querySelectorAll('.bigfish__slide'), function (s) {
      var sp = s.getAttribute('data-species');
      if (order.indexOf(sp) === -1) s.remove(); else have[sp] = s;
    });
    order.forEach(function (sp) {
      if (!have[sp]) { stage.insertAdjacentHTML('beforeend', bigfishSlideHTML(sp)); have[sp] = stage.lastElementChild; }
      stage.appendChild(have[sp]);   // ustaw w kolejności z listy
      fillBigfishSlide(have[sp], speciesRecord(D, sp));
    });

    var slides = Array.prototype.slice.call(stage.querySelectorAll('.bigfish__slide'));
    // aria-current: kropki różnią się tylko szerokością i kolorem — bez tego czytnik
    // ekranu słyszy trzy przyciski i nie wie, który gatunek jest na ekranie
    // (ten sam zabieg co przy kropkach hero w hero.js).
    dotsWrap.innerHTML = slides.map(function (s, i) {
      return '<button type="button" class="bigfish__dot' + (i === 0 ? ' is-active' : '') + '" data-i="' + i +
        '" aria-label="Pokaż: ' + esc(s.getAttribute('data-species') || '') + '"' + (i === 0 ? ' aria-current="true"' : '') + '></button>';
    }).join('');
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.bigfish__dot'));

    var cur = 0;
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === 0); });

    function go(i) {
      i = (i + slides.length) % slides.length;
      slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active'); dots[cur].removeAttribute('aria-current');
      cur = i;
      slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active'); dots[cur].setAttribute('aria-current', 'true');
    }

    // Nasłuch wiążemy raz, ale slajdy i kropki są przy każdym renderze budowane
    // od nowa — dlatego sięga po `bigfish`, a nie po domknięcie.
    bigfish = { go: go, next: function () { go(cur + 1); }, prev: function () { go(cur - 1); } };

    if (!wrap.dataset.bfBound) {
      wrap.dataset.bfBound = '1';
      dotsWrap.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.bigfish__dot') : null;
        if (!b || !bigfish) return;
        bigfish.go(+b.getAttribute('data-i'));
      });
      // Gest na całej karcie (także na plakietce i podpisie) — wzór z hero.js: dotyk
      // zaczęty na przycisku to stuknięcie, liczy się tylko ruch wyraźnie poziomy,
      // więc pionowe przewijanie strony kciukiem nie zmienia gatunku.
      var bx = null, by = 0;
      wrap.addEventListener('touchstart', function (e) {
        var t = e.target;
        bx = (e.touches.length > 1 || (t && t.closest && t.closest('a, button'))) ? null : e.touches[0].clientX;
        by = e.touches[0].clientY;
      }, { passive: true });
      wrap.addEventListener('touchend', function (e) {
        if (bx == null || !bigfish) return;
        var dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by;
        bx = null;
        // EDYCJA: 45 — minimalna długość poziomego gestu w px (jak w hero.js).
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) bigfish.next(); else bigfish.prev(); }
      }, { passive: true });
      wrap.addEventListener('touchcancel', function () { bx = null; }, { passive: true });
    }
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

  var PLAY_SVG = '<svg class="newscard__playic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M10 8.2 16 12l-6 3.8Z"/></svg>';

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
        '<span class="newscard__extnote" aria-hidden="true">' + prov + ' · załaduje się po kliknięciu</span>';
    }
    return html + '</div>';
  }

  function newsCardHTML(n, i) {
    var iso = isoDate(n.date), pl = plDate(n.date);
    // Niepoprawna data = brak <time>; sama karta zostaje, bo treść jest ważniejsza.
    var meta = (iso ? '<time class="newscard__date" datetime="' + esc(iso) + '">' + esc(pl) + '</time>' : '') +
      (n.tag ? '<span class="newscard__tag">' + esc(n.tag) + '</span>' : '');
    return '<article class="newscard reveal"' + delay(i) + '>' +
      newsMediaHTML(n) +
      '<div class="newscard__body">' +
      (meta ? '<p class="newscard__meta">' + meta + '</p>' : '') +
      (n.title ? '<h3 class="newscard__title">' + esc(n.title) + '</h3>' : '') +
      (n.text ? '<p class="newscard__text">' + esc(n.text) + '</p>' : '') +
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
    wrap.innerHTML = newsSorted(list).map(newsCardHTML).join('');
    revealScan(wrap);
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
    // Liczba kafelków dla równych rzędów (styles.css, .cards: --n).
    wrap.style.setProperty('--n', String(tiles.length));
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
    var about = D.about, aboutEl = document.getElementById('aboutContent');
    if (aboutEl && about && typeof about === 'object') {
      aboutEl.innerHTML = '<h2 class="h2">' + esc(about.title || '') + '</h2><ul class="ticks">' + String(about.points || '').split('\n').filter(function(x){return x.trim();}).map(function(x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul>' + String(about.description || '').split(/\n\s*\n/).map(function(x){return '<p class="lead-muted">'+esc(x)+'</p>';}).join('');
    }
    D = D || {};
    var hero = D.hero || {};
    // Guardy „&& wartosc": HTML niesie teraz tresc, a JS ma ja NADPISYWAC, nie
    // kasowac. Bez tego pusta wartosc z panelu wyczyscilaby statyczny naglowek.
    // Swiadomy koszt: panel nie potrafi juz oproznic tych sekcji do zera.
    var ht = $('#heroTitle'); if (ht && hero.title) ht.innerHTML = esc(hero.title) + (hero.accent ? ' <span class="ink-gold">' + esc(hero.accent) + '</span>' : '');
    var hl = $('#heroLead'); if (hl && hero.lead) hl.textContent = hero.lead;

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
    var statList = (D.stats || []).filter(function (s) {
      var byRecord = kr != null && isRecordStat(s) && isBlank(s.value);
      return s && !(isRecordStat(s) && isBlank(s.value) && kr == null) && !(isStationStat(s) && nSt === 0 && !byRecord);
    });
    if (stats && statList.length) stats.innerHTML = statList.map(function (s, i) {
      // „Stanowisk" — liczba widocznych stanowisk, „Rekord karpia" — patrz wyżej.
      var val = s.value;
      if (kr != null && isRecordStat(s) && isBlank(s.value)) val = kr;
      else if (isStationStat(s) && nSt != null) val = nSt;
      return '<div class="stat reveal"' + delay(i) + '><div class="stat__num" data-target="' + esc(val) + '" data-suffix="' + esc(s.suffix || '') + '">0</div>' +
        '<div class="stat__label">' + esc(s.label) + '</div></div>';
    }).join('');

    // Nagłówek sekcji stanowisk: tekst z HTML-u zostaje, dopóki lista ma te same liczby
    // co data-st-n / data-st-z (lista wbudowana); inne liczby → zdanie z SPAL_stationCopy (store.js).
    var ctaT = $('#stCtaTitle');
    if (ctaT && stl && window.SPAL_stationCopy && window.SPAL_stationZones) {
      var sn = parseInt(ctaT.getAttribute('data-st-n'), 10), sz = parseInt(ctaT.getAttribute('data-st-z'), 10);
      var zn = window.SPAL_stationZones(stl).length;
      if (!isNaN(sn) && !isNaN(sz) && (stl.length !== sn || zn !== sz)) ctaT.textContent = window.SPAL_stationCopy(stl.length, zn, 'cta');
    }

    // Galeria żyje teraz na osobnej podstronie (galeria.html) — na stronie głównej
    // jest tylko baner-CTA, więc nic tu nie renderujemy.

    var offers = $('#offers');
    if (offers && (D.offers || []).length) offers.innerHTML = (D.offers || []).map(function (o, i) {
      var feats = (o.features || []).map(function (x) { return '<li>' + icon('arrow') + '<span>' + esc(x) + '</span></li>'; }).join('');
      return '<article class="offer reveal' + (o.featured ? ' offer--hot' : '') + '"' + delay(i) + '>' +
        (o.badge ? '<span class="offer__badge">' + esc(o.badge) + '</span>' : '') +
        // Twarda spacja przed półpauzą: „Niedziela – czwartek” nie łamie się jako „Niedziela” / „– czwartek”.
        '<h3 class="offer__name">' + esc(o.name).replace(/ ([\u2013\u2014]) /g, '\u00a0$1 ') + '</h3>' +
        '<p class="offer__price"><strong>' + esc(o.price) + '</strong><span>' + esc(o.unit) + '</span></p>' +
        '<ul class="offer__feats">' + feats + '</ul>' +
        // EDYCJA: napis przycisku oferty — ten sam stoi w statycznych kartach #offers w index.html.
        // Prowadzi do systemu rezerwacji (SPAL_BOOKING_URL z data.js), jak każdy „Rezerwuj” na stronie.
        '<a href="' + esc(safeUrl(window.SPAL_BOOKING_URL || '')) + '" class="js-book btn ' + (o.featured ? 'btn--gold' : 'btn--ghost') +
          ' offer__btn" target="_blank" rel="noopener noreferrer">Zarezerwuj stanowisko</a></article>';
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
      // Opis numeru i godziny NIE mają zapasu z data.js (w przeciwieństwie do
      // telefonu i adresu): puste pole w panelu to świadome „nie pokazuj". Wcześniej
      // zostawał wtedy pusty <em> albo sam nagłówek „Godziny" bez niczego pod nim.
      var phoneLabel = String(k.phoneLabel == null ? '' : k.phoneLabel).trim();
      var hours = String(k.hours == null ? '' : k.hours).trim();
      contact.innerHTML =
        '<a class="cline" href="' + esc(safeUrl(tel)) + '"><span class="cline__ic">' + icon('phone') + '</span><span><strong>' + esc(phone) + '</strong>' +
          (phoneLabel ? '<em>' + esc(phoneLabel) + '</em>' : '') + '</span></a>' +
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
    if (reduce) { document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); el.classList.add('is-settled'); }); return; }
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

  // Przechył 3D za kursorem dla elementów .tilt (w index.html: karta „Co u nas pływa”).
  // Tylko przy precyzyjnym wskaźniku (jak w gallery.js): na dotyku stuknięcie w kropkę
  // wysyła zastępczy mousemove i karta zostawała przekrzywiona.
  function initTilt() {
    if (reduce || (window.matchMedia && !window.matchMedia('(pointer: fine)').matches)) return;
    var tilted = null;
    document.addEventListener('mousemove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.tilt') : null;
      if (card !== tilted && tilted) { tilted.style.transform = ''; tilted.classList.remove('tilting'); tilted = null; }
      if (!card) return;
      tilted = card; card.classList.add('tilting');
      var r = card.getBoundingClientRect();
      // EDYCJA: mnożnik 7 = zakres wychylenia 7° (±3,5° od środka); perspektywa 900 px, uniesienie 6 px.
      var rx = (0.5 - (e.clientY - r.top) / r.height) * 7, ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
      card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
    }, { passive: true });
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

  // Mechanika nakładki siedzi w lightbox.js. Scena mapy jest prosta, ale zostaje
  // tutaj — moduł celowo nie wie nic o modelu danych żadnej z podstron.
  var maps = [];
  var mapLb = null;

  function mapStage(stage, m, pos, total) {
    if (!m) return;
    stage.innerHTML =
      '<div class="lightbox__media"><img class="lightbox__img lightbox__img--map" src="' + esc(m.src) + '" alt="' + esc(m.alt) + '" /></div>' +
      '<div class="lightbox__meta">' +
        '<p class="lightbox__species">' + esc(m.sub) + '</p>' +
        '<p class="lightbox__weight lightbox__weight--map">' + esc(m.title) + '</p>' +
        '<p class="lightbox__counter"><b>' + (pos + 1) + '</b> / ' + total + '</p>' +
      '</div>';
  }

  function initMapLightbox() {
    var grid = $('#homeMaps');
    // Bez lightbox.js (plik nie doszedł) mapy zostają zwykłymi linkami do
    // stanowiska.html#mapy — wyjątek tutaj zatrzymałby cały start strony.
    if (!grid || !window.SPAL_Lightbox) return;
    maps = collectMaps(grid);
    if (!maps.length) return;

    mapLb = SPAL_Lightbox.create({
      count: function () { return maps.length; },
      item: function (i) { return maps[i] || null; },
      render: mapStage,
      src: function (m) { return m && m.src; },
      bg: ['#site'],
      // Hero nie przewija się za nakładką. Karuzela żyje w hero.js (wspólnym dla
      // czterech stron); bez niego SPAL_Hero nie istnieje i nic nie zatrzymujemy.
      onOpen: function () { if (window.SPAL_Hero) window.SPAL_Hero.stop(); },
      onClose: function () { if (window.SPAL_Hero) window.SPAL_Hero.start(); },
    });

    // `maps` jest zbierane raz — sekcja #homeMaps w index.html jest statyczna
    // i renderLanding() jej nie przebudowuje.
    var links = grid.querySelectorAll('.mapcard');
    Array.prototype.forEach.call(links, function (a) {
      a.setAttribute('aria-haspopup', 'dialog');   // z JS — bez skryptu to zwykły link do podstrony
    });
    grid.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;  // Ctrl/⌘+klik → podstrona
      var a = e.target.closest ? e.target.closest('.mapcard') : null;
      if (!a) return;
      e.preventDefault();
      mapLb.open(Array.prototype.indexOf.call(links, a), a);
    });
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

  // ---------- fasada mapy Google (RODO / PKE: ładowanie wyłącznie po kliknięciu) ----------
  function initMapFacade() {
    var card = $('#mapCard'), btn = $('#mapLoadBtn');
    if (!card || !btn || card.dataset.mapBound) return;
    card.dataset.mapBound = '1';
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (card.querySelector('iframe')) return;
      var src = String(card.getAttribute('data-map-src') || '').trim();
      if (!/^https:\/\/(?:www\.|maps\.)google\.com\/maps(?:\?|\/embed\?)/i.test(src)) return;
      var title = card.getAttribute('data-map-title') || 'Mapa dojazdu — Łowisko Spalona';
      card.innerHTML = '<iframe class="map-card__frame" tabindex="-1" src="' + esc(src) + '" title="' + esc(title) +
        '" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      var fr = card.querySelector('iframe');
      if (fr) requestAnimationFrame(function () { try { fr.focus(); } catch (e) {} });
    });
  }

  // ---------- start ----------
  // Od razu, bez czekania na api.php: nawigacja, tilt, lightbox map, fasada mapy i odtwarzacz
  // aktualności działają na statycznym markupie (#news to stały kontener, karty
  // w nim podmienia renderLanding). Wcześniej wszystko to startowało dopiero po
  // odpowiedzi serwera — przy wolnym łączu menu na telefonie było martwe.
  // Karuzeli hero tu nie ma — startuje sama w hero.js.
  initNav(); initTilt(); initMapLightbox(); initNewsVideo(); initMapFacade();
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
      if (reduce) setStatsFinal();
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
