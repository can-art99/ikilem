-- Ziyaret sayacı ve admin istatistikleri
create table public.site_visits (
  day date not null default (now() at time zone 'Europe/Istanbul')::date,
  vid text not null check (vid ~ '^[a-z0-9-]{8,40}$'),
  created_at timestamptz not null default now(),
  primary key (day, vid)
);
alter table public.site_visits enable row level security;
-- Doğrudan erişim yok; yalnızca aşağıdaki fonksiyonlar.

create or replace function public.track_visit(p_vid text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_vid is null or p_vid !~ '^[a-z0-9-]{8,40}$' then return; end if;
  -- kötüye kullanıma karşı günlük üst sınır
  if (select count(*) from site_visits where day = (now() at time zone 'Europe/Istanbul')::date) > 200000 then return; end if;
  insert into site_visits(vid) values (p_vid) on conflict do nothing;
end $$;
revoke all on function public.track_visit(text) from public;
grant execute on function public.track_visit(text) to anon, authenticated;

create or replace function public.admin_stats()
returns json language plpgsql stable security definer set search_path = public as $$
declare tz text := 'Europe/Istanbul'; today date := (now() at time zone 'Europe/Istanbul')::date; r json;
begin
  if not public.is_admin() then raise exception 'Bu işlem için yetkin yok.'; end if;
  select json_build_object(
    'visitors_today', (select count(*) from site_visits where day = today),
    'visitors_7d', (select count(distinct vid) from site_visits where day > today - 7),
    'visitors_30d', (select count(distinct vid) from site_visits where day > today - 30),
    'users_total', (select count(*) from profiles),
    'users_today', (select count(*) from profiles where (created_at at time zone tz)::date = today),
    'duel_votes_total', (select count(*) from votes),
    'duel_votes_today', (select count(*) from votes where (created_at at time zone tz)::date = today),
    'nat_votes_total', (select count(*) from national_votes where status <> 'void'),
    'nat_votes_today', (select count(*) from national_votes where (updated_at at time zone tz)::date = today),
    'active_duels', (select count(*) from duels where status = 'active'),
    'ending_24h', (select count(*) from duels where status = 'active' and ends_at < now() + interval '24 hours'),
    'open_cups', (select count(*) from tournaments where status = 'active'),
    'pending_sugg', (select count(*) from suggestions where status = 'pending'),
    'quarantine', (select count(*) from national_votes where status = 'quarantine' and not reviewed),
    'reasons', (select count(*) from duel_reasons),
    'daily', (select coalesce(json_agg(x order by x.day), '[]') from (
        select d::date as day,
          (select count(*) from site_visits v where v.day = d::date) as visitors,
          (select count(*) from votes v where (v.created_at at time zone tz)::date = d::date) as duel_votes,
          (select count(*) from national_votes v where (v.created_at at time zone tz)::date = d::date) as nat_votes,
          (select count(*) from profiles p where (p.created_at at time zone tz)::date = d::date) as signups
        from generate_series(today - 13, today, interval '1 day') d) x),
    'top_duels', (select coalesce(json_agg(x), '[]') from (
        select d.id, wa.title as a, wb.title as b, wa.category, d.votes_a, d.votes_b, d.ends_at
        from duels d join works wa on wa.id = d.work_a join works wb on wb.id = d.work_b
        where d.status = 'active' order by d.votes_a + d.votes_b desc, d.ends_at limit 8) x),
    'topics', (select coalesce(json_agg(x order by x.sort), '[]') from (
        select t.id, t.title, t.sort,
          (select count(*) from national_votes v where v.topic_id = t.id and v.status = 'ok') as total,
          (select c.title from national_votes v join candidates c on c.id = v.candidate_id
             where v.topic_id = t.id and v.status = 'ok' group by c.title order by count(*) desc limit 1) as leader,
          (select count(*) from national_votes v where v.topic_id = t.id and v.status = 'ok'
             group by v.candidate_id order by count(*) desc limit 1) as leader_votes
        from topics t where t.status = 'active') x)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
