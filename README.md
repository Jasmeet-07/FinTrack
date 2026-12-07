# FinTrack

A responsive personal finance dashboard built with React, Vite, Recharts, Lucide React, and custom CSS.

## Run locally

```sh
npm install
npm run dev
```

Vite prints the local URL when the development server starts. To create a production build, run `npm run build`; use `npm run lint` to check the source.

## Demo behavior

- The welcome screen includes a client-side public demo login: ID `demo@fintrack.app`, password `FinTrackDemo2026!`. These are demo-only credentials, not a real account.
- Sign-up is a UI preview only. There is no backend authentication, and user-entered credentials are not sent or saved.
- Choose **Explore the demo** to open the dashboard. Dashboard data is illustrative and is not connected to a bank or backend.
- Transactions added in the demo are stored in browser `localStorage`.
- Demo transaction data is kept separately in `src/data/demoData.js`.

## Backend preparation

`src/services/api.js` exports a configured Axios client. Set `VITE_API_BASE_URL` to the future API base URL; it defaults to `/api`. No backend requests are currently made by the demo UI.
