// Avatar = piyonun rengi. Yalnızca tarayıcıda tutulur; backend'e gitmez.
export const AVATARLAR = [
  { kod: "yesil", ad: "Yeşil", renk: "#2f7a4d" },
  { kod: "gok", ad: "Gök", renk: "#3f6f9e" },
  { kod: "mercan", ad: "Mercan", renk: "#c25a41" },
  { kod: "kum", ad: "Kum", renk: "#9a7a36" },
] as const;

const ANAHTAR = "tearapart.avatar";

export const avatarOku = () => AVATARLAR.find((a) => a.kod === localStorage.getItem(ANAHTAR)) ?? AVATARLAR[0];
export const avatarYaz = (kod: string) => localStorage.setItem(ANAHTAR, kod);
