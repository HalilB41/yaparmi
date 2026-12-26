// Vercel Serverless Function — /api/sov
// Ana sayfadaki "Berkay'a söv" kutusunun ortak sayacı: sayaclar/sov { toplam } (herkes okur, sadece burası yazar).
//   POST { n } → toplamı n artırır. Giriş gerekmez (kutu herkese açık).
// Tarayıcı her tıkta değil, birkaç saniyede bir biriktirip gönderir (js/sov.js): Firestore yazma kotası için.
// Gerekli Vercel ortam değişkeni: FIREBASE_SERVICE_ACCOUNT (api/borsa.js ile aynı).
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const TEK_SEFER = 60; // bir istekte en fazla
const DAKIKADA = 200; // aynı adresten dakikada en fazla (sayaç şişirilmesin)
const kovalar = new Map();

function veritabani() {
  if (!getApps().length) {
    const ham = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!ham) throw new Error("FIREBASE_SERVICE_ACCOUNT eksik");
    const sa = JSON.parse(ham.trim().startsWith("{") ? ham : Buffer.from(ham, "base64").toString("utf8"));
    if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, "\n");
    initializeApp({ credential: cert(sa) });
  }
  return getFirestore();
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, hata: "Sadece POST." });
  let govde = req.body;
  if (typeof govde === "string") { try { govde = JSON.parse(govde); } catch { govde = {}; } }
  const n = Math.min(TEK_SEFER, Math.floor(Number(govde && govde.n)));
  if (!(n >= 1)) return res.status(400).json({ ok: false, hata: "Geçersiz sayı." });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?", now = Date.now();
  if (kovalar.size > 2000) kovalar.clear();
  const k = kovalar.get(ip);
  const kova = k && now - k.t < 60_000 ? k : { t: now, n: 0 };
  if (kova.n + n > DAKIKADA) return res.status(429).json({ ok: false, hata: "Biraz soluklan." });
  kova.n += n; kovalar.set(ip, kova);

  try {
    await veritabani().collection("sayaclar").doc("sov").set({ toplam: FieldValue.increment(n) }, { merge: true });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("sov:", e);
    return res.status(500).json({ ok: false, hata: "Sayaç yazılamadı." });
  }
}
