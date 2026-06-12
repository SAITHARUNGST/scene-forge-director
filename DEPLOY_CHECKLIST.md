# 🚀 Quick Deployment Checklist

## Before You Deploy

### ✅ 1. Test Local Build
```bash
npm run build
npm run preview
```
- Visit http://localhost:4173
- Test all features work

### ✅ 2. Verify Git Status
```bash
git status
git add .
git commit -m "Ready for deployment"
git push origin main
```

### ✅ 3. Gather Your Credentials

**Supabase:**
- [ ] Project URL: `https://__________.supabase.co`
- [ ] Anon Key: `eyJhbG________`

**Find in:** Supabase Dashboard → Settings → API

---

## Deploy to Netlify (Choose One Method)

### 🌐 Method 1: Netlify Dashboard (Easiest)

1. **Visit:** https://app.netlify.com
2. **Click:** "Add new site" → "Import an existing project"
3. **Connect:** Your Git provider (GitHub/GitLab)
4. **Select:** `shotokay` repository
5. **Configure:**
   - Branch: `main`
   - Build command: `npm run build`
   - Publish directory: `dist`
6. **Add Environment Variables:**
   - Click "Show advanced"
   - Add variable: `VITE_SUPABASE_URL` = your URL
   - Add variable: `VITE_SUPABASE_ANON_KEY` = your key
7. **Click:** "Deploy site"
8. **Wait:** 2-5 minutes for build to complete

### 💻 Method 2: Netlify CLI (Advanced)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Initialize and deploy
netlify init

# Follow prompts:
# - Build command: npm run build
# - Publish directory: dist

# Deploy to production
netlify deploy --prod
```

**Set environment variables via CLI:**
```bash
netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key"
```

---

## After Deployment

### ✅ 4. Test Your Live Site

Visit your Netlify URL (e.g., `https://your-site-name.netlify.app`)

**Test these features:**
- [ ] Sign up / Login works
- [ ] Create a new project
- [ ] Upload a script PDF
- [ ] Add scenes and shots
- [ ] Export PDF (both types)
- [ ] Test on mobile device
- [ ] Check all navigation links

### ✅ 5. Configure Custom Domain (Optional)

1. Go to Site settings → Domain management
2. Add your custom domain
3. Update DNS records as instructed

---

## 🔧 Troubleshooting

### Build Fails?
1. Check build logs in Netlify
2. Verify locally: `npm run build`
3. Check for errors: `npm run lint`

### Blank Page?
1. Open browser console (F12)
2. Check for errors
3. Verify environment variables are set correctly

### Supabase Connection Error?
1. Double-check `VITE_SUPABASE_URL`
2. Double-check `VITE_SUPABASE_ANON_KEY`
3. Ensure Supabase project is active

### Routes Don't Work (404 on refresh)?
- ✅ Already fixed! The `netlify.toml` and `public/_redirects` files handle this

---

## 📝 Important Notes

⚠️ **Security:**
- ✅ `.env` is already in `.gitignore` - never commit it!
- ✅ Use Netlify environment variables for secrets
- ✅ HTTPS is automatic on Netlify

🔄 **Auto-Deploy:**
- Every `git push` to main will trigger a new deployment
- Takes 2-5 minutes per deployment
- You can see deployment status in Netlify dashboard

---

## 🎉 Success!

Your deployment URL: `_______________________`

Share it with your team and start planning shots! 🎬

---

**Quick Commands Reference:**

```bash
# Test build locally
npm run build && npm run preview

# Check what will be committed
git status

# Deploy changes
git add .
git commit -m "Your message"
git push origin main

# Redeploy via CLI
netlify deploy --prod
```
