-- SceneForge Director - Supabase Schema and RLS Policies
-- Run this in your Supabase SQL Editor to set up tables and permissions

-- ============================================================================
-- TABLES
-- ============================================================================

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  script TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scenes table
CREATE TABLE IF NOT EXISTS scenes (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  scene_number TEXT NOT NULL,
  heading TEXT NOT NULL,
  description TEXT,
  location TEXT,
  time_of_day TEXT,
  page_count NUMERIC,
  estimated_duration TEXT,
  status TEXT DEFAULT 'not_started',
  notes TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shots table
CREATE TABLE IF NOT EXISTS shots (
  id UUID PRIMARY KEY,
  scene_id UUID REFERENCES scenes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  shot_number TEXT NOT NULL,
  type TEXT,
  description TEXT,
  camera_angle TEXT,
  camera_movement TEXT,
  lens TEXT,
  frame_rate TEXT,
  duration TEXT,
  notes TEXT,
  image_url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budget Categories table
CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  planned_amount NUMERIC NOT NULL DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budget Expenses table
CREATE TABLE IF NOT EXISTS budget_expenses (
  id UUID PRIMARY KEY,
  category_id UUID REFERENCES budget_categories(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  vendor TEXT,
  payment_method TEXT,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Call Sheets table
CREATE TABLE IF NOT EXISTS call_sheets (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  day_number INTEGER NOT NULL,
  general_call_time TEXT NOT NULL,
  shooting_call_time TEXT NOT NULL,
  estimated_wrap TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES for performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_scenes_project_id ON scenes(project_id);
CREATE INDEX IF NOT EXISTS idx_scenes_user_id ON scenes(user_id);
CREATE INDEX IF NOT EXISTS idx_shots_scene_id ON shots(scene_id);
CREATE INDEX IF NOT EXISTS idx_shots_user_id ON shots(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_project_id ON budget_categories(project_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_user_id ON budget_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_expenses_category_id ON budget_expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_budget_expenses_user_id ON budget_expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_call_sheets_project_id ON call_sheets(project_id);
CREATE INDEX IF NOT EXISTS idx_call_sheets_user_id ON call_sheets(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE shots ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_sheets ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
DROP POLICY IF EXISTS "Users can view their own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert their own projects" ON projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;

DROP POLICY IF EXISTS "Users can view their own scenes" ON scenes;
DROP POLICY IF EXISTS "Users can insert their own scenes" ON scenes;
DROP POLICY IF EXISTS "Users can update their own scenes" ON scenes;
DROP POLICY IF EXISTS "Users can delete their own scenes" ON scenes;

DROP POLICY IF EXISTS "Users can view their own shots" ON shots;
DROP POLICY IF EXISTS "Users can insert their own shots" ON shots;
DROP POLICY IF EXISTS "Users can update their own shots" ON shots;
DROP POLICY IF EXISTS "Users can delete their own shots" ON shots;

DROP POLICY IF EXISTS "Users can view their own budget categories" ON budget_categories;
DROP POLICY IF EXISTS "Users can insert their own budget categories" ON budget_categories;
DROP POLICY IF EXISTS "Users can update their own budget categories" ON budget_categories;
DROP POLICY IF EXISTS "Users can delete their own budget categories" ON budget_categories;

DROP POLICY IF EXISTS "Users can view their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can insert their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can update their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can delete their own budget expenses" ON budget_expenses;

DROP POLICY IF EXISTS "Users can view their own call sheets" ON call_sheets;
DROP POLICY IF EXISTS "Users can insert their own call sheets" ON call_sheets;
DROP POLICY IF EXISTS "Users can update their own call sheets" ON call_sheets;
DROP POLICY IF EXISTS "Users can delete their own call sheets" ON call_sheets;

-- Projects policies
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Scenes policies
CREATE POLICY "Users can view their own scenes"
  ON scenes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scenes"
  ON scenes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scenes"
  ON scenes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scenes"
  ON scenes FOR DELETE
  USING (auth.uid() = user_id);

-- Shots policies
CREATE POLICY "Users can view their own shots"
  ON shots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own shots"
  ON shots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own shots"
  ON shots FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own shots"
  ON shots FOR DELETE
  USING (auth.uid() = user_id);

-- Budget Categories policies
CREATE POLICY "Users can view their own budget categories"
  ON budget_categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget categories"
  ON budget_categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget categories"
  ON budget_categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget categories"
  ON budget_categories FOR DELETE
  USING (auth.uid() = user_id);

-- Budget Expenses policies
CREATE POLICY "Users can view their own budget expenses"
  ON budget_expenses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budget expenses"
  ON budget_expenses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget expenses"
  ON budget_expenses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budget expenses"
  ON budget_expenses FOR DELETE
  USING (auth.uid() = user_id);

-- Call Sheets policies
CREATE POLICY "Users can view their own call sheets"
  ON call_sheets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own call sheets"
  ON call_sheets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own call sheets"
  ON call_sheets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own call sheets"
  ON call_sheets FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_scenes_updated_at ON scenes;
CREATE TRIGGER update_scenes_updated_at
  BEFORE UPDATE ON scenes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_shots_updated_at ON shots;
CREATE TRIGGER update_shots_updated_at
  BEFORE UPDATE ON shots
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_budget_categories_updated_at ON budget_categories;
CREATE TRIGGER update_budget_categories_updated_at
  BEFORE UPDATE ON budget_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_budget_expenses_updated_at ON budget_expenses;
CREATE TRIGGER update_budget_expenses_updated_at
  BEFORE UPDATE ON budget_expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_call_sheets_updated_at ON call_sheets;
CREATE TRIGGER update_call_sheets_updated_at
  BEFORE UPDATE ON call_sheets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
