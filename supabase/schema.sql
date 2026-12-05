-- Pinky Promise database (Supabase / Postgres). Run once in a new project's SQL editor.

create table public.nights (
  id text primary key,
  name text not null,
  host_name text,
  created_at timestamptz default now()
);
create table public.members (
  id uuid primary key default gen_random_uuid(),
  night_id text references public.nights(id) on delete cascade,
  name text not null,
  selfie_url text,
  descriptor jsonb,
  created_at timestamptz default now()
);
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  night_id text references public.nights(id) on delete cascade,
  url text not null,
  faces jsonb default '[]'::jsonb,
  tagged uuid[] default '{}',
  uploaded_by text,
  created_at timestamptz default now()
);

-- Hackathon-open access (anyone with a roll link). Lock down per roll before real use.
alter table public.nights enable row level security;
alter table public.members enable row level security;
alter table public.photos enable row level security;
create policy "anon read nights" on public.nights for select using (true);
create policy "anon insert nights" on public.nights for insert with check (true);
create policy "anon read members" on public.members for select using (true);
create policy "anon insert members" on public.members for insert with check (true);
create policy "anon update members" on public.members for update using (true) with check (true);
create policy "anon read photos" on public.photos for select using (true);
create policy "anon insert photos" on public.photos for insert with check (true);
create policy "anon update photos" on public.photos for update using (true) with check (true);

-- Live updates
alter publication supabase_realtime add table public.photos;
alter publication supabase_realtime add table public.members;

-- Photo storage
insert into storage.buckets (id, name, public) values ('pics','pics', true) on conflict do nothing;
create policy "anon upload pics" on storage.objects for insert with check (bucket_id = 'pics');
create policy "anon read pics" on storage.objects for select using (bucket_id = 'pics');
