-- Acil Yardım sohbetinden öğrenilen kısa çalışma alışkanlığı notları. Sonraki sohbetlere verilir.
-- Kullanıcı satırında durduğu için "Verilerimi sil" ile birlikte silinir.
alter table public.kullanicilar add column kisisel_notlar text
  check (char_length(kisisel_notlar) <= 600);
