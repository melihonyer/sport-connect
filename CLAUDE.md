# Muuvlink — çalışma kuralları

Bu dosya her oturumun başında otomatik okunur. Sohbetler birbirini görmez;
kalıcı olması gereken her karar buraya yazılır.

## Bu proje canlıda

muuvlink.app gerçek kullanıcılarla yayında. Her değişiklik dikkatli yapılır,
deploy'dan önce doğrulanır.

**Gerçek kullanıcı içeriğinde test yapılmaz.** Yorum, duvar gönderisi,
etkinliğe katılma/ayrılma, davet, mesaj — gerçek bir kullanıcının oluşturduğu
hiçbir kayda yazılmaz.

"Sonra silerim" gerekçe değil. Tek bir yorum **üç ayrı kanala** birden dağılır:
uygulama içi bildirim (silinebilir), cihaza push bildirimi (**geri alınamaz**) ve
e-posta (**geri alınamaz**). Veritabanı satırını silmek gönderilmiş push'u ve
e-postayı geri getirmez.

- Gerçek kayıtlarda **sadece okuma**: GET istekleri, DB SELECT, sayfayı tarayıcıda görüntüleme.
- Yazma gerektiren doğrulama için: geçici kullanıcı aç → **o kullanıcının kendi**
  takımını/etkinliğini yarat → akışı orada dene → hepsini sil.
- Test takımları **gizli** kurulur (`is_private = true`), test etkinlikleri de
  herkese açık listede görünmeyecek şekilde. Açık takım listesinde birkaç
  saniyeliğine bile `sandbox-…` görünmesin. Testin konusu herkese açık takım
  davranışıysa (ör. anonim ziyaretçi), takım yalnız o istek için açılır ve
  hemen gizliye döner.
- Kendi verinde üretilemeyen bir akış varsa dur ve Melih'e sor.

## Dosya haritası

| Dosya | Ne |
|---|---|
| `sporla-bulusma.jsx` | Ana site (tek dosya, ~8500 satır) |
| `admin-panel.jsx` + `admin-main.jsx` | Yönetim paneli |
| `i18n.js` | tr/en/de metinleri — **ikisi de kullanır**; SEO metinlerinin de TEK kaynağı |
| `scripts/seo-static.mjs` | `npm run build` öncesi çalışır: `index.html`'e statik SEO metni + şema + hreflang basar, `public/seo-content.json` üretir |
| `tailwind.config.js`, `index.css` | Renk token'ları ve ortak stiller — **ikisi de kullanır** |
| `Tour.jsx`, `TrainingsMapView.jsx`, `ActivityChart.jsx`, `LocationPicker*.jsx` | Site bileşenleri |
| `VectorBasemap.jsx` | Harita altlığı (OpenFreeMap Positron) — iki harita da bunu kullanır |
| `backend/backend-api.js` | Express API (tek dosya) |

## Paralel sohbet uyarısı

`vite build` **hem siteyi hem admin panelini aynı `dist/` klasörüne** üretir ve
deploy `rsync --delete-after dist/` ile bu klasörün tamamını gönderir.

Sonuç: **hangi oturum deploy ederse, kendi çalışma kopyasındaki site + admin
birlikte yayına gider.** Diğer oturumun commit'lenmemiş değişiklikleri ezilir.

Bu yüzden:
- Aynı anda iki oturumda kod yazıp deploy edilmez. Biri bitip commit + push
  edilmeden diğerine geçilmez.
- Yeni bir oturuma başlarken önce `git pull` / `git log` ile son durum görülür.
- Deploy öncesi `git status` temiz olmalı; başkasının yarım işi varsa deploy edilmez.
- Site ve admin ortak dosyalara (`i18n.js`, `tailwind.config.js`, `index.css`)
  dokunduğu için "admin ayrı, site ayrı" diye bölmek güvenli değildir.

## Arama motoru / yapay zeka görünürlüğü

Site React ile çiziliyor; ChatGPT, Perplexity ve Claude'un tarayıcıları
JavaScript ÇALIŞTIRMAZ. Bu yüzden metin sunucudan basılır.

- **Metin tek yerden yazılır: `i18n.js` (`faq` ve `seo` blokları).** JSX'e ya da
  `backend-api.js`'e elle SEO cümlesi yazılmaz. `scripts/seo-static.mjs` bunları
  hem `index.html`'e hem `public/seo-content.json`'a üretir; backend JSON'u
  `dist/` içinden okur, yani **frontend deploy'u içeriği de taşır.**
- **Bot yönlendirmesi nginx'te.** `map $http_user_agent $muuv_og_bot` sosyal ve
  yapay zeka botlarını backend'e düşürür; insanlar statik `index.html`'i
  nginx'ten alır. Node insan trafiğinin yolunda değildir. Listede `VibeToGeoBot` da var: VIBE TO GEO'nun
  site denetimi yapay zeka botlarının gördüğünü görsün, yoksa her adreste ana sayfayı görüp sayfaları
  kopya sayıyordu (4 Kasım 2026). Repodaki `nginx.conf` sunucudaki `sites-enabled/muuvlink`'in BİREBİR
  kopyasıdır; sunucuda değişen kural repoya da yazılır (4 Kasım'a kadar 59 satır ayrışmıştı).
- **`faq` bloğu tek:** ana sayfa SSS'si, iletişim sayfası SSS'si ve SEO metni aynı 6 soru
  (`faq.q1–q6`). 27 Ağustos'ta eklenen SEO bloğu eski 13 soruluk iletişim SSS'sini aynı adla
  ezmişti, sayfada "faq.q7" gibi ham anahtarlar çıkıyordu (8 Ekim 2026'da düzeltildi; eski
  metinler `faqLegacy`). i18n.js'e aynı adla ikinci bir üst anahtar YAZILMAZ — sessizce ezer.
- **Şema görünür metni işaretler, yerine geçmez.** Bir sayfada FAQPage şeması
  varsa aynı metin sayfada da olmalı; olmayan sayfalarda şema kaldırılır.
- **Çok dillilik yalnız beş sabit sayfada**: ana sayfa, etkinlikler, takımlar,
  iletişim, rehber (`/rehber`, `/en/guide`, `/de/anleitung`, `/el/guide`, `/es/guia`,
  `/fr/guide`, `/it/guida`; 4 Kasım 2026), hakkımızda (`/hakkimizda`, `/en/about`, `/de/ueber-uns`,
  `/el/about`, `/es/sobre-nosotros`, `/fr/a-propos`, `/it/chi-siamo`; 4 Kasım 2026). Türkçe kökte (`/takimlar`), diğer diller önekli (`/en/teams`,
  `/de/teams`, `/el/teams`; önekler Latin harfli). Yol tablosu İKİ yerde:
  `sporla-bulusma.jsx` `LOCALIZED_PAGE_PATHS` ve `backend-api.js`
  `SEO_LOCALIZED_PATHS` — **birebir aynı kalmalı** — ve nginx'teki liste
  sayfaları `location`'ı bu yolları içermeli (yoksa botlar SPA iskeletini
  alır). Detay sayfaları (`/takim/`, `/etkinlik/`) bilerek tek adrestedir:
  içeriği kullanıcı kendi dilinde yazıyor.
- **Adres dili, kayıtlı tercihi ezer.** `/en/events` açıldığında `muuvlang`
  ne olursa olsun İngilizce gösterilir; yoksa hreflang yalan söyler.
- **Zafiyet tarayıcılarına 404** (nginx, `sites-enabled/muuvlink`, Cache-Control
  bloğunun ÜSTÜNDE): nokta ile başlayan yollar, `*.php`, `wp-*`, `xmlrpc`,
  `phpmyadmin`, `cgi-bin`. **`/.well-known/` hariç tutulmalı** — iOS/Android
  uygulama bağlantı dosyaları orada; kural değişirse iki dosyanın 200 döndüğü
  kontrol edilir. Önceki hali yedekte: `/root/nginx-muuvlink.bak-20260921-143454`.
- **Google Search Console** `muuvlinkapp@gmail.com` hesabında, alan adı mülkü
  (`sc-domain:muuvlink.app`). melih@saltajans.com'un erişimi YOK. Claude in
  Chrome ile: hesap "MUUVLINK Browser" adlı Chrome'da açık; bağlantı isteği
  gönderilir, Melih o tarayıcıda Connect'e basar. Bağlantı başka Chrome'a
  kayabiliyor: her adımdan önce sekmede Search Console'un açık olduğunu kontrol
  et. Şifre girilmez; giriş gerekirse Melih yapar.
  - Site haritaları: `/sitemap.xml` (dizin) + `/api/sitemap.xml` (asıl liste).
  - Google IndexNow kullanmaz: yeni sayfa/dil eklenince Search Console'da
    URL denetimi → "Dizine eklenmesini iste" (günlük sınırlı; önce ana sayfalar).
  - 28 Eylül 2026: `/sitemap.xml` yeniden gönderildi; 4 dil ana sayfası ve
    dizinde olmayan alt sayfalar için dizine eklenme istendi. Kota dolduğu için
    `/it/squadre` ve `/it/contatti` kaldı (sonraki gün). Zaten dizinde olanlar:
    `/el/events`, `/es/equipos`, `/fr/evenements`.
  - **"Yönlendirmeli sayfa" raporu:** www/http ve eski `?takim=`/`?etkinlik=`
    adresleri kasıtlı yönlenir, zararsız. Ama detay adresi (`/takim/..-id`)
    görünürse gerçek hata: açılışta adres çubuğu değişiyor demektir. 28 Eylül
    2026'da bulundu — SPA arka plan listesine geçerken adresi `/en/teams`'e çekip
    geri alıyordu; Google bunu JS yönlendirmesi saydı. Düzeltme `detailBootRef`
    (sporla-bulusma.jsx): detay yüklenene kadar adres detayda kalır. Açılışta
    adres değiştiren yeni kod YAZILMAZ; kontrol: iframe'de
    `contentWindow.location.pathname`'i 50 ms'de bir izle, tek adres görmelisin.
    Melih'e anlatılan hali: "Takım/etkinlik linki açılınca adres satırı bir
    anlığına listeye dönüp geri geliyordu; Google bunu 'başka yere giden sayfa'
    sanıp o sayfaları aramaya eklemiyordu. Artık adres hiç değişmiyor."
    **29 Eylül 2026 ek düzeltme:** adres kalıyordu ama başlık ve canonical
    ~350 ms `/en/teams` / "Teams" oluyordu; URL denetimi detay sayfasının
    "kullanıcı tarafından beyan edilen standart URL"sini `/en/teams` gösterdi.
    Artık `bootWait` sürerken meta efekti hiç çalışmaz (erken `return`), sunucunun
    bastığı detay etiketleri kalır. Kontrolde iframe izine canonical ve
    `document.title`'ı da ekle: detayda canonical hiç liste adresi olmamalı.
  - **Takip (5–12 Ekim 2026):** Search Console › Sayfa dizine ekleme ›
    "Yönlendirmeli sayfa" satırını aç. Beklenen: `/takim/..`, `/etkinlik/..`
    adresleri listeden çıkmış, "Dizine eklenen" sayısı 66'dan artmış; satırda
    yalnız www/http ve `?takim=` adresleri kalmış. Detay adresi hâlâ varsa URL
    denetimiyle tek tek bak. Aynı gün `/it/squadre` ve `/it/contatti` için de
    dizine eklenme durumuna bak (28 Eylül'de kota yüzünden istenemedi).
    29 Eylül ara kontrol: rapor 21 Eylül verisinde (düzeltmeden önce), 15
    adresten 5'i detay (`etkinlik/..-164`, `-108`, `-110`, `takim/..-39`, `-20`);
    `/it/squadre` 29 Eylül'de tarandı, "Tarandı - dizinde değil"; kota yine
    doluydu — `/it/squadre` ve `/it/contatti` için istek 30 Eylül'den sonra
    tekrar denenir (kota son istekten 24 saat sonra açılıyor). `takim/spor-severler-39` silinmiş takım: 200 + ana sayfa canonical
    dönüyordu → aynı gün 404'e çevrildi (aşağıda).
    **5 Ekim 2026 takip sonucu:** "Sayfa dizine ekleme" raporu hâlâ 21 Eylül
    verisinde (Google güncellemedi). URL denetimi ise düzeltmenin tuttuğunu
    gösterdi: `etkinlik/..-164` (3 Ekim'de tarandı, beyan edilen standart URL
    artık kendi adresi), `-108`, `-110` ve `/it/squadre` DİZİNDE. `takim/
    roots-triathlon-20` hâlâ eski "Yönlendirmeli" kaydında (7 Eylül'den beri
    taranmadı) → dizine eklenme istendi. `/it/contatti` Google'ca bilinmiyordu
    (site haritasında var) → istendi. Sıradaki bakış: rapor güncellenince 15'lik
    listenin www/http/`?takim=` + 404'lere inmesi.
    **Otomatik hatırlatma/zamanlanmış görev KURULMAZ** — Melih kendisi
    "Search Console takibini yapalım" diye soracak.
- **Silinmiş takım/etkinlik adresi → botlara 404 + `noindex`** (29 Eylül 2026,
  Melih istedi). `backend-api.js` detay prerender'ında `notFound()`. Yalnız
  kayıt YOKSA; gizli takım / herkese açık olmayan etkinlik var olduğu için 200
  kalır. İnsanlar nginx'ten statik `index.html` alır (200) — Node insan
  yoluna sokulmaz. SPA'da API 404 dönünce "Etkinlik/Takım bulunamadı" sayfası
  açılır (`missingDetail` + `NotFoundPage`, `notFound.event*`/`team*`, 7 dil;
  Melih onayladı 29 Eylül 2026). Adres değişmez. Gizli takım (403) bu sayfayı
  GÖRMEZ: var olan kayda "bulunamadı" denmez, eski uyarı kalır. Kontrol:
  `curl -A 'Googlebot/2.1' -o /dev/null -w '%{http_code}' https://muuvlink.app/takim/x-<silinmiş id>`.
  Search Console'da bu adresler "Yönlendirmeli sayfa"dan "Bulunamadı (404)"
  satırına geçer — silinmiş sayfa için doğru yer, düzeltilecek hata değil;
  "Doğrula"ya basılmaz. Ekim takibinde `takim/spor-severler-39` orada beklenir.
- **404 sayfasının tasarımı** (`NotFoundPage`, 29 Eylül 2026, Melih'in verdiği
  şablondan): arkada çok silik dev "404" (Deep Teal, %6), üstte kısa sarı
  çizgi, büyük Deep Teal başlık, açıklama, arama kutusu + "Ara", altta "Geri"
  ve ana buton (mobilde ana buton üstte). Arama silinmiş etkinlikte
  `searchQuery` ile etkinlikler sayfasına, takımda `teamSearchSeedRef` ile
  takımlar sayfasına geçer (TeamsPage aramasını kendi state'inde tutuyor).
  "Geri" geçmiş yoksa ana sayfaya gider. `PageHost` içinde çizilir — yoksa
  üst-render arama kutusunu söküp yazılanı siler. Metinler mevcut anahtarlar
  (`common.search`, `common.back`, `teams.searchPlaceholder`) + etkinlikte `notFound.eventSearch` ("Etkinlik ara…", Melih'in metni); yeni metin Melih
  onayı ister. Denenip bırakılanlar: zıplayan monitör ikonu ("çok kötü
  basit"), Deep Teal kartlı sarı halkalı sürüm.
- **Detay sayfası şeması** (4 Kasım 2026): bot prerender'ı (`backend-api.js` `seoDetailSchema`) etkinlikte
  `SportsEvent` (startDate etkinliğin saat diliminde ofsetli — `seoIsoInZone`; yer + koordinat; düzenleyen
  takım/organizatör; ücretsizse Offer 0), takımda `SportsTeam` + ikisinde `BreadcrumbList` ve Organization basar.
  Kişi adı/fotoğrafı şemaya GİRMEZ. Emoji avatar logo sayılmaz (yalnız http adresi). Gizli/herkese kapalı
  kayıt şema almaz (varsayılan kart).
- **Rehber sayfası** (4 Kasım 2026, Melih onayladı): "Muuvlink nasıl kullanılır?", 6 adım adım
  rehber (bulmak, katılmak, spor arkadaşı, takım kurmak, etkinlik açmak, paylaşmak). Metin `i18n.js`
  `guide` (g1–g6; adımlar s1…sN, isteğe bağlı note — adım sayısı metinden okunur). Sayfa
  `GuidePage.jsx` (modül düzeyinde); bot metni + her rehbere `HowTo` şeması backend `seoGuideText`
  (seo-content.json `guide`); llms.txt'te tr+en. Bağlantı: alt bilgi + ana sayfa SSS'nin altı. Rehber
  ürün davranışını anlatır — davranış değişirse (katılım, roller, yorum kuralı) metin de değişir.
  Rol adları arayüzdeki gibi (`teamDetail.roles`: Editör, Antrenör, Kaptan; "yönetici" değil).
- **Başlık ≤70, meta açıklama 50–160 karakter** (4 Kasım 2026; bot sayfalarının 35'i de kontrol edildi). Ana sayfa
  başlığı `seo.homeTitle` (H1 ayrı: `seo.homeH1`), açıklaması uygulamanınkiyle aynı `home.heroSubtitleFallback`;
  rehber `guide.metaDesc`. Türkçe statik `index.html` `<title>`/açıklaması da `seo-static.mjs`'ten yazılır.
  Metni `.slice()` ile kesip açıklama yapılmaz (cümle yarıda kalıyordu); yeni dil eklenirken uzunluk ölçülür.
- **Güncelleme tarihi (`dateModified`, 4 Kasım 2026; VIBE TO GEO "İçerik güncelliği" 0/9'du):** derleme günü
  YAZILMAZ (her deploy'da "güncellendi" yalan olur). Ana sayfa / iletişim / rehber: metin gerçekten değiştiği gün —
  `seo-static.mjs` her sayfa+dil metninin özetini `scripts/seo-dates.json`'da tutar, özet değişince tarih bugüne
  (İstanbul) çekilir; **build sonrası bu dosya değiştiyse commit'lenir.** Etkinlikler/Takımlar: listedeki kayıtların
  en son eklenen/düzenleneni (`seoLastChanged`, created_at/updated_at). İletişim konuları backend'de sabit,
  özete girmez. İletişim sayfasının bot sürümünde de uygulamadaki 6 soruluk SSS var (başlık
  `contact.faqTitle`); FAQPage şeması yalnız ana sayfada (aynı soru iki sayfada şemalanmaz).
- **Hakkımızda sayfası** (4 Kasım 2026, Melih onayladı; VIBE TO GEO "Hakkımızda yok" maddesi): bağlantı YALNIZ
  alt bilgide (Uygulama sütunu, "Nasıl kullanılır?" ile "İletişim" arası) + bot sayfalarının alt satırında; uygulamada
  Ayarlar'a konmadı (Melih). Metin `i18n.js` `about` (kim, neden, neler, ilkeler p1–p4, iletişim; TR Melih'in onayladığı
  hal), sayfa `AboutPage.jsx`, bot metni + `AboutPage` şeması + adresli Organization backend `seoAboutText`. Şirket
  bilgisi TEK yerde: `i18n.js` `COMPANY` (KVKK metnindeki veri sorumlusuyla aynı; vergi no bilerek yok, kurucu adı
  yazılmadı). İlkeler ürün davranışını anlatır (isim maskeleme, yorum görünürlüğü, süzgeç, şikâyet/engelle, 30 gün
  silme) — davranış değişirse metin de değişir.
- **`llms.txt`** `scripts/seo-static.mjs` build'de üretir (`public/llms.txt`): SSS tr+en ve ana sayfalar,
  metin `i18n.js`'ten. Elle düzenlenmez.
- **IndexNow anahtar dosyası `public/<key>.txt` silinmemeli** — her bildirimde
  okunuyor. Bing doğrulama etiketi `msvalidate.01` de silinmemeli.

## Diller

Diller: tr, en, de, el, es, fr, it (Eylül 2026'da Yunanca, İspanyolca, Fransızca
ve İtalyanca eklendi; Flemenkçe getirisi düşük görüldü, Arapça sağdan sola
düzen ister — ayrı proje).
Adres önekleri o dilin kelimeleriyle: `/es/eventos`, `/fr/evenements`,
`/it/eventi`; el için
Latin harfli `/el/events`. Dil seçicide dil KODU gösterilir (EL, GR değil —
GR ülke kodu; hreflang da `el` ister).

- **Tek kaynak `i18n.js` → `LANGUAGES`** (kod, görünen ad, tarih yerel ayarı).
  Dil seçiciler, tarih biçimi ve `seo-static.mjs` buradan okur; JSX'e dil
  listesi elle yazılmaz. **Sıra dil koduna göre alfabetik** (de, el, en, es, fr,
  it, tr — Melih, 5 Ekim 2026); yeni dil araya bu kuralla girer. Sıraya mantık
  bağlanmaz (`LANGUAGES[0]` varsayılan değildir; varsayılan Türkçe açıkça yazılı).
- tr/en/de metinleri `i18n.js`'te satır içinde. **Yeni diller
  `locales/<kod>.js`** dosyasında aynı anahtar ağacıyla yazılır, açılışta
  birleştirilir; eksik anahtar İngilizceye düşer. Yeni anahtar eklerken
  `locales/el.js`'e de yazılır. Yer tutucular (`{n}`, `{name}`) her dilde aynı.
- Satır içi küçük sözlükler (`{ tr, en, de, el }`) `pickLang(map, lang)` ile
  okunur; `map[lang] || map.en` yazılmaz.
- **Sayıyla birleşen metin parça parça kurulmaz**: `{n}` yer tutucusu
  kullanılır. "10 km km içinde" hatası buradan çıkmıştı.
- Yeni dil eklemek: `LANGUAGES` + `locales/<kod>.js` + iki yol tablosu + nginx
  liste sayfaları + backend `seoFormatDate` / iletişim konuları. Ardından
  IndexNow'a yeni adresler bildirilir.
- **Yazı tipi:** Montserrat'ta Yunan/Arap harfi yok. `index.css`'te Manrope'un
  Yunan alt kümesi `'Montserrat'` adı + unicode-range ile tanımlı
  (`public/fonts/manrope-greek.woff2`); her Montserrat kullanımı Yunan
  harfini kendiliğinden onunla çizer. Arapça gelirse aynı yöntem.
- Konum önerileri bazı dillerde ev ülkesini öne alır: el → GR, it → IT, tr/en/de → TR.
  **es ve fr'de ülke süzülmez** (birçok ülkede konuşuluyor); sıralamayı
  kullanıcının konumu belirler. Yeni dilde `HOME_COUNTRY` kararı verilir
  (`LocationPicker.jsx`).
- **İlk açılış dili:** adres (`/it/...`) > kayıtlı seçim (`muuvlang` / hesap
  dili) > telefon/tarayıcı dili > İngilizce (`detectLang`). Web'de dil seçici
  menüde (giriş yapmadan da). **Uygulamada** giriş öncesi menü yok: giriş/kayıt
  penceresinin sol üstünde dil açılır menüsü (`AuthModal` `onLangChange`, yalnız
  `isNative`; 5 Ekim 2026, Melih). Web penceresine konmadı.
- Yasal metinler (KVKK, koşullar) yalnız Türkçe; çevirisi hukuki kontrol ister, kod işi değil. **İstisna: İngilizce gizlilik sayfası `/en/privacy`** (`public/en/privacy/index.html`, statik; 9 Kasım 2026, saat markası başvuruları için, Melih hukuki kontrolsüz yayınlattı). Türkçe karşılığı `legalContent` (`legalWearableHtml`, `legalThresholdHtml`); biri değişirse öteki de değişir. Bölüm 5 saat bağlantısı için söz veriyor (ayrı açık rıza, kesince silme, paylaşım varsayılan kapalı, nabız kimseye gösterilmez, Strava ve Wahoo yalnız sahibine, Wahoo konumu saklanmaz, Meta/analitik yok): kod bunları karşılamadan özellik açılmaz. Başvuru durumu `docs/wearable-applications.md`.
- **Hesap dili `users.lang`.** Yalnız kayıtta ve kullanıcı dili ELLE
  değiştirince (`PUT /api/users/me/lang`) yazılır. **Boş = Türkçe**: bu işten
  önceki hesapların hepsi boş, onlara giden hiçbir şey değişmedi. Girişte
  hesaptaki dil açılır; adres bir dil sayfasıysa (`/el/events`) adres kazanır.
- **E-posta ve bildirim metinleri `backend-api.js` → `MAIL`** (tr/en/de/el).
  `createNotif` ve `sendEmail` bir `build: (L) => ({...})` alır ve dili ALICININ
  hesabından kendileri bulur; gönderim noktasında dil sorgusu yazılmaz. Kayıtlı
  olmayan alıcıda (davet, iletişim) `fallbackLang: reqLang(req)`. Türkçe
  çıktının eskisiyle birebir aynı olduğu doğrulandı — Türkçe metinler
  `MAIL.tr`'de değiştirilmeden durmalı.
- **Sunucu hata/bilgi mesajları `SERVER_MSG`**: uç Türkçe yazar, yanıt çıkarken
  `X-Muuv-Lang` başlığına göre çevrilir. Site her API isteğine bu başlığı
  ekler (`sporla-bulusma.jsx` başındaki `window.fetch` sarmalı). Yeni
  kullanıcıya dönük mesaj → `SERVER_MSG`'e de ekle; yoksa Türkçe gider.
- Bildirim tekrar kontrolü BAŞLIĞA bakmaz (başlık alıcı diline göre değişir);
  tür + zaman penceresine bakar.

## Sosyal medya hesapları

Instagram `@muuvlinkapp`, TikTok `@muuvlink`, YouTube `@Muuvlink`, Facebook `muuvlink`,
Threads `@muuvlinkapp` (9 Ekim 2026). **Her yerde yalnız ikon** (Melih: adlar çok yer tutuyor);
ad `aria-label`/`title`'da. Liste dört yerde, hesap eklenirse hepsi birlikte değişir:
`SocialLinks.jsx` (iletişim kartı + alt bilgi), `backend-api.js` `MUUV_SOCIAL` (e-posta alt
bilgisi, iletişim SEO metni, Organization `sameAs`), `public/link/index.html`,
`scripts/seo-static.mjs` (`sameAs`). E-posta ikonları `public/icons/social-<key>.png`
(96 px, köşe 22, marka renginde kare + beyaz glif; Instagram'ınki eski, degradeli).

## Emoji kullanılmaz

Arayüzde, e-postada, bildirimde, hazır paylaşım mesajında **standart emoji
yok** (Melih'in kararı, Eylül 2026). Görsel gerekiyorsa modern SVG ikon
(lucide). E-postada Gmail SVG göstermediği için ikon deep teal PNG olarak
`public/icons/mail/`'e üretilir. Düz metinde (push, WhatsApp mesajı) ikon
konamaz; emoji sadece çıkarılır.

## Renk sistemi (kurumsal palet)

Token'lar `tailwind.config.js` içinde. Renk **tek noktadan** değişir, JSX'e
sabit hex yazılmaz.

| Rol | Değer | Nerede |
|---|---|---|
| 01 Deep Teal | `#114956` = `brand-600` | Büyük koyu yüzeyler, birincil aksiyon, bağlantı |
| 02 Yellow | `#F4F818` = `pop-400` | Tek vurgu: Ücretli rozeti, rol rozeti, Katıl, hover |
| 03 Carbon | `#1F2121` = `ink-900` | Metin — **büyük zemin olarak kullanılmaz** |
| 04 White Smoke | `#F4F4F4` = `smoke` | Sayfa zemini |
| Ana1 / Ana2 | `#00a499` / `#643e87` = `logo.teal` / `logo.purple` | Sadece küçük öğe: ikon, ince çizgi, nokta, sayı |

Kurallar:
- `brand` rampasının açık ucu (50–500) Ana1 tealinden türer, koyu ucu (600–950)
  Deep Teal'dir. Açık tonları koyudan türetme — griye kaçar.
- Degrade kullanılmaz; yüzeyler düz renktir.
- **Branş renkleri — bilinçli istisna** (2 Kasım 2026, Melih: "kart bir bakışta hangi branş olduğunu
  söylesin"): `sportStyle.jsx` `SPORT_STYLE` her branşa düz bir renk + ikon verir. **İkonlar Google Material
  Symbols Rounded** (Apache 2.0, yalnız kullanılan yollar dosyada; 14 Kasım 2026, Melih: elle çizilmiş/lucide karışımı "komik"
  duruyordu). Yeni branş ikonu da bu setten alınır, elle çizilmez. TEK kaynak orası; JSX'e branş
  rengi yazılmaz. **Kartta renk yalnız ikonda** (Melih: "başlık açık gri, ikonlar renkli"): takım
  kartının başlığı (h-11) gri `SPORT_HEAD_BG` (#CDD0D4, slate-100'ün %15 koyusu; Melih): solda branş renginde ikon kutusu takım avatarının hizasında
  ve genişliğinde (`left-5 w-12`; gövde `p-5`, avatar `w-12` değişirse bu da değişir), sağda gri
  branş adı (büyük harf) + "+n" (çok branşlı) — Melih: "ikonlar sola başlık sağa". Etkinlik kartında takvimin ay şeridi ve başlığın üstündeki
  branş rozeti (ikon + ad) branş renginde (Melih: gri şeritte "tarihlerdeki renk gitmiş"). Renkler ilk palet (Tailwind 600–700 tonları); birbirine
  benzeyenler ayrıldı (Bisiklet hardal — Koşu ile karışıyordu; Padel mor — Yürüyüş ile). Denenip
  bırakılanlar: bandın tamamı branş renginde (canlı da soluk-gri de "olmadı"). "Diğer" = Deep Teal.
  Yeni branş `SPORT_TYPES`'a eklenirse buraya da renk + ikon eklenir (yoksa "Diğer" görünür).
- Birincil butonlar `data-btn="solid"` taşır → hover'da sarı zemin + deep teal metin.
  Sarı butonlar `data-btn="pop"` taşır → hover'da deep teal zemin + beyaz metin.
- Hover kuralları `@media (hover: hover) and (pointer: fine)` içindedir.
  Dokunmatikte hover "yapışkan" kalır, bu yüzden mobilde hiç uygulanmaz.
- **Genel hover** (8 Ekim 2026, Melih): kendi hover'ı olmayan her düğme ve düğme görünümlü
  bağlantı (`a[class*=rounded]`) üzerine gelince `opacity: .82` (index.css, yalnız sitede —
  `body.muuv-site`, main.jsx). Muaf: `hover:` sınıfı, `data-btn`, `.store-btn`, `.ta-chip`,
  harita kontrolleri ve hover'ı JS ile yapanlar — onlara `data-hover="own"` yazılır
  (onMouseEnter ile renk değiştiren yeni düğmeye de eklenir, yoksa iki etki üst üste biner).

## Arayüz temel kuralları (9 Ekim 2026 denetimi)

- **Yazı tipi:** Yunanca alt küme (`index.css`) ağırlık BAŞINA ayrı `@font-face` (300–800 +
  italik 400/600). Tek "300 800" aralıklı tanım Chrome'da Google'ın 700/800 Latin dosyalarını
  gölgeliyordu; kalın başlıklar sistem yazı tipine düşüyordu. Google'a yeni ağırlık eklenirse
  buraya da eklenir. Kontrol: `document.fonts.load('700 40px Montserrat','N')` boş dönmemeli.
- **Hover yalnız imleçli cihazda:** `tailwind.config.js` `future.hoverOnlyWhenSupported`. JS ile
  hover yapan düğmeler `onPointerEnter/Leave` + `pointerType === "mouse"` (mouseenter dokunuşta
  gelip mouseleave gelmiyor, takılı kalıyordu).
- **Kartlar gerçek bağlantı:** `TrainingCard`/`TeamCard` `<a href={trainingPath|teamPath}>` +
  `openCardLink` (düz tıklama SPA, ctrl/cmd/orta tık tarayıcıya; uygulamada hep SPA).
- **Etkinlik kartının sol kutusu** (11 Aralık 2026, Melih): dik dikdörtgen, üstte takımın görseli, altında takvim (ay şeridi
  branş renginde), köşeler `rounded-2xl`. Yalnız http/`/uploads/` görseli; emoji avatarda Deep Teal üstünde baş harf. Organizatör
  etkinliğinde organizatör görseli (sağdaki ayrı görsel kaldırıldı), bireyselde kişi ikonu — kişi fotoğrafı kartta gösterilmez.
- **Pencereler:** kök `zIndex` ≥ 1000000 (alt menü 999999), `role="dialog" aria-modal`, uzun
  içerikte kök `overflow-y-auto overscroll-contain` + kart `my-auto`. Esc ve Android geri tuşu
  `closeTopOverlayRef`'ten kapatır — yeni pencere oraya da eklenir.
- **Uyarı baloncuğu** `renderToast()` düz fonksiyon (bileşen değil; animasyon yalnız yeni uyarıda),
  zamanlayıcı `toastTimerRef`.
- **Tarih dili** `document.documentElement.lang`'tan (etkin dil); yalnız `muuvlang`'a bakılmaz.
- Yalnız ikonlu düğmeye `aria-label`; dokunma alanı ≥ 44 px (`w-11 h-11` ya da negatif marj).
- **Kullanıcı metnindeki linkler** `LinkText` (etkinlik/takım açıklaması, yorum, duvar): tıklanabilir,
  ekranda kısa hali (`shortLinkLabel`: protokol/www/?# sonrası yok, en çok 30 karakter + "…",
  telefonda tek satır), tam adres href + title. Dış link `rel="noopener noreferrer nofollow ugc"`,
  yeni sekme; muuvlink.app aynı sekme. Yeni bir kullanıcı metni alanı da bununla çizilir.
- **Görsel yükleme sınırı 20 MB** (`UPLOAD_MAX_BYTES` = nginx `client_max_body_size 20m`); sunucu
  zaten küçültüp WebP'ye çeviriyor. Aşımı ve yanlış türü `app.listen` öncesindeki hata
  yakalayıcı 413/400 + `SERVER_MSG` mesajıyla döner (eskiden HTML 500). Dikkat: `toWebP`
  dönüştüremediği veriyi OLDUĞU GİBİ yükler — test için sahte bayt göndermek Supabase'e dosya
  bırakır (9 Ekim'de bırakıldı, silindi).
- **Sürükle-bırak yükleme** (23 Kasım 2026, Melih): `FileDrop.jsx` — `useFileDrop` (bırakma hedefi) + `DropZone` (kesik çizgili büyük alan,
  tıklayınca dosya seçici). Kullanılan yerler: takım görseli penceresi, profil fotoğrafı (fotoğraf + düğmeler bölümü), GPX rota alanı
  (yüklü rotanın üstüne bırakmak değiştirir), admin `ImageUploadBtn` (haber/galeri/organizasyon) ve `BannerImageDrop`. Dokunmatikte
  "sürükle" yazılmaz (`hover: hover` yoksa yalnız "Fotoğraf yükle"). İpucu satırında boyut sınırı yazılmaz (Melih: "20 MB çok fazla" gibi okunuyordu; sınır sunucuda kalır). Metinler `upload.*`, `route.drop` (7 dil). Yeni bir dosya alanı da bununla yazılır.
- **Uygunsuz ifade süzgeci** (19 Ekim 2026, App Store 1.2): `findObjectionable` + `rejectIfObjectionable`
  (backend-api.js). Yorum, duvar, takım adı/açıklaması, etkinlik adı/açıklaması, kişi adı (kayıt +
  profil) — 9 uç; yazmadan ÖNCE kontrol, eşleşirse 400 `code:'objectionable'` + `OBJECTIONABLE_MSG`
  (SERVER_MSG, 7 dil). Listeler 7 dilde (tr, en, de, el, es, fr, it). Türkçe harfler korunur
  (ı→i YAPILMAZ: "sık/sıkı/götür" masum); riskli kökler tam kelime listesinde. Kelime eklerken
  canlı metinlerle yanlış alarm taraması (yalnız SELECT) — 19 Ekim'de 493 kayıtta 0. Takılan deneme
  `moderation_blocks` (kim, alan, kelime; METİN SAKLANMAZ) → admin › Şikayetler üstünde "Süzgece
  takılanlar". Site: yorum/duvar kutusu reddedilince yazılan metin geri gelir. Yeni kullanıcı metni
  alanı eklenirse ona da `rejectIfObjectionable` konur.
- **Şikayet nedenleri bildirilen şeye göre** (28 Ekim 2026, Melih): `REPORT_REASONS_BY_TYPE`. Etkinlik:
  sahte/yanıltıcı etkinlik, spam, uygunsuz, güvenlik endişesi, diğer. Yorum/duvar: uygunsuz, spam,
  taciz, diğer. "Sahte profil" kaldırıldı; kişi şikayeti YOK, kişi için "Engelle" yeterli (Melih).
  Yeni neden kodu admin Şikayetler'deki etiket sözlüğüne de eklenir.
- **Bölüm başlığı `SectionHeading`** (sporla-bulusma.jsx, modül düzeyinde; 2 Kasım 2026, Melih: öne çıkan
  etkinlik/takım başlıkları farklıydı): açık teal kutuda ikon + `text-xl sm:text-2xl font-semibold
  text-brand-900` başlık + sağda isteğe bağlı eylem. Etkinlikler, Takımlar ve uygulama ana sayfası bunu
  kullanır. İkonlar: öne çıkan = `Sparkles`, tüm liste = `LayoutGrid`, yaklaşan = `CalendarDays`. Yeni liste bölümü de bununla yazılır. Web ana sayfasının büyük "Keşfet" başlığı bilerek ayrı.
- Degrade yok kuralı: fotoğraf üstündeki karartma katmanları (okunurluk için) ve admin'den gelen
  banner renkleri hariç. Branş adı her yerde `sportLabel()` ile görenin dilinde.

## Doğrulama

- **Backend değişikliği statik okumayla onaylanmaz.** Gerçek istek atılır
  (`curl` veya sunucuda çalıştırılan kısa bir `.mjs`), sonuç görülür.
- Frontend değişikliği tarayıcıda açılıp ekran görüntüsüyle kontrol edilir;
  mobil (375px) ve masaüstü ayrı ayrı.
- Test edilemeyen bir şey varsa "çalışıyor" denmez, durum olduğu gibi söylenir.

## Deploy

Sunucudaki checkout `origin/main`'in gerisindedir; **orada `git pull` yapılmaz**,
dosya kopyalanarak deploy edilir.

Frontend (önce `npm run build`):

```bash
rsync -az --exclude uploads -e "ssh -i ~/.ssh/muuvlink" dist/ root@70.40.138.16:/var/www/muuvlink/dist/
```

**`--delete-after` KULLANMA.** Vite her derlemede parça adlarına yeni bir özet
ekler. Eski dosyalar silinirse, o an sitede AÇIK duran sekmeler bozulur: onların
`index.html`'i eski parça adlarını biliyor, dosya artık yok, kullanıcı haritayı
ya da grafiği açtığında "Bir şeyler ters gitti · Failed to fetch dynamically
imported module" görüyor. 7 Eylül 2026'da canlıda yaşandı.

İki taraflı korumamız var: eski dosyalar silinmediği için açık sekmeler
çalışmaya devam eder, ayrıca `lazyWithReload` bir parça 404 dönerse sayfayı
BİR kez yeniler (`sporla-bulusma.jsx`; sessionStorage bayrağı döngüyü keser).

`dist/assets/` zamanla birikir. Gerçekten silinmesi gereken bir dosya olursa
(ör. kaldırılan bir görsel) elle sil; toplu temizlik gerekirse yayından en az
bir hafta sonra ve kimse sitede değilken yapılır.

Backend:

```bash
scp -i ~/.ssh/muuvlink backend/backend-api.js root@70.40.138.16:/var/www/muuvlink/backend/backend-api.js.staged
ssh -i ~/.ssh/muuvlink root@70.40.138.16 'cd /var/www/muuvlink/backend && mv backend-api.js.staged backend-api.js && node --check backend-api.js && pm2 restart muuvlink-api'
```

Deploy sonrası: `curl -s https://muuvlink.app/api/health` → `{"status":"ok","db":"ok"}`

Doğrulanmış bir değişiklikten sonra **deploy ve git push tekrar sorulmadan** yapılır.

## UptimeRobot alarmı geldiğinde

Alarm "sunucu kapandı" demek değildir; "bir izleme noktası ulaşamadı" demektir.
Sağlayıcının DDoS filtresi IP bloğu saldırı altındayken bazı kaynaklardan gelen
paketleri düşürüyor — sunucu hizmet vermeye devam ederken tek bir kontrol noktası
zaman aşımı görebiliyor (bkz. MTU/MSS notu; 18 Eylül 2026'da yaşandı).

Önce bu üçü, sırayla:

1. **Alarmı veren IP nginx kaydında var mı?**
   `grep "<IP>" /var/log/nginx/access.log` — hiç satır yoksa istek sunucuya
   ULAŞMAMIŞ demektir, sorun bizim tarafımızda değil.
2. **Aynı dakikalarda başka noktalar ne almış?**
   UptimeRobot birden çok bölgeden bakar. Kesinti penceresinde başka IP'ler 200
   alıyorsa site ayaktaydı, mesele o tek noktaya giden yoldu.
3. **İç belirti var mı?** `pm2 list` (yeniden başlatma), `/api/health` durum
   kodları, `nginx/error.log`, `muuvlink-api-error.log`. Hepsi temizse rapor
   "kesinti yok, erişim sorunu" diye yazılır.

Yanıltıcı olan: `/var/log/nginx/access.log`'da dakikadaki istek sayısının aniden
düşmesi genelde kesinti değildir. Açık duran admin paneli 5 saniyede bir
`/api/admin/live` çağırıyor; sekme kapanınca trafik 12/dk'dan 1/dk'ya iner.
Menü rozetleri (`/api/admin/badges`) ayrıca 20 sn'de bir, sekme arka plandayken
60 sn'de bir gelir — panel açık unutulursa dakikada 1 istek sürer.

Bu alarmlar tekrar edecek: **sunucu taşıma yeniden önerilmez**, Melih VPS'te
kalmaya karar verdi. Yapılacak iş sadece ne olduğunu doğru raporlamak.

## Veritabanı bağlantısı (21 Ekim 2026, Threshold tanısı)

- **`pool.on('error')` silinmez.** Supabase'e giden ağ yolu ara ara takılıyor (`read ETIMEDOUT`);
  boştaki bağlantı kopunca pg-pool havuzda 'error' yayar, dinleyici yoksa süreç düşer (14–21 Ekim:
  8 çökme, pm2 sayacı 392'de). Dinleyici kaydeder (`[DB] Boştaki bağlantı koptu…`), havuz yenisini açar.
- **Oturum ayarları `POOL_TIMEOUTS.verify`'da** (`POOL_SESSION_SETUP`, tek sorgu): bağlantı ayarlar
  bitmeden çağırana verilmez. Eski `pool.on('connect', async …)` ilk kullanıcı sorgusunu UTC ve
  2 dk zaman aşımıyla koşturuyordu (sunucuda ölçüldü) + "already executing a query" uyarısı.
- `connectionTimeoutMillis` 3000'de bırakıldı (Threshold 5000 önermişti; kullanıcıyı uzun bekletmemek için).
- **Threshold sayfa bildirimi:** `threshold-page.js` `reportPage()` her rota değişiminde
  `navigator.sendBeacon('/_thr/page/<yol>')`; nginx (`location ^~ /_thr/`) arka uca iletmeden 204
  döner, yalnız Threshold loguna yazar. Yalnız yol gider.
- **Threshold oturum açık üyeler + tam ad** (21 Ekim 2026, Melih'in kararı): `backend/threshold.js`
  (Threshold'daki `integrations/threshold.cjs`'in birebir kopyası; güncellenirse dosya olduğu gibi
  değiştirilir ve backend ile birlikte scp edilir). `authenticateToken`, `optionalAuth` ve `isAdmin`
  `reportSignedIn` çağırır → `touchUser` (30 sn'de bir toplu `POST /api/v1/presence`). Ad JWT'de yok:
  `presenceNames` önbelleği (id → ad + is_admin, 10 dk); istek beklemez, ilk istekte sorgu arka planda.
  Admin `staff: true` (Threshold sayılara katmaz). Sayfa Referer'dan. Olaylarda `personName` (tam ad;
  e-posta silinir). E-posta, telefon, mesaj içeriği Threshold'a GİTMEZ.

## Ziyaret istatistiği (Umami Cloud, 21 Ekim 2026)

Çerezsiz sayaç, AB bölgesi, muuvlinkapp@gmail.com hesabı, ücretsiz paket. Ayrıntı
`docs/analytics-umami.md`, yönerge `umami-analytics` skill'i. Kendi sunucuya Umami KURULMAZ.
- `index.html` süzgeci sorgudan yalnız `utm_*` geçirir; yeni bir sorgu parametresi eklenirse
  kişisel/gizli değilse ve gerçekten gerekliyse beyaz listeye adıyla eklenir.
- `/admin` açan tarayıcı sayılmaz (`umami.disabled`, admin.html de koyar).
- Olay = yalnız başarı anı, kişisel veri yok (`umamiTrack`). Ölçülecek karar yoksa olay eklenmez.
- Meta pikseli ayrı ve olduğu gibi duruyor; Umami çerez onayına bağlanmaz.

## Sayfa bileşenleri ve PageHost

Sayfa/modal bileşenlerinin çoğu ana bileşenin İÇİNDE tanımlı. Her üst-render'da
yeni kimlik alıyorlar, React alt ağacı söküp yeniden kuruyor: yerel state
sıfırlanıyor, imlecin altındaki düğme hover rengini kaybedip geri alıyor
(yanıp sönme), `<img>` src'leri yeniden yükleniyor.

`PageHost` kimliği SABİT bir kabuk: `<PageHost key="..." render={SayfaBileseni} />`.
Hook'lar bu sabit fiber'a bağlanır, closure'lar her render tazelenir.

- Yeni bir sayfayı PageHost'a alırken: içinde hook'lardan ÖNCE koşullu `return`
  olmamalı — koşul çağrı yerine taşınır.
- Detay sayfalarının key'i kaydın id'sini taşır (`training-detail-${id}`), yoksa
  başka kayda geçince form eski veriyle kalır.
- Uygulandı: home (web), team-detail, training-detail, create-training, Navigation, Footer,
  BottomNav. Kalanlar tek tek geçirilebilir; her birinde `useState` başlangıç
  değerinin "her render'da tazelensin" varsayımına dayanıp dayanmadığı kontrol edilir.

## Web ana sayfası (2 Kasım 2026, Melih onayladı)

Sıra: üst bölüm (banner) → Yakınımda + öne çıkan/yaklaşan etkinlikler → öne çıkan takımlar
(`HomeFeaturedTeams`, Takımlar sayfasıyla aynı seçim) → "Branşına göre takım bul" (`HomeSportsStrip`:
takımı olan branşlar, tıklayınca Takımlar o branşla süzülü açılır — `teamSportSeedRef`; telefonda yana
kayar) → Neden Muuvlink (3 kısa kart, fotoğraf yok) → haberler → galeri → Training Agents bandı → SSS →
kayıt çağrısı. Önceden tanıtım en üstteydi (telefonda ilk etkinlik 3.600 px aşağıdaydı), takım yoktu.
- **Yakınımda sütunu:** masaüstünde `lg:w-80`, kaydırırken sabit (`lg:sticky`); km düğmeleri 4'lü ızgara.
  Altında küçük harita (`TrainingsMapViewLazy`; telefonda 220, masaüstünde 300 px), `MountWhenVisible` ile
  ekrana gelince yüklenir (maplibre ~800 KB). Konum biliniyorsa (kayıtlı `userLocation`) haritada nabız
  atan nokta + seçili km dairesi (`me`/`radiusKm` → `MeRadar`): km değişince daire büyür, harita daireye
  sığar, içten dışa radar halkası döner (hareket azaltmada yok). Konum yoksa km düğmesi izin ister.
  Küçük haritada atıf yazısı küçük (`.muuv-mini-map`, index.css) — atıf kaldırılmaz.
  Düğmeler + harita ortak parçalar: `renderNearbyControls()` / `renderNearbyMap(yükseklik)`; web ana sayfası
  ve **uygulama ana sayfası** (`MobileHomePage`) kullanır. **Telefonda (uygulama + tarayıcı) etkinliklerin
  ALTINDA** (Melih, 2 Kasım 2026; web'de `order-1/2`, masaüstünde solda sabit), Training Agents bandının üstünde;
  uygulama ana sayfası da `PageHost key="home-app"` içinde.
- **Yarıçaplar `NEARBY_KM` = 10, 25, 50, 100** (2 Kasım 2026, Melih: 5 kalktı, 100 eklendi). Ana sayfa ve
  Etkinlikler aynı listeyi kullanır; metinlerde (SSS a3, `ef1p1`, `eventsSub`) "10–100 km". Sunucuda üst sınır yok.
- Ana sayfa `PageHost key="home"` içinde (harita ve banner slaytı her üst-render'da sökülmesin).
- Banner sloganı SABİT (her slaytta ilk slogan; harf harf yazılıp silinen hali yarı zamanda boştu).
  Telefon uygulamasının ana sayfası (`MobileHomePage`) hâlâ `MottoReveal` kullanır, ona dokunulmadı.
- Sayaçlar: Üye · Takım · Etkinlik (toplam sayılar; "aktif" denmez). Kayıt çağrısında "binlerce" yok.
- Galeri fotoğrafları stok → alt başlık "Sporun içinden kareler". Gerçek etkinlik fotoğrafı gelirse eski
  başlık ("Muuvlink etkinliklerinden kareler") geri alınabilir.
- Banner metinleri admin'den (DB `banners`); "antrenman" → "etkinlik" düzeltildi, düğme adresi
  `/etkinlikler` (tam adres `https://…` yazılırsa kod yeni sekmede açar).

## Öne çıkan takımlar, sıralama (2 Kasım 2026, Melih)

Osman Yıldız'ın "yerel ekip liderlerini afişe edin" önerisinden. Takımlar sayfasında önce öne çıkanlar,
altında "Tüm takımlar" kullanıcının seçtiği sıralamayla.
- **Admin › Takımlar** üstündeki panel: "Elle seç" (satırdaki yıldız → `teams.featured`) ya da
  "Rastgele · 3 günde bir" (1–6 takım; "Şimdi değiştir"). Ayar `app_settings` 'featured_teams'
  (`mode`, `count`, `picked`, `picked_at`). Rastgele havuz: son 60 günde etkinlik açmış ya da ileride
  etkinliği olan HERKESE AÇIK takımlar; yeni turda önce son turda olmayanlar. Yenileme istek anında
  (`featuredTeamState`, zamanlanmış iş yok), `/api/teams` 60 sn önbellekli. Gizli takım hiç öne çıkmaz.
  Varsayılan: elle, seçili yok (bölüm görünmez). Yayından sonra modu Melih seçecek.
- **Takımın konumu:** takımlarda koordinat YOK. `/api/teams` `lat/lng` = son 10 konumlu etkinliğin
  ortalaması (3 hane). Etkinliği yoksa aynı yeri yazan (`location`, "/" ve "," ile bölünür) konumlu
  takımların ortalaması, `approx: true` — sıralamaya girer, kartta km yazılmaz. Dış adres çözümlemesi
  yapılmaz. 2 Kasım: 34 açık takımdan 24 etkinlikten, 7 yaklaşık, 3 konumsuz (listenin sonunda).
- **Sayfa:** başlık her zaman "Tüm takımlar" (Melih: "Sana en yakın" yanıltıcı — Van'daki takım da
  listede). Kartta konum biliniyorsa "x km uzakta" (`trainings.away`). Arama/branş süzgecinde öne
  çıkanlar ayrılmaz. Metinler `teams.featuredTitle/allTitle` (7 dil, Melih onayladı).
- **Sıralama menüsü `SortSelect`** (modül düzeyinde, Takımlar + Etkinlikler aynı; `sort.*` 7 dil, Melih
  onayladı). Takımlar: Yakınlığa göre (konum varsa varsayılan) · Yeni kurulanlar (konum yoksa varsayılan)
  · Üye sayısına göre · Ada göre (A–Z). Etkinlikler: Tarihe göre (varsayılan) · Yakınlığa göre · Yeni
  eklenenler; "Yakınımda Ara" yarıçap süzgeci olarak ayrı durur. "Yakınlığa göre" konum yoksa izin ister
  (`requestSortLocation`), reddedilirse varsayılana döner. Seçim üst düzey state'te (`teamSort`,
  `trainingSort`): satır içi sayfa bileşenleri her çizimde sıfırlanıyor. Öne çıkanlar sıralamadan
  etkilenmez. Telefonda Etkinlikler menüsü kendi satırında (yoksa taşıyordu).

## Konum seçici

Konumu yazıp listeden SEÇMEYEN kullanıcı koordinatsız etkinlik yaratıyordu;
bunlar haritada ve "Yakınımda" aramasında hiç çıkmıyor.

- Tek kutu, yazdıkça öneri. Önerilerde ilçe/il ZORUNLU: aynı ad Türkiye'de
  onlarca yerde (Kuşçular → Urla, Tarsus, Nazilli…).
- Yazdıkça arama **Photon** ile (photon.komoot.io). Nominatim'in kullanım
  politikası yazdıkça aramayı yasaklıyor; Nominatim yalnız pin onayındaki TEK
  ters sorguda kalır.
- **Otomatik coğrafi çözümleme yapılmaz.** Denendi: "Kuscular" Tarsus'a,
  "Gelinkaya" Kütahya'ya düşüyor. Yanlış raptiye, raptiye olmamasından kötü.
- Takımın önceki konumları ÖNERİ olarak gösterilir, otomatik doldurulmaz
  (takım/konum her etkinlikte değişebilir kararı).
- Haritada elle pin bırakılırsa kullanıcının yazdığı ad korunur.

## Harita kümeleme

`supercluster` ile: uzakta sayı yazan daire, yaklaştıkça bölünür.

- `MAP_MAX_ZOOM` ile `CLUSTER_MAX_ZOOM` **aynı kalmalı** (18). Kümeleme daha
  erken biterse, koordinatı birebir aynı olan etkinlikler son yakınlaştırmalarda
  yine üst üste biner.
- Ayrılamayan kümeler (açılım zoom'u sınırı aşanlar) zoom 15'ten sonra
  kendiliğinden yelpazeye açılır; merkezde tam konum noktası kalır.
- **Sığdırma kutu boyut alınca yapılır** (`FitBoundsToTrainings`). Harita tembel
  yüklenirken kutu bir an 0 boyutlu; o anda sığdırınca yakınlık 13'te kalıyor,
  işaretçiler ekran dışına düşüyordu ("6 etkinlik" yazıyor, harita boş — 6 Ekim
  2026'da canlıda bulundu). Artık `ResizeObserver` kullanıcı haritayı elle
  oynatana kadar yeniden sığdırır; `ClusteredMarkers` görünümü açılışta ve
  `resize`'da haritadan okur (ilk `moveend`'i kaçırabiliyordu). Kontrol:
  Etkinlikler › Haritada Göster'de `.leaflet-marker-icon` sayısı > 0.
- Haritaya verilen liste öne çıkanları DA içermeli. Öne çıkanlar listede ayrı
  bölümde olduğu için `displayedTrainings`'ten çıkarılıyor; harita o listeyi
  alırsa öne çıkan etkinlikler haritadan düşer (Eylül 2026'da yaşandı).

## Etkinlik rotası (GPX, 23 Ekim 2026)

Etkinliği kuran GPX yükler; rota haritada Ana1 teal çizilir, yol üstünden katılacaklar nereden
geçtiğini görür (Melih'in fikri; örnek: Urla'dan çıkan sürüşe Balıklıova'dan katılmak).
- GPX **tarayıcıda** okunur (`gpxRoute.js`): kalp atışı/saat/sıcaklık atılır, Douglas–Peucker ile
  ~1500 noktaya sadeleşir; sunucuya yalnız `[lat, lng]` gider. Rotanın tamamı gösterilir
  (başı/sonu gizlenmez — Melih seçti).
- Ayrı tablo `training_routes` (trainings'e sütun DEĞİL: `t.*` çeken ~15 liste sorgusu şişerdi).
  Mesafe sunucuda hesaplanır, en çok 5000 nokta. Detay ucu `route` döner; liste/yakınımda yalnız
  `has_route`; Etkinlikler haritası noktaları `GET /api/trainings/:id/route`'tan alır (detay ucu
  görüntülenme sayardı). **Etkinlikler/ana sayfa haritasında rotalar HEP çizili** (11 Aralık 2026, Melih: yalnız
  tıklayınca çıkıyor, açılan kartın arkasında kalıyordu); `has_route` olanların hepsi istenir (en çok 40), seçili olan en üstte. Görme kuralı detayla aynı.
- PUT'ta `route` alanı yoksa dokunulmaz, `null` silinir. Düzenleme formu yalnız kullanıcı rotayı
  değiştirdiyse gönderir (`routeTouched`): selectedTraining önce rotasız liste verisiyle dolabiliyor.
- Bileşenler `RouteField.jsx` (form) ve `RouteMap.jsx` (tembel); metinler `route.*` (7 dil). Sığdırmada
  sol üst +/− ve alt atıf için boşluk bırakılır, yoksa rota ucu düğmelerin altında kalıyordu.
- **Duyuru penceresi** (`RouteAnnounce.jsx`, 25 Ekim 2026, Melih onayladı): sosyal medyadaki film
  (`public/announce/rota-gpx.mp4`, 540×960, 1,9 MB) + "Etkinliğine rota ekle". **Herkese, dil ayrımı
  yok, yalnız Türkçe** (Melih: "şu anda sadece Türk sporcular var"; videolar çevrilmedi). Cihaz başına
  bir kez (`muuv_announce_route_v1`, gösterildiği an yazılır), yalnız ana/etkinlikler/takımlar/profil
  sayfasında, başka pencere ve tur yokken. **25 Kasım 2026'da kendiliğinden kapanır**
  (`ROUTE_ANNOUNCE_UNTIL`); sonrasında dosya, çağrı yeri ve `public/announce/` silinebilir.
  **30–31 Ekim 2026 duraklatıldı** (`ROUTE_ANNOUNCE_RESUME` = 1 Kasım 00:00, Melih): Cadılar Bayramı
  penceresi 31 Ekim 21:00'de biter, rota duyurusu gece yarısı geri gelir. Bir oturumda en çok bir duyuru penceresi (`announceShownRef`).
- **Cadılar Bayramı penceresi** (`HalloweenAnnounce.jsx`, 30 Ekim 2026, Melih onayladı): sosyal medyadaki
  kostümlü koşu filmi (`public/announce/cadilar-bayrami.mp4`, 720×1280, 2,2 MB) + "Hikâyende paylaş" (mobilde
  video dosyası paylaşım menüsüne; Android uygulaması dosya paylaşamadığı için metin + link; masaüstünde indir)
  + üyeye "Kostümlü koşu etkinliği aç" / misafire "Üye ol". Rota duyurusuyla aynı kurallar (cihaz başına bir kez,
  liste sayfaları, tur/ATT/başka pencere yokken; tanıtım turunu bitirmemiş üyeye çıkmaz). **31 Ekim 21:00'de biter**
  (`HALLOWEEN_UNTIL`). **2 Kasım 2026'da silindi** (Melih'in 30 Ekim onayıyla): bileşen, çağrı/state/efekt,
  `public/announce/cadilar-bayrami.*` ve sunucudaki `dist/announce/cadilar-bayrami.*`. `ROUTE_ANNOUNCE_RESUME`
  ve `announceShownRef` rota için kaldı.
- **Yerelde backend kopyası çalıştırırken** Supabase oturum havuzu (5432, 15 istemci) canlıyla
  ortak: kopya canlının bağlantılarını yer. İşlem havuzu (6543) + `max: 2` kullanılır, zamanlanmış
  işler (hatırlatma, aktivasyon e-postası, purge) ve e-posta anahtarı kapatılır.

## Hava tahmini (10 Aralık 2026, Melih istedi)

Etkinliğin gün ve saatindeki tahmin, etkinlik sayfasında büyük kart (`WeatherCard`), haritadaki etkinlik kartında satır
(`WeatherPopupRow`, yalnız kart açılınca sorulur) ve liste kartlarında mesafenin yanında (`WeatherInline`, 11 Aralık 2026). Kartlar
tahmini TEK toplu istekle alır (`GET /api/weather/trainings?ids=`, en çok 60, MET'e aynı anda en çok 6 sorgu); "MET Norway" her yerde
çok küçük ve soluk (Melih). Kod `Weather.jsx`, metinler `weather.*` (7 dil).
- Kaynak **MET Norway** (api.met.no Locationforecast 2.0): anahtar yok, ticari kullanım serbest, CC BY 4.0 → kaynak satırı
  ("Veri: MET Norway") KALDIRILMAZ. Tanıtıcı User-Agent zorunlu (`WEATHER_UA`, kişisel e-posta yazılmaz).
- Uç `GET /api/trainings/:id/weather` (görme kuralı rota ucuyla aynı). Koordinat 2 haneye yuvarlanıp önbelleklenir (Expires'a göre
  30 dk–3 saat). ~9 gün ilerisi; ötesi `too_far` → sayfada "9 gün kala görünür" notu, haritada hiçbir şey. Geçmiş/konumsuzda yok.
  Saat etkinliğin kendi saat diliminden (`trainingUtcExpr`); 6 saatlik adımlarda sıcaklık/rüzgâr iki kayıt arasından hesaplanır.
  Özet (ikon, yağış) etkinlik saatine en yakın kaydın bloğundan (yoksa 08:00'e 03–09 bloğunun gece ikonu düşüyordu).
- **Etkinliğin saat dilimi koordinattan `geo-tz` ile** (`resolveTrainingTimezone`, 11 Aralık 2026): `tz-lookup` sınırları kaba,
  Ayvalık/Sarımsaklı'yı Atina sayıyordu (08:00 etkinlik 09:00'da başlıyor sayılıyordu: hatırlatma, takvim, hava 1 saat kaymıştı).
  Ayvalık Runforce serisinin 5 etkinliği + seri şablonu (id 12) İstanbul'a düzeltildi (Melih onayladı); diğer 173 etkinlik zaten
  doğruydu. Denizde (`Etc/…`) eski tablo yedek. `geo-tz` tam sürüm (`/now` DEĞİL — o Türkiye'yi 'Europe/Moscow' sayıyor);
  sunucuda kurulu (8.1.11), backend `package.json`'da sabit.
- Tek renk: ikon Deep Teal, zemin `brand-50`. Güneş sarısı/yağmur mavisi gibi hava renkleri kullanılmaz.

## Haftalık program (9 Kasım 2026, Kailo Clubs'tan uyarlandı)

Takım etkinliği formunda "Her hafta tekrarla" + 4/8/12 hafta. Yalnız takım etkinliği; Training Agents taslağında yok.
- `training_series` (şablon `template` JSONB, imleç `next_date`, `ends_on`, `stopped_at`) + `trainings.series_id`,
  `series_auto`. İlk etkinlik normal yoldan açılır (bildirim, Meta, rozet); sonrakileri `generateSeriesOccurrences`
  üretir (saatte bir + kurulurken), en çok 21 gün ilerisi: liste şişmesin.
- **Otomatik haftalar sessizdir:** bildirim/push/e-posta yok; `ec`/`lc` maillerine, `created_count` rozetine, pasif
  kullanıcı sayımına girmez (`series_auto = false` süzgeçleri). Kurucu otomatik katılımcı olur.
- İmleç atomik ilerler (aynı hafta iki kez üretilmez); silinen hafta geri gelmez; geçmişe etkinlik açılmaz.
  Şablon sabittir: tek haftayı düzenlemek sonrakileri değiştirmez. Kurucu takımdan çıkar ya da yetkisi giderse seri durur.
- "Tekrarı durdur" (`POST /api/trainings/:id/stop-series`, takım yöneticisi): yeni hafta açılmaz; ileri tarihli,
  kurucudan başka katılımcısı ve yorumu olmayan OTOMATİK haftalar silinir (`logDeletion`).
- Takım kartı: `/api/teams` `next_date` + `weekly_days` (`teamScheduleSql`, 1 = Pazartesi; üye olmayan yalnız herkese açık
  etkinlikleri sayar). Gün adları `Intl`'den, metin `teams.weeklyTitle/nextEvent`, form `createTraining.repeat*`,
  etkinlik `trainingDetail.weekly/stopSeries/…` (7 dil).

## Küçük paket (9 Kasım 2026, Melih onayladı)

- **İptal haberi:** lider `DELETE /api/trainings/:id` ile İLERİ tarihli etkinliği silince katılanlara uygulama bildirimi + push +
  e-posta (`training_cancelled`, tercih `event_update`, e-posta türü `event_cancel`, metin `MAIL.cancel*`). Satırlar silinmeden ÖNCE
  okunur. Silen kişiye, geçmiş etkinliğe, admin silmesine ve takım silmeye gitmez. E-posta iki düğme: yakındaki etkinlikler + kendi etkinliğini aç.
- **Takvime ekle:** `GET /api/trainings/:id/calendar.ics?k=` oturumsuz açılır (takvim uygulaması/dış tarayıcı), anahtar HMAC
  (`icsToken`) ve yalnız etkinliği görebilene `calendar_url` ile verilir. JWT KULLANILMAZ: aynı sırla imzalanan jeton `authenticateToken`'dan geçerdi.
- **Sabit duyuru:** `team_posts.pinned_at`, `POST /api/team-posts/:id/pin` (takım yöneticisi, en çok 3, bildirim yok); duvar sabitler üstte.

## Tempo grupları (9 Kasım 2026, Melih onayladı)

Etkinlikte 2–5 grup (ad ≤40 + isteğe bağlı tempo ≤30): `training_groups`, `training_attendees.group_id`. Etkinlik detayı `groups`
(+ `going`) döner; sayılar herkese açık, kişinin grubu (`attendees[].group_id`) ismin kuralına bağlı (maskeli görene `null`).
`POST /join` isteğe bağlı `group_id` alır (grup seçmeden de katılınır); `POST /api/trainings/:id/my-group` grubu değiştirir, bildirim
yok. PUT'ta `groups` alanı yoksa dokunulmaz, `[]` kaldırır; id'si gelen grup korunur (katılanın grubu kalır), silinen grupta kişi
etkinlikte kalır. Form `GroupsField` (modül düzeyinde), düzenlemede `groupsTouched` (rota gibi). Haftalık programda şablona girer, her haftaya açılır.
Grup adı ve tempo `rejectIfObjectionable`'dan geçer.

## Keşif etiketleri (9 Kasım 2026, Melih onayladı)

`teams.tags` (TEXT[]), sabit 8 kod: `TEAM_TAGS` İKİ yerde birebir (backend + sporla-bulusma.jsx), metin `teamTags.<kod>` (7 dil). Takım başına en çok 4;
bilinmeyen kod atılır. PUT'ta alan yoksa dokunulmaz. Form `TeamTagPicker`; kartta en çok 3 + "+n"; Takımlar süzgecinde yalnız kullanılan etiketler (`teamTag` üst düzey state).
Takımlar sayfasında etiketsiz takımın SAHİBİ/EDİTÖRÜNE tek satır bilgi (`tagNudgeTeam`, `teams.tagNudge*`; antrenör/kaptan Ayarlar'a giremez): "Etiket ekle" Ayarlar'ı açar, etiket eklenince kaybolur, kapatılırsa o cihazda çıkmaz (`muuv_tag_nudge_off`).

## Takım atlası: sahiplenme (9 Kasım 2026, Melih onayladı)

Herkese açık bilgiden eklenen, sahibi olmayan takımlar: `teams.unclaimed`, `meet_note`, `external_url` (yalnız ad + şehir, logo yok). Katılınmaz (`/join` 409);
site haritasına, "Takım" sayacına ve `tc`/`te` maillerine girmez. "Bu takım benim" → `POST /api/teams/:id/claim` (`team_claims`, iletişim zorunlu, saatte 5, kişi+takım başına bir bekleyen).
Admin › Onaylar (`TeamClaimsTab`, rozet `claims`): onay takımı kişiye geçirir, sahip yapar, diğer talepleri reddeder, bildirim + e-posta (`team_claim`, tercih `role`,
`MAIL.claim*`); ret yalnız bildirim. Onaydan önce kişinin gerçek yönetici olduğu elle doğrulanır. Gerçek grup eklemek Melih'in onayladığı listeyle yapılır; kaynaklar eskiyse aktifliği kontrol edilmeden eklenmez.

**Gruba ulaşma ve kaldırma isteği** (9 Kasım 2026, Melih onayladı). Admin › Onaylar › "Atlas takımları": ekleme formu (`POST /api/admin/atlas-teams`), iletişim ve "Ulaşıldı" (`team_atlas_outreach`, ayrı tablo: `t.*` uçlarına girmesin, yalnız admin görür).
**Sunucudan mail GİTMEZ:** Resend kuralı soğuk erişimi ve internetten toplanmış iletişim verisini yasaklıyor, tek kişilik de olsa; hesap Training Agents ile ortak, kapanırsa ikisi de durur. "E-postayı aç" admin'in posta programında dolu `mailto` açar, Instagram/web için "Mesajı kopyala"; mesaj `atlasOutreachMessage` (admin-panel.jsx, Melih onaylı, yalnız Türkçe). Yalnız grubun kendi yayınladığı kanal yazılır, kişisel numara/e-posta yazılmaz; her gruba tek mesaj.
**Mesaj şablonu ve takip** (11 Kasım 2026, Melih onayladı): `atlasOutreachMessage` "sistemi anlatan" şablon, gruba "siz" diye
yazılır, sonda "ilk etkinliklerinizi ekibimiz girebilir" notu. Şablondaki özellikler (hatırlatma, haftalık program, tempo grupları,
GPX rota, iptal haberi) üründe olmalı; davranış değişirse metin de değişir. Gönderim yine admin'in kendi posta kutusundan, cevaplar
oraya gelir; Atlas satırında aşama `team_atlas_outreach.stage`: Ulaşılmadı · Ulaşıldı · Cevap geldi · İlgilenmedi (ilk ulaşma tarihi korunur).
**Takım adına etkinlik:** "Takım adına etkinlik aç" (`POST /api/admin/atlas-teams/:id/helper`) isteyen admini sahipsiz takıma
`editor` yapar (`helper_user_id`, takım başına bir admin); site tarafında normal etkinlik formu/düzenleme çalışır. Sahiplenme onayında
o editörlük silinir, açılan etkinlikler takımda kalır, yeni sahip yönetir. Sahipsiz takımın etkinliğine katılana "takıma da katıl"
önerisi çıkmaz (`team_unclaimed`, takıma katılınamıyor). Otomatik mailler (ec/lc) platform admine gitmediği için bu etkinliklerde kimseye gitmez.
"Bu takımın burada olmasını istemiyorum" (`atlas.remove*`, 7 dil) → `POST /api/teams/:id/removal-request`: giriş istemez (sorulmadan eklenen grubun yöneticisinden hesap beklenmez), IP başına saatte 5. Admin › Onaylar "Kaldırma istekleri" (rozet `claims`): onay takımı siler (`logDeletion`), yalnız hâlâ sahipsizse. Otomatik bildirim yok; kişiye elle dönülür.

## Takım Keşfi (11 Kasım 2026, Melih onayladı)

Yarış Keşfi'nin kalıbı, atlas için: Admin › Topluluk › Takım Keşfi. Seçilen şehir × branş başına bir model çağrısı
(`claude-haiku-5-5`, `TEAM_DISCOVERY_MODEL` ile değişir; `web_search_20260209` en çok 5 arama, JSON şeması). **Effort `medium`:**
`low`'da model arayıp boş liste dönüyordu (11 Kasım denemesi); `medium` ~74 bin token + 4 arama ≈ 5 sent/sorgu. Modele giden
"zaten var" listesine gizli takım adı girmez.
Tek taramada en çok 20 şehir × branş (maliyet kapısı). Aday tablosu `team_candidates`, her tarama `team_discovery_runs`
(token, web araması, tahmini $; panelde gösterilir). Ölçülen: tek aramalık sorgu ~26 bin token, ~8 sn.
- Listeye girmez: son hareketi bilinen ve 6 aydan eski olan; tarihi görülemeyen "aktiflik doğrulanmadı" etiketiyle en sona
  girer (11 Kasım denemesi: arama sonuçlarında tarih yok, Instagram webden okunmuyor, hepsi tarihsizdi) ve
  Muuvlink'te/aday listesinde zaten olan (ad+şehir anahtarı ya da şehir içi kelime örtüşmesi ≥0,7; branş ve şehir adı
  kelimede kalır). Reddedilen aday tekrar gelmez.
- İletişim yalnız grubun KENDİ yayınladığı kanal (sistem metninde yazılı). Onay: sahipsiz atlas takımı açılır (herkese
  açık), iletişim `team_atlas_outreach`'e taşınır, adaydaki e-posta silinir; ret de e-postayı siler. Sahiplenme
  onaylanınca `team_atlas_outreach` satırı silinir.
- Sunucu kimseye yazmaz; gruba ulaşma Atlas takımları bölümünden elle.
- **Test:** onay ucu `pool.connect()` + `client.query` kullanıyor; yerel testte açık takımı gizliye çeviren kanca
  `pg.Client.prototype.query`'yi de sarmalı. 11 Kasım'da yalnız Pool sarıldığı için test takımı ~3 sn açık yazıldı
  (o aralıkta canlıda takım listesi isteği yoktu, kimse görmedi).

## "Kadın takımı" etiketi ve takım şikayeti (9 Kasım 2026, Melih onayladı)

Melih "Kadınlar"ı kaba buldu → "Kadın takımı" (`teamTags.women`). Kötü niyetli kullanım riski için admin onaylı: `women` kodu onay olmadan `teams.tags`'e girmez,
`teams.women_tag_requested` tutulur (`splitWomenTag`); onaylıysa düzenlemede kalır, lider kaldırırsa yeniden onay ister. Admin › Onaylar (eski "Sahiplenme"; `TeamClaimsTab`,
`GET/POST /api/admin/women-tag-requests`), karar lidere uygulama bildirimi (`MAIL.tag*`). Takım sayfasında herkese "şikayet" bayrağı (`content_type: 'team'`, nedenler unsafe/inappropriate/spam/other; yöneticiye görünmez).
Bilerek YOK: bu takımlarda güvenlik uyarısı notu ("korkutucu", Melih), kimlik/cinsiyet doğrulaması, "güvenli/doğrulanmış" vaadi.

## Saat ve spor servisi bağlantısı (9 Kasım 2026, Melih onayladı)

`backend/wearable.js` (backend ile birlikte scp edilir) + `WearablePanel.jsx`, metin `wearable.*` (7 dil). Polar ve Wahoo; yeni marka `PROVIDERS`'a eklenir.
Başvuru durumu ve her markanın sözleşme kuralları `docs/wearable-applications.md`.
- **Görünürlük:** markanın anahtarı (`POLAR_CLIENT_ID`/`SECRET`, `WAHOO_CLIENT_ID`/`SECRET`) yoksa o marka hiç görünmez; varsa yalnız platform admini görür; herkese açmak `WEARABLE_PUBLIC=1`. Profil › Hızlı Erişim satırı ve pencere `GET /api/wearable/status` `available`'a bakar.
- **Akış:** ayrı açık rıza (`wearable_consents`, sürümlü) → `POST /api/wearable/:provider/connect` tek kullanımlık, 10 dk'lık `state` üretir → markanın ekranı → oturumsuz `GET .../callback`. Web dönüşü `/?wearable=ok|cancelled|error`; uygulamada sistem tarayıcısında düz sayfa, kullanıcı dönünce pencere tazelenir (`native`). App Links dönüşü `appUrlOpen`'da işlenir, AASA'da `NOT /api/*`.
- **Sözler koda bağlı:** jeton AES-GCM şifreli (anahtar JWT_SECRET'tan türer; değişirse herkes yeniden bağlanır). Kesince/rıza geri alınınca/hesap silinince (`wipeUser`, 30 gün beklemez) antrenman, katılım teyidi, jeton silinir, marka kaydı en iyi çabayla kaldırılır. Veri yalnız sahibine döner. Bu dosya Meta, Threshold, bildirim çağırmaz; çağırmamalı. Takımla paylaşım bilerek YOK (Garmin ve Wahoo cevabı bekleniyor).
- Etkinlik eşleşmesi: kişinin katıldığı etkinliğin başlangıcından 60 dk önce–120 dk sonra başlayan antrenman, en yakını (`training_id`). Konum okunmuyor (Polar özetinde yok; Wahoo'da FIT dosyası ve rota bilerek alınmaz, sözleşme konum saklamayı yasaklıyor).
- Senkron: bağlanınca, "Şimdi al" (60 sn sınır), 6 saatte bir `runSyncJob`. Polar son 30 günü verir, `external_id` tekil.
- **Süresi dolan jeton (Wahoo, ~2 saat):** markada `refresh` varsa senkron başında yenilenir; yeni jeton API çağrısından ÖNCE yazılır (eskisi ilk başarılı çağrıda iptal oluyor), kişi+marka başına aynı anda tek senkron (`inflight`; pm2 tek süreç, küme moduna geçilirse değişmeli). Tek 401 veriyi silmez: önce yenileme denenir. `deleteOnRevoke`: Wahoo'da erişim kaldırılınca antrenman ve jetonlar silinir.
- Test: sunucuda sahte `fetchFn` + geçici kullanıcı ve kendi gizli etkinliği (9 Kasım'da 33 kontrol geçti, kayıtlar silindi). Yeni kullanıcı oluştururken `created_at` eski verilir, yoksa hoş geldin maili işine girer.

## Hazır profil çizimleri (13 Kasım 2026, Melih; SALTASK'taki gibi yenilenebilir)

Profil düzenleme penceresinde "Fotoğraf Değiştir"in yanında "Hazır çizim seç": altı set sekmesi (Çizgi karakter, Yumuşak yüz,
Elle çizim, Sevimli, Cam, Geometrik = Notionists, Lorelei, Open Peeps, Thumbs, Glass, Shapes), 24 örnek, "Başka örnekler" yeni
tohum çeker. Metinler `profile.pickIllustration/illus*` (7 dil; SALTASK'taki metnin "sen" hali). Hepsi **CC0** (`@dicebear/styles`
LICENSE.md, 13 Kasım'da okundu). **Arayüzde kaynak/lisans satırı YAZILMAZ** (Melih).
- Sunucuda üretilir (`backend/backend-api.js`, `@dicebear/core` 10.7.0 + `@dicebear/styles` 10.6.0 — backend `package.json`'da
  sabit sürüm, sunucuda kurulu; core ES modülü, dinamik `import`). Önizleme `GET /api/avatar-illustrations/<set>/<tohum>`
  (**`.svg` uzantısı YOK**: nginx'in statik dosya kuralı uzantılı adresi yakalayıp 404 veriyordu), 1 yıl önbellek, bellek içi 600'lük önbellek.
- Seçim `POST /api/auth/avatar/illustration {set, seed}` → SVG sunucuda yeniden üretilir, WebP'ye çevrilip `avatars` deposuna
  yüklenir, `users.avatar`'a fotoğraf gibi yazılır (e-posta SVG göstermiyor; isim gizleme kuralı fotoğraftakiyle aynı). İstemciden SVG alınmaz.
- Set adları İKİ yerde aynı: backend `AVATAR_STYLES`, site `AVATAR_ILLUSTRATION_SETS`. Zeminler: çizgi setleri kurumsal açık tonlar,
  Thumbs ana renkler, Glass/Shapes kendi renkleri. Renk/stil değişirse yalnız YENİ seçimler değişir (kayıtlı dosya sabit).
- Seçici `IllustrationPicker` modül düzeyinde, kendi durumuyla; set/tohum üst bileşendeki `illusMemoRef`'te (ayarlar penceresi
  satır içi bileşen, her üst çizimde kurulup başa kayıyordu).
- Sabah kurulan ilk sürümün 72 sabit dosyası (`public/avatars/<kod>-<nn>.webp`) **silinmez**: 13 Kasım'da 46 kişi seçmişti;
  eski `{id}` isteği de kabul ediliyor.
- Test: geçici kullanıcı + kendi profili; depoya yüklenen test dosyası da silinir (Supabase listelemede dosya adı `search` ile, `prefix` klasör adı).

## Takım görseli penceresi (14 Kasım 2026, Melih: "ikisini birlikte yapalım, isteyen istediğini seçsin")

Takım sayfasındaki kamera düğmesi (yalnız `canManageTeam`) `TeamAvatarModal`'ı açar, metinler `teamAvatar.*` (7 dil). Üç sekme:
fotoğraf yükle · branş amblemi · hazır çizim. **Yeni sunucu ucu yok:** üçü de mevcut `POST /api/teams/:id/avatar`'a dosya gönderir
(sunucu WebP'ye çevirir). Amblem tarayıcıda SVG → 400 px PNG (`svgToPngBlob`; `new window.Image()` — dosyada `Image` lucide ikonu,
düz `new Image()` sessizce bozuluyordu). Amblem satırları takımın branşları (branş rengi + `EMBLEM_PALETTE`: Deep Teal, Ana1 + Carbon,
Ana2) ve en altta takım baş harfleri. Hazır çizim `IllustrationPicker`'ı yalnız `TEAM_ILLUSTRATION_SETS` (shapes, glass, thumbs —
insan yüzü olmayanlar) ile kullanır; çizim önizleme ucundan alınıp PNG'ye çevrilir. Seçim durumu `teamIllusMemoRef`. Kaynak/lisans satırı yazılmaz.

## Profil özelleştirme (13 Kasım 2026, Melih onayladı; metinler `profileStyle.*`, 7 dil)

Melih'in seçtiği 7 madde: 1 Branşlarım, 2 seviye + tempo, 3 kapak, 5 öne çıkan rozetler, 7 aylık hedef, 9 harf rengi, 10 saat özeti.
**Yedisi de kuruldu:** 1, 2, 9 (1. parça); 3, 5, 7 (2. parça); 10 (3. parça). Başkasının profil sayfası YOK; kapak/rozet/hedef/saat yalnız sahibine görünür.
- Veri `users.avatar_color` (deep|ana1|ana2|carbon) ve `users.profile_sports` JSONB `[{sport, level, pace?}]`; yazma tek uç
  `PUT /api/users/me/profile-style` (gönderilmeyen alana dokunulmaz). En çok 5 branş, `DISCOVERY_SPORTS`'tan; seviye
  beginner|regular|racing; tempo yalnız Koşu'da 3:00–9:00, 15 sn adım. Kodlar İKİ yerde aynı: backend `AVATAR_COLORS`/
  `PROFILE_LEVELS`/`validPace`, site `AVATAR_COLOR_CLASS`/`PROFILE_LEVELS`/`PACE_OPTIONS`.
- **Görünürlük A (Melih):** branş + seviye takım üye ve etkinlik katılımcı listesinde (`ProfileSportsLine`), yalnız tam adı
  görene. Maskeleme fotoğrafla aynı satırda: maskeli görene `avatar_color: null, profile_sports: []`. Yorum ve duvar zaten
  yalnız izinliye gidiyor (`user_avatar_color`). Yeni bir uç kişi listesi döndürürse bu iki alan da aynı kurala bağlanır.
- Harf rengi `renderAvatar(avatar, name, cls, color)` + kendi resminin dört yeri (`avatarBgClass`). Ana1 teal zeminde harf
  Carbon (beyaz ~3:1 kalıyordu). E-posta şablonları harf rengini bilmez (düz Deep Teal).
- Tempo grubu önerisi: Koşu etkinliğinde kişinin temposuna en yakın grup (≤30 sn, grubun `pace` metnindeki ilk m:ss) en üstte
  ve "Temponla uyuşan grup" işaretli; seçim yine kişide. Grup temposu serbest metin; sayı yazılmamışsa öneri çıkmaz.
- `ProfileSportsEditor` modül düzeyinde (kendi durumu), Esc/geri `closeTopOverlayRef`, yarım iş `hasUnsavedWork`.
- **2. parça** (kapak, öne çıkan rozetler, aylık hedef — yalnız sahibine): `users.profile_cover` (`photo:<ad>` | `color:<deep|ana1|ana2|light>`;
  Carbon büyük zemin olmaz), `pinned_badges` INT[] (en çok 3, yalnız kazanılmış rozet — sunucu `user_badges`'tan kontrol eder),
  `monthly_goal` (1–20). Aynı `PUT /api/users/me/profile-style`. Kapak görselleri `public/covers/<ad>.webp` (1584×528, 3:1) + seçici
  için `covers/thumb/` (480×160). **14 Kasım 2026, Melih: kişi fotoğrafı değil, branşın oynandığı yer** — sinematik, davetkâr,
  insansız (ışıklı saha, sahil yolu, zirve patikası…). Gemini ile üretildi (21:9), kaynaklar `store-assets/covers-gemini/` (repoya
  girmez); `scripts/profile-covers.mjs` ortadan kırpar. Eski hâl (hikâye fotoğraflarından 1080 px) bulanıktı.
  Bant içerik genişliğinde, telefonda 3:1, masaüstünde 4:1 (tam genişlikte 7:1 olup yalnız bacaklar görünüyordu). Kapak ve rozet
  seçimi Ayarlar penceresinde (`CoverPicker`, `PinnedBadgesPicker`), rozetler adın altında. Aylık hedef `GET /api/users/me/goal`:
  bu ay (İstanbul) başlama saati geçmiş, katıldığı etkinlikler — `updateUserStats` ile aynı sayım; kart `MonthlyGoalCard` sağ sütunun
  başında. Hedefe ulaşınca bildirim YOK, yalnız kartta yazar. `profile_cover`/`pinned_badges`/`monthly_goal` yalnız kendi kullanıcı
  nesnesinde (`/auth/me`, giriş, kayıt) — başkasına giden hiçbir uca eklenmez.
- Profil/fotoğraf güncellemesi kullanıcı nesnesini artık birleştirerek günceller (`setUser(u => ({ ...u, ...data.user }))`): uçlar
  daha az alan döndürünce yeni alanlar sayfada siliniyordu.
- **10 saat özeti** (`WatchSummaryCard`, aylık hedefin altında): son 7 günün antrenman sayısı, süresi, mesafesi; kaynak mevcut
  `GET /api/wearable/status` (yalnız sahibine, son 30 antrenman — yeni sunucu ucu yok). Bağlantı yoksa kart yok; saat
  bağlantısı herkese açılana (`WEARABLE_PUBLIC=1`) kadar yalnız adminler görür. **Nabız gösterilmez** (`/en/privacy` bölüm 5).
  Karta dokununca saat penceresi açılır; durum profil açılınca ve pencere kapanınca tazelenir.
- Takım üye satırında ad sütunu `basis-48`: dar ekranda rol seçimi + sil düğmesi adı harf harf sıkıştırıyordu.

## Rozetler (5 Aralık 2026, Melih onayladı; MyWhoosh'tan uyarlandı)

Eski 20 rozet (adı yalnız Türkçe, emoji DB'de, sayım yalnız katıl anında) kaldırıldı. Yeni sistem 95 rozet: 19 aile ×
seviye I/II/III ya da tek seferlik. Önerilen sayfa ve metinler Melih'in onayıyla.
- **Tek kaynak `backend/badgeArt.mjs`** (ESM): aileler (`BADGE_FAMILIES`: kod, kategori general/sport/team/special,
  ölçü `metric`, eşikler), rozetler (`BADGES`), çizim (`badgeSvg`). Site Vite ile, backend `import('./badgeArt.mjs')` ile
  okur; **backend deploy'unda bu dosya da scp edilir**. Rozet KODLARI değişmez (`duzenli-2`, `sp-kosu-1`, `kurucu`): DB'de
  ve `users.pinned_badges` (TEXT[]) içinde duruyor. Branş ailesi `sp-<ascii>`; yeni branş eklenirse buraya da eklenir.
- **Çizim (7 Aralık 2026, 3. tur, Melih onayladı — "MyWhoosh gibi"):** 2. turun elle çizilmiş sahneleri bırakıldı (insan
  figürü, yıldız parıltısı, çizgi efektleri, "çocukça" bulundu). Her rozet: ailenin silüetinde yüzeyli çerçeve (`FAM`, `FRAME_SHAPE`;
  branşta `SPORT_SHAPES`) + içinde TEK, iri, yüzeyli, tek renkli amblem + amblem renginin açık tonlarında halkalı zemin. Amblemler
  Envato (Seedream) ile üretildi, zemin yerelde temizlendi: `public/badges/emb/<aile anahtarı>.png` (320 px, 37 dosya; branşta
  `sp-<slug>`), boyutları `EMB_SIZE`'da. Kaynaklar `images/stok/rozet-kaynak-<ad>-emblem.png` (git'te yok). Seviye: 1 düz, 2 gümüş,
  3 altın çerçeve + taç; altta kurdele + eşik sayısı, tek seferlikte sarı yıldız. Oran **240×278** (viewBox `0 -34 240 278`, taç payı).
  Işık yalnız kenarda yumuşak hale (feGaussianBlur); degrade dolgu yok. Kilitli hal CSS gri. Sitede amblem `/badges/emb/..?v=EMB_VERSION`
  (dosya değişirse artır); sunucu PNG üretirken (`/api/badge-art`) `embHref` ile data: URI verir — dosyayı `dist/badges/emb`'den okur,
  yani **amblem değişince önce frontend deploy**. Amblemi olmayan yeni aile ikon yedeğine düşer; yeni aile → `FAM` + amblem + `EMB_SIZE`.
  Denenip bırakılan: elle kodlanmış nesneler, 3B render, jenerik spor grafikleri.
- Sayım `badgeMetrics` (backend): yalnız **tamamlanmış** (başlama saati geçmiş) etkinlikler; Erkenci < 08:00 yerel saat,
  Gezgin 25 km kümeleme, Seri üst üste hafta, Ev Sahibi = açtığın biten etkinliklere başkalarının katılımı, Davetçi =
  `users.invited_by` (kayıtta bekleyen ilk takım/etkinlik davetinin sahibi; 5 Aralık öncesi davetler bilinmiyor),
  Öncü = 2026 bitmeden (İstanbul) kayıt. "Diğer" branşı rozet vermez.
- Kazanma `evaluateBadges` → `user_badge_awards (user_id, code, earned_at, collected_at)`. Tetikler: katıl/ayrıl/takım
  (`updateUserStats`), etkinlik açma, yorum, ara katman `BADGE_AFTER_PATHS` (duvar, rota/grup, profil, avatar, davet kabulü),
  `runBadgeJob` (30 dk'da bir, son 3 saatte başlayan etkinliklerin katılanları + açanı). Yeni rozet → **tek bildirim**
  (`badgeMsgOne` / `badgeMsgMany(n)`), adres `/rozetlerim`. Sayfa açılınca sessizce yeniden sayar (bildirim yok).
- "Rozeti al" anı: kazanılan rozet `collected_at` boşken Deep Teal kartta sarı düğme; `POST /api/users/me/badges/collect`
  (`codes` yoksa hepsi). Jeton/puan YOK (Melih: "jetonsuz").
- Sayfa `Badges.jsx` (`BadgesView`, modül düzeyinde; misafire kilitli katalog + giriş çağrısı). Metinler `badges.f.<aile>`,
  `badges.cat/sort/collect…`, branşta `sportDesc/sportFirst` + `sports.*` (7 dil). **Roma rakamı yok** (Melih: "1 2 3 demek komik"):
  her seviyenin kendi adı `badges.f.<aile>.l1–l3` (Isınma Turu · Rutin Oturdu · Yüzler Kulübü), branşta `badges.sportL1–L3`
  ({sport}: İlk Koşu · Koşu Tutkunu · Koşu Ustası). Her dilde o dile özgü ad, çeviri değil; es/fr/it cinsiyetsiz kurulu.
- Paylaşım kartı `badgeCardBlob` (Deep Teal, sarı "Rozet kazanıldı" hapı, büyük rozet, ad + sarı çizgi + açıklama): rozet görseli `GET /api/badge-art/<kod>?v=3` (sharp PNG, **uzantısız** — nginx statik kuralı; çizim değişince `v` artırılır, 1 gün önbellek).
- Öne çıkan rozetler kodla, en çok 3, yalnız kazanılmış (sunucu `user_badge_awards`'tan bakar).
- **Taşıma** bir kez (`app_settings` `badges_v2`): eski `user_badges` → yeni kodlar ALINMIŞ olarak; sonra herkes sessizce
  sayıldı. 5 Aralık 2026: 267 eski satır, 358 kişiye 600 yeni rozet, bildirim 0. Eski `badges`/`user_badges` tabloları
  duruyor (`/api/users/:id/stats` hâlâ okuyor), silinmedi.
- Test: geçici kullanıcı + kendi gizli takımı + DB'ye geçmiş, herkese kapalı etkinlik; sonra hepsi silinir. Yerel backend
  kopyası `-r` ön yükleyiciyle (e-posta anahtarları boş, 6543 + max 2, ≥20 sn zamanlayıcılar kapalı).

## Silme ve kayıt

- Kullanıcı hesabı **yumuşak** silinir (`users.deleted_at`, 30 gün, sonra purge).
  Takım ve etkinlik **kalıcı** silinir; geri getirme yok.
- Silinen takım/etkinlik `activity_logs`'a `team_delete` / `training_delete`
  olarak yazılır (`logDeletion`), panelde "Silinenler" filtresinde görünür.
  `source_ref` benzersiz: aynı silme iki kez yazılmaz.
- **Takımdan ayrılma** (22 Ekim 2026, Melih): `DELETE /api/teams/:teamId/members/:userId` eskiden
  hiçbir yere yazılmıyordu. Artık kendi çıkan `team_leave`, lider/admin çıkardıysa `team_remove`
  (user_id çıkarılan, `meta.by` çıkaran) — yalnız satır gerçekten silindiyse. Admin › Kayıtlar
  "Takım Ayrıl" filtresi ikisini birlikte gösterir; Canlı akışta "takımdan ayrıldı" / "takımdan üye
  çıkardı"; Threshold'a da gider. 22 Ekim öncesi ayrılmalar yalnız nginx'te (14 gün).
- Ayrılan hesaplar `account_departures`'ta; **kişisel veri tutulmaz** (isim/e-posta
  yok), purge'den sonra da sayılar kalır.
- **Ayrılma nedeni** (5 Ekim 2026, Melih): Hesabımı sil penceresinde isteğe bağlı
  tek seçim (`settings.leaveReasons.*`, 7 dil; kodlar backend `LEAVE_REASONS`:
  no_local, no_sport, too_many_notifs, hard_to_use, other_app, just_looking,
  other). Kod hem `users.leave_reason`'a hem `account_departures.reason`'a
  yazılır (sayı purge'den sonra kalır). "Diğer" metni (≤200) YALNIZ
  `users.leave_note`'ta — kişisel bilgi içerebilir, purge'de hesapla gider.
  Geri gelişte ikisi de temizlenir. Admin: "Ayrıldı" etiketinin altında neden
  (+ not); ayrılış kartında dağılım. 5 Ekim öncesi ayrılanlara sorulmadığı için
  onlarda neden satırı gösterilmez. Pencere `PageHost` içinde (yazılan silinmesin).
- Kayıt tutulmadan önce silinenler için uydurma satır üretilmez; numara
  boşluklarından yalnız SAYI olarak gösterilir.

## İsim ve yorum gizliliği

Kural **sunucuda** uygulanır; arayüz yalnız sunucunun söylediğini gösterir.
Ekranda gizlemek yetmez — tam isim API cevabında durursa tarayıcıdan görülür.

- **Takım sayfası** (`GET /api/teams/:id`): üye olmayana üye isimleri
  `maskPersonName` ile "M........ Ö........" (nokta sayısı sabit, uzunluk
  sızmasın), profil fotoğrafı `null`, takım duvarı hiç gönderilmez. Üye ve
  platform admini tam görür. id'ler kalır: arayüz "üye miyim" kararını id ile verir.
- **Etkinlik katılımcıları** (`GET /api/trainings/:id`): tam isim + fotoğraf
  takım üyesine, katılana, oluşturana ve admine; diğerleri maskeli.
- **Etkinlik yorumları**: `canSeeTrainingComments` tek kaynak — görme, yazma,
  beğenme ve yeni yorum BİLDİRİMİNİN alıcı listesi dördü de ona bakar. Takım üyeleri (katılmasa da), katılanlar (takım
  dışından olsa da), takımsız etkinlikte oluşturan, admin. Diğerlerine
  `comments: []` + `comments_hidden: true`.
- **Bireysel (takımsız) etkinlik** aynı kuralla çalışır; "takımın" yerini
  oluşturan tutar: oluşturan, katılanlar ve admin tam görür, diğerleri maskeli.
- **Profil fotoğrafı ismin kuralına bağlıdır:** tam ismi göremeyen kişiye
  fotoğraf da gitmez (`avatar` / `user_avatar` = `null`, arayüz baş harfe düşer).
  Takım logoları (`team_avatar`) kişiye ait değil, herkese açık kalır.
- Kişi fotoğrafı döndüren uçlar (Eylül 2026 taraması, hepsi kurala bağlı):
  | Uç | Takım dışındakine |
  |---|---|
  | `GET /api/teams/:id` üyeler | isim maskeli, fotoğraf yok |
  | `GET /api/teams/:id` duvar | hiç gönderilmez |
  | `POST /api/teams/:id/posts` | yalnız üye yazabilir |
  | `GET /api/trainings/:id` katılımcılar | isim maskeli, fotoğraf yok |
  | `GET /api/trainings/:id` yorumlar | hiç gönderilmez |
  | `GET /api/admin/users` | yalnız admin |

  Yeni bir sorguya `u.avatar` eklenirse bu tabloya da eklenir.
- **Gizli takıma yalnız davetle girilir** (4 Kasım 2026): `POST /api/teams/:id/join` gizli takımda
  bekleyen davet (`team_invitations`, e-posta eşleşmesi; kullanılınca silinir) ya da platform admini
  ister, yoksa 403. Önceden takım numarasını bilen herkes katılıp üye adlarını ve duvarı görebiliyordu
  (kayıtlarda kullanan çıkmadı). Davet akışı `accept-invite` ayrı ve değişmedi.
- Kontrol her istekte yeniden yapılır: takımdan/etkinlikten çıkan kişi bir
  sonraki yüklemede yine maskeli görür.
- Yeni bir uç isim, fotoğraf ya da beğenen listesi döndürüyorsa aynı kurala
  bağlanır. Beğeni uçları cevapta tam isimli `likers` taşır — yetki kontrolü şart.
- Yorum yazma testi alıcılara bildirim + e-posta tetikler: izinli yolu denerken
  **geçmiş bir etkinlik** kullan (yetkiyi geçer, 409 döner, hiçbir şey yazılmaz).

## Harekete geçiren e-postalar

`backend-api.js` → `ACT` (7 dil) + `activationEmail(kind, d, lang)`. Her birinde
seçilebilir link kutusu, WhatsApp/Telegram/e-posta butonları, hazır davet mesajı.

- **Yeni bir kullanıcı e-postası/metni → ÖNCE Melih'e örnek, onaydan SONRA
  canlı gönderim.** Şablonu yaz, `melihonyer@gmail.com`'a Türkçe örnek gönder
  (`[Örnek · …]` konulu), onay gelene kadar otomatik gönderimi AÇMA. 29 Eylül
  2026'da hoş geldin maili onaysız açıldı ve ilk turda iki gerçek kullanıcıya
  (Sinan Şahin, Ramazan Uzun) gitti; Melih "önce bana gösterseydin" dedi.
  Durdurmayı önerince "açık kalsın" dedi: hoş geldin maili Melih'in kararıyla
  AÇIK; içerik onayı sonradan örnek üzerinden (`[Örnek · Hoş geldin · TR]`),
  değişiklik gelirse Türkçe düzeltilip 6 dile yansıtılır.
- **Hoş geldin (`wu`)**: `welcomeEmail` + `WELCOME` (7 dil). İki seçenek kartı:
  "Kendi takımını kur" (`/takim-kur`) ve "Sana uygun bir takıma katıl" (dilin
  takımlar sayfası). Kayıt ucuna konmadı (kayıt Meta'ya dönüşüm gönderiyor);
  `activation_email_log`'da `ref_id` = kullanıcı id. es/it/fr metinleri
  cinsiyetsiz kurulu ("Te damos la bienvenida", "Ti diamo il benvenuto") —
  "Bienvenido/Benvenuto" yazılmaz.
- Kalıplar: `tc` takım kuruldu · `ec` etkinlik yayında · `lc` son çağrı (24 saat
  kala boş yer) · `te` ilk etkinlik (takım 3 gün etkinliksiz) · `gt`/`ge` mevcut
  takım/etkinliği büyüt (admin butonu).
- **`tc`/`ec`/`lc`/`te` otomatik** (Eylül 2026, Melih onayladı): `runActivationEmails`,
  15 dakikada bir. Uçların içinde DEĞİL — takım/etkinlik oluşturma Meta'ya dönüşüm
  gönderiyor; ayrı iş hem bunu ayırıyor hem test edilebiliyor (sandbox satırı DB'ye
  yazılır, iş onu da alır).
  | Tür | Ne zaman | Kime | Sınır |
  |---|---|---|---|
  | wu | kayıttan 2 dk–6 saat sonra (hoş geldin) | yeni kullanıcı | kişi başına 1 |
  | tc | takım kurulduktan 10 dk–6 saat sonra | sahibi | takım başına 1 |
  | ec | etkinlik açıldıktan 10 dk–6 saat sonra, başlamamışsa | takımın yöneticileri* | kişi başına 7 günde 1 |
  | lc | başlamasına 20–28 saat kala, kontenjan dolmamışsa | takımın yöneticileri* | etkinlik+kişi başına 1; o kişiye son 24 saatte bu etkinliğin ec'si gittiyse atlanır |
  \* `activationEventRecipients`: takım etkinliğinde etkinliği KİM açarsa açsın
  (MUUVLINK dahil) takımın owner/editor/coach/captain'ı; takımsızda oluşturan.
  Platform adminleri hiç almaz (2 Ekim 2026, Melih: MUUVLINK'in açtığı etkinliğin
  maili kendimize gidiyor, 7 gün sınırına takılıp liderlere hiç ulaşmıyordu).
  | te | takım 3–7 gün önce kurulmuş, hiç etkinliği yok | sahibi | takım başına 1 |
  Organizatör/ücretli etkinliğe gitmez. Pencereler bilerek dar: açılışta eski
  kayıtlara toplu gönderim olmadı, olmamalı. Kayıt `activation_email_log`
  (alıcı başına: tekil indeks `(kind, ref_id, user_id)`, gönderimden ÖNCE
  yazılır → iki kez gitmez; bir etkinliğin herhangi bir ec satırı varsa o
  etkinlik tekrar işlenmez).
  `gt`/`ge` admin butonuyla gider.
- Paylaşım butonlarındaki link `utm_source=share&utm_medium=whatsapp|telegram|email
  &utm_campaign=team_invite|event_invite` taşır; kayıt olanın kaynağı users.utm_*'da.
- **"Linki kopyala" butonu `public/kopyala/?l=<dil>&u=<link>` sayfasını açar**:
  e-posta programları panoya yazdırmıyor. `u` yalnız `https://muuvlink.app/`
  ile başlayabilir. Uygulaması kurulu telefonda link uygulamada açılır;
  `appUrlOpen`/`getLaunchUrl` `/kopyala` görünce bu sayfayı yükler — o satırlar
  silinirse buton uygulamada ana sayfaya düşer.
- Buton ikonları `public/icons/mail/*.png` (Gmail SVG göstermiyor). Renkler
  kurumsal: kopyala sarı, paylaş butonları beyaz + deep teal çerçeve, alt alta.
  Link kutusu kesik çizgili (Melih beğendi, kalsın). Başlığın üstünde türüne
  göre ikon: `icons/mail/k-<tür>.png`.
- Gizli takım/etkinlikte paylaşım bölümü çıkmaz (link üye olmayana açılmıyor),
  yerine e-postayla davet yönlendirmesi.
- **Admin "Mail" butonu** (Takımlar ve Etkinlikler listesi): yalnız takımın
  owner/captain/coach'ına (takımsız etkinlikte oluşturana). Geçmiş ve organizatör
  etkinliğine gitmez. Kayıt `grow_email_log`; son gönderim satırda görünür;
  24 saat içinde ikinci gönderim ayrıca onay ister.
- **Tercih `tips` ("Muuvlink'ten ipuçları")**: yalnız e-posta, **varsayılan AÇIK**
  (`EMAIL_DEFAULT_ON`). Kapatan atlanır; her mailin altında nasıl kapatılacağı yazar.
  **Melih'in kararı (28 Eylül 2026): yeni bildirim türleri varsayılan AÇIK gelir,
  isteyen kapatır.** 6 Ekim 2026: liderlere giden "Yeni takım üyesi"
  (`team_member`) ve "Yeni katılımcı" (`event_join`) e-postaları da varsayılan
  AÇIK (önceden herkeste kapalıydı, 223 kişiden açan yoktu). Yorum, duvar
  gönderisi, etkinlik hatırlatma e-postaları bilerek kapalı (sık gelir). İYS/onay riski konuşuldu, bilerek seçildi; tekrar sorulmaz.
  Yeni bir e-posta türü eklenirse `EMAIL_DEFAULT_ON`'a ve arayüzde
  `emailDefault: true` ile eklenir.
- **Davetler** (21 Ekim 2026, Melih): takım daveti + **etkinliğe e-postayla davet** (`POST
  /api/trainings/:id/invite`, `event_invitations`, tekil `(training_id, lower(email))`). Davet edebilen:
  etkinliği yöneten, katılan, admin. Gizli takım etkinliğinde (önce takıma davet) ve organizatör
  etkinliğinde kapalı; geçmişte kapalı; davet eden başına saatte 10. Üyeye uygulama bildirimi
  (`event_invitation`) + e-posta, yeni kişiye e-posta (davet edenin dilinde). Şablonlar
  `teamInviteEmail` / `eventInviteEmail` aynı görünüm (ikon kutusu, düz renk, "sen", ünlem yok).
  `invite` tercihi varsayılan AÇIK — kapalıyken davet e-postası üyeye de yeni kişiye de hiç gitmiyordu.
  Sitede etkinlik başlığının altında sarı "Davet Et"; takım davet penceresi ortak (`inviteTrainingId`).
  Gönderim kod hatasıyla düşerse davet kaydı geri alınır.
- **Takım önerisi** (22 Ekim 2026, Melih onayladı): takım dışından biri takım etkinliğine katılınca
  "Katıldın" uyarısı yerine pencere (`renderTeamSuggest`, `teamSuggest.*` 7 dil): "Takıma da katılmak ister
  misin?" + Takıma Katıl / Şimdi değil. Gizli takım, organizatör/ücretli etkinlik ve üye hariç. Kapatılan
  takım o cihazda bir daha önerilmez (`muuv_team_suggest_off`). Metindeki "bildirim alırsın" doğru:
  takıma yeni etkinlik açılınca üyelere bildirim gider.
- E-posta çerçevesi dar ekrana uyar (`mv-*` sınıfları + media query). Sabit
  600px'e geri dönülmez; telefonda sağ taraf kesiliyordu.
- Örnek göndermek için gerçek alıcı yerine `delivered+etiket@resend.dev` kullan
  (Resend test adresi: kimseye gitmez, itibar bozmaz).
- **Metin kuralları (Melih'le tek tek revize edildi, Eylül 2026):**
  - Ton X ve Z kuşağına göre, "cringe" olmayacak: "Selam!" açılışı, ünlem,
    zorlama argo ("kanka", "efsane") yok. Hazır mesaj "sen de gel" diye biter.
  - **Sayı yazılmaz**: boş yer, üye, katılımcı adedi yok ("hâlâ boş yer var").
    Paylaşılan mesaj sonradan yanlış kalır; küçük takıma "2 üyeli" demek cesaret kırar.
  - Takım/etkinlik adına Türkçe ek getirilmez ("OpenWaterTurkey'i" değil
    "OpenWaterTurkey takımını"; "{ad} etkinliğini" değil "bir etkinlik açtım: {ad}").
    Ek adın sesine göre değişir; adında "etkinlik" geçen başlıkta tekrar da oluyordu.
  - Fikir/örnek listeleri branştan bağımsız (padel takımına "sabah koşusu" önerilmez).
  - Türkçe önce onaylanır, diğer 6 dil ona göre çevrilir (her dilde samimi "sen").
- Tasarım: kesik çizgili link kutusu + sarı "Linki kopyala" + alt alta ikonlu
  paylaş butonları (WhatsApp, Instagram hikâyesi, Telegram, e-posta). Başlığın
  üstünde türe göre ikon (`icons/mail/k-<tür>.png`), emoji yok.
- **"Bu mail kimlere gitti?"** `grow_email_log` yalnız SAYI tutar (kaç kişi,
  kaç atlandı), isim tutmaz. Kime gittiği Resend'den okunur:
  `GET https://api.resend.com/emails?limit=100` (to, subject, last_event;
  `delivered` = teslim). Otomatik maillerde kişi `activation_email_log.user_id`.
  Hepsi salt okuma; sonucu Melih'e isim + rol olarak raporla.
- **Elle tek gönderim** (ör. pencereyi kaçıran takım): sunucuda kısa bir betikle,
  `backend-api.js`'ten `activationEmail` alınır, alıcının `lang`'ı ve `tips`
  tercihi kontrol edilir, **önce** `activation_email_log`'a `(kind, ref_id,
  user_id)` yazılır (çakışırsa gönderme), sonra Resend'e gider, durum `sent`/`failed`
  güncellenir. Böylece otomatik iş aynı yere tekrar göndermez.
  28 Eylül 2026: "Sabah sporu sevenler" (id 55) açılıştan önce kurulduğu için
  6 saatlik pencereyi kaçırdı, hoş geldin maili Melih'in isteğiyle elle gitti.
- Admin listesinde (takım/etkinlik) otomatik giden son mail görünür
  (`last_auto_email`; gönderilen, atlanandan önce gösterilir). Atlananlar turuncu.

## Admin › Mesajlar: panelden cevap (28 Ekim 2026, Melih)

İletişim formuna gelen mesaja cevap kutusu → "Önizle" (alıcının göreceği hal +
kanal) → "Gönder". `POST /api/admin/contact/:id/reply`.
- **Gelen kutusu düzeni** (2 Kasım 2026, Melih: "yazdıkça uzuyor"): solda yazışma listesi
  (okunmamış noktası, kısa zaman, son cümle + son cevabın durum ikonu), sağda seçili yazışma
  balonlarla, cevap kutusu altta SABİT; yazışma kendi alanında kayar, açılınca en sona iner
  (`AutoScrollBottom`, yalnız yazışma değişince/yeni cevapta). Süzgeç: Tümü · Okunmamış ·
  Cevap bekliyor (son söz kişide ya da hiç cevap yok). Açık yazışma süzgece uymasa da listede
  kalır. Yazışmayı açmak onu okundu yapar. Telefonda liste → yazışma (geri oku), yazışma
  açıkken süzgeç gizli. Başka yazışmaya geçerken yazılmış cevap varsa onay sorar.
- **Admin iskeleti masaüstünde ekran boyu** (`md:h-screen md:overflow-hidden`): menü ve içerik
  ayrı kayar. Önceden gruplu menü uzayınca bütün sayfayı uzatıyordu. Kayan bir listede
  `sr-only` metin varsa satıra `relative` verilir — yoksa belgeye taşıp sayfayı kaydırır.
- **Cevap durumu: Gönderildi → Ulaştı → Okundu** (`contactReplyStatus`, admin). Her ekip
  cevabına bağlı: `contact_replies.notif_id` (uygulama bildirimi), `push_ok/push_fail`
  (`createNotif` `onPush` ile, satır yazıldıktan sonra), `resend_id` + `email_event`
  (Resend'den, admin listesi açılırken `refreshContactEmailEvents`, en çok 8 sorgu, satıra
  yazılır), `seen_at`. **"Okundu" YALNIZ `seen_at`**: kişi "Muuvlink'e mesajların" penceresini
  cevaptan sonra açtı (`GET /api/users/me/messages` yalnız pencere açılınca çağrılır — bu uç
  arka planda çağrılmaya başlarsa "okundu" yalan söyler). Bildirimin okundu işareti "Tümünü
  okundu işaretle" ile de konduğu için okundu sayılmaz, ulaştı sayılır. Ulaştı = push ≥1 cihaza
  gitti / e-posta teslim / bildirim okundu işaretli ya da silindi. Ulaşmadı = yalnız e-postayla
  gitti ve geri döndü. **Resend'de açılma takibi kapalı** → e-posta en fazla "teslim edildi".
  Durum alanları yalnız admin uçlarında (`CONTACT_REPLIES_SQL`); kişinin penceresine gitmez
  (`MY_CONTACT_SELECT`). 2 Kasım öncesi 3 cevap kayıtlarla eşleştirildi (bildirim, push 1/0,
  e-posta teslim); onların `seen_at`'ı bilinmiyor, "Ulaştı" görünürler.
- Mesajı yazanın hesabı e-posta eşleşmesiyle bulunur (form giriş istemiyor). Hesap varsa
  uygulama bildirimi `admin_reply` + push (push metni ilk 180 karakter; `createNotif` `pushBody`),
  isteğe bağlı e-posta kopyası; hesap yoksa e-posta (`contact_answer`, mesajın dilinde —
  `contact_messages.lang`, 28 Ekim öncesi mesajlarda boş = Türkçe). Tercihle kapatılamaz.
- Bildirim/e-posta metinleri `MAIL.reply*` (7 dil, Melih onayladı).
- Satır gönderimden ÖNCE sahiplenilir (`replied_at`); ikinci cevap yalnız `again: true` ile
  (panel ayrıca sorar). Hiçbir kanal gitmezse satır eski haline döner. Karşılaştırma
  `replied_at::text` ile — JS Date mikrosaniyeyi attığı için eşitlik hiç tutmuyordu (testte bulundu).
- **Her cevap ayrı satır: `contact_replies`** (28 Ekim 2026). `contact_messages.reply_*` yalnız
  son cevap (admin özeti + sahiplenme). Admin mesajın altında hepsini listeler.
- **"Muuvlink'e mesajların"** (Melih: bildirim silinince cevaba ulaşılamıyordu): profil sayfası
  Hızlı Erişim'de Rozetlerim'in altında beyaz çerçeveli düğme (Ayarlar'ın dibindeki satırı Melih
  bulamadı; o da kalıyor) → pencere (`renderMyMessages`, `myMessages.*` 7 dil, Melih
  onayladı). Kaynak `GET /api/users/me/messages` — bildirim değil, mesaj kaydı; silinen bildirim
  cevabı götürmez. `admin_reply` bildirimine/push'una dokununca da bu pencere açılır, o mesaja
  kaydırır. Kimin cevapladığı ve kanal kullanıcıya gönderilmez.
- Pencere ekrana sığar, başlık sabit, liste içinde kayar: kök çentik/ana çubuk payı
  (`env(safe-area-inset-*)`), kart `max-h-full`, liste `flex-1 min-h-0` — `min-h-0` olmadan
  kutu ekrandan taşıp iPhone'da çentiğin altına giriyordu (28 Ekim 2026, Melih'in ekranı).
- **Mesajı silme** (Melih): kartta çöp kutusu → onay (`moderation.confirmDeleteComment`) →
  `DELETE /api/users/me/messages/:id`. Kayıt SİLİNMEZ, `contact_messages.user_hidden_at` yazılır:
  kişinin listesinden çıkar, admin'de "kişi listesinden kaldırdı" görünür; panelden yeni cevap
  verilirse `user_hidden_at` boşalır, mesaj listesine geri döner.
- **"Cevap yaz"** (28 Ekim 2026, Melih): kişi pencerede her yazışmaya karşılık yazar →
  `POST /api/users/me/messages/:id/reply` → `contact_replies` satırı `from_user = true`. Mesaj
  okunmamışa döner (admin kırmızı rozet), listesinden kaldırdıysa geri gelir, yöneticiye
  "Mesaja cevap geldi: <konu>" e-postası (`contact_admin`). Saatte en çok 10, ≤2000 karakter,
  `rejectIfObjectionable` (`contact_reply`). Admin'de yazışma sırayla: ekip cevabı gri, kişinin
  cevabı "Kişinin cevabı"; son söz kişideyse panel "tekrar" diye sormaz (`lastWordIsOurs`).
  Listeler son harekete göre sıralı (`CONTACT_LAST_ACTIVITY_SQL`). Kutu kontrolsüz textarea
  (`myMsgReplyRef`) — her harfte ana bileşen çizilmesin; yazılı textarea `hasUnsavedWork`'e takılır.
  Yeni metin yalnız `myMessages.reply` ("Cevap yaz"); Gönder/İptal mevcut `common.*`.
- **"E-postayla da gönder"** (28 Ekim 2026; Melih Osman'a cevapta kutuyu işaretlemeyi unuttu):
  admin'de e-postayla gitmemiş her ekip cevabının altında düğme → `POST /api/admin/contact/:id/
  replies/:replyId/email`. Yalnız e-posta (`sendContactAnswerEmail`, panel cevabıyla aynı şablon);
  yeni bildirim/push YOK. Cevap satırı önce sahiplenilir, aynı cevaba ikinci e-posta gitmez (409).
  Osman'ın cevabı (mesaj 8) bununla 28 Ekim'de e-postayla da gitti, teslim edildi.
- **Mesaj ↔ hesap:** giriş yapmış kişinin form mesajı `contact_messages.user_id` ile bağlanır
  (formda başka e-posta yazsa da); `user_id` yoksa (28 Ekim öncesi, misafir) e-posta eşleşmesi.
  Cevap ucu, admin listesi ve kullanıcı ucu aynı kuralı kullanır (`CONTACT_ACCOUNT_SQL`).

## Admin › Bildirimler (e-posta + uygulama bildirimi istatistiği)

Sekmenin adı "Bildirimler" (6 Ekim 2026, Melih); üstte "E-posta" / "Uygulama
bildirimi" seçimi, gün seçimi ortak.
- **Uygulama bildirimi:** `GET /api/admin/notifications?date=`. Oluşturulan,
  kişi, okunan `notifications`'tan (Mayıs 2026'dan beri; kullanıcının sildiği
  sayılmaz). Atlanan (uygulama tercihi kapalı) ve push sonucu `notif_log`'dan
  (6 Ekim 2026'dan beri): `createNotif` her çağrıda yazar; `sendPushToUser`
  cihaz başına `{ ok, fail }` döner. Tür adları admin `NOTIF_KIND_TR`.
- **E-posta** — aşağıdaki gibi.

5 Ekim 2026. `GET /api/admin/emails?date=YYYY-MM-DD` (gün İstanbul saatiyle).
- **Her gönderim `email_log`'a yazılır** (`sendEmail` sarmalı → `sendEmailRaw`):
  tür (`kind`; verilmezse `prefKey`), alıcı `user_id`, sonuç sent/skipped/
  failed/mocked, `resend_id`. **Adres saklanmaz.** Yeni bir gönderim noktası
  eklenirse `kind` verilir (ör. `act_<tür>`, `grow`, `password_reset`) ve
  admin'deki `EMAIL_KIND_TR`'ye Türkçe adı eklenir.
- Gönderilen/teslim/geri dönen/spam **Resend'den** (`last_event`), sayfa sayfa
  geriye okunur, 60 sn önbellek. **Resend hesabı Training Agents ile ORTAK** —
  yalnız `from` `@muuvlink.app` olanlar sayılır. Resend'den kime gitti raporu
  çıkarırken de bu süzgeç unutulmaz.
- Tür: önce `email_log` (resend_id eşleşmesi), yoksa Türkçe konu kalıbından
  (`SUBJECT_KIND`; `[Örnek` → "Örnek / test"). Başka dildeki eski konular "Diğer".
  Konu metni değişirse kalıp da güncellenir.
- Atlanan ikiye ayrılır (6 Ekim 2026, Melih): `skip_default` = tür varsayılan
  kapalı, kişi hiç açmamış; `skip_user` = kişi kendisi kapatmış (tercih kaydı
  `email:false`). `sendEmailRaw` `skipReason` döner. Eski `skipped` satırları o
  günkü tercihe göre ayrıldı. Atlanan ve hata yalnız `email_log`'da → 5 Ekim öncesi 0.
- Uygulama bildirimi varsayılan AÇIK, bu yüzden oradaki atlanan her zaman "kişi kapattı".
  E-posta ile uygulama bildirimi ayrı tercihlerdir: e-posta atlanınca uygulama
  bildirimi yine gider (Melih bir kez karıştırdı — ekran görüntüsü e-posta görünümüydü).
- Bugün açıksa dakikada bir tazelenir; tabloda satıra tıklayınca konular açılır.

## Instagram hikâye kartı

Takım ve etkinlik sayfasında "Hikâye" butonu (sporla-bulusma.jsx `StoryShareModal`,
`storyCardBlob`). Kart 1080×1920, Canvas 2D ile tarayıcıda çizilir; mobilde paylaş,
masaüstünde indir. Link, paylaş/indir'e ya da "Linki Kopyala" düğmesine basınca panoya
kopyalanır; "kopyalandı" yalnız gerçekten kopyalanınca yazar (3 Aralık 2026: yazı sabitti, pano boştu).
E-postadaki "Instagram hikâyesi hazırla" butonu detay adresine `?hikaye=1` ekler,
sayfa kartı kendisi açar (uygulamada `appUrlOpen` de bu parametreyi okur).

- **Fotoğraf branşa göre**: `public/story/<dosya>.jpg`, eşleme `STORY_BG_BY_SPORT`
  (anahtar `sports.*` ile aynı). Listede olmayan branş → `diger.jpg`. Fotoğraflar
  Canva ile üretildi (telifsiz, markasız kıyafet). **Sporcular alt yarıda olmalı**:
  logo ve başlık üst yarıda duruyor. Yeni branş fotoğrafı da bu kuralla üretilir.
- **Etkinlik kartında kimin etkinliği** (14 Kasım 2026, Melih: "kimin etkinliği olduğu belli değil"): başlığın altında,
  sarı çizginin üstünde takım adı (`spec.org`; organizasyon etkinliğinde organizatör), yazıldığı haliyle, en çok 2 satır.
  Bireysel etkinlikte kişi adı YAZILMAZ (herkese açık görsel). Takım logosu çizilmez (başka alan adındaki görsel tuvali kirletir).
- Koyu zeminde yazılar beyaz: `STORY_DARK_BG` (tenis, futbol, kürek).
- Logo dikey: üstte M amblemi (`icons/favicon.png`), altında yazı logosu.
- **Yazı tipi `MuuvStory`** (`public/fonts/montserrat-*.woff2`, `FontFace` ile).
  Sitenin Google Fonts Montserrat'ı canvas'ta görünmüyor (Times'a düşüyordu).
  Yunanca ayrı ailede (`MuuvStoryGr`): aynı adda tanımlanınca Chrome 800'lük
  Türkçe harfleri (Ş, İ, Ğ) yedek yazı tipine düşürüyor.
- Instagram'a dışarıdan içerik verilemez (WhatsApp'taki gibi paylaşım adresi yok);
  bu yüzden akış "görseli kaydet/paylaş + link kopyalandı".
- Kart metni GÖRENİN dilinde (`story.*` anahtarları, 7 dil): üst satır
  ("TAKIMIMIZA KATIL" / "ETKİNLİĞE KATIL"), tarih biçimi. Başlık kullanıcının
  yazdığı ad, `toLocaleUpperCase(dil)` ile büyük harf; uzunsa küçülür, sonra en
  çok 3 satıra bölünür. Alttaki "muuvlink.app" yarı saydam beyaz etikette
  (fotoğrafın altındaki sporcuların üstüne binince okunmuyordu).
- Pencere mobilde alt menünün (zIndex 999999) ÜSTÜNDE: `zIndex: 1000000`;
  önizleme yüksekliği ekrana göre (`46dvh`). Yoksa uygulamada buton kesiliyor.
- **Düzenleyici + video** (2 Aralık 2026, Melih; Training Agents'taki paylaşım kartının karşılığı): kod `StoryStudio.jsx`
  (tembel yüklenir; çizim `drawStory(ctx, s, t)`, yazı tipi ve branş fotoğrafı eşlemesi de orada). Zemin: branş fotoğrafı
  (varsayılan) · kendi fotoğrafın (telefonda kalır, sunucuya GİTMEZ; üstüne düz %28 karartma) · düz Deep Teal / White Smoke.
  Fotoğraf iki parmakla büyür, sürüklenir. Üst satır, başlık, takım adı, tarih ve yer: parça başına renk (kurumsal palet,
  `tailwind.config.js`'ten okunur), joystick (280 px/sn, küp eğri) + önizlemede sürükleme; takım adı ve tarih/yer gizlenebilir.
  **Düzen "seç, sonra düzenle"** (Melih: "daha efektif"): zemin tek satırda 4 kare; altında öğe düğmeleri (Fotoğraf ·
  parçalar), seçili öğenin TEK kutusu (hiza + göster + renkler ya da yakınlaştırma) ve TEK joystick. Önizlemede bir yazıya
  dokunmak onu seçer (`drawStory` `s.boxes`'a kutu yazar), boş yere dokunmak fotoğrafı.
  Logo ve muuvlink.app etiketi sabit (ortada). **Hiza parça başına seçilir (sol · orta · sağ), varsayılan SOL** (Melih);
  kenar boşluğu 84 px (güvenli alanın içinde).
  Takım adı etkinlik adının içinde geçiyorsa ("Beykoz run" / "Beykozrun"; harf, boşluk, noktalama sayılmaz) takım adı
  satırı baştan GİZLİ gelir (`orgRepeatsTitle`, Melih: "niye 2 takım adı yazıyor"); göz düğmesiyle açılır. Güvenli alan çizgisi (üst 250, alt 380, yan 60) yalnız önizlemede. Video 6 sn
  1080×1920 MP4 (mediabunny 1.59.1, WebCodecs H.264, kare kare; ~1 MB, masaüstünde ~2 sn); iki dokunuş: "Videoyu hazırla"
  → "Videoyu paylaş/indir" (paylaşım menüsü taze dokunuş ister). Videoyu yapamayan cihazda video düğmesi yok.
  **Android uygulamasında Hikâye düğmesi hiç yok** (`storyAvailable`, 2 Aralık 2026, Melih): web görünümü dosya
  paylaşamıyor; e-postadaki `?hikaye=1` de orada pencere açmaz. Training Agents'ta da aynı. Açmak için kabuğa yerel
  paylaşım eklentisi (Capacitor Share + Filesystem) ve Play sürümü gerekir. Hazır fotoğraf olarak yalnız `public/story/` (Melih). Metinler `story.*` (7 dil).
- Kartı kontrol etmek: `dist`'i yerelde sunup (API canlıya salt GET ile), sayfayı
  `?hikaye=1` ile açıp önizleme görselini kaydetmek. Kod içine test kancası
  bırakılmaz.

## Giriş güvenliği kaydı (27 Kasım 2026, Melih)

Belçika'dan (Proximus, Android uygulaması) 14 başarısız giriş + Melih'in adresine şifre sıfırlama isteği geldi; hangi hesaba
denendiği bilinmiyordu (sıfırlama bağlantısı Melih'in onayıyla geçersiz kılındı). Artık `activity_logs`'a: `login_failed`
(`reason`: wrong_password | no_account), `password_reset_request`, `password_reset_done`; meta `ip` + `device` (`authDevice`:
model · uygulama/tarayıcı). Hesap bulunduysa `user_id`; **yazılan e-posta SAKLANMAZ**. 90 gün sonra silinir (günlük iş).
Admin › Kayıtlar "Giriş güvenliği" süzgeci (`AUTH_EVENTS`, `logDetail`). Threshold'a gitmez. E-posta eşleşmesi giriş/kayıt/
sıfırlama/davette büyük-küçük harf ve boşluktan bağımsız (24 Kasım 2026, Erdal Caner'in sıfırlama maili gitmiyordu).
**Şifre sıfırlamada hesap yoksa açıkça söylenir** (3 Aralık 2026, Melih): 404 `code: no_account` → "Bu e-postaya ait bir hesap
bulunmamaktadır." + "Kayıt Ol" düğmesi (yazılan e-posta kayıt formunda kalır). Giriş penceresi bilerek değişmedi.

## Süresi dolmuş oturum

Oturum anahtarı 30 gün geçerli. Süresi dolunca sunucu 403 `Invalid token` döner.
Eskiden anahtar telefonda kalıyordu: kişi misafir görünüyor ama "Katıl" eski
anahtarla gidip reddediliyor, ekranda "Invalid token" çıkıyordu (5 Ekim 2026,
Beyaz Triatlon Akademi'ye iki kez katılmaya çalışan biri).
- `sporla-bulusma.jsx` fetch sarmalı: Authorization'lı istek 403 + `Invalid token`
  dönerse anahtarı siler, `muuv:session-expired` olayı yayar (cevap çağırana
  dönmeden önce). Dinleyici kullanıcıyı misafire çevirir; açılıştaki `/auth/me`
  ise sessiz, bir işlem sırasındaysa giriş penceresi açılır. 4 sn boyunca hata
  uyarıları bastırılır (pencere zaten mesaj). Yeni metin yok.
- `authenticateToken`'ın 403 `Invalid token` metni bu kontrolün anahtarı —
  değiştirilirse sarmal da değişir.
- Admin "Canlı" akışı etiketi isteğin ADRESİNDEN yazar; sonuç `res.on('finish')`
  ile `failed` olarak eklenir: reddedilen işlem üstü çizili + "reddedildi ·
  oturum yok" / "olmadı · <kod>". Akışta "katıldı" görünce önce bu etikete bak.

## Push bildirimleri

Cihaz jetonu yalnız uygulama açılışında geliyordu; o an giriş yapılmamışsa jeton
sahipsiz kalıp kullanıcıya hiç bağlanmıyordu (Eylül 2026: 54 geçerli Android
cihaz sahipsizdi). Jeton `localStorage`'da saklanır; **giriş ve kayıt başarılı
olunca** kimlikle yeniden gönderilir, **çıkışta** kimliksiz gönderilip bağı
koparılır.

## Training Agents entegrasyonu

trainingagentsapp.com'da yapay zeka bir antrenman yazar; antrenör imzalı bir
bağlantıyla (`https://muuvlink.app/?ta=<jwt>`) buraya gelip saat, konum ve takım
seçerek yayınlar. Sunucular arası API YOK — yayınlayan zaten burada oturumu açık
olan kullanıcı.

- Uç: `POST /api/integrations/training-agents/verify` (kimlik istemez, DB'ye
  dokunmaz). HS256'ya sabit, `iss=training-agents` ve `exp` zorunlu. Takım, saat,
  konum, kontenjan ve ücret alanları payload'dan **kabul edilmez**.
- Ortak anahtar `TA_SHARED_SECRET`, iki projenin `.env`'inde. Repoya girmez.
- Jeton varışta bir kez doğrulanır, doğrulanmış içerik 24 saat saklanır; web'de
  adres çubuğundan, uygulamada `appUrlOpen` + `getLaunchUrl` ile yakalanır
  (AASA tüm adresleri uygulamaya yönlendiriyor, ikisi de gerekli).
- **Sözleşmenin tek kaynağı bu depoda değil:**
  `TT COACH APP/docs/muuvlink-integration.md`. İki taraf da oraya yazıyor.
- **Etkinlik oluşturma formunda takım seçimi** (30 Eylül 2026, Melih): listede
  takımlar önce, "Bireysel" en sonda. Takımı olan kullanıcıda varsayılan İLK
  takım (bireysel yayınlanan etkinlik sonradan takıma taşınamıyor). İstisnalar:
  takım sayfasından gelindiyse o takım; Training Agents taslağında takım boş
  kalır (aşağıdaki karar).
- **Birden çok antrenman** (10 Aralık 2026): biri yayınlanınca sırada antrenman varsa profile atılmaz, form
  sıradakiyle dolu açılır (`PageHost` key'i kalan sayıyı taşır); sonuncudan sonra profile. Önceden telefonda şeritteki
  "n antrenman daha bekliyor" kesiliyordu, Melih ikinciyi Training Agents'tan tekrar göndermişti.
- Karar: antrenmanlar arasında takım/konum hatırlanmaz — değişebilen bir alanı
  önceden doldurmak, yanlış yerde etkinlik yayınlanmasına yol açar.

## Training Agents tanıtımı (8 Ekim 2026)

Training Agents lansmanı için Muuvlink'te "dost uygulama" alanları. Kaynak: Training
Agents'ın marka özeti (`muuvlink-tanitim-brief.md`, Melih verdi). Training Agents bu
sayfada **misafir**: logosu küçük, renginden yalnız ana mavi (`ta-blue` #2458ea, düğme +
marka adı), her bölümde tek CTA, fiyat/"2 hafta"/birebir koçluk/saat markası yok.
- Kod: `TrainingAgentsPromo.jsx` (bileşenler + bağlantılar), metinler `i18n.js` `taPromo`
  + `locales/<kod>.js` (7 dil; tr/en özetten aynen, diğerleri Melih onaylı çeviri).
  Varlıklar `public/partners/training-agents/` (resmî rozetler + logolar; e-posta PNG'leri `mail/`).
- Alanlar: ana sayfa bandı (Haberler üstü; web ve uygulama ana sayfası) · alt bilgi şeridi · Etkinlikler sayfasında tam
  satır kart (öne çıkanların altında, listenin üstünde; her zaman görünür — özetteki "günde bir"
  sınırı Melih'in isteğiyle kaldırıldı; köşede soluk "Reklam" etiketi `taPromo.adLabel`, zemin
  `bg-ta-blue/[0.04]` — reklam olduğu belli olsun) · etkinlik
  sayfasında `source = 'training-agents'` ise "Bu antrenmanı Training Agents yazdı" ·
  yarış/organizatör etkinliğinin altında hazırlık kartı + rehber (`taRaceGuide`; takım
  etkinliğinde yalnız açık yarış kelimesiyle) · etkinlik oluşturmada antrenör ipucu
  (kapatılınca 30 gün) · profilde yaklaşan etkinlik yoksa boş durum · **her e-postanın**
  alt bilgisinde önce Muuvlink rozetleri, altında Training Agents şeridi (Melih).
- Bağlantılar: site `?utm_source=muuvlink&utm_medium=<bölüm>&utm_campaign=muuvlink-2026q4`;
  App Store `?ct=muuvlink-<bölüm>`, Play `&referrer=<kodlu utm>`. Bölümler: rozet,
  kesfet-karti, antrenor, bos-durum, etkinlik, footer, rehber + bizim eklediğimiz
  anasayfa, eposta. Uygulamada (isNative) CTA doğrudan cihazın mağazasına (iOS'ta dış
  siteye yönlendirme yok). Rozetler HER ZAMAN doğrudan mağazaya (Melih; özetteki "masaüstünde
  siteye" kuralı uygulanmaz); telefonda yalnız cihazın rozeti.
- **Ana sayfa bandı** (Melih): Training Agents mavisi zemin, düz sarı daire önünde dekupe
  triatlet (`athlete.webp`, Training Agents'ın mağaza görseli `mobile/store/marketing/assets/
  triathlete-side.png`). Sade tutulur (Melih: "çok renkli ve karmaşık" — renkli disiplin
  etiketleri kaldırıldı, disiplinler tek satır soluk yazı). Telefonda görsel üstte + TEK düğme
  (doğrudan cihazın mağazasına, rozet yok); masaüstünde düğme (siteye) + iki rozet (mağazalara).
  Sarı (`ta-yellow`) yalnız zemin/grafik, yazı rengi değil.
- **Tek tip mağaza düğmesi** (`StoreButtons.jsx`, Melih: "hepsi bir standart olsun"): Muuvlink
  ve Training Agents'ın App Store/Google Play düğmeleri aynı kalıp — siyah, 48 px, rounded-xl,
  üst satır `download.badgeTop`. Resmî rozet görselleri kullanılmıyor (yanındaki düğmeyle aynı
  boy/çerçevede durmuyordu). E-postadaki PNG'ler bu tasarımdan üretildi (`icons/mail/storebtn-*`);
  tasarım değişirse PNG'ler de yeniden üretilir. Tanıtım düğmesi de aynı boy (h-12).
  Hover yalnız imleçli cihazda (`.store-btn`, `data-btn="ta"|"ta-light"`, `.ta-chip`).
- **Metinler kanca odaklı** (9 Ekim 2026, Melih onayladı; **ton revizesi 9 Kasım 2026, Melih**): "Ai koç" DEĞİL "Training Agents koç",
  "milli antrenör" DEĞİL "alanında tecrübeli antrenörler" (Training Agents sitesiyle aynı dil: "alanında tecrübeli antrenörlerle
  geliştirilen"). Başlıklar satış kancası, alt metinler soruyla açılır; düğme "İlk haftanı ücretsiz başlat". Boş durum ve yarış
  kartında ayrı başlık (`emptyTitle`, `raceTitle`). Aynı metin üç yerde: `i18n.js` `taPromo` + `locales/<kod>.js`, `backend-api.js`
  `taStrip` (e-posta alt bilgisi), `public/link/index.html`. Alt bilgi/e-posta şeridinde `{brand}` yok, marka adı metnin içinde (logo yanında); `withBrand`/`taEmailStrip` `{brand}` yoksa ad eklemez. Bu metinler Training
  Agents özetindeki hazır cümlelerden ayrıldı; özet dosyası (TT COACH APP) güncellenmedi.
- `trainings.source`: yalnız Training Agents taslağından yayınlanan etkinlikte yazılır
  (arayüz `taCurrent` varken gönderir, backend yalnız bu değeri kabul eder). 8 Ekim
  öncesi yayınlananlar işaretsiz.

## Açık sayfa tazeliği

- **Veri:** sitede açık detay/liste 60 sn'de bir + öne gelişte sessizce tazelenir
  (`refreshOpenPageRef`); bildirimler SSE ile anlık. Admin'de Genel Bakış,
  Kullanıcılar, Etkinlikler, Takımlar, Mesajlar, Şikayetler 30 sn'de bir ve
  sekmeye dönünce sessizce tazelenir (`refreshTab`: yükleniyor ekranı yok,
  arama/filtre korunur). Form içeren sekmeler (Banner, Haber, Galeri,
  Organizasyon) tazelenmez. "Canlı" 5 sn.
- **Admin menüsü gruplu + canlı rozetler** (6 Ekim 2026, Melih): Takip ·
  Gelen Kutusu · Topluluk · Dış Etkinlikler · Site İçeriği. Gruplar açılır/
  kapanır (seçim `admin_nav_collapsed_v1`); kapalı grubun rozetleri başlıkta
  toplanır. Başlık/sekme ayrımı: başlık koyu karbon büyük harf + ok, sekmeler
  girintili ve ince dikey çizgiyle bağlı (önce ikisi de griydi, karışıyordu —
  Melih). Başlıkta `font-extrabold` kullanılmaz: Montserrat 800 panelde
  yüklenmiyor, Türkçe harfler farklı kalınlıkta çıkıyor; 600 kullanılır. Rozetler tek uçtan
  (`GET /api/admin/badges`, 20 sn; arka planda 60 sn). Türler: kırmızı = aksiyon
  bekliyor (okunmamış mesaj, çözülmemiş şikayet); sarı `+n` = son bakıştan beri
  yeni üye/takım/etkinlik (bakanın kendi oluşturdukları sayılmaz; son bakış
  tarayıcıda `admin_seen_v1`, sunucu saatiyle; ilk açılışta geçmiş "yeni"
  sayılmaz); gri = Yarış Keşfi bekleyen kuyruk; yeşil nokta = şu an sitede
  (Canlı sekmesiyle aynı sayım: `liveOnlineIds` + `liveActiveGuestCount`).
  Açık sekmeye yeni kayıt gelince liste 30 sn beklemeden tazelenir. Tarayıcı
  sekmesi başlığında aksiyon sayısı: "(3) Muuvlink - Admin Panel". Mobilde
  hamburger üstünde kırmızı nokta. Yeni bir sekmeye rozet eklenecekse sayım bu
  uca eklenir; sekme verisinden hesaplanmaz (açılmayan sekmenin sayısı olmaz —
  eski Şikayetler rozetinin hatası buydu).
- **Yeni sürüm (`FreshBuildWatcher.jsx`, site + admin, 30 Eylül 2026):** Training
  Agents'taki bileşenin karşılığı. Öne gelişte (visibilitychange, focus, online,
  Capacitor appStateChange) sunucudaki HTML'in (`/index.html`, admin'de `/admin`)
  ana betik adını açık sayfanınkiyle karşılaştırır; farklıysa aynı adrese gidip
  yeniler. Backend ucu yok.
  - Yarım iş (`hasUnsavedWork` / admin `[data-admin-form]`, yazılmış alan) varsa
    yenilemez, şerit çıkar: sitede üstte menünün altında "Yeni sürüm hazır ·
    Yenile" (`common.newBuild*`, 7 dil, Melih onayladı), admin'de altta.
    Yeni bir form sayfası/pencere eklenirse `hasUnsavedWork`'e de eklenir.
  - Yeni betik `HEAD` ile 200 + `javascript` içerik türü dönmeden yenilemez
    (rsync HTML'i önce yazarsa yarım deploy'a gitmesin; SPA yedeği HTML döner).
  - Aynı sürüm için bir kez kendiliğinden yeniler (`muuv_reloaded_for`,
    sessionStorage); tekrar eskide kalırsa şerit gösterir, döngüye girmez.
  - **Takım/etkinlik kurulunca şerit ÇIKMAZ.** Yeni kayıt listelere veri
    tazelemesiyle gelir (admin ≤30 sn, site ≤60 sn). Şerit yalnız yeni KOD
    yayınlandığında ve kullanıcı o an yarım bir iş yapıyorsa görünür; yarım iş
    yoksa sayfa sessizce yenilenir (Melih'e böyle anlatıldı).
  - Test: `dist/index.html`'deki `main-*.js` adını bir kopyasıyla değiştirip
    sayfada `focus` tetikle (panel gizliyse `visibilityState` taklit edilir).
    Test dosyaları deploy'dan önce `npm run build` ile temizlenir.

## Etkinlik görüntülenme sayısı

`training_views (training_id, viewer, viewed_at)`, kişi başına bir satır (1 Ekim 2026).
- **Kim görür:** takım/bireysel etkinlikte yalnız yöneten (`can_manage`) ve
  platform admini — Düzenle/Sil'in yanında "{n} kişi görüntüledi". **Organizasyon
  etkinliğinde (is_organizer_event / is_paid) herkes** — organizatör kutusunda;
  0 iken gösterilmez. Admin › Etkinlikler "Katılımcı · Bakan" sütununda.
  Sayıyı sunucu yalnız görmesi gerekene gönderir (`view_count`).
- **Ne sayılır:** `GET /api/trainings/:id`. Yöneten, oluşturan, admin ve botlar
  sayılmaz. Anahtar: girişliyse `u:<id>`, değilse tarayıcı kimliği
  `v:<muuv_vid>` (site her API isteğine `X-Muuv-Visitor` ekler), o da yoksa
  `h:` + sha256(IP|UA) — ham IP saklanmaz. `h:` biçimi DEĞİŞTİRİLMEZ: aynı
  cihazın geçmişten gelen `h:` satırı varsa yeni anahtarla tekrar sayılmaz.
- **Geçmiş:** 17 Eylül–1 Ekim 2026 arası 167 görüntülenme nginx kayıtlarından
  dolduruldu (admin paneli kullanan cihazlar ve etkinliği düzenleyen cihazlar
  hariç). Kayıtlarda kim giriş yapmış yazmadığı için geçmiş sayılarda yönetenin
  kendi bakışı kalmış olabilir. nginx 14 gün tutar; daha eskisi yok.
- **Test ederken** yerel önizleme canlı API'ye gider ve SAYILIR: testten sonra
  önizleme sekmesinin `localStorage.muuv_vid`'iyle `DELETE FROM training_views
  WHERE viewer = 'v:<vid>'`.

## iOS takip izni (ATT, 29 Ekim 2026, Melih seçti)

Meta pikseli iOS uygulamasında Apple izni olmadan çalışıyordu; Apple notunda "takip yok, ATT
gerekmiyor" yazıyordu. Seçim: ATT penceresi (pikseli kapatmak değil).
- `analytics.js`: iOS uygulamasında (`getPlatform() === 'ios'`) piksel yalnız izin `authorized` ise
  yüklenir. `metaTrackingAllowed()` false iken fetch sarmalı her API isteğine `X-Muuv-Track: off`
  ekler; backend `metaSignalsFrom` → `noTrack` → `sendMetaEvent` göndermez (CAPI de takip sayılır).
  Web ve Android değişmedi.
- İzin penceresi `requestIosTracking()`: bildirim izni penceresi kapandıktan SONRA (iki sistem
  penceresi üst üste gelince ATT düşebiliyor).
- Yerel eklenti `ios/App/App/TrackingPlugin.swift` (jsName `Tracking`), `MainViewController.swift`
  köprüye kaydeder; `Main.storyboard` sınıfı `MainViewController`. Üçüncü taraf eklenti yok.
  `Info.plist` `NSUserTrackingUsageDescription`.
- İzin cümleleri (takip, konum, kamera, fotoğraf) `en.lproj` ve `tr.lproj` `InfoPlist.strings`'te;
  Info.plist'teki Türkçe metin `tr.lproj` ile AYNI tutulur. Başka dildeki telefonda geliştirme bölgesi
  (tr) gösterilir. Simülatörde test: cevapsız bırakılan ATT penceresi yeniden kurulumdan sonra da
  kendiliğinden geri gelir (eski metinle) — her denemede pencereyi cevapla.
- Eklenti uygulama ETKİN değilken (konum/bildirim penceresi açıkken) sormaz, `didBecomeActive`'i bekler;
  pencere yutulup `notDetermined` dönerse 3 kez yeniden sorar. İlk sürümde konum penceresi ATT'yi
  yutuyordu (simülatörde görüldü). 29 Ekim simülatörde: konum → bildirim → ATT sırayla çıktı.
- **Açıklama ekranı** (`renderAttIntro`, `attIntro.*` 7 dil, Melih onayladı): bildirim izninden sonra,
  izin henüz sorulmadıysa (`iosTrackingUndecided`) tam ekran; TEK düğme "Devam" → Apple penceresi.
  Apple kuralı: "Şimdi değil"/kapatma/Esc YOK (closeTopOverlayRef'e bilerek eklenmedi), ödül yok,
  Apple penceresini taklit etmez. Eski sürümde (eklenti yok) hiç görünmez.
- **App Store gizlilik etiketi** (29 Ekim 2026, Melih onayladı, yayında): "Data Used to Track You" = Name,
  Email, Phone, User ID, Coarse Location, Product Interaction (amaç: Developer's Advertising + Analytics,
  kimliğe bağlı). Meta'ya giden alan değişirse etiket de değişir. Dikkat: mevcut türü düzenlerken
  "linked" sorusu varsayılan "No" geliyor — her adımda Yes seçildiği kontrol edilir.
- 1.2.3 (14): "Neler yeni" tr+en, Apple notunda PRIVACY UPDATE paragrafı (eski "ATT not applicable" silindi).
- **Yaş sınırı 18+** (29 Ekim 2026): Apple'ın yeni anketi (sosyal medya/mesajlaşma/reklam = evet) 13+
  hesapladı; kullanım koşulları "18 yaşını doldurmuş olmak" dediği için 18+ seçildi (koşullardaki
  alt sınırla aynı olmak zorunda). Koşullar değişirse yaş sınırı da değişir.
- 1.2.3 incelemeye gönderildi: 29 Ekim 2026 12:06, aynı gün ONAYLANDI (otomatik yayın). İncelemeci demo
  hesapla hiçbir şey yazmadı (şikayet/katılım/yorum yok). Not: sunucunun nginx kaydında Apple IP'lerinden
  gelen `/api/wearable`, `/api/coach-notes` gibi istekler Training Agents'ın incelemesi, Muuvlink değil.
- Eklentisi olmayan eski uygulama sürümünde izin yok sayılır → 1.2.3 yayınlanana kadar iOS
  uygulamasından Meta'ya hiçbir şey gitmez (JS OTA ile 29 Ekim'de yayına girdi).

## Mobil uygulama

**Mağazaya göndermeden önce (iOS ve Android) `GENEL/YAYIN-TEST-PROTOKOLU.md` uygulanır**
(en yeni iOS simülatöründe açılış dahil; 11 Aralık 2026, Muuvlink iOS 27 olayından sonra).

Capacitor `server.url = https://muuvlink.app?src=app` → JS deploy ile OTA gider,
mağaza güncellemesi gerekmez. Native tarafı değiştiyse `npm run cap:sync`.
Tarayıcıda `?src=app` ile native kod yolu test edilebilir.

**Uygulamaya site kopyalanmaz** (30 Ekim 2026, Melih): `webDir` = `mobile-shell/` (tek `index.html`,
canlı siteye yönlendirir). Capacitor `server.url` varken yerel dosyaları hiç sunmuyor (Android
`WebViewLocalServer` istekleri canlıya vekâlet eder); eskiden `dist/` kopyalanıyordu, paket 8,7 MB'tı
→ 2,4 MB AAB / 1,6 MB APK. Klasör boşaltılmaz: iOS açılışta `public/index.html` yoksa çöker.
`cap:sync` artık yalnız `npx cap sync` (vite derlemesi ve uploads bağı sorunu yok). Emülatörde
denendi: site açılıyor, Yakınımda çalışıyor. iOS'ta henüz derlenip açılmadı — sonraki iOS sürümünde
simülatörde bir kez açılışa bakılır.

**iOS 27: UIScene zorunlu (10 Aralık 2026).** 1.2.3 Xcode 27.1 / iOS 27.1 SDK ile derlendi ama eski
AppDelegate yaşam döngüsündeydi: iOS 27 telefonda açılır açılmaz kapanıyordu (iOS 18'de sorunsuz; bir kullanıcı
Instagram'dan bildirdi). 1.2.4'te `ios/App/App/SceneDelegate.swift` + Info.plist `UIApplicationSceneManifest`
(storyboard Main, delegate `$(PRODUCT_MODULE_NAME).SceneDelegate`); link/Universal Link'ler
`ApplicationDelegateProxy`'ye aktarılır (Capacitor 8.4'te kalındı; Capacitor 9 SwiftUI'ye taşıma ister).
iOS 27.2 simülatöründe eski derleme kapandı, yenisi açıldı. **Scene bildirimi silinmez**; yeni iOS SDK'sıyla her
derlemeden önce en yeni iOS simülatöründe bir kez açılış denenir.

**Android konum (30 Ekim 2026, Melih onayladı, 1.3.1 / versionCode 5):** 1.3'e kadar manifest'te konum
izni yoktu; Android uygulamasında "Yakınımda Ara", kartlardaki mesafe ve "konumumu kullan" hiç
çalışmıyordu (izin penceresi çıkmadan reddediliyordu). Artık yalnız `ACCESS_COARSE_LOCATION`.
**`ACCESS_FINE_LOCATION` eklenmez**: Google Play 27 Ocak 2027'den itibaren hassas konum için ayrı
beyan istiyor. Capacitor'ın web konum akışı iki izni birlikte istediği için Android 11 ve altında
yaklaşık izne düşmüyordu; `MainActivity` web konum isteğini her sürümde yalnız yaklaşık izinle
karşılar. Emülatörde (API 34) denendi: yaklaşık konum penceresi, mesafeler, reddedince sessiz geçiş.
Konum sunucuya yalnız `/api/trainings/nearby` sorgusunda gider, saklanmaz (nginx kaydı 14 gün) —
Play "Veri güvenliği" formunda "Yaklaşık konum" bu yüzden beyan edilir.
1.3.1 30 Ekim 2026'da incelemeye gönderildi, aynı gün onaylanıp yayınlandı (yönetilen yayınlama
kapalı → onayda kendiliğinden %100).
**Play satıcı (trader) durumu** (Google yardım sayfası "Trader status declaration", 8 Kasım 2026'da okundu):
HER hesap "satıcı" ya da "satıcı değil" BEYAN eder — gelir olmasa da. Mevcut hesaplar için son gün
**1 Şubat 2027**; beyan yoksa güncelleme engeli ve dünya genelinde kaldırma. Ücretsiz olmak tek başına
"satıcı değil" demek değil; Google'ın ölçütleri: kâr amacı (ücretli uygulama, uygulama içi satın alma,
reklamla desteklenen uygulama), işlem hacmi, işin şirket gibi yürütülmesi, D-U-N-S gibi tüzel statü.
Yanlış "satıcı değil" beyanı askıya alma sebebi; Google sonradan "güncelle" diyebilir. Satıcı: 1 Mart
2027'den itibaren iletişim bilgileri (kişisel hesapta telefon + adres dahil) her yerde açık; AB/İngiltere'de
"Sunan" satırına geliştirici adı; uygulama başına Kullanım Koşulları linki + uygunluk beyanı; uygulama
düzeyi onay (Uygulama içeriği'nde, yalnız satıcılar). Satıcı değil: AB/İngiltere kullanıcısına yalnız
"tüketici hakları uygulanmaz" notu. Hesap düzeyi: Hesabı yönet › Hesap ayrıntıları › Hakkınızda ›
"Tüccar durumu" (5 Kasım 2026'da açıldı; 8 Kasım'da hâlâ beyan edilmemişti). Form: iki seçenek ("Bu bir
satıcı hesabı" / "değil"); satıcıda önizleme info@saltajans.com + yasal ad "MELİH ÖNYER" + ödeme profilindeki
ev adresi (değiştirmek için ödeme profili) + SMS ile doğrulanacak telefon — telefonu Melih doğrular.
**BEYAN EDİLDİ: "Tacir olmayan"** (8 Kasım 2026, Melih'in kararı ve onayıyla). "Satıcı değil"de de yasal
ad + ödeme profilindeki ev adresi + info@saltajans.com "Uygulama desteği › Sağlayıcı hakkında"da DÜNYA
GENELİNDE gösteriliyor (Melih bunu bilerek onayladı); telefon istenmedi. Son adımda ayrıca "Satıcı
olmadığınızı onaylayın" yasal onayı var. Uygulama düzeyi beyan yalnız satıcılarda; Uygulama içeriği'nde bekleyen
yok. Durum değişirse (ör. gelir/uygulama içi satış, hesabın şirkete geçmesi) "Satıcı durumunu güncelle"
ile güncellenir; Google da faaliyete bakıp güncelleme isteyebilir. Adres değişikliği ödeme profilinden. Hesap,
"SALT KREATİF REKLAM TİCARET LİMİTED ŞİRKETİ" hesap grubunda (%15 hizmet ücreti bildirimi). Muuvlink'te iki yön de var: gelir/satın alma yok; ama Salt Kreatif adıyla,
saltajans.com sitesiyle yayında ve uygulamada Training Agents reklamı var. Hesapta kayıtlı adres Melih'in
ev adresi. Karar ve gönderim Melih'in. Veri güvenliğine "Yaklaşık konum" eklendi: toplanıyor, paylaşılmıyor, kısa süreli değil,
isteğe bağlı, amaç uygulama işlevselliği ("Tam konum" önceden beyanlıydı, dokunulmadı). Sürüm notu
tr+en Melih onaylı. Play uyarıları (engellemez): paket boyutu 4 → 8,7 MB (uygulamaya kopyalanan ama
kullanılmayan site dosyaları; 1.3.1'den sonra `mobile-shell` ile giderildi) ve yerel hata ayıklama
sembolleri yok. Play hesabı: melihonyer@gmail.com › "Salt Kreatif" (kişisel hesap), tek uygulama Muuvlink.

**Android App Links (`public/.well-known/assetlinks.json`):** İKİ parmak izi durur — Play uygulama
imzalama anahtarı (`D6:57:…:84:C0`, Play'den inen uygulama bununla imzalı) ve yükleme anahtarı
(`A0:AD:…:9D:D7`, yerel derleme). 30 Ekim 2026'ya kadar yalnız yükleme anahtarı vardı; Play Console
"1 derin bağlantı çalışmıyor olabilir" diyordu, muuvlink.app linkleri Play kurulumunda doğrulanmıyordu.
Değeri Play Console › Uygulama bütünlüğü › Uygulama imzalama sayfasındaki hazır JSON'dan alınır.
Kontrol: `digitalassetlinks.googleapis.com/v1/assetlinks:check?...sha256_fingerprint=D6:57:…` →
`"linked": true` (Google önbelleği ~1 saat).

## App Store inceleme hesabı (29 Ekim 2026)

28 Ekim'de Apple incelemecisi Melih'in hesabıyla girip MUUVLINK'in etkinliğine (200) "sahte profil"
şikayeti yaptı (IP AS714 Apple). Melih'in hesabı 15 takımda sahip/kaptan; inceleme gerçek kayıtlara
dokunuyordu. Ayrı hesap açıldı:
- **App Review** (id 446, `muuvlinkapp+review@gmail.com`, şifreyi Melih bilir), `lang = en`.
- Gizli **App Review Demo Team** (id 77): MUUVLINK (60) sahibi (tetikleyici rolü `editor` yapar),
  446 üye. Etkinlikler 221 "Demo Morning Run" (6 Ara 2026) ve 222 "Demo Sunset Ride" (13 Ara 2026),
  ikisi de herkese kapalı; MUUVLINK'in bir duvar gönderisi ve 221'de bir yorumu var — incelemeci
  şikayet/engelle'yi bunlarda dener. Doğrudan DB'ye yazıldı (Meta dönüşümü, bildirim gitmesin).
- **Etkinlik tarihleri geçmeden** (her yeni iOS gönderiminden önce) ileri tarihe alınır.
- Herkese açık listede, site haritasında görünmediği doğrulandı.
- App Store Connect › App Review Information (29 Ekim 2026, 1.2.2 üzerinde, Melih kaydetti): kullanıcı
  adı bu hesap, notun başında "DEMO ACCOUNT" paragrafı. **Notun sonundaki "UPDATE" paragrafı ("takip
  yok, ATT gerekmiyor") Meta pikseli yüzünden artık doğru değil** — sonraki iOS gönderiminden önce
  Melih'le karar: paragraf düzeltilip ATT eklenir ya da uygulamada piksel kapatılır. → ATT seçildi,
  1.2.3'te paragraf değiştirildi (aşağıda "iOS takip izni").
- **Sessiz hesap** (`QUIET_ACTOR_EMAILS`, backend-api.js): bu hesabın isteğinde `createNotif` ve
  `sendEmail` başka KAYITLI kişiye gitmez (kendisi ve platform adminleri hariç; kayıtsız adrese gider).
  `authenticateToken`/`optionalAuth` `quietActor.run(...)` ile açar — `enterWith` KULLANILMAZ (nginx'in
  bağlantı havuzunda sonraki isteğe sızar). E-posta kaydında `skip_quiet`. Test: 112 geçici üye,
  446 yorum → 112'ye hiçbir şey, 60'a bildirim gitti; test kayıtları silindi.

## Yazışma

Commit mesajları ve kullanıcıya cevaplar Türkçe.
