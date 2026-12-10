-- Memories: rooms collect messages; closing a room premieres them as a film.

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9]{6}$'),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  honoree text not null check (char_length(honoree) between 1 and 60),
  occasion text not null check (occasion in ('birthday', 'wedding', 'farewell')),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  body text not null check (char_length(body) between 1 and 280),
  photo_path text,
  created_at timestamptz not null default now()
);

create index messages_room_id_created_at_idx on public.messages (room_id, created_at);

alter table public.rooms enable row level security;
alter table public.messages enable row level security;

-- Room access goes through definer functions so rooms can't be listed, only opened by exact code.
create function public.get_room_by_code(p_code text)
returns setof public.rooms
language sql stable security definer set search_path = ''
as $$ select * from public.rooms where code = p_code limit 1 $$;

create function public.is_room_open(p_room uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.rooms where id = p_room and status = 'open') $$;

-- Messages stay a surprise until the premiere: only the host and the author see them while open.
create function public.can_read_room_messages(p_room uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.rooms r
    where r.id = p_room and (r.status = 'closed' or r.owner_id = (select auth.uid()))
  )
$$;

create policy "owners read their rooms" on public.rooms
  for select to authenticated using (owner_id = (select auth.uid()));

create policy "users create their own rooms" on public.rooms
  for insert to authenticated with check (owner_id = (select auth.uid()));

create policy "owners update their rooms" on public.rooms
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "messages visible to host, author, or after premiere" on public.messages
  for select to anon, authenticated using (
    author_id = (select auth.uid()) or public.can_read_room_messages(room_id)
  );

create policy "guests post to open rooms" on public.messages
  for insert to authenticated with check (
    author_id = (select auth.uid()) and public.is_room_open(room_id)
  );

alter publication supabase_realtime add table public.messages;

-- Photos: public read for the premiere, uploads only into the uploader's own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "users upload photos to their folder" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
