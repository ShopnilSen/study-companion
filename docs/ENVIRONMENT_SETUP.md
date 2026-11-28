# Environment setup

## Requirements

- Node.js **18.18+** (verified on Node 26.8.2)
- npm 11+
- No API keys required for the demo

## Install & run

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run typecheck
npm test
npm run build
npm run start
```

## Environment variables

Copy `.env.example` to `.env.local` only when enabling live integrations. All are optional.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser | Anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Privileged operations; never expose |
| `AI_PROVIDER` | server | `demo` (default) or `openai` |
| `OPENAI_API_KEY` | server only | Enables the live provider path |
| `AI_MODEL` | server | Model id, default `gpt-4o-mini` |
| `SEARCH_PROVIDER` / `SEARCH_API_KEY` | server | Web discovery (demo fixtures when empty) |
| `EMAIL_PROVIDER_API_KEY` | server | Email reminders |
| `NOTIFICATION_FROM_EMAIL` | server | Sender identity |

`GET /api/ai` reports the effective mode so you can confirm configuration.

## Demonstration data

- Seeded automatically on first load.
- Persisted under `localStorage` key `studyloop.demo.v1`.
- Reset from **Profile → Reset demo data**, or clear the key in DevTools.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Port 3000 in use | `npm run dev -- -p 3001` |
| Stale demo state after code changes | Profile → Reset demo data |
| `esbuild` postinstall warning during install | Harmless for the app; approve the script if Vitest complains |
| AI answers stay "Demonstration Mode" | Expected without `OPENAI_API_KEY` + `AI_PROVIDER=openai` |
| Fonts look different across machines | Intentional: system sans + system serif, no external font download |
| Styles not updating | Restart `npm run dev` after editing CSS import order |

## Project layout

See `README.md` §Architecture and `docs/SYSTEM_ARCHITECTURE.md`.

## Legacy Vite demo

`legacy/` contains the previous Vite/React build with its own `package.json`. It is excluded from the Next.js
build (`tsconfig.exclude`, separate dependencies):

```bash
cd legacy
npm install
npm run dev      # Vite
```
