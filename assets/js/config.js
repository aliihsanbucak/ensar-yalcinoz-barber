/* ============================================================
   ENSAR YALÇINÖZ — SİTE AYARLARI
   Teslim sonrası değiştirilecek şeyler yalnız bu dosyada.
   (Fiyat ve saatler yönetim panelindeki "Ayarlar"dan da değişir;
   panelden kaydedilen değer buradakinin üstüne geçer.)
   ============================================================ */
window.BERBER_CONFIG = {
  marka: {
    ad: "Ensar Yalçınöz",
    alt: "Erkek Kuaförü & Barber",
    kisa: "EY",
    telefon: "05556900444",          // gösterilen numara
    whatsapp: "905556900444",        // wa.me için, başında + ve 0 olmadan
    adres: "Kartal / İstanbul",
    adresDetay: "Esentepe, Anayurt Cd. 22/A, 34870 Kartal / İstanbul",
    harita: "https://www.google.com/maps/search/?api=1&query=Esentepe%2C+Anayurt+Cd.+22%2FA%2C+34870+Kartal%2F%C4%B0stanbul",
    instagram: "https://www.instagram.com/cutsbyakhi"
  },

  /* Fiyatlar (TL) */
  hizmetler: {
    dukkan: { sac: 400, sakal: 200, sacsakal: 600 },
    vip:    { sac: 700, sakal: 300, sacsakal: 1000 }
  },
  hizmetAdlari: {
    sac: "Saç Tıraşı",
    sakal: "Sakal Tıraşı",
    sacsakal: "Saç + Sakal"
  },
  /* Dakika cinsinden süre; 30 dk'lık dilimlere yukarı yuvarlanır */
  sureler: { sac: 45, sakal: 30, sacsakal: 75 },

  /* Çalışma saatleri */
  saatler: {
    acilis: "09:00",
    kapanis: "20:00",
    dilim: 30,                // dakika
    kapaliGunler: [0],        // 0 = Pazar, 1 = Pazartesi ... 6 = Cumartesi
    gunSayisi: 14             // müşteri kaç gün ilerisine randevu alabilir
  },

  /* Ödeme yöntemleri (adisyon kapatırken) */
  odemeler: ["Nakit", "Havale/EFT"],

  /* IBAN gösterilecekse (isteğe bağlı) */
  iban: "",

  /* ----------------------------------------------------------
     FIREBASE — gerçek randevu için. Boş (null) kalırsa site
     "demo modu"nda çalışır: veri yalnız o tarayıcıda durur.
     Kurulum: README-TESLIM.md → "Firebase kurulumu"
     ---------------------------------------------------------- */
  firebase: {
    apiKey: "AIzaSyD0rpv_KwQjslwHIPL8ykhHvjASlOIl1uk",
    authDomain: "ensar-yalcinoz-berber.firebaseapp.com",
    projectId: "ensar-yalcinoz-berber",
    storageBucket: "ensar-yalcinoz-berber.firebasestorage.app",
    messagingSenderId: "732862921398",
    appId: "1:732862921398:web:e3828084e5dbb06ac3c417"
  },
  /* Örnek:
  firebase: {
    apiKey: "...", authDomain: "...", projectId: "...",
    storageBucket: "...", messagingSenderId: "...", appId: "..."
  },
  */

  /* Yönetici e-postası (Firebase Authentication'da oluşturulan kullanıcı).
     Doluysa panele yalnız PIN ile girilir; PIN = o kullanıcının şifresi (en az 6 hane). */
  adminEmail: "ensaryalcinoz9@gmail.com",

  /* Firestore veritabanı kimliği. Boşsa "(default)" kullanılır. */
  firestoreDb: "",

  /* Demo modunda ilk PIN. Panel → Ayarlar → "PIN değiştir" ile değişir. */
  demoPin: "1234"
};
