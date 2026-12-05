// MVP'de giriş yok: kullanici_id tarayıcıda tutulur (shared/api-sozlesmesi.md).
const ANAHTAR = "tearapart.kullanici_id";

// Eski sürüm sahte modda "demo" yazıyordu; gerçek backend uuid beklediği için yok sayılır (kurulum yeniden açılır).
export const kullaniciIdOku = () => {
  const id = localStorage.getItem(ANAHTAR);
  return id === "demo" ? null : id;
};
export const kullaniciIdYaz = (id: string) => localStorage.setItem(ANAHTAR, id);
export const kullaniciIdSil = () => localStorage.removeItem(ANAHTAR);

// Hesap silinince tarayıcıdaki bütün TearApart kayıtları da gider (avatar, takvim, aktif adım, demo durumu).
export const yerelVeriyiSil = () =>
  Object.keys(localStorage).filter((k) => k.startsWith("tearapart.")).forEach((k) => localStorage.removeItem(k));
