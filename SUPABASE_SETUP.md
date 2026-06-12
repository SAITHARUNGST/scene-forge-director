# Supabase Setup Guide for Direkt

Complete step-by-step guide to set up authentication and cloud sync for Scene Forge Director.

---

## 📋 Prerequisites

- A Supabase account (free tier works perfectly)
- Your Direkt project on your machine
- 10 minutes of your time

---

## 🚀 Step-by-Step Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in the details:
   - **Name**: `direkt` (or whatever you prefer)
   - **Database Password**: Create a strong password (save it somewhere safe)
   - **Region**: Choose the closest to your location
   - **Pricing Plan**: Free tier is perfect for personal use
4. Click **"Create new project"**
5. Wait 2-3 minutes for your project to be ready

### 2. Run the Database Migration

1. Once your project is ready, click on the **SQL Editor** icon in the left sidebar
2. Click **"New query"**
3. Open the migration file in your project:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
4. **Copy the entire contents** of that file
5. **Paste it into the Supabase SQL Editor**
6. Click **"Run"** (or press `Ctrl/Cmd + Enter`)
7. You should see: ✅ **"Success. No rows returned"**

**What this does:**
- Creates all necessary tables (projects, scenes, shots, call_sheets, budgets, etc.)
- Sets up Row Level Security (RLS) so users can only see their own data
- Creates indexes for fast queries
- Adds automatic timestamp updates

### 3. Enable Email Authentication

1. Click on **"Authentication"** in the left sidebar
2. Go to **"Providers"** tab
3. **Email** should be enabled by default ✅
4. (Optional) Disable any providers you don't need

**Email Settings** (optional customization):
- Go to **"Email Templates"** to customize signup/reset emails
- Go to **"URL Configuration"** to set your site URL (for production)

### 4. Get Your API Credentials

1. Click on **"Project Settings"** (gear icon) in the left sidebar
2. Click on **"API"** in the settings menu
3. You'll see two important values:

   **Project URL:**
   ```
   https://xxxxxxxxxxxxx.supabase.co
   ```

   **anon/public key:**
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFz...
   ```

4. **Keep this tab open** - you'll need these in the next step

### 5. Configure Your Local Project

1. In your project folder, you already have a `.env.example` file
2. **Copy it to create a new `.env` file:**
   ```bash
   cp .env.example .env
   ```

3. **Open `.env`** and fill in your Supabase credentials:
   ```bash
   # Replace with your actual values from Step 4
   VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

4. **Save the file**

⚠️ **Important**: Never commit your `.env` file to Git! It's already in `.gitignore` to protect your secrets.

### 6. Test Your Setup

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Open the app** in your browser (usually `http://localhost:5173`)

3. You should see the **authentication page** with:
   - Beautiful gold gradient design
   - Sign In / Sign Up tabs
   - Email and password fields

4. **Create a test account:**
   - Click the **"Sign Up"** tab
   - Enter your name, email, and password (min 6 characters)
   - Click **"Create Account"**

5. **Check your email:**
   - Supabase sends a confirmation email
   - Click the confirmation link
   - You'll be redirected back to the app

6. **Sign in:**
   - Use your email and password
   - You should be redirected to the home page ✅

### 7. Verify Database Access

1. Go back to **Supabase Dashboard**
2. Click on **"Table Editor"** in the left sidebar
3. You should see all your tables:
   - `projects`
   - `scenes`
   - `shots`
   - `call_sheets`
   - `budget_categories`
   - `budget_expenses`
   - `shot_compositions`

4. Create a test project in Direkt
5. Refresh the Table Editor in Supabase
6. Click on **`projects`** table
7. You should see your project data! 🎉

---

## 🔐 Security Features

Your setup includes:

✅ **Row Level Security (RLS)** - Users can only access their own data
✅ **Secure Authentication** - Handled by Supabase (industry standard)
✅ **Password Hashing** - Passwords are never stored in plain text
✅ **Email Verification** - Prevents fake accounts
✅ **API Key Protection** - Keys are in `.env` (not in code)

---

## 🎯 What You Get

With Supabase configured, you now have:

### Cloud Sync
- All your projects automatically sync to the cloud
- Access your work from any device
- Never lose your data (automatic backups)

### Multi-Device Access
- Start work on your laptop
- Continue on your desktop
- Everything stays in sync

### Collaboration Ready
- Foundation for multi-user features (future)
- Team sharing capabilities (future)

### Offline-First
- App works without internet
- Syncs when you're back online
- Best of both worlds!

---

## 🔧 Troubleshooting

### "Sign in failed: Invalid login credentials"
- Double-check your email and password
- Make sure you confirmed your email (check spam folder)
- Try resetting your password

### "Supabase not configured" warning in console
- Check that your `.env` file exists
- Verify the values are correct (no extra spaces)
- Restart your dev server after changing `.env`

### Tables not created / "relation does not exist"
- Re-run the migration SQL in Supabase SQL Editor
- Make sure you copied the **entire** migration file
- Check for any errors in the SQL Editor

### Can't see my data in Supabase
- Make sure you're signed in to the app
- Check that RLS policies are enabled (they should be from the migration)
- Look in the correct table (projects, scenes, etc.)

### Email confirmation not arriving
- Check your spam/junk folder
- Try a different email address
- Check Supabase logs: Authentication → Logs

---

## 🚫 Working Without Supabase (Optional)

The app works **100% offline** without Supabase! If you prefer:

1. Don't create a `.env` file (or leave it empty)
2. The app will use **IndexedDB** (local browser storage)
3. All features work, just no cloud sync
4. Perfect for private/offline work

To switch to cloud later:
1. Follow this guide
2. Your local data will start syncing automatically

---

## 📚 Next Steps

Now that authentication is set up:

1. ✅ **Sign up** for your account
2. ✅ **Create** your first project
3. ✅ **Import** a script (PDF or text)
4. ✅ **Plan** your scenes and shots
5. ✅ **Design** camera blocking
6. ✅ **Generate** call sheets

Everything you create is now **automatically saved to the cloud**! 🎬

---

## 🆘 Need Help?

- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Project Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Email Support**: your-email@example.com

---

**Happy Directing! 🎬✨**
