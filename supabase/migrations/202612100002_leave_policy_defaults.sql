-- Make paid status an explicit user choice; company policy is not assumed.
alter table public.leave_types alter column is_paid drop not null;
alter table public.leave_types alter column is_paid drop default;
create unique index if not exists leave_types_user_name_idx on public.leave_types(user_id,name);
create unique index if not exists financial_categories_user_name_idx on public.financial_categories(user_id,name);

-- Seed labels only. Entitlements and holiday/weekend rules stay unconfigured.
insert into public.leave_types(user_id,name,is_paid,annual_entitlement,accrual_method,settings)
select u.id, names.name, names.is_paid, null, 'none',
  jsonb_build_object('count_weekends',null,'count_public_holidays',null,'public_holidays','[]'::jsonb,'half_day_allowed',names.half_day_allowed)
from auth.users u cross join (values
  ('Annual Leave',null::boolean,false),('Casual Leave',null::boolean,false),('Medical Leave',null::boolean,false),
  ('No-Pay Leave',false,false),('Half-Day Leave',null::boolean,true),('Other Custom Leave',null::boolean,false)
) as names(name,is_paid,half_day_allowed)
on conflict(user_id,name) do nothing;

-- Ensure future accounts receive the same unconfigured leave labels.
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
