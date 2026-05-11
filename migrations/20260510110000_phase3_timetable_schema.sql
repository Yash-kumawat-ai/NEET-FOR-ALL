-- Phase 3: Adaptive Timetable Engine schema
-- Tables: study_blocks, timetable_templates

-- ================================================================
-- study_blocks
-- ================================================================
CREATE TABLE IF NOT EXISTS study_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  subject_slug TEXT NOT NULL,
  chapter_slug TEXT,
  topic_slug TEXT,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  block_type TEXT NOT NULL CHECK (block_type IN ('focus', 'break', 'revision', 'new_topic', 'mock_test')),
  difficulty SMALLINT CHECK (difficulty BETWEEN 1 AND 5),
  estimated_minutes SMALLINT NOT NULL DEFAULT 45,
  actual_minutes SMALLINT,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ================================================================
-- timetable_templates
-- ================================================================
CREATE TABLE IF NOT EXISTS timetable_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Weekly Template',
  daily_hours SMALLINT NOT NULL DEFAULT 6,
  slots JSONB NOT NULL DEFAULT '[]'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ================================================================
-- Indexes
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_study_blocks_user_id ON study_blocks(user_id);
CREATE INDEX IF NOT EXISTS idx_study_blocks_day_of_week ON study_blocks(day_of_week);
CREATE INDEX IF NOT EXISTS idx_study_blocks_completed ON study_blocks(completed);
CREATE INDEX IF NOT EXISTS idx_study_blocks_user_day ON study_blocks(user_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_templates_user_id ON timetable_templates(user_id);

-- ================================================================
-- Updated_at trigger
-- ================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_study_blocks_updated_at
  BEFORE UPDATE ON study_blocks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_timetable_templates_updated_at
  BEFORE UPDATE ON timetable_templates
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ================================================================
-- Row Level Security
-- ================================================================
ALTER TABLE study_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_templates ENABLE ROW LEVEL SECURITY;

-- study_blocks policies
CREATE POLICY "study_blocks: users can read own blocks"
  ON study_blocks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "study_blocks: users can insert own blocks"
  ON study_blocks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "study_blocks: users can update own blocks"
  ON study_blocks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "study_blocks: users can delete own blocks"
  ON study_blocks FOR DELETE
  USING (auth.uid() = user_id);

-- timetable_templates policies
CREATE POLICY "timetable_templates: users can read own templates"
  ON timetable_templates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "timetable_templates: users can insert own templates"
  ON timetable_templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "timetable_templates: users can update own templates"
  ON timetable_templates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "timetable_templates: users can delete own templates"
  ON timetable_templates FOR DELETE
  USING (auth.uid() = user_id);

-- ================================================================
-- Seed: delete existing blocks for a user (used when regenerating)
-- ================================================================
CREATE OR REPLACE FUNCTION delete_user_study_blocks(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  DELETE FROM study_blocks WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
