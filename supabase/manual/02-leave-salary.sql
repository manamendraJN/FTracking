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

