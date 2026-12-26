-- Photos people upload. The image files are in Cloudflare R2; this says whose they are.
create table photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  storage_key text not null unique,
  width integer not null,
  height integer not null,
  bytes integer not null,
  created_at timestamptz not null default now()
);
create index photos_user_id on photos (user_id, created_at);
