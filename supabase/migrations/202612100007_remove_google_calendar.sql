-- Google Calendar support has been removed from FTracking.
-- These tables held encrypted OAuth refresh credentials and imported event data.
delete from public.notifications where kind = 'calendar_error';

update public.user_settings
set preferences = jsonb_set(
  coalesce(preferences, '{}'::jsonb),
  '{notifications}',
  (coalesce(preferences->'notifications', '{}'::jsonb) - 'calendar_errors'),
  true
)
where preferences ? 'notifications';

drop table if exists public.calendar_events cascade;
drop table if exists public.calendar_integrations cascade;
