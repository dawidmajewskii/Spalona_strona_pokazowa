// Wspólne listy na stronie głównej, w galerii i przy stanowiskach.
// Select przechowuje dane i obsługuje change. Bez tego pliku działa natywnie.
(function () {
  'use strict';
  const controls = new WeakMap();
  let active = null;

  function close() {
    if (!active) return;
    active.close();
    active = null;
  }

  function outside(e) {
    if (active && !active.root.contains(e.target)) close();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  window.addEventListener('resize', () => { if (active) active.place(); });
  window.addEventListener('scroll', () => { if (active) active.place(); }, { passive: true });

  function create(select) {
    const root = document.createElement('div');
    root.className = 'picker';
    root.dataset.for = select.id;
    const label = select.getAttribute('aria-label');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = select.id + 'Btn';
    trigger.className = 'picker__toggle';
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-haspopup', 'listbox');
    const value = document.createElement('span');
    trigger.append(value);
    if (select.dataset.compact) {
      const short = document.createElement('span');
      short.className = 'picker__short';
      short.textContent = select.dataset.compact;
      trigger.append(short);
    }
    const menu = document.createElement('div');
    menu.id = select.id + 'Panel';
    menu.className = 'picker__menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', label);
    menu.hidden = true;
    trigger.setAttribute('aria-controls', menu.id);
    select.before(root);
    root.append(select, trigger, menu);
    select.hidden = true;

    let current = -1, search = '', lastKey = 0;
    let desiredHeight = 0;
    function sync() {
      if (!menu.hidden) close();
      const option = select.options[select.selectedIndex];
      value.textContent = option ? option.label : label;
      const note = option && option.dataset.note;
      trigger.setAttribute('aria-label', label + ', ' + value.textContent + (note ? ', ' + note : ''));
      if (select.dataset.compact) root.classList.toggle('has-choice', select.selectedIndex > 0);
      if (note) value.dataset.note = note;
      else delete value.dataset.note;
      trigger.disabled = select.disabled || !select.length;
      return trigger;
    }
    function hide() {
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
      root.classList.remove('is-open', 'is-above');
      search = '';
      current = -1;
    }
    // Zostaw miejsce na przyklejoną nawigację i na margines przy krawędzi okna.
    function place() {
      const r = trigger.getBoundingClientRect();
      const topBound = document.getElementById('nav').offsetHeight;
      // Na telefonie menu wystające poza prawą krawędź chwilowo powiększa
      // innerHeight. Najpierw zmieść listę w oknie, potem odmierz jej wysokość.
      const viewport = document.documentElement;
      const left = Math.max(10, Math.min(r.left, viewport.clientWidth - menu.offsetWidth - 10));
      menu.style.left = (left - r.left) + 'px';
      const bottom = viewport.clientHeight;
      if (r.bottom < topBound || r.top > bottom) { close(); return; }
      const above = r.top - topBound - 16;
      const below = bottom - r.bottom - 16;
      const up = below < desiredHeight && above > below;
      root.classList.toggle('is-above', up);
      menu.style.maxHeight = Math.min(344, Math.max(70, up ? above : below)) + 'px';
    }
    function highlight(i, reveal) {
      const rows = menu.children;
      if (!rows.length) return;
      if (rows[current]) rows[current].classList.remove('is-current');
      current = (i + rows.length) % rows.length;
      const row = rows[current];
      row.classList.add('is-current');
      trigger.setAttribute('aria-activedescendant', row.id);
      if (reveal) {
        const y = row.offsetTop, end = y + row.offsetHeight;
        if (y < menu.scrollTop + 6) menu.scrollTop = y - 6;
        else if (end > menu.scrollTop + menu.clientHeight - 6) menu.scrollTop = end - menu.clientHeight + 6;
      }
    }
    function open() {
      close();
      trigger.focus({ preventScroll: true });
      const rows = Array.from(select.options, (option, i) => {
        const row = document.createElement('div');
        row.id = select.id + '-option-' + i;
        row.className = 'picker__option';
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(option.selected));
        row.dataset.value = option.value;
        const text = document.createElement('span');
        text.textContent = option.label;
        row.append(text);
        if (option.dataset.note) {
          const note = document.createElement('small');
          note.className = 'picker__note';
          note.textContent = option.dataset.note;
          text.append(note);
        }
        if (option.dataset.count != null) {
          const count = document.createElement('small');
          count.textContent = option.dataset.count;
          row.append(count);
        }
        row.addEventListener('pointermove', e => {
          if (e.pointerType === 'mouse' && i !== current) highlight(i, false);
        });
        row.addEventListener('click', () => choose(i));
        return row;
      });
      menu.replaceChildren(...rows);
      menu.hidden = false;
      root.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      active = { root, close: hide, place };
      desiredHeight = Math.min(344, menu.scrollHeight + 2);
      place();
      menu.scrollTop = 0;
      highlight(Math.max(0, select.selectedIndex), true);
    }
    function choose(i) {
      const changed = i !== select.selectedIndex;
      close();
      trigger.focus({ preventScroll: true });
      if (changed) {
        select.selectedIndex = i;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    trigger.addEventListener('click', () => menu.hidden ? open() : close());
    menu.addEventListener('mousedown', e => e.preventDefault());
    trigger.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'Tab') { if (!menu.hidden) close(); return; }
      if (k === 'Escape' && !menu.hidden) { e.preventDefault(); close(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(k)) {
        e.preventDefault();
        if (menu.hidden) { open(); return; }
        if (k === 'Enter' || k === ' ') choose(current);
        else if (k === 'Home') highlight(0, true);
        else if (k === 'End') highlight(select.length - 1, true);
        else highlight(current + (k === 'ArrowDown' ? 1 : -1), true);
      } else if (k.length === 1) {
        if (menu.hidden) open();
        const now = Date.now();
        search = (now - lastKey < 750 ? search : '') + k.toLocaleLowerCase('pl');
        lastKey = now;
        const idx = Array.from(select.options).findIndex(o =>
          o.label.toLocaleLowerCase('pl').replace(/^stanowisko /, '').startsWith(search));
        if (idx >= 0) highlight(idx, true);
      }
    });
    select.addEventListener('change', sync);
    return sync;
  }

  // Po zmianie opcji lub wartości przez skrypt odśwież podpis bez utraty fokusu.
  window.SPAL_picker = function (select) {
    if (!controls.has(select)) controls.set(select, create(select));
    return controls.get(select)();
  };
})();
