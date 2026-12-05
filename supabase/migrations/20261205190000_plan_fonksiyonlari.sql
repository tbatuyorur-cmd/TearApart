-- Planlayıcının veritabanı tarafı (#25). Plan kodda kurulur (backend/lib/planlayici.ts);
-- bu iki fonksiyon veriyi tek seferde getirir ve sonucu tek seferde yazar.
-- Yalnızca backend (service_role) çağırabilir.

-- Bir kullanıcının planı için gereken her şey. Kullanıcı yoksa null.
create function public.plan_verisi(p_kullanici uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'kullanici', jsonb_build_object('gunluk_dakika', u.gunluk_dakika, 'uygun_gunler', to_jsonb(u.uygun_gunler)),
    'sinavlar', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'ders', d.ad, 'tur', s.tur, 'tarih', s.tarih) order by s.tarih)
      from public.sinavlar s join public.dersler d on d.id = s.ders_id
      where d.kullanici_id = u.id
    ), '[]'::jsonb),
    -- Sınava bağlı olmayan konuların adımları planlanamaz (son günü yok); bunlar dışarıda kalır.
    -- sira: konu sırası × 1000 + adım sırası; küçültülmüş adım ana adımın hemen önüne geçer.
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
    -- Kişisel katsayı için son 10 bitmiş adım, eskiden yeniye.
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

-- Planı kaydeder: p_gunler = { "<adim_id>": "YYYY-MM-DD" | null }. Yalnızca değişen ve bu kullanıcıya ait
-- bekleyen adımlar güncellenir. Güncellenen satır sayısını döner.
create function public.plan_kaydet(p_kullanici uuid, p_gunler jsonb)
returns integer
language sql
security invoker
set search_path = ''
as $$
  with yeni as (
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
revoke execute on function public.plan_kaydet(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.plan_verisi(uuid) to service_role;
grant execute on function public.plan_kaydet(uuid, jsonb) to service_role;
