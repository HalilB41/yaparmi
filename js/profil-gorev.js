// profil-gorev.js — profil.html: bugünün görevleri + haftalık lig (eskiden kumarhane sayfasındaydı).
(function () {
  "use strict";
  const g = document.getElementById("pfGorevler"), l = document.getElementById("pfLig");
  if (!g || !l || !window.Oyuncu || !window.Ekonomi || !window.YaparmiAuth) return;
  let basladi = false;
  YaparmiAuth.onChange((p) => {
    if (!p || basladi) return;
    basladi = true;
    let cuzdan = null;
    const ciz = () => Oyuncu.gorevlerCiz(g, cuzdan, Oyuncu.gorevAl);
    Ekonomi.cuzdanim((c) => { cuzdan = c; ciz(); });
    if (window.YaparmiBolum) YaparmiBolum.onChange(ciz); // borsa/çark kilidi değişince
    Ekonomi.ozet((o) => Oyuncu.ligCiz(l, o, p.uid));
    if (location.hash === "#lig") setTimeout(() => document.getElementById("lig").scrollIntoView({ behavior: "smooth", block: "start" }), 600);
  });
})();
