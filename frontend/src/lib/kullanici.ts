// MVP'de giriş yok: kullanici_id tarayıcıda tutulur (shared/api-sozlesmesi.md).
const ANAHTAR = "tearapart.kullanici_id";

export const kullaniciIdOku = () => localStorage.getItem(ANAHTAR);
export const kullaniciIdYaz = (id: string) => localStorage.setItem(ANAHTAR, id);
export const kullaniciIdSil = () => localStorage.removeItem(ANAHTAR);
