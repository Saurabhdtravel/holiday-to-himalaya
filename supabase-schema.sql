-- Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  name text not null,
  phone text not null,
  email text,
  travel_window text,
  destination text not null,
  departure_date date,
  return_date date,
  flexible_dates boolean not null default false,
  pickup_city text,
  dropoff_city text,
  transport text,
  vehicle text,
  adults integer not null default 1,
  children integer not null default 0,
  trip_type text,
  accommodation text,
  budget text,
  notes text,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

-- Intentionally no public SELECT/UPDATE/DELETE policies.
-- Public form submissions are inserted by the Netlify Function using the
-- Supabase service-role key, which must remain server-side only.
-- Admin access should be added after creating named admin users and deciding
-- whether to use Supabase Auth or a separate protected admin application.


-- V5.4: email is no longer required; customers can request a callback using
-- their phone number. Travel timing is captured as a flexible text window.
alter table public.enquiries alter column email drop not null;
alter table public.enquiries add column if not exists travel_window text;
alter table public.enquiries alter column departure_date drop not null;
alter table public.enquiries alter column return_date drop not null;
alter table public.enquiries alter column pickup_city drop not null;
alter table public.enquiries alter column transport drop not null;
