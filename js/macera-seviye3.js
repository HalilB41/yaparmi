// macera-seviye3.js — 51-100. bölümler. Hikâyeler grup sohbetinden.
// "anlat": ilk 2 satır bölüm başlarken ekranın ortasında, kalanı oyun sırasında arka planda yazılır.
(function () {
  const SEV = window.MACERA_SEVIYELER || (window.MACERA_SEVIYELER = []);
  SEV.push(
    // ---------------- 51-60 ----------------
    {
      ad: "NCity Boks", kim: "Berkay", tema: "gece", mini: "boks", ikon: "🥊", muzik: "neon",
      ipucu: "Güç ibresi: ibre aşağı yukarı gidiyor. Boşluk / Z / ekrana dokun ile vur. Ne kadar yüksekte vurursan o kadar güçlü, ama kırmızıya girersen el sakatlanır. 3 vuruşun toplamıyla Alihan, Kurban ve İbo'nun rekorunu geç. 3 el hakkın var.",
      anlat: [
        "NCity'de buluşma. Köşede bir boks makinesi duruyor.",
        "Rekor tablosunda Alihan, Kurban ve İbo var. Berkay eldiveni taktı.",
        "Kimse uyarmadı: o makine el kırar.",
        "Bir önceki buluşmayı da bu makine yüzünden erken terk etmişti.",
      ],
      sozler: ["Bak şimdi", "999 gelir", "Elim sağlam aq", "Rekor benim"], bitisSoz: ["Rekor Berkay'da", "El sağlam… şimdilik"],
    },
    {
      ad: "201 Yine Dolu", kim: "Burger", tema: "otobus", mini: "otobus", ikon: "🚌", muzik: "yol",
      ipucu: "Otobüsler sağdan geliyor. Sadece 201 durağın önündeyken Boşluk / Z / dokun ile bin. Yanlış otobüse binersen ya da 201'i kaçırırsan can gider. 5 gün okula yetiş.",
      anlat: [
        "Burger her sabah aynı cümleyle uyanır: 'Yine yollara düşecez o boklu 201'de.'",
        "3,5 saat uyku, ilk ders 9'da. 201 kaçarsa bir sonraki 40 dakika sonra.",
        "Durağa her şey geliyor: 210, 102, 120… 201 hariç.",
        "Bugün de 201 dolu gelirse yürüyecek.",
      ],
      sozler: ["Yine 201 aq", "Bu da değil", "Şoför bakmıyor bile", "3,5 saat uyku yeter"], bitisSoz: ["5 gün okula yetiştin", "201 bu sefer kaçmadı"],
    },
    {
      ad: "9.966", kim: "İbo", tema: "kutuphane", mini: "kronometre", ikon: "⏱️", muzik: "sinav",
      ipucu: "Kronometreyi tam 10.000 saniyede durdur (Boşluk / Z / dokun). İlk turda ±0.35 sn pay var, her turda biraz daralıyor (son tur ±0.15). 4. turdan sonra ekran 6. saniyede kararıyor, içinden say. 6 tur, 3 hata hakkı.",
      anlat: [
        "İbo kronometre oyununda 9.966'da durdurup gruba fotoğraf attı.",
        "Alihan'ın cevabı: 'Niye 34'te durdurmadın?'",
        "Bu sefer tam 10.000 olacak. Fotoğraf hazır.",
        "Ekrana bakma. Say: bir… iki… üç…",
      ],
      sozler: ["Tam 10 olcak", "Niye 34'te durdurmadın", "Bir daha", "Az kaldı aq"], bitisSoz: ["10.000! Fotoğraf gruba atıldı", "Alihan sustu"],
    },
    {
      ad: "12 TL Nedir Aq", kim: "Kurban", tema: "borsa", mini: "kupa", ikon: "💵", muzik: "borsa",
      ipucu: "Kurban parayı bardaklardan birinin altına saklıyor ve karıştırıyor. Paranın olduğu bardağı gözünle takip et, sonra 1-5 tuşlarıyla, ← → + Boşluk ile ya da dokunarak seç. 6 tur, 3 hata hakkı.",
      anlat: [
        "Kurban'ın 30 bin TL'si var. Banka hesabında ise 12 TL görünüyor.",
        "Ekran görüntüsünü attı: '12 TL nedir aq.' Grupta kimse inanmadı.",
        "Para bir yerde. Kurban çok iyi saklıyor.",
        "Gözünü bardaktan ayırma.",
      ],
      sozler: ["12 TL nedir aq", "Benim param yok", "Bankayım ben", "Bakma oraya"], bitisSoz: ["Para bulundu", "Kurban: 'O benim değil'"],
    },
    {
      ad: "Pilavcı Abla", kim: "İbo", tema: "mutfak", mini: "yakala", ikon: "🍚", muzik: "mutfak",
      ipucu: "← → ya da parmağınla tepsiyi gezdir. 💧 su, 🍚 pilav, 🥤, 🍗 yakala. 🧾 hesap fişi ve 🌶️ acı biber can götürür. 35 tane topla.",
      anlat: [
        "İbo saat 12'de grupta: '1 saate kim pilavcı abla gelir?'",
        "Üstüne bir de sınırsız su kampanyası buldu. Ekip toplandı.",
        "Tepsi Berkay'da. Bedava olan her şey tepsiye.",
        "Dikkat et, hesap fişi kimin önüne düşerse ödeyen o.",
      ],
      sozler: ["Sınırsız su la", "Pilav bedava mı", "Hesap bende değil", "Bir tabak daha"], bitisSoz: ["Ekip doydu", "Hesap İbo'ya kaldı"],
    },
    {
      ad: "Devamsızlık Primi", kim: "İbo", tema: "depo", mini: "hesap", ikon: "🧮", muzik: "depo",
      ipucu: "Hesap sorusu geliyor: dört cevaptan doğrusunu seç. 1-4 tuşları, ← → + Boşluk ya da dokun. Her soruya 12-18 saniye. Yanlışta doğru cevap gösterilir. 10 doğru, 3 hata hakkı.",
      anlat: [
        "İbo hesapladı: 1 gün sebepsiz gitmezsen 4.000 TL prim gider. Üstüne 2 günlük yevmiye.",
        "Yani bir gün yatmanın bedeli 6-7 bin TL.",
        "Berkay yarın gitmemeyi düşünüyor. Önce hesap yapsın.",
        "Laptop 36 bine satıldı. O hesap da ortada.",
      ],
      sozler: ["Prim gider aq", "Hesap makinesi nerde", "4 bin prim", "Gitmezsem ne olur"], bitisSoz: ["Hesap tuttu", "İzin iptal, yarın işe"],
    },
    {
      ad: "Kerpe'de Olta", kim: "Salih", tema: "kerpe", mini: "olta", ikon: "🎣", muzik: "yol",
      ipucu: "Balık vurunca basılı tut (Boşluk / Z / ekrana bas) ve misinayı sar. Sağdaki ibre yeşilde kalmalı: fazla sararsan misina kopar, bırakırsan balık kaçar. 4 balık, 3 hak.",
      anlat: [
        "Sabahın köründe Kerpe yolu. Salih: 'Beko ayılman lazım senin, Kerpe'de al bir tane Carlsberg.'",
        "Kayalıklara oturuldu. Olta Berkay'da.",
        "Salih yolu hatırlattı: 'Ölüyorduk Kerpe yolunda.' Bu sefer sağ salim geldik.",
        "Balıklar büyüdükçe daha sert çekiyor.",
      ],
      sozler: ["Vurdu vurdu", "Sar sar", "Kaçtı aq", "Carlsberg var mı"], bitisSoz: ["Kerpe'nin efsanesi yakalandı", "Akşam balık var"],
    },
    {
      ad: "Rıdo'nun Topu", kim: "Berkay", tema: "halisaha", mini: "sektir", ikon: "⚽", muzik: "yol",
      ipucu: "← → ya da parmağınla Berkay'ı gezdir. Top kafana değince sekiyor. Yere düşürmeden 35 sektir. Sonra ikinci top geliyor, rüzgar da çıkıyor. 3 hak.",
      anlat: [
        "Berkay maça her zaman kendi topunu getirir.",
        "Grupta muhabbet döner: 'Rıdo'nun topunu verdiniz mi? Bende top.'",
        "Maç başlamadan ısınma. Top yere düşmeyecek.",
        "3. lig topçusu dediğin bunu yapar.",
      ],
      sozler: ["Top benim", "3. lig refleksi", "Bak bak bak", "Rıdo'nun topu nerde"], bitisSoz: ["35 sektirme", "3. lig topçusu"],
    },
    {
      ad: "Su Nasıl Kaldırsın", kim: "Kurban", tema: "kerpe", mini: "marti", ikon: "🛟", muzik: "yol",
      ipucu: "Boşluk / ⬆ / ekrana dokun ile kulaç at, yukarı çık. Bırakınca batarsın. Kayaların arasındaki boşluktan geç. 25 kaya, 3 hak.",
      anlat: [
        "Gece Kurban bir deniz videosu attı: 'İbo suyun ayarlarıyla oynuyor.'",
        "'Su nasıl kaldırsın 100 kiloyu?' Berkay simidi kaptı.",
        "Kıyıya kadar kayaların arasından yüzmek lazım.",
        "Kubi kıyıda bekliyor, video çekmeye hazır.",
      ],
      sozler: ["Su kaldırır", "Kulaç kulaç", "Batmıyom aq", "Tepeden atlıcaz mı"], bitisSoz: ["Su kaldırdı", "Kıyıya vardın"],
    },
    {
      ad: "Kim Osurdu", kim: "Alihan", tema: "kutuphane", mini: "mayin", ikon: "💨", muzik: "kutuphane",
      ipucu: "Mayın tarlası: bir sandalyeye dokun (ya da ok tuşlarıyla seç, Boşluk) ve aç. Sayı, etrafındaki 8 sandalyeden kaçında gaz olduğunu gösterir. Gazlı olduğunu düşündüğün yere Z ya da 🚩 modu ile bayrak koy. Bütün temiz sandalyeleri aç. 3 hak.",
      anlat: [
        "Lahmacun günü. Kütüphanede sessiz çalışma alanı.",
        "Kurban kokudan bayılmak üzere. Alihan gruba yazdı: 'Kim osurdu, götünü yarıyım onun.'",
        "Gazın kaynağını bulmak için bütün masaları tek tek koklaman lazım.",
        "Berkay çantasını topluyor: 'Tamam gidiyom ben eve.'",
      ],
      sozler: ["Ben değilim", "Kim osurdu aq", "Lahmacun yüzünden", "Cam açın"], bitisSoz: ["Temiz masalar bulundu", "Cam açıldı, Kurban yaşıyor"],
    }
  );

  SEV.push(
    // ---------------- 61-70 ----------------
    {
      ad: "Köfteci Yusuf", kim: "Salih", tema: "mutfak", mini: "siparis", ikon: "🍖", muzik: "mutfak",
      ipucu: "Soldaki siparişi tepsiye eksiksiz koy: 1-8 tuşları, ürüne dokun ya da ← → + ⬆. Yanlış eklediğini ⬇ ile ya da tepsideki ürüne dokunarak çıkar. Z / SERVİS ile gönder. 4. siparişten sonra Burger tepsiden yiyor. 8 sipariş, 3 hata.",
      anlat: [
        "Salih'in planı belli: 'Köfteci Yusuf, ekmek kadayıfı yiyek yarın, bol kaymaklı tahinli.'",
        "Ekip masaya oturdu. Siparişleri Berkay taşıyacak.",
        "Burger kapıda bekliyor. Kimse onu içeri almak istemiyor.",
        "Masalar doluyor, siparişler uzuyor.",
      ],
      sozler: ["Bir porsiyon daha", "Kadayıf nerde", "Burger yeme onu", "Hesap ayrı ayrı"], bitisSoz: ["Bütün masalar doydu", "Kadayıf da geldi"],
    },
    {
      ad: "Dünya Kupası Topu", kim: "Salih", tema: "halisaha", mini: "firlat", ikon: "⚽", muzik: "yol",
      ipucu: "Topu duvarın üstünden yeşil bahçeye at. Fare / parmak: topu geri çek, bırak (sapan gibi). Klavye: ← → açı, Boşluk / Z basılı tut = güç, bırak = at. Rüzgara dikkat. 6 isabet, 3 hata.",
      anlat: [
        "Salih maça bir top getirdi: 'Dünya Kupası topu Beko, kızın kardeşinden çaldım.'",
        "Maç bitti. Top sahibine dönecek, ama kapıyı çalmaya kimse cesaret edemiyor.",
        "Plan basit: duvarın üstünden bahçeye.",
        "Salih: 'Benim toplarla oynarız, herkese yeter.'",
      ],
      sozler: ["Kızın kardeşinden çaldım", "Duvarı geç", "Rüzgar var aq", "Bahçeye bahçeye"], bitisSoz: ["Top sahibine döndü", "Kimse görmedi"],
    },
    {
      ad: "Sınırsız Ayran", kim: "Kurban", tema: "mutfak", mini: "kaydir", ikon: "🥛", muzik: "mutfak",
      ipucu: "Basılı tut (Boşluk / Z / ekrana bas): güç çubuğu dolup boşalıyor. Bıraktığın anda ayran masada kayar. Yeşil tabakta durmalı. Masadan düşerse Kurban fotoğraflıyor. 6 isabet, 3 hata.",
      anlat: [
        "Restoranda sınırsız ayran var. Grup bunu sonuna kadar kullanıyor.",
        "Kurban her bardağı fotoğraflayıp gruba atıyor: 'Sınırsız ayranı kullanıyor.'",
        "Bardak masanın öbür ucundaki tabağa kayacak.",
        "Masada boş bardaklar birikti.",
      ],
      sozler: ["Bir ayran daha", "Sınırsız ya", "Kaydır kaydır", "Kurban çekme"], bitisSoz: ["Kampanya sömürüldü", "Garson pes etti"],
    },
    {
      ad: "Yanımda Ailem Var", kim: "Alihan", tema: "gece", mini: "isik", ikon: "📞", muzik: "gece",
      ipucu: "Kırmızı ışık, yeşil ışık: basılı tut (Boşluk / Z / ekrana bas) = telefonda konuş. 👀 ÖHÖ yazınca baba dönüyor, hemen bırak. Babayken konuşursan can gider. 5 adım, 3 can.",
      anlat: [
        "İbo bir iş ilanı buldu, Alihan'ın araması lazım.",
        "Alihan: 'Sen arasana, yanımda ailem var. Babamla muhabbet ediyorum.'",
        "İbo ısrar etti. Telefon açıldı, baba da yanında.",
        "Baba her öksürdüğünde dönüp bakıyor.",
      ],
      sozler: ["Sen arasana", "Ailem yanımda", "Sessiz ol", "Babam bakıyor"], bitisSoz: ["İş görüşmesi ayarlandı", "Baba hiçbir şey anlamadı"],
    },
    {
      ad: "Erken Gelen Temizler", kim: "Alihan", tema: "gece", mini: "paspas", ikon: "🧹", muzik: "gece",
      ipucu: "Ok tuşları / WASD ya da parmağınla paspası gezdir. Gri yerleri temizle. Sonra çamurlu ayakkabılarla gelenler yerleri yine kirletiyor. 45 saniyede %92 temiz.",
      anlat: [
        "Alihan maça çağırdı: '10:30 gibi bizde olun. Erken gelirseniz evi temizlersiniz.'",
        "'Gelirken cips kola alın, bir sürü.' Berkay 9'da geldi.",
        "Paspas eline verildi. Maça 45 saniye.",
        "Arkadan gelenler ayakkabıyla giriyor.",
      ],
      sozler: ["Erken geldim aq", "Ayakkabıyla girme", "Cips nerde", "Paspas bende"], bitisSoz: ["Ev pırıl pırıl", "Maç başlasın"],
    },
    {
      ad: "Yol Tarifi", kim: "Alihan", tema: "otobus", mini: "rota", ikon: "🗺️", muzik: "yol",
      ipucu: "Alihan yolu tarif ediyor: turuncu çizgi beliriyor, ezberle. Sonra aynı yolu ok tuşlarıyla ya da yan kareye dokunarak adım adım yürü. Yanlış adımda tarif kısa bir süre tekrar gösterilir. 5 yol, 3 hata.",
      anlat: [
        "Kerpe'ye gidilecek. İbo soruyor: 'Tren garından mı biniyoruz?'",
        "Alihan: 'Otogardan bincez İbo. Kandıra otogarına gel, Yenidoğan, D100.'",
        "Tarif bir kere söylenir. Not alan yok.",
        "Otobüste de yemek yasak. İbo'ya söyleyin.",
      ],
      sozler: ["Otogardan bincez", "Sağdan mı soldan mı", "Yenidoğan D100", "Kayboldum aq"], bitisSoz: ["Otogara vardın", "Otobüs kalkmadan yetiştin"],
    },
    {
      ad: "FIFA Paketi", kim: "Alihan", tema: "zula", mini: "kart", ikon: "🃏", muzik: "neon",
      ipucu: "Yüksek mi düşük mü: ekrandaki paketin reyting aralığına bak. Sıradaki kart elindekinden yüksekse ⬆ / → / sağa dokun, düşükse ⬇ / ← / sola dokun. Eşitse doğru sayılır. 12 doğru, 4 hata.",
      anlat: [
        "Gece 03:20. Alihan FIFA'da Cafu çıkardı, ekran görüntüsünü gruba attı.",
        "Herkes 93'lük Pele almış. Alihan Berkay'a: 'Yarra yedin, hazır mısın?'",
        "Berkay'ın da paket açma sırası geldi.",
        "Paketin aralığına bak, ona göre tahmin et.",
      ],
      sozler: ["Pele çıksın", "Yine bronz", "Hazır mısın", "Paket aç paket"], bitisSoz: ["Takım kuruldu", "Pele yedekte"],
    },
    {
      ad: "24 Saat", kim: "Alihan", tema: "depo", mini: "kahve", ikon: "☕", muzik: "depo",
      ipucu: "← ve → tuşlarına SIRAYLA bas (telefonda ekranın sol ve sağına sırayla dokun). Her çift basış çalıştırır. Aynı tuşa iki kere basarsan enerji gider. ☕ çıkınca Z / ⬆ ya da kahveye dokun. Enerji bitmeden 24 saati doldur.",
      anlat: [
        "Saat 02:59. Alihan iş yerinden fotoğraf attı.",
        "'İbo sen hiç hayatında 24 saat çalıştın mı it?'",
        "Bu bir meydan okuma. Sıra Berkay'da.",
        "Sınırsız kahve hakkı var, İbo henüz hepsini toplamadı.",
      ],
      sozler: ["Sağ sol sağ sol", "Kahve lazım", "Uyumuyom", "24 saat az bile"], bitisSoz: ["24 saat tamam", "Fotoğraf gruba atıldı"],
    },
    {
      ad: "Timur Abi", kim: "Alihan", tema: "halisaha", mini: "pazarlik", ikon: "🕚", muzik: "yol",
      ipucu: "Herkesin şartını oku, hepsine uyan saati bul. ← → ile saat seç, Boşluk / Z ile onayla ya da saate dokun. Süre bitmeden. 6 maç, 3 hata.",
      anlat: [
        "Timur Abi 6'da işten çıkıyor, 7'de evde olmak istiyor. Okul ekibi 5'te çıkıyor.",
        "Herkes başka bir saat istiyor. Halısaha krizi.",
        "Alihan sonunda buldu: 11-12. Kimse itiraz edemedi.",
        "Her hafta yeni bir şart ekleniyor.",
      ],
      sozler: ["Saat kaçta", "Ben 6-7 almam", "Timur Abi gelir mi", "11-12 olsun"], bitisSoz: ["Maç ayarlandı", "Herkes geldi, ilk defa"],
    },
    {
      ad: "Baranlarla Yapak", kim: "Salih", tema: "halisaha", mini: "hokey", ikon: "🏒", muzik: "boss",
      ipucu: "Hava hokeyi: mavi tokmak sensin. Ok tuşları / WASD ya da parmağınla hareket et, diski Salih'in kalesine (üstteki boşluk) vur. Kendi yarı sahandan çıkamazsın. İlk 3 golü atan kazanır.",
      anlat: [
        "Salih maç öncesi uyardı: 'Baranlarla yapak, sert oluyor maç, sarıyor.'",
        "Halısaha kiralanamadı. Maç lunaparktaki hokey masasında.",
        "Alihan kenarda: 'Bugün lavuğa hayatının pasını attım rabonayla.'",
        "Salih hızlandıkça tokmak daha sert geliyor.",
      ],
      sozler: ["Sert oynuyoz", "Rabona", "Ayak dışı bırak", "Kaleye kaleye"], bitisSoz: ["Salih yenildi", "Maç sardı"],
    }
  );

  SEV.push(
    // ---------------- 71-80 ----------------
    {
      ad: "Tır Boşaltma", kim: "Kurban", tema: "depo", mini: "stacker", ikon: "🚛", muzik: "depo",
      ipucu: "Üstteki koli sağa sola gidiyor. Boşluk / Z / dokun ile bırak. Alttakinin dışına taşan kısım kesilir, koli küçülür. Tamamen ıskalarsan can gider. 18 kat, 3 can.",
      anlat: [
        "Berkay tır boşaltıyor, yorgunluktan ölüyor.",
        "Kurban kenarda keyif yapıyor, video çekiyor: 'İzliyoz biz, yevmiyeciyiz. Kölem nasıl, beğendin mi?'",
        "Kolileri düz dizmezsen kule devrilir.",
        "Yevmiye akşam yatacak. Önce tır boşalsın.",
      ],
      sozler: ["Düz koy düz", "Kurban gel yardım et", "Belim gitti", "Kaç koli kaldı"], bitisSoz: ["Tır boşaldı", "Yevmiye hak edildi"],
    },
    {
      ad: "Dolabım Döndü", kim: "İbo", tema: "sabah", mini: "tetris", ikon: "🗄️", muzik: "sinav",
      ipucu: "Tetris: ← → kaydır, ⬆ / Boşluk döndür, ⬇ hızlandır, Z bırak. Telefonda dolabın solu/sağı kaydırır, ortası döndürür, en alt bırakır. 10 satır tamamla. Dolap taşarsa baştan.",
      anlat: [
        "İbo belediyede stajyer. Soyunma dolabına başkaları dosya ve bant atıyor.",
        "Gruba yazdı: 'Dolabım orospuya döndü.'",
        "Dolabı toparlamak Berkay'a kaldı.",
        "Dosyalar gelmeye devam ediyor.",
      ],
      sozler: ["Bu dosya kimin", "Sığmıyor aq", "Döndür döndür", "Dolabım döndü"], bitisSoz: ["Dolap düzenlendi", "Stajyer kazandı"],
    },
    {
      ad: "Gece Yarısı Patates", kim: "Berkay", tema: "mutfak", mini: "match3", ikon: "🍟", muzik: "mutfak",
      ipucu: "Üçlü eşleştir: yan yana iki yiyeceği değiştir, 3 ya da daha fazlası sıralanınca patlar. Önce birine sonra yanındakine dokun. Klavye: ok tuşlarıyla seç, Boşluk, sonra ok yönü. 30 hamlede 20 🍟 topla.",
      anlat: [
        "Berkay yine Popeyes'ta. Patates siparişi, gece yarısı.",
        "'Obez gibi yiyioz ama fizik hâlâ sağlam' mentalitesi.",
        "Patatesler tükenmeden 20 tane lazım.",
        "Aquapark parası da buraya gidiyor.",
      ],
      sozler: ["Bir patates daha", "Fizik sağlam", "Sos var mı", "Kombo kombo"], bitisSoz: ["20 patates", "Fizik hâlâ sağlam"],
    },
    {
      ad: "Mez2 Bölümü", kim: "Kurban", tema: "depo", mini: "sokoban", ikon: "📚", muzik: "depo",
      ipucu: "Sokoban: ok tuşlarıyla ya da yan kareye dokunarak yürü. Kolileri itebilirsin ama çekemezsin. Hepsini yeşil raflara it. Takılırsan Z ya da Geri al, olmazsa Baştan. 3 raf.",
      anlat: [
        "Kurban Hepsiburada deposuna gitti, Mez2 bölümüne verildi.",
        "'2K beleş, boklu peçete taşımaktan rahat. Kitap lego topladık.'",
        "Koliler yanlış yerde. Doğru rafa itilecek.",
        "Kolileri köşeye sıkıştırma, bir daha çıkmaz.",
      ],
      sozler: ["İt it", "Köşeye sıkıştı aq", "2K beleş", "Bu raf değil"], bitisSoz: ["Bütün koliler rafta", "2K beleş"],
    },
    {
      ad: "1000 Mbps", kim: "İbo", tema: "zula", mini: "kablo", ikon: "🌐", muzik: "neon",
      ipucu: "Kablo parçasına dokun (ya da ok + Boşluk), 90° döner. Soldaki modemden sağdaki PC'ye kesintisiz mavi hat oluştur. Hamle sınırını geçersen bağlantı kopar. 3 bağlantı, 3 can.",
      anlat: [
        "İbo Wi-Fi'den Ethernet kablosuna geçti. Hız testini gruba attı.",
        "'Tanrısal. PUBG 10 dakikada, 116 GB'lık GTA 5 40 dakikada indi.'",
        "Berkay'ın evinde kablolar karışık.",
        "Son bağlantı. GTA 5 iniyor.",
      ],
      sozler: ["Tanrısal hız", "Kablo nerde", "Ping 2", "GTA 5 iniyor"], bitisSoz: ["1000 Mbps", "GTA 5 40 dakikada indi"],
    },
    {
      ad: "Kubizm", kim: "Kurban", tema: "gece", mini: "wordle", ikon: "🔤", muzik: "gece",
      ipucu: "5 harfli kelimeyi 6 denemede bul. Klavyeden yaz (Türkçe harfler olur), Enter ile dene, Backspace siler. Telefonda ekrandaki tuşlar. Yeşil: doğru harf doğru yer. Sarı: harf var, yeri yanlış. 3 kelime, 3 can.",
      anlat: [
        "İbo grupta yine Aquapark çağrısı yaptı.",
        "Kurban'ın cevabı her seferinde aynı: 'Labanzubu.' Bazen 'Lababazubu.'",
        "Gece sohbetinde bunun adı kondu: Kubizm.",
        "Kubi'nin kelimelerini çöz.",
      ],
      sozler: ["Labanzubu", "Lababazubu", "Kubizm", "Bu ne demek aq"], bitisSoz: ["Kubizm çözüldü", "Labanzubu"],
    },
    {
      ad: "Çatlak Ekran", kim: "Kurban", tema: "gece", mini: "yapboz", ikon: "📱", muzik: "gece",
      ipucu: "Kayan yapboz: boşluğun yanındaki parçaya dokun ya da ok tuşlarıyla kaydır. Parçaları 1'den sıraya diz. 2 tane 3×3, 1 tane 4×4.",
      anlat: [
        "Gece sohbeti. Burger King bir tespit yaptı: 'Kubi'nin telefonu çatlak mesela.'",
        "Ekran bin parça. Kurban yeni telefon almıyor.",
        "Parçaları birleştir, belki açılır.",
        "Son ekran daha büyük.",
      ],
      sozler: ["Çatlak değil desen", "Kayıyor", "Ekran nerde", "Bir parça eksik"], bitisSoz: ["Ekran birleşti", "Telefon açıldı"],
    },
    {
      ad: "Mesai Bitti", kim: "İbo", tema: "sabah", mini: "isiklar", ikon: "💡", muzik: "sinav",
      ipucu: "Işıkları kapat: bir anahtara dokun (ya da ok + Boşluk). O anahtar kendini ve 4 komşusunu çevirir. Hamle sınırında bütün ışıkları kapat. 4 kat, 3 can.",
      anlat: [
        "İbo belediyede 5 aylık ücretsiz stajyer.",
        "İlk gün: '1 saat oldu hâlâ bir şey yapmadım, boş boş oturuyoz.'",
        "Mesai bitti. Işıkları kapatmak stajyerin işi.",
        "Her katta biri bir yeri açık unutmuş.",
      ],
      sozler: ["Işık kimde kaldı", "Mesai bitti", "Stajyer kapatır", "Karanlık oldu"], bitisSoz: ["Bütün belediye karanlık", "Stajyer eve gitti"],
    },
    {
      ad: "Kaçak Realme", kim: "Burger", tema: "gece", mini: "sifre", ikon: "🔓", muzik: "neon",
      ipucu: "4 haneli şifreyi bul. Rakamlar 1-6, tekrar edebilir. Rakam tuşları ya da ekrana dokun, ← / ⬇ / Sil ile sil, Boşluk / Z / Dene ile dene. 🟢 doğru rakam doğru yer, 🟡 rakam var ama yeri yanlış. 8 denemede bul. 3 telefon, 2 can.",
      anlat: [
        "Berkay'ın telefonu Spotify yüzünden kasıyor.",
        "Burger'in cevabı: 'Benim kaçak Realme bu kadar kasmıyor.'",
        "Telefon bırakıldı. Şifre kimsede yok.",
        "Burger bakmıyorken aç.",
      ],
      sozler: ["Kaçak ama sağlam", "Şifre ne aq", "Kasmıyor", "1234 değil"], bitisSoz: ["Realme açıldı", "Spotify kasmadı"],
    },
    {
      ad: "Sabahçıyım Bu Hafta", kim: "Salih", tema: "mutfak", mini: "vardiya", ikon: "📅", muzik: "mutfak",
      ipucu: "Vardiya çizelgesi: her kişinin (satır) ve her günün (sütun) vardiyası birbirinden farklı olmalı (Sabah, Akşam, Gece, İzin). Boş kareye dokun (vardiya değişir) ya da ok + 1-4 tuşları. Dolunca Z ya da Onayla. 3 hafta, 3 can.",
      anlat: [
        "Salih belediye mutfağında. Vardiyalar her hafta değişiyor.",
        "'Sabahçıyım bu hafta, perşembe hariç. Halısaha ayarlayın la.'",
        "Çizelge yarım kaldı. Kimse aynı gün aynı vardiyada olamaz.",
        "Çizelge tutarsa halısaha da tutar.",
      ],
      sozler: ["Sabahçıyım", "İzin kimde", "Gece ben olmam", "Halısaha ayarlayın"], bitisSoz: ["Çizelge tuttu", "Halısaha ayarlandı"],
    }
  );

  SEV.push(
    // ---------------- 81-90 ----------------
    {
      ad: "03:12 Çıkartma", kim: "Berkay", tema: "gece", mini: "balon", ikon: "😂", muzik: "gece",
      ipucu: "Balon patlatma: ← → ya da parmağınla nişan al, Boşluk / dokun ile çıkartmayı at. 3 ya da daha fazla aynı çıkartma birleşince patlar, tavana bağlı olmayanlar düşer. Her 8 boş atışta 2 yeni satır iner. Kırmızı çizgiye ulaşırsa kaybedersin. 80 çıkartma patlat.",
      anlat: [
        "Saat 03:12. Berkay uyuyamadı.",
        "Dakikalar içinde gruba onlarca çıkartma attı. Art arda, durmadan.",
        "Grup uyanmadan hepsini temizle.",
        "Telefon titremeye devam ediyor.",
      ],
      sozler: ["Bir tane daha", "😂😂😂", "Uyuyan var mı", "Çıkartma bombası"], bitisSoz: ["Çıkartmalar bitti", "Grup uyudu"],
    },
    {
      ad: "Kremalı Makarna", kim: "Alihan", tema: "mutfak", mini: "dilim", ikon: "🍝", muzik: "mutfak",
      ipucu: "Malzemeler havaya fırlıyor. Parmağını / fareyi basılı tutup üstlerinden geçirerek kes. Klavye: oklarla bıçağı gezdir, Z basılıyken keser. 🥛 kremayı kesme, 3 kere kaçarsa makarna çorba olur. 40 malzeme kes.",
      anlat: [
        "Gece yarısı. Alihan makarna yapıyor.",
        "Krema biraz fazla kaçtı: 'Çok güzel oldu ama midemde filler…'",
        "Bu sefer krema ölçülü olacak.",
        "Salih kapıdan bakıyor: 'Çorba mı bu?'",
      ],
      sozler: ["Kremayı az koy", "Kes kes", "Midem gitti", "Çorba değil bu"], bitisSoz: ["Makarna tam kıvamında", "Mide sağlam"],
    },
    {
      ad: "Kalistenik Park", kim: "Burger", tema: "halisaha", mini: "zipzip", ikon: "🏋️", muzik: "yol",
      ipucu: "Berkay kendiliğinden zıplıyor. ← → ya da parmağınla yönlendir, barlara kon. Ekranın bir kenarından çıkınca öbür kenardan girersin. Mor barlar kayıyor, kahverengiler kırılıyor. 520 metreye çık. Düşersen baştan.",
      anlat: [
        "Burger çalışan İbo'ya takıldı: 'Çalış köle, yoksa kalistenik parkta çeviririm.'",
        "Kurban'ın da yeni hedefi var: dambıl.",
        "Berkay parka geldi. Barlar yukarı doğru uzanıyor.",
        "Aşağı bakma.",
      ],
      sozler: ["Barfiks", "Kol bu kol", "Aşağı bakma", "Kazmanın sapı"], bitisSoz: ["Barın tepesi", "Kol hazır"],
    },
    {
      ad: "Eve Dönüş", kim: "Burger", tema: "gece", mini: "denge", ikon: "🌙", muzik: "gece",
      ipucu: "Burger yorgun, sallanıyor. Düşmemek için ters tarafa bas: sağa yatıyorsa ←, sola yatıyorsa → (ya da ekranın o tarafına dokun). Üstteki ibreye bak. Rüzgar da itiyor. Eve kadar yürü, 3 düşme hakkı.",
      anlat: [
        "Maç gece 12'de bitti. Herkes evine dağıldı.",
        "Berkay: 'Asıl Burger'in düşünmesi lazım onu, sizin ev yakın gene.'",
        "Burger'in evi uzak. Bacaklar maçtan sonra tutmuyor.",
        "Sokak lambaları birer birer geçiyor.",
      ],
      sozler: ["Ev nerde aq", "Bacaklar gitti", "Biri gelsin", "Taksi yok mu"], bitisSoz: ["Eve vardın", "Saat 02:30"],
    },
    {
      ad: "Üst Kat", kim: "Alihan", tema: "kutuphane", mini: "gizlilik", ikon: "🤫", muzik: "kutuphane",
      ipucu: "Gizlilik: ok tuşlarıyla ya da yan kareye dokunarak ilerle. Görevlilerin sarı bakış alanına girersen yakalanır, başa dönersin. Bakışlar dönüyor, zamanla. 🪑'ye ulaş. 2 kat, 3 can.",
      anlat: [
        "Alihan kütüphaneye girer girmez üst kata çıkar: 'Mükemmel bir yer var burada.'",
        "Arka masada biri var. 'Instasını isteyeyim mi?'",
        "İbo dalga geçiyor: 'Alihan'ın mat bir anda +30 net gelecek.'",
        "Görünmeden o masaya geç.",
      ],
      sozler: ["Sessiz ol", "Mükemmel yer", "İnstasını isteyeyim mi", "+30 net"], bitisSoz: ["Mükemmel yere oturuldu", "+30 net geliyor"],
    },
    {
      ad: "Ajanda Kullanmaz", kim: "İbo", tema: "sabah", mini: "ajanda", ikon: "📒", muzik: "sinav",
      ipucu: "Her işin bir saat aralığı var (ör. 9-12 = 9:00, 10:00 ya da 11:00). Önce işe dokun, sonra ajandadaki saate dokun. Klavye: ← → iş seç, sonra 1-8 ile saat. Yanlış saat can götürür. Dolu saate dokununca iş geri gelir. 3 gün.",
      anlat: [
        "İbo'nun 100 maddelik listesinden bir madde: 'Ajanda kullanmaz.'",
        "Bugün Berkay bir ajanda aldı. Gün planlanacak.",
        "Her işin bir saati var. Fatura bankadan önce, Popeyes öğlen.",
        "İkinci gün daha kalabalık.",
      ],
      sozler: ["Ajanda aldım", "Bu saat dolu", "Fatura ne zaman", "Planlı adamım"], bitisSoz: ["3 gün planlandı", "Listeden bir madde silindi"],
    },
    {
      ad: "Donanma Ne Aq", kim: "Alihan", tema: "zula", mini: "amiral", ikon: "⚓", muzik: "neon",
      ipucu: "Amiral battı: haritada 5 gemi saklı (4, 3, 3, 2, 2 kare). Kareye dokun ya da ok + Boşluk ile ateş et. 🔥 isabet, 💧 ıska. İsabet edince yanına ateş et. 44 mermide hepsini batır.",
      anlat: [
        "Kurban sordu: 'Hangi maden yataklarını aldıktan sonra Almanya kuruluyor?'",
        "Alihan: 'Alsas-Loren'i mi diyon olm, bunu bilmeyen yok.'",
        "İbo ifşa etti: 5 yıldır HOI4'te donanmayı öğrenemedi, oyunu boykot etti.",
        "Bugün donanma dersi var.",
      ],
      sozler: ["Gemi nerde aq", "Alsas-Loren", "Ateş", "Donanmayı boykot ediyom"], bitisSoz: ["Donanma battı", "Alihan HOI4'e döndü"],
    },
    {
      ad: "Farm Kasarken Ders", kim: "İbo", tema: "kutuphane", mini: "ciftis", ikon: "📚", muzik: "kutuphane",
      ipucu: "İki iş birden: ← (ya da sol yarıya dokun) telefona geç, → derse dön. Ders sadece → iken ilerler. Telefondayken dolan depolara dokun / 1-3 ile topla (Boşluk en doluyu toplar), ⚔️ baskında Z ya da Savun. Depo taşarsa ya da baskın gelirse can gider. Dersi %100 yap.",
      anlat: [
        "Berkay İbo'yu yakaladı: 'CoC'da deli gibi farm kasıyon.'",
        "İbo'nun savunması hazır: 'Farm kasınca teli kenara bırakıyom, ders çalışıyom.'",
        "İkisi birden yürüyecek: köy de KPSS de.",
        "Telefon titriyor. Kitap açık.",
      ],
      sozler: ["Farm kasıyom", "Ders çalışıyom", "Baskın yedim", "Bir sayfa daha"], bitisSoz: ["Ünite bitti", "Köy de sağlam"],
    },
    {
      ad: "Yelek Hırsızı", kim: "İbo", tema: "depo", mini: "gizli", ikon: "🦺", muzik: "depo",
      ipucu: "Gizli nesne: kalabalığın içinde turuncu 🦺 yeleği bul ve dokun (ya da oklarla nişangâhı gezdir, Boşluk). Yanlış dokunuş süreden 2 saniye yer. 5 yelek, 3 can.",
      anlat: [
        "İş yerinde İbo'nun yeleği çalındı. Ertesi gün yine. Sonraki gün yine.",
        "Gruba yazdı: 'Amınakoduğumun iti 3 gündür yeleğimi çalıyor.'",
        "Depo kalabalık, yelek bir yerde.",
        "Hırsız yeleği benzer şeylerin arasına saklıyor.",
      ],
      sozler: ["Yelek nerde", "Bu benim değil", "Hırsız kim aq", "3 gündür"], bitisSoz: ["Yelek bulundu", "Hırsız yakalandı"],
    },
    {
      ad: "Sahte Şikayet", kim: "İbo", tema: "sabah", mini: "bomba", ikon: "✂️", muzik: "boss",
      ipucu: "Bomba imha: sağdaki kılavuzu oku, kurallar yukarıdan aşağı, ilk uyan kural geçerli. Doğru kabloyu kes: 1-6 tuşları, ⬆ ⬇ + Boşluk ya da kabloya dokun. Seri no'ya da bak. Süre bitmeden. 6 bomba, 3 can.",
      anlat: [
        "İbo bir ekran görüntüsü hazırladı: Berkay'ı iş yerine 'üniversite mezunu değil' diye şikayet etmiş gibi.",
        "Berkay inandı. 'Adam değilsin sen aq' deyip gruptan çıktı.",
        "Sahte görüntüler gruba düşmeden imha edilecek.",
        "İbo: 'Mal Berkay, fake olduğu da çok belli.'",
      ],
      sozler: ["Hangi kablo", "Fake bu", "Saf bir kalbim var", "Kes kes"], bitisSoz: ["Sahte görüntüler silindi", "Berkay gruba döndü"],
    }
  );

  SEV.push(
    // ---------------- 91-100 ----------------
    {
      ad: "Tüm Para Gitti Alkole", kim: "Berkay", tema: "gece", mini: "pacman", ikon: "💰", muzik: "neon",
      ipucu: "Labirentte 75 🪙 para topla. Ok tuşları ya da gitmek istediğin yöne dokun. 🍺🍷🥃🍻 seni kovalıyor, değerse can gider. 💧 su iç: kısa süre onlar senden kaçar, sen onları kovarsın. 3 can.",
      anlat: [
        "Sakarya Aquapark için para biriktirme zamanı.",
        "Berkay'ın itirafı: 'Sikşcem, tüm para gitti alkole.'",
        "Bu sefer her kuruş Aquapark'a.",
        "Biralar köşede bekliyor.",
      ],
      sozler: ["Para lazım", "İçmiyom bugün", "Aquapark aquapark", "Bir tane içsem…"], bitisSoz: ["Aquapark parası tamam", "Tek kuruş alkole gitmedi"],
    },
    {
      ad: "Tek Maçtan Yattı", kim: "İbo", tema: "halisaha", mini: "invaders", ikon: "🎫", muzik: "boss",
      ipucu: "Uzay istilacıları: ← → hareket, Boşluk / Z basılı tut = ateş (telefonda parmağınla sürükle, otomatik ateş eder). Maçların hepsini vur, ❌'lerden kaç. Maçlar en alta inerse kupon yatar. 3 dalga, 3 can.",
      anlat: [
        "İbo kupon paylaştı: 'Tek maçtan yattık, başaramadık. Olmadı, garibanlık.'",
        "Bu sefer bütün maçlar tutacak.",
        "Maçlar aşağı iniyor. Hepsini vur.",
        "Kupon tutarsa Nusret var.",
      ],
      sozler: ["Bu kupon tutar", "Tek maç kaldı", "Garibanlık", "Nusret'e gidiyoz"], bitisSoz: ["Kupon tuttu", "Nusret'e gidiliyor"],
    },
    {
      ad: "Aramayın", kim: "Salih", tema: "gece", mini: "ters", ikon: "😴", muzik: "gece",
      ipucu: "Koşu otomatik. Boşluk / ⬆ / dokun: yer çekimini çevir, Berkay tavana ya da tabana yapışır. Alttaki ve üstteki dikenli zillere değme. Yerdeyken çevrilebilir. 3 can.",
      anlat: [
        "Salih gece yazdı: 'Arayın sabah uyandırın.'",
        "Sabah aradılar.",
        "Uyku ile telefon arasında, tavanla taban arasında.",
        "Saat 11:28. Grupta tek mesaj: 'Zzz.'",
      ],
      sozler: ["Aramayın", "5 dakika daha", "Zzz", "Kim arıyor bu saatte"], bitisSoz: ["Öğlene kadar uyundu", "Zzz"],
    },
    {
      ad: "Tavuk Şiş Dürüm", kim: "İbo", tema: "mutfak", mini: "egim", ikon: "🌯", muzik: "mutfak",
      ipucu: "Mideyi eğ: ok tuşları / WASD ya da parmağını basılı tut, dürüm o yöne yuvarlanır. 🦠 deliklere düşme, 🚪 kapıya ulaş. 2 dürüm, 3 can.",
      anlat: [
        "Gece. İbo 100 TL'lik tavuk şiş dürüm yerinden 2 dürüm yedi.",
        "'Zehirlendim, karnım ağrıyor, ölcem.'",
        "Kurban'ın cevabı: 'Hak ettin.'",
        "Dürüm çıkışı bulmalı.",
      ],
      sozler: ["Karnım ağrıyor", "Ölcem", "Bir daha yemem", "Hak etmedim"], bitisSoz: ["Kurtuldun", "Bir daha 100 TL'lik dürüm yok"],
    },
    {
      ad: "Tuzla Mini Golf", kim: "İbo", tema: "yol", mini: "golf", ikon: "⛳", muzik: "yol",
      ipucu: "Mini golf: topu geri sürükle ve bırak (ok yönü ve güç). Klavye: ← → yön, Boşluk basılı = güç, bırak = vur. 4 delik, toplamda par +6'yı geçme. Bir delikte par +4'e ulaşırsan top alınır.",
      anlat: [
        "İzmit fuarı pahalı. İbo'nun teklifi: Tuzla'da 800 TL'ye gün boyu sınırsız lunapark.",
        "Önce mini golf. Kimse kural bilmiyor.",
        "Üçüncü delikte duvar hareket ediyor.",
        "Son delik: zikzak.",
      ],
      sozler: ["Sınırsız deme", "Delik nerde", "Fore!", "800 TL helal"], bitisSoz: ["Tur bitti", "Sınırsız hak edildi"],
    },
    {
      ad: "Belgrad Go-Kart", kim: "Burger", tema: "yol", mini: "tron", ikon: "🏎️", muzik: "neon",
      ipucu: "Işık izi düellosu: go-kartın arkasında iz bırakıyor. Ok tuşlarıyla dön (ya da dönmek istediğin tarafa dokun). Duvara ya da birinin izine çarpan elenir. Son kalan turu alır. İlk 3 tur.",
      anlat: [
        "Kurban Belgrad için para biriktiriyor.",
        "Burger: 'Belgrad'da go-kart'a gideriz. Offf, Belgrad'da ne yeriz onu.'",
        "Pist ışıklı. Kurban ve Burger rakip.",
        "Her turda daha hızlı.",
      ],
      sozler: ["Go-kart lazım", "Çarpma aq", "Belgrad'da ne yeriz", "Dön dön"], bitisSoz: ["Belgrad'ın şampiyonu", "Sırada yemek var"],
    },
    {
      ad: "Sınırsız Lunapark", kim: "Berkay", tema: "gondol", mini: "langirt", ikon: "🎡", muzik: "yol",
      ipucu: "Langırt: ← sol palet, → ya da Z sağ palet (telefonda ekranın sol/sağ yarısına bas). Topu tamponlara çarptırıp puan topla. 3 topla 5000 puan.",
      anlat: [
        "İbo: 'Tuzla'da lunapark 800 TL'ye gün boyu sınırsız.'",
        "Berkay: 'Sınırsız deme, dayanamam. Hemen gongonlarım oraya.'",
        "Lunaparkın langırtı. Rekor tablosu boş.",
        "Top hızlanıyor.",
      ],
      sozler: ["Sınırsız deme", "Palet palet", "Tilt yok", "Bir top daha"], bitisSoz: ["Rekor", "Gün boyu sınırsız"],
    },
    {
      ad: "100K'lık Plaza", kim: "Alihan", tema: "sabah", mini: "asansor", ikon: "🛗", muzik: "sinav",
      ipucu: "Asansörü yönet: ⬆ ⬇ ya da 1-6 ile kat seç, ya da kata dokun. Asansör durunca kapı açılır: o kata gidenler iner, bekleyenler biner (en fazla 6). Bekleyenlerin üstündeki sayı gidecekleri kat. Sabır çubuğu biten merdivene gider. 20 kişi taşı, 3 hak.",
      anlat: [
        "Alihan staj yerini çok sevdi: 'Asker olmasam, burada bir ömür çalışırım. Bu işe 100K veriyorlar.'",
        "İbo: 'Sen kaç alıyon, 8000₺.'",
        "Plazanın asansörü Berkay'a emanet.",
        "Mesai bitiyor, herkes aynı anda çıkıyor.",
      ],
      sozler: ["Kaçıncı kat", "Asansör geliyor", "100K", "Merdiven yok mu"], bitisSoz: ["Plazada mesai bitti", "100K hak edildi"],
    },
    {
      ad: "Pecado'da 4 Katlı Ev", kim: "Alihan", tema: "zula", mini: "pubg", ikon: "🍗", muzik: "boss",
      ipucu: "Battle royale: ok / WASD ya da parmağınla yürü. Z / Boşluk en yakın düşmana ateş eder, ya da hedefe dokun. Yeşil alanın dışında can azalır, alan her 9 saniyede daralır. 8 kişinin hepsini indir.",
      anlat: [
        "Miramar. Kurban: 'Alihan Pecado'daki 4 katlı evdeki odadan çıkarsa atıcam.'",
        "Alihan: 'Siksen gelmem.' Pusu taktiği değişmiyor.",
        "Berkay yalnız. 8x dürbün takılı.",
        "Alan daralıyor. Son kalan kazanır.",
      ],
      sozler: ["Scoot", "Pusu var", "Alan daralıyor", "Siksen gelmem"], bitisSoz: ["Winner winner", "Chicken dinner"],
    },
    {
      ad: "FİNAL II: Grup Toplantısı", kim: "Herkes", tema: "sabah", mini: "final2", ikon: "👥", muzik: "boss",
      ipucu: "SON BÖLÜM. Sıra tabanlı dövüş, 5 rakip üst üste. Sıran gelince seç (1-4, ← → + Boşluk ya da dokun): ⚔️ saldırı (ibre ortadayken vur, ortaya yakın = kritik), 🛡️ savunma (hasar yarıya iner, ⚽ dolar), 🍔 can (3 tane), ⚽ dolunca dev saldırı. Rakip saldırırken kırmızı halka küçülür: yeşil bölgedeyken bas = blok (savunmadaysan bölge daha geniş). Her rakipten sonra kayıt noktası.",
      anlat: [
        "100. bölüm. Grup bir toplantı çağırdı. Gündem tek madde: Berkay.",
        "Kurban, Alihan, Burger, Salih… ve en sonda İbo.",
        "Herkesin kozları belli. Berkay'ın elinde Kasksız 85, saf bir kalp ve 3 burger.",
      ],
      girisSatir: 3,
      sozler: ["Saf bir kalbim var", "85'i gördüm 85", "Berkay yapar", "Toplantı bitmedi"],
      bitisSoz: ["Toplantı bitti. Berkay yaptı.", "Yaparmı? YAPTI."],
    }
  );
})();
