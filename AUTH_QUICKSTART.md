# 🚀 Authentication Quick Start

Get authentication up and running in **5 minutes**!

---

## ⚡ Super Quick Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) → New Project
2. Name it, choose password & region → Create

### 2. Run the Database Setup
1. In Supabase: **SQL Editor** → **New query**
2. Copy/paste the entire contents of: `supabase/migrations/001_initial_schema.sql`
3. Click **Run** ✅

### 3. Get Your Credentials
1. **Project Settings** → **API**
2. Copy **Project URL** and **anon public key**

### 4. Configure Your App
```bash
# Copy the template
cp .env.example .env

# Edit .env and paste your credentials:
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 5. Start & Test
```bash
npm run dev
```

Visit `http://localhost:5173` → You'll see the **login page**! 🎉

---

## 🎨 What You Get

### Beautiful Auth UI
- **Modern dark theme** with gold accents
- **Smooth animations** and effects
- **Responsive design** (works on mobile)
- **Sign In / Sign Up** tabs
- **Email verification** flow

### Features
- ✅ User registration with email verification
- ✅ Secure password authentication
- ✅ Password reset flow
- ✅ Protected routes (auto-redirect)
- ✅ User menu in header
- ✅ Sign out functionality
- ✅ Session persistence

### Security
- ✅ Row Level Security (users see only their data)
- ✅ Secure password hashing
- ✅ Email confirmation required
- ✅ Protected API routes

---

## 📸 Screenshots

### Login Page
- Dark theme with ambient gold glow effects
- Smooth tab transitions
- Icon-decorated input fields
- Loading states with spinner

### User Menu
- Avatar with user initials
- Email display
- Sign out option

---

## 🧪 Test It Out

1. **Sign Up**: Create a new account
2. **Check Email**: Confirm your email address
3. **Sign In**: Log in with your credentials
4. **Create Project**: Start working!
5. **Sign Out**: Click your avatar → Sign out
6. **Sign In Again**: Your session is remembered

---

## 🔀 Routes

- `/auth` - Login/signup page (public)
- `/` - Home page (protected, requires auth)
- All other pages (protected automatically)

**How it works:**
- Not signed in → Redirected to `/auth`
- Signed in → Access to all features
- Sign out → Back to `/auth`

---

## 💡 Tips

### Development
- Authentication is **optional** during development
- Leave `.env` empty to work offline (uses IndexedDB)
- Add Supabase later for cloud sync

### Production
- Always use environment variables
- Enable email confirmation
- Set up custom email templates
- Configure proper redirect URLs

### Customization
- Edit `src/pages/Auth.tsx` for UI changes
- Modify `src/contexts/AuthContext.tsx` for auth logic
- Update Supabase email templates for branding

---

## 🐛 Common Issues

### "Cannot read property 'auth' of null"
→ Supabase not configured. Check your `.env` file.

### "Invalid login credentials"
→ Email not confirmed or wrong password. Check spam folder.

### Stuck on loading screen
→ Clear browser cache and refresh.

---

## 📖 Full Guide

For detailed setup, troubleshooting, and advanced features:
→ See **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)**

---

**Ready to start directing! 🎬**
