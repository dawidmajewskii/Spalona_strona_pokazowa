// Lista wyboru w wyglądzie strony. Dane trzyma zwykły <select>, a bez tego pliku działa on sam.
// Opcja może mieć data-count (liczba po prawej) i data-note (dopisek pod nazwą).
(() => {
  'use strict';
  const MAX_HEIGHT = 344;
  const pickers = new WeakMap();
  let active = null;   // otwarta lista

  const closeActive = () => active?.close();
  const closeOutside = e => { if (active && !active.root.contains(e.target)) closeActive(); };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  addEventListener('resize', () => active?.place());
  addEventListener('scroll', () => active?.place(), { passive: true });

  function element(tag, className, text = '') {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  function create(select) {
    const label = select.getAttribute('aria-label');
    const root = element('div', 'picker');
    const trigger = element('button', 'picker__toggle');
    const value = element('span', 'picker__value');
    const menu = element('div', 'picker__menu');
    trigger.type = 'button';
    trigger.id = select.id + 'Btn';
    trigger.append(value);
    // Krótszy napis na telefon, np. „Sortuj”
    if (select.dataset.compact) trigger.append(element('span', 'picker__short', select.dataset.compact));
    for (const [name, text] of Object.entries({ role: 'combobox', 'aria-expanded': 'false', 'aria-haspopup': 'listbox', 'aria-controls': select.id + 'Menu' })) {
      trigger.setAttribute(name, text);
    }
    menu.id = select.id + 'Menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', label);
    menu.hidden = true;
    select.before(root);
    root.append(select, trigger, menu);
    select.hidden = true;

    let current = -1;
    let typed = '';
    let typedAt = 0;

    function sync() {
      if (active === api) close();
      const option = select.selectedOptions[0];
      value.textContent = option?.label ?? label;
      trigger.setAttribute('aria-label', [label, value.textContent, option?.dataset.note].filter(Boolean).join(', '));
      trigger.disabled = !select.length;
      root.classList.toggle('has-choice', select.selectedIndex > 0);
    }

    function close() {
      menu.hidden = true;
      active = null;
      root.classList.remove('is-open', 'is-above');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
    }

    // Lista otwiera się tam, gdzie jest więcej miejsca: między przyklejonym nagłówkiem a dołem okna.
    function place() {
      const box = trigger.getBoundingClientRect();
      const header = document.getElementById('nav').offsetHeight;
      const { clientWidth, clientHeight } = document.documentElement;
      if (box.bottom < header || box.top > clientHeight) return close();
      const left = Math.max(10, Math.min(box.left, clientWidth - menu.offsetWidth - 10));
      const above = box.top - header - 16;
      const below = clientHeight - box.bottom - 16;
      const up = below < Math.min(MAX_HEIGHT, menu.scrollHeight) && above > below;
      root.classList.toggle('is-above', up);
      menu.style.left = left - box.left + 'px';
      menu.style.maxHeight = Math.min(MAX_HEIGHT, Math.max(70, up ? above : below)) + 'px';
    }

    function highlight(index, reveal = true) {
      menu.children[current]?.classList.remove('is-current');
      current = (index + menu.children.length) % menu.children.length;
      const row = menu.children[current];
      row.classList.add('is-current');
      trigger.setAttribute('aria-activedescendant', row.id);
      if (reveal) row.scrollIntoView({ block: 'nearest' });
    }

    function open() {
      closeActive();
      menu.replaceChildren(...Array.from(select.options, (option, i) => {
        const row = element('div', 'picker__option');
        const text = element('span', 'picker__text', option.label);
        row.id = `${select.id}-${i}`;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', option.selected);
        row.append(text);
        if (option.dataset.note) text.append(element('small', 'picker__note', option.dataset.note));
        if (option.dataset.count) row.append(element('small', 'picker__count', option.dataset.count));
        row.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && i !== current) highlight(i, false); });
        row.addEventListener('click', () => choose(i));
        return row;
      }));
      menu.hidden = false;
      menu.style.maxHeight = '';
      root.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      active = api;
      place();
      highlight(Math.max(0, select.selectedIndex));
    }

    function choose(index) {
      const changed = index !== select.selectedIndex;
      close();
      trigger.focus({ preventScroll: true });
      if (!changed) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Pisanie na klawiaturze szuka opcji po początku nazwy, dla stanowisk po samym numerze.
    function search(key) {
      typed = (Date.now() - typedAt < 750 ? typed : '') + key.toLowerCase();
      typedAt = Date.now();
      const found = Array.from(select.options).findIndex(option => option.label.toLowerCase().replace(/^stanowisko /, '').startsWith(typed));
      if (found >= 0) highlight(found);
    }

    trigger.addEventListener('click', () => (menu.hidden ? open() : close()));
    menu.addEventListener('mousedown', e => e.preventDefault());   // fokus zostaje na przycisku
    trigger.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab' || e.key === 'Escape') {
        if (menu.hidden) return;
        if (e.key === 'Escape') e.preventDefault();
        close();
      } else if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        if (menu.hidden) return open();
        if (e.key === 'Enter' || e.key === ' ') choose(current);
        else highlight({ Home: 0, End: select.length - 1, ArrowDown: current + 1, ArrowUp: current - 1 }[e.key]);
      } else if (e.key.length === 1) {
        if (menu.hidden) open();
        search(e.key);
      }
    });
    select.addEventListener('change', sync);

    const api = { root, trigger, sync, close, place };
    return api;
  }

  // Wołane po każdej zmianie opcji przez skrypt; zwraca przycisk listy.
  Spalona.picker = select => {
    if (!pickers.has(select)) pickers.set(select, create(select));
    const { trigger, sync } = pickers.get(select);
    sync();
    return trigger;
  };
})();
