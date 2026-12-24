// Galeria połowów: karty ze zdjęciami, filtr gatunku i stanowiska, sortowanie.
(() => {
  'use strict';
  const { getContent, loadContent, contentSource, esc, kg, number, plural, icon, picker, parseDate, stationLabel } = Spalona;
  const $ = selector => document.querySelector(selector);
  const viewer = Spalona.createLightbox('Powiększone zdjęcie połowu');
  const state = { species: 'all', station: 'all', sort: 'weight' };
  let catches = [];
  let visible = [];

  // „Karp” obejmuje też karpie pełnołuskie.
  const isSpecies = (fish, species) => species === 'all' || fish.species === species || (species === 'Karp' && fish.species === 'Karp pełnołuski');
  const isStation = (fish, station) => station === 'all' || fish.station === station;
  const count = (species, station) => catches.filter(fish => isSpecies(fish, species) && isStation(fish, station)).length;

  function readCatches(content) {
    catches = Spalona.list(content.gallery).map(fish => ({
      ...fish,
      weight: Number(fish.weight) || 0,
      species: fish.species ?? '',
      station: String(fish.station ?? '').trim(),
      date: fish.date ?? '',
    }));
    for (const fish of catches) fish.card = buildCard(fish);
  }

  function buildCard(fish) {
    const photo = Spalona.imgUrl(fish.img);
    const date = parseDate(fish.date)?.short;
    const weight = fish.weight > 0 ? kg(fish.weight) : '';
    const title = [fish.species, weight].filter(Boolean).join(' ') || 'Połów';
    const place = [fish.station && stationLabel(fish.station), date].filter(Boolean).join(' · ');
    const card = document.createElement('figure');
    card.className = 'gcard';
    if (Spalona.isEdited(fish)) card.id = 'podglad';
    const about = [title, place, fish.angler].filter(Boolean).join(', ');
    card.innerHTML = `<button type="button" class="gcard__frame" aria-haspopup="dialog" aria-label="${esc('Powiększ: ' + about)}">` +
      (photo ? `<img class="gcard__img" src="${esc(photo)}" alt="" loading="lazy" decoding="async">` : `<span class="gcard__empty">${icon('fish')}</span>`) +
      `<span class="gcard__badge gcard__badge--gold">${icon('trophy')}Big Fish</span>` +
      `<span class="gcard__foot"><b>${esc(title)}</b>${esc(place)}${fish.angler ? `<small>${esc(fish.angler)}</small>` : ''}</span></button>`;
    card.firstChild.addEventListener('click', () => {
      viewer.open(visible.map(item => ({ ...Spalona.catchShot(item), ribbon: isBiggest(item) ? 'Big Fish' : '' })), visible.indexOf(fish));
    });
    return card;
  }

  // „Big Fish” to najcięższa ryba wśród pokazanych, o ile jest z czym ją porównać.
  function isBiggest(fish) {
    const weighed = visible.filter(item => item.weight > 0);
    return weighed.length > 1 && fish === weighed.reduce((best, item) => (item.weight > best.weight ? item : best));
  }

  function fillSelect(select, options, value) {
    select.replaceChildren(...options.map(([key, label, amount]) => {
      const option = new Option(label, key);
      if (amount !== undefined) option.dataset.count = amount;
      return option;
    }));
    select.value = value;
    picker(select);
  }

  // Liczby przy opcjach uwzględniają drugi filtr.
  function renderFilters() {
    const used = [...new Set(catches.map(fish => fish.station).filter(Boolean))];
    const known = Spalona.stations(getContent(), true).map(station => station.code).filter(code => used.includes(code));
    const stations = [...known, ...used.filter(code => !known.includes(code)).sort()];
    const species = CONFIG.species.filter(name => count(name, 'all'));
    fillSelect($('#galSpecies'), [['all', 'Wszystkie gatunki', count('all', state.station)], ...species.map(name => [name, name, count(name, state.station)])], state.species);
    fillSelect($('#galStation'), [
      ['all', 'Wszystkie stanowiska', count(state.species, 'all')],
      ...stations.map(code => [code, stationLabel(code), count(state.species, code)]),
    ], state.station);
    fillSelect($('#galSort'), [['weight', 'Od największych'], ['new', 'Od najnowszych']], state.sort);
    $('#galStationsGroup').hidden = !stations.length;
  }

  function render() {
    const byWeight = (a, b) => b.weight - a.weight;
    const byDate = (a, b) => b.date.localeCompare(a.date);
    const order = state.sort === 'weight' ? [byWeight, byDate] : [byDate, byWeight];
    visible = catches.filter(fish => isSpecies(fish, state.species) && isStation(fish, state.station))
      .sort((a, b) => order[0](a, b) || order[1](a, b));
    for (const fish of visible) fish.card.classList.toggle('gcard--biggest', isBiggest(fish));

    const grid = $('#galGrid');
    grid.replaceChildren(...visible.map(fish => fish.card));
    grid.dataset.count = visible.length;
    grid.hidden = !visible.length;

    const filtered = state.species !== 'all' || state.station !== 'all' || state.sort !== 'weight';
    const empty = !catches.length;
    $('#galClear').hidden = !filtered;
    $('#galToolbar').hidden = $('#galCount').hidden = empty;
    $('#galCount').innerHTML = [`${visible.length} ${plural(visible.length, 'połów', 'połowy', 'połowów')}`,
      state.species !== 'all' && esc(state.species), state.station !== 'all' && esc(stationLabel(state.station))].filter(Boolean).join(' · ') +
      (state.sort === 'new' ? '<span class="gal-count__order">Od najnowszych</span>' : '');

    // Pusta galeria to co innego niż brak odpowiedzi serwera albo filtr bez wyników.
    $('#galEmpty').hidden = visible.length > 0;
    $('#galReset').hidden = empty;
    $('#galEmptyCta').hidden = !empty;
    let message = 'Nie ma tu jeszcze zdjęć połowów.';
    if (!empty) message = 'Takich połowów nie ma w galerii. Zmień gatunek albo stanowisko.';
    else if (contentSource() === 'default') message = 'Nie udało się wczytać galerii. Odśwież stronę za chwilę.';
    $('#galEmpty p').textContent = message;
  }

  function renderSummary() {
    const summary = $('#galHeroMeta');
    const heaviest = species => Math.max(0, ...catches.filter(fish => isSpecies(fish, species)).map(fish => fish.weight));
    const stats = [[catches.length, '', plural(catches.length, 'połów', 'połowy', 'połowów')],
      [heaviest('Karp'), 'kg', 'najcięższy karp'], [heaviest('Amur'), 'kg', 'najcięższy amur']];
    summary.hidden = !catches.length;
    summary.innerHTML = stats.filter(([value]) => value).map(([value, unit, label]) =>
      `<p class="gal-stat"><b>${number(value)}${unit && `<i>${unit}</i>`}</b>${label}</p>`).join('');
  }

  function setFilter(name, value) {
    state[name] = value;
    renderFilters();
    render();
  }
  function reset() {
    Object.assign(state, { species: 'all', station: 'all', sort: 'weight' });
    renderFilters();
    render();
    picker($('#galSpecies')).focus({ preventScroll: true });
  }
  $('#galSpecies').addEventListener('change', e => setFilter('species', e.target.value));
  $('#galStation').addEventListener('change', e => setFilter('station', e.target.value));
  $('#galSort').addEventListener('change', e => setFilter('sort', e.target.value));
  $('#galClear').addEventListener('click', reset);
  $('#galReset').addEventListener('click', reset);

  loadContent(6000).then(content => {
    Spalona.syncPage(content);
    readCatches(content);
    renderFilters();
    render();
    renderSummary();
    Spalona.fixHash();
  });
})();
