// Numery stanowisk na planie łowiska, wspólne dla strony głównej, podstrony stanowisk i panelu.
(() => {
  'use strict';
  const WIDTH = 1588;
  const HEIGHT = 2560;
  // Piksele na planie: środek tabliczki z numerem i punkt na brzegu (9c nie ma go na rysunku).
  const POINTS = {
    1: [584, 728, 580, 683], 2: [705, 694, 701, 647], 3: [807, 682, 800, 636], 4: [908, 648, 894, 602],
    5: [999, 595, 983, 551], 6: [1089, 541, 1078, 494], 7: [1177, 500, 1138, 456], 8: [1228, 435, 1169, 406],
    '8a': [1493, 189, 1487, 130], 9: [1458, 1072, 1459, 1027], '9a': [1350, 951, 1423, 943], '9b': [1359, 866, 1433, 867],
    '9c': [1521, 609], 10: [1320, 1584, 1393, 1583], '10a': [1335, 1378, 1412, 1380], 11: [1335, 1823, 1405, 1823],
    12: [677, 1824, 698, 1780], 13: [481, 1749, 495, 1704], 14: [458, 1573, 478, 1616], 15: [591, 1540, 613, 1583],
    16: [696, 1521, 705, 1569], 17: [799, 1504, 796, 1550], 18: [962, 1496, 950, 1542],
  };
  const point = code => POINTS[String(code).toLowerCase()];
  const place = (x, y) => `left:${100 * x / WIDTH}%;top:${100 * y / HEIGHT}%`;

  // Wycinek planu w miejscu brakującego zdjęcia stanowiska
  function preview(code) {
    if (!point(code)) return '';
    const [x, y] = point(code);
    const shift = (value, size, margin) => Math.max(margin, Math.min(100 - margin, 100 * value / size));
    return `<span class="map-preview" aria-hidden="true"><span style="transform:translate(-${shift(x, WIDTH, 17)}%,-${shift(y, HEIGHT, 10)}%)">` +
      `<i style="${place(x, y)}"></i></span></span>`;
  }

  // Kładzie numery na planie w ramce frame. Zwraca funkcję, która zaznacza stanowisko o podanym indeksie.
  function mount(frame, stations, selected, onSelect, { zoom = true } = {}) {
    frame.classList.add('station-plan');
    const pan = document.createElement('div');
    const surface = document.createElement('div');
    pan.className = 'plan-pan';
    surface.className = 'plan-surface';
    surface.setAttribute('role', 'group');
    surface.setAttribute('aria-label', 'Numery stanowisk');
    pan.append(surface);
    frame.append(pan);

    const pins = stations.map((station, i) => {
      if (!point(station.code)) return null;
      const [x, y, shoreX, shoreY] = point(station.code);
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'pin';
      pin.textContent = pin.dataset.code = station.code;
      pin.classList.toggle('is-off', Boolean(station.off));
      pin.setAttribute('aria-label', station.off ? `${station.label}, ${station.off}` : station.label);
      pin.style = place(x, y);
      pin.addEventListener('click', () => onSelect(i));
      surface.append(pin);
      if (shoreX) {
        const dot = document.createElement('span');
        dot.className = 'pin-dot';
        dot.style = place(shoreX, shoreY);
        dot.addEventListener('click', () => pin.click());
        surface.append(dot);
      }
      return pin;
    });

    // Na telefonie liczy się też dotknięcie tuż obok numeru, najwyżej 14 px od niego.
    surface.addEventListener('click', e => {
      if (e.target !== surface || e.pointerType === 'mouse') return;
      const box = surface.getBoundingClientRect();
      const distance = pin => {
        const [x, y, shoreX = x, shoreY = y] = point(pin.dataset.code);
        const to = (px, py) => Math.hypot(e.clientX - box.left - box.width * px / WIDTH, e.clientY - box.top - box.height * py / HEIGHT);
        return Math.min(to(x, y), to(shoreX, shoreY));
      };
      const nearest = pins.filter(Boolean).sort((a, b) => distance(a) - distance(b))[0];
      if (nearest && distance(nearest) < 14) nearest.click();
    });

    function center() {
      const pin = pins[selected];
      pan.scrollLeft = (pin?.offsetLeft ?? surface.offsetWidth / 2) - pan.clientWidth / 2;
      pan.scrollTop = (pin?.offsetTop ?? surface.offsetHeight / 2) - pan.clientHeight / 2;
    }
    function mark(i) {
      selected = i;
      pins.forEach((pin, k) => pin?.setAttribute('aria-pressed', k === i));
      if (frame.classList.contains('zoomed')) center();
      return Boolean(pins[i]);
    }
    mark(selected);
    if (zoom) addZoom(frame, pan, surface, center);
    return mark;
  }

  function addZoom(frame, pan, surface, center) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-zoom';
    pan.before(button);
    function setZoom(on) {
      frame.classList.toggle('zoomed', on);
      button.setAttribute('aria-pressed', on);
      button.setAttribute('aria-label', on ? 'Pokaż cały plan' : 'Powiększ plan');
      if (on) center();
    }
    setZoom(false);
    button.addEventListener('click', () => setZoom(!frame.classList.contains('zoomed')));

    // Przesuwanie myszą; na ekranie dotykowym plan przewija przeglądarka.
    let from = null;
    pan.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target !== surface || !frame.classList.contains('zoomed')) return;
      pan.setPointerCapture(e.pointerId);
      from = { x: e.clientX + pan.scrollLeft, y: e.clientY + pan.scrollTop };
    });
    pan.addEventListener('pointermove', e => { if (from) pan.scrollTo(from.x - e.clientX, from.y - e.clientY); });
    pan.addEventListener('lostpointercapture', () => { from = null; });
  }

  Spalona.plan = { mount, preview, has: code => Boolean(point(code)) };
})();
