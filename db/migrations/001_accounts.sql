-- Accounts, sign-in sessions and onboarding answers.

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null unique check (email = lower(email) and char_length(email) <= 254),
  -- Argon2id. Null for people who only sign in with Google.
  password_hash text,
  -- Set once Google (or, later, a confirmation email) proves the address.
  email_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table oauth_accounts (
  provider text not null check (provider in ('google')),
  provider_user_id text not null,
  user_id uuid not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (provider, provider_user_id),
  unique (user_id, provider)
);

-- One row per signed-in browser.
create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index sessions_user_id on sessions (user_id);
create index sessions_expires_at on sessions (expires_at);

-- Refresh tokens work once. Only a keyed hash is stored, never the token.
-- Used rows are kept so that a stolen, already-used token is recognised.
create table refresh_tokens (
  token_hash bytea primary key,
  session_id uuid not null references sessions (id) on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz
);
create index refresh_tokens_session_id on refresh_tokens (session_id);

-- Attempt counters. Keys are keyed hashes, so no emails or IPs are stored.
create table rate_limits (
  key bytea primary key,
  attempts integer not null,
  resets_at timestamptz not null
);
create index rate_limits_resets_at on rate_limits (resets_at);

-- Security history: who signed in, and when something looked wrong.
create table auth_events (
  id bigint generated always as identity primary key,
  user_id uuid references users (id) on delete cascade,
  type text not null,
  ip_hash bytea,
  created_at timestamptz not null default now()
);
create index auth_events_user_id on auth_events (user_id, created_at desc);

create table style_preferences (
  user_id uuid primary key references users (id) on delete cascade,
  styles text[] not null default '{}',
  colors text[] not null default '{}',
  occasions text[] not null default '{}',
  updated_at timestamptz not null default now()
);
