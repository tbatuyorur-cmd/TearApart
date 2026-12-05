-- Kaçırılan gün mesajı bütün gün görünsün (#5). Plan kaydedilince kaçırılan adımlar bugüne taşınır ve
-- "kaçırılan" görünümü kaybolur; mesaj o gün için kullanıcıda saklanır.

alter table public.kullanicilar
  add column plan_mesaji text,
  add column plan_mesaji_gun date;

create or replace function public.plan_verisi(p_kullanici uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'kullanici', jsonb_build_object('gunluk_dakika', u.gunluk_dakika, 'uygun_gunler', to_jsonb(u.uygun_gunler)),
    'plan_mesaji', jsonb_build_object('metin', u.plan_mesaji, 'gun', u.plan_mesaji_gun),
    'sinavlar', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'ders', d.ad, 'tur', s.tur, 'tarih', s.tarih) order by s.tarih)
      from public.sinavlar s join public.dersler d on d.id = s.ders_id
      where d.kullanici_id = u.id
    ), '[]'::jsonb),
    'bekleyenler', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id, 'ders', d.ad, 'konu', k.ad, 'metin', a.metin, 'tur', a.tur,
        'ai_tahmini_dk', a.ai_tahmini_dk, 'sayfalar', a.sayfalar, 'sinav_id', k.sinav_id,
        'sira', k.sira * 1000 + a.sira - case when a.ust_adim_id is null then 0 else 0.5 end,
        'durum', a.durum, 'planlanan_gun', a.planlanan_gun
      ))
      from public.adimlar a
      join public.konular k on k.id = a.konu_id
      join public.dersler d on d.id = k.ders_id
      where a.kullanici_id = u.id and a.durum in ('bekliyor', 'basladi') and k.sinav_id is not null
    ), '[]'::jsonb),
    'bitenler', coalesce((
      select jsonb_agg(jsonb_build_object('aiTahminiDk', b.ai_tahmini_dk, 'gercekDk', b.gercek_dk) order by b.bitti_at)
      from (
        select a.ai_tahmini_dk, a.bitti_at,
               greatest(1, round(extract(epoch from a.bitti_at - a.basladi_at) / 60))::int as gercek_dk
        from public.adimlar a
        where a.kullanici_id = u.id and a.durum = 'bitti' and a.basladi_at is not null and a.bitti_at is not null
        order by a.bitti_at desc
        limit 10
      ) b
    ), '[]'::jsonb)
  )
  from public.kullanicilar u
  where u.id = p_kullanici;
$$;

-- Yeni imza: mesaj verilirse o günün mesajı olarak saklanır.
drop function public.plan_kaydet(uuid, jsonb);
create function public.plan_kaydet(p_kullanici uuid, p_gunler jsonb, p_mesaj text default null, p_mesaj_gun date default null)
returns integer
language sql
security invoker
set search_path = ''
as $$
  with mesaj as (
    update public.kullanicilar
    set plan_mesaji = p_mesaj, plan_mesaji_gun = p_mesaj_gun
    where id = p_kullanici and p_mesaj is not null
    returning 1
  ), yeni as (
    select key::uuid as id, (value #>> '{}')::date as gun
    from jsonb_each(p_gunler)
  ), guncel as (
    update public.adimlar a
    set planlanan_gun = y.gun
    from yeni y
    where a.id = y.id
      and a.kullanici_id = p_kullanici
      and a.durum in ('bekliyor', 'basladi')
      and a.planlanan_gun is distinct from y.gun
    returning 1
  )
  select count(*)::int from guncel;
$$;

revoke execute on function public.plan_verisi(uuid) from public, anon, authenticated;
revoke execute on function public.plan_kaydet(uuid, jsonb, text, date) from public, anon, authenticated;
grant execute on function public.plan_verisi(uuid) to service_role;
grant execute on function public.plan_kaydet(uuid, jsonb, text, date) to service_role;
