@AGENTS.md


# Queue-Free – CSM 399 Capstone Project

Crowd-sourced queue and wait-time tracker. Users report how long the queue is at a place
(bank, ECG office, hospital, government office), and the app shows live wait times,
suggests the quietest time to go, and lists the documents and fees to carry.

This is a university capstone (CSM 399). Every team member must be able to explain the
code at the live demo on 11 January 2027, and the final files are due 15 January 2027.
Write code a student team can read and defend: clear names, short components, comments
that explain *why*, no clever one-liners, no unnecessary libraries.

## How we work

- We build **step by step, one stage at a time**. Finish the current stage, show what
  changed, explain it in plain language, and tell me how to check it in the browser.
  Then stop and wait for me before starting the next stage.
- Ask me before installing any package that isn't listed below.
- After each stage, suggest a short Git commit message. Don't push unless I ask.
- I'm on **Windows** (PowerShell in VS Code). Give Windows-friendly commands.

## Tech stack (agreed)

- **Next.js** (App Router), **JavaScript** (not TypeScript), `src/` directory, `@/*` import alias
- **SASS** for styling (`.module.scss` per component + a global partial for palette and type variables). No Tailwind, no Bootstrap.
- **React** concepts from the course: components, `useState`, `useEffect`, Context API for shared state
- Fonts with `next/font/google`: **Fraunces** (headings) and **Inter** (body/UI)
- Git + GitHub for version control; deploy to Vercel at the end
- **Data storage: Supabase** (decided in Stage 3). Queue reports live in a Supabase `reports`
  table (`supabase/schema.sql`, sample data in `supabase/seed.sql`), accessed only through
  `src/lib/reportsApi.js` and shared via `ReportsContext`. Users get an anonymous sign-in, and
  Row Level Security limits edits/deletes to their own reports. Personal data (checklist
  ticks, saved places) stays in the browser's localStorage. Places and checklists are sample
  data in `src/data/`.

## Design (follow the Design Document)

The approved design is in `docs/Queue-Free_Design_Document.docx`. Read it for exact
colours (hex values), type scale, spacing, components, and screen layouts, and match it.
Summary:

- Light mode, laptop-first layout with a deep-teal sidebar, and fully responsive down to mobile
- **Palette:** deep teal (sidebar, primary buttons), mist teal (icon backgrounds, soft fills),
  warm cream (page background), soft indigo (the "quietest hour" bars and tips)
- **Green / amber / red are reserved only for queue levels** (short / moderate / long).
  Every level also shows a word and a bar, so colour is never the only signal (colour-blind users).
- Meet WCAG AA contrast, visible focus states, keyboard-usable controls

## Screens

1. **Places dashboard**: greeting header + "N places are quiet right now" summary, search,
   category filters (All, Banks, Hospitals, ECG, Government), and place cards with a colour
   stripe, category, distance, live wait time, and last-reported time.
2. **Place details**: big live wait time, "Quietest around 2 PM" tip, hour-by-hour bar chart
   of typical waits, and a "Report queue" button.
3. **Quick report**: a sheet/modal with three large options (Short, Moderate, Long). Submitting
   updates the place's card instantly. Should take about five seconds.
4. **What to carry**: per-service checklist with a progress bar, documents and fees listed
   separately (fees with amounts in GH₵). Ticks persist.

## Features the grading looks for

- Full **CRUD** (create reports, read places/reports, update checklist/report, delete own report)
- **Filter + search + time-based algorithms in JavaScript**: "shortest queue right now" sort,
  category filter, text search, and the quietest-hour calculation from report timestamps
  (ignore stale reports, e.g. older than 2 hours, for the live level)
- Responsive design (laptop, tablet, mobile)

## Build stages

1. **Setup**: folder structure, SASS, fonts, palette variables, global styles, sidebar layout shell
2. **Places dashboard**: sample data, place cards, search, category filter, shortest-queue sort
3. **Data layer**: decide storage (ask me), then CRUD for queue reports
4. **Place details + quick report**: details page route, report sheet, live card updates, hourly chart
5. **What to carry**: checklist with progress, saved ticks
6. **Polish**: responsive pass, accessibility pass, loading/empty/error states
7. **Deploy**: Vercel, README with setup steps and team roles

## Sample data

Place names, wait times and fees are placeholders. Use realistic Ghana examples
(e.g. Accra branches of banks, ECG offices, hospitals, DVLA, Passport Office) but keep
them clearly in `src/data/` so the team can swap them.
