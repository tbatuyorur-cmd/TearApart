// Kayıt ekranındaki aydınlatma ve rıza metinleri. Metin değişirse sürümü artır: backend riza_surumu olarak saklar.
// shortcut: taslak metin; hukuki son hali #20'de yazılacak.
export const RIZA_SURUMU = "2026-12-05-taslak-3";

export const AYDINLATMA = [
  "Adını ve e-posta adresini yalnızca hesabını tanımak ve sana seslenmek için saklıyoruz. Kimseyle paylaşmıyor, reklam göndermiyoruz.",
  "Ders ve sınav tarihlerini, yüklediğin ders PDF'lerini ve çalışma kayıtlarını (süre tahmini, bitirdiğin adımlar, quiz cevapları) yalnızca sana çalışma planı hazırlamak için işliyoruz.",
  "DEHB tanısı ya da başka bir sağlık bilgisi sormuyoruz, saklamıyoruz. Uygulama tanı koymaz, ilaç ya da tedavi önermez.",
  "Yüklediğin PDF'ler yalnızca senin hesabında kalır, başka kullanıcıyla paylaşılmaz.",
  "Verilerin AB'deki (Frankfurt) sunucularda tutulur. İstediğin an hepsinin silinmesini isteyebilirsin.",
];

export const YURT_DISI_RIZA =
  "Ders PDF'lerimin metninin ve çalışma sorularımın, adımlara bölünmesi ve quiz üretilmesi için yurt dışındaki yapay zekâ modellerine (OpenRouter üzerinden) gönderilmesine açık rıza veriyorum.";

// #20 kararı: bu rıza kayıt için zorunlu; metin nedenini açıkça söylemeli.
export const YURT_DISI_NEDEN =
  "Bu rıza olmadan uygulamayı kullanamazsın, çünkü PDF'i adımlara bölme, quiz ve açıklamaların hepsi bu modellerle çalışıyor.";
