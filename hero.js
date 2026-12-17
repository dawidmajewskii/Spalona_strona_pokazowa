// === Łowisko Spalona — karuzela hero (wspólna dla czterech stron) ===
// Ta sama karuzela — zdjęcie z lotu ptaka, film z drona i infografika
// „Jak trzymać rybę do zdjęcia" — stoi na górze index.html, galeria.html,
// stanowiska.html i regulamin.html. Mechanika żyje w jednym pliku, żeby cztery
// kopie nie mogły się rozjechać; strony różnią się tylko nagłówkiem w .hero__content
// i wysokością: na stronie głównej hero jest pełnoekranowe, na podstronach niższe
// (klasa .hero--page, opis w styles.css).
//
// Plik NIE zależy od app.js ani od skryptów podstron i nie czeka na api.php:
// slajdy i ich treść są w statycznym HTML-u, a skrypt stoi na końcu <body>, więc
// DOM hero już istnieje. Czekanie na odpowiedź serwera tylko opóźniałoby start
// (na wolnym łączu kropki i strzałki byłyby przez ten czas martwe).
//
// Na zewnątrz: window.SPAL_Hero = { stop, start } — nakładki (lightbox) wstrzymują
// nim karuzelę na czas otwarcia. Na stronie bez #hero obie funkcje nic nie robią,
// więc wywołujący nie musi sprawdzać, czy karuzela istnieje.
(function () {
  'use strict';

  function noop() {}
  function $(s, r) { return (r || document).querySelector(s); }
  // Własna kopia esc(): app.js nie jest ładowany na podstronach, a ten plik
  // musi działać sam na każdej z nich.
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Instancje lightboxa tworzy lokalnie skrypt każdej strony (app.js, gallery.js,
  // stanowiska.js), więc karuzela nie ma do nich dostępu — o otwartym oknie mówi
  // sam DOM. Zamykana nakładka dostaje [hidden] dopiero po wygaszeniu, więc przez
  // tę chwilę strzałki też jeszcze należą do niej, a nie do hero.
  function dialogOpen() { return !!document.querySelector('.lightbox:not([hidden])'); }

  function playVideo(video) {
    // Film ma w HTML-u preload="none" (1,1 MB nie może konkurować z obrazem LCP,
    // a slajd 2 pojawia się dopiero po 6,5 s — przy ograniczonym ruchu nigdy sam).
    // play() sam rusza pobieranie; do tego czasu slajd pokazuje plakat.
    // Odrzuconą obietnicę (np. oszczędzanie energii w Safari) połykamy — zostaje plakat.
    try { var pr = video.play(); if (pr && pr.catch) pr.catch(noop); } catch (e) {}
  }
  function pauseVideo(video) { try { video.pause(); } catch (e) {} }

  function init() {
    // UWAGA: id #hero, #carousel, #cDots (i niżej #heroVideo, #heroGuide, #cPrev, #cNext, #cPause)
    // muszą być takie same w markupie hero wszystkich czterech stron.
    var heroSec = $('#hero'), track = $('#carousel'), dotsWrap = $('#cDots');
    if (!heroSec || !track || !dotsWrap) return null;
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    if (!slides.length) return null;
    var video = $('#heroVideo'), guide = $('#heroGuide');
    var heroContent = heroSec.querySelector('.hero__content');
    // Na slajdzie 3 gaśnie cały nagłówek, ale z drzewa dostępności wypada tylko to,
    // co pod nim (lead, przyciski, liczby galerii). <h1> to tytuł strony — czytnik
    // ekranu ma go znaleźć także wtedy, gdy na ekranie akurat jest infografika.
    var contentParts = heroContent ? Array.prototype.filter.call(heroContent.children, function (el) { return !el.classList.contains('hero__title'); }) : [];
    // Infografika (slajd 3) ma dłuższy czas: to tekst i rysunki do przeczytania,
    // a nie widoczek — w 6,5 s nikt nie zdąży obejrzeć czterech błędnych chwytów.
    // EDYCJA: czas slajdu w ms — zdjęcie (DUR), film (DUR_VIDEO), infografika (DUR_GUIDE).
    var cur = 0, timer = null, DUR = 6500, DUR_VIDEO = 14000, DUR_GUIDE = 16000, paused = false;
    // Nazwa slajdu z data-label: czytnik ekranu słyszy „Slajd 3: Jak trzymać rybę
    // do zdjęcia", a nie trzy identyczne „Slajd N", spośród których nie da się wybrać.
    dotsWrap.innerHTML = slides.map(function (s, i) {
      var label = s.getAttribute('data-label');
      return '<button class="dot" data-i="' + i + '" aria-label="Slajd ' + (i + 1) + (label ? ': ' + esc(label) : '') + '"></button>';
    }).join('');
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.dot'));
    // UWAGA: data-type slajdu w HTML („photo”, „video”, „guide”) wybiera czas, film i infografikę.
    function type(i) { return slides[i].getAttribute('data-type'); }

    // Powody wstrzymania zegara. Każdy nasłuch ustawia wyłącznie SWÓJ powód, a zegar
    // rusza dopiero, gdy nie zostaje żaden. Wcześniej nasłuchy wołały stop()/start()
    // wprost, więc jedno zdarzenie kasowało drugie: kliknięcie kropki wznawiało
    // zmianę slajdów pod kursorem i fokusem, a powrót do karty — za otwartym lightboxem.
    //   hover     — kursor nad nagłówkiem, infografiką albo sterowaniem
    //   focus     — fokus z klawiatury gdziekolwiek w #hero
    //   dialog    — otwarta nakładka (window.SPAL_Hero.stop/start)
    //   hidden    — karta w tle
    //   offscreen — hero przewinięte poza ekran
    var hold = { hover: false, focus: false, dialog: false, hidden: false, offscreen: false };
    function isHeld() { return hold.hover || hold.focus || hold.dialog || hold.hidden || hold.offscreen; }
    function setHold(reason, on) {
      on = !!on;
      if (hold[reason] === on) return;
      hold[reason] = on;
      start();
      syncVideo();
    }

    // Film gra tylko na swoim slajdzie i tylko wtedy, gdy ktoś może go zobaczyć:
    // hero na ekranie, karta aktywna, bez nakładki, bez wciśniętej pauzy i bez
    // ograniczenia ruchu (wtedy slajd 2 pokazuje plakat — to samo zdjęcie z lotu
    // ptaka). Kursor i fokus wstrzymują tylko zmianę slajdów, nie oglądany film.
    function syncVideo() {
      if (!video) return;
      if (type(cur) === 'video' && !paused && !reduce && !hold.offscreen && !hold.hidden && !hold.dialog) playVideo(video);
      else pauseVideo(video);
    }

    // Wygaszona warstwa dostaje inert + aria-hidden OD RAZU, choć na ekranie gaśnie
    // jeszcze przez chwilę — inaczej przez czas przejścia Tab trafiałby w niewidoczne linki,
    // a czytnik ekranu czytałby jednocześnie nagłówek hero i infografikę.
    function hideLayer(el, off) {
      if (!el) return;
      if (off) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); }
      else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
    }
    function setGuide(on) {
      if (!guide) return;
      var leaving = on ? heroContent : guide;
      // Fokus w warstwie, która właśnie gaśnie (np. strzałka ← na linku do
      // regulaminu), przepadłby na <body>. Przenosimy go na kropkę bieżącego slajdu.
      var lost = leaving && document.activeElement && leaving.contains(document.activeElement);
      heroSec.classList.toggle('is-guide', on);
      contentParts.forEach(function (el) { hideLayer(el, on); });
      hideLayer(guide, !on);
      // preventScroll: kropka jest w hero, ale gdy strona jest przewinięta,
      // zwykłe focus() podciągnęłoby widok z powrotem do góry.
      if (lost && dots[cur]) { try { dots[cur].focus({ preventScroll: true }); } catch (e) { dots[cur].focus(); } }
    }
    function go(i) {
      i = (i + slides.length) % slides.length;
      slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active'); dots[cur].removeAttribute('aria-current');
      cur = i; slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active');
      // aria-current: bez tego czytnik ekranu słyszy trzy przyciski i nie wie,
      // który slajd jest na ekranie — różnią się tylko szerokością i kolorem.
      dots[cur].setAttribute('aria-current', 'true');
      syncVideo();
      setGuide(type(cur) === 'guide');
    }
    function next() { go(cur + 1); }
    // Flagi sprawdzane WEWNĄTRZ start(), nie przez podmianę funkcji — inaczej
    // nasłuchiwacze trzymające starą referencję wznowiłyby mimo wciśniętej pauzy.
    // Po ręcznej zmianie slajdu (kropka, strzałka, klawisz, gest) też wołamy start(),
    // ale zegar rusza tylko, jeśli nic go nie wstrzymuje — kursor zwykle jest wtedy
    // nad kropką, a fokus na niej.
    function start() { stop(); if (reduce || paused || isHeld()) return; var t = type(cur), d = t === 'video' ? DUR_VIDEO : t === 'guide' ? DUR_GUIDE : DUR; timer = setTimeout(function () { timer = null; next(); start(); }, d); }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } }

    var nextBtn = $('#cNext'), prevBtn = $('#cPrev'), pauseBtn = $('#cPause');
    // Strzałki i pauza mają w HTML-u [hidden]: bez JavaScriptu byłyby martwymi
    // przyciskami w kolejności Tab. Pokazujemy je dopiero, gdy są podpięte.
    [nextBtn, prevBtn, pauseBtn].forEach(function (b) { if (b) b.hidden = false; });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); start(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(cur - 1); start(); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-i')); start(); }); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      // EDYCJA: etykiety pauzy; początkowa stoi też przy #cPause w HTML czterech stron.
      pauseBtn.setAttribute('aria-label', paused ? 'Wznów automatyczną zmianę slajdów' : 'Wstrzymaj automatyczną zmianę slajdów');
      start();
      syncVideo();
    });

    // Kursor wstrzymuje zegar tylko nad tym, co się czyta albo klika. Hero ma
    // wysokość ekranu (na stronie głównej; na podstronach ok. dwóch trzecich),
    // więc przy wstrzymaniu na całym #hero kursor leżący
    // gdziekolwiek na stronie zatrzymywał karuzelę na dobre i infografika ze
    // slajdu 3 sama nie pokazywała się nigdy. Nasłuch na #hero (zdarzenia
    // bąbelkują), bo strzałki i kropki są rodzeństwem karuzeli, a nie jej dziećmi.
    // Tylko mysz: stuknięcie palcem też wysyła „najechanie", które na telefonie
    // nie mija, dopóki nie stuknie się gdzie indziej.
    // UWAGA: klasy z HOVER_SEL muszą odpowiadać markupowi hero w HTML (zmiana nazw = zmiana tutaj).
    var HOVER_SEL = '.hero__content > *, .hcare__inner, .carousel__arrow, .carousel__dots, .carousel__pause';
    function engaged(el) { return !!(el && el.closest && heroSec.contains(el) && el.closest(HOVER_SEL)); }
    var ptr = window.PointerEvent ? 'pointer' : 'mouse';
    heroSec.addEventListener(ptr + 'over', function (e) { if (!e.pointerType || e.pointerType === 'mouse') setHold('hover', engaged(e.target)); });
    heroSec.addEventListener(ptr + 'out', function (e) { if (!e.pointerType || e.pointerType === 'mouse') setHold('hover', engaged(e.relatedTarget)); });
    // Fokus liczy się tylko z klawiatury (:focus-visible). Kliknięta myszą kropka
    // też dostaje fokus, ale mysz ma już swój powód (hover) — inaczej karuzela stałaby
    // po kliknięciu aż do kliknięcia gdzie indziej, choć kursor dawno z niej zjechał.
    function keyboardFocus(el) {
      if (!el || !heroSec.contains(el)) return false;
      try { return el.matches(':focus-visible'); } catch (e) { return true; }
    }
    heroSec.addEventListener('focusin', function (e) { setHold('focus', keyboardFocus(e.target)); });
    // W chwili focusout nowy cel fokusu nie jest jeszcze activeElement — sprawdzamy
    // po zdarzeniu. Przeskok fokusu między kropkami nie wznawia więc zegara.
    heroSec.addEventListener('focusout', function () { setTimeout(function () { setHold('focus', keyboardFocus(document.activeElement)); }, 0); });
    document.addEventListener('visibilitychange', function () { setHold('hidden', document.hidden); });
    // Poza ekranem karuzela stoi, a film nie gra. Bez tego wejście z kotwicy
    // (stanowiska.html#mapy) albo przewinięcie w dół w pierwszych sekundach kończyło
    // się pobraniem 1,1 MB filmu i odtwarzaniem go poza widokiem — preload="none"
    // nic wtedy nie dawał. rootMargin -84px: pas pod stałą nawigacją nie jest
    // „widocznym" hero; próg 10% — kilkupikselowy pasek u góry ekranu też nie.
    // EDYCJA: -84px = wysokość paska nawigacji (.nav__inner w styles.css) — zmieniaj obie wartości razem.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[entries.length - 1];
        setHold('offscreen', !en.isIntersecting || en.intersectionRatio < 0.1);
      }, { rootMargin: '-84px 0px 0px 0px', threshold: [0, 0.1] }).observe(heroSec);
    }

    // Gest przeciągnięcia — też na #hero: infografika leży NAD #carousel, więc
    // dotyk na niej nigdy by do karuzeli nie dotarł. Dotyk zaczęty na linku albo
    // przycisku to stuknięcie, nie gest. Liczy się tylko ruch wyraźnie poziomy —
    // pionowe przewijanie strony kciukiem nie przełącza slajdów po drodze.
    var x0 = null, y0 = 0;
    heroSec.addEventListener('touchstart', function (e) {
      var t = e.target;
      x0 = (e.touches.length > 1 || (t && t.closest && t.closest('a, button'))) ? null : e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    heroSec.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      // EDYCJA: 45 — minimalna długość poziomego gestu w px, która przełącza slajd.
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : go(cur - 1); start(); }
      x0 = null;
    }, { passive: true });
    heroSec.addEventListener('touchcancel', function () { x0 = null; }, { passive: true });
    // Strzałki tylko gdy fokus jest w hero. Wcześniej nasłuch wisiał na document:
    // ktoś czytający stopkę przewijał w tle niewidoczną karuzelę. Przy otwartej
    // nakładce strzałki przełączają zdjęcia w niej, nie slajdy pod spodem.
    heroSec.addEventListener('keydown', function (e) {
      if (dialogOpen()) return;
      if (e.key === 'ArrowRight') { next(); start(); }
      else if (e.key === 'ArrowLeft') { go(cur - 1); start(); }
    });

    go(0); start();
    // Nakładka ustawia własny powód wstrzymania — powrót do karty ani zdjęcie
    // kursora z hero nie wznowią karuzeli (i filmu) pod otwartym lightboxem.
    return { stop: function () { setHold('dialog', true); }, start: function () { setHold('dialog', false); } };
  }

  window.SPAL_Hero = init() || { stop: noop, start: noop };
})();
