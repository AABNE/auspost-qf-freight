# Australia Post / Qantas Freight Virtual Airline

Vite + React + TypeScript web app for a freight virtual airline test project. Shows the East Coast cargo route (YBBN, YSSY, YMML, YBCG, YPPH), flight schedule, live cargo manifests, pilot roster, and job bidding.

Data comes from the Supabase project lkkbjbqqvcrkxpbbpoal (public read policies). If the database is unreachable, the app falls back to built-in sample data.

## Run locally

```
npm install
npm run dev
```

Optional env vars: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.

## Build

```
npm run build
```

Not affiliated with Australia Post or Qantas.
