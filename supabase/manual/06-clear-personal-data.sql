-- Remove all FTracking records for the single personal profile in this project.
-- The Supabase Auth account, database schema, profile row, and settings row are kept.
-- This intentionally stops if there is more than one profile so another user's data
-- cannot be deleted by mistake.
do $$
declare
  target_user_id uuid;
  profile_count integer;
  table_name text;
begin
  select count(*), min(id::text)::uuid
    into profile_count, target_user_id
    from public.profiles;

  if profile_count <> 1 then
    raise exception 'Cleanup stopped: expected exactly one FTracking profile, found %. No records were deleted.', profile_count;
  end if;

  foreach table_name in array array[
    'calendar_events',
    'attendance_breaks',
    'task_time_entries',
    'work_schedules',
    'salary_payments',
    'leave_applications',
    'leave_balances',
    'salary_records',
    'salary_allowances',
    'salary_deductions',
    'overtime_rules',
    'salary_profiles',
    'financial_transactions',
    'monthly_allocations',
    'allocation_rules',
    'attendance_records',
    'tasks',
    'projects',
    'leave_types',
    'leave_policies',
    'calendar_integrations',
    'financial_categories',
    'work_categories',
    'notifications',
    'audit_logs'
  ] loop
    if to_regclass('public.' || table_name) is not null then
      execute format('delete from public.%I where user_id = $1', table_name)
        using target_user_id;
    end if;
  end loop;

  update public.profiles
    set display_name = null,
        timezone = 'Asia/Colombo',
        currency = 'LKR',
        updated_at = now()
    where id = target_user_id;

  insert into public.user_settings (user_id, preferences)
    values (target_user_id, '{}'::jsonb)
    on conflict (user_id) do update
      set preferences = '{}'::jsonb,
          updated_at = now();

  raise notice 'FTracking data cleared for the single profile. Login and database setup were kept.';
end $$;
