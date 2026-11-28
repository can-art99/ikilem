-- Otomatik düello: her kategoride belirli sayıda açık düello tutar, eşleşmeleri çeşitlendirir
create table if not exists public.auto_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default true,
  per_category int not null default 6 check (per_category between 0 and 20),
  repeat_days int not null default 60 check (repeat_days between 0 and 365)
);
insert into public.auto_settings default values on conflict do nothing;
alter table public.auto_settings enable row level security;
create policy "auto_settings admin read" on public.auto_settings for select using (public.is_admin());

create or replace function public.auto_fill_duels() returns int
language plpgsql security definer set search_path = public as $$
declare cfg auto_settings; c text; need int; made int := 0; i int; a works; b works; hrs int; flip boolean;
begin
  select * into cfg from auto_settings where id = 1;
  if not found or not cfg.enabled then return 0; end if;
  for c in select category from works group by category having count(*) >= 4 loop
    select cfg.per_category - count(*) into need from duels d join works x on x.id = d.work_a
      where x.category = c and d.status = 'active' and d.tournament_id is null;
    -- her turda kategori başına en fazla 2 düello açılır; bitiş saatleri böylece dağılır
    for i in 1 .. least(greatest(need, 0), 2) loop
      -- A: şu an düelloda olmayan, en az düelloya çıkmış eser (yeni eklenenler öne geçer)
      select w.* into a from works w
        where w.category = c
          and not exists (select 1 from duels d where d.status = 'active' and (d.work_a = w.id or d.work_b = w.id))
        order by (select count(*) from duels d where d.work_a = w.id or d.work_b = w.id), random()
        limit 1;
      exit when a.id is null;
      -- B: düelloda olmayan, A ile son günlerde karşılaşmamış, puanı yakın eser (biraz rastgelelikle)
      select w.* into b from works w
        where w.category = c and w.id <> a.id
          and not exists (select 1 from duels d where d.status = 'active' and (d.work_a = w.id or d.work_b = w.id))
          and not exists (select 1 from duels d where d.created_at > now() - make_interval(days => cfg.repeat_days)
                          and ((d.work_a = a.id and d.work_b = w.id) or (d.work_a = w.id and d.work_b = a.id)))
        order by abs(w.elo - a.elo) + random() * 160, (select count(*) from duels d where d.work_a = w.id or d.work_b = w.id)
        limit 1;
      exit when b.id is null;
      hrs := (array[24, 36, 48, 72])[1 + floor(random() * 4)::int];
      flip := random() < .5;
      insert into duels (work_a, work_b, ends_at) values
        (case when flip then b.id else a.id end, case when flip then a.id else b.id end, now() + make_interval(hours => hrs));
      made := made + 1;
      a := null; b := null;
    end loop;
  end loop;
  -- Günün düellosu: açık bir öne çıkan yoksa, en az 12 saati kalan düellolardan en güçlü eşleşmeyi seç
  if not exists (select 1 from duels where status = 'active' and featured) then
    update duels set featured = true where id = (
      select d.id from duels d join works x on x.id = d.work_a join works y on y.id = d.work_b
      where d.status = 'active' and d.tournament_id is null and d.ends_at > now() + interval '12 hours'
      order by x.elo + y.elo - abs(x.elo - y.elo) + random() * 100 desc limit 1);
  end if;
  return made;
end $$;
revoke all on function public.auto_fill_duels() from public, anon, authenticated;

-- Admin ayarı
create or replace function public.admin_auto_settings(p_enabled boolean, p_per int, p_repeat int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Bu işlem için yetkin yok.'; end if;
  update auto_settings set enabled = p_enabled, per_category = greatest(0, least(p_per, 20)), repeat_days = greatest(0, least(p_repeat, 365)) where id = 1;
end $$;
revoke all on function public.admin_auto_settings(boolean, int, int) from public, anon;
grant execute on function public.admin_auto_settings(boolean, int, int) to authenticated;

select cron.schedule('ikilem-auto-duels', '*/20 * * * *', $$select public.auto_fill_duels()$$);
