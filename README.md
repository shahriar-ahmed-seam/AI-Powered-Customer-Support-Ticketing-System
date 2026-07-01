# SupportAI — AI-Powered Customer Support Ticketing System

A production-grade SaaS customer support platform. Customers submit tickets and get
instant AI-triaged responses; agents manage everything on a real-time Kanban board.
Built with a feature-first architecture, a token-driven design system, and a
mock/real data abstraction so it runs end-to-end with zero external services.

## Tech stack

- **Framework:** Next.js 15 (App Router) · React 19 · TypeScript (strict)
- **Styling:** Tailwind CSS + `tailwindcss-animate`, CSS-variable design tokens (light/dark)
- **UI primitives:** Radix UI + `class-variance-authority`
- **State:** Zustand (atomic selectors)
- **Drag & drop:** dnd-kit (agent Kanban board)
- **Backend (real mode):** Supabase (auth, Postgres, realtime, pgvector)
- **AI:** LangChain v1 + OpenAI **or** a fully local **Ollama** stack (`gemma3:4b` + `nomic-embed-text`) — no API key required
- **Billing:** Stripe (subscriptions + one-time ticket boosts)

## Highlights

- **Cinematic marketing landing page** (`/`) with a full-bleed 4K hero, live product story, pricing, and FAQ — all built on the same design tokens as the app.
- **Zero-config demo:** runs end-to-end in mock mode with no external services.
- **Swappable AI provider:** flip `AI_PROVIDER` between `openai` and `ollama`.
- **Real-time agent Kanban** with drag-and-drop, SLAs, and priority signalling.

## Getting started

```bash
npm install
cp .env.example .env.local   # defaults to mock mode — no external services needed
npm run dev                  # http://localhost:3000
```

The app opens at `/login`. In **mock mode** (`NEXT_PUBLIC_USE_MOCK_DATA=true`),
use the quick-access buttons to sign in as a **user** or an **agent** — no real
account required. Payments and AI responses are simulated.

To run against real services, set `NEXT_PUBLIC_USE_MOCK_DATA=false` and fill in the
Supabase, OpenAI, and Stripe values in `.env.local`. Use `init.sql` to provision the
database schema.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint the codebase |

## Architecture

Routes stay thin (data orchestration only); all logic and UI live in feature slices.

```
src/
├── app/                  # Next.js routes — (auth) | (dashboard) | (agent) | api
├── features/             # vertical feature slices (self-contained)
│   ├── tickets/          #   customer ticket list, create dialog, detail sidebar
│   ├── board/            #   agent Kanban (dnd-kit) + columns/cards/stats
│   ├── chat/             #   ticket chat, AI message rendering, markdown
│   ├── billing/          #   pricing, plan cards, checkout result
│   └── auth/             #   login/signup form, quick access
├── components/
│   ├── ui/               # design-system primitives (button, card, dialog, …)
│   └── shared/           # composed app-level molecules (PageHeader, EmptyState)
├── config/               # design + domain constants (status/priority, plans)
├── hooks/                # global hooks
├── lib/                  # supabase clients, services, types, utils
└── store/                # zustand store (mock data)
```

Each `feature/` exposes a barrel `index.ts`; data lifecycles are encapsulated in
hooks (`useUserTickets`, `useAgentBoard`, `useTicketChat`) so pages stay declarative.

## Data abstraction

Services in `src/lib/services/` (`ticketService`, `aiService`, `authService`,
`billingService`) route between in-memory **mock** implementations and **real**
Supabase/OpenAI/Stripe implementations based on `NEXT_PUBLIC_USE_MOCK_DATA`. The
same UI runs against either.

## Deployment

The app is deployed on **Vercel** and runs in mock mode out of the box, so the
live demo needs no backend.

```bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
```

For real data, add the Supabase / Stripe / AI environment variables in the Vercel
project settings. To run AI locally with **Ollama**:

```bash
ollama pull gemma3:4b
ollama pull nomic-embed-text
# then set AI_PROVIDER=ollama and NEXT_PUBLIC_USE_MOCK_DATA=false
```

## License

Provided as-is for demonstration purposes.
