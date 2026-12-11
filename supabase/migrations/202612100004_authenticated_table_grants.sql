-- Required table privileges for Supabase Auth users. Row Level Security remains enabled
-- and each table's owner policy continues to restrict access to auth.uid().
grant usage on schema public to authenticated;
do $$ declare t text; begin
  foreach t in array array['profiles','user_settings','work_categories','projects','tasks','work_schedules','attendance_records','attendance_breaks','task_time_entries','leave_policies','leave_types','leave_applications','leave_balances','salary_profiles','salary_allowances','salary_deductions','overtime_rules','salary_records','salary_payments','financial_categories','allocation_rules','monthly_allocations','financial_transactions','calendar_integrations','calendar_events','notifications','audit_logs'] loop
    if to_regclass('public.' || t) is not null then
      execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
    end if;
  end loop;
end $$;
