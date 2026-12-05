-- Kurulumda konu listesini düzeltme (#32): öğrencinin gönderdiği liste dersin konu listesi olur.
-- Tek işlem: ya hepsi uygulanır ya hiçbiri.
--   id'li öğe   → o konu güncellenir (ad, sıra, önem, sınav)
--   id'siz öğe  → yeni konu eklenir
--   listede olmayan konu → silinir (bekleyen adımları da silinir)
-- Hata kodları (route bunları HTTP koduna çevirir):
--   TA404: ders yok ya da bu kullanıcının değil
--   TA400: liste başka dersin konusunu ya da sınavını gösteriyor
--   TA409: silinmek istenen konuda bitirilmiş adım var (puan ve rozet geçmişi kaybolmasın)

create function public.konulari_degistir(p_kullanici uuid, p_ders uuid, p_konular jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_tutulan uuid[];
begin
  if not exists (select 1 from public.dersler where id = p_ders and kullanici_id = p_kullanici) then
    raise exception 'Ders bulunamadı.' using errcode = 'TA404';
  end if;

  select coalesce(array_agg((k->>'id')::uuid), '{}') into v_tutulan
  from jsonb_array_elements(p_konular) k
  where k->>'id' is not null;

  if exists (
    select 1 from unnest(v_tutulan) t(id)
    where not exists (select 1 from public.konular where id = t.id and ders_id = p_ders)
  ) then
    raise exception 'Listede bu derse ait olmayan bir konu var.' using errcode = 'TA400';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_konular) k
    where k->>'sinav_id' is not null
      and not exists (select 1 from public.sinavlar where id = (k->>'sinav_id')::uuid and ders_id = p_ders)
  ) then
    raise exception 'Listede bu derse ait olmayan bir sınav var.' using errcode = 'TA400';
  end if;

  if exists (
    select 1 from public.konular ko
    join public.adimlar a on a.konu_id = ko.id
    where ko.ders_id = p_ders and ko.id <> all (v_tutulan) and a.durum = 'bitti'
  ) then
    raise exception 'Bitirdiğin adımları olan bir konu silinemez.' using errcode = 'TA409';
  end if;

  delete from public.konular where ders_id = p_ders and id <> all (v_tutulan);

  update public.konular ko
  set ad = k->>'ad',
      sira = (k->>'sira')::int,
      onem = (k->>'onem')::smallint,
      sinav_id = (k->>'sinav_id')::uuid
  from jsonb_array_elements(p_konular) k
  where k->>'id' is not null and ko.id = (k->>'id')::uuid;

  insert into public.konular (ders_id, ad, sira, onem, sinav_id)
  select p_ders, k->>'ad', (k->>'sira')::int, (k->>'onem')::smallint, (k->>'sinav_id')::uuid
  from jsonb_array_elements(p_konular) k
  where k->>'id' is null;
end;
$$;

revoke execute on function public.konulari_degistir(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.konulari_degistir(uuid, uuid, jsonb) to service_role;
