// Avatar = öğrencinin maskotu (kahramanı). Yalnızca tarayıcıda tutulur; backend'e gitmez.
// Eski piyon renk kodları (yesil, gok…) tanınmaz, ilk maskota düşer.
export const AVATARLAR = [
  { kod: "aslan", ad: "Aslan", resim: "/maskot/aslan.webp" },
  { kod: "kartal", ad: "Kartal", resim: "/maskot/kartal.webp" },
  { kod: "panter", ad: "Panter", resim: "/maskot/panter.webp" },
  { kod: "karga", ad: "Karga", resim: "/maskot/karga.webp" },
] as const;

export type Avatar = (typeof AVATARLAR)[number];

const ANAHTAR = "tearapart.avatar";

export const avatarOku = (): Avatar => AVATARLAR.find((a) => a.kod === localStorage.getItem(ANAHTAR)) ?? AVATARLAR[0];
export const avatarYaz = (kod: string) => localStorage.setItem(ANAHTAR, kod);
