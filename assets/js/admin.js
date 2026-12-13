(async function () {
  const C = window.BERBER_CONFIG, S = window.Store, U = S.util;
  const $ = (s, r = document) => r.querySelector(s);
  const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const TL = (n) => Number(n || 0).toLocaleString("tr-TR") + " ₺";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (ds) => { const d = new Date(ds + "T12:00"); return `${d.getDate()} ${AY[d.getMonth()]} ${GUN[d.getDay()]}`; };
  const addDays = (ds, n) => { const d = new Date(ds + "T12:00"); d.setDate(d.getDate() + n); return U.toDateStr(d); };
  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 2400); };

  const st = { tab: "bugun", date: U.todayStr(), settings: null, appts: [], openTickets: [], range: "bugun", rFrom: U.todayStr(), rTo: U.todayStr() };

  try { await S.init(); } catch (e) { console.error(e); alert("Firebase başlatılamadı: config.js kontrol edin."); }

  /* ---------- giriş ---------- */
  window.I18N.wire();
  const demo = S.mode === "demo";
  const pinOnly = S.pinOnly;
  $("#loginHint").textContent = demo
    ? (S.pinIsDefault() ? "Demo modu — ilk PIN 1234. Girdikten sonra Ayarlar'dan değiştirin." : "PIN'inizi girin.")
    : (pinOnly ? "PIN'inizi girin." : "Yönetici e-postası ve şifresi ile giriş yapın.");
  $("#emailF").hidden = pinOnly; $("#lEmail").required = !pinOnly;
  $("#lPwLbl").textContent = pinOnly ? "PIN" : "Şifre";
  if (pinOnly) { $("#lPw").inputMode = "numeric"; $("#lPw").autocomplete = "current-password"; }
  $("#forgot").hidden = demo;
  $("#forgot").onclick = async () => {
    try { await S.resetPin($("#lEmail").value.trim()); $("#lErr").textContent = "Sıfırlama bağlantısı yönetici e-postasına gönderildi."; }
    catch (e) { $("#lErr").textContent = e.message === "eposta-yok" ? "Önce e-posta adresini yazın." : "Gönderilemedi, biraz sonra tekrar deneyin."; }
  };
  $("#demoNote").hidden = !demo;

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#lErr").textContent = "";
    try { await S.login($("#lEmail").value.trim(), $("#lPw").value); await enter(); }
    catch (err) { $("#lErr").textContent = err.message === "cok-deneme" ? "Çok fazla deneme. Birkaç dakika sonra tekrar deneyin." : (pinOnly ? "PIN hatalı." : "E-posta ya da şifre hatalı."); }
  });
  $("#logout").onclick = async () => { await S.logout(); location.reload(); };

  async function enter() {
    $("#login").hidden = true; $("#app").hidden = false;
    st.settings = await S.getSettings();
    await render(true);
    setInterval(() => { if (!$("#dlg").open && !document.hidden && st.tab !== "ayar") render(); }, 20000);
    S.onChange(() => { if (!$("#dlg").open) render(); });
  }
  if (await S.isLoggedIn()) await enter(); else $("#login").hidden = false;

  $("#dlgBody").addEventListener("submit", (e) => e.preventDefault());

  /* ---------- sekmeler ---------- */
  $("#atabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-t]"); if (!b) return;
    st.tab = b.dataset.t;
    document.querySelectorAll("#atabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
    render(true);
  });

  async function loadOpen() {
    st.openTickets = await S.listOpenTickets();
    const c = $("#openCount"); c.hidden = !st.openTickets.length; c.textContent = st.openTickets.length;
  }

  async function render(scrollTop) {
    await loadOpen();
    const pane = $("#pane");
    if (st.tab === "bugun") await viewAppts(pane);
    else if (st.tab === "adisyon") await viewTickets(pane);
    else if (st.tab === "tahsilat") await viewCollect(pane);
    else viewSettings(pane);
    if (scrollTop) scrollTo(0, 0);
  }

  /* ============ RANDEVULAR ============ */
  async function viewAppts(pane) {
    const all = await S.listAppointments(st.date, st.date);
    st.appts = all.sort((a, b) => a.time.localeCompare(b.time));
    const aktif = st.appts.filter((a) => a.status !== "iptal");
    const beklenen = aktif.reduce((s, a) => s + Number(a.price || 0), 0);
    const bugunStr = U.todayStr();
    pane.innerHTML = `
      <div class="bar">
        <div class="datenav">
          <button id="dPrev" aria-label="Önceki gün">‹</button>
          <h2>${fmtDate(st.date)}${st.date === bugunStr ? ' <span class="pill ok">Bugün</span>' : ""}</h2>
          <button id="dNext" aria-label="Sonraki gün">›</button>
          <input type="date" id="dPick" value="${st.date}" aria-label="Tarih seç">
          ${st.date !== bugunStr ? '<button class="btn sm" id="dToday" style="width:auto">Bugün</button>' : ""}
        </div>
      </div>
      <div class="stats">
        <div class="stat"><small>Randevu</small><b>${aktif.length}</b></div>
        <div class="stat"><small>VIP ev</small><b>${aktif.filter((a) => a.mode === "vip").length}</b></div>
        <div class="stat"><small>İptal</small><b>${st.appts.length - aktif.length}</b></div>
        <div class="stat"><small>Beklenen ciro</small><b>${TL(beklenen)}</b></div>
      </div>
      <div class="list">${st.appts.length ? st.appts.map(apptHTML).join("") : '<div class="empty-s">Bu gün için randevu yok.</div>'}</div>
      <div class="fabadd"><button class="btn solid" id="newAppt">+ Manuel Randevu</button><button class="btn" id="newTicket" style="background:var(--card)">+ Adisyon</button></div>`;
    $("#dPrev").onclick = () => { st.date = addDays(st.date, -1); render(); };
    $("#dNext").onclick = () => { st.date = addDays(st.date, 1); render(); };
    $("#dPick").onchange = (e) => { if (e.target.value) { st.date = e.target.value; render(); } };
    if ($("#dToday")) $("#dToday").onclick = () => { st.date = bugunStr; render(); };
    $("#newAppt").onclick = () => apptDialog();
    $("#newTicket").onclick = () => ticketDialog(null);
    pane.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => apptAction(b.dataset.act, b.dataset.id)));
  }
  function waLink(a) {
    let n = String(a.phone).replace(/\D/g, "");
    if (n.startsWith("0")) n = "9" + n; else if (n.length === 10) n = "90" + n;
    const msg = `Merhaba ${a.name}, ${fmtDate(a.date)} saat ${a.time} ${C.hizmetAdlari[a.service]}${a.mode === "vip" ? " (VIP ev hizmeti)" : ""} randevunuz onaylanmıştır. — ${C.marka.ad}`;
    return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
  }
  function apptHTML(a) {
    const cancelled = a.status === "iptal";
    const durum = cancelled ? '<span class="pill no">İptal</span>' : a.status === "geldi" ? '<span class="pill ok">Geldi</span>' : a.status === "bekliyor" ? '<span class="pill new">Yeni</span>' : '<span class="pill">Onaylı</span>';
    return `<div class="item ${cancelled ? "iptal" : ""}">
      <div class="tm">${esc(a.time)}<small>${a.duration || ""} dk</small></div>
      <div>
        <h3>${esc(a.name)}${a.mode === "vip" ? '<span class="pill vip">VIP ev</span>' : ""}${durum}${a.source === "manuel" ? '<span class="pill">manuel</span>' : ""}</h3>
        <div class="meta"><span>${esc(C.hizmetAdlari[a.service])} · ${TL(a.price)}</span>
          <a href="tel:${esc(a.phone)}">${esc(a.phone)}</a>
          ${a.address ? `<span>📍 ${esc(a.address)}</span>` : ""}${a.note ? `<span>“${esc(a.note)}”</span>` : ""}</div>
      </div>
      <div class="acts">${cancelled ? "" : `
        ${a.status === "bekliyor" ? `<button class="btn sm" data-act="onayla" data-id="${a.id}">Onayla</button>` : ""}
        ${a.phone ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="${waLink(a)}">WhatsApp</a>` : ""}
        ${a.ticketId ? `<button class="btn sm" data-act="ticket" data-id="${a.id}">Adisyonu aç</button>` : `<button class="btn sm solid" data-act="geldi" data-id="${a.id}">Geldi · Adisyon</button>`}
        <button class="btn sm danger" data-act="iptal" data-id="${a.id}">İptal</button>`}
      </div></div>`;
  }
  async function apptAction(act, id) {
    const a = st.appts.find((x) => x.id === id); if (!a) return;
    if (act === "onayla") {
      await S.updateAppointment(id, { status: "onayli" }); toast("Randevu onaylandı"); render();
    } else if (act === "iptal") {
      if (!confirm(`${a.name} (${a.time}) randevusu iptal edilsin mi? Saat tekrar boşalır.`)) return;
      await S.updateAppointment(id, { status: "iptal" }); toast("Randevu iptal edildi"); render();
    } else if (act === "geldi") {
      const t = await S.saveTicket({
        date: U.todayStr(), appointmentId: id, customer: a.name, mode: a.mode, status: "acik",
        items: [{ name: `${C.hizmetAdlari[a.service]}${a.mode === "vip" ? " (VIP ev)" : ""}`, price: Number(a.price), qty: 1 }],
        discount: 0, payment: "", openedAt: Date.now()
      });
      await S.updateAppointment(id, { status: "geldi", ticketId: t.id });
      toast("Adisyon açıldı"); await render(); ticketDialog(t.id);
    } else if (act === "ticket") {
      const tk = await S.getTicket(a.ticketId);
      if (tk) ticketDialog(tk.id, tk); else toast("Adisyon bulunamadı");
    }
  }

  /* ---------- manuel randevu ---------- */
  async function apptDialog() {
    st.settings = await S.getSettings();
    const dlg = $("#dlg"), body = $("#dlgBody");
    const fiy = st.settings.hizmetler;
    body.innerHTML = `<h3>Manuel randevu</h3>
      <div class="grid2">
        <div class="field"><label for="mDate">Tarih</label><input type="date" id="mDate" value="${st.date}"></div>
        <div class="field"><label for="mTime">Saat</label><select id="mTime"></select></div>
        <div class="field"><label for="mMode">Tür</label><select id="mMode"><option value="dukkan">Dükkanda</option><option value="vip">VIP ev hizmeti</option></select></div>
        <div class="field"><label for="mServ">Hizmet</label><select id="mServ"></select></div>
        <div class="field"><label for="mAd">Ad Soyad</label><input id="mAd"></div>
        <div class="field"><label for="mTel">Telefon</label><input id="mTel" type="tel"></div>
        <div class="field full" id="mAdrW" hidden><label for="mAdr">Adres</label><textarea id="mAdr"></textarea></div>
        <div class="field full"><label for="mNot">Not</label><input id="mNot"></div>
      </div><p class="err" id="mErr" role="alert"></p>
      <div class="drow"><button type="button" class="btn ghost" id="mCancel">Vazgeç</button><button type="button" class="btn solid" id="mSave">Kaydet</button></div>`;
    const fillServ = () => { $("#mServ").innerHTML = ["sac", "sakal", "sacsakal"].map((k) => `<option value="${k}">${C.hizmetAdlari[k]} — ${TL(fiy[$("#mMode").value][k])}</option>`).join(""); $("#mAdrW").hidden = $("#mMode").value !== "vip"; fillTimes(); };
    const fillTimes = async () => {
      const h = st.settings.saatler, dilim = h.dilim, need = U.slotCount(C.sureler[$("#mServ").value || "sac"], dilim);
      const taken = new Set(await S.takenSlots($("#mDate").value));
      let o = "";
      for (let m = U.toMin(h.acilis); m + need * dilim <= U.toMin(h.kapanis); m += dilim) {
        let ok = true; for (let i = 0; i < need; i++) if (taken.has(U.fromMin(m + i * dilim))) ok = false;
        o += `<option value="${U.fromMin(m)}" ${ok ? "" : "disabled"}>${U.fromMin(m)}${ok ? "" : " (dolu)"}</option>`;
      }
      $("#mTime").innerHTML = o;
    };
    $("#mMode").onchange = fillServ; $("#mServ").onchange = fillTimes; $("#mDate").onchange = fillTimes;
    fillServ();
    $("#mCancel").onclick = () => dlg.close();
    $("#mSave").onclick = async () => {
      const ad = $("#mAd").value.trim(), mode = $("#mMode").value, serv = $("#mServ").value;
      if (!ad) return ($("#mErr").textContent = "Ad soyad yazın.");
      if (!$("#mTime").value) return ($("#mErr").textContent = "Boş saat yok.");
      if (mode === "vip" && !$("#mAdr").value.trim()) return ($("#mErr").textContent = "VIP için adres yazın.");
      try {
        await S.createAppointment({ date: $("#mDate").value, time: $("#mTime").value, mode, service: serv, price: fiy[mode][serv], duration: C.sureler[serv], name: ad, phone: $("#mTel").value.trim(), address: mode === "vip" ? $("#mAdr").value.trim() : "", note: $("#mNot").value.trim(), source: "manuel", status: "onayli" });
        dlg.close(); st.date = $("#mDate").value; toast("Randevu eklendi"); render();
      } catch (e) { $("#mErr").textContent = e.message === "slot-dolu" ? "Bu saat dolu." : "Kaydedilemedi."; }
    };
    dlg.showModal();
  }

  /* ============ ADİSYONLAR ============ */
  const ticketTotal = (t) => Math.max(0, t.items.reduce((s, i) => s + i.price * i.qty, 0) - Number(t.discount || 0));
  async function viewTickets(pane) {
    const today = U.todayStr();
    const closed = (await S.listTickets(today, today)).filter((t) => t.status === "kapali").sort((a, b) => b.closedAt - a.closedAt);
    const open = st.openTickets.sort((a, b) => a.openedAt - b.openedAt);
    const row = (t) => `<div class="item" style="grid-template-columns:1fr auto">
        <div><h3>${esc(t.customer || "Müşteri")}${t.mode === "vip" ? '<span class="pill vip">VIP ev</span>' : ""}${t.date !== today ? `<span class="pill">${fmtDate(t.date)}</span>` : ""}</h3>
        <div class="meta"><span>${t.items.map((i) => esc(i.name) + (i.qty > 1 ? " ×" + i.qty : "")).join(", ")}</span>${t.status === "kapali" ? `<span>${esc(t.payment)}</span>` : ""}</div></div>
        <div class="acts"><b style="font-family:var(--serif);font-size:1.6rem;color:var(--gold-hi);align-self:center">${TL(ticketTotal(t))}</b>
        <button class="btn sm ${t.status === "acik" ? "solid" : ""}" data-tid="${t.id}">${t.status === "acik" ? "Aç / Kapat" : "Görüntüle"}</button></div></div>`;
    pane.innerHTML = `
      <div class="bar"><h2 style="font-size:2rem">Açık Adisyonlar</h2><button class="btn solid" id="newT">+ Yeni Adisyon</button></div>
      <div class="list" style="margin-bottom:34px">${open.length ? open.map(row).join("") : '<div class="empty-s">Açık adisyon yok.</div>'}</div>
      <div class="bar"><h2 style="font-size:2rem">Bugün Kapananlar</h2></div>
      <div class="list">${closed.length ? closed.map(row).join("") : '<div class="empty-s">Bugün kapanan adisyon yok.</div>'}</div>`;
    $("#newT").onclick = () => ticketDialog(null);
    const map = new Map([...open, ...closed].map((t) => [t.id, t]));
    pane.querySelectorAll("[data-tid]").forEach((b) => (b.onclick = () => ticketDialog(b.dataset.tid, map.get(b.dataset.tid))));
  }

  async function ticketDialog(id, known) {
    st.settings = await S.getSettings();
    let t = known;
    if (id && !t) t = await S.getTicket(id);
    if (!t) t = { date: U.todayStr(), customer: "", mode: "dukkan", status: "acik", items: [], discount: 0, payment: "", openedAt: Date.now() };
    t = JSON.parse(JSON.stringify(t));
    const dlg = $("#dlg"), body = $("#dlgBody"), fiy = st.settings.hizmetler;
    const closed = t.status === "kapali";
    const draw = () => {
      const sub = t.items.reduce((s, i) => s + i.price * i.qty, 0);
      body.innerHTML = `<h3>${closed ? "Adisyon (kapalı)" : t.id ? "Adisyon" : "Yeni adisyon"}</h3>
        <div class="field"><label for="tCust">Müşteri</label><input id="tCust" value="${esc(t.customer)}" ${closed ? "disabled" : ""} placeholder="Ad soyad (isteğe bağlı)"></div>
        ${closed ? "" : `<p class="lbl" style="margin-top:16px">Hızlı ekle</p><div class="chips">
          ${["dukkan", "vip"].flatMap((m) => ["sac", "sakal", "sacsakal"].map((k) => `<button type="button" class="chip" data-add="${m}:${k}">${C.hizmetAdlari[k]}${m === "vip" ? " (VIP)" : ""} · ${fiy[m][k]}</button>`)).join("")}</div>
          <div class="grid2" style="grid-template-columns:2fr 1fr auto;align-items:end"><div class="field"><label for="cName">Ürün / ek hizmet</label><input id="cName" placeholder="Örn. Bakım, maske, ürün"></div><div class="field"><label for="cPr">Fiyat</label><input id="cPr" type="number" min="0" inputmode="numeric"></div><button type="button" class="btn sm" id="cAdd" style="height:50px">Ekle</button></div>`}
        <div class="lines">${t.items.length ? t.items.map((i, n) => `<div class="line"><span>${esc(i.name)}</span>
          <span class="qty">${closed ? "×" + i.qty : `<button type="button" data-q="${n}:-1">−</button>${i.qty}<button type="button" data-q="${n}:1">+</button>`}</span>
          <b>${TL(i.price * i.qty)}</b>${closed ? "<span></span>" : `<button type="button" class="xb" data-x="${n}" aria-label="Sil">✕</button>`}</div>`).join("") : '<div class="line"><span class="mut">Henüz kalem yok.</span></div>'}</div>
        <div class="sumrow"><span>Ara toplam</span><span>${TL(sub)}</span></div>
        <div class="sumrow"><span>İndirim</span>${closed ? `<span>−${TL(t.discount)}</span>` : `<input id="tDisc" type="number" min="0" value="${t.discount || 0}" style="width:110px;padding:8px">`}</div>
        <div class="sumrow big"><span>Toplam</span><span>${TL(Math.max(0, sub - Number(t.discount || 0)))}</span></div>
        ${closed ? `<p class="mut">Ödeme: <b style="color:var(--gold-hi)">${esc(t.payment)}</b></p>` : `<p class="lbl" style="margin-top:18px">Ödeme yöntemi</p>
          <div class="opts">${C.odemeler.map((o, n) => `<label class="opt"><input type="radio" name="pay" value="${esc(o)}" ${t.payment === o ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`}
        <p class="err" id="tErr" role="alert"></p>
        <div class="drow">
          <button type="button" class="btn ghost" id="tClose">Kapat</button>
          ${closed ? `<button type="button" class="btn" id="tReopen">Yeniden aç</button>` : `${t.id ? '<button type="button" class="btn danger" id="tDel">Sil</button>' : ""}<button type="button" class="btn" id="tSave">Kaydet</button><button type="button" class="btn solid" id="tPay">Tahsil Et &amp; Kapat</button>`}
        </div>`;
      wire();
    };
    const sync = () => { if ($("#tCust")) t.customer = $("#tCust").value; if ($("#tDisc")) t.discount = Number($("#tDisc").value) || 0; const p = body.querySelector('input[name="pay"]:checked'); if (p) t.payment = p.value; };
    const persist = async () => { sync(); if (!t.items.length) throw new Error("bos"); const saved = await S.saveTicket(t); t = saved; return saved; };
    function wire() {
      body.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => { sync(); const [m, k] = b.dataset.add.split(":"); const name = C.hizmetAdlari[k] + (m === "vip" ? " (VIP ev)" : ""); const ex = t.items.find((i) => i.name === name); if (ex) ex.qty++; else t.items.push({ name, price: Number(fiy[m][k]), qty: 1 }); if (m === "vip") t.mode = "vip"; draw(); }));
      body.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { sync(); const [n, d] = b.dataset.q.split(":").map(Number); t.items[n].qty = Math.max(1, t.items[n].qty + d); draw(); }));
      body.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => { sync(); t.items.splice(Number(b.dataset.x), 1); draw(); }));
      if ($("#tDisc")) $("#tDisc").onchange = () => { sync(); draw(); };
      if ($("#cAdd")) $("#cAdd").onclick = () => { sync(); const n = $("#cName").value.trim(), p = Number($("#cPr").value); if (!n || !(p >= 0) || $("#cPr").value === "") return ($("#tErr").textContent = "Ad ve fiyat yazın."); t.items.push({ name: n, price: p, qty: 1 }); draw(); };
      $("#tClose").onclick = () => { dlg.close(); render(); };
      if ($("#tSave")) $("#tSave").onclick = async () => { try { await persist(); toast("Adisyon kaydedildi"); dlg.close(); render(); } catch (e) { $("#tErr").textContent = "En az bir kalem ekleyin."; } };
      if ($("#tDel")) $("#tDel").onclick = async () => { if (!confirm("Bu adisyon silinsin mi?")) return; await S.deleteTicket(t.id); if (t.appointmentId) await S.updateAppointment(t.appointmentId, { ticketId: null, status: "onayli" }); dlg.close(); toast("Adisyon silindi"); render(); };
      if ($("#tPay")) $("#tPay").onclick = async () => {
        sync(); if (!t.items.length) return ($("#tErr").textContent = "En az bir kalem ekleyin.");
        if (!t.payment) return ($("#tErr").textContent = "Ödeme yöntemini seçin.");
        t.status = "kapali"; t.closedAt = Date.now(); t.total = ticketTotal(t);
        t.date = U.todayStr(); // tahsilat, kapandığı güne yazılır
        await S.saveTicket(t); dlg.close(); toast(`${TL(t.total)} tahsil edildi`); render();
      };
      if ($("#tReopen")) $("#tReopen").onclick = async () => { t.status = "acik"; t.payment = ""; delete t.closedAt; await S.saveTicket(t); dlg.close(); toast("Adisyon yeniden açıldı"); render(); };
    }
    draw(); dlg.showModal();
  }

  /* ============ TAHSİLAT ============ */
  function rangeDates() {
    const t = U.todayStr(), d = new Date(t + "T12:00");
    if (st.range === "bugun") return [t, t];
    if (st.range === "dun") { const y = addDays(t, -1); return [y, y]; }
    if (st.range === "hafta") { const dow = (d.getDay() + 6) % 7; return [addDays(t, -dow), t]; }
    if (st.range === "ay") return [`${d.getFullYear()}-${U.pad(d.getMonth() + 1)}-01`, t];
    return [st.rFrom, st.rTo];
  }
  async function viewCollect(pane) {
    const [from, to] = rangeDates();
    const list = (await S.listTickets(from, to)).filter((t) => t.status === "kapali").sort((a, b) => (a.closedAt || 0) - (b.closedAt || 0));
    const total = list.reduce((s, t) => s + ticketTotal(t), 0);
    const byPay = {}; C.odemeler.forEach((o) => (byPay[o] = 0));
    const bySrv = {};
    list.forEach((t) => { byPay[t.payment] = (byPay[t.payment] || 0) + ticketTotal(t); t.items.forEach((i) => { const b = (bySrv[i.name] ||= { n: 0, sum: 0 }); b.n += i.qty; b.sum += i.price * i.qty; }); });
    const chip = (k, l) => `<button class="chip" data-r="${k}" aria-pressed="${st.range === k}">${l}</button>`;
    pane.innerHTML = `
      <div class="bar"><div class="range">${chip("bugun", "Bugün")}${chip("dun", "Dün")}${chip("hafta", "Bu hafta")}${chip("ay", "Bu ay")}${chip("ozel", "Tarih aralığı")}
        ${st.range === "ozel" ? `<input type="date" id="rF" value="${st.rFrom}" style="width:auto"><input type="date" id="rT" value="${st.rTo}" style="width:auto">` : ""}</div>
        <button class="btn sm noprint" onclick="print()">Yazdır</button></div>
      <h2 style="font-size:1.9rem;margin-bottom:14px">${from === to ? "Günün Tahsilatı — " + fmtDate(from) : fmtDate(from) + " → " + fmtDate(to)}</h2>
      <div class="stats">
        <div class="stat"><small>Toplam tahsilat</small><b>${TL(total)}</b></div>
        <div class="stat"><small>Adisyon</small><b>${list.length}</b></div>
        ${Object.entries(byPay).slice(0, 2).map(([k, v]) => `<div class="stat"><small>${esc(k)}</small><b>${TL(v)}</b></div>`).join("")}
      </div>
      ${st.openTickets.length ? `<div class="tcard" style="border-color:var(--gold-lo)"><b style="color:var(--gold-hi)">${st.openTickets.length} açık adisyon</b> <span class="mut">henüz tahsil edilmedi (${TL(st.openTickets.reduce((s, t) => s + ticketTotal(t), 0))}). Adisyonlar sekmesinden kapatın.</span></div>` : ""}
      <div class="tcard"><h3>Hizmet dağılımı</h3>${Object.keys(bySrv).length ? `<table class="t"><thead><tr><th>Hizmet</th><th class="r">Adet</th><th class="r">Tutar</th></tr></thead><tbody>${Object.entries(bySrv).sort((a, b) => b[1].sum - a[1].sum).map(([n, v]) => `<tr><td>${esc(n)}</td><td class="r">${v.n}</td><td class="r">${TL(v.sum)}</td></tr>`).join("")}</tbody></table>` : '<p class="mut">Kayıt yok.</p>'}</div>
      <div class="tcard"><h3>Kapanan adisyonlar</h3>${list.length ? `<table class="t"><thead><tr><th>Tarih</th><th>Müşteri</th><th>Kalemler</th><th>Ödeme</th><th class="r">Tutar</th></tr></thead><tbody>${list.map((t) => `<tr><td>${fmtDate(t.date).split(" ").slice(0, 2).join(" ")}</td><td>${esc(t.customer || "—")}</td><td>${t.items.map((i) => esc(i.name) + (i.qty > 1 ? " ×" + i.qty : "")).join(", ")}</td><td>${esc(t.payment)}</td><td class="r">${TL(ticketTotal(t))}</td></tr>`).join("")}</tbody></table>` : '<p class="mut">Bu aralıkta tahsilat yok.</p>'}</div>`;
    pane.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { st.range = b.dataset.r; render(); }));
    if ($("#rF")) { $("#rF").onchange = (e) => { st.rFrom = e.target.value; render(); }; $("#rT").onchange = (e) => { st.rTo = e.target.value; render(); }; }
  }

  /* ============ AYARLAR ============ */
  function viewSettings(pane) {
    const s = st.settings, h = s.saatler;
    pane.innerHTML = `
      <div class="bar"><h2 style="font-size:2rem">Ayarlar</h2><button class="btn solid" id="sSave">Kaydet</button></div>
      <div class="settings">
        <div class="sbox"><h3>Dükkanda fiyatlar (₺)</h3><div class="grid3">
          ${["sac", "sakal", "sacsakal"].map((k) => `<div class="field"><label for="p_dukkan_${k}">${C.hizmetAdlari[k]}</label><input id="p_dukkan_${k}" type="number" min="0" value="${s.hizmetler.dukkan[k]}"></div>`).join("")}</div></div>
        <div class="sbox"><h3>VIP ev hizmeti fiyatları (₺)</h3><div class="grid3">
          ${["sac", "sakal", "sacsakal"].map((k) => `<div class="field"><label for="p_vip_${k}">${C.hizmetAdlari[k]}</label><input id="p_vip_${k}" type="number" min="0" value="${s.hizmetler.vip[k]}"></div>`).join("")}</div></div>
        <div class="sbox"><h3>Çalışma saatleri</h3><div class="grid2">
          <div class="field"><label for="hA">Açılış</label><input id="hA" type="time" value="${h.acilis}"></div>
          <div class="field"><label for="hK">Kapanış</label><input id="hK" type="time" value="${h.kapanis}"></div>
          <div class="field"><label for="hD">Randevu aralığı</label><select id="hD">${[15, 30, 45, 60].map((n) => `<option ${n === h.dilim ? "selected" : ""}>${n}</option>`).join("")}</select></div>
          <div class="field"><label for="hG">Kaç gün ilerisi</label><input id="hG" type="number" min="1" max="60" value="${h.gunSayisi}"></div></div>
          <p class="lbl" style="margin-top:18px">Kapalı günler</p>
          <div class="dayck">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label><input type="checkbox" class="kg" value="${d}" ${h.kapaliGunler.includes(d) ? "checked" : ""}>${GUN[d]}</label>`).join("")}</div></div>
        <div class="sbox"><h3>İletişim</h3>
          <div class="field"><label for="cT">Telefon</label><input id="cT" value="${esc(s.telefon)}"></div>
          <div class="field" style="margin-top:12px"><label for="cW">WhatsApp (905… biçimi)</label><input id="cW" value="${esc(s.whatsapp)}"></div>
          ${demo ? `<hr style="border:0;border-top:1px solid var(--line);margin:22px 0"><button class="btn danger sm" id="reset">Demo verisini sıfırla</button>` : ""}</div>
        <div class="sbox"><h3>PIN değiştir</h3>
          <p class="mut" style="margin:-6px 0 14px;font-size:.85rem">Panele giriş PIN'i. En az ${S.pinMin} hane; doğum tarihi gibi tahmin edilebilir sayı seçmeyin.</p>
          <div class="grid3">
            <div class="field"><label for="pOld">Mevcut PIN</label><input id="pOld" type="password" inputmode="numeric" autocomplete="current-password"></div>
            <div class="field"><label for="pNew">Yeni PIN</label><input id="pNew" type="password" inputmode="numeric" autocomplete="new-password"></div>
            <div class="field"><label for="pNew2">Yeni PIN (tekrar)</label><input id="pNew2" type="password" inputmode="numeric" autocomplete="new-password"></div>
          </div>
          <p class="err" id="pErr" role="alert"></p>
          <button class="btn solid sm" id="pSave">PIN'i değiştir</button></div>
      </div>
      <p class="mut" style="margin-top:18px;font-size:.85rem">Not: Fiyatlar yalnız yeni randevu ve adisyonlara uygulanır; mevcut kayıtlar eski fiyatla kalır. "Randevu aralığı"nı ileri tarihli randevular varken değiştirme; çakışma kontrolü eski aralığa göre yapılmış olur.</p>`;
    $("#sSave").onclick = async () => {
      const n = (id) => Math.max(0, Number($("#" + id).value) || 0);
      const next = {
        hizmetler: { dukkan: {}, vip: {} },
        saatler: { acilis: $("#hA").value || h.acilis, kapanis: $("#hK").value || h.kapanis, dilim: Number($("#hD").value), gunSayisi: Math.min(60, Math.max(1, Number($("#hG").value) || 14)), kapaliGunler: [...document.querySelectorAll(".kg:checked")].map((x) => Number(x.value)) },
        telefon: $("#cT").value.trim() || s.telefon, whatsapp: $("#cW").value.replace(/\D/g, "") || s.whatsapp
      };
      ["dukkan", "vip"].forEach((m) => ["sac", "sakal", "sacsakal"].forEach((k) => (next.hizmetler[m][k] = n(`p_${m}_${k}`))));
      if (U.toMin(next.saatler.kapanis) <= U.toMin(next.saatler.acilis)) return toast("Kapanış açılıştan sonra olmalı");
      await S.saveSettings(next); st.settings = S.util.mergeSettings(next); toast("Ayarlar kaydedildi");
    };
    $("#pSave").onclick = async () => {
      const o = $("#pOld").value, n = $("#pNew").value, n2 = $("#pNew2").value, e = (m) => ($("#pErr").textContent = m);
      if (!/^\d+$/.test(n) || n.length < S.pinMin) return e(`Yeni PIN yalnız rakam ve en az ${S.pinMin} hane olmalı.`);
      if (n !== n2) return e("Yeni PIN'ler aynı değil.");
      if (n === o) return e("Yeni PIN eskisiyle aynı.");
      if (/^(\d)\1+$/.test(n) || "0123456789".includes(n) || "9876543210".includes(n)) return e("Çok kolay bir PIN; 1111, 1234 gibi dizileri seçmeyin.");
      try { await S.changePin(o, n); e(""); ["pOld", "pNew", "pNew2"].forEach((i) => ($("#" + i).value = "")); toast("PIN değiştirildi"); }
      catch (err) { e(err.message === "eski-pin" ? "Mevcut PIN yanlış." : "Değiştirilemedi: " + (err.message || "bilinmeyen hata")); }
    };
    if ($("#reset")) $("#reset").onclick = async () => { if (confirm("Demo verisinin tamamı silinsin mi?")) { await S.resetDemo(); toast("Sıfırlandı"); render(); } };
  }
})();
