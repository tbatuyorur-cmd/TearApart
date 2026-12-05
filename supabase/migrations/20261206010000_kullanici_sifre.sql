-- Kayıtta şifre istenir; düz metin değil, scrypt özeti saklanır ("scrypt$tuz$özet", backend/lib/kayit.ts).
-- Boş olabilir: bu sütundan önce kayıt olanların (demo dahil) şifresi yok. Giriş ekranı henüz yok.
alter table public.kullanicilar add column sifre_ozeti text;
