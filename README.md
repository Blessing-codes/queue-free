# Queue-Free

**Crowd-sourced queue and wait-time tracker** for banks, ECG offices, hospitals and
government offices in Ghana. People in a queue report how long it is; everyone else sees
live wait times, the quietest hour to go, and the documents and fees to carry.

CSM 399 Web-Based Concepts and Development, Department of Computer Science, KNUST.

**Live site:** _add your Vercel link here after deploying_

---

## Team

| Name | Role |
|------|------|
| [Name] | [e.g. Team lead, data layer (Supabase, ReportsContext)] |
| [Name] | [e.g. Places dashboard, search, filters and sorting] |
| [Name] | [e.g. Place details, wait chart, quick report dialog] |
| [Name] | [e.g. What to carry checklist, saved places] |
| [Name] | [e.g. Design system (SASS), accessibility and responsive testing] |

---

## Features

| Screen | What it does |
|--------|--------------|
| **Places** (`/`) | Live wait for every place, summary tiles, text search, category filter, "Shortest queue right now" sort |
| **Place details** (`/places/[id]`) | Big live wait, how fresh it is, quietest-hour tip, wait-by-hour chart, report and save buttons, checklist preview |
| **Quick report** (dialog) | Short / Moderate / Long in one tap; every open screen updates live |
| **My reports** (`/reports`) | Create, view, edit and delete your own reports |
| **What to carry** (`/carry`, `/carry/[placeId]`) | Per-service checklist of documents and fees (GH₵) with progress; ticks are saved |
| **Saved places** (`/saved`) | Quick access to your usual places with their live queues |

### CRUD

| | Queue reports (Supabase) | Checklist ticks and saved places (browser) |
|---|---|---|
| **Create** | Quick report dialog, My reports form | Tick an item / Save this place |
| **Read** | Dashboard, details page, sidebar, My reports | Checklist, preview, Saved places |
| **Update** | Edit on My reports | Untick / Untick all |
| **Delete** | Delete on My reports (own reports only) | Remove from saved |

### The JavaScript algorithms (in `src/lib/`)

- **Live wait** (`getLiveStatus` in `queue.js`): ignores reports older than **2 hours**,
  averages the rest, and turns the average into a level: Short (under 15 min),
  Moderate (15 to 44), Long (45+). If the newest report is over 45 minutes old,
  the card is faded and marked "getting old".
- **Quietest hour** (`getHourlyAverages` and `getQuietestHour`): groups every report by
  the hour it was made, averages each hour, and picks the lowest.
- **Search, filter and sort** (`placeFilters.js`): case-insensitive search on name, area
  and category; category filter; "shortest queue right now" puts the shortest live wait
  first and places with no recent reports last.

---

## Tech stack

- **Next.js 16** (App Router) with **JavaScript** and **React 19** (components, `useState`,
  `useEffect`, Context API)
- **SASS** modules for styling, with all colours, type sizes and breakpoints in
  `src/styles/_tokens.scss`
- **Supabase** (PostgreSQL) for queue reports, with Row Level Security and Realtime
- Fonts: **Fraunces** (headings) and **Inter** (body) via `next/font/google`
- Deployed on **Vercel**

---

## Running it on your computer

You need **Node.js 20 or newer** and **Git**. Commands are for PowerShell (Windows).

```powershell
git clone https://github.com/Blessing-codes/queue-free.git
cd queue-free
npm install
Copy-Item .env.example .env.local
```

Open `.env.local` and paste the project's two Supabase values (ask the team lead; never
commit this file):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Then start the app and open http://localhost:3000:

```powershell
npm run dev
```

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server with live reload |
| `npm run build` | Production build (also checks for errors) |
| `npm run start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |

> **Font warnings?** The first build downloads the fonts from Google. On a weak connection
> you may see "Failed to download Fraunces/Inter": just run the command again.

---

## Setting up Supabase (once per project)

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste `supabase/schema.sql`, click **Run**.
   This creates the `reports` table, its security rules and live updates.
3. **SQL Editor → New query**: paste `supabase/seed.sql`, click **Run**.
   This adds a week of sample history and some fresh "live" reports.
4. **Authentication → Sign In / Providers**: turn on **Allow anonymous sign-ins** and save.
5. Copy the **Project URL** and the **publishable key** (Project Settings) into `.env.local`.

> **Before a demo:** run `supabase/seed.sql` again. Sample reports only count as "live"
> for 2 hours after it runs. It replaces old sample rows and never touches real reports.

---

## Deploying to Vercel

1. Push the code to GitHub.
2. Sign in at [vercel.com](https://vercel.com) with GitHub and click **Add New → Project**.
3. Import the `queue-free` repository. Vercel detects Next.js; keep the default settings.
4. Under **Environment Variables**, add both values from `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Click **Deploy**. After a minute or two you get a link like `queue-free.vercel.app`.
   Put it at the top of this README.

Every later `git push` to `main` redeploys automatically.

---

## Project structure

```
supabase/
  schema.sql           database table, security rules, live updates
  seed.sql             sample reports (re-run before a demo)
src/
  app/                 pages (one folder per URL)
    page.js            /            Places dashboard
    places/[id]/       /places/...  Place details
    reports/           /reports     My reports
    carry/             /carry       What to carry (+ [placeId] checklist)
    saved/             /saved       Saved places
    layout.js          fonts, shared providers, sidebar shell
    not-found.js, error.js          friendly 404 and error pages
  components/          UI pieces, each with its own .module.scss
    layout/            sidebar, bottom nav (mobile), app shell
    places/            dashboard, place card, search, filters, badges
    place-details/     details page and wait chart
    reports/           report dialog, level picker, My reports
    carry/             checklist, progress bar, preview
    saved/             saved places
  context/             ReportsContext (shared reports), ReportDialogContext
  hooks/               useNow (clock), useStoredList (browser storage), useSavedPlaces
  lib/                 plain JavaScript logic: queue maths, filters, time, Supabase calls
  data/                SAMPLE places, categories and checklists (safe to edit)
  styles/              _tokens.scss (design tokens), _buttons.scss
docs/
  Queue-Free_Design_Document.docx
```

**Sample data:** place names, distances, documents and fees in `src/data/` are
placeholders for the demo. They are not official requirements.

---

## Accessibility and responsive design

- WCAG AA contrast for all text; visible indigo focus rings; keyboard-usable everywhere
- Queue levels always use a **word** and a shape or position as well as colour
  (green, amber and red are used for queue levels only)
- Tap targets at least 48 px; reduced-motion setting respected
- Laptop (over 1024 px): fixed sidebar, 3-column cards. Tablet (640 to 1024 px):
  icon sidebar, 2 columns. Mobile (under 640 px): bottom navigation, 1 column, report
  dialog becomes a bottom sheet
