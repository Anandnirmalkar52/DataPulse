# DataPulse

**Upload. Analyze. Discover. Decide.**  
*Track: Intelligence & Prediction — Make Data Think.*

DataPulse is an autonomous, browser-native data intelligence platform built with Next.js (App Router), TypeScript, Tailwind CSS, and Recharts. All analytical intelligence is designed to execute locally in the browser using deterministic statistical algorithms and rule-based logic—requiring zero external AI APIs, zero API keys, zero paid services, and no database for the MVP.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (Deep Navy & Cyan dark dashboard theme)
- **Visualization:** Recharts
- **Icons:** Lucide React
- **Deployment Target:** Vercel (stateless, zero-config compatible)
- **Primary Development Tool:** Google Antigravity

---

## Project Structure

```text
DataPulse/
├── src/
│   ├── app/
│   │   ├── globals.css          # Tailwind CSS v4 theme tokens & dark surface utilities
│   │   ├── icon.svg             # DataPulse SVG favicon
│   │   ├── layout.tsx           # Root layout, Google Fonts (Inter, JetBrains Mono), metadata
│   │   └── page.tsx             # Stage 1 workspace entry page
│   ├── components/
│   │   ├── brand/
│   │   │   └── DataPulseLogo.tsx        # Vector pulse mark & wordmark
│   │   ├── charts/
│   │   │   └── index.ts                 # Shared Recharts dark/cyan theme tokens
│   │   ├── dashboard/
│   │   │   └── WorkspaceFoundation.tsx  # Stage 1 overview & pipeline readiness UI
│   │   └── layout/
│   │       └── AppShell.tsx             # Responsive header, sidebar, mobile drawer, footer
│   ├── lib/
│   │   ├── analytics/
│   │   │   └── index.ts         # Deterministic local analytics boundary (Stage 3+)
│   │   ├── constants/
│   │   │   └── brand.ts         # Product identity, navigation, and pipeline stages
│   │   ├── csv/
│   │   │   └── index.ts         # Browser-local CSV ingestion boundary (Stage 2)
│   │   └── utils/
│   │       └── cn.ts            # Classname helper
│   └── types/
│       └── dataset.ts           # Core dataset & pipeline TypeScript interfaces
├── eslint.config.mjs            # Next.js ESLint flat configuration
├── next.config.ts               # Vercel-compatible Next.js configuration
├── postcss.config.mjs           # PostCSS plugin configuration for Tailwind v4
├── tsconfig.json                # Strict TypeScript configuration with @/* alias
├── vercel.json                  # Vercel framework & security header configuration
└── package.json
```

---

## Prerequisites

- **Node.js:** `>= 20.0.0` (LTS recommended)
- **npm:** Included with Node.js

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Anandnirmalkar52/DataPulse.git
   cd DataPulse
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the local Next.js development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Serves the production build locally |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run typecheck` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## Deploying to Vercel

DataPulse requires no environment variables, API keys, or external databases.

1. Push the repository to GitHub.
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Keep the default **Next.js** framework preset (or use the included `vercel.json`).
4. Click **Deploy**.

---

## Roadmap

- **Stage 1 (Current):** Next.js App Router initialization, TypeScript & Tailwind CSS configuration, scalable module layout, DataPulse branding, Vercel compatibility, and verified production build.
- **Stage 2:** Browser-based CSV ingestion, delimiter detection, and schema profiling.
- **Stage 3+:** Deterministic statistical diagnostics, correlation/outlier discovery, interactive Recharts visualizations, and rule-based decision briefs.
