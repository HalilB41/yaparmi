// Vercel Serverless Function — /api/galeri
// Galeri fotoğraflarını Cloudflare R2'ye yükler; Firestore'a sadece adresleri yazar.
// (Kullanıcılar, sohbet vb. her şey Firebase'de kalır; R2'de sadece fotoğraf dosyaları durur.)
//
// İşlemler (POST, Authorization: Bearer <Firebase ID token>):
//   { islem: "yukle", buyuk, kucuk, oneriId? } → admin ya da güvenilir yükleyici (atkannes, burger).
//        Fotoğrafın büyük (720px) ve küçük (önizleme) kopyasını R2'ye koyar, galeri/{id} belgesini oluşturur.
//        oneriId verilirse (sadece admin) galeri_oneriler/{oneriId} "yayinlandi" olarak işaretlenir.
//   { islem: "tasi", id, kucuk } → sadece admin. Eski (base64) galeri/{id} fotoğrafını R2'ye taşır,
//        belgeye resimUrl/kucukUrl yazar ve belgedeki ağır base64 "resim" alanını siler.
//   { islem: "sil", id } → sadece admin. R2'deki dosyaları siler (Firestore belgesini istemci siler).
//   { islem: "kahve", buyuk, kucuk } → kayıtlı herkes. Alihan'ın kahvesi kanıtı: fotoğrafı R2'ye koyar,
//        kahve/{id} belgesini yazar ve sayaclar/kahve sayacını 1 artırır (ikisi aynı anda, fotoğrafsız artmaz).
//   { islem: "kahveSil", id } → admin ya da kanıtın sahibi. Kanıtı siler, sayacı 1 azaltır.
//
// Vercel ortam değişkenleri: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL,
// FIREBASE_SERVICE_ACCOUNT (borsa ile aynı).
export const maxDuration = 30;
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { AwsClient } from "aws4fetch";

const GUVENILIR = ["atkannes", "burger"]; // js/gallery.js ve firestore.rules'taki liste ile aynı
const MAKS_BUYUK = 1_300_000, MAKS_KUCUK = 250_000; // bayt

class Hata extends Error { constructor(m, kod = 400) { super(m); this.kod = kod; } }

function firebase() {
  if (!getApps().length) {
    const ham = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!ham) throw new Hata("Sunucu ayarlanmamış (FIREBASE_SERVICE_ACCOUNT eksik).", 503);
    let sa; try { sa = JSON.parse(ham); } catch { throw new Hata("FIREBASE_SERVICE_ACCOUNT okunamadı.", 503); }
    initializeApp({ credential: cert(sa) });
  }
  return { db: getFirestore(), auth: getAuth() };
}

function r2() {
  const { R2_ACCOUNT_ID: hesap, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: gizli, R2_BUCKET: kova, R2_PUBLIC_URL: acik } = process.env;
  if (!hesap || !id || !gizli || !kova || !acik) throw new Hata("Cloudflare R2 ayarları Vercel'de eksik (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL).", 503);
  const istemci = new AwsClient({ accessKeyId: id.trim(), secretAccessKey: gizli.trim(), service: "s3", region: "auto" });
  const taban = `https://${hesap.trim()}.r2.cloudflarestorage.com/${kova.trim()}/`;
  return {
    adres: (anahtar) => acik.trim().replace(/\/+$/, "") + "/" + anahtar,
    async koy(anahtar, veri, tur) {
      const r = await istemci.fetch(taban + anahtar, { method: "PUT", body: veri, headers: { "Content-Type": tur, "Cache-Control": "public, max-age=31536000, immutable" } });
      if (!r.ok) throw new Hata(`R2'ye yüklenemedi (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`, 502);
    },
    async sil(anahtar) {
      const r = await istemci.fetch(taban + anahtar, { method: "DELETE" });
      if (!r.ok && r.status !== 404) throw new Hata(`R2'den silinemedi (HTTP ${r.status})`, 502);
    },
  };
}

function resimCoz(dataUrl, maks, ad) {
  const m = typeof dataUrl === "string" && dataUrl.match(/^data:(image\/(?:jpeg|webp|png));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Hata(ad + " fotoğraf geçersiz.");
  const veri = Buffer.from(m[2], "base64");
  if (!veri.length || veri.length > maks) throw new Hata(ad + " fotoğraf çok büyük.");
  return { veri, tur: m[1], uzanti: m[1] === "image/webp" ? "webp" : m[1] === "image/png" ? "png" : "jpg" };
}

async function kimlik(req, { auth, db }) {
  const m = String(req.headers.authorization || "").match(/^Bearer (.+)$/);
  if (!m) throw new Hata("Giriş yapmalısın.", 401);
  let t; try { t = await auth.verifyIdToken(m[1]); } catch { throw new Hata("Oturum geçersiz, sayfayı yenileyip tekrar dene.", 401); }
  const s = await db.collection("kullanicilar").doc(t.uid).get();
  const p = s.exists ? s.data() : {};
  const ad = String(p.kullaniciAdi || "");
  return { uid: t.uid, admin: p.rol === "admin", guvenilir: GUVENILIR.includes(ad.toLowerCase()), ad };
}

async function yukle(govde, kim, { db }, depo) {
  if (!kim.admin && !kim.guvenilir) throw new Hata("Galeriye doğrudan sadece admin ve güvenilir yükleyiciler ekleyebilir.", 403);
  if (govde.oneriId && !kim.admin) throw new Hata("Öneriyi sadece admin yayınlar.", 403);
  const buyuk = resimCoz(govde.buyuk, MAKS_BUYUK, "Büyük"), kucuk = resimCoz(govde.kucuk, MAKS_KUCUK, "Küçük");
  const ref = db.collection("galeri").doc();
  const bA = `g/${ref.id}.${buyuk.uzanti}`, kA = `k/${ref.id}.${kucuk.uzanti}`;
  await Promise.all([depo.koy(bA, buyuk.veri, buyuk.tur), depo.koy(kA, kucuk.veri, kucuk.tur)]);
  const belge = { resimUrl: depo.adres(bA), kucukUrl: depo.adres(kA), tarih: FieldValue.serverTimestamp() };
  if (!kim.admin && kim.ad) belge.yukleyen = kim.ad;
  else if (typeof govde.yukleyen === "string" && govde.yukleyen.trim()) belge.yukleyen = govde.yukleyen.trim().slice(0, 30);
  await ref.set(belge);
  if (govde.oneriId) {
    await db.collection("galeri_oneriler").doc(String(govde.oneriId)).update({ durum: "yayinlandi", galeriId: ref.id, kararTarihi: FieldValue.serverTimestamp() });
  }
  return { id: ref.id, resimUrl: belge.resimUrl, kucukUrl: belge.kucukUrl };
}

async function tasi(govde, kim, { db }, depo) {
  if (!kim.admin) throw new Hata("Sadece admin.", 403);
  const ref = db.collection("galeri").doc(String(govde.id || "_"));
  const s = await ref.get();
  if (!s.exists) throw new Hata("Fotoğraf bulunamadı.", 404);
  const x = s.data();
  if (x.resimUrl && typeof x.resim !== "string") return { id: ref.id, zatenVar: true };
  if (typeof x.resim !== "string") throw new Hata("Bu belgede fotoğraf yok.");
  const buyuk = resimCoz(x.resim, MAKS_BUYUK, "Büyük"), kucuk = resimCoz(govde.kucuk, MAKS_KUCUK, "Küçük");
  const bA = `g/${ref.id}.${buyuk.uzanti}`, kA = `k/${ref.id}.${kucuk.uzanti}`;
  await Promise.all([depo.koy(bA, buyuk.veri, buyuk.tur), depo.koy(kA, kucuk.veri, kucuk.tur)]);
  // Önce adresleri yaz, en son ağır alanı sil: arada bir şey ters giderse fotoğraf kaybolmaz.
  await ref.update({ resimUrl: depo.adres(bA), kucukUrl: depo.adres(kA) });
  await ref.update({ resim: FieldValue.delete() });
  return { id: ref.id };
}

async function sil(govde, kim, _fb, depo) {
  if (!kim.admin) throw new Hata("Sadece admin.", 403);
  const id = String(govde.id || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) throw new Hata("Geçersiz fotoğraf.");
  for (const u of ["jpg", "webp", "png"]) { await depo.sil(`g/${id}.${u}`); await depo.sil(`k/${id}.${u}`); }
  return { id };
}

// ---------------- Alihan'ın Enayi Kahvesi ----------------
const KAHVE_ARA_MS = 10 * 60_000; // aynı kişi en fazla 10 dakikada bir kahve saydırabilir
const kahveSayac = (db) => db.collection("sayaclar").doc("kahve");
const kahveOku = (s) => { const v = s.exists ? s.data() : {}; return { toplam: v.toplam || 0, kisi: v.kisi || {} }; };
function kahveBekle(v, uid) {
  const kalan = KAHVE_ARA_MS - (Date.now() - ((v.kisi[uid] || {}).son || 0));
  if (kalan > 0) throw new Hata(`Bir kahve daha mı? ${Math.ceil(kalan / 60_000)} dakika sonra tekrar saydırabilirsin.`, 429);
}
async function dosyalariSil(depo, id) {
  await Promise.all(["jpg", "webp", "png"].flatMap((u) => [depo.sil(`g/${id}.${u}`), depo.sil(`k/${id}.${u}`)]));
}

async function kahve(govde, kim, { db }, depo) {
  if (!kim.ad) throw new Hata("Kahveni saydırmak için kayıt ol ya da giriş yap.", 403);
  const buyuk = resimCoz(govde.buyuk, MAKS_BUYUK, "Büyük"), kucuk = resimCoz(govde.kucuk, MAKS_KUCUK, "Küçük");
  kahveBekle(kahveOku(await kahveSayac(db).get()), kim.uid); // boşuna yükleme yapmadan önce bak
  const ref = db.collection("kahve").doc();
  const bA = `g/${ref.id}.${buyuk.uzanti}`, kA = `k/${ref.id}.${kucuk.uzanti}`;
  await Promise.all([depo.koy(bA, buyuk.veri, buyuk.tur), depo.koy(kA, kucuk.veri, kucuk.tur)]);
  try {
    return await db.runTransaction(async (tx) => {
      const v = kahveOku(await tx.get(kahveSayac(db)));
      kahveBekle(v, kim.uid); // aynı anda iki kez basılırsa ikincisi burada durur
      const benim = ((v.kisi[kim.uid] || {}).n || 0) + 1, toplam = v.toplam + 1;
      tx.set(ref, { uid: kim.uid, ad: kim.ad, resimUrl: depo.adres(bA), kucukUrl: depo.adres(kA), tarih: FieldValue.serverTimestamp() });
      tx.set(kahveSayac(db), { toplam, kisi: { ...v.kisi, [kim.uid]: { ad: kim.ad, n: benim, son: Date.now() } } });
      return { id: ref.id, toplam, benim };
    });
  } catch (e) {
    await dosyalariSil(depo, ref.id).catch(() => {}); // sayılmayan fotoğraf depoda kalmasın
    throw e;
  }
}

async function kahveSil(govde, kim, { db }, depo) {
  const id = String(govde.id || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) throw new Hata("Geçersiz kanıt.");
  const ref = db.collection("kahve").doc(id);
  const sonuc = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref), v = kahveOku(await tx.get(kahveSayac(db)));
    if (!s.exists) throw new Hata("Bu kanıt zaten silinmiş.", 404);
    const uid = s.data().uid;
    if (!kim.admin && uid !== kim.uid) throw new Hata("Sadece kendi kanıtını silebilirsin.", 403);
    const toplam = Math.max(0, v.toplam - 1), k = v.kisi[uid], kisi = { ...v.kisi };
    if (k) kisi[uid] = { ...k, n: Math.max(0, (k.n || 0) - 1) }; // "son" kalır: silip hemen yeniden saydırılamaz
    tx.delete(ref);
    tx.set(kahveSayac(db), { toplam, kisi });
    return { id, toplam };
  });
  await dosyalariSil(depo, id).catch((e) => console.error("kahve fotoğrafı silinemedi:", e.message));
  return sonuc;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const govde = req.body || {};
    const fb = firebase(), depo = r2();
    const kim = await kimlik(req, fb);
    const islem = { yukle, tasi, sil, kahve, kahveSil }[govde.islem];
    if (!islem) throw new Hata("Bilinmeyen işlem.");
    return res.status(200).json({ ok: true, ...(await islem(govde, kim, fb, depo)) });
  } catch (e) {
    if (!(e instanceof Hata)) console.error("galeri:", e);
    return res.status(e instanceof Hata ? e.kod : 500).json({ error: e instanceof Hata ? e.message : "Sunucu hatası: " + e.message });
  }
}
