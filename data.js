// === Treść strony Łowisko Spalona ===
// Treść domyślna (globalne SITE); ładują ją przed store.js panel i wszystkie strony oprócz 404.html.
// content.json z panelu zastępuje całe klucze SITE (merge w store.js); stałych SPAL_* panel nie zmienia —
// wyjątek: listę stanowisk zmienioną w panelu trzyma content.json (SITE.stationList niżej).
const SITE = {
  // Adres profilu na Facebooku — linki na czterech stronach publicznych (SPAL_FB_URL w store.js);
  // panel: zakładka „Kontakt”, puste pole = ten adres.
  // UWAGA: ten adres jest też na sztywno w HTML-u: JSON-LD (sameAs), kontakt w index.html, zapas #fbBtn w stopkach.
  facebook: 'https://www.facebook.com/p/%C5%81owisko-Spalona-Karp-100010311318908/?locale=pl_PL',

  // Opis łowiska. Pustą listę punktów pomijamy.
  about: {"title":"Pierwsza zasiadka w Spalonej","points":"","description":"Na dnie żwirowni są zarówno twarde miejsca, jak i miękki muł. Przed rozłożeniem zestawów sprawdź mapy głębokości i dna.\n\nNa jednoosobowym stanowisku łowisz sam. Jeśli jedziecie we dwóch, wybierzcie miejsce dla dwóch osób.\n\nMożesz łowić przez całą dobę. Nad wodą obowiązuje strefa ciszy.\n\nSamochodem podjedziesz do stanowiska. Na miejscu masz dostęp do prądu, wody użytkowej, toalet i prysznica z ciepłą wodą.\n\nPrzy głównej bramie znajdziesz pojemniki do segregacji śmieci."},

  // Nagłówek strony głównej: title + accent (złoty dopisek) + lead; panel: zakładka „Nagłówek”.
  // Ten sam tekst jest wpisany na stałe w index.html (#heroTitle, #heroLead) — popraw oba.
  hero: {
    title: 'PASJA, NATURA I',
    accent: 'WIELKIE KARPIE',
    lead: 'Na naszej 33-hektarowej żwirowni możesz łowić karpie i amury przez całą dobę.',
  },

  // Kafelki sekcji „Dlaczego my" — jedna lista, w kolejności na stronie (panel: zakładka
  // „Dlaczego my”). Dawniej były dwie: kafelki główne i udogodnienia (amenities, stały za
  // głównymi) — stary content.json z tym kluczem strona i panel czytają dalej (renderCards
  // w app.js, mergeTiles w admin.js). Ta sama lista jest wpisana na stałe w index.html
  // (#cards, dla wyszukiwarek i gości bez JS) — zmieniając ją tutaj, popraw też tamten markup.
  // Każdy kafelek:
  //   icon  — nazwa ikony, jedna z listy (ta sama, którą panel pokazuje do wyboru — patrz
  //           SPAL_AMENITY_ICONS na dole pliku): 'shower', 'parking', 'plug', 'shelter',
  //           'lamp', 'wifi', 'droplet', 'bin', 'fire', 'leaf', 'waves', 'moon', 'fish'
  //   title — tytuł kafelka
  //   desc  — jedno rzeczowe zdanie, co to daje gościowi
  //   img   — JEDNO zdjęcie (Galeria/…) lub null; bez zdjęcia kafelek pokazuje samą ikonę
  // Kafelek bez tytułu, opisu i zdjęcia strona pomija.
  features: [
    { icon: 'leaf',    title: 'Strefa Ciszy',            desc: 'Dbamy o ciszę nad wodą. Pamiętaj o tym również wtedy, gdy łowisz w nocy.', img: null },
    { icon: 'fish',    title: 'Duże karpie',          desc: 'W Spalonej złowiono już karpie ważące ponad 30 kg.', img: null },
    { icon: 'waves',   title: 'Stanowiska wędkarskie',   desc: 'Możesz łowić sam albo wybrać stanowisko dla dwóch osób.', img: null },
    { icon: 'moon',    title: 'Nocne łowienie',    desc: 'Po zmroku nie musisz zwijać wędek. Możesz łowić przez całą noc.', img: null },
    { icon: 'shower',  title: 'Sanitariaty',   desc: 'Na łowisku możesz skorzystać z toalety i wziąć ciepły prysznic.', img: null },
    { icon: 'parking', title: 'Parking przy stanowisku', desc: 'Podjedziesz autem pod samo stanowisko i tam rozładujesz sprzęt.', img: null },
    { icon: 'plug',    title: 'Dostęp do prądu',          desc: 'Na łowisku możesz naładować telefon, lampę i akumulatory.', img: null },
    { icon: 'shelter', title: 'Wiata biesiadna',         desc: 'Pod wiatą możesz usiąść przy stole i zjeść coś nawet wtedy, gdy pada.', img: null },
    { icon: 'droplet', title: 'Woda użytkowa',           desc: 'Na miejscu jest woda do gotowania, mycia rąk i sprzętu.', img: null },
    { icon: 'bin',     title: 'Segregacja śmieci',      desc: 'Pojemniki do segregacji śmieci znajdziesz przy głównej bramie.', img: null },
  ],

  // Aktualności z życia łowiska — sekcja „Aktualności" na stronie głównej.
  // Każdy wpis:
  //   date  — data wpisu 'RRRR-MM-DD' (napędza sortowanie — najnowsze na górze —
  //           oraz datę wypisaną słownie na karcie)
  //   title — nagłówek karty
  //   text  — jedno rzeczowe zdanie treści
  //   img   — ścieżka do zdjęcia (Galeria/…) lub null (karta bez ilustracji)
  //   video — link do filmu z YouTube ALBO z Facebooka; pusty string = karta bez
  //           filmu. Zostawiamy pusty celowo: link wkleja właściciel w panelu,
  //           a strona sama zrobi z niego miniaturę z przyciskiem odtwarzania
  //           (film ładuje się dopiero po kliknięciu, nie przy wejściu na stronę).
  //   tag   — krótka etykieta przy dacie ('Film', 'Zarybienie', 'Rekord');
  //           pusta = karta bez etykiety
  //   alt   — opis zdjęcia dla czytników ekranu; pusty = zdjęcie ozdobne
  //           (przeglądarka je wtedy pomija). Wypełnij, gdy zdjęcie niesie treść,
  //           której nie ma w tytule ani w tekście wpisu. Przy filmie z YouTube’a
  //           pole jest bez znaczenia — miniaturę opisuje przycisk odtwarzania.
  // Domyślnie PUSTO — i tak ma zostać. Dawne trzy wpisy były zaślepkami („Film”
  // bez filmu, „Rekord” bez łowcy i wagi, zmyślone daty), a ta lista jest też
  // treścią awaryjną: pokazuje się na świeżym serwerze (przed pierwszym „Zapisz”
  // w panelu) i przy KAŻDEJ awarii api.php, nawet po skasowaniu wpisów w panelu.
  // Pusta lista = strona główna chowa sekcję „Aktualności”, a wszystkie
  // strony — odsyłacze do niej (app.js renderNews, SPAL_toggleNewsLinks w store.js;
  // w HTML-u sekcja i odsyłacze mają od startu [hidden]). Prawdziwe wieści
  // gospodarz dodaje w panelu, zakładka „Aktualności”.
  news: [],

  // Kafelki sekcji „Liczby" — te same cztery są wpisane na stałe w index.html.
  // „Rekord karpia" celowo pominięty: nie ma tu sprawdzonej wartości, a galeria
  // startuje pusta (patrz gallery niżej). Dodaj go w panelu (zakładka „Liczby")
  // i wpisz sprawdzony rekord łowiska — przy pustym polu strona pokaże wagę
  // najcięższego karpia z galerii, a bez karpia w galerii kafelka nie pokaże.
  // value — liczba (animowany licznik), suffix — dopisek za liczbą, label — podpis.
  // Kafelek z „stanowisk” w podpisie: app.js pokazuje liczbę WIDOCZNYCH stanowisk (SPAL_stations
  // w store.js), nie value; gdy żadne stanowisko nie jest widoczne, kafelka nie ma.
  stats: [
    { value: 33, suffix: ' ha', label: 'Powierzchnia wody' },
    { value: 23, suffix: '', label: 'Stanowiska' },
    { value: 10, suffix: ' m', label: 'Maksymalna głębokość' },
    { value: 30, suffix: '+ kg', label: 'Największe karpie' },
  ],

  // Galeria połowów — zdjęcia z telefonu (pionowe). Każdy wpis:
  //   img     — ścieżka do zdjęcia (Galeria/…) lub null (miejsce na zdjęcie)
  //   species — gatunek: 'Karp' | 'Karp pełnołuski' | 'Amur' (napędza filtr)
  //   weight  — waga w kg (napędza sortowanie „od największej ryby")
  //   date    — data połowu 'RRRR-MM-DD' (napędza sortowanie „od najnowszych")
  //   angler  — łowca: imię i nazwisko (tylko za jego zgodą) albo samo imię;
  //             puste = połów bez łowcy (WDROZENIE.md, punkt J)
  //   station — oznaczenie z listy stanowisk (panel, zakładka „Stanowiska”), np. 7, '8a', 'Pod Wyspą'
  //             (napędza filtr „stanowisko"; puste = nie podano); zmiana oznaczenia w panelu
  //             przepisuje je też w połowach
  // Domyślnie PUSTO — nie wpisuj tu przykładów. Dawne osiem wpisów demonstracyjnych
  // (zmyślone imiona i nazwiska, wagi bez zdjęć) wyglądało na stronie jak prawdziwe:
  // ustalało „rekordy łowiska” na stronie głównej i w nagłówku galerii i przypisywało
  // je realnie brzmiącym osobom. Ta lista jest też treścią awaryjną — wraca na świeżym
  // serwerze (przed pierwszym „Zapisz” w panelu) i przy każdej awarii api.php, nawet
  // gdy gospodarz dawno usunął przykłady w panelu. Pusta galeria jest obsłużona:
  // galeria.html pokazuje „Nie ma tu jeszcze zdjęć połowów.” z odnośnikami do
  // stanowisk i rezerwacji. Na głównej pozostają statuetki z linkiem do galerii.
  gallery: [],

  // Karty cennika (sekcja „Oferta") — te same trzy są wpisane na stałe w index.html
  // (#offers, dla wyszukiwarek i gości bez JS). Zmieniając je tutaj (nazwa, cena,
  // punkty, wyróżnienie, plakietka), popraw też tamten markup.
  // Ceny ZA WĘDKARZA (stanowisko dwuosobowe = dwóch wędkarzy), takie same jak w systemie
  // rezerwacji (SPAL_BOOKING_URL): doba
  // 100 zł od niedzieli do czwartku, 150 zł od piątku do niedzieli. Trzecia karta to rabaty
  // z formularza rezerwacji (ponton 10% nie łączy się z kartami — regulamin, pkt 10a).
  // Przycisk pod kartą prowadzi do systemu rezerwacji (app.js).
  // Zmiana cennika w rezerwacjach = zmiana tutaj, w index.html i w panelu (zakładka
  // „Oferta”), bo po pierwszym zapisie panelu strona bierze ceny z content.json.
  offers: [
    { name: 'Od niedzieli do czwartku', price: '100 zł', unit: 'za dobę', features: ['Łowienie w dzień i w nocy', 'Cena za osobę', 'Do 3 wędek'], featured: false, badge: '' },
    { name: 'Od piątku do niedzieli',   price: '150 zł', unit: 'za dobę', features: ['Łowienie w dzień i w nocy', 'Cena za osobę', 'Do 3 wędek'], featured: true,  badge: 'Popularne' },
    { name: 'Rabaty',               price: 'do 20%', unit: 'taniej', features: ['10% zniżki za własny ponton', '10% zniżki z kartą stałego klienta', '20% zniżki z kartą stałego klienta', 'Rabaty nie łączą się ze sobą'], featured: false, badge: '' },
  ],

  // Karta Kontakt na stronie głównej i „Zadzwoń” w regulaminie; puste phone/address w panelu = dane stąd.
  // UWAGA: adres i telefon są też na sztywno w app.js (trasa „Dojazd”) i w HTML-u (m.in. JSON-LD,
  // stopki, regulamin, 404.html) — po zmianie popraw je ręcznie.
  contact: {
    phone: '535 774 263',
    phoneLabel: 'Rezerwacje · od poniedziałku do piątku od 10:00 do 18:00, poza tym SMS',
    address: 'Akacjowa 89, 59-216 Spalona, woj. dolnośląskie',
    hours: 'Łowisko czynne całą dobę',
  },
};

// Kanoniczne gatunki — wspólne dla panelu administratora (wybór przy dodawaniu
// zdjęcia) oraz filtrów na stronie galerii. Dodanie gatunku w jednym miejscu
// automatycznie pojawi się w obu.
window.SPAL_SPECIES = ['Karp', 'Karp pełnołuski', 'Amur'];

// Gatunki w sekcji rekordów na stronie głównej, z wagą i zdjęciem z galerii.
window.SPAL_SHOWCASE_SPECIES = ['Karp pełnołuski', 'Karp', 'Amur'];

// Zewnętrzny system rezerwacji — jedyne miejsce, w którym rezerwuje się pobyt.
// Zmiana adresu tutaj przestawia wszystkie przyciski „Rezerwuj" w całej witrynie.
// UWAGA: adres musi kończyć się ukośnikiem — SPAL_STATION_URL dokleja do niego slug stanowiska.
// UWAGA: ten adres jest też na sztywno w 404.html, w JSON-LD index.html i stanowiska.html oraz
// jako zapasowy adres linków js-book (bez JS) — popraw go tam ręcznie.
window.SPAL_BOOKING_URL = 'https://rezerwacje.lowisko.spalona.eu/';

// Strefy łowiska — kolejność decyduje o kolejności filtrów na podstronie „Stanowiska".
window.SPAL_ZONES = ['Zachodni brzeg', 'Strefa Feeder/Cypel', 'Prawy brzeg', 'Wyspa'];

// LISTA WBUDOWANA STANOWISK — lista startowa i katalog plików zdjęć; musi odpowiadać systemowi rezerwacji.
// Dopóki lista w panelu (zakładka „Stanowiska”) jest taka sama jak ta, panel jej nie zapisuje.
// Po pierwszej zmianie właściciela strona bierze listę z content.json (stationList) i zmiany
// tutaj przestają być widoczne — nowe stanowiska i zdjęcia dopisane tutaj pojawią się wtedy
// w panelu w bloku „Z plików strony — spoza listy”, a „Przywróć domyślne” w tej zakładce
// wraca do tej listy.
//   code   — oznaczenie widoczne dla gościa (takie jak na liście w rezerwacjach)
//   zone   — strefa (jedna z SPAL_ZONES)
//   pax    — ile osób może wędkować na stanowisku (2 = stanowisko dwuosobowe)
//   slug   — adres stanowiska w systemie rezerwacji (SPAL_BOOKING_URL + slug)
//   photos — nazwy plików w folderze Img/Stanowiska (pierwsze zdjęcie jest okładką karty)
//            Img/Stanowiska/800/ — kopia 800 px OKŁADKI (pierwszego zdjęcia), pod tą
//            samą nazwą. Zmieniając okładkę, dodaj kopię 800/ nowego pierwszego zdjęcia.
// UWAGA: zbuduj-paczke.ps1 czyta nazwy zdjęć z surowego tekstu tego pliku — słowo photos
// z dwukropkiem i nawiasem kwadratowym może stać tylko na tej liście (także nie w komentarzu).
// UWAGA: tę listę opisują też na sztywno JSON-LD w stanowiska.html i liczby stanowisk/stref (cyfrą
// i słownie) w index.html i stanowiska.html — wykaz miejsc w komentarzu przy #stanowiska-cta w index.html.
window.SPAL_STATION_LIST = [
  { code: '1',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-1',        photos: ['lowiskoSpalona_002st1.webp', 'lowiskoSpalona_003st1.webp', 'lowiskoSpalona_005st1.webp', 'lowiskoSpalona_006st1.webp'] },
  { code: '2',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-2',        photos: ['lowiskoSpalona_010st2.webp', 'lowiskoSpalona_012st2.webp', 'lowiskoSpalona_015st2.webp'] },
  { code: '3',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-3',        photos: ['lowiskoSpalona_021st3.webp', 'lowiskoSpalona_024st3.webp'] },
  { code: '4',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-4',        photos: ['lowiskoSpalona_031st4.webp', 'lowiskoSpalona_033st4.webp'] },
  { code: '5',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-5',        photos: ['lowiskoSpalona_036st5.webp', 'lowiskoSpalona_040st5.webp'] },
  { code: '6',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-6',        photos: ['lowiskoSpalona_044st6.webp', 'lowiskoSpalona_047st6.webp'] },
  { code: '7',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-7',        photos: ['lowiskoSpalona_049st7.webp', 'lowiskoSpalona_051st7.webp', 'lowiskoSpalona_056st7.webp'] },
  { code: '8',         zone: 'Zachodni brzeg',        pax: 1, slug: 'stanowisko-8',        photos: ['lowiskoSpalona_058st8.webp'] },
  { code: '8a',        zone: 'Strefa Feeder/Cypel',   pax: 1, slug: 'stanowisko-8a',       photos: ['8a.webp', '8aa.webp'] },
  { code: '9',         zone: 'Strefa Feeder/Cypel',   pax: 2, slug: 'stanowisko-9',        photos: ['lowiskoSpalona_103st9.webp'] },
  { code: '9a',        zone: 'Strefa Feeder/Cypel',   pax: 1, slug: 'stanowisko-9a',       photos: ['lowiskoSpalona_099st9a.webp'] },
  { code: '9b',        zone: 'Strefa Feeder/Cypel',   pax: 1, slug: 'stanowisko-9b',       photos: ['lowiskoSpalona_093st9b.webp', 'lowiskoSpalona_094st9b.webp'] },
  { code: '9c',        zone: 'Strefa Feeder/Cypel',   pax: 1, slug: 'stanowisko-9c',       photos: ['lowiskoSpalona_090st9c.webp'] },
  { code: '10',        zone: 'Prawy brzeg',           pax: 1, slug: 'stanowisko-10',       photos: ['lowiskoSpalona_111st10.webp', 'lowiskoSpalona_112st10.webp', 'lowiskoSpalona_115st10.webp'] },
  { code: '10a',       zone: 'Prawy brzeg',           pax: 2, slug: 'stanowisko-10a',      photos: ['lowiskoSpalona_105st10a.webp', 'lowiskoSpalona_107st10a.webp'] },
  { code: '11',        zone: 'Prawy brzeg',           pax: 2, slug: 'stanowisko-11',       photos: ['lowiskoSpalona_116st11.webp', 'lowiskoSpalona_122st11.webp'] },
  // Dawny wpis zostaje na swoim miejscu ze względu na okładki zapisane według pozycji.
  { code: 'Pod Wyspą', zone: 'Wyspa', hidden: true,   pax: 2, slug: 'stanowisko-wyspa',    photos: ['lowiskoSpalona_134stwyspa.webp', 'lowiskoSpalona_137stwyspa.webp', 'lowiskoSpalona_141stwyspa.webp'] },
  // Do czasu wpisania indywidualnych linków w panelu kierujemy na stronę rezerwacji.
  { code: '12', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '13', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '14', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '15', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '16', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '17', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  { code: '18', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
];

// Trzy stałe niżej to zapas dla skryptów starszych niż moduł SPAL_stations w store.js
// (np. z pamięci przeglądarki); nowe skrypty liczą stanowiska tylko tamtymi funkcjami.
// Oznaczenia i liczba widocznych stanowisk listy wbudowanej.
window.SPAL_STATION_CODES = window.SPAL_STATION_LIST.filter(function (s) { return !s.hidden; }).map(function (s) { return s.code; });
window.SPAL_STATIONS = window.SPAL_STATION_CODES.length;

// Pełny adres rezerwacji stanowiska z listy wbudowanej.
window.SPAL_STATION_URL = function (st) {
  return st && st.slug ? window.SPAL_BOOKING_URL + st.slug + '/' : window.SPAL_BOOKING_URL;
};

// Lista stanowisk z panelu (zakładka „Stanowiska”) — w content.json klucz stationList: tablica
// stanowisk w kolejności kart. null = obowiązuje lista wbudowana wyżej (z dawnymi okładkami
// z klucza stations, jeśli content.json je ma). Każde stanowisko:
//   code   — oznaczenie, inne dla każdego stanowiska (bez względu na wielkość liter); po nim
//            połowy w galerii wskazują stanowisko
//   zone   — strefa z SPAL_ZONES (pusta tylko przy ukrytym stanowisku)
//   pax    — 1 albo 2 (stanowisko dwuosobowe)
//   slug   — końcówka adresu w systemie rezerwacji ('' = ogólna strona rezerwacji)
//   hidden — true = ukryte na stronie (zostaje w panelu)
//   photos — lista zdjęć w kolejności; okładką jest pierwsze widoczne. Wpis { file } to nazwa
//            z listy wbudowanej, { img } — zdjęcie wgrane w panelu; hidden: true chowa zdjęcie.
// Odczyt: SPAL_stationData i SPAL_stations w store.js.
SITE.stationList = null;

// Ikony kafelków „Dlaczego my" — wspólne źródło listy dla panelu administratora
// (wybór ikony przy każdym kafelku) i dla strony (iconName() w app.js).
// Dopisanie nazwy tutaj pokazuje ikonę w panelu, ale trzeba jeszcze dodać jej
// ścieżkę SVG w app.js oraz w admin.js (tam też polską nazwę w ICON_LABELS) —
// inaczej kafelek zostanie bez rysunku.
window.SPAL_AMENITY_ICONS = ['shower', 'parking', 'plug', 'shelter', 'lamp', 'wifi', 'droplet', 'bin', 'fire', 'leaf', 'waves', 'moon', 'fish'];
