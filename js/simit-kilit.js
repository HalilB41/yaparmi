// ============================================================
// simit-kilit.js — sadece /simit/ sayfasında, <head>'in başında çalışır.
// Simit İmparatorluğu tek dosyalık bir oyun; site.js ve Firebase kodu yok. Bu yüzden kilidi
// (ayarlar/bolumler.simit, admin → 🎮 Oyunlar) Firestore'un herkese açık adresinden kendisi okur.
// Kilitliyse ana sayfaya döner. Admin bu cihazda giriş yaptıysa (yaparmi_bolum_admin) kilitliyken de girer.
// ============================================================
(function () {
  "use strict";
  const kok = document.documentElement;
  const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  if (oku("yaparmi_bolum_admin") === "1") return;
  kok.style.visibility = "hidden";
  const karar = (acik) => { if (acik) kok.style.visibility = ""; else location.replace("/"); };
  let sonBilinen = false;
  try { sonBilinen = JSON.parse(oku("yaparmi_bolum") || "{}").simit === true; } catch { /* yok */ }
  fetch("https://firestore.googleapis.com/v1/projects/yaparmi/databases/(default)/documents/ayarlar/bolumler", { cache: "no-store" })
    .then((r) => {
      if (r.status === 404) return karar(false); // admin henüz hiç açmamış
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json().then((d) => karar(!!(d.fields && d.fields.simit && d.fields.simit.booleanValue === true)));
    })
    .catch(() => karar(sonBilinen)); // internet/kota sorunu: bu cihazda en son ne görüldüyse
})();
