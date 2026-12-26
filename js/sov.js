// ============================================================
// sov.js — ana sayfadaki "İş yok mu? Berkay'a söv" kutusu.
// Hepsiburada'da iş çıkmayan her gün için: düğmeye bas, rastgele bir laf gelsin.
// Aynı laf, liste bitmeden tekrar gelmez. "Bugün kaç kere" sayısı sadece bu cihazda tutulur.
// Yeni laf eklemek için SOVGULER listesine bir satır yaz, yeter.
// ============================================================
(function () {
  "use strict";
  const btn = document.getElementById("sovBtn"), yazi = document.getElementById("sovYazi"), sayi = document.getElementById("sovSayi");
  if (!btn || !yazi) return;

  const SOVGULER = [
    // iş yok, suçlu belli
    "Sen gruba girdin, koca Hepsiburada çürüdü. Bereketsiz salak.",
    "Bütün İzmit'e duyurdun, 180 kişilik grup 600 oldu. Ağzını tutamayan davul.",
    "Adını listede gören tır geri dönüyor, uğursuz dangalak.",
    "Bugün iş yok. Yarın da yok. Sen oldukça zaten yok, kara kedi.",
    "İş yoksa sebebi ekonomi değil, sensin. Sebepsiz yere bile sensin, mal.",
    "Vardiya listesi seni görünce kendini siliyor, nasipsiz.",
    "Sen iş duasına çıksan grev ilan edilir, uğursuz.",
    "Karga bile senin olduğun durağa konmuyor, o kadar uğursuzsun.",
    "Sorumlu listeyi açtı, adını gördü, telefonu kapattı. Haklı adam.",
    "Servis durağında beş dakika beklesen o hat kaldırılır, kara kedi kılıklı.",
    "İş senden kaçmıyor, iş senden kurtuluyor. Farkı anla, odun.",
    "Kasım indirimi bile seni görünce zam yaptı, bereketsiz.",
    // depo
    "Depoda bir sürü mal var, bugün bir tek sen eksiksin.",
    "Öyle bir malsın ki paletin üstüne koysalar sayımda çıkarsın.",
    "Bir palete 55 dakika bakan adamın nesine iş çıksın, kazma.",
    "Robot süpürge senden hızlı topluyor, üstüne yerleri de siliyor. Utan.",
    "Mez2'de yata yata işi de uyuttun, tembel hıyar.",
    "Barkod okuyucu seni okuttu, \"ürün hatalı\" dedi.",
    "Forklift geri geri giderken bile senden ileride.",
    "Kolileri değil senin çeneni bantlamak lazım, davul.",
    "Bu kadar boş duranı rafa dizsek depo dolar, keriz.",
    "Üstüne \"dikkat kırılır\" yazsak yalan olmaz. Daha çalışmadan kırılıyorsun.",
    "Seni iade etsek kargo parasını biz öderiz, yine kârlı çıkarız.",
    "Yorumlarına baktım: bir yıldız, \"resimdekiyle alakası yok\".",
    // akıl
    "Beynini kargoya vermişsin, hâlâ \"dağıtıma çıktı\" yazıyor.",
    "Aklın iade edilmiş, yenisi de stokta yok.",
    "Akıl dağıtılırken koli açıyordun herhalde. Boş çıktı.",
    "Sana salak diyeni uyardım, salaklara haksızlık oluyor.",
    "Kafanı sallasan ses gelmez. Bomboş, odun.",
    "Kimliğini evde unuttun tamam da aklını nerede unuttun, dangalak?",
    "Seninle satranç oynayan güvercine üzülüyorum.",
    "Sana eşek diyemem, eşek yük taşıyor.",
    "İki kere düşün derler, sen birincide takılıyorsun, aptal.",
    // tembellik
    "Tembellik yevmiyeli olsa seni yine almazlar, onu da yarım yaparsın.",
    "Evdeyken bile molaya çıkan tek insan sensin, miskin.",
    "Hızın kaplumbağaya moral veriyor, ağırkanlı dingil.",
    "Alarmı kuran sen, susturan sen, işe gitmeyen yine sen. Tek kişilik kumpas.",
    "Senin enerjinle ampul yaksak karanlıkta kalırız, sünepe.",
    "Yeteneğin var, inkâr etmiyorum. İş bulamamakta birincisin, beceriksiz.",
    "Kahve Alihan'dan, uğursuzluk kendinden. Tam paket beleşçisin.",
    "Bir buçuk yıl airdrop kastın, sıfır lira çıktı. Bugünkü yevmiyen de o, fukara.",
    "Lan işsizliğin bile senden şikâyetçi, gevşek.",
  ];

  // Karıştırılmış deste: bitene kadar tekrar yok, bitince yeniden karışır
  let deste = [], son = "";
  function cek() {
    if (!deste.length) {
      deste = SOVGULER.slice();
      for (let i = deste.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deste[i], deste[j]] = [deste[j], deste[i]]; }
      if (deste[deste.length - 1] === son) deste.unshift(deste.pop());
    }
    return (son = deste.pop());
  }

  const LS = "yaparmi_sov", bugun = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  let kayit = { g: bugun(), n: 0 };
  try { const k = JSON.parse(localStorage.getItem(LS) || "null"); if (k && k.g === kayit.g && k.n > 0) kayit = k; } catch { /* yok */ }
  const sayiYaz = () => { if (sayi) sayi.textContent = kayit.n ? `Bugün ${kayit.n} kere sövdün.` : ""; };
  sayiYaz();

  btn.addEventListener("click", () => {
    yazi.textContent = cek();
    yazi.classList.remove("bos", "vur");
    void yazi.offsetWidth; // animasyonu baştan başlat
    yazi.classList.add("vur");
    btn.textContent = "Bir daha söv";
    kayit = { g: bugun(), n: kayit.g === bugun() ? kayit.n + 1 : 1 };
    try { localStorage.setItem(LS, JSON.stringify(kayit)); } catch { /* yok */ }
    sayiYaz();
  });
})();
