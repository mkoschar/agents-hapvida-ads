-- Run this in Supabase SQL Editor

create table if not exists groups (
  id uuid default gen_random_uuid() primary key,
  category text not null check (category in ('Administrativo', 'Analíticos', 'Comercial', 'Novos Projetos', 'Clube de Vantagens')),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists agents (
  id uuid default gen_random_uuid() primary key,
  group_id uuid references groups(id) on delete cascade not null,
  name text not null,
  description text,
  responsible text,
  deadline date,
  f integer not null check (f between 1 and 5),
  i integer not null check (i between 1 and 5),
  c integer not null check (c between 1 and 5),
  e integer not null check (e between 1 and 5),
  created_at timestamptz default now()
);

-- Enable realtime for dashboard
alter publication supabase_realtime add table groups;
alter publication supabase_realtime add table agents;
