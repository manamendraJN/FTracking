-- A missed checkout from an earlier date must not prevent today's check-in.
drop index if exists public.attendance_one_open_session_per_user;
create unique index if not exists attendance_one_open_session_per_day
  on public.attendance_records(user_id, work_date)
  where checked_out_at is null;
