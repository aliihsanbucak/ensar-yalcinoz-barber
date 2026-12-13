/* Veri katmanı: Firebase yoksa tarayıcıda (demo), varsa Firestore.
   Site ve panel yalnız bu arayüzü kullanır. */
(function () {
  const C = window.BERBER_CONFIG;
  const FB = C.firebase;
  const KEY = "ey_berber_v1";

  /* ---------- yardımcılar ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => toDateStr(new Date());
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const slotCount = (dk, dilim) => Math.max(1, Math.ceil(dk / dilim));

  function defaultSettings() {
    return {
      hizmetler: JSON.parse(JSON.stringify(C.hizmetler)),
      saatler: JSON.parse(JSON.stringify(C.saatler)),
      telefon: C.marka.telefon,
      whatsapp: C.marka.whatsapp
    };
  }
  function mergeSettings(s) {
    const d = defaultSettings();
    if (!s) return d;
    return {
      hizmetler: { dukkan: { ...d.hizmetler.dukkan, ...(s.hizmetler?.dukkan || {}) }, vip: { ...d.hizmetler.vip, ...(s.hizmetler?.vip || {}) } },
      saatler: { ...d.saatler, ...(s.saatler || {}) },
      telefon: s.telefon || d.telefon,
      whatsapp: s.whatsapp || d.whatsapp
    };
  }

  /* Bir randevunun kapladığı dilim saatleri */
  function slotsOf(time, service, settings) {
    const dilim = settings.saatler.dilim || 30;
    const n = slotCount(C.sureler[service] || 30, dilim);
    const out = [];
    for (let i = 0; i < n; i++) out.push(fromMin(toMin(time) + i * dilim));
    return out;
  }

  /* ============ YEREL (DEMO) SÜRÜCÜ ============ */
  const Local = {
    mode: "demo",
    _load() {
      try { return JSON.parse(localStorage.getItem(KEY)) || { settings: null, appointments: [], tickets: [], slots: {} }; }
      catch (e) { return { settings: null, appointments: [], tickets: [], slots: {} }; }
    },
    _save(db) { localStorage.setItem(KEY, JSON.stringify(db)); },
    async init() {},
    async getSettings() { return mergeSettings(this._load().settings); },
    async saveSettings(s) { const db = this._load(); db.settings = s; this._save(db); },
    async takenSlots(date) {
      const db = this._load();
      return Object.keys(db.slots).filter((k) => k.startsWith(date + "_")).map((k) => k.split("_")[1]);
    },
    async createAppointment(a, settings) {
      const db = this._load();
      const need = slotsOf(a.time, a.service, settings);
      if (need.some((t) => db.slots[`${a.date}_${t}`])) throw new Error("slot-dolu");
      const rec = { ...a, id: uid(), status: a.status || "bekliyor", createdAt: Date.now() };
      need.forEach((t) => (db.slots[`${a.date}_${t}`] = rec.id));
      db.appointments.push(rec);
      this._save(db);
      return rec;
    },
    async listAppointments(from, to) {
      const db = this._load();
      return db.appointments.filter((a) => a.date >= from && a.date <= to);
    },
    async updateAppointment(id, patch, settings) {
      const db = this._load();
      const a = db.appointments.find((x) => x.id === id);
      if (!a) return;
      Object.assign(a, patch);
      if (patch.status === "iptal") {
        Object.keys(db.slots).forEach((k) => { if (db.slots[k] === id) delete db.slots[k]; });
      }
      this._save(db);
      return a;
    },
    async listTickets(from, to) {
      const db = this._load();
      return db.tickets.filter((t) => t.date >= from && t.date <= to);
    },
    async listOpenTickets() { return this._load().tickets.filter((t) => t.status === "acik"); },
    async getTicket(id) { return this._load().tickets.find((t) => t.id === id) || null; },
    async saveTicket(t) {
      const db = this._load();
      if (!t.id) { t.id = uid(); db.tickets.push(t); }
      else { const i = db.tickets.findIndex((x) => x.id === t.id); if (i >= 0) db.tickets[i] = t; else db.tickets.push(t); }
      this._save(db);
      return t;
    },
    async deleteTicket(id) { const db = this._load(); db.tickets = db.tickets.filter((t) => t.id !== id); this._save(db); },
    /* giriş */
    async _pinOk(pin) {
      const saved = localStorage.getItem("ey_pin_hash");
      return saved ? saved === (await sha256(pin)) : String(pin) === String(C.demoPin);
    },
    async login(_email, pin) {
      if (!(await this._pinOk(pin))) throw new Error("hatali-giris");
      sessionStorage.setItem("ey_admin", "1");
    },
    async changePin(oldPin, newPin) {
      if (!(await this._pinOk(oldPin))) throw new Error("eski-pin");
      localStorage.setItem("ey_pin_hash", await sha256(newPin));
    },
    async resetPin() { throw new Error("demo"); },
    pinIsDefault() { return !localStorage.getItem("ey_pin_hash"); },
    async logout() { sessionStorage.removeItem("ey_admin"); },
    isLoggedIn() { return Promise.resolve(sessionStorage.getItem("ey_admin") === "1"); },
    onChange(cb) { window.addEventListener("storage", (e) => { if (e.key === KEY) cb(); }); },
    async resetDemo() { localStorage.removeItem(KEY); }
  };

  /* ============ FIREBASE SÜRÜCÜSÜ ============ */
  const V = "10.14.1";
  const Fire = {
    mode: "canli",
    async init() {
      const [app, fs, au] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
        import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`)
      ]);
      this.fs = fs; this.au = au;
      this.app = app.initializeApp(FB);
      this.db = C.firestoreDb ? fs.getFirestore(this.app, C.firestoreDb) : fs.getFirestore(this.app);
      this.auth = au.getAuth(this.app);
    },
    async getSettings() {
      try {
        const snap = await this.fs.getDoc(this.fs.doc(this.db, "settings", "main"));
        return mergeSettings(snap.exists() ? snap.data() : null);
      } catch (e) { return mergeSettings(null); }
    },
    async saveSettings(s) { await this.fs.setDoc(this.fs.doc(this.db, "settings", "main"), s); },
    async takenSlots(date) {
      const q = this.fs.query(this.fs.collection(this.db, "slots"), this.fs.where("date", "==", date));
      const snap = await this.fs.getDocs(q);
      return snap.docs.map((d) => d.data().time);
    },
    async createAppointment(a, settings) {
      const { doc, writeBatch } = this.fs;
      const need = slotsOf(a.time, a.service, settings);
      const id = uid();
      const rec = { ...a, id, status: a.status || "bekliyor", createdAt: Date.now() };
      /* Tek atomik yazım: dilim kilitleri + randevu. Dilimlerden biri doluysa
         (kural yalnız "create"e izin verir) tamamı reddedilir, yarım kilit kalmaz. */
      const batch = writeBatch(this.db);
      need.forEach((t) => batch.set(doc(this.db, "slots", `${a.date}_${t.replace(":", "")}`), { date: a.date, time: t, aid: id, ts: Date.now() }));
      batch.set(doc(this.db, "appointments", id), rec);
      try { await batch.commit(); }
      catch (e) { console.warn(e); throw new Error(e && e.code === "permission-denied" ? "slot-dolu" : "kayit-hatasi"); }
      return rec;
    },
    async listAppointments(from, to) {
      const { collection, query, where, getDocs } = this.fs;
      const q = query(collection(this.db, "appointments"), where("date", ">=", from), where("date", "<=", to));
      return (await getDocs(q)).docs.map((d) => d.data());
    },
    async updateAppointment(id, patch) {
      const { doc, updateDoc, getDocs, query, collection, where, deleteDoc } = this.fs;
      await updateDoc(doc(this.db, "appointments", id), patch);
      if (patch.status === "iptal") {
        const snap = await getDocs(query(collection(this.db, "slots"), where("aid", "==", id)));
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      }
    },
    async listTickets(from, to) {
      const { collection, query, where, getDocs } = this.fs;
      const q = query(collection(this.db, "tickets"), where("date", ">=", from), where("date", "<=", to));
      return (await getDocs(q)).docs.map((d) => d.data());
    },
    async listOpenTickets() {
      const { collection, query, where, getDocs } = this.fs;
      const q = query(collection(this.db, "tickets"), where("status", "==", "acik"));
      return (await getDocs(q)).docs.map((d) => d.data());
    },
    async getTicket(id) {
      const snap = await this.fs.getDoc(this.fs.doc(this.db, "tickets", id));
      return snap.exists() ? snap.data() : null;
    },
    async saveTicket(t) {
      if (!t.id) t.id = uid();
      await this.fs.setDoc(this.fs.doc(this.db, "tickets", t.id), t);
      return t;
    },
    async deleteTicket(id) { await this.fs.deleteDoc(this.fs.doc(this.db, "tickets", id)); },
    async login(email, pw) {
      try { await this.au.signInWithEmailAndPassword(this.auth, C.adminEmail || email, pw); }
      catch (e) { throw new Error(e && e.code === "auth/too-many-requests" ? "cok-deneme" : "hatali-giris"); }
    },
    async changePin(oldPin, newPin) {
      const u = this.auth.currentUser; if (!u) throw new Error("oturum-yok");
      try { await this.au.reauthenticateWithCredential(u, this.au.EmailAuthProvider.credential(u.email, oldPin)); }
      catch (e) { throw new Error("eski-pin"); }
      await this.au.updatePassword(u, newPin);
    },
    async resetPin(email) {
      const to = C.adminEmail || email; if (!to) throw new Error("eposta-yok");
      await this.au.sendPasswordResetEmail(this.auth, to);
    },
    pinIsDefault() { return false; },
    async logout() { await this.au.signOut(this.auth); },
    isLoggedIn() {
      return new Promise((res) => { const un = this.au.onAuthStateChanged(this.auth, (u) => { un(); res(!!u); }); });
    },
    onChange() {},
    async resetDemo() {}
  };

  async function sha256(txt) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ey-berber:" + txt));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  const driver = FB ? Fire : Local;

  window.Store = {
    driver,
    get mode() { return driver.mode; },
    init: () => driver.init(),
    getSettings: () => driver.getSettings(),
    saveSettings: (s) => driver.saveSettings(s),
    takenSlots: (d) => driver.takenSlots(d),
    createAppointment: async (a) => driver.createAppointment(a, await driver.getSettings()),
    listAppointments: (f, t) => driver.listAppointments(f, t),
    updateAppointment: (id, p) => driver.updateAppointment(id, p),
    listTickets: (f, t) => driver.listTickets(f, t),
    listOpenTickets: () => driver.listOpenTickets(),
    getTicket: (id) => driver.getTicket(id),
    saveTicket: (t) => driver.saveTicket(t),
    deleteTicket: (id) => driver.deleteTicket(id),
    login: (a, b) => driver.login(a, b),
    changePin: (a, b) => driver.changePin(a, b),
    resetPin: (e) => driver.resetPin(e),
    pinIsDefault: () => driver.pinIsDefault(),
    pinMin: FB ? 6 : 4,
    pinOnly: !FB || !!C.adminEmail,
    logout: () => driver.logout(),
    isLoggedIn: () => driver.isLoggedIn(),
    onChange: (cb) => driver.onChange(cb),
    resetDemo: () => driver.resetDemo(),
    util: { pad, toDateStr, todayStr, toMin, fromMin, slotCount, slotsOf, mergeSettings }
  };
})();
