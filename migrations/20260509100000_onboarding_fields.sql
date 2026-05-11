-- Add onboarding fields to profiles table
alter table public.profiles
add column if not exists target_exam text,
add column if not exists daily_study_hours integer,
add column if not exists focus_subjects text[] default array[]::text[],
add column if not exists updated_at timestamptz;

-- Create index for faster onboarding checks
create index if not exists idx_profiles_onboarding_complete on public.profiles(onboarding_complete) where onboarding_complete = false;