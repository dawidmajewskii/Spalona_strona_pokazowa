// Zgody na mapę Google oraz filmy z YouTube i Facebooka. Decyzja jest zapamiętana i wspólna dla całej strony.
(() => {
  'use strict';
  // Zmiana celu albo zakresu zgody wymaga nowej wersji: goście zobaczą wtedy pytanie jeszcze raz.
  const VERSION = '2026-12-24';
  const KEY = 'spalona.consent';
  const DAY = 24 * 60 * 60 * 1000;
  const LIFETIME = 180 * DAY;   // tyle samo podają okna niżej i polityka prywatności
  // pair: druga usługa tej samej firmy. Okno proponuje obie naraz, ale zawsze z wyborem tylko jednej.
  const SERVICES = {
    maps: { title: 'Mapa Google', firm: 'Google', use: 'pokazania mapy', only: 'Tylko mapa', both: 'Mapa i filmy', pair: 'youtube' },
    youtube: { title: 'Filmy z YouTube', firm: 'Google', use: 'odtwarzania filmów', only: 'Tylko filmy', both: 'Filmy i mapa', pair: 'maps' },
    facebook: { title: 'Filmy z Facebooka', firm: 'Meta', use: 'odtwarzania filmów' },
  };
  const NAMES = Object.keys(SERVICES);

  let canStore = true;   // false = przeglądarka nie pozwala zapisać, decyzja działa tylko na otwartej stronie
  let current = read();
  write(current);

  // Doba zapasu, bo zegar w telefonie bywa cofany.
  function isValid(entry) {
    return typeof entry?.allowed === 'boolean' && entry.at <= Date.now() + DAY &&
      entry.expires === entry.at + LIFETIME && entry.expires > Date.now();
  }

  function read() {
    const record = { version: VERSION };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved?.version !== VERSION) return record;
      for (const name of NAMES) if (isValid(saved[name])) record[name] = saved[name];
      if (saved.mapOff && record.maps?.allowed) record.mapOff = true;
    } catch {
      // Uszkodzony wpis albo brak dostępu do pamięci znaczy to samo: nie ma decyzji.
    }
    return record;
  }

  function write(record) {
    try {
      if (NAMES.some(name => record[name])) localStorage.setItem(KEY, JSON.stringify(record));
      else localStorage.removeItem(KEY);
      canStore = true;
    } catch {
      canStore = false;
      // Nieudany zapis odmowy nie może zostawić w pamięci dawnej zgody.
      try {
        localStorage.removeItem(KEY);
      } catch {
        // Pamięć jest całkiem zablokowana, więc nic w niej nie zostało.
      }
    }
  }

  function update(record) {
    current = record;
    dispatchEvent(new Event('spalona:consent'));
  }

  // Zmiana zaczyna od pamięci przeglądarki, bo druga karta mogła w tym czasie zapisać swoją część.
  function change(edit) {
    const record = canStore ? read() : structuredClone(current);
    edit(record);
    write(record);
    update(record);
  }

  function decide(choices) {
    change(record => {
      const at = Date.now();
      for (const [name, allowed] of Object.entries(choices)) record[name] = { allowed, at, expires: at + LIFETIME };
      if (!record.maps?.allowed) delete record.mapOff;
    });
  }

  function sync() {
    if (!canStore) return;
    const record = read();
    if (JSON.stringify(record) !== JSON.stringify(current)) update(record);
  }

  // true = zgoda, false = odmowa, null = brak ważnej decyzji
  const value = name => (isValid(current[name]) ? current[name].allowed : null);

  // ---------- Okna ----------

  // buttons: [napis, funkcja]. Zamknięcie krzyżykiem albo klawiszem Esc niczego nie zapisuje.
  function showDialog(title, body, buttons) {
    document.querySelector('.cookie-dialog')?.remove();
    const dialog = document.createElement('dialog');
    dialog.className = 'cookie-dialog';
    dialog.setAttribute('aria-labelledby', 'cookieTitle');
    dialog.setAttribute('aria-describedby', 'cookieInfo');
    dialog.innerHTML = `<h2 id="cookieTitle" tabindex="-1" autofocus>${title}</h2>${body}` +
      '<a href="polityka-prywatnosci.html#uslugi-zewnetrzne" target="_blank" rel="noopener noreferrer">Polityka prywatności i czas działania cookies</a>' +
      `<div class="cookie-actions">${buttons.map(([text]) => `<button type="button" class="btn btn--navy">${text}</button>`).join('')}</div>` +
      `<button type="button" class="cookie-close" aria-label="Zamknij bez zmian">${Spalona.icon('close')}</button>`;
    dialog.addEventListener('close', () => dialog.remove());
    dialog.querySelector('.cookie-close').addEventListener('click', () => dialog.close());
    dialog.querySelectorAll('.cookie-actions button').forEach((button, i) => {
      button.addEventListener('click', () => {
        const ticked = Array.from(dialog.querySelectorAll('input:checked'), box => box.name);
        dialog.close();
        buttons[i][1](ticked);
      });
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  const answer = (names, allowed) => decide(Object.fromEntries(names.map(name => [name, allowed])));
  const purpose = use => `w celu ${use}, zabezpieczenia usługi oraz własnych statystyk i reklam.`;

  // done rusza od razu przy ważnej zgodzie, a bez niej dopiero po jej udzieleniu.
  function ask(name, done) {
    sync();
    if (value(name)) return done();
    const service = SERVICES[name];
    // Drugiej usługi nie proponujemy, gdy gość już się na nią zgodził.
    const pair = service.pair && !value(service.pair) ? service.pair : null;
    const asked = NAMES.filter(n => n === name || n === pair);
    const accept = names => () => {
      answer(names, true);
      done();
    };
    const buttons = pair ? [[service.only, accept([name])], [service.both, accept(asked)]] : [['Akceptuję', accept(asked)]];
    showDialog(pair ? 'Mapa Google i filmy z YouTube' : service.title,
      `<p id="cookieInfo">${service.firm} otrzyma Twój adres IP i dane przeglądarki, które mogą trafić do USA. ` +
        `Może zapisywać i odczytywać pliki cookie ${purpose(asked.map(n => SERVICES[n].use).join(' i '))}</p>` +
      '<p class="cookie-note">Zgoda jest dobrowolna i działa 180 dni. Wycofasz ją w każdej chwili w „Ustawieniach cookies” w stopce. ' +
        'Stronę prowadzi Gospodarstwo Rybackie „Strefa Ciszy”.</p>',
      [['Odrzucam', () => answer(asked, false)], ...buttons]);
  }

  function statusText(name) {
    const allowed = value(name);
    if (allowed === null) return 'Nie wybrano.';
    const day = time => new Date(time).toLocaleDateString('pl-PL');
    const { at, expires } = current[name];
    return allowed ? `Zgoda z ${day(at)}, ważna do ${day(expires)}.` : `Odmowa z ${day(at)}.`;
  }

  function openSettings() {
    sync();
    showDialog('Ustawienia cookies',
      '<p id="cookieInfo">Zaznacz, co strona może wczytywać. Wybrana firma otrzyma Twój adres IP i dane przeglądarki, które mogą trafić do USA. ' +
        'Zgoda jest dobrowolna, działa 180 dni i wycofasz ją tutaj w każdej chwili.</p>' +
      Object.entries(SERVICES).map(([name, service]) =>
        `<label class="cookie-choice"><input type="checkbox" name="${name}"${value(name) ? ' checked' : ''}>` +
        `<span><b>${service.title}</b> ${service.firm} może używać plików cookie ${purpose(service.use)} <i>${statusText(name)}</i></span></label>`).join(''),
      [
        ['Odrzucam wszystko', () => answer(NAMES, false)],
        ['Zapisz wybór', ticked => decide(Object.fromEntries(NAMES.map(name => [name, ticked.includes(name)])))],
      ]);
  }

  document.querySelectorAll('[data-cookie-settings]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', openSettings);
  });
  // Decyzja z innej karty działa tutaj od razu, a po powrocie do karty wygasa ta po terminie.
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) sync(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  Spalona.consent = {
    value,
    ask,
    // „Wyłącz mapę” chowa mapę, ale nie wycofuje zgody, więc ponowne włączenie nie pyta drugi raz.
    mapOn: () => value('maps') === true && !current.mapOff,
    setMap: on => change(record => {
      if (on) delete record.mapOff;
      else record.mapOff = true;
    }),
  };
})();
