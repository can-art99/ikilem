-- İkilem veritabanı şeması: üyelik profilleri, eserler, düellolar, oylar, öneriler
-- Elo puanlama, süresi dolan düelloları kapatma ve RLS güvenlik kuralları

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-zA-Z0-9_.]{3,24}$'),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index profiles_username_lower on public.profiles (lower(username));

create table public.works (
  id bigint generated always as identity primary key,
  category text not null check (category in ('film','dizi','kitap','siir','sair','sarki')),
  title text not null check (char_length(title) between 1 and 120),
  subtitle text check (char_length(subtitle) <= 120),
  description text check (char_length(description) <= 400),
  quote text check (char_length(quote) <= 600),
  quote_label text check (char_length(quote_label) <= 30),
  image_url text check (image_url is null or image_url ~ '^https://'),
  elo int not null default 1500,
  wins int not null default 0,
  losses int not null default 0,
  draws int not null default 0,
  created_at timestamptz not null default now()
);
create unique index works_cat_title on public.works (category, lower(title));
create index works_cat_elo on public.works (category, elo desc);

create table public.duels (
  id bigint generated always as identity primary key,
  work_a bigint not null references public.works(id) on delete cascade,
  work_b bigint not null references public.works(id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  status text not null default 'active' check (status in ('active','closed')),
  featured boolean not null default false,
  votes_a int not null default 0,
  votes_b int not null default 0,
  winner bigint references public.works(id) on delete set null,
  elo_change int,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (work_a <> work_b)
);
create index duels_status_end on public.duels (status, ends_at);
create index duels_work_a on public.duels (work_a);
create index duels_work_b on public.duels (work_b);
create index duels_winner on public.duels (winner);
create index duels_created_by on public.duels (created_by);

create table public.votes (
  duel_id bigint not null references public.duels(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  choice char(1) not null check (choice in ('a','b')),
  created_at timestamptz not null default now(),
  primary key (duel_id, user_id)
);
create index votes_user on public.votes (user_id);

create table public.suggestions (
  id bigint generated always as identity primary key,
  category text not null check (category in ('film','dizi','kitap','siir','sair','sarki')),
  a_title text not null check (char_length(a_title) between 1 and 120),
  a_subtitle text check (char_length(a_subtitle) <= 120),
  b_title text not null check (char_length(b_title) between 1 and 120),
  b_subtitle text check (char_length(b_subtitle) <= 120),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index suggestions_user on public.suggestions (user_id);
create index suggestions_status on public.suggestions (status);

-- Yardımcı: oturumdaki kullanıcı admin mi?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false)
$$;

-- Yeni üye kaydolunca profil oluştur (kullanıcı adı kayıt formundan gelir)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare base text; u text; n int := 0;
begin
  base := coalesce(nullif(new.raw_user_meta_data->>'username', ''), split_part(new.email, '@', 1));
  base := left(regexp_replace(base, '[^a-zA-Z0-9_.]', '', 'g'), 20);
  if char_length(base) < 3 then base := 'uye' || base; end if;
  u := base;
  while exists (select 1 from public.profiles where lower(username) = lower(u)) loop
    n := n + 1; u := base || n;
  end loop;
  insert into public.profiles (id, username, is_admin)
  values (new.id, u, lower(new.email) = 'tursucuerolcan@gmail.com');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Oy verilince sayacı artır; kapalı düelloya oy verilemez
create or replace function public.on_vote() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.user_id := auth.uid();
  if not exists (select 1 from public.duels d where d.id = new.duel_id and d.status = 'active' and d.ends_at > now()) then
    raise exception 'Bu düello oylamaya kapalı';
  end if;
  if new.choice = 'a' then update public.duels set votes_a = votes_a + 1 where id = new.duel_id;
  else update public.duels set votes_b = votes_b + 1 where id = new.duel_id; end if;
  return new;
end $$;
create trigger votes_count before insert on public.votes
  for each row execute function public.on_vote();

-- Düelloyu kapat, kazananı belirle, Elo puanlarını güncelle (K = 32)
create or replace function public.close_duel_internal(did bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare d public.duels; ra int; rb int; sa numeric; ea numeric; ch int;
begin
  select * into d from public.duels where id = did and status = 'active' for update;
  if not found then return; end if;
  select elo into ra from public.works where id = d.work_a;
  select elo into rb from public.works where id = d.work_b;
  sa := case when d.votes_a > d.votes_b then 1 when d.votes_a < d.votes_b then 0 else 0.5 end;
  ea := 1 / (1 + power(10, (rb - ra) / 400.0));
  ch := round(32 * (sa - ea));
  update public.works set elo = elo + ch, wins = wins + (sa = 1)::int, losses = losses + (sa = 0)::int, draws = draws + (sa = 0.5)::int where id = d.work_a;
  update public.works set elo = elo - ch, wins = wins + (sa = 0)::int, losses = losses + (sa = 1)::int, draws = draws + (sa = 0.5)::int where id = d.work_b;
  update public.duels set status = 'closed', featured = false, ends_at = least(ends_at, now()),
    winner = case when sa = 1 then d.work_a when sa = 0 then d.work_b end, elo_change = abs(ch)
  where id = did;
end $$;
revoke all on function public.close_duel_internal(bigint) from public, anon, authenticated;

create or replace function public.close_expired_duels() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in select id from public.duels where status = 'active' and ends_at <= now() order by ends_at loop
    perform public.close_duel_internal(r.id); n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.admin_close_duel(did bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  perform public.close_duel_internal(did);
end $$;

-- Öneriyi onayla: eserleri bul ya da oluştur, düelloyu aç
create or replace function public.approve_suggestion(sid bigint, hours int default 24) returns bigint
language plpgsql security definer set search_path = '' as $$
declare s public.suggestions; a bigint; b bigint; did bigint;
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  select * into s from public.suggestions where id = sid and status = 'pending' for update;
  if not found then raise exception 'Öneri bulunamadı'; end if;
  select id into a from public.works where category = s.category and lower(title) = lower(s.a_title);
  if a is null then insert into public.works (category, title, subtitle) values (s.category, s.a_title, s.a_subtitle) returning id into a; end if;
  select id into b from public.works where category = s.category and lower(title) = lower(s.b_title);
  if b is null then insert into public.works (category, title, subtitle) values (s.category, s.b_title, s.b_subtitle) returning id into b; end if;
  if a = b then
    update public.suggestions set status = 'rejected', reviewed_at = now() where id = sid;
    return null;
  end if;
  insert into public.duels (work_a, work_b, ends_at, created_by)
  values (a, b, now() + make_interval(hours => greatest(1, least(hours, 720))), auth.uid()) returning id into did;
  update public.suggestions set status = 'approved', reviewed_at = now() where id = sid;
  return did;
end $$;

revoke execute on function public.close_expired_duels() from public;
grant execute on function public.close_expired_duels() to anon, authenticated;
revoke execute on function public.admin_close_duel(bigint) from public, anon;
grant execute on function public.admin_close_duel(bigint) to authenticated;
revoke execute on function public.approve_suggestion(bigint, int) from public, anon;
grant execute on function public.approve_suggestion(bigint, int) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.on_vote() from public, anon, authenticated;

-- Satır düzeyi güvenlik
alter table public.profiles enable row level security;
alter table public.works enable row level security;
alter table public.duels enable row level security;
alter table public.votes enable row level security;
alter table public.suggestions enable row level security;

create policy profiles_read on public.profiles for select using (true);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from anon, authenticated;
grant update (username) on public.profiles to authenticated;

create policy works_read on public.works for select using (true);
create policy works_admin_insert on public.works for insert to authenticated with check ((select public.is_admin()));
create policy works_admin_update on public.works for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy works_admin_delete on public.works for delete to authenticated using ((select public.is_admin()));

create policy duels_read on public.duels for select using (true);
create policy duels_admin_insert on public.duels for insert to authenticated with check ((select public.is_admin()));
create policy duels_admin_update on public.duels for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy duels_admin_delete on public.duels for delete to authenticated using ((select public.is_admin()));

create policy votes_read_own on public.votes for select to authenticated using (user_id = (select auth.uid()));
create policy votes_insert_own on public.votes for insert to authenticated with check (user_id = (select auth.uid()));

create policy sugg_read on public.suggestions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy sugg_insert_own on public.suggestions for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');
create policy sugg_admin_update on public.suggestions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
