-- Yıldız sistemi: düello bitince kazanan tarafa oy verenler, günlük katılım, haftalık seri ve kupa şampiyonu tahmini yıldız getirir.
-- Seviyeler (istemcide de aynı): Çaylak 0, Meraklı 50, Takipçi 200, Eleştirmen 600, Usta 1500, Efsane 4000
-- Ayrıcalıklar: düello önerme 50 puan (Meraklı), Türkiye oyunu ikinci kez değiştirme 1500 puan (Usta)

alter table public.profiles add column if not exists points int not null default 0;

create table public.cup_predictions (
  user_id uuid not null references auth.users(id) on delete cascade,
  tournament_id bigint not null references public.tournaments(id) on delete cascade,
  work_id bigint not null references public.works(id) on delete cascade,
  points int,
  created_at timestamptz not null default now(),
  primary key (user_id, tournament_id)
);
create index cup_predictions_t on public.cup_predictions (tournament_id);
alter table public.cup_predictions enable row level security;
create policy cup_predictions_own on public.cup_predictions for select to authenticated using (user_id = (select auth.uid()));

create table public.points_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount int not null,
  reason text not null check (reason in ('win','draw','daily','streak','cup')),
  ref bigint not null,
  created_at timestamptz not null default now(),
  unique (user_id, reason, ref)
);
create index points_log_user_time on public.points_log (user_id, created_at desc);
create index points_log_time on public.points_log (created_at);
alter table public.points_log enable row level security;
create policy points_log_own on public.points_log for select to authenticated using (user_id = (select auth.uid()));

-- Toplam puanı profilde tut
create or replace function public.points_apply() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set points = points + new.amount where id = new.user_id;
  return new;
end $$;
create trigger points_apply after insert on public.points_log for each row execute function public.points_apply();
revoke all on function public.points_apply() from public, anon, authenticated;

-- Günlük katılım: günün ilk oyu +3, her 7 günlük seride +15
create or replace function public.award_daily(uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Europe/Istanbul')::date; r bigint := to_char(d, 'YYYYMMDD')::bigint; n int; s int := 0;
begin
  insert into public.points_log (user_id, amount, reason, ref) values (uid, 3, 'daily', r) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return; end if;
  loop
    exit when not exists (select 1 from public.points_log where user_id = uid and reason = 'daily' and ref = to_char(d - s, 'YYYYMMDD')::bigint);
    s := s + 1;
  end loop;
  if s > 0 and s % 7 = 0 then
    insert into public.points_log (user_id, amount, reason, ref) values (uid, 15, 'streak', r) on conflict do nothing;
  end if;
end $$;
revoke all on function public.award_daily(uuid) from public, anon, authenticated;

create or replace function public.on_vote_daily() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.award_daily(new.user_id);
  return new;
end $$;
create trigger votes_daily after insert on public.votes for each row execute function public.on_vote_daily();
create trigger national_votes_daily after insert on public.national_votes for each row execute function public.on_vote_daily();
revoke all on function public.on_vote_daily() from public, anon, authenticated;

-- Kupa tahminlerim
create or replace function public.my_cup_predictions() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce((select json_agg(json_build_object('tournament_id', c.tournament_id, 'work_id', c.work_id, 'points', c.points))
    from public.cup_predictions c where c.user_id = auth.uid()), '[]'::json);
$$;
revoke all on function public.my_cup_predictions() from public, anon;
grant execute on function public.my_cup_predictions() to authenticated;

-- Düello kapanınca kazanan tarafa oy verenlere yıldız: 4, çekişmeliyse (kazanan %55 altı) 6; berabere herkese 2
create or replace function public.settle_votes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare side text; tot int; share numeric; pts int;
begin
  if not (old.status = 'active' and new.status = 'closed') then return new; end if;
  tot := new.votes_a + new.votes_b; if tot = 0 then return new; end if;
  if new.winner is null then
    insert into public.points_log (user_id, amount, reason, ref)
      select user_id, 2, 'draw', new.id from public.votes where duel_id = new.id on conflict do nothing;
    return new;
  end if;
  side := case when new.winner = new.work_a then 'a' else 'b' end;
  share := (case when side = 'a' then new.votes_a else new.votes_b end)::numeric / tot;
  pts := case when share < 0.55 then 6 else 4 end;
  insert into public.points_log (user_id, amount, reason, ref)
    select user_id, pts, 'win', new.id from public.votes where duel_id = new.id and choice = side on conflict do nothing;
  return new;
end $$;
create trigger duels_settle after update of status on public.duels for each row execute function public.settle_votes();
revoke all on function public.settle_votes() from public, anon, authenticated;

-- Kupa şampiyonu tahmini: yalnızca ilk turda yapılır (ilk tur bitene kadar değiştirilebilir), doğruysa 40 puan
create or replace function public.predict_cup(p_tour bigint, p_work bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Giriş gerekli'; end if;
  if not exists (select 1 from public.tournaments where id = p_tour and status = 'active' and round = 1) then raise exception 'Şampiyon tahmini yalnızca ilk turda yapılabilir'; end if;
  if not exists (select 1 from public.duels where tournament_id = p_tour and t_round = 1 and p_work in (work_a, work_b)) then raise exception 'Bu eser kupada yok'; end if;
  insert into public.cup_predictions (user_id, tournament_id, work_id) values (me, p_tour, p_work)
  on conflict (user_id, tournament_id) do update set work_id = excluded.work_id, created_at = now();
end $$;
revoke all on function public.predict_cup(bigint, bigint) from public, anon;
grant execute on function public.predict_cup(bigint, bigint) to authenticated;

create or replace function public.settle_cup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if new.champion is null or old.champion is not distinct from new.champion then return new; end if;
  for r in select user_id from public.cup_predictions where tournament_id = new.id and work_id = new.champion loop
    insert into public.points_log (user_id, amount, reason, ref) values (r.user_id, 40, 'cup', new.id) on conflict do nothing;
  end loop;
  update public.cup_predictions set points = case when work_id = new.champion then 40 else 0 end where tournament_id = new.id;
  return new;
end $$;
create trigger tournaments_settle after update of champion on public.tournaments for each row execute function public.settle_cup();
revoke all on function public.settle_cup() from public, anon, authenticated;

-- Puan geçmişim ve sıram
create or replace function public.my_points() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'points', (select points from public.profiles where id = auth.uid()),
    'rank', (select count(*) + 1 from public.profiles where points > (select points from public.profiles where id = auth.uid())),
    'correct', (select count(*) from public.votes v join public.duels d on d.id = v.duel_id where v.user_id = auth.uid() and d.status = 'closed' and d.winner = case when v.choice = 'a' then d.work_a else d.work_b end),
    'settled', (select count(*) from public.votes v join public.duels d on d.id = v.duel_id where v.user_id = auth.uid() and d.status = 'closed'),
    'log', coalesce((select json_agg(x order by x.created_at desc) from (
      select l.amount, l.reason, l.ref, l.created_at,
        case when l.reason in ('win','draw') then (select wa.title || ' – ' || wb.title from public.duels d join public.works wa on wa.id = d.work_a join public.works wb on wb.id = d.work_b where d.id = l.ref)
             when l.reason = 'cup' then (select title from public.tournaments where id = l.ref) end as label
      from public.points_log l where l.user_id = auth.uid() order by l.created_at desc limit 30) x), '[]'::json));
$$;
revoke all on function public.my_points() from public, anon;
grant execute on function public.my_points() to authenticated;

-- Tahminci liderliği: p_days = 0 tüm zamanlar, aksi hâlde son p_days gün
create or replace function public.points_leaderboard(p_days int default 7) returns table (username text, pts bigint, total int)
language sql stable security definer set search_path = '' as $$
  select p.username, case when p_days = 0 then p.points::bigint else coalesce(sum(l.amount), 0) end as pts, p.points
  from public.profiles p
  left join public.points_log l on l.user_id = p.id and p_days > 0 and l.created_at > now() - make_interval(days => p_days)
  group by p.id
  having (case when p_days = 0 then p.points::bigint else coalesce(sum(l.amount), 0) end) > 0
  order by 2 desc, p.points desc, p.username limit 50;
$$;
revoke all on function public.points_leaderboard(int) from public;
grant execute on function public.points_leaderboard(int) to anon, authenticated;

-- Ayrıcalık: düello önermek için 50 puan (Meraklı)
drop policy if exists sugg_insert_own on public.suggestions;
create policy sugg_insert_own on public.suggestions for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending'
    and ((select points from public.profiles where id = (select auth.uid())) >= 50 or (select public.is_admin())));

-- Ayrıcalık: Usta (1500 puan) Türkiye oyunu iki kez değiştirebilir
create or replace function public.cast_vote(p_topic bigint, p_candidate bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); pr public.profiles; s public.app_settings; v public.national_votes; net text; lim int;
begin
  if me is null then raise exception 'Giriş gerekli'; end if;
  select * into pr from public.profiles where id = me;
  if pr.city is null then raise exception 'Önce şehrini seç'; end if;
  select * into s from public.app_settings where id = 1;
  if s.require_phone and not pr.phone_verified then raise exception 'Oy vermek için telefon doğrulaması gerekli'; end if;
  if not exists (select 1 from public.topics where id = p_topic and status = 'active') then raise exception 'Bu konu oylamaya kapalı'; end if;
  if not exists (select 1 from public.candidates where id = p_candidate and topic_id = p_topic) then raise exception 'Geçersiz aday'; end if;
  net := public.request_net_hash();
  lim := case when pr.points >= 1500 then 2 else 1 end;
  select * into v from public.national_votes where topic_id = p_topic and user_id = me for update;
  if not found then
    insert into public.national_votes (topic_id, user_id, candidate_id, city, ip_hash)
    values (p_topic, me, p_candidate, pr.city, net);
    return json_build_object('candidate_id', p_candidate, 'changes', 0, 'limit', lim);
  end if;
  if v.candidate_id = p_candidate then return json_build_object('candidate_id', p_candidate, 'changes', v.changes, 'limit', lim); end if;
  if v.changes >= lim then raise exception 'Bu konudaki oy değiştirme hakkını kullandın'; end if;
  update public.national_votes set candidate_id = p_candidate, changes = v.changes + 1, updated_at = now(), ip_hash = net
  where topic_id = p_topic and user_id = me;
  return json_build_object('candidate_id', p_candidate, 'changes', v.changes + 1, 'limit', lim);
end $$;
revoke execute on function public.cast_vote(bigint, bigint) from public, anon;
grant execute on function public.cast_vote(bigint, bigint) to authenticated;
