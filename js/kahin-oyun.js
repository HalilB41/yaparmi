// kahin-oyun.js — Kâhin'e "oyun" yazılınca Simit İmparatorluğu'nu, kasa kodu yazılınca Kasa panelini açar;
// bu yazılar yapay zekâya hiç gönderilmez.
// Kâhin'in kendi koduna (script.js / ask.js) dokunmaz: formun gönderimini önce burada yakalar.
// bot-gorunum.js'ten ÖNCE yüklenmeli (ikisi de window'da capture dinliyor, ilk kayıt önce çalışır).
(function () {
  "use strict";
  const temizle = (s) => (s || "").toLocaleLowerCase("tr-TR").replace(/[^a-zçğıöşü0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const ANAHTAR = new Set(["oyun", "oyun aç", "oyun ac", "simit", "simitçi", "simitci"]);
  // Kasa (kişisel harcama/borç paneli) kodu. Sayfa ayrıca sadece admine açılır, veriler hesaba kilitli.
  const KASA = new Set(["749749", "749479"]);
  window.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || form.id !== "ask-form") return;
    const input = document.getElementById("question");
    if (!input) return;
    const yazi = temizle(input.value);
    const kasa = KASA.has(yazi);
    if (!kasa && !ANAHTAR.has(yazi)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    input.value = "";
    if (kasa) { try { sessionStorage.setItem("yaparmi_kasa_giris", String(Date.now())); } catch { /* yok */ } location.href = "/kasa"; return; }
    const p = window.YaparmiAuth && YaparmiAuth.getProfile();
    if (window.YaparmiBolum && !YaparmiBolum.acikMi("simit") && !(p && p.rol === "admin")) {
      if (window.Ekonomi) Ekonomi.toast("🔒 Simit İmparatorluğu kilitli. Admin açınca girebilirsin.", 4500);
      return;
    }
    location.href = "/simit/";
  }, true);
})();
