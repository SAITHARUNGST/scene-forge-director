# Supabase Sync Debugging Guide

## Problem Summary

Data is being saved to **IndexedDB** (local browser storage) but **NOT syncing to Supabase** database.

**Symptoms:**
- ✅ Data persists on page reload (stored in IndexedDB)
- ❌ Data disappears when clearing site data (IndexedDB cleared)
- ❌ No data appears in Supabase tables

## Root Cause Analysis

The app uses a **local-first architecture**:
1. All data operations go through IndexedDB first
2. After successful local save, data is synced to Supabase
3. Sync happens in the background (fire-and-forget)

The sync is failing silently. Most likely causes:

### 1. **Row Level Security (RLS) Policies** ⚠️ MOST LIKELY
Supabase tables have RLS enabled but policies may be missing or incorrect. Without proper policies, authenticated users cannot insert/update data.

### 2. Missing or Incorrect Table Schema
Table columns may not match what the app is trying to insert.

### 3. User Not Authenticated
Sync functions check for authenticated user before syncing:
```typescript
const { data: userData, error: userError } = await supabase.auth.getUser();
if (userError || !userData.user) {
  console.warn("[sync] No authenticated user - skipping cloud sync");
  return;
}
```

## Diagnostic Steps

### Step 1: Run Built-in Diagnostics

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open the app in your browser and sign in

3. Go to **Settings** page

4. Click the **"Test Sync"** button in the cloud status banner

5. Open browser console (F12) and check the diagnostic output

The diagnostics will test:
- Supabase connection
- User authentication status
- Table access (SELECT/INSERT) for each table
- Specific error messages and codes

### Step 2: Check Supabase Dashboard

1. Go to your Supabase project: https://qwcuxznhgigdpvsuqldd.supabase.co

2. Navigate to **Table Editor**

3. Check if the following tables exist:
   - `projects`
   - `scenes`
   - `shots`
   - `budget_categories`
   - `budget_expenses`
   - `call_sheets`

4. Navigate to **Authentication > Users** and verify you have a user account

### Step 3: Set Up Database Schema and RLS Policies

Run the SQL script to create/update tables and policies:

1. Go to **SQL Editor** in Supabase Dashboard

2. Open `supabase-schema.sql` from this project

3. Copy the entire contents

4. Paste into the SQL Editor and click **Run**

This will:
- Create all required tables
- Add indexes for performance
- Enable Row Level Security (RLS)
- Create policies allowing users to manage their own data
- Set up automatic `updated_at` triggers

### Step 4: Verify RLS Policies

After running the schema:

1. Go to **Table Editor** in Supabase

2. Click on the `projects` table

3. Click **"View Policies"** at the top

4. You should see 4 policies:
   - "Users can view their own projects" (SELECT)
   - "Users can insert their own projects" (INSERT)
   - "Users can update their own projects" (UPDATE)
   - "Users can delete their own projects" (DELETE)

5. Repeat for all other tables

### Step 5: Test Manual Insert

Test if you can insert data manually:

1. Go to **SQL Editor**

2. Run this query (replace `YOUR_USER_ID` with your actual user ID from Auth > Users):

```sql
INSERT INTO projects (id, user_id, name, description, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'YOUR_USER_ID',
  'Test Project',
  'This is a test',
  NOW(),
  NOW()
);
```

3. If this fails, RLS policies are the issue
4. If it succeeds, check the sync code

### Step 6: Monitor Sync in Real-Time

1. Open browser console (F12)

2. Look for messages starting with `[sync]`:
   - `[sync] Supabase not enabled` → Check .env file
   - `[sync] No authenticated user` → Sign in
   - `[sync] Failed to sync project` → Check the error details

3. Look for network requests to Supabase:
   - Open Network tab in DevTools
   - Filter by "supabase"
   - Check for failed requests (red)
   - Click on failed requests to see error details

## Common Issues and Fixes

### Issue 1: No RLS Policies

**Symptom:** Diagnostic shows "new row violates row-level security policy"

**Fix:** Run `supabase-schema.sql` in SQL Editor

### Issue 2: Missing Table Columns

**Symptom:** Diagnostic shows "column does not exist"

**Fix:** 
1. Compare table schema in Supabase with `supabase-schema.sql`
2. Run the schema script to add missing columns

### Issue 3: User Not Authenticated

**Symptom:** Console shows "[sync] No authenticated user"

**Fix:**
1. Make sure you're signed in
2. Check if session is valid: Run in console:
   ```javascript
   await supabase.auth.getUser()
   ```

### Issue 4: Wrong User ID in Data

**Symptom:** Sync fails with RLS policy violation even though user is authenticated

**Fix:**
1. Check that `user_id` field matches authenticated user's ID
2. Sync functions should automatically set `user_id` from `auth.uid()`

### Issue 5: CORS or Network Issues

**Symptom:** Network requests fail with CORS errors

**Fix:**
1. Check Supabase URL is correct in `.env`
2. Verify anon key is correct
3. Check if Supabase project is paused/suspended

## Environment Variables

Verify your `.env` file has:

```env
VITE_SUPABASE_URL=https://qwcuxznhgigdpvsuqldd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

After changing `.env`, restart the dev server:
```bash
npm run dev
```

## Code Reference

**Database Layer:** [`src/lib/db.ts`](src/lib/db.ts)
- All IndexedDB operations
- Calls sync functions after local saves

**Sync Layer:** [`src/lib/sync.ts`](src/lib/sync.ts)
- Syncs local data to Supabase
- Handles user authentication check
- Maps local field names to database columns

**Supabase Client:** [`src/lib/supabase.ts`](src/lib/supabase.ts)
- Creates Supabase client
- Checks if Supabase is enabled

**Diagnostics:** [`src/lib/diagnostic.ts`](src/lib/diagnostic.ts)
- Tests Supabase connection and permissions
- Available via Settings > Test Sync button

## Manual Sync Function

If you want to manually trigger a sync for testing:

```javascript
// Open browser console and run:
import { syncProjectToCloud } from './src/lib/sync.ts';
import { getProjectById } from './src/lib/db.ts';

// Get a project from IndexedDB
const project = await getProjectById('YOUR_PROJECT_ID');

// Try to sync it
await syncProjectToCloud(project);
```

Check console for any error messages.

## Next Steps

1. ✅ Run the diagnostics tool (Settings > Test Sync)
2. ✅ Run `supabase-schema.sql` to set up RLS policies
3. ✅ Create a test project in the app
4. ✅ Check if it appears in Supabase Table Editor > projects
5. If still failing, check browser console for specific error messages

## Success Criteria

When sync is working correctly:
1. Create a project in the app
2. See `[sync] ✓ Project synced successfully` in console
3. See the project in Supabase Table Editor > projects
4. Clear browser data and reload
5. Project should still be there (loaded from Supabase)
