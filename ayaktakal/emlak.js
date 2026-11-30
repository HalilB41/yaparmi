// ==== AYAKTA KAL - MUHASEBECİ / EMLAK YÖNETİCİSİ ====
// Aylık maaşla tutulur. Toplu işlem yapar: kiraya ver, boşalt, sat. İstersen her ay kendisi takip eder.
'use strict';

const MGR_NAMES=['Necati Bey','Sevim Hanım','Kadir Bey','Gülay Hanım','Tuncay Bey','Nermin Hanım','Erdal Bey','Filiz Hanım'];
const mgrSalary=s=>(12000+1500*s.houses.length)*s.pi;
const mgrHouses=s=>s.houses.filter(h=>h.mode!=='oturuyor');
function hireMgr(s){
  if(s.mgr) return R(false,'Zaten bir muhasebecin var.');
  if(!s.houses.length) return R(false,'Yönetecek evin yok.');
  s.mgr={name:pick(MGR_NAMES),since:s.month,auto:{kirala:true,icra:true,dask:false}};
  log(s,`${s.mgr.name} muhasebecin oldu. Evlerini o takip edecek.`,'good');
  return R(true,`${s.mgr.name} işe başladı. Aylık maaşı ${fmt(mgrSalary(s))}.`);
}
function fireMgr(s){if(!s.mgr) return R(false,'Muhasebecin yok.');const n=s.mgr.name;s.mgr=null;log(s,`${n} ile yollarını ayırdın.`,'info');return R(true,`${n} işten çıkarıldı.`);}

// muhasebecinin elinden çıkan işler (cezaevindeyken de çalışır)
function mgrRent(s,h){
  h.mode='kirada'; h.rent=houseValue(s,h)*rnd(0.0034,0.0044); h.rentStart=s.month; h.tenant=pick(TENANT_NAMES); h.tstat='iyi'; h.unpaid=0; h.wontLeave=false; h.vetted=true;
}
function mgrSue(s,h){
  if(h.dava>0) return false;
  const c=12000*s.pi; if(s.money<c) return false;
  s.money-=c; h.dava=h.tstat==='odemiyor'?rint(3,6):rint(7,16); h.davaType=h.tstat==='odemiyor'?'icra':'dava';
  return true;
}
function mgrAct(s,act,n){
  if(!s.mgr) return R(false,'Önce muhasebeci işe al.');
  n=Math.max(0,Number(n)||0);
  const list=mgrHouses(s);
  if(act==='kirala'){
    const bos=list.filter(h=>h.mode==='bos').slice(0,n);
    if(!bos.length) return R(false,'Boş evin yok.');
    let tot=0; for(const h of bos){mgrRent(s,h);tot+=h.rent;}
    log(s,`${s.mgr.name} ${bos.length} evini kiraya verdi. Toplam aylık kira ${fmt(tot)}.`,'good');
    return R(true,`${bos.length} ev kiraya verildi. Aylık ${fmt(tot)} kira gelecek.`);
  }
  if(act==='bosalt'){
    const kir=list.filter(h=>h.mode==='kirada'&&!h.dava).slice(0,n);
    if(!kir.length) return R(false,'Boşaltılacak kiracılı ev yok (davası sürenler hariç).');
    let out=0,dava=0,para=0;
    for(const h of kir){
      if(h.tstat==='iyi'&&!h.wontLeave&&chance(0.55)){Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0,wontLeave:false});out++;continue;}
      h.wontLeave=true; if(mgrSue(s,h)) dava++; else para++;
    }
    log(s,`${s.mgr.name}: ${out} kiracı evi boşalttı${dava?`, ${dava} ev için tahliye davası açıldı`:''}${para?`, ${para} ev için avukat parası yetmedi`:''}.`,'info');
    return R(true,`${out} ev boşaldı.${dava?` ${dava} kiracı çıkmadı, davaları açıldı.`:''}${para?` ${para} dava için paran yetmedi.`:''}`);
  }
  if(act==='sat'){
    const sorted=[...list].sort((a,b)=>(a.mode==='bos'?0:1)-(b.mode==='bos'?0:1)).slice(0,n);
    if(!sorted.length) return R(false,'Satılacak ev yok.');
    let tot=0; for(const h of sorted){const v=houseValue(s,h)*(h.mode==='kirada'?0.85:0.97)*0.99;tot+=v;s.money+=v;s.houses=s.houses.filter(x=>x!==h);settleLien(s,'house',h.id);}
    log(s,`${s.mgr.name} ${sorted.length} evini sattı (komisyonu düşülmüş): ${fmt(tot)}.`,'good');
    if(!s.houses.length){log(s,`Evin kalmadığı için ${s.mgr.name} ile çalışmayı bıraktın.`,'info');s.mgr=null;}
    return R(true,`${sorted.length} ev satıldı, eline ${fmt(tot)} geçti.`);
  }
  if(act==='dask'){
    let k=0,c=0; for(const h of s.houses) if(!daskActive(s,h)){const p=daskPremium(s,h);if(s.money>=p){s.money-=p;h.dask=true;h.daskUntil=s.month+12;k++;c+=p;}}
    return k?R(true,`${k} eve DASK yaptırıldı, toplam ${fmt(c)}.`):R(false,'DASK\'sız evin yok ya da paran yetmiyor.');
  }
  return R(false,'?');
}
function mgrToggle(s,k){if(!s.mgr) return; s.mgr.auto[k]=!s.mgr.auto[k];}
// her ay: maaş giderlerde; otomatik görevler burada
function mgrTick(s){
  const M=s.mgr; if(!M) return;
  if(!s.houses.length){log(s,`Evin kalmadığı için ${M.name} ile çalışmayı bıraktın.`,'info');s.mgr=null;return;}
  const notes=[];
  if(M.auto.kirala){const bos=mgrHouses(s).filter(h=>h.mode==='bos');for(const h of bos) mgrRent(s,h);if(bos.length) notes.push(`${bos.length} boş evi kiraya verdi`);}
  if(M.auto.icra){let k=0;for(const h of mgrHouses(s)) if(h.mode==='kirada'&&!h.dava&&(h.tstat==='odemiyor'||h.wontLeave)&&mgrSue(s,h)) k++; if(k) notes.push(`${k} sorunlu kiracı için icra/dava başlattı`);}
  if(M.auto.dask){let k=0;for(const h of s.houses) if(!daskActive(s,h)){const p=daskPremium(s,h);if(s.money>=p){s.money-=p;h.dask=true;h.daskUntil=s.month+12;k++;}} if(k) notes.push(`${k} eve DASK yaptırdı`);}
  if(notes.length) log(s,`${M.name}: ${notes.join(', ')}.`,'info');
}
function mgrExpenses(s,it){if(s.mgr) it.push([`Muhasebeci (${s.mgr.name})`,mgrSalary(s)]);}
