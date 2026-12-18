// City pages of partners whose site search we cannot link to. Only pages seen in December
// 2026: a city that is not listed opens the partner's home page, or no button at all.
const map = s => Object.fromEntries(s.trim().split(/\s+/).map(x => x.split('=')));

const TIQETS = map(`paris=things-to-do-in-paris-c66746 istanbul=istanbul-attractions-c79079 rome=rome-attractions-c71631
  barcelona=barcelona-attractions-c66342 seville=seville-attractions-c65870 london=london-attractions-c67458
  lisbon=lisbon-attractions-c76528 amsterdam=amsterdam-attractions-c75061 dubai=dubai-attractions-c60005
  florence=florence-attractions-c71854 alhambra=alhambra-tickets-l145851 granada=alhambra-tickets-l145851`);
const GOCITY = new Set('new-york paris san-diego las-vegas london oahu chicago boston los-angeles miami new-orleans orlando philadelphia san-antonio san-francisco barcelona dublin madrid rome stockholm dubai hong-kong singapore sydney'.split(' '));
const BAGS = new Set('rome paris barcelona seville porto madrid brussels florence london venice milan amsterdam istanbul prague athens'.split(' '));
const SCOOTER = map(`marrakech=rent-a-scooter-in-Marrakesh marrakesh=rent-a-scooter-in-Marrakesh agadir=rent-a-scooter-in-Agadir essaouira=rent-a-scooter-in-Essaouira
  malaga=rent-a-scooter-in-Malaga rome=rent-a-scooter-in-Rome santorini=rent-a-scooter-in-Santorini antalya=rent-a-scooter-in-Antalya crete=rent-a-scooter-in-Crete
  phuket=rent-a-scooter-in-Phuket ibiza=rent-a-scooter-on-Ibiza mallorca=rent-a-scooter-in-Mallorca-(Majorca) majorca=rent-a-scooter-in-Mallorca-(Majorca)`);

export const tiqetsPage = (city, q) => { const p = (/alhambra/.test(q) && TIQETS.alhambra) || TIQETS[city]; return p ? `https://www.tiqets.com/en/${p}/` : ''; };
export const goCityPage = city => (GOCITY.has(city) ? `https://gocity.com/en/${city}` : '');
export const bagsPage = city => (BAGS.has(city) ? `https://radicalstorage.com/luggage-storage/${city}` : '');
export const scooterPage = city => (SCOOTER[city] ? `https://bikesbooking.com/en/${SCOOTER[city]}/` : '');
