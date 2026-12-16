# PathForge AI — Education & Career Intelligence Platform

PathForge AI is a full-stack **AI-Powered Education & Career Intelligence Platform** built for students, academic advisors, and institutional deans. It unifies academic trajectory forecasting, university admissions & ROI modeling, resume ATS auditing with live GitHub proof-of-work verification, career role mapping, personalized learning roadmaps, and voice-enabled mock interviews inside a closed-loop multi-agent workspace.

---

## Key Capabilities & 7 Core Modules

1. **Overview Dashboard & Closed-Loop Multi-Agent Autopilot**
   - Real-time Student Readiness Index, Predicted Term GPA, Resume ATS Score, and Roadmap Progress KPIs.
   - Interactive dual-axis GPA/Attendance trajectory (`ComposedChart`) and Role Skill Benchmark (`RadarChart` / `BarChart`).
   - **Closed-Loop Autopilot:** One click runs Diagnostic → Curriculum → Interview → Readiness agents across modules and logs an inspectable execution trace.
   - **Student & Dean Cohort Views:** Switch between individual student workspaces and the **Dean Cohort View** for institution-wide early-warning risk triage and batch intervention dispatch.

2. **AI Admission Assistant**
   - Generates a calibrated 6-university shortlist across **Reach (2)**, **Target (2)**, and **Safe (2)** tiers using structured JSON outputs.
   - Includes 5-year tuition vs. salary ROI modeling, break-even analysis, live web deadline verification, and multilingual counselor Q&A (`EN` / `HI` / `ES`).

3. **Performance Prediction (What-If Simulator)**
   - 5-factor interactive simulator (Attendance %, Assignment Average, Midterm Score, Weekly Study Hours, Past Backlogs) forecasting end-of-term GPA, risk band, and recovery action plans.

4. **AI Resume Analyzer (ATS Intelligence & Live GitHub Proof-of-Work)**
   - Client-side PDF/TXT resume parser with **ATS X-Ray** keyword/weak-verb highlighting and quantified XYZ bullet rewrites.
   - **Live GitHub Proof-of-Work Auditor:** Fetches real public repository telemetry via `/api/github/audit/:username` and stamps a *Code-Verified* credential onto the student's Skill Passport.

5. **Career Recommendation Engine**
   - Ranks top-4 target career paths with compensation bands, demand signals, side-by-side comparison matrix, and an interactive skill-unlock salary lift simulator.

6. **Learning Path Generator**
   - Builds 4-, 8-, or 12-week roadmaps with trackable topic checklists, **Focus Mode** sprint execution, and automatic skill-gap imports from Overview or Resume Analyzer.

7. **Voice-Enabled Mock Interview Coach**
   - Multi-round technical/behavioral loop with Web Speech voice capture, WPM & filler-word pacing analytics, split-screen code scratchpad, and rubric scoring charts.

### Platform Polish & Exports
- **11 Curated WCAG AA/AAA Editorial Themes:** Live Theme Control Panel (*Lavender Press*, *Newsprint*, *Night Edition*, *Gazette Mono*, *Swiss Poster*, *Forest & Ochre*, *Riso Pastel*, *Oxford Ledger*, *Blueprint Cyanotype*, *Midnight Cobalt*, and *Okabe-Ito Universal*) with reactive Recharts palettes and persistent selection.
- **Verifiable QR Skill Passport:** Mints a deterministic credential ID and scannable QR card combining GPA, ATS fit, roadmap completion, and GitHub verification.
- **Standalone Exports & Persistence:** Local persistence (`localStorage`), Command Palette (`⌘K`), 4-step Judge Spotlight Tour, **Single-File HTML Snapshot**, and **JSON Backup** export.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts, Lucide Icons
- **Backend Proxy:** Node.js + Express (`server.ts`) serving Vite middleware in development and static `dist/` assets in production
- **AI SDK:** `@google/genai` (server-side proxy using structured JSON schema outputs + automatic **Demo Fallback Mode** when `GEMINI_API_KEY` is omitted or rate-limited)
- **Testing:** Built-in `node:test` suite via `tsx`

---

## Getting Started (Run Locally)

### 1. Prerequisites
- **Node.js** `>= 20` and **npm** (or `bun`)
- *(Optional)* A **Gemini API Key** from Google AI Studio for live AI inference (the app runs smoothly without a key in **Demo Fallback Mode**).

### 2. Clone & Install Dependencies
```bash
git clone https://github.com/avkarmakar-debug/PathForge-AI.git
cd PathForge-AI
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` (never commit `.env` to Git):
```bash
cp .env.example .env
```

Edit `.env`:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### 4. Start the Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Express + Vite dev server on port `3000` |
| `npm run build` | Builds the production React bundle into `dist/` |
| `npm run start` | Runs the server (`node server.ts`) for production |
| `npm run lint` | Runs TypeScript typechecking (`tsc --noEmit`) |
| `npx tsx --test src/utils/*.test.ts` | Runs the unit test suite (analytics & theme tests) |

---

## Server API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & Gemini key configuration status |
| `POST` | `/api/admissions/match` | Structured 6-university Reach/Target/Safe matching |
| `POST` | `/api/admissions/chat` | Multilingual SOP, visa & scholarship counselor Q&A |
| `POST` | `/api/admissions/verify` | Grounded deadline & tuition verification |
| `POST` | `/api/performance/predict` | Academic risk & end-of-term GPA forecasting |
| `POST` | `/api/resume/analyze` | ATS score, keyword gaps & XYZ bullet rewrites |
| `POST` | `/api/career/recommend` | Top-4 career paths & gap analysis |
| `POST` | `/api/learning/roadmap` | Custom 4/8/12-week curriculum generation |
| `POST` | `/api/interview/start` | Structured mock interview prompt generation |
| `POST` | `/api/interview/evaluate` | Answer & code scratchpad rubric evaluation |
| `GET` | `/api/github/audit/:username` | Live GitHub public repository proof-of-work audit |

---

## Project Structure

```text
├── server.ts                  # Express backend & @google/genai + GitHub proxy routes
├── index.html                 # App entry & pre-paint theme bootstrap
├── package.json               # Scripts & dependencies
├── .env.example               # Safe environment variable template
├── vite.config.ts             # Vite + Tailwind v4 configuration
└── src/
    ├── App.tsx                # Workspace shell, sidebar, masthead, persona & theme state
    ├── index.css              # Design tokens & 11 WCAG AA/AAA editorial themes
    ├── data/                  # Pre-loaded student profiles & deterministic demo fallbacks
    ├── utils/                 # Analytics engines, theme palettes, HTML export & unit tests
    └── components/            # 7 core modules, Dean Cohort View, Skill Passport & modals
```
