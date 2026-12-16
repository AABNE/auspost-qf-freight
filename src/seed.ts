export type Aircraft = { type_code: string; name: string; variant: string; max_payload_kg: number };
export type Airport = { icao: string; name: string; city: string };
export type Route = { code: string; legs: string[]; aircraft_type: string };
export type Pilot = { callsign: string; full_name: string; rank: string; hours: number; status: 'available' | 'rostered' | 'off' };
export type Flight = { flight_number: string; route_code: string; aircraft_type: string; departure_utc: string; status: string; pilot_callsign: string | null };
export type Manifest = { flight_number: string; parcel_ref: string; weight_kg: number; dest_icao: string; description: string };

// Fallback data used when the Supabase database is unreachable.
export const seed = {
  aircraft: [
    { type_code: 'B738F', name: 'Boeing 737-800F', variant: 'Freighter', max_payload_kg: 23800 },
    { type_code: 'A21P2F', name: 'Airbus A321P2F', variant: 'Passenger-to-Freighter', max_payload_kg: 28000 }
  ] as Aircraft[],
  airports: [
    { icao: 'YBBN', name: 'Brisbane Airport', city: 'Brisbane' },
    { icao: 'YSSY', name: 'Sydney Kingsford Smith Airport', city: 'Sydney' },
    { icao: 'YMML', name: 'Melbourne Airport', city: 'Melbourne' },
    { icao: 'YBCG', name: 'Gold Coast Airport', city: 'Gold Coast' },
    { icao: 'YPPH', name: 'Perth Airport', city: 'Perth' }
  ] as Airport[],
  routes: [
    { code: 'QF-FRT-EAST', legs: ['YBBN', 'YSSY', 'YMML', 'YBCG', 'YPPH'], aircraft_type: 'B738F' }
  ] as Route[],
  pilots: [
    { callsign: 'AP-QF101', full_name: 'Captain Sarah Mitchell', rank: 'Captain', hours: 12400, status: 'rostered' },
    { callsign: 'AP-QF102', full_name: 'First Officer James Nguyen', rank: 'First Officer', hours: 4200, status: 'available' },
    { callsign: 'AP-QF103', full_name: 'Captain Liam O\'Brien', rank: 'Captain', hours: 9800, status: 'available' },
    { callsign: 'AP-QF104', full_name: 'First Officer Priya Raman', rank: 'First Officer', hours: 3100, status: 'off' }
  ] as Pilot[],
  flights: [
    { flight_number: 'QF9101', route_code: 'QF-FRT-EAST', aircraft_type: 'B738F', departure_utc: '2026-12-17T21:00:00Z', status: 'scheduled', pilot_callsign: 'AP-QF101' },
    { flight_number: 'QF9102', route_code: 'QF-FRT-EAST', aircraft_type: 'B738F', departure_utc: '2026-12-18T02:30:00Z', status: 'scheduled', pilot_callsign: null }
  ] as Flight[],
  manifests: [
    { flight_number: 'QF9101', parcel_ref: 'AP-884201', weight_kg: 1240, dest_icao: 'YSSY', description: 'General parcels' },
    { flight_number: 'QF9101', parcel_ref: 'AP-884202', weight_kg: 860, dest_icao: 'YMML', description: 'Express freight' },
    { flight_number: 'QF9102', parcel_ref: 'AP-884203', weight_kg: 2150, dest_icao: 'YPPH', description: 'Pallet, mixed goods' }
  ] as Manifest[]
};
