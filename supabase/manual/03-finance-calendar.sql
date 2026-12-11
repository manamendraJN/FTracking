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

