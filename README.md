# ShotReady — Professional Director's Toolkit

A premium pre-production toolkit for film directors. Built with React, TypeScript, Tailwind CSS, and shadcn/ui.

---

## Features

| Module | Description |
|---|---|
| **Authentication** | Secure user accounts with email verification and cloud sync |
| **Scene & Shot Planning** | Drag-and-drop scene/shot organiser with department shot lists and shooting schedule |
| **Shot Designer** | Top-down canvas for camera blocking, actor positions and field-of-view |
| **Call Sheets** | Production-ready daily call sheets with cast, crew, meal breaks and scene schedules |
| **Budget Tracker** | Track expenses in ₹ across departments with real-time progress |
| **Script Analysis** | Upload PDF or plain-text screenplays — Direkt extracts every scene automatically |
| **Shot Templates** | Industry-standard shot library to speed up pre-production |

---

## Tech Stack

- **Frontend** — React 18 + TypeScript + Vite
- **UI** — shadcn/ui + Tailwind CSS
- **Local storage** — IndexedDB (via custom `db.ts` layer)
- **Cloud sync** — Supabase (optional, local-first)
- **PDF parsing** — pdfjs-dist (in-browser, no server needed)
- **Image generation proxy** — Express + PIAPI

---

## Getting Started

```bash
# Install dependencies
npm install

# Copy env template and fill in values
cp .env.example .env

# Follow the authentication setup guide (5 minutes)
# See AUTH_QUICKSTART.md or SUPABASE_SETUP.md

# Start development server
npm run dev

# Start API proxy server (for AI image generation, optional)
node server.js
```

### 🔐 Authentication Setup

**Quick Start (5 min)**: See [AUTH_QUICKSTART.md](./AUTH_QUICKSTART.md)  
**Full Guide**: See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

The app requires authentication to protect your data and enable cloud sync.  
You can also work **offline without Supabase** (uses local IndexedDB storage).

---

## Supabase Setup (optional)

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in **Supabase SQL Editor**:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
3. Add to your `.env`:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

The app works **100% offline** without Supabase. Cloud sync is additive.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Optional | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Optional | Supabase public anon key |
| `PIAPI_API_KEY` | Optional | PIAPI key for AI image generation |
| `PORT` | Optional | API proxy port (default: 3001) |
