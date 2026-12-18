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

    const month = date.substring(0, 7);
    const url = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${origin}&destination=${destination}${month ? `&departure_at=${month}` : ''}&currency=${currency}&limit=50&token=${TOKEN}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.success || !data.data?.length) {
      return res.status(200).json({
        flights: [],
        fallback_url: `https://www.aviasales.com/search/${origin}${destination}1?marker=${MARKER}`,
        message: 'No cached flights'
      });
    }

    // Days between a fare and the day the traveller asked for (0 when no precise day was given).
    const gap = f => exactDay ? Math.abs(Date.parse(f.departure_at?.split('T')[0]) - Date.parse(exactDay)) / 86400000 || 0 : 0;

    const maxDuration = getMaxReasonableDuration(origin, destination);

    // Separate direct and indirect
    const direct = data.data.filter(f => f.transfers === 0);
    const indirect = data.data.filter(f => f.transfers > 0 && (f.duration || 999) <= maxDuration / 60);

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
      fallback_url: `https://www.aviasales.com/search/${origin}${destination}1?marker=${MARKER}`,
    });

  } catch (error) {
    return res.status(500).json({ error: error.message, flights: [] });
  }
}
