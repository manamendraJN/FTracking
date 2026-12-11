alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.work_categories enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.work_schedules enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_breaks enable row level security;
alter table public.task_time_entries enable row level security;
alter table public.leave_policies enable row level security;
alter table public.leave_types enable row level security;
alter table public.leave_applications enable row level security;
alter table public.leave_balances enable row level security;
alter table public.salary_profiles enable row level security;
alter table public.salary_allowances enable row level security;
alter table public.salary_deductions enable row level security;
alter table public.overtime_rules enable row level security;
alter table public.salary_records enable row level security;
alter table public.salary_payments enable row level security;
alter table public.financial_categories enable row level security;
alter table public.allocation_rules enable row level security;
alter table public.monthly_allocations enable row level security;
alter table public.financial_transactions enable row level security;
alter table public.calendar_integrations enable row level security;
alter table public.calendar_events enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

do $$ declare t text; p text; begin
  foreach t in array array['profiles','user_settings','work_categories','projects','tasks','work_schedules','attendance_records','attendance_breaks','task_time_entries','leave_policies','leave_types','leave_applications','leave_balances','salary_profiles','salary_allowances','salary_deductions','overtime_rules','salary_records','salary_payments','financial_categories','allocation_rules','monthly_allocations','financial_transactions','calendar_integrations','calendar_events','notifications','audit_logs'] loop
    p := t || '_owner_all';
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname=p) then
      if t = 'profiles' then
        execute format('create policy %I on public.%I for all using (id = auth.uid()) with check (id = auth.uid())', p, t);
      else
        execute format('create policy %I on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', p, t);
      end if;
    end if;
  end loop;
end $$;

do $$ declare t text; begin
  foreach t in array array['profiles','user_settings','projects','tasks','work_schedules','attendance_records','salary_profiles','salary_records','calendar_events'] loop
    if not exists (select 1 from pg_trigger where tgname = t || '_set_updated_at' and not tgisinternal) then
      execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_set_updated_at', t);
    end if;
  end loop;
end $$;

