-- Yeni özellikler: turnuva modu, "neden bunu seçtin?" notları, üye sırası

-- ---------- Turnuva ----------
create table public.tournaments (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 120),
  category text not null check (category in ('film','yfilm','dizi','ydizi','oyun','kitap','siir','sair','yazar','sarki','sanatci')),
  size int not null check (size in (4, 8, 16)),
  round int not null default 1,
  hours_per_round int not null default 48 check (hours_per_round between 1 and 168),
  status text not null default 'active' check (status in ('active','done')),
  champion bigint references public.works(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.duels
  add column tournament_id bigint references public.tournaments(id) on delete cascade,
  add column t_round int,
  add column t_slot int;
create index duels_tournament on public.duels (tournament_id, t_round, t_slot);
create index tournaments_champion on public.tournaments (champion);

alter table public.tournaments enable row level security;
create policy tournaments_read on public.tournaments for select using (true);

-- Turnuva oluştur (admin): eserler sıralı (1. sıra en güçlü), ilk tur 1–n, 2–(n-1)... eşleşir
create or replace function public.create_tournament(p_title text, p_category text, p_works bigint[], p_hours int default 48) returns bigint
language plpgsql security definer set search_path = '' as $$
declare n int := coalesce(array_length(p_works, 1), 0); tid bigint; i int;
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  if n not in (4, 8, 16) then raise exception 'Turnuva 4, 8 ya da 16 eserle kurulur'; end if;
  if (select count(distinct x) from unnest(p_works) x) <> n then raise exception 'Aynı eser iki kez seçilemez'; end if;
  if (select count(*) from public.works where id = any(p_works) and category = p_category) <> n then raise exception 'Bütün eserler aynı kategoriden olmalı'; end if;
  insert into public.tournaments (title, category, size, hours_per_round) values (p_title, p_category, n, greatest(1, least(p_hours, 168))) returning id into tid;
  for i in 1 .. n / 2 loop
    insert into public.duels (work_a, work_b, ends_at, tournament_id, t_round, t_slot, created_by)
    values (p_works[i], p_works[n + 1 - i], now() + make_interval(hours => greatest(1, least(p_hours, 168))), tid, 1, i - 1, auth.uid());
  end loop;
  return tid;
end $$;

-- Tur bitince kazananları eşleştirip sonraki turu aç; final bitince şampiyonu yaz
create or replace function public.advance_tournaments() returns int
language plpgsql security definer set search_path = '' as $$
declare t record; w bigint[]; d record; n int := 0; i int;
begin
  for t in select * from public.tournaments where status = 'active' loop
    if exists (select 1 from public.duels where tournament_id = t.id and t_round = t.round and status = 'active') then continue; end if;
    w := array[]::bigint[];
    for d in select du.*, wa.elo ea, wb.elo eb from public.duels du join public.works wa on wa.id = du.work_a join public.works wb on wb.id = du.work_b
             where du.tournament_id = t.id and du.t_round = t.round order by du.t_slot loop
      w := w || coalesce(d.winner, case when d.eb > d.ea then d.work_b else d.work_a end);
    end loop;
    if coalesce(array_length(w, 1), 0) = 0 then continue; end if;
    if array_length(w, 1) = 1 then
      update public.tournaments set status = 'done', champion = w[1] where id = t.id;
    else
      for i in 1 .. array_length(w, 1) / 2 loop
        insert into public.duels (work_a, work_b, ends_at, tournament_id, t_round, t_slot)
        values (w[2 * i - 1], w[2 * i], now() + make_interval(hours => t.hours_per_round), t.id, t.round + 1, i - 1);
      end loop;
      update public.tournaments set round = round + 1 where id = t.id;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

revoke execute on function public.create_tournament(text, text, bigint[], int) from public, anon;
grant execute on function public.create_tournament(text, text, bigint[], int) to authenticated;
revoke execute on function public.advance_tournaments() from public, anon, authenticated;
select cron.schedule('ikilem-advance-tournaments', '* * * * *', $$select public.advance_tournaments()$$);

-- ---------- "Neden bunu seçtin?" ----------
create table public.duel_reasons (
  id bigint generated always as identity primary key,
  duel_id bigint not null references public.duels(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  choice char(1) not null check (choice in ('a','b')),
  body text not null check (char_length(body) between 2 and 140),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (duel_id, user_id)
);
create index duel_reasons_duel on public.duel_reasons (duel_id, hidden, created_at desc);
create index duel_reasons_user on public.duel_reasons (user_id);
create table public.reason_reports (
  reason_id bigint not null references public.duel_reasons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reason_id, user_id)
);
create index reason_reports_user on public.reason_reports (user_id);
alter table public.duel_reasons enable row level security;
alter table public.reason_reports enable row level security;
create policy reasons_admin_read on public.duel_reasons for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Not yaz: yalnızca o düelloda oy verenler, oyuyla aynı tarafa; bir kez yazılır, sonradan düzenlenebilir
create or replace function public.add_reason(p_duel bigint, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare c char(1); b text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
  select choice into c from public.votes where duel_id = p_duel and user_id = auth.uid();
  if c is null then raise exception 'Not yazmak için önce oy ver'; end if;
  if char_length(b) < 2 or char_length(b) > 140 then raise exception 'Not 2 ile 140 karakter arasında olmalı'; end if;
  if b ~* '(https?://|www\.)' then raise exception 'Notlarda bağlantı paylaşılamaz'; end if;
  insert into public.duel_reasons (duel_id, user_id, choice, body) values (p_duel, auth.uid(), c, b)
  on conflict (duel_id, user_id) do update set body = excluded.body, created_at = now();
end $$;

create or replace function public.duel_reasons_list(p_duel bigint)
returns table (id bigint, choice char(1), body text, username text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = '' as $$
  select r.id, r.choice, r.body, p.username, r.created_at, r.user_id = auth.uid()
  from public.duel_reasons r join public.profiles p on p.id = r.user_id
  where r.duel_id = p_duel and not r.hidden
  order by r.created_at desc limit 30
$$;

-- Bildir: 3 farklı üye bildirirse not otomatik gizlenir
create or replace function public.report_reason(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
  insert into public.reason_reports (reason_id, user_id) values (p_id, auth.uid()) on conflict do nothing;
  if (select count(*) from public.reason_reports where reason_id = p_id) >= 3 then
    update public.duel_reasons set hidden = true where id = p_id;
  end if;
end $$;

create or replace function public.admin_hide_reason(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  update public.duel_reasons set hidden = true where id = p_id;
end $$;

-- ---------- Üye sırası (rozet için) ----------
create or replace function public.my_member_no() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.profiles p, public.profiles me
  where me.id = auth.uid() and (p.created_at, p.id) <= (me.created_at, me.id)
$$;

revoke execute on function public.add_reason(bigint, text) from public, anon;
revoke execute on function public.report_reason(bigint) from public, anon;
revoke execute on function public.admin_hide_reason(bigint) from public, anon;
revoke execute on function public.my_member_no() from public, anon;
grant execute on function public.add_reason(bigint, text) to authenticated;
grant execute on function public.report_reason(bigint) to authenticated;
grant execute on function public.admin_hide_reason(bigint) to authenticated;
grant execute on function public.my_member_no() to authenticated;
grant execute on function public.duel_reasons_list(bigint) to anon, authenticated;
