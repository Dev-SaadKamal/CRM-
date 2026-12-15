-- Run this SQL in your Supabase SQL Editor to create the leads table
create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text not null default '',
  requirement text not null default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

-- Grant schema & table privileges to Supabase API roles
grant usage on schema public to anon, authenticated, service_role;
grant all on table public.leads to anon, authenticated, service_role;

-- Enable Row Level Security (allow all operations for quick setup)
alter table public.leads enable row level security;

drop policy if exists "Allow all operations for anon and authenticated" on public.leads;
create policy "Allow all operations for anon and authenticated"
  on public.leads
  for all
  using (true)
  with check (true);

-- Seed initial leads into Supabase
insert into public.leads (name, email, company, requirement, status) values
  ('Saad Kamal', 'saadkamal492@gmail.com', 'Kamal Tech Solutions', 'CRM & Gmail outreach automation', 'New'),
  ('Ayesha Khan', 'ayesha@sample.co', 'Sample Co', 'Company website', 'New'),
  ('Bilal Ahmed', 'bilal@example.com', 'Example Ltd', 'Mobile app', 'Contacted'),
  ('Sana Raza', 'sana@sample.io', 'Sample IO', 'CRM integration', 'New'),
  ('Usman Ali', 'usman@demo.pk', 'Demo Traders', 'E-commerce store', 'Closed'),
  ('Hira Malik', 'hira@test.com', 'Test Studio', 'AI chatbot', 'Contacted'),
  ('Farhan Siddiqui', 'farhan@demo.io', 'Demo Labs', 'Dashboard', 'New');
