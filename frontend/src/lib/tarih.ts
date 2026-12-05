// Tarihler sözleşmedeki gibi "YYYY-MM-DD", yerel saatle.

export function yerelTarih(d: Date) {
  const iki = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}

// Öğlen saatiyle kurulur: yaz saati geçişinde gün kaymasın.
const tarihe = (gun: string) => new Date(gun + "T12:00:00");

export function gunEkle(gun: string, n: number) {
  const d = tarihe(gun);
  d.setDate(d.getDate() + n);
  return yerelTarih(d);
}

export const gunFarki = (a: string, b: string) =>
  Math.round((tarihe(b).getTime() - tarihe(a).getTime()) / 86_400_000);

export function gunAdi(gun: string, bugun: string) {
  const fark = gunFarki(bugun, gun);
  if (fark === -1) return "Dün";
  if (fark === 0) return "Bugün";
  if (fark === 1) return "Yarın";
  return tarihe(gun).toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "short" });
}
