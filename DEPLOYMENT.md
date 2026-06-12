# Netlify Deployment Guide for ShotOkay

## 📋 Prerequisites

1. A Netlify-account (sign up at https://netlify.com)
2. Your Supabase project credentials
3. Git repository (GitHub, GitLab, or Bitbucket)

## 🚀 Step-by-Step Deployment

### Step 1: Prepare Your Repository

1. **Commit all changes:**
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   ```

2. **Push to your Git repository:**
   ```bash
   git push origin main
   ```

### Step 2: Create Netlify Site

#### Option A: Deploy via Netlify Dashboard (Recommended)

1. **Go to Netlify Dashboard:**
   - Visit https://app.netlify.com
   - Click "Add new site" → "Import an existing project"

2. **Connect to Git Provider:**
   - Choose your Git provider (GitHub, GitLab, or Bitbucket)
   - Authorize Netlify to access your repositories
   - Select the `shotokay` repository

3. **Configure Build Settings:**
   - **Branch to deploy:** `main` (or your default branch)
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - Click "Show advanced" to add environment variables (next step)

#### Option B: Deploy via Netlify CLI

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Initialize Netlify:**
   ```bash
   netlify init
   ```
   - Follow the prompts to link to your Git repository
   - Build command: `npm run build`
   - Publish directory: `dist`

### Step 3: Configure Environment Variables

**IMPORTANT:** Add these environment variables in Netlify Dashboard:

1. Go to **Site settings** → **Environment variables**
2. Click **Add a variable** and add each of the following:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```

**To find your Supabase credentials:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`

⚠️ **Never commit your `.env` file to Git!** Make sure `.env` is in your `.gitignore`.

### Step 4: Deploy

1. **If using Netlify Dashboard:**
   - Click "Deploy site"
   - Wait for the build to complete (usually 2-5 minutes)

2. **If using Netlify CLI:**
   ```bash
   netlify deploy --prod
   ```

### Step 5: Configure Custom Domain (Optional)

1. Go to **Site settings** → **Domain management**
2. Click **Add custom domain**
3. Follow the instructions to configure DNS

## 🔄 Continuous Deployment

Once set up, Netlify will automatically deploy your site when you:
1. Push changes to your main branch
2. Merge a pull request

To manually trigger a deploy:
- Go to **Deploys** → **Trigger deploy** → **Deploy site**

## 🛠️ Build Troubleshooting

### Build Fails

1. **Check build logs** in Netlify Dashboard
2. **Verify environment variables** are set correctly
3. **Test build locally:**
   ```bash
   npm run build
   ```

### Common Issues

**Issue: "Command failed with exit code 1"**
- Check for TypeScript errors: `npm run lint`
- Ensure all dependencies are installed: `npm install`

**Issue: "Module not found"**
- Clear node_modules and reinstall:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

**Issue: Blank page after deployment**
- Check browser console for errors
- Verify environment variables are set in Netlify
- Check that `_redirects` file is in the `public` folder

**Issue: Supabase connection errors**
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Check Supabase project is active
- Verify Supabase RLS policies are configured

## 📊 Post-Deployment Checklist

- ✅ Site loads correctly
- ✅ Authentication works (login/signup)
- ✅ Data saves to Supabase
- ✅ All routes work (refresh any page)
- ✅ Mobile responsive
- ✅ PDFs generate correctly
- ✅ Images load properly

## 🔐 Security Notes

1. **Never commit `.env` files** - they contain sensitive keys
2. **Use environment variables** in Netlify for all secrets
3. **Enable HTTPS** (Netlify provides this automatically)
4. **Configure Supabase RLS** policies for data security

## 📱 Testing Your Deployment

After deployment, test these key features:

1. **Project Creation:**
   - Create a new project
   - Upload a script PDF
   - Verify scenes are parsed

2. **Scene Management:**
   - Add shots to scenes
   - Edit shot details
   - Reorder scenes and shots

3. **PDF Export:**
   - Export Shot Breakdown PDF
   - Export Shot Division Table PDF
   - Verify both download correctly

4. **Authentication:**
   - Sign up with email
   - Log out
   - Log back in
   - Verify data persists

5. **Mobile Testing:**
   - Test on mobile device
   - Verify compact view works
   - Check all buttons are clickable

## 🆘 Need Help?

- **Netlify Docs:** https://docs.netlify.com
- **Netlify Support:** https://netlify.com/support
- **Supabase Docs:** https://supabase.com/docs

## 🎉 You're Done!

Your Scene Forge Director app is now live! Share your deployment URL and start creating shot plans!

---

**Deployment created:** $(date)
**Build command:** npm run build
**Publish directory:** dist
