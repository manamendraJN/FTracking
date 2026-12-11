create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,display_name) values(new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict(id) do nothing;
  insert into public.user_settings(user_id) values(new.id) on conflict(user_id) do nothing;
  insert into public.work_categories(user_id,name,description,color) values
    (new.id,'Office Work','Core office responsibilities','#4b8a68'),
    (new.id,'Day-to-Day Work','Regular daily work','#7395b5'),
    (new.id,'Business Work','Business operations','#c49a4e'),
    (new.id,'Personal Projects','Independent projects','#8273a8'),
    (new.id,'Client Work','Client deliverables','#5b91a1'),
    (new.id,'Meetings','Meetings and calls','#c17f71'),
    (new.id,'Administrative Work','Administration and coordination','#829087'),
    (new.id,'Learning and Professional Development','Learning and development','#8d83b3'),
    (new.id,'Other','Other work','#969f9a') on conflict(user_id,name) do nothing;
  insert into public.leave_types(user_id,name,is_paid,annual_entitlement,accrual_method,settings) values
    (new.id,'Annual Leave',null,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":false}'::jsonb),
    (new.id,'Casual Leave',null,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":false}'::jsonb),
    (new.id,'Medical Leave',null,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":false}'::jsonb),
    (new.id,'No-Pay Leave',false,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":false}'::jsonb),
    (new.id,'Half-Day Leave',null,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":true}'::jsonb),
    (new.id,'Other Custom Leave',null,null,'none','{"count_weekends":null,"count_public_holidays":null,"public_holidays":[],"half_day_allowed":false}'::jsonb)
    on conflict(user_id,name) do nothing;
  return new;
end; $$;
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'on_auth_user_created' and not tgisinternal) then
    create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
  end if;
end $$;

insert into public.work_categories(user_id,name,description,color)
select u.id, c.name, c.description, c.color from auth.users u
cross join (values
 ('Office Work','Core office responsibilities','#4b8a68'),('Day-to-Day Work','Regular daily work','#7395b5'),
 ('Business Work','Business operations','#c49a4e'),('Personal Projects','Independent projects','#8273a8'),
 ('Client Work','Client deliverables','#5b91a1'),('Meetings','Meetings and calls','#c17f71'),
 ('Administrative Work','Administration and coordination','#829087'),('Learning and Professional Development','Learning and development','#8d83b3'),('Other','Other work','#969f9a')
) as c(name,description,color) on conflict(user_id,name) do nothing;

insert into public.leave_types(user_id,name,is_paid,annual_entitlement,accrual_method,settings)
select u.id, names.name, names.is_paid, null, 'none', jsonb_build_object('count_weekends',null,'count_public_holidays',null,'public_holidays','[]'::jsonb,'half_day_allowed',names.half_day_allowed)
from auth.users u cross join (values
 ('Annual Leave',null::boolean,false),('Casual Leave',null::boolean,false),('Medical Leave',null::boolean,false),
 ('No-Pay Leave',false,false),('Half-Day Leave',null::boolean,true),('Other Custom Leave',null::boolean,false)
) as names(name,is_paid,half_day_allowed)
on conflict(user_id,name) do nothing;

create index if not exists tasks_user_status_due_idx on public.tasks(user_id,status,due_date);
create index if not exists schedules_user_start_idx on public.work_schedules(user_id,starts_at);
create index if not exists time_entries_user_date_idx on public.task_time_entries(user_id,entry_date desc);
create index if not exists salary_records_user_period_idx on public.salary_records(user_id,period_start desc);
create index if not exists transactions_user_date_idx on public.financial_transactions(user_id,occurred_at desc);

-- Table privileges allow authenticated clients to reach RLS policies; RLS still scopes rows to auth.uid().
grant usage on schema public to authenticated;
do $$ declare t text; begin
  foreach t in array array['profiles','user_settings','work_categories','projects','tasks','work_schedules','attendance_records','attendance_breaks','task_time_entries','leave_policies','leave_types','leave_applications','leave_balances','salary_profiles','salary_allowances','salary_deductions','overtime_rules','salary_records','salary_payments','financial_categories','allocation_rules','monthly_allocations','financial_transactions','calendar_integrations','calendar_events','notifications','audit_logs'] loop
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
  end loop;
end $$;
