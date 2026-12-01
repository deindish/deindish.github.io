-- DeinDish: Datenbank-Setup für Supabase
-- Einmal komplett im SQL Editor ausführen (Supabase → SQL Editor → New query → einfügen → Run).
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.

-- ---------- Tabellen ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  paired_at timestamptz
);

-- Jede Person gehört zu höchstens einem Paar.
create table if not exists public.couple_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  joined_at timestamptz not null default now()
);
create index if not exists couple_members_couple_idx on public.couple_members(couple_id);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  image_path text not null,
  caption text not null default '' check (char_length(caption) <= 500),
  ai jsonb,
  ai_status text not null default 'off' check (ai_status in ('off', 'pending', 'done', 'error')),
  reply_to uuid references public.posts(id) on delete set null
);
create index if not exists posts_couple_idx on public.posts(couple_id, created_at desc);

create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  emoji text not null check (emoji in ('😋', '❤️', '🔥', '👨‍🍳')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, emoji)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  text text not null check (char_length(text) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments(post_id, created_at);

create table if not exists public.saves (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ---------- Hilfsfunktion ----------
create or replace function public.my_couple_id()
returns uuid language sql stable security definer set search_path = public as $$
  select couple_id from public.couple_members where user_id = auth.uid()
$$;

create or replace function public.post_in_my_couple(p uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.posts where id = p and couple_id = public.my_couple_id())
$$;

-- ---------- Einladung & Beitritt ----------
create or replace function public.create_invite()
returns public.couples language plpgsql security definer set search_path = public as $$
declare
  c public.couples;
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  new_code text;
begin
  if auth.uid() is null then raise exception 'not-authenticated'; end if;
  select cp.* into c from public.couples cp join public.couple_members m on m.couple_id = cp.id where m.user_id = auth.uid();
  if found then return c; end if;
  loop
    new_code := '';
    for i in 1..6 loop
      new_code := new_code || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.couples where code = new_code);
  end loop;
  insert into public.couples (code, created_by) values (new_code, auth.uid()) returning * into c;
  insert into public.couple_members (user_id, couple_id) values (auth.uid(), c.id);
  return c;
end $$;

create or replace function public.join_couple(p_code text)
returns public.couples language plpgsql security definer set search_path = public as $$
declare
  c public.couples;
  n int;
begin
  if auth.uid() is null then raise exception 'not-authenticated'; end if;
  if exists (select 1 from public.couple_members where user_id = auth.uid()) then
    raise exception 'already-paired';
  end if;
  select * into c from public.couples where code = upper(trim(p_code)) for update;
  if not found then raise exception 'code-invalid'; end if;
  select count(*) into n from public.couple_members where couple_id = c.id;
  if n >= 2 then raise exception 'code-invalid'; end if;
  insert into public.couple_members (user_id, couple_id) values (auth.uid(), c.id);
  update public.couples set paired_at = now() where id = c.id returning * into c;
  return c;
end $$;

-- ---------- Zugriffsregeln (Row Level Security) ----------
alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;
alter table public.saves enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or id in (select user_id from public.couple_members where couple_id = public.my_couple_id()));
drop policy if exists "profiles insert" on public.profiles;
create policy "profiles insert" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles update" on public.profiles;
create policy "profiles update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "couples read" on public.couples;
create policy "couples read" on public.couples for select to authenticated using (id = public.my_couple_id());

drop policy if exists "members read" on public.couple_members;
create policy "members read" on public.couple_members for select to authenticated using (couple_id = public.my_couple_id());

drop policy if exists "posts read" on public.posts;
create policy "posts read" on public.posts for select to authenticated using (couple_id = public.my_couple_id());
drop policy if exists "posts insert" on public.posts;
create policy "posts insert" on public.posts for insert to authenticated
  with check (author_id = auth.uid() and couple_id = public.my_couple_id()
    and (select paired_at from public.couples where id = couple_id) is not null);
drop policy if exists "posts update own" on public.posts;
create policy "posts update own" on public.posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid() and couple_id = public.my_couple_id());
drop policy if exists "posts delete own" on public.posts;
create policy "posts delete own" on public.posts for delete to authenticated using (author_id = auth.uid());

drop policy if exists "reactions read" on public.reactions;
create policy "reactions read" on public.reactions for select to authenticated using (public.post_in_my_couple(post_id));
drop policy if exists "reactions insert" on public.reactions;
create policy "reactions insert" on public.reactions for insert to authenticated with check (user_id = auth.uid() and public.post_in_my_couple(post_id));
drop policy if exists "reactions delete" on public.reactions;
create policy "reactions delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

drop policy if exists "comments read" on public.comments;
create policy "comments read" on public.comments for select to authenticated using (public.post_in_my_couple(post_id));
drop policy if exists "comments insert" on public.comments;
create policy "comments insert" on public.comments for insert to authenticated with check (author_id = auth.uid() and public.post_in_my_couple(post_id));
drop policy if exists "comments delete own" on public.comments;
create policy "comments delete own" on public.comments for delete to authenticated using (author_id = auth.uid());

drop policy if exists "saves read" on public.saves;
create policy "saves read" on public.saves for select to authenticated using (public.post_in_my_couple(post_id));
drop policy if exists "saves insert" on public.saves;
create policy "saves insert" on public.saves for insert to authenticated with check (user_id = auth.uid() and public.post_in_my_couple(post_id));
drop policy if exists "saves delete" on public.saves;
create policy "saves delete" on public.saves for delete to authenticated using (user_id = auth.uid());

-- ---------- Rechte für eingeloggte Nutzer ----------
revoke all on public.profiles, public.couples, public.couple_members, public.posts, public.reactions, public.comments, public.saves from anon;
grant select, insert, update on public.profiles to authenticated;
grant select on public.couples, public.couple_members to authenticated;
grant select, insert, update, delete on public.posts to authenticated;
grant select, insert, delete on public.reactions, public.comments, public.saves to authenticated;
revoke execute on function public.create_invite(), public.join_couple(text), public.my_couple_id(), public.post_in_my_couple(uuid) from public, anon;
grant execute on function public.create_invite(), public.join_couple(text), public.my_couple_id(), public.post_in_my_couple(uuid) to authenticated;

-- ---------- Fotospeicher ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "photos read" on storage.objects;
create policy "photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
drop policy if exists "photos upload" on storage.objects;
create policy "photos upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
drop policy if exists "photos delete own" on storage.objects;
create policy "photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and owner_id = auth.uid()::text);

-- ---------- Live-Updates ----------
do $$
declare t text;
begin
  foreach t in array array['posts', 'comments', 'reactions', 'saves', 'couple_members'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
