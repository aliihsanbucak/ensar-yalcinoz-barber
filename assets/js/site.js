(async function () {
  const C = window.BERBER_CONFIG, S = window.Store, U = S.util;
  const $ = (s, r = document) => r.querySelector(s);
  const L = window.I18N, t = L.t;
  const GUN = () => L.list("days"), GUNK = () => L.list("daysShort"), AY = () => L.list("months");
  const svc = (k) => t("svc." + k);
  const TL = (n) => Number(n).toLocaleString("tr-TR") + " ₺";
  const ICON = {
    sac: '<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="13" cy="35" r="6"/><circle cx="35" cy="35" r="6"/><path d="M17 31L34 8M31 31L14 8"/></svg>',
    sakal: '<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14c0 14 2 24 14 26 12-2 14-12 14-26"/><path d="M16 26c3 3 5 4 8 4s5-1 8-4"/><path d="M19 33c3 1.4 7 1.4 10 0"/></svg>',
    sacsakal: '<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20c0-9 6-14 15-14s15 5 15 14"/><path d="M11 22c0 13 3 20 13 22 10-2 13-9 13-22"/><path d="M17 31c4 3 10 3 14 0"/></svg>'
  };
  const state = { mode: "dukkan", service: null, date: null, time: null, settings: null };

  L.wire();
  try { await S.init(); } catch (e) { console.error(e); }
  state.settings = await S.getSettings();

  $("#yil").textContent = new Date().getFullYear();
  const wa = (txt) => `https://wa.me/${state.settings.whatsapp}${txt ? "?text=" + encodeURIComponent(txt) : ""}`;
  $("#waFab").href = wa(); const setWaLink = () => ($("#waLink").href = wa(t("wa.hello"))); setWaLink();
  $("#phoneBig").href = "tel:" + state.settings.telefon;
  $("#phoneBig").textContent = state.settings.telefon.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/, "$1 $2 $3 $4");
  $("#mapLink").href = C.marka.harita;
  if (C.marka.instagram) { $("#igLink").href = C.marka.instagram; $("#igLink").hidden = false; }
  $("#adres").textContent = C.marka.adresDetay || C.marka.adres;

  if (S.mode === "demo") {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.dataset.i18n = "demo"; bar.textContent = t("demo");
    document.body.appendChild(bar);
  }

  /* ---------- nav ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("#menuBtn").onclick = () => { const o = $("#menu").classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); };
  $("#menu").addEventListener("click", () => $("#menu").classList.remove("open"));

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));

  /* ---------- saatler listesi ---------- */
  function renderHours() {
    const h = state.settings.saatler, today = new Date().getDay();
    const order = [1, 2, 3, 4, 5, 6, 0];
    $("#hoursList").innerHTML = order.map((d) => {
      const kapali = h.kapaliGunler.includes(d);
      return `<div class="row ${kapali ? "off" : ""} ${d === today ? "today" : ""}"><span>${GUN()[d]}</span><span>${kapali ? t("ct.closed") : h.acilis + " – " + h.kapanis}</span></div>`;
    }).join("");
  }
  renderHours();

  /* ---------- hizmet kartları ---------- */
  function renderCards() {
    const f = state.settings.hizmetler[state.mode];
    $("#cards").innerHTML = ["sac", "sakal", "sacsakal"].map((k) => `
      <article class="card ${k === "sacsakal" ? "pop" : ""} ${state.service === k ? "sel" : ""}" data-badge="${t("card.badge")}">
        ${ICON[k]}
        <h3>${svc(k)}</h3>
        <span class="sure">${t("card.min", { n: C.sureler[k] })}</span>
        <div class="fiyat">${Number(f[k]).toLocaleString("tr-TR")}<small>₺</small></div>
        <button class="btn ${k === "sacsakal" ? "solid" : ""}" data-s="${k}">${t("card.select")}</button>
      </article>`).join("");
    $("#modeNote").innerHTML = t(state.mode === "vip" ? "note.vip" : "note.shop");
  }
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => setMode(t.dataset.mode)));
  function setMode(m, keepService) {
    state.mode = m;
    document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", t.dataset.mode === m));
    if (!keepService) { state.service = null; $("#randevu").classList.remove("on"); }
    renderCards(); if (state.service) renderSummary();
  }
  $("#cards").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-s]"); if (!b) return;
    state.service = b.dataset.s; state.time = null;
    renderCards(); openBook();
  });
  $("#vipCta").onclick = () => { setMode("vip"); document.getElementById("hizmetler").scrollIntoView({ behavior: "smooth" }); };

  /* ---------- randevu ---------- */
  function renderSummary() {
    const f = state.settings.hizmetler[state.mode];
    $("#sum").innerHTML = `<span><b>${t(state.mode === "vip" ? "sum.vip" : "sum.shop")}</b></span><span><b>${svc(state.service)}</b></span><span>${t("sum.min", { n: C.sureler[state.service] })}</span>`;
    $("#total").textContent = TL(f[state.service]);
    $("#adresWrap").hidden = state.mode !== "vip";
  }
  function openBook() {
    $("#bookForm").hidden = false; $("#bookDone").hidden = true;
    $("#randevu").classList.add("on"); $("#err").textContent = "";
    renderSummary(); renderDays();
    setTimeout(() => $("#randevu").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
  function days() {
    const h = state.settings.saatler, out = [], now = new Date();
    for (let i = 0; i < h.gunSayisi; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); out.push(d); }
    return out;
  }
  function renderDays() {
    const h = state.settings.saatler, list = days();
    const n = new Date(), nowMin = n.getHours() * 60 + n.getMinutes();
    const lateToday = nowMin + 30 + U.slotCount(C.sureler[state.service] || 30, h.dilim) * h.dilim > U.toMin(h.kapanis);
    const usable = (d) => !h.kapaliGunler.includes(d.getDay()) && !(lateToday && U.toDateStr(d) === U.todayStr());
    if (!state.date || !usable(new Date(state.date + "T12:00"))) {
      const first = list.find(usable);
      state.date = first ? U.toDateStr(first) : null;
    }
    $("#days").innerHTML = list.map((d) => {
      const ds = U.toDateStr(d), kapali = h.kapaliGunler.includes(d.getDay());
      return `<button class="day" data-d="${ds}" ${kapali ? "disabled" : ""} aria-pressed="${ds === state.date}"><small>${GUNK()[d.getDay()]}</small><b>${d.getDate()}</b><small>${AY()[d.getMonth()].slice(0, 3)}</small></button>`;
    }).join("");
    renderTimes();
  }
  $("#days").addEventListener("click", (e) => {
    const b = e.target.closest(".day"); if (!b || b.disabled) return;
    state.date = b.dataset.d; state.time = null;
    document.querySelectorAll(".day").forEach((x) => x.setAttribute("aria-pressed", x === b));
    renderTimes();
  });
  async function renderTimes() {
    const box = $("#times"); if (!state.date) { box.innerHTML = `<p class="empty">${t("times.noday")}</p>`; return; }
    box.innerHTML = `<p class="empty">${t("times.loading")}</p>`;
    const h = state.settings.saatler, dilim = h.dilim;
    const taken = new Set(await S.takenSlots(state.date));
    const open = U.toMin(h.acilis), close = U.toMin(h.kapanis);
    const need = U.slotCount(C.sureler[state.service], dilim);
    const isToday = state.date === U.todayStr(), nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    let html = "", any = false;
    for (let m = open; m + need * dilim <= close; m += dilim) {
      const t = U.fromMin(m);
      let ok = !(isToday && m < nowMin + 30);
      for (let i = 0; i < need && ok; i++) if (taken.has(U.fromMin(m + i * dilim))) ok = false;
      if (ok) any = true;
      html += `<button class="time" data-t="${t}" ${ok ? "" : "disabled"} aria-pressed="${t === state.time}">${t}</button>`;
    }
    box.innerHTML = any ? html : `<p class="empty">${t("times.full")}</p>`;
  }
  $("#times").addEventListener("click", (e) => {
    const b = e.target.closest(".time"); if (!b || b.disabled) return;
    state.time = b.dataset.t;
    document.querySelectorAll(".time").forEach((x) => x.setAttribute("aria-pressed", x === b));
  });

  const fmtDate = (ds) => { const d = new Date(ds + "T12:00"); return L.lang === "en" ? `${GUN()[d.getDay()]}, ${d.getDate()} ${AY()[d.getMonth()]}` : `${d.getDate()} ${AY()[d.getMonth()]} ${GUN()[d.getDay()]}`; };
  $("#send").onclick = async () => {
    const err = (m) => ($("#err").textContent = m);
    const ad = $("#fAd").value.trim(), tel = $("#fTel").value.replace(/[^\d+]/g, ""), adres = $("#fAdres").value.trim();
    if (!state.date || !state.time) return err(t("err.slot"));
    if (ad.length < 3) return err(t("err.name"));
    if (tel.replace(/\D/g, "").length < 10) return err(t("err.phone"));
    if (state.mode === "vip" && adres.length < 8) return err(t("err.addr"));
    err(""); const btn = $("#send"); btn.disabled = true; btn.textContent = t("book.saving");
    const fiyat = state.settings.hizmetler[state.mode][state.service];
    try {
      const rec = await S.createAppointment({
        date: state.date, time: state.time, mode: state.mode, service: state.service,
        price: fiyat, duration: C.sureler[state.service], name: ad, phone: tel, address: state.mode === "vip" ? adres : "",
        note: $("#fNot").value.trim(), source: "web"
      });
      const ozet = `${fmtDate(state.date)} · ${state.time} · ${svc(state.service)} (${t(state.mode === "vip" ? "oz.vip" : "oz.shop")}) · ${TL(fiyat)}`;
      $("#doneTxt").textContent = t("done.txt", { oz: ozet });
      $("#waBtn").href = wa(t("wa.booked", { ad, oz: ozet }));
      $("#bookForm").hidden = true; $("#bookDone").hidden = false;
      state.time = null; ["fAd", "fTel", "fAdres", "fNot"].forEach((i) => ($("#" + i).value = ""));
    } catch (e) {
      if (e.message === "slot-dolu") { err(t("err.taken")); state.time = null; renderTimes(); }
      else { console.error(e); err(t("err.save")); }
    } finally { btn.disabled = false; btn.textContent = t("book.send"); }
  };
  $("#again").onclick = () => { $("#bookForm").hidden = false; $("#bookDone").hidden = true; renderTimes(); };

  renderCards();

  /* dil değişince dinamik bölümleri yeniden çiz */
  document.addEventListener("langchange", () => {
    setWaLink(); renderHours(); renderCards();
    if (state.service && $("#randevu").classList.contains("on") && !$("#bookForm").hidden) { renderSummary(); renderDays(); }
  });
})();
