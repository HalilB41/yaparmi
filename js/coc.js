// coc.js — satılık Clash of Clans hesapları paneli (coc.html, adres: /coc). Kayıtlı her üyenin kendi listesi var.
// Sayfaya sitede bilerek link verilmiyor, sadece adresi bilen açar.
// Veriler: finans/{uid}/coc/{id}            { bb, lv, tag, ilan: {siteId: true}, satildi, kapak, fotoSay, tarih }
//          finans/{uid}/coc/{id}/foto/{fid} { resim (base64 JPEG), sira }
//          finans/{uid}/coc_ayar/siteler    { liste: [{id, ad}] }
// Firestore kuralı: "CoC paneli" bloğu (Claude outputs/firestore.rules). Herkes sadece kendi kayıtlarını okur/yazar.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const dugme = (txt, cls, fn) => { const b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };
  const kapiYaz = (t) => { $("ccKapiYazi").textContent = t; };
  if (typeof db === "undefined" || !db || !window.YaparmiAuth) { kapiYaz("Veritabanına bağlanılamadı. Sayfayı yenile."); return; }
  const FV = firebase.firestore.FieldValue;
  const MAKS_FOTO = 12;

  let kok = null, uid = null, birak = [], hesaplar = null, siteler = [], durum = "satista";
  let duzen = null, fotolar = [], silinen = [], secili = new Set(), mesgul = false, siteSil = false, acilis = 0;

  // ---------- giriş ----------
  let ilk = true;
  window.YaparmiAuth.onChange((p) => {
    if (ilk) { ilk = false; if (!p) return; } // oturum henüz yüklenmedi
    $("ccKapi").hidden = !!p; $("ccPanel").hidden = !p; $("ccKapiDugme").hidden = !!p;
    if (!p) { kapat(); kapiYaz("Lütfen kayıt olun. Bu sayfayı kullanmak için üye olman gerekiyor."); return; }
    if (uid === p.uid) return;
    kapat(); uid = p.uid; kok = db.collection("finans").doc(uid); ciz();
    birak = [
      kok.collection("coc").orderBy("tarih", "desc").onSnapshot((s) => {
        hesaplar = s.docs.map((d) => ({ ...d.data(), id: d.id })); ciz();
      }, (e) => { $("ccListe").replaceChildren(el("div", "card cc-bos", "Hesaplar okunamadı: " + e.message)); }),
      kok.collection("coc_ayar").doc("siteler").onSnapshot((s) => {
        siteler = (s.exists && s.data().liste) || []; ciz(); formSiteCiz();
      }, (e) => console.warn("Siteler okunamadı:", e.message)),
    ];
  });
  // Sağ üstteki giriş / kayıt penceresini (js/site.js) istenen kipte aç
  function girisAc(e, kayit) {
    e.stopPropagation(); // site.js dışarı tıklamada pencereyi kapatıyor
    if (!!$("authPassConfirm") !== kayit && $("authSwitch")) $("authSwitch").click();
    if ($("authPanel").hidden) $("authToggle").click();
    if ($("authUser")) $("authUser").focus();
  }
  $("ccKayitOl").addEventListener("click", (e) => girisAc(e, true));
  $("ccGirisYap").addEventListener("click", (e) => girisAc(e, false));
  function kapat() {
    birak.forEach((f) => f()); birak = []; uid = kok = hesaplar = null; siteler = [];
    $("ccListe").replaceChildren();
    if ($("ccForm").open) $("ccForm").close();
    if ($("ccBuyuk").open) $("ccBuyuk").close();
  }

  // ---------- liste ----------
  const belge = (id) => kok.collection("coc").doc(id);
  const yaz = (id, veri) => belge(id).update(veri).catch((e) => { alert("Kaydedilemedi: " + e.message); ciz(); });

  function siteKutu(s, isaretli, fn) {
    const l = el("label", "cc-site"), i = el("input"); i.type = "checkbox"; i.checked = isaretli;
    i.addEventListener("change", () => fn(i.checked));
    l.append(i, document.createTextNode(s.ad)); return l;
  }

  function kart(h) {
    const k = el("article", "card cc-kart" + (h.satildi ? " satildi" : ""));
    if (h.kapak) {
      const b = dugme("", "cc-kapak", () => buyut(h)); b.setAttribute("aria-label", "Resimleri aç");
      const im = el("img"); im.src = h.kapak; im.alt = ""; b.append(im);
      if (h.fotoSay > 1) b.append(el("span", "", h.fotoSay + " resim"));
      k.append(b);
    }
    const ic = el("div", "cc-ic"), ad = el("div", "cc-ad");
    if (h.bb) ad.append(el("span", "", "BB " + h.bb));
    if (h.lv) ad.append(el("span", "", "Level " + h.lv));
    if (!h.bb && !h.lv) ad.append(el("span", "muted", "Seviye yazılmamış"));
    ic.append(ad);
    if (h.tag) {
      const t = dugme(h.tag, "link-btn cc-tag", async () => {
        try { await navigator.clipboard.writeText(h.tag); t.textContent = "Kopyalandı"; } catch { t.textContent = "Kopyalanamadı"; }
        setTimeout(() => { t.textContent = h.tag; }, 1200);
      });
      t.title = "ID'yi kopyala"; ic.append(t);
    }
    if (siteler.length) {
      const s = el("div", "cc-siteler");
      siteler.forEach((x) => s.append(siteKutu(x, !!(h.ilan && h.ilan[x.id]), (v) => yaz(h.id, { ["ilan." + x.id]: v ? true : FV.delete() }))));
      ic.append(s);
    }
    const alt = el("div", "cc-alt");
    alt.append(dugme("Düzenle", "admin-btn", () => formAc(h)), dugme(h.satildi ? "Satışa geri al" : "Satıldı", "admin-btn", () => yaz(h.id, { satildi: !h.satildi })));
    ic.append(alt); k.append(ic); return k;
  }

  function ciz() {
    const L = $("ccListe");
    if (!hesaplar) { L.replaceChildren(el("div", "card cc-bos", "Yükleniyor…")); return; }
    const ara = $("ccAra").value.trim().toLocaleLowerCase("tr-TR");
    const uyan = hesaplar.filter((h) => !!h.satildi === (durum === "satildi"))
      .filter((h) => !ara || `bb ${h.bb || ""} bb${h.bb || ""} level ${h.lv || ""} ${h.tag || ""}`.toLocaleLowerCase("tr-TR").includes(ara));
    if (uyan.length) L.replaceChildren(...uyan.map(kart));
    else L.replaceChildren(el("div", "card cc-bos", ara ? "Aramaya uyan hesap yok." : durum === "satildi" ? "Satılan hesap yok." : "Henüz hesap yok. “Hesap ekle” ile başla."));
  }
  $("ccAra").addEventListener("input", ciz);
  document.querySelectorAll(".cc-sekme button").forEach((b) => b.addEventListener("click", () => {
    durum = b.dataset.d;
    document.querySelectorAll(".cc-sekme button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    ciz();
  }));

  const fotoGetir = async (id) => (await belge(id).collection("foto").orderBy("sira").get()).docs.map((d) => ({ id: d.id, resim: d.data().resim, sira: d.data().sira }));

  async function buyut(h) {
    const R = $("ccResimler"), no = ++acilis;
    R.replaceChildren(el("p", "muted", "Yükleniyor…")); $("ccBuyuk").showModal();
    try {
      const f = await fotoGetir(h.id);
      if (no !== acilis) return;
      R.replaceChildren(...f.map((x, i) => { const im = el("img"); im.src = x.resim; im.alt = "Hesap resmi " + (i + 1); return im; }));
    } catch (e) { if (no === acilis) R.replaceChildren(el("p", "", "Resimler açılamadı: " + e.message)); }
  }
  $("ccBuyukKapat").addEventListener("click", () => $("ccBuyuk").close());

  // ---------- form ----------
  const not = (t) => { $("ccDurum").textContent = t || ""; };
  function kilit(v) { mesgul = v; ["ccKaydet", "ccSil", "ccVazgec", "ccDosya"].forEach((i) => { $(i).disabled = v; }); }

  async function formAc(h) {
    const no = ++acilis;
    duzen = h || null; fotolar = []; silinen = []; siteSil = false; not("");
    secili = new Set(h ? Object.keys(h.ilan || {}) : []);
    $("ccBaslik").textContent = h ? "Hesabı düzenle" : "Hesap ekle";
    $("ccBb").value = (h && h.bb) || ""; $("ccLv").value = (h && h.lv) || ""; $("ccTag").value = (h && h.tag) || "";
    $("ccSiteAd").value = ""; $("ccDosya").value = ""; $("ccSil").hidden = !h;
    fotoCiz(); formSiteCiz(); kilit(false); $("ccForm").showModal();
    if (h && h.fotoSay) {
      kilit(true); $("ccVazgec").disabled = false; not("Resimler yükleniyor…");
      try {
        const f = await fotoGetir(h.id);
        if (no !== acilis) return;
        fotolar = f; fotoCiz(); not(""); kilit(false);
      } catch (e) { if (no === acilis) not("Resimler okunamadı, pencereyi kapatıp tekrar aç: " + e.message); }
    }
  }
  $("ccYeni").addEventListener("click", () => formAc(null));
  $("ccVazgec").addEventListener("click", () => $("ccForm").close());
  $("ccForm").addEventListener("cancel", (e) => { if (mesgul && $("ccVazgec").disabled) e.preventDefault(); });
  $("ccForm").addEventListener("close", () => { acilis++; mesgul = false; });

  function fotoCiz() {
    $("ccFotolar").replaceChildren(...fotolar.map((f) => {
      const d = el("div", "cc-foto"), im = el("img"); im.src = f.resim; im.alt = "";
      const b = dugme("✕", "", () => { if (mesgul) return; if (f.id) silinen.push(f.id); fotolar = fotolar.filter((x) => x !== f); fotoCiz(); });
      b.setAttribute("aria-label", "Resmi kaldır"); d.append(im, b); return d;
    }));
  }
  async function dosyaEkle(liste) {
    if (mesgul) return;
    const no = acilis, hata = []; kilit(true); not("Resimler hazırlanıyor…");
    for (const d of liste) {
      if (fotolar.length >= MAKS_FOTO) { hata.push("En fazla " + MAKS_FOTO + " resim eklenir."); break; }
      try {
        const resim = await resimKucult(d, 1600, 500000); // sınır kuralda da var
        if (no !== acilis) return;
        fotolar.push({ resim });
      } catch { hata.push((d.name || "Resim") + " açılamadı."); }
    }
    if (no !== acilis) return;
    kilit(false); fotoCiz(); not(hata.join(" "));
  }
  $("ccDosya").addEventListener("change", async (e) => { const f = [...e.target.files]; await dosyaEkle(f); e.target.value = ""; });
  document.addEventListener("paste", (e) => {
    if (!$("ccForm").open || !e.clipboardData) return;
    const f = [...e.clipboardData.files].filter((x) => x.type.startsWith("image/"));
    if (f.length) { e.preventDefault(); dosyaEkle(f); }
  });

  // ---------- siteler ----------
  const siteBelge = () => kok.collection("coc_ayar").doc("siteler");
  function formSiteCiz() {
    $("ccSiteDuzen").hidden = !siteler.length;
    $("ccSiteDuzen").textContent = siteSil ? "Silmeyi bitir" : "Listeden site sil";
    $("ccFormSite").replaceChildren(...siteler.map((s) => siteSil
      ? dugme("✕ " + s.ad, "cc-site", () => {
        if (!confirm(s.ad + " bütün hesapların site listesinden kalksın mı?")) return;
        siteBelge().update({ liste: FV.arrayRemove(s) }).catch((e) => not("Site silinemedi: " + e.message));
      })
      : siteKutu(s, secili.has(s.id), (v) => { if (v) secili.add(s.id); else secili.delete(s.id); })));
  }
  $("ccSiteDuzen").addEventListener("click", () => { siteSil = !siteSil; formSiteCiz(); });
  async function siteEkle() {
    const ad = $("ccSiteAd").value.trim(); if (!ad) return;
    const ayni = (x) => x.toLocaleLowerCase("tr-TR");
    const var_ = siteler.find((s) => ayni(s.ad) === ayni(ad));
    const s = var_ || { id: "s" + Date.now().toString(36), ad };
    secili.add(s.id); $("ccSiteAd").value = "";
    if (var_) { formSiteCiz(); return; }
    try { await siteBelge().set({ liste: FV.arrayUnion(s) }, { merge: true }); }
    catch (e) { secili.delete(s.id); $("ccSiteAd").value = ad; not("Site eklenemedi: " + e.message); }
  }
  $("ccSiteEkle").addEventListener("click", siteEkle);
  $("ccSiteAd").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); siteEkle(); } });

  // ---------- kaydet / sil ----------
  async function kapakYap(url) {
    return resimKucult(await (await fetch(url)).blob(), 480, 60000);
  }
  $("ccF").addEventListener("submit", async (e) => {
    e.preventDefault(); if (mesgul) return;
    if ($("ccSiteAd").value.trim()) await siteEkle(); // yazıp "Ekle"ye basmadıysa kaybolmasın
    const sayi = (id) => $(id).value.replace(/\D/g, "");
    let tag = $("ccTag").value.toUpperCase().replace(/[\s#]/g, "").replace(/O/g, "0"); // etiketlerde O harfi yok, sıfır var
    if (tag) tag = "#" + tag;
    const veri = { bb: sayi("ccBb"), lv: sayi("ccLv"), tag, ilan: Object.fromEntries([...secili].filter((id) => siteler.some((s) => s.id === id)).map((id) => [id, true])), fotoSay: fotolar.length };
    if (!veri.bb && !veri.lv && !tag && !fotolar.length && !Object.keys(veri.ilan).length) { not("Hepsi boş. En az bir şey ekle."); return; }
    kilit(true); not("Kaydediliyor…");
    const ref = duzen ? belge(duzen.id) : kok.collection("coc").doc(), eklenen = [];
    try {
      veri.kapak = fotolar.length ? await kapakYap(fotolar[0].resim) : "";
      let sira = Math.max(0, ...fotolar.map((f) => f.sira || 0));
      for (const f of fotolar.filter((x) => !x.id)) {
        const r = ref.collection("foto").doc(); eklenen.push(r);
        await r.set({ resim: f.resim, sira: ++sira });
      }
      if (duzen) await ref.update(veri);
      else await ref.set({ ...veri, satildi: false, tarih: FV.serverTimestamp() });
    } catch (err) {
      eklenen.forEach((r) => r.delete().catch(() => {})); // yarım kalan resimler durmasın
      kilit(false); not("Kaydedilemedi: " + err.message); return;
    }
    silinen.forEach((id) => ref.collection("foto").doc(id).delete().catch((x) => console.warn("Resim silinemedi:", x.message)));
    $("ccForm").close();
  });
  $("ccSil").addEventListener("click", async () => {
    if (mesgul || !duzen || !confirm("Bu hesap ve resimleri panelden tamamen silinsin mi? Geri alınamaz.")) return;
    kilit(true); not("Siliniyor…");
    try {
      const f = await belge(duzen.id).collection("foto").get();
      await Promise.all(f.docs.map((d) => d.ref.delete()));
      await belge(duzen.id).delete(); $("ccForm").close();
    } catch (e) { kilit(false); not("Silinemedi: " + e.message); }
  });
})();
