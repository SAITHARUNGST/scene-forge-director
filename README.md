# 🎬 ShotOkay — Professional Director's Toolkit

A premium pre-production toolkit for film directors. Plan scenes, design shots, manage budgets, and create call sheets.

Built with React, TypeScript, Tailwind CSS, and shadcn/ui.

**Every Shot, Okay** ✅

---

## ✨ Features

| Module | Description |
|---|---|
| **Authentication** | Secure user accounts with email verification and cloud sync |
| **Scene & Shot Planning** | Drag-and-drop scene/shot organizer with department shot lists and shooting schedule |
| **Shot Designer** (BETA) | Top-down canvas for camera blocking, actor positions and field-of-view |
| **Call Sheets** | Production-ready daily call sheets with cast, crew, meal breaks and scene schedules |
| **Budget Tracker** | Track expenses across departments with real-time progress |
| **Script Analysis** | Upload PDF or plain-text screenplays — ShotOkay extracts every scene automatically |
| **Shot Templates** | Industry-standard shot library with search and list/grid views |
| **PDF Export** | Generate Shot Breakdown and Shot Division Table PDFs |

---

## 🛠️ Tech Stack

- **Frontend** — React 18 + TypeScript + Vite
- **UI** — shadcn/ui + Tailwind CSS
- **Local storage** — IndexedDB (via custom `db.ts` layer)
- **Cloud sync** — Supabase (optional, local-first)
- **PDF parsing** — pdfjs-dist (in-browser, no server needed)
- **PDF generation** — jsPDF
- **Drag & Drop** — react-beautiful-dnd
- **Canvas** — Konva (for Shot Designer)

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Copy env template and fill in values
cp .env.example .env

# Follow the authentication setup guide (5 minutes)
# See AUTH_QUICKSTART.md or SUPABASE_SETUP.md

# Start development server
npm run dev
```

Visit `http://localhost:5173` to see the app running!

### 🔐 Authentication Setup

**Quick Start (5 min)**: See [AUTH_QUICKSTART.md](./AUTH_QUICKSTART.md)  
**Full Guide**: See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

The app requires authentication to protect your data and enable cloud sync.  
You can also work **offline without Supabase** (uses local IndexedDB storage).

---

## ☁️ Supabase Setup (optional)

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

## 🌐 Deployment

### Deploy to Netlify

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

**Quick Deploy:**
1. Push to GitHub
2. Connect to Netlify
3. Add environment variables
4. Deploy!

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Optional | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Optional | Supabase public anon key |

---

## 📝 License

MIT License

---

**Made with ❤️ for filmmakers**

ShotOkay v1.0
