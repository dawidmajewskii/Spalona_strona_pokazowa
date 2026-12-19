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
    // Obsługa opcjonalnego slajdu wideo z plakatem.
    // Odrzuconą obietnicę (np. oszczędzanie energii w Safari) połykamy — zostaje plakat.
    try { var pr = video.play(); if (pr && pr.catch) pr.catch(noop); } catch (e) {}
  }
  function pauseVideo(video) { try { video.pause(); } catch (e) {} }

  function init() {
    // UWAGA: id #hero, #carousel, #cDots (i niżej #heroVideo, #cPrev, #cNext, #cPause)
    // muszą być takie same w markupie hero wszystkich stron z karuzelą.
    var heroSec = $('#hero'), track = $('#carousel'), dotsWrap = $('#cDots');
    if (!heroSec || !track || !dotsWrap) return null;
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    if (!slides.length) return null;
    var video = $('#heroVideo');
    // EDYCJA: czas slajdu w ms — zdjęcie (DUR), film (DUR_VIDEO).
    var cur = 0, timer = null, DUR = 5000, DUR_VIDEO = 14000, paused = !!reduce;
    // Nazwa slajdu z data-label: czytnik ekranu słyszy opis slajdu,
    // a nie identyczne „Slajd N", spośród których nie da się wybrać.
    dotsWrap.innerHTML = slides.map(function (s, i) {
      var label = s.getAttribute('data-label');
      return '<button class="dot" data-i="' + i + '" aria-label="Slajd ' + (i + 1) + (label ? ': ' + esc(label) : '') + '"></button>';
    }).join('');
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.dot'));
    // UWAGA: data-type slajdu w HTML („photo”, „video”) wybiera czas i film.
    function type(i) { return slides[i].getAttribute('data-type'); }

    // Powody wstrzymania zegara. Każdy nasłuch ustawia wyłącznie SWÓJ powód, a zegar
    // rusza dopiero, gdy nie zostaje żaden. Wcześniej nasłuchy wołały stop()/start()
    // wprost, więc jedno zdarzenie kasowało drugie: kliknięcie kropki wznawiało
    // zmianę slajdów pod kursorem i fokusem, a powrót do karty — za otwartym lightboxem.
    //   hover     — kursor nad nagłówkiem albo sterowaniem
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

    function go(i) {
      i = (i + slides.length) % slides.length;
      slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active'); dots[cur].removeAttribute('aria-current');
      cur = i; slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active');
      // aria-current: bez tego czytnik ekranu słyszy przyciski i nie wie,
      // który slajd jest na ekranie — różnią się tylko szerokością i kolorem.
      dots[cur].setAttribute('aria-current', 'true');
      syncVideo();
    }
    function next() { go(cur + 1); }
    // Flagi sprawdzane WEWNĄTRZ start(), nie przez podmianę funkcji — inaczej
    // nasłuchiwacze trzymające starą referencję wznowiłyby mimo wciśniętej pauzy.
    // Po ręcznej zmianie slajdu (kropka, strzałka, klawisz, gest) też wołamy start(),
    // ale zegar rusza tylko, jeśli nic go nie wstrzymuje — kursor zwykle jest wtedy
    // nad kropką, a fokus na niej.
    function start() { stop(); if (paused || isHeld()) return; var d = type(cur) === 'video' ? DUR_VIDEO : DUR; timer = setTimeout(function () { timer = null; next(); start(); }, d); }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } }

    var nextBtn = $('#cNext'), prevBtn = $('#cPrev'), pauseBtn = $('#cPause');
    // Strzałki i pauza mają w HTML-u [hidden]: bez JavaScriptu byłyby martwymi
    // przyciskami w kolejności Tab. Pokazujemy je dopiero, gdy są podpięte.
    [nextBtn, prevBtn, pauseBtn].forEach(function (b) { if (b) b.hidden = false; });
    function setPaused(on) {
      paused = on;
      if (pauseBtn) {
        pauseBtn.setAttribute('aria-pressed', String(on));
        pauseBtn.title = on ? 'Wznów pokaz zdjęć' : 'Wstrzymaj pokaz zdjęć';
        pauseBtn.setAttribute('aria-label', pauseBtn.title);
      }
      start();
      syncVideo();
    }
    function choose(i) { setPaused(true); go(i); }
    if (nextBtn) nextBtn.addEventListener('click', function () { choose(cur + 1); });
    if (prevBtn) prevBtn.addEventListener('click', function () { choose(cur - 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { choose(+d.getAttribute('data-i')); }); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      setPaused(!paused);
    });
    if (window.matchMedia) window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) {
      reduce = e.matches;
      if (reduce) setPaused(true);
    });

    // Kursor wstrzymuje zegar tylko nad tym, co się czyta albo klika. Hero ma
    // wysokość ekranu (na stronie głównej; na podstronach ok. dwóch trzecich),
    // więc przy wstrzymaniu na całym #hero kursor leżący
    // gdziekolwiek na stronie zatrzymywał karuzelę na dobre. Nasłuch na #hero (zdarzenia
    // bąbelkują), bo strzałki i kropki są rodzeństwem karuzeli, a nie jej dziećmi.
    // Tylko mysz: stuknięcie palcem też wysyła „najechanie", które na telefonie
    // nie mija, dopóki nie stuknie się gdzie indziej.
    // UWAGA: klasy z HOVER_SEL muszą odpowiadać markupowi hero w HTML (zmiana nazw = zmiana tutaj).
    var HOVER_SEL = '.hero__copy > *, .hero-controls';
    // Wznowienie ma zadziałać także wtedy, gdy kursor lub fokus zostaje na przycisku.
    function engaged(el) {
      return !!(el && el.closest && heroSec.contains(el) && el.closest(HOVER_SEL) && !el.closest('#cPause'));
    }
    var ptr = window.PointerEvent ? 'pointer' : 'mouse';
    heroSec.addEventListener(ptr + 'over', function (e) { if (!e.pointerType || e.pointerType === 'mouse') setHold('hover', engaged(e.target)); });
    heroSec.addEventListener(ptr + 'out', function (e) { if (!e.pointerType || e.pointerType === 'mouse') setHold('hover', engaged(e.relatedTarget)); });
    // Fokus liczy się tylko z klawiatury (:focus-visible). Kliknięta myszą kropka
    // też dostaje fokus, ale mysz ma już swój powód (hover) — inaczej karuzela stałaby
    // po kliknięciu aż do kliknięcia gdzie indziej, choć kursor dawno z niej zjechał.
    function keyboardFocus(el) {
      if (!el || el === pauseBtn || !heroSec.contains(el)) return false;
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

    // Gest przeciągnięcia — na #hero. Dotyk zaczęty na linku albo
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
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { choose(cur + (dx < 0 ? 1 : -1)); }
      x0 = null;
    }, { passive: true });
    heroSec.addEventListener('touchcancel', function () { x0 = null; }, { passive: true });
    // Strzałki tylko gdy fokus jest w hero. Wcześniej nasłuch wisiał na document:
    // ktoś czytający stopkę przewijał w tle niewidoczną karuzelę. Przy otwartej
    // nakładce strzałki przełączają zdjęcia w niej, nie slajdy pod spodem.
    heroSec.addEventListener('keydown', function (e) {
      if (dialogOpen()) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); choose(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); choose(cur - 1); }
    });

    go(0); setPaused(paused);
    // Nakładka ustawia własny powód wstrzymania — powrót do karty ani zdjęcie
    // kursora z hero nie wznowią karuzeli (i filmu) pod otwartym lightboxem.
    return { stop: function () { setHold('dialog', true); }, start: function () { setHold('dialog', false); } };
  }

  window.SPAL_Hero = init() || { stop: noop, start: noop };
})();
