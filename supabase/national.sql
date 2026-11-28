-- Türkiye geneli oylama: konular, adaylar, kişi başı tek oy (bir kez değiştirilebilir),
-- şehir bazlı sonuçlar ve manipülasyon korumaları.

alter table public.profiles
  add column city smallint check (city between 1 and 81),
  add column city_set_at timestamptz,
  add column phone_verified boolean not null default false;

create table public.app_settings (
  id int primary key default 1 check (id = 1),
  require_phone boolean not null default false,      -- SMS doğrulaması açılınca true
  min_account_age_hours int not null default 24,      -- yeni hesapların oyu bu süreden sonra sayılır
  ip_burst_limit int not null default 10,             -- aynı ağdan, aynı konuda pencere içindeki oy sınırı
  ip_burst_window_minutes int not null default 60
);
insert into public.app_settings default values;

create table public.topics (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  title text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 300),
  status text not null default 'active' check (status in ('active','closed')),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.candidates (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  subtitle text check (char_length(subtitle) <= 120),
  color text not null default '#8a8a93' check (color ~ '^#[0-9a-fA-F]{6}$'),
  sort int not null default 0
);
create unique index candidates_topic_title on public.candidates (topic_id, lower(title));

create table public.national_votes (
  topic_id bigint not null references public.topics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  candidate_id bigint not null references public.candidates(id) on delete cascade,
  city smallint not null check (city between 1 and 81),
  changes smallint not null default 0,
  status text not null default 'ok' check (status in ('ok','quarantine','void')),
  reviewed boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (topic_id, user_id)
);
create index nv_count on public.national_votes (topic_id, status, candidate_id, city);
create index nv_ip on public.national_votes (topic_id, ip_hash, updated_at);
create index nv_user on public.national_votes (user_id);
create index nv_candidate on public.national_votes (candidate_id);

-- İsteği yapan ağın kaba izi: IPv4'te ilk üç blok, IPv6'da ilk dört blok, tek yönlü özet.
-- Tam IP adresi saklanmaz.
create or replace function public.request_net_hash() returns text
language plpgsql stable set search_path = '' as $$
declare h json; ip text;
begin
  h := nullif(current_setting('request.headers', true), '')::json;
  ip := trim(split_part(coalesce(h->>'x-forwarded-for', h->>'x-real-ip', ''), ',', 1));
  if ip = '' then return null; end if;
  if position(':' in ip) > 0 then ip := array_to_string((string_to_array(ip, ':'))[1:4], ':');
  else ip := regexp_replace(ip, '\.\d+$', ''); end if;
  return left(md5('ikilem-net:' || ip), 16);
end $$;

-- Şehir seçimi: ilk seçim serbest, sonra yılda bir değişiklik
create or replace function public.set_city(p_city int) returns void
language plpgsql security definer set search_path = '' as $$
declare cur public.profiles;
begin
  if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
  if p_city is null or p_city < 1 or p_city > 81 then raise exception 'Geçersiz şehir'; end if;
  select * into cur from public.profiles where id = auth.uid();
  if cur.city = p_city then return; end if;
  if cur.city is not null and cur.city_set_at > now() - interval '365 days' then
    raise exception 'Şehrini yılda bir kez değiştirebilirsin';
  end if;
  update public.profiles set city = p_city, city_set_at = now() where id = auth.uid();
end $$;

-- Oy ver: konu başına tek oy, bir kez değiştirilebilir
create or replace function public.cast_vote(p_topic bigint, p_candidate bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); pr public.profiles; s public.app_settings; v public.national_votes; net text;
begin
  if me is null then raise exception 'Giriş gerekli'; end if;
  select * into pr from public.profiles where id = me;
  if pr.city is null then raise exception 'Önce şehrini seç'; end if;
  select * into s from public.app_settings where id = 1;
  if s.require_phone and not pr.phone_verified then raise exception 'Oy vermek için telefon doğrulaması gerekli'; end if;
  if not exists (select 1 from public.topics where id = p_topic and status = 'active') then raise exception 'Bu konu oylamaya kapalı'; end if;
  if not exists (select 1 from public.candidates where id = p_candidate and topic_id = p_topic) then raise exception 'Geçersiz aday'; end if;
  net := public.request_net_hash();
  select * into v from public.national_votes where topic_id = p_topic and user_id = me for update;
  if not found then
    insert into public.national_votes (topic_id, user_id, candidate_id, city, ip_hash)
    values (p_topic, me, p_candidate, pr.city, net);
    return json_build_object('candidate_id', p_candidate, 'changes', 0);
  end if;
  if v.candidate_id = p_candidate then return json_build_object('candidate_id', p_candidate, 'changes', v.changes); end if;
  if v.changes >= 1 then raise exception 'Bu konudaki oy değiştirme hakkını kullandın'; end if;
  update public.national_votes set candidate_id = p_candidate, changes = 1, updated_at = now(), ip_hash = net
  where topic_id = p_topic and user_id = me;
  return json_build_object('candidate_id', p_candidate, 'changes', 1);
end $$;

-- Sayılan oy: durumu 'ok' ve hesabı yeterince eski
create or replace function public.topic_results(p_topic bigint, p_city int default null)
returns table (candidate_id bigint, votes bigint)
language sql stable security definer set search_path = '' as $$
  select c.id, count(v.user_id)
  from public.candidates c
  left join public.national_votes v on v.candidate_id = c.id and v.status = 'ok'
    and (p_city is null or v.city = p_city)
    and exists (select 1 from public.profiles p, public.app_settings s
                where p.id = v.user_id and p.created_at <= now() - make_interval(hours => s.min_account_age_hours))
  where c.topic_id = p_topic
  group by c.id
$$;

create or replace function public.city_winners(p_topic bigint)
returns table (city smallint, candidate_id bigint, votes bigint, total bigint)
language sql stable security definer set search_path = '' as $$
  with counted as (
    select v.city, v.candidate_id, count(*) n
    from public.national_votes v
    join public.profiles p on p.id = v.user_id
    cross join public.app_settings s
    where v.topic_id = p_topic and v.status = 'ok'
      and p.created_at <= now() - make_interval(hours => s.min_account_age_hours)
    group by v.city, v.candidate_id
  )
  select distinct on (c.city) c.city, c.candidate_id, c.n, sum(c.n) over (partition by c.city)
  from counted c order by c.city, c.n desc, c.candidate_id
$$;

create or replace function public.city_summary(p_city int)
returns table (topic_id bigint, candidate_id bigint, votes bigint, total bigint)
language sql stable security definer set search_path = '' as $$
  with counted as (
    select v.topic_id, v.candidate_id, count(*) n
    from public.national_votes v
    join public.profiles p on p.id = v.user_id
    cross join public.app_settings s
    where v.city = p_city and v.status = 'ok'
      and p.created_at <= now() - make_interval(hours => s.min_account_age_hours)
    group by v.topic_id, v.candidate_id
  )
  select distinct on (c.topic_id) c.topic_id, c.candidate_id, c.n, sum(c.n) over (partition by c.topic_id)
  from counted c order by c.topic_id, c.n desc, c.candidate_id
$$;

-- Anormallik taraması: aynı ağdan kısa sürede yığılan oylar karantinaya alınır (silinmez)
create or replace function public.flag_vote_bursts() returns int
language plpgsql security definer set search_path = '' as $$
declare s public.app_settings; n int;
begin
  select * into s from public.app_settings where id = 1;
  with bursts as (
    select topic_id, ip_hash from public.national_votes
    where ip_hash is not null and status = 'ok' and not reviewed
      and updated_at > now() - make_interval(mins => s.ip_burst_window_minutes)
    group by topic_id, ip_hash having count(*) > s.ip_burst_limit
  )
  update public.national_votes v set status = 'quarantine'
  from bursts b
  where v.topic_id = b.topic_id and v.ip_hash = b.ip_hash and v.status = 'ok' and not v.reviewed
    and v.updated_at > now() - make_interval(mins => s.ip_burst_window_minutes);
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.quarantine_groups()
returns table (topic_id bigint, ip_hash text, votes bigint, first_at timestamptz, last_at timestamptz, top_candidate bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  return query
    select v.topic_id, v.ip_hash, count(*), min(v.updated_at), max(v.updated_at), mode() within group (order by v.candidate_id)
    from public.national_votes v where v.status = 'quarantine'
    group by v.topic_id, v.ip_hash order by count(*) desc;
end $$;

create or replace function public.resolve_quarantine(p_topic bigint, p_ip_hash text, p_action text) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  if p_action not in ('ok','void') then raise exception 'Geçersiz işlem'; end if;
  update public.national_votes set status = p_action, reviewed = true
  where topic_id = p_topic and ip_hash is not distinct from p_ip_hash and status = 'quarantine';
  get diagnostics n = row_count;
  return n;
end $$;

-- Yetkiler
revoke execute on function public.request_net_hash() from public, anon, authenticated;
revoke execute on function public.flag_vote_bursts() from public, anon, authenticated;
revoke execute on function public.set_city(int) from public, anon;
revoke execute on function public.cast_vote(bigint, bigint) from public, anon;
revoke execute on function public.quarantine_groups() from public, anon;
revoke execute on function public.resolve_quarantine(bigint, text, text) from public, anon;
grant execute on function public.set_city(int) to authenticated;
grant execute on function public.cast_vote(bigint, bigint) to authenticated;
grant execute on function public.quarantine_groups() to authenticated;
grant execute on function public.resolve_quarantine(bigint, text, text) to authenticated;
grant execute on function public.topic_results(bigint, int) to anon, authenticated;
grant execute on function public.city_winners(bigint) to anon, authenticated;
grant execute on function public.city_summary(int) to anon, authenticated;

alter table public.app_settings enable row level security;
alter table public.topics enable row level security;
alter table public.candidates enable row level security;
alter table public.national_votes enable row level security;

create policy settings_read on public.app_settings for select using (true);
create policy settings_admin on public.app_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy topics_read on public.topics for select using (true);
create policy topics_admin_insert on public.topics for insert to authenticated with check ((select public.is_admin()));
create policy topics_admin_update on public.topics for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy topics_admin_delete on public.topics for delete to authenticated using ((select public.is_admin()));
create policy cand_read on public.candidates for select using (true);
create policy cand_admin_insert on public.candidates for insert to authenticated with check ((select public.is_admin()));
create policy cand_admin_update on public.candidates for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy cand_admin_delete on public.candidates for delete to authenticated using ((select public.is_admin()));
-- Oylar sadece cast_vote ile yazılır; kullanıcı yalnızca kendi oyunu görür
create policy nv_read_own on public.national_votes for select to authenticated using (user_id = (select auth.uid()));

select cron.schedule('ikilem-flag-bursts', '*/5 * * * *', $$select public.flag_vote_bursts()$$);
