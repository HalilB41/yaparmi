// ============================================================
// kahve.js — "Alihan'ın Enayi Kahvesi" (kahve.html) + ana sayfadaki karonun sayısı.
//   sayaclar/kahve { toplam, kisi: { uid: { ad, n, son } } } → sayaç ve en çok içenler (herkes okur)
//   kahve/{id} { uid, ad, resimUrl, kucukUrl, tarih }         → kanıtlar (giriş yapan okur)
// İkisini de SADECE sunucu yazar (api/galeri.js: kahve, kahveSil); fotoğrafsız sayaç artmaz.
// Fotoğraf canlı kameradan alınır (getUserMedia). Dosya seçme kutusu yok, galeriden yüklenemez.
// ============================================================
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const karo = $("kahveKaroSayi"), sayfa = $("khSayfa");
  const hazir = typeof db !== "undefined" && db;
  const para = (n) => Number(n || 0).toLocaleString("tr-TR");
  const ARA_MS = 10 * 60000; // api/galeri.js KAHVE_ARA_MS ile aynı (asıl sınırı sunucu uygular)
  let profil = null, sayac = null;

  if (hazir && (karo || sayfa)) {
    db.collection("sayaclar").doc("kahve").onSnapshot((s) => {
      const v = s.exists ? s.data() : { toplam: 0, kisi: {} };
      if (karo) karo.textContent = v.toplam ? `Şimdiye kadar ${para(v.toplam)} kahve gitti. İçtiysen kanıtla.` : "İçtiysen fotoğrafla kanıtla, sayaç artsın.";
      if (sayfa) sayacCiz(v);
    }, () => { if (sayfa) { $("khToplam").textContent = "–"; $("khLig").innerHTML = '<p class="muted">Sayaç şu an okunamadı.</p>'; } });
  }
  if (!sayfa) return;
  if (!hazir) { $("khIctim").disabled = true; $("khNot").textContent = "Site şu an bağlı değil, biraz sonra dene."; return; }

  // ---------------- Sayaç + en çok içenler ----------------
  let oncekiToplam = null;
  function sayacCiz(v) {
    sayac = v;
    const t = $("khToplam");
    t.textContent = para(v.toplam);
    if (oncekiToplam !== null && v.toplam > oncekiToplam) { t.classList.remove("artti"); void t.offsetWidth; t.classList.add("artti"); }
    oncekiToplam = v.toplam || 0;
    const kutu = $("khLig");
    const liste = Object.entries(v.kisi || {}).map(([uid, k]) => ({ uid, ad: k.ad, n: k.n || 0 })).filter((k) => k.n > 0).sort((a, b) => b.n - a.n).slice(0, 10);
    kutu.textContent = "";
    if (!liste.length) { const p = document.createElement("p"); p.className = "muted"; p.textContent = "Henüz kimse kanıtlamadı. İlk yudum senin olsun."; kutu.append(p); return; }
    liste.forEach((k, i) => {
      const r = document.createElement("div"); r.className = "kh-kisi" + (profil && profil.uid === k.uid ? " ben" : "");
      const sira = document.createElement("span"); sira.className = "kh-sira"; sira.textContent = ["🥇", "🥈", "🥉"][i] || String(i + 1);
      const say = document.createElement("b"); say.textContent = para(k.n) + " ☕";
      r.append(sira, Ekonomi.isim(k.ad), say);
      kutu.append(r);
    });
  }

  // ---------------- Kanıtlar ----------------
  const izgara = $("khIzgara");
  let birak = null;
  function izgaraYazi(m) { izgara.textContent = ""; const p = document.createElement("p"); p.className = "muted"; p.textContent = m; izgara.append(p); }
  function kanitDinle() {
    if (birak) { birak(); birak = null; }
    if (!profil) { izgaraYazi("Kanıt fotoğraflarını sadece giriş yapanlar görür."); return; }
    birak = db.collection("kahve").orderBy("tarih", "desc").limit(24).onSnapshot((s) => {
      izgara.textContent = "";
      if (!s.docs.length) { izgaraYazi("Henüz kanıt yok."); return; }
      s.docs.forEach((d) => {
        const v = d.data(), f = GaleriR2.foto(d);
        if (!f) return;
        const k = document.createElement("figure"); k.className = "kh-kanit";
        const a = document.createElement("a"); a.href = f.buyuk; a.target = "_blank"; a.rel = "noopener";
        const img = document.createElement("img"); img.src = f.kucuk; img.loading = "lazy"; img.alt = `${v.ad} kahve içerken`;
        a.append(img);
        const alt = document.createElement("figcaption");
        const zaman = document.createElement("small");
        zaman.textContent = f.tarih ? new Date(f.tarih).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "az önce";
        alt.append(Ekonomi.isim(v.ad, undefined, { unvan: false }), zaman);
        k.append(a, alt);
        if (profil.rol === "admin" || profil.uid === v.uid) {
          const x = document.createElement("button"); x.type = "button"; x.className = "kh-sil"; x.textContent = "🗑️"; x.setAttribute("aria-label", `${v.ad} kanıtını sil`);
          x.addEventListener("click", async () => {
            if (!confirm(`${v.ad} adlı kişinin kanıtı silinsin mi? Sayaç 1 azalır.`)) return;
            x.disabled = true;
            try { await GaleriR2.kahveSil(d.id); Ekonomi.toast("Kanıt silindi, sayaç 1 azaldı.", 3500); }
            catch (e) { x.disabled = false; Ekonomi.toast("⚠️ " + e.message, 4500); }
          });
          k.append(x);
        }
        izgara.append(k);
      });
    }, (e) => izgaraYazi("Kanıtlar okunamadı: " + e.message));
  }
  let oncekiUid;
  YaparmiAuth.onChange((p) => {
    profil = p;
    const uid = p ? p.uid : null;
    if (uid !== oncekiUid) { oncekiUid = uid; kanitDinle(); }
  });

  // ---------------- Kamera ----------------
  const kamera = $("khKamera"), video = $("khVideo"), onizleme = $("khOnizleme"), kadrajYazi = $("khKadrajYazi"), durum = $("khDurum");
  let akis = null, yon = "environment", foto = "", acilis = 0, gonderiliyor = false;

  function durdur() { if (akis) akis.getTracks().forEach((t) => t.stop()); akis = null; video.srcObject = null; $("khCek").disabled = true; }
  function kapat() {
    if (gonderiliyor) return;
    acilis++; durdur(); foto = "";
    kamera.hidden = true; document.body.style.overflow = "";
    $("khIctim").focus();
  }
  function hataYazisi(e) {
    switch (e && e.name) {
      case "NotAllowedError": case "SecurityError": return "Kamera izni verilmedi. Adres çubuğundaki kilit simgesinden bu site için kameraya izin ver, sonra tekrar dene.";
      case "NotFoundError": case "OverconstrainedError": return "Bu cihazda kamera bulunamadı. Telefonundan gir.";
      case "NotReadableError": return "Kamerayı başka bir uygulama kullanıyor. Onu kapatıp tekrar dene.";
      default: return "Kamera açılamadı. Siteyi Chrome ya da Safari'de açıp tekrar dene.";
    }
  }
  async function kameraAc() {
    const benim = ++acilis;
    durdur(); foto = ""; durum.textContent = "";
    onizleme.hidden = true; video.hidden = false;
    $("khCekTuslar").hidden = false; $("khKararTuslar").hidden = true;
    kadrajYazi.textContent = "Kamera açılıyor…"; kadrajYazi.hidden = false;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      kadrajYazi.textContent = "Bu tarayıcı kamerayı açamıyor. Linke WhatsApp ya da Instagram içinden bastıysan siteyi Chrome ya da Safari'de aç.";
      return;
    }
    try {
      const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: yon }, width: { ideal: 1280 }, height: { ideal: 1280 } } });
      if (benim !== acilis) { a.getTracks().forEach((t) => t.stop()); return; } // bu arada kapatıldı
      akis = a;
      const gercek = (a.getVideoTracks()[0].getSettings() || {}).facingMode;
      video.classList.toggle("ayna", (gercek || yon) === "user");
      video.srcObject = a;
      await video.play().catch(() => {});
      if (benim !== acilis) return;
      kadrajYazi.hidden = true;
      $("khCek").disabled = false; $("khCek").focus();
    } catch (e) {
      if (benim === acilis) kadrajYazi.textContent = hataYazisi(e);
    }
  }

  $("khIctim").addEventListener("click", (e) => {
    if (!profil) {
      e.stopPropagation();
      window.scrollTo({ top: 0, behavior: "smooth" });
      const t = $("authToggle"), p = $("authPanel");
      if (t && p && p.hidden) t.click();
      $("khNot").textContent = "Kahven adına yazılsın diye önce giriş yap ya da kayıt ol.";
      return;
    }
    // Yeni saydırdıysa boşuna fotoğraf çektirme
    const son = (sayac && sayac.kisi && sayac.kisi[profil.uid] || {}).son || 0, kalan = ARA_MS - (Date.now() - son);
    if (kalan > 0) { $("khNot").textContent = `Bir kahve daha mı? ${Math.ceil(kalan / 60000)} dakika sonra tekrar saydırabilirsin.`; return; }
    kamera.hidden = false; document.body.style.overflow = "hidden";
    kameraAc();
  });
  $("khKapat").addEventListener("click", kapat);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !kamera.hidden) kapat(); });
  // Sekme arkaya gidince / sayfadan çıkınca kamera ışığı yanık kalmasın
  document.addEventListener("visibilitychange", () => { if (document.hidden && !kamera.hidden && !foto) kapat(); });
  addEventListener("pagehide", durdur);
  $("khCevir").addEventListener("click", () => { yon = yon === "environment" ? "user" : "environment"; kameraAc(); });
  $("khTekrar").addEventListener("click", kameraAc);

  $("khCek").addEventListener("click", () => {
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return;
    // Kadrajda görünen kare: ortadan kırp, 720×720
    const b = Math.min(w, h), c = document.createElement("canvas"); c.width = c.height = 720;
    c.getContext("2d").drawImage(video, (w - b) / 2, (h - b) / 2, b, b, 0, 0, 720, 720);
    foto = c.toDataURL("image/jpeg", 0.82);
    durdur();
    onizleme.src = foto; onizleme.hidden = false; video.hidden = true;
    $("khCekTuslar").hidden = true; $("khKararTuslar").hidden = false;
    $("khGonder").focus();
  });

  $("khGonder").addEventListener("click", async () => {
    if (!foto || gonderiliyor) return;
    const g = $("khGonder");
    gonderiliyor = true; g.disabled = $("khTekrar").disabled = $("khKapat").disabled = true;
    durum.textContent = "Gönderiliyor…";
    let r = null;
    try { r = await GaleriR2.kahveYukle(foto); }
    catch (e) { durum.textContent = "⚠️ " + e.message; }
    gonderiliyor = false; g.disabled = $("khTekrar").disabled = $("khKapat").disabled = false;
    if (!r) return;
    kapat();
    Ekonomi.toast(`☕ Kanıt kabul. Alihan'dan giden ${para(r.toplam)}. kahve, senin ${para(r.benim)}. kahven.`, 6000);
  });
})();
