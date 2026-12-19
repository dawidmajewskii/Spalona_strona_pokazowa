const demoContent = Object.assign({}, SITE, {"facebook": "https://www.facebook.com/p/%C5%81owisko-Spalona-Karp-100010311318908/?locale=pl_PL", "hero": {"title": "PASJA, NATURA I", "accent": "WIELKIE KARPIE", "lead": "Na naszej 33-hektarowej \u017cwirowni mo\u017cesz \u0142owi\u0107 karpie i amury przez ca\u0142\u0105 dob\u0119."}, "features": [{"icon": "fish", "title": "Du\u017ce karpie", "desc": "W Spalonej z\u0142owiono ju\u017c karpie wa\u017c\u0105ce ponad 30 kg."}, {"icon": "waves", "title": "Stanowiska w\u0119dkarskie", "desc": "Mo\u017cesz \u0142owi\u0107 sam albo wybra\u0107 stanowisko dla dw\u00f3ch os\u00f3b."}, {"icon": "moon", "title": "Nocne \u0142owienie", "desc": "Po zmroku nie musisz zwija\u0107 w\u0119dek. Mo\u017cesz \u0142owi\u0107 przez ca\u0142\u0105 noc."}, {"icon": "shower", "title": "Sanitariaty", "desc": "Na \u0142owisku mo\u017cesz skorzysta\u0107 z toalety i wzi\u0105\u0107 ciep\u0142y prysznic.", "img": null}, {"icon": "parking", "title": "Parking przy stanowisku", "desc": "Podjedziesz autem pod samo stanowisko i tam roz\u0142adujesz sprz\u0119t.", "img": null}, {"icon": "plug", "title": "Dost\u0119p do pr\u0105du", "desc": "Na \u0142owisku mo\u017cesz na\u0142adowa\u0107 telefon, lamp\u0119 i akumulatory.", "img": null}, {"icon": "droplet", "title": "Woda u\u017cytkowa", "desc": "Na miejscu jest woda do gotowania, mycia r\u0105k i sprz\u0119tu.", "img": null}, {"icon": "bin", "title": "Segregacja \u015bmieci", "desc": "Pojemniki do segregacji \u015bmieci znajdziesz przy g\u0142\u00f3wnej bramie.", "img": null}], "news": [{"date": "2026-11-08", "title": "\u017byci\u00f3wka Karpiowego Dzika na Spalonej", "text": "Jesieni\u0105 Karpiowy Dzik z\u0142owi\u0142 u nas swojego najwi\u0119kszego karpia. W filmie pokazuje, gdzie po\u0142o\u017cy\u0142 zestawy, jak n\u0119ci\u0142 i jakich u\u017cy\u0142 przypon\u00f3w.", "img": "Galeria/aktualnosc_51Dd4O3vZuo.jpg", "video": "https://www.youtube.com/watch?v=51Dd4O3vZuo", "tag": "Film", "alt": ""}, {"date": "2026-10-01", "title": "Big Fish w pa\u017adzierniku", "text": "Nagrod\u0105 za najwi\u0119kszego karpia z\u0142owionego w pa\u017adzierniku jest ko\u0142owrotek Shimano SpeedMaster 14000 XTD.", "img": null, "video": "", "tag": "Big Fish", "alt": ""}], "stats": [{"value": 33, "suffix": " ha", "label": "Powierzchnia wody"}, {"value": 32.4, "suffix": " kg", "label": "Rekord karpia"}, {"value": 25.6, "suffix": "kg", "label": "Rekord karpia pe\u0142no\u0142uskiego"}, {"value": 16.1, "suffix": "kg", "label": "Rekord amura"}], "gallery": [{"img": "Galeria/polow_20261006_193355_a506fef1.jpg", "species": "Karp", "weight": 24.2, "date": "2026-08-23", "angler": "Dawid Majewski", "station": "11"}, {"img": "Galeria/polow_20261006_083851_bb5a174e.jpg", "species": "Karp", "weight": 31.3, "date": "2026-06-14", "angler": "Krystian Majewski", "station": ""}, {"img": "Galeria/polow_20261006_083720_528273f1.jpg", "species": "Karp pe\u0142no\u0142uski", "weight": 25.6, "date": "2026-06-13", "angler": "Dawid Majewski", "station": "1"}, {"img": "Galeria/polow_20261006_083622_59c74d0f.jpg", "species": "Amur", "weight": 16.1, "date": "2026-09-12", "angler": "Dawid Stachowiak", "station": "10a"}, {"img": "Galeria/polow_20261006_083238_a9d4a99a.jpg", "species": "Karp", "weight": 32.4, "date": "2026-06-14", "angler": "Jakub Wietrzykowski", "station": "9"}], "offers": [{"name": "Od niedzieli do czwartku", "price": "100 z\u0142", "unit": "za dob\u0119", "features": ["\u0141owienie w dzie\u0144 i w nocy", "Cena za osob\u0119", "Do 3 w\u0119dek"], "featured": false, "badge": ""}, {"name": "Od pi\u0105tku do niedzieli", "price": "150 z\u0142", "unit": "za dob\u0119", "features": ["\u0141owienie w dzie\u0144 i w nocy", "Cena za osob\u0119", "Do 3 w\u0119dek"], "featured": true, "badge": "Popularne"}, {"name": "Rabaty", "price": "do 20%", "unit": "taniej", "features": ["10% zni\u017cki za w\u0142asny ponton", "10% zni\u017cki z kart\u0105 sta\u0142ego klienta", "20% zni\u017cki z kart\u0105 sta\u0142ego klienta", "Rabaty nie \u0142\u0105cz\u0105 si\u0119 ze sob\u0105"], "featured": false, "badge": ""}], "contact": {"phone": "535 774 263", "phoneLabel": "Informacje \u00b7 od poniedzia\u0142ku do pi\u0105tku od 10:00 do 18:00, poza tym SMS", "address": "Akacjowa 89, 59-216 Spalona, woj. dolno\u015bl\u0105skie", "hours": "\u0141owisko czynne ca\u0142\u0105 dob\u0119"}});
window.getContent=()=>demoContent;
window.loadContent=()=>Promise.resolve(demoContent);
window.contentSource=()=>"static";


// === Wspólne pomocniki stron publicznych — jedno źródło prawdy ===
// Ten plik jako jedyny ładuje się na wszystkich podstronach, a wszystkie
// skrypty siedzą na końcu <body>, więc DOM jest już gotowy.
(function () {
  function siteDefaults() { return (typeof SITE !== 'undefined' && SITE) ? SITE : {}; }

  // --- Telefon i Facebook z panelu (Kontakt) ---
  // Dawniej każda strona liczyła to po swojemu: telefon z panelu trafiał tylko do
  // karty Kontakt na stronie głównej, a regulamin i stopki zostawały ze starym
  // numerem / linkiem. Logika jest przeniesiona 1:1 z app.js — app.js,
  // regulamin.js, gallery.js i stanowiska.js MAJĄ korzystać z tych funkcji, a nie
  // z własnych kopii (u siebie trzymają tylko awaryjny odpowiednik na wypadek
  // starego store.js z cache przeglądarki). Żadna nie rzuca wyjątku dla undefined.
  // Wyniki SPAL_TEL i SPAL_FB_URL to surowe adresy — wywołujący i tak przepuszcza
  // je przez własne safeUrl() i esc() przed wstawieniem do HTML-a.

  // SPAL_TEL(phone) → 'tel:+48…' do atrybutu href.
  // Numer z panelu bywa wpisany jako „+48 535…", „0048 535…" albo z nawiasami
  // i myślnikami — samo zdjęcie spacji dawało wtedy „tel:+48+48535…", którego
  // telefon nie wybierze. Zostawiamy cyfry, zdejmujemy własny prefiks kraju.
  window.SPAL_TEL = function (phone) {
    return 'tel:+48' + String(phone || '').replace(/[^\d+]/g, '').replace(/^(\+48|0048)/, '');
  };

  // SPAL_PHONE(D) → numer do wyświetlenia. Awaryjnie: jeśli zapisana treść
  // (panel / pamięć przeglądarki) ma pusty numer albo domyślny placeholder,
  // pokazujemy telefon z data.js.
  // UWAGA: zaślepkę „000 000 000” powtarzają zapasy w app.js i admin.js — zmieniaj wszystkie razem.
  window.SPAL_PHONE = function (D) {
    var k = (D && D.contact) || {};
    var kd = siteDefaults().contact || {};
    return (!k.phone || k.phone === '000 000 000') ? kd.phone : k.phone;
  };

  // SPAL_FB_URL(D) → adres profilu na Facebooku. Pole wyczyszczone w panelu
  // (albo same spacje) dawało na każdej podstronie martwy link href="" —
  // wtedy obowiązuje adres domyślny z data.js.
  window.SPAL_FB_URL = function (D) {
    return (D && typeof D.facebook === 'string' && D.facebook.trim())
      ? D.facebook.trim()
      : (siteDefaults().facebook || '');
  };

  // --- Szerokość klasycznego paska przewijania (Windows) ---
  // Otwarte menu blokuje przewijanie strony (styles.css: html.nav-open body), a to zabiera pasek
  // przewijania — strona pod menu przesuwała się o jego szerokość. CSS dodaje wtedy tyle samo
  // miejsca z prawej (--sbw). Mierzymy tuż przed otwarciem (klik w przycisk menu w fazie
  // przechwytywania, przed jego własną obsługą), bo pasek pojawia się dopiero, gdy treść urośnie.
  // Paski nakładane (telefony, macOS) mają szerokość 0.
  function setSbw() {
    var de = document.documentElement;
    if (de.classList.contains('nav-open')) return;   // przy otwartym menu paska już nie ma
    de.style.setProperty('--sbw', Math.max(0, window.innerWidth - de.clientWidth) + 'px');
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#navToggle')) setSbw();
  }, true);

  // --- Aktualności: czy jest co pokazać ---
  // SPAL_hasNews(D) — predykat IDENTYCZNY z filtrem w app.js renderNews: pusty
  // wpis (sam szkielet dodany w panelu) się nie liczy. Zmiana tu = zmiana tam.
  window.SPAL_hasNews = function (D) {
    var list = (D && Array.isArray(D.news)) ? D.news : [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n && (n.title || n.text || n.img || n.video)) return true;
    }
    return false;
  };

  // SPAL_toggleNewsLinks(D) — gdy nie ma żadnego wpisu, strona główna chowa
  // sekcję #aktualnosci, więc odsyłacze „Aktualności" w nagłówkach i stopkach
  // WSZYSTKICH stron prowadziłyby donikąd (WCAG 2.4.4). app.js ładuje się tylko
  // na stronie głównej, dlatego podstrony wołają tę funkcję same po loadContent.
  // Selektor z $= łapie też 'index.html#aktualnosci' i '/#aktualnosci'.
  // Działa w obie strony (hidden = !on): w HTML-u odsyłacze mają od startu [hidden],
  // bo domyślnie (data.js) wpisów nie ma — przy pierwszym wpisie z panelu to tutaj
  // dostają hidden = false.
  window.SPAL_toggleNewsLinks = function (D) {
    var on = window.SPAL_hasNews(D);
    var links = document.querySelectorAll('a[href$="#aktualnosci"]');
    for (var i = 0; i < links.length; i++) links[i].hidden = !on;
  };

  // --- Adres systemu rezerwacji ---
  // SPAL_BOOKING_URL obiecywał w data.js, że jedna zmienna przestawia wszystkie
  // przyciski „Rezerwuj". W praktyce sterował jednym linkiem, a pozostałych 15
  // miało adres wpisany na sztywno w HTML-u. Twardy href zostaje jako fallback
  // dla przeglądarki bez JS; tutaj podmieniamy go na wartość ze zmiennej.
  // (if, nie wczesny return: pomocniki wyżej muszą powstać zawsze.)
  // UWAGA: podmiana działa tylko na odnośniki z klasą js-book — nowy „Rezerwuj” w HTML-u musi ją mieć.
  if (window.SPAL_BOOKING_URL) {
    var links = document.querySelectorAll('a.js-book');
    for (var i = 0; i < links.length; i++) links[i].href = window.SPAL_BOOKING_URL;
  }
})();

(function () {
  // ===== Stanowiska — jedna lista dla stron i panelu =====
  // Lista z panelu: content.json → stationList. Bez niej (null) obowiązuje lista wbudowana
  // SPAL_STATION_LIST z data.js z dawnymi okładkami (stations: [{code, img}] po kodzie, [{img}] po pozycji).
  // UWAGA: stanowiska.js, app.js, gallery.js i admin.js liczą stanowiska tylko tymi funkcjami.
  // EDYCJA: folder zdjęć wbudowanych (kopie 800 px okładek w podfolderze 800) — ten sam w zbuduj-paczke.ps1.
  var ST_DIR = 'Img/Stanowiska/';
  var stCat = null;
  function isRec(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function stTxt(v) { return String(v == null ? '' : v).replace(/[\x00-\x1f\x7f]/g, ' ').trim(); }
  function hasCode(o) { return isRec(o) && o.code != null && String(o.code) !== ''; }
  function stPlural(n, one, few, many) { var d = n % 10, dd = n % 100; if (n === 1) return one; return (d >= 2 && d <= 4 && (dd < 10 || dd >= 20)) ? few : many; }
  // Pliki wbudowane (data.js) i te z kopią 800 px — pierwsze zdjęcie każdego stanowiska z listy.
  function stCatalog() {
    if (stCat) return stCat;
    var all = Object.create(null), c800 = Object.create(null);
    (Array.isArray(window.SPAL_STATION_LIST) ? window.SPAL_STATION_LIST : []).forEach(function (s) {
      (s && Array.isArray(s.photos) ? s.photos : []).forEach(function (f, k) { all[String(f)] = 1; if (!k) c800[String(f)] = 1; });
    });
    return (stCat = { all: all, c800: c800 });
  }
  // Zdjęcie wgrane: ścieżka względna, http(s) albo stary zapis data:image; obce schematy i „//” dają ''
  // („/\” i „\/” przeglądarka czyta tak samo jak „//”).
  function upImg(u) {
    u = String(u == null ? '' : u).replace(/[\x00-\x1f\x7f]/g, '').trim();
    if (!u || /^[\/\\]{2}/.test(u)) return '';
    if (/^data:image\//i.test(u) || /^https?:/i.test(u)) return u;
    return /^[a-z][a-z0-9+.\-]*:/i.test(u) ? '' : u;
  }
  // Wpis zdjęcia jako obiekt. Napis (ręczna edycja pliku) też przejdzie: sama nazwa = plik wbudowany.
  function photoRec(p) {
    if (typeof p === 'string') return /[\/:]/.test(p) ? { img: p } : { file: p };
    return isRec(p) ? p : null;
  }

  // Lista w formacie treści. Tablica stationList wraca BEZ kopii (panel edytuje ją w miejscu),
  // inaczej świeże obiekty z listy wbudowanej i dawnych okładek. Okładka dawnego wpisu, który
  // nigdzie nie pasuje, nie ginie: znany kod = ukryte zdjęcie tego stanowiska, nieznany kod =
  // ukryte stanowisko o tym kodzie, brak kodu = ukryte „Bez oznaczenia”.
  window.SPAL_stationData = function (D) {
    D = D || {};
    if (Array.isArray(D.stationList)) return D.stationList;
    var over = Array.isArray(D.stations) ? D.stations : [], byCode = Object.create(null), used = [];
    over.forEach(function (o) { if (hasCode(o) && !byCode[String(o.code)]) byCode[String(o.code)] = o; });
    var out = (Array.isArray(window.SPAL_STATION_LIST) ? window.SPAL_STATION_LIST : []).map(function (st, i) {
      st = st || {};
      var ov = byCode[String(st.code)] || (isRec(over[i]) && !hasCode(over[i]) ? over[i] : null);
      if (ov) used.push(ov);
      var photos = (Array.isArray(st.photos) ? st.photos : []).map(function (f) { return { file: String(f) }; });
      if (ov && ov.img) photos.unshift({ img: String(ov.img) });
      return { code: String(st.code), zone: String(st.zone || ''), pax: Number(st.pax) > 1 ? 2 : 1, slug: String(st.slug || ''), hidden: st.hidden === true, photos: photos };
    });
    var at = Object.create(null);
    out.forEach(function (s, k) { var c = s.code.toLowerCase(); if (!(c in at)) at[c] = k; });
    over.forEach(function (o) {
      if (!isRec(o) || !o.img || used.indexOf(o) >= 0) return;
      var img = String(o.img), code = hasCode(o) ? stTxt(o.code) : '';
      var k = code ? at[code.toLowerCase()] : undefined;
      if (k !== undefined) {
        if (!out[k].photos.some(function (p) { return p.img === img; })) out[k].photos.push({ img: img, hidden: true });
        return;
      }
      var c0 = code || 'Bez oznaczenia', c = c0, n = 2;
      while (c.toLowerCase() in at) c = c0 + ' (' + (n++) + ')';
      at[c.toLowerCase()] = out.length;
      out.push({ code: c, zone: '', pax: 1, slug: '', hidden: true, photos: [{ img: img }] });
    });
    return out;
  };

  // Końcówka adresu w systemie rezerwacji: '' = brak (ogólna strona), null = niepoprawna.
  // Przyjmuje też wklejony pełny adres z hosta SPAL_BOOKING_URL (ze schematem albo bez); inny host = null.
  // EDYCJA: dozwolone znaki końcówki — litery (także polskie), cyfry, - i _, człony rozdziela /.
  var SLUG_CH = '0-9A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ_\\-';
  var SLUG_RE = new RegExp('^[' + SLUG_CH + ']+(?:/[' + SLUG_CH + ']+)*$');
  window.SPAL_stationSlug = function (v) {
    var s = stTxt(v);
    if (!s) return '';
    var host = String(window.SPAL_BOOKING_URL || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
    var bare = s.replace(/^(?:https?:)?\/\//i, ''), hadScheme = bare !== s, low = bare.toLowerCase();
    if (host && (low === host || /^[\/?#]/.test(low.slice(host.length)) && low.indexOf(host) === 0)) s = bare.slice(host.length);
    else if (hadScheme) return null;
    s = s.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    if (!s) return '';
    try { s = decodeURIComponent(s); } catch (e) { return null; }
    return SLUG_RE.test(s) ? s : null;
  };
  // „7” → „Stanowisko 7”; „Pod Wyspą” bez przedrostka.
  window.SPAL_stationLabel = function (code) { var c = stTxt(code); return /^\d/.test(c) ? 'Stanowisko ' + c : c; };
  // Wpis zdjęcia → { src, thumb (kopia 800 px albo null), builtin }; src '' = nie do pokazania.
  window.SPAL_stationPhoto = function (p) {
    p = photoRec(p);
    if (!p) return { src: '', thumb: null, builtin: false };
    if (p.file != null && String(p.file) !== '') {
      var f = String(p.file), cat = stCatalog();
      return cat.all[f] ? { src: ST_DIR + f, thumb: cat.c800[f] ? ST_DIR + '800/' + f : null, builtin: true } : { src: '', thumb: null, builtin: true };
    }
    return { src: upImg(p.img), thumb: null, builtin: false };
  };
  // Do pokazania: widoczne (all = także ukryte) → { code, label, zone, pax, requirement, slug, url, hidden, photos[], thumb }.
  // Pomija wpisy bez oznaczenia i powtórki (pierwszy wygrywa); url = BOOKING + slug zakodowany + '/'.
  window.SPAL_stations = function (D, all) {
    var base = String(window.SPAL_BOOKING_URL || ''), out = [], seen = Object.create(null);
    window.SPAL_stationData(D).forEach(function (s) {
      if (!isRec(s)) return;
      var hidden = s.hidden === true;
      if (hidden && !all) return;
      var code = stTxt(s.code), key = code.toLowerCase();
      if (!code || seen[key]) return;
      seen[key] = 1;
      var photos = [], thumb = null;
      (Array.isArray(s.photos) ? s.photos : []).forEach(function (p) {
        p = photoRec(p);
        if (!p || p.hidden === true) return;
        var ph = window.SPAL_stationPhoto(p);
        if (!ph.src) return;
        if (!photos.length) thumb = ph.thumb;
        photos.push(ph.src);
      });
      var slug = window.SPAL_stationSlug(s.slug);
      out.push({
        code: code, label: window.SPAL_stationLabel(code), zone: stTxt(s.zone), pax: Number(s.pax) > 1 ? 2 : 1,
        // Punkt 10a regulaminu dotyczy numeru, niezależnie od kolejności kart w panelu.
        requirement: code === '1' ? 'Ponton obowiązkowy' : '',
        slug: slug || '', url: slug ? base + slug.split('/').map(encodeURIComponent).join('/') + '/' : base,
        hidden: hidden, photos: photos, thumb: thumb,
      });
    });
    return out;
  };
  // Strefy listy: kolejność SPAL_ZONES, strefy spoza niej na końcu (dostają własny przycisk filtra).
  window.SPAL_stationZones = function (list) {
    var order = Array.isArray(window.SPAL_ZONES) ? window.SPAL_ZONES.map(String) : [], has = Object.create(null), extra = [];
    (list || []).forEach(function (s) { var z = s && s.zone; if (!z) return; if (!has[z] && order.indexOf(z) < 0) extra.push(z); has[z] = 1; });
    return order.filter(function (z) { return has[z]; }).concat(extra);
  };
  // EDYCJA: zdania z liczbą stanowisk i stref (słownie do 20 / do 10, dalej cyframi). 'lead' — #stLead
  // i 'short' — liczby w <title> (stanowiska.html), 'cta' — #stCtaTitle (index.html), 'count' — #stCount.
  // Strony podmieniają tekst tylko, gdy liczby różnią się od data-st-n/data-st-z w HTML-u.
  var NUM_N = ['', 'jedno', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście', 'dwadzieścia'];
  var NUM_F = ['', 'jedna', 'dwie', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'];
  var NUM_LOC = ['', 'jednej', 'dwóch', 'trzech', 'czterech', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu', 'dziesięciu'];
  function word(a, n) { return a[n] || String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  window.SPAL_stationCopy = function (n, z, kind) {
    n = Math.max(0, n | 0); z = Math.max(1, z | 0);
    if (kind === 'count') return n + ' ' + stPlural(n, 'stanowisko', 'stanowiska', 'stanowisk');
    if (!n) return kind === 'lead' ? 'Stanowiska są chwilowo niedostępne.' : (kind === 'cta' ? 'Stanowiska chwilowo niedostępne' : '');
    if (kind === 'lead') return cap(word(NUM_N, n)) + ' ' + stPlural(n, 'stanowisko', 'stanowiska', 'stanowisk') + ' w ' + word(NUM_LOC, z) + ' ' + (z === 1 ? 'strefie' : 'strefach') + ' łowiska.';
    if (kind === 'cta') return cap(word(NUM_N, n)) + ' ' + stPlural(n, 'miejsce', 'miejsca', 'miejsc') + ', ' + word(NUM_F, z) + ' ' + stPlural(z, 'strefa', 'strefy', 'stref');
    if (kind === 'short') return n + ' ' + stPlural(n, 'miejsce', 'miejsca', 'miejsc') + ', ' + z + ' ' + stPlural(z, 'strefa', 'strefy', 'stref');
    return '';
  };
})();
