// Kayıt ekranındaki aydınlatma (KVKK md. 10) ve açık rıza (md. 5, 9) metinleri. Metin değişirse sürümü artır:
// backend riza_surumu olarak saklar. Hukuki dayanak ve veri akışı: COMPLIANCE.md.
// shortcut: hackathon prototipi metni; gerçek kullanıcıya açılmadan avukat kontrolü ve gerçek başvuru adresi gerekir.
export const RIZA_SURUMU = "2026-12-06-v7";

export const AYDINLATMA = [
  "Veri sorumlusu: TearApart ekibi (YTÜ × Meta Hackathon 2026 prototipi). Başvuru: github.com/tbatuyorur-cmd/TearApart üzerinden.",
  "Hangi verileri işliyoruz: adın, e-posta adresin ve şifren (düz metin değil, yalnızca geri çevrilemez özeti); günde kaç dakika, hangi günler ve saatlerde çalışabileceğin; dersler ve sınav tarihleri; yüklediğin ders PDF'leri ya da yazdığın konu başlıkları; çalışma kayıtların (başlama ve bitirme zamanı, süre tahminin, \"odağım dağıldı\" tıklamaları, puan ve rozetler); Takip Koçu'nun sohbetten çıkardığı kısa çalışma alışkanlığı notları.",
  "Neden: sana çalışma planı hazırlamak ve hesabını tanımak için. Hukuki sebep, kullandığın hizmetin sunulmasıdır (KVKK md. 5/2-c). Reklam yapmıyor, verini satmıyor, başka kullanıcıyla paylaşmıyoruz.",
  "Kime aktarılıyor: hesabın ve dosyaların AB'deki (Frankfurt) Supabase sunucularında saklanır. PDF metni, konu başlıkları, sohbet mesajların (profil sohbeti ve Takip Koçu) ve kısa notların plan çıkarmak için OpenRouter üzerinden yurt dışındaki yapay zekâ modellerine gönderilir. Adın ve e-postan modele gönderilmez. İkisi de yurt dışı aktarımdır; aşağıdaki açık rızana dayanır (KVKK md. 9).",
  "Sağlık: DEHB tanısı ya da başka bir sağlık bilgisi sormuyoruz, saklamıyoruz. Uygulama tanı koymaz, ilaç ya da tedavi önermez. Profil sohbeti yalnızca çalışma saatlerini konuşur; mesajlar kaydedilmez, cevap üretilmesi için modele gider.",
  "Ne kadar saklıyoruz: hesabını silene kadar. Sohbet metinleri hiç saklanmaz; Takip Koçu'nun kısa notları hesabınla birlikte durur. \"Verilerimi sil\" dediğinde PDF'ler dahil her şey kalıcı silinir.",
  "Hakların (KVKK md. 11): verinin işlenip işlenmediğini ve nereye aktarıldığını öğrenme, düzeltme, silme, otomatik analizle aleyhine çıkan sonuca itiraz ve zararının giderilmesini isteme. Rızanı ve verilerini Serüven ekranından geri alabilir, silebilirsin.",
];

// Onay kutusunun yanında görünen kısa cümle; tam metin (YURT_DISI_RIZA) hemen altında "Devamını oku" ile açılır.
export const YURT_DISI_KISA =
  "Planımı hazırlamak için ders metinlerimin, konu başlıklarımın ve sohbet mesajlarımın yurt dışındaki yapay zekâ modellerine gönderilmesine açık rıza veriyorum.";

export const YURT_DISI_RIZA =
  "Hesap bilgilerimin AB'de (Frankfurt) saklanmasına ve ders PDF'lerimin metninin, konu başlıklarımın, sohbet mesajlarımın (profil sohbeti ve Takip Koçu) ve kısa çalışma notlarımın plan hazırlanması için yurt dışındaki yapay zekâ modellerine (OpenRouter üzerinden) gönderilmesine açık rıza veriyorum.";

// #20 kararı: bu rıza kayıt için gerekli. Metin nedenini ve kayıtsız seçeneği açıkça söylemeli.
export const YURT_DISI_NEDEN =
  "Kayıt için bu rıza gerekiyor, çünkü planını bu modeller hazırlıyor. Vermek istemezsen kayıt olmadan demoyu deneyebilirsin. Rızanı istediğin an Serüven ekranından geri alabilirsin.";
