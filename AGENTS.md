# Agent çalışma kuralları

Bu repoda birden fazla bilgisayarda aynı anda farklı agent'lar çalışıyor (Claude Code, Antigravity + Gemini).
Görev listesinin tek kaynağı **GitHub Issues**. Bu kurallar insanlar ve tüm agent'lar için aynıdır.

## Kimlik ve sahiplik

Her bilgisayarın agent'ı o kişinin adını kullanır (küçük harf, Türkçe karaktersiz). İsmini bilmiyorsan kullanıcıya sor.
Tüm komutlar o bilgisayarda giriş yapmış GitHub kullanıcısı adına çalışır.

| İsim | GitHub | Sahibi olduğu klasör |
|---|---|---|
| `batu` | tbatuyorur-cmd | `backend/` |
| `furkan` | furkan-blt | `frontend/` |

- Sahibi olmadığın klasörde değişiklik yapacaksan önce issue'da sahibine haber ver.
- `shared/api-sozlesmesi.md` frontend ile backend arasındaki sözleşmedir. Değiştiren PR'a iki tarafın da onayı gerekir.
- Aynı bilgisayarda iki agent (ör. Claude ve Antigravity) aynı anda çalışmaz; sırayla çalışır.

## İş döngüsü

0. **Başlamadan:** `git switch main && git pull`, sonra açık PR'lara bak: `gh pr list`.
1. **İş seç:** Sadece kimseye atanmamış açık issue'lardan, önce kendi alanından (`backend` / `frontend` etiketi). Önce `oncelik:sart`, sonra en yakın milestone.
   ```
   gh issue list --state open --search "no:assignee" --label oncelik:sart
   ```
2. **İşi al:**
   ```
   gh issue edit <N> --add-assignee @me --add-label durum:uzerinde
   gh issue comment <N> --body "<isim> bu işi aldı."
   ```
   Ardından `gh issue view <N> --json assignees` ile kontrol et. Senden başka biri de atanmışsa
   ve onun yorumu seninkinden önceyse işi bırak (`--remove-assignee @me`) ve başka bir issue seç.
3. **Çalış:** `main`'den branch aç: `<isim>/issue-<N>-kisa-ad` (ör. `furkan/issue-14-bugun-ekrani`). Commit mesajlarında `#<N>` geçsin.
4. **Bitir:** Testleri çalıştır, push et, PR aç. PR gövdesine `Closes #<N>` yaz.
   ```
   gh pr create --fill --body "Closes #<N>"
   ```
5. **Takıldıysan:** Issue'ya ne denediğini ve nerede takıldığını yaz, `durum:uzerinde` etiketini kaldır,
   kendini atamadan çıkar. Sessizce bırakma.

## Yasaklar

- Başkasına atanmış issue'ya dokunma.
- `main`'e doğrudan push yok; her şey PR ile.
- Başka bir açık PR'ın değiştirdiği dosyaları aynı anda değiştiren bir iş alma.
- `.env`, API anahtarı ve gerçek kişisel veri commit'leme. **Repo public.**
- Issue kapatma, etiket silme ve milestone değiştirme işlerini kullanıcı istemedikçe yapma.

## Yeni iş çıkarsa

Fark ettiğin ama kapsam dışı olan işi kendin yapma, issue aç:
```
gh issue create --title "..." --body "..." --label <backend|frontend|pitch|uyum> --label oncelik:iyi
```

## Etiketler ve milestone'lar

| Etiket | Anlamı |
|---|---|
| `backend`, `frontend`, `pitch`, `uyum` | Konu |
| `oncelik:sart` | MVP'de şart |
| `oncelik:iyi` | Olursa iyi |
| `durum:uzerinde` | Biri çalışıyor |

Milestone'lar checkpoint saatleridir: `Cmt 20:00`, `Paz 10:00`, `Paz 13:00 teslim`.

## Teknik notlar

- Backend: Next.js route handler'ları, TypeScript. `backend/` içinde `npm test` (Node'un kendi test aracı, Node 23.6+), `npm run dev` → `http://localhost:3001`.
- Hesaplar (plan, puan, süre) kodda yapılır; AI yalnızca metinle uğraşır. Gerekçe: [docs/backend-tasarim.md](docs/backend-tasarim.md).
- Frontend gerçek backend hazır olmadan `shared/api-sozlesmesi.md`'deki örnek cevaplarla sahte veriyle çalışabilir.

## Referanslar

- Ürün akışı: [docs/uygulama-akisi.md](docs/uygulama-akisi.md)
- Backend tasarımı: [docs/backend-tasarim.md](docs/backend-tasarim.md)
- API sözleşmesi: [shared/api-sozlesmesi.md](shared/api-sozlesmesi.md)
- Uyum: [COMPLIANCE_CHECKLIST.md](COMPLIANCE_CHECKLIST.md), [docs/KVKK-ve-EU-AI-Act-rehberi.md](docs/KVKK-ve-EU-AI-Act-rehberi.md)
- Teslim (Paz 13:00): public repo, 8-15 slaytlık pitch deck, Muse Image ile mockup'lı concept bölümü.
