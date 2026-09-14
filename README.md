# Aurora

Aurora is a local-first personal productivity operating system built to connect
long-term vision with daily execution.

It is not a generic to-do list or a Notion clone. Aurora is organized around a
clear planning chain:

```text
Long-term goal -> Monthly objective -> Weekly outcome -> Daily task -> Time block
```

Every task can belong to multiple life areas, link back to a goal/objective/
outcome/project, appear consistently in Today, This Week, and Calendar, and
contribute to visible progress. Suggestions are explainable and user-confirmed:
Aurora can propose classification, priority, pacing, or scheduling context, but
it does not silently reorganize your plan.

## Status

Aurora is currently a desktop-first web app built with React, TypeScript, and
Vite. It runs locally in the browser and persists data in IndexedDB through
Dexie.

The original product direction includes a future Tauri desktop shell and SQLite
backend. This repository is already shaped for that future by keeping
persistence behind a storage-agnostic `Database` interface, but this build does
not include a working Tauri package.

## Quick Start

Requirements:

- Node.js 18 or newer
- npm

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Open the app:

```text
http://localhost:5173
```

If port `5173` is busy, Vite will print a different local URL, usually
`http://localhost:5174/`.

## Available Scripts

```bash
npm run dev        # start Vite dev server
npm run build      # typecheck and create a production build
npm run preview    # preview the production build locally
npm run lint       # run ESLint
npm run typecheck  # run TypeScript without emitting files
npm run test       # run Vitest once
npm run test:watch # run Vitest in watch mode
```

## Product Model

Aurora is built around a few core ideas:

- **Life areas** are the primary workspaces, such as Internship, Capstone,
  Certifications, Fitness, Career Development, and Personal Projects.
- **Goals** represent long-term 2026 outcomes.
- **Monthly objectives** break goals into month-sized targets.
- **Weekly outcomes** define what would make a given week successful.
- **Tasks** are the daily units of work and may connect to multiple areas.
- **Calendar blocks** place tasks, study sessions, workouts, events, and focus
  blocks on a timeline.
- **Braindump items** capture unstructured thoughts and convert them into
  tasks, projects, goals, notes, reminders, events, or resources.
- **Reviews** support daily, weekly, monthly, and annual reflection.

The seed data is based on a July-December 2026 personal roadmap and includes
internship dates, certifications, capstone work, portfolio milestones, fitness,
content, and planning rituals. Seeded items with dates already in the past are
marked `needs_review` instead of being assumed complete or missed.

## Implemented Features

### Dashboard

- Greeting and live clock
- Mock weather widget
- Today's top three tasks with visible reasoning
- Daily capacity/load indicator
- Active goals and upcoming seven-day preview
- Daily reminders and braindump preview
- Quick actions into common workflows

### Today

- Agenda-style timeline
- Unscheduled task shelf
- Drag tasks onto hour slots
- Top-three focus panel
- Daily reminders checklist
- One-click task completion with a small completion animation

### This Week

- Seven-day board
- Drag tasks between days
- Weekly Big Three
- Unassigned tasks
- Week deadlines
- Weekly review flow

### Calendar

- Month, week, day, and agenda views
- Drag-to-reschedule interactions
- Click-to-create from calendar cells
- Today marker
- External/key-date rendering

### Goals

- Long-term goals, monthly objectives, weekly outcomes, and tasks in one
  hierarchy
- Expandable goal tree
- Card and timeline views
- Multiple progress modes:
  - tasks
  - milestones
  - manual percent
  - hours
  - units
  - custom metric

### Areas

- Seeded life areas with icons, colors, descriptions, notes, and related goals
- Area detail pages acting as lightweight workspaces
- Area-level goals, projects, tasks, dates, and notes
- Create, edit, and archive support
- `isPrivate` flag modeled for future export/sync rules

### Braindump

- Global quick capture
- Keyboard shortcut: press `C`
- Rule-based classification provider
- Suggested type, area, priority, date, and project
- Visible suggestion reasons
- Process Inbox flow for confirming, converting, discarding, or archiving

### Study & Certifications

- Study plans, modules, and sessions
- Planned-vs-actual tracking
- Study pacing calculation
- Weak topics and session outcomes
- Charts for progress and effort

### Progress & Reviews

- Progress by area
- Time distribution
- Seven-day focus/study chart
- Habit consistency heatmap
- Daily, weekly, monthly, and annual review forms

### Focus Mode

- Pomodoro timer
- Session state stored in Zustand
- Persistent focus mini-bar across routes
- Task-aware focus sessions

### Settings

- Daily capacity preferences
- Calendar preferences
- Reminder CRUD
- Demo data reset
- Visible "Coming later" integrations

## Explicitly Deferred

These capabilities are intentionally visible but inert or documented as later
work:

- Google Calendar import
- Gmail quick review
- Spotify integration
- OS notifications
- Saved inspiration import
- Multi-device sync
- Tauri desktop shell
- SQLite persistence
- AI-backed classification provider
- Always-on-top floating focus window

The current architecture keeps provider boundaries in place so these can be
added without rewriting feature code.

## Tech Stack

- **React 18** for the UI
- **TypeScript** in strict mode
- **Vite** for development and builds
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Zustand** for local UI/session state
- **TanStack Query** for repository-backed data reads and mutations
- **Dexie** for IndexedDB persistence
- **Framer Motion** for small interactions
- **Recharts** for charts
- **date-fns** for date handling
- **@dnd-kit** for drag-and-drop
- **Lucide React** for icons
- **Vitest** and Testing Library for tests

## Architecture

Aurora keeps feature logic, persistence, services, and UI primitives separated:

```text
src/
  app/              Router, layout shell, app store, query client
  components/       Shared composed components
  design-system/    UI primitives, tokens, fields, buttons, cards, modals
  features/         Feature modules by product area
  hooks/            Shared entity and settings hooks
  services/         Pure logic and provider interfaces
  data/
    persistence/    Database interface and Dexie implementation
    repositories/   Repository factory and typed data access
    seed/           Editable seed content and needs-review pass
  types/            Domain entity types
  utils/            Date, ID, and class-name helpers
  test/             Vitest setup
```

Important architectural decisions:

- UI features use repositories instead of talking directly to Dexie.
- `src/data/persistence/Database.ts` defines the storage contract.
- `src/data/persistence/dexie/` is the current browser implementation.
- External/AI-adjacent behavior is modeled through provider interfaces.
- Suggestion engines return proposals; they do not write to the database.
- IDs are client-generated UUID strings.
- Dexie schema versions serve as the current migration path.

## Data Model

The domain model lives in `src/types/entities.ts`.

Core entities include:

- `Area`
- `Goal`
- `MonthlyObjective`
- `WeeklyOutcome`
- `Project`
- `Task`
- `CalendarBlock`
- `Reminder`
- `Habit`
- `HabitEntry`
- `StudyPlan`
- `StudyModule`
- `StudySession`
- `BraindumpItem`
- `Review`
- `PomodoroSession`
- `SavedInspiration`
- `ExternalEvent`
- `AttachmentOrResource`
- `AppSetting`

Dexie table definitions live in:

```text
src/data/persistence/dexie/schema.ts
```

See `docs/DATA_MODEL.md` for the full field-level reference and relationship
diagram.

## Persistence

Aurora is local-first today:

- Data is stored in browser IndexedDB.
- Dexie provides typed tables, indexes, and transactions.
- Seed data is inserted once on first launch.
- User edits persist across refreshes.
- Demo data can be reset from Settings.

The repository layer is intentionally storage-agnostic. A future desktop build
can add a `SqliteDatabase` implementation without changing feature-level UI
code.

## Testing

Tests focus on pure logic and high-risk behavior:

- Prioritization reasoning
- Capacity/load calculations
- Goal progress calculations
- Study pacing math
- Rule-based classification
- Seed data `needs_review` behavior

Run tests:

```bash
npm run test
```

Run type checks:

```bash
npm run typecheck
```

Run lint:

```bash
npm run lint
```

Build for production:

```bash
npm run build
```

## AWS Amplify Deployment

Aurora is prepared for AWS Amplify Hosting as a static SPA.

Build settings are committed in `amplify.yml`:

- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`

Recommended branch setup:

- `main` hosts the stable daily-use deployment.
- `develop` hosts the testing deployment.
- Enable Amplify password protection/access control on both branches while
  Aurora is private and single-user.

Because Aurora uses React Router with `BrowserRouter`, configure this rewrite
in the Amplify console:

```text
Source: /<*>
Target: /index.html
Status: 404-200
```

Aurora stores app data in browser-local IndexedDB and stores the theme in
`localStorage` under `aurora.theme`. Data from `localhost` does not transfer
automatically to an Amplify URL, and `main`/`develop` deployments should use
separate origins so their browser-local data stays separate.

To move or protect data:

1. Open **Settings -> Data & backups**.
2. Use **Export Aurora backup** to download a JSON backup.
3. Open the target deployment URL.
4. Use **Import or restore backup**.
5. Review the summary and confirm the restore.

Restoring a backup replaces the current data stored in that browser. Aurora
automatically downloads a backup of the current browser data before replacing
it.

## Local Development Notes

### Clearing a Stuck Dev Server

If `localhost:5173` does not open, check whether something is already listening:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

If the process is an old Aurora/Vite server, stop it:

```bash
kill <PID>
```

Then restart:

```bash
npm run dev
```

### Generated Files

The project ignores generated output such as:

- `node_modules`
- `dist`
- `coverage`
- `.DS_Store`
- `*.tsbuildinfo`
- `src-tauri/target`

## Documentation

Additional project docs live in `docs/`:

- `docs/PRODUCT_DECISIONS.md` explains product tradeoffs and source-of-truth
  decisions.
- `docs/DATA_MODEL.md` documents entities, relationships, progress modes, seed
  data, and migrations.
- `docs/IMPLEMENTATION_PLAN.md` describes the phased build plan and technical
  scope.

## Repository State

This repository is intended to be used as a local Git project. If the repo has
not been committed yet, create the first commit with:

```bash
git add .
git commit -m "Initial Aurora app"
```

## Roadmap

Near-term improvements:

- Add more focused tests around drag-and-drop scheduling behavior
- Expand review history views
- Deepen study analytics
- Add habit-specific views beyond the current progress surface
- Improve import/export boundaries for private areas

Longer-term improvements:

- Tauri desktop packaging
- SQLite persistence implementation
- Google Calendar adapter
- Gmail adapter
- OS notification adapter
- AI-backed classification provider
- Multi-device sync

## Design Principles

Aurora is designed to be:

- **Local-first:** the app works without an account or network dependency.
- **Explainable:** suggestions show reasons and require confirmation.
- **Traceable:** daily work stays connected to goals and areas.
- **Editable:** seeded data is a starting point, not a locked template.
- **Private by design:** sensitive areas are modeled before sync/export exists.
- **Calm under load:** the app helps choose and pace work instead of simply
  accumulating tasks.
