// Powiększenie zdjęć i map, wspólne dla strony głównej, galerii i stanowisk.
//
// Zdjęcie do pokazania to obiekt:
//   src, alt     adres i opis obrazka (bez src widać ikonę icon)
//   kind         'map' albo 'trophy', inne skalowanie niż zwykłe zdjęcie
//   sub, title   mała linijka i tytuł, note: dopisek, ribbon: napis na zdjęciu
//   facts        [[ikona, nazwa, wartość], ...]
//   book         adres rezerwacji, bookFrom: „od 16 maja”
//   plan         funkcja, która kładzie na mapie numery stanowisk
(() => {
  'use strict';
  const { esc, icon, kg, parseDate, stationLabel, imgUrl } = Spalona;

  function describe(shot) {
    const line = (name, value) => (value ? `<p class="lightbox__${name}">${esc(value)}</p>` : '');
    const facts = (shot.facts ?? []).filter(([, , value]) => value)
      .map(([name, label, value]) => `<div><dt>${icon(name)}${label}</dt><dd>${esc(value)}</dd></div>`).join('');
    const booking = shot.bookFrom ? `Rezerwuj ${shot.bookFrom}` : 'Rezerwuj to stanowisko';
    return line('sub', shot.sub) + line('title', shot.title) + line('note', shot.note) +
      (facts && `<dl class="lightbox__facts">${facts}</dl>`) +
      (shot.book ? `<a class="btn btn--gold lightbox__book" href="${esc(shot.book)}" target="_blank" rel="noopener noreferrer">${booking}</a>` : '');
  }

  function scene(shot, index, total) {
    const image = shot.src
      ? `<img class="lightbox__img${shot.kind ? ` lightbox__img--${shot.kind}` : ''}" src="${esc(shot.src)}" alt="${esc(shot.alt ?? shot.title)}">`
      : `<div class="lightbox__img lightbox__img--empty" role="img" aria-label="Brak zdjęcia">${icon(shot.icon)}</div>`;
    return `<div class="lightbox__media">${image}${shot.ribbon ? `<span class="lightbox__ribbon">${icon('trophy')}${esc(shot.ribbon)}</span>` : ''}</div>` +
      `<div class="lightbox__meta"><div class="lightbox__text">${describe(shot)}</div>` +
      (total > 1 ? `<p class="lightbox__counter">${index + 1} / ${total}</p>` : '') + '</div>';
  }

  Spalona.createLightbox = label => {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', label);
    dialog.innerHTML =
      `<button type="button" class="lightbox__close" aria-label="Zamknij" autofocus>${icon('close')}</button>` +
      '<div class="lightbox__stage"></div>' +
      '<div class="lightbox__arrows">' +
      `<button type="button" aria-label="Poprzednie zdjęcie">${icon('chevron-left')}</button>` +
      `<button type="button" aria-label="Następne zdjęcie">${icon('chevron-right')}</button></div>`;
    document.body.append(dialog);

    const stage = dialog.querySelector('.lightbox__stage');
    const [previous, next] = dialog.querySelectorAll('.lightbox__arrows button');
    let shots = [];
    let index = 0;

    function show(position) {
      const at = i => (i + shots.length) % shots.length;
      index = at(position);
      stage.innerHTML = scene(shots[index], index, shots.length);
      shots[index].plan?.(stage.querySelector('.lightbox__media'));
      // Sąsiednie zdjęcia wczytują się z wyprzedzeniem.
      for (const { src } of [shots[at(index + 1)], shots[at(index - 1)]]) if (src) new Image().src = src;
    }

    // Otwarcie dokłada wpis do historii, żeby „wstecz” w telefonie zamykało zdjęcie zamiast wychodzić ze strony.
    const inHistory = () => history.state?.lightbox === true;
    if (inHistory()) history.replaceState(null, '');   // strona odświeżona przy otwartym zdjęciu
    function open(list, at = 0) {
      if (!list.length) return;
      shots = list;
      show(at);
      previous.hidden = next.hidden = shots.length < 2;
      dialog.showModal();
      if (inHistory()) return;
      history.scrollRestoration = 'manual';
      history.pushState({ lightbox: true }, '');
    }
    dialog.addEventListener('close', () => { if (inHistory()) history.back(); });
    addEventListener('popstate', () => {
      if (inHistory()) return;
      if (dialog.open) dialog.close();
      history.scrollRestoration = 'auto';
    });

    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    // Klik obok zdjęcia zamyka okno, ale chybione dotknięcie strzałki już nie.
    dialog.addEventListener('click', e => {
      if (!e.target.closest('.lightbox__media, .lightbox__meta, .lightbox__arrows')) dialog.close();
    });
    dialog.addEventListener('keydown', e => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step || shots.length < 2) return;
      e.preventDefault();
      show(index + step);
    });

    // Przeciągnięcie w bok zmienia zdjęcie. Nie dotyczy dwóch palców, przycisków i przybliżonego widoku.
    let start = null;
    dialog.addEventListener('touchstart', e => {
      const busy = e.touches.length > 1 || visualViewport.scale > 1.01 || e.target.closest('a, button, .zoomed .plan-pan');
      start = busy ? null : e.touches[0];
    }, { passive: true });
    dialog.addEventListener('touchend', e => {
      if (!start || shots.length < 2) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // Odsyłacze do obrazków otwierają się w oknie, a z klawiszem Ctrl albo bez JavaScriptu jak zwykłe linki.
    function bindLinks(links, list) {
      links.forEach((link, i) => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', e => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          open(list, i);
        });
      });
    }

    return {
      dialog, open, bindLinks,
      close: () => dialog.close(),
      describe: shot => { stage.querySelector('.lightbox__text').innerHTML = describe(shot); },
    };
  };

  Spalona.catchShot = item => ({
    src: imgUrl(item.img),
    alt: [item.species, item.angler].filter(Boolean).join(', '),
    icon: 'fish',
    sub: item.weight > 0 ? item.species : '',
    title: item.weight > 0 ? kg(item.weight) : item.species || 'Połów',
    facts: [
      ['person', 'Łowca', item.angler],
      ['pin', 'Stanowisko', item.station ? stationLabel(item.station).replace('Stanowisko ', '') : ''],
      ['calendar', 'Data połowu', parseDate(item.date)?.long],
    ],
  });

  Spalona.stationShots = station => station.photos.map((src, i) => ({
    src,
    title: station.label,
    sub: station.zone + (station.photos.length > 1 ? `, ujęcie ${i + 1} z ${station.photos.length}` : ''),
    note: station.about,
    book: station.book,
    bookFrom: station.bookFrom,
  }));

  // Mapy stoją w HTML-u jako odsyłacze z obrazkiem, tytułem i opisem.
  Spalona.mapShots = links => Array.from(links, link => {
    const image = link.querySelector('img');
    return {
      kind: 'map',
      src: image.getAttribute('src'),
      alt: image.alt,
      title: link.querySelector('b').textContent,
      sub: link.querySelector('.mapcard__cap span').textContent,
    };
  });
})();
