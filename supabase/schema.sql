-- YouTube Alarm Clock - Supabase Schema
-- Run this in your Supabase project's SQL Editor

-- Alarms table
create table if not exists alarms (
  id text primary key,
  time text not null,
  video_urls jsonb default '[]'::jsonb,
  label text default '',
  repeat text default 'none',
  repeat_days jsonb default '[]'::jsonb,
  volume integer default 80,
  enabled boolean default true,
  created_at timestamp with time zone default now()
);

-- Templates table
create table if not exists templates (
  id text primary key,
  name text not null,
  video_urls jsonb default '[]'::jsonb,
  created_at timestamp with time zone default now()
);

-- Indexes
create index if not exists idx_alarms_time on alarms(time);
create index if not exists idx_alarms_enabled on alarms(enabled);
create index if not exists idx_templates_name on templates(name);

-- Disable RLS for single-user app (the anon key needs full access)
-- For multi-user, you'd add auth policies instead
alter table alarms disable row level security;
alter table templates disable row level security;
