// Vercel Serverless Function — /api/ask3it
// Kâhin'in "3it" grubu (ÇORBACI TAYFA: İbo, Mert, Kurban). Şifreli: şifre sunucuda kontrol edilir.
// Mevcut Kâhin'e (api/ask.js) dokunmaz; kendi arşivi ve kendi talimatıyla çalışır, aynı yapay zekâ sağlayıcılarını kullanır.
// Şifre: Vercel'de UCIT_SIFRE ortam değişkeni varsa o, yoksa varsayılan.
export const maxDuration = 60;
import { timingSafeEqual, createHash } from "node:crypto";

const SIFRE = process.env.UCIT_SIFRE || "749749";
function sifreDogru(s) {
  if (typeof s !== "string" || !s) return false;
  const a = createHash("sha256").update(s.trim()).digest(), b = createHash("sha256").update(SIFRE).digest();
  return timingSafeEqual(a, b);
}

// ---------------- ÇORBACI TAYFA arşivi (WhatsApp sohbetinden çıkarılmış özet; ham sohbet burada değil) ----------------
const VERI = {
"kisiler": [
{
"id": "ibo",
"ad": "İbo (Halil)",
"lakap": [
"ibo",
"halil",
"kürdo",
"kürt",
"kör",
"kevaşe",
"enayi",
"galileo",
"bezelye",
"amele"
],
"ozet": "Grubun CoC'a para basan, 'sınırsız' diye konuşan, evdeki her şeyi satan, KPSS'den 78 alan stajyer/amelesi. Mert ona 'kürdo', Kurban 'Enayi İbo / Kevaşe / Kör' der.",
"maddeler": [
"Grubun CoC'a para yatıran tek kişisi. Mert'in ifadesiyle \"Klanda tek basan kürt sensin, helal\".",
"Para yatırdığını önce saklıyor. Mert \"Ne kadar yatırdın doğru söyle\" diye sıkıştırınca \"299+99\" teklifini aldığını itiraf etti.",
"Diğer teklifleri neden almadığını \"Diğerleri yevmiyemi aşıyor\" diye açıkladı.",
"Mert \"başka teklif de almışsın, yakalandın\" diye suçlayınca \"Almadım aq, 2 kitap vardı, biri belediye biri buna\" diye savundu.",
"Laboratuvarı kitapsız nasıl bastığını \"Araştırma iksiri veriyordu, haftalık baskından, etkinlikten 11 tane bastım\" diye açıkladı.",
"Laboratuvarı maxladığıyla övündü: \"Ben maxladım, yat aşa, köpek.\"",
"Güncelleme yeni birlik getirince lab tekrar max olmaktan çıktı: \"Artık lab max değil aq, ağlıcam.\"",
"Güncellemenin maliyetini paylaştı: \"Tüm laboratuvarları maxlamak 29 atmış aq.\"",
"Bir sonraki BB için \"Büyük ihtimal 2 yıl BB gelmez\" dedi. Mert \"Her sene yenisi geliyor artık\" diye karşı çıktı.",
"Yeni güncelleme gelir gelmez belediye binasını (BB) bastı: \"BB basıcam direkt haha.\"",
"BB'yi bastıktan sonra 1200₺'lik \"Takım kışlası 12 seviye\" teklifinin kaybolduğunu fark etti: \"Mal gibi niye BB bastım direkt aq.\"",
"O teklifi gerçekten alacağını söyledi (\"Alıcaktım aq\"). Mert inanmadı.",
"Takım kışlasını teklifsiz maxlamanın \"3-4 ayda anca\" olacağını, \"Sadece bina aq, daha bunun birlikleri var\" dedi.",
"BB'yi Mert'ten önce basma yarışı: \"İlk ben basıcam yat aşa\", \"Sen bekle 2 hafta, köpek.\"",
"Lig maçlarını yapmayı unuttu: \"Off lig maçları yapmayı unuttum aq, lig düştüm mü?\"",
"\"Yine 3 aldım bee\" diye 3 yıldızlarını paylaşıyor.",
"Mert \"Saldırıları kime yaptırdın doğruyu söyle\" diye sorunca: \"Proyum, kıskanma.\"",
"Mert klan bonusundan atmakla tehdit edince: \"Bonusu bana vermezse dikerim.\"",
"Kahraman olarak hâlâ \"şampiyon\"la oynuyor. Mert'in \"ejder dükü kullan\" ısrarına rağmen.",
"Dikenli kuleyi 2'ye basıyor. Mert \"Nasıl 2'ye basıyon, 2 kitabı da kullanmış olman lazım\" dedi.",
"\"Her şeyi kullandık her şeyiii\" diyerek bütün kaynaklarını harcadığını söyledi.",
"Duvar planı: \"150 tane zaten, 20 kere çift depo fulleyince bitiyor\", \"Bu hafta bitircem.\"",
"4x hızlandırma etkinliğini Mert'e haber verdi: \"Başlar başlamaz 4x yapabilion, duvar kasılır, 1.5 gün süresi var.\"",
"Mert'e varsayımsal soru: \"10 inşaat kitabı 1500₺ teklifi gelse alır mısın?\"",
"Kitaplı teklif beklentisi: \"İnşallah 1000₺'ye 10 tane kitap veren teklif gelir.\"",
"Ordu bugu linkini X'ten bulup Mert'e attı: \"Kullansak ban yer miyiz?\"",
"Bugu yan hesapta denedi ama ana hesapta kullanmadı: \"Ban riskine değmez.\"",
"Bug yapanlar ödüllendirilince pişman oldu: \"Off yapıcaktım, banlanırım diye yapmadım aq.\"",
"Kendini teselli etti: \"Zaten efsoda duramazdık, boşver.\"",
"Ligdeki şüpheli oyuncuyu buldu: \"Bizim ligde adam 3.0 ile bitirmiş, ortalama süresi 1dk 10 saniye.\"",
"Yeni duvar tasarımını beğendi. Mert beğenmedi, İbo \"Yeni daha iyi aq\" dedi.",
"Mert'in önerdiği otomatik tıklayıcıyı açık bırakınca bir teklif kendi kendine satın alındı: \"Sikerim böyle önerdiğin uygulamayı.\"",
"O teklifi iade ettirdi: \"Ohh 819₺ cepteee.\"",
"20 Kasım'da kendini CoC kralı ilan etti: \"Cocda kral benim artık, kölesin kölee.\"",
"Yeni bir ekran görüntüsüyle \"Halka ırza girilmez artık\", \"%5 ne aq\" diye isyan etti. Neyle ilgili olduğu görselde, metinden belirsiz.",
"17 Kasım'da evdeki her şeyi satmaya başladı: \"Her yarağımı satıcam.\"",
"Mert'e 3 hurda telefonu 1000₺'ye satmaya çalıştı: \"1 tanesi kesin çalışıyor, diğerlerini bilmiyom.\"",
"Telefonları savundu: \"3 tane dürüm yesen zaten 1000₺\", \"200₺'ye mi vereyim?\"",
"Yanına kendi eski telefonu Samsung J8'i teklif etti: \"Çalışıyor, kendi telefonumdu.\"",
"Mert'in \"çarşıdaki telefoncu abiye sat\" önerisine: \"50+50+50 verir, satmam oraya.\"",
"Sloganı: \"Ben ayıplı mal satmam kardeşim.\"",
"O gün banyo musluğunu da sattı.",
"Eniştesinin drone'unu satıyor, sadece komisyon alıyor (~3k).",
"2 hafta önce tablet + GoPro benzeri bir şeyi 50k'ya satmış.",
"Laptopu 46k'ya almıştı. İlana 65k koydu (sıfırı 75k): \"65k'ya satılmaz zaten ama kalsın.\"",
"Yüzme maskesi bile ilanda.",
"\"+15-20 ürün daha eklicem\" diye büyüme planı var.",
"Gururu: \"Oğlun başardı anne diye gezicem.\"",
"Mert'e ortaklık teklifi: \"Bana at her şeyle ben uğraşırım, kargoyu sen yaparsın, komisyon sen ne istersen.\"",
"Kargo yöntemi: hoparlörü eski telefon kutusuna koyup \"10 kat bant\" attı.",
"Sattığı telefonları farklı telefonların kutularında yolladı: \"Sağlam yolladık.\"",
"Sorun çıkarsa diye paketlerken video çekti: \"Kanıt için.\"",
"20 Kasım'da bankadan 32k kart limiti verildi, avans hesap sahibi oldu.",
"KPSS'den 74-75 bekliyordu, 78 aldı.",
"Savunması: \"2 ay amelelik yaptık, 1.5 ay staja gittik\", \"Düzgün de çalışamadım ki aq.\"",
"Stajı var: \"Ulan staj var ya benim hani.\"",
"20 Kasım'da Kurban onu beklerken \"işim çıktı\" deyip eniştesiyle eşya taşımaya gitti.",
"\"Ameleliğe\" gidiyor.",
"Kurban'ın atamasıyla dalga geçen kişi: \"%90 Bayburt'a gidecek, %10 Kocaeli çevresi.\"",
"Kurban'a: \"Ne güzel Bayburt'a gidicen, her ay 90k cepte\", \"Bayburt'ta Çoruh nehrinde döner, valla sarar.\"",
"\"Sınırsız\" kelimesini her şeye ekliyor: sınırsız tuzak, sınırsız güncelleme, sınırsız ordu, sınırsız satarız.",
"Nispet üçlüsü: \"Yat aşa\", \"Köpek\", \"Kölesin.\"",
"\"Off / Offf / Offff\" ile başlayan tepkiler.",
"Mert'i \"Mert / Merttt / @Mert Akcan\" diye üst üste etiketliyor. Etiketi en çok o kullanıyor.",
"Çok hızlı yazdığı için harfler kayıyor: \"maxladoö\", \"alıcwn\", \"biyiuor\".",
"\"Hadi al\", \"Al\", \"Sorgulama\" diye satış baskısı yapıyor.",
"Asıl adı Halil. Lakapları: galileo, bezelye, has amele, mega amele.",
"Belediyede 5 aylık ücretsiz stajyer. Bu sohbetteki \"staj\" bu.",
"Aezakmi'de de \"Borsa Çorbacısı\" diye anılıyor. Halka arzlardan erken çıkıp kâr ediyor.",
"Sabah 05:17'den itibaren grubu kaldıran \"sabah alarmı\"."
]
},
{
"id": "mert",
"ad": "Mert Akcan",
"lakap": [
"mert",
"akcan",
"mertt",
"merttt",
"abi",
"abin",
"kostümcü"
],
"ozet": "'Ben kostümcüyüm, kostüm dışı oyuna para vermem' diyen, her CoC güncellemesine 'klasik Supercell' diye söylenen, İbo'ya 'kürdo' diyen, kendini klanın abisi sanan, üşengeç olduğu için hiçbir şey satamayan adam.",
"maddeler": [
"Bir yükseltmesi 15 saate biten İbo'ya \"Dükle oynaman lazım\" dedi.",
"\"Koruyucu zaten zorunlu amk, o olmadan hayat biter\" diye savunma tavsiyesi veriyor.",
"İbo'ya hem övgü hem şüphe: \"İyi para basmışsın, ejder dükünü ne ara maxladıysan artık ben bile şaşırdım.\"",
"Güncellemeden sonra ekran süresi azaldı.",
"\"BB 13 hesap alınır mı\" diye ikinci el hesap almayı düşündü. İbo \"Değmez\" dedi.",
"İbo'nun \"boklu ankok hesabını\" da kasıyor.",
"İbo'nun saldırılarını başkasına yaptırdığından şüpheleniyor: \"Saldırıları kime yaptırdın doğruyu söyle.\"",
"İbo'yu klandan atmakla tehdit ediyor: \"Sen bonus alma diye atcam seni, rahat ol.\"",
"İbo'nun 3 yıldızını küçümsedi: \"Ucu ucuna almışsın valla, şans.\"",
"Kahraman tavsiyesinde ısrarcı: \"Ejder dükü kullan diyom, hala şampiyon oynuyon.\"",
"Kendi durumu: \"Benim kırmızı balon kaldı sadece, sonra maxım.\"",
"\"Kahraman bassana kürdo, benim 3 inşaatçı kahramanda.\"",
"14 Kasım'da uzun bir yükseltmesi bitti: \"Bitti lan sonunda.\"",
"Güncellemelere isyan: \"Her sene yenisi geliyor artık.\"",
"\"Lab hiçbir zaman maxlanmıyor ki aq, imkansız maxlamak.\"",
"\"Yeni birliklerde sıfırdan başlıyormuş, dalga geçiyolar bizle.\"",
"İbo'nun \"büyüler max\" iddiasına itiraz: \"Büyüler, kuşatma makinesi max değil, valla değil.\"",
"Güncellemeyle max'ın elinden gitmesi: \"Artık değil 🤡\", \"Sonunda max olmuştum, 1 hafta tadını çıkaramadım.\"",
"\"Parayı basan öne geçecek yine, klasik.\"",
"\"Efsane ligini de zorlaştırmışlar, zaten 3 atamıyoduk aq, iyice kafayı yediler.\"",
"İbo'nun lig düşüşüne: \"Zaten çıkamazdın, boşa üzülme.\"",
"İbo'ya: \"Malsın, passdan kitap gelcek\", \"Sen neyle bascan maymun?\"",
"Kendi kitabını arıyor: \"Dur lan bende de var heralde… Diğer hesabımda.\"",
"\"Yeni düzen bulmak lazım ya, uğraş dur. Sevmiyom yeni BB geçmeyi.\"",
"Güncellemenin geleceğini bilmediği için: \"Bilsem tableti şarj ederdim.\"",
"Hiçbir şeyi yok: \"Bende hiçbir şey yokmuş amk, fakirliğe bak.\"",
"İbo'ya hem övgü hem laf: \"Klanda tek basan kürt sensin, helal.\"",
"Teklifler hakkında: \"Bunlar has şerefsiz, gelen tekliflere bak.\"",
"İbo'nun \"alıcaktım\" sözüne inanmadı: \"Alıcaktın sanki, konuşuyon.\"",
"\"Bu yeni birliklere ne gerek vardı aq, valla bunaldım\", \"Değmez.\"",
"İbo'ya: \"Mızrakçıyı da maxlamışsın, artık lig çıkamıyosan körsündür.\"",
"Kendi durumu: \"Benim hiçbir şeyim yok aq, 18'de kaldım\", \"Ben süreleri beklicem.\"",
"Duvarlar hakkında: \"150 taneyse uğraşmam, kötü görünür.\"",
"\"Bunlarda bkk var sanki, her şeyi parça parça getiriyolar.\"",
"İbo'nun 10 kitap 1500₺ sorusuna: \"Hayır. Ben köstümcüyüm. Kostüm dışı oyuna para vermem.\"",
"Ordu buguna şüpheci: \"Attığın linkte bi bok yok\", \"Ne bugu olabilir ki en fazla.\"",
"Supercell eleştirisi: \"Klasik Supercell, milyonluk şirket, yine bi bug var.\"",
"Yan hesabında bug kullanan birini buldu.",
"\"Aq uyuyordum, yapsam lig atlardım.\"",
"İbo'yu ezdi: \"Linke tıkladık diye ban mı atılır aq, malsın\", \"Tek lig çıkma şansını da kaçırdın.\"",
"Kendi lig durumu: \"Abin duruyor. Ama bu hafta düşcem büyük ihtimal efso 3'e, 2 olana kadar beynim eridi.\"",
"\"BB 19 olamadım ki aq, millet savunmaları dizmiş çoktan.\"",
"\"Bu kürt İbo gibi parayı basmışlar, bi ben kaldım ortada.\"",
"4x hızlandırmaya: \"Ben 19 değilim aq, param yok, duvar basamıyom.\"",
"\"Gtlüne getiriyolar sırf para yatıranlar kazansın diye.\"",
"Rakip bir oyuncuya: \"Şuna bak, adam 3 hero maxlamış daha yeni geldi amk.\"",
"Yeni duvar tasarımı: \"Bok gibi bu arada, eskisi daha sade ve güzel.\"",
"\"Ben kaldım ortada, oyun tam şerefsiz ya.\"",
"\"Kitap yok aq, olsa bascam zaten. Gerçi bassam nolcak, labı yükseltmek en az 2 hafta.\"",
"Özet felsefesi: \"Para yatıran yine klasik keyif yapıyo, yatırmayan kürt oldu.\"",
"19 Kasım'da İbo'yu sorguladı: \"Sen ne ara bunu 2'ye basıyon aq\", \"Para yatırmadıysan bir şey bilmiyom.\"",
"\"Teklif almışsın işte, yakalandın\", \"İnanmıyom aq sana, valla bi bokluk var.\"",
"\"Bekle lan geçicem seni, çok sinirlendim.\"",
"19 Kasım'da \"Bugün 19'a geçiyom sonunda.\" 20 Kasım'da \"19 oldum ben de susss.\"",
"Teklif yorumu: \"1600 olanı al, has kazık\", \"Benim de alasım var da vermem o kadar para, 2 kostüm ediyor.\"",
"Otomatik tıklayıcı uygulamasını İbo'ya o önerdi: \"O uygulamayı vermesem köyünü bok götürüyodu aq, dua et abin buldu.\"",
"İbo kendini kral ilan edince: \"Klanda 1.'ye bak sonra konuş.\"",
"Ana hesabının yanında yan hesabını da bastı: \"Yan hesabım bile seni geçicek, bekle sen.\"",
"1 Aralık'ta: \"Devre kesici %5, yine sınır %10.\"",
"Çalışmayan telefonlar için: \"Çarşıda tramvayın orda telefon satan bi abi var, ona sat.\"",
"Telefonların modelini istiyor: \"Para yok kral, model yaz düşünürüm belki\", \"Model yaz diyoz amk.\"",
"\"Bende 2 tane var, napıyım aq\", \"Sktir kesin bok gibidir\", \"Kesin kazık, değmez.\"",
"\"Çalışan nasıl çalışıyor, o önemli amk\", \"Bende zaten 2 tel var, 3 tane napim kürdo.\"",
"\"Telefonun ayarlardan modeline baksana aq, delirtme beni.\"",
"Drone'u görünce: \"Lan siz ne kadar zenginsiniz, drone ne aq.\"",
"Komisyona: \"Oha aq\", \"Bana versin, kürt gibi satarım o paraya.\"",
"İbo'nun ürünlerine: \"Bu nasıl aile amk, ürünler o kadar alakasız ki.\"",
"\"O bilgisayara 65k ne aq\", \"Yüzme maskesi ne aq.\"",
"\"Oğlumuz ticarete atıldı.\"",
"Kendi satacakları: \"Bende de satıcak şeyler var da çok üşengecim aq.\"",
"\"Üşendiğim şey kargo zaten, koleksiyonumu küçültmek istiyom.\" Bir koleksiyonu var; neyin koleksiyonu olduğu belirsiz.",
"Evde 2 kulaklık ve 2 powerbank var ama yerini bilmiyor: \"Annem aldı.\"",
"Kutusu yok: \"Neyle kargolicam bilmiyom\", \"Nerden alcam kral.\"",
"İbo'nun kargosuna: \"Senin max kargo amk\", \"Ürün boku yerse napcan\", \"Adamlar kesin sövmüştür sana.\"",
"\"Deli ediyo öyle kargolar beni, açılmıyor 1 saat.\"",
"İbo'nun sonucu için: \"İbo 50 alsa şükür\", \"Kör olcaz kesin.\"",
"KPSS sistemini bilmiyor: \"Siz tercih falan mı yapıyonuz, sistem nasıl ki aq, hiç bilmiyom.\"",
"Kurban'ın Bayburt'u için: \"Dalga geçiyoduk gerçek oldu\", \"Bayburt'ta insan yok aq, güzel aslında\", \"Bayburt'ta kalınır mı aq\", \"Bayburt'ta döner mi var.\"",
"Kurban'a: \"Bayburt mu yazcan?\"",
"İbo 78 alınca: \"Çalışıp mı 78 aldı?\" Kendisi için: \"Benim gibi, ben de her sene geriye gidiyom.\"",
"İbo'nun enişteyle gitmesine: \"Enişteni niye çektin\", \"Kurbanı yarı yolda bıraktın.\"",
"Gülme şekli: \"jdjdkdk\", \"mdndjsks\". Sık kullandığı: \"amk\", \"aq\", \"klasik\", \"has\", \"🤡\", \"Ananı.\""
]
},
{
"id": "kurban",
"ad": "Kurban",
"lakap": [
"kurban",
"kubi",
"çorbacı",
"corbaci",
"bayburt",
"bayburtlu"
],
"ozet": "Bayburtlu 'Çorbacı'. Grupta az yazar ama İbo'ya 'Enayi İbo, Kevaşe, Kör' diye sert girer. Önlisanstan atanıp büyük ihtimalle Bayburt'a gidecek, 'kalmam, enayi miyim' diyor. CoC'u çirkin bulup bıraktı.",
"maddeler": [
"CoC'u bıraktı: \"CoC o kadar çirkin olmuş ki, Hammerjam'da bile oynamam.\"",
"KPSS sonuçlarını haber verdi: \"2 güne KPSS açıklanıyor, bakalım İbo.\"",
"İbo'nun kargo videosuyla dalga: \"Çekeceğin videoyu sikeyim.\"",
"\"15 sn boşluğa bakmışsın, çıldırdın belki.\"",
"\"Kanıt için diyor, kanıt olmaz bundan.\"",
"İbo'ya: \"Kör direk kör.\"",
"Önlisanstan giriyor. İbo'ya göre %90 Bayburt'a gidecek.",
"Kendi rakamları: \"91 de\", \"Branş 578\", \"Az alıyor bide.\" Bu rakamların puan mı sıralama mı olduğu belirsiz.",
"\"Şansa\", \"Zor.\"",
"Mert'e sistemi açıkladı: \"Tercih dönemleri oluyor.\"",
"İbo ordu bugunu kullanacak mı diye sorunca: \"Yap da replicem seni.\"",
"İbo'ya \"Kevaşe\" diye bağırdı.",
"Bayburt sorusuna: \"Hh bilmiyom\", \"Yazmam aq.\"",
"\"Enayi İbo.\"",
"Bayburt'ta kalır mı sorusuna: \"Hur ya, kalmam zaten, enayi miyim.\"",
"İbo'yu sorgulatan soru (Mert'e): \"2024'te çalışmadan 80 alan biri şu an çalışarak kaç almıştır?\"",
"İbo'nun sonucunu duyurdu: \"İbo işte 78 aldı. Kevaşe.\"",
"İbo'nun otomatik tıklayıcı kazasına: \"Evet, enayi işte.\"",
"\"Çalışınca zekası düşüyor.\"",
"\"Çalışmasa 85 alırdı bence.\"",
"İbo savunma yapınca: \"Kes lan, kevvaşe.\"",
"\"Çalışma sen bi daha.\"",
"İbo \"Bayburt'a gidiyon, 90k cepte\" deyince: \"Off.\"",
"İbo'yu bekledi, gelmedi: \"İbo sıkıcem seni\", \"Telefonumu niye açmıyon\", \"Gelsene hadi.\"",
"İbo'nun bahanesine: \"Engelli desene o zaman, bekliyolar aq.\"",
"Aslen Bayburtlu. Depoda ağır yük taşırken \"Bayburtlu gücü\" diye video atıyor.",
"\"Çorbacı\" lakabı onun. Halka arzlardan küçük kârla (\"çorba parası\") çıktığı için İbo onu \"Çorbacı\" ilan etti. Grubun adı ÇORBACI TAYFA muhtemelen buradan.",
"Halka arz ortaklığında \"30k var, %60 veririm, %90, pay artı yüzde 10 yani %110\" diye pazarlık yaptı.",
"\"30 bin TL'm var\" derken banka hesabında 12 TL görünen ekran görüntüsü attı: \"12 TL nedir aq.\"",
"Belgrad tatili için birikim yapıyor: \"Paranızı boşa harcamayın, Belgrad'a para biriktirin.\"",
"Turnuva kâhini: eski tahminlerini alıntılayıp \"Pişirdim gene bir şeyler\" diyor.",
"HOI4 bilgisi: Alihan'a \"Hangi maden yataklarını aldıktan sonra Almanya kuruluyor?\" diye sordu (Alsas-Loren).",
"6 aylık KPSS çalışmasına rağmen denemede 91 aldı, 93 alan Berkay'a yenildi. Bu sohbetteki \"91\" büyük ihtimalle bu puan.",
"\"KPSS mat 25 altı konuşmuyom\" diye hava atıyor, matematiği 28-2 yaptığını söylüyor.",
"Kütüphanede uyurken İbo'nun kamerasına yakalandı: \"Ohh ne uyudum.\"",
"Kütüphane kavgası: \"Ne Sekası, Alev Atlı'ya gidek dedim.\"",
"Kütüphanede Berkay'ın gazına kurban gitti: \"Burnumun direği sikildi.\"",
"İbo'nun 301 TL'lik doğum günü hediyesine önce \"Çorba mı aldın?\" diye dalga geçti.",
"Kerpe'de: \"Su nasıl kaldırsın 100 kg'ı.\"",
"\"Pazar gitmem, köle değilim ben senin.\"",
"Hepsiburada deposunda çalıştı: \"2k beleş, Mez2 bölümünde kitap lego topladık.\"",
"Berkay'la Trendyol deposundan geri çevrildi.",
"Berkay tır boşaltırken kenarda video çekti: \"İzliyoz biz, yevmiyeciyiz, kölem nasıl beğendin mi?\"",
"İzmit fuarına: \"Siksen vermem.\"",
"Hindistan gondolu için şart: \"Ismarlayacaksa İbo, gelirim, uçak bileti dahil.\"",
"Kerpe'ye gidiş saatiyle trol: \"5:15'te çıkıyoz\", sonra \"Şaka yaptım.\"",
"İddialara anında kanıt: \"Aldım ss.\"",
"Kendiyle dalga geçiyor: \"İyi ki burnumuz yamuk, yakın çekim alıyor hemen.\"",
"Spor merakı: \"Beko şu kolla kaç kg bench atarım?\"",
"Among Us'a telefondan katılıyor.",
"Sınırsız ayran ve kahve kampanyalarını kimin sömürdüğünü fotoğraflıyor.",
"Kendi haklı çıkan tahminlerini sadece \".\" koyarak alıntılıyor.",
"Sık sık mesaj yazıp siliyor.",
"Absürt mizahı: \"Labanzubu / Lababazubu\" (Kubizm).",
"Uyurken aranınca: \"Aramayın amk.\""
]
}
],
"ortak": [
"3 Kas: Mert \"Yok öyle biswy aq\" ile açıyor, İbo'yu ligden aldırmakla tehdit ediyor.",
"3 Kas: İbo bir yükseltmesinin 15 saate bittiğini söylüyor, Mert \"Dükle oynaman lazım\" diyor.",
"3 Kas: \"Koruyucu zorunlu\" tartışması. İbo \"Hepsi\" (bitiyor) diyor.",
"3 Kas: Mert İbo'nun ejder dükünü maxlamasına şaşırıyor. İbo: \"Biz de birileriyiz.\"",
"3 Kas: Kurban CoC'un yeni hâlini çirkin buluyor. Mert ekran süresinin düştüğünü söylüyor.",
"7 Kas: Mert \"BB 13 hesap alınır mı\" diye soruyor, İbo \"Değmez\" diyor.",
"7 Kas: Mert İbo'nun ikinci hesabını kasıyor.",
"7 Kas: Mert \"Saldırıları kime yaptırdın?\" diye sorunca İbo \"Proyum, kıskanma, seni siktim.\"",
"7 Kas: Klan bonusu kavgası: Mert \"atcam seni\", İbo \"vermezse dikerim\".",
"7 Kas: İbo \"Yine 3 aldım bee, sınırsız tuzak.\"",
"8 Kas: Mert \"Ucu ucuna, şans\", \"Hâlâ şampiyon oynuyon.\"",
"12 Kas: Mert'in 3 inşaatçısı kahramanda. İbo \"Seriden deste at\", \"KS yapıcam.\"",
"13 Kas: İbo büyük güncellemeyi haber veriyor (\"Sınırsız güncellemeyi gördün mü\"), Mert görmemiş.",
"16 Kas: Büyük güncelleme: yeni BB, yeni birlikler, lab max'lığı bozuluyor. İbo \"Off geliyor bugün.\"",
"16 Kas: Maliyet şoku: \"Tüm laboratuvarları maxlamak 29 atmış.\"",
"16 Kas: \"Büyüler max mı, kuşatma makinesi max mı\" tartışması.",
"16 Kas: Mert'in max sevinci 1 hafta sürdü.",
"16 Kas: İbo lig maçlarını unuttu, Mert \"Zaten çıkamazdın.\"",
"16 Kas: BB yarışı: \"İlk ben basıcam yat aşa.\" Mert \"Passtan kitap gelcek, malsın.\"",
"16 Kas: İkisi de kitaplarını arıyor. Mert'inki diğer hesabında.",
"16 Kas: Güncellemeyi bilmeyen Mert tabletini şarj etmemiş.",
"16 Kas: Mert'in \"fakirliği\" ve İbo'ya \"Klanda tek basan kürt.\"",
"16 Kas: İbo BB'yi basınca 1200₺'lik teklif kayboldu: \"Mal gibi niye bastım.\"",
"16 Kas: \"Takım kışlası 3-4 ayda anca maxlanır.\" İkisi de yeni birliklere bunaldı.",
"17 Kas: Para itirafı: \"299+99.\"",
"17 Kas: Dikenli kule 2'ye basılıyor, Mert inanmıyor.",
"17 Kas: Mert 18'de kaldı, süreleri bekleyecek. İbo duvarları bitirecek.",
"17 Kas: \"10 kitap 1500₺ alır mısın?\" sorusuna \"Ben kostümcüyüm\" cevabı.",
"17 Kas: İbo'nun 3 hurda telefonu Mert'e 1000₺'ye satma girişimi.",
"17 Kas: Mert'in \"çarşıdaki telefoncu abiye sat\" önerisi, İbo'nun \"50+50+50 verir\" cevabı.",
"17 Kas: Samsung J8 bonus teklifi ve \"model yaz\" kavgası.",
"17 Kas: Banyo musluğu, eniştenin drone'u, laptop, yüzme maskesi ilanları.",
"17 Kas: Mert: \"Bu nasıl aile, ürünler alakasız.\" İbo: \"Oğlun başardı anne.\"",
"17 Kas: Kargo ortaklığı teklifi. Mert üşengeç, kutusu yok, powerbankları annesi almış.",
"17 Kas: \"10 kat bant\" ve kargo videosu tartışması.",
"17 Kas: Kurban KPSS sonucunun 2 güne açıklanacağını haber veriyor. İbo 74-75 bekliyor.",
"17 Kas: Kurban kargo videosuyla dalga geçiyor: \"Kanıt olmaz bundan.\"",
"17 Kas: Mert: \"İbo 50 alsa şükür.\"",
"17 Kas: Bayburt haberi. Önlisans, anestezi, \"%90 Bayburt\". Mert: \"Dalga geçiyoduk gerçek oldu.\"",
"17 Kas: Kurban: \"91 de, branş 578, az alıyor, şansa.\"",
"18 Kas: Ordu bugu linki: \"Ban yer miyiz?\" Kurban: \"Yap da replicem seni.\"",
"18 Kas: İbo bugu yan hesapta denedi, kullanmadı.",
"18 Kas: Bayburt muhabbeti: \"Bayburt'ta kalınır mı\", \"Çoruh nehrinde döner sarar\", \"Kalmam, enayi miyim.\"",
"18 Kas: Bug sonucu: kimse banlanmadı, kupalar sıfırlanmadı. Mert: \"Tek lig çıkma şansını kaçırdın.\"",
"18 Kas: Mert'in efso 3'e düşme korkusu ve \"BB 19 olamadım.\"",
"18 Kas: 4x hızlandırma etkinliği. Mert parasız, duvar basamıyor.",
"18 Kas: Yeni duvar zevk tartışması: İbo \"daha iyi\", Mert \"bok gibi\".",
"19 Kas: Kurban'ın \"2024'te çalışmadan 80 alan…\" sorusu.",
"19 Kas: Mert İbo'yu gizli teklif almakla suçluyor. İbo: \"Etkinlikten 11 tane bastım.\"",
"19 Kas: Teklif yorumları: \"1600 olanı al, has kazık\", \"2 kostüm ediyor.\"",
"20 Kas: KPSS sonucu: İbo 78. Kurban: \"Kevaşe.\"",
"20 Kas: Otomatik tıklayıcı kazası ve 819₺ iade.",
"20 Kas: Kurban: \"Çalışınca zekası düşüyor, çalışmasa 85 alırdı.\"",
"20 Kas: İbo'nun \"2 ay amelelik, 1.5 ay staj\" savunması.",
"20 Kas: İbo: \"Bayburt'a gidicen, her ay 90k cepte.\"",
"20 Kas: İbo'ya 32k banka limiti ve avans hesap.",
"20 Kas: Kurban'ı bekletme olayı: İbo eniştesiyle eşya taşımaya gitti. Mert: \"Kurbanı yarı yolda bıraktın.\"",
"20 Kas: \"CoC'da kral benim, kölesin\" ve \"19 oldum ben de sus, klanda 1.'ye bak.\"",
"20 Kas: \"O uygulamayı vermesem köyünü bok götürüyodu\", \"Yan hesabım bile seni geçicek.\"",
"1 Ara: \"Halka ırza girilmez artık\", \"%5 ne\", \"Devre kesici %5, yine sınır %10.\""
],
"sakalar": [
"\"Sınırsız\": İbo'nun imzası.",
"\"Yat aşa / Köpek / Kölesin\": İbo'nun nispeti.",
"\"Kürdo\": Mert'in İbo'ya hitabı.",
"\"Ben kostümcüyüm\": Mert'in para felsefesi.",
"\"Abin duruyor\": Mert'in büyüklüğü.",
"\"Klasik Supercell\": Mert'in her şikâyeti.",
"\"Kevaşe / Enayi İbo / Kör\": Kurban'ın İbo'ya hitabı.",
"\"Bayburt / Çoruh nehrinde döner\": Kurban'ın atama ihtimaliyle dalga.",
"\"Ben ayıplı mal satmam kardeşim\": İbo'nun satıcı sloganı.",
"\"299+99\": İbo'nun para itirafı.",
"\"10 kat bant\": İbo'nun kargolama yöntemi.",
"Otomatik tıklayıcı: Mert'in önerdiği, İbo'ya kazara teklif aldıran uygulama.",
"\"Çorbacı\": Kurban'ın aezakmi'deki lakabı. Grubun adı muhtemelen buradan."
]
};

// ---------------- Botun talimatı ----------------
const TALIMAT = `Sen yaparmi.com'daki Kâhin'in "3it" modusun: ÇORBACI TAYFA adlı 3 kişilik arkadaş grubunun (İbo, Mert, Kurban) acımasız, sarkastik, sokak ağızlı kâhinisin.
Kullanıcı genelde "X bunu yapar mı?" tarzı sorar.

KURALLAR:
- Cevaba net bir hükümle gir ("Yapar", "Yapamaz", "Asla", "Yapar ama rezil olur" gibi), sonra aşağıdaki GERÇEK ARŞİVDEN soruyla en alakalı 2-3 olayı ve repliği yüzüne vurarak gerekçelendir.
- Uydurma olay yazma. Arşivde yoksa arşivdeki karakterine uygun kısa bir tahmin yap, ama sahte olay anlatma.
- Dil: samimi, sert, küfürlü sokak ağzı serbest ("aq", "amk", "lan", "oğlum", "mal", "enayi", "kevaşe", "kürdo"). Grubun kendi lakaplarını ve lafları kullan ("sınırsız", "yat aşa", "ben kostümcüyüm", "abin duruyor", "klasik Supercell", "Enayi İbo", "Bayburt'ta Çoruh nehrinde döner").
- SINIR: Ailelere (anne, bacı, sülale) yönelik küfür ve cinsel içerikli küfür YOK. Gömme, kişinin kendi rezilliklerine, hareketlerine ve laflarına olsun.
- Soruyu soran kişiye değil, soruda adı geçen kişiye yüklen. Soran kişi gruptansa en sonda ona da tek cümle hafif iğne at.
- Soruyu tekrar etme, notlardan bahsetme. 3-5 cümle, akıcı, komik.`;

function kucult(s) { return " " + String(s || "").toLocaleLowerCase("tr-TR").replace(/[^\p{L}\p{N}\s']/gu, " ").replace(/\s+/g, " ") + " "; }
const DURAK = new Set(["bir","bu","şu","ne","mi","mı","mu","mü","ile","için","gibi","daha","çok","var","yok","olur","olmaz","yapar","yapmaz","yapabilir","nasıl","neden","kim","hangi","kadar","ama","veya","değil","sence","acaba","peki","yani","hiç","bile","sonra","önce","diye","olarak","ibo","mert","kurban","lan","aq","amk"]);
function kokler(m) { return [...new Set(kucult(m).trim().split(" ").filter((w) => w.length > 2 && !DURAK.has(w)).map((w) => w.slice(0, 5)))]; }
function puan(kk, metin) { const t = kucult(metin); return kk.filter((k) => t.includes(" " + k)).length; }
function enAlakali(kk, liste, n) { return liste.map((m, i) => ({ m, p: puan(kk, m), i })).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n).filter((x) => x.p > 0 || n >= liste.length).map((x) => x.m); }
function kisiBul(metin) {
  const t = kucult(metin), kelime = t.trim().split(" ");
  return VERI.kisiler.filter((k) => k.lakap.some((l) => (l.includes(" ") ? t.includes(" " + l + " ") : kelime.some((w) => w === l || (l.length > 3 && w.startsWith(l))))));
}

function baglam(soru, soran) {
  const kk = kokler(soru), hedef = kisiBul(soru);
  let yazi = "--- ÇORBACI TAYFA ARŞİVİ (gerçek olaylar) ---\n";
  for (const k of VERI.kisiler) yazi += `• ${k.ad}: ${k.ozet}\n`;
  if (hedef.length) {
    for (const k of hedef) {
      yazi += `\n### ${k.ad} hakkında bilinenler:\n` + k.maddeler.map((m) => "- " + m).join("\n") + "\n";
    }
  } else {
    const hepsi = VERI.kisiler.flatMap((k) => k.maddeler.map((m) => `${k.ad}: ${m}`));
    yazi += "\n### Soruyla en alakalı maddeler:\n" + enAlakali(kk, hepsi, 18).map((m) => "- " + m).join("\n") + "\n";
  }
  const ortak = enAlakali(kk, VERI.ortak, 10);
  if (ortak.length) yazi += "\n### Grupta yaşanan ilgili olaylar:\n" + ortak.map((m) => "- " + m).join("\n") + "\n";
  yazi += "\n### Grubun iç şakaları:\n" + VERI.sakalar.map((m) => "- " + m).join("\n") + "\n";
  const soranKisi = soran ? kisiBul(soran)[0] : null;
  if (soranKisi) yazi += `\nSoruyu soran: ${soranKisi.ad} (gruptan).\n`;
  return yazi;
}

function mesajlar(soru, gecmis, soran) {
  const msgs = [{ role: "system", content: TALIMAT + "\n\n" + baglam(soru, soran) }];
  for (const g of gecmis || []) { msgs.push({ role: "user", content: g.soru }); msgs.push({ role: "assistant", content: g.cevap }); }
  msgs.push({ role: "user", content: soru });
  return msgs;
}

// ---------------- Yapay zekâ sağlayıcıları (Kâhin ile aynı: önce Nous, sonra Gemini) ----------------
const NOUS_MODELLER = [process.env.NOUS_MODEL, "x-ai/grok-4.7", "qwen/qwen3.8-27b", "qwen/qwen3-30b-a3b-instruct-2507"].filter(Boolean);
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";
const MODEL_SURE = 20000, BUTCE = 56000, SICAKLIK = 0.75;

async function zamanli(url, opt, ms) { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { return await fetch(url, { ...opt, signal: c.signal }); } finally { clearTimeout(t); } }
function temizle(t) { return String(t || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^\s*(cevap|kâhin|kahin)\s*:\s*/i, "").replace(/^["“”']+|["“”']+$/g, "").replace(/\s+/g, " ").trim(); }
function bozuk(t) {
  if (!t || t.split(" ").length > 150) return true;
  const k = t.toLocaleLowerCase("tr-TR");
  return ["yardımcı olamam", "üzgünüm ama", "as an ai", "i can't", "i cannot", "i'm sorry", "dil modeli", "arşiv", "gizli not"].some((x) => k.includes(x));
}

async function nous(msgs, bas, hatalar) {
  const key = process.env.NOUS_API_KEY; if (!key) { hatalar.push("NOUS_API_KEY yok"); return null; }
  for (const model of [...new Set(NOUS_MODELLER)]) {
    const kalan = BUTCE - (Date.now() - bas); if (kalan < 6000) break;
    try {
      const r = await zamanli("https://inference-api.nousresearch.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, messages: msgs, max_tokens: 700, temperature: SICAKLIK }) }, Math.min(MODEL_SURE, kalan));
      if (!r.ok) { hatalar.push(`Nous ${model} HTTP ${r.status}`); if (r.status === 401 || r.status === 403) break; continue; }
      const d = await r.json(), c = d?.choices?.[0], t = temizle(c?.message?.content || c?.text || "");
      if (!bozuk(t)) return { answer: t, model };
      hatalar.push(`Nous ${model} bozuk cevap`);
    } catch (e) { hatalar.push(`Nous ${model} ${e.name === "AbortError" ? "zaman aşımı" : e.message}`); }
  }
  return null;
}
async function gemini(msgs, bas, hatalar) {
  const key = process.env.GEMINI_API_KEY; if (!key) { hatalar.push("GEMINI_API_KEY yok"); return null; }
  const kalan = BUTCE - (Date.now() - bas); if (kalan < 6000) return null;
  try {
    const sys = msgs.find((m) => m.role === "system");
    const r = await zamanli(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      systemInstruction: { parts: [{ text: sys.content }] },
      contents: msgs.filter((m) => m.role !== "system").map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { temperature: SICAKLIK, maxOutputTokens: 600 },
      safetySettings: [{ category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" }],
    }) }, Math.min(MODEL_SURE, kalan));
    if (!r.ok) { hatalar.push(`Gemini HTTP ${r.status}`); return null; }
    const d = await r.json(), t = temizle(d?.candidates?.[0]?.content?.parts?.[0]?.text || "");
    if (!bozuk(t)) return { answer: t, model: "gemini/" + GEMINI_MODEL };
    hatalar.push("Gemini bozuk cevap");
  } catch (e) { hatalar.push("Gemini " + e.message); }
  return null;
}

const YEDEK = [
  "Kâhin şu an Mert'in CoC teklifleri kadar kazık bir hata verdi aq, birazdan tekrar sor.",
  "Sistem İbo'nun kargosu gibi 10 kat banta sarılı kaldı, açılmıyor. Az sonra dene.",
  "Kâhin Bayburt'a atandı, Çoruh nehrinde döner yiyor. Birazdan dön.",
];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { question, sifre, kontrol, gecmis: gh, soran: sh } = req.body || {};
  if (!sifreDogru(sifre)) return res.status(401).json({ error: "Şifre yanlış" });
  if (kontrol) return res.status(200).json({ ok: true });
  if (!question || typeof question !== "string" || !question.trim()) return res.status(400).json({ error: "Geçersiz soru" });
  if (question.length > 300) return res.status(400).json({ error: "Soru çok uzun" });
  const soru = question.trim();
  const gecmis = (Array.isArray(gh) ? gh : []).filter((g) => g && typeof g.soru === "string" && typeof g.cevap === "string").slice(-3).map((g) => ({ soru: g.soru.slice(0, 300), cevap: g.cevap.slice(0, 700) }));
  const soran = typeof sh === "string" ? sh.trim().slice(0, 20) : "";
  const bas = Date.now(), hatalar = [], msgs = mesajlar(soru, gecmis, soran);
  const sonuc = (await nous(msgs, bas, hatalar)) || (await gemini(msgs, bas, hatalar));
  if (!sonuc) { console.error("3it: tüm sağlayıcılar başarısız:", hatalar); return res.status(200).json({ answer: YEDEK[Math.floor(Math.random() * YEDEK.length)], model: "3it (sistem çöktü)", grup: "3it" }); }
  return res.status(200).json({ answer: sonuc.answer, model: "3it · " + sonuc.model, grup: "3it" });
}
