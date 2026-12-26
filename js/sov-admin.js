// ============================================================
// sov-admin.js — admin.html "📝 İçerik": ana sayfadaki "Berkay'a söv" kutusunda çıkan laflar.
//   ayarlar/kahin { sovEk: ["..."], sovHazir: bool }  (gösteren: js/sov.js)
// Ayrı belge değil "kahin" belgesi kullanılıyor: yazma izni kurallarda zaten var, ana sayfa da onu zaten dinliyor.
// ============================================================
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const kutu = $("sovAdmin");
  if (!kutu || typeof db === "undefined" || !db) return;
  const ENCOK = 300, UZUNLUK = 220;
  const girdi = $("sovYeni"), ekle = $("sovEkle"), hazirKutu = $("sovHazirAcik"), durum = $("sovDurum");
  const HAZIR = (window.YaparmiSov && YaparmiSov.HAZIR) || [];
  const belge = () => db.collection("ayarlar").doc("kahin");
  const FV = firebase.firestore.FieldValue;
  let ek = [], basladi = false;

  $("sovHazirSayi").textContent = `Hazır lafları gör (${HAZIR.length})`;
  HAZIR.forEach((l) => { const li = document.createElement("li"); li.textContent = l; $("sovHazirListe").append(li); });

  function ciz() {
    kutu.textContent = "";
    $("sovEkSayi").textContent = ek.length ? `Senin eklediklerin (${ek.length})` : "Senin eklediklerin";
    if (!ek.length) { const p = document.createElement("p"); p.className = "muted"; p.textContent = "Henüz laf eklemedin."; kutu.append(p); return; }
    ek.slice().reverse().forEach((l) => { // en son eklenen üstte
      const r = document.createElement("div"); r.className = "sov-satir";
      const y = document.createElement("span"); y.textContent = l;
      const b = document.createElement("button"); b.type = "button"; b.className = "admin-btn reject se-small"; b.textContent = "Sil"; b.setAttribute("aria-label", "Sil: " + l);
      b.addEventListener("click", () => yaz({ sovEk: FV.arrayRemove(l) }, b, "Silindi."));
      r.append(y, b); kutu.append(r);
    });
  }
  async function yaz(veri, dugme, mesaj) {
    dugme.disabled = true; durum.textContent = "Kaydediliyor…";
    try { await belge().set(veri, { merge: true }); durum.textContent = "✅ " + mesaj; return true; }
    catch (e) { durum.textContent = "⚠️ Kaydedilemedi: " + e.message; return false; }
    finally { dugme.disabled = false; }
  }

  ekle.addEventListener("click", async () => {
    const mevcut = new Set(ek.concat(HAZIR));
    const satirlar = [...new Set(girdi.value.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean))];
    if (!satirlar.length) { durum.textContent = "Önce bir laf yaz."; girdi.focus(); return; }
    const uzun = satirlar.find((s) => s.length > UZUNLUK);
    if (uzun) { durum.textContent = `Bir satır en fazla ${UZUNLUK} harf olabilir: "${uzun.slice(0, 40)}…"`; return; }
    const yeni = satirlar.filter((s) => !mevcut.has(s));
    if (!yeni.length) { durum.textContent = "Bu laf listede zaten var."; return; }
    if (ek.length + yeni.length > ENCOK) { durum.textContent = `En fazla ${ENCOK} laf eklenebilir. Şu an ${ek.length} tane var.`; return; }
    if (await yaz({ sovEk: FV.arrayUnion(...yeni) }, ekle, yeni.length === 1 ? "Eklendi, ana sayfada çıkmaya başladı." : `${yeni.length} laf eklendi, ana sayfada çıkmaya başladı.`)) { girdi.value = ""; girdi.focus(); }
  });
  hazirKutu.addEventListener("change", async () => {
    const ac = hazirKutu.checked;
    if (!(await yaz({ sovHazir: ac }, hazirKutu, ac ? "Hazır laflar da çıkıyor." : ek.length ? "Artık sadece senin eklediklerin çıkıyor." : "Kaydedildi. Sen laf ekleyene kadar hazır olanlar çıkmaya devam eder."))) hazirKutu.checked = !ac;
  });

  function basla() {
    if (basladi) return;
    basladi = true;
    belge().onSnapshot((s) => {
      const v = s.exists ? s.data() : {};
      ek = (Array.isArray(v.sovEk) ? v.sovEk : []).filter((x) => typeof x === "string");
      hazirKutu.checked = v.sovHazir !== false;
      ciz();
    }, (e) => { durum.textContent = "⚠️ Liste okunamadı: " + e.message; });
  }
  window.YaparmiAuth.onChange((p) => { if (p && p.rol === "admin") window.AdminSekme.acilinca("icerik", basla); });
})();
