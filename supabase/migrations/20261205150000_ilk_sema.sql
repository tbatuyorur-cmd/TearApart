-- TearApart ilk şema (#2). Tasarım: docs/backend-tasarim.md, bölüm 3.
--
-- Erişim modeli: frontend veritabanına doğrudan bağlanmaz; yalnızca backend, service_role anahtarıyla bağlanır.
-- Bu yüzden her tabloda RLS açık ve hiç politika yok: anon/authenticated anahtarlar hiçbir satırı göremez,
-- service_role RLS'i atlar. Supabase Auth eklenince kullanıcı bazlı politikalar yazılır.
--
-- shortcut: kimlikler gen_random_uuid() (rastgele, v4). Postgres 17'de uuidv7() yok; hackathon ölçeğinde
-- indeks parçalanması önemsiz. Büyük veri olursa uuidv7'ye geçilir.

create extension if not exists vector with schema extensions;

create table public.kullanicilar (
  id uuid primary key default gen_random_uuid(),
  takma_ad text not null,
  riza_surumu text not null,
  riza_zamani timestamptz not null default now(),
  gunluk_dakika integer not null default 60 check (gunluk_dakika between 10 and 600),
  uygun_gunler smallint[] not null default '{1,2,3,4,5,6,7}'
    check (uygun_gunler <@ '{1,2,3,4,5,6,7}'::smallint[]),
  verimli_saatler text,
  haftalik_hedef_gun smallint not null default 4 check (haftalik_hedef_gun between 1 and 7),
  olusturma timestamptz not null default now()
);

create table public.dersler (
  id uuid primary key default gen_random_uuid(),
  kullanici_id uuid not null references public.kullanicilar (id) on delete cascade,
  ad text not null,
  renk text,
  olusturma timestamptz not null default now()
);
create index dersler_kullanici_id_idx on public.dersler (kullanici_id);

create table public.sinavlar (
  id uuid primary key default gen_random_uuid(),
  ders_id uuid not null references public.dersler (id) on delete cascade,
  tur text not null check (tur in ('vize', 'final', 'quiz', 'odev')),
  tarih date not null
);
create index sinavlar_ders_id_idx on public.sinavlar (ders_id);

create table public.belgeler (
  id uuid primary key default gen_random_uuid(),
  ders_id uuid not null references public.dersler (id) on delete cascade,
  tur text not null check (tur in ('syllabus', 'slayt')),
  dosya_yolu text not null, -- Storage'daki yol: belgeler/<kullanici_id>/<belge_id>.pdf
  durum text not null default 'isleniyor' check (durum in ('isleniyor', 'hazir', 'hata')),
  hata_mesaji text,
  olusturma timestamptz not null default now()
);
create index belgeler_ders_id_idx on public.belgeler (ders_id);

-- RAG parçaları. 1024 boyut: baai/bge-m3 embedding modeli.
-- shortcut: vektör indeksi yok; ders başına birkaç yüz parça için tam tarama hem hızlı hem kesin.
-- Binlerce parça olursa HNSW indeksi eklenir.
create table public.belge_parcalari (
  id bigint generated always as identity primary key,
  belge_id uuid not null references public.belgeler (id) on delete cascade,
  sayfa_bas integer not null,
  sayfa_bit integer not null,
  metin text not null,
  embedding extensions.vector(1024) not null,
  check (sayfa_bas between 1 and sayfa_bit)
);
create index belge_parcalari_belge_id_idx on public.belge_parcalari (belge_id);

create table public.konular (
  id uuid primary key default gen_random_uuid(),
  ders_id uuid not null references public.dersler (id) on delete cascade,
  sinav_id uuid references public.sinavlar (id) on delete set null,
  ad text not null,
  sira integer not null,
  onem smallint not null default 2 check (onem between 1 and 3)
);
create index konular_ders_id_idx on public.konular (ders_id);
create index konular_sinav_id_idx on public.konular (sinav_id);

create table public.adimlar (
  id uuid primary key default gen_random_uuid(),
  kullanici_id uuid not null references public.kullanicilar (id) on delete cascade,
  konu_id uuid not null references public.konular (id) on delete cascade,
  ust_adim_id uuid references public.adimlar (id) on delete cascade, -- "odağım dağıldı" ile küçültülen adımın kaynağı
  metin text not null,
  tur text not null check (tur in ('oku', 'ozetle', 'soru_coz', 'tekrar')),
  ai_tahmini_dk smallint not null check (ai_tahmini_dk between 1 and 120),
  zorluk smallint not null default 2 check (zorluk between 1 and 3),
  sayfalar text,
  sira integer not null,
  planlanan_gun date,
  durum text not null default 'bekliyor' check (durum in ('bekliyor', 'basladi', 'bitti', 'opsiyonel')),
  kullanici_tahmini_dk smallint check (kullanici_tahmini_dk between 1 and 600),
  basladi_at timestamptz,
  bitti_at timestamptz,
  dagildi_sayisi smallint not null default 0,
  puan smallint not null default 0,
  bonus_puan smallint not null default 0,
  olusturma timestamptz not null default now(),
  check (bitti_at is null or basladi_at is null or bitti_at >= basladi_at)
);
-- "Bu kullanıcının bekleyen adımları" en sık sorgu; kullanici_id yabancı anahtarını da kapsar.
create index adimlar_kullanici_id_durum_idx on public.adimlar (kullanici_id, durum);
create index adimlar_konu_id_idx on public.adimlar (konu_id);
create index adimlar_ust_adim_id_idx on public.adimlar (ust_adim_id);

create table public.quiz_sorulari (
  id uuid primary key default gen_random_uuid(),
  adim_id uuid not null references public.adimlar (id) on delete cascade,
  soru text not null,
  secenekler jsonb not null check (jsonb_typeof(secenekler) = 'array' and jsonb_array_length(secenekler) = 4),
  dogru_index smallint not null check (dogru_index between 0 and 3),
  aciklama text not null,
  secilen_index smallint check (secilen_index between 0 and 3)
);
create index quiz_sorulari_adim_id_idx on public.quiz_sorulari (adim_id);

alter table public.kullanicilar enable row level security;
alter table public.dersler enable row level security;
alter table public.sinavlar enable row level security;
alter table public.belgeler enable row level security;
alter table public.belge_parcalari enable row level security;
alter table public.konular enable row level security;
alter table public.adimlar enable row level security;
alter table public.quiz_sorulari enable row level security;

-- RAG araması: bir dersin parçaları arasında sorgu vektörüne en yakın olanlar (kosinüs uzaklığı).
-- supabase-js vektöre göre sıralayamadığı için fonksiyon olarak; yalnızca backend çağırabilir.
create function public.parca_ara(p_ders_id uuid, p_sorgu extensions.vector(1024), p_adet integer default 3)
returns table (id bigint, belge_id uuid, sayfa_bas integer, sayfa_bit integer, metin text, uzaklik double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.id, p.belge_id, p.sayfa_bas, p.sayfa_bit, p.metin,
         p.embedding operator(extensions.<=>) p_sorgu as uzaklik
  from public.belge_parcalari p
  join public.belgeler b on b.id = p.belge_id
  where b.ders_id = p_ders_id
  order by uzaklik
  limit least(greatest(p_adet, 1), 20);
$$;
revoke execute on function public.parca_ara(uuid, extensions.vector, integer) from public, anon, authenticated;
grant execute on function public.parca_ara(uuid, extensions.vector, integer) to service_role;

-- PDF'ler için özel (public olmayan) depolama alanı. Politika yok: yalnızca service_role erişir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('belgeler', 'belgeler', false, 20971520, array['application/pdf']);
