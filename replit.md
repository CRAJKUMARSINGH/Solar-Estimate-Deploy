# Solar Estimate Pro

A bilingual (English + Hindi) solar power plant cost estimator for Udaipur, Rajasthan. Shows 3 kW quotes from Adani, Tata Power Solar, and Generic/Local vendors across On-Grid, Off-Grid, and Hybrid system modes, with PM Surya Ghar subsidy breakdown, print/PDF export, and WhatsApp/email sharing.

## Run & Operate

- `pnpm --filter @workspace/solar-estimator run dev` — start the frontend dev server (uses PORT env or defaults to 3000)
- `pnpm --filter @workspace/solar-estimator run build` — production build → `artifacts/solar-estimator/dist/public`
- `pnpm --filter @workspace/solar-estimator run typecheck` — TypeScript check

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite 7, Tailwind CSS v4, shadcn/ui components
- Charts: Recharts
- Animation: Framer Motion
- Icons: Lucide React + react-icons (SiWhatsapp)
- Routing: Wouter

## Where things live

```
artifacts/solar-estimator/
  src/
    data/estimates.ts        ← all 9 vendor/mode estimates (source of truth)
    pages/Estimator.tsx      ← main app component (756 lines)
    pages/not-found.tsx      ← 404 page
    App.tsx                  ← root component, Wouter router
    index.css                ← Tailwind + CSS variables (solar amber theme)
  vite.config.ts             ← PORT optional (fallback 3000) for Netlify
netlify.toml                 ← Netlify build config (root of workspace)
```

## Architecture decisions

- **Purely static / no backend** — all estimate data lives in `src/data/estimates.ts`. No API, no database.
- **vite.config.ts PORT is optional** — throws in Replit (PORT is injected by workflow), but falls back to 3000 for Netlify `netlify build` without env vars.
- **netlify.toml** uses `pnpm --filter @workspace/solar-estimator run build`; publish dir is `artifacts/solar-estimator/dist/public`; SPA redirect `/* → /index.html`.
- **No `@workspace/api-client-react` dep** — removed from `package.json` and `tsconfig.json` references since this app has no API.

## Product

- 9 estimates total (3 vendors × 3 system modes)
- Bilingual display: English + Hindi throughout
- PM Surya Ghar Muft Bijli Yojana subsidy panel (₹78,000 for On-Grid & Hybrid only)
- Bar charts comparing vendor costs (Recharts)
- Print/PDF export with a clean A4 print view
- WhatsApp share via `wa.me` deep link
- Email share via `mailto:` with pre-filled subject/body

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `BASE_PATH` env var must be `/` for Netlify (set in `netlify.toml [build.environment]`).
- Re-run `pnpm install` after editing `package.json` so the lockfile stays consistent.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
