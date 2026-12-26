// galeri-r2.js — galeri ve kahve kanıtı fotoğraflarının Cloudflare R2 tarafı (galeri.html, admin.html, kahve.html kullanır).
// Fotoğraf dosyaları R2'de, Firestore'daki galeri/{id} belgesinde sadece adresleri var:
//   { resimUrl (720px), kucukUrl (önizleme), tarih, yukleyen? }
// Eski belgelerde fotoğraf hâlâ base64 "resim" alanında olabilir; okurken ikisi de desteklenir.
(function () {
  "use strict";
  const KUCUK_BOYUT = 360;

  // Kare önizleme (data URL ya da File) → küçük JPEG data URL
  async function kucukYap(kaynak, boyut) {
    boyut = boyut || KUCUK_BOYUT;
    let bmp;
    if (kaynak instanceof Blob) bmp = await createImageBitmap(kaynak);
    else bmp = await new Promise((ok, hata) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => hata(new Error("Fotoğraf açılamadı")); im.src = kaynak; });
    const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    const c = document.createElement("canvas"); c.width = c.height = boyut;
    const x = c.getContext("2d"), o = Math.max(boyut / w, boyut / h);
    x.fillStyle = "#000"; x.fillRect(0, 0, boyut, boyut);
    x.imageSmoothingQuality = "high";
    x.drawImage(bmp, (boyut - w * o) / 2, (boyut - h * o) / 2, w * o, h * o);
    return c.toDataURL("image/jpeg", 0.74);
  }

  async function api(islem, veri) {
    const u = typeof auth !== "undefined" && auth && auth.currentUser;
    if (!u) throw new Error("Giriş yapmalısın.");
    const token = await u.getIdToken();
    const r = await fetch("/api/galeri", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ islem, ...veri }) });
    let j = {}; try { j = await r.json(); } catch { /* yok */ }
    if (!r.ok) throw new Error(j.error || "Sunucu hatası (" + r.status + ")");
    return j;
  }

  // R2'nin *.r2.dev adresi Türkiye'den açılmıyor: fotoğrafları kendi adresimizden (/foto/..., api/foto.js) iste
  function adres(u) { return typeof u === "string" ? u.replace(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/([gk])\//, "/foto/$1/") : u; }

  // Belgeyi ekranda kullanılacak hale getir
  function foto(d) {
    const x = d.data ? d.data() : d;
    if (!x) return null;
    const buyuk = adres(x.resimUrl) || x.resim, kucuk = adres(x.kucukUrl) || x.resim;
    if (typeof buyuk !== "string" || typeof kucuk !== "string") return null;
    return { id: d.id, buyuk, kucuk, tarih: x.tarih && x.tarih.toMillis ? x.tarih.toMillis() : 0, yukleyen: x.yukleyen || "" };
  }

  window.GaleriR2 = {
    kucukYap,
    foto,
    // Dosyadan: 720px kare + önizleme, R2'ye yükle, galeri belgesini sunucu oluşturur
    async dosyaYukle(dosya, ek) {
      const buyuk = await resizeImageToSquare(dosya, 720);
      const kucuk = await kucukYap(buyuk);
      return api("yukle", { buyuk, kucuk, ...(ek || {}) });
    },
    // Hazır data URL'den (ör. öneri onayı)
    async dataYukle(buyuk, ek) { return api("yukle", { buyuk, kucuk: await kucukYap(buyuk), ...(ek || {}) }); },
    async tasi(id, resim) { return api("tasi", { id, kucuk: await kucukYap(resim) }); },
    sil(id) { return api("sil", { id }); },
    // Alihan'ın kahvesi kanıtı (js/kahve.js): fotoğrafı yükler, sayacı sunucu artırır → { toplam, benim }
    async kahveYukle(buyuk) { return api("kahve", { buyuk, kucuk: await kucukYap(buyuk) }); },
    kahveSil(id) { return api("kahveSil", { id }); },
  };
})();
