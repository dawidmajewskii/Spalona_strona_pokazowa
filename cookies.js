// Wspólny wybór dla mapy dojazdu. Odtwarzanie filmów pozostaje osobne.
(function () {
  'use strict';
  // Zmiana celu lub zakresu zgody wymaga nowej wersji komunikatu.
  var version = '2026-12-20.2';
  var key = 'spalona.mapConsent.v2';
  var lifetime = 180 * 24 * 60 * 60 * 1000;
  var expiryTimer;
  try { localStorage.removeItem('spalona.mapConsent.v1'); } catch (e) {}
  var current = read();
  var dialog = document.createElement('dialog');
  dialog.className = 'cookie-dialog';
  dialog.setAttribute('aria-labelledby', 'cookieTitle');
  dialog.setAttribute('aria-describedby', 'cookieInfo cookieStatus');
  dialog.innerHTML =
    '<h2 id="cookieTitle" tabindex="-1" autofocus><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0ZM4 21q-3-1 0-3m16 0q3 2 0 3M4 21q8 2 16 0"/><circle cx="12" cy="9" r="2.5"/></svg>Mapa i pliki cookie</h2>' +
    '<p id="cookieInfo">Czy włączyć mapę dojazdu na stronie głównej? Google otrzyma Twój adres IP i dane przeglądarki. Może odczytać i zapisać pliki cookie, m.in. dla ustawień mapy i bezpieczeństwa. Bez zgody nadal możesz skopiować adres.</p>' +
    '<p id="cookieStatus"></p>' +
    '<a href="polityka-prywatnosci.html#uslugi-zewnetrzne" target="_blank" rel="noopener noreferrer">Polityka prywatności i czas działania cookies</a>' +
    '<div class="cookie-actions">' +
      '<button type="button" class="btn btn--navy" id="cookieReject">Odrzucam</button>' +
      '<button type="button" class="btn btn--navy" id="cookieAccept">Akceptuję</button>' +
    '</div>' +
    '<button type="button" class="cookie-close" aria-label="Zamknij bez zmian"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg></button>';
  document.body.appendChild(dialog);

  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.version === version && saved.scope === 'google-maps' &&
          typeof saved.allowed === 'boolean' && Number.isSafeInteger(saved.at) &&
          saved.at <= Date.now() && saved.expires === saved.at + lifetime &&
          saved.expires > Date.now()) return saved;
      if (saved) localStorage.removeItem(key);
    } catch (e) { /* Bez pamięci przeglądarki wybór działa na bieżącej stronie. */ }
    return null;
  }

  function closeSettings() {
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
  }

  function watchExpiry() {
    clearTimeout(expiryTimer);
    if (!current) return;
    // Długie terminy przekraczają limit pojedynczego setTimeout.
    var left = current.expires - Date.now();
    if (left > 0) expiryTimer = setTimeout(watchExpiry, Math.min(left, 2147483647));
    else sync();
  }

  function update(value) {
    current = value;
    watchExpiry();
    closeSettings();
    window.dispatchEvent(new Event('spalona:map-consent'));
  }

  function choose(allowed) {
    var at = Date.now();
    var record = { version: version, scope: 'google-maps', allowed: allowed, at: at, expires: at + lifetime };
    try {
      localStorage.setItem(key, JSON.stringify(record));
    } catch (e) {
      // Przy pełnej pamięci usuń poprzednią zgodę, jeśli zapis odmowy się nie udał.
      try { localStorage.removeItem(key); } catch (ignored) {}
    }
    update(record);
  }

  function openSettings() {
    dialog.querySelector('#cookieStatus').textContent = current === null
      ? 'Wybór zapamiętamy na 180 dni. Możesz go zmienić w stopce strony.'
      : (current.allowed ? 'Zgoda na mapę' : 'Odmowa') + ' z dnia ' +
        new Date(current.at).toLocaleString('pl-PL') + ' (wersja ' + version + '). ' +
        'Nowy wybór zastąpi poprzedni na 180 dni.';
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function sync() {
    var value = read();
    if (JSON.stringify(value) !== JSON.stringify(current)) update(value);
  }

  window.SPAL_mapConsent = {
    value: function () { return current && current.expires > Date.now() ? current.allowed : null; },
    choose: choose,
    open: openSettings
  };
  dialog.querySelector('#cookieAccept').addEventListener('click', function () { choose(true); });
  dialog.querySelector('#cookieReject').addEventListener('click', function () { choose(false); });
  dialog.querySelector('.cookie-close').addEventListener('click', closeSettings);
  document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
    button.hidden = false;
    button.addEventListener('click', openSettings);
  });
  window.addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });

  watchExpiry();

  // Zgoda jednorazowa dotyczy tylko wybranego odtwarzacza.
  window.SPAL_requestVideo = function (provider, play) {
    var video = document.createElement('dialog');
    video.className = 'cookie-dialog';
    video.setAttribute('aria-labelledby', 'videoTitle');
    video.setAttribute('aria-describedby', 'videoInfo videoStatus');
    video.innerHTML =
      '<h2 id="videoTitle" tabindex="-1" autofocus></h2>' +
      '<p id="videoInfo"></p>' +
      '<p id="videoStatus">Zgoda dotyczy tylko tego filmu. Wycofasz ją przyciskiem „Wyłącz film” przy odtwarzaczu.</p>' +
      '<a href="polityka-prywatnosci.html#filmy" target="_blank" rel="noopener noreferrer">Polityka prywatności i czas działania cookies</a>' +
      '<div class="cookie-actions">' +
        '<button type="button" class="btn btn--navy" id="videoReject">Odrzucam</button>' +
        '<button type="button" class="btn btn--navy" id="videoAccept">Akceptuję i oglądam</button>' +
      '</div>';
    video.querySelector('h2').textContent = 'Włączyć film z ' + (provider === 'YouTube' ? 'YouTube?' : 'Facebooka?');
    video.querySelector('#videoInfo').textContent = (provider === 'YouTube' ? 'Google' : 'Meta') +
      ' otrzyma Twój adres IP i dane przeglądarki. Dostawca może używać plików cookie i pamięci urządzenia do obsługi filmu, pomiaru oglądalności i reklam.';
    function dismiss() {
      if (video.close) video.close();
      video.remove();
    }
    video.addEventListener('close', function () { video.remove(); });
    video.querySelector('#videoReject').addEventListener('click', dismiss);
    video.querySelector('#videoAccept').addEventListener('click', function () {
      dismiss();
      play({ version: version, scope: provider, at: Date.now() });
    });
    document.body.appendChild(video);
    if (video.showModal) video.showModal();
    else video.setAttribute('open', '');
  };

  // Politykę można przeczytać bez podejmowania decyzji.
  if (current === null && !document.getElementById('polityka')) openSettings();
})();
