-- BusinessCore Reusable Corporate Website Schema (PostgreSQL / Supabase)
-- Developed by Olivier De Pro Digital Marketing Agency
-- Includes Row-Level Security (RLS) policies aligned with Administrator, Editor, and Viewer roles.

create extension if not exists "pgcrypto";

-- 1. User Roles (linked to auth.users)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role text not null check (role in ('admin', 'editor', 'viewer')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.has_cms_role(allowed_roles text[])
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.active = true
      and ur.role = any(allowed_roles)
  );
$$;

-- 2. Central Site Settings & Branding
create table if not exists public.site_settings (
  id text primary key default 'site',
  company_name text not null,
  short_name text not null,
  tagline text,
  industry text,
  logo_url text,
  favicon_url text,
  primary_color text not null default '#102A43',
  secondary_color text not null default '#2563EB',
  accent_color text not null default '#F5A623',
  heading_font text default 'Plus Jakarta Sans',
  body_font text default 'DM Sans',
  email text not null,
  phone text,
  whatsapp text,
  calendly_url text,
  address text,
  locations_summary text,
  registration_number text,
  social_linkedin text,
  social_twitter text,
  social_facebook text,
  footer_note text,
  demo_notice text,
  default_seo_title text,
  default_seo_description text,
  updated_at timestamptz not null default now()
);

-- 3. Public Content Tables
create table if not exists public.services (
  id text primary key,
  slug text unique not null,
  title text not null,
  summary text not null,
  description text not null,
  category text,
  pricing_range text,
  benefits text[] default '{}',
  process_steps text[] default '{}',
  image_url text,
  featured boolean default false,
  sort_order integer default 10,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.industries (
  id text primary key,
  slug text unique not null,
  title text not null,
  summary text not null,
  description text not null,
  challenges text[] default '{}',
  solutions text[] default '{}',
  image_url text,
  sort_order integer default 10,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id text primary key,
  slug text unique not null,
  title text not null,
  client_name text,
  industry_slug text,
  summary text not null,
  challenge text,
  solution text,
  results text,
  outcome_metric text,
  image_url text,
  year text,
  featured boolean default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.case_studies (
  id text primary key,
  slug text unique not null,
  title text not null,
  client_name text,
  industry_slug text,
  summary text not null,
  challenge text,
  solution text,
  verified_results text,
  outcome_metric text,
  quote text,
  quote_author text,
  image_url text,
  featured boolean default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id text primary key,
  slug text unique not null,
  title text not null,
  excerpt text not null,
  content text not null,
  category text,
  author_name text,
  author_role text,
  read_time text,
  image_url text,
  published_at text,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('contact', 'quote', 'consultation', 'service')),
  full_name text not null,
  email text not null,
  phone text,
  company text,
  service_slug text,
  budget text,
  preferred_date text,
  message text not null,
  stage text not null default 'New Lead' check (stage in ('New Lead', 'Contacted', 'Qualified', 'Quotation Sent', 'Won', 'Lost')),
  estimated_value numeric,
  notes text,
  source_page text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id text not null,
  job_title text not null,
  full_name text not null,
  email text not null,
  phone text,
  linkedin_url text,
  cover_letter text not null,
  status text not null default 'New' check (status in ('New', 'Reviewing', 'Interview', 'Offer', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  source_page text,
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_uid uuid not null,
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  created_at timestamptz not null default now()
);

-- Enable RLS across all tables
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.industries enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.case_studies enable row level security;
alter table public.blog_posts enable row level security;
alter table public.leads enable row level security;
alter table public.job_applications enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.audit_logs enable row level security;

-- Public read policies (published content only)
create policy "Public read settings" on public.site_settings for select using (id = 'site' or public.has_cms_role(array['admin','editor','viewer']));
create policy "Public read published services" on public.services for select using (published = true or public.has_cms_role(array['admin','editor','viewer']));
create policy "Public read published industries" on public.industries for select using (published = true or public.has_cms_role(array['admin','editor','viewer']));
create policy "Public read published portfolio" on public.portfolio_projects for select using (published = true or public.has_cms_role(array['admin','editor','viewer']));
create policy "Public read published case studies" on public.case_studies for select using (published = true or public.has_cms_role(array['admin','editor','viewer']));
create policy "Public read published blog" on public.blog_posts for select using (published = true or public.has_cms_role(array['admin','editor','viewer']));

-- Public insert-only policies for lead forms
create policy "Public submit lead" on public.leads for insert with check (stage = 'New Lead' and notes is null and estimated_value is null);
create policy "Staff read leads" on public.leads for select using (public.has_cms_role(array['admin','editor','viewer']));
create policy "Editors update leads" on public.leads for update using (public.has_cms_role(array['admin','editor']));
create policy "Admins delete leads" on public.leads for delete using (public.has_cms_role(array['admin']));

create policy "Public submit application" on public.job_applications for insert with check (status = 'New');
create policy "Staff read applications" on public.job_applications for select using (public.has_cms_role(array['admin','editor','viewer']));
create policy "Editors update applications" on public.job_applications for update using (public.has_cms_role(array['admin','editor']));

create policy "Public subscribe newsletter" on public.newsletter_subscribers for insert with check (status = 'active');
create policy "Staff read subscribers" on public.newsletter_subscribers for select using (public.has_cms_role(array['admin','editor','viewer']));

-- Append-only audit logs
create policy "Editors write audit logs" on public.audit_logs for insert with check (public.has_cms_role(array['admin','editor']) and actor_uid = auth.uid());
create policy "Admins read audit logs" on public.audit_logs for select using (public.has_cms_role(array['admin']));

-- User role protection
create policy "Users read own role or admin reads all" on public.user_roles for select using (user_id = auth.uid() or public.has_cms_role(array['admin']));
create policy "Admins manage roles" on public.user_roles for all using (public.has_cms_role(array['admin'])) with check (public.has_cms_role(array['admin']));
