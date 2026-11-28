-- Dedicated to Pijarumi. Existing application tables and Auth configuration are untouched.
create table if not exists public.pijarumi_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint pijarumi_event_size check (octet_length(payload::text) <= 50000),
  constraint pijarumi_event_shape check ((
    jsonb_typeof(payload) = 'object'
    and payload ?& array['id','kind']
    and payload->>'id' = id::text
    and (
      (payload->>'kind' = 'attempt'
        and payload ?& array['lesson','score','day']
        and jsonb_typeof(payload->'lesson') = 'number'
        and jsonb_typeof(payload->'score') = 'number'
        and payload->>'lesson' ~ '^[0-4]$'
        and payload->>'score' ~ '^[0-5]$'
        and payload->>'day' ~ '^\d{4}-\d{2}-\d{2}$')
      or (payload->>'kind' = 'import' and jsonb_typeof(payload->'snapshot') = 'object')
    )
  ) is true)
);
alter table public.pijarumi_events enable row level security;
revoke all on table public.pijarumi_events from anon, authenticated;
grant select, insert on table public.pijarumi_events to authenticated;
create policy "Pijarumi users read their own learning events"
  on public.pijarumi_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Pijarumi users add their own learning events"
  on public.pijarumi_events for insert to authenticated
  with check ((select auth.uid()) = user_id);
-- Learning events are immutable. No UPDATE/DELETE grants or policies.
comment on table public.pijarumi_events is 'Private Pijarumi learning history. Authenticated users can only select and append their own events.';
