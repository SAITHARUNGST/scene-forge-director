-- ══════════════════════════════════════════════════════════════════════════════
-- Scene Forge Director — Supabase Schema
-- ══════════════════════════════════════════════════════════════════════════════

-- ── Enable UUID extension ─────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Projects table ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  script TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Index for fast user lookups
CREATE INDEX IF NOT EXISTS projects_user_id_idx ON projects(user_id);
CREATE INDEX IF NOT EXISTS projects_created_at_idx ON projects(created_at DESC);

-- ── Scenes table ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  scene_number TEXT NOT NULL,
  heading TEXT NOT NULL,
  description TEXT,
  location TEXT,
  time_of_day TEXT,
  page_count NUMERIC,
  estimated_duration INTEGER,
  status TEXT DEFAULT 'not_started',
  notes TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS scenes_project_id_idx ON scenes(project_id);
CREATE INDEX IF NOT EXISTS scenes_user_id_idx ON scenes(user_id);

-- ── Shots table ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID REFERENCES scenes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  shot_number TEXT NOT NULL,
  type TEXT,
  description TEXT,
  camera_angle TEXT,
  camera_movement TEXT,
  lens TEXT,
  frame_rate INTEGER,
  duration INTEGER,
  notes TEXT,
  image_url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS shots_scene_id_idx ON shots(scene_id);
CREATE INDEX IF NOT EXISTS shots_user_id_idx ON shots(user_id);

-- ── Call Sheets table ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS call_sheets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  day_number INTEGER,
  general_call_time TIME,
  shooting_call_time TIME,
  estimated_wrap TIME,
  location TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS call_sheets_project_id_idx ON call_sheets(project_id);
CREATE INDEX IF NOT EXISTS call_sheets_user_id_idx ON call_sheets(user_id);
CREATE INDEX IF NOT EXISTS call_sheets_date_idx ON call_sheets(date DESC);

-- ── Budget Categories table ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  planned_amount NUMERIC DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS budget_categories_project_id_idx ON budget_categories(project_id);

-- ── Budget Expenses table ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budget_expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES budget_categories(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  vendor TEXT,
  payment_method TEXT,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS budget_expenses_category_id_idx ON budget_expenses(category_id);

-- ── Shot Compositions table ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shot_compositions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shot_id UUID REFERENCES shots(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT,
  data JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS shot_compositions_shot_id_idx ON shot_compositions(shot_id);

-- ══════════════════════════════════════════════════════════════════════════════
-- Row Level Security (RLS) Policies
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE shots ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE shot_compositions ENABLE ROW LEVEL SECURITY;

-- ── Projects policies ─────────────────────────────────────────────────────────
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- ── Scenes policies ───────────────────────────────────────────────────────────
CREATE POLICY "Users can view own scenes"
  ON scenes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own scenes"
  ON scenes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scenes"
  ON scenes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own scenes"
  ON scenes FOR DELETE
  USING (auth.uid() = user_id);

-- ── Shots policies ────────────────────────────────────────────────────────────
CREATE POLICY "Users can view own shots"
  ON shots FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own shots"
  ON shots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shots"
  ON shots FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own shots"
  ON shots FOR DELETE
  USING (auth.uid() = user_id);

-- ── Call Sheets policies ──────────────────────────────────────────────────────
CREATE POLICY "Users can view own call_sheets"
  ON call_sheets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own call_sheets"
  ON call_sheets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own call_sheets"
  ON call_sheets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own call_sheets"
  ON call_sheets FOR DELETE
  USING (auth.uid() = user_id);

-- ── Budget Categories policies ────────────────────────────────────────────────
CREATE POLICY "Users can view own budget_categories"
  ON budget_categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own budget_categories"
  ON budget_categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budget_categories"
  ON budget_categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own budget_categories"
  ON budget_categories FOR DELETE
  USING (auth.uid() = user_id);

-- ── Budget Expenses policies ──────────────────────────────────────────────────
CREATE POLICY "Users can view own budget_expenses"
  ON budget_expenses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own budget_expenses"
  ON budget_expenses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budget_expenses"
  ON budget_expenses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own budget_expenses"
  ON budget_expenses FOR DELETE
  USING (auth.uid() = user_id);

-- ── Shot Compositions policies ────────────────────────────────────────────────
CREATE POLICY "Users can view own shot_compositions"
  ON shot_compositions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own shot_compositions"
  ON shot_compositions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shot_compositions"
  ON shot_compositions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own shot_compositions"
  ON shot_compositions FOR DELETE
  USING (auth.uid() = user_id);

-- ══════════════════════════════════════════════════════════════════════════════
-- Triggers for updated_at
-- ══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenes_updated_at BEFORE UPDATE ON scenes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shots_updated_at BEFORE UPDATE ON shots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_call_sheets_updated_at BEFORE UPDATE ON call_sheets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budget_categories_updated_at BEFORE UPDATE ON budget_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budget_expenses_updated_at BEFORE UPDATE ON budget_expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shot_compositions_updated_at BEFORE UPDATE ON shot_compositions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
