// macera-mini3c.js — Berkay: The Game, 71-80. bölümlerin oyunları (bulmaca ağırlıklı).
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
  const iyi = () => bip(520, 700, 0.05, "triangle", 0.05);
  const M = {};

  // =========================================================
  // 71) Tır Boşaltma: kolileri üst üste diz
  // =========================================================
  M.stacker = {
    kur() { const o = { kule: [{ x: 380, w: 200 }], k: null, can: 3, t: 0, dus: null, kirp: [] }; M.stacker.yeni(o); return o; },
    yeni(o) { const ust = o.kule[o.kule.length - 1]; o.k = { x: 100, w: ust.w, yon: 1, hiz: 230 + o.kule.length * 18 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 120, y: 300 };
      o.t += dt;
      for (const p of o.kirp) { p.vy += 900 * dt; p.y += p.vy * dt; }
      o.kirp = o.kirp.filter((p) => p.y < VH + 60);
      if (o.dus) { o.dus.y += 1100 * dt; if (o.dus.y >= o.dus.hedefY) { M.stacker.koy(o); } return; }
      const k = o.k; k.x += k.yon * k.hiz * dt; if (k.x + k.w > 860) { k.x = 860 - k.w; k.yon = -1; } if (k.x < 100) { k.x = 100; k.yon = 1; }
      if (onay() || G.tik) { const n = o.kule.length; o.dus = { x: k.x, w: k.w, y: 110, hedefY: M.stacker.y(o, n) }; }
    },
    y(o, i) { const ust = Math.max(0, o.kule.length - 8); return 500 - (i - ust) * 42; },
    koy(o) {
      const d = o.dus, ust = o.kule[o.kule.length - 1]; o.dus = null;
      const sol = Math.max(d.x, ust.x), sag = Math.min(d.x + d.w, ust.x + ust.w);
      if (sag - sol <= 6) { o.can--; yanlis(); o.kirp.push({ x: d.x, w: d.w, y: M.stacker.y(o, o.kule.length), vy: 0 }); soyle("Koli düştü aq", 1.2); if (o.can <= 0) return ol("Koliler devrildi. Kurban: 'Kölem nasıl, beğendin mi?'"); M.stacker.yeni(o); return; }
      if (Math.abs(d.x - ust.x) < 6) { o.kule.push({ x: ust.x, w: ust.w }); SES.burger(); mesaj("👌 Tam oturdu", 0.8); }
      else { o.kule.push({ x: sol, w: sag - sol }); SES.vurus(); const kx = d.x < sol ? d.x : sag, kw = d.w - (sag - sol); o.kirp.push({ x: kx, w: kw, y: M.stacker.y(o, o.kule.length - 1), vy: 0 }); }
      const h = o.kule.length - 1;
      if (h === 6) anlat("Kurban kenarda video çekiyor: 'İzliyoz biz, yevmiyeciyiz.'");
      if (h === 12) anlat("Tır neredeyse boş. Koliler daralıyor.");
      if (h >= 18) { mesaj("🚛 Tır boşaldı. Yevmiye hak edildi", 2.2); return bitir(); }
      M.stacker.yeni(o);
    },
    ciz(s, o) {
      zemin("#1f2937", "#374151");
      ctx.fillStyle = "#4b5563"; ctx.fillRect(0, 521, VW, 40);
      const ust = Math.max(0, o.kule.length - 8);
      o.kule.forEach((b, i) => { if (i < ust) return; const y = M.stacker.y(o, i); yuvarlak(b.x, y, b.w, 40, 4, i ? "#b45309" : "#57534e"); if (b.w > 40) emoji("📦", b.x + b.w / 2, y + 20, 26); });
      for (const p of o.kirp) yuvarlak(p.x, p.y, p.w, 40, 4, "#92400e");
      if (o.dus) yuvarlak(o.dus.x, o.dus.y, o.dus.w, 40, 4, "#d97706");
      else { ctx.strokeStyle = "#9ca3af"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.k.x + o.k.w / 2, 70); ctx.lineTo(o.k.x + o.k.w / 2, 110); ctx.stroke(); yuvarlak(o.k.x, 110, o.k.w, 40, 4, "#d97706"); }
      yazi(`Kat ${o.kule.length - 1}/18`, 880, 140, "900 24px sans-serif", "#fde68a");
      kalpler(o.can, 3, 60, 110, "📦", "💥");
      emoji("📹", 900, 470, 44);
    },
    skor: (o) => `📦 ${o.kule.length - 1}/18`,
    gorev: () => "Koliyi tam üstüne bırak: Boşluk / Z / dokun. Taşan kısım kesilir",
  };

  // =========================================================
  // 72) Dolabım Döndü: stajyer dolabına sığdır (tetris)
  // =========================================================
  M.tetris = {
    C: 9, R: 15, X0: 330, Y0: 40, K: 33,
    P: [
      [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]],
    ],
    RENK: ["#38bdf8", "#facc15", "#a855f7", "#ef4444", "#22c55e", "#3b82f6", "#f97316"],
    EMO: ["📁", "🗂️", "📎", "🧻", "📋", "📂", "🖇️"],
    kur() { const m = M.tetris, o = { g: Array(m.C * m.R).fill(-1), satir: 0, t: 0, dus: 0, siradaki: Math.floor(Math.random() * 7) }; M.tetris.yeni(o); return o; },
    yeni(o) { const t = o.siradaki; o.siradaki = Math.floor(Math.random() * 7); o.p = { t, b: M.tetris.P[t].map((x) => x.slice()), x: 3, y: 0 }; if (!M.tetris.uyar(o, o.p.b, o.p.x, o.p.y)) o.bitti = true; },
    uyar(o, b, x, y) { const m = M.tetris; return b.every(([a, c]) => { const X = a + x, Y = c + y; return X >= 0 && X < m.C && Y < m.R && (Y < 0 || o.g[Y * m.C + X] < 0); }); },
    don(b) { const r = b.map(([x, y]) => [-y, x]); const mx = Math.min(...r.map((p) => p[0])), my = Math.min(...r.map((p) => p[1])); return r.map(([x, y]) => [x - mx, y - my]); },
    sabitle(o) {
      const m = M.tetris; for (const [a, c] of o.p.b) { const Y = c + o.p.y; if (Y < 0) { o.bitti = true; return; } o.g[Y * m.C + a + o.p.x] = o.p.t; }
      let sil = 0;
      for (let y = m.R - 1; y >= 0; y--) { let dolu = true; for (let x = 0; x < m.C; x++) if (o.g[y * m.C + x] < 0) dolu = false; if (dolu) { o.g.splice(y * m.C, m.C); o.g.unshift(...Array(m.C).fill(-1)); sil++; y++; } }
      if (sil) { o.satir += sil; SES.burger(); parcaPatla(480, 300, "#fde68a", 12); if (o.satir >= 4 && o.satir - sil < 4) anlat("Biri dolaba bant attı. Biri de dosya. Hızlanıyor."); if (o.satir >= 7 && o.satir - sil < 7) anlat("'Dolabım orospuya döndü.' Son birkaç satır."); }
      else SES.vurus();
      M.tetris.yeni(o);
    },
    guncelle(s, o, dt) {
      const m = M.tetris; s.konus = { x: 160, y: 300 };
      if (o.bitti) return ol("Dolap taştı, dosyalar yere döküldü");
      o.t += dt;
      let dx = 0, don = false, sert = false;
      if (G.sol) dx = -1; if (G.sag) dx = 1; if (G.zipla || G.sec) don = true; if (G.at) sert = true;
      if (G.tik) { if (G.tik.y > 470) sert = true; else if (G.tik.x < m.X0) dx = -1; else if (G.tik.x > m.X0 + m.C * m.K) dx = 1; else don = true; }
      if (dx && M.tetris.uyar(o, o.p.b, o.p.x + dx, o.p.y)) o.p.x += dx;
      if (don) { const b = M.tetris.don(o.p.b); for (const k of [0, -1, 1, -2]) if (M.tetris.uyar(o, b, o.p.x + k, o.p.y)) { o.p.b = b; o.p.x += k; break; } }
      if (sert) { while (M.tetris.uyar(o, o.p.b, o.p.x, o.p.y + 1)) o.p.y++; M.tetris.sabitle(o); }
      else {
        o.dus += dt * (G.tus.asagi ? 14 : 1.6 + o.satir * 0.18);
        if (o.dus >= 1) { o.dus = 0; if (M.tetris.uyar(o, o.p.b, o.p.x, o.p.y + 1)) o.p.y++; else M.tetris.sabitle(o); }
      }
      if (o.satir >= 10) { mesaj("🗄️ Dolap düzenlendi. Stajyer kazandı", 2.2); return bitir(); }
    },
    ciz(s, o) {
      const m = M.tetris;
      zemin("#3f3f46", "#27272a");
      yuvarlak(m.X0 - 12, m.Y0 - 12, m.C * m.K + 24, m.R * m.K + 24, 10, "#a1a1aa"); ctx.fillStyle = "#18181b"; ctx.fillRect(m.X0, m.Y0, m.C * m.K, m.R * m.K);
      const kare = (x, y, t, a = 1) => { ctx.globalAlpha = a; yuvarlak(m.X0 + x * m.K + 1, m.Y0 + y * m.K + 1, m.K - 2, m.K - 2, 5, m.RENK[t]); ctx.globalAlpha = 1; };
      for (let i = 0; i < m.C * m.R; i++) if (o.g[i] >= 0) kare(i % m.C, Math.floor(i / m.C), o.g[i]);
      if (o.p) { let gy = o.p.y; while (M.tetris.uyar(o, o.p.b, o.p.x, gy + 1)) gy++; for (const [a, c] of o.p.b) kare(a + o.p.x, c + gy, o.p.t, 0.25); for (const [a, c] of o.p.b) if (c + o.p.y >= 0) kare(a + o.p.x, c + o.p.y, o.p.t); }
      yazi("Sıradaki", 760, 120, "800 16px sans-serif"); for (const [a, c] of M.tetris.P[o.siradaki]) yuvarlak(720 + a * 22, 140 + c * 22, 20, 20, 4, m.RENK[o.siradaki]);
      emoji(m.EMO[o.siradaki], 760, 220, 34);
      yazi(`Satır ${o.satir}/10`, 760, 300, "900 24px sans-serif", "#fde68a");
      yazi("🚪 STAJYER DOLABI", m.X0 + m.C * m.K / 2, 30, "800 14px sans-serif", "#d4d4d8");
      berkayCiz(160, 500, 130);
    },
    skor: (o) => `🗄️ ${o.satir}/10`,
    gorev: () => "← → kaydır, ⬆ / Boşluk döndür, ⬇ hızlandır, Z bırak. Dokunma: kenarlar kaydır, orta döndür, alt bırak",
  };

  // =========================================================
  // 73) Popeyes: üçlü eşleştir, patates topla
  // =========================================================
  M.match3 = {
    N: 7, X0: 255, Y0: 75, K: 64, T: ["🍟", "🍗", "🥤", "🍔", "🌶️", "🧀"],
    kur() { const o = { g: [], sec: null, imlec: [3, 3], hamle: 30, patates: 0, anim: 0, t: 0 }; do { o.g = Array.from({ length: 49 }, () => Math.floor(Math.random() * 6)); } while (M.match3.bul(o.g).size); return o; },
    bul(g) {
      const N = M.match3.N, s = new Set();
      for (let y = 0; y < N; y++) for (let x = 0; x < N - 2; x++) { const t = g[y * N + x]; if (t >= 0 && t === g[y * N + x + 1] && t === g[y * N + x + 2]) s.add(y * N + x).add(y * N + x + 1).add(y * N + x + 2); }
      for (let x = 0; x < N; x++) for (let y = 0; y < N - 2; y++) { const t = g[y * N + x]; if (t >= 0 && t === g[(y + 1) * N + x] && t === g[(y + 2) * N + x]) s.add(y * N + x).add((y + 1) * N + x).add((y + 2) * N + x); }
      return s;
    },
    coz(o) {
      const N = M.match3.N; let tur = 0;
      for (;;) {
        const s = M.match3.bul(o.g); if (!s.size) break; tur++;
        for (const i of s) { if (o.g[i] === 0) o.patates++; o.g[i] = -1; }
        for (let x = 0; x < N; x++) { const sut = []; for (let y = N - 1; y >= 0; y--) if (o.g[y * N + x] >= 0) sut.push(o.g[y * N + x]); for (let y = N - 1, k = 0; y >= 0; y--, k++) o.g[y * N + x] = k < sut.length ? sut[k] : Math.floor(Math.random() * 6); }
      }
      return tur;
    },
    takas(o, a, b) {
      [o.g[a], o.g[b]] = [o.g[b], o.g[a]];
      if (!M.match3.bul(o.g).size) { [o.g[a], o.g[b]] = [o.g[b], o.g[a]]; yanlis(); return; }
      o.hamle--; const once = o.patates, tur = M.match3.coz(o); SES.burger(); if (tur > 1) mesaj(`🔥 ${tur}x kombo`, 0.9);
      if (o.patates >= 12 && once < 12) anlat("'Obez gibi yiyioz ama fizik hâlâ sağlam' mentalitesi.");
      if (o.patates >= 14 && once < 14) anlat("Mete'nin mekanında da bedava pide var. Az kaldı.");
    },
    guncelle(s, o, dt) {
      const m = M.match3, N = m.N; s.konus = { x: 130, y: 300 };
      if (o.patates >= 20) { mesaj("🍟 20 patates! Popeyes kasası boşaldı", 2.2); return bitir(); }
      if (o.hamle <= 0) return ol("Hamle bitti, patates yetmedi");
      const y = G.yon();
      if (y) {
        if (o.sec != null) { const sx = o.sec % N + y[0], sy = Math.floor(o.sec / N) + y[1]; if (sx >= 0 && sx < N && sy >= 0 && sy < N) M.match3.takas(o, o.sec, sy * N + sx); o.sec = null; }
        else { o.imlec[0] = kenar(o.imlec[0] + y[0], 0, N - 1); o.imlec[1] = kenar(o.imlec[1] + y[1], 0, N - 1); }
      }
      if (G.sec || G.at) { const i = o.imlec[1] * N + o.imlec[0]; o.sec = o.sec === i ? null : i; iyi(); }
      if (G.tik) {
        const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K);
        if (cx >= 0 && cx < N && cy >= 0 && cy < N) {
          const i = cy * N + cx; o.imlec = [cx, cy];
          if (o.sec == null) o.sec = i;
          else { const ax = o.sec % N, ay = Math.floor(o.sec / N); if (Math.abs(ax - cx) + Math.abs(ay - cy) === 1) { M.match3.takas(o, o.sec, i); o.sec = null; } else o.sec = i; }
        }
      }
    },
    ciz(s, o) {
      const m = M.match3, N = m.N;
      zemin("#9a3412", "#7c2d12");
      yuvarlak(m.X0 - 10, m.Y0 - 10, N * m.K + 20, N * m.K + 20, 16, "#fff7ed");
      for (let i = 0; i < N * N; i++) {
        const x = m.X0 + (i % N) * m.K, y = m.Y0 + Math.floor(i / N) * m.K;
        if (i === o.sec) yuvarlak(x + 2, y + 2, m.K - 4, m.K - 4, 10, "#fde68a");
        if (o.g[i] >= 0) emoji(m.T[o.g[i]], x + m.K / 2, y + m.K / 2, 42);
        if (o.imlec[0] === i % N && o.imlec[1] === Math.floor(i / N)) { ctx.strokeStyle = "#ea580c"; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, m.K - 6, m.K - 6); }
      }
      yazi(`🍟 ${o.patates}/20`, 820, 150, "900 30px sans-serif", "#fed7aa");
      yazi(`Hamle: ${o.hamle}`, 820, 200, "800 22px sans-serif");
      bar(740, 220, 160, 12, o.patates / 20, "#facc15");
      berkayCiz(130, 520, 130);
    },
    skor: (o) => `🍟 ${o.patates}/20`,
    gorev: () => "Yan yana iki yiyeceği değiştir, 3'lü yap. Dokun-dokun ya da Boşluk + ok",
  };

  // =========================================================
  // 74) Mez2 Bölümü: kolileri raflara it (sokoban)
  // =========================================================
  M.sokoban = {
    HARITA: [
      ["#######", "#     #", "# $$  #", "#  @  #", "# ..  #", "#######"],
      ["########", "#.  #  #", "#  $   #", "## #$# #", "#.   @ #", "########"],
      ["########", "#  .   #", "# $$$  #", "#  @#  #", "# .  . #", "########"],
    ],
    K: 60,
    kur() { const o = { lv: 0, gecmis: [], t: 0 }; M.sokoban.yukle(o); return o; },
    yukle(o) {
      const h = M.sokoban.HARITA[o.lv]; o.duvar = new Set(); o.hedef = new Set(); o.kutu = new Set(); o.R = h.length; o.C = h[0].length;
      h.forEach((r, y) => [...r].forEach((c, x) => { const k = x + "," + y; if (c === "#") o.duvar.add(k); if (c === "." || c === "*" || c === "+") o.hedef.add(k); if (c === "$" || c === "*") o.kutu.add(k); if (c === "@" || c === "+") o.p = [x, y]; }));
      o.gecmis = []; o.adim = 0;
    },
    BUTON: { x: 760, y: 440, w: 170, h: 50 }, GERI: { x: 760, y: 380, w: 170, h: 50 },
    guncelle(s, o, dt) {
      s.konus = { x: 120, y: 300 };
      if (icinde(G.tik, M.sokoban.BUTON)) { M.sokoban.yukle(o); return; }
      if (G.at || icinde(G.tik, M.sokoban.GERI)) { const g = o.gecmis.pop(); if (g) { o.p = g.p; o.kutu = new Set(g.kutu); o.adim--; } return; }
      let d = G.yon();
      if (!d && G.tik) { const K = M.sokoban.K, x0 = 480 - o.C * K / 2 - 40, y0 = 290 - o.R * K / 2; const cx = Math.floor((G.tik.x - x0) / K), cy = Math.floor((G.tik.y - y0) / K); const dx = cx - o.p[0], dy = cy - o.p[1]; if (Math.abs(dx) + Math.abs(dy) === 1) d = [dx, dy]; }
      if (!d) return;
      const nx = o.p[0] + d[0], ny = o.p[1] + d[1], k = nx + "," + ny;
      if (o.duvar.has(k)) return;
      if (o.kutu.has(k)) { const k2 = nx + d[0] + "," + (ny + d[1]); if (o.duvar.has(k2) || o.kutu.has(k2)) return; o.gecmis.push({ p: o.p.slice(), kutu: [...o.kutu] }); o.kutu.delete(k); o.kutu.add(k2); SES.vurus(); }
      else o.gecmis.push({ p: o.p.slice(), kutu: [...o.kutu] });
      o.p = [nx, ny]; o.adim++;
      if ([...o.kutu].every((x) => o.hedef.has(x))) {
        o.lv++; SES.burger();
        if (o.lv >= M.sokoban.HARITA.length) { mesaj("📚 Bütün koliler rafta. 2K beleş", 2.2); return bitir(); }
        mesaj(`✅ Raf ${o.lv}/3 tamam`, 1.4); if (o.lv === 1) anlat("Kurban: '2K beleş, boklu peçete taşımaktan rahat.'"); if (o.lv === 2) anlat("Son raf. Yazıcıdan çıkart, telefondan bak."); M.sokoban.yukle(o);
      }
    },
    ciz(s, o) {
      const K = M.sokoban.K, x0 = 480 - o.C * K / 2 - 40, y0 = 290 - o.R * K / 2;
      zemin("#e2e8f0", "#cbd5e1");
      for (let y = 0; y < o.R; y++) for (let x = 0; x < o.C; x++) {
        const k = x + "," + y, X = x0 + x * K, Y = y0 + y * K;
        if (o.duvar.has(k)) { yuvarlak(X, Y, K, K, 4, "#475569"); continue; }
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(X, Y, K, K);
        if (o.hedef.has(k)) { yuvarlak(X + 8, Y + 8, K - 16, K - 16, 8, "rgba(34,197,94,.35)"); emoji("🗄️", X + K / 2, Y + K / 2, 24); }
        if (o.kutu.has(k)) emoji(o.hedef.has(k) ? "✅" : "📦", X + K / 2, Y + K / 2, 46);
      }
      berkayCiz(x0 + o.p[0] * K + K / 2, y0 + o.p[1] * K + K - 2, K * 0.95);
      yazi(`Raf ${o.lv + 1}/3 · ${o.adim} adım`, 845, 150, "900 22px sans-serif", "#1e293b");
      dugmeCiz(M.sokoban.GERI, "↩ Geri al (Z)", "#64748b"); dugmeCiz(M.sokoban.BUTON, "🔄 Baştan", "#b91c1c");
    },
    skor: (o) => `📚 ${o.lv}/3`,
    gorev: () => "Ok tuşları / yan kareye dokun: kolileri yeşil raflara it. Z geri al",
  };

  // =========================================================
  // 75) 1000 Mbps: kabloları döndür, modemi PC'ye bağla
  // =========================================================
  M.kablo = {
    C: 7, R: 5, K: 72,
    // parça: bağlantı bitleri  1=üst 2=sağ 4=alt 8=sol
    kur() { const o = { n: 0, t: 0, imlec: [0, 0], hamle: 0, can: 3 }; M.kablo.yeni(o); return o; },
    yeni(o) {
      const { C, R } = M.kablo; o.sy = Math.floor(Math.random() * R); o.ey = Math.floor(Math.random() * R);
      // rastgele yol (DFS) soldan sağa
      let yol = null;
      for (let d = 0; d < 300 && !yol; d++) {
        const z = new Set(), y = [[0, o.sy]]; z.add("0," + o.sy); let p = [0, o.sy];
        for (let i = 0; i < 60; i++) {
          if (p[0] === C - 1 && p[1] === o.ey) { yol = y; break; }
          const ad = karistir([[1, 0], [1, 0], [0, 1], [0, -1], [-1, 0]]).filter(([a, b]) => { const x = p[0] + a, yy = p[1] + b; return x >= 0 && x < C && yy >= 0 && yy < R && !z.has(x + "," + yy); });
          if (!ad.length) break; p = [p[0] + ad[0][0], p[1] + ad[0][1]]; z.add(p.join()); y.push(p.slice());
        }
      }
      o.g = Array(C * R).fill(0);
      const bit = (a, b) => (b[0] > a[0] ? 2 : b[0] < a[0] ? 8 : b[1] > a[1] ? 4 : 1);
      yol.forEach((p, i) => { let v = 0; if (i === 0) v |= 8; else v |= bit(p, yol[i - 1]); if (i === yol.length - 1) v |= 2; else v |= bit(p, yol[i + 1]); o.g[p[1] * C + p[0]] = v; });
      for (let i = 0; i < C * R; i++) if (!o.g[i]) o.g[i] = rastgele([5, 10, 3, 6, 12, 9, 7, 11]);
      o.cozum = o.g.slice();
      for (let i = 0; i < C * R; i++) { const r = Math.floor(Math.random() * 4); for (let k = 0; k < r; k++) o.g[i] = M.kablo.dondur(o.g[i]); }
      let gerek = 0;
      for (const [x, y] of yol) { const i = y * C + x; let v = o.g[i], k = 0; while (v !== o.cozum[i] && k < 4) { v = M.kablo.dondur(v); k++; } gerek += k; }
      o.hamle = 0; o.limit = gerek + 14;
    },
    dondur: (v) => ((v << 1) | (v >> 3)) & 15,
    bagli(o) {
      const { C, R } = M.kablo, z = new Set(), yigin = [[0, o.sy]];
      if (!(o.g[o.sy * C] & 8)) return z;
      while (yigin.length) {
        const [x, y] = yigin.pop(), k = y * C + x; if (z.has(k)) continue; z.add(k); const v = o.g[k];
        for (const [b, dx, dy, karsi] of [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]]) { if (!(v & b)) continue; const X = x + dx, Y = y + dy; if (X < 0 || X >= C || Y < 0 || Y >= R) continue; if (o.g[Y * C + X] & karsi) yigin.push([X, Y]); }
      }
      return z;
    },
    guncelle(s, o, dt) {
      const { C, R, K } = M.kablo, x0 = 480 - C * K / 2, y0 = 290 - R * K / 2; s.konus = { x: 90, y: 260 };
      o.t += dt;
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.kablo.yeni(o); } return; }
      const y = G.yon(); if (y) { o.imlec[0] = kenar(o.imlec[0] + y[0], 0, C - 1); o.imlec[1] = kenar(o.imlec[1] + y[1], 0, R - 1); }
      let i = null;
      if (G.sec || G.at) i = o.imlec[1] * C + o.imlec[0];
      if (G.tik) { const cx = Math.floor((G.tik.x - x0) / K), cy = Math.floor((G.tik.y - y0) / K); if (cx >= 0 && cx < C && cy >= 0 && cy < R) { i = cy * C + cx; o.imlec = [cx, cy]; } }
      if (i == null) return;
      o.g[i] = M.kablo.dondur(o.g[i]); o.hamle++; bip(400, 500, 0.03, "square", 0.03);
      const z = M.kablo.bagli(o);
      if (z.has(o.ey * C + C - 1) && (o.g[o.ey * C + C - 1] & 2)) {
        o.n++; SES.burger(); o.ara = 1.3;
        mesaj(o.n === 1 ? "🌐 Bağlandı: PUBG 10 dakikada indi" : o.n === 2 ? "🌐 1000 Mbps, tanrısal" : "🎮 116 GB GTA 5, 40 dakikada indi", 1.6);
        if (o.n === 1) anlat("İbo hız testini gruba attı. Kablo daha uzun olacak."); if (o.n >= 3) o.bitecek = true;
      } else if (o.hamle >= o.limit) { o.can--; yanlis(); mesaj("📶 Bağlantı koptu, Wi-Fi'ye döndü", 1.4); if (o.can <= 0) return ol("İndirme 0 KB/s'de kaldı"); M.kablo.yeni(o); }
    },
    ciz(s, o) {
      const { C, R, K } = M.kablo, x0 = 480 - C * K / 2, y0 = 290 - R * K / 2;
      zemin("#0f172a", "#111827");
      const z = M.kablo.bagli(o);
      for (let i = 0; i < C * R; i++) {
        const x = x0 + (i % C) * K, y = y0 + Math.floor(i / C) * K, v = o.g[i], c = x + K / 2, d = y + K / 2;
        yuvarlak(x + 2, y + 2, K - 4, K - 4, 8, "#1e293b");
        ctx.strokeStyle = z.has(i) ? "#22d3ee" : "#64748b"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath();
        if (v & 1) { ctx.moveTo(c, d); ctx.lineTo(c, y); } if (v & 2) { ctx.moveTo(c, d); ctx.lineTo(x + K, d); } if (v & 4) { ctx.moveTo(c, d); ctx.lineTo(c, y + K); } if (v & 8) { ctx.moveTo(c, d); ctx.lineTo(x, d); }
        ctx.stroke();
        if (o.imlec[0] === i % C && o.imlec[1] === Math.floor(i / C)) { ctx.strokeStyle = "#f97316"; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, K - 6, K - 6); }
      }
      emoji("📡", x0 - 40, y0 + o.sy * K + K / 2, 46); emoji("🖥️", x0 + C * K + 40, y0 + o.ey * K + K / 2, 50);
      yazi(`${o.n}/3 bağlantı · hamle ${o.hamle}/${o.limit}`, 480, 500, "800 18px sans-serif", "#a5f3fc");
      kalpler(o.can, 3, 790, 110, "📶", "❌");
    },
    skor: (o) => `🌐 ${o.n}/3`,
    gorev: () => "Kabloya dokun (ya da ok + Boşluk) ve döndür. Modemden PC'ye mavi hat çek",
  };

  // =========================================================
  // 76) Labanzubu: 5 harfli kelimeyi bul
  // =========================================================
  const HARF = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
  let harfKuyruk = [], wordleAcik = 0;
  addEventListener("keydown", (e) => {
    if (performance.now() - wordleAcik > 300) return;
    if (e.key === "Backspace") { harfKuyruk.push("⌫"); e.preventDefault(); return; }
    const h = (e.key || "").toLocaleUpperCase("tr-TR");
    if (h.length === 1 && HARF.includes(h)) harfKuyruk.push(h);
  });
  M.wordle = {
    KELIME: ["KERPE", "BORSA", "KÖFTE", "AYRAN", "SALON", "TARLA", "MOTOR", "KUPON", "DÜRÜM", "BİLET", "PİLAV", "ÇORBA", "CEKET", "KASKO", "TEKEL", "BAYIR", "YAZAR", "KUZEN", "SERUM", "KOLAY"],
    KLAVYE: ["ERTYUIOPĞÜ".split(""), "ASDFGHJKLŞİ".split(""), ["⏎", ..."ZCVBNMÖÇ".split(""), "⌫"]],
    TUS(r, i) { const n = M.wordle.KLAVYE[r].length, w = 52; return { x: 480 - (n * w) / 2 + i * w, y: 395 + r * 54, w: w - 4, h: 48 }; },
    kur() { const o = { n: 0, can: 3, t: 0 }; harfKuyruk = []; M.wordle.yeni(o); return o; },
    yeni(o) { o.k = rastgele(M.wordle.KELIME.filter((k) => k !== o.k)); o.tah = []; o.yaz = ""; o.renk = {}; o.ara = 0; },
    bak(k, t) { const s = Array(5).fill(0), kal = {}; for (let i = 0; i < 5; i++) { if (t[i] === k[i]) s[i] = 2; else kal[k[i]] = (kal[k[i]] || 0) + 1; } for (let i = 0; i < 5; i++) if (!s[i] && kal[t[i]]) { s[i] = 1; kal[t[i]]--; } return s; },
    guncelle(s, o, dt) {
      s.konus = { x: 110, y: 260 }; wordleAcik = performance.now();
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.wordle.yeni(o); } harfKuyruk = []; return; }
      const gir = harfKuyruk.splice(0);
      if (G.tik) M.wordle.KLAVYE.forEach((r, ri) => r.forEach((h, i) => { if (icinde(G.tik, M.wordle.TUS(ri, i))) gir.push(h); }));
      if (G.sec) gir.push("⏎");
      for (const h of gir) {
        if (h === "⌫") o.yaz = o.yaz.slice(0, -1);
        else if (h === "⏎") {
          if (o.yaz.length < 5) { soyle("5 harf lazım", 1); continue; }
          const sk = M.wordle.bak(o.k, o.yaz); o.tah.push({ k: o.yaz, s: sk });
          [...o.yaz].forEach((c, i) => { o.renk[c] = Math.max(o.renk[c] ?? -1, sk[i]); });
          if (o.yaz === o.k) { o.n++; SES.burger(); o.ara = 1.8; mesaj(`✅ ${o.k}!`, 1.6); if (o.n === 1) anlat("Kurban'ın cevabı yine aynı: 'Lababazubu.' Bu bir akım: Kubizm."); if (o.n >= 3) o.bitecek = true; }
          else if (o.tah.length >= 6) { o.can--; yanlis(); o.ara = 2.2; mesaj(`Kelime ${o.k} idi`, 2); if (o.can <= 0) return ol("Kubizm kazandı: 'Labanzubu'"); }
          else bip(300, 260, 0.06);
          o.yaz = "";
        } else if (o.yaz.length < 5) o.yaz += h;
      }
    },
    ciz(s, o) {
      zemin("#1e1b4b", "#312e81");
      const RENK = ["#3f3f46", "#ca8a04", "#16a34a"];
      for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) {
        const x = 340 + i * 58, y = 94 + r * 49, t = o.tah[r]; const h = t ? t.k[i] : r === o.tah.length ? o.yaz[i] || "" : "";
        yuvarlak(x, y, 52, 44, 8, t ? RENK[t.s[i]] : "rgba(255,255,255,.08)");
        if (h) yazi(h, x + 26, y + 32, "900 26px sans-serif");
      }
      M.wordle.KLAVYE.forEach((r, ri) => r.forEach((h, i) => { const b = M.wordle.TUS(ri, i), d = o.renk[h]; dugmeCiz(b, h, d == null ? "#4b5563" : RENK[d] === "#3f3f46" ? "#18181b" : RENK[d], false, "800 18px sans-serif"); }));
      yazi(`${o.n}/3`, 840, 140, "900 28px sans-serif", "#c7d2fe"); kalpler(o.can, 3, 790, 180);
      berkayCiz(150, 380, 110);
    },
    skor: (o) => `🔤 ${o.n}/3`,
    gorev: () => "Klavyeden yaz (ya da ekrandaki tuşlara dokun), Enter ile dene. Yeşil doğru yer, sarı başka yer",
  };

  // =========================================================
  // 77) Çatlak Ekran: telefon ekranını kaydırarak birleştir
  // =========================================================
  M.yapboz = {
    kur() { const o = { n: 0, t: 0 }; M.yapboz.yeni(o); return o; },
    yeni(o) {
      o.N = o.n < 2 ? 3 : 4; const N = o.N; o.g = Array.from({ length: N * N }, (_, i) => (i + 1) % (N * N)); o.bos = N * N - 1;
      let onceki = -1; for (let i = 0; i < (o.n === 0 ? 25 : o.n === 1 ? 60 : 50); i++) { const ad = M.yapboz.komsu(o, o.bos).filter((k) => k !== onceki); const k = rastgele(ad); onceki = o.bos; M.yapboz.kay(o, k); }
      o.hamle = 0;
    },
    komsu(o, i) { const N = o.N, x = i % N, y = Math.floor(i / N), l = []; if (x > 0) l.push(i - 1); if (x < N - 1) l.push(i + 1); if (y > 0) l.push(i - N); if (y < N - 1) l.push(i + N); return l; },
    kay(o, k) { o.g[o.bos] = o.g[k]; o.g[k] = 0; o.bos = k; },
    guncelle(s, o, dt) {
      const N = o.N, K = 360 / N, x0 = 300, y0 = 110; s.konus = { x: 130, y: 300 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.yapboz.yeni(o); } return; }
      let k = null; const d = G.yon();
      if (d) { const bx = o.bos % N, by = Math.floor(o.bos / N), tx = bx - d[0], ty = by - d[1]; if (tx >= 0 && tx < N && ty >= 0 && ty < N) k = ty * N + tx; }
      if (G.tik) { const cx = Math.floor((G.tik.x - x0) / K), cy = Math.floor((G.tik.y - y0) / K); if (cx >= 0 && cx < N && cy >= 0 && cy < N && M.yapboz.komsu(o, o.bos).includes(cy * N + cx)) k = cy * N + cx; }
      if (k == null) return;
      M.yapboz.kay(o, k); o.hamle++; bip(450, 520, 0.03, "triangle", 0.04);
      if (o.g.every((v, i) => v === (i + 1) % (N * N))) {
        o.n++; SES.burger(); o.ara = 1.6; mesaj(`📱 Ekran ${o.n}/3 birleşti`, 1.4);
        if (o.n === 1) anlat("Burger King'in tespiti: 'Kubi'nin telefonu çatlak mesela.'"); if (o.n === 2) anlat("Ekran 16 parçaya bölündü. Kurban yeni telefon almayacak."); if (o.n >= 3) o.bitecek = true;
      }
    },
    ciz(s, o) {
      const N = o.N, K = 360 / N, x0 = 300, y0 = 110;
      zemin("#0f172a", "#1e293b");
      yuvarlak(x0 - 24, y0 - 50, 408, 470, 40, "#020617");
      const RENK = ["#f43f5e", "#f97316", "#facc15", "#84cc16", "#22c55e", "#14b8a6", "#0ea5e9", "#6366f1", "#a855f7", "#ec4899", "#ef4444", "#eab308", "#10b981", "#3b82f6", "#8b5cf6"];
      for (let i = 0; i < N * N; i++) {
        const v = o.g[i]; if (!v) continue; const x = x0 + (i % N) * K, y = y0 + Math.floor(i / N) * K, h = v - 1;
        yuvarlak(x + 2, y + 2, K - 4, K - 4, 8, RENK[h % RENK.length]);
        yazi(String(v), x + K / 2, y + K / 2 + 12, `900 ${N === 3 ? 40 : 30}px sans-serif`);
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 6, y + ((h * 37) % K)); ctx.lineTo(x + K - 6, y + ((h * 53) % K)); ctx.stroke();
      }
      yazi(`Hamle ${o.hamle}`, 820, 160, "800 22px sans-serif"); yazi(`${o.n}/3`, 820, 200, "900 28px sans-serif", "#fde68a");
      yazi("Sırayla 1, 2, 3… dizilsin", 480, 520, "800 16px sans-serif", "#94a3b8");
      berkayCiz(130, 520, 120);
    },
    skor: (o) => `📱 ${o.n}/3`,
    gorev: () => "Boşluğun yanındaki parçaya dokun ya da ok tuşlarıyla kaydır",
  };

  // =========================================================
  // 78) Mesai Bitti: belediyedeki bütün ışıkları kapat
  // =========================================================
  M.isiklar = {
    N: 5, K: 76,
    kur() { const o = { n: 0, can: 3, imlec: [2, 2], t: 0 }; M.isiklar.yeni(o); return o; },
    yeni(o) { const N = M.isiklar.N; o.g = Array(N * N).fill(0); const say = 3 + o.n * 2; const sec = new Set(); while (sec.size < say) sec.add(Math.floor(Math.random() * N * N)); for (const i of sec) M.isiklar.bas(o, i); o.hamle = 0; o.limit = say * 2 + 4; o.ilk = o.g.slice(); },
    bas(o, i) { const N = M.isiklar.N, x = i % N, y = Math.floor(i / N); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && X < N && Y >= 0 && Y < N) o.g[Y * N + X] ^= 1; } },
    guncelle(s, o, dt) {
      const { N, K } = M.isiklar, x0 = 480 - N * K / 2, y0 = 95; s.konus = { x: 120, y: 300 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.isiklar.yeni(o); } return; }
      const d = G.yon(); if (d) { o.imlec[0] = kenar(o.imlec[0] + d[0], 0, N - 1); o.imlec[1] = kenar(o.imlec[1] + d[1], 0, N - 1); }
      let i = null; if (G.sec || G.at) i = o.imlec[1] * N + o.imlec[0];
      if (G.tik) { const cx = Math.floor((G.tik.x - x0) / K), cy = Math.floor((G.tik.y - y0) / K); if (cx >= 0 && cx < N && cy >= 0 && cy < N) { i = cy * N + cx; o.imlec = [cx, cy]; } }
      if (i == null) return;
      M.isiklar.bas(o, i); o.hamle++; bip(o.g[i] ? 600 : 300, 400, 0.04, "square", 0.04);
      if (o.g.every((v) => !v)) { o.n++; SES.burger(); o.ara = 1.3; mesaj(`🌑 ${o.n}. kat karanlık`, 1.2); if (o.n === 1) anlat("İbo stajda: '1 saat oldu hâlâ bir şey yapmadım.' Mesai bitti, ışıklar onda."); if (o.n === 3) anlat("Üst kat. Müdürün odası da açık kalmış."); if (o.n >= 4) o.bitecek = true; }
      else if (o.hamle >= o.limit) { o.can--; yanlis(); mesaj("💡 Elektrik faturası İbo'ya yazıldı", 1.4); if (o.can <= 0) return ol("Işıklar açık kaldı, staj uzadı"); o.g = o.ilk.slice(); o.hamle = 0; }
    },
    ciz(s, o) {
      const { N, K } = M.isiklar, x0 = 480 - N * K / 2, y0 = 95;
      zemin("#111827", "#030712");
      for (let i = 0; i < N * N; i++) {
        const x = x0 + (i % N) * K, y = y0 + Math.floor(i / N) * K;
        yuvarlak(x + 3, y + 3, K - 6, K - 6, 10, o.g[i] ? "#fde047" : "#1f2937");
        emoji(o.g[i] ? "💡" : "🌑", x + K / 2, y + K / 2, 34);
        if (o.imlec[0] === i % N && o.imlec[1] === Math.floor(i / N)) { ctx.strokeStyle = "#f97316"; ctx.lineWidth = 4; ctx.strokeRect(x + 3, y + 3, K - 6, K - 6); }
      }
      yazi(`Kat ${o.n + 1}/4`, 830, 150, "900 26px sans-serif", "#fde68a"); yazi(`Hamle ${o.hamle}/${o.limit}`, 830, 190, "800 18px sans-serif");
      yazi("Bir anahtar kendini ve 4 komşusunu çevirir", 480, 510, "700 15px sans-serif", "#9ca3af");
      kalpler(o.can, 3, 780, 230, "💡", "💸"); berkayCiz(110, 520, 120);
    },
    skor: (o) => `🌑 ${o.n}/4`,
    gorev: () => "Bütün ışıkları kapat: anahtara dokun ya da ok + Boşluk",
  };

  // =========================================================
  // 79) Kaçak Realme: telefonun şifresini kır (mastermind)
  // =========================================================
  M.sifre = {
    TUS: (i) => ({ x: 560 + (i % 3) * 110, y: 230 + Math.floor(i / 3) * 80, w: 100, h: 70 }),
    SIL: { x: 560, y: 400, w: 155, h: 60 }, TAMAM: { x: 725, y: 400, w: 155, h: 60 },
    kur() { const o = { n: 0, can: 2, t: 0 }; M.sifre.yeni(o); return o; },
    yeni(o) { o.kod = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6)); o.tah = []; o.yaz = []; o.ara = 0; },
    guncelle(s, o, dt) {
      s.konus = { x: 110, y: 260 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.sifre.yeni(o); } return; }
      let r = null, sil = G.sol || G.tus.asagi && !o.as, tamam = G.sec || G.at; o.as = G.tus.asagi;
      if (G.sayi >= 1 && G.sayi <= 6) r = G.sayi;
      for (let i = 0; i < 6; i++) if (icinde(G.tik, M.sifre.TUS(i))) r = i + 1;
      if (icinde(G.tik, M.sifre.SIL)) sil = true; if (icinde(G.tik, M.sifre.TAMAM)) tamam = true;
      if (r && o.yaz.length < 4) { o.yaz.push(r); bip(500 + r * 40, 600, 0.04, "square", 0.04); }
      if (sil) o.yaz.pop();
      if (tamam && o.yaz.length === 4) {
        const k = o.kod, t = o.yaz; let tam = 0, yer = 0; const ka = {}, ta = {};
        for (let i = 0; i < 4; i++) { if (k[i] === t[i]) tam++; else { ka[k[i]] = (ka[k[i]] || 0) + 1; ta[t[i]] = (ta[t[i]] || 0) + 1; } }
        for (const d in ta) yer += Math.min(ta[d], ka[d] || 0);
        o.tah.push({ t: t.slice(), tam, yer }); o.yaz = [];
        if (tam === 4) { o.n++; SES.burger(); o.ara = 1.6; mesaj("🔓 Telefon açıldı", 1.4); if (o.n === 1) anlat("Berkay'ın telefonu Spotify'dan kasıyor. Burger: 'Benim kaçak Realme bu kadar kasmıyor.'"); if (o.n >= 3) o.bitecek = true; }
        else if (o.tah.length >= 8) { o.can--; yanlis(); o.ara = 2; mesaj(`🔒 Kilitlendi. Şifre ${o.kod.join("")} idi`, 2); if (o.can <= 0) return ol("Realme 30 saniye kilitlendi… sonsuza dek"); }
        else bip(300, 250, 0.08);
      }
    },
    ciz(s, o) {
      zemin("#0f172a", "#172554");
      yuvarlak(220, 60, 300, 470, 36, "#020617"); yazi("realme (kaçak)", 370, 95, "800 14px sans-serif", "#facc15");
      o.tah.forEach((g, r) => {
        const y = 115 + r * 44; g.t.forEach((d, i) => { yuvarlak(245 + i * 44, y, 38, 36, 8, "#1e293b"); yazi(String(d), 264 + i * 44, y + 26, "900 20px sans-serif"); });
        for (let i = 0; i < 4; i++) { ctx.fillStyle = i < g.tam ? "#22c55e" : i < g.tam + g.yer ? "#eab308" : "#334155"; ctx.beginPath(); ctx.arc(430 + (i % 2) * 18, y + 10 + Math.floor(i / 2) * 16, 6, 0, 7); ctx.fill(); }
      });
      if (o.tah.length < 8) { const y = 115 + o.tah.length * 44; for (let i = 0; i < 4; i++) { yuvarlak(245 + i * 44, y, 38, 36, 8, "#334155"); if (o.yaz[i]) yazi(String(o.yaz[i]), 264 + i * 44, y + 26, "900 20px sans-serif", "#fde68a"); } }
      for (let i = 0; i < 6; i++) dugmeCiz(M.sifre.TUS(i), String(i + 1), "#1e40af", false, "900 28px sans-serif");
      dugmeCiz(M.sifre.SIL, "⌫ Sil", "#475569"); dugmeCiz(M.sifre.TAMAM, "🔓 Dene", "#16a34a");
      yazi("🟢 doğru yer · 🟡 var ama başka yerde", 720, 500, "700 14px sans-serif", "#cbd5e1");
      yazi(`${o.n}/3`, 860, 160, "900 26px sans-serif", "#93c5fd"); kalpler(o.can, 2, 560, 160, "📱", "🔒");
      berkayCiz(110, 520, 120);
    },
    skor: (o) => `🔓 ${o.n}/3`,
    gorev: () => "4 haneli şifre (1-6). Rakam tuşları / dokun, ← ya da ⌫ sil, Boşluk / Dene",
  };

  // =========================================================
  // 80) Sabahçıyım Bu Hafta: vardiya çizelgesi (4×4 sudoku)
  // =========================================================
  M.vardiya = {
    S: ["", "🌅", "🌇", "🌙", "🏖️"], AD: ["", "Sabah", "Akşam", "Gece", "İzin"],
    KISI: ["Salih", "Alihan", "Berkay", "Kurban"], GUN: ["Pzt", "Çar", "Cum", "Paz"],
    X0: 300, Y0: 120, K: 86,
    kur() { const o = { n: 0, can: 3, imlec: [0, 0], t: 0 }; M.vardiya.yeni(o); return o; },
    yeni(o) {
      const p = karistir([1, 2, 3, 4]), sat = karistir([0, 1, 2, 3]), sut = karistir([0, 1, 2, 3]);
      // geçerli bir 4x4 latin karesi
      const B = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      o.cozum = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o.cozum.push(p[B[sat[r]][sut[c]]]);
      o.sabit = Array(16).fill(true); o.g = o.cozum.slice();
      const bos = 6 + o.n * 2; let kaldir = 0;
      for (const i of karistir([...Array(16).keys()])) { if (kaldir >= bos) break; const es = o.g[i]; o.g[i] = 0; if (M.vardiya.say(o.g.slice(), 0) === 1) { o.sabit[i] = false; kaldir++; } else o.g[i] = es; }
    },
    gecerli(g, i, v) { const r = Math.floor(i / 4), c = i % 4; for (let k = 0; k < 4; k++) { if (g[r * 4 + k] === v || g[k * 4 + c] === v) return false; } return true; },
    say(g, n) { const i = g.indexOf(0); if (i < 0) return n + 1; let t = n; for (let v = 1; v <= 4 && t < 2; v++) if (M.vardiya.gecerli(g, i, v)) { g[i] = v; t = M.vardiya.say(g, t); g[i] = 0; } return t; },
    KONTROL: { x: 760, y: 430, w: 170, h: 60 },
    guncelle(s, o, dt) {
      const m = M.vardiya; s.konus = { x: 120, y: 260 };
      if (o.ara > 0) { o.ara -= dt; if (o.ara <= 0) { if (o.bitecek) return bitir(); M.vardiya.yeni(o); } return; }
      const d = G.yon(); if (d) { o.imlec[0] = kenar(o.imlec[0] + d[0], 0, 3); o.imlec[1] = kenar(o.imlec[1] + d[1], 0, 3); }
      let i = null, v = null;
      if (G.sayi >= 1 && G.sayi <= 4) { i = o.imlec[1] * 4 + o.imlec[0]; v = G.sayi; }
      if (G.sec) { i = o.imlec[1] * 4 + o.imlec[0]; }
      if (G.tik) { const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K); if (cx >= 0 && cx < 4 && cy >= 0 && cy < 4) { i = cy * 4 + cx; o.imlec = [cx, cy]; } }
      if (i != null && !o.sabit[i]) { o.g[i] = v != null ? v : (o.g[i] % 4) + 1; bip(420 + o.g[i] * 40, 500, 0.03, "triangle", 0.04); }
      if ((G.at || icinde(G.tik, M.vardiya.KONTROL)) && !o.g.includes(0)) {
        if (o.g.every((x, k) => x === o.cozum[k]) || o.g.every((x, k) => M.vardiya.gecerli(o.g.map((y, j) => (j === k ? 0 : y)), k, x))) {
          o.n++; SES.burger(); o.ara = 1.4; mesaj(`📅 Hafta ${o.n}/3 ayarlandı`, 1.3);
          if (o.n === 1) anlat("Salih: 'Sabahçıyım bu hafta, perşembe hariç. Halısaha ayarlayın la.'"); if (o.n === 2) anlat("Son hafta. Çizelgede daha çok boşluk var."); if (o.n >= 3) o.bitecek = true;
        } else { o.can--; yanlis(); mesaj("❌ Aynı satırda ya da sütunda iki aynı vardiya var", 1.6); if (o.can <= 0) return ol("Vardiyalar çakıştı, halısaha yine iptal"); }
      }
    },
    ciz(s, o) {
      const m = M.vardiya;
      zemin("#1e293b", "#0f172a");
      m.GUN.forEach((g, c) => yazi(g, m.X0 + c * m.K + m.K / 2, m.Y0 - 14, "800 16px sans-serif", "#94a3b8"));
      m.KISI.forEach((k, r) => yazi(k, m.X0 - 60, m.Y0 + r * m.K + m.K / 2 + 6, "800 16px sans-serif", "#94a3b8"));
      for (let i = 0; i < 16; i++) {
        const x = m.X0 + (i % 4) * m.K, y = m.Y0 + Math.floor(i / 4) * m.K;
        yuvarlak(x + 3, y + 3, m.K - 6, m.K - 6, 10, o.sabit[i] ? "#334155" : "#475569");
        if (o.g[i]) { emoji(m.S[o.g[i]], x + m.K / 2, y + m.K / 2 - 8, 34); yazi(m.AD[o.g[i]], x + m.K / 2, y + m.K - 12, "700 12px sans-serif", o.sabit[i] ? "#cbd5e1" : "#fde68a"); }
        if (o.imlec[0] === i % 4 && o.imlec[1] === Math.floor(i / 4)) { ctx.strokeStyle = "#f97316"; ctx.lineWidth = 4; ctx.strokeRect(x + 3, y + 3, m.K - 6, m.K - 6); }
      }
      yazi("Her kişide ve her günde", 850, 150, "700 14px sans-serif", "#cbd5e1"); yazi("her vardiya bir kez", 850, 170, "700 14px sans-serif", "#cbd5e1");
      [1, 2, 3, 4].forEach((v, k) => yazi(`${v} ${m.S[v]} ${m.AD[v]}`, 850, 215 + k * 30, "700 15px sans-serif"));
      dugmeCiz(M.vardiya.KONTROL, "✔ Onayla (Z)", "#16a34a", false);
      yazi(`${o.n}/3`, 850, 400, "900 26px sans-serif", "#fde68a"); kalpler(o.can, 3, 60, 110);
      berkayCiz(110, 520, 110);
    },
    skor: (o) => `📅 ${o.n}/3`,
    gorev: () => "Boş kareye dokun (vardiya değişir) ya da ok + 1-4. Dolunca Z / Onayla",
  };

  return M;
});
