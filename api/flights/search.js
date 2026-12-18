const TOKEN = process.env.TRAVELPAYOUTS_TOKEN;
const MARKER = process.env.TRAVELPAYOUTS_MARKER || '709105';

// Estimate max reasonable duration based on distance
function getMaxReasonableDuration(origin, destination) {
  // Short-haul routes (under 2h direct) — reject anything over 8h
  const shortHaul = [
    ['SVQ','TNG'], ['MAD','CMN'], ['MAD','RAK'], ['BCN','CMN'],
    ['LHR','CDG'], ['CDG','AMS'], ['MAD','LIS'], ['BCN','FCO'],
    ['DXB','DOH'], ['DXB','BAH'], ['DXB','KWI'], ['CAI','AMM'],
    ['TUN','RAK'], ['ALG','CMN'], ['TUN','CMN'],
  ];
  
  const pair = [origin, destination].sort().join('-');
  const isShort = shortHaul.some(r => r.sort().join('-') === pair);
  
  if (isShort) return 8 * 60; // max 8 hours for short-haul
  return 24 * 60; // max 24 hours for long-haul
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const origin = String(req.body?.origin || '').trim().toUpperCase();
    const destination = String(req.body?.destination || '').trim().toUpperCase();
    // date: YYYY-MM-DD (a precise day), YYYY-MM (any day that month) or empty (any upcoming day)
    const raw = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
    const currency = req.body?.currency === 'eur' ? 'eur' : 'usd';
    const today = new Date().toISOString().substring(0, 10);
    const date = /^\d{4}-\d{2}(-\d{2})?$/.test(raw) && raw >= today.substring(0, raw.length) ? raw : '';
    const exactDay = date.length === 10 ? date : '';
    if (!TOKEN) return res.status(500).json({ error: 'Flight search not configured', flights: [] });
    if (!/^[A-Z]{3}$/.test(origin || '') || !/^[A-Z]{3}$/.test(destination || '')) return res.status(400).json({ error: 'Invalid IATA codes', flights: [] });
    if (!origin || !destination) return res.status(400).json({ error: 'origin and destination required', flights: [] });

    // Saved fares from recent searches, not every flight: a day without a fare can still have flights.
    const fares = async departure => {
      const r = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${origin}&destination=${destination}${departure ? `&departure_at=${departure}` : ''}&currency=${currency}&limit=50&token=${TOKEN}`);
      const d = await r.json();
      return d.success && Array.isArray(d.data) ? d.data : [];
    };
    const month = date.substring(0, 7);
    // The month list holds only its cheapest fares, so ask for the exact day too, and for
    // the neighbouring month when the day is close to it.
    const around = [-4, 4].map(n => new Date(Date.parse(exactDay || today) + n * 86400000).toISOString().substring(0, 7));
    const wanted = exactDay ? [...new Set([exactDay, month, ...around.filter(m => m >= today.substring(0, 7))])] : [month];
    const lists = await Promise.all(wanted.map((w, i) => (i < 1 && !exactDay ? fares(w) : fares(w).catch(() => []))));
    const seen = new Set();
    const all = lists.flat().filter(f => {
      const key = `${f.airline}${f.flight_number}${f.departure_at}`;
      return !seen.has(key) && seen.add(key);
    });
    // Live search on the partner's site, on the day asked for when there is one.
    const liveUrl = `https://www.aviasales.com/search/${origin}${exactDay ? exactDay.substring(8) + exactDay.substring(5, 7) : ''}${destination}1?marker=${MARKER}`;

    if (!all.length) {
      return res.status(200).json({
        flights: [],
        fallback_url: liveUrl,
        message: 'No cached flights'
      });
    }

    // Days between a fare and the day the traveller asked for (0 when no precise day was given).
    const gap = f => exactDay ? Math.abs(Date.parse(f.departure_at?.split('T')[0]) - Date.parse(exactDay)) / 86400000 || 0 : 0;

    const maxDuration = getMaxReasonableDuration(origin, destination);

    // Separate direct and indirect
    // Fares on the very day asked for win over everything else; other days only when there are none.
    const onDay = exactDay ? all.filter(f => gap(f) === 0) : [];
    const usable = f => f.transfers === 0 || (f.duration || 999) <= maxDuration; // minutes
    const pool = onDay.some(usable) ? onDay : all;
    const direct = pool.filter(f => f.transfers === 0);
    const indirect = pool.filter(f => f.transfers > 0 && usable(f));

    // Sort each group by price
    direct.sort((a, b) => gap(a) - gap(b) || a.price - b.price);
    indirect.sort((a, b) => gap(a) - gap(b) || a.price - b.price);

    // Smart selection: prioritize direct, add cheapest indirect as alternatives
    let selected = [];

    if (direct.length > 0) {
      // Show top 5 direct flights
      selected = direct.slice(0, 5);
      // Add 2 cheapest indirect as alternatives (if significantly cheaper)
      const cheapestDirect = Math.min(...selected.map(f => f.price));
      const cheaperIndirect = indirect.filter(f => f.price < cheapestDirect * 0.7).slice(0, 2);
      selected = [...selected, ...cheaperIndirect];
    } else {
      // No direct flights — show best indirect, sorted by duration then price
      indirect.sort((a, b) => {
        if (gap(a) !== gap(b)) return gap(a) - gap(b);
        const durA = a.duration || 999;
        const durB = b.duration || 999;
        if (Math.abs(durA - durB) > 120) return durA - durB; // prefer shorter by >2h
        return a.price - b.price; // else prefer cheaper
      });
      selected = indirect.slice(0, 8);
    }

    // Only flights with a stop on the day asked for: add the two nearest direct ones,
    // the cheapest of each day, at most a week away.
    if (pool === onDay && !direct.length) {
      const days = new Set();
      const near = all.filter(f => f.transfers === 0 && gap(f) > 0 && gap(f) <= 7)
        .sort((a, b) => gap(a) - gap(b) || a.price - b.price)
        .filter(f => { const d = f.departure_at.split('T')[0]; return !days.has(d) && days.add(d); })
        .slice(0, 2);
      // The home page shows four results: two of the day, two direct.
      if (near.length) selected = [...selected.slice(0, 4 - near.length), ...near];
    }

    const flights = selected.map((flight, idx) => {
      const flightDate = flight.departure_at?.split('T')[0] || '';
      const flightTime = flight.departure_at?.split('T')[1]?.substring(0, 5) || '';
      const durationMin = flight.duration || 0;
      const durationStr = durationMin > 0 ? `${Math.floor(durationMin / 60)}h ${durationMin % 60}m` : '';

      let bookingUrl = '';
      if (flight.link) {
        bookingUrl = `https://www.aviasales.com${flight.link}&marker=${MARKER}`;
      } else {
        bookingUrl = `https://www.aviasales.com/search/${origin}${destination}1?marker=${MARKER}`;
      }

      return {
        id: `${flight.airline}_${flightDate}_${idx}`,
        airline: flight.airline,
        airline_logo: `https://pics.avs.io/64/64/${flight.airline}.png`,
        origin: flight.origin || origin,
        destination: flight.destination || destination,
        departure_time: flightTime || flightDate,
        departure_date: flightDate,
        day_gap: gap(flight),
        duration: durationStr,
        duration_minutes: durationMin,
        stops: flight.transfers === 0 ? 'Direct' : `${flight.transfers} stop${flight.transfers > 1 ? 's' : ''}`,
        stops_count: flight.transfers || 0,
        price: flight.price,
        currency: currency.toUpperCase(),
        booking_url: bookingUrl,
        gate: flight.destination_airport || destination,
        is_direct: flight.transfers === 0,
      };
    });

    // Final sort: direct first, then by price
    flights.sort((a, b) => {
      // The day asked for always comes first.
      if (exactDay && (a.day_gap === 0) !== (b.day_gap === 0)) return a.day_gap - b.day_gap;
      if (a.is_direct && !b.is_direct) return -1;
      if (!a.is_direct && b.is_direct) return 1;
      return a.day_gap - b.day_gap || a.price - b.price;
    });

    const hasDirectFlights = flights.some(f => f.is_direct);

    return res.status(200).json({
      flights,
      count: flights.length,
      has_direct: hasDirectFlights,
      cheapest_direct: direct.length ? Math.min(...direct.map(f => f.price)) : null,
      cheapest_overall: flights.length ? Math.min(...flights.map(f => f.price)) : null,
      fallback_url: liveUrl,
    });

  } catch (error) {
    return res.status(500).json({ error: error.message, flights: [] });
  }
}
