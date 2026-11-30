// ==== AYAKTA KAL - OYUN VERİLERİ ====
// Tüm isimler kurgusaldır. Gerçek kişi, kurum, marka ile benzerlik tesadüftür.

const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const START_YEAR = 2027;

// [isim, sembol, başlangıç fiyatı (₺), aylık oynaklık]
const COIN_DEFS = [
  ['Kara Altın','KRA',3200000,0.14],
  ['Etherya','ETY',125000,0.18],
  ['Anadolu Chain','ANC',2400,0.22],
  ['Gevrek Gold','GVR',1450,0.2],
  ['Boğaz Protocol','BGZ',860,0.25],
  ['Lokum Layer','LKM',310,0.26],
  ['Baklava Bridge','BKL',74,0.3],
  ['KebapCoin','KBP',48,0.32],
  ['Ayran Stable','AYR',42,0],
  ['Tavla Chain','TVL',27,0.33],
  ['Lahmacun Labs','LHM',19,0.4],
  ['Bayburt Coin','BYB',0.00000069,0.38],
  ['Pazar Token','PZR',11,0.37],
  ['Pide Network','PIDE',6.2,0.35],
  ['Okey Protocol','OKY',5.5,0.42],
  ['Sucuk Swap','SCK',3.9,0.46],
  ['ÇayToken','CAY',3.4,0.3],
  ['Dürüm DeFi','DRM',2.6,0.48],
  ['Halay Token','HLY',1.7,0.5],
  ['LiraKaçış','LRK',1.2,0.45],
  ['Hamsi Coin','HMS',0.9,0.6],
  ['DolmuşSwap','DLM',0.8,0.5],
  ['Köfte Coin','KFT',0.6,0.55],
  ['Fal DAO','FAL',0.42,0.7],
  ['Türkü Token','TURKU',0.25,0.6],
  ['Simit Finance','SMT',0.15,0.55],
  ['Nazar Coin','NZR',0.07,0.65],
  ['Kokoreç Token','KKR',0.033,0.75],
  ['Mangal Inu','MNGL',0.0021,0.9],
  ['Menemen Meme','MNM',0.0005,1.0],
];
const NEW_COIN_NAMES = [
  ['Börek Base','BRK'],['Şalgam Swap','SLGM'],['Kumpir Coin','KMP'],['Midye Moon','MDY'],
  ['Tantuni Token','TNT'],['Cağ Chain','CAG'],['İskender Inu','ISK'],['Kumru Coin','KMR'],
  ['Boza Bit','BOZA'],['Lokma Ledger','LKMA'],['Pişmaniye Pay','PSM'],['Gözleme Gas','GZL'],
];

// [isim, kod, fiyat, oynaklık, tür, ekstra aylık getiri, çöküş ihtimali(fon)]
const STOCK_DEFS = [
  ['Anadolu Kablo','ANKBL',42,0.09,'hisse',0.004,0],
  ['Boğaziçi Gıda','BGGDA',118,0.07,'hisse',0.004,0],
  ['Kapadokya Turizm','KPDTR',27,0.11,'hisse',0.005,0],
  ['Ege Tekstil','EGTKS',9.4,0.12,'hisse',0.002,0],
  ['Karadeniz Enerji','KRENJ',64,0.1,'hisse',0.005,0],
  ['Marmara Çelik','MRCLK',33,0.1,'hisse',0.004,0],
  ['Toros Çimento','TRCMT',210,0.08,'hisse',0.004,0],
  ['Fırat Holding','FRTHL',88,0.08,'hisse',0.005,0],
  ['Yıldız Bankası','YLDBN',14,0.1,'hisse',0.004,0],
  ['Hilal Havayolları','HLHVY',305,0.12,'hisse',0.006,0],
  ['Ilgaz Madencilik','ILGMD',51,0.14,'hisse',0.005,0],
  ['Pamukova Tarım','PMKTR',4.2,0.15,'hisse',0.003,0],
  ['Galata Teknoloji','GLTEK',76,0.16,'hisse',0.008,0],
  ['Mavi Lojistik','MVLOJ',22,0.1,'hisse',0.004,0],
  ['Sultan Perakende','SLPRK',140,0.07,'hisse',0.004,0],
  ['Kervan İnşaat','KRVIN',8.1,0.17,'hisse',0.003,0],
  ['Güven Para Fonu','GVNPF',1.8,0.008,'fon',0.002,0.003],
  ['Altın Fonu','ALTNF',5.4,0.05,'fon',0.003,0.005],
  ['Teknoloji Hisse Fonu','TKHSF',3.1,0.09,'fon',0.006,0.01],
  ['Fırsat Serbest Fon','FRSTF',12,0.03,'fon',0.025,0.03],
];

// [şehir, semt, m² fiyatı ₺]
const DISTRICTS = [
  ['İstanbul','Beşiktaş',115000],['İstanbul','Kadıköy',98000],['İstanbul','Ataşehir',62000],
  ['İstanbul','Bağcılar',33000],['İstanbul','Esenyurt',27000],
  ['Ankara','Çankaya',46000],['Ankara','Keçiören',23000],['Ankara','Etimesgut',26000],
  ['İzmir','Karşıyaka',52000],['İzmir','Bornova',41000],['İzmir','Buca',29000],
  ['Antalya','Konyaaltı',58000],['Antalya','Kepez',25000],
  ['Bursa','Nilüfer',39000],['Bursa','Osmangazi',26000],
  ['Trabzon','Ortahisar',27000],['Eskişehir','Tepebaşı',30000],['Bayburt','Merkez',13000],
];

const TENANT_NAMES = ['Kemal Bey','Ayşe Hanım','Murat','Selin & Burak','Hüseyin Amca','Tuğba Hanım','Okan','Öğrenci Emre ve 3 arkadaşı','Nermin Teyze','Cem Bey','Gizemli Bir Adam','Yasin'];
const PARTNER_NAMES = ['Elif','Zeynep','Deniz','Ece','Can','Mert','Ceren','Burak','Aslı','Kaan','Derya','Onur'];

// ---- ARABALAR (14 marka x 8 model = 112 model) ----
const CAR_TIERS = {
  ekonomik:{base:1150000,label:'Ekonomik',hp:[90,130],rep:1},
  orta:{base:1750000,label:'Orta',hp:[120,170],rep:3},
  premium:{base:3600000,label:'Premium',hp:[180,280],rep:7},
  luks:{base:9500000,label:'Lüks',hp:[300,450],rep:12},
  super:{base:28000000,label:'Süper',hp:[550,900],rep:20},
};
const BODY = [['Hatchback',0.9],['Sedan',1],['SUV',1.3],['Station Wagon',1.05],['Crossover',1.15],['Pick-up',1.2],['Coupe',1.4],['MPV',1.1]];
const CAR_BRANDS = [
  ['Karayel','ekonomik',['Esinti','Serçe','Pratik','Kumru','Tosbik','Gezgin','Ceylan','Kervan']],
  ['Poyraz','ekonomik',['P1','Rüzgar','Şehirli','Yolcu','Bulut','Sefa','Dost','Rota']],
  ['Martı','ekonomik',['Kanat','Uçuş','Sahil','Köpük','Deniz','Midye','Çapa','Yelken']],
  ['Lodos','orta',['Mavi','Liman','Dalga','Kıyı','Ada','Körfez','Pupa','Fener']],
  ['Vezir','orta',['Sadrazam','Paşa','Divan','Mühür','Kalem','Defter','Tuğra','Ferman']],
  ['Kuzgun','orta',['Gece','Gölge','Siyah','Kanat','Pençe','Yörünge','Duman','Volt-e']],
  ['Akdoğan','orta',['Bozok','Kızılırmak','Erciyes','Ilgaz','Palandöken','Uludağ','Toros','Ağrı']],
  ['Atlas','premium',['Meridyen','Pusula','Ekvator','Kutup','Enlem','Boylam','Harita','X-Rota']],
  ['Pars','premium',['Avcı','Sırt','Benek','Pati','Sıçrayış','Çevik','Sinsi','Kral']],
  ['Ejder','premium',['Alev','Kor','Ateş','Kızıl','Pul','Kuyruk','Nefes','Efsane']],
  ['Bora','premium',['e-Kuzey','e-Buz','e-Kar','e-Ayaz','e-Kırağı','e-Tipi','e-Çığ','e-Kutup']],
  ['Simurg','luks',['Kaf','Anka','Hüma','Zümrüt','Elmas','Yakut','Safir','İnci']],
  ['Tulpar','luks',['Yele','Dörtnala','Kısrak','Aygır','Rahvan','Eyer','Üzengi','Küheylan']],
  ['Yıldırım','super',['Şimşek','Gök','Tufan','Kasırga','Fırtına','Boran','Tayfun','Hortum']],
];

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const CARS = (function(){
  const r = mulberry32(1923);
  const list = [];
  CAR_BRANDS.forEach(([brand,tier,models])=>{
    const T = CAR_TIERS[tier];
    models.forEach((m,i)=>{
      const [body,mult] = BODY[(i*3 + brand.length) % BODY.length];
      const price = Math.round(T.base*mult*(0.88+r()*0.3)/1000)*1000;
      const hp = Math.round(T.hp[0]+r()*(T.hp[1]-T.hp[0]));
      list.push({id:list.length, brand, model:m, tier, body, price, hp, electric:brand==='Bora'||m.endsWith('-e')});
    });
  });
  return list;
})();
