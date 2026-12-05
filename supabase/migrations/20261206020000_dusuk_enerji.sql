-- "Bugün enerjim düşük" (POST /api/bugun/enerji): işaretlendiği gün planlayıcı bugünü hafifletir.
-- Gün olarak saklanır; ertesi gün kendiliğinden geçersiz olur, sıfırlamaya gerek yok.

alter table public.kullanicilar add column dusuk_enerji_gun date;

-- plan_verisi'ne dusuk_enerji_gun eklendi; gerisi 20261205210000_plan_mesaji.sql ile aynı.
create or replace function public.plan_verisi(p_kullanici uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'kullanici', jsonb_build_object('gunluk_dakika', u.gunluk_dakika, 'uygun_gunler', to_jsonb(u.uygun_gunler),
                                  'dusuk_enerji_gun', u.dusuk_enerji_gun),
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
