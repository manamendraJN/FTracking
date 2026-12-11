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
create unique index if not exists attendance_one_open_session_per_day on public.attendance_records(user_id,work_date) where checked_out_at is null;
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

