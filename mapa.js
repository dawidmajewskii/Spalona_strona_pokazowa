// Wspólny plan dla strony głównej i katalogu. Położenie zależy od numeru,
// więc zmiana kolejności lub ukrycie stanowiska w panelu nie przesuwa punktów.
(function () {
  'use strict';
  var width = 1588, height = 2560;
  // Środek tabliczki i punkt na brzegu (x, y) na mapie w oryginalnym rozmiarze.
  var points = {
    '1': [584,728,580,683], '2': [705,694,701,647], '3': [807,682,800,636],
    '4': [908,648,894,602], '5': [999,595,983,551], '6': [1089,541,1078,494],
    '7': [1177,500,1138,456], '8': [1228,435,1169,406], '8a': [1493,189,1487,130],
    '9': [1458,1072,1459,1027], '9a': [1350,951,1423,943], '9b': [1359,866,1433,867],
    '9c': [1521,609,1473,609], '10': [1320,1584,1393,1583], '10a': [1335,1378,1412,1380],
    '11': [1335,1823,1405,1823], '12': [677,1824,698,1780], '13': [481,1749,495,1704],
    '14': [458,1573,478,1616], '15': [591,1540,613,1583], '16': [696,1521,705,1569],
    '17': [799,1504,796,1550], '18': [962,1496,950,1542]
  };
  function point(code) {
    var xy = points[String(code).toLowerCase()];
    return Array.isArray(xy) ? xy : null;
  }
  function percent(n, d) { return (100 * n / d) + '%'; }

  // Kadr zastępuje brakujące zdjęcie. Do stylu trafiają tylko liczby z tabeli powyżej.
  function preview(code) {
    var p = point(code);
    if (!p) return '';
    var x = Math.max(17, Math.min(83, 100 * p[0] / width));
    var y = Math.max(10, Math.min(90, 100 * p[1] / height));
    return '<span class="map-preview" aria-hidden="true"><span style="transform:translate(-' + x + '%,-' + y + '%)">' +
      '<i style="left:' + percent(p[0], width) + ';top:' + percent(p[1], height) + '"></i></span></span>';
  }

  function mount(frame, list, selected, onSelect, options) {
    frame.classList.add('station-plan');
    var pan = document.createElement('div');
    pan.className = 'plan-pan';
    var surface = frame.querySelector('#pins') || document.createElement('div');
    surface.className = 'map-surface';
    surface.setAttribute('role', 'group');
    surface.setAttribute('aria-label', 'Numery stanowisk');
    pan.append(surface);
    frame.append(pan);

    var pins = list.map(function (s, i) {
      var p = point(s.code);
      if (!p) return null;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pin';
      b.textContent = s.code;
      b.dataset.code = s.code;
      b.setAttribute('aria-label', s.label);
      b.style.left = percent(p[0], width);
      b.style.top = percent(p[1], height);
      if (s.code.length > 1) b.style.width = percent(s.code.length === 3 ? 115 : 99, width);
      // Punkt na brzegu wywołuje ten sam przycisk, bez drugiego przystanku dla Tab.
      var dot = document.createElement('span');
      dot.className = 'pin-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.style.left = percent(p[2], width);
      dot.style.top = percent(p[3], height);
      b.onclick = function () { onSelect(i); };
      dot.onclick = function () { b.click(); };
      surface.append(b, dot);
      return b;
    });

    // Na telefonie zalicz też dotknięcie tuż obok numeru. Przy gęsto położonych
    // punktach wybieramy najbliższy, nie ten narysowany jako ostatni.
    surface.addEventListener('click', function (e) {
      if (e.target !== surface || e.pointerType === 'mouse') return;
      var r = surface.getBoundingClientRect(), near = null, distance = 14;
      pins.forEach(function (b) {
        if (!b) return;
        var p = point(b.dataset.code);
        for (var k = 0; k < 4; k += 2) {
          var d = Math.hypot(e.clientX - r.left - r.width * p[k] / width, e.clientY - r.top - r.height * p[k+1] / height);
          if (d < distance) { distance = d; near = b; }
        }
      });
      if (near) near.click();
    });

    function mark(i) {
      selected = i;
      pins.forEach(function (b, k) { if (b) b.setAttribute('aria-pressed', String(i === k)); });
      if (frame.classList.contains('zoomed')) center();
      return !!pins[i];
    }
    mark(selected);
    if (options && options.zoom === false) return mark;

    var zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'map-zoom';
    zoom.setAttribute('aria-label', 'Powiększ plan');
    zoom.setAttribute('aria-pressed', 'false');
    frame.insertBefore(zoom, pan);

    // Przesuwanie myszką po powiększeniu. Na ekranie dotykowym przewija przeglądarka.
    var drag;
    pan.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !frame.classList.contains('zoomed') || e.target !== surface) return;
      pan.setPointerCapture(e.pointerId);
      drag = { x: e.clientX + pan.scrollLeft, y: e.clientY + pan.scrollTop };
    });
    pan.addEventListener('pointermove', function (e) {
      if (!drag || !pan.hasPointerCapture(e.pointerId)) return;
      pan.scrollTo(drag.x - e.clientX, drag.y - e.clientY);
    });
    pan.addEventListener('lostpointercapture', function () { drag = null; });

    function center() {
      var b = pins[selected];
      pan.scrollLeft = (b ? b.offsetLeft : surface.offsetWidth / 2) - pan.clientWidth / 2;
      pan.scrollTop = (b ? b.offsetTop : surface.offsetHeight / 2) - pan.clientHeight / 2;
    }
    zoom.onclick = function () {
      var active = frame.classList.toggle('zoomed');
      zoom.setAttribute('aria-pressed', String(active));
      zoom.setAttribute('aria-label', active ? 'Pokaż cały plan' : 'Powiększ plan');
      if (active) center();
    };
    return mark;
  }
  window.SPAL_plan = { mount: mount, preview: preview, has: function (code) { return !!point(code); } };
})();
