// profil-gorev.js — profil.html: bugünün görevleri.
(function () {
  "use strict";
  const g = document.getElementById("pfGorevler");
  if (!g || !window.Oyuncu || !window.Ekonomi || !window.YaparmiAuth) return;
  let basladi = false;
  YaparmiAuth.onChange((p) => {
    if (!p || basladi) return;
    basladi = true;
    let cuzdan = null;
    const ciz = () => Oyuncu.gorevlerCiz(g, cuzdan, Oyuncu.gorevAl);
    Ekonomi.cuzdanim((c) => { cuzdan = c; ciz(); });
    if (window.YaparmiBolum) YaparmiBolum.onChange(ciz); // borsa/çark kilidi değişince
  });
})();
