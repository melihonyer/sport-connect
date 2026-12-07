---
name: sosyal-medya
description: Muuvlink'in organik sosyal medya içeriği — gönderi/karusel/Reels/Story/kapak tasarımı (Canva, Adobe, Envato/Freepik/Adobe Stock), gönderi metni ve hashtag, Instagram, Facebook, Threads, YouTube Shorts, TikTok ve Strava kulübünde yayınlama. Kullanıcı "paylaşım hazırla", "karusel", "Reels", "gönderi metni", "Strava'ya paylaş", "her platformda paylaş", kapak/profil görseli dediğinde kullan. Ücretli reklam için `meta-ads` skill'i.
---

# Sosyal medya — Muuvlink

## Hesaplar
| Platform | Hesap | Nereden yayın |
|---|---|---|
| Instagram | `@muuvlinkapp` | **Melih telefondan** (müzik masaüstünden eklenemiyor) |
| Facebook | `muuvlink` (sayfa `1149293774933710`) | Meta Business Suite |
| Threads | `@muuvlinkapp` | threads.com web |
| YouTube | `@Muuvlink` | YouTube Studio |
| TikTok | `@muuvlink` | TikTok Studio |
| Strava | Muuvlink kulübü | strava.com kulüp gönderisi |
| X | `@muuvlink` (Ekim 2026'da açıldı; sitedeki hesap listesinde henüz yok) | x.com — ücretsiz hesap, 280 karakter |

Hesap listesi koddaki dört yerle aynı kalır (CLAUDE.md "Sosyal medya hesapları").
Tarayıcı: Melih'in oturumu açık olan Chrome (Claude in Chrome). Giriş gerekirse Melih yapar;
şifre girilmez. **X ve TikTok'ta Training Agents hesabı da açık olabiliyor** — işe başlamadan
sağ üst/sol alttaki hesabın @muuvlink olduğunu kontrol et; değilse Melih geçirir.

## Kırmızı çizgiler
- **Yayınlamak = önce onay.** Metni, görselleri ve platform listesini göster; "paylaş" onayı
  gelince yayınla. Onay platform başına değil iş başınadır, ama yeni bir platform ya da
  değişen metin yeniden onay ister.
- **Emoji yok** (bayrak dahil) — metin, açıklama, kulüp tanımı.
- Lisanslı/ücretli stok indirmeden önce adaylar gösterilir.
- Gerçek bir yarışın resmî fotoğrafı (organizatör/fotoğrafçı) izinsiz kullanılmaz; kullanılırsa
  gönderi metninde fotoğrafçı etiketi.
- Kullanıcı (üye) adı, takım üyesi fotoğrafı izinsiz paylaşılmaz.

## Tasarım
- **Ölçüler:** gönderi/karusel 1080×1350 (4:5, karusel en çok 10 kare), Reels/Story/Shorts/
  TikTok 1080×1920. Strava kulüp kapağı 2360×1158 kaynak (görünen ~1183×580, sol alt köşe
  avatarın altında kalır — boş bırak), profil 1024×1024.
- **Kurumsal kimlik** (CLAUDE.md "Renk sistemi"): Deep Teal `#114956` zemin/panel, sarı
  `#F4F818` tek vurgu, Carbon metin, degrade yok (fotoğraf üstü okunurluk karartması hariç).
  Montserrat 700/800 başlık; el yazısı vurgusu Caveat. **Orijinal MUUVLINK yazı logosu**
  (yazı tipiyle yeniden yazılmaz); amblem kendi renklerinde.
- **Görsel dili:** tek koşucudan çok **toplu koşan grup**; enerjik, doğal, poz vermeyen
  insanlar ("abdal bakan" stok kalabalığı değil). Melih bir yön verirse 2–4 aday göster,
  seçtirerek ilerle.
- **Kaynaklar:** Canva, Adobe (Photoshop API: dekupe `image_remove_background`), Envato
  Elements / Freepik / Adobe Stock (SALT hesabı). Melih'in yarış fotoğrafları:
  `~/Library/CloudStorage/GoogleDrive-melihonyer@gmail.com/My Drive/YARIŞ FOTOLARI`.
  Uydu: Sentinel-2 cloudless (EOX, CC BY 4.0) — **atıf görselin üstüne değil gönderi metnine**.
- **Üretim:** HTML → Chrome headless PNG (`store-assets/marketing/<konu>/build-*.mjs`).
  Yazı tipleri yerelden `@font-face` data URI (Google Fonts beklenirse render donuyor).
  Büyük görselli sayfada CDP `Page.captureScreenshot` donar → `--screenshot` + bekçi.
  Örnek: `store-assets/marketing/parkur/` (karusel + video), `store-assets/marketing/strava/`.
- **Video:** animasyonlu katman (`data-a` + `setT(t)`) + Python/ffmpeg birleştirici
  (`parkur/video-parkur.*`). Yazı açılma animasyonunda kelime sonu kırpılmasın
  (`clip-path` payı). Prompt'tan video için `video-uretim-akisi` skill'i (Remotion).
- Kontrol: her kareyi görüntü olarak aç, kesik kelime/taşma var mı bak; sonra Melih'e göster.
- **Dikey videoda güvenli alan** (Melih'in şablonu, 7.12.2026: `reels-guvenli-alan.png` bu klasörde, 1080×1920): üst 250,
  sol 70, sağ 55 (y 860'a kadar), y 860'tan sonra sağ 193 (beğeni/yorum düğmeleri), alt 420 → güvenli kutu x 70–1025 / y 250–860
  + x 70–887 / y 860–1500. Yazı, logo, mağaza düğmeleri, işaretler bunun içinde; yazı en tepeye yapıştırılmaz, okunacak yerde
  durur. Teslimden önce bu şablonun dışını kırmızı boyayıp kareleri kontrol et.
  Reels önizlemesi (iPhone + Reels arayüzü, `muuvlink-kimlik/src/ozellik2/ReelsOnizleme.tsx`, videoyu
  `public/media/ozellik2/final.mp4`'ten okur) YALNIZ iç kontroldür: güvenli alanı kendin onunla kontrol et, Melih'e gönderme.
  **Melih'e tek dosya gider: yayınlanacak video** (7.12.2026: "niye 2 video hazırlıyorsun"). Yazı ekrandaki önemli içeriğin üstüne binmez.
- **Uygulama ekranı gerçek elde (yeşil ekran mockup'ı)** (7.12.2026, Melih: "gerçekçi bir video mockupta olacaktı"). Ekran kaydı
  çizilmiş telefonda değil, gerçek elde tutulan telefonda gösterilir. Adım adım:
  1. Envato'da dikey, yeşil ekranlı, **üstünde beyaz takip işaretleri olan** klip; 2–3 aday linkle gösterilir, seçilince indirilir
     (`images/stok/<konu>-kaynak-yesilekran-*.mov`). 4K tercih: telefon küçükse kesitle büyütülür, kesit güvenli alana göre seçilir.
  2. Köşeler **takip işaretlerinden** (`store-assets/marketing/ozellik2/track-markers.py`, homografi). Yeşilin kenarından köşe bulmak
     (`track-green.py`) ve zamanda yumuşatmak hızlı harekette 9–11 px sapıp TİTRİYORDU — kullanılmaz.
  3. Yerleştirme `compose-phone.py`, **geometrik maske**: `ROUND` (köşe yarıçapı/ekran genişliği, gerçek telefondan ölçülür) +
     `HOLE` (kamera deliği). Yeşilden çıkan maske kenarda tırtıklı oluyor, köşede çerçeveye taşıyordu. Maskenin hemen dışındaki
     yeşil yansıma koyu çerçeve rengine çekilir. Arka plan karesi ile köşeler AYNI kareden (24→30 fps'de ara değer titretir).
  4. Ekran içeriği Remotion'da ayrı kompozisyon (yalnız ekran, `--scale=2`). Kayıtta parmak yoksa dokunuşa halka (`TAP`).
  5. Kontrol: kenar ve köşeleri 3× yakınlaştırarak (taşma, tırtık, renkli şerit), hareketi takip ölçüsüyle; sonra Melih'e.
  Ara dosyalar teslimden sonra HP P900 `GENEL/muuvlink-kimlik/hazirlik-arsivi/<konu>/`'ya, fazlalar çöp kutusuna; kayıt `GENEL/medya-tasima-kaydi-*.tsv`.
- **Her videonun sonunda App Store + Google Play düğmeleri** (Melih, 23.10.2026). Uygulamadaki tek tip
  düğme (`StoreButtons.jsx`: siyah, yuvarlak köşe, "Şimdi indir" + mağaza adı); Remotion karşılığı
  `muuvlink-kimlik/src/rota/Rota.tsx` `StoreBadge`. Yeni özellik videosunda "Yeni özellik yayında" büyük
  başlık olarak açılışta ve kapanışta (küçük etiket değil). Açılış sekansı acele etmez: başlık okunacak kadar kalır.
- **Yayınlanmış görüntü tekrar kullanılmaz** (Melih, 2.11.2026): yeni paylaşımda önceki videolarda/gönderilerde
  çıkmış klip ve fotoğraf yok; her iş için yeni stok seçilir.
- **Müzik de tekrar kullanılmaz** (Melih, 30.11.2026): daha önce bir videoda çalmış parça yeni videoya konmaz; her videoya yeni Envato parçası (Claim Clear), adaylar dinletilir.
- **Kişiler hedef kitleye benzer** (Melih, 2.11.2026): stok klip ve fotoğraflarda Türkiye'deki kullanıcıya benzeyen
  (Akdeniz/Avrupa görünümlü) kişiler; Asyalı ve siyahi oyuncu seçilmez. Grup klibinde kenarda biri varsa dikey
  kesimle kadraj dışı bırakılabilir — kesim kare kare kontrol edilir.
- **Takımlar güçlü anlatılır** (Melih, 2.11.2026): "üye arayan takım" gibi muhtaç gösteren dil yok; "büyüyen takımlar",
  "yeni gelene kapımız açık" gibi.
- **Klip seçimi sporcu odaklı:** formalı, tempolu, yarış/antrenman havası; "gezinti" görünen (karışık
  kıyafet, yavaş, gülümseyerek jogging) klip kullanılmaz (Melih, 23.10.2026).
  Ama **yarış değil**: göğüs numarası, start/finiş, maraton kalabalığı olan klip konmaz — Muuvlink bireysel
  ve takım etkinlikleri (antrenman, grup koşusu/sürüşü) içindir (Melih, 23.10.2026).
- **Harita animasyonu (rota):** `muuvlink-kimlik/src/rota/RouteMapPlate.tsx` — MapLibre + OpenFreeMap Positron,
  sabit plaka (kamera kıpırdamaz, CSS ile yakınlaşma), `--gl=angle --concurrency=1`. maplibre-gl 4.x'te
  `setWorkerUrl` gerekmez (5.x .mjs işçisi 4.x'te harita karelerini kilitliyor). OSM atfı köşede + metinde.
- **Logo kilidi filmi** (amblem sabit, etrafında nesneler vuruşta değişir; Ekim 2026):
  `APPS/GENEL/muuvlink-kimlik`. Envato maketi → `scripts/ps/mockups.mjs` (amblemli A + amblemsiz B tasarım,
  boy `fit()` ile) → `apply-all.sh` (Photoshop'u osascript ile sürer) → `locate.py` (A/B farkının en büyük
  parçası = amblemin yeri) → `src/Kimlik.tsx` (kesme listesi vuruşa bağlı, `scripts/beat.py` tempoyu ölçer).
  Yeni sahne = `mockups.mjs`'e iş + `CUTS`'a satır. Dersler: Envato'da "Download" lisansı kendiliğinden yazar;
  büyük PSD'lerde Photoshop geçici diski dolarsa sonraki işler de açılmaz — ~20 GB boş yer gerekli; boş (saydam)
  tasarım bazı akıllı nesnelerde "initial bounding rectangle is empty" verir → tasarıma zemin rengi ver.
  Ses efekti: ElevenLabs Sound Effects (web, Melih'in oturumu), WAV indir.

## Yayın takvimi (Melih, 30.11.2026)
- **Hafta içi 10:00, Pazar 19:00, Cumartesi paylaşım yok.** Saat sorulmaz, bu uygulanır (Melih ayrıca saat verirse o geçerli).
- Seri içerikler (ör. el çizimi "Ekip anları") **haftada iki gün**: Salı 10:00 + Pazar 19:00 (Melih Salı'yı seçti); her içerik tek gönderi.
- **Paylaşım saatlerimiz (Melih, 1.12.2026): hafta içi 10:00, Pazar 19:00, Cumartesi yok.** Aynı anda süren seriler aynı güne
  konmaz; yeni seri dolu günlerin dışındaki bir güne kurulur. Cuma 10:00 yalnız "hafta sonunu planla" serisine ayrılır (Melih, 1.12.2026).
  Dolu günler (Aralık 2026): Salı + Pazar = el çizimi, Çarşamba = özellik Reels'leri, Cuma = hafta sonu serisi. Boş: Pazartesi, Perşembe. Business Suite en çok 29 gün ileriye planlar; gün seçerken bak.
- **Business Suite planlama aralığı: en erken 20 dk, en geç 29 gün sonra.** Daha ileri tarihli olanlar "Daha sonra bitir" ile taslak
  kaydedilir (İçerik › Taslaklar), tarihi pencereye girince planlanır. Tarih alanı yazılabilir (gg.aa.yyyy + Enter); saat alanında
  saat ve dakika ayrı bölümler, bölüme tıklayıp rakamları tek tek bas.

## Metin
- Ton X/Z kuşağı, sade, "cringe" yok: "Selam!", ünlem yığını, "kanka/efsane" yok.
- **Sayı yazılmaz** (üye/katılımcı adedi). Soru veya davetle biter ("Yoruma yaz", "sen de gel").
- **Göreli gün yazılmaz** ("yarın", "bugün", "bu akşam"): gönderi ertesi gün de görülür, "yarın" pazar
  sanılır (Melih, 30.10.2026). Gün adı + tarih: "Cumartesi", "31 Ekim". Videodaki yazı için de geçerli.
- Yapı: kanca cümlesi → 1–2 cümle değer → `muuvlink.app (link profilde)` → atıflar → hashtag.
- **Hashtag her gönderide** (Melih: "hashtagleri unutma"). Çekirdek:
  `#muuvlink #koşu #sporlabuluş #antrenman #koşutakımı`; konuya göre 3–6 ek
  (örn. `#trailrunning #dağkoşusu #ultratrail` + yer adları). Toplam ~10'u geçme.
- Türkçe önce; başka dil istenirse Türkçe onaylandıktan sonra.

## Platform notları (Ekim 2026'da yaşandı)
- **Müzik:** Melih sade bırakılmasını istemiyor — her platformun **kendi lisanslı kitaplığından**
  trend/uygun bir parça seç, adını kayda yaz. Videoya dışarıdan müzik gömme (Content ID).
  - Facebook: Business Suite Reels → müzik kitaplığı. Business Suite'te eklenen müzik
    **Instagram'a uygulanmıyor** → Instagram'ı "Paylaşılacak yer"den çıkar, Melih telefondan.
    Sayfa ayarı gereği Reels Facebook hikâyesine de düşüyor; hikâye anahtarı hesap geneli
    ayar penceresi açıyor — dokunma.
  - Threads: web'de müzik → "Gündem" listesi.
  - **Business Suite "Share to Threads":** fotoğraf/karusel gönderisinde Threads'e de düşüyor (19.10.2026
    doğrulandı). Reels'te 17.10.2026'da düşmemişti; 11 ve 13.11.2026'da Paylaş adımındaki "Share to → muuvlinkapp Threads" açıkken Reels de düştü → önce Threads profiline bak, yoksa elle.
    Business Suite'te dosya seçici açılmıyor: `HTMLInputElement.prototype.click` yakala + `file_upload`.
    Yayından sonra çıkan "reklam oluştur" penceresinde "Maybe later".
  - YouTube Shorts: Studio düzenleyici → Ses kitaplığı.
  - TikTok: Studio düzenleyici → "Sesler".
  - **Müzik yönü (Melih, 1.12.2026):** stok indie folk / stomp / kurumsal neşeli müzik kullanılmaz ("çok standart stok hissi").
    Gençlere hitap eden ama sert olmayan yumuşak garage house / deep house (referans: SoundTouch "Background Garage House", 126 BPM).
    UK garage, Jersey club, liquid DnB, trap "çok sert" bulundu. Adaylar Envato arama linkiyle paylaşılır, indirilmez; Melih seçer.
    **Müzik birleştirilmez:** kurgu parçanın tek kesintisiz bölümüne oturur (ara bölüm → drop → 8'li cümle sonu, kapanış cümle
    bitişinde). Önce ölçü ölçü yapı haritası (kick/tiz enerjisi); sahne kesmeleri drop ve cümle başlarına. İki bölümü eklemek
    "geçişte sorun var" dedirtti (1.12.2026).
- **Videonun kendi müziği varsa platform müziği EKLENMEZ.** TikTok eklenen sesin altında
    orijinal sesi kısmıyor (0 dB kalıyor), iki parça üst üste çalıyor (Ekim 2026'da 7 video
    silinip yeniden kuruldu). Ses eklemeden önce dosyada müzik var mı dinle/kontrol et; varsa
    "Orijinal ses" kalır. Müzik kuralı sessiz video ve fotoğraf gönderisi içindir.
- **X zamanlama (web, Ekim 2026):** ana sayfadaki sabit gönderi kutusunu kullan (pencere
  `compose/post` öğeleri kararsız). Sıra: dosya alanına `file_upload` → metin alanına koordinatla
  tıkla, yaz, Esc (hashtag önerisi) → "…: Hazır" yazısını bekle → takvim simgesine **koordinatla**
  tıkla (ref ile tıklama paneli açmıyor) → `read_page` ile Ay/Gün/Saat/Dakika/AM-PM seçicileri,
  `form_input` → üstteki "… itibarıyla gönderilecek" satırını oku → Onayla → düğme "Planla" olunca
  bas. Metin önce yazılıp video sonra eklenince "Medya hazırlanıyor"da takılıyor. Doğrulama:
  `x.com/compose/post/unsent/scheduled`. Birden çok görsel: en çok 4.
- **TikTok Studio zamanlama (web, Ekim 2026):** `file_upload` artık kabul ediliyor. **Önce
  Gönderiler listesine bak** — aynı içerik daha önce paylaşılmış olabilir (Ekim 2026'da 4 tekrar
  çıktı). Yükleme bitince açıklama dosya adıyla yenilenir: "Yüklendi" yazısını bekle, metnin
  üstüne tıkla + JS `focus()`, sonra yaz; `innerText` ile kontrol et. Müzik: Sesler › **Sınırsız**
  (kurumsal hesap için telifsiz) › + › Kaydet. Planla › saat/dakika tekerleği (aynı noktaya art
  arda tıklama tek sayılıyor, araya ekran görüntüsü koy) › tarih takvimi. **"İçerik kontrolü
  (hafif)"i kapat** — açıkken çıkan pencerede "Hemen paylaş" planı atlayabilir. Takvim ~30 gün
  ileriye seçilebiliyor; açılan takvimin satır konumu sayfaya göre değişir → tıklamadan önce bak.
  Saat tekerleğinde açık saat penceresi Esc ile kapanmıyor, boş alana tıkla.
  **Fotoğraf gönderisi:** Yükle › "Fotoğraflar" sekmesi (çoklu `file_upload`, sıra yükleme sırası).
  Başlık (90 karakter, düz `input`) ve açıklama ayrı alan; "İçerik kontrolü" yok. "Ses ekle"
  penceresinde Sınırsız sekmesi yok → parça adıyla ara. Küçük resme tıklamak önizleme açar,
  dışına tıklayarak kapat. Gönderiler listesi kaydırınca yüklenir ve yeni kayıt geç düşer;
  arama kutusu yalnız açıklamada arar (başlıkta değil). `execCommand`/yapıştırma ile metin verme editörü çökertir, yapma.
  Klavye çalışmıyorsa Chrome'da öne çıkan sekme başka sekmedir (bekleyen "ayrıl" penceresi).
- **Paylaşmadan önce hesabı kontrol et** (28.10.2026): aynı Chrome'da Training Agents ve Vibe to Brands
  oturumları da açılıyor. X ve YouTube'da hesap menüsünden Muuvlink'e geçilebiliyor; Business Suite'te
  işletme portföyü MuuvLink seçilir; TikTok web'de hesap değiştirme yok (başka hesap açıksa Melih girer,
  başka oturumun taslağı olabileceği için çıkış yapılmaz). Threads web'de planlama: composer "…" › Planla….
- **Planlı gönderinin saatini değiştirme** (28.10.2026, 17:00 → 15:00): Business Suite › İçerik ›
  Planlananlar › satıra tıkla › sağ panel "…" › "Gönderiyi Yeniden Planla" (IG ve FB ayrı satır, ikisi de).
  YouTube: Görünürlük hücresi bazen ayrıntı sayfasına atıyor → orada "Video görünürlük durumunu düzenle"
  › saat listesinden seç › Bitti › Kaydet; doğrulama "Planlandı" üstüne gelince çıkan ipucu. X: Planlanmış
  › gönderi › üstteki tarih satırı değil, takvim simgesi (`Gönderiyi planla`) › `form_input` › Güncelle ›
  Planla (video yeniden "işleniyor"a girer, bekle). Threads: composer › sağ üst taslak simgesi › "…" ›
  "Planı düzenle" › saat kutusu Backspace + rakam rakam › Güncelle. **TikTok planlı gönderiyi
  düzenletmiyor:** aynı video+metin+kapakla yeni saate yeniden planla, listede ikisini gördükten sonra
  eskisini "…" › Sil. Sırayı bozma: önce yenisi, sonra silme (arada boşluk kalmasın).
- **X'te odak doğrulanmadan YAZMA** (7.12.2026): koordinatla tıklama metin kutusuna odak vermeyebilir; yazılan harfler
  X kısayolu olur (sayfa Keşfet'e gitti; denetimde yan etki çıkmadı). Sıra: `find` ile metin kutusu ref'i → ref ile tıkla →
  JS `document.activeElement.getAttribute('data-testid') === 'tweetTextarea_0'` → sonra yaz.
- **Threads yeni gönderi planlama saati** (7.12.2026): saat kutusu rakam kabul etmiyor; kutuya tıkla, ↓ tuşu saati ARTIRIR
  (↑ azaltır). Açılışta 23:00 gelir → ↓ 11 kez = 10:00. Değeri JS ile `input[type=text]`'ten kontrol et; Bitti'den sonra
  üstteki "… itibarıyla paylaşılacak" satırı doğrulama.
- **Gönderi istatistiği (Business Suite):** Facebook "Erişim" ölçümü 31 Ekim 2026'da kalktı, yerine "Görüntüleyenler"
  (içeriği gören benzersiz Meta hesabı sayısı; Meta'nın cevabı, Melih iletti). Rapor ve karşılaştırmada bu kullanılır;
  31 Ekim öncesi "Erişim" sayılarıyla bire bir kıyaslanmaz.
- **Esc'ye basma** (30.10.2026): YouTube yükleme penceresinde Esc pencereyi kapatıp videoyu taslağa atar (açıklama
  kaybolur → Shorts listesinde "Taslağı düzenle"); X ana sayfa kutusunda "Aklındakini unutma" (sil?) penceresi açar →
  "Devam". Öneri listesini kapatmak için boş bir yere tıkla. Yükleme `file_upload` proje klasöründen reddedilebiliyor
  ("only files this session is allowed to read") → dosyayı önce scratchpad'e kopyala.
- **Tarayıcıya dosya yükleme sınırı 10 MB / çağrı:** büyük videolar ffmpeg 2-geçişle ~9 MB'a
  (gerekirse 720×1280) geçici klasörde yeniden kodlanır; orijinallere dokunulmaz.
- **Instagram'dan içerik okuma:** gönderi sayfası gerçekten açılınca `script[type=application/json]`
  içinde metin + medya var (`fetch` ile çekilen HTML'de yok, `/api/v1` 429/HTML dönüyor). Video
  süresi `mediaPresentationDuration`'da — yerel dosyayla eşleştirmenin en güvenilir yolu.
  Medya adresleri imzalı; araç bunları dışarı vermez, zorlanmaz. Önce yerel orijinal, sonra Canva.
- **Strava kulübü:** yalnız JPEG/PNG (video yok → açılış/kapanış karesi). Metindeki URL
  kaldırılıp bağlantı kartına çevriliyor; kart kapatılınca URL metni de gidiyor → metinde
  adres yazma. Form alanlarına `form_input` ile yaz (click+type tutmuyor); "Güncelle" düğmesi
  koordinatla tıklanır. Instagram gönderilerini kulübe aktarırken eskiden yeniye sırayla.
- **Instagram'dan görsel çekmek:** toplu indirme tarayıcıda engelleniyor; önce yerel
  orijinali ara (`images/`).
- Dosya seçici açılmıyorsa: `HTMLInputElement.prototype.click`'i yakalayıp `file_upload`.

## Teslim ve kayıt
- Bitmiş medya iki klasörde, alt klasör açılmaz: görseller (PNG/JPG, PSD) ve metin
  dosyaları `images/sosyal-medya/gorseller/`, videolar `images/sosyal-medya/video/`.
  Konu dosya adının başına önek olarak yazılır: `parkurlar-01-kapadokya-harita.png`,
  `strava-aday-gorseller.jpg`. Stok/ham kaynaklar `images/stok/<konu>-kaynak-*`,
  logolar `images/logolar/` (kurumsal kimlik `logolar/kurumsal/`). `images/` git'e girmez;
  üretim betikleri `store-assets/marketing/` altında commit edilir, stok dosyaları gitignore.
- Her paylaşım için yanında `<konu>-metin.txt` (ya da `<konu>-gonderi-metni.txt`): metin + hashtag +
  **platform başına durum** (yayında / taslak / Melih telefondan, seçilen müzik, tarih).
  Karusel ise `<konu>-karusel-icerigi.md` (kare kare metin, alternatif metin, kaynak/lisans tablosu).
- Dosya taşındıysa `APPS/GENEL/medya-tasima-kaydi-*.tsv`'ye satır.
- **Bilgisayarda medya birikmez** (Melih, 1.12.2026: "bilgisayar şişmeye başladı"): ham klip/müzik, Remotion `public/media`,
  pazarlama çalışma klasörleri ve render'lar HP P900 diskinde durur; yerelde yalnız diske giden bağlantı. Yeni iş bitince geçici
  render'lar diske arşivlenir (`GENEL/muuvlink-kimlik/hazirlik-arsivi/`), yerel kopya rsync sağlama doğrulamasından sonra silinir.
  Git'te izlenen dosyalar taşınmaz.
- Paylaşım bitince Melih'e platform → durum → müzik listesi, kısa.
