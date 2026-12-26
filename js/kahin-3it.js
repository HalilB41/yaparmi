// kahin-3it.js — Kâhin'e grup seçimi: "aezakmi" (mevcut Kâhin) ya da "3it" (ÇORBACI TAYFA, şifreli).
// Kâhin'in koduna (script.js / api/ask.js) dokunmaz:
//  - 3it seçiliyken script.js'in /api/ask isteğini /api/ask3it'e yönlendirir ve şifreyi ekler (şifreyi sunucu kontrol eder).
//  - Admin paneline düşen soru kaydına hangi gruptan sorulduğunu ("grup") ekler.
(function () {
  "use strict";
  const kart = document.getElementById("panel-trivia");
  const botSecici = kart && kart.querySelector(".bot-switch");
  if (!kart || !botSecici) return;

  const SIFRE_KEY = "yaparmi_3it_sifre", GRUP_KEY = "yaparmi_kahin_grup";
  const oku = (k) => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } };
  const yaz = (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch { /* yok */ } };
  // Şifre hiçbir yerde saklanmaz: sayfa her açıldığında aezakmi ile başlar, 3it'e her girişte şifre sorulur.
  yaz(SIFRE_KEY, ""); yaz(GRUP_KEY, "");
  let grup = "aezakmi", sifreBellek = "";
  let sonIstekGrubu = null;

  // ---------- arayüz ----------
  const stil = document.createElement("style");
  stil.textContent = `
    .grup-switch { display: flex; gap: 6px; margin: 0 0 10px; flex-wrap: wrap; align-items: center; }
    .grup-switch small { color: var(--muted); font-weight: 700; margin-right: 2px; }
    .grup-btn { padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface-2); color: var(--text); font-weight: 800; cursor: pointer; font: inherit; font-weight: 800; }
    .grup-btn.active { background: var(--accent); color: var(--accent-ink); border-color: transparent; }
    .grup-sifre { display: flex; gap: 6px; margin: 0 0 10px; flex-wrap: wrap; }
    .grup-sifre input { flex: 1; min-width: 140px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--surface-2); color: var(--text); font: inherit; letter-spacing: .15em; -webkit-text-security: disc; text-security: disc; }
    .grup-sifre input::placeholder { -webkit-text-security: none; letter-spacing: normal; }
    .grup-sifre button { padding: 9px 14px; border-radius: 12px; border: 0; background: var(--accent); color: var(--accent-ink); font-weight: 800; cursor: pointer; }
    #panel-trivia.uc-kilit .bot-switch, #panel-trivia.uc-kilit #ask-form, #panel-trivia.uc-kilit .answer-box,
    #panel-trivia.uc-kilit .ask-chips, #panel-trivia.uc-kilit .oracle-foot { display: none !important; }
    .grup-sifre .grup-hata { width: 100%; color: #f87171; font-size: 13px; font-weight: 700; }
  `;
  document.head.append(stil);

  const kutu = document.createElement("div");
  kutu.className = "grup-switch"; kutu.setAttribute("role", "group"); kutu.setAttribute("aria-label", "Grup seç");
  kutu.innerHTML = '<small>Grup:</small><button type="button" class="grup-btn" data-grup="aezakmi">aezakmi</button><button type="button" class="grup-btn" data-grup="3it">3it 🔒</button>';
  const sifreForm = document.createElement("form");
  sifreForm.className = "grup-sifre"; sifreForm.hidden = true; sifreForm.autocomplete = "off";
  sifreForm.innerHTML = '<input type="text" name="u3-kod" autocomplete="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore inputmode="numeric" maxlength="20" placeholder="3it şifresi" aria-label="3it şifresi" /><button type="submit">Gir</button><button type="button" data-iptal style="background:var(--surface-2);color:var(--text)">Vazgeç</button><div class="grup-hata" hidden></div>';
  botSecici.before(kutu, sifreForm);

  const ad = kart.querySelector(".oracle-name"), adAsil = ad ? ad.textContent : "";
  const input = document.getElementById("question"), phAsil = input ? input.placeholder : "";
  const cipler = [...kart.querySelectorAll(".ask-chip")], ciplerAsil = cipler.map((c) => c.textContent);
  const CIP3 = ["Mert para yatırır mı?", "İbo telefonları satabilir mi?", "Kurban Bayburt'ta kalır mı?", "Mert lig atlar mı?", "İbo lab'ı maxlar mı?", "Kurban İbo'yu affeder mi?"];

  let kilitli = false; // 3it'e basıldı ama şifre girilmedi: soru alanı tamamen gizli
  function ciz() {
    const gorunen = kilitli ? "3it" : grup;
    kutu.querySelectorAll(".grup-btn").forEach((b) => b.classList.toggle("active", b.dataset.grup === gorunen));
    kart.classList.toggle("uc-kilit", kilitli);
    const uc = grup === "3it";
    botSecici.hidden = uc;
    if (ad) ad.textContent = uc ? "Kâhin Kanzi · 3it" : adAsil;
    if (input) input.placeholder = uc ? "Mert para yatırır mı?" : phAsil;
    cipler.forEach((c, i) => { c.textContent = uc ? CIP3[i % CIP3.length] : ciplerAsil[i]; });
  }
  function grupSec(g) { grup = g; kilitli = false; sifreForm.hidden = true; ciz(); }

  kutu.addEventListener("click", (e) => {
    const b = e.target.closest(".grup-btn"); if (!b) return;
    if (b.dataset.grup === "aezakmi") return grupSec("aezakmi");
    if (grup === "3it") return;
    if (sifreBellek) return grupSec("3it"); // bu sayfa açıkken bir kez girildiyse tekrar sorma
    kilitli = true; ciz();
    sifreForm.hidden = false; sifreForm.querySelector(".grup-hata").hidden = true;
    const i = sifreForm.querySelector("input"); i.value = ""; i.focus();
  });
  sifreForm.querySelector("[data-iptal]").addEventListener("click", () => grupSec("aezakmi"));
  sifreForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const i = sifreForm.querySelector("input"), hata = sifreForm.querySelector(".grup-hata"), sifre = i.value.trim();
    if (!sifre) return;
    hata.hidden = true;
    try {
      const r = await asilFetch("/api/ask3it", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kontrol: true, sifre }) });
      if (r.ok) { sifreBellek = sifre; grupSec("3it"); return; }
      hata.textContent = r.status === 401 ? "Şifre yanlış." : "Şu an kontrol edilemedi, tekrar dene."; hata.hidden = false; i.select();
    } catch { hata.textContent = "Bağlantı hatası, tekrar dene."; hata.hidden = false; }
  });

  // ---------- istek yönlendirme ----------
  const asilFetch = window.fetch.bind(window);
  window.fetch = function (url, opt) {
    if (typeof url === "string" && url === "/api/ask" && grup === "3it" && opt && typeof opt.body === "string") {
      let govde; try { govde = JSON.parse(opt.body); } catch { govde = null; }
      if (govde) {
        if (sonIstekGrubu && sonIstekGrubu !== "3it") govde.gecmis = []; // öbür grubun konuşması karışmasın
        sonIstekGrubu = "3it";
        govde.sifre = sifreBellek; delete govde.bot;
        return asilFetch("/api/ask3it", { ...opt, body: JSON.stringify(govde) }).then((r) => {
          if (r.status === 401) { sifreBellek = ""; grupSec("aezakmi"); }
          return r;
        });
      }
    }
    if (typeof url === "string" && url === "/api/ask" && opt && typeof opt.body === "string" && sonIstekGrubu === "3it") {
      try { const g = JSON.parse(opt.body); g.gecmis = []; opt = { ...opt, body: JSON.stringify(g) }; } catch { /* yok */ }
    }
    if (typeof url === "string" && url === "/api/ask") sonIstekGrubu = "aezakmi";
    return asilFetch(url, opt);
  };

  // ---------- admin paneline düşen kayda grup ekle ----------
  try {
    if (typeof db !== "undefined" && db && db.collection) {
      const asilCollection = db.collection.bind(db);
      db.collection = function (ad, ...geri) {
        const c = asilCollection(ad, ...geri);
        if (ad === "sorular" && c && c.add) { const asilAdd = c.add.bind(c); c.add = (veri) => asilAdd({ ...veri, grup }); }
        return c;
      };
    }
  } catch { /* yok */ }

  ciz();
})();
