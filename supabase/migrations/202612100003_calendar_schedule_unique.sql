create unique index if not exists calendar_schedule_event_unique
on public.calendar_events(user_id,integration_id,schedule_id);
create unique index if not exists calendar_external_event_unique
on public.calendar_events(user_id,integration_id,external_event_id);
