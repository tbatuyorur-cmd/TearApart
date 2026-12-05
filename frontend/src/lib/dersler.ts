// Kullanıcının dersleri (ders_id + ad) tarayıcıda tutulur: Sor ekranı ders_id ister, dersleri listeleyen bir uç yok.
// Kurulum bitince yazılır. shortcut: başka cihazda ya da demo kullanıcısında boş; GET /api/dersler gelirse oradan okunmalı.
import { sahteMi } from "./api";

export type DersOzeti = { ders_id: string; ad: string };
const ANAHTAR = "tearapart.dersler";
const DEMO: DersOzeti[] = [
  { ders_id: "demo-mikro", ad: "Mikroiktisat" },
  { ders_id: "demo-istatistik", ad: "İstatistik" },
];

export function dersleriOku(): DersOzeti[] {
  const kayitli: DersOzeti[] = JSON.parse(localStorage.getItem(ANAHTAR) ?? "[]");
  return kayitli.length || !sahteMi ? kayitli : DEMO;
}
export const dersleriYaz = (d: DersOzeti[]) => localStorage.setItem(ANAHTAR, JSON.stringify(d));
