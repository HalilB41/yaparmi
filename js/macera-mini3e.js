// macera-mini3e.js — Berkay: The Game, 91-100. bölümlerin oyunları (100: FİNAL II).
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
  // 91) Tüm Para Gitti Alkole: labirentte Aquapark parasını topla
  // =========================================================
  M.pacman = {
    H: [
      "###################",
      "#........#........#",
      "#o##.###.#.###.##o#",
      "#.................#",
      "#.##.#.#####.#.##.#",
      "#....#...#...#....#",
      "####.###.#.###.####",
      "#.......   .......#",
      "#.##.#.##-##.#.##.#",
      "#o...#.#   #.#...o#",
      "#.##.#.#####.#.##.#",
      "#........P........#",
      "###################",
    ],
    K: 40, X0: 100, Y0: 22,
    kur() {
      const m = M.pacman, o = { para: new Set(), su: new Set(), can: 3, t: 0, guc: 0, skor: 0 };
      m.H.forEach((r, y) => [...r].forEach((c, x) => { if (c === ".") o.para.add(x + "," + y); if (c === "o") o.su.add(x + "," + y); if (c === "P") o.bas = [x, y]; }));
      o.toplam = 75; M.pacman.sifirla(o); return o;
    },
    sifirla(o) { o.p = { x: o.bas[0], y: o.bas[1], d: [0, 0], ist: [0, 0], f: 0 }; o.h = [[9, 7, "🍺"], [8, 9, "🍷"], [10, 9, "🥃"], [9, 9, "🍻"]].map(([x, y, e], i) => ({ x, y, d: [0, -1], f: 0, e, bekle: i * 2.5, yenik: 0 })); o.koru = 1.5; },
    gec(x, y, hayalet) { const r = M.pacman.H[y]; if (!r) return false; const c = r[x]; return c !== undefined && c !== "#" && (hayalet || c !== "-"); },
    adim(ob, hiz, dt, hayalet) {
      ob.f += hiz * dt;
      while (ob.f >= 1) { ob.f -= 1; ob.x += ob.d[0]; ob.y += ob.d[1]; ob.donus = true; if (!M.pacman.gec(ob.x + ob.d[0], ob.y + ob.d[1], hayalet)) { ob.f = 0; return true; } }
      return false;
    },
    guncelle(s, o, dt) {
      const m = M.pacman; s.konus = { x: m.X0 + o.p.x * m.K + 20, y: m.Y0 + o.p.y * m.K - 20 };
      o.t += dt; o.guc = Math.max(0, o.guc - dt); o.koru = Math.max(0, o.koru - dt);
      const y = G.yon(); if (y) o.p.ist = y;
      if (G.tik) { const dx = G.tik.x - (m.X0 + o.p.x * m.K + 20), dy = G.tik.y - (m.Y0 + o.p.y * m.K + 20); o.p.ist = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; }
      const p = o.p, gecer = (d) => (d[0] || d[1]) && M.pacman.gec(p.x + d[0], p.y + d[1]);
      if (p.f > 0 && p.ist[0] === -p.d[0] && p.ist[1] === -p.d[1] && (p.ist[0] || p.ist[1])) { p.x += p.d[0]; p.y += p.d[1]; p.f = 1 - p.f; p.d = p.ist.slice(); }
      if (p.f === 0) { if (gecer(p.ist)) p.d = p.ist.slice(); else if (!gecer(p.d)) p.d = [0, 0]; }
      if (p.d[0] || p.d[1]) { p.f += 5.2 * dt; if (p.f >= 1) { p.f = 0; p.x += p.d[0]; p.y += p.d[1]; if (gecer(p.ist)) p.d = p.ist.slice(); else if (!gecer(p.d)) p.d = [0, 0]; } }
      const k = p.x + "," + p.y;
      if (o.para.delete(k)) { o.skor++; if (o.skor % 4 === 0) bip(700, 800, 0.03, "square", 0.03); if (o.skor === Math.floor(o.toplam / 2)) anlat("Aquapark parasının yarısı cepte. Biralar peşinde."); if (o.skor >= o.toplam) { mesaj("💰 Aquapark parası tamam. Alkole tek kuruş gitmedi", 2.4); return bitir(); } }
      if (o.su.delete(k)) { o.guc = 6; SES.burger(); soyle("Su iç, ayıl", 1.2); o.h.forEach((h) => (h.yenik = 0)); }
      for (const h of o.h) {
        if (h.bekle > 0) { h.bekle -= dt; continue; }
        if (h.f === 0 || h.donus) {
          h.donus = false;
          const yonler = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => M.pacman.gec(h.x + d[0], h.y + d[1], true) && !(d[0] === -h.d[0] && d[1] === -h.d[1]));
          if (yonler.length) { const hedef = o.guc > 0 ? [h.x * 2 - p.x, h.y * 2 - p.y] : [p.x, p.y]; yonler.sort((a, b) => Math.hypot(h.x + a[0] - hedef[0], h.y + a[1] - hedef[1]) - Math.hypot(h.x + b[0] - hedef[0], h.y + b[1] - hedef[1])); h.d = Math.random() < 0.25 ? rastgele(yonler) : yonler[0]; } else h.d = [-h.d[0], -h.d[1]];
        }
        M.pacman.adim(h, o.guc > 0 ? 2.6 : 3.6 + o.skor * 0.016, dt, true);
        const hx = h.x + h.d[0] * h.f, hy = h.y + h.d[1] * h.f, px = p.x + p.d[0] * p.f, py = p.y + p.d[1] * p.f;
        if (Math.hypot(hx - px, hy - py) < 0.6) {
          if (o.guc > 0) { h.x = 9; h.y = 9; h.f = 0; h.bekle = 3; SES.vurus(); mesaj("🍺 Bira reddedildi", 0.9); }
          else if (o.koru <= 0) { o.can--; yanlis(); soyle("Sikşcem, tüm para gitti alkole", 1.6); if (o.can <= 0) return ol("Aquapark parası yine alkole gitti"); M.pacman.sifirla(o); return; }
        }
      }
    },
    ciz(s, o) {
      const m = M.pacman;
      zemin("#0c0a09", "#1c1917");
      m.H.forEach((r, y) => [...r].forEach((c, x) => { const X = m.X0 + x * m.K, Y = m.Y0 + y * m.K; if (c === "#") yuvarlak(X + 3, Y + 3, m.K - 6, m.K - 6, 8, "#1d4ed8"); if (c === "-") { ctx.fillStyle = "#f9a8d4"; ctx.fillRect(X, Y + 18, m.K, 4); } }));
      for (const k of o.para) { const [x, y] = k.split(",").map(Number); emoji("🪙", m.X0 + x * m.K + 20, m.Y0 + y * m.K + 20, 14); }
      for (const k of o.su) { const [x, y] = k.split(",").map(Number); emoji("💧", m.X0 + x * m.K + 20, m.Y0 + y * m.K + 20, 26 + Math.sin(o.t * 6) * 3); }
      for (const h of o.h) { const X = m.X0 + (h.x + h.d[0] * h.f) * m.K + 20, Y = m.Y0 + (h.y + h.d[1] * h.f) * m.K + 20; emoji(o.guc > 0 ? (o.guc < 2 && Math.floor(o.t * 8) % 2 ? h.e : "🫗") : h.e, X, Y, 32); }
      const p = o.p, X = m.X0 + (p.x + p.d[0] * p.f) * m.K + 20, Y = m.Y0 + (p.y + p.d[1] * p.f) * m.K + 20;
      if (!(o.koru > 0 && Math.floor(o.t * 10) % 2)) berkayCiz(X, Y + 18, 40);
      yazi(`💰 ${o.skor}/${o.toplam}`, 880, 130, "900 20px sans-serif", "#fde68a");
      if (o.guc > 0) yazi(`💧 ${o.guc.toFixed(1)}`, 880, 165, "800 18px sans-serif", "#7dd3fc");
      kalpler(o.can, 3, 30, 540, "💸", "🍺");
    },
    skor: (o) => `💰 ${o.skor}/${o.toplam}`,
    gorev: () => "Ok tuşları / gitmek istediğin yöne dokun. Paraları topla, biralara yakalanma. 💧 su içince onları kovalarsın",
  };

  // =========================================================
  // 92) Tek Maçtan Yattı: kupon istilasını vur
  // =========================================================
  M.invaders = {
    MAC: ["⚽", "🏀", "🎾", "🏐"],
    kur() { const o = { x: 480, mermi: [], dmermi: [], dalga: 0, can: 3, t: 0, koru: 0, ates: 0 }; M.invaders.dalgaKur(o); return o; },
    dalgaKur(o) { o.d = []; const sat = 3 + o.dalga; for (let r = 0; r < sat; r++) for (let c = 0; c < 9; c++) o.d.push({ x: 200 + c * 62, y: 110 + r * 46, e: M.invaders.MAC[r % 4], oran: (1.2 + Math.random() * 2.5).toFixed(2) }); o.yon = 1; o.hiz = 40 + o.dalga * 18; },
    guncelle(s, o, dt) {
      s.konus = { x: o.x, y: 440 };
      o.t += dt; o.koru = Math.max(0, o.koru - dt); o.ates -= dt;
      let dx = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0); if (G.imlec.bas) dx = kenar((G.imlec.x - o.x) / 40, -1, 1);
      o.x = kenar(o.x + dx * 430 * dt, 60, VW - 60);
      if ((G.tus.zipla || G.tus.at || G.imlec.bas) && o.ates <= 0) { o.mermi.push({ x: o.x, y: 470 }); o.ates = 0.32; bip(900, 1200, 0.03, "square", 0.025); }
      for (const m of o.mermi) m.y -= 620 * dt;
      let kenarda = false; for (const d of o.d) { d.x += o.yon * o.hiz * dt; if (d.x < 60 || d.x > VW - 60) kenarda = true; }
      if (kenarda) { o.yon *= -1; for (const d of o.d) { d.y += 22; d.x += o.yon * 4; } }
      for (const m of o.mermi) for (const d of o.d) if (!d.olu && !m.bitti && Math.abs(m.x - d.x) < 24 && Math.abs(m.y - d.y) < 20) { d.olu = true; m.bitti = true; SES.vurus(); parcaPatla(d.x, d.y, "#fde68a", 6); }
      o.d = o.d.filter((d) => !d.olu); o.mermi = o.mermi.filter((m) => !m.bitti && m.y > 60);
      if (Math.random() < dt * (0.9 + o.dalga * 0.5) && o.d.length) { const a = rastgele(o.d); o.dmermi.push({ x: a.x, y: a.y + 16 }); }
      for (const m of o.dmermi) m.y += (240 + o.dalga * 40) * dt;
      for (const m of o.dmermi) if (!m.bitti && Math.abs(m.x - o.x) < 34 && Math.abs(m.y - 490) < 24 && o.koru <= 0) { m.bitti = true; o.can--; o.koru = 1.4; yanlis(); soyle("Tek maçtan yattık", 1.2); if (o.can <= 0) return ol("Kupon yattı. 'Olmadı, garibanlık'"); }
      o.dmermi = o.dmermi.filter((m) => !m.bitti && m.y < VH);
      if (o.d.some((d) => d.y > 450)) return ol("Maçlar kuponu ezdi geçti");
      if (!o.d.length) {
        o.dalga++; SES.burger(); mesaj(`🎫 Kupon ${o.dalga}/3 tuttu`, 1.4);
        if (o.dalga === 1) anlat("Alihan: 'Bir gün başaracaksın ve bizi Nusret'e götüreceksin değil mi?'"); if (o.dalga === 2) anlat("İbo: 'Nusret köpeğin olsun.' Son kupon, en uzun liste.");
        if (o.dalga >= 3) { mesaj("🥩 Kupon tuttu! Nusret'e gidiliyor", 2.4); return bitir(); } M.invaders.dalgaKur(o); o.dmermi = [];
      }
    },
    ciz(s, o) {
      zemin("#052e16", "#14532d");
      for (const d of o.d) { emoji(d.e, d.x, d.y - 4, 30); yazi(d.oran, d.x, d.y + 18, "800 11px sans-serif", "#fde68a"); }
      ctx.fillStyle = "#fde68a"; for (const m of o.mermi) ctx.fillRect(m.x - 2, m.y - 10, 4, 14);
      for (const m of o.dmermi) emoji("❌", m.x, m.y, 18);
      if (!(o.koru > 0 && Math.floor(o.t * 10) % 2)) { emoji("🎫", o.x, 500, 40); }
      yazi(`Kupon ${o.dalga + 1}/3`, 860, 140, "900 22px sans-serif", "#bbf7d0"); kalpler(o.can, 3, 40, 140, "🎫", "❌");
    },
    skor: (o) => `🎫 ${o.dalga}/3`,
    gorev: () => "← → hareket, Boşluk / Z basılı ateş (ya da parmakla sürükle). Kuponu tutturmak için hepsini vur",
  };

  // =========================================================
  // 93) Aramayın: tavan-taban yer çekimini çevir
  // =========================================================
  M.ters = {
    HEDEF: 1800,
    kur() { return { y: 470, vy: 0, ters: false, yol: 0, eng: [], zaman: 1, can: 3, koru: 0, t: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 220, y: o.y - 60 };
      o.t += dt; o.koru = Math.max(0, o.koru - dt);
      const hiz = 300 + o.yol * 0.08; o.yol += hiz * dt / 10;
      if ((onay() || G.tik) && o.yerde) { o.ters = !o.ters; o.yerde = false; SES.zipla(); }
      o.vy += (o.ters ? -1 : 1) * 2600 * dt; o.y += o.vy * dt;
      if (o.y > 470) { o.y = 470; o.vy = 0; o.yerde = !o.ters; } if (o.y < 110) { o.y = 110; o.vy = 0; o.yerde = o.ters; }
      if (!o.yerde && ((o.ters && o.y <= 110) || (!o.ters && o.y >= 470))) o.yerde = true;
      o.zaman -= dt;
      if (o.zaman <= 0) { const ust = Math.random() < 0.5; o.eng.push({ x: VW + 30, ust, w: 40 + Math.random() * 50, e: ust ? rastgele(["⏰", "📞"]) : rastgele(["📱", "🔔", "☎️"]) }); o.zaman = Math.max(0.55, 1.25 - o.yol / 3000) + Math.random() * 0.4; }
      for (const e of o.eng) e.x -= hiz * dt;
      o.eng = o.eng.filter((e) => e.x > -80);
      for (const e of o.eng) if (!e.vurdu && Math.abs(e.x - 220) < e.w / 2 + 16 && ((e.ust && o.y < 170) || (!e.ust && o.y > 410)) && o.koru <= 0) { e.vurdu = true; o.can--; o.koru = 1.3; yanlis(); soyle("Aramayın amk!", 1.2); if (o.can <= 0) return ol("Telefon çaldı, uyandın. 'Aramayın amk'"); }
      if (o.yol >= 600 && !o.a1) { o.a1 = true; anlat("Salih gece 22:49'da yazmıştı: 'Arayın sabah uyandırın.'"); }
      if (o.yol >= 1200 && !o.a2) { o.a2 = true; anlat("Sabah 05:58. Telefon çalıyor. Salih: 'Aramayın amk.'"); }
      if (o.yol >= M.ters.HEDEF) { mesaj("💤 Öğlen 11:28. Salih: 'Zzz'", 2.4); return bitir(); }
    },
    ciz(s, o) {
      zemin("#1e1b4b", "#312e81");
      ctx.fillStyle = "#4338ca"; ctx.fillRect(0, 60, VW, 30); ctx.fillRect(0, 490, VW, 70);
      for (let x = -((o.yol * 10) % 80); x < VW; x += 80) { ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(x, 75, 40, 4); ctx.fillRect(x, 505, 40, 4); }
      for (const e of o.eng) { const y = e.ust ? 90 : 490; ctx.fillStyle = "#ef4444"; ctx.beginPath(); for (let k = 0; k < e.w; k += 16) { ctx.moveTo(e.x - e.w / 2 + k, y); ctx.lineTo(e.x - e.w / 2 + k + 8, e.ust ? y + 28 : y - 28); ctx.lineTo(e.x - e.w / 2 + k + 16, y); } ctx.fill(); emoji(e.e, e.x, e.ust ? y + 44 : y - 44, 26); }
      if (!(o.koru > 0 && Math.floor(o.t * 10) % 2)) { ctx.save(); ctx.translate(220, o.y + (o.ters ? -20 : 20)); if (o.ters) ctx.scale(1, -1); berkayCiz(0, 0, 80); ctx.restore(); emoji("🛏️", 220, o.ters ? o.y - 4 : o.y + 4, 30); }
      bar(300, 528, 360, 12, o.yol / M.ters.HEDEF, "#a5b4fc"); yazi(`${Math.round(o.yol / 10)} / ${M.ters.HEDEF / 10}`, 480, 520, "800 14px sans-serif");
      kalpler(o.can, 3, 760, 540, "😴", "😫");
    },
    skor: (o) => `😴 %${Math.round((o.yol / M.ters.HEDEF) * 100)}`,
    gorev: () => "Boşluk / ⬆ / dokun: yer çekimini çevir. Alt ve üstteki zillere değme",
  };

  // =========================================================
  // 94) Tavuk Şiş Dürüm: midede lokmayı çıkışa yuvarla
  // =========================================================
  M.egim = {
    BOL: [
      { duvar: [[0, 0, 960, 18], [0, 542, 960, 18], [0, 0, 18, 560], [942, 0, 18, 560], [200, 18, 24, 360], [420, 180, 24, 362], [640, 18, 24, 330], [640, 330, 180, 24]], delik: [[310, 470], [530, 90], [530, 300], [760, 450], [870, 200]], bas: [100, 80], cikis: [880, 90] },
      { duvar: [[0, 0, 960, 18], [0, 542, 960, 18], [0, 0, 18, 560], [942, 0, 18, 560], [150, 120, 24, 422], [150, 120, 300, 24], [300, 260, 24, 282], [450, 120, 24, 300], [600, 18, 24, 300], [750, 160, 24, 382], [600, 380, 150, 24]], delik: [[90, 300], [240, 200], [240, 480], [390, 470], [530, 220], [690, 120], [690, 480], [860, 300], [530, 470]], bas: [80, 60], cikis: [870, 480] },
    ],
    kur() { const o = { bol: 0, can: 3, t: 0 }; M.egim.yukle(o); return o; },
    yukle(o) { const b = M.egim.BOL[o.bol]; o.x = b.bas[0]; o.y = b.bas[1]; o.vx = 0; o.vy = 0; o.dus = 0; },
    guncelle(s, o, dt) {
      const b = M.egim.BOL[Math.min(o.bol, M.egim.BOL.length - 1)]; s.konus = { x: o.x, y: o.y - 40 };
      o.t += dt;
      if (o.dus > 0) { o.dus -= dt; if (o.dus <= 0) M.egim.yukle(o); return; }
      let ax = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0), ay = (G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0);
      if (G.imlec.bas) { const dx = G.imlec.x - o.x, dy = G.imlec.y - o.y, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; }
      o.vx += ax * 520 * dt; o.vy += ay * 520 * dt; o.vx *= 0.985; o.vy *= 0.985;
      const v = Math.hypot(o.vx, o.vy); if (v > 340) { o.vx *= 340 / v; o.vy *= 340 / v; }
      const r = 14;
      for (const [eksen, hiz] of [["x", "vx"], ["y", "vy"]]) {
        o[eksen] += o[hiz] * dt;
        for (const [x, y, w, h] of b.duvar) if (o.x + r > x && o.x - r < x + w && o.y + r > y && o.y - r < y + h) { if (eksen === "x") o.x = o.vx > 0 ? x - r : x + w + r; else o.y = o.vy > 0 ? y - r : y + h + r; o[hiz] *= -0.35; }
      }
      for (const [hx, hy] of b.delik) if (Math.hypot(o.x - hx, o.y - hy) < 22) { o.can--; o.dus = 1; yanlis(); soyle("Karnım ağrıyor ölcem", 1.3); if (o.can <= 0) return ol("Zehirlendin. Kurban: 'Hak ettin'"); return; }
      if (Math.hypot(o.x - b.cikis[0], o.y - b.cikis[1]) < 30) {
        o.bol++; SES.burger();
        if (o.bol >= M.egim.BOL.length) { mesaj("🚽 Kurtuldun. Bir daha 100 TL'lik dürüm yok", 2.4); return bitir(); }
        mesaj("🌯 İkinci dürüm…", 1.4); anlat("Bir tane yetmedi, ikincisi de yendi. Mide daha karışık."); M.egim.yukle(o);
      }
    },
    ciz(s, o) {
      const b = M.egim.BOL[Math.min(o.bol, M.egim.BOL.length - 1)];
      zemin("#7f1d1d", "#450a0a");
      ctx.fillStyle = "rgba(254,202,202,.08)"; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc((i * 151) % 940 + 10, (i * 97) % 540 + 10, 20 + (i % 3) * 8, 0, 7); ctx.fill(); }
      for (const [x, y, w, h] of b.duvar) yuvarlak(x, y, w, h, 8, "#fda4af");
      for (const [hx, hy] of b.delik) { ctx.fillStyle = "#1c1917"; ctx.beginPath(); ctx.arc(hx, hy, 20, 0, 7); ctx.fill(); emoji("🦠", hx, hy, 20); }
      emoji("🚪", b.cikis[0], b.cikis[1], 40);
      if (o.dus > 0) emoji("🌯", o.x, o.y, 28 * o.dus); else emoji("🌯", o.x, o.y, 30, Math.atan2(o.vy, o.vx));
      yazi(`Dürüm ${o.bol + 1}/2`, 840, 540, "900 18px sans-serif", "#fecaca"); kalpler(o.can, 3, 40, 540, "🌯", "🤢");
    },
    skor: (o) => `🌯 ${o.bol}/2`,
    gorev: () => "Mideyi eğ: ok tuşları / WASD ya da parmağı basılı tut. Deliklere düşmeden kapıya",
  };

  // =========================================================
  // 95) Tuzla Mini Golf: 800 TL'ye sınırsız
  // =========================================================
  M.golf = {
    DELIK: [
      { top: [140, 280], cukur: [820, 280], par: 2, duvar: [[460, 100, 30, 120], [460, 340, 30, 120]] },
      { top: [140, 450], cukur: [820, 120], par: 3, duvar: [[300, 200, 360, 30], [660, 200, 30, 260]] },
      { top: [480, 470], cukur: [480, 110], par: 3, duvar: [[330, 300, 300, 26], [200, 180, 220, 26], [540, 180, 220, 26]], hareket: true },
      { top: [120, 120], cukur: [840, 460], par: 4, duvar: [[240, 60, 26, 320], [420, 180, 26, 320], [600, 60, 26, 320], [600, 380, 200, 26]] },
    ],
    SAHA: [60, 60, 840, 440],
    kur() { const o = { d: 0, vurus: 0, toplam: 0, aci: 0, guc: 0, sarj: false, top: null, t: 0, parFark: 0 }; M.golf.yukle(o); return o; },
    yukle(o) { const d = M.golf.DELIK[o.d]; o.top = { x: d.top[0], y: d.top[1], vx: 0, vy: 0 }; o.vurus = 0; o.aci = Math.atan2(d.cukur[1] - d.top[1], d.cukur[0] - d.top[0]); },
    duvarlar(o) { const d = M.golf.DELIK[Math.min(o.d, 3)]; if (!d.hareket) return d.duvar; return d.duvar.map(([x, y, w, h], i) => (i === 0 ? [x + Math.sin(o.t * 1.4) * 150, y, w, h] : [x, y, w, h])); },
    guncelle(s, o, dt) {
      const d = M.golf.DELIK[Math.min(o.d, 3)], b = o.top, [SX, SY, SW, SH] = M.golf.SAHA; s.konus = { x: b.x, y: b.y - 40 };
      o.t += dt;
      const hareketli = Math.hypot(b.vx, b.vy) > 4;
      if (hareketli) {
        for (let k = 0; k < 3; k++) {
          b.x += b.vx * dt / 3; b.y += b.vy * dt / 3;
          if (b.x < SX + 10 || b.x > SX + SW - 10) { b.vx *= -0.8; b.x = kenar(b.x, SX + 10, SX + SW - 10); }
          if (b.y < SY + 10 || b.y > SY + SH - 10) { b.vy *= -0.8; b.y = kenar(b.y, SY + 10, SY + SH - 10); }
          for (const [x, y, w, h] of M.golf.duvarlar(o)) if (b.x + 10 > x && b.x - 10 < x + w && b.y + 10 > y && b.y - 10 < y + h) { const ox = Math.min(b.x + 10 - x, x + w - (b.x - 10)), oy = Math.min(b.y + 10 - y, y + h - (b.y - 10)); if (ox < oy) { b.vx *= -0.8; b.x += b.x < x + w / 2 ? -ox : ox; } else { b.vy *= -0.8; b.y += b.y < y + h / 2 ? -oy : oy; } bip(300, 250, 0.03); }
        }
        const f = Math.pow(0.55, dt); b.vx *= f; b.vy *= f;
        const dk = Math.hypot(b.x - d.cukur[0], b.y - d.cukur[1]);
        if (dk < 16 && Math.hypot(b.vx, b.vy) < 520) {
          SES.burger(); const fark = o.vurus - d.par; o.parFark += fark; o.toplam += o.vurus;
          mesaj(o.vurus === 1 ? "⛳ HOLE IN ONE!" : fark < 0 ? "🐦 Birdie" : fark === 0 ? "✅ Par" : `+${fark}`, 1.6);
          o.d++; if (o.d === 2) anlat("Berkay: 'Sınırsız deme dayanamam, hemen gongonlarım oraya.'"); if (o.d === 3) anlat("Son delik. İbo 800 TL'yi hak etmesini istiyor.");
          if (o.d >= M.golf.DELIK.length) { if (o.parFark > 6) return ol(`Par +${o.parFark}. 800 TL boşa gitti`); mesaj(`🏆 Tur bitti: par ${o.parFark >= 0 ? "+" : ""}${o.parFark}`, 2.4); return bitir(); }
          M.golf.yukle(o);
        }
        if (Math.hypot(b.vx, b.vy) <= 4) { b.vx = 0; b.vy = 0; if (o.vurus >= d.par + 4) { o.parFark += o.vurus - d.par + 1; o.toplam += o.vurus + 1; mesaj("Topu aldın, +ceza", 1.2); o.d++; if (o.d >= M.golf.DELIK.length) { if (o.parFark > 6) return ol(`Par +${o.parFark}. 800 TL boşa gitti`); return bitir(); } M.golf.yukle(o); } }
        return;
      }
      if (G.tus.sol) o.aci -= dt * 1.8; if (G.tus.sag) o.aci += dt * 1.8;
      if (G.imlec.bas) { o.surukle = true; const dx = b.x - G.imlec.x, dy = b.y - G.imlec.y; o.aci = Math.atan2(dy, dx); o.guc = kenar(Math.hypot(dx, dy) / 200, 0, 1); }
      else if (o.surukle) { o.surukle = false; if (o.guc > 0.05) M.golf.vur(o); return; }
      if (G.tus.zipla || G.tus.at) { o.sarj = true; o.guc = Math.min(1, o.guc + dt * 0.8); } else if (o.sarj) { o.sarj = false; M.golf.vur(o); }
    },
    vur(o) { const v = 80 + o.guc * 900; o.top.vx = Math.cos(o.aci) * v; o.top.vy = Math.sin(o.aci) * v; o.vurus++; o.guc = 0; SES.vurus(); },
    ciz(s, o) {
      const d = M.golf.DELIK[Math.min(o.d, 3)], [SX, SY, SW, SH] = M.golf.SAHA, b = o.top;
      zemin("#1e3a8a", "#172554");
      yuvarlak(SX, SY, SW, SH, 24, "#16a34a"); ctx.strokeStyle = "#a16207"; ctx.lineWidth = 8; ctx.strokeRect(SX, SY, SW, SH);
      for (const [x, y, w, h] of M.golf.duvarlar(o)) yuvarlak(x, y, w, h, 6, "#a16207");
      ctx.fillStyle = "#052e16"; ctx.beginPath(); ctx.arc(d.cukur[0], d.cukur[1], 16, 0, 7); ctx.fill(); emoji("🚩", d.cukur[0] + 10, d.cukur[1] - 26, 30);
      if (Math.hypot(b.vx, b.vy) <= 4) { ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(o.aci) * (40 + o.guc * 160), b.y + Math.sin(o.aci) * (40 + o.guc * 160)); ctx.stroke(); ctx.setLineDash([]); bar(SX + 20, SY + SH + 14, 200, 14, o.guc, "#facc15"); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, 7); ctx.fill();
      yazi(`Delik ${Math.min(o.d + 1, 4)}/4 · Par ${d.par} · Vuruş ${o.vurus} · Toplam ${o.parFark >= 0 ? "+" : ""}${o.parFark} (en fazla +6)`, 480, 545, "800 16px sans-serif", "#bfdbfe");
    },
    skor: (o) => `⛳ ${o.d}/4`,
    gorev: () => "Topu sürükleyip bırak · ya da ← → yön, Boşluk basılı tut = güç",
  };

  // =========================================================
  // 96) Belgrad Go-Kart: ışık izi düellosu
  // =========================================================
  M.tron = {
    C: 48, R: 25, K: 18, X0: 48, Y0: 74,
    kur() { const o = { tur: 0, ben: 0, onlar: 0, t: 0 }; M.tron.yeni(o); return o; },
    yeni(o) {
      const { C, R } = M.tron; o.g = new Uint8Array(C * R); o.adimT = 0; o.bekle = 1.2;
      o.k = [{ x: 6, y: Math.floor(R / 2), d: [1, 0], ist: [1, 0], renk: "#22d3ee", ad: "Berkay", oyuncu: true, olu: false }, { x: C - 7, y: 6, d: [-1, 0], renk: "#f97316", ad: "Kurban", olu: false }, { x: C - 7, y: R - 7, d: [-1, 0], renk: "#a855f7", ad: "Burger", olu: false }];
      for (const k of o.k) o.g[k.y * C + k.x] = 1;
    },
    bos(o, x, y) { const { C, R } = M.tron; return x >= 0 && x < C && y >= 0 && y < R && !o.g[y * C + x]; },
    alan(o, x, y, lim) { const { C } = M.tron; const z = new Set(), q = [[x, y]]; while (q.length && z.size < lim) { const [a, b] = q.pop(); const k = b * C + a; if (z.has(k) || !M.tron.bos(o, a, b)) continue; z.add(k); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } return z.size; },
    guncelle(s, o, dt) {
      const { C, X0, Y0, K } = M.tron; const ben = o.k[0]; s.konus = { x: X0 + ben.x * K, y: Y0 + ben.y * K - 30 };
      o.t += dt;
      const y = G.yon(); if (y && !(y[0] === -ben.d[0] && y[1] === -ben.d[1])) ben.ist = y;
      if (G.tik) { const dx = G.tik.x - (X0 + ben.x * K), dy = G.tik.y - (Y0 + ben.y * K); const d = ben.d[0] ? [0, Math.sign(dy) || 1] : [Math.sign(dx) || 1, 0]; ben.ist = d; }
      if (o.bekle > 0) { o.bekle -= dt; if (o.bekle <= 0 && o.sonra) { o.sonra = false; if (o.bitecek) return bitir(); M.tron.yeni(o); } return; }
      o.adimT += dt; const per = Math.max(0.055, 0.085 - o.tur * 0.008);
      while (o.adimT >= per) {
        o.adimT -= per;
        ben.d = ben.ist;
        for (const k of o.k.slice(1)) {
          if (k.olu) continue;
          const sec = [k.d, [k.d[1], -k.d[0]], [-k.d[1], k.d[0]]].map((d) => { const x = k.x + d[0], y = k.y + d[1]; if (!M.tron.bos(o, x, y)) return [d, -1]; let p = M.tron.alan(o, x, y, 25 + o.tur * 15); const dx = ben.x - x, dy = ben.y - y; p -= Math.hypot(dx, dy) * (0.08 + o.tur * 0.04); if (d === k.d) p += 3; return [d, p + Math.random() * 8]; }).sort((a, b) => b[1] - a[1]);
          const guvenli = sec.filter((q) => q[1] >= 0); k.d = guvenli.length > 1 && Math.random() < 0.1 ? rastgele(guvenli)[0] : sec[0][0];
        }
        for (const k of o.k) { if (k.olu) continue; k.x += k.d[0]; k.y += k.d[1]; }
        for (const k of o.k) { if (k.olu) continue; if (!M.tron.bos(o, k.x, k.y) || o.k.some((j) => j !== k && !j.olu && j.x === k.x && j.y === k.y)) { k.olu = true; parcaPatla(X0 + k.x * K, Y0 + k.y * K, k.renk, 14); if (k.oyuncu) yanlis(); else bip(300, 100, 0.2); } }
        for (const k of o.k) if (!k.olu) o.g[k.y * C + k.x] = o.k.indexOf(k) + 1;
        const sag = o.k.filter((k) => !k.olu);
        if (ben.olu || sag.length <= 1) {
          o.tur++;
          if (!ben.olu) { o.ben++; SES.burger(); mesaj(`🏁 Tur senin (${o.ben}-${o.onlar})`, 1.4); if (o.ben === 1) anlat("Burger: 'Belgrad'da go-kart'a gideriz, offf Belgrad'da ne yeriz onu.'"); if (o.ben >= 3) o.bitecek = true; }
          else { o.onlar++; mesaj(`💥 Çarptın (${o.ben}-${o.onlar})`, 1.4); if (o.onlar >= 3) return ol("Belgrad'da go-kartı Kurban kazandı"); }
          o.bekle = 1.5; o.sonra = true; return;
        }
      }
    },
    ciz(s, o) {
      const { C, R, K, X0, Y0 } = M.tron;
      zemin("#020617", "#0f172a");
      ctx.strokeStyle = "rgba(56,189,248,.08)"; ctx.lineWidth = 1; for (let x = 0; x <= C; x++) { ctx.beginPath(); ctx.moveTo(X0 + x * K, Y0); ctx.lineTo(X0 + x * K, Y0 + R * K); ctx.stroke(); } for (let y = 0; y <= R; y++) { ctx.beginPath(); ctx.moveTo(X0, Y0 + y * K); ctx.lineTo(X0 + C * K, Y0 + y * K); ctx.stroke(); }
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3; ctx.strokeRect(X0, Y0, C * K, R * K);
      const RENK = ["", "#22d3ee", "#f97316", "#a855f7"];
      for (let i = 0; i < C * R; i++) if (o.g[i]) { ctx.fillStyle = RENK[o.g[i]]; ctx.fillRect(X0 + (i % C) * K + 2, Y0 + Math.floor(i / C) * K + 2, K - 4, K - 4); }
      for (const k of o.k) if (!k.olu) emoji("🏎️", X0 + k.x * K + K / 2, Y0 + k.y * K + K / 2, 22, Math.atan2(k.d[1], k.d[0]) + Math.PI);
      yazi(`Berkay ${o.ben} - ${o.onlar} Ekip · ilk 3`, 480, 540, "900 18px sans-serif", "#a5f3fc");
    },
    skor: (o) => `🏎️ ${o.ben}-${o.onlar}`,
    gorev: () => "Ok tuşları ile dön (ya da dönmek istediğin tarafa dokun). Kimsenin izine çarpma, son kalan kazanır",
  };

  // =========================================================
  // 97) Sınırsız Lunapark: langırt
  // =========================================================
  M.langirt = {
    HEDEF: 5000,
    TAMPON: [[330, 200, 34, 100], [480, 150, 34, 150], [630, 200, 34, 100], [480, 300, 28, 250], [380, 330, 24, 75], [580, 330, 24, 75]],
    kur() { const o = { skor: 0, top: 3, b: null, sol: 0, sag: 0, t: 0, isik: [] }; M.langirt.yeniTop(o); return o; },
    yeniTop(o) { o.b = { x: 700, y: 300, vx: 0, vy: 0, bekle: 1 }; },
    PAL: { sol: [404, 470], sag: [636, 470], L: 100 },
    palet(P, taraf, pv) { const [px, py] = P[taraf], yon = taraf === "sol" ? 1 : -1, a = 0.45 - pv * 0.9; return [px, py, px + Math.cos(a) * P.L * yon, py + Math.sin(a) * P.L]; },
    guncelle(s, o, dt) {
      const P = M.langirt.PAL; s.konus = { x: 120, y: 300 };
      o.t += dt;
      const solB = G.tus.sol || (G.imlec.bas && G.imlec.x < 480), sagB = G.tus.sag || G.tus.at || (G.imlec.bas && G.imlec.x >= 480);
      const solHiz = (solB ? 1 : 0) - o.sol, sagHiz = (sagB ? 1 : 0) - o.sag;
      o.sol = kenar(o.sol + Math.sign(solHiz) * dt * 12, 0, 1); o.sag = kenar(o.sag + Math.sign(sagHiz) * dt * 12, 0, 1);
      const b = o.b;
      if (b.bekle > 0) { b.bekle -= dt; if (b.bekle <= 0) { b.vx = -60 - Math.random() * 80; b.vy = -900; } return; }
      for (let k = 0; k < 6; k++) {
        const h = dt / 6;
        b.vy += 700 * h; b.x += b.vx * h; b.y += b.vy * h;
        if (b.x < 250) { b.x = 250; b.vx = Math.abs(b.vx) * 0.85; } if (b.x > 790) { b.x = 790; b.vx = -Math.abs(b.vx) * 0.85; } if (b.y < 70) { b.y = 70; b.vy = Math.abs(b.vy) * 0.85; }
        // eğik duvarlar (paletlere doğru)
        if (b.y > 330 && b.y < 470) {
          const solX = 250 + (b.y - 330) * 1.1, sagX = 790 - (b.y - 330) * 1.1;
          for (const [kos, nx] of [[b.x < solX + 11, 0.673], [b.x > sagX - 11, -0.673]]) { if (!kos) continue; const ny = -0.74; b.x = nx > 0 ? solX + 11 : sagX - 11; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.5 * v * nx; b.vy -= 1.5 * v * ny; } }
        }
        for (const [tx, ty, tr, puan] of M.langirt.TAMPON) { const dx = b.x - tx, dy = b.y - ty, d = Math.hypot(dx, dy); if (d < tr + 11) { const nx = dx / d, ny = dy / d; b.x = tx + nx * (tr + 11); b.y = ty + ny * (tr + 11); const v = b.vx * nx + b.vy * ny; b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; b.vx += nx * 120; b.vy += ny * 120; o.skor += puan; o.isik.push({ x: tx, y: ty, t: 0.2 }); bip(600 + puan * 2, 900, 0.04, "square", 0.04); } }
        for (const [taraf, pv, aktifHiz] of [["sol", o.sol, solHiz], ["sag", o.sag, sagHiz]]) {
          const [px, py, ex, ey] = M.langirt.palet(P, taraf, pv), ax = ex - px, ay = ey - py, L2 = ax * ax + ay * ay;
          const t = kenar(((b.x - px) * ax + (b.y - py) * ay) / L2, 0, 1), cx = px + ax * t, cy = py + ay * t, dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
          if (d < 18 && d > 0) { const nx = dx / d, ny = dy / d; b.x = cx + nx * 18; b.y = cy + ny * 18; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.5 * v * nx; b.vy -= 1.5 * v * ny; } if (aktifHiz > 0 && pv < 1) { b.vy -= 500 + 600 * t; b.vx += (taraf === "sol" ? 1 : -1) * 120 * (t - 0.5); } }
        }
        const v = Math.hypot(b.vx, b.vy); if (v > 1300) { b.vx *= 1300 / v; b.vy *= 1300 / v; }
      }
      o.isik.forEach((i) => (i.t -= dt)); o.isik = o.isik.filter((i) => i.t > 0);
      if (o.skor >= 2000 && !o.a1) { o.a1 = true; anlat("İbo: 'Tuzla'da 800 TL'ye gün boyu sınırsız.' Berkay: 'Sınırsız deme, dayanamam.'"); }
      if (o.skor >= M.langirt.HEDEF) { mesaj("🎡 Rekor! Gün boyu sınırsız hak edildi", 2.4); return bitir(); }
      if (b.y > VH + 20) { o.top--; yanlis(); soyle("Top kaçtı aq", 1.2); if (o.top <= 0) return ol(`Toplar bitti, ${o.skor} puan`); M.langirt.yeniTop(o); }
    },
    ciz(s, o) {
      const P = M.langirt.PAL;
      zemin("#3b0764", "#1e1b4b");
      yuvarlak(240, 60, 560, 500, 30, "#4c1d95");
      ctx.strokeStyle = "#c4b5fd"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(250, 330); ctx.lineTo(404, 470); ctx.moveTo(790, 330); ctx.lineTo(636, 470); ctx.stroke();
      for (const [tx, ty, tr, puan] of M.langirt.TAMPON) { const yan = o.isik.some((i) => i.x === tx && i.y === ty); ctx.fillStyle = yan ? "#fde047" : "#f472b6"; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 7); ctx.fill(); yazi(String(puan), tx, ty + 6, "900 15px sans-serif", "#3b0764"); }
      emoji("🎡", 480, 110, 40);
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 14; ctx.lineCap = "round";
      for (const [taraf, pv] of [["sol", o.sol], ["sag", o.sag]]) { const [px, py, ex, ey] = M.langirt.palet(P, taraf, pv); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke(); }
      ctx.fillStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(o.b.x, o.b.y, 11, 0, 7); ctx.fill();
      yazi(`${o.skor}`, 880, 140, "900 34px ui-monospace,monospace", "#fde68a"); yazi(`/ ${M.langirt.HEDEF}`, 880, 170, "800 16px sans-serif");
      kalpler(o.top, 3, 840, 210, "⚪", "▫️");
      berkayCiz(120, 520, 120);
    },
    skor: (o) => `🎡 ${o.skor}`,
    gorev: () => "← sol palet, → / Z sağ palet (ya da ekranın sol/sağ yarısına bas). Topu düşürme",
  };

  // =========================================================
  // 98) 100K'lık Plaza: asansörü yönet
  // =========================================================
  M.asansor = {
    KAT: 6, Y0: 500, H: 72,
    kur() { const o = { kat: 0, y: 0, hedefKat: 0, kapi: 0, ic: [], bekleyen: [], teslim: 0, kizgin: 0, zaman: 1, t: 0 }; return o; },
    katY: (k) => M.asansor.Y0 - k * M.asansor.H,
    guncelle(s, o, dt) {
      const m = M.asansor; s.konus = { x: 120, y: 260 };
      o.t += dt; o.zaman -= dt;
      if (o.zaman <= 0) { const k = Math.floor(Math.random() * m.KAT); let h = Math.floor(Math.random() * (m.KAT - 1)); if (h >= k) h++; o.bekleyen.push({ k, h, sabir: Math.max(11, 19 - o.teslim * 0.4), e: rastgele(["👔", "👩‍💼", "🧑‍💻", "👨‍🔧", "🧑‍🍳", "📦"]) }); o.zaman = Math.max(1.6, 3.4 - o.teslim * 0.09) + Math.random(); }
      const yuk = G.yon(); if (yuk && yuk[1]) o.hedefKat = kenar(o.hedefKat - yuk[1], 0, m.KAT - 1);
      if (G.sayi >= 1 && G.sayi <= m.KAT) o.hedefKat = G.sayi - 1;
      if (G.tik) for (let k = 0; k < m.KAT; k++) if (Math.abs(G.tik.y - (m.katY(k) - 30)) < 34 && G.tik.x > 300) o.hedefKat = k;
      const hedefY = o.hedefKat * m.H, fark = hedefY - o.y;
      if (Math.abs(fark) > 1) { o.y += Math.sign(fark) * Math.min(Math.abs(fark), 260 * dt); o.kapi = 0; }
      else {
        o.y = hedefY; o.kat = o.hedefKat; o.kapi += dt; if (o.kapi > 0.9) { o.kapi = 0.2; o.acildi = false; }
        if (o.kapi > 0.25 && !o.acildi) {
          o.acildi = true;
          const inen = o.ic.filter((p) => p.h === o.kat); if (inen.length) { o.teslim += inen.length; SES.burger(); mesaj(`🛗 ${inen.length} kişi indi (${o.teslim}/20)`, 0.9); if (o.teslim >= 6 && o.teslim - inen.length < 6) anlat("İbo: 'Sen kaç alıyon, 8000₺.' Alihan: 'Burada bir ömür çalışırım.'"); if (o.teslim >= 14 && o.teslim - inen.length < 14) anlat("Mesai bitiyor. Herkes aynı anda iniyor."); }
          o.ic = o.ic.filter((p) => p.h !== o.kat);
          const binen = o.bekleyen.filter((p) => p.k === o.kat).slice(0, 6 - o.ic.length); o.ic.push(...binen); o.bekleyen = o.bekleyen.filter((p) => !binen.includes(p));
          if (o.teslim >= 20) { mesaj("🏢 Plazada mesai bitti. 100K hak edildi", 2.4); return bitir(); }
        }
      }
      if (Math.abs(fark) > 1) o.acildi = false;
      for (const p of o.bekleyen) { p.sabir -= dt; if (p.sabir <= 0 && !p.gitti) { p.gitti = true; o.kizgin++; yanlis(); soyle("Merdivenden gidiyorum!", 1.2); } }
      o.bekleyen = o.bekleyen.filter((p) => !p.gitti);
      if (o.kizgin >= 3) return ol("Müşteriler şikayet etti, 100K'lık iş gitti");
    },
    ciz(s, o) {
      const m = M.asansor;
      zemin("#0f172a", "#1e293b");
      for (let k = 0; k < m.KAT; k++) { const y = m.katY(k); ctx.fillStyle = "#334155"; ctx.fillRect(300, y, 560, 4); yazi(k === 0 ? "Zemin" : `${k}. kat`, 340, y - 26, "800 14px sans-serif", "#94a3b8"); }
      yuvarlak(440, 60, 90, 444, 6, "#020617");
      const ay = m.Y0 - o.y - 66; yuvarlak(444, ay, 82, 62, 6, "#94a3b8"); o.ic.forEach((p, i) => emoji(p.e, 456 + (i % 3) * 28, ay + 18 + Math.floor(i / 3) * 26, 18)); yazi(String(o.hedefKat), 485, ay - 6, "900 14px sans-serif", "#fde68a");
      const katSay = {}; for (const p of o.bekleyen) { const i = (katSay[p.k] = (katSay[p.k] || 0) + 1) - 1; const x = 570 + i * 50, y = m.katY(p.k) - 30; emoji(p.e, x, y, 30); yazi(String(p.h), x + 16, y - 12, "900 13px sans-serif", "#fde68a"); bar(x - 18, y + 20, 36, 5, p.sabir / 19, p.sabir < 4 ? "#ef4444" : "#22c55e"); }
      o.ic.forEach((p, i) => yazi(`→ ${p.h}`, 230, 140 + i * 24, "800 16px sans-serif", "#bae6fd")); yazi("Asansörde:", 230, 115, "800 14px sans-serif", "#94a3b8");
      yazi(`${o.teslim}/20`, 880, 140, "900 26px sans-serif", "#fde68a"); kalpler(3 - o.kizgin, 3, 830, 180, "🙂", "😡");
      berkayCiz(110, 520, 120);
    },
    skor: (o) => `🛗 ${o.teslim}/20`,
    gorev: () => "⬆ ⬇ ya da 1-6 ile kat seç (ya da kata dokun). Bekleyenlerin üstündeki sayı gideceği kat",
  };

  // =========================================================
  // 99) Pecado'da 4 Katlı Ev: daralan alanda son kalan
  // =========================================================
  M.pubg = {
    kur() {
      const o = { x: 480, y: 300, can: 100, mermi: [], dm: [], t: 0, ates: 0, alan: { x: 480, y: 300, r: 520, hr: 520 }, daralt: 8, olen: 0 };
      o.d = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return { x: 480 + Math.cos(a) * 340, y: 300 + Math.sin(a) * 220, can: 3, hedef: null, ates: 1 + Math.random() * 2, e: rastgele(["🪖", "🥷", "🧟", "🤠"]) }; });
      return o;
    },
    guncelle(s, o, dt) {
      s.konus = { x: o.x, y: o.y - 40 };
      o.t += dt; o.ates -= dt;
      let dx = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0), dy = (G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0);
      if (G.imlec.bas) { const ax = G.imlec.x - o.x, ay = G.imlec.y - o.y, d = Math.hypot(ax, ay); if (d > 20) { dx = ax / d; dy = ay / d; } }
      const d0 = Math.hypot(dx, dy) || 1; o.x = kenar(o.x + (dx / d0) * 230 * dt, 30, VW - 30); o.y = kenar(o.y + (dy / d0) * 230 * dt, 80, VH - 30);
      // otomatik nişan: en yakın düşmana Z / Boşluk / dokununca
      const yak = o.d.filter((e) => !e.olu).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      if ((G.tus.at || G.sec || G.tik) && o.ates <= 0 && yak) { const a = G.tik ? Math.atan2(G.tik.y - o.y, G.tik.x - o.x) : Math.atan2(yak.y - o.y, yak.x - o.x) + (Math.random() - 0.5) * 0.1; o.mermi.push({ x: o.x, y: o.y, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700 }); o.ates = 0.28; bip(800, 300, 0.04, "square", 0.04); }
      for (const m of o.mermi) { m.x += m.vx * dt; m.y += m.vy * dt; for (const e of o.d) if (!e.olu && !m.bitti && Math.hypot(m.x - e.x, m.y - e.y) < 22) { m.bitti = true; e.can--; if (e.can <= 0) { e.olu = true; o.olen++; SES.burger(); parcaPatla(e.x, e.y, "#f87171", 14); mesaj(`🎯 ${8 - o.olen} kişi kaldı`, 1); if (o.olen === 3) anlat("Kurban: 'Alihan Pecado'daki evden çıkarsa atıcam.' Alihan: 'Siksen gelmem.'"); if (o.olen === 6) anlat("Son çember. 8x dürbün takılı, scoot zamanı."); } } }
      o.mermi = o.mermi.filter((m) => !m.bitti && m.x > 0 && m.x < VW && m.y > 0 && m.y < VH);
      // alan
      o.daralt -= dt; if (o.daralt <= 0) { o.alan.hr = Math.max(110, o.alan.hr * 0.72); o.daralt = 9; mesaj("⚠️ Alan daralıyor", 1.1); }
      o.alan.r += (o.alan.hr - o.alan.r) * Math.min(1, dt * 0.35);
      for (const e of o.d) {
        if (e.olu) continue;
        const ia = Math.hypot(e.x - o.alan.x, e.y - o.alan.y) > o.alan.r - 30;
        const hx = ia ? o.alan.x : o.x + Math.cos(o.t + e.can) * 160, hy = ia ? o.alan.y : o.y + Math.sin(o.t * 1.3 + e.can) * 120;
        const ax = hx - e.x, ay = hy - e.y, d = Math.hypot(ax, ay) || 1; e.x += (ax / d) * 95 * dt; e.y += (ay / d) * 95 * dt;
        e.ates -= dt; if (e.ates <= 0 && Math.hypot(e.x - o.x, e.y - o.y) < 420) { const a = Math.atan2(o.y - e.y, o.x - e.x) + (Math.random() - 0.5) * 0.35; o.dm.push({ x: e.x, y: e.y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330 }); e.ates = 1.5 + Math.random() * 1.6; }
      }
      for (const m of o.dm) { m.x += m.vx * dt; m.y += m.vy * dt; if (!m.bitti && Math.hypot(m.x - o.x, m.y - o.y) < 18) { m.bitti = true; o.can -= 9; salla(0.12); bip(150, 80, 0.1, "sawtooth", 0.06); } }
      o.dm = o.dm.filter((m) => !m.bitti && m.x > -20 && m.x < VW + 20 && m.y > -20 && m.y < VH + 20);
      if (Math.hypot(o.x - o.alan.x, o.y - o.alan.y) > o.alan.r) { o.can -= dt * 12; if (Math.random() < dt * 2) soyle("Alanın dışındasın!", 0.8); }
      if (o.can <= 0) return ol(`#${8 - o.olen + 1}. oldun. Pecado'da pusu yediniz`);
      if (o.olen >= 8) { mesaj("🍗 WINNER WINNER CHICKEN DINNER", 2.6); return bitir(); }
    },
    ciz(s, o) {
      zemin("#a16207", "#713f12");
      ctx.fillStyle = "#65a30d"; ctx.beginPath(); ctx.arc(o.alan.x, o.alan.y, o.alan.r, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(o.alan.x, o.alan.y, o.alan.hr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (const [x, y] of [[200, 160], [760, 170], [260, 440], [700, 430], [480, 300]]) emoji("🏚️", x, y, 54);
      for (const e of o.d) if (!e.olu) { emoji(e.e, e.x, e.y, 30); bar(e.x - 15, e.y - 24, 30, 4, e.can / 3, "#ef4444"); }
      ctx.fillStyle = "#fde68a"; for (const m of o.mermi) ctx.fillRect(m.x - 3, m.y - 3, 6, 6);
      ctx.fillStyle = "#ef4444"; for (const m of o.dm) ctx.fillRect(m.x - 3, m.y - 3, 6, 6);
      berkayCiz(o.x, o.y + 24, 54);
      bar(330, 530, 300, 16, o.can / 100, o.can < 30 ? "#ef4444" : "#22c55e"); yazi(`❤️ ${Math.max(0, Math.round(o.can))}`, 480, 522, "800 14px sans-serif");
      yazi(`Kalan: ${8 - o.olen}`, 860, 140, "900 22px sans-serif", "#fef3c7");
    },
    skor: (o) => `🎯 ${o.olen}/8`,
    gorev: () => "Ok / WASD ya da parmakla yürü. Z / Boşluk en yakına ateş, ya da hedefe dokun. Yeşil alanda kal",
  };

  // =========================================================
  // 100) FİNAL II: Grup Toplantısı (sıra tabanlı + zamanlama)
  // =========================================================
  M.final2 = {
    DUSMAN: [
      { ad: "Kurban", e: "😏", can: 60, guc: 10, hamle: ["12 TL nedir aq", "Kölem nasıl beğendin mi", "Labanzubu"] },
      { ad: "Alihan", e: "🧥", can: 75, guc: 12, hamle: ["8K Ceket", "Rabona pası", "24 saat çalış"] },
      { ad: "Burger", e: "🍔", can: 85, guc: 13, hamle: ["Eğrelti otu", "Kalistenik çevirme", "3,5 saat uyku"] },
      { ad: "Salih", e: "🍞", can: 95, guc: 15, hamle: ["Baranlarla yapak", "Forvetamcığım tuttu", "Aramayın amk"] },
      { ad: "İbo", e: "🤓", can: 130, guc: 17, hamle: ["101. MADDE", "05:17 alarmı", "Has amele"] },
    ],
    MENU: ["⚔️ Kasksız 85", "🛡️ Saf Kalp", "🍔 Burger ye", "⚽ Rıdo'nun Topu"],
    MK: (i) => ({ x: 60 + i * 215, y: 430, w: 200, h: 64 }),
    kur(s) { const ilk = s && s.finalFaz2 ? s.finalFaz2 : 0; const o = { i: ilk, can: 100, burger: 3, ozel: 0, faz: "menu", sec: 0, t: 0, yazi: "", savun: false }; M.final2.dusman(o); return o; },
    dusman(o) { const d = M.final2.DUSMAN[o.i]; o.d = { ...d, max: d.can }; o.faz = "giris"; o.t = 0; o.yazi = `${d.e} ${d.ad} toplantıya katıldı!`; },
    guncelle(s, o, dt) {
      s.konus = { x: 200, y: 260 };
      o.t += dt;
      if (o.faz === "giris" || o.faz === "mesaj") { if (o.t > (o.faz === "giris" ? 1.6 : 1.3) || (o.t > 0.5 && onay())) { o.t = 0; o.faz = o.sonraki || "menu"; o.sonraki = null; if (o.faz === "dusmanSira") M.final2.dusmanBasla(o); } return; }
      if (o.faz === "menu") {
        if (G.sol) o.sec = (o.sec + 3) % 4; if (G.sag) o.sec = (o.sec + 1) % 4;
        let c = null; if (G.sayi >= 1 && G.sayi <= 4) c = G.sayi - 1; for (let i = 0; i < 4; i++) if (icinde(G.tik, M.final2.MK(i))) c = i; if (c == null && onay()) c = o.sec;
        if (c == null) return; o.sec = c;
        if (c === 2 && o.burger <= 0) { soyle("Burger kalmadı", 1); return; }
        if (c === 3 && o.ozel < 1) { soyle("Top daha dolmadı", 1); return; }
        if (c === 1) { o.savun = true; o.ozel = Math.min(1, o.ozel + 0.34); M.final2.mesaj(o, "🛡️ 'Benim saf bir kalbim var.' Savunmadasın, top doluyor.", "dusmanSira"); return; }
        if (c === 2) { o.burger--; o.can = Math.min(100, o.can + 40); SES.burger(); M.final2.mesaj(o, "🍔 Burger yendi, +40 can. 'Fizik hâlâ sağlam.'", "dusmanSira"); return; }
        o.faz = "vurus"; o.t = 0; o.ibre = 0; o.ozelVurus = c === 3; if (c === 3) o.ozel = 0; return;
      }
      if (o.faz === "vurus") {
        o.ibre = (o.t * (1.25 + o.i * 0.12)) % 2; const p = o.ibre > 1 ? 2 - o.ibre : o.ibre;
        if (onay() || G.tik || o.t > 6) {
          const yakin = 1 - Math.abs(p - 0.5) * 2; const carpan = yakin > 0.9 ? 2 : yakin > 0.6 ? 1.3 : yakin > 0.3 ? 0.8 : 0.4;
          const hasar = Math.round((o.ozelVurus ? 34 : 15) * carpan); o.d.can -= hasar; SES.vurus(); salla(0.15); parcaPatla(720, 250, "#fbbf24", 14);
          if (!o.ozelVurus) o.ozel = Math.min(1, o.ozel + 0.2);
          const not = carpan >= 2 ? "KRİTİK! 85'i gördüm 85!" : carpan > 1 ? "İyi vuruş" : carpan > 0.5 ? "Sıyırdı" : "Iska gibi";
          if (o.d.can <= 0) { M.final2.yenildi(s, o); return; }
          M.final2.mesaj(o, `${o.ozelVurus ? "⚽ Rıdo'nun topu" : "⚔️ Kasksız 85"}: ${not} (-${hasar})`, "dusmanSira"); return;
        }
        return;
      }
      if (o.faz === "dusman") {
        // düşmanın saldırısı: halka küçülürken tam yeşildeyken bas = blok
        const sure = M.final2.sure(o); const k = o.t / sure;
        if ((onay() || G.tik) && !o.basti) { o.basti = true; o.fark = k - 1; o.blok = Math.abs(k - 1) < 0.2 + (o.savun ? 0.08 : 0); if (o.blok) { SES.vurus(); mesaj("🛡️ BLOK!", 0.8); } }
        if (k >= 1.3 || (o.basti && k >= 1)) {
          let h = o.d.guc + Math.floor(Math.random() * 5); if (o.savun) h = Math.round(h * 0.5); if (o.blok) h = Math.round(h * 0.25);
          o.can -= h; if (h > 0) yanlis();
          o.savun = false; o.basti = false; const blok = o.blok; o.blok = false;
          if (o.can <= 0) return ol(`${o.d.ad} kazandı: '${o.d.son}'`);
          o.vuruldu = (o.vuruldu || 0) + 1;
          const not = blok ? "🛡️ BLOK!" : o.fark == null ? "(basmadın)" : o.fark < 0 ? "(erken bastın)" : "(geç bastın)"; o.fark = null;
          M.final2.mesaj(o, `${o.d.e} ${o.d.ad}: "${o.d.son}" ${not} (-${h})`, "menu");
        }
      }
    },
    sure: (o) => Math.max(1.1, 1.7 - o.i * 0.12),
    dusmanBasla(o) { o.faz = "dusman"; o.t = 0; o.d.son = rastgele(o.d.hamle); o.basti = false; o.blok = false; },
    mesaj(o, y, sonra) { o.yazi = y; o.faz = "mesaj"; o.t = 0; o.sonraki = sonra; },
    yenildi(s, o) {
      SES.burger(); parcaPatla(720, 250, "#4ade80", 30);
      const ad = o.d.ad; o.i++; s.finalFaz2 = o.i;
      if (o.i >= M.final2.DUSMAN.length) { mesaj("🏆 Grup toplantısı bitti. Berkay yaptı.", 3); return bitir(); }
      o.can = Math.min(100, o.can + 30); o.burger = Math.min(3, o.burger + 1);
      if (o.i === 2) anlat("Yarısı gitti. Kalanlar daha sert."); if (o.i === 4) anlat("Son rakip. 101. maddeyi yazan adam: İbo.");
      const d = M.final2.DUSMAN[o.i]; o.d = { ...d, max: d.can };
      M.final2.mesaj(o, `✅ ${ad} toplantıdan çıktı! +30 can, +1 burger, kayıt noktası. Sırada ${d.e} ${d.ad}.`, "menu");
    },
    ciz(s, o) {
      zemin("#1e1b4b", "#0f172a");
      yuvarlak(560, 110, 340, 26, 13, "rgba(0,0,0,.4)"); bar(564, 114, 332, 18, Math.max(0, o.d.can) / o.d.max, "#ef4444"); yazi(`${o.d.e} ${o.d.ad} ${Math.max(0, o.d.can)}/${o.d.max}`, 730, 102, "900 18px sans-serif");
      emoji(o.d.e, 730, 240, 130 + Math.sin(o.t * 3) * 4);
      berkayCiz(230, 400, 200);
      yuvarlak(60, 110, 340, 26, 13, "rgba(0,0,0,.4)"); bar(64, 114, 332, 18, Math.max(0, o.can) / 100, o.can < 30 ? "#f97316" : "#22c55e"); yazi(`Berkay ${Math.max(0, Math.round(o.can))}/100 · 🍔×${o.burger}`, 230, 102, "900 18px sans-serif");
      bar(64, 144, 200, 10, o.ozel, "#38bdf8"); yazi("⚽", 280, 154, "16px sans-serif");
      yazi(`Rakip ${o.i + 1}/5`, 480, 550, "800 14px sans-serif", "#a5b4fc");
      if (o.faz === "menu") for (let i = 0; i < 4; i++) dugmeCiz(M.final2.MK(i), `${i + 1}) ${M.final2.MENU[i]}`, i === 3 && o.ozel < 1 ? "#1e293b" : i === 2 && o.burger <= 0 ? "#1e293b" : "#4338ca", i === o.sec, "800 16px sans-serif");
      if (o.faz === "vurus") { const p = o.ibre > 1 ? 2 - o.ibre : o.ibre; yuvarlak(180, 450, 600, 30, 15, "#1e293b"); yuvarlak(180 + 600 * 0.45 - 30, 450, 60, 30, 8, "#22c55e"); yuvarlak(180 + 600 * 0.3, 450, 600 * 0.4, 30, 8, "rgba(250,204,21,.35)"); yuvarlak(180 + p * 600 - 4, 440, 8, 50, 4, "#fff"); yazi("Ortadayken vur! (Boşluk / dokun)", 480, 430, "800 16px sans-serif", "#fde68a"); }
      if (o.faz === "dusman") {
        const sure = M.final2.sure(o), k = Math.min(1.3, o.t / sure);
        ctx.fillStyle = "rgba(34,197,94,.25)"; ctx.beginPath(); const pay = (0.2 + (o.savun ? 0.08 : 0)) * 160; ctx.arc(230, 300, 50 + pay, 0, 7); ctx.arc(230, 300, Math.max(0, 50 - pay), 0, 7, true); ctx.fill(); ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(230, 300, 50, 0, 7); ctx.stroke();
        ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(230, 300, Math.max(4, 50 + (1 - k) * 160), 0, 7); ctx.stroke();
        yazi(`${o.d.e} "${o.d.son}"`, 600, 440, "900 26px sans-serif", "#fca5a5"); yazi("Kırmızı halka yeşil bölgedeyken BAS = blok", 480, 480, "800 16px sans-serif", "#fde68a");
      }
      if (o.faz === "mesaj" || o.faz === "giris") { yuvarlak(80, 430, 800, 80, 16, "rgba(0,0,0,.6)"); ctx.font = "800 18px sans-serif"; A.satirSar(o.yazi, 760).slice(0, 2).forEach((l, i) => yazi(l, 480, 465 + i * 26, "800 18px sans-serif")); }
    },
    skor: (o) => `👥 ${o.i}/5`,
    gorev: (o) => (o.faz === "menu" ? "1-4 ya da ← → + Boşluk ile seç" : o.faz === "vurus" ? "İbre ortadayken vur" : o.faz === "dusman" ? "Kırmızı halka yeşil bölgedeyken bas" : "Boşluk ile devam"),
  };

  return M;
});
