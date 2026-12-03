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
    harcama: [["yemek", "🍔", "Yemek"], ["market", "🛒", "Market"], ["ulasim", "🚌", "Ulaşım"], ["fatura", "🧾", "Fatura / kira"], ["eglence", "🎮", "Eğlence"], ["giyim", "👕", "Giyim"], ["saglik", "💊", "Sağlık"], ["sigara", "🚬", "Sigara / içki"], ["kumar", "🎰", "İddaa / kumar"], ["diger", "📦", "Diğer"]],
    gelir: [["maas", "💼", "Maaş / yevmiye"], ["ek", "🪙", "Ek iş"], ["hediye", "🎁", "Hediye / harçlık"], ["satis", "🏷️", "Satış"], ["diger", "📦", "Diğer"]],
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

  function basla() {
    $("ksKapi").classList.add("ks-gizli"); $("ksSayfa").classList.remove("ks-gizli");
    $("ksTarih").value = bugun(); katDoldur();
    kok.onSnapshot((s) => { butce = (s.exists && +s.data().butce) || 0; if (butce) $("ksButce").value = butce; ciz(); }, hata);
    kok.collection("kayit").orderBy("tarih", "desc").limit(1500).onSnapshot((s) => { kayitlar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); }, hata);
    kok.collection("borc").onSnapshot((s) => { borclar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); }, hata);
  }
  function hata(e) { console.warn(e); if (String(e && e.code).includes("permission")) { alert("Erişim reddedildi. Firebase kurallarını yapıştırdın mı?"); } }

  function katDoldur() { const s = $("ksKategori"); s.innerHTML = ""; for (const [k, i, a] of KAT[tur]) { const o = el("option", null, `${i} ${a}`); o.value = k; s.append(o); } }

  // ---------- olaylar ----------
  $("ksTurSekme").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; tur = b.dataset.tur; [...$("ksTurSekme").children].forEach((x) => x.classList.toggle("aktif", x === b)); katDoldur(); });
  $("ksBorcSekme").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; yon = b.dataset.yon; [...$("ksBorcSekme").children].forEach((x) => x.classList.toggle("aktif", x === b)); $("ksBorcEkleBtn").textContent = yon === "borc" ? "Borç ekle" : "Alacak ekle"; ciz(); });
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
    const taksit = Math.max(0, Math.round((parseFloat($("ksBTaksit").value) || 0) * 100) / 100), gun = Math.min(31, Math.max(0, parseInt($("ksBGun").value, 10) || 0));
    await kok.collection("borc").add({ yon, ad: $("ksBAd").value.trim().slice(0, 60), toplam, kalan: toplam, taksit, gun, olusturma: firebase.firestore.FieldValue.serverTimestamp() }).catch(hata);
    ["ksBAd", "ksBTutar", "ksBTaksit", "ksBGun"].forEach((i) => ($(i).value = ""));
  });
  $("ksCsv").onclick = () => {
    const ak = seciliAy(), satir = [["Tarih", "Tür", "Kategori", "Tutar", "Not"]];
    for (const k of kayitlar.filter((x) => ayAnahtar(x.tarih) === ak).slice().reverse()) satir.push([k.tarih, k.tur, (katBul(k.tur, k.kategori) || [, , k.kategori])[2], String(k.tutar).replace(".", ","), (k.not || "").replace(/"/g, "'")]);
    const csv = "﻿" + satir.map((r) => r.map((c) => `"${c}"`).join(";")).join("\n");
    const a = el("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `kasa-${ak}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  async function borcOde(b, miktar) {
    miktar = Math.round(Math.min(miktar, b.kalan) * 100) / 100; if (!(miktar > 0)) return;
    const batch = db.batch(), kRef = kok.collection("kayit").doc();
    batch.set(kRef, { tur: b.yon === "borc" ? "odeme" : "tahsil", tutar: miktar, kategori: "borc", borcId: b.id, tarih: bugun(), not: `${b.yon === "borc" ? "Ödeme" : "Tahsilat"}: ${b.ad}`, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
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
      if (k.tur === "gelir" || k.tur === "tahsil") gelir += k.tutar;
      else { gider += k.tutar; const key = k.tur === "odeme" ? "borc" : k.kategori; kat[key] = (kat[key] || 0) + k.tutar; }
    }
    $("ksGelir").textContent = tl(gelir); $("ksGider").textContent = tl(gider);
    const kalan = gelir - gider; $("ksKalan").textContent = tl(kalan); $("ksKalan").className = kalan >= 0 ? "ks-iyi" : "ks-kotu";
    const acikBorc = borclar.filter((b) => b.yon === "borc" && b.kalan > 0), acikAlacak = borclar.filter((b) => b.yon === "alacak" && b.kalan > 0);
    $("ksBorcTop").textContent = tl(acikBorc.reduce((a, b) => a + b.kalan, 0));
    $("ksAlacakTop").textContent = tl(acikAlacak.reduce((a, b) => a + b.kalan, 0));
    const odenen = (b) => bu.filter((k) => k.borcId === b.id).reduce((a, k) => a + k.tutar, 0);
    $("ksBuAyOde").textContent = tl(acikBorc.reduce((a, b) => a + Math.max(0, Math.min(b.kalan, (b.taksit || b.kalan) - odenen(b))), 0));

    // hareketler
    const liste = $("ksListe"); liste.innerHTML = "";
    if (!bu.length) liste.append(el("div", "ks-bos", "Bu ay kayıt yok."));
    for (const k of bu) {
      const s = el("div", "ks-satir"), kb = k.kategori === "borc" ? [null, k.tur === "odeme" ? "📤" : "📥", k.tur === "odeme" ? "Borç ödemesi" : "Tahsilat"] : katBul(k.tur, k.kategori) || [null, "📦", k.kategori];
      const orta = el("div"); orta.append(el("div", null, k.not || kb[2]), el("div", "ks-alt", `${k.tarih.split("-").reverse().join(".")} · ${kb[2]}`));
      const arti = k.tur === "gelir" || k.tur === "tahsil";
      const sil = el("button", "ks-sil", "🗑"); sil.title = "Sil";
      sil.onclick = async () => {
        if (!confirm("Bu kayıt silinsin mi?")) return;
        const batch = db.batch(); batch.delete(kok.collection("kayit").doc(k.id));
        const b = k.borcId && borclar.find((x) => x.id === k.borcId); if (b) batch.update(kok.collection("borc").doc(b.id), { kalan: Math.round((b.kalan + k.tutar) * 100) / 100 });
        await batch.commit().catch(hata);
      };
      s.append(el("div", "ks-ikon", kb[1]), orta, el("div", "ks-tutar " + (arti ? "ks-iyi" : "ks-kotu"), (arti ? "+" : "−") + tl(k.tutar)), sil);
      liste.append(s);
    }

    // kategoriler + bütçe
    const kd = $("ksKatlar"); kd.innerHTML = "";
    const sirali = Object.entries(kat).sort((a, b) => b[1] - a[1]), en = sirali.length ? sirali[0][1] : 1;
    if (!sirali.length) kd.append(el("div", "ks-bos", "Bu ay gider yok."));
    for (const [k, t] of sirali) {
      const info = k === "borc" ? [null, "📤", "Borç ödemesi"] : katBul("harcama", k) || [null, "📦", k];
      const r = el("div", "ks-kat"), b = el("div", "ks-bar"), i = el("i"); i.style.width = (t / en) * 100 + "%"; b.append(i);
      r.append(el("span", null, `${info[1]} ${info[2]}`), b, el("span", null, tl(t))); kd.append(r);
    }
    const bb = $("ksButceBar").firstElementChild;
    if (butce > 0) { const o = gider / butce; bb.style.width = Math.min(100, o * 100) + "%"; bb.style.background = o > 1 ? "#ef4444" : o > 0.8 ? "#f59e0b" : "#22c55e"; $("ksButceYazi").textContent = `${tl(gider)} / ${tl(butce)}${o > 1 ? " · limit aşıldı" : ""}`; }
    else { bb.style.width = "0"; $("ksButceYazi").textContent = "limit yok"; }

    // borçlar
    const bd = $("ksBorclar"); bd.innerHTML = "";
    const gun = simdi.getDate(), buAy = ak === `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, "0")}`;
    const goster = borclar.filter((b) => b.yon === yon).sort((a, b) => (b.kalan > 0) - (a.kalan > 0) || (a.gun || 99) - (b.gun || 99));
    if (!goster.length) bd.append(el("div", "ks-bos", yon === "borc" ? "Kayıtlı borç yok. Aşağıdan ekle." : "Sana borçlu kimse yok. Aşağıdan ekle."));
    for (const b of goster) {
      const kart = el("div", "ks-borc"), ust = el("div", "ks-borc-ust");
      ust.append(el("b", null, b.ad), el("span", "ks-tutar " + (b.kalan > 0 ? (yon === "borc" ? "ks-kotu" : "ks-iyi") : ""), `${tl(b.kalan)} kaldı`));
      kart.append(ust);
      const odBuAy = odenen(b), taksitTamam = b.taksit > 0 && odBuAy >= Math.min(b.taksit, b.kalan + odBuAy);
      const alt = el("div", "ks-alt", `Toplam ${tl(b.toplam)}${b.taksit ? ` · aylık ${tl(b.taksit)}` : ""}${b.gun ? ` · her ayın ${b.gun}'i` : ""}`);
      if (b.kalan <= 0) alt.append(" ", el("span", "ks-rozet odendi", "✅ kapandı"));
      else if (b.gun && buAy) { if (taksitTamam) alt.append(" ", el("span", "ks-rozet odendi", "bu ay ödendi")); else if (gun > b.gun) alt.append(" ", el("span", "ks-rozet gec", `${gun - b.gun} gün gecikti`)); else if (b.gun - gun <= 3) alt.append(" ", el("span", "ks-rozet yakin", b.gun === gun ? "bugün" : `${b.gun - gun} gün kaldı`)); }
      kart.append(alt);
      const bar = el("div", "ks-bar"), i = el("i"); i.style.width = Math.min(100, ((b.toplam - b.kalan) / b.toplam) * 100) + "%"; if (yon === "alacak") i.style.background = "#22c55e"; bar.append(i); kart.append(bar);
      const dugmeler = el("div", "ks-borc-alt");
      if (b.kalan > 0) {
        if (b.taksit > 0) { const t = el("button", "ks-btn kucuk ana", `${yon === "borc" ? "Taksit öde" : "Taksit al"} (${tl(Math.min(b.taksit, b.kalan))})`); t.onclick = () => borcOde(b, b.taksit); dugmeler.append(t); }
        const s = el("button", "ks-btn kucuk", yon === "borc" ? "Tutar öde…" : "Tutar al…"); s.onclick = () => { const v = parseFloat(String(prompt(`Ne kadar? (kalan ${tl(b.kalan)})`, "") || "").replace(",", ".")); if (v > 0) borcOde(b, v); }; dugmeler.append(s);
        const h = el("button", "ks-btn kucuk", "Hepsini kapat"); h.onclick = () => { if (confirm(`${tl(b.kalan)} tek seferde kapatılsın mı?`)) borcOde(b, b.kalan); }; dugmeler.append(h);
      }
      const sil = el("button", "ks-btn kucuk", "🗑 Sil"); sil.onclick = async () => { if (confirm(`"${b.ad}" silinsin mi? Ödeme kayıtları hareketlerde kalır.`)) await kok.collection("borc").doc(b.id).delete().catch(hata); }; dugmeler.append(sil);
      kart.append(dugmeler); bd.append(kart);
    }
  }
})();
