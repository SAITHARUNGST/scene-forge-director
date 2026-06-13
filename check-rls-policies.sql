-- Run this in Supabase SQL Editor to check if RLS policies exist

-- Check which tables have RLS enabled
SELECT
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('projects', 'scenes', 'shots', 'budget_categories', 'budget_expenses', 'call_sheets')
ORDER BY tablename;

-- Check policies for each table
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('projects', 'scenes', 'shots', 'budget_categories', 'budget_expenses', 'call_sheets')
ORDER BY tablename, policyname;
