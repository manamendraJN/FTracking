create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'Asia/Colombo',
  currency char(3) not null default 'LKR',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.work_categories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, description text, color text not null default '#4b8a68', is_active boolean not null default true,
  created_at timestamptz not null default now(), unique(user_id,name), unique(id,user_id)
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid, name text not null, description text, start_date date, target_date date,
  status text not null default 'active' check(status in ('active','on_hold','completed','cancelled')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id),
  foreign key(category_id,user_id) references public.work_categories(id,user_id) on delete set null (category_id)
);
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid, category_id uuid, title text not null, description text,
  status text not null default 'todo' check(status in ('todo','in_progress','on_hold','completed','cancelled')),
  priority text not null default 'medium' check(priority in ('low','medium','high','urgent')),
  start_date date, due_date date, estimated_minutes integer check(estimated_minutes is null or estimated_minutes >= 0),
  completed_at timestamptz, tags text[] not null default '{}', notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id),
  foreign key(project_id,user_id) references public.projects(id,user_id) on delete set null (project_id),
  foreign key(category_id,user_id) references public.work_categories(id,user_id) on delete set null (category_id)
);
create table if not exists public.work_schedules (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid, task_id uuid, project_id uuid, title text not null, description text,
  starts_at timestamptz not null, ends_at timestamptz not null check(ends_at > starts_at),
  status text not null default 'planned' check(status in ('planned','in_progress','completed','postponed','cancelled')),
  priority text not null default 'medium', location text, reminder_minutes integer, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id),
  foreign key(category_id,user_id) references public.work_categories(id,user_id) on delete set null (category_id),
  foreign key(task_id,user_id) references public.tasks(id,user_id) on delete set null (task_id),
  foreign key(project_id,user_id) references public.projects(id,user_id) on delete set null (project_id)
);
create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  work_date date not null, checked_in_at timestamptz not null, checked_out_at timestamptz,
  status text not null default 'currently_working' check(status in ('currently_working','completed','incomplete','on_leave','holiday','absent')),
  source text not null default 'clock' check(source in ('clock','manual','import')), notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check(checked_out_at is null or checked_out_at >= checked_in_at), unique(id,user_id)
);
create unique index if not exists attendance_one_open_session_per_user on public.attendance_records(user_id) where checked_out_at is null;
create index if not exists attendance_user_date_idx on public.attendance_records(user_id,work_date desc);
create table if not exists public.attendance_breaks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  attendance_id uuid not null, started_at timestamptz not null, ended_at timestamptz,
  foreign key(attendance_id,user_id) references public.attendance_records(id,user_id) on delete cascade
);
create table if not exists public.task_time_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid, project_id uuid, started_at timestamptz, ended_at timestamptz,
  duration_minutes integer not null check(duration_minutes >= 0), description text, entry_date date not null default current_date,
  created_at timestamptz not null default now(),
  foreign key(task_id,user_id) references public.tasks(id,user_id) on delete set null (task_id),
  foreign key(project_id,user_id) references public.projects(id,user_id) on delete set null (project_id)
);
create unique index if not exists one_running_timer_per_user on public.task_time_entries(user_id) where started_at is not null and ended_at is null;

create table if not exists public.leave_policies (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, rules jsonb not null default '{}'::jsonb, effective_from date not null, effective_to date,
  created_at timestamptz not null default now(), unique(id,user_id)
);
create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  policy_id uuid, name text not null, description text, is_paid boolean,
  annual_entitlement numeric(7,2), accrual_method text not null default 'annual', settings jsonb not null default '{}'::jsonb,
  is_active boolean not null default true, created_at timestamptz not null default now(), unique(id,user_id),
  foreign key(policy_id,user_id) references public.leave_policies(id,user_id) on delete set null (policy_id)
);
create unique index if not exists leave_types_user_name_idx on public.leave_types(user_id,name);
create table if not exists public.leave_applications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  leave_type_id uuid not null, start_date date not null, end_date date not null check(end_date >= start_date),
  day_fraction numeric(3,1) not null default 1 check(day_fraction in (0.5,1)), requested_days numeric(7,2) not null,
  reason text, status text not null default 'pending' check(status in ('draft','pending','approved','rejected','cancelled')),
  applied_at timestamptz not null default now(), decided_at timestamptz, notes text, policy_snapshot jsonb,
  foreign key(leave_type_id,user_id) references public.leave_types(id,user_id)
);
create table if not exists public.leave_balances (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  leave_type_id uuid not null, period_start date not null, entitlement numeric(7,2) not null default 0,
  accrued numeric(7,2) not null default 0, used numeric(7,2) not null default 0, pending numeric(7,2) not null default 0,
  carried_forward numeric(7,2) not null default 0, expired numeric(7,2) not null default 0,
  unique(user_id,leave_type_id,period_start), foreign key(leave_type_id,user_id) references public.leave_types(id,user_id)
);

create table if not exists public.salary_profiles (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Primary salary', method text not null check(method in ('monthly','hourly')),
  payment_frequency text not null default 'monthly', currency char(3) not null default 'LKR',
  base_amount numeric(14,2) not null check(base_amount >= 0), working_days_per_month numeric(5,2), standard_hours numeric(5,2),
  effective_from date not null, effective_to date, settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id)
);
create table if not exists public.salary_allowances (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  salary_profile_id uuid not null, name text not null, amount numeric(14,2) not null default 0,
  frequency text not null default 'monthly', is_taxable boolean not null default true, effective_from date not null, effective_to date,
  foreign key(salary_profile_id,user_id) references public.salary_profiles(id,user_id) on delete cascade
);
create table if not exists public.salary_deductions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  salary_profile_id uuid not null, name text not null, method text not null default 'fixed', amount numeric(14,2) not null default 0,
  effective_from date not null, effective_to date, settings jsonb not null default '{}'::jsonb,
  foreign key(salary_profile_id,user_id) references public.salary_profiles(id,user_id) on delete cascade
);
create table if not exists public.overtime_rules (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  salary_profile_id uuid not null, multiplier numeric(6,3) not null default 1, threshold_minutes integer not null default 0,
  effective_from date not null, effective_to date, settings jsonb not null default '{}'::jsonb,
  foreign key(salary_profile_id,user_id) references public.salary_profiles(id,user_id) on delete cascade
);
create table if not exists public.salary_records (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  salary_profile_id uuid, period_start date not null, period_end date not null, currency char(3) not null default 'LKR',
  basic_amount numeric(14,2) not null default 0, allowances_amount numeric(14,2) not null default 0,
  overtime_amount numeric(14,2) not null default 0, deductions_amount numeric(14,2) not null default 0,
  gross_amount numeric(14,2) not null default 0, net_amount numeric(14,2) not null default 0,
  calculation_snapshot jsonb not null default '{}'::jsonb, status text not null default 'estimated' check(status in ('estimated','finalized')),
  finalized_at timestamptz, unique(user_id,period_start,period_end), unique(id,user_id),
  foreign key(salary_profile_id,user_id) references public.salary_profiles(id,user_id) on delete set null (salary_profile_id)
);
create unique index if not exists salary_records_id_user_idx on public.salary_records(id,user_id);
create table if not exists public.salary_payments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  salary_record_id uuid not null, amount numeric(14,2) not null check(amount >= 0), paid_at timestamptz,
  status text not null default 'pending_verification' check(status in ('pending_verification','confirmed','rejected')),
  reference text, notes text, created_at timestamptz not null default now(),
  foreign key(salary_record_id,user_id) references public.salary_records(id,user_id) on delete cascade
);

create table if not exists public.financial_categories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, kind text not null check(kind in ('income','expense','savings','account','transfer')),
  color text, is_active boolean not null default true, created_at timestamptz not null default now(), unique(id,user_id)
);
create unique index if not exists financial_categories_user_name_idx on public.financial_categories(user_id,name);
create table if not exists public.allocation_rules (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null, percentage numeric(6,3) not null check(percentage >= 0 and percentage <= 100),
  basis text not null default 'confirmed_income', effective_from date not null, effective_to date,
  foreign key(category_id,user_id) references public.financial_categories(id,user_id)
);
create table if not exists public.monthly_allocations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null, period_start date not null, basis_amount numeric(14,2) not null,
  allocated_amount numeric(14,2) not null, rule_snapshot jsonb not null default '{}'::jsonb,
  unique(user_id,category_id,period_start), foreign key(category_id,user_id) references public.financial_categories(id,user_id)
);
create table if not exists public.financial_transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid, transaction_type text not null check(transaction_type in ('income','expense','deposit','withdrawal','transfer')),
  amount numeric(14,2) not null check(amount > 0), currency char(3) not null default 'LKR', occurred_at timestamptz not null default now(),
  status text not null default 'confirmed' check(status in ('pending','confirmed','cancelled')),
  description text, transfer_group uuid, created_at timestamptz not null default now(),
  foreign key(category_id,user_id) references public.financial_categories(id,user_id)
);

create table if not exists public.calendar_integrations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'google', calendar_id text, settings jsonb not null default '{}'::jsonb,
  status text not null default 'disconnected', last_synced_at timestamptz, created_at timestamptz not null default now(), unique(id,user_id)
);
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  integration_id uuid, schedule_id uuid, external_event_id text, source text not null default 'internal',
  title text not null, description text, starts_at timestamptz not null, ends_at timestamptz not null,
  sync_status text not null default 'local', sync_error text, updated_at timestamptz not null default now(),
  foreign key(integration_id,user_id) references public.calendar_integrations(id,user_id) on delete set null (integration_id),
  foreign key(schedule_id,user_id) references public.work_schedules(id,user_id) on delete set null (schedule_id)
);
create unique index if not exists calendar_external_event_unique on public.calendar_events(user_id,integration_id,external_event_id);
create unique index if not exists calendar_schedule_event_unique on public.calendar_events(user_id,integration_id,schedule_id);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, title text not null, body text, read_at timestamptz, scheduled_for timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null, entity_id uuid, action text not null, reason text, before_data jsonb, after_data jsonb,
  created_at timestamptz not null default now()
);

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
