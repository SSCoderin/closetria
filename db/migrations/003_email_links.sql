-- One-time links sent by email. Only a keyed hash of each link is stored.
-- A person has at most one live link of each kind; asking again replaces it.
create table email_links (
  user_id uuid not null references users (id) on delete cascade,
  purpose text not null check (purpose in ('confirm_email', 'reset_password')),
  token_hash bytea not null unique,
  expires_at timestamptz not null,
  primary key (user_id, purpose)
);
create index email_links_expires_at on email_links (expires_at);
