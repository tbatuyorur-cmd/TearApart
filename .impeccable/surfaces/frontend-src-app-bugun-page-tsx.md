---
version: 1
slug: "frontend-src-app-bugun-page-tsx"
primary_target: "frontend/src/app/bugun/page.tsx"
related_targets: ["frontend/src/app/ilerleme/page.tsx","frontend/src/app/takvim/page.tsx","frontend/src/app/kurulum/page.tsx"]
---

# Bugün (uygulamanın ana ekranı)

Scope: Bugün ekranı; aynı dünya İlerleme, Takvim ve Kurulum'a yayılacak. Mode: operate.
İş: öğrenci telefonda açar, sıradaki tek adıma kaydırmadan başlar. Kararlar: docs/redesign-notlari.md (Bugün bölümü).
Kısıtlar: tek adım, suçlamasız dil, düşük enerji ve "Odağım dağıldı" akışları, WCAG 2.2 AA, reduced-motion.

## Direction contract

THESIS: Plan öğrencinin kendi kareli defterine mavi tükenmezle yazılmış gibi; biten adım fosforla üstünden çizilir. Reddettiği: beyaz yumuşak kartlı, tek marka renkli standart görev uygulaması ve krem-serif "sakin defter".
OWN-WORLD: Beyaz kâğıt (#fbfcff) üstünde silik mavi kare ızgara (16px), solda pembe kenar çizgisi; tükenmez mavisi (#1f3c9c) tek mürekkep ve ana eylem; fosforlu sarı (#fff04a) ilerleme ve vurgu, fosforlu pembe (#ff6fb5) boss ve sınav; koyu lacivert metin. Tek workhorse sans (Atkinson Hyperlegible Next), karalama notları için tek el yazısı yüzü (Gochi Hand), gölge yerine 4px alt kenar "basılma" çizgisi.
STORY: Öğrenci bugün ne kadar iş olduğunu görür, bossun canını ve sıradaki adımı okur, "Başla"ya basar; bitince fosfor çizgisi ve boss vuruşu.
FIRST VIEWPORT: Üstte tilki + "Bugün 2 adım · ~30 dk" şeridi ve suçlamasız mesaj; ortada kenar çizgisine yaslı, tükenmezle çizilmiş boss sahnesi (fosforlu can şeridi, piyon, karalama hasar notu); altında dev adım metni, fosforlu altı çizili anahtar kelime; dolu mavi "Başla" ilk ekranda; altında "Eğer… başlarım" tek satır ve "Bugün enerjim düşük".
FORM: Kareli Defter, list position 7, seed:178c685ffe0469ff.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
