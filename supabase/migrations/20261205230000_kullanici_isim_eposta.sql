-- Kayıt: takma ad yerine isim + e-posta (#31). Şifre yok; kimlik yine tarayıcıdaki kullanici_id.
--
-- shortcut: e-posta benzersiz değil. Giriş olmadığı için benzersizlik, tarayıcı verisini silen öğrenciyi
-- aynı e-postayla yeniden kayıt olamaz hâle getirirdi. E-posta doğrulamalı giriş gelince benzersiz yapılır.

alter table public.kullanicilar rename column takma_ad to ad;

alter table public.kullanicilar add column eposta text;
update public.kullanicilar set eposta = 'demo@tearapart.test' where eposta is null;
alter table public.kullanicilar
  alter column eposta set not null,
  add constraint kullanicilar_eposta_bicim check (eposta ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' and eposta = lower(eposta));
