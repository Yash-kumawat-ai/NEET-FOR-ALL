-- Phase 1: Real NEET Syllabus Schema - Normalized Production Infrastructure
-- This migration extends and enriches the base syllabus tables with:
-- - Historical weightage tracking (chapter_weightages)
-- - Advanced chapter metadata (importance_band, study_type, pyq_frequency)
-- - Syllabus versioning
-- - Performance indexes
-- - Convenient views for syllabus traversal
-- 1. EXTEND SUBJECTS TABLE with production fields
ALTER TABLE IF EXISTS public.subjects
ADD COLUMN IF NOT EXISTS total_weightage numeric(5,2) default 0 check (total_weightage >= 0 AND total_weightage <= 100),
ADD COLUMN IF NOT EXISTS total_chapters int default 0,
ADD COLUMN IF NOT EXISTS total_topics int default 0,
ADD COLUMN IF NOT EXISTS study_type text default 'mixed' check (study_type IN ('memory', 'conceptual', 'formula-intensive', 'problem-solving', 'analytical', 'mixed'));
-- 2. EXTEND CHAPTERS TABLE with advanced metadata
ALTER TABLE IF EXISTS public.chapters
ADD COLUMN IF NOT EXISTS importance_score int default 50 check (importance_score >= 0 AND importance_score <= 100),
ADD COLUMN IF NOT EXISTS importance_band text default 'medium' check (importance_band IN ('critical', 'high', 'medium', 'low')),
ADD COLUMN IF NOT EXISTS study_type text default 'conceptual' check (study_type IN ('memory', 'conceptual', 'formula-intensive', 'problem-solving', 'analytical', 'mixed')),
ADD COLUMN IF NOT EXISTS pyq_frequency int default 0 check (pyq_frequency >= 0),
ADD COLUMN IF NOT EXISTS estimated_questions int default 0,
ADD COLUMN IF NOT EXISTS priority_score int default 50 check (priority_score >= 0 AND priority_score <= 100),
ADD COLUMN IF NOT EXISTS ncert_references text[] default '{}'::text[];
-- 3. EXTEND TOPICS TABLE with advanced metadata
ALTER TABLE IF EXISTS public.topics
ADD COLUMN IF NOT EXISTS study_type text default 'conceptual' check (study_type IN ('memory', 'conceptual', 'formula-intensive', 'problem-solving', 'analytical', 'mixed')),
ADD COLUMN IF NOT EXISTS pyq_frequency int default 0 check (pyq_frequency >= 0),
ADD COLUMN IF NOT EXISTS topic_weightage numeric(4,2) default 0 check (topic_weightage >= 0);
-- 4. CREATE CHAPTER_WEIGHTAGES TABLE - Historical tracking for NEET weightage analysis
CREATE TABLE IF NOT EXISTS public.chapter_weightages (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  exam_year int not null check (exam_year >= 2015 AND exam_year <= 2030),
  weightage numeric(4,2) not null check (weightage >= 0 AND weightage <= 100),
  questions_asked int not null default 0 check (questions_asked >= 0),
  avg_difficulty numeric(2,1) default 3.0 check (avg_difficulty >= 1 AND avg_difficulty <= 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chapter_id, exam_year)
);
CREATE INDEX IF NOT EXISTS idx_chapter_weightages_chapter ON public.chapter_weightages(chapter_id, exam_year);
CREATE INDEX IF NOT EXISTS idx_chapter_weightages_year ON public.chapter_weightages(exam_year);
-- 5. CREATE SYLLABUS_VERSIONS TABLE - Version control for syllabus updates
CREATE TABLE IF NOT EXISTS public.syllabus_versions (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  name text not null,
  description text,
  subjects_count int default 0 check (subjects_count >= 0),
  chapters_count int default 0 check (chapters_count >= 0),
  topics_count int default 0 check (topics_count >= 0),
  concepts_count int default 0 check (concepts_count >= 0),
  is_active boolean default false,
  released_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS idx_syllabus_versions_active ON public.syllabus_versions(is_active);
CREATE INDEX IF NOT EXISTS idx_syllabus_versions_version ON public.syllabus_versions(version);
-- 6. CREATE SYLLABUS_TREE VIEW - Convenient denormalized view for tree traversal
CREATE OR REPLACE VIEW public.syllabus_tree AS
SELECT
  s.id as subject_id,
  s.slug as subject_slug,
  s.name as subject_name,
  s.color as subject_color,
  s.icon as subject_icon,
  s.total_weightage as subject_weightage,
  c.id as chapter_id,
  c.slug as chapter_slug,
  c.name as chapter_name,
  c.class_level,
  c.neet_weightage as chapter_weightage,
  c.importance_score,
  c.importance_band,
  c.study_type as chapter_study_type,
  c.pyq_frequency as chapter_pyq_frequency,
  c.priority_score,
  t.id as topic_id,
  t.slug as topic_slug,
  t.name as topic_name,
  t.estimated_minutes as topic_duration,
  t.difficulty as topic_difficulty,
  t.neet_weightage as topic_weightage,
  t.study_type as topic_study_type,
  t.pyq_frequency as topic_pyq_frequency,
  con.id as concept_id,
  con.slug as concept_slug,
  con.name as concept_name,
  con.description as concept_description,
  con.formula,
  s.position as subject_position,
  c.position as chapter_position,
  t.position as topic_position,
  con.position as concept_position,
  s.created_at as subject_created_at,
  c.created_at as chapter_created_at,
  t.created_at as topic_created_at,
  con.created_at as concept_created_at
FROM public.subjects s
LEFT JOIN public.chapters c ON c.subject_id = s.id
LEFT JOIN public.topics t ON t.chapter_id = c.id
LEFT JOIN public.concepts con ON con.topic_id = t.id
ORDER BY s.position, c.position, t.position, con.position;
-- 7. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_chapters_importance_score ON public.chapters(importance_score DESC, importance_band);
CREATE INDEX IF NOT EXISTS idx_chapters_study_type ON public.chapters(study_type);
CREATE INDEX IF NOT EXISTS idx_chapters_pyq_frequency ON public.chapters(pyq_frequency DESC);
CREATE INDEX IF NOT EXISTS idx_topics_difficulty ON public.topics(difficulty);
CREATE INDEX IF NOT EXISTS idx_topics_study_type ON public.topics(study_type);
CREATE INDEX IF NOT EXISTS idx_concepts_topic_id ON public.concepts(topic_id);
-- 8. ROW LEVEL SECURITY - Allow public read, restrict writes to authenticated admin
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapter_weightages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syllabus_versions ENABLE ROW LEVEL SECURITY;
-- Public read access to syllabus (all authenticated users)
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.subjects;
CREATE POLICY "Enable read access for all authenticated users" ON public.subjects
FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.chapters;
CREATE POLICY "Enable read access for all authenticated users" ON public.chapters
FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.topics;
CREATE POLICY "Enable read access for all authenticated users" ON public.topics
FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.concepts;
CREATE POLICY "Enable read access for all authenticated users" ON public.concepts
FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.chapter_weightages;
CREATE POLICY "Enable read access for all authenticated users" ON public.chapter_weightages
FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable read access for all authenticated users" ON public.syllabus_versions;
CREATE POLICY "Enable read access for all authenticated users" ON public.syllabus_versions
FOR SELECT USING (true);
-- Admin-only write access (restrict to future admin role)
-- TODO: Implement admin role check in RLS policies
COMMENT ON TABLE public.subjects IS 'Physics, Chemistry, Biology - NEET syllabus subjects with weights and metadata';
COMMENT ON TABLE public.chapters IS 'Chapters within subjects with importance bands, study types, and PYQ frequency';
COMMENT ON TABLE public.topics IS 'Topics within chapters with difficulty, weightage, and study indicators';
COMMENT ON TABLE public.concepts IS 'Concept leaf nodes with formulas and descriptions';
COMMENT ON TABLE public.chapter_weightages IS 'Historical NEET weightage data per chapter per exam year';
COMMENT ON TABLE public.syllabus_versions IS 'Versioning for syllabus updates and rollbacks';
COMMENT ON VIEW public.syllabus_tree IS 'Denormalized tree view for convenient syllabus traversal from subject to concept';
