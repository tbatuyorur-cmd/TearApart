// Eğer-o zaman planı (Gollwitzer): "Eğer <tetikleyici>, o zaman bu adıma başlarım."
// Serbest metin kişisel bilgi içerebilir; avatar gibi yalnızca tarayıcıda tutulur, backend'e gitmez.
const ANAHTAR = "tearapart.egerse";
const SON = "tearapart.egerse.son";

const hepsi = (): Record<string, string> => JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}");

export const egerseOku = (adimId: string): string | null => hepsi()[adimId] ?? null;
export const sonTetikleyici = () => localStorage.getItem(SON);

// shortcut: biten adımların planı silinmiyor; birkaç yüz adımda sorun değil, kalıcı kullanımda temizlenmeli.
export function egerseYaz(adimId: string, tetikleyici: string) {
  localStorage.setItem(ANAHTAR, JSON.stringify({ ...hepsi(), [adimId]: tetikleyici }));
  localStorage.setItem(SON, tetikleyici);
}

export const ORNEK_TETIKLEYICILER = ["yemekten kalkarsam", "ailemle konuşursam", "eve girersem", "kahvemi koyarsam"];
