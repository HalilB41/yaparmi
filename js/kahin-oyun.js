// kahin-oyun.js — Kâhin'e "oyun" yazılınca soruyu yapay zekâya göndermeden Ayakta Kal'ı açar.
// Kâhin'in kendi koduna (script.js / ask.js) dokunmaz: formun gönderimini önce burada yakalar.
// bot-gorunum.js'ten ÖNCE yüklenmeli (ikisi de window'da capture dinliyor, ilk kayıt önce çalışır).
(function () {
  "use strict";
  const temizle = (s) => (s || "").toLocaleLowerCase("tr-TR").replace(/[^a-zçğıöşü0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const ANAHTAR = new Set(["oyun", "oyun aç", "oyun ac", "ayakta kal"]);
  window.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || form.id !== "ask-form") return;
    const input = document.getElementById("question");
    if (!input || !ANAHTAR.has(temizle(input.value))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    input.value = "";
    location.href = "/ayaktakal/";
  }, true);
})();
