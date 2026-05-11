-- This migration allows seeding operations by enabling INSERT permissions
-- for service role and disabling RLS during development

-- Allow service role to bypass RLS (this is automatic for service role)
-- But we need to make anon key work for seeding too in development

-- Drop existing read-only policies
DROP POLICY IF EXISTS "Allow read-only access" ON subjects;
DROP POLICY IF EXISTS "Allow read-only access" ON chapters;
DROP POLICY IF EXISTS "Allow read-only access" ON topics;
DROP POLICY IF EXISTS "Allow read-only access" ON concepts;
DROP POLICY IF EXISTS "Allow read-only access" ON chapter_weightages;
DROP POLICY IF EXISTS "Allow read-only access" ON syllabus_versions;

-- Disable RLS temporarily for seeding (will be re-enabled after seeding)
ALTER TABLE subjects DISABLE ROW LEVEL SECURITY;
ALTER TABLE chapters DISABLE ROW LEVEL SECURITY;
ALTER TABLE topics DISABLE ROW LEVEL SECURITY;
ALTER TABLE concepts DISABLE ROW LEVEL SECURITY;
ALTER TABLE chapter_weightages DISABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_versions DISABLE ROW LEVEL SECURITY;

-- After seeding is complete, re-enable RLS with appropriate policies:
-- ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Allow authenticated read access" ON subjects
--   FOR SELECT
--   USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
