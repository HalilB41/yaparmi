// macera-mini3b.js — Berkay: The Game, 61-70. bölümlerin oyunları.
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
  const basili = () => G.tus.zipla || G.tus.at || G.imlec.bas;
  const yanlis = () => { salla(0.2); bip(200, 90, 0.35, "sawtooth", 0.1); };
  const saat = (h) => `${String(Math.floor(h) % 24).padStart(2, "0")}:00`;
  const M = {};

  // =========================================================
  // 61) Köfteci Yusuf: siparişi eksiksiz hazırla
  // =========================================================
  M.siparis = {
    URUN: [["🍖", "Köfte"], ["🥖", "Ekmek"], ["🥗", "Piyaz"], ["🥛", "Ayran"], ["🍮", "Kadayıf"], ["🌶️", "Biber"], ["🍟", "Patates"], ["🥤", "Kola"]],
    RAF: (i) => ({ x: 70 + (i % 4) * 140, y: 330 + Math.floor(i / 4) * 105, w: 128, h: 92 }),
    SERVIS: { x: 660, y: 430, w: 230, h: 70 },
    kur() { const o = { n: 0, hata: 0, imlec: 0, t: 0 }; M.siparis.yeni(o); return o; },
    yeni(o) {
      const say = 3 + Math.min(4, Math.floor(o.n / 2)); o.ist = {};
      for (let i = 0; i < say; i++) { const u = Math.floor(Math.random() * (o.n < 2 ? 5 : 8)); o.ist[u] = (o.ist[u] || 0) + 1; }
      o.tepsi = []; o.sure = Math.max(9, 17 - o.n); o.sureMax = o.sure; o.burger = o.n >= 4 ? 2.5 + Math.random() * 3 : 1e9;
    },
    guncelle(s, o, dt) {
      s.konus = { x: 820, y: 260 };
      o.t += dt; o.sure -= dt; o.burger -= dt;
      if (o.burger <= 0 && o.tepsi.length) { const i = Math.floor(Math.random() * o.tepsi.length); const u = o.tepsi.splice(i, 1)[0]; soyle(`Burger ${M.siparis.URUN[u][1].toLowerCase()} yedi aq`, 1.6); o.burger = 4 + Math.random() * 4; }
      if (G.sol) o.imlec = (o.imlec + 7) % 8; if (G.sag) o.imlec = (o.imlec + 1) % 8;
      let ekle = null;
      if (G.sayi >= 1 && G.sayi <= 8) ekle = G.sayi - 1;
      for (let i = 0; i < 8; i++) if (icinde(G.tik, M.siparis.RAF(i))) ekle = i;
      if (G.zipla || G.sec) ekle = o.imlec;
      if (ekle != null) { if (o.tepsi.length < 9) { o.tepsi.push(ekle); bip(520, 640, 0.04, "triangle", 0.05); } }
      if (G.tus.asagi && !o.silBas && o.tepsi.length) { o.tepsi.pop(); o.silBas = true; } if (!G.tus.asagi) o.silBas = false;
      if (G.tik && G.tik.y > 150 && G.tik.y < 290 && G.tik.x > 300 && G.tik.x < 640) { const i = Math.floor((G.tik.x - 300) / 44); if (i >= 0 && i < o.tepsi.length) o.tepsi.splice(i, 1); }
      if (G.at || icinde(G.tik, M.siparis.SERVIS) || o.sure <= 0) {
        const say = {}; for (const u of o.tepsi) say[u] = (say[u] || 0) + 1;
        const tamam = o.sure > 0 && Object.keys({ ...say, ...o.ist }).every((k) => (say[k] || 0) === (o.ist[k] || 0));
        if (tamam) { o.n++; SES.burger(); mesaj(`✅ Sipariş ${o.n}/8 çıktı`, 1.2); if (o.n === 4) anlat("Burger kapıda: 'Ben de geleyim mi?' Kurban: 'Sen gelme, sonra burgerimi yiyor.'"); if (o.n === 6) anlat("Salih aradı: 'Ekmek kadayıfı, bol kaymaklı tahinli.'"); if (o.n >= 8) { mesaj("🍮 Bütün masalar doydu", 2); return bitir(); } }
        else { o.hata++; yanlis(); mesaj(o.sure <= 0 ? "⏰ Müşteri kalktı gitti" : "❌ Sipariş yanlış", 1.4); if (o.hata >= 3) return ol("Köfteci Yusuf'tan kovuldun"); }
        M.siparis.yeni(o);
      }
    },
    ciz(s, o) {
      zemin("#7c2d12", "#431407");
      yuvarlak(60, 90, 220, 210, 14, "#fef9c3"); yazi("SİPARİŞ", 170, 122, "900 20px sans-serif", "#7c2d12");
      Object.entries(o.ist).forEach(([u, n], i) => { emoji(M.siparis.URUN[u][0], 100, 155 + i * 30, 24); yazi(`${M.siparis.URUN[u][1]} ×${n}`, 190, 163 + i * 30, "800 17px sans-serif", "#422006"); });
      bar(70, 280, 200, 10, o.sure / o.sureMax, o.sure < 4 ? "#ef4444" : "#16a34a", "#d6d3d1");
      yuvarlak(290, 150, 360, 140, 70, "#a8a29e"); yazi("TEPSİ (dokununca çıkar)", 470, 142, "700 13px sans-serif", "#fed7aa");
      o.tepsi.forEach((u, i) => emoji(M.siparis.URUN[u][0], 322 + i * 44, 220, 38));
      for (let i = 0; i < 8; i++) { const r = M.siparis.RAF(i); dugmeCiz(r, "", "#78350f", i === o.imlec); emoji(M.siparis.URUN[i][0], r.x + r.w / 2, r.y + 38, 40); yazi(`${i + 1} ${M.siparis.URUN[i][1]}`, r.x + r.w / 2, r.y + 80, "700 14px sans-serif"); }
      dugmeCiz(M.siparis.SERVIS, "🛎️ SERVİS (Z)", "#16a34a");
      berkayCiz(820, 400, 110); if (o.n >= 4) emoji("🍔", 900, 330, 40);
      yazi(`${o.n}/8`, 760, 120, "900 30px sans-serif", "#fde68a");
      kalpler(3 - o.hata, 3, 720, 160);
    },
    skor: (o) => `🍖 ${o.n}/8`,
    gorev: () => "Ürün ekle: 1-8 / dokun / ← → + ⬆. ⬇ son ürünü çıkar. Z / SERVİS ile gönder",
  };

  // =========================================================
  // 62) Dünya Kupası Topu: topu duvarın üstünden bahçeye at
  // =========================================================
  M.firlat = {
    X0: 140, Y0: 440,
    kur() { const o = { n: 0, hata: 0, aci: 0.8, guc: 0, sarj: false, top: null, t: 0 }; M.firlat.hedefKur(o); return o; },
    hedefKur(o) { o.hx = 560 + Math.random() * 320; o.hw = Math.max(60, 120 - o.n * 10); o.duvar = 330 + Math.random() * 120; o.dh = 160 + Math.random() * 60 + o.n * 12; o.ruzgar = o.n >= 2 ? (Math.random() - 0.5) * (60 + o.n * 20) : 0; },
    guncelle(s, o, dt) {
      s.konus = { x: 140, y: 330 };
      o.t += dt;
      if (o.top) {
        const b = o.top; b.vy += 600 * dt; b.vx += o.ruzgar * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x > o.duvar - 16 && b.x < o.duvar + 16 && b.y > VH - 60 - o.dh) { o.top = null; return M.firlat.sonuc(o, false, "Duvara çarptı"); }
        if (b.y >= VH - 60) { o.top = null; const ic = b.x > o.hx - o.hw / 2 && b.x < o.hx + o.hw / 2; return M.firlat.sonuc(o, ic, ic ? "" : b.x < o.duvar ? "Bu tarafta kaldı" : "Bahçeyi ıskaladın"); }
        if (b.x > VW + 40) { o.top = null; return M.firlat.sonuc(o, false, "Komşunun çatısına gitti"); }
        return;
      }
      if (G.tus.sol) o.aci = Math.min(1.45, o.aci + dt * 0.9); if (G.tus.sag) o.aci = Math.max(0.2, o.aci - dt * 0.9);
      // fare / dokunma: topu sürükle-bırak (sapan)
      if (G.imlec.bas) { o.surukle = true; const dx = M.firlat.X0 - G.imlec.x, dy = M.firlat.Y0 - G.imlec.y; o.aci = kenar(Math.atan2(dy, Math.max(1, dx)), 0.2, 1.45); o.guc = kenar(Math.hypot(dx, dy) / 220, 0, 1); }
      else if (o.surukle) { o.surukle = false; if (o.guc > 0.08) M.firlat.at(o); return; }
      if (G.tus.zipla || G.tus.at) { o.sarj = true; o.guc = Math.min(1, o.guc + dt * 0.7); }
      else if (o.sarj) { o.sarj = false; M.firlat.at(o); }
    },
    at(o) { const v = 300 + o.guc * 520; o.top = { x: M.firlat.X0, y: M.firlat.Y0, vx: Math.cos(o.aci) * v, vy: -Math.sin(o.aci) * v }; o.guc = 0; SES.firlat(); },
    sonuc(o, iyi, neden) {
      if (iyi) { o.n++; SES.burger(); parcaPatla(o.hx, VH - 70, "#4ade80", 14); mesaj(`⚽ Top bahçede (${o.n}/6)`, 1.3); if (o.n === 2) anlat("Rüzgar çıktı. Bayrağa bak."); if (o.n === 4) anlat("Kızın kardeşi pencereden bakıyor. Bahçe daralıyor."); if (o.n >= 6) { mesaj("🏆 Dünya Kupası topu sahibine döndü", 2.2); return bitir(); } M.firlat.hedefKur(o); }
      else { o.hata++; yanlis(); mesaj("❌ " + neden, 1.3); if (o.hata >= 3) return ol("Top kayıp. Salih: 'Benim toplarla oynarız, herkese yeter'"); }
    },
    ciz(s, o) {
      zemin("#7dd3fc", "#bae6fd");
      ctx.fillStyle = "#65a30d"; ctx.fillRect(0, VH - 60, VW, 60);
      ctx.fillStyle = "#16a34a"; ctx.fillRect(o.hx - o.hw / 2, VH - 64, o.hw, 8); emoji("🏡", o.hx, VH - 110, 70);
      yuvarlak(o.duvar - 16, VH - 60 - o.dh, 32, o.dh, 4, "#a16207"); for (let y = VH - 60 - o.dh; y < VH - 60; y += 22) { ctx.fillStyle = "#854d0e"; ctx.fillRect(o.duvar - 16, y, 32, 2); }
      if (o.ruzgar) { yazi(`💨 ${o.ruzgar > 0 ? "→" : "←"} ${Math.abs(Math.round(o.ruzgar))}`, 480, 130, "900 22px sans-serif", "#0c4a6e"); }
      berkayCiz(100, VH - 60, 130);
      if (!o.top) {
        const v = 300 + Math.max(o.guc, 0.35) * 520; let x = M.firlat.X0, y = M.firlat.Y0, vx = Math.cos(o.aci) * v, vy = -Math.sin(o.aci) * v;
        ctx.fillStyle = "rgba(255,255,255,.8)";
        for (let i = 0; i < 9; i++) { for (let k = 0; k < 4; k++) { vy += 600 / 60; x += vx / 60; y += vy / 60; } ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
        emoji("⚽", M.firlat.X0, M.firlat.Y0, 34);
        bar(40, 160, 200, 14, o.guc, "#f97316"); yazi("Güç", 140, 150, "800 14px sans-serif", "#0c4a6e");
      } else emoji("⚽", o.top.x, o.top.y, 34, o.t * 8);
      yazi(`${o.n}/6`, 860, 130, "900 30px sans-serif", "#0c4a6e");
      kalpler(3 - o.hata, 3, 40, 110, "⚽", "❌");
    },
    skor: (o) => `⚽ ${o.n}/6`,
    gorev: () => "Topu sürükleyip bırak · ya da ← → açı, Boşluk basılı tut = güç",
  };

  // =========================================================
  // 63) Sınırsız Ayran: bardağı masada kaydır, hedefte dursun
  // =========================================================
  M.kaydir = {
    kur() { const o = { n: 0, hata: 0, guc: 0, yon: 1, sarj: false, b: null, t: 0, engel: [] }; M.kaydir.hedefKur(o); return o; },
    hedefKur(o) { o.hx = 560 + Math.random() * 260; o.hw = Math.max(46, 110 - o.n * 11); o.engel = o.n >= 3 ? [{ x: 400 + Math.random() * 120, y: 280 + (Math.random() < 0.5 ? -40 : 40) }] : []; o.ey = 280; },
    guncelle(s, o, dt) {
      s.konus = { x: 120, y: 200 };
      o.t += dt;
      if (o.b) {
        const b = o.b; b.x += b.v * dt; b.y += b.vy * dt; b.v = Math.max(0, b.v - 260 * dt); b.vy *= 0.98;
        for (const e of o.engel) if (Math.hypot(b.x - e.x, b.y - e.y) < 40) { b.v *= 0.3; b.vy = (b.y < e.y ? -1 : 1) * 80; }
        if (b.x > 880) { o.b = null; return M.kaydir.sonuc(o, false, "Masadan düştü, Kurban çekti"); }
        if (b.v <= 0) { o.b = null; const ic = Math.abs(b.x - o.hx) < o.hw / 2 && Math.abs(b.y - 280) < 40; return M.kaydir.sonuc(o, ic, b.x < o.hx ? "Kısa kaldı" : "Uzun gitti"); }
        return;
      }
      o.ey = 280 + (G.tus.zipla ? -1 : 0);
      if (basili()) { o.sarj = true; o.guc += o.yon * dt * (0.9 + o.n * 0.12); if (o.guc >= 1) { o.guc = 1; o.yon = -1; } if (o.guc <= 0) { o.guc = 0; o.yon = 1; } }
      else if (o.sarj) { o.sarj = false; o.b = { x: 150, y: 280, v: 140 + o.guc * 720, vy: 0 }; o.guc = 0; o.yon = 1; bip(300, 200, 0.2, "triangle", 0.05); }
    },
    sonuc(o, iyi, neden) {
      if (iyi) { o.n++; SES.burger(); mesaj(`🥛 Tam önüne (${o.n}/6)`, 1.2); if (o.n === 3) anlat("Masaya boş bardaklar dizildi. Arasından geçir."); if (o.n === 5) anlat("Garson bakıyor. Bir tane daha 'sınırsız' ayran."); if (o.n >= 6) { mesaj("🥛 Sınırsız ayran kampanyası sömürüldü", 2.2); return bitir(); } M.kaydir.hedefKur(o); }
      else { o.hata++; yanlis(); mesaj("❌ " + neden, 1.3); if (o.hata >= 3) return ol("Kurban fotoğrafladı: 'Sınırsız ayranı kullanıyor'"); }
    },
    ciz(s, o) {
      zemin("#292524", "#1c1917");
      yuvarlak(110, 200, 780, 160, 20, "#92400e"); ctx.fillStyle = "rgba(255,255,255,.06)"; for (let x = 120; x < 880; x += 60) ctx.fillRect(x, 205, 3, 150);
      ctx.fillStyle = "rgba(74,222,128,.35)"; ctx.fillRect(o.hx - o.hw / 2, 245, o.hw, 70); emoji("🍽️", o.hx, 280, 40);
      for (const e of o.engel) emoji("🥃", e.x, e.y, 40);
      if (o.b) emoji("🥛", o.b.x, o.b.y, 40); else emoji("🥛", 150, 280, 40);
      berkayCiz(80, 480, 110); emoji("📸", 880, 450, 50); yazi("Kurban", 880, 495, "700 14px sans-serif");
      bar(150, 420, 400, 18, o.guc, o.guc > 0.8 ? "#ef4444" : "#facc15"); yazi("Güç (basılı tut, bırak)", 350, 410, "700 14px sans-serif");
      yazi(`${o.n}/6`, 480, 140, "900 30px sans-serif", "#fde68a");
      kalpler(3 - o.hata, 3, 60, 110, "🥛", "💦");
    },
    skor: (o) => `🥛 ${o.n}/6`,
    gorev: () => "Basılı tut (Boşluk / Z / ekran), güç gidip geliyor. Doğru anda bırak",
  };

  // =========================================================
  // 64) Yanımda Ailem Var: babam bakmıyorken konuş
  // =========================================================
  M.isik = {
    ADIM: ["Numarayı çevir", "İş ilanını sor", "Maaşı sor", "Adres al", "Kapat"],
    kur() { return { adim: 0, ilerle: 0, can: 3, bak: false, uyar: 0, sayac: 2.5, t: 0, kor: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 260, y: 260 };
      o.t += dt; o.kor = Math.max(0, o.kor - dt);
      o.sayac -= dt;
      if (o.uyar > 0) { o.uyar -= dt; if (o.uyar <= 0) { o.bak = true; o.sayac = 1 + Math.random() * 1.6; } }
      else if (o.sayac <= 0) {
        if (o.bak) { o.bak = false; o.sayac = Math.max(0.9, 2.6 - o.adim * 0.3) + Math.random() * 2; }
        else { o.uyar = Math.max(0.28, 0.6 - o.adim * 0.07); bip(180, 160, 0.15, "sine", 0.06); if (Math.random() < 0.4) soyle("Baba: 'Öhö'", 0.8); }
      }
      const konus = basili();
      if (konus && o.bak && o.kor <= 0) { o.can--; yanlis(); o.kor = 1.2; soyle("Baba: 'Kiminle konuşuyon oğlum?'", 1.6); if (o.can <= 0) return ol("Babaya yakalandın. 'İbo sen arasana'"); }
      if (konus && !o.bak) { o.ilerle += dt * (0.45 - o.adim * 0.04); if (Math.random() < dt * 6) bip(400 + Math.random() * 200, 300, 0.03, "square", 0.02); }
      if (o.ilerle >= 1) { o.adim++; o.ilerle = 0; SES.burger(); if (o.adim === 2) anlat("Baba kumandayı aldı. Haber saati, her an dönebilir."); if (o.adim === 4) anlat("Son adım. İbo grupta bekliyor: 'Aradın mı?'"); if (o.adim >= 5) { mesaj("📞 İş görüşmesi ayarlandı", 2.2); return bitir(); } }
    },
    ciz(s, o) {
      zemin("#78350f", "#451a03");
      yuvarlak(560, 120, 340, 250, 20, "#1e1b4b"); yazi("📺 Akşam haberleri", 730, 160, "800 18px sans-serif", "#c7d2fe");
      emoji("🛋️", 730, 420, 160);
      emoji(o.bak ? "😠" : o.uyar > 0 ? "😐" : "📺", 730, o.bak ? 300 : 280, o.bak ? 110 : 70);
      if (!o.bak && o.uyar <= 0) { yazi("Baba TV izliyor", 730, 220, "800 18px sans-serif", "#a7f3d0"); emoji("👴", 730, 340, 80); }
      if (o.uyar > 0) yazi("👀 ÖHÖ!", 730, 220, "900 30px sans-serif", "#fde047");
      if (o.bak) yazi("BAKIYOR!", 730, 220, "900 34px sans-serif", "#f87171");
      berkayCiz(260, 500, 150); emoji(basili() ? "📱" : "🫥", 320, 400, 46);
      yuvarlak(60, 80, 420, 110, 18, "rgba(0,0,0,.45)");
      yazi(`${o.adim + 1}/5 · ${M.isik.ADIM[Math.min(o.adim, 4)]}`, 270, 120, "900 22px sans-serif", "#fde68a");
      bar(90, 150, 360, 16, o.ilerle, "#22c55e");
      kalpler(o.can, 3, 60, 230, "📱", "💀");
    },
    skor: (o) => `📞 ${o.adim}/5`,
    gorev: () => "Basılı tut = konuş. Baba dönmeden (👀) bırak",
  };

  // =========================================================
  // 65) Erken Gelen Temizler: evi paspasla
  // =========================================================
  M.paspas = {
    C: 24, R: 11, X0: 60, Y0: 110, K: 35,
    kur() { const m = M.paspas, o = { x: 480, y: 300, kir: [], t: 0, sure: 45, ayak: [] }; for (let i = 0; i < m.C * m.R; i++) o.kir.push(Math.random() < 0.85 ? 1 : 0); o.ilk = o.kir.reduce((a, b) => a + b, 0); return o; },
    guncelle(s, o, dt) {
      const m = M.paspas; s.konus = { x: o.x, y: o.y - 60 };
      o.t += dt; o.sure -= dt;
      const hiz = 330; let dx = (G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0), dy = (G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0);
      if (G.imlec.bas) { const ax = G.imlec.x - o.x, ay = G.imlec.y - o.y, d = Math.hypot(ax, ay); if (d > 8) { dx = ax / d; dy = ay / d; } }
      const d = Math.hypot(dx, dy) || 1; o.x = kenar(o.x + (dx / d) * hiz * dt, m.X0, m.X0 + m.C * m.K); o.y = kenar(o.y + (dy / d) * hiz * dt, m.Y0, m.Y0 + m.R * m.K);
      for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const cx = Math.floor((o.x - m.X0) / m.K) + xx, cy = Math.floor((o.y - m.Y0) / m.K) + yy; if (cx >= 0 && cx < m.C && cy >= 0 && cy < m.R) o.kir[cy * m.C + cx] = 0; }
      if (o.t > 12 && o.ayak.length < 1) { o.ayak.push({ x: m.X0, y: m.Y0 + 60, vx: 90, vy: 60, e: "🧍" }); anlat("Kurban çamurlu ayakkabıyla girdi: 'Cips kola aldık.'"); }
      if (o.t > 24 && o.ayak.length < 2) { o.ayak.push({ x: m.X0 + m.C * m.K, y: m.Y0 + 300, vx: -110, vy: -70, e: "🚶" }); anlat("Berkay da geldi. Saat daha 10:30 olmadı."); }
      for (const a of o.ayak) { a.x += a.vx * dt; a.y += a.vy * dt; if (a.x < m.X0 || a.x > m.X0 + m.C * m.K) a.vx *= -1; if (a.y < m.Y0 || a.y > m.Y0 + m.R * m.K) a.vy *= -1; const cx = Math.floor((a.x - m.X0) / m.K), cy = Math.floor((a.y - m.Y0) / m.K); if (cx >= 0 && cx < m.C && cy >= 0 && cy < m.R) o.kir[cy * m.C + cx] = 1; }
      o.oran = 1 - o.kir.reduce((a, b) => a + b, 0) / (m.C * m.R);
      if (o.oran >= 0.92) { mesaj("✨ Ev pırıl pırıl. Alihan kabul etti", 2.2); return bitir(); }
      if (o.sure <= 0) return ol("Alihan: 'Erken geldiniz, ev hâlâ pis'");
    },
    ciz(s, o) {
      const m = M.paspas;
      zemin("#1f2937", "#111827");
      for (let i = 0; i < m.C * m.R; i++) { const x = m.X0 + (i % m.C) * m.K, y = m.Y0 + Math.floor(i / m.C) * m.K; ctx.fillStyle = o.kir[i] ? "#78716c" : ((i + Math.floor(i / m.C)) % 2 ? "#e7e5e4" : "#f5f5f4"); ctx.fillRect(x, y, m.K, m.K); if (o.kir[i] && (i * 7) % 5 === 0) emoji("🟤", x + m.K / 2, y + m.K / 2, 14); }
      for (const a of o.ayak) emoji(a.e, a.x, a.y, 40);
      emoji("🧹", o.x, o.y, 54);
      bar(260, 515, 440, 16, o.oran / 0.92, "#22c55e"); yazi(`Temiz %${Math.round(o.oran * 100)} / 92`, 480, 505, "800 15px sans-serif");
      yazi(`⏰ ${Math.max(0, Math.ceil(o.sure))} sn`, 120, 525, "900 22px sans-serif", o.sure < 10 ? "#f87171" : "#fff");
    },
    skor: (o) => `🧹 %${Math.round((o.oran || 0) * 100)}`,
    gorev: () => "Ok tuşları / WASD ya da parmağınla paspasla. %92 temiz, süre bitmeden",
  };

  // =========================================================
  // 66) Kandıra Otogarı: tarif edilen yolu aklında tut
  // =========================================================
  M.rota = {
    C: 8, R: 5, X0: 200, Y0: 120, K: 70,
    YER: ["🏫", "🕌", "⛽", "🏪", "🌳", "🏥", "🍔", "🏦", "🚏", "🏭"],
    kur() { const o = { n: 0, hata: 0, t: 0 }; M.rota.yeni(o); return o; },
    yeni(o) {
      const m = M.rota, uz = 5 + o.n * 2; let p = [0, Math.floor(Math.random() * m.R)]; const yol = [p.slice()];
      const ziyaret = new Set([p.join()]);
      while (yol.length < uz) {
        const ad = karistir([[1, 0], [0, 1], [0, -1], [-1, 0], [1, 0]]).filter(([dx, dy]) => { const a = p[0] + dx, b = p[1] + dy; return a >= 0 && a < m.C && b >= 0 && b < m.R && !ziyaret.has(a + "," + b); });
        if (!ad.length) break; p = [p[0] + ad[0][0], p[1] + ad[0][1]]; ziyaret.add(p.join()); yol.push(p.slice());
      }
      o.yol = yol; o.i = 1; o.faz = "goster"; o.t = 0; o.goster = 1.2 + yol.length * 0.35; o.yer = {}; for (let i = 0; i < 9; i++) o.yer[Math.floor(Math.random() * m.C) + "," + Math.floor(Math.random() * m.R)] = rastgele(m.YER);
    },
    guncelle(s, o, dt) {
      const m = M.rota; s.konus = { x: 120, y: 300 };
      o.t += dt;
      if (o.faz === "goster") { if (o.t > o.goster) { o.faz = "git"; o.t = 0; } return; }
      if (o.faz === "ara") { if (o.t > 1.1) { if (o.bitecek) return bitir(); M.rota.yeni(o); } return; }
      let d = G.yon();
      if (G.tik) { const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K), [px, py] = o.yol[o.i - 1]; if (Math.abs(cx - px) + Math.abs(cy - py) === 1) d = [cx - px, cy - py]; }
      if (!d) return;
      const [px, py] = o.yol[o.i - 1], hedef = o.yol[o.i];
      if (px + d[0] === hedef[0] && py + d[1] === hedef[1]) {
        o.i++; bip(500 + o.i * 30, 700, 0.05, "triangle", 0.05);
        if (o.i >= o.yol.length) { o.n++; SES.burger(); o.faz = "ara"; o.t = 0; mesaj(`🚌 Otogara vardın (${o.n}/5)`, 1.2); if (o.n === 2) anlat("İbo yine tren garına gitti. Alihan: 'Otogardan bincez İbo!'"); if (o.n === 4) anlat("Yol uzadı: Yenidoğan, D100, Kandıra…"); if (o.n >= 5) o.bitecek = true; }
      } else { o.hata++; yanlis(); soyle("Yanlış sokak aq", 1); o.faz = "goster"; o.t = o.goster * 0.4; if (o.hata >= 3) return ol("Kayboldun. Otobüs kalktı"); }
    },
    ciz(s, o) {
      const m = M.rota;
      zemin("#d9f99d", "#bef264");
      for (let y = 0; y < m.R; y++) for (let x = 0; x < m.C; x++) { const X = m.X0 + x * m.K, Y = m.Y0 + y * m.K; yuvarlak(X + 3, Y + 3, m.K - 6, m.K - 6, 8, "#a3a3a3"); const e = o.yer[x + "," + y]; if (e) emoji(e, X + m.K / 2, Y + m.K / 2, 30); }
      const gor = o.faz === "goster" ? Math.min(o.yol.length, Math.floor(o.t / 0.32) + 1) : o.i;
      ctx.strokeStyle = o.faz === "goster" ? "#f97316" : "#2563eb"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath();
      o.yol.slice(0, gor).forEach(([x, y], i) => { const X = m.X0 + x * m.K + m.K / 2, Y = m.Y0 + y * m.K + m.K / 2; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
      const [bx, by] = o.yol[o.faz === "goster" ? 0 : o.i - 1]; emoji("🧍", m.X0 + bx * m.K + m.K / 2, m.Y0 + by * m.K + m.K / 2, 40);
      if (o.faz !== "goster") { const [hx, hy] = o.yol[o.yol.length - 1]; emoji("🚌", m.X0 + hx * m.K + m.K / 2, m.Y0 + hy * m.K + m.K / 2, 40); }
      yazi(o.faz === "goster" ? "Alihan tarif ediyor… aklında tut" : "Şimdi git!", 480, 100, "900 22px sans-serif", "#365314");
      berkayCiz(110, 520, 110);
      kalpler(3 - o.hata, 3, 790, 500);
    },
    skor: (o) => `🗺️ ${o.n}/5`,
    gorev: (o) => (o.faz === "goster" ? "Turuncu yolu ezberle" : "Aynı yolu ok tuşlarıyla ya da komşu kareye dokunarak yürü"),
  };

  // =========================================================
  // 67) FIFA Paketi: sıradaki kart yüksek mi alçak mı
  // =========================================================
  M.kart = {
    AD: ["Cafu", "Pele", "Hagi", "Rıdo", "Kubi", "Arda", "Hakan", "Rüştü", "Tugay", "Ronaldo", "Messi", "Uğurcan", "Beko", "Burger", "Alpaslan"],
    PAKET: [["Bronz paket", 60, 72], ["Gümüş paket", 68, 82], ["Altın paket", 75, 92], ["Efsane paketi", 84, 99], ["Karışık paket", 60, 99]],
    kur() { const o = { n: 0, hata: 0, t: 0, faz: "sec", sonuc: null }; o.kart = { ad: "Cafu", g: 89 }; M.kart.paket(o); return o; },
    paket(o) { o.p = rastgele(M.kart.PAKET); },
    guncelle(s, o, dt) {
      s.konus = { x: 140, y: 300 };
      o.t += dt;
      if (o.faz === "ac") { if (o.t > 1.3) { o.kart = o.yeni; o.faz = "sec"; o.sonuc = null; M.kart.paket(o); if (o.bitecek) return bitir(); } return; }
      let tah = null;
      if (G.tus.zipla && !o.bas) tah = 1; if (G.tus.asagi && !o.bas) tah = -1; o.bas = G.tus.zipla || G.tus.asagi;
      if (G.sol) tah = -1; if (G.sag) tah = 1;
      if (G.tik) tah = G.tik.x > 480 ? 1 : -1;
      if (tah == null) return;
      const [, lo, hi] = o.p; const g = lo + Math.floor(Math.random() * (hi - lo + 1));
      o.yeni = { ad: rastgele(M.kart.AD), g }; o.faz = "ac"; o.t = 0;
      const dogru = g === o.kart.g || Math.sign(g - o.kart.g) === tah;
      if (dogru) { o.n++; o.sonuc = "✅"; SES.burger(); if (o.n === 4) anlat("Alihan gece 03:20'de: 'Yarra yedin, hazır mısın?' Pele 93 çıkarmış."); if (o.n === 8) anlat("Sıra Berkay'da. Takım hâlâ bronz kartlarla dolu."); if (o.n >= 12) { o.bitecek = true; mesaj("🃏 Takım kuruldu. Alihan'ın Pele'si yedekte", 2.2); } }
      else { o.hata++; o.sonuc = "❌"; yanlis(); if (o.hata >= 4) return ol("Paket boş çıktı. Alihan: 'Hazır mısın?'"); }
    },
    kartCiz(x, y, k, kapali) {
      yuvarlak(x - 80, y - 110, 160, 220, 16, kapali ? "#1e293b" : k.g >= 90 ? "#facc15" : k.g >= 80 ? "#fde68a" : k.g >= 70 ? "#d1d5db" : "#d97706");
      if (kapali) { yazi("?", x, y + 20, "900 70px sans-serif", "#64748b"); return; }
      yazi(String(k.g), x - 40, y - 60, "900 40px sans-serif", "#111827"); emoji("🧑", x, y, 70); yazi(k.ad, x, y + 80, "900 22px sans-serif", "#111827");
    },
    ciz(s, o) {
      zemin("#14532d", "#052e16");
      M.kart.kartCiz(340, 280, o.kart);
      M.kart.kartCiz(620, 280, o.yeni, o.faz !== "ac");
      if (o.faz === "sec") { yazi(`${o.p[0]}: ${o.p[1]}-${o.p[2]} arası`, 480, 110, "900 24px sans-serif", "#fde68a"); dugmeCiz({ x: 200, y: 440, w: 260, h: 60 }, "⬇ DAHA DÜŞÜK", "#b91c1c"); dugmeCiz({ x: 500, y: 440, w: 260, h: 60 }, "⬆ DAHA YÜKSEK", "#15803d"); }
      if (o.sonuc) yazi(o.sonuc, 480, 290, "900 50px sans-serif");
      yazi(`${o.n}/12`, 860, 140, "900 28px sans-serif", "#bbf7d0");
      kalpler(4 - o.hata, 4, 790, 180, "🃏", "❌");
      berkayCiz(110, 530, 110);
    },
    skor: (o) => `🃏 ${o.n}/12`,
    gorev: () => "Paket aralığına bak: sıradaki kart yüksek mi (⬆ / →) alçak mı (⬇ / ←)? Eşitse doğru sayılır",
  };

  // =========================================================
  // 68) 24 Saat: sağ sol sağ sol çalış, kahveyle ayakta kal
  // =========================================================
  M.kahve = {
    kur() { return { saat: 0, enerji: 1, son: 0, kahve: null, zaman: 4, t: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 300, y: 260 };
      o.t += dt; o.zaman -= dt;
      o.enerji -= dt * (0.035 + o.saat * 0.0016);
      let tus = 0; if (G.sol) tus = -1; if (G.sag) tus = 1; if (G.tik && !(o.kahve && Math.hypot(G.tik.x - o.kahve.x, G.tik.y - o.kahve.y) < 50)) tus = G.tik.x < 480 ? -1 : 1;
      if (tus && tus !== o.son) { o.son = tus; o.saat += 0.11; o.enerji -= 0.0025; bip(tus < 0 ? 300 : 360, 200, 0.03, "square", 0.03); if (Math.floor(o.saat) % 6 === 0 && Math.floor(o.saat - 0.11) % 6 === 5) anlat(["", "06:00. Depoda ilk vardiya bitti.", "12:00. Alihan öğle arası bile vermiyor.", "18:00. 'İbo sen hiç 24 saat çalıştın mı it?'"][Math.floor(o.saat / 6)] || "Son saatler. Gözler kapanıyor."); }
      else if (tus && tus === o.son) o.enerji -= 0.004;
      if (o.zaman <= 0 && !o.kahve) { o.kahve = { x: 200 + Math.random() * 560, y: 160 + Math.random() * 120, t: 2.4 }; o.zaman = 3 + Math.random() * 2.5; }
      if (o.kahve) { o.kahve.t -= dt; if ((G.at || G.zipla) || (G.tik && Math.hypot(G.tik.x - o.kahve.x, G.tik.y - o.kahve.y) < 50)) { o.enerji = Math.min(1, o.enerji + 0.32); o.kahve = null; SES.burger(); soyle("Sınırsız kahve hakkı", 1); } else if (o.kahve.t <= 0) o.kahve = null; }
      if (o.enerji <= 0) return ol(`Saat ${saat(o.saat)}'da uyuya kaldın`);
      if (o.saat >= 24) { mesaj("📸 02:59. 24 saat tamam, fotoğraf gruba atıldı", 2.4); return bitir(); }
    },
    ciz(s, o) {
      zemin("#0f172a", "#1e1b4b");
      yazi(saat(o.saat).replace(":00", ":" + String(Math.floor((o.saat % 1) * 60)).padStart(2, "0")), 480, 165, "900 60px ui-monospace,monospace", "#a5b4fc");
      bar(280, 185, 400, 14, o.saat / 24, "#818cf8"); yazi("24 saat", 480, 220, "700 14px sans-serif", "#c7d2fe");
      emoji("📦", 380 + (o.son < 0 ? -30 : 30), 380, 70); berkayCiz(480, 520, 150, o.son < 0);
      if (o.kahve) { emoji("☕", o.kahve.x, o.kahve.y, 56); bar(o.kahve.x - 30, o.kahve.y + 34, 60, 6, o.kahve.t / 2.4, "#fbbf24"); }
      bar(60, 500, 200, 18, o.enerji, o.enerji < 0.25 ? "#ef4444" : "#22c55e"); yazi("Enerji", 160, 490, "800 14px sans-serif");
      yazi("←", 120, 340, "900 60px sans-serif", o.son > 0 ? "#fde68a" : "#475569"); yazi("→", 840, 340, "900 60px sans-serif", o.son < 0 ? "#fde68a" : "#475569");
    },
    skor: (o) => `⏰ ${Math.floor(o.saat)}/24`,
    gorev: () => "← → sırayla bas (ya da ekranın sol/sağına sırayla dokun). ☕ çıkınca Z / dokun",
  };

  // =========================================================
  // 69) Timur Abi: herkese uyan halısaha saatini bul
  // =========================================================
  M.pazarlik = {
    KISI: [
      ["Timur Abi", (h) => h >= 19, "19:00'dan önce işten çıkamaz"],
      ["Okul ekibi", (h) => h >= 17, "Okul 17:00'de bitiyor"],
      ["Salih", (h) => h >= 22 || h < 15, "Vardiya 22:00'ye kadar"],
      ["Burger", (h) => h !== 18, "6-7'yi en son 12 yaşında almış, 18:00 olmaz"],
      ["Alihan", (h) => h <= 23, "Gece 00:00'dan sonra uyuyor"],
      ["Saha", (h) => h !== 20 && h !== 21, "20:00 ve 21:00 dolu"],
      ["Kurban", (h) => h % 2 === 1, "Sadece tek saatler: 'Bayburt usulü'"],
      ["Berkay", (h) => h !== 23, "23:00'te Popeyes'a gidiyor"],
      ["İbo", (h) => h <= 22, "05:17'de kalkacak, 23'ü geçmez"],
      ["Alpaslan", (h) => h >= 18, "Okuldan dönüp yemek yiyecek"],
    ],
    SAAT: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    kur() { const o = { n: 0, hata: 0, sec: 4, sonuc: null, bekle: 0 }; M.pazarlik.yeni(o); return o; },
    yeni(o) {
      for (let dene = 0; dene < 200; dene++) {
        const k = karistir(M.pazarlik.KISI.slice()).slice(0, 3 + Math.min(4, o.n));
        const uyan = M.pazarlik.SAAT.filter((h) => k.every(([, f]) => f(h % 24 === 0 ? 24 : h)));
        if (uyan.length === 1 || (uyan.length === 2 && o.n < 2)) { o.k = k; o.uyan = uyan; o.sure = Math.max(14, 26 - o.n * 2); o.sureMax = o.sure; return; }
      }
      o.k = [M.pazarlik.KISI[0], M.pazarlik.KISI[1]]; o.uyan = [19, 22, 23, 24]; o.sure = 20; o.sureMax = 20;
    },
    guncelle(s, o, dt) {
      s.konus = { x: 110, y: 300 };
      if (o.bekle > 0) { o.bekle -= dt; if (o.bekle <= 0) { o.sonuc = null; if (o.bitecek) return bitir(); M.pazarlik.yeni(o); } return; }
      o.sure -= dt;
      if (G.sol) o.sec = Math.max(0, o.sec - 1); if (G.sag) o.sec = Math.min(9, o.sec + 1);
      let tamam = G.sec || G.zipla || G.at || o.sure <= 0;
      if (G.tik) for (let i = 0; i < 10; i++) if (Math.abs(G.tik.x - (120 + i * 80)) < 38 && Math.abs(G.tik.y - 470) < 40) { o.sec = i; tamam = true; }
      if (!tamam) return;
      o.bekle = 1.5; const h = M.pazarlik.SAAT[o.sec];
      if (o.sure > 0 && o.uyan.includes(h)) { o.n++; o.sonuc = `✅ ${saat(h)}, herkes geliyor`; SES.burger(); if (o.n === 3) anlat("Grup büyüdü. Herkesin bir şartı var."); if (o.n >= 6) { o.bitecek = true; mesaj("⚽ Maç ayarlandı. Alihan krizi çözdü", 2.2); } }
      else { o.hata++; const kim = o.sure <= 0 ? null : o.k.find(([, f]) => !f(h)); o.sonuc = o.sure <= 0 ? "⏰ Grup dağıldı" : `❌ ${kim[0]} gelemiyor`; yanlis(); if (o.hata >= 3) return ol("Maç iptal, herkes evde FIFA oynuyor"); }
    },
    ciz(s, o) {
      zemin("#064e3b", "#022c22");
      yazi("Herkesin uyduğu saat hangisi?", 480, 110, "900 24px sans-serif", "#a7f3d0");
      o.k.forEach(([ad, , not], i) => { yuvarlak(150, 128 + i * 38, 660, 32, 10, "rgba(255,255,255,.08)"); yazi(`${ad}: ${not}`, 480, 150 + i * 38, "700 16px sans-serif"); });
      M.pazarlik.SAAT.forEach((h, i) => { const ok = o.bekle > 0 && o.uyan.includes(h); dugmeCiz({ x: 84 + i * 80, y: 440, w: 72, h: 60 }, saat(h), ok ? "#16a34a" : "#334155", i === o.sec, "800 16px sans-serif"); });
      bar(84, 515, 792, 8, o.sure / o.sureMax, o.sure < 5 ? "#ef4444" : "#34d399");
      if (o.sonuc) yazi(o.sonuc, 480, 428, "900 22px sans-serif", o.sonuc.startsWith("✅") ? "#4ade80" : "#fca5a5");
      yazi(`${o.n}/6`, 880, 140, "900 26px sans-serif", "#a7f3d0"); kalpler(3 - o.hata, 3, 820, 180);
    },
    skor: (o) => `⚽ ${o.n}/6`,
    gorev: () => "← → saat seç, Boşluk onayla (ya da saate dokun)",
  };

  // =========================================================
  // 70) Baranlarla Yapak: hava hokeyi
  // =========================================================
  M.hokey = {
    L: 120, R: 840, T: 70, B: 530,
    kur() { const o = { p: { x: 480, y: 470 }, a: { x: 480, y: 130 }, d: { x: 480, y: 300, vx: (Math.random() - 0.5) * 120, vy: 160 }, ben: 0, o: 0, t: 0, bekle: 1 }; return o; },
    guncelle(s, o, dt) {
      const H = M.hokey; s.konus = { x: o.p.x, y: o.p.y - 50 };
      o.t += dt;
      const px = o.p.x, py = o.p.y, hiz = 520;
      if (G.imlec.bas) { o.p.x += (G.imlec.x - o.p.x) * Math.min(1, dt * 18); o.p.y += (G.imlec.y - o.p.y) * Math.min(1, dt * 18); }
      else { o.p.x += ((G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0)) * hiz * dt; o.p.y += ((G.tus.asagi ? 1 : 0) - (G.tus.zipla ? 1 : 0)) * hiz * dt; }
      o.p.x = kenar(o.p.x, H.L + 30, H.R - 30); o.p.y = kenar(o.p.y, 330, H.B - 30);
      const pvx = (o.p.x - px) / dt, pvy = (o.p.y - py) / dt;
      // rakip (Salih)
      const zor = 0.55 + o.o * 0.06 + o.ben * 0.07, d = o.d;
      const saldir = d.y < 300 && Math.hypot(d.x - o.p.x, d.y - o.p.y) > 110; const hx = saldir ? d.x : 480 + (d.x - 480) * 0.4, hy = saldir ? d.y - 20 : 120;
      const ax = o.a.x, ay = o.a.y, ah = 300 * zor;
      const ddx = hx - o.a.x, ddy = hy - o.a.y, dd = Math.hypot(ddx, ddy) || 1; const adim = Math.min(dd, ah * dt);
      o.a.x = kenar(o.a.x + (ddx / dd) * adim, H.L + 30, H.R - 30); o.a.y = kenar(o.a.y + (ddy / dd) * adim, H.T + 30, 270);
      const avx = (o.a.x - ax) / dt, avy = (o.a.y - ay) / dt;
      if (o.bekle > 0) { o.bekle -= dt; return; }
      d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.995; d.vy *= 0.995;
      if (d.x < H.L + 18 || d.x > H.R - 18) { d.vx *= -0.95; d.x = kenar(d.x, H.L + 18, H.R - 18); bip(300, 250, 0.03); }
      const kale = Math.abs(d.x - 480) < 115;
      if (d.y < H.T + 18) { if (kale) return M.hokey.gol(o, true); d.vy = Math.abs(d.vy) * 0.95; d.y = H.T + 18; }
      if (d.y > H.B - 18) { if (kale) return M.hokey.gol(o, false); d.vy = -Math.abs(d.vy) * 0.95; d.y = H.B - 18; }
      for (const [k, vx, vy] of [[o.p, pvx, pvy], [o.a, avx, avy]]) {
        const ex = d.x - k.x, ey = d.y - k.y, e = Math.hypot(ex, ey);
        if (e < 50 && e > 0) { let nx = ex / e, ny = ey / e; if ((d.x <= H.L + 19 && nx < 0) || (d.x >= H.R - 19 && nx > 0)) { nx = 0; ny = ny < 0 ? -1 : 1; } if ((d.y >= H.B - 19 && ny > 0) || (d.y <= H.T + 19 && ny < 0)) { ny = 0; nx = nx < 0 ? -1 : 1; } d.x = k.x + nx * 50; d.y = k.y + ny * 50; const rv = (d.vx - vx) * nx + (d.vy - vy) * ny; if (rv < 0) { d.vx -= 1.9 * rv * nx; d.vy -= 1.9 * rv * ny; } d.vx += (Math.random() - 0.5) * 90; if (Math.hypot(d.vx, d.vy) < 220) { d.vx += nx * 220; d.vy += ny * 220; } const v = Math.hypot(d.vx, d.vy); if (v > 900) { d.vx *= 900 / v; d.vy *= 900 / v; } SES.vurus(); }
      }
      // köşeye sıkışma: disk duvardaysa tokmak geri itilir
      d.x = kenar(d.x, H.L + 18, H.R - 18); d.y = kenar(d.y, H.T + 18, H.B - 18);
      for (const [k, ust, alt] of [[o.p, 330, H.B - 30], [o.a, H.T + 30, 270]]) { const ex = k.x - d.x, ey = k.y - d.y, e = Math.hypot(ex, ey); if (e < 50) { const nx = e ? ex / e : 0, ny = e ? ey / e : (k === o.p ? 1 : -1); k.x = kenar(d.x + nx * 50, H.L + 30, H.R - 30); k.y = kenar(d.y + ny * 50, ust, alt); } }
    },
    gol(o, benim) {
      const d = o.d; d.x = 480; d.y = 300; d.vx = (Math.random() - 0.5) * 120; d.vy = benim ? -160 : 160; o.bekle = 1;
      if (benim) { o.ben++; SES.burger(); mesaj(`⚽ GOL! ${o.ben}-${o.o}`, 1.2); if (o.ben === 1) anlat("Salih: 'Baranlarla yapak, sert oluyor maç.' Hızlandı."); if (o.ben === 2) anlat("Alihan kenardan: 'Rabonayla at, ayak dışı bırak!'"); if (o.ben >= 3) return bitir(); }
      else { o.o++; yanlis(); mesaj(`Salih attı ${o.ben}-${o.o}`, 1.2); if (o.o >= 3) return ol(`Salih kazandı ${o.ben}-${o.o}`); }
    },
    ciz(s, o) {
      const H = M.hokey;
      zemin("#0c4a6e", "#082f49");
      yuvarlak(H.L, H.T, H.R - H.L, H.B - H.T, 30, "#e0f2fe");
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(H.L, 300); ctx.lineTo(H.R, 300); ctx.stroke(); ctx.beginPath(); ctx.arc(480, 300, 60, 0, 7); ctx.stroke();
      ctx.fillStyle = "#1e293b"; ctx.fillRect(365, H.T - 6, 230, 10); ctx.fillRect(365, H.B - 4, 230, 10);
      ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(o.d.x, o.d.y, 18, 0, 7); ctx.fill();
      ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(o.a.x, o.a.y, 32, 0, 7); ctx.fill(); yazi("S", o.a.x, o.a.y + 8, "900 22px sans-serif");
      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(o.p.x, o.p.y, 32, 0, 7); ctx.fill(); yazi("B", o.p.x, o.p.y + 8, "900 22px sans-serif");
      yazi(`Salih ${o.o}`, 60, 160, "900 24px sans-serif", "#fca5a5"); yazi(`Berkay ${o.ben}`, 60, 460, "900 24px sans-serif", "#93c5fd");
      yazi("İlk 3", 900, 300, "800 16px sans-serif", "#bae6fd");
    },
    skor: (o) => `🏒 ${o.ben}-${o.o}`,
    gorev: () => "Ok tuşları / WASD ya da parmağınla vur. İlk 3 golü atan kazanır",
  };

  return M;
});
