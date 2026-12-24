// Treść startowa strony i stałe listy.
// Po pierwszej publikacji w panelu sekcje z content.json zastępują te z SITE. Teksty startowe są też wpisane
// w index.html (dla wyszukiwarek i przeglądarek bez JavaScriptu), więc zmieniając je, popraw oba pliki.
const SITE = {
  hero: {
    title: 'Tu pływają karpie ponad 30 kg',
  },

  // points: cechy, każda w osobnej linii; description: akapity rozdzielone pustą linią
  about: {
    title: 'Pierwsza zasiadka w Spalonej',
    points: '',
    description: 'Dno żwirowni bywa twarde albo zamulone, zależnie od miejsca. Zanim położysz zestawy, zajrzyj na mapy głębokości i twardości dna.\n\n' +
      'Większość stanowisk jest jednoosobowa. We dwóch zarezerwujcie miejsce dwuosobowe.\n\n' +
      'Łowimy całą dobę, więc nad wodą obowiązuje cisza.',
  },

  // icon: nazwa z CONFIG.tileIcons, img: zdjęcie z Galerii albo null
  features: [
    { icon: 'leaf', title: 'Strefa Ciszy', desc: 'Cisza nad wodą, w nocy tak samo jak w dzień.', img: null },
    { icon: 'fish', title: 'Duże karpie', desc: 'Największe ważyły ponad 30 kg.', img: null },
    { icon: 'tent', title: 'Stanowiska wędkarskie', desc: 'Jednoosobowe, a kilka dla dwóch wędkarzy.', img: null },
    { icon: 'moon', title: 'Nocne łowienie', desc: 'Wędki zostają w wodzie do rana.', img: null },
    { icon: 'shower', title: 'Sanitariaty', desc: 'Toalety w kilku miejscach wokół wody i prysznic z ciepłą wodą.', img: null },
    { icon: 'parking', title: 'Parking przy stanowisku', desc: 'Sprzęt wyładujesz z auta prosto na brzeg.', img: null },
    { icon: 'plug', title: 'Dostęp do prądu', desc: 'Naładujesz telefon, lampę i akumulatory.', img: null },
    { icon: 'shelter', title: 'Wiata biesiadna', desc: 'Stół pod dachem, na wspólny posiłek także w deszcz.', img: null },
    { icon: 'droplet', title: 'Woda użytkowa', desc: 'Do gotowania, mycia rąk i sprzętu.', img: null },
    { icon: 'bin', title: 'Segregacja śmieci', desc: 'Pojemniki stoją przy głównej bramie.', img: null },
  ],

  // Wpisy: { text, from, to, link }; daty RRRR-MM-DD albo puste, link z NOTICE_LINKS w common.js
  notices: [],

  // Wpisy: { date, title, text, img, video, tag, alt }. Pusta lista chowa sekcję na stronie.
  news: [],

  // Kafelek ze słowem „stanowisk” liczy się sam, a „rekord” z pustą wartością bierze wagę z galerii.
  stats: [
    { value: 33, suffix: ' ha', label: 'Powierzchnia wody' },
    { value: 23, suffix: '', label: 'Stanowiska' },
    { value: 10, suffix: ' m', label: 'Maksymalna głębokość' },
    { value: 30, suffix: '+ kg', label: 'Największe karpie' },
  ],

  // Wpisy: { img, species, weight, date, angler, station }. Tylko prawdziwe połowy, za zgodą łowców.
  gallery: [],

  // Ceny za osobę, takie same jak w systemie rezerwacji
  offers: [
    { name: 'Od niedzieli do czwartku', price: '100 zł', unit: 'za dobę', features: ['Łowienie w dzień i w nocy', 'Cena za osobę', 'Do 3 wędek'], badge: '' },
    { name: 'Od piątku do niedzieli', price: '150 zł', unit: 'za dobę', features: ['Łowienie w dzień i w nocy', 'Cena za osobę', 'Do 3 wędek'], badge: '' },
    {
      name: 'Rabaty', price: 'do 20%', unit: 'taniej',
      features: ['Własny ponton: 10%', 'Karta stałego klienta: 10% albo 20%, zależnie od karty', 'Rabaty nie łączą się ze sobą'],
      badge: '',
    },
  ],

  contact: {
    phone: '535 774 263',
    phoneLabel: 'Rezerwacje · od poniedziałku do piątku od 10:00 do 18:00, poza tym SMS',
    address: 'Akacjowa 89, 59-216 Spalona, woj. dolnośląskie',
    hours: 'Łowisko czynne całą dobę',
  },

  facebook: 'https://www.facebook.com/p/%C5%81owisko-Spalona-Karp-100010311318908/?locale=pl_PL',
};

const CONFIG = {
  // Adres musi kończyć się ukośnikiem. Jest też wpisany w HTML-u przy przyciskach rezerwacji.
  bookingUrl: 'https://rezerwacje.lowisko.spalona.eu/',

  species: ['Karp', 'Karp pełnołuski', 'Amur'],

  // Kolejność stref w filtrze na podstronie stanowisk
  zones: ['Zachodni brzeg', 'Strefa Feeder/Cypel', 'Prawy brzeg', 'Wyspa'],

  // Ikony kafelków do wyboru w panelu; rysunki o tych nazwach są w Img/ikony.svg
  tileIcons: {
    leaf: 'Liść', fish: 'Ryba', tent: 'Namiot', waves: 'Fale', moon: 'Księżyc', shower: 'Prysznic', parking: 'Parking',
    plug: 'Gniazdko', shelter: 'Wiata', lamp: 'Lampa', wifi: 'Wi-Fi', droplet: 'Kropla wody', bin: 'Kosz', fire: 'Ogień',
  },

  // Stanowiska takie jak w systemie rezerwacji. Obowiązują, dopóki właściciel nie zmieni listy w panelu.
  // slug: końcówka adresu w rezerwacjach; photos: pliki z Img/Stanowiska, pierwszy to okładka
  // i musi mieć mniejszą kopię (800 px) w podfolderze 800.
  stations: [
    { code: '1', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-1', requirement: 'Ponton obowiązkowy',
      photos: ['lowiskoSpalona_002st1.webp', 'lowiskoSpalona_003st1.webp', 'lowiskoSpalona_005st1.webp', 'lowiskoSpalona_006st1.webp'] },
    { code: '2', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-2', photos: ['lowiskoSpalona_010st2.webp', 'lowiskoSpalona_012st2.webp', 'lowiskoSpalona_015st2.webp'] },
    { code: '3', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-3', photos: ['lowiskoSpalona_021st3.webp', 'lowiskoSpalona_024st3.webp'] },
    { code: '4', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-4', photos: ['lowiskoSpalona_031st4.webp', 'lowiskoSpalona_033st4.webp'] },
    { code: '5', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-5', photos: ['lowiskoSpalona_036st5.webp', 'lowiskoSpalona_040st5.webp'] },
    { code: '6', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-6', photos: ['lowiskoSpalona_044st6.webp', 'lowiskoSpalona_047st6.webp'] },
    { code: '7', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-7', photos: ['lowiskoSpalona_049st7.webp', 'lowiskoSpalona_051st7.webp', 'lowiskoSpalona_056st7.webp'] },
    { code: '8', zone: 'Zachodni brzeg', pax: 1, slug: 'stanowisko-8', photos: ['lowiskoSpalona_058st8.webp'] },
    { code: '8a', zone: 'Strefa Feeder/Cypel', pax: 1, slug: 'stanowisko-8a', photos: ['8a.webp', '8aa.webp'] },
    { code: '9', zone: 'Strefa Feeder/Cypel', pax: 2, slug: 'stanowisko-9', photos: ['lowiskoSpalona_103st9.webp'] },
    { code: '9a', zone: 'Strefa Feeder/Cypel', pax: 1, slug: 'stanowisko-9a', photos: ['lowiskoSpalona_099st9a.webp'] },
    { code: '9b', zone: 'Strefa Feeder/Cypel', pax: 1, slug: 'stanowisko-9b', photos: ['lowiskoSpalona_093st9b.webp', 'lowiskoSpalona_094st9b.webp'] },
    { code: '9c', zone: 'Strefa Feeder/Cypel', pax: 1, slug: 'stanowisko-9c', photos: ['lowiskoSpalona_090st9c.webp'] },
    { code: '10', zone: 'Prawy brzeg', pax: 1, slug: 'stanowisko-10', photos: ['lowiskoSpalona_111st10.webp', 'lowiskoSpalona_112st10.webp', 'lowiskoSpalona_115st10.webp'] },
    { code: '10a', zone: 'Prawy brzeg', pax: 2, slug: 'stanowisko-10a', photos: ['lowiskoSpalona_105st10a.webp', 'lowiskoSpalona_107st10a.webp'] },
    { code: '11', zone: 'Prawy brzeg', pax: 2, slug: 'stanowisko-11', photos: ['lowiskoSpalona_116st11.webp', 'lowiskoSpalona_122st11.webp'] },
    { code: 'Pod Wyspą', zone: 'Wyspa', pax: 2, slug: 'stanowisko-wyspa', hidden: true,
      photos: ['lowiskoSpalona_134stwyspa.webp', 'lowiskoSpalona_137stwyspa.webp', 'lowiskoSpalona_141stwyspa.webp'] },
    // Stanowiska na Wyspie nie mają jeszcze własnych stron w rezerwacjach, więc przycisk otwiera stronę główną systemu.
    { code: '12', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '13', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '14', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '15', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '16', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '17', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
    { code: '18', zone: 'Wyspa', pax: 1, slug: '', photos: [] },
  ],
};
