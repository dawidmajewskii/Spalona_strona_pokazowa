// === Łowisko Spalona — wspólna mechanika nakładki #galLightbox ===
// Jedna kopia dla trzech podstron: galerii połowów, stanowisk (zdjęcia + mapy)
// i map na stronie głównej. Moduł bierze na siebie WYŁĄCZNIE to, co było we
// wszystkich trzech identyczne: otwieranie i zamykanie nakładki, blokadę
// przewijania, wygaszanie tła (inert + aria-hidden), pułapkę focusa, klawiaturę,
// gest przeciągnięcia, wpis w historii (systemowe „wstecz” zamyka nakładkę),
// animację wejścia sceny i przedładowanie sąsiednich obrazów.
// CAŁE renderowanie zostaje w plikach podstron — moduł woła przekazany callback
// i podaje mu element sceny (#lbStage). Dzięki temu unikalne panele (wstążka
// „Big Fish" w galerii, przycisk „Rezerwuj" na stanowiskach) nie wchodzą tu wcale.
//
// Użycie:
//   var lb = SPAL_Lightbox.create({
//     count:  function () { return lista.length; },              // ile pozycji — czytane NA ŻYWO
//     item:   function (i) { return lista[i] || null; },          // pozycja i
//     render: function (stage, item, pos, total) { ... },         // wypełnia #lbStage
//     src:    function (item) { return item && item.src; },       // URL do przedładowania (opcjonalne)
//     bg:     ['#site'],                                          // co wygasić na czas otwarcia
//     onOpen:  function () {},                                    // np. window.SPAL_Hero.stop()
//     onClose: function () {},                                    // np. window.SPAL_Hero.start()
//     box: '#galLightbox'                                         // opcjonalnie inny markup nakładki
//   });
//   lb.open(pos, trigger); lb.close(); lb.step(1); lb.render(); lb.isOpen();
//
// Jedno miejsce indeksuje listę: moduł woła item(i), a render()/src() dostają
// gotową pozycję. Nie ma trzech niezależnych akcesorów, które mogłyby się
// rozjechać po zmianie źródła danych.
//
// KONTRAKT listy `bg`: podawaj duże kontenery bez własnego aria-hidden w markupie
// (np. '#site' albo '.skip-link', '#nav', '#tresc', '.footer'). setBgInert(false)
// zdejmuje inert i aria-hidden bezwarunkowo — element z aria-hidden="true"
// wpisanym na stałe (jak dekoracyjna .wave-top) straciłby go po pierwszym
// zamknięciu i byłby potem ogłaszany przez czytniki ekranu. Dzieci takiego
// kontenera zachowują swoje atrybuty, bo ruszamy tylko sam kontener.
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // W nakładce fokusowalne są przyciski sterowania oraz ewentualny link akcji
  // (.lightbox__book na stanowiskach). Zakres jest wspólny dla wszystkich stron.
  var FOCUSABLE = 'button:not([disabled]), a[href]';

  function noop() {}

  // Przeładowanie (albo odtworzenie karty przez telefon) z otwartą nakładką: wpis „spalLb”
  // został w historii, a nakładki już nie ma. Sprzątamy od razu przy wczytaniu pliku — w create()
  // było za późno: tryb 'manual' z tego wpisu zdążył zablokować odtworzenie przewinięcia
  // (strona wracała na górę). Martwy krok „wstecz” po takim przeładowaniu zostaje — tak działa pushState.
  try { if (history.state && history.state.spalLb) { history.replaceState(null, ''); history.scrollRestoration = 'auto'; } } catch (e) {}

  function create(opts) {
    opts = opts || {};
    var sel = opts.box || '#galLightbox';
    var box = document.querySelector(sel);

    // Brak markupu nakładki — zwracamy atrapę, żeby wywołujący nie musiał
    // bronić się null-em przy każdym otwarciu. Ostrzegamy głośno, bo literówka
    // w HTML dawałaby inaczej ciche „nic się nie dzieje".
    if (!box) {
      if (window.console) console.warn('SPAL_Lightbox: brak elementu ' + sel + ' — nakładka nieaktywna.');
      return { open: noop, close: noop, step: noop, render: noop, isOpen: function () { return false; } };
    }
    // Jedna instancja na nakładkę: powtórne create() nie może podpiąć drugiego
    // keydown ani drugiego klika w strzałki (strzałka przesuwałaby o dwie pozycje).
    if (box.spalLb) {
      if (window.console) console.warn('SPAL_Lightbox: instancja dla ' + sel + ' już istnieje — zwracam istniejącą, nowe opcje są ignorowane.');
      return box.spalLb;
    }

    var lb = { open: false, pos: 0, trigger: null };

    function count() { return opts.count ? (opts.count() || 0) : 0; }
    function item(i) { return opts.item ? opts.item(i) : null; }

    // ---------- historia ----------
    // Otwarcie dokłada wpis do historii, więc systemowe „wstecz” (przycisk albo gest
    // na Androidzie, gest od krawędzi na iOS) zamyka powiększenie, zamiast wyprowadzać
    // ze strony (z utratą filtra i miejsca w galerii). Zamknięcie ×, Esc albo tłem
    // zdejmuje ten wpis (history.back), żeby nie zostawał martwy krok „wstecz”.
    function lbEntry() { try { return !!(history.state && history.state.spalLb); } catch (e) { return false; } }
    // history.back() z close() kończy się asynchronicznie (popstate przychodzi później). Ponowne
    // otwarcie w tym czasie (Esc i od razu Enter, dwa szybkie stuknięcia) czeka na ten popstate —
    // inaczej spóźnione „wstecz” zamykało świeżo otwartą nakładkę albo zostawiało stronę zablokowaną.
    var backPending = false, backT = 0, reopen = null;
    function backDone() {
      backPending = false; clearTimeout(backT);
      if (reopen) { var r = reopen; reopen = null; open(r[0], r[1]); }
    }

    // ---------- scena ----------
    function render() {
      var n = count();
      if (!n) return;
      lb.pos = (lb.pos + n) % n;                     // zawijanie w obie strony
      var stage = box.querySelector('#lbStage');
      if (!stage) return;
      opts.render(stage, item(lb.pos), lb.pos, n);   // markup buduje podstrona, nie moduł
      // UWAGA: animacja szuka w scenie klas .lightbox__media i .lightbox__meta (budują je gallery.js,
      // stanowiska.js i app.js) — bez nich scena pojawi się bez animacji wejścia.
      if (!reduce) {
        var media = stage.querySelector('.lightbox__media'), meta = stage.querySelector('.lightbox__meta');
        [media, meta].forEach(function (el, k) {
          if (!el) return;
          // EDYCJA: wejście sceny — keyframes lbIn w styles.css, 0,4 s; panel opisu startuje 60 ms później.
          el.style.animation = 'none'; void el.offsetWidth;
          el.style.animation = 'lbIn .4s var(--ease) ' + (k * 60) + 'ms both';
        });
      }
      if (opts.src) {                                // przedładowanie sąsiadów
        [1, -1].forEach(function (d) {
          var s = opts.src(item((lb.pos + d + n) % n));
          if (s) { var im = new Image(); im.src = s; }
        });
      }
    }

    // ---------- tło ----------
    function bgEls() {
      return (opts.bg || []).map(function (s) { return document.querySelector(s); }).filter(Boolean);
    }
    function setBgInert(on) {
      bgEls().forEach(function (el) {
        if (on) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); }
        else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
      });
    }

    // ---------- otwieranie / zamykanie ----------
    function open(pos, trigger) {
      if (!count()) return;
      if (backPending) { reopen = [pos, trigger]; return; }
      lb.open = true;
      // Po „dalej” albo przeładowaniu wpis już jest — drugi by się nawarstwił.
      // scrollRestoration 'manual' na czas wpisu: powrót po historii nie przewija strony
      // (inaczej po obrocie telefonu przy otwartej nakładce gość lądował daleko od karty).
      if (!lbEntry()) { try { history.scrollRestoration = 'manual'; history.pushState({ spalLb: 1 }, ''); } catch (e) {} }
      // `pos || 0` jest CELOWE: mapy otwierają się przez +getAttribute('data-map'),
      // co przy braku atrybutu daje NaN i pustą scenę. Nie „sprzątać" tego.
      lb.pos = pos || 0;
      lb.trigger = trigger || document.activeElement;
      box.hidden = false; box.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      // Poziomy gest w nakładce zmienia zdjęcie — Chrome nie może go wziąć za „wstecz”.
      document.documentElement.style.overscrollBehaviorX = 'none';
      if (opts.onOpen) opts.onOpen();                // np. karuzela hero nie przewija się za nakładką
      render();
      // Focus i wygaszenie tła DOPIERO po .is-open: dopóki .lightbox ma
      // visibility:hidden, focus() jest po cichu ignorowany (pułapka Tab nigdy
      // się nie uruchamia), a aria-hidden nałożone zanim focus opuści tło jest
      // przez przeglądarkę blokowane („descendant retained focus").
      requestAnimationFrame(function () {
        if (!lb.open) return;                        // zamknięta, zanim zdążyła się pokazać
        box.classList.add('is-open');
        var close = box.querySelector('#lbClose'); if (close) close.focus();
        setBgInert(true);
      });
    }

    // fromHistory === true tylko z popstate. Porównanie ścisłe: close wisi też wprost
    // jako obsługa kliknięcia (× i tło) i dostaje wtedy obiekt zdarzenia.
    function close(fromHistory) {
      if (!lb.open) return;
      lb.open = false;
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      document.documentElement.style.overscrollBehaviorX = '';
      setBgInert(false);                             // inert zdjąć PRZED przywróceniem focusa
      if (reduce) { box.hidden = true; }
      else {
        // Oba strażniki działają na każdej stronie (dawniej były opcją włączoną
        // tylko na stronie głównej). Bez nich `transitionend` bąbelkujący
        // z .lightbox__close/.lightbox__nav ucinał zanikanie, a słuchacz
        // pozostawiony przez zamknięcie chował nakładkę otwartą ponownie w ciągu
        // ~350 ms (Esc + Enter, podwójne stuknięcie w tło) — strona zostawała
        // zablokowana: overflow:hidden i inert na tle, a nakładka niewidoczna.
        var done = function (e) {
          if (e && e.target !== box) return;          // transitionend bąbelkuje z przycisków
          if (lb.open) return;                       // ktoś zdążył otworzyć nakładkę ponownie
          box.hidden = true; box.removeEventListener('transitionend', done);
        };
        box.addEventListener('transitionend', done);
        // EDYCJA: zapas (ms), gdy transitionend nie nadejdzie; musi przekraczać zanikanie
        // .lightbox w styles.css (opacity 0,35 s).
        setTimeout(function () { if (!lb.open) box.hidden = true; }, 400);
      }
      if (opts.onClose) opts.onClose();
      if (lb.trigger && lb.trigger.focus) lb.trigger.focus();
      // Na końcu, po onClose i fokusie: popstate przyjdzie później i niczego już nie zamyka.
      if (fromHistory !== true && lbEntry()) {
        backPending = true;
        // EDYCJA: zapas (ms), gdyby popstate po history.back() nie nadszedł.
        backT = setTimeout(backDone, 600);
        try { history.back(); } catch (e) { backDone(); }
      }
    }

    function step(d) { lb.pos += d; render(); }

    // ---------- pułapka focusa ----------
    function trapFocus(e) {
      var f = box.querySelectorAll(FOCUSABLE);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    // ---------- kontrolki nakładki i klawiatura ----------
    // UWAGA: identyfikatory lbClose, lbPrev, lbNext, lbBackdrop i lbStage muszą istnieć w markupie
    // nakładki w index.html, galeria.html i stanowiska.html; brak elementu po cichu wyłącza daną funkcję.
    function onClick(s, fn) { var el = box.querySelector(s); if (el) el.addEventListener('click', fn); }
    onClick('#lbClose', close);
    onClick('#lbPrev', function () { step(-1); });
    onClick('#lbNext', function () { step(1); });
    onClick('#lbBackdrop', close);

    // Gest przeciągnięcia: w lewo — następne, w prawo — poprzednie. Na całej nakładce
    // (zdjęcie, opis, tło), bo palec rzadko trafia dokładnie w zdjęcie. Pomijamy dwa palce
    // (szczypanie), dotyk zaczęty na przycisku lub linku i powiększony widok (przesuwanie
    // zbliżenia). Ruch musi być wyraźnie poziomy — pionowy przewija opis.
    var sx = null, sy = 0;
    box.addEventListener('touchstart', function (e) {
      var t = e.target, vv = window.visualViewport;
      sx = (e.touches.length > 1 || (t && t.closest && t.closest('a, button, .zoomed .plan-pan')) || (vv && vv.scale > 1.01)) ? null : e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      // EDYCJA: 50 — minimalna długość poziomego gestu w px.
      if (lb.open && count() > 1 && Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    box.addEventListener('touchcancel', function () { sx = null; }, { passive: true });

    // „wstecz” zdjęło wpis nakładki — zamykamy ją. Wpis wrócił („dalej”) — nic nie otwieramy.
    window.addEventListener('popstate', function () {
      if (backPending && !lbEntry()) {               // to nasze history.back() z close()
        setTimeout(function () { if (!lb.open) { try { history.scrollRestoration = 'auto'; } catch (e) {} } }, 0);
        backDone();
        return;
      }
      if (lbEntry()) return;
      if (lb.open) close(true);
      setTimeout(function () { try { history.scrollRestoration = 'auto'; } catch (e) {} }, 0);
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.open) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); lb.pos = 0; render(); }
      else if (e.key === 'End') { e.preventDefault(); lb.pos = count() - 1; render(); }
      else if (e.key === 'Tab') { trapFocus(e); }
    });

    // Instancja zapamiętana na elemencie nakładki — sprawdza ją początek create().
    box.spalLb = {
      open: open, close: close, step: step, render: render,
      isOpen: function () { return lb.open; },
    };
    return box.spalLb;
  }

  // UWAGA: w HTML ten plik musi stać przed skryptem podstrony — gallery.js i stanowiska.js wołają
  // create() bez sprawdzenia (app.js sprawdza i bez modułu zostawia mapy jako zwykłe linki).
  window.SPAL_Lightbox = { create: create };
})();
