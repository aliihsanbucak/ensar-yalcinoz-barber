# Ensar Yalçınöz — Barber Sitesi (Teslim Rehberi)

Altın–siyah, elit görünümlü randevu sitesi + yönetim paneli.
Derleme/kurulum aracı gerekmez: düz HTML/CSS/JS klasörü.

## Neler var?
**Müşteri tarafı (`index.html`)**
- "Randevu Oluştur" → doğrudan **Hizmetler** bölümü
- Sekmeler: **Dükkanda** (Saç 400 · Sakal 200 · Saç+Sakal 600) ve **VIP Ev Hizmeti** (700 · 300 · 1000)
- Gün → saat → bilgi (VIP'te adres) → onay. Dolu saatler kapanır, çifte randevu olmaz.
- Randevudan sonra "WhatsApp ile bildir" butonu.
- **3 tema:** Altın (varsayılan), Açık, Koyu — sağ üstteki yuvarlaklardan seçilir, tarayıcı hatırlar.
- **2 dil:** Türkçe / İngilizce — sağ üstteki TR/EN düğmesi. Tarayıcısı Türkçe olmayan ziyaretçi otomatik İngilizce görür.
  Metinler `assets/js/i18n.js` içinde; yeni metin eklerken iki dile de yaz.

**Yönetim paneli (`/yonetim/`)** — müşteri sitesinde bağlantısı yok, yalnız adresi bilen girer
- Randevular: gün gün liste, yeni gelenler "Yeni" etiketli; **Onayla**, müşteriye **WhatsApp** onay mesajı, **iptal** (saat tekrar boşalır), **manuel randevu**
- "Geldi · Adisyon": randevudan tek tıkla adisyon açılır
- **Adisyon aç/kapat**: kalem ekle/çıkar, indirim, ödeme: Nakit / Havale-EFT
- **Günün tahsilatı**: bugün/dün/hafta/ay/tarih aralığı, ödeme ve hizmet dağılımı, yazdır
- **Ayarlar**: fiyatlar, çalışma saatleri, kapalı günler, telefon, **PIN değiştir** — kod yazmadan değişir

## Panele nasıl girilir? (yalnız Ensar)
- Adres: `https://ALANADIN.com/yonetim/` — sitede bu sayfaya giden link yok, müşteri görmez, Google'da çıkmaz (noindex).
- Telefonda bu adresi aç → paylaş/menü → **Ana ekrana ekle**. "EY Yönetim" adıyla uygulama gibi açılır.
- Giriş **yalnız PIN** ile. Asıl koruma PIN'dir: adresi biri öğrense bile PIN'siz giremez,
  Firebase kuralları da yönetici dışındakilerin randevu/adisyon okumasını engeller.
- **PIN değiştirme:** Panel → Ayarlar → "PIN değiştir" (mevcut PIN + yeni PIN). 1111, 1234 gibi kolay diziler kabul edilmez.
- **PIN unutulursa:** giriş ekranındaki "PIN'imi unuttum" → yönetici e-postasına sıfırlama bağlantısı gelir,
  oradan yeni PIN (en az 6 rakam) belirlenir. (Demo modunda bu yok.)

## Demo modu (şu anki hali)
`config.js` içinde `firebase: null` iken veri yalnız tarayıcıda durur. İlk panel PIN'i: **1234** (Ayarlar'dan değişir).
Bu, **yayında kullanılmamalı** — müşterinin randevusu berbere ulaşmaz. Önce Firebase'i bağla.

## Firebase kurulumu (ücretsiz Spark plan, ~15 dk) — çocuğun kendi Google hesabıyla
1. https://console.firebase.google.com → **Proje ekle** (örn. `ensar-barber`). Analytics kapalı olabilir.
2. **Build → Firestore Database → Create** (konum: `eur3` ya da `europe-west`, *production mode*).
3. **Build → Authentication → Get started → Email/Password** aç. **Users** sekmesinden yönetici için **kullanıcı ekle**:
   e-posta + **şifre olarak panel PIN'i** (en az 6 rakam, örn. kolay olmayan 6 haneli bir sayı). Başka kimse eklenmesin.
4. **Project settings (⚙) → Your apps → Web (`</>`)** → uygulama ekle → çıkan `firebaseConfig` değerlerini `assets/js/config.js` içindeki `firebase:` alanına yapıştır (dosyada örnek var).
   Aynı dosyada `adminEmail: ""` içine 3. adımdaki e-postayı yaz → panel girişi yalnız PIN sorar.
5. `firestore.rules` dosyasında `BURAYA-YONETICI-EPOSTASI@gmail.com` yerine yönetici e-postasını yaz. Firestore → **Rules** sekmesine dosyanın tamamını yapıştırıp **Publish**.
6. `/yonetim/` adresinden PIN ile gir; **Ayarlar → Kaydet** de (ilk ayar belgesi oluşur).
7. Test: siteden randevu al → panelde görünmeli.

## Şu anki durum (13 Aralık 2026)
- **Canlı site:** https://ensar-yalcinoz-berber.web.app (Firebase Hosting, ücretsiz) — panel: `/yonetim/`
- Firebase projesi `ensar-yalcinoz-berber` bağlı; Firestore (europe-west3) ve güvenlik kuralları yayında.
- Güncelleme yayınlamak: proje klasöründe `npx firebase-tools deploy --only hosting`
- Kodlar: github.com/aliihsanbucak/ensar-yalcinoz-barber

## Yayınlama + alan adı (domain)
**En kolayı: Firebase Hosting (ücretsiz)**
```
npm i -g firebase-tools
firebase login
firebase init hosting   # public klasör: .   (tek sayfa değil, index.html'i ezme: "No")
firebase deploy
```
Sonra Firebase Console → **Hosting → Add custom domain** → aldığın alan adını gir, verilen DNS kayıtlarını
alan adı sağlayıcısına ekle (SSL otomatik). Alternatif: Cloudflare Pages / Netlify'a klasörü sürükle-bırak.
Alan adı (.com ~ yılda 10–15 $, .com.tr daha ucuz) Natro, GoDaddy, Cloudflare vb.'den alınır.

## Bilinen sınırlar
- Randevu saatleri herkese açık "dolu" kayıtlarıyla korunur; kötü niyetli biri sahte randevuyla saat kapatabilir.
  Böyle olursa panelden iptal edilir. Sorun büyürse Firebase App Check eklenebilir.
- Hizmet süreleri (saç 45, sakal 30, saç+sakal 75 dk) `config.js` → `sureler` içinden değişir.

## Yayın öncesi kontrol listesi
- [x] `config.js` → `firebase` dolu ve `adminEmail` yazılı
- [x] `firestore.rules` yönetici e-postası değişti ve **Publish** edildi
- [ ] Authentication'da yalnız yönetici kullanıcısı var
- [x] Adres (Esentepe, Anayurt Cd. 22/A, Kartal), harita linki ve Instagram işlendi
- [x] `index.html` → `og:image` adresini tam alan adıyla yaz (web.app; domain alınırsa güncelle) (örn. `https://alanadi.com/assets/og.png`), WhatsApp önizlemesi için
- [ ] Panelden Ayarlar'ı bir kez kaydet; çalışma saatleri/kapalı günler doğru
- [ ] Telefondan siteyi dene (randevu al → panelde gör → adisyon → tahsilat)

## Logo
Seçilen: **Makaslı yazı logosu** (ENSAR'daki "A" ters duran bir makas). Kaynak: `logolar/4-makas-a-yazi.svg`;
sitede satır içi kullanılıyor. Favicon ve panel için yazısız makas ikonu: `assets/logo.svg` (= `logolar/icon.svg`).
Yüksek çözünürlüklü PNG'ler: masaüstünde `Ensar-Logolar/SECILEN-LOGO`. Diğer taslaklar: `logo-secenekleri.html`.
Gerçek fotoğraflar (dükkan, işler) eklenmek istenirse `index.html`'e galeri bölümü eklenebilir.

## Dosyalar
```
index.html                müşteri sitesi
yonetim/index.html        yönetim paneli
assets/js/config.js       marka, telefon, fiyat, saat, Firebase anahtarı
assets/js/store.js        veri katmanı (demo ↔ Firebase)
assets/js/i18n.js         TR/EN metinleri + tema seçimi
assets/js/site.js, admin.js, assets/css/*
yonetim/manifest.webmanifest  panelin "ana ekrana ekle" ayarı
firestore.rules, firebase.json, robots.txt
```
