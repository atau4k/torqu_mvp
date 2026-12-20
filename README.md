# Torqu (Төркү)

Digital livestock and meat marketplace for Kyrgyzstan connecting farmers (sellers) and B2C/B2B buyers directly, paired with veterinary inspection reports, escrow-style ordering, and **AI-Aksakal** — a culturally grounded assistant for calculating livestock and meat quantities for traditional Kyrgyz events (*toi*, *ash*, *kuran okutuu*, *tuulgan kun*).

## Key Features

- **Bilingual Interface (KY / RU):** Switch between Kyrgyz (`Кыргызча`) and Russian (`Русский`) from the start screen, header, and profile settings. Selection persists in `localStorage`.
- **Responsive Dual-Shell UI:** Tailored mobile-first layout (`<1024px`) with bottom navigation (5 buyer tabs / 4 farmer tabs) and a full widescreen desktop workspace (`>=1024px`).
- **Marketplace & Filters:** Visible filter chips for species (including dedicated rams/sheep), weight ranges, price caps, and event kits (*На той*, *Кудай тамак*, *Туулган кун*), plus sorting by price and estimated regional delivery distance.
- **Lot Details & Media:** High-contrast `>=48×48px` back navigation, swipeable photo gallery with an interactive walkaround video slide, ear tag and veterinary inspection details, direct seller call/chat shortcuts, and WhatsApp share links with a structured lot preview.
- **Escrow Checkout & Tracking:** Delivery vs. farm pickup toggle, inline delivery address editing, optional halal slaughter (+2,500 KGS) and 12-jilik ustukan cutting (+1,500 KGS), transparent itemized breakdown, refund-protection summary, and a 4-step post-confirmation order status screen with expected seller response time.
- **AI-Aksakal Assistant:** Summary-first recommendations (total meat weight, head count, and short bullet breakdown) backed by a domain relevance guard, multi-provider LLM fallback with optional SSE streaming, and a local 12-jilik & 7-region cultural knowledge base.
- **Farmer Cabinet:** Listing management, incoming orders view, escrow balance overview, and multi-step listing creation flow.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, `lucide-react`, `motion`, `react-markdown`, `remark-breaks`
- **Backend:** Node.js, Express 4, `dotenv`, `@google/genai` (plus native `fetch` for OpenAI-compatible providers)
- **Tooling:** `tsx` (dev execution), `esbuild` (production server bundle), `tsc --noEmit` (type checking)
- **MVP Storage:** In-memory backend arrays + browser `localStorage` (`torqu_user_profile`, `torqu_language`, `torqu_favorites`)
- **Target Production DB:** PostgreSQL using the documented 6NF schema (see `public/torqu-erd-6nf.pdf`)

## Project Structure

```text
.
├── api/index.ts                       # Vercel serverless entry point exporting Express app
├── public/
│   ├── torqu-erd-6nf.pdf              # 6NF database ERD (83 entities, Crow's Foot notation)
│   ├── torqu-mvp-design-report.docx   # MVP walkthrough and design report
│   ├── torqu-pitch-demo.mp4           # Mobile product pitch demo video
│   └── torqu-technical-documentation.docx
├── src/
│   ├── App.tsx                        # Top-level state, navigation, and modal orchestration
│   ├── index.css                      # Tailwind CSS v4 entry and design tokens
│   ├── types.ts                       # Shared TypeScript interfaces
│   ├── components/                    # 19 modular UI components (mobile & desktop)
│   ├── data/culturalData.ts           # Regions, event types, categories, ustukan guide
│   └── utils/
│       ├── aksakalEngine.ts           # 12-jilik knowledge base, domain guard, local fallback
│       └── i18n.ts                    # KY/RU dictionary, fees, distance & WhatsApp helpers
├── server.ts                          # Express API server + Vite dev middleware / static hosting
├── .env.example                       # Environment variable template (no secrets)
├── package.json
├── vercel.json                        # /api/* rewrite configuration
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- npm

### Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a local `.env` file from the template and add at least one AI provider key if you want live LLM responses (without a key, AI-Aksakal falls back to the built-in cultural knowledge engine):
   ```bash
   cp .env.example .env
   ```

3. Start the development server (runs Express + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Express server with Vite middleware (`tsx server.ts`) |
| `npm run build` | Builds client SPA (`dist/`) and bundles server (`dist/server.cjs`) |
| `npm start` | Runs production server (`node dist/server.cjs`) on port `3000` |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` build artifacts |

## Environment Variables

Defined in `.env.example` (never commit `.env` files):

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini API key (`@google/genai` SDK and SSE streaming) |
| `GROQ_API_KEY` | Groq API key (Llama 3.1 / 3.3 inference) |
| `OPENROUTER_API_KEY` | OpenRouter API key (`meta-llama/llama-3.3-70b-instruct:free`) |
| `OPENAI_API_KEY` | OpenAI API key (`gpt-4o-mini`) |

## REST API Overview

All routes are served under `/api/*` (with bare path aliases supported on most routes):

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/livestock` | List livestock (supports `category`, `region`, `minWeight`, `maxWeight`, `minPrice`, `maxPrice`, `verifiedOnly`) |
| `GET` | `/api/livestock/:id` | Fetch a single livestock listing |
| `POST` | `/api/livestock` | Create a new seller listing (in-memory) |
| `POST` | `/api/verify-certificate` | Validate a veterinary certificate number |
| `POST` | `/api/calculate-event` | Estimate clean meat, live weight, and recommended livestock for an event |
| `POST` | `/api/aksakal-chat` | Chat with AI-Aksakal (JSON or SSE with `stream: true`) |
| `GET` | `/api/ai-status` | Check configured AI provider connectivity |
| `POST` | `/api/save-key` | MVP helper to set runtime API key *(disable/gate before public production)* |
| `GET` | `/api/orders` | List orders |
| `POST` | `/api/orders` | Create an escrow-style order |

### AI Provider Fallback Order

1. Google Gemini (when `stream: true`: `gemini-3.8-flash`, `gemini-3.1-flash-lite`)
2. Groq (`llama-3.1-8b-instant`, `llama-3.3-70b-versatile`)
3. Google Gemini (standard JSON: `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-flash-latest`)
4. OpenRouter (`meta-llama/llama-3.3-70b-instruct:free`)
5. OpenAI (`gpt-4o-mini`)
6. Local cultural & zootechnical engine (`generateLocalAksakalReply`)

## Deployment

- **Container / Node.js (e.g., Cloud Run):** Run `npm run build`, set `NODE_ENV=production` and desired API keys in the platform secret manager, then run `npm start`. The server binds to `0.0.0.0:3000`.
- **Vercel:** `vercel.json` rewrites `/api/(.*)` to `/api` (`api/index.ts` re-exports the Express `app`), and static assets are served from `dist/`.

## Documentation & Artifacts

- `public/torqu-technical-documentation.docx` — Consolidated technical documentation covering requirements, architecture, stack, 6NF database design, APIs, QA checklist, and deployment
- `public/torqu-erd-6nf.pdf` — 6NF Entity-Relationship Diagram (83 entities, Crow's Foot notation)
- `public/torqu-mvp-design-report.docx` — MVP overview and UI report
- `public/torqu-pitch-demo.mp4` — Mobile pitch deck walkthrough video

> **Security Note:** This MVP stores demo catalog/order data in memory and includes `/api/save-key` plus in-message key detection for easy local testing. Before public production release, migrate persistence to PostgreSQL (using the 6NF schema), add proper authentication/RBAC, and remove or protect runtime key endpoints.
