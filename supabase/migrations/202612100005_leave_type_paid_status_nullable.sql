-- Leave pay status is a personal setting and may remain unconfigured (NULL).
-- Safe to run repeatedly; this changes the constraint only and preserves all rows.
alter table public.leave_types alter column is_paid drop not null;
alter table public.leave_types alter column is_paid drop default;
