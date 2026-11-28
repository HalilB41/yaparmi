// macera-mini3d.js — Berkay: The Game, 81-90. bölümlerin oyunları.
(window.MACERA_EKLER = window.MACERA_EKLER || []).push(function (A) {
  "use strict";
  const { ctx, VW, VH, G, emoji, yazi, yuvarlak, berkayCiz, karistir, rastgele, soyle, ol, bitir, SES, bip, parcaPatla, anlat, mesaj, salla } = A;
  const icinde = (p, r) => !!p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  const kenar = (x, a, b) => Math.max(a, Math.min(b, x));
  function zemin(r1, r2) { const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, r1); g.addColorStop(1, r2); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
  function bar(x, y, w, h, oran, renk, arka = "rgba(255,255,255,.15)") { yuvarlak(x, y, w, h, h / 2, arka); if (oran > 0) yuvarlak(x, y, Math.max(h, w * Math.min(1, oran)), h, h / 2, renk); }
  function kalpler(n, max, x, y, dolu = "❤️", bos = "🖤") { for (let i = 0; i < max; i++) emoji(i < n ? dolu : bos, x + i * 30, y, 24); }
  function dugmeCiz(r, metin, renk = "#334155", secili, font = "800 19px sans-serif") {
    yuvarlak(r.x, r.y, r.w, r.h, 14, renk);
    if (secili) { ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke(); }
    yazi(metin, r.x + r.w / 2, r.y + r.h / 2 + 7, font);
  }
  const onay = () => G.sec || G.at || G.zipla;
  const yanlis = () => { salla(0.2); bip(200, 90, 0.35, "sawtooth", 0.1); };
  const M = {};

  // =========================================================
  // 81) 03:12 Çıkartma Bombardımanı: aynı çıkartmaları patlat
  // =========================================================
  M.balon = {
    C: 13, R: 12, X0: 194, Y0: 84, D: 44, T: ["😂", "💀", "🗿", "🤡", "😭"],
    kur() { const m = M.balon, o = { g: Array(m.C * m.R).fill(-1), aci: -Math.PI / 2, top: null, atis: 0, patlayan: 0, t: 0 }; for (let i = 0; i < m.C * 5; i++) o.g[i] = Math.floor(i / m.C) % 2 && i % m.C === m.C - 1 ? -1 : Math.floor(Math.random() * 4); o.sira = M.balon.renkSec(o); o.sonra = M.balon.renkSec(o); return o; },
    renkSec(o) { const var_ = [...new Set(o.g.filter((v) => v >= 0))]; return var_.length ? rastgele(var_) : 0; },
    poz(m, i) { const r = Math.floor(i / m.C), c = i % m.C; return { x: m.X0 + c * m.D + (r % 2 ? m.D / 2 : 0) + m.D / 2, y: m.Y0 + r * (m.D * 0.87) + m.D / 2 }; },
    komsu(m, i) { const r = Math.floor(i / m.C), c = i % m.C, l = [], tek = r % 2; for (const [dr, dc] of [[0, -1], [0, 1], [-1, tek ? 0 : -1], [-1, tek ? 1 : 0], [1, tek ? 0 : -1], [1, tek ? 1 : 0]]) { const R = r + dr, C = c + dc; if (R >= 0 && R < m.R && C >= 0 && C < m.C && !(R % 2 && C === m.C - 1)) l.push(R * m.C + C); } return l; },
    yapis(o, x, y) {
      const m = M.balon; let en = -1, ed = 1e9;
      for (let i = 0; i < m.C * m.R; i++) { if (o.g[i] >= 0 || (Math.floor(i / m.C) % 2 && i % m.C === m.C - 1)) continue; const p = M.balon.poz(m, i), d = Math.hypot(p.x - x, p.y - y); if (d < ed) { ed = d; en = i; } }
      if (en < 0) return;
      o.g[en] = o.top.t;
      const grup = [en], z = new Set([en]); for (let k = 0; k < grup.length; k++) for (const n of M.balon.komsu(m, grup[k])) if (!z.has(n) && o.g[n] === o.top.t) { z.add(n); grup.push(n); }
      if (grup.length >= 3) {
        for (const i of grup) { const p = M.balon.poz(m, i); parcaPatla(p.x, p.y, "#fde68a", 4); o.g[i] = -1; } o.patlayan += grup.length; SES.burger();
        // tavana bağlı olmayanlar düşer
        const bag = new Set(), y = []; for (let c = 0; c < m.C; c++) if (o.g[c] >= 0) { bag.add(c); y.push(c); }
        for (let k = 0; k < y.length; k++) for (const n of M.balon.komsu(m, y[k])) if (!bag.has(n) && o.g[n] >= 0) { bag.add(n); y.push(n); }
        let dus = 0; for (let i = 0; i < m.C * m.R; i++) if (o.g[i] >= 0 && !bag.has(i)) { o.g[i] = -1; dus++; } if (dus) { o.patlayan += dus; mesaj(`💥 ${dus} çıkartma düştü`, 0.9); }
      } else {
        o.atis++; bip(260, 200, 0.06);
        if (o.atis % 8 === 0) { const yeni = Array(m.C * 2).fill(0).map((_, i) => (i === m.C * 2 - 1 ? -1 : Math.floor(Math.random() * (o.patlayan > 30 ? 5 : 4)))); o.g = yeni.concat(o.g.slice(0, m.C * (m.R - 2))); soyle("03:12, yeni çıkartmalar geldi", 1.2); }
      }
      if (o.patlayan >= 25 && !o.a1) { o.a1 = true; anlat("Grup uyandı. İbo: 'Berkay telefonu bırak.'"); }
      if (o.patlayan >= 55 && !o.a2) { o.a2 = true; anlat("Dakikalar içinde onlarca çıkartma. Bitmiyor."); }
    },
    guncelle(s, o, dt) {
      const m = M.balon; s.konus = { x: 100, y: 380 };
      o.t += dt;
      const bos = o.g.every((v) => v < 0);
      if (bos || o.patlayan >= 80) { mesaj("📵 Çıkartmalar bitti, grup uyudu", 2.2); return bitir(); }
      for (let i = m.C * 10; i < m.C * m.R; i++) if (o.g[i] >= 0) return ol("Çıkartmalar ekranı kapladı. Telefon dondu");
      const sx = 480, sy = 520;
      if (o.top) {
        const b = o.top; for (let k = 0; k < 4; k++) {
          b.x += b.vx * dt / 4; b.y += b.vy * dt / 4;
          if (b.x < m.X0 + m.D / 2 || b.x > m.X0 + m.C * m.D - m.D / 2) { b.vx *= -1; b.x = kenar(b.x, m.X0 + m.D / 2, m.X0 + m.C * m.D - m.D / 2); }
          let dok = b.y < m.Y0 + m.D / 2;
          if (!dok) for (let i = 0; i < m.C * m.R; i++) if (o.g[i] >= 0) { const p = M.balon.poz(m, i); if (Math.hypot(p.x - b.x, p.y - b.y) < m.D * 0.85) { dok = true; break; } }
          if (dok) { M.balon.yapis(o, b.x, b.y); o.top = null; o.sira = o.sonra; o.sonra = M.balon.renkSec(o); return; }
        }
        return;
      }
      if (G.tus.sol) o.aci -= dt * 1.6; if (G.tus.sag) o.aci += dt * 1.6;
      if (G.imlec.bas || G.tik) { const p = G.tik || G.imlec; o.aci = Math.atan2(p.y - sy, p.x - sx); }
      o.aci = kenar(o.aci, -Math.PI + 0.18, -0.18);
      if (G.sec || G.zipla || G.at || G.tik) { o.top = { x: sx, y: sy, vx: Math.cos(o.aci) * 900, vy: Math.sin(o.aci) * 900, t: o.sira }; }
    },
    ciz(s, o) {
      const m = M.balon;
      zemin("#0b1120", "#1e1b4b");
      yuvarlak(m.X0 - 6, m.Y0 - 6, m.C * m.D + 12, 480, 14, "rgba(255,255,255,.05)");
      ctx.fillStyle = "rgba(239,68,68,.4)"; ctx.fillRect(m.X0, m.Y0 + 10 * m.D * 0.87, m.C * m.D, 3);
      for (let i = 0; i < m.C * m.R; i++) if (o.g[i] >= 0) { const p = M.balon.poz(m, i); emoji(m.T[o.g[i]], p.x, p.y, 38); }
      const sx = 480, sy = 520;
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([6, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(o.aci) * 160, sy + Math.sin(o.aci) * 160); ctx.stroke(); ctx.setLineDash([]);
      if (o.top) emoji(m.T[o.top.t], o.top.x, o.top.y, 38); else emoji(m.T[o.sira], sx, sy, 40);
      emoji("📱", sx + 70, sy + 10, 34); emoji(m.T[o.sonra], sx + 70, sy + 6, 18);
      yazi(`💥 ${o.patlayan}/80`, 850, 150, "900 24px sans-serif", "#c4b5fd"); yazi(`Yeni satıra ${8 - (o.atis % 8)}`, 850, 185, "700 15px sans-serif");
      berkayCiz(100, 530, 110);
    },
    skor: (o) => `💥 ${o.patlayan}/80`,
    gorev: () => "Nişan al (← → ya da parmak), Boşluk / dokun at. 3 aynı çıkartma patlar",
  };

  // =========================================================
  // 82) Kremalı Makarna: malzemeleri kes, kremaya dokunma
  // =========================================================
  M.dilim = {
    IYI: ["🍝", "🧅", "🍄", "🧄", "🍅", "🧀"], KOTU: "🥛",
    kur() { return { u: [], zaman: 0.6, kesik: 0, can: 3, iz: [], t: 0, bx: 480, by: 300 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 120, y: 420 };
      o.t += dt; o.zaman -= dt;
      if (o.zaman <= 0) { const n = o.kesik > 20 ? 2 : 1; for (let k = 0; k < n; k++) { const kotu = Math.random() < 0.2 + Math.min(0.12, o.kesik * 0.004); o.u.push({ x: 180 + Math.random() * 600, y: VH + 30, vx: (Math.random() - 0.5) * 220, vy: -(620 + Math.random() * 160), e: kotu ? M.dilim.KOTU : rastgele(M.dilim.IYI), kotu, a: 0 }); } o.zaman = Math.max(0.5, 1.1 - o.kesik * 0.015); }
      for (const u of o.u) { u.vy += 560 * dt; u.x += u.vx * dt; u.y += u.vy * dt; u.a += dt * 3; }
      // bıçak: fare/parmak sürükleme ya da klavye imleci + Boşluk
      let kes = false;
      if (G.imlec.bas) { o.bx = G.imlec.x; o.by = G.imlec.y; kes = true; }
      else { const h = 620; o.bx = kenar(o.bx + ((G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0)) * h * dt, 0, VW); o.by = kenar(o.by + ((G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0)) * h * dt, 0, VH); kes = G.tus.at; }
      if (kes) { o.iz.push({ x: o.bx, y: o.by, t: 0.25 }); }
      o.iz.forEach((p) => (p.t -= dt)); o.iz = o.iz.filter((p) => p.t > 0);
      if (kes) for (const u of o.u) if (!u.bitti && Math.hypot(u.x - o.bx, u.y - o.by) < 46) {
        u.bitti = true;
        if (u.kotu) { o.can--; yanlis(); soyle("Krema fazla kaçtı! Midemde filler…", 1.6); if (o.can <= 0) return ol("Makarna çorbaya döndü. Salih: 'Çorba mı bu?'"); }
        else { o.kesik++; SES.vurus(); parcaPatla(u.x, u.y, "#fde68a", 8); if (o.kesik === 15) anlat("Gece yarısı mutfakta. Salih kapıdan bakıyor."); if (o.kesik === 30) anlat("Az kaldı. Kremaya sakın dokunma."); if (o.kesik >= 40) { mesaj("🍝 Makarna tam kıvamında", 2.2); return bitir(); } }
      }
      o.u = o.u.filter((u) => !u.bitti && u.y < VH + 60);
    },
    ciz(s, o) {
      zemin("#78350f", "#451a03");
      yuvarlak(300, 440, 360, 100, 50, "#1f2937"); emoji("🍳", 480, 470, 90);
      for (const u of o.u) emoji(u.e, u.x, u.y, 54, u.a);
      if (o.iz.length > 1) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); o.iz.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
      if (!G.imlec.bas) emoji("🔪", o.bx, o.by, 34);
      yazi(`🔪 ${o.kesik}/40`, 860, 140, "900 26px sans-serif", "#fed7aa");
      kalpler(o.can, 3, 60, 110, "🍝", "🥛");
      berkayCiz(120, 540, 110);
    },
    skor: (o) => `🔪 ${o.kesik}/40`,
    gorev: () => "Parmağını / fareyi basılı tutup sürükle ve kes. Klavye: oklar + Z basılı. 🥛 kesme",
  };

  // =========================================================
  // 83) Kalistenik Park: barlarda yukarı zıpla
  // =========================================================
  M.zipzip = {
    HEDEF: 5200,
    kur() { const o = { x: 480, y: 400, vy: -700, kam: 0, bar: [], max: 0, t: 0 }; for (let i = 0; i < 12; i++) o.bar.push(M.zipzip.yeni(o, 500 - i * 75)); o.bar[0].x = 480; return o; },
    yeni(o, y) { const yuk = Math.max(0, -y); const tip = yuk > 1200 && Math.random() < 0.25 ? "kayan" : yuk > 2400 && Math.random() < 0.18 ? "kirik" : "normal"; return { x: 140 + Math.random() * 680, y, w: Math.max(70, 120 - yuk * 0.01), tip, vx: tip === "kayan" ? 120 * (Math.random() < 0.5 ? 1 : -1) : 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: o.x, y: o.y - o.kam - 70 };
      o.t += dt;
      let dx = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0); if (G.imlec.bas) dx = kenar((G.imlec.x - o.x) / 60, -1, 1);
      o.x += dx * 480 * dt; if (o.x < 0) o.x += VW; if (o.x > VW) o.x -= VW;
      o.vy += 1500 * dt; const eskiY = o.y; o.y += o.vy * dt;
      for (const b of o.bar) { if (b.vx) { b.x += b.vx * dt; if (b.x < 120 || b.x > 840) b.vx *= -1; } if (o.vy > 0 && eskiY <= b.y && o.y >= b.y && Math.abs(o.x - b.x) < b.w / 2 + 12 && !b.kirildi) { if (b.tip === "kirik") { b.kirildi = true; bip(200, 100, 0.1); continue; } o.y = b.y; o.vy = -760; SES.zipla(); } }
      const yuk = 500 - o.y; if (yuk > o.max) { const once = o.max; o.max = yuk; if (once < 1500 && yuk >= 1500) anlat("Burger aşağıdan: 'Çalış köle, yoksa kalistenik parkta çeviririm.'"); if (once < 3200 && yuk >= 3200) anlat("Kurban kol fotoğrafı attı: 'Beko şu kolla kaç kg bench atarım?'"); }
      const hedefKam = Math.min(o.kam, o.y - 250); o.kam = hedefKam;
      for (let i = 0; i < o.bar.length; i++) if (o.bar[i].y - o.kam > VH + 40) { const enUst = Math.min(...o.bar.map((b) => b.y)); o.bar[i] = M.zipzip.yeni(o, enUst - 70 - Math.random() * 40); }
      if (o.y - o.kam > VH + 60) return ol(`Bardan düştün, ${Math.round(o.max / 10)} m`);
      if (o.max >= M.zipzip.HEDEF) { mesaj("🏋️ Barın tepesi. Kazmanın sapı değil, kol bu", 2.2); return bitir(); }
    },
    ciz(s, o) {
      const y0 = o.kam;
      zemin("#0ea5e9", "#7dd3fc");
      for (let i = 0; i < 6; i++) { const yy = ((i * 140 - y0 * 0.3) % 840 + 840) % 840 - 140; emoji("☁️", 120 + i * 150, yy, 50); }
      for (const b of o.bar) { if (b.kirildi) continue; const y = b.y - y0; yuvarlak(b.x - b.w / 2, y, b.w, 10, 5, b.tip === "kirik" ? "#b45309" : b.tip === "kayan" ? "#7c3aed" : "#334155"); ctx.fillStyle = "#475569"; ctx.fillRect(b.x - b.w / 2 + 4, y + 10, 4, 30); ctx.fillRect(b.x + b.w / 2 - 8, y + 10, 4, 30); }
      berkayCiz(o.x, o.y - y0 + 2, 70);
      bar(900, 100, 16, 400, 0, "#000", "rgba(0,0,0,.2)"); yuvarlak(900, 500 - 400 * Math.min(1, o.max / M.zipzip.HEDEF), 16, 400 * Math.min(1, o.max / M.zipzip.HEDEF), 8, "#facc15");
      yazi(`${Math.round(o.max / 10)} / ${M.zipzip.HEDEF / 10} m`, 820, 130, "900 20px sans-serif", "#0c4a6e");
    },
    skor: (o) => `🏋️ ${Math.round(o.max / 10)} m`,
    gorev: () => "← → ya da parmakla yönlendir. Barlara konarak yukarı çık. Kahverengiler kırılır",
  };

  // =========================================================
  // 84) Eve Dönüş: gece 12, Burger'in evi uzak, dengeyi koru
  // =========================================================
  M.denge = {
    kur() { return { a: 0, va: 0, yol: 0, can: 3, t: 0, ruzgar: 0, rz: 2, koru: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 300, y: 220 };
      o.t += dt; o.koru = Math.max(0, o.koru - dt);
      o.rz -= dt; if (o.rz <= 0) { o.ruzgar = (Math.random() - 0.5) * (1.2 + o.yol * 2.2); o.rz = 1 + Math.random() * 2; }
      let k = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0); if (G.imlec.bas) k = G.imlec.x > 480 ? 1 : -1;
      o.va += (Math.sin(o.a) * (2.4 + o.yol * 1.5) + o.ruzgar + k * 4.2) * dt; o.va *= 0.985; o.a += o.va * dt;
      if (o.koru <= 0) o.yol += dt * 0.022 * Math.max(0.2, 1 - Math.abs(o.a) * 1.2);
      if (Math.abs(o.a) > 1.05) { o.can--; yanlis(); soyle("Yere yattı…", 1.2); o.a = 0; o.va = 0; o.koru = 1.4; if (o.can <= 0) return ol("Burger yolda uyuya kaldı"); }
      if (o.yol >= 0.35 && !o.a1) { o.a1 = true; anlat("Berkay: 'Asıl Burger'in düşünmesi lazım onu, sizin ev yakın gene.'"); }
      if (o.yol >= 0.7 && !o.a2) { o.a2 = true; anlat("Rüzgar çıktı. Bacaklar maçın acısını çıkarıyor."); }
      if (o.yol >= 1) { mesaj("🏠 Eve vardın, 02:30", 2.2); return bitir(); }
    },
    ciz(s, o) {
      zemin("#020617", "#1e293b");
      for (let i = 0; i < 40; i++) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect((i * 97) % VW, (i * 53) % 260, 2, 2); }
      ctx.fillStyle = "#334155"; ctx.fillRect(0, 460, VW, 100);
      for (let x = -((o.yol * 4000) % 120); x < VW; x += 120) { ctx.fillStyle = "#facc15"; ctx.fillRect(x, 505, 60, 6); emoji("💡", x + 30, 300, 24); ctx.fillStyle = "#475569"; ctx.fillRect(x + 28, 312, 4, 148); }
      ctx.save(); ctx.translate(480, 460); ctx.rotate(o.a); if (!(o.koru > 0 && Math.floor(o.t * 10) % 2)) { berkayCiz(0, 0, 150); emoji("🍔", 0, -165, 30); } ctx.restore();
      if (Math.abs(o.ruzgar) > 0.6) yazi(o.ruzgar > 0 ? "💨 →" : "← 💨", 480, 140, "900 26px sans-serif", "#93c5fd");
      bar(180, 530, 600, 12, o.yol, "#22c55e"); emoji("🏟️", 160, 536, 24); emoji("🏠", 800, 536, 24);
      ctx.strokeStyle = Math.abs(o.a) > 0.7 ? "#ef4444" : "#94a3b8"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(480, 200, 60, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(480, 200); ctx.lineTo(480 + Math.sin(o.a) * 60, 200 - Math.cos(o.a) * 60); ctx.stroke();
      kalpler(o.can, 3, 60, 110, "🦵", "💤");
    },
    skor: (o) => `🏠 %${Math.round(o.yol * 100)}`,
    gorev: () => "Düşmemek için ters yöne bas: ← → (ya da ekranın sol/sağına dokun)",
  };

  // =========================================================
  // 85) Üst Kat: kütüphanede görünmeden mükemmel yere geç
  // =========================================================
  M.gizlilik = {
    C: 14, R: 8, K: 52, X0: 116, Y0: 92,
    KAT: [
      { duvar: ["0,3", "1,3", "2,3", "4,1", "4,2", "4,3", "4,4", "8,3", "8,4", "8,5", "8,6", "9,3", "10,3", "12,5", "12,6"], bek: [{ x: 6, y: 2, a: 0, h: 0.7, menzil: 4 }, { x: 11, y: 6, a: 3.14, h: -0.6, menzil: 4 }], bas: [0, 7], hedef: [13, 0] },
      { duvar: ["2,0", "2,1", "2,2", "2,4", "2,5", "2,6", "6,2", "6,3", "6,4", "6,5", "6,6", "6,7", "10,0", "10,1", "10,2", "10,3", "10,5", "10,6", "10,7"], bek: [{ x: 4, y: 3, a: 1.57, h: 0.9, menzil: 4 }, { x: 8, y: 1, a: 0, h: -0.8, menzil: 5 }, { x: 12, y: 4, a: 3.14, h: 1, menzil: 4 }], bas: [0, 7], hedef: [13, 0] },
    ],
    kur() { const o = { kat: 0, can: 3, t: 0 }; M.gizlilik.yukle(o); return o; },
    yukle(o) { const k = M.gizlilik.KAT[o.kat]; o.duvar = new Set(k.duvar); o.bek = k.bek.map((b) => ({ ...b })); o.p = k.bas.slice(); o.hedef = k.hedef; o.goruldu = 0; },
    gor(o, b, x, y) {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d > b.menzil || d === 0) return d === 0;
      let fa = Math.atan2(dy, dx) - b.a; fa = Math.atan2(Math.sin(fa), Math.cos(fa)); if (Math.abs(fa) > 0.5) return false;
      for (let k = 1; k < 10; k++) { const t = k / 10, cx = Math.round(b.x + dx * t), cy = Math.round(b.y + dy * t); if (o.duvar.has(cx + "," + cy)) return false; }
      return true;
    },
    guncelle(s, o, dt) {
      const m = M.gizlilik; s.konus = { x: m.X0 + o.p[0] * m.K + 26, y: m.Y0 + o.p[1] * m.K - 30 };
      o.t += dt;
      for (const b of o.bek) b.a += b.h * dt;
      if (o.goruldu > 0) { o.goruldu -= dt; if (o.goruldu <= 0) { o.p = M.gizlilik.KAT[o.kat].bas.slice(); } return; }
      let d = G.yon();
      if (G.tik) { const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K), ax = cx - o.p[0], ay = cy - o.p[1]; if (Math.abs(ax) + Math.abs(ay) === 1) d = [ax, ay]; }
      if (d) { const x = o.p[0] + d[0], y = o.p[1] + d[1]; if (x >= 0 && x < m.C && y >= 0 && y < m.R && !o.duvar.has(x + "," + y) && !o.bek.some((b) => b.x === x && b.y === y)) { o.p = [x, y]; bip(300, 320, 0.02, "sine", 0.03); } }
      if (o.bek.some((b) => M.gizlilik.gor(o, b, o.p[0], o.p[1]))) {
        o.can--; yanlis(); o.goruldu = 1; soyle(rastgele(["İbo: 'Alihan nereye?'", "Görevli: 'Sessiz!'", "Yakalandın"]), 1.2);
        if (o.can <= 0) return ol("Görüldün. Alihan'ın matı +30 gelmedi");
        return;
      }
      if (o.p[0] === o.hedef[0] && o.p[1] === o.hedef[1]) {
        o.kat++; SES.burger();
        if (o.kat >= M.gizlilik.KAT.length) { mesaj("🪑 'Mükemmel bir yer var burada'", 2.2); return bitir(); }
        mesaj("⬆ Üst kata çıktın", 1.3); anlat("Üst kat. Arkadaki masa. İbo da burada, gözü her yerde."); M.gizlilik.yukle(o);
      }
    },
    ciz(s, o) {
      const m = M.gizlilik;
      zemin("#292524", "#1c1917");
      for (let y = 0; y < m.R; y++) for (let x = 0; x < m.C; x++) { const X = m.X0 + x * m.K, Y = m.Y0 + y * m.K; ctx.fillStyle = (x + y) % 2 ? "#57534e" : "#5c5650"; ctx.fillRect(X, Y, m.K, m.K); if (o.duvar.has(x + "," + y)) { yuvarlak(X + 2, Y + 2, m.K - 4, m.K - 4, 6, "#78350f"); emoji("📚", X + 26, Y + 26, 26); } }
      for (const b of o.bek) {
        ctx.fillStyle = "rgba(250,204,21,.22)";
        for (let y = 0; y < m.R; y++) for (let x = 0; x < m.C; x++) if (M.gizlilik.gor(o, b, x, y)) ctx.fillRect(m.X0 + x * m.K, m.Y0 + y * m.K, m.K, m.K);
        emoji(o.kat === 1 && b === o.bek[1] ? "🤓" : "👩‍🏫", m.X0 + b.x * m.K + 26, m.Y0 + b.y * m.K + 26, 36);
      }
      emoji("🪑", m.X0 + o.hedef[0] * m.K + 26, m.Y0 + o.hedef[1] * m.K + 26, 34);
      if (!(o.goruldu > 0 && Math.floor(o.t * 10) % 2)) berkayCiz(m.X0 + o.p[0] * m.K + 26, m.Y0 + o.p[1] * m.K + m.K - 2, 50);
      yazi(`Kat ${o.kat + 1}/2`, 840, 540, "900 20px sans-serif", "#fde68a");
      kalpler(o.can, 3, 120, 540, "🤫", "😳");
    },
    skor: (o) => `🤫 ${o.kat}/2`,
    gorev: () => "Ok tuşları ya da yan kareye dokun. Sarı bakış alanına girme, 🪑'ye ulaş",
  };

  // =========================================================
  // 86) Ajanda Kullanmaz: işleri saat aralıklarına yerleştir
  // =========================================================
  M.ajanda = {
    SAAT: [9, 10, 11, 12, 13, 14, 15, 16],
    IS: [["🛏️", "Uyan", 9, 10], ["🏢", "İş başvurusu", 9, 12], ["🍗", "Popeyes", 12, 14], ["⚽", "Halısaha", 15, 16], ["🧾", "Fatura yatır", 10, 15], ["📚", "Kütüphane", 10, 13], ["📞", "İbo'yu ara", 13, 16], ["💈", "Berber", 11, 16], ["🏦", "Banka", 9, 12], ["🛒", "Market", 14, 16], ["🚌", "Servis", 9, 11], ["🎮", "FIFA", 14, 16]],
    kur() { const o = { gun: 0, can: 3, sec: null, imlec: 0, t: 0 }; M.ajanda.yeni(o); return o; },
    yeni(o) {
      const n = 5 + o.gun; for (let d = 0; d < 300; d++) { const is = karistir(M.ajanda.IS.slice()).slice(0, n); if (M.ajanda.coz(is, 0, Array(8).fill(null))) { o.is = is; break; } }
      o.yer = Array(8).fill(null); o.bekleyen = o.is.map((_, i) => i); o.sec = null; o.imlec = 0;
    },
    coz(is, i, yer) { if (i >= is.length) return true; for (let s = 0; s < 8; s++) { const h = M.ajanda.SAAT[s]; if (!yer[s] && h >= is[i][2] && h < is[i][3]) { yer[s] = i; if (M.ajanda.coz(is, i + 1, yer)) return true; yer[s] = null; } } return false; },
    SLOT: (s) => ({ x: 360, y: 96 + s * 54, w: 420, h: 48 }), KART: (k) => ({ x: 40 + (k % 2) * 150, y: 120 + Math.floor(k / 2) * 78, w: 142, h: 70 }),
    guncelle(s, o, dt) {
      s.konus = { x: 860, y: 300 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.ajanda.yeni(o); } return; }
      if (G.sol) o.imlec = Math.max(0, o.imlec - 1); if (G.sag) o.imlec = Math.min(o.bekleyen.length - 1, o.imlec + 1);
      let slot = null;
      if (G.sayi >= 1 && G.sayi <= 8) slot = G.sayi - 1;
      if (G.tik) { for (let k = 0; k < o.bekleyen.length; k++) if (icinde(G.tik, M.ajanda.KART(k))) { o.imlec = k; o.sec = o.bekleyen[k]; } for (let q = 0; q < 8; q++) if (icinde(G.tik, M.ajanda.SLOT(q))) slot = q; }
      if (G.sec || G.zipla) o.sec = o.bekleyen[o.imlec];
      if (slot == null) return;
      if (o.yer[slot] != null && o.sec == null) { o.bekleyen.push(o.yer[slot]); o.yer[slot] = null; return; }
      if (o.sec == null) { o.sec = o.bekleyen[o.imlec]; if (o.sec == null) return; }
      const is = o.is[o.sec], h = M.ajanda.SAAT[slot];
      if (o.yer[slot] != null) { soyle("O saat dolu", 0.8); return; }
      if (h < is[2] || h >= is[3]) { o.can--; yanlis(); soyle(`${is[1]} ${is[2]}:00-${is[3]}:00 arası olmalı`, 1.5); if (o.can <= 0) return ol("Gün kaçtı. 100 maddeye bir madde daha"); return; }
      o.yer[slot] = o.sec; o.bekleyen = o.bekleyen.filter((x) => x !== o.sec); o.sec = null; o.imlec = Math.min(o.imlec, Math.max(0, o.bekleyen.length - 1)); bip(500, 650, 0.05, "triangle", 0.05);
      if (!o.bekleyen.length) { o.gun++; SES.burger(); o.ara = 1.3; mesaj(`📒 ${o.gun}. gün planlandı`, 1.3); if (o.gun === 1) anlat("İbo'nun listesinde bir madde: 'Ajanda kullanmaz.' Bugün kullanıyor."); if (o.gun === 2) anlat("İş arttı. Her şey aynı saatlere sıkıştı."); if (o.gun >= 3) o.bitecek = true; }
    },
    ciz(s, o) {
      zemin("#fefce8", "#fef3c7");
      for (let q = 0; q < 8; q++) { const r = M.ajanda.SLOT(q), v = o.yer[q]; yuvarlak(r.x, r.y, r.w, r.h, 10, v != null ? "#bbf7d0" : "#fff"); yazi(`${q + 1}) ${M.ajanda.SAAT[q]}:00`, r.x + 60, r.y + 31, "800 17px sans-serif", "#713f12"); if (v != null) { emoji(o.is[v][0], r.x + 170, r.y + 24, 26); yazi(o.is[v][1], r.x + 280, r.y + 31, "800 17px sans-serif", "#14532d"); } }
      o.bekleyen.forEach((i, k) => { const r = M.ajanda.KART(k), is = o.is[i]; dugmeCiz(r, "", o.sec === i ? "#ea580c" : "#a16207", k === o.imlec); emoji(is[0], r.x + 22, r.y + 24, 24); yazi(is[1], r.x + 85, r.y + 30, "800 14px sans-serif"); yazi(`${is[2]}-${is[3]}`, r.x + 71, r.y + 56, "700 14px sans-serif", "#fde68a"); });
      yazi(`Gün ${o.gun + 1}/3`, 860, 140, "900 24px sans-serif", "#713f12"); kalpler(o.can, 3, 820, 180, "📒", "❌");
      berkayCiz(860, 520, 120);
    },
    skor: (o) => `📒 ${o.gun}/3`,
    gorev: () => "Bir işe dokun, sonra saatine dokun (ya da ← → + Boşluk ve 1-8). İş kendi saat aralığına girmeli",
  };

  // =========================================================
  // 87) Donanma Ne Aq: HOI4'te gemileri bul (amiral battı)
  // =========================================================
  M.amiral = {
    N: 8, K: 54, X0: 264, Y0: 80, GEMI: [4, 3, 3, 2, 2],
    kur() { const o = { atis: 0, limit: 44, im: [3, 3], t: 0 }; M.amiral.yerlestir(o); return o; },
    yerlestir(o) {
      const N = M.amiral.N; o.g = Array(N * N).fill(-1); o.vur = Array(N * N).fill(0);
      M.amiral.GEMI.forEach((u, k) => { for (;;) { const yat = Math.random() < 0.5, x = Math.floor(Math.random() * (yat ? N - u + 1 : N)), y = Math.floor(Math.random() * (yat ? N : N - u + 1)); const h = []; for (let i = 0; i < u; i++) h.push((y + (yat ? 0 : i)) * N + x + (yat ? i : 0)); if (h.every((i) => o.g[i] < 0)) { h.forEach((i) => (o.g[i] = k)); break; } } });
      o.batan = new Set();
    },
    guncelle(s, o, dt) {
      const m = M.amiral, N = m.N; s.konus = { x: 120, y: 300 };
      o.t += dt;
      const d = G.yon(); if (d) { o.im[0] = kenar(o.im[0] + d[0], 0, N - 1); o.im[1] = kenar(o.im[1] + d[1], 0, N - 1); }
      let i = null; if (G.sec || G.at) i = o.im[1] * N + o.im[0];
      if (G.tik) { const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K); if (cx >= 0 && cx < N && cy >= 0 && cy < N) { i = cy * N + cx; o.im = [cx, cy]; } }
      if (i == null || o.vur[i]) return;
      o.atis++; o.vur[i] = o.g[i] >= 0 ? 2 : 1;
      if (o.g[i] >= 0) {
        SES.vurus(); salla(0.12); const k = o.g[i];
        if (o.g.every((v, j) => v !== k || o.vur[j])) { o.batan.add(k); SES.burger(); mesaj(`🚢 ${m.GEMI[k]}'lük gemi battı`, 1.3); if (o.batan.size === 2) anlat("İbo: 'Alihan 5 yıldır HOI4'te donanmayı öğrenemedi, oyunu boykot etti.'"); if (o.batan.size === 4) anlat("Son gemi. Alsas-Loren'i bilmeyen yok, gemiyi bilen yok."); if (o.batan.size >= 5) { mesaj("⚓ Bütün donanma battı. Alihan HOI4'e döndü", 2.2); return bitir(); } }
      } else bip(200, 150, 0.1, "sine", 0.05);
      if (o.atis >= o.limit) return ol("Mermi bitti. Donanma yine öğrenilemedi");
    },
    ciz(s, o) {
      const m = M.amiral, N = m.N;
      zemin("#0c4a6e", "#082f49");
      for (let i = 0; i < N * N; i++) {
        const x = m.X0 + (i % N) * m.K, y = m.Y0 + Math.floor(i / N) * m.K;
        yuvarlak(x + 2, y + 2, m.K - 4, m.K - 4, 6, o.vur[i] === 2 ? (o.batan.has(o.g[i]) ? "#7f1d1d" : "#b91c1c") : o.vur[i] === 1 ? "#0e7490" : "#155e75");
        if (o.vur[i] === 2) emoji(o.batan.has(o.g[i]) ? "🚢" : "🔥", x + 27, y + 27, 26); else if (o.vur[i] === 1) emoji("💧", x + 27, y + 27, 18);
        if (o.im[0] === i % N && o.im[1] === Math.floor(i / N)) { ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, m.K - 6, m.K - 6); }
      }
      yazi(`Mermi ${o.limit - o.atis}`, 820, 150, "900 24px sans-serif", "#bae6fd");
      m.GEMI.forEach((u, k) => yazi(`${o.batan.has(k) ? "✅" : "⬜"} ${"■".repeat(u)}`, 820, 200 + k * 30, "800 18px sans-serif", o.batan.has(k) ? "#86efac" : "#e0f2fe"));
      berkayCiz(120, 520, 110);
    },
    skor: (o) => `⚓ ${o.batan.size}/5`,
    gorev: () => "Kareye dokun ya da ok + Boşluk ile ateş et. 5 gemiyi mermi bitmeden batır",
  };

  // =========================================================
  // 88) Farm Kasarken Ders: köyü de dersi de yürüt
  // =========================================================
  M.ciftis = {
    kur() { return { ders: 0, odak: 1, depo: [0.3, 0.1, 0.5], baskin: null, ceza: 0, can: 3, t: 0, zaman: 6 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 480, y: 200 };
      o.t += dt; o.zaman -= dt;
      if (G.sol) o.odak = 0; if (G.sag) o.odak = 1;
      if (G.tik) o.odak = G.tik.x < 480 ? 0 : 1;
      for (let i = 0; i < 3; i++) { o.depo[i] += dt * (0.07 + i * 0.025 + o.ders * 0.05); if (o.depo[i] >= 1) { o.depo[i] = 0; o.can--; yanlis(); soyle("Depo taştı, farm boşa gitti", 1.2); if (o.can <= 0) return ol("Köy yağmalandı, ders de yarım kaldı"); } }
      if (o.zaman <= 0 && !o.baskin) { o.baskin = { t: 3.2 }; bip(800, 400, 0.3, "square", 0.06); o.zaman = 7 + Math.random() * 4; }
      if (o.baskin) { o.baskin.t -= dt; if (o.baskin.t <= 0) { o.baskin = null; o.can--; yanlis(); soyle("Köye baskın yedin!", 1.2); if (o.can <= 0) return ol("Köy yağmalandı"); } }
      if (o.odak === 0) {
        let k = null; if (G.sayi >= 1 && G.sayi <= 3) k = G.sayi - 1; if (G.tik) for (let i = 0; i < 3; i++) if (icinde(G.tik, { x: 60, y: 160 + i * 100, w: 360, h: 80 })) k = i;
        if (G.sec || G.zipla) k = o.depo.indexOf(Math.max(...o.depo));
        if (k != null) { o.depo[k] = 0; SES.burger(); }
        if ((G.at || icinde(G.tik, { x: 60, y: 470, w: 360, h: 56 })) && o.baskin) { o.baskin = null; SES.vurus(); mesaj("🛡️ Baskın püskürtüldü", 1); }
      } else { o.ders += dt * 0.024; }
      if (o.ders >= 0.4 && !o.a1) { o.a1 = true; anlat("İbo'nun savunması: 'Farm kasınca teli kenara bırakıyom, ders çalışıyom.'"); }
      if (o.ders >= 0.75 && !o.a2) { o.a2 = true; anlat("Depolar hızlandı. KPSS de yaklaşıyor."); }
      if (o.ders >= 1) { mesaj("📚 Ünite bitti, köy de sağlam", 2.2); return bitir(); }
    },
    ciz(s, o) {
      zemin("#14532d", "#052e16");
      ctx.fillStyle = o.odak === 0 ? "rgba(250,204,21,.12)" : "rgba(0,0,0,.35)"; ctx.fillRect(30, 80, 420, 460);
      ctx.fillStyle = o.odak === 1 ? "rgba(250,204,21,.12)" : "rgba(0,0,0,.35)"; ctx.fillRect(510, 80, 420, 460);
      yazi("📱 CLASH OF CLANS (←)", 240, 120, "900 20px sans-serif", o.odak === 0 ? "#fde68a" : "#94a3b8");
      yazi("📚 DERS (→)", 720, 120, "900 20px sans-serif", o.odak === 1 ? "#fde68a" : "#94a3b8");
      ["🪙 Altın", "🧪 İksir", "⚫ Kara iksir"].forEach((a, i) => { yuvarlak(60, 160 + i * 100, 360, 80, 14, "#166534"); yazi(`${i + 1}) ${a}`, 160, 205 + i * 100, "800 18px sans-serif"); bar(240, 192 + i * 100, 160, 16, o.depo[i], o.depo[i] > 0.8 ? "#ef4444" : "#facc15"); });
      dugmeCiz({ x: 60, y: 470, w: 360, h: 56 }, o.baskin ? `⚔️ BASKIN! Savun (Z) ${o.baskin.t.toFixed(1)}` : "🛡️ Köy sakin", o.baskin ? "#b91c1c" : "#334155");
      yuvarlak(560, 170, 320, 260, 16, "#fef9c3"); emoji("📖", 720, 260, 90); yazi("KPSS Tarih", 720, 350, "900 22px sans-serif", "#713f12");
      bar(580, 390, 280, 18, o.ders, "#2563eb", "#d6d3d1"); yazi(`%${Math.round(o.ders * 100)}`, 720, 470, "900 26px sans-serif", "#bfdbfe");
      if (o.odak === 1) yazi("Çalışıyor… (telefon kenarda)", 720, 510, "700 15px sans-serif", "#bbf7d0");
      kalpler(o.can, 3, 680, 152, "🏰", "🔥");
    },
    skor: (o) => `📚 %${Math.round(o.ders * 100)}`,
    gorev: () => "← telefon, → ders. Telefondayken depoya dokun / 1-3 topla, baskında Z. Ders sadece → iken ilerler",
  };

  // =========================================================
  // 89) Yelek Hırsızı: kalabalıkta İbo'nun yeleğini bul
  // =========================================================
  M.gizli = {
    SAHTE: ["🧥", "👕", "👔", "🥼", "🎽", "👚", "🧤", "🧣", "🎒", "👖", "🩳", "🧢", "📦", "🧯", "🪣", "🔦", "📋", "🧹"],
    kur() { const o = { n: 0, can: 3, im: { x: 480, y: 300 }, t: 0 }; M.gizli.yeni(o); return o; },
    yeni(o) {
      const say = 26 + o.n * 10; o.e = [];
      for (let i = 0; i < say; i++) o.e.push({ x: 90 + Math.random() * 780, y: 110 + Math.random() * 380, e: rastgele(o.n >= 2 ? M.gizli.SAHTE.slice(0, 6) : M.gizli.SAHTE), b: 30 + Math.random() * 18, a: (Math.random() - 0.5) * 0.8 });
      const h = { x: 100 + Math.random() * 760, y: 120 + Math.random() * 360, e: "🦺", b: Math.max(24, 36 - o.n * 2), a: (Math.random() - 0.5) * 1.2, hedef: true };
      o.e.splice(Math.floor(Math.random() * o.e.length), 0, h); o.h = h; o.sure = Math.max(10, 20 - o.n * 2); o.sureMax = o.sure;
    },
    guncelle(s, o, dt) {
      s.konus = { x: 100, y: 470 };
      o.t += dt;
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.gizli.yeni(o); } return; }
      o.sure -= dt;
      const h = 520; o.im.x = kenar(o.im.x + ((G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0)) * h * dt, 0, VW); o.im.y = kenar(o.im.y + ((G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0)) * h * dt, 90, VH);
      let p = null; if (G.tik) p = G.tik; if (G.sec || G.at) p = o.im;
      if (o.sure <= 0) { o.can--; yanlis(); mesaj("⏰ Yelek yine kayıp", 1.4); if (o.can <= 0) return ol("3 gündür yelek yok. 'Hangi it çalıyor?'"); M.gizli.yeni(o); return; }
      if (!p) return;
      if (Math.hypot(p.x - o.h.x, p.y - o.h.y) < o.h.b * 0.7) {
        o.n++; SES.burger(); o.ara = 1.2; mesaj(`🦺 Yelek bulundu (${o.n}/5)`, 1.2);
        if (o.n === 2) anlat("Ertesi gün yine çalındı. İbo: 'Amınakoduğumun iti 3 gündür yeleğimi çalıyor.'"); if (o.n === 4) anlat("Hırsız yeleği turuncu şeylerin arasına saklıyor.");
        if (o.n >= 5) o.bitecek = true;
      } else { o.sure -= 2; yanlis(); soyle("Bu yelek değil", 0.8); }
    },
    ciz(s, o) {
      zemin("#44403c", "#292524");
      yuvarlak(60, 90, 840, 420, 16, "#57534e");
      for (const q of o.e) emoji(q.e, q.x, q.y, q.b, q.a);
      if (o.ara > 0) { ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(o.h.x, o.h.y, 34, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o.im.x, o.im.y, 18, 0, 7); ctx.moveTo(o.im.x - 26, o.im.y); ctx.lineTo(o.im.x + 26, o.im.y); ctx.moveTo(o.im.x, o.im.y - 26); ctx.lineTo(o.im.x, o.im.y + 26); ctx.stroke();
      bar(260, 525, 440, 12, o.sure / o.sureMax, o.sure < 4 ? "#ef4444" : "#facc15");
      yazi(`🦺 ${o.n}/5`, 850, 540, "900 20px sans-serif", "#fde68a"); kalpler(o.can, 3, 60, 540);
    },
    skor: (o) => `🦺 ${o.n}/5`,
    gorev: () => "🦺 turuncu yeleği bul ve dokun (ya da oklarla nişan al + Boşluk). Yanlış tık süre yer",
  };

  // =========================================================
  // 90) Sahte Şikayet: doğru kabloyu kes, ekran görüntüsünü sil
  // =========================================================
  M.bomba = {
    RENK: [["kırmızı", "#ef4444"], ["mavi", "#3b82f6"], ["sarı", "#eab308"], ["yeşil", "#22c55e"], ["beyaz", "#f8fafc"], ["siyah", "#111827"]],
    kur() { const o = { n: 0, can: 3, im: 0, t: 0 }; M.bomba.yeni(o); return o; },
    yeni(o) {
      const say = 3 + Math.min(3, Math.floor(o.n / 2)); o.k = Array.from({ length: say }, () => Math.floor(Math.random() * 6)); o.seri = Math.floor(Math.random() * 10); o.sure = Math.max(10, 18 - o.n); o.sureMax = o.sure; o.im = 0;
      o.cevap = M.bomba.kural(o);
    },
    // Kılavuz (ekranda yazılı):
    kural(o) {
      const k = o.k, n = k.length, say = (r) => k.filter((x) => x === r).length;
      if (n === 3) { if (!say(0)) return 1; if (k[n - 1] === 4) return n - 1; if (say(1) > 1) return k.lastIndexOf(1); return n - 1; }
      if (n === 4) { if (say(0) > 1 && o.seri % 2) return k.lastIndexOf(0); if (k[n - 1] === 2 && !say(0)) return 0; if (say(1) === 1) return 0; if (say(2) > 1) return n - 1; return 1; }
      if (n === 5) { if (k[n - 1] === 5 && o.seri % 2) return 3; if (say(0) === 1 && say(2) > 1) return 0; if (!say(5)) return 1; return 0; }
      if (say(2) === 0 && o.seri % 2) return 2; if (say(2) === 1 && say(4) > 1) return 3; if (!say(0)) return n - 1; return 3;
    },
    KILAVUZ: {
      3: ["Kırmızı yoksa 2. kabloyu kes.", "Son kablo beyazsa sonuncuyu kes.", "Birden çok mavi varsa son maviyi kes.", "Yoksa sonuncuyu kes."],
      4: ["Birden çok kırmızı var ve seri no tekse son kırmızıyı kes.", "Son kablo sarı ve kırmızı yoksa ilkini kes.", "Tam bir mavi varsa ilkini kes.", "Birden çok sarı varsa sonuncuyu kes.", "Yoksa 2.'yi kes."],
      5: ["Son kablo siyah ve seri no tekse 4.'yü kes.", "Bir kırmızı ve birden çok sarı varsa ilkini kes.", "Siyah yoksa 2.'yi kes.", "Yoksa ilkini kes."],
      6: ["Sarı yok ve seri no tekse 3.'yü kes.", "Bir sarı ve birden çok beyaz varsa 4.'yü kes.", "Kırmızı yoksa sonuncuyu kes.", "Yoksa 4.'yü kes."],
    },
    guncelle(s, o, dt) {
      s.konus = { x: 110, y: 300 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.bomba.yeni(o); } return; }
      o.sure -= dt;
      const n = o.k.length;
      if (G.tus.zipla && !o.b1) o.im = (o.im + n - 1) % n; if (G.tus.asagi && !o.b2) o.im = (o.im + 1) % n; o.b1 = G.tus.zipla; o.b2 = G.tus.asagi;
      let kes = null; if (G.sayi >= 1 && G.sayi <= n) kes = G.sayi - 1; if (G.sec || G.at) kes = o.im;
      if (G.tik) for (let i = 0; i < n; i++) if (Math.abs(G.tik.y - (150 + i * 52)) < 22 && G.tik.x > 300 && G.tik.x < 620) kes = i;
      if (o.sure <= 0) kes = -1;
      if (kes == null) return;
      o.ara = 1.4;
      if (kes === o.cevap) { o.n++; SES.burger(); mesaj(`✂️ Doğru kablo. Ekran görüntüsü silindi (${o.n}/6)`, 1.3); if (o.n === 2) anlat("Berkay gruptan çıktı: 'Adam değilsin sen aq.' İbo hemen geri ekledi."); if (o.n === 4) anlat("Berkay: 'Benim saf bir kalbim var, inanırım ben.' Son iki sahte görüntü."); if (o.n >= 6) o.bitecek = true; }
      else { o.can--; yanlis(); parcaPatla(460, 280, "#ef4444", 20); mesaj(kes < 0 ? "⏰ Süre bitti, görüntü gruba gitti" : `💥 Yanlış kablo. Doğrusu ${o.cevap + 1}. kabloydu`, 1.6); if (o.can <= 0) return ol("Sahte şikayet gruba düştü. Berkay gruptan çıktı"); }
    },
    ciz(s, o) {
      zemin("#1c1917", "#0c0a09");
      yuvarlak(290, 110, 340, 340, 20, "#57534e"); yazi(`SERİ NO: ${o.seri}`, 460, 432, "900 18px ui-monospace,monospace", "#fde68a");
      o.k.forEach((r, i) => { const y = 150 + i * 52; ctx.strokeStyle = M.bomba.RENK[r][1]; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(320, y); ctx.bezierCurveTo(400, y - 20, 520, y + 20, 600, y); ctx.stroke(); yazi(String(i + 1), 305, y + 6, "900 16px sans-serif"); if (i === o.im) { ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2; ctx.strokeRect(312, y - 22, 296, 44); } });
      yazi(`⏱ ${Math.max(0, o.sure).toFixed(1)}`, 460, 485, "900 22px ui-monospace,monospace", o.sure < 4 ? "#f87171" : "#86efac");
      yuvarlak(650, 110, 290, 340, 14, "#fef3c7"); yazi(`KILAVUZ · ${o.k.length} kablo`, 795, 140, "900 16px sans-serif", "#78350f");
      let y = 170; for (const [i, l] of M.bomba.KILAVUZ[o.k.length].entries()) { ctx.font = "700 14px sans-serif"; const sat = A.satirSar(`${i + 1}. ${l}`, 260); sat.forEach((t) => { yazi(t, 665, y, "700 14px sans-serif", "#451a03", "left"); y += 19; }); y += 8; }
      yazi("Kurallar yukarıdan aşağı, ilk uyan geçerli", 795, 440, "700 12px sans-serif", "#92400e");
      yazi(`${o.n}/6`, 160, 150, "900 26px sans-serif", "#fde68a"); kalpler(o.can, 3, 100, 190, "📱", "💥");
      berkayCiz(150, 520, 120);
    },
    skor: (o) => `✂️ ${o.n}/6`,
    gorev: () => "Kılavuzu oku, doğru kabloyu kes: 1-6, ⬆ ⬇ + Boşluk ya da kabloya dokun",
  };

  return M;
});
