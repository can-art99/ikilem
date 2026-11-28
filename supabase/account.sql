-- Hesap silme (KVKK: kullanıcının verisini silme hakkı)
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Önce giriş yapmalısın.'; end if;
  -- Bağlı tüm kayıtlar (profil, oylar, Türkiye oyları, notlar, öneriler) ON DELETE CASCADE ile silinir.
  -- Düellolardaki toplam oy sayıları kimliksiz istatistik olarak kalır.
  update public.duels set created_by = null where created_by = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Ziyaret sayım kayıtları en fazla bir yıl tutulur (gizlilik metnindeki taahhüt)
select cron.schedule('ikilem-clean-visits', '17 3 * * *', $$delete from public.site_visits where day < current_date - 365$$);
