// Funkcje wspólne dla podstron i panelu: tekst, daty, rekordy, stanowiska, a także nagłówek i pasek ogłoszenia.
(() => {
  'use strict';
  const { contentSource, pageLink, isEdited, editedPlace } = Spalona;

  // ---------- Tekst, adresy, liczby ----------

  const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ENTITIES[c]);
  const oneLine = value => String(value ?? '').replace(/[\x00-\x1f\x7f]/g, ' ').trim();
  const list = value => (Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : []);

  // Do href wpuszczamy http(s), mailto:, tel: i adresy względne. Inne schematy oraz „//obca-strona” dają „#”.
  function safeUrl(value) {
    const url = String(value ?? '').replace(/[\x00-\x1f\x7f]/g, '').trim();
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1];
    const allowed = scheme ? /^(https?|mailto|tel)$/i.test(scheme) : !/^[/\\]{2}/.test(url);
    return url && allowed ? url : '#';
  }
  // W src „#” pobrałoby samą stronę, więc odrzucony adres obrazka jest pusty.
  function imgUrl(value) {
    const url = safeUrl(value);
    return url === '#' ? '' : url;
  }

  const number = value => (Number(value) || 0).toLocaleString('pl-PL', { maximumFractionDigits: 1 });
  const kg = value => number(value) + ' kg';
  const rules = new Intl.PluralRules('pl');
  const plural = (n, one, few, many) => ({ one, few })[rules.select(n)] ?? many;
  const noBreak = text => text.replaceAll(' ', '\u00a0');
  // „i”, „w”, „z” przechodzą do następnego wiersza razem ze słowem, przed którym stoją.
  const glue = text => text.replace(/(^|\s)([aiouwz])\s+/gi, '$1$2\u00a0');

  // ---------- Daty ----------

  const DAY = { day: 'numeric', month: 'long' };
  // Szwedzki zapis daty to RRRR-MM-DD, w czasie lokalnym (toISOString liczy w UTC).
  const isoDay = date => date.toLocaleDateString('sv-SE');
  function today(shift = 0, from = '') {
    const date = from ? new Date(from + 'T12:00') : new Date();
    date.setDate(date.getDate() + shift);
    return isoDay(date);
  }
  // Data z panelu w gotowych zapisach; null, gdy takiego dnia nie ma w kalendarzu.
  function parseDate(value) {
    const iso = String(value ?? '').trim();
    const date = new Date(iso + 'T12:00');
    if (!iso || isoDay(date) !== iso) return null;
    const long = date.toLocaleDateString('pl-PL', { ...DAY, year: 'numeric' });
    const near = Math.abs(date - Date.now()) < 300 * 24 * 3600 * 1000;
    return {
      iso,
      long,
      short: date.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      day: near ? date.toLocaleDateString('pl-PL', DAY) : long,
    };
  }
  // 'on' = trwa dzisiaj, 'wait' = dopiero się zacznie, 'past' = minęło, 'never' = daty na odwrót
  function dateState(from, to) {
    const start = parseDate(from)?.iso;
    const end = parseDate(to)?.iso;
    if (start && end && end < start) return 'never';
    if (end && end < today()) return 'past';
    return start && start > today() ? 'wait' : 'on';
  }

  // ---------- Ikony ----------

  const icon = name => `<svg class="icon" aria-hidden="true"><use href="Img/ikony.svg#${name}"/></svg>`;
  const tileIcon = name => (Object.hasOwn(CONFIG.tileIcons, name) ? name : 'leaf');

  // ---------- Rekordy i kafelki z liczbami ----------

  // Najcięższa ryba gatunku. Wpis ze zdjęciem ma pierwszeństwo przed cięższym bez zdjęcia.
  function speciesRecord(content, species) {
    const fish = list(content.gallery).filter(item => item.species === species);
    const heaviest = items => items.reduce((best, item) => ((Number(item.weight) || 0) > (Number(best?.weight) || 0) ? item : best), items[0]);
    return heaviest(fish.filter(item => item.img)) ?? heaviest(fish) ?? null;
  }
  // Gatunki, których rekord pokazuje kafelek; null = to nie jest kafelek z rekordem.
  function recordSpecies(stat) {
    const label = String(stat.label ?? '');
    if (!/rekord/i.test(label)) return null;
    if (/pełnołusk/i.test(label)) return ['Karp pełnołuski'];
    if (/amur/i.test(label)) return ['Amur'];
    return /karp/i.test(label) ? ['Karp', 'Karp pełnołuski'] : null;
  }
  function statIcon(label) {
    if (/powierzch|hektar/i.test(label)) return 'waves';
    if (/stanowisk/i.test(label)) return 'tent';
    if (/głęb/i.test(label)) return 'depth';
    if (/pełnołusk/i.test(label)) return 'fish-scaled';
    if (/amur/i.test(label)) return 'amur';
    return /karp|ryb/i.test(label) ? 'fish' : '';
  }
  // Co strona pokaże w kafelku. Rekord z pustym polem bierze wagę z galerii, a „Stanowiska” to zawsze liczba
  // widocznych stanowisk. heavier: waga z galerii większa od wpisanego rekordu (ostrzega o niej panel).
  function statTile(stat, content) {
    const species = recordSpecies(stat);
    const typed = String(stat.value ?? '').trim() !== '';
    const best = Math.max(0, ...(species ?? []).map(name => Number(speciesRecord(content, name)?.weight) || 0));
    const counted = !species && /stanowisk/i.test(stat.label ?? '');
    let value = stat.value;
    if (counted) value = stations(content).length;
    else if (species && !typed) value = best;
    const unit = String(stat.suffix ?? '').trim();
    return {
      text: number(value) + (/^\p{L}/u.test(unit) ? '\u00a0' : '') + unit,
      icon: statIcon(String(stat.label ?? '')),
      auto: counted ? 'stations' : species && !typed && best ? 'record' : '',
      hidden: !value && (counted || (species && !typed)),
      heavier: species && typed && best > Number(stat.value) ? best : 0,
    };
  }

  // ---------- Filmy ----------

  function videoUrl(value) {
    const text = String(value ?? '').trim();
    try {
      const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
      return { url, host: url.hostname.replace(/^(www|m|web)\./, '') };
    } catch {
      return null;
    }
  }
  // Identyfikator filmu z każdej odmiany linku YouTube; '' = to nie YouTube.
  function youtubeId(value) {
    const video = videoUrl(value);
    if (!video) return '';
    const [first, second] = video.url.pathname.slice(1).split('/');
    let id = '';
    if (video.host === 'youtu.be') id = first;
    else if (/^youtube(-nocookie)?\.com$/.test(video.host)) {
      if (first === 'watch') id = video.url.searchParams.get('v');
      else if (/^(embed|shorts|live|v)$/.test(first)) id = second;
    }
    return /^[\w-]{11}$/.test(id ?? '') ? id : '';
  }
  // Adres odtwarzacza Facebooka; '' = to nie film (profil i zwykły wpis pokazałyby w ramce błąd).
  function facebookEmbed(value) {
    const video = videoUrl(value);
    const isVideo = video?.host === 'fb.watch' || (video?.host === 'facebook.com' &&
      (/\/(videos?|watch|reels?)(\/|$)/i.test(video.url.pathname) || video.url.searchParams.get('v')));
    return isVideo ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url.href)}&show_text=false&autoplay=1` : '';
  }

  // ---------- Kontakt ----------

  const phone = content => content.contact?.phone || SITE.contact.phone;
  const telHref = value => 'tel:+48' + String(value ?? '').replace(/[^\d+]/g, '').replace(/^(\+48|0048)/, '');
  const address = content => content.contact?.address || SITE.contact.address;
  const facebookUrl = content => content.facebook?.trim() || SITE.facebook;
  const mapsUrl = {
    route: place => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(place),
    search: place => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place),
    embed: place => `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${encodeURIComponent(place)}!6i16!3m1!1spl!5m1!1spl`,
  };

  // ---------- Wpisy, które mają co pokazać ----------

  const newsList = content => list(content.news).filter(n => n.title || n.text || n.img || n.video);
  const tileList = content => list(content.features).filter(t => t.title || t.desc || t.img);
  const offerList = content => list(content.offers);

  // ---------- Stanowiska ----------

  const PHOTO_DIR = 'Img/Stanowiska/';
  const builtInFiles = new Set(CONFIG.stations.flatMap(station => station.photos));
  const covers = new Set(CONFIG.stations.map(station => station.photos[0]));

  // Lista w takiej postaci, w jakiej zapisuje ją panel.
  function stationData(content) {
    if (Array.isArray(content?.stationList)) return content.stationList;
    return CONFIG.stations.map(({ code, zone, pax, slug, hidden = false, photos }) => (
      { code, zone, pax, slug, hidden, photos: photos.map(file => ({ file })) }
    ));
  }
  const stationLabel = code => (/^\d/.test(oneLine(code)) ? 'Stanowisko ' : '') + oneLine(code);
  // Dopisek na zdjęciu, np. „Ponton obowiązkowy”. Dopóki właściciel go nie ustawi, obowiązuje ten z data.js.
  const stationNote = station => oneLine(station.requirement ?? CONFIG.stations.find(s => s.code === oneLine(station.code))?.requirement);
  // Zdjęcie stanowiska: { file } to plik strony, { img } wgrano w panelu. Pusty src = nie ma czego pokazać.
  function stationPhoto(photo) {
    if (!photo?.file) return { src: imgUrl(photo?.img), thumb: '', builtIn: false };
    const known = builtInFiles.has(photo.file);
    return {
      src: known ? PHOTO_DIR + photo.file : '',
      thumb: covers.has(photo.file) ? `${PHOTO_DIR}800/${photo.file}` : '',
      builtIn: true,
    };
  }
  // Końcówka adresu w systemie rezerwacji, także z wklejonego całego linku.
  // '' = ogólna strona rezerwacji, null = adres innej strony albo niedozwolone znaki.
  function stationSlug(value) {
    const { host } = new URL(CONFIG.bookingUrl);
    let path = oneLine(value);
    const link = /^(?:https?:)?\/\/([^/?#]+)(.*)$/i.exec(path);
    if (link && link[1].toLowerCase() !== host) return null;
    if (link) path = link[2];
    else if (new RegExp(`^${host.replaceAll('.', '\\.')}(?=[/?#]|$)`, 'i').test(path)) path = path.slice(host.length);
    path = path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    try {
      path = decodeURIComponent(path);
    } catch {
      return null;
    }
    return !path || /^[\p{L}\d_-]+(\/[\p{L}\d_-]+)*$/u.test(path) ? path : null;
  }
  function bookingUrl(slug) {
    const path = stationSlug(slug);
    return CONFIG.bookingUrl + (path ? path.split('/').map(encodeURIComponent).join('/') + '/' : '');
  }

  // Stanowiska gotowe do pokazania, w kolejności z panelu; all = także ukryte.
  // Niedostępne do podanego dnia zachowuje przycisk rezerwacji na późniejsze terminy, a bez daty końca go traci.
  function stations(content, all = false) {
    const seen = new Set();
    return list(stationData(content)).filter(station => {
      const key = oneLine(station.code).toLowerCase();
      if (!key || seen.has(key) || (station.hidden === true && !all)) return false;
      return seen.add(key);
    }).map(station => {
      const photos = list(station.photos).filter(photo => photo.hidden !== true).map(stationPhoto).filter(photo => photo.src);
      const closed = station.off === true && dateState(station.offFrom, station.offTo) === 'on';
      const lastDay = closed ? parseDate(station.offTo) : null;
      const requirement = stationNote(station);
      const why = closed ? oneLine(station.offNote).replace(/\.+$/, '') : '';
      let off = '';
      if (closed) off = lastDay ? 'Niedostępne ' + noBreak('do ' + lastDay.day) : 'Chwilowo niedostępne';
      return {
        code: oneLine(station.code),
        label: stationLabel(station.code),
        zone: oneLine(station.zone),
        pax: Number(station.pax) > 1 ? 2 : 1,
        people: Number(station.pax) > 1 ? '2 osoby' : '1 osoba',
        hidden: station.hidden === true,
        edited: isEdited(station),
        requirement, off, why,
        about: [off, why, requirement].filter(Boolean).join('. '),
        url: bookingUrl(station.slug),
        book: closed && !lastDay ? '' : bookingUrl(station.slug),
        bookFrom: lastDay ? noBreak('od ' + parseDate(today(1, lastDay.iso)).day) : '',
        photos: photos.map(photo => photo.src),
        thumb: photos[0]?.thumb ?? '',
      };
    });
  }
  // Strefy w kolejności z data.js; strefa wpisana poza listą trafia na koniec.
  function stationZones(items) {
    const used = [...new Set(items.map(station => station.zone).filter(Boolean))];
    return [...CONFIG.zones.filter(zone => used.includes(zone)), ...used.filter(zone => !CONFIG.zones.includes(zone))];
  }

  // ---------- Pasek ogłoszenia ----------

  // Przyciski do wyboru w panelu: klucz w treści, napis i adres
  const NOTICE_LINKS = [
    ['news', 'Zobacz aktualności', () => '#aktualnosci'],
    ['book', 'Sprawdź terminy', () => CONFIG.bookingUrl],
    ['price', 'Zobacz cennik', () => '#cennik'],
    ['map', 'Sprawdź dojazd', () => '#kontakt'],
    ['phone', 'Zadzwoń', content => telHref(phone(content))],
    ['fb', 'Zobacz na Facebooku', facebookUrl],
  ];
  const noticeState = notice => (oneLine(notice?.text) ? dateState(notice.from, notice.to) : '');

  function noticeLink(notice, content) {
    const [, label, target] = NOTICE_LINKS.find(([key]) => key === notice.link) ?? [];
    if (!label) return '';
    let href = target(content);
    if (href.startsWith('#') && !document.querySelector('.home')) href = pageLink('index.html' + href);
    const outside = href.startsWith('http') && !href.startsWith(location.origin);
    return `<a href="${esc(safeUrl(href))}"${outside ? ' target="_blank" rel="noopener noreferrer"' : ''}>` +
      `${esc(notice.link === 'phone' ? `${label}: ${phone(content)}` : label)}</a>`;
  }
  // W podglądzie z panelu widać też ogłoszenia, których termin dopiero nadejdzie.
  function showNotices(content) {
    const visible = contentSource() === 'preview' ? ['on', 'wait'] : ['on'];
    const notices = list(content.notices).filter(notice => visible.includes(noticeState(notice)));
    let bar = document.getElementById('notice');
    if (!bar && notices.length) {
      bar = document.createElement('section');
      bar.id = 'notice';
      bar.className = 'notice';
      bar.setAttribute('aria-label', 'Ogłoszenie');
      bar.dataset.nosnippet = '';   // chwilowa wiadomość nie ma trafić do opisu w Google
      (document.querySelector('.hero') ?? document.getElementById('tresc')).prepend(bar);
    }
    if (!bar) return;
    bar.hidden = !notices.length;
    bar.innerHTML = notices.map(notice => {
      const from = noticeState(notice) === 'wait' ? `<small>Od ${parseDate(notice.from).long}:</small> ` : '';
      return `<div class="wrap notice__item"><p>${from}${esc(glue(String(notice.text).trim()))}</p>${noticeLink(notice, content)}</div>`;
    }).join('');
  }

  // ---------- Nagłówek i stopka ----------

  // To, co na każdej podstronie zależy od treści: ogłoszenie, Facebook i odsyłacze do sekcji, których akurat nie ma.
  function syncPage(content) {
    showNotices(content);
    const sections = { aktualnosci: newsList(content), dlaczego: tileList(content), cennik: offerList(content) };
    for (const [id, items] of Object.entries(sections)) {
      document.querySelectorAll(`a[href$="#${id}"]`).forEach(a => { a.hidden = !items.length; });
    }
    const facebook = document.getElementById('fbBtn');
    if (facebook) facebook.href = safeUrl(facebookUrl(content));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const nav = document.getElementById('nav');
  if (nav) setUpNav(nav, document.getElementById('navLinks'), document.getElementById('navToggle'));
  function setUpNav(bar, links, toggle) {
    const markScrolled = () => bar.classList.toggle('is-solid', scrollY > 40);
    addEventListener('scroll', markScrolled, { passive: true });
    markScrolled();

    // Otwarte menu blokuje przewijanie. Miejsce po pasku przewijania zostaje puste, żeby strona nie skoczyła.
    const root = document.documentElement;
    const isOpen = () => links.classList.contains('is-open');
    function setOpen(open) {
      if (open === isOpen()) return;
      if (open) root.style.setProperty('--scrollbar', innerWidth - root.clientWidth + 'px');
      links.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      root.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    }
    toggle.addEventListener('click', () => setOpen(!isOpen()));
    // Klik w odnośnik albo w przyciemnione tło (samo tło ma za cel pasek)
    bar.addEventListener('click', e => { if (e.target === bar || links.contains(e.target.closest('a'))) setOpen(false); });
    bar.addEventListener('focusout', e => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || e.defaultPrevented || !isOpen()) return;
      setOpen(false);
      toggle.focus();
    });
    // Ten sam próg co w styles.css
    matchMedia('(max-width: 900px)').addEventListener('change', e => { if (!e.matches) setOpen(false); });
  }

  // ---------- Kotwice ----------

  // Karty z serwera wchodzą po wczytaniu strony i spychają cel kotwicy, więc przewijamy do niego jeszcze raz,
  // o ile gość sam jeszcze niczego nie ruszył. Płynne przewijanie włącza się dopiero z jego pierwszym ruchem.
  let touched = false;
  for (const type of ['wheel', 'touchstart', 'mousedown', 'keydown']) {
    addEventListener(type, () => {
      touched = true;
      document.documentElement.classList.add('is-touched');
    }, { capture: true, passive: true, once: true });
  }
  function fixHash() {
    if (touched) return;
    const edited = editedPlace();
    if (edited) {
      const fits = edited.id === 'podglad' && edited.offsetHeight < innerHeight * 0.8;
      edited.scrollIntoView({ block: fits ? 'center' : 'start' });
      return;
    }
    // Po odświeżeniu i „wstecz” przeglądarka sama wraca w miejsce, w którym gość był.
    if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return;
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }
  if (contentSource() === 'preview') addEventListener('load', fixHash);

  Object.assign(Spalona, {
    esc, oneLine, list, safeUrl, imgUrl, number, kg, plural, glue,
    today, parseDate, dateState, icon, tileIcon,
    speciesRecord, recordSpecies, statTile, youtubeId, facebookEmbed,
    phone, telHref, address, facebookUrl, mapsUrl, newsList, tileList, offerList,
    stationData, stationLabel, stationNote, stationPhoto, stationSlug, bookingUrl, stations, stationZones,
    NOTICE_LINKS, noticeState, syncPage, fixHash,
  });
})();
