# PathForge AI — AI-Powered Education & Career Intelligence Platform

Built for **SVC AIML Buildathon 2026** (Problem Statement 01: *AI-Powered Education & Career Intelligence Platform*).

## Overview
**PathForge AI** is a closed-loop education and career intelligence SaaS platform that unifies academic early-warning analytics, graduate admissions planning, ATS resume optimization, career path discovery, personalized learning roadmaps, and live voice-and-code mock interviews in a single workspace.

## Core Modules & Differentiators
1. **Overview Dashboard (Smart Student Management):** Real-time Career Readiness, Predicted GPA, ATS Score, and Roadmap Progress KPIs paired with Dual-Axis GPA/Attendance and Skill vs. Benchmark Radar/Bar charts.
2. **Closed-Loop Multi-Agent Autopilot:** Coordinates Diagnostic, Curriculum, Interview, and Readiness agents with a live traceable action drawer.
3. **University Dean / Cohort Early-Warning View:** Institutional B2B view flagging at-risk students with one-click batch intervention dispatching.
4. **AI Admission Assistant + 5-Year Degree ROI Calculator:** Generates Reach/Target/Safe university matches, calculates 2-year net cost vs. 5-year wealth gain & break-even months, and includes a multilingual (English / Hindi / Spanish) Admission Counselor.
5. **Student Performance Prediction ("What-If" Simulator):** Interactive sliders for attendance, assignments, midterms, study hours, and backlogs with a 4-week intervention plan.
6. **AI Resume Analyzer (ATS X-Ray) + Live GitHub Proof-of-Work Auditor:** Drag-and-drop PDF/TXT upload, inline weak-verb & keyword highlighting, XYZ bullet rewriter, and live GitHub REST API repository verification.
7. **Career Recommendation Engine + Interactive Skill-to-Career Unlock Graph:** Visualizes projected salary lift and unlocked roles as missing skills are mastered, with side-by-side comparison.
8. **Personalized Learning Path Generator + ADHD Focus Mode:** 4/8/12-week structured curriculums with persistent `localStorage` checkboxes and a distraction-free single-task Focus Mode.
9. **Live Voice & Code Mock Interviewer + Verified QR Skill Passport:** Web Speech API live voice capture (plus stage-safe voice simulation), real-time WPM and filler-word analytics, split-screen code/architecture scratchpad, and a shareable QR Verified Skill Passport.
10. **Judge Spotlight Tour:** Built-in 4-step guided demo walkthrough accessible from the header.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Data Visualization & UI:** Recharts, Lucide React
- **AI & External APIs:** Google Gemini 2.5 Flash (`responseMimeType: "application/json"` with strict `responseSchema`), GitHub Public REST API, Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)
- **Resilience:** Automatic deterministic Demo Fallback Mode when no API key is configured, plus `localStorage` persistence and HTML/JSON export.

## Getting Started (Run Locally)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional — Demo Fallback Mode works out of the box)
cp .env.example .env
# Add your VITE_GEMINI_API_KEY inside .env (or enter it in-app via the top header badge)

# 3. Start development server
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Security Note
Never commit `.env` or live API keys to version control. Use `.env.example` as a template and configure keys locally or through your hosting provider's environment settings.
