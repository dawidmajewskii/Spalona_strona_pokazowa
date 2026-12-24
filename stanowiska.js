// Podstrona stanowisk: karty z filtrem strefy i liczby osób oraz mapy łowiska.
(() => {
  'use strict';
  const { getContent, loadContent, esc, icon, picker, plural } = Spalona;
  const $ = selector => document.querySelector(selector);
  const viewer = Spalona.createLightbox('Powiększone zdjęcie');
  const mapLinks = document.querySelectorAll('#mapGrid .mapcard');
  const mapShots = Spalona.mapShots(mapLinks);
  const NEW_TAB = '(otwiera system rezerwacji w nowej karcie)';
  let stations = [];

  function cardHTML(station, i) {
    const [cover] = station.photos;
    const tag = station.off || station.requirement;
    const describedBy = tag ? ` aria-describedby="tag-${i}${station.why ? ` why-${i}` : ''}"` : '';
    const mapUrl = Spalona.pageLink(`index.html?stanowisko=${encodeURIComponent(station.code)}#stanowiska`);
    const booking = station.bookFrom ? `Rezerwuj ${station.bookFrom}` : 'Rezerwuj';
    const sizes = 'sizes="(max-width: 600px) 110vw, (max-width: 900px) 65vw, min(40vw, 620px)"';
    const srcset = station.thumb ? ` srcset="${station.thumb} 800w, ${cover} 1280w" ${sizes}` : '';
    const action = (cover ? 'Powiększ zdjęcia: ' : 'Pokaż na mapie: ') + station.label;
    const image = cover ? `<img class="gcard__img" src="${esc(cover)}"${srcset} alt="" loading="lazy" decoding="async">`
      : Spalona.plan.preview(station.code) || `<span class="gcard__empty">${icon('pin')}</span>`;
    return `<button type="button" class="gcard__frame" aria-haspopup="dialog"${describedBy} aria-label="${esc(action)}">${image}` +
      (station.photos.length > 1 ? `<span class="gcard__badge">${icon('photo')}${station.photos.length}</span>` : '') +
      (tag ? `<span class="spot-requirement${station.off ? ' is-off' : ''}" id="tag-${i}">${esc(tag)}</span>` : '') +
      `<span class="gcard__foot"><b>${esc(station.label)}</b>${esc([station.zone, station.people].filter(Boolean).join(' · '))}` +
      (station.why ? `<span class="scard__why" id="why-${i}">${esc(station.why)}</span>` : '') + '</span></button>' +
      `<div class="scard__links"><a href="${esc(mapUrl)}" aria-label="${esc('Na mapie: ' + station.label)}">${icon('pin')}Na mapie</a>` +
      (station.book ? `<a class="scard__book" href="${esc(station.book)}"${describedBy} target="_blank" rel="noopener noreferrer" ` +
        `aria-label="${esc(`${booking}: ${station.label} ${NEW_TAB}`)}">${icon('calendar')}<span>${esc(booking)}</span></a>` : '') +
      '</div>';
  }

  function openStation(station) {
    if (station.photos.length) return viewer.open(Spalona.stationShots(station));
    if (Spalona.plan.has(station.code)) return viewer.open([planShot(station)]);
    viewer.open([{ icon: 'pin', title: station.label, sub: station.zone, note: station.about, book: station.book, bookFrom: station.bookFrom }]);
  }

  // Plan z numerami. Kliknięty numer zmienia opis obok mapy na dane tego stanowiska.
  function planShot(selected) {
    const about = station => ({
      title: station.label,
      sub: [station.zone, station.people].filter(Boolean).join(' · '),
      note: station.about,
      book: station.book,
      bookFrom: station.bookFrom,
    });
    return {
      ...mapShots[0],
      ...(selected && about(selected)),
      plan(media) {
        const mark = Spalona.plan.mount(media, stations, stations.indexOf(selected), i => {
          mark(i);
          viewer.describe(about(stations[i]));
        });
      },
    };
  }

  function filter() {
    const zone = $('#stZones').value;
    const pax = Number($('#stCapacity').value);
    const cards = [...$('#stGrid').children];
    cards.forEach((card, i) => { card.hidden = (zone && stations[i].zone !== zone) || (pax && stations[i].pax !== pax) || false; });
    const shown = cards.filter(card => !card.hidden).length;
    $('#stGrid').dataset.count = shown;
    $('#stClear').hidden = !zone && !pax;
    $('#stCount').textContent = shown === stations.length
      ? `${shown} ${plural(shown, 'stanowisko', 'stanowiska', 'stanowisk')}` : `${shown} z ${stations.length} stanowisk`;
    $('#stEmpty').hidden = shown > 0;
    $('#stEmpty').textContent = stations.length ? 'W tej strefie nie ma takiego stanowiska. Zmień strefę albo liczbę osób.' : 'Nie ma teraz żadnych stanowisk do pokazania.';
  }

  function render() {
    const grid = $('#stGrid');
    const zones = $('#stZones');
    const focused = grid.contains(document.activeElement) ? document.activeElement.closest('.gcard').dataset.code : null;
    const chosen = zones.value;
    stations = Spalona.stations(getContent());
    Spalona.syncPage(getContent());

    zones.replaceChildren(new Option('Wszystkie strefy', ''), ...Spalona.stationZones(stations).map(zone => new Option(zone, zone)));
    for (const option of zones.options) option.dataset.count = stations.filter(station => !option.value || station.zone === option.value).length;
    zones.value = [...zones.options].some(option => option.value === chosen) ? chosen : '';
    $('.st-bar').hidden = !stations.length;

    grid.replaceChildren(...stations.map((station, i) => {
      const card = document.createElement('figure');
      card.className = 'gcard';
      card.dataset.code = station.code;
      card.classList.toggle('is-off', Boolean(station.off));
      if (station.edited) card.id = 'podglad';
      card.innerHTML = cardHTML(station, i);
      card.firstChild.addEventListener('click', () => openStation(station));
      return card;
    }));
    picker(zones);
    picker($('#stCapacity'));
    filter();
    describeForSearch();
    if (focused) [...grid.children].find(card => card.dataset.code === focused)?.firstChild.focus();
  }

  // Lista stanowisk dla wyszukiwarek
  function describeForSearch() {
    const site = new URL('.', $('link[rel="canonical"]').href).href;
    $('#stLd').textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Stanowiska wędkarskie, Łowisko Spalona',
      itemListElement: stations.map((station, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Place',
          name: station.label,
          description: `${station.zone}, ${station.people}`,
          url: station.url,
          image: station.photos[0] && site + station.photos[0],
          containedInPlace: { '@id': site + '#lowisko' },
        },
      })),
    }).replaceAll('<', '\\u003c');
  }

  $('#stZones').addEventListener('change', filter);
  $('#stCapacity').addEventListener('change', filter);
  $('#stClear').addEventListener('click', () => {
    $('#stZones').value = $('#stCapacity').value = '';
    picker($('#stCapacity'));
    picker($('#stZones')).focus({ preventScroll: true });
    filter();
  });
  viewer.bindLinks(mapLinks, [planShot(), ...mapShots.slice(1)]);

  // Na treść z serwera czekamy najwyżej 1,5 s, potem karty powstają z listy wbudowanej.
  // Spóźniona odpowiedź rysuje je od nowa, a przy otwartym zdjęciu dopiero po jego zamknięciu.
  let ready = false;
  function start() {
    if (ready) return;
    ready = true;
    render();
    Spalona.fixHash();
  }
  const timer = setTimeout(start, 1500);
  loadContent().then(() => {
    clearTimeout(timer);
    if (!ready) start();
    else if (viewer.dialog.open) viewer.dialog.addEventListener('close', render, { once: true });
    else render();
  });
})();
