// macera-mini3a.js — Berkay: The Game, 51-60. bölümlerin oyunları.
// macera.js'teki motoru window.MACERA_EKLER listesi üzerinden kullanır (macera-mini2.js ile aynı API).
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
  const M = {};

  // =========================================================
  // 51) NCity Boks Makinesi: ibre tepedeyken vur, ama fazla değil
  // =========================================================
  M.boks = {
    RAKIP: [{ ad: "Alihan", hedef: 2050 }, { ad: "Kurban", hedef: 2400 }, { ad: "İbo", hedef: 2650 }],
    kur() { return { r: 0, vurus: [], p: 0, yon: 1, can: 3, bekle: 0, son: null, t: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 170, y: 380 };
      o.t += dt;
      if (o.bekle > 0) {
        o.bekle -= dt;
        if (o.bekle <= 0 && o.vurus.length >= 3) {
          const top = o.vurus.reduce((a, b) => a + b, 0), R = M.boks.RAKIP[o.r];
          if (top > R.hedef) { o.r++; SES.burger(); mesaj(`🥊 ${top}! ${R.ad} geçildi`, 1.8); if (o.r >= 3) { mesaj("🏆 Rekor Berkay'da. El sağlam… şimdilik", 2.4); return bitir(); } if (o.r === 1) anlat("Kurban sırada. Bayburtlu gücü, 850 vurdu."); if (o.r === 2) anlat("İbo 900'ü geçti. İbre artık deli gibi gidiyor."); }
          else { yanlis(); mesaj(`${top} yetmedi, ${R.ad}: ${R.hedef}`, 1.8); }
          o.vurus = [];
        }
        return;
      }
      const hiz = 1.15 + o.r * 0.42;
      o.p += o.yon * hiz * dt; if (o.p >= 1) { o.p = 1; o.yon = -1; } if (o.p <= 0) { o.p = 0; o.yon = 1; }
      if (onay() || G.tik) {
        if (o.p > 0.95) {
          o.can--; o.son = "🤕 El gitti"; o.vurus.push(0); yanlis(); soyle("Ahh elim!", 1.2);
          if (o.can <= 0) return ol("El sakatlandı, buluşma erken bitti");
        } else { const g = Math.round(380 + o.p * 640); o.vurus.push(g); o.son = String(g); SES.vurus(); salla(0.12); parcaPatla(640, 260, "#fbbf24", 10); }
        o.bekle = o.vurus.length >= 3 ? 1.3 : 0.45; o.p = 0; o.yon = 1;
      }
    },
    ciz(s, o) {
      zemin("#1a0b2e", "#3b0d4f");
      for (let i = 0; i < 12; i++) { ctx.fillStyle = `hsla(${(i * 40 + o.t * 60) % 360},90%,60%,.25)`; ctx.beginPath(); ctx.arc(80 + i * 80, 40, 8, 0, 7); ctx.fill(); }
      yazi("NCity", 480, 78, "900 30px sans-serif", "#f0abfc");
      yuvarlak(560, 110, 180, 330, 20, "#111827"); yuvarlak(575, 125, 150, 90, 12, "#000");
      yazi(o.son || "000", 650, 185, "900 44px ui-monospace,monospace", o.son && o.son.startsWith("🤕") ? "#f87171" : "#f97316");
      emoji("🥊", 650, 280, 80);
      // güç ibresi
      const x = 790, y = 130, h = 320;
      yuvarlak(x, y, 46, h, 14, "#1f2937");
      ctx.fillStyle = "#ef4444"; ctx.fillRect(x + 4, y + 4, 38, h * 0.05);
      ctx.fillStyle = "#22c55e"; ctx.fillRect(x + 4, y + 4 + h * 0.05, 38, h * 0.2);
      ctx.fillStyle = "#facc15"; ctx.fillRect(x + 4, y + 4 + h * 0.25, 38, h * 0.3);
      ctx.fillStyle = "#64748b"; ctx.fillRect(x + 4, y + 4 + h * 0.55, 38, h * 0.45 - 8);
      const iy = y + h - o.p * h; yuvarlak(x - 10, iy - 4, 66, 8, 4, "#fff");
      berkayCiz(300, 500, 150); emoji("🥊", 380, 400, 50);
      const R = M.boks.RAKIP[Math.min(o.r, 2)];
      yazi(`Rakip: ${R.ad} · ${R.hedef}`, 180, 130, "800 20px sans-serif", "#fde68a");
      yazi(`Vuruşlar: ${o.vurus.join(" + ") || "-"}`, 180, 165, "700 17px sans-serif");
      kalpler(o.can, 3, 70, 210, "✋", "🤕");
    },
    skor: (o) => `🥊 ${o.r}/3`,
    gorev: () => "İbre yeşildeyken vur (Boşluk / Z / dokun). Kırmızıya girersen el gider",
  };

  // =========================================================
  // 52) O Boklu 201: sadece 201'e bin
  // =========================================================
  M.otobus = {
    NUM: ["210", "102", "120", "211", "200", "291", "207", "21", "2010", "201A"],
    DURAK: 300,
    kur() { const o = { gun: 0, can: 3, oto: [], zaman: 0.6, bindi: 0, t: 0 }; return o; },
    yeni(o) {
      const gercek = Math.random() < 0.34 || o.kac >= 3;
      const havuz = o.gun < 2 ? M.otobus.NUM.slice(0, 5) : M.otobus.NUM;
      o.kac = gercek ? 0 : (o.kac || 0) + 1;
      o.oto.push({ x: VW + 120, no: gercek ? "201" : rastgele(havuz), hiz: 240 + o.gun * 45 + Math.random() * 60, gecti: false });
    },
    guncelle(s, o, dt) {
      s.konus = { x: 300, y: 360 };
      o.t += dt; o.zaman -= dt;
      if (o.bindi > 0) { o.bindi -= dt; if (o.bindi <= 0) { o.oto = []; o.zaman = 0.8; } return; }
      if (o.zaman <= 0) { M.otobus.yeni(o); o.zaman = Math.max(0.75, 1.6 - o.gun * 0.18) + Math.random() * 0.6; }
      for (const b of o.oto) b.x -= b.hiz * dt;
      const D = M.otobus.DURAK;
      for (const b of o.oto) if (!b.gecti && b.x < D - 90) { b.gecti = true; if (b.no === "201") { o.can--; yanlis(); mesaj("201 kaçtı! Bir sonraki 40 dk sonra", 1.6); if (o.can <= 0) return ol("Okula yine geç kaldın"); } }
      o.oto = o.oto.filter((b) => b.x > -200);
      if (onay() || G.tik) {
        const b = o.oto.find((q) => Math.abs(q.x - D) < 75);
        if (!b) { soyle("Durakta otobüs yok aq", 1); return; }
        if (b.no === "201") {
          o.gun++; SES.burger(); o.bindi = 1.1; mesaj(`🚌 201'e bindin (${o.gun}/5)`, 1.4);
          if (o.gun === 2) anlat("Sabah trafiği. Otobüsler sıklaştı, numaralar birbirine benzemeye başladı.");
          if (o.gun === 4) anlat("Son gün. 2010, 201A… şoför de bilerek yapıyor.");
          if (o.gun >= 5) return bitir();
        } else { o.can--; yanlis(); b.gecti = true; mesaj(`${b.no} Kandıra'ya gidiyor aq`, 1.6); if (o.can <= 0) return ol("Yanlış otobüs, Kandıra'da indin"); }
      }
    },
    ciz(s, o) {
      zemin("#93c5fd", "#e0f2fe");
      ctx.fillStyle = "#64748b"; ctx.fillRect(0, 330, VW, 150); ctx.fillStyle = "#fff"; for (let x = -((o.t * 120) % 80); x < VW; x += 80) ctx.fillRect(x, 402, 40, 5);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, 480, VW, 80);
      const D = M.otobus.DURAK;
      ctx.fillStyle = "rgba(250,204,21,.35)"; ctx.fillRect(D - 75, 330, 150, 150);
      yuvarlak(D - 50, 200, 100, 34, 8, "#1d4ed8"); yazi("🚏 DURAK", D, 223, "800 15px sans-serif");
      for (const b of o.oto) {
        yuvarlak(b.x - 95, 340, 190, 100, 16, b.no === "201" ? "#16a34a" : "#2563eb");
        for (let i = 0; i < 4; i++) yuvarlak(b.x - 80 + i * 42, 352, 34, 32, 6, "#bfdbfe");
        yuvarlak(b.x - 85, 392, 80, 32, 6, "#0f172a"); yazi(b.no, b.x - 45, 416, "900 22px ui-monospace,monospace", "#fbbf24");
        emoji("⚫", b.x - 55, 445, 30); emoji("⚫", b.x + 55, 445, 30);
      }
      berkayCiz(D, 540, 100);
      yazi(`Gün ${o.gun}/5`, 120, 120, "900 26px sans-serif", "#0f172a");
      kalpler(o.can, 3, 60, 160);
    },
    skor: (o) => `🚌 ${o.gun}/5`,
    gorev: () => "Sadece 201 durağa gelince bin (Boşluk / Z / dokun)",
  };

  // =========================================================
  // 53) 9.966: kronometreyi tam 10.000'de durdur
  // =========================================================
  M.kronometre = {
    TOL: [0.35, 0.3, 0.25, 0.22, 0.18, 0.15],
    kur() { return { r: 0, hata: 0, t: 0, calis: true, sonuc: null, bekle: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 200, y: 380 };
      if (o.bekle > 0) { o.bekle -= dt; if (o.bekle <= 0) { o.t = 0; o.calis = true; o.sonuc = null; } return; }
      if (o.calis) o.t += dt;
      if (o.t > 13) { o.calis = false; o.hata++; o.sonuc = "Çok geçti"; o.bekle = 1.4; yanlis(); if (o.hata >= 3) return ol("Kronometre 13'ü gördü"); return; }
      if (onay() || G.tik) {
        o.calis = false; const fark = Math.abs(o.t - 10), tol = M.kronometre.TOL[o.r];
        if (fark <= tol) {
          o.r++; o.sonuc = `✅ ${o.t.toFixed(3)}`; SES.burger(); o.bekle = 1.4;
          if (o.r === 3) anlat("Alihan: 'Niye 34'te durdurmadın?' Şimdi ekran 6. saniyeden sonra kararıyor.");
          if (o.r === 4) anlat("Hedef daraldı. İbo fotoğrafı çekmeye hazır.");
          if (o.r >= 6) { mesaj("📸 10.000! Gruba atıldı", 2.2); return bitir(); }
        } else { o.hata++; o.sonuc = `❌ ${o.t.toFixed(3)}`; o.bekle = 1.4; yanlis(); if (o.t > 9.9 && o.t < 10) soyle("9.966 gibi oldu yine", 1.4); if (o.hata >= 3) return ol("Alihan: 'Niye 34'te durdurmadın'"); }
      }
    },
    ciz(s, o) {
      zemin("#0f172a", "#1e293b");
      yuvarlak(280, 120, 400, 300, 40, "#e5e7eb"); yuvarlak(300, 140, 360, 160, 24, "#111827");
      const gizli = o.calis && o.r >= 3 && o.t > 6;
      yazi(gizli ? "??.???" : o.t.toFixed(3), 480, 245, "900 70px ui-monospace,monospace", gizli ? "#475569" : "#4ade80");
      yuvarlak(420, 330, 120, 60, 30, "#dc2626"); yazi("STOP", 480, 368, "900 22px sans-serif");
      yazi(`Hedef: 10.000 ± ${M.kronometre.TOL[Math.min(o.r, 5)].toFixed(3)}`, 480, 460, "800 20px sans-serif", "#fde68a");
      if (o.sonuc) yazi(o.sonuc, 480, 100, "900 30px sans-serif", o.sonuc.startsWith("✅") ? "#4ade80" : "#fca5a5");
      berkayCiz(150, 520, 120); emoji("📱", 820, 300, 70); yazi("İbo bekliyor", 820, 360, "700 14px sans-serif", "#cbd5e1");
      kalpler(3 - o.hata, 3, 780, 120);
    },
    skor: (o) => `⏱️ ${o.r}/6`,
    gorev: () => "Kronometreyi tam 10.000'de durdur (Boşluk / Z / dokun)",
  };

  // =========================================================
  // 54) 12 TL Nedir Aq: Kurban parayı hangi bardağa sakladı
  // =========================================================
  M.kupa = {
    kur() { const o = { r: 0, hata: 0, faz: "goster", t: 0, imlec: 0, sonuc: null }; M.kupa.tur(o); return o; },
    tur(o) {
      o.n = o.r < 2 ? 3 : o.r < 4 ? 4 : 5; o.para = Math.floor(Math.random() * o.n);
      o.yer = Array.from({ length: o.n }, (_, i) => i); // kupa i'nin bulunduğu slot
      o.takas = []; const say = 4 + o.r * 2;
      for (let i = 0; i < say; i++) { const a = Math.floor(Math.random() * o.n); let b = Math.floor(Math.random() * (o.n - 1)); if (b >= a) b++; o.takas.push([a, b]); }
      o.hiz = 0.55 - o.r * 0.06; o.faz = "goster"; o.t = 0; o.adim = 0; o.sonuc = null; o.imlec = 0;
    },
    slotX: (o, sl) => 480 + (sl - (o.n - 1) / 2) * (o.n > 4 ? 150 : 180),
    guncelle(s, o, dt) {
      s.konus = { x: 130, y: 360 };
      o.t += dt;
      if (o.faz === "goster") { if (o.t > 1.4) { o.faz = "karis"; o.t = 0; } return; }
      if (o.faz === "karis") {
        if (o.t >= o.hiz) { o.t = 0; const [a, b] = o.takas[o.adim]; const ka = o.yer.indexOf(a), kb = o.yer.indexOf(b); o.yer[ka] = b; o.yer[kb] = a; o.adim++; bip(500, 600, 0.05, "triangle", 0.04); if (o.adim >= o.takas.length) { o.faz = "sec"; o.t = 0; } }
        return;
      }
      if (o.faz === "sonuc") { if (o.t > 1.5) { if (o.bitecek) return bitir(); M.kupa.tur(o); } return; }
      if (G.sol) o.imlec = (o.imlec + o.n - 1) % o.n;
      if (G.sag) o.imlec = (o.imlec + 1) % o.n;
      let sec = null;
      if (G.sayi >= 1 && G.sayi <= o.n) sec = G.sayi - 1;
      if (G.tik) for (let sl = 0; sl < o.n; sl++) if (Math.abs(G.tik.x - M.kupa.slotX(o, sl)) < 70 && G.tik.y > 200 && G.tik.y < 420) sec = sl;
      if (sec == null && onay()) sec = o.imlec;
      if (sec != null) {
        o.imlec = sec; o.faz = "sonuc"; o.t = 0; o.acik = sec;
        if (o.yer[sec] === o.para) { o.r++; o.sonuc = "✅ 12 TL burada!"; SES.burger(); if (o.r === 2) anlat("Kurban dördüncü bardağı ekledi. 'Ben bankayım zaten.'"); if (o.r === 4) anlat("Beş bardak. 30 bin TL bunların birinde, gerisi boş."); if (o.r >= 6) { o.bitecek = true; mesaj("💸 Kurban'ın parası bulundu", 2); } }
        else { o.hata++; o.sonuc = "❌ Boş. Kurban gülüyor"; yanlis(); if (o.hata >= 3) return ol("Para yine saklandı: 12 TL nedir aq"); }
      }
    },
    ciz(s, o) {
      zemin("#3f2a1d", "#6b4226");
      yuvarlak(120, 300, 720, 30, 10, "#2b1a10");
      const kalk = o.faz === "goster" || o.faz === "sonuc";
      for (let k = 0; k < o.n; k++) {
        let sl = o.yer.indexOf(k), x = M.kupa.slotX(o, sl), y = 280;
        if (o.faz === "karis" && o.adim < o.takas.length) {
          const [a, b] = o.takas[o.adim], f = Math.min(1, o.t / o.hiz);
          if (k === a || k === b) { const diger = k === a ? b : a, x2 = M.kupa.slotX(o, o.yer.indexOf(diger)); x = x + (x2 - x) * f; y = 280 + Math.sin(f * Math.PI) * (k === a ? -40 : 40); }
        }
        const acik = kalk && (o.faz === "goster" || sl === o.acik);
        if (acik && k === o.para) emoji("💵", x, 300, 46);
        emoji("🥤", x, acik ? y - 80 : y, 110);
        if (o.faz === "sec") { yazi(String(sl + 1), x, 400, "900 22px sans-serif", sl === o.imlec ? "#fde68a" : "#fff"); if (sl === o.imlec) { ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 4; ctx.strokeRect(x - 60, 200, 120, 160); } }
      }
      if (o.sonuc) yazi(o.sonuc, 480, 120, "900 30px sans-serif", o.sonuc.startsWith("✅") ? "#4ade80" : "#fca5a5");
      emoji("😏", 850, 470, 60); yazi("Kurban", 850, 520, "700 14px sans-serif");
      berkayCiz(110, 540, 110);
      kalpler(3 - o.hata, 3, 790, 130);
    },
    skor: (o) => `💵 ${o.r}/6`,
    gorev: (o) => (o.faz === "sec" ? "Para hangisinde? 1-5, ← → + Boşluk ya da dokun" : "Gözünü paranın olduğu bardaktan ayırma"),
  };

  // =========================================================
  // 55) Pilavcı Abla: suları ve pilavları tepsiyle yakala
  // =========================================================
  M.yakala = {
    IYI: ["💧", "💧", "🍚", "🍚", "🥤", "🍗"], KOTU: ["🧾", "🌶️", "🧾"],
    kur() { return { x: 480, can: 3, top: 0, d: [], zaman: 0, t: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: o.x, y: 400 };
      o.t += dt; o.zaman -= dt;
      const hiz = 520;
      if (G.tus.sol) o.x -= hiz * dt; if (G.tus.sag) o.x += hiz * dt;
      if (G.imlec.bas) o.x += (G.imlec.x - o.x) * Math.min(1, dt * 14);
      o.x = kenar(o.x, 60, VW - 60);
      if (o.zaman <= 0) {
        const kotu = Math.random() < 0.22 + Math.min(0.15, o.top * 0.004);
        o.d.push({ x: 60 + Math.random() * (VW - 120), y: -30, vy: 170 + o.top * 6 + Math.random() * 80, e: rastgele(kotu ? M.yakala.KOTU : M.yakala.IYI), kotu, salin: Math.random() * 6 });
        o.zaman = Math.max(0.32, 0.85 - o.top * 0.014);
      }
      for (const q of o.d) { q.y += q.vy * dt; if (o.top > 15) q.x += Math.sin(o.t * 2 + q.salin) * 60 * dt; }
      for (const q of o.d) {
        if (!q.bitti && q.y > 440 && q.y < 480 && Math.abs(q.x - o.x) < 70) {
          q.bitti = true;
          if (q.kotu) { o.can--; yanlis(); soyle(q.e === "🧾" ? "Hesap bana mı kaldı?" : "Acı biber aq", 1.2); if (o.can <= 0) return ol("Tepside hesap fişi kaldı"); }
          else { o.top++; SES.burger(); if (o.top === 12) anlat("Öğle arası doldu. Pilavcı abla hızlandı."); if (o.top === 24) anlat("Sınırsız su kampanyasının son 10 şişesi."); if (o.top >= 35) { mesaj("🍚 Ekip doydu. Bir saat kimse aç değil", 2.2); return bitir(); } }
        }
      }
      o.d = o.d.filter((q) => !q.bitti && q.y < VH + 40);
    },
    ciz(s, o) {
      zemin("#fef3c7", "#fde68a");
      yuvarlak(40, 90, 300, 40, 14, "#b45309"); yazi("🍚 PİLAVCI ABLA", 190, 117, "900 20px sans-serif");
      for (const q of o.d) emoji(q.e, q.x, q.y, 44);
      berkayCiz(o.x, 545, 90); yuvarlak(o.x - 70, 455, 140, 16, 8, "#78716c");
      yazi(`${o.top}/35`, 860, 160, "900 26px sans-serif", "#78350f");
      kalpler(o.can, 3, 60, 160);
    },
    skor: (o) => `🍚 ${o.top}/35`,
    gorev: () => "← → ya da sürükle. Su ve pilavı topla, 🧾 ve 🌶️'den kaç",
  };

  // =========================================================
  // 56) Devamsızlık Primi: hızlı hesap
  // =========================================================
  M.hesap = {
    soru(r) {
      const Y = rastgele([1100, 1200, 1250, 1300, 1500]), P = rastgele([3000, 4000, 4500]);
      const tip = r < 3 ? rastgele([0, 1]) : r < 6 ? rastgele([0, 1, 2, 3]) : rastgele([2, 3, 4]);
      let s, c;
      if (tip === 0) { const n = 2 + Math.floor(Math.random() * 5); s = `Günlük yevmiye ${Y} TL. ${n} gün çalıştın. Toplam kaç TL?`; c = Y * n; }
      else if (tip === 1) { s = `1 gün gitmedin. Kesinti: ${P} TL prim + 2 günlük yevmiye (günlüğü ${Y} TL). Toplam kesinti?`; c = P + 2 * Y; }
      else if (tip === 2) { const n = 18 + Math.floor(Math.random() * 8), g = 1 + Math.floor(Math.random() * 2); s = `${n} gün çalıştın, günlüğü ${Y} TL. ${g} gün gitmedin, her biri için ${P + Y} TL kesildi. Eline kaç geçer?`; c = n * Y - g * (P + Y); }
      else if (tip === 3) { const m = 3 + Math.floor(Math.random() * 6); s = `${m * 10} saat mesai yaptın, saati ${Math.round(Y / 80) * 10} TL. Mesai parası kaç TL?`; c = m * 10 * Math.round(Y / 80) * 10; }
      else { const t = 36000, k = rastgele([4, 6, 8, 9]); s = `Laptop ${t} TL'ye satıldı, ${k} kişiye bölüştürülecek. Kişi başı?`; c = t / k; }
      const yan = new Set([c]); while (yan.size < 4) { const d = rastgele([-1, 1]) * rastgele([50, 100, 250, 500, 1000, Y, P]); if (c + d > 0) yan.add(c + d); }
      const sec = karistir([...yan]); return { s, sec, dogru: sec.indexOf(c) };
    },
    KUTU: (i) => ({ x: 130 + (i % 2) * 360, y: 300 + Math.floor(i / 2) * 90, w: 340, h: 72 }),
    kur() { const o = { r: 0, hata: 0, imlec: 0, sonuc: null, bekle: 0 }; o.q = M.hesap.soru(0); o.sure = 18; o.sureMax = 18; return o; },
    guncelle(s, o, dt) {
      s.konus = { x: 120, y: 260 };
      if (o.bekle > 0) { o.bekle -= dt; if (o.bekle <= 0) { o.q = M.hesap.soru(o.r); o.sure = Math.max(12, 18 - o.r * 0.6); o.sureMax = o.sure; o.sonuc = null; } return; }
      o.sure -= dt;
      if (G.sol) o.imlec = (o.imlec + 3) % 4; if (G.sag) o.imlec = (o.imlec + 1) % 4;
      let c = null; if (G.sayi >= 1 && G.sayi <= 4) c = G.sayi - 1;
      for (let i = 0; i < 4; i++) if (icinde(G.tik, M.hesap.KUTU(i))) c = i;
      if (c == null && onay()) c = o.imlec;
      if (c == null && o.sure <= 0) c = -1;
      if (c != null) {
        o.bekle = 1.2;
        if (c === o.q.dogru) { o.r++; o.sonuc = "✅ Doğru"; SES.burger(); if (o.r === 4) anlat("İbo izin gününü hesaplıyor: 1 gün yatarsa 6-7 bin gider."); if (o.r === 7) anlat("Son hesaplar. Laptop parası da işin içine girdi."); if (o.r >= 10) { mesaj("🧮 Hesap tuttu, izin iptal", 2); return bitir(); } }
        else { o.hata++; o.bekle = 2.4; o.sonuc = c < 0 ? `⏰ Süre bitti. Doğrusu ${o.q.sec[o.q.dogru].toLocaleString("tr-TR")} TL` : `❌ Doğrusu ${o.q.sec[o.q.dogru].toLocaleString("tr-TR")} TL`; yanlis(); if (o.hata >= 3) return ol("Prim kesildi, yevmiye yandı"); }
      }
    },
    ciz(s, o) {
      zemin("#052e16", "#14532d");
      yuvarlak(80, 60, 800, 200, 24, "#f8fafc");
      ctx.font = "800 26px sans-serif"; const satir = A.satirSar(o.q.s, 720);
      satir.forEach((l, i) => yazi(l, 480, 130 + i * 36, "800 26px sans-serif", "#0f172a"));
      bar(110, 225, 740, 12, o.sure / o.sureMax, o.sure < 3 ? "#ef4444" : "#16a34a", "#e2e8f0");
      for (let i = 0; i < 4; i++) dugmeCiz(M.hesap.KUTU(i), `${i + 1}) ${o.q.sec[i].toLocaleString("tr-TR")} TL`, o.bekle > 0 && i === o.q.dogru ? "#16a34a" : "#1e293b", i === o.imlec);
      if (o.sonuc) yazi(o.sonuc, 480, 505, "900 26px sans-serif", o.sonuc.startsWith("✅") ? "#4ade80" : "#fca5a5");
      yazi(`${o.r}/10`, 880, 300, "900 24px sans-serif", "#bbf7d0");
      kalpler(3 - o.hata, 3, 820, 340);
    },
    skor: (o) => `🧮 ${o.r}/10`,
    gorev: () => "Doğru hesabı seç: 1-4, ← → + Boşluk ya da dokun",
  };

  // =========================================================
  // 57) Kerpe'de Olta: misinayı gergin tut, kopartma
  // =========================================================
  M.olta = {
    BALIK: ["🐟", "🐠", "🐡", "🦈"],
    kur() { const o = { n: 0, hata: 0, t: 0 }; M.olta.yeni(o); return o; },
    yeni(o) { o.ger = 0.45; o.ilerle = 0; o.cek = 0; o.cekHedef = 0.3; o.degis = 0; o.faz = "bekle"; o.bekle = 1 + Math.random() * 1.5; o.guc = 1 + o.n * 0.32; },
    guncelle(s, o, dt) {
      s.konus = { x: 200, y: 250 };
      o.t += dt;
      if (o.faz === "bekle") { o.bekle -= dt; if (o.bekle <= 0) { o.faz = "cek"; soyle("Vurdu vurdu!", 1); bip(700, 900, 0.1); } return; }
      if (o.faz === "ara") { o.bekle -= dt; if (o.bekle <= 0) M.olta.yeni(o); return; }
      o.degis -= dt; if (o.degis <= 0) { o.cekHedef = Math.random() < 0.3 ? 0.9 + Math.random() * 0.5 : Math.random() * 0.6; o.degis = 0.4 + Math.random() * 0.9; }
      o.cek += (o.cekHedef - o.cek) * Math.min(1, dt * 4);
      const sar = basili();
      o.ger += (sar ? 0.22 + o.cek * 0.5 * o.guc : -0.45 + o.cek * 0.12) * dt;
      if (sar && o.ger > 0.15 && o.ger < 0.85) o.ilerle += dt * (0.24 - o.n * 0.025);
      else if (!sar) o.ilerle = Math.max(0, o.ilerle - dt * 0.04);
      if (o.ger >= 1) { o.hata++; yanlis(); mesaj("💥 Misina koptu", 1.4); o.faz = "ara"; o.bekle = 1.2; if (o.hata >= 3) return ol("Üç misina koptu, Kerpe'den eli boş"); return; }
      if (o.ger <= 0) { o.hata++; yanlis(); mesaj("🐟 Balık kaçtı", 1.4); o.faz = "ara"; o.bekle = 1.2; if (o.hata >= 3) return ol("Balıklar kaçtı. Salih: 'Bir Carlsberg al, ayıl'"); return; }
      if (o.ilerle >= 1) {
        o.n++; SES.burger(); mesaj(`${M.olta.BALIK[o.n - 1]} Yakalandı (${o.n}/4)`, 1.5); o.faz = "ara"; o.bekle = 1.3;
        if (o.n === 2) anlat("Salih kayalıktan bağırıyor: 'Kerpe'de anamızı siktiler.' Balıklar büyüyor.");
        if (o.n === 3) anlat("Sıradaki koca bir şey. Misina zor dayanır.");
        if (o.n >= 4) { mesaj("🦈 Kerpe'nin efsanesi yakalandı", 2.2); return bitir(); }
      }
    },
    ciz(s, o) {
      zemin("#38bdf8", "#0c4a6e");
      ctx.fillStyle = "#0369a1"; ctx.fillRect(0, 220, VW, VH - 220);
      for (let x = 0; x < VW; x += 40) { ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(x + Math.sin(o.t * 2 + x) * 10, 220, 24, 3); }
      ctx.fillStyle = "#57534e"; ctx.beginPath(); ctx.moveTo(0, 230); ctx.lineTo(300, 230); ctx.lineTo(240, 300); ctx.lineTo(0, 320); ctx.fill();
      berkayCiz(170, 232, 110);
      const bx = 520 + Math.sin(o.t * 3) * 120 * o.cek, by = 330 + (1 - o.ilerle) * 120;
      ctx.strokeStyle = o.ger > 0.85 ? "#ef4444" : "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(250, 140); ctx.quadraticCurveTo(400, 160 + (1 - o.ger) * 120, bx, by); ctx.stroke();
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(200, 200); ctx.lineTo(250, 140); ctx.stroke();
      if (o.faz === "cek") emoji(M.olta.BALIK[Math.min(o.n, 3)], bx, by + 20, 44 + o.n * 10);
      // gerginlik
      const X = 880, Y = 120, H = 300;
      yuvarlak(X, Y, 40, H, 12, "#0f172a");
      ctx.fillStyle = "rgba(239,68,68,.6)"; ctx.fillRect(X + 4, Y + 4, 32, H * 0.15);
      ctx.fillStyle = "rgba(34,197,94,.6)"; ctx.fillRect(X + 4, Y + 4 + H * 0.15, 32, H * 0.6);
      ctx.fillStyle = "rgba(239,68,68,.6)"; ctx.fillRect(X + 4, Y + 4 + H * 0.75, 32, H * 0.25 - 8);
      yuvarlak(X - 8, Y + H - o.ger * H - 3, 56, 6, 3, "#fff");
      yazi("Gerginlik", X + 20, Y - 12, "800 13px sans-serif");
      bar(320, 500, 420, 18, o.ilerle, "#facc15"); yazi("Sarılan misina", 530, 490, "700 14px sans-serif");
      kalpler(3 - o.hata, 3, 40, 380, "🎣", "💥");
      emoji("🍺", 60, 460, 40);
    },
    skor: (o) => `🐟 ${o.n}/4`,
    gorev: () => "Basılı tut = sar (Boşluk / Z / ekrana bas). İbreyi yeşilde tut",
  };

  // =========================================================
  // 58) Rıdo'nun Topu: topu yere düşürme
  // =========================================================
  M.sektir = {
    kur() { return { x: 480, can: 3, sayi: 0, toplar: [{ x: 480, y: 120, vx: 0, vy: 0 }], t: 0, ruzgar: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: o.x, y: 300 };
      o.t += dt;
      const hiz = 560; if (G.tus.sol) o.x -= hiz * dt; if (G.tus.sag) o.x += hiz * dt;
      if (G.imlec.bas) o.x += (G.imlec.x - o.x) * Math.min(1, dt * 12);
      o.x = kenar(o.x, 60, VW - 60);
      if (o.sayi >= 20) o.ruzgar = Math.sin(o.t * 0.7) * 120;
      const gr = 560 + o.sayi * 9;
      for (const b of o.toplar) {
        b.vy += gr * dt; b.vx += o.ruzgar * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 20 || b.x > VW - 20) { b.vx *= -0.9; b.x = kenar(b.x, 20, VW - 20); }
        if (b.vy > 0 && b.y > 400 && b.y < 445 && Math.abs(b.x - o.x) < 55) {
          b.vy = -(560 + Math.random() * 80); b.vx = kenar((b.x - o.x) * 4 + (Math.random() - 0.5) * 70, -230, 230); o.sayi++; SES.zipla(); b.y = 400;
          if (o.sayi === 10) anlat("Kurban: 'Rıdo'nun topunu verdiniz mi?' Herkes izliyor.");
          if (o.sayi === 18) { anlat("Salih ikinci topu attı: 'Bende de top var.'"); o.toplar.push({ x: 200, y: 60, vx: 80, vy: 0 }); }
          if (o.sayi === 20) anlat("Rüzgar çıktı. Top kendi kafasına göre gidiyor.");
          if (o.sayi >= 35) { mesaj("⚽ 35 sektirme! Top Berkay'ın", 2.2); return bitir(); }
        }
        if (b.y > VH + 20) { o.can--; yanlis(); soyle("Top yere değdi aq", 1.2); b.x = 480; b.y = 80; b.vx = 0; b.vy = 0; if (o.can <= 0) return ol("Top yere düştü, Rıdo topunu geri istedi"); }
      }
    },
    ciz(s, o) {
      zemin("#166534", "#14532d");
      ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 4; ctx.strokeRect(40, 40, VW - 80, VH - 80); ctx.beginPath(); ctx.arc(480, 280, 80, 0, 7); ctx.stroke();
      for (const b of o.toplar) emoji("⚽", b.x, b.y, 44, o.t * 6);
      berkayCiz(o.x, 545, 140);
      yazi(String(o.sayi), 480, 110, "900 60px sans-serif", "#fde68a"); yazi("sektirme", 480, 140, "700 16px sans-serif");
      if (o.ruzgar) yazi(o.ruzgar > 0 ? "💨 →" : "← 💨", 480, 180, "800 22px sans-serif", "#bae6fd");
      kalpler(o.can, 3, 70, 110);
    },
    skor: (o) => `⚽ ${o.sayi}/35`,
    gorev: () => "← → ya da sürükle. Topu kafayla sektir, yere düşürme",
  };

  // =========================================================
  // 59) Su Nasıl Kaldırsın: simitle kayaların arasından geç
  // =========================================================
  M.marti = {
    kur() { return { y: 260, vy: 0, kaya: [], zaman: 0.5, gec: 0, can: 3, koru: 0, t: 0 }; },
    guncelle(s, o, dt) {
      s.konus = { x: 220, y: o.y - 40 };
      o.t += dt; o.koru = Math.max(0, o.koru - dt);
      if (onay() || G.tik) { o.vy = -330; SES.zipla(); }
      o.vy += 900 * dt; o.y += o.vy * dt;
      const hiz = 210 + o.gec * 5, bosluk = Math.max(150, 220 - o.gec * 3);
      o.zaman -= dt; if (o.zaman <= 0) { const orta = 140 + Math.random() * (VH - 280); o.kaya.push({ x: VW + 40, orta, bosluk, gecti: false }); o.zaman = Math.max(1.05, 1.6 - o.gec * 0.02); }
      for (const k of o.kaya) k.x -= hiz * dt;
      o.kaya = o.kaya.filter((k) => k.x > -80);
      let carp = o.y < 10 || o.y > VH - 30;
      for (const k of o.kaya) {
        if (!k.gecti && k.x < 200) { k.gecti = true; o.gec++; SES.burger(); if (o.gec === 8) anlat("İbo: 'Tepeden atlıcaz mı?' Kurban: 'Geçen de aynısını dedin, gidince oturuyon orda.'"); if (o.gec === 16) anlat("Dalgalar büyüdü. Kayalar sıklaşıyor."); if (o.gec >= 25) { mesaj("🛟 Kıyıya ulaştın. Su kaldırdı!", 2.2); return bitir(); } }
        if (Math.abs(k.x - 220) < 50 && (o.y < k.orta - k.bosluk / 2 + 10 || o.y > k.orta + k.bosluk / 2 - 10)) carp = true;
      }
      if (carp && o.koru <= 0) { o.can--; yanlis(); o.koru = 1.6; o.vy = -200; o.y = kenar(o.y, 60, VH - 80); soyle("Kayaya çarptık!", 1); if (o.can <= 0) return ol("Kurban: 'Su nasıl kaldırsın 100 kiloyu'"); }
      o.y = kenar(o.y, 0, VH - 20);
    },
    ciz(s, o) {
      zemin("#0284c7", "#082f49");
      for (let i = 0; i < 5; i++) { ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, 80 + i * 100 + Math.sin(o.t + i) * 10, VW, 6); }
      for (const k of o.kaya) {
        const ust = k.orta - k.bosluk / 2, alt = k.orta + k.bosluk / 2;
        yuvarlak(k.x - 45, -20, 90, ust + 20, 20, "#57534e"); yuvarlak(k.x - 45, alt, 90, VH - alt + 20, 20, "#57534e");
      }
      if (!(o.koru > 0 && Math.floor(o.t * 10) % 2)) { emoji("🛟", 220, o.y, 64); berkayCiz(220, o.y + 8, 56); }
      yazi(`${o.gec}/25`, 860, 120, "900 30px sans-serif");
      kalpler(o.can, 3, 40, 110);
    },
    skor: (o) => `🛟 ${o.gec}/25`,
    gorev: () => "Kulaçla: Boşluk / ⬆ / dokun. Kayaların arasından geç",
  };

  // =========================================================
  // 60) Kim Osurdu: kütüphanede gaz mayın tarlası
  // =========================================================
  M.mayin = {
    C: 10, R: 6, N: 10, X0: 150, Y0: 110, K: 62,
    kur() {
      const m = M.mayin, o = { h: [], ac: [], bay: [], imlec: [0, 0], can: 3, ilk: true, bayrakMod: false, acilan: 0 };
      for (let i = 0; i < m.C * m.R; i++) { o.h.push(false); o.ac.push(false); o.bay.push(false); }
      return o;
    },
    yerlestir(o, guvenli) {
      const m = M.mayin; const yasak = new Set(M.mayin.komsu(guvenli).concat([guvenli]));
      let n = 0; while (n < m.N) { const i = Math.floor(Math.random() * m.C * m.R); if (!o.h[i] && !yasak.has(i)) { o.h[i] = true; n++; } }
    },
    komsu(i) { const m = M.mayin, x = i % m.C, y = Math.floor(i / m.C), l = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && a < m.C && b >= 0 && b < m.R) l.push(b * m.C + a); } return l; },
    say(o, i) { return M.mayin.komsu(i).filter((k) => o.h[k]).length; },
    ac(o, i) {
      const yigin = [i];
      while (yigin.length) { const k = yigin.pop(); if (o.ac[k] || o.bay[k]) continue; o.ac[k] = true; if (!o.h[k]) o.acilan++; if (!o.h[k] && M.mayin.say(o, k) === 0) yigin.push(...M.mayin.komsu(k)); }
    },
    guncelle(s, o, dt) {
      const m = M.mayin; s.konus = { x: 80, y: 480 };
      const y = G.yon(); if (y) { o.imlec[0] = kenar(o.imlec[0] + y[0], 0, m.C - 1); o.imlec[1] = kenar(o.imlec[1] + y[1], 0, m.R - 1); }
      let hedef = null, bayrak = false;
      if (G.tik) {
        if (icinde(G.tik, { x: 780, y: 490, w: 160, h: 50 })) { o.bayrakMod = !o.bayrakMod; return; }
        const cx = Math.floor((G.tik.x - m.X0) / m.K), cy = Math.floor((G.tik.y - m.Y0) / m.K);
        if (cx >= 0 && cx < m.C && cy >= 0 && cy < m.R) { hedef = cy * m.C + cx; bayrak = o.bayrakMod; o.imlec = [cx, cy]; }
      }
      if (G.sec) hedef = o.imlec[1] * m.C + o.imlec[0];
      if (G.at) { hedef = o.imlec[1] * m.C + o.imlec[0]; bayrak = true; }
      if (hedef == null || o.ac[hedef]) return;
      if (bayrak) { o.bay[hedef] = !o.bay[hedef]; bip(600, 700, 0.05); return; }
      if (o.bay[hedef]) return;
      if (o.ilk) { o.ilk = false; M.mayin.yerlestir(o, hedef); }
      if (o.h[hedef]) { o.ac[hedef] = true; o.can--; yanlis(); soyle(rastgele(["Kim osurdu aq!", "Lahmacun…", "Tamam gidiyom ben eve"]), 1.4); parcaPatla(m.X0 + (hedef % m.C) * m.K + 31, m.Y0 + Math.floor(hedef / m.C) * m.K + 31, "#84cc16", 14); if (o.can <= 0) return ol("Kurban bayıldı. 'Tamam gidiyom ben eve'"); return; }
      M.mayin.ac(o, hedef); bip(500, 650, 0.04, "triangle", 0.05);
      if (o.acilan === Math.floor(m.C * m.R * 0.4)) anlat("Alihan grupta: 'Kim osurdu götünü yarıyım onun.' Herkes birbirine bakıyor.");
      if (o.acilan >= m.C * m.R - m.N) { mesaj("🪟 Bütün temiz masalar bulundu, camı açtınız", 2.2); return bitir(); }
    },
    ciz(s, o) {
      const m = M.mayin;
      zemin("#e7e5e4", "#d6d3d1");
      yazi("📚 Belsa Kütüphanesi · sessiz çalışma alanı", 480, 70, "800 22px sans-serif", "#44403c");
      const RENK = ["", "#2563eb", "#16a34a", "#dc2626", "#7c3aed", "#b45309", "#0891b2", "#000", "#555"];
      for (let i = 0; i < m.C * m.R; i++) {
        const x = m.X0 + (i % m.C) * m.K, y = m.Y0 + Math.floor(i / m.C) * m.K;
        yuvarlak(x + 2, y + 2, m.K - 4, m.K - 4, 8, o.ac[i] ? (o.h[i] ? "#a3e635" : "#fafaf9") : "#a8a29e");
        if (o.ac[i]) { if (o.h[i]) emoji("💨", x + 31, y + 31, 34); else { const n = M.mayin.say(o, i); if (n) yazi(String(n), x + 31, y + 41, "900 26px sans-serif", RENK[n]); } }
        else { emoji(o.bay[i] ? "🚩" : "🪑", x + 31, y + 31, 28); }
        if (o.imlec[0] === i % m.C && o.imlec[1] === Math.floor(i / m.C)) { ctx.strokeStyle = "#f97316"; ctx.lineWidth = 4; ctx.strokeRect(x + 2, y + 2, m.K - 4, m.K - 4); }
      }
      dugmeCiz({ x: 780, y: 490, w: 160, h: 50 }, o.bayrakMod ? "🚩 Bayrak: AÇIK" : "🚩 Bayrak", o.bayrakMod ? "#ea580c" : "#57534e");
      yazi(`Gaz: ${m.N} · açılan ${o.acilan}/${m.C * m.R - m.N}`, 300, 520, "800 18px sans-serif", "#44403c");
      kalpler(o.can, 3, 60, 110, "😷", "🤢");
    },
    skor: (o) => `🪑 ${o.acilan}/${M.mayin.C * M.mayin.R - M.mayin.N}`,
    gorev: () => "Sayı = etrafta kaç gazlı sandalye var. Dokun / Boşluk aç, Z ya da 🚩 bayrak",
  };

  return M;
});
