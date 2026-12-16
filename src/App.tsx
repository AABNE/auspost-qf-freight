import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { seed, type Aircraft, type Airport, type Route, type Pilot, type Flight, type Manifest } from './seed';

type Tab = 'schedule' | 'manifests' | 'roster' | 'bids';

type Data = {
  aircraft: Aircraft[];
  airports: Airport[];
  routes: Route[];
  pilots: Pilot[];
  flights: Flight[];
  manifests: Manifest[];
};

async function loadData(): Promise<{ data: Data; source: 'live' | 'seed'; error?: string }> {
  try {
    const [a, ap, r, p, f, m] = await Promise.all([
      supabase.from('aircraft').select('type_code,name,variant,max_payload_kg'),
      supabase.from('airports').select('icao,name,city'),
      supabase.from('routes').select('code,legs,aircraft_type'),
      supabase.from('pilots').select('callsign,full_name,rank,hours,status'),
      supabase.from('flights').select('flight_number,route_code,aircraft_type,departure_utc,status,pilots(callsign)'),
      supabase.from('cargo_manifests').select('parcel_ref,weight_kg,dest_icao,description,flights(flight_number)')
    ]);
    const errs = [a, ap, r, p, f, m].map((x) => x.error).filter(Boolean);
    if (errs.length) throw new Error(errs[0]!.message);
    const flights: Flight[] = (f.data ?? []).map((x: any) => ({
      flight_number: x.flight_number,
      route_code: x.route_code,
      aircraft_type: x.aircraft_type,
      departure_utc: x.departure_utc,
      status: x.status,
      pilot_callsign: x.pilots?.callsign ?? null
    }));
    const manifests: Manifest[] = (m.data ?? []).map((x: any) => ({
      flight_number: x.flights?.flight_number ?? '',
      parcel_ref: x.parcel_ref,
      weight_kg: Number(x.weight_kg),
      dest_icao: x.dest_icao,
      description: x.description ?? ''
    }));
    return {
      source: 'live',
      data: {
        aircraft: (a.data ?? []) as Aircraft[],
        airports: (ap.data ?? []) as Airport[],
        routes: (r.data ?? []) as Route[],
        pilots: (p.data ?? []) as Pilot[],
        flights,
        manifests
      }
    };
  } catch (e) {
    return {
      source: 'seed',
      error: e instanceof Error ? e.message : String(e),
      data: { ...seed }
    };
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('schedule');
  const [data, setData] = useState<Data>(seed);
  const [source, setSource] = useState<'live' | 'seed'>('seed');
  const [error, setError] = useState<string | undefined>();
  const [bids, setBids] = useState<string[]>([]);
  const [bidMsg, setBidMsg] = useState<string>('');

  useEffect(() => {
    loadData().then((res) => {
      setData(res.data);
      setSource(res.source);
      setError(res.error);
    });
  }, []);

  const airportName = useMemo(() => Object.fromEntries(data.airports.map((a) => [a.icao, a.city])), [data.airports]);

  function placeBid(flightNumber: string) {
    if (bids.includes(flightNumber)) return;
    setBids([...bids, flightNumber]);
    setBidMsg(
      source === 'live'
        ? `Bid recorded locally for ${flightNumber}. Saving bids to the database is not enabled yet.`
        : `Bid recorded locally for ${flightNumber}. The database is offline, so it is not saved.`
    );
  }

  return (
    <div className="shell">
      <header className="hdr">
        <div className="brand">
          <div className="mark">AP</div>
          <div>
            <h1>Australia Post <span>/</span> Qantas Freight</h1>
            <p>Virtual Airline · East Coast Cargo Network</p>
          </div>
        </div>
        <span className={`status ${source}`}>{source === 'live' ? 'Live data' : 'Offline data'}</span>
      </header>

      {source === 'seed' && error && <div className="notice">Database unavailable, showing built-in sample data. ({error})</div>}

      <nav className="tabs">
        {(['schedule', 'manifests', 'roster', 'bids'] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'schedule' ? 'Route Schedule' : t === 'manifests' ? 'Cargo Manifests' : t === 'roster' ? 'Pilot Roster' : 'Job Bidding'}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'schedule' && (
          <section>
            <h2>Route schedule</h2>
            {data.routes.map((r) => (
              <div className="card" key={r.code}>
                <div className="row">
                  <strong>{r.code}</strong>
                  <span className="pill">{aircraftName(data, r.aircraft_type)}</span>
                </div>
                <p className="legs">{r.legs.map((l) => `${l} (${airportName[l] ?? l})`).join('  →  ')}</p>
              </div>
            ))}
            <table>
              <thead><tr><th>Flight</th><th>Route</th><th>Aircraft</th><th>Departs (UTC)</th><th>Status</th><th>Pilot</th></tr></thead>
              <tbody>
                {data.flights.map((f) => (
                  <tr key={f.flight_number}>
                    <td>{f.flight_number}</td>
                    <td>{f.route_code}</td>
                    <td>{f.aircraft_type}</td>
                    <td>{new Date(f.departure_utc).toUTCString()}</td>
                    <td>{f.status}</td>
                    <td>{f.pilot_callsign ?? 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'manifests' && (
          <section>
            <h2>Live cargo manifests</h2>
            {data.flights.map((f) => {
              const rows = data.manifests.filter((m) => m.flight_number === f.flight_number);
              const total = rows.reduce((s, m) => s + m.weight_kg, 0);
              const cap = data.aircraft.find((a) => a.type_code === f.aircraft_type)?.max_payload_kg ?? 0;
              const pct = cap ? Math.min(100, Math.round((total / cap) * 100)) : 0;
              return (
                <div className="card" key={f.flight_number}>
                  <div className="row"><strong>{f.flight_number}</strong><span>{total.toLocaleString()} kg / {cap.toLocaleString()} kg</span></div>
                  <div className="bar"><div style={{ width: `${pct}%` }} /></div>
                  <table>
                    <thead><tr><th>Parcel ref</th><th>Destination</th><th>Weight (kg)</th><th>Description</th></tr></thead>
                    <tbody>
                      {rows.length === 0 && <tr><td colSpan={4}>No parcels loaded</td></tr>}
                      {rows.map((m) => (
                        <tr key={m.parcel_ref}><td>{m.parcel_ref}</td><td>{m.dest_icao} {airportName[m.dest_icao] ? `(${airportName[m.dest_icao]})` : ''}</td><td>{m.weight_kg.toLocaleString()}</td><td>{m.description}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </section>
        )}

        {tab === 'roster' && (
          <section>
            <h2>Pilot roster</h2>
            <table>
              <thead><tr><th>Callsign</th><th>Name</th><th>Rank</th><th>Hours</th><th>Status</th></tr></thead>
              <tbody>
                {data.pilots.map((p) => (
                  <tr key={p.callsign}><td>{p.callsign}</td><td>{p.full_name}</td><td>{p.rank}</td><td>{p.hours.toLocaleString()}</td><td><span className={`tag ${p.status}`}>{p.status}</span></td></tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'bids' && (
          <section>
            <h2>Job bidding</h2>
            <p className="muted">Select an unassigned flight to place a bid.</p>
            {bidMsg && <div className="notice ok">{bidMsg}</div>}
            {data.flights.map((f) => (
              <div className="card row" key={f.flight_number}>
                <div>
                  <strong>{f.flight_number}</strong> · {f.route_code} · {new Date(f.departure_utc).toUTCString()}
                  <div className="muted">Pilot: {f.pilot_callsign ?? 'Open for bid'}</div>
                </div>
                <button
                  className="btn"
                  disabled={!!f.pilot_callsign || bids.includes(f.flight_number)}
                  onClick={() => placeBid(f.flight_number)}
                >
                  {bids.includes(f.flight_number) ? 'Bid placed' : 'Place bid'}
                </button>
              </div>
            ))}
          </section>
        )}
      </main>

      <footer>Virtual airline project for testing. Not affiliated with Australia Post or Qantas.</footer>
    </div>
  );
}

function aircraftName(data: Data, code: string) {
  return data.aircraft.find((a) => a.type_code === code)?.name ?? code;
}
