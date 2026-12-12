// Vercel Serverless Function — /api/foto  (sitede /foto/<g|k>/<dosya> adresiyle açılır, bkz. vercel.json)
// Galeri fotoğraflarını Cloudflare R2'den okuyup siteye kendi adresimizden verir.
// Neden: R2'nin herkese açık *.r2.dev adresi Türkiye'den açılmıyor; R2'nin kendi (S3) adresine ise
// Vercel'in sunucusu erişebiliyor. Cevap Vercel CDN'inde bir yıl önbelleğe alınır, aynı fotoğraf tekrar okunmaz.
// Vercel ortam değişkenleri: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET (api/galeri.js ile aynı).
import { AwsClient } from "aws4fetch";

const TURLER = { jpg: "image/jpeg", webp: "image/webp", png: "image/png" };

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).end();
  const t = String(req.query.t || ""), ad = String(req.query.ad || "");
  const m = ad.match(/^([A-Za-z0-9]{10,40})\.(jpg|webp|png)$/);
  if (!/^[gk]$/.test(t) || !m) return res.status(404).end();
  const { R2_ACCOUNT_ID: hesap, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: gizli, R2_BUCKET: kova } = process.env;
  if (!hesap || !id || !gizli || !kova) return res.status(503).send("R2 ayarları eksik");
  const istemci = new AwsClient({ accessKeyId: id.trim(), secretAccessKey: gizli.trim(), service: "s3", region: "auto" });
  try {
    const r = await istemci.fetch(`https://${hesap.trim()}.r2.cloudflarestorage.com/${kova.trim()}/${t}/${ad}`, { method: "GET" });
    if (r.status === 404) { res.setHeader("Cache-Control", "public, max-age=60"); return res.status(404).end(); }
    if (!r.ok) return res.status(502).send("R2 HTTP " + r.status);
    const veri = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", TURLER[m[2]]);
    res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).send(veri);
  } catch (e) {
    console.error("foto:", e);
    return res.status(502).send("Fotoğraf alınamadı");
  }
}
