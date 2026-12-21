-- KR Tech Solutions: schema, row level security and storage.

create schema if not exists private;

create type public.content_status as enum ('draft', 'published');
create type public.staff_role as enum ('admin', 'editor');
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'won', 'lost');
create type public.application_status as enum ('new', 'reviewing', 'interview', 'hired', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.staff_role not null default 'editor',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_slug text not null references public.service_categories (slug) on update cascade,
  summary text not null,
  body text not null default '',
  highlights text[] not null default '{}',
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.industries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  body text not null default '',
  highlights text[] not null default '{}',
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  client_label text,
  summary text not null,
  challenge text not null default '',
  solution text not null default '',
  outcome text not null default '',
  cover_image_url text,
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_study_services (
  case_study_id uuid not null references public.case_studies (id) on delete cascade,
  service_slug text not null references public.services (slug) on update cascade on delete cascade,
  primary key (case_study_id, service_slug)
);

create table public.case_study_industries (
  case_study_id uuid not null references public.case_studies (id) on delete cascade,
  industry_slug text not null references public.industries (slug) on update cascade on delete cascade,
  primary key (case_study_id, industry_slug)
);

create table public.post_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_slug text not null references public.post_categories (slug) on update cascade,
  excerpt text not null,
  body text not null default '',
  author_name text not null default 'KR Tech Solutions',
  cover_image_url text,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  author_name text not null,
  author_role text,
  company text,
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  location text not null,
  employment_type text not null default 'Full-time',
  summary text not null,
  body text not null default '',
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs (id) on delete set null,
  job_title text not null,
  name text not null,
  email text not null,
  phone text,
  cover_note text,
  resume_path text not null,
  resume_name text not null,
  consent_at timestamptz not null,
  status public.application_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  country text,
  company text,
  service text,
  budget text,
  message text not null,
  consent_at timestamptz not null,
  source_page text,
  utm jsonb not null default '{}',
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  author_email text,
  body text not null,
  created_at timestamptz not null default now()
);

-- Exactly one row.
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  company_name text not null,
  tagline text not null default '',
  description text not null default '',
  phone text,
  sales_email text,
  careers_email text,
  locations jsonb not null default '[]',
  social_links jsonb not null default '[]',
  statistics jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

create table public.rate_limits (
  key text primary key,
  hits int not null,
  expires_at timestamptz not null
);

-- Indexes (unique slugs are indexed already).
create index on public.services (category_slug);
create index on public.services (status, sort_order);
create index on public.industries (status, sort_order);
create index on public.case_studies (status, sort_order);
create index on public.case_study_services (service_slug);
create index on public.case_study_industries (industry_slug);
create index on public.posts (category_slug);
create index on public.posts (status, published_at desc);
create index on public.testimonials (status, sort_order);
create index on public.faqs (status, sort_order);
create index on public.jobs (status, sort_order);
create index on public.job_applications (job_id);
create index on public.job_applications (status, created_at desc);
create index on public.leads (status, created_at desc);
create index on public.lead_notes (lead_id, created_at);
create index on public.lead_notes (author_id);
create index on public.rate_limits (expires_at);

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','service_categories','services','industries','case_studies',
    'post_categories','posts','testimonials','faqs','jobs','job_applications','leads','site_settings']
  loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch_updated_at()', t);
  end loop;
end $$;

-- Role helpers. SECURITY DEFINER so policies on profiles do not recurse.
create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()));
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

grant usage on schema private to anon, authenticated, service_role;
grant execute on function private.is_staff(), private.is_admin() to anon, authenticated, service_role;

-- Replace a case study's links in one transaction. Runs with the caller's rights, so RLS applies.
create function public.set_case_study_links(p_id uuid, p_services text[], p_industries text[]) returns void
language plpgsql set search_path = '' as $$
begin
  delete from public.case_study_services where case_study_id = p_id;
  delete from public.case_study_industries where case_study_id = p_id;
  insert into public.case_study_services select p_id, s from unnest(p_services) s;
  insert into public.case_study_industries select p_id, i from unnest(p_industries) i;
end $$;

-- Fixed-window limiter shared by every server instance. Returns true when the call is allowed.
create function public.check_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_hits int;
begin
  delete from public.rate_limits where expires_at < now() - interval '1 day';
  insert into public.rate_limits as r (key, hits, expires_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update set
    hits = case when r.expires_at < now() then 1 else r.hits + 1 end,
    expires_at = case when r.expires_at < now() then excluded.expires_at else r.expires_at end
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;

revoke execute on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, int, int) to service_role;
revoke execute on function public.set_case_study_links(uuid, text[], text[]) from public, anon;
grant execute on function public.set_case_study_links(uuid, text[], text[]) to authenticated, service_role;

-- Row level security ---------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

do $$
declare t text;
begin
  foreach t in array array['profiles','service_categories','services','industries','case_studies',
    'case_study_services','case_study_industries','post_categories','posts','testimonials','faqs','jobs',
    'job_applications','leads','lead_notes','site_settings','rate_limits']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- Publishable content: everyone reads published rows, staff manage all rows.
  foreach t in array array['services','industries','case_studies','posts','testimonials','faqs','jobs']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "public reads published" on public.%I for select to anon, authenticated
      using (status = ''published'' and published_at <= now())', t);
    execute format('create policy "staff manage" on public.%I for all to authenticated
      using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;

  -- Lookup tables have no draft state.
  foreach t in array array['service_categories','post_categories']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "public reads" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "staff manage" on public.%I for all to authenticated
      using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;

  -- Links are visible only when their case study is (case_studies RLS applies inside the subquery).
  foreach t in array array['case_study_services','case_study_industries']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, delete on public.%I to authenticated', t);
    execute format('create policy "visible with case study" on public.%I for select to anon, authenticated
      using (exists (select 1 from public.case_studies c where c.id = case_study_id))', t);
    execute format('create policy "staff manage" on public.%I for all to authenticated
      using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;

  -- Personal data: admins only. Public submissions are written by the API with the secret key.
  foreach t in array array['leads','lead_notes','job_applications']
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "admins manage" on public.%I for all to authenticated
      using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
create policy "public reads" on public.site_settings for select to anon, authenticated using (true);
create policy "admins insert" on public.site_settings for insert to authenticated with check ((select private.is_admin()));
create policy "admins update" on public.site_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Nobody, including an admin, can change or delete their own profile.
grant select, insert, update, delete on public.profiles to authenticated;
create policy "read own or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "admins add" on public.profiles for insert to authenticated with check ((select private.is_admin()));
create policy "admins change others" on public.profiles for update to authenticated
  using ((select private.is_admin()) and id <> (select auth.uid()))
  with check ((select private.is_admin()) and id <> (select auth.uid()));
create policy "admins remove others" on public.profiles for delete to authenticated
  using ((select private.is_admin()) and id <> (select auth.uid()));

-- Storage --------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 3145728, array['image/jpeg','image/png','image/webp']),
  ('resumes', 'resumes', false, 5242880,
    array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy "staff manage media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (select private.is_staff()))
  with check (bucket_id = 'media' and (select private.is_staff()));
create policy "admins read resumes" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (select private.is_admin()));
