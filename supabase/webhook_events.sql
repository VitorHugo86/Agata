-- Rode no SQL Editor do Supabase.
create table if not exists webhook_events (
  id bigint generated always as identity primary key,
  event_key text not null unique,      -- order_id:webhook_event_type (idempotência)
  order_id text,
  event_type text not null,
  order_status text,
  action text not null,                -- grant | revoke | pending | none
  payload jsonb not null,
  received_at timestamptz not null default now()
);
alter table webhook_events enable row level security; -- sem policies: só a service key acessa
