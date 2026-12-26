// kasa.js — kişisel harcama / borç paneli (kasa.html).
// Giriş: Kâhin'e kod yazınca (js/kahin-oyun.js) bu sekmeye izin verilir + hesap admin olmalı.
// Veriler: finans/{uid}/kayit/{id}, finans/{uid}/borc/{id}, finans/{uid} {butce}
// Firestore kuralı: sadece o uid ve admin ise okunur/yazılır (link bilen, başka admin dahil kimse göremez).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const git = () => location.replace("/");
  if (typeof db === "undefined" || !db || !window.YaparmiAuth) return git();

  const KAT = {
    harcama: [["yemek", "", "Yemek"], ["market", "", "Market"], ["ulasim", "", "Ulaşım"], ["fatura", "", "Fatura / kira"], ["eglence", "", "Eğlence"], ["giyim", "", "Giyim"], ["saglik", "", "Sağlık"], ["sigara", "", "Sigara / içki"], ["kumar", "", "İddaa / kumar"], ["diger", "", "Diğer"]],
    gelir: [["maas", "", "Maaş / yevmiye"], ["ek", "", "Ek iş"], ["hediye", "", "Hediye / harçlık"], ["satis", "", "Satış"], ["diger", "", "Diğer"]],
  };
  const katBul = (tur, k) => (KAT[tur === "odeme" || tur === "tahsil" ? "harcama" : tur] || []).find((x) => x[0] === k);
  const tl = (n) => (Math.round(n * 100) / 100).toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₺";
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const ayAnahtar = (t) => t.slice(0, 7);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  let uid = null, kok = null, kayitlar = [], borclar = [], butce = 0, tur = "harcama", yon = "borc", acildi = false;
  const simdi = new Date(); let ay = new Date(simdi.getFullYear(), simdi.getMonth(), 1);
  const seciliAy = () => `${ay.getFullYear()}-${String(ay.getMonth() + 1).padStart(2, "0")}`;

  // ---------- giriş: sadece admin ----------
  let bekle = setTimeout(git, 15000);
  window.YaparmiAuth.onChange((p) => {
    if (!p || p.rol !== "admin") { if (p === null && !acildi) return; return git(); }
    if (acildi) return;
    clearTimeout(bekle); acildi = true; uid = p.uid; kok = db.collection("finans").doc(uid); basla();
  });
  // oturum açık değilse (çıkış yapılmış) 8 sn sonra çık
  setTimeout(() => { if (!acildi) { const p = window.YaparmiAuth.getProfile(); if (!p || p.rol !== "admin") git(); } }, 8000);

  // ---------- telefon kısayolu (kasa-ekle.html) ----------
  function kisayolCiz() {
    let acik = false; try { acik = !!localStorage.getItem("yaparmi_kasa_cihaz"); } catch { /* yok */ }
    $("ksKisayolDurum").textContent = acik
      ? "Bu cihazda açık. Hızlı ekle sayfasını açıp tarayıcı menüsünden \"Ana ekrana ekle\" de, sonra ikondan \"yemek 100\" gibi yazarak ekle. Sayfa yine sadece senin admin hesabınla çalışır."
      : "Kapalı. Açarsan bu cihazda Kâhin kodu yazmadan, ana ekrandaki ikondan hızlıca gider/gelir girebilirsin. Sadece kendi telefonunda aç.";
    $("ksKisayolAc").textContent = acik ? "Hızlı ekle'yi aç" : "Bu cihazda Hızlı ekle'yi aç";
    $("ksKisayolKapat").classList.toggle("ks-gizli", !acik);
  }
  $("ksKisayolAc").onclick = () => { try { localStorage.setItem("yaparmi_kasa_cihaz", String(Date.now())); } catch { /* yok */ } location.href = "/kasa-ekle"; };
  $("ksKisayolKapat").onclick = () => { try { localStorage.removeItem("yaparmi_kasa_cihaz"); } catch { /* yok */ } kisayolCiz(); };

  function basla() {
    kisayolCiz();
    $("ksKapi").classList.add("ks-gizli"); $("ksSayfa").classList.remove("ks-gizli");
    $("ksTarih").value = bugun(); $("ksBTarih").value = bugun(); katDoldur();
    kok.onSnapshot((s) => { butce = (s.exists && +s.data().butce) || 0; if (butce) $("ksButce").value = butce; ciz(); }, hata);
    kok.collection("kayit").orderBy("tarih", "desc").limit(1500).onSnapshot((s) => { kayitlar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); }, hata);
    kok.collection("borc").onSnapshot((s) => { borclar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); planUygula(); }, hata);
  }
  function hata(e) { console.warn(e); if (String(e && e.code).includes("permission")) { alert("Erişim reddedildi. Firebase kurallarını yapıştırdın mı?"); } }

  function katDoldur() { const s = $("ksKategori"); s.innerHTML = ""; for (const [k, , a] of KAT[tur]) { const o = el("option", null, a); o.value = k; s.append(o); } }

  // ---------- olaylar ----------
  $("ksTurSekme").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; tur = b.dataset.tur; [...$("ksTurSekme").children].forEach((x) => x.classList.toggle("aktif", x === b)); katDoldur(); });
  $("ksBorcSekme").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; yon = b.dataset.yon; [...$("ksBorcSekme").children].forEach((x) => x.classList.toggle("aktif", x === b)); $("ksBorcEkleBtn").textContent = yon === "borc" ? "Borç ekle" : "Alacak ekle"; ciz(); });
  let aralik = 90;
  $("ksAralik").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; aralik = +b.dataset.gun; [...$("ksAralik").children].forEach((x) => x.classList.toggle("aktif", x === b)); grafikler(); });
  addEventListener("resize", () => { clearTimeout(window.__ksR); window.__ksR = setTimeout(grafikler, 150); });
  $("ksOnceki").onclick = () => { ay = new Date(ay.getFullYear(), ay.getMonth() - 1, 1); ciz(); };
  $("ksSonraki").onclick = () => { ay = new Date(ay.getFullYear(), ay.getMonth() + 1, 1); ciz(); };

  $("ksKayitForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tutar = Math.round(parseFloat($("ksTutar").value) * 100) / 100; if (!(tutar > 0)) return;
    await kok.collection("kayit").add({ tur, tutar, kategori: $("ksKategori").value, tarih: $("ksTarih").value || bugun(), not: $("ksNot").value.trim().slice(0, 120), olusturma: firebase.firestore.FieldValue.serverTimestamp() }).catch(hata);
    $("ksTutar").value = ""; $("ksNot").value = ""; $("ksTutar").focus();
  });
  $("ksButceForm").addEventListener("submit", async (e) => { e.preventDefault(); const b = Math.max(0, Math.round(+$("ksButce").value || 0)); await kok.set({ butce: b }, { merge: true }).catch(hata); });
  $("ksBorcForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const toplam = Math.round(parseFloat($("ksBTutar").value) * 100) / 100; if (!(toplam > 0)) return;
    const baslangic = $("ksBTarih").value || bugun();
    await kok.collection("borc").add({ yon, ad: $("ksBAd").value.trim().slice(0, 60), toplam, kalan: toplam, baslangic, olusturma: firebase.firestore.FieldValue.serverTimestamp() }).catch(hata);
    ["ksBAd", "ksBTutar"].forEach((i) => ($(i).value = "")); $("ksBTarih").value = bugun();
  });
  $("ksCsv").onclick = () => {
    const ak = seciliAy(), satir = [["Tarih", "Tür", "Kategori", "Tutar", "Not"]];
    for (const k of kayitlar.filter((x) => ayAnahtar(x.tarih) === ak).slice().reverse()) satir.push([k.tarih, k.tur, (katBul(k.tur, k.kategori) || [, , k.kategori])[2], String(k.tutar).replace(".", ","), (k.not || "").replace(/"/g, "'")]);
    const csv = "﻿" + satir.map((r) => r.map((c) => `"${c}"`).join(";")).join("\n");
    const a = el("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `kasa-${ak}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  // ---------- planlı (ileri tarihli) ödemeler ----------
  // borc.plan = [{ id, tarih: "YYYY-MM-DD", tutar }]. Tarihi gelen plan, o tarihle gerçek ödemeye dönüşür.
  // İleri tarihli borç: başlangıç günü gelene kadar hiçbir toplama, grafiğe ya da azaltmaya girmez.
  const borcBas = (b) => b.baslangic || (b.olusturma && b.olusturma.toDate ? gunStr(b.olusturma.toDate()) : bugun());
  const aktif = (b) => borcBas(b) <= bugun();
  const planId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const planlar = (b) => (Array.isArray(b.plan) ? b.plan : []).slice().sort((x, y) => (x.tarih < y.tarih ? -1 : 1));
  const isleniyor = new Set();
  async function planUygula() {
    const bg = bugun();
    for (const b of borclar) {
      const gelen = planlar(b).filter((p) => p.tarih <= bg);
      if (!gelen.length || isleniyor.has(b.id)) continue;
      isleniyor.add(b.id);
      const ref = kok.collection("borc").doc(b.id);
      const yaz = (taze, yazici) => {
        const kalanPlan = planlar(taze).filter((p) => p.tarih > bg);
        let kalan = taze.kalan;
        for (const p of planlar(taze).filter((q) => q.tarih <= bg)) {
          const m = Math.round(Math.min(p.tutar, Math.max(0, kalan)) * 100) / 100; if (!(m > 0)) continue;
          kalan = Math.round((kalan - m) * 100) / 100;
          yazici.set(kok.collection("kayit").doc(), { tur: taze.yon === "borc" ? "odeme" : "tahsil", tutar: m, kategori: "borc", borcId: b.id, tarih: p.tarih, not: taze.ad, planli: true, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
        }
        yazici.update(ref, { kalan, plan: kalanPlan });
      };
      try {
        if (db.runTransaction) await db.runTransaction(async (tx) => { const s = await tx.get(ref); if (s.exists) yaz({ id: b.id, ...s.data() }, tx); });
        else { const batch = db.batch(); yaz(b, batch); await batch.commit(); }
      } catch (e) { hata(e); }
      isleniyor.delete(b.id);
    }
  }
  async function planEkle(b, tarih, tutar) {
    tutar = Math.round(tutar * 100) / 100; if (!tarih || !(tutar > 0)) return;
    await kok.collection("borc").doc(b.id).update({ plan: planlar(b).concat([{ id: planId(), tarih, tutar }]) }).catch(hata);
  }
  async function planSil(b, id) { await kok.collection("borc").doc(b.id).update({ plan: planlar(b).filter((p) => p.id !== id) }).catch(hata); }
  const uzunTarih = (t) => { const [y, m, d] = t.split("-"); return `${+d} ${AYLAR[+m - 1]} ${y}`; };

  async function borcOde(b, miktar) {
    miktar = Math.round(Math.min(miktar, b.kalan) * 100) / 100; if (!(miktar > 0)) return;
    const batch = db.batch(), kRef = kok.collection("kayit").doc();
    batch.set(kRef, { tur: b.yon === "borc" ? "odeme" : "tahsil", tutar: miktar, kategori: "borc", borcId: b.id, tarih: bugun(), not: b.ad, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
    batch.update(kok.collection("borc").doc(b.id), { kalan: Math.round((b.kalan - miktar) * 100) / 100 });
    await batch.commit().catch(hata);
  }

  // ---------- çizim ----------
  function ciz() {
    if (!acildi) return;
    const ak = seciliAy(), bu = kayitlar.filter((k) => ayAnahtar(k.tarih || "") === ak);
    $("ksAyAd").textContent = `${AYLAR[ay.getMonth()]} ${ay.getFullYear()}`;
    let gelir = 0, gider = 0; const kat = {};
    for (const k of bu) {
      if (k.tur === "odeme" || k.tur === "tahsil") continue; // borç azaltma gelir/gidere sayılmaz
      if (k.tur === "gelir") gelir += k.tutar;
      else { gider += k.tutar; kat[k.kategori] = (kat[k.kategori] || 0) + k.tutar; }
    }
    $("ksGelir").textContent = tl(gelir); $("ksGider").textContent = tl(gider);
    const kalan = gelir - gider; $("ksKalan").textContent = tl(kalan); $("ksKalan").className = kalan >= 0 ? "ks-iyi" : "ks-kotu";
    const acikBorc = borclar.filter((b) => b.yon === "borc" && b.kalan > 0 && aktif(b)), acikAlacak = borclar.filter((b) => b.yon === "alacak" && b.kalan > 0 && aktif(b));
    $("ksBorcTop").textContent = tl(acikBorc.reduce((a, b) => a + b.kalan, 0));
    $("ksAlacakTop").textContent = tl(acikAlacak.reduce((a, b) => a + b.kalan, 0));

    // hareketler
    const liste = $("ksListe"); liste.innerHTML = "";
    if (!bu.length) liste.append(el("div", "ks-bos", "Bu ay kayıt yok."));
    for (const k of bu) {
      const s = el("div", "ks-satir"), kb = k.kategori === "borc" ? [null, "", k.tur === "odeme" ? "Borç azaltıldı" : "Alacak tahsil edildi"] : katBul(k.tur, k.kategori) || [null, "", k.kategori];
      const orta = el("div"); orta.append(el("div", null, k.not || kb[2]), el("div", "ks-alt", `${k.tarih.split("-").reverse().join(".")} · ${kb[2]}`));
      const arti = k.tur === "gelir" || k.tur === "tahsil";
      const sil = el("button", "ks-sil", "Sil"); sil.title = "Sil";
      sil.onclick = async () => {
        if (!confirm("Bu kayıt silinsin mi?")) return;
        const batch = db.batch(); batch.delete(kok.collection("kayit").doc(k.id));
        const b = k.borcId && borclar.find((x) => x.id === k.borcId); if (b) batch.update(kok.collection("borc").doc(b.id), { kalan: Math.round((b.kalan + k.tutar) * 100) / 100 });
        await batch.commit().catch(hata);
      };
      s.append(orta, el("div", "ks-tutar " + (k.kategori === "borc" ? "" : arti ? "ks-iyi" : "ks-kotu"), (k.kategori === "borc" ? "" : arti ? "+" : "−") + tl(k.tutar)), sil);
      liste.append(s);
    }

    // kategoriler + bütçe
    const kd = $("ksKatlar"); kd.innerHTML = "";
    const sirali = Object.entries(kat).sort((a, b) => b[1] - a[1]), en = sirali.length ? sirali[0][1] : 1;
    if (!sirali.length) kd.append(el("div", "ks-bos", "Bu ay gider yok."));
    for (const [k, t] of sirali) {
      const info = k === "borc" ? [null, "", "Borç ödemesi"] : katBul("harcama", k) || [null, "", k];
      const r = el("div", "ks-kat"), b = el("div", "ks-bar"), i = el("i"); i.style.width = (t / en) * 100 + "%"; b.append(i);
      r.append(el("span", null, info[2]), b, el("span", null, tl(t))); kd.append(r);
    }
    const bb = $("ksButceBar").firstElementChild;
    if (butce > 0) { const o = gider / butce; bb.style.width = Math.min(100, o * 100) + "%"; bb.style.background = o > 1 ? "#ef4444" : o > 0.8 ? "#f59e0b" : "#22c55e"; $("ksButceYazi").textContent = `${tl(gider)} / ${tl(butce)}${o > 1 ? " · limit aşıldı" : ""}`; }
    else { bb.style.width = "0"; $("ksButceYazi").textContent = "limit yok"; }

    // borçlar
    const bd = $("ksBorclar"); bd.innerHTML = "";
    const goster = borclar.filter((b) => b.yon === yon).sort((a, b) => aktif(b) - aktif(a) || (aktif(a) ? (b.kalan > 0) - (a.kalan > 0) || b.kalan - a.kalan : (borcBas(a) < borcBas(b) ? -1 : 1)));
    let bekleyenBaslik = false;
    if (!goster.length) bd.append(el("div", "ks-bos", yon === "borc" ? "Kayıtlı borç yok. Aşağıdan ekle." : "Sana borçlu kimse yok. Aşağıdan ekle."));
    for (const b of goster) {
      if (!aktif(b)) {
        if (!bekleyenBaslik) { bekleyenBaslik = true; bd.append(el("div", "ks-not", "İleri tarihli (henüz toplama girmedi)")); }
        const kart = el("div", "ks-borc"), ust = el("div", "ks-borc-ust");
        kart.style.opacity = "0.75";
        ust.append(el("b", null, b.ad), el("span", "ks-tutar", tl(b.kalan)));
        const alt = el("div", "ks-alt", ""); alt.append(el("span", "ks-rozet yakin", `${uzunTarih(borcBas(b))} tarihinde eklenecek`));
        const dg = el("div", "ks-borc-alt"), simdi_ = el("button", "ks-btn kucuk", "Şimdi ekle"), sil = el("button", "ks-btn kucuk", "Sil");
        simdi_.onclick = () => kok.collection("borc").doc(b.id).update({ baslangic: bugun() }).catch(hata);
        sil.onclick = async () => { if (confirm(`"${b.ad}" silinsin mi?`)) await kok.collection("borc").doc(b.id).delete().catch(hata); };
        dg.append(simdi_, sil); kart.append(ust, alt, dg); bd.append(kart);
        continue;
      }
      const kart = el("div", "ks-borc"), ust = el("div", "ks-borc-ust");
      ust.append(el("b", null, b.ad), el("span", "ks-tutar " + (b.kalan > 0 ? (yon === "borc" ? "ks-kotu" : "ks-iyi") : ""), `${tl(b.kalan)} kaldı`));
      kart.append(ust);
      const alt = el("div", "ks-alt", `İlk tutar ${tl(b.toplam)}`);
      if (b.kalan <= 0) alt.append(" ", el("span", "ks-rozet odendi", "kapandı"));
      kart.append(alt);
      const bar = el("div", "ks-bar"), i = el("i"); i.style.width = Math.min(100, ((b.toplam - b.kalan) / b.toplam) * 100) + "%"; if (yon === "alacak") i.style.background = "#22c55e"; bar.append(i); kart.append(bar);
      const pl = planlar(b);
      if (pl.length) {
        const kutuP = el("div", "ks-plan"); let sonra = b.kalan;
        for (const p of pl) {
          sonra = Math.max(0, sonra - p.tutar);
          const r = el("div", "ks-plan-satir"), iptal = el("button", "ks-sil", "İptal");
          iptal.onclick = () => planSil(b, p.id);
          r.append(el("span", null, `${uzunTarih(p.tarih)} planlı ${yon === "borc" ? "ödeme" : "tahsilat"}`), el("b", "ks-tutar", tl(p.tutar)), iptal); kutuP.append(r);
        }
        kutuP.append(el("div", "ks-alt", `Planlananlar bitince kalan: ${tl(sonra)}`)); kart.append(kutuP);
      }
      const dugmeler = el("div", "ks-borc-alt");
      if (b.kalan > 0) {
        const s = el("button", "ks-btn kucuk ana", yon === "borc" ? "Azalt" : "Tahsil et"); s.onclick = () => { const v = parseFloat(String(prompt(`Ne kadar? (kalan ${tl(b.kalan)})`, "") || "").replace(",", ".")); if (v > 0) borcOde(b, v); }; dugmeler.append(s);
        const h = el("button", "ks-btn kucuk", "Hepsini kapat"); h.onclick = () => { if (confirm(`${tl(b.kalan)} tek seferde kapatılsın mı?`)) borcOde(b, b.kalan); }; dugmeler.append(h);
      }
      const sil = el("button", "ks-btn kucuk", "Sil"); sil.onclick = async () => { if (confirm(`"${b.ad}" silinsin mi? Ödeme kayıtları hareketlerde kalır.`)) await kok.collection("borc").doc(b.id).delete().catch(hata); }; dugmeler.append(sil);
      kart.append(dugmeler); bd.append(kart);
    }
    grafikler();
  }

  // ---------- grafikler (elle çizilmiş SVG, tek seri) ----------
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const gunStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const kisaTarih = (t) => { const [y, m, d] = t.split("-"); return `${+d} ${AYLAR[+m - 1].slice(0, 3)}`; };
  const kisaTl = (n) => (Math.abs(n) >= 1000 ? (Math.round(n / 100) / 10).toLocaleString("tr-TR") + " bin" : Math.round(n).toLocaleString("tr-TR")) + " ₺";
  const vurgu = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#195847";
  function adimBul(v) { if (v <= 0) return 25; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= v) return k * p; return 10 * p; }
  const yukari = (v) => adimBul(v / 4) * 4; // 4 eşit, yuvarlak aralık

  function eksen(svg, W, H, sol, ust, alt, max) {
    for (let i = 0; i <= 4; i++) {
      const y = ust + (H - ust - alt) * (1 - i / 4);
      svg.append(svgEl("line", { x1: sol, x2: W, y1: y, y2: y, class: "ks-izgara-cizgi" }));
      const t = svgEl("text", { x: sol - 8, y: y + 4, "text-anchor": "end" }); t.textContent = kisaTl((max * i) / 4); svg.append(t);
    }
  }
  function ipucuKur(kutu) { let ip = kutu.querySelector(".ks-ipucu"); if (!ip) { ip = el("div", "ks-ipucu"); kutu.append(ip); } return ip; }

  function borcSerisi() {
    const bor = borclar.filter((b) => b.yon === "borc" && aktif(b));
    if (!bor.length) return [];
    const bas = borcBas;
    const idler = new Set(bor.map((b) => b.id));
    const odeme = {}; for (const k of kayitlar) if (k.tur === "odeme" && idler.has(k.borcId)) odeme[k.tarih] = (odeme[k.tarih] || 0) + k.tutar;
    const ekle = {}; for (const b of bor) { const t = bas(b); ekle[t] = (ekle[t] || 0) + b.toplam; }
    const ilk = Object.keys(ekle).concat(Object.keys(odeme)).sort()[0];
    const bugunD = new Date(); bugunD.setHours(0, 0, 0, 0);
    let d = new Date(ilk + "T00:00:00"); if (aralik) { const sinir = new Date(bugunD); sinir.setDate(sinir.getDate() - aralik + 1); if (d < sinir) d = sinir; }
    // aralığın başına kadar olan bakiye
    let bakiye = 0; const basStr = gunStr(d);
    for (const t in ekle) if (t < basStr) bakiye += ekle[t];
    for (const t in odeme) if (t < basStr) bakiye -= odeme[t];
    const seri = [];
    for (; d <= bugunD; d.setDate(d.getDate() + 1)) { const t = gunStr(d); bakiye += (ekle[t] || 0) - (odeme[t] || 0); seri.push({ t, v: Math.max(0, Math.round(bakiye * 100) / 100), ode: odeme[t] || 0, yeni: ekle[t] || 0 }); }
    return seri;
  }

  // planlı ödemelerle bugünden sonrası (kesik çizgi)
  function gelecekSerisi(sonDeger) {
    const bg = bugun(), plan = {}, yeni = {};
    for (const b of borclar) if (b.yon === "borc") { for (const p of planlar(b)) if (p.tarih > bg) plan[p.tarih] = (plan[p.tarih] || 0) + p.tutar; if (!aktif(b)) yeni[borcBas(b)] = (yeni[borcBas(b)] || 0) + b.kalan; }
    const tarihler = Object.keys(plan).concat(Object.keys(yeni)).sort(); if (!tarihler.length) return [];
    const out = []; let v = sonDeger; const d = new Date(bg + "T00:00:00"); d.setDate(d.getDate() + 1);
    const son = tarihler[tarihler.length - 1];
    for (let k = 0; k < 800; k++, d.setDate(d.getDate() + 1)) { const t = gunStr(d); if (t > son) break; v = Math.max(0, Math.round((v + (yeni[t] || 0) - (plan[t] || 0)) * 100) / 100); out.push({ t, v, plan: plan[t] || 0, yeni: yeni[t] || 0, gelecek: true }); }
    return out;
  }

  function cizgiCiz() {
    const kutu = $("ksBorcGrafik"); kutu.innerHTML = "";
    const gecmis = borcSerisi();
    if (gecmis.length === 1) gecmis.unshift({ ...gecmis[0], ode: 0, yeni: 0 });
    const gelecek = gecmis.length ? gelecekSerisi(gecmis[gecmis.length - 1].v) : [];
    const seri = gecmis.concat(gelecek), gn = gecmis.length;
    if (!seri.length) { kutu.append(el("div", "ks-bos", borclar.some((b) => b.yon === "borc" && !aktif(b)) ? "Şu an aktif borç yok. İleri tarihli borçların günü gelince burada görünür." : "Borç eklediğinde toplam borcun burada gün gün çizilir.")); $("ksBorcGrafikNot").textContent = ""; return; }
    const W = kutu.clientWidth || 600, H = kutu.clientHeight || 240, sol = 62, ust = 10, alt = 26;
    const n = seri.length; const max = yukari(Math.max(...seri.map((p) => p.v)) * 1.05);
    const X = (i) => sol + (i * (W - sol - 8)) / (n - 1), Y = (v) => ust + (H - ust - alt) * (1 - v / max);
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Toplam borç grafiği" });
    eksen(svg, W, H, sol, ust, alt, max);
    const renk = vurgu();
    const yol = gecmis.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
    svg.append(svgEl("path", { d: `${yol} L${X(gn - 1).toFixed(1)},${Y(0)} L${X(0).toFixed(1)},${Y(0)} Z`, fill: renk, "fill-opacity": "0.12" }));
    svg.append(svgEl("path", { d: yol, fill: "none", stroke: renk, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    if (gelecek.length) {
      const gy = seri.slice(gn - 1).map((p, k) => `${k ? "L" : "M"}${X(gn - 1 + k).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
      svg.append(svgEl("path", { d: gy, fill: "none", stroke: renk, "stroke-width": 2, "stroke-dasharray": "6 5", "stroke-opacity": "0.8" }));
      const ayrac = svgEl("text", { x: X(gn - 1) + 6, y: ust + 12 }); ayrac.textContent = "ileri tarihli →"; svg.append(ayrac);
      seri.forEach((p, i) => { if (p.plan || (p.gelecek && p.yeni)) svg.append(svgEl("circle", { cx: X(i), cy: Y(p.v), r: 3.5, fill: "var(--surface)", stroke: renk, "stroke-width": 2 })); });
    }
    const etiketSay = Math.min(n, Math.max(2, Math.floor((W - sol) / 90)));
    for (let k = 0; k < etiketSay; k++) { const i = Math.round((k * (n - 1)) / Math.max(1, etiketSay - 1)); const t = svgEl("text", { x: X(i), y: H - 6, "text-anchor": k === 0 ? "start" : k === etiketSay - 1 ? "end" : "middle" }); t.textContent = kisaTarih(seri[i].t); svg.append(t); }
    const son = gecmis[gn - 1];
    svg.append(svgEl("circle", { cx: X(gn - 1), cy: Y(son.v), r: 4.5, fill: renk, stroke: "var(--surface)", "stroke-width": 2 }));
    const imlecCizgi = svgEl("line", { y1: ust, y2: H - alt, stroke: "var(--muted)", "stroke-width": 1, "stroke-dasharray": "3 3", visibility: "hidden" });
    const imlecNokta = svgEl("circle", { r: 4.5, fill: renk, stroke: "var(--surface)", "stroke-width": 2, visibility: "hidden" });
    svg.append(imlecCizgi, imlecNokta);
    const hedef = svgEl("rect", { x: sol, y: 0, width: W - sol, height: H, fill: "transparent" }); svg.append(hedef);
    kutu.append(svg);
    const ip = ipucuKur(kutu);
    const goster = (cx) => {
      const r = svg.getBoundingClientRect(), x = ((cx - r.left) / r.width) * W;
      const i = Math.max(0, Math.min(n - 1, Math.round(((x - sol) / (W - sol - 8)) * (n - 1)))), p = seri[i];
      imlecCizgi.setAttribute("x1", X(i)); imlecCizgi.setAttribute("x2", X(i)); imlecCizgi.setAttribute("visibility", "visible");
      imlecNokta.setAttribute("cx", X(i)); imlecNokta.setAttribute("cy", Y(p.v)); imlecNokta.setAttribute("visibility", "visible");
      ip.innerHTML = ""; ip.append(el("div", null, kisaTarih(p.t)), el("b", null, tl(p.v)));
      if (p.gelecek && !p.plan && !p.yeni) ip.append(el("div", "ks-alt", "İleri tarih"));
      if (p.plan) ip.append(el("div", "ks-alt", `Planlı ödeme: ${tl(p.plan)}`));
      if (p.ode) ip.append(el("div", "ks-alt", `Ödenen: ${tl(p.ode)}`)); if (p.yeni) ip.append(el("div", "ks-alt", `${p.gelecek ? "Eklenecek borç" : "Yeni borç"}: ${tl(p.yeni)}`));
      ip.style.display = "block"; ip.style.left = (X(i) / W) * 100 + "%"; ip.style.top = (Y(p.v) / H) * 100 + "%";
    };
    const gizle = () => { ip.style.display = "none"; imlecCizgi.setAttribute("visibility", "hidden"); imlecNokta.setAttribute("visibility", "hidden"); };
    hedef.addEventListener("pointermove", (e) => goster(e.clientX)); hedef.addEventListener("pointerdown", (e) => goster(e.clientX)); hedef.addEventListener("pointerleave", gizle);
    const ilk = gecmis[0].v, fark = son.v - ilk;
    $("ksBorcGrafikNot").textContent = `Şu an ${tl(son.v)}.` + (Math.abs(fark) < 0.01 ? "" : ` Bu aralıkta ${fark < 0 ? `${tl(-fark)} azaldı` : `${tl(fark)} arttı`}.`)
      + (gelecek.length ? ` İleri tarihlilerle ${uzunTarih(gelecek[gelecek.length - 1].t)} tarihinde ${tl(gelecek[gelecek.length - 1].v)} olacak.` : "");
  }

  function cubukCiz() {
    const kutu = $("ksGunlukGrafik"); kutu.innerHTML = "";
    const ak = seciliAy(), gunSay = new Date(ay.getFullYear(), ay.getMonth() + 1, 0).getDate(), deger = Array(gunSay).fill(0);
    for (const k of kayitlar) if (ayAnahtar(k.tarih || "") === ak && k.tur === "harcama") deger[+k.tarih.slice(8, 10) - 1] += k.tutar;
    const top = deger.reduce((a, b) => a + b, 0), dolu = deger.filter((v) => v > 0).length;
    $("ksGunlukNot").textContent = top ? `harcama yapılan günlerde ortalama ${tl(Math.round(top / Math.max(1, dolu)))}` : "";
    const W = kutu.clientWidth || 600, H = kutu.clientHeight || 240, sol = 62, ust = 10, alt = 26;
    const max = yukari(Math.max(...deger, 1) * 1.05), adim = (W - sol) / gunSay, gen = Math.max(2, Math.min(22, adim - 2));
    const Y = (v) => ust + (H - ust - alt) * (1 - v / max);
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Günlük gider grafiği" });
    eksen(svg, W, H, sol, ust, alt, max);
    const renk = vurgu(), ip = ipucuKur(kutu);
    deger.forEach((v, i) => {
      const x = sol + i * adim + (adim - gen) / 2;
      if (v > 0) { const h = Math.max(2, Y(0) - Y(v)), r = Math.min(4, gen / 2, h); svg.append(svgEl("path", { d: `M${x},${Y(0)} V${Y(0) - h + r} Q${x},${Y(0) - h} ${x + r},${Y(0) - h} H${x + gen - r} Q${x + gen},${Y(0) - h} ${x + gen},${Y(0) - h + r} V${Y(0)} Z`, fill: renk })); }
      if ((i + 1) % (gunSay > 20 && W < 700 ? 5 : 2) === 1 || i === gunSay - 1) { const t = svgEl("text", { x: x + gen / 2, y: H - 6, "text-anchor": "middle" }); t.textContent = String(i + 1); svg.append(t); }
      const hedef = svgEl("rect", { x: sol + i * adim, y: 0, width: adim, height: H, fill: "transparent" });
      const goster = () => { ip.innerHTML = ""; ip.append(el("div", null, `${i + 1} ${AYLAR[ay.getMonth()]}`), el("b", null, tl(v))); ip.style.display = "block"; ip.style.left = ((x + gen / 2) / W) * 100 + "%"; ip.style.top = (Y(v) / H) * 100 + "%"; };
      hedef.addEventListener("pointerenter", goster); hedef.addEventListener("pointerdown", goster); hedef.addEventListener("pointerleave", () => (ip.style.display = "none"));
      svg.append(hedef);
    });
    kutu.append(svg);
  }

  function grafikler() { if (!acildi) return; cizgiCiz(); cubukCiz(); }
})();
