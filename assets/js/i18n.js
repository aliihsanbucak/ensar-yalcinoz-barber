/* Dil (TR/EN) ve tema (altın / açık / koyu) tercihleri.
   Yeni metin eklemek için: HTML'de data-i18n="anahtar" ver, aşağıya iki dilde yaz. */
(function () {
  const D = {
    tr: {
      "doc.title": "Ensar Yalçınöz — Erkek Kuaförü & Barber | Kartal, İstanbul",
      "doc.desc": "Kartal'da özel erkek kuaförü. Dükkanda ya da VIP ev hizmetiyle saç, sakal tıraşı. Online randevu oluşturun.",
      "nav.services": "Hizmetler", "nav.exp": "Deneyim", "nav.vip": "VIP Ev", "nav.contact": "İletişim",
      "aria.menu": "Menü", "aria.theme": "Tema", "aria.home": "Ensar Yalçınöz — ana sayfa",
      "theme.altin": "Altın tema", "theme.acik": "Açık tema", "theme.koyu": "Koyu tema",
      "lang.switch": "EN", "lang.aria": "Switch to English",
      "cta.book": "Randevu Oluştur", "cta.vip": "VIP Ev Hizmeti",
      "hero.sr": "Ensar Yalçınöz — Erkek Kuaförü ve Barber, Kartal",
      "hero.lead": "Ustalıkla kesilen saç, çizgisi kusursuz sakal. İster dükkanda, ister kapınızda — size özel, titiz ve zarif bir bakım.",
      "mq.sac": "Saç Tıraşı", "mq.sakal": "Sakal Tıraşı", "mq.sacsakal": "Saç + Sakal", "mq.vip": "VIP Ev Hizmeti",
      "sv.eyebrow": "Hizmetler & Fiyatlar", "sv.title": "Size uygun olanı seçin",
      "sv.desc": "Hizmeti seçin, günü ve saati belirleyin. Randevunuz saniyeler içinde oluşur.",
      "sv.aria": "Hizmet türü", "tab.dukkan": "Dükkanda", "tab.vip": "VIP Ev Hizmeti",
      "svc.sac": "Saç Tıraşı", "svc.sakal": "Sakal Tıraşı", "svc.sacsakal": "Saç + Sakal",
      "card.min": "≈ {n} dakika", "card.select": "Bu hizmeti seç", "card.badge": "EN ÇOK TERCİH",
      "note.vip": "<b>VIP ev hizmeti:</b> Ekipmanımızla adresinize geliriz. Adres bilgisini randevu adımında yazarsınız.",
      "note.shop": "Dükkanda hizmet — Kartal. Randevu saatinde sandalye hazır.",
      "book.title": "Randevunuzu oluşturun", "book.s1": "1 · Gün seçin", "book.s2": "2 · Saat seçin", "book.s3": "3 · Bilgileriniz",
      "book.dayAria": "Gün", "book.timeAria": "Saat",
      "f.name": "Ad Soyad", "f.namePh": "Adınız", "f.phone": "Telefon",
      "f.addr": "Adres (VIP ev hizmeti)", "f.addrPh": "Mahalle, sokak, bina, daire…",
      "f.note": "Not (isteğe bağlı)", "f.notePh": "Eklemek istediğiniz bir şey",
      "book.total": "Toplam", "book.send": "Randevuyu Onayla", "book.saving": "Kaydediliyor…",
      "sum.vip": "VIP Ev Hizmeti", "sum.shop": "Dükkanda", "sum.min": "≈ {n} dk",
      "oz.vip": "VIP ev", "oz.shop": "dükkanda",
      "times.loading": "Yükleniyor…", "times.noday": "Uygun gün yok.", "times.full": "Bu gün için boş saat kalmadı. Başka bir gün seçin.",
      "err.slot": "Lütfen gün ve saat seçin.", "err.name": "Lütfen adınızı ve soyadınızı yazın.",
      "err.phone": "Lütfen geçerli bir telefon numarası yazın.", "err.addr": "VIP ev hizmeti için açık adres gerekli.",
      "err.taken": "Bu saat az önce doldu. Lütfen başka bir saat seçin.",
      "err.save": "Kaydedilemedi. Lütfen tekrar deneyin ya da WhatsApp'tan yazın.",
      "done.title": "Randevunuz alındı", "done.txt": "{oz}. Randevunuz bize ulaştı; gerekirse sizi arayacağız.",
      "done.wa": "WhatsApp ile bildir", "done.again": "Yeni randevu",
      "wa.booked": "Merhaba, ben {ad}. {oz} için randevu oluşturdum.", "wa.hello": "Merhaba, randevu almak istiyorum.",
      "exp.eyebrow": "Deneyim", "exp.title": "Detayda fark yaratan işçilik",
      "exp.1t": "Birebir ilgi", "exp.1p": "Her müşteriye ayrılmış süre. Acele yok, sıra beklemek yok; randevu saatinde sandalye sizin.",
      "exp.2t": "Temiz & steril", "exp.2p": "Her işlemde dezenfekte edilmiş ekipman, tek kullanımlık havlu ve boyunluk.",
      "exp.3t": "Size göre kesim", "exp.3p": "Yüz hatlarınıza ve tarzınıza uygun, bakımı kolay, uzun ömürlü bir görünüm.",
      "vip.eyebrow": "VIP Ev Hizmeti", "vip.title": "Berber kapınıza gelsin",
      "vip.desc": "Zamanınız değerli. Ekipmanıyla birlikte evinize gelir, rahatlığınızda hizmet veririz.",
      "vip.1t": "Hizmeti seçin", "vip.1p": "VIP sekmesinden saç, sakal veya ikisini birden seçin.",
      "vip.2t": "Gün & saat", "vip.2p": "Size uyan boş saati seçip adresinizi yazın.",
      "vip.3t": "Biz gelelim", "vip.3p": "Randevu saatinde ekipmanımızla kapınızda oluruz.",
      "vip.4t": "Keyfini çıkarın", "vip.4p": "Ödeme nakit veya havale/EFT ile hizmet sonunda yapılır.",
      "vip.cta": "VIP Randevu Al",
      "ct.eyebrow": "İletişim", "ct.title": "Bize ulaşın", "ct.addr": "Adres", "ct.wa": "WhatsApp'tan Yaz",
      "ct.map": "Yol Tarifi", "ct.hours": "Çalışma Saatleri", "ct.closed": "Kapalı",
      "foot.admin": "Yönetim",
      "demo": "DEMO MODU — randevular yalnızca bu tarayıcıda tutulur. Yayına almadan önce Firebase bağlanmalı (README-TESLIM.md).",
      days: ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"],
      daysShort: ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"],
      months: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
    },
    en: {
      "doc.title": "Ensar Yalçınöz — Men's Barber | Kartal, Istanbul",
      "doc.desc": "Private men's barber in Kartal, Istanbul. Haircut and beard trim in the shop or with our VIP home service. Book online.",
      "nav.services": "Services", "nav.exp": "Experience", "nav.vip": "VIP Home", "nav.contact": "Contact",
      "aria.menu": "Menu", "aria.theme": "Theme", "aria.home": "Ensar Yalçınöz — home",
      "theme.altin": "Gold theme", "theme.acik": "Light theme", "theme.koyu": "Dark theme",
      "lang.switch": "TR", "lang.aria": "Türkçeye geç",
      "cta.book": "Book Now", "cta.vip": "VIP Home Service",
      "hero.sr": "Ensar Yalçınöz — Men's Barber, Kartal",
      "hero.lead": "Masterfully cut hair, a flawlessly lined beard. In the shop or at your door — precise, refined care made for you.",
      "mq.sac": "Haircut", "mq.sakal": "Beard Trim", "mq.sacsakal": "Haircut + Beard", "mq.vip": "VIP Home Service",
      "sv.eyebrow": "Services & Prices", "sv.title": "Choose what suits you",
      "sv.desc": "Pick a service, then a day and time. Your booking is ready in seconds.",
      "sv.aria": "Service type", "tab.dukkan": "In the Shop", "tab.vip": "VIP Home Service",
      "svc.sac": "Haircut", "svc.sakal": "Beard Trim", "svc.sacsakal": "Haircut + Beard",
      "card.min": "≈ {n} minutes", "card.select": "Select", "card.badge": "MOST POPULAR",
      "note.vip": "<b>VIP home service:</b> We come to your address with our equipment. You'll enter the address in the booking step.",
      "note.shop": "In-shop service — Kartal. Your chair is ready at your appointment time.",
      "book.title": "Book your appointment", "book.s1": "1 · Choose a day", "book.s2": "2 · Choose a time", "book.s3": "3 · Your details",
      "book.dayAria": "Day", "book.timeAria": "Time",
      "f.name": "Full name", "f.namePh": "Your name", "f.phone": "Phone",
      "f.addr": "Address (VIP home service)", "f.addrPh": "Street, building, apartment…",
      "f.note": "Note (optional)", "f.notePh": "Anything you'd like to add",
      "book.total": "Total", "book.send": "Confirm Booking", "book.saving": "Saving…",
      "sum.vip": "VIP Home Service", "sum.shop": "In the Shop", "sum.min": "≈ {n} min",
      "oz.vip": "VIP home", "oz.shop": "in shop",
      "times.loading": "Loading…", "times.noday": "No available days.", "times.full": "No free slots left on this day. Please choose another day.",
      "err.slot": "Please choose a day and a time.", "err.name": "Please enter your full name.",
      "err.phone": "Please enter a valid phone number.", "err.addr": "A full address is required for VIP home service.",
      "err.taken": "This slot was just taken. Please choose another time.",
      "err.save": "Couldn't save your booking. Please try again or message us on WhatsApp.",
      "done.title": "You're booked", "done.txt": "{oz}. We've received your booking and will call you if needed.",
      "done.wa": "Notify via WhatsApp", "done.again": "New booking",
      "wa.booked": "Hello, this is {ad}. I booked {oz}.", "wa.hello": "Hello, I'd like to book an appointment.",
      "exp.eyebrow": "Experience", "exp.title": "Craftsmanship in every detail",
      "exp.1t": "One-on-one attention", "exp.1p": "Dedicated time for every client. No rush, no queue — at your appointment time, the chair is yours.",
      "exp.2t": "Clean & sterile", "exp.2p": "Disinfected tools for every service, single-use towels and neck strips.",
      "exp.3t": "A cut made for you", "exp.3p": "A look that suits your face and style — easy to maintain and long-lasting.",
      "vip.eyebrow": "VIP Home Service", "vip.title": "Your barber, at your door",
      "vip.desc": "Your time is valuable. We come to your home with full equipment and serve you in comfort.",
      "vip.1t": "Choose a service", "vip.1p": "Pick a haircut, beard trim or both from the VIP tab.",
      "vip.2t": "Day & time", "vip.2p": "Choose a free slot that suits you and enter your address.",
      "vip.3t": "We come to you", "vip.3p": "We arrive at your door with our equipment at your appointment time.",
      "vip.4t": "Enjoy", "vip.4p": "Pay in cash or by bank transfer after the service.",
      "vip.cta": "Book VIP",
      "ct.eyebrow": "Contact", "ct.title": "Get in touch", "ct.addr": "Address", "ct.wa": "Message on WhatsApp",
      "ct.map": "Directions", "ct.hours": "Opening Hours", "ct.closed": "Closed",
      "foot.admin": "Admin",
      "demo": "DEMO MODE — bookings are stored in this browser only. Connect Firebase before going live (README-TESLIM.md).",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    }
  };

  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let lang = store("ey_lang") || ((navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en");
  if (!D[lang]) lang = "tr";

  function t(key, vars) {
    let s = (D[lang] && D[lang][key]) ?? D.tr[key] ?? key;
    if (vars && typeof s === "string") s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
    return s;
  }
  function apply(root = document) {
    document.documentElement.lang = lang;
    root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    root.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    root.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    root.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    root.querySelectorAll("[data-i18n-title]").forEach((el) => (el.title = t(el.dataset.i18nTitle)));
    if (document.querySelector('meta[name="description"]') && D[lang]["doc.desc"] && root === document && document.body.dataset.page === "site") {
      document.title = t("doc.title");
      document.querySelector('meta[name="description"]').content = t("doc.desc");
    }
  }
  function setLang(l) {
    if (!D[l] || l === lang) return;
    lang = l; store("ey_lang", l); apply();
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  }

  /* ---- tema ---- */
  const THEMES = ["altin", "acik", "koyu"];
  function theme() { return document.documentElement.dataset.theme || "altin"; }
  function setTheme(th) {
    if (!THEMES.includes(th)) th = "altin";
    document.documentElement.dataset.theme = th; store("ey_theme", th);
    document.querySelectorAll(".theme-sw button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === th));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#070707";
  }
  function wire() {
    document.querySelectorAll(".theme-sw button").forEach((b) => (b.onclick = () => setTheme(b.dataset.t)));
    document.querySelectorAll(".lang").forEach((b) => (b.onclick = () => setLang(lang === "tr" ? "en" : "tr")));
    setTheme(theme());
    apply();
  }

  window.I18N = { t, apply, setLang, get lang() { return lang; }, list: (k) => D[lang][k] || D.tr[k], setTheme, wire };
})();
