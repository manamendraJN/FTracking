-- The salary_profiles update trigger writes NEW.updated_at. Add the missing
-- column so profile edits and backup restores can update existing rows.
alter table public.salary_profiles
  add column if not exists updated_at timestamptz not null default now();
