// kasa-ekle.js — telefondaki "Hızlı ekle" kısayolu (kasa-ekle.html).
// "yemek 100" → gider, "maaş 25000" → gelir, "borç kredi kartı 5000" → o borçtan düşer.
// Açılması için: Kasa'da "Bu telefona Hızlı ekle'yi aç" denmiş olmalı + giriş yapmış admin.
// Veriler Kasa ile aynı yerde: finans/{uid}/kayit, finans/{uid}/borc (kural: sadece sahibi + admin).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const git = () => location.replace("/");
  if (typeof db === "undefined" || !db || !auth) return git();

  // Kasa'daki kategorilerle aynı anahtarlar. Kelimeler küçük harf, Türkçe.
  const GIDER = [
    ["yemek", "Yemek", ["yemek", "yemeğe", "yemeği", "kahvaltı", "öğle", "akşam", "döner", "dürüm", "burger", "popeyes", "pizza", "lahmacun", "köfte", "kebap", "pide", "tost", "kahve", "çay", "pilav", "simit", "restoran", "yemeksepeti", "getir"]],
    ["market", "Market", ["market", "ekmek", "migros", "bim", "a101", "şok", "carrefour", "bakkal", "manav"]],
    ["ulasim", "Ulaşım", ["ulaşım", "yol", "otobüs", "metro", "dolmuş", "taksi", "uber", "benzin", "mazot", "yakıt", "akaryakıt", "kart", "kentkart", "istanbulkart", "otopark", "köprü"]],
    ["fatura", "Fatura / kira", ["fatura", "kira", "elektrik", "su", "doğalgaz", "internet", "telefon", "aidat", "hat"]],
    ["eglence", "Eğlence", ["eğlence", "sinema", "oyun", "steam", "netflix", "spotify", "konser", "maç", "halısaha", "lunapark", "bilardo", "playstation", "ps"]],
    ["giyim", "Giyim", ["giyim", "kıyafet", "ayakkabı", "tişört", "pantolon", "mont", "ceket"]],
    ["saglik", "Sağlık", ["sağlık", "ilaç", "eczane", "doktor", "hastane", "diş"]],
    ["sigara", "Sigara / içki", ["sigara", "içki", "bira", "rakı", "alkol", "tütün", "tekel", "puro", "nargile", "efes"]],
    ["kumar", "İddaa / kumar", ["iddaa", "kupon", "kumar", "bahis", "loto", "piyango"]],
  ];
  const GELIR = [
    ["maas", "Maaş / yevmiye", ["maaş", "yevmiye", "maas", "ücret", "prim", "avans"]],
    ["ek", "Ek iş", ["ekiş", "freelance"]],
    ["hediye", "Hediye / harçlık", ["harçlık", "hediye", "bayram"]],
    ["satis", "Satış", ["satış", "sattım", "sahibinden"]],
  ];
  const kucuk = (s) => s.toLocaleLowerCase("tr-TR");
  const tl = (n) => (Math.round(n * 100) / 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " ₺";
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // "1.250,50" / "1250.5" / "100tl" / "2k" → sayı
  function sayiOku(t) {
    let s = kucuk(t).replace(/₺|tl$|lira$/g, "");
    let carp = 1; if (/^\d+([.,]\d+)?k$/.test(s)) { carp = 1000; s = s.slice(0, -1); }
    if (!/^\d[\d.,]*$/.test(s)) return null;
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
    else if (/\.\d{3}(\.|$)/.test(s) || /,\d{3}(,|$)/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    const n = parseFloat(s) * carp; return n > 0 && isFinite(n) ? Math.round(n * 100) / 100 : null;
  }

  // Yazıyı çöz: { tur, tutar, kategori, katAd, not } ya da { borc:true, ad, tutar } ya da { hata }
  function coz(yazi) {
    const kelime = yazi.trim().split(/\s+/).filter(Boolean);
    if (!kelime.length) return null;
    let tutar = null, ti = -1;
    kelime.forEach((k, i) => { if (tutar == null) { const n = sayiOku(k); if (n != null) { tutar = n; ti = i; } } });
    if (tutar == null) return { hata: "Tutar bulamadım. Örnek: yemek 100" };
    const geri = kelime.filter((_, i) => i !== ti).filter((k) => !/^(tl|₺|lira)$/i.test(k));
    const ilk = kucuk(geri[0] || "");
    if (ilk === "borç" || ilk === "borc") return { borc: true, ad: geri.slice(1).join(" "), tutar };
    const ara = (liste) => { for (const w of geri) { const k = kucuk(w); for (const [key, ad, kel] of liste) if (kel.some((x) => k === x || (x.length > 3 && k.startsWith(x)))) return [key, ad, w]; } return null; };
    const gelir = ara(GELIR), gider = gelir ? null : ara(GIDER);
    const bulunan = gelir || gider;
    const not = geri.join(" ").slice(0, 120);
    if (gelir) return { tur: "gelir", tutar, kategori: gelir[0], katAd: gelir[1], not };
    return { tur: "harcama", tutar, kategori: gider ? gider[0] : "diger", katAd: gider ? gider[1] : "Diğer", not };
  }

  // ---------- uygulama olarak yükleme ----------
  const uygulamada = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/kasa-ekle-sw.js", { scope: "/kasa-ekle" }).catch(() => { /* yerelde olmayabilir */ });
  let yukleOlayi = null;
  function yukleCiz() {
    const kutu = $("yukleKutu");
    if (uygulamada) { kutu.classList.add("gizli"); return; }
    kutu.classList.remove("gizli");
    $("yukleBtn").classList.toggle("gizli", !yukleOlayi);
    $("yukleNot").textContent = yukleOlayi
      ? "Ana ekrana ayrı bir uygulama olarak gelir, tarayıcı çubuğu olmadan açılır."
      : "Chrome'da sağ üstteki ⋮ menüsünden \"Uygulamayı yükle\" (ya da \"Ana ekrana ekle\" → \"Yükle\") seç. \"Kısayol oluştur\"u değil, Yükle'yi seç.";
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); yukleOlayi = e; yukleCiz(); });
  addEventListener("appinstalled", () => { yukleOlayi = null; $("yukleNot").textContent = "Yüklendi. Ana ekrandaki ₺ ikonundan aç."; $("yukleBtn").classList.add("gizli"); });
  $("yukleBtn").addEventListener("click", async () => { if (!yukleOlayi) return; yukleOlayi.prompt(); try { await yukleOlayi.userChoice; } catch { /* yok */ } yukleOlayi = null; yukleCiz(); });
  yukleCiz();

  let kok = null, kayitlar = [], borclar = [];

  // ---------- giriş: admin olmalı ----------
  const zaman = setTimeout(git, 10000);
  auth.onAuthStateChanged(async (u) => {
    if (!u || u.isAnonymous) return git();
    try {
      const p = await db.collection("kullanicilar").doc(u.uid).get();
      if (!p.exists || p.data().rol !== "admin") return git();
    } catch { return git(); }
    clearTimeout(zaman);
    kok = db.collection("finans").doc(u.uid);
    $("kapi").classList.add("gizli"); $("icerik").classList.remove("gizli");
    const ayBasi = bugun().slice(0, 8) + "01";
    kok.collection("kayit").where("tarih", ">=", ayBasi).onSnapshot((s) => { kayitlar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); }, hata);
    kok.collection("borc").onSnapshot((s) => { borclar = s.docs.map((d) => ({ id: d.id, ...d.data() })); ciz(); planUygula(); }, hata);
    setTimeout(() => $("giris").focus(), 50);
  });
  // Kasa'da planlanan ileri tarihli ödemelerin günü geldiyse gerçek ödemeye çevir (kasa.js ile aynı mantık).
  const aktif = (b) => !b.baslangic || b.baslangic <= bugun(); // ileri tarihli borç henüz sayılmaz
  const planlar = (b) => (Array.isArray(b.plan) ? b.plan : []).slice().sort((x, y) => (x.tarih < y.tarih ? -1 : 1));
  const isleniyor = new Set();
  async function planUygula() {
    const bg = bugun();
    for (const b of borclar) {
      if (!planlar(b).some((p) => p.tarih <= bg) || isleniyor.has(b.id)) continue;
      isleniyor.add(b.id);
      const ref = kok.collection("borc").doc(b.id);
      const yaz = (taze, yazici) => {
        let kalan = taze.kalan;
        for (const p of planlar(taze).filter((q) => q.tarih <= bg)) {
          const m = Math.round(Math.min(p.tutar, Math.max(0, kalan)) * 100) / 100; if (!(m > 0)) continue;
          kalan = Math.round((kalan - m) * 100) / 100;
          yazici.set(kok.collection("kayit").doc(), { tur: taze.yon === "borc" ? "odeme" : "tahsil", tutar: m, kategori: "borc", borcId: b.id, tarih: p.tarih, not: taze.ad, planli: true, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
        }
        yazici.update(ref, { kalan, plan: planlar(taze).filter((p) => p.tarih > bg) });
      };
      try {
        if (db.runTransaction) await db.runTransaction(async (tx) => { const s = await tx.get(ref); if (s.exists) yaz(s.data(), tx); });
        else { const batch = db.batch(); yaz(b, batch); await batch.commit(); }
      } catch (e) { hata(e); }
      isleniyor.delete(b.id);
    }
  }
  function hata(e) { console.warn(e); bildir(String(e && e.code).includes("permission") ? "Erişim reddedildi (Firebase kuralları?)" : "Bağlantı hatası"); }

  let bt = null;
  function bildir(y) { const b = $("bildirim"); b.textContent = y; b.classList.add("acik"); clearTimeout(bt); bt = setTimeout(() => b.classList.remove("acik"), 2200); }

  function borcBul(ad) {
    const acik = borclar.filter((b) => b.yon === "borc" && b.kalan > 0 && aktif(b));
    if (!ad) return acik.length === 1 ? acik[0] : null;
    const a = kucuk(ad);
    return acik.find((b) => kucuk(b.ad) === a) || acik.find((b) => kucuk(b.ad).includes(a) || a.includes(kucuk(b.ad))) || null;
  }

  $("giris").addEventListener("input", () => {
    const r = coz($("giris").value), o = $("onizle"); o.textContent = "";
    if (!r) return;
    if (r.hata) { o.textContent = r.hata; return; }
    if (r.borc) { const b = borcBul(r.ad); o.append(b ? `Borç azalt: ` : "Böyle bir borç bulamadım", ...(b ? [el("b", null, `${b.ad} −${tl(Math.min(r.tutar, b.kalan))}`)] : [])); return; }
    o.append(r.tur === "gelir" ? "Gelir: " : "Gider: ", el("b", null, `${r.katAd} ${tl(r.tutar)}`));
  });

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!kok) return;
    const r = coz($("giris").value);
    if (!r) return;
    if (r.hata) return bildir(r.hata);
    try {
      if (r.borc) {
        const b = borcBul(r.ad); if (!b) return bildir("Borç bulunamadı. Kasa'daki adıyla yaz.");
        const m = Math.round(Math.min(r.tutar, b.kalan) * 100) / 100, batch = db.batch();
        batch.set(kok.collection("kayit").doc(), { tur: "odeme", tutar: m, kategori: "borc", borcId: b.id, tarih: bugun(), not: b.ad, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
        batch.update(kok.collection("borc").doc(b.id), { kalan: Math.round((b.kalan - m) * 100) / 100 });
        await batch.commit(); bildir(`${b.ad}: −${tl(m)}`);
      } else {
        await kok.collection("kayit").add({ tur: r.tur, tutar: r.tutar, kategori: r.kategori, tarih: bugun(), not: r.not, olusturma: firebase.firestore.FieldValue.serverTimestamp() });
        bildir(`${r.tur === "gelir" ? "Gelir" : "Gider"} eklendi: ${tl(r.tutar)}`);
      }
      $("giris").value = ""; $("onizle").textContent = ""; $("giris").focus();
      if (navigator.vibrate) navigator.vibrate(30);
    } catch (err) { hata(err); }
  });

  function ciz() {
    const bg = bugun(), ay = bg.slice(0, 7);
    let gun = 0, ayG = 0, ayGel = 0;
    for (const k of kayitlar) { if (!k.tarih || k.tarih.slice(0, 7) !== ay) continue; if (k.tur === "harcama") { ayG += k.tutar; if (k.tarih === bg) gun += k.tutar; } else if (k.tur === "gelir") ayGel += k.tutar; }
    $("bugunGider").textContent = tl(gun); $("ayGider").textContent = tl(ayG); $("ayGelir").textContent = tl(ayGel);
    $("borcTop").textContent = tl(borclar.filter((b) => b.yon === "borc" && b.kalan > 0 && aktif(b)).reduce((a, b) => a + b.kalan, 0));
    const l = $("liste"); l.innerHTML = "";
    const son = kayitlar.filter((k) => k.tarih === bg).sort((a, b) => ((b.olusturma && b.olusturma.toMillis && b.olusturma.toMillis()) || 0) - ((a.olusturma && a.olusturma.toMillis && a.olusturma.toMillis()) || 0)).slice(0, 8);
    if (son.length) l.append(el("div", "ornek", "Bugün"));
    for (const k of son) {
      const s = el("div", "satir"), orta = el("div");
      const ad = k.kategori === "borc" ? "Borç azaltıldı" : ([...GIDER, ...GELIR].find((x) => x[0] === k.kategori) || [, k.kategori === "diger" ? "Diğer" : k.kategori])[1];
      orta.append(el("div", null, k.not || ad), el("small", null, ad));
      const arti = k.tur === "gelir";
      const geri = el("button", "geri", "Geri al");
      geri.onclick = async () => {
        try {
          const batch = db.batch(); batch.delete(kok.collection("kayit").doc(k.id));
          const b = k.borcId && borclar.find((x) => x.id === k.borcId); if (b) batch.update(kok.collection("borc").doc(b.id), { kalan: Math.round((b.kalan + k.tutar) * 100) / 100 });
          await batch.commit(); bildir("Geri alındı");
        } catch (err) { hata(err); }
      };
      s.append(orta, el("div", "tutar " + (k.kategori === "borc" ? "" : arti ? "iyi" : "kotu"), (k.kategori === "borc" ? "" : arti ? "+" : "−") + tl(k.tutar)), geri);
      l.append(s);
    }
  }
})();
