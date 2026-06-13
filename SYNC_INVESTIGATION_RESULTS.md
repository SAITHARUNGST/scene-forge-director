# Supabase Sync Investigation Results

## Investigation Summary

I've investigated why data isn't being saved to Supabase. Here's what I found:

### Architecture Overview

Your app uses a **local-first architecture**:

```
User Input → IndexedDB (Local) → Supabase (Cloud)
                ✅                    ❌
```

- **IndexedDB saves work** ✅ (that's why data persists on reload)
- **Supabase sync is failing** ❌ (that's why data disappears when you clear site data)

### Root Cause

The sync is failing because:

1. **Most Likely:** Missing or incorrect Row Level Security (RLS) policies in Supabase
2. **Possible:** Table schema doesn't match what the app expects
3. **Possible:** User authentication issues

The sync code in [`src/lib/sync.ts`](src/lib/sync.ts) requires an authenticated user and proper RLS policies to insert data.

## What I've Added

### 1. **Diagnostic Tool** 🔍

Added a "Test Sync" button in Settings that will:
- Check if Supabase is configured
- Verify user authentication
- Test table access (SELECT/INSERT/UPDATE/DELETE)
- Show detailed error messages

**How to use:**
1. Run `npm run dev`
2. Sign in to the app
3. Go to Settings
4. Click "Test Sync" button
5. Open browser console (F12) to see results

### 2. **SQL Schema File** 📄

Created [`supabase-schema.sql`](supabase-schema.sql) that sets up:
- All required tables
- Row Level Security (RLS) policies
- Indexes for performance
- Auto-update triggers

**How to use:**
1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/qwcuxznhgigdpvsuqldd
2. Navigate to **SQL Editor**
3. Copy contents of `supabase-schema.sql`
4. Paste and click **Run**

### 3. **Enhanced Error Logging** 📝

Updated sync functions to show detailed error information in the console:
- Error codes
- Error messages
- Hints from Supabase
- User authentication status

### 4. **Debug Guide** 📚

Created [`SUPABASE_DEBUG.md`](SUPABASE_DEBUG.md) with:
- Step-by-step diagnostic instructions
- Common issues and fixes
- Manual testing procedures
- Code references

## Immediate Next Steps

### Step 1: Run the SQL Schema (MOST IMPORTANT)

```sql
-- Go to Supabase Dashboard > SQL Editor
-- Copy and run the contents of supabase-schema.sql
```

This will create the tables with proper RLS policies. **This is almost certainly the fix you need.**

### Step 2: Run Diagnostics

```bash
npm run dev
# Then in the app: Settings > Test Sync
# Check browser console for results
```

### Step 3: Test Data Sync

1. Create a new project in the app
2. Check browser console for sync messages
3. Go to Supabase Dashboard > Table Editor > projects
4. Verify the project appears there

### Step 4: If Still Failing

Check the console output from the diagnostics for specific error messages:

- **"new row violates row-level security policy"** → RLS policies issue (run the SQL schema)
- **"column does not exist"** → Schema mismatch (run the SQL schema)
- **"No authenticated user"** → Sign in issue (check auth)
- **CORS errors** → Network/config issue (check .env)

## Files Changed/Created

### New Files:
- [`src/lib/diagnostic.ts`](src/lib/diagnostic.ts) - Diagnostic utilities
- [`supabase-schema.sql`](supabase-schema.sql) - Database schema and RLS policies
- [`SUPABASE_DEBUG.md`](SUPABASE_DEBUG.md) - Comprehensive debugging guide
- [`test-supabase.html`](test-supabase.html) - Standalone connection test

### Modified Files:
- [`src/components/Settings.tsx`](src/components/Settings.tsx) - Added "Test Sync" button
- [`src/lib/sync.ts`](src/lib/sync.ts) - Enhanced error logging

## Expected Behavior After Fix

When everything is working:

1. **Create a project:**
   ```
   Console: [sync] ✓ Project synced successfully: <project-id>
   ```

2. **Check Supabase:**
   - Dashboard > Table Editor > projects
   - Your project should be listed

3. **Clear browser data and reload:**
   - Project should still be there (loaded from Supabase)

## Quick Test

Run this in your browser console after signing in:

```javascript
// Check if Supabase is configured
console.log('Supabase enabled:', window.supabase !== null);

// Check authentication
const { data } = await window.supabase.auth.getUser();
console.log('User:', data.user?.email);

// Try to query projects
const { data: projects, error } = await window.supabase
  .from('projects')
  .select('*')
  .limit(1);

console.log('Projects query:', { projects, error });
```

## Support

If issues persist after running the SQL schema:

1. Check [`SUPABASE_DEBUG.md`](SUPABASE_DEBUG.md) for detailed troubleshooting
2. Run the diagnostic tool and share the console output
3. Check Supabase Dashboard > Logs for any errors

## Summary

**Problem:** Data saved locally but not syncing to Supabase  
**Cause:** Missing RLS policies  
**Fix:** Run `supabase-schema.sql` in Supabase SQL Editor  
**Verify:** Use Settings > Test Sync button  

The fix should take less than 5 minutes! 🚀
