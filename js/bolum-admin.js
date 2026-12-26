// ============================================================
// bolum-admin.js — admin.html: oyunların ve borsanın kilidi.
//   ayarlar/bolumler { macera, sosyal, cark, borsa, simit: true = herkese açık, borsaAcilis: ms, kim }
// data-bolum-kilit="macera,sosyal,..." yazan her kutuya o bölümlerin anahtarlarını çizer
// (🎮 Oyunlar sekmesinde hepsi, 📈 Borsa sekmesinde sadece borsa; ikisi aynı ayarı gösterir).
// Durumu site.js dinliyor (YaparmiBolum), burada ayrıca okuma yapılmaz.
// ============================================================
(function () {
  "use strict";
  const kutular = Array.from(document.querySelectorAll("[data-bolum-kilit]"));
  if (!kutular.length || !window.YaparmiBolum || typeof db === "undefined" || !db) return;
  const BILGI = {
    macera: ["🎮", "Berkay: The Game, 100 bölüm", "/macera"],
    sosyal: ["🎭", "Hafta sonu hikâyesi", "/sosyal"],
    cark: ["🎡", "Sınırsız Çark, Maximus ve BERKAY çarkı", "/cark"],
    simit: ["🥯", "Kâhin'e \"oyun\" yazınca açılan gizli oyun", "/simit/"],
    borsa: ["📈", "Kilitliyken fiyat donar, kimse likide olmaz", "/borsa"],
  };
  const satirlar = [];
  kutular.forEach((kutu) => {
    kutu.textContent = "";
    kutu.dataset.bolumKilit.split(",").forEach((k) => {
      const [ikon, aciklama, link] = BILGI[k], ad = YaparmiBolum.BOLUMLER[k];
      const r = document.createElement("div");
      r.className = "bolum-satir";
      r.innerHTML = '<i></i><div><b></b><small></small></div><span class="bolum-durum"></span><button type="button" class="bolum-anahtar" role="switch"><span></span></button><a class="admin-btn" target="_blank" rel="noopener">Gir</a>';
      r.querySelector("i").textContent = ikon;
      r.querySelector("b").textContent = ad;
      r.querySelector("small").textContent = aciklama;
      const a = r.querySelector("a"), btn = r.querySelector("button");
      a.href = link; a.setAttribute("aria-label", ad + " bölümüne gir");
      btn.setAttribute("aria-label", ad + " herkese açık");
      btn.addEventListener("click", () => degistir(k, kutu.parentElement.querySelector(".bolum-not")));
      kutu.append(r);
      satirlar.push({ k, r, btn, durum: r.querySelector(".bolum-durum") });
    });
  });

  function ciz() {
    satirlar.forEach(({ k, r, btn, durum }) => {
      const acik = YaparmiBolum.acikMi(k);
      r.classList.toggle("acik", acik);
      btn.setAttribute("aria-checked", String(acik));
      durum.textContent = acik ? "Herkese açık" : "🔒 Kilitli";
    });
  }
  YaparmiBolum.onChange(ciz);

  let mesgul = false;
  async function degistir(k, not) {
    const p = YaparmiAuth.getProfile(), notYaz = (m) => { not.textContent = m; };
    if (mesgul || !p || p.rol !== "admin") return;
    mesgul = true;
    satirlar.forEach((s) => { s.btn.disabled = true; });
    const eski = YaparmiBolum.durum() || {}, ac = !YaparmiBolum.acikMi(k), ad = YaparmiBolum.BOLUMLER[k];
    const yeni = { kim: p.kullaniciAdi || "admin", borsaAcilis: Math.round(Number(eski.borsaAcilis) || 0) };
    Object.keys(YaparmiBolum.BOLUMLER).forEach((b) => { yeni[b] = b === k ? ac : YaparmiBolum.acikMi(b); });
    if (k === "borsa" && ac) yeni.borsaAcilis = Date.now(); // sunucu kilitli geçen süreyi atlasın
    try {
      await db.collection("ayarlar").doc("bolumler").set(yeni);
      if (k === "simit") notYaz(ac ? `🔓 ${ad} açıldı. Kâhin'e "oyun" yazan girer.` : `🔒 ${ad} kilitlendi. Şu an oynayan, sayfayı yenileyince çıkar.`);
      else notYaz(ac ? `🔓 ${ad} açıldı, menüde herkese görünüyor.` : `🔒 ${ad} kilitlendi. İçeride olanlar da çıkarıldı.`);
    } catch (e) {
      notYaz("⚠️ Değiştirilemedi: " + e.message + " (Yeni Firestore kuralları yayınlandı mı?)");
    } finally {
      mesgul = false;
      satirlar.forEach((s) => { s.btn.disabled = false; });
      ciz();
    }
  }
})();
