// Strona główna
(() => {
  'use strict';
  const { getContent, loadContent, contentSource, esc, imgUrl, kg, icon, glue, list, plan, consent } = Spalona;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Wpis edytowany w panelu dostaje w podglądzie ramkę i to do niego przewija się strona.
  const mark = entry => (Spalona.isEdited(entry) ? ' id="podglad"' : '');

  const viewer = Spalona.createLightbox('Powiększenie zdjęcia lub mapy');
  const mapShots = Spalona.mapShots($$('#homeMaps .mapcard'));
  const trophies = $$('.podium a');
  viewer.bindLinks(trophies, trophies.map(link => ({ src: link.href, title: $('img', link).alt, kind: 'trophy' })));

  // ---------- Nagłówek, liczby, o łowisku, kafelki, cennik ----------

  function renderHero(content) {
    if (content.hero?.title) $('#heroTitle').textContent = glue(content.hero.title);
  }

  function renderStats(content) {
    const tiles = list(content.stats).map(stat => [stat, Spalona.statTile(stat, content)]).filter(([, tile]) => !tile.hidden);
    $('#liczby').hidden = !tiles.length;
    $('#stats').innerHTML = tiles.map(([stat, tile]) =>
      `<div class="stat"${mark(stat)}>${tile.icon && icon(tile.icon)}` +
      `<div><div class="stat__num">${esc(tile.text)}</div><div class="stat__label">${esc(stat.label)}</div></div></div>`).join('');
  }

  function renderAbout({ about }) {
    if (!about) return;
    const lines = (text, separator) => String(text ?? '').split(separator).filter(line => line.trim());
    const points = lines(about.points, '\n').map(line => `<li>${esc(line)}</li>`).join('');
    $('#aboutContent').innerHTML = (about.title ? `<h2>${esc(about.title)}</h2>` : '') +
      (points && `<ul class="ticks">${points}</ul>`) +
      lines(about.description, /\n\s*\n/).map(text => `<p>${esc(glue(text))}</p>`).join('');
  }

  function renderTiles(content) {
    const tiles = Spalona.tileList(content);
    $('#dlaczego').hidden = !tiles.length;
    $('#cards').innerHTML = tiles.map(tile => {
      const photo = imgUrl(tile.img);
      return `<article class="card"${mark(tile)}>` +
        (photo ? `<img class="card__img" src="${esc(photo)}" alt="" loading="lazy">` : '') + icon(Spalona.tileIcon(tile.icon)) +
        (tile.title ? `<h3 class="card__title">${esc(tile.title)}</h3>` : '') +
        (tile.desc ? `<p class="card__desc">${esc(glue(tile.desc))}</p>` : '') + '</article>';
    }).join('');
  }

  function renderOffers(content) {
    const offers = Spalona.offerList(content);
    $('#oferta').hidden = !offers.length;
    // Bez odpowiedzi serwera ceny pochodzą z data.js i mogą być nieaktualne.
    $('#priceNote').hidden = contentSource() !== 'default';
    $('#offers').innerHTML = offers.map(offer =>
      `<details class="offer"${mark(offer)}${mark(offer) && ' open'}>` +
      `<summary><span class="offer__name">${esc(offer.name)}${offer.badge ? `<small class="offer__badge">${esc(offer.badge)}</small>` : ''}</span>` +
      `<span class="offer__price"><strong>${esc(offer.price)}</strong> <small>${esc(offer.unit)}</small></span></summary>` +
      `<ul class="offer__feats">${(Array.isArray(offer.features) ? offer.features : []).map(text => `<li>${esc(text)}</li>`).join('')}</ul>` +
      `<a class="link" href="${CONFIG.bookingUrl}" target="_blank" rel="noopener noreferrer">Zarezerwuj stanowisko</a></details>`).join('');
  }

  // ---------- Rekordy i największe połowy ----------

  function renderCatches(content) {
    const records = CONFIG.species.map(species => Spalona.speciesRecord(content, species))
      .filter(fish => fish?.weight > 0).sort((a, b) => b.weight - a.weight);
    const photos = list(content.gallery).filter(fish => imgUrl(fish.img)).sort((a, b) => b.weight - a.weight);
    $('#polowy').hidden = !records.length && !photos.length;

    $('#records').hidden = !records.length;
    $('#records').innerHTML = '<h2>Rekordy łowiska</h2>' + records.map(fish => {
      const tag = imgUrl(fish.img) ? 'button' : 'span';
      return `<${tag}${tag === 'button' ? ' type="button" aria-haspopup="dialog"' : ''}><b>${kg(fish.weight)}</b>${esc(fish.species)}</${tag}>`;
    }).join('');
    const recordShots = records.filter(fish => imgUrl(fish.img)).map(Spalona.catchShot);
    $$('button', $('#records')).forEach((button, i) => button.addEventListener('click', () => viewer.open(recordShots, i)));

    // Największa ryba, największa tego samego gatunku z innego stanowiska i amur, a gdy czegoś brakuje, następne z kolei.
    const [first] = photos;
    const picked = [...new Set([
      first,
      photos.find(fish => fish.species === first.species && fish.station && fish.station !== first.station),
      photos.find(fish => fish.species === 'Amur'),
      ...photos,
    ])].filter(Boolean).slice(0, 3);
    const shots = picked.map(Spalona.catchShot);
    $('#highlights').hidden = !picked.length;
    $('#highlights').innerHTML = picked.map(fish => {
      const place = [fish.station && Spalona.stationLabel(fish.station), Spalona.parseDate(fish.date)?.short].filter(Boolean).join(' · ');
      const title = [fish.species, fish.weight > 0 && kg(fish.weight)].filter(Boolean).join(' ');
      return `<button type="button" class="catch" aria-haspopup="dialog"><img src="${esc(imgUrl(fish.img))}" alt="" loading="lazy" decoding="async">` +
        `<span><b>${esc(title)}</b>${esc(place)}</span></button>`;
    }).join('');
    $$('.catch').forEach((button, i) => button.addEventListener('click', () => viewer.open(shots, i)));
  }

  // ---------- Aktualności ----------

  const FILTERS = { all: 'Wszystkie', film: 'Filmy', contest: 'Konkursy', notice: 'Ogłoszenia' };
  const videoEmbed = url => {
    const id = Spalona.youtubeId(url);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : Spalona.facebookEmbed(url);
  };
  function newsKind(news) {
    if (videoEmbed(news.video)) return 'film';
    return /^(big\s*fish|konkurs|zawody)\b/i.test(news.tag?.trim() ?? '') ? 'contest' : 'notice';
  }

  // Do kliknięcia i zgody karta nie łączy się z YouTube ani Facebookiem: miniatura leży na naszym serwerze.
  function newsMedia(news) {
    const photo = imgUrl(news.img);
    const image = photo ? `<img class="newscard__img" src="${esc(photo)}" alt="${esc(news.alt)}" loading="lazy">` : '';
    const name = esc(news.alt || news.title || 'aktualność');
    if (!videoEmbed(news.video)) {
      return image && '<div class="newscard__media"><button type="button" class="newscard__zoom" aria-haspopup="dialog" ' +
        `aria-label="Powiększ zdjęcie: ${name}">${image}</button></div>`;
    }
    const [service, firm] = Spalona.youtubeId(news.video) ? ['youtube', 'YouTube'] : ['facebook', 'Facebook'];
    return `<div class="newscard__media">${image}` +
      `<button type="button" class="newscard__play" data-video="${esc(news.video)}" data-service="${service}" ` +
        `aria-label="Odtwórz film z serwisu ${firm}: ${name}">${icon('play')}</button>` +
      `<span class="newscard__note" aria-hidden="true">${firm}<span data-ask="${service}"${consent.value(service) ? ' hidden' : ''}> · po wyrażeniu zgody</span></span></div>`;
  }

  function newsCard(news) {
    const date = Spalona.parseDate(news.date);
    const media = newsMedia(news);
    const id = Spalona.youtubeId(news.video);
    const meta = (news.tag ? `<span class="newscard__tag">${esc(news.tag)}</span>` : '') +
      (date ? `<time class="newscard__date" datetime="${date.iso}">${date.long}</time>` : '');
    return `<article class="newscard${media ? '' : ' newscard--text'}"${mark(news)}>${media}<div class="newscard__body">` +
      (meta && `<p class="newscard__meta">${meta}</p>`) +
      (news.title ? `<h3 class="newscard__title">${esc(news.title)}</h3>` : '') +
      (news.text ? `<p class="newscard__text">${esc(news.text)}</p>` : '') +
      (id ? `<a class="link" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">Otwórz w YouTube</a>` : '') +
      '</div></article>';
  }

  function renderNews(content) {
    const news = Spalona.newsList(content).sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')));
    const wrap = $('#news');
    function show(kind) {
      wrap.innerHTML = news.filter(item => kind === 'all' || newsKind(item) === kind).map(newsCard).join('');
      // Karty ze zdjęciem idą parami, a przy nieparzystej liczbie najnowsza zajmuje cały rząd.
      const cards = $$('.newscard:not(.newscard--text)', wrap);
      if (cards.length % 2) cards[0].classList.add('newscard--lead');
    }
    $('#aktualnosci').hidden = !news.length;
    show('all');

    const kinds = Object.keys(FILTERS).filter(kind => kind === 'all' || news.some(item => newsKind(item) === kind));
    const filters = $('#newsFilters');
    filters.hidden = kinds.length < 3;
    filters.innerHTML = kinds.map(kind => `<button type="button" data-kind="${kind}" aria-pressed="${kind === 'all'}">${FILTERS[kind]}</button>`).join('');
    filters.onclick = e => {
      const { kind } = e.target.dataset;
      if (!kind) return;
      $$('button', filters).forEach(button => button.setAttribute('aria-pressed', button === e.target));
      show(kind);
    };
  }

  function playVideo(button) {
    const media = button.closest('.newscard__media');
    const title = $('.newscard__title', media.parentElement)?.textContent ?? 'Film z łowiska';
    const poster = [...media.childNodes];
    const frame = document.createElement('iframe');
    frame.className = 'newscard__frame';
    frame.title = title;
    frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = videoEmbed(button.dataset.video);
    media.replaceChildren(frame);

    const stop = document.createElement('button');
    stop.type = 'button';
    stop.className = 'newscard__stop';
    stop.dataset.service = button.dataset.service;
    stop.textContent = 'Wyłącz film';
    stop.setAttribute('aria-label', 'Wyłącz film: ' + title);
    stop.addEventListener('click', e => {
      media.replaceChildren(...poster);
      stop.remove();
      if (e.isTrusted) button.focus({ preventScroll: true });
    });
    $('.newscard__body', media.parentElement).prepend(stop);
    stop.focus({ preventScroll: true });
  }

  $('#news').addEventListener('click', e => {
    const play = e.target.closest('.newscard__play');
    const zoom = e.target.closest('.newscard__zoom');
    if (play) consent.ask(play.dataset.service, () => { if (play.isConnected) playVideo(play); });
    if (zoom) {
      const zooms = $$('.newscard__zoom');
      viewer.open(zooms.map(button => {
        const card = button.closest('.newscard');
        const image = $('img', button);
        return { src: image.getAttribute('src'), alt: image.alt, title: $('.newscard__title', card)?.textContent, sub: $('.newscard__date', card)?.textContent };
      }), zooms.indexOf(zoom));
    }
  });
  // Wycofana zgoda zatrzymuje też film, który właśnie gra.
  addEventListener('spalona:consent', () => {
    $$('.newscard__stop').filter(stop => !consent.value(stop.dataset.service)).forEach(stop => stop.click());
    $$('#news [data-ask]').forEach(note => { note.hidden = consent.value(note.dataset.ask) === true; });
  });

  // ---------- Wybór stanowiska ----------

  function setUpExplorer(stations) {
    if (!stations.length) {
      viewer.bindLinks($$('#homeMaps .mapcard'), mapShots);
      return;
    }
    const explorer = $('#spotExplorer');
    const lake = $('.lake');
    const layer = $('.layer');
    const layerButtons = $$('.types button');
    const hint = $('#spotHint');
    const choice = $('#stationChoice');
    const photo = $('.photo');
    const image = $('#shore');
    const auto = $('#spotAuto');
    const arrows = $$('.arrows button');
    const narrow = matchMedia('(max-width: 720px), (pointer: coarse) and (orientation: landscape) and (max-height: 500px)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const requested = stations.findIndex(station => station.code === new URLSearchParams(location.search).get('stanowisko'));
    const single = stations.length < 2;

    let current = 0;
    let map = 0;           // 0 = plan ze stanowiskami, dalej głębokość i twardość dna
    let onPlan = true;
    let playing = requested < 0 && !calm && !single;
    let inView = false;
    let timer = 0;

    // Pokaz i pierwszy widok pomijają stanowiska niedostępne.
    const nextFree = from => {
      const order = stations.map((_, k) => (from + k) % stations.length);
      return order.find(i => !stations[i].off) ?? order[0];
    };

    function updateHint() {
      if (map) hint.textContent = 'Kliknij mapę, żeby ją powiększyć.';
      else if (!onPlan) hint.textContent = 'Tego stanowiska nie ma jeszcze na planie.';
      else hint.textContent = narrow.matches ? 'Stuknij numer na planie, a niżej pojawi się zdjęcie stanowiska.' : 'Kliknij numer na planie albo wybierz stanowisko z listy.';
    }

    // Na telefonie dotknięcie zdjęcia zatrzymuje pokaz, na komputerze powiększa zdjęcie.
    function updateControls() {
      const station = stations[current];
      const action = `${playing ? 'Zatrzymaj' : 'Wznów'} pokaz stanowisk`;
      const toggles = narrow.matches && !single;
      auto.hidden = narrow.matches || single;
      auto.textContent = playing ? 'Zatrzymaj' : 'Wznów';
      auto.setAttribute('aria-label', action);
      photo.disabled = !toggles && !station.photos.length && !onPlan;
      photo.toggleAttribute('data-toggles', toggles);
      if (toggles) photo.removeAttribute('aria-haspopup');
      else photo.setAttribute('aria-haspopup', 'dialog');
      photo.setAttribute('aria-label', toggles ? `${action}, ${station.label}` : `${station.photos.length ? 'Powiększ zdjęcie' : 'Pokaż na mapie'}, ${station.label}`);
      $('#spotStatus').setAttribute('aria-live', playing ? 'off' : 'polite');
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing || !inView || document.hidden || map) return;
      const next = nextFree(current + 1);
      const preload = new Image();
      preload.src = stations[next].thumb || stations[next].photos[0] || '';
      timer = setTimeout(() => {
        if (!viewer.dialog.open) show(next, 1);
        schedule();
      }, 3000);
    }
    function setPlaying(on) {
      playing = on;
      updateControls();
      schedule();
    }

    function show(i, direction = 0) {
      current = (i + stations.length) % stations.length;
      const station = stations[current];
      const url = station.thumb || station.photos[0];
      const tag = station.off || station.requirement;
      choice.selectedIndex = current;
      Spalona.picker(choice);
      $('#spotCaption').textContent = station.label;
      $('#spotStatus').textContent = [station.label, station.off, `${current + 1} z ${stations.length}`].filter(Boolean).join(', ');
      $('#spotRequirement').textContent = tag;
      $('#spotRequirement').hidden = !tag;
      $('#spotRequirement').classList.toggle('is-off', Boolean(station.off));

      if (direction && url && !calm && !image.hidden) slide(direction);
      image.hidden = !url;
      image.alt = station.label;
      if (url) image.src = url;
      $('#noPhoto').hidden = Boolean(url);
      $('#noPhoto').innerHTML = plan.preview(station.code) || 'Brak zdjęcia stanowiska';
      photo.classList.toggle('is-off', Boolean(station.off));

      for (const [id, text] of [['zone', station.zone], ['people', station.people], ['offWhy', station.why]]) {
        $('#' + id).textContent = text;
        $('#' + id).parentElement.hidden = !text;
      }
      $('#forSpot').hidden = !station.book;
      $('#forSpot').href = station.url;
      $('#forSpot').setAttribute('aria-label', `Wolne terminy, ${station.label}`);
      onPlan = markOnPlan(current);
      updateControls();
      updateHint();
    }
    // Poprzednie zdjęcie wyjeżdża, a nowe wjeżdża z drugiej strony.
    function slide(direction) {
      const timing = { duration: 520, easing: 'cubic-bezier(.4, 0, .2, 1)' };
      $('.outgoing', photo)?.remove();
      const outgoing = image.cloneNode();
      outgoing.removeAttribute('id');
      outgoing.className = 'outgoing';
      outgoing.alt = '';
      photo.append(outgoing);
      image.animate([{ transform: `translateX(${100 * direction}%)` }, { transform: 'none' }], timing);
      outgoing.animate([{ transform: 'none' }, { transform: `translateX(${-100 * direction}%)` }], timing).onfinish = () => outgoing.remove();
    }
    function choose(i, direction) {
      if (playing) setPlaying(false);
      show(i, direction);
    }

    function showMap(i) {
      map = i;
      layerButtons.forEach((button, k) => button.setAttribute('aria-pressed', k === i));
      layer.hidden = !i;
      lake.hidden = Boolean(i);
      if (i) {
        $('img', layer).src = mapShots[i].src;
        $('img', layer).alt = mapShots[i].alt;
      }
      updateHint();
      schedule();
    }

    const markOnPlan = plan.mount(lake, stations, current, i => choose(i), { zoom: false });
    // Numer kliknięty na powiększonym planie zamyka okno i pokazuje wybrane stanowisko.
    mapShots[0].plan = media => plan.mount(media, stations, current, i => {
      viewer.close();
      showMap(0);
      choose(i);
      $('.spot-preview').scrollIntoView({ block: 'center' });
    });

    stations.forEach((station, i) => {
      const option = new Option(station.label, i);
      if (station.off || station.requirement) option.dataset.note = station.off || station.requirement;
      choice.add(option);
    });
    const choiceBox = Spalona.picker(choice).closest('.picker');
    // Na telefonie zamiast listy jest podpis: wybiera się na planie albo strzałkami.
    function fitWidth() {
      choiceBox.hidden = narrow.matches;
      $('#spotCaption').hidden = !narrow.matches;
      updateControls();
      updateHint();
    }

    explorer.hidden = hint.hidden = $('.types').hidden = false;
    $('#homeMaps').hidden = true;
    $('.arrows').hidden = single;
    show(requested >= 0 ? requested : nextFree(Math.min(3, stations.length - 1)));
    fitWidth();
    narrow.addEventListener('change', fitWidth);

    choice.addEventListener('change', () => choose(choice.selectedIndex));
    layerButtons.forEach((button, i) => button.addEventListener('click', () => showMap(i)));
    layer.addEventListener('click', () => viewer.open(mapShots, map));
    image.addEventListener('error', () => {
      image.hidden = true;
      $('#noPhoto').hidden = false;
    });
    photo.addEventListener('click', () => {
      if (photo.hasAttribute('data-toggles')) return setPlaying(!playing);
      if (playing) setPlaying(false);
      const station = stations[current];
      if (station.photos.length) viewer.open(Spalona.stationShots(station));
      else viewer.open(mapShots);
    });
    if (single) return;

    arrows.forEach((button, i) => {
      const direction = i ? 1 : -1;
      button.addEventListener('click', () => choose(current + direction, direction));
    });
    auto.addEventListener('click', () => setPlaying(!playing));
    // Sięgnięcie po sterowanie zatrzymuje pokaz. Przewijanie strony palcem jeszcze nie.
    const stopPlaying = e => { if (playing && e.target !== auto && !(narrow.matches && photo.contains(e.target))) setPlaying(false); };
    explorer.addEventListener('focusin', stopPlaying);
    explorer.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') stopPlaying(e); });
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(entries => {
      inView = entries.at(-1).intersectionRatio >= 0.25;
      schedule();
    }, { threshold: 0.25 }).observe(photo);

    // Przesunięcie zdjęcia palcem w bok zmienia stanowisko.
    let start = null;
    photo.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
    photo.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (e.cancelable) e.preventDefault();   // bez tego przeglądarka dołożyłaby jeszcze kliknięcie
      choose(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
  }

  // ---------- Kontakt i mapa dojazdu ----------

  function renderContact(content) {
    const phone = Spalona.phone(content);
    const tel = Spalona.telHref(phone);
    const address = Spalona.address(content);
    const { phoneLabel, hours } = content.contact ?? {};
    const line = (name, body, href = '') => {
      const outside = href ? ` href="${esc(href)}" target="_blank" rel="noopener noreferrer"` : '';
      return `<${href ? 'a' : 'div'} class="cline"${outside}>${icon(name)}<span>${body}</span></${href ? 'a' : 'div'}>`;
    };
    $('#contact').innerHTML =
      line('pin', `<strong>Dojazd</strong><em>${esc(address)}</em>`, Spalona.mapsUrl.route(address)) +
      (hours ? line('clock', `<strong>Godziny</strong><em>${esc(hours)}</em>`) : '') +
      line('phone', `<a href="${esc(tel)}"><strong>${esc(phone)}</strong></a>${phoneLabel ? `<em>${esc(phoneLabel)}</em>` : ''}`) +
      line('facebook', '<strong>Facebook</strong><em>Profil łowiska</em>', Spalona.safeUrl(Spalona.facebookUrl(content)));

    $('#routeLink').href = Spalona.mapsUrl.route(address);
    $('#mapLink').href = Spalona.mapsUrl.search(address);
    $('#mapAddress').textContent = address;
    // SMS i numer dla Google mają sens tylko przy jednym, pełnym numerze.
    const dialable = /^tel:\+48\d{9}$/.test(tel);
    $('#contactSms').hidden = !dialable;
    $('#contactSms').href = tel.replace('tel:', 'sms:');
    const data = $('script[type="application/ld+json"]');
    if (dialable) data.textContent = data.textContent.replace(/("telephone": ")[^"]*/, '$1' + tel.slice(4));
  }

  // Mapa Google wczytuje się dopiero po zgodzie. Bez niej w tym miejscu jest adres do skopiowania.
  function setUpMap() {
    const facade = $('.map-card__facade');
    const stage = $('#mapStage');
    const feedback = $('#mapFeedback');
    const address = $('#mapAddress');
    let frame = null;
    let timer = 0;

    function hideMap(message = '') {
      clearTimeout(timer);
      frame?.remove();
      frame = null;
      stage.hidden = $('#mapOff').hidden = true;
      facade.hidden = $('#mapLocal').hidden = false;
      $('#mapChange').textContent = message ? 'Spróbuj ponownie' : 'Włącz mapę';
      feedback.textContent = message || 'Wpisz adres w nawigacji albo skopiuj go poniżej.';
    }
    const fail = () => hideMap('Nie udało się wczytać mapy. Skopiuj adres albo otwórz go w Google Maps.');

    function showMap() {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.className = 'map-card__frame';
      frame.title = 'Dojazd do łowiska: ' + address.textContent;
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = Spalona.mapsUrl.embed(address.textContent);
      frame.addEventListener('load', () => {
        clearTimeout(timer);
        $('#mapLoading').hidden = true;
      });
      facade.hidden = true;
      stage.hidden = $('#mapLoading').hidden = $('#mapOff').hidden = false;
      timer = setTimeout(fail, 15000);
      stage.append(frame);
    }
    function sync() {
      const focused = $('#mapCard').contains(document.activeElement);
      if (consent.mapOn()) showMap();
      else hideMap();
      if (focused) (frame ? $('#mapOff') : $('#mapCopy')).focus({ preventScroll: true });
    }

    $('#mapOff').addEventListener('click', () => consent.setMap(false));
    $('#mapChange').addEventListener('click', () => consent.ask('maps', () => consent.setMap(true)));
    $('#mapCopy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address.textContent);
        feedback.textContent = 'Adres skopiowany.';
      } catch {
        // Bez dostępu do schowka zaznaczamy adres do ręcznego skopiowania.
        getSelection().selectAllChildren(address);
        feedback.textContent = 'Skopiuj zaznaczony adres.';
      }
    });
    addEventListener('spalona:consent', sync);
    sync();
  }

  // ---------- Start ----------

  function render() {
    const content = getContent();
    const steps = [
      Spalona.syncPage, renderHero, renderStats, renderAbout, renderTiles, renderOffers, renderCatches, renderNews, renderContact,
      () => setUpExplorer(Spalona.stations(content)), setUpMap, Spalona.fixHash,
    ];
    // Uszkodzone pole w jednej sekcji nie może zatrzymać pozostałych.
    for (const step of steps) {
      try {
        step(content);
      } catch (error) {
        console.error(error);
      }
    }
    $('#offers').classList.remove('is-loading');
  }

  // Ceny wpisane w HTML-u bywają starsze niż te z panelu, więc do odpowiedzi serwera są niewidoczne.
  $('#offers').classList.add('is-loading');
  loadContent(4000).then(render);
})();
