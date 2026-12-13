/* Yaxest Diyarı · KAYIP KENT ESTHAR (window.YAK)
   Hikâye: Esthar, zamanının çok ötesinde bir kentti: ışıkla çalışan makineler, göğe uzanan kuleler. Bilginleri sonsuz enerji için
   "Çekirdek"i uyandırdı. Çekirdekten sızan güç (Kızıl Sızıntı) önlenemez biçimde dünyaya yayıldı: toprak yarıldı, zindanlar açıldı,
   hayvanlar canavara dönüştü. Esthar kendini bir kubbeyle mühürledi ve tarihten silindi. Baş Mimar Ilvan Çekirdeği durdurmak için
   içine girdi ve onunla kaynaştı: kentin son bekçisi o.
   Oynanış:
   - Gizli kapı: haritada işaretli değil. Yaklaşınca "kadim enerji" hissedilir, kapı bulununca kayda geçer.
   - Giriş: en az 2 GERÇEK oyuncudan oluşan parti (kiralık maceracı sayılmaz) + seviye 12. Ortak zindan sistemiyle (YDG) partinin tamamı aynı kente girer.
   - Günde 1 fetih: fetheden oyuncu o gün tekrar giremez (başarısız deneme hakkı yemez).
   - Ganimet: her öldürmede %18 ek ganimet (altın kesesi, kristal, rün); fetihte Destansı sandık, %20 Efsanevi sandık, rün, kristal, çekirdek.
   - Hafıza Kristalleri: her fetih hikâyenin bir parçasını açar (7 parça). Hepsini toplayan "Esthar Mirasçısı" olur: kentte kalıcı +%10 ganimet şansı.
   Durum: P.ak = {f: kapı bulundu, d: son fetih günü, n: toplam fetih, m: açılan hafıza sayısı, i: hikâye girişi görüldü, last: son fatihler} */
(function(){
'use strict';
var TS=48,ID='antik',D,Y,G,P,gate=null,btn=null,pan=null,hud=null,lastHud='',S={rew:0,dgOn:0,hint:0,warm:0},REN={golem:'Kadim Otomat',wraith:'Sızıntı Hayaleti',djinn:'Akım Ruhu',skel:'Esthar Muhafızı'};
var MEM=[
 ['Işığın Kenti','Esthar\'da gece yoktu. Kuleler gökten ışık toplar, sokaklar kendi kendine aydınlanırdı. Dünya hâlâ kılıç dövüyordu; biz yıldızların arasında yol arıyorduk. — Baş Mimar Ilvan'],
 ['Çekirdek','Sonsuz enerji. Bütün bilginler aynı rüyayı gördü. Dağın altına, dünyanın kalbine kadar kazdık ve onu bulduk: atan, ısınan, düşünen bir taş. Ona Çekirdek dedik.'],
 ['İlk Uyarı','Çekirdek uyandığı gece hayvanlar sustu. Sabah kent bahçelerindeki kediler gözlerini kırpmıyordu artık. Raporlara "geçici etkileşim" yazdım. Yalan söyledim.'],
 ['Kızıl Sızıntı','Çekirdekten kızıl bir ışık sızmaya başladı. Değdiği toprak yarıldı, yarıklardan aşağı inen merdivenler belirdi: zindanlar. İçlerinden çıkanlara artık hayvan diyemiyorduk.'],
 ['Kubbe','Konsey kenti mühürlemeye karar verdi. Kubbe kapanırken dışarıda kalan kardeşimin yüzünü gördüm. Kubbe Sızıntıyı tutamadı; sadece bizi dünyadan sakladı.'],
 ['Son Karar','Çekirdeği durdurmanın tek yolu içine girip onu kendi aklıma bağlamak. Eğer bu kristali okuyorsan başaramadım demektir. Ya da başardım, ama artık ben değilim.'],
 ['Mirasçılara','Kubbe yalnızca birlikte gelenlere açılır; çünkü Çekirdeği tek bir akıl uyandırdı ve tek bir akıl durduramadı. Siz birlikte geldiniz. Esthar artık sizin. Dünyayı bizden iyi koruyun.']];
function api(){D=window.__yd;if(!D)return false;Y=D.Y;G=D.G;P=D.P;return !!(Y&&G&&P)}
function day(){return window.YRT?YRT.day():-1}/* gerçek saate göre gün numarası (saat.js) */
function St(){var o=P.ak;if(!o||typeof o!=='object')o=P.ak={};o.n=o.n|0;o.m=o.m|0;return o}
function heir(){return St().m>=MEM.length}
/* ---- zindan tanımı (sim.js'teki DUNGEONS'a eklenir; ortak zindan sistemi ve ödül akışı aynen çalışır) ---- */
function reg(){if(!Y||!Y.DUNGEONS||Y.DUNGEONS[ID])return;
  function mob(n,t,c,x){return{k:'mob',n:n,t:t,c:c,extra:x||null}}function elite(n,t,x){return{k:'elite',n:n,t:t,c:1,extra:x||null}}
  function trap(n,t,c){return{k:'trap',n:n,t:t,c:c}}function chest(n){return{k:'chest',n:n,t:'',c:0}}function boss(n,t,mech,add){return{k:'boss',n:n,t:t,c:1,mech:mech,add:add}}
  var st=[mob('Çökmüş Kapı Meydanı','golem',6),mob('Işık Yolu','wraith',7,{t:'golem',c:3}),trap('Enerji Koridoru','djinn',8),chest('Bilginler Arşivi'),
    elite('Kubbe Muhafızı','golem',{t:'wraith',c:4}),mob('Çekirdek Salonu','skel',8,{t:'djinn',c:3}),boss('Kızıl Çekirdek','guardian',['summon','nova','charge','enrage'],{t:'wraith',c:3})];
  Y.DUNGEONS[ID]={n:'Kayıp Kent Esthar',ic:'🏛',lv:12,party:2,rk:0,th:'crystal',secret:1,desc:'Gizli antik kent. 7 aşama ve Çekirdek Muhafızı Ilvan. En az 2 gerçek oyunculuk parti, günde 1 fetih, yüksek ganimet.',stages:st,waves:st,reward:{gold:2500,xp:3000,crystal:10,core:1,mp:120}}}
/* ---- kapı yeri: sabit, kasabadan 42–70 karo uzakta bir kamp yeri (yürünebilir olduğu kesin); ork kampı bu yeri seçmez ---- */
function place(){if(gate||!G.camps||!G.camps.length)return;var cx=Y.CX*TS,cy=Y.CY*TS,L=G.camps.filter(function(c){var d=Math.hypot(c.x-cx,c.y-cy)/TS/(Y.WF||1);return d>42&&d<70&&c.z!==3&&c.z!==4});if(!L.length)return;
  L.sort(function(a,b){return(a.x-b.x)||(a.y-b.y)});var c=L[Math.floor(L.length*.618)%L.length];gate={x:c.x,y:c.y,camp:c};c.antik=1}
function hush(){if(!gate||!G.spawns)return;G.spawns.forEach(function(s){if(Math.hypot(s.x-gate.x,s.y-gate.y)<TS*6){if(s.m){var j=G.mons.indexOf(s.m);if(j>=0)G.mons.splice(j,1);s.m=null}s.rt=Math.max(s.rt||0,60)}})}
function dirTxt(){var a=Math.atan2(gate.y-G.py,gate.x-G.px),i=Math.round(((a+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8;return['doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı','kuzey','kuzeydoğu'][i]}
/* ---- sunucu kaydı: günde 1 fetih sunucu saatiyle ve hesaba bağlı tutulur (ak:<hesap>). Sunucu yoksa gerçek saat (YRT) yedeği. ---- */
var RQ={},rqN=0;
function live(){try{return !!(window.YNet&&YNet.on&&YNet.on())}catch(e){return false}}
function ask(t,cb){if(!live()){cb(null);return}var id=++rqN;RQ[id]=cb;try{YNet.send({t:t,rq:id})}catch(e){delete RQ[id];cb(null);return}setTimeout(function(){if(RQ[id]){delete RQ[id];cb(null)}},4000)}
function netMsg(m){var cb=RQ[m.rq];if(!cb)return;delete RQ[m.rq];cb(m.err?null:m)}
/* ---- parti ---- */
function mates(){try{var s=window.YSoc&&YSoc.dbg.S(),mem=s&&s.pt&&s.pt.mem||[],me=window.YNet&&YNet.myId();return mem.filter(function(m){return m&&m.id!==me})}catch(e){return[]}}
function canEnter(){var o=St(),msg=null;
  if(!window.YRT||!YRT.ok){try{YRT.sync()}catch(e){}msg='Mühür gerçek zamanı doğruluyor. İnternet bağlantın açık olmalı, birkaç saniye sonra tekrar dene.'}
  else if(P.lv<12)msg='Kubbenin mührü seni tanımıyor. En az seviye 12 olmalısın.';
  else if(o.d===day())msg='Bugün Esthar\'ı fethettin. Mühür yarın yeniden açılacak ('+untilTomorrow()+' sonra).';
  else if(mates().length<1&&!YAK.dbg.solo)msg='Mühür yalnızca birlikte gelen canlı ruhlara açılır. En az 2 gerçek oyuncudan oluşan bir parti kur (kiralık maceracılar sayılmaz).';
  return msg}
function untilTomorrow(){var r=window.YRT?YRT.untilTomorrow():0;return Math.floor(r/3600e3)+' sa '+Math.floor(r%3600e3/60e3)+' dk'}
function enter(){if(!api())return;reg();var m=canEnter();if(m){D.say('🏛 '+m,'sys');showPanel(m);return}
  if(live()&&!S.asked){S.asked=1;ask('akq',function(r){S.asked=0;if(r&&r.ok===false){var o=St();o.d=day();D.saveNow();var mm='Sunucu kaydına göre bugün Esthar\'ı fethettin. Mühür yarın yeniden açılacak ('+untilTomorrow()+' sonra).';D.say('🏛 '+mm,'sys');showPanel(mm);return}go()});return}
  go()}
function go(){if(!api())return;closePanel();S.rew=0;if(YAK.dbg.solo&&mates().length<1)D.enterDg(ID,{lv:Math.max(12,P.lv+2),pn:1});else D.enterDg(ID);
  if(G.mode==='dungeon'&&G.dg&&G.dg.id===ID){G.dg.lv=Math.max(12,P.lv+2);D.banner('🏛 KAYIP KENT ESTHAR','Kubbe açıldı. Çekirdek seni bekliyor.')}}
/* ---- ödüller ---- */
function giveRune(r){try{if(!window.YR||!YR.R||P.lv<10)return'';var pool=Object.keys(YR.R).filter(function(k){return YR.R[k].r===r});if(!pool.length)return'';var id=pool[Math.floor(Math.random()*pool.length)];P.rn=P.rn||{};P.rn[id]=(P.rn[id]||0)+1;return YR.R[id].n||id}catch(e){return''}}
function kill(m){if(!G||G.mode!=='dungeon'||!G.dg||G.dg.id!==ID||!m||m.dead!==1)return;
  var ch=.18+(heir()?.1:0)+(m.boss?1:m.elite?.4:0);if(Math.random()>ch)return;var r=Math.random(),lv=G.dg.lv||P.lv,txt;
  if(r<.45){var g=Math.round(40+lv*14);P.gold+=g;txt='+🪙'+g+' (kadim kese)'}
  else if(r<.75){var c=1+Math.floor(lv/30);P.crystal=(P.crystal||0)+c;txt='+'+c+' 💎'}
  else{var rn=giveRune(lv>=60?3:lv>=25?2:1);txt=rn?'+🔮 '+rn:'+💎 1';if(!rn)P.crystal=(P.crystal||0)+1}
  try{D.floatTxt(m.x,m.y-40,txt,'#7ff3ff')}catch(e){}}
function conquer(){var o=St();if(S.rew)return;S.rew=1;
  if(live()&&!S.srv){ask('akc',function(r){if(r&&r.ok===false){o.d=day();D.saveNow();D.say('🏛 Sunucu kaydına göre bugünkü Esthar fethini zaten yaptın; ödül yarın yeniden açılacak.','sys');return}S.srv=r?1:0;S.rew=0;conquer2()});return}
  conquer2()}
function conquer2(){var o=St();if(S.rew2)return;S.rew2=1;
  if(!window.YRT||!YRT.ok){S.rew2=0;try{YRT.sync()}catch(e){}setTimeout(conquer2,1500);return}
  if(o.d===day()&&!S.srv){D.say('🏛 Esthar yeniden sessizliğe gömüldü. Bugünkü fetih ödülünü zaten aldın.','sys');return}
  o.d=day();o.n++;var lv=G.dg.lv||P.lv,ex=[];
  try{window.YX3&&YX3.giveBox(3,'Esthar')}catch(e){}ex.push('🔮 Destansı sandık');
  if(Math.random()<.2+(heir()?.1:0)){try{window.YX3&&YX3.giveBox(4,'Esthar')}catch(e){}ex.push('👑 Efsanevi sandık!')}
  var rn=giveRune(lv>=60?4:lv>=25?3:2);if(rn)ex.push('🔮 '+rn);
  var cr=6+Math.floor(lv/10);P.crystal=(P.crystal||0)+cr;ex.push('+'+cr+' 💎');P.core=(P.core||0)+1;ex.push('+1 çekirdek');
  var names=[P.nick].concat(mates().map(function(m){return m.n||'?'}));o.last={d:day(),p:names.slice(0,5)};
  var mi=o.m<MEM.length?o.m:-1;if(mi>=0)o.m++;
  D.saveNow();D.banner('🏛 ESTHAR FETHEDİLDİ!',ex.slice(0,3).join(' · '));D.say('🏛 Kayıp Kent Esthar fethedildi! '+ex.join(' · ')+' · Toplam fetih: '+o.n,'sys');
  try{if(window.YSes&&YSes.sfx)YSes.sfx('level',100)}catch(e){}
  setTimeout(function(){if(mi>=0)memPanel(mi,true)},1600)}
/* ---- döngü ---- */
function tick(dt){if(!api())return;reg();if(G.mode==='world'){place();if(!gate){ui();return}
    var d=Math.hypot(G.px-gate.x,G.py-gate.y),o=St();if(d<TS*14)hush();
    if(!o.f){if(d<TS*6){o.f=1;D.saveNow();D.banner('🏛 KAYIP BİR KAPI','Kadim bir kentin mühürlü kapısını buldun!');setTimeout(function(){storyPanel()},900)}
      else if(d<TS*22&&!S.warm){S.warm=1;D.say('〰 Yakında kadim bir enerji hissediyorsun... Havada mavi kıvılcımlar uçuşuyor.','sys')}
      else if(!S.hint&&P.lv>=12){S.hint=1;setTimeout(function(){try{if(!St().f)D.say('🗺 Söylenti: Gezginler kasabanın '+dirTxt()+' tarafında, çok uzakta, göğe vuran mavi bir ışık sütunu gördüklerini anlatıyor.','sys')}catch(e){}},9000)}}
    S.near=d<TS*2.4}
  else S.near=false;
  if(G.mode==='dungeon'&&G.dg&&G.dg.id===ID){if(!S.dgOn){S.dgOn=1;S.rew=0;S.rew2=0;S.srv=0}rename();if(G.dg.done)conquer()}else S.dgOn=0;
  ui()}
function rename(){(G.dg.mons||[]).forEach(function(m){if(m.akn)return;m.akn=1;if(m.boss){m.n='👁 Çekirdek Muhafızı Ilvan';m.hp=m.max=Math.round(m.max*1.25)}else if(REN[m.type])m.n=(m.elite?'⭐ ':'')+REN[m.type]})}
/* ---- arayüz ---- */
function css(){if(document.getElementById('akcss'))return;var s=document.createElement('style');s.id='akcss';s.textContent=
 '#akbtn{position:fixed;left:50%;bottom:calc(118px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:31;display:none;padding:10px 18px;border-radius:14px;border:2px solid #7ff3ff;background:linear-gradient(#0f3346,#081a26);color:#dffcff;font:800 15px "Chakra Petch",system-ui,sans-serif;box-shadow:0 0 18px rgba(127,243,255,.45);cursor:pointer;touch-action:manipulation}'+
 '#akpan{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,8,14,.72);padding:16px}#akpan .bx{max-width:520px;width:100%;max-height:86vh;overflow:auto;border-radius:16px;border:2px solid #5fd9ee;background:linear-gradient(160deg,#0d2533,#07131c);color:#d8f6ff;padding:18px 18px 14px;font:500 14px/1.55 "Chakra Petch",system-ui,sans-serif;box-shadow:0 0 30px rgba(95,217,238,.35)}'+
 '#akpan h2{margin:0 0 4px;font:900 20px "Cinzel",serif;color:#8ff6ff;letter-spacing:.04em}#akpan .k{color:#6fb3c4;font-size:12px;margin-bottom:10px}#akpan p{margin:8px 0}#akpan .rq{margin:10px 0;padding:8px 10px;border-radius:10px;background:#ffffff0d;font-size:13px}#akpan .rq b{color:#ffd98a}'+
 '#akpan .row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}#akpan button{padding:9px 16px;border-radius:11px;border:1.5px solid #5fd9ee;background:#0f3346;color:#dffcff;font:800 14px "Chakra Petch",sans-serif;cursor:pointer}#akpan button.go{background:linear-gradient(#26a6c4,#127891);border-color:#9ff8ff;color:#fff}'+
 '#akhud{position:fixed;left:50%;top:calc(118px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:28;display:none;padding:4px 11px;border-radius:11px;background:#07202cdd;border:1.5px solid #5fd9ee;color:#bff6ff;font:700 12px "Chakra Petch",sans-serif;pointer-events:none;white-space:nowrap}';document.head.appendChild(s)}
function mk(){if(btn)return;css();btn=document.createElement('button');btn.id='akbtn';btn.type='button';btn.textContent='🏛 Esthar\'ın Kapısı';btn.onclick=function(e){e.stopPropagation();showPanel()};document.body.appendChild(btn);
  pan=document.createElement('div');pan.id='akpan';pan.addEventListener('click',function(e){if(e.target===pan)closePanel()});document.body.appendChild(pan);
  hud=document.createElement('div');hud.id='akhud';document.body.appendChild(hud)}
function ui(){mk();var on=!!(G&&G.mode==='world'&&S.near&&gate);btn.style.display=on?'block':'none';
  var h='';if(G&&G.mode==='world'&&gate&&P&&St().f){var d=Math.hypot(G.px-gate.x,G.py-gate.y)/TS;if(d<60&&d>2.4)h='🏛 Esthar · '+Math.round(d*2)+' m · '+dirTxt()}
  if(G&&G.mode==='dungeon'&&G.dg&&G.dg.id===ID){var w=Y.DUNGEONS[ID].stages[G.dg.stage];h=G.dg.done||!w?'🏛 Esthar fethedildi':(G.dg.stage<0?'🏛 Esthar · kubbe açılıyor':'🏛 Esthar · '+w.n+' · '+(G.dg.stage+1)+'/7')}
  if(h!==lastHud){hud.textContent=h;lastHud=h}hud.style.display=h&&!document.querySelector('.pan.on')?'block':'none'}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function open(html){mk();pan.innerHTML='<div class="bx">'+html+'</div>';pan.style.display='flex';var c=pan.querySelector('[data-x]');if(c)c.onclick=closePanel;var g=pan.querySelector('[data-go]');if(g)g.onclick=enter;var s=pan.querySelector('[data-story]');if(s)s.onclick=storyPanel;var gg=pan.querySelector('[data-gate]');if(gg)gg.onclick=function(){showPanel()};var m=pan.querySelector('[data-mem]');if(m)m.onclick=function(){memPanel(-1)}}
function closePanel(){if(pan)pan.style.display='none'}
function storyPanel(){var o=St();o.i=1;D.saveNow();open('<h2>Kayıp Kent Esthar</h2><div class="k">Kadim bir kentin mühürlü kapısı</div>'+
 '<p>Binlerce yıl önce Esthar, zamanının çok ötesindeydi. Kuleleri gökten ışık toplar, makineleri kendi kendine düşünürdü. Dünya hâlâ kılıç dövüyordu; Esthar yıldızların arasında yol arıyordu.</p>'+
 '<p>Bilginleri sonsuz enerji için dünyanın kalbindeki <b>Çekirdek</b>\'i uyandırdı. Çekirdekten sızan güç, <b>Kızıl Sızıntı</b>, önlenemez biçimde dünyaya yayıldı: toprak yarıldı, zindanlar açıldı, hayvanlar canavara dönüştü. Bugün savaştığın her canavar o gecenin mirası.</p>'+
 '<p>Esthar kendini bir kubbeyle mühürledi ve tarihten silindi. Şimdi kubbe çatlıyor. Mühür yalnızca <b>birlikte gelenlere</b> açılıyor.</p>'+
 '<div class="row"><button data-x>Kapat</button><button class="go" data-gate>Kapıyı incele</button></div>')}
function memPanel(i,fresh){var o=St();if(i<0){var L=MEM.slice(0,o.m).map(function(q,k){return'<p><b>'+(k+1)+'. '+esc(q[0])+'</b><br>'+esc(q[1])+'</p>'}).join('')||'<p>Henüz hiç hafıza kristali bulmadın. Esthar\'ı fethettikçe Baş Mimar Ilvan\'ın kayıtları açılır.</p>';
    open('<h2>Hafıza Kristalleri</h2><div class="k">'+o.m+' / '+MEM.length+(heir()?' · Esthar Mirasçısı: kentte +%10 ganimet':'')+'</div>'+L+'<div class="row"><button data-x>Kapat</button></div>');return}
  var q=MEM[i];open('<h2>💠 Hafıza Kristali '+(i+1)+'/'+MEM.length+'</h2><div class="k">'+esc(q[0])+'</div><p><i>'+esc(q[1])+'</i></p>'+(i===MEM.length-1?'<div class="rq">🏆 Bütün hafızaları topladın: <b>Esthar Mirasçısı</b>. Kentte ganimet şansın kalıcı olarak +%10.</div>':'')+'<div class="row"><button data-mem>Tüm kayıtlar</button><button class="go" data-x>Devam</button></div>')}
function showPanel(msg){if(!api())return;reg();var o=St(),m=msg||canEnter(),pm=mates(),last=o.last&&o.last.d===day()?o.last.p:null;
  open('<h2>🏛 Esthar\'ın Kapısı</h2><div class="k">Kayıp Kent · 7 aşama · Çekirdek Muhafızı Ilvan</div>'+
   '<p>Kubbenin yüzeyinde altıgen ışıklar dolaşıyor. Mühür, yanındakileri sayıyor gibi.</p>'+
   '<div class="rq">Şartlar: <b>seviye 12+</b> · <b>en az 2 gerçek oyuncu</b> (partinde: '+(pm.length+1)+') · <b>günde 1 fetih</b>'+(o.d===day()?' · bugün fethettin ✅':'')+'<br>Ödül: Destansı sandık, %'+(20+(heir()?10:0))+' Efsanevi sandık, rün, kristal, çekirdek · her öldürmede %'+(18+(heir()?10:0))+' ek ganimet · bir Hafıza Kristali ('+o.m+'/'+MEM.length+')</div>'+
   (last?'<div class="rq">Bugünün fatihleri: <b>'+last.map(esc).join(', ')+'</b></div>':'')+(m?'<p style="color:#ffb38a">⚠ '+esc(m)+'</p>':'')+
   '<div class="row"><button data-story>Hikâye</button><button data-mem>Hafızalar</button><button data-x>Kapat</button>'+(m?'':'<button class="go" data-go>Kente gir</button>')+'</div>')}
/* ---- çizim: kapı (dünyada) ---- */
function draw(ctx,t){if(!gate||!G||G.mode!=='world')return;var x=gate.x,y=gate.y,i,a,o=St();if(Math.abs(x-G.px)>1500||Math.abs(y-G.py)>1100)return;
  ctx.save();
  /* ışık sütunu (uzaktan görünür) */var bh=420,bg=ctx.createLinearGradient(0,y-bh,0,y);bg.addColorStop(0,'rgba(127,243,255,0)');bg.addColorStop(1,'rgba(127,243,255,'+(.22+.06*Math.sin(t*2))+')');ctx.fillStyle=bg;ctx.fillRect(x-14,y-bh,28,bh);ctx.fillStyle='rgba(220,255,255,.18)';ctx.fillRect(x-4,y-bh,8,bh);
  /* altıgen taş platform */
  for(i=0;i<3;i++){var r=TS*(2.6-i*.7);ctx.fillStyle=['#3c4650','#4a5560','#5a6672'][i];hex(ctx,x,y,r,.55);ctx.fill();ctx.strokeStyle='rgba(127,243,255,'+(.25+.2*Math.sin(t*2+i))+')';ctx.lineWidth=2;hex(ctx,x,y,r,.55);ctx.stroke()}
  /* devre çizgileri */ctx.strokeStyle='rgba(127,243,255,.55)';ctx.lineWidth=2;for(i=0;i<6;i++){a=i/6*6.283+.52;var ph=(t*.6+i/6)%1;ctx.globalAlpha=.4+.6*(1-ph);ctx.beginPath();ctx.moveTo(x+Math.cos(a)*TS*.9,y+Math.sin(a)*TS*.5);ctx.lineTo(x+Math.cos(a)*TS*2.4,y+Math.sin(a)*TS*1.3);ctx.stroke()}ctx.globalAlpha=1;
  /* iki monolit */[-1,1].forEach(function(s){var mx=x+s*TS*1.55,my=y-6;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(mx-12,my-2,26,6);ctx.fillStyle='#2e3842';ctx.fillRect(mx-11,my-92,22,92);ctx.fillStyle='#46535f';ctx.fillRect(mx-11,my-92,7,92);ctx.fillStyle='#1d252d';ctx.fillRect(mx-13,my-98,26,8);
    for(var k=0;k<5;k++){var on=(Math.floor(t*3)+k+(s>0?2:0))%5<3;ctx.fillStyle=on?'#7ff3ff':'#24515c';ctx.fillRect(mx-3,my-84+k*15,6,8)}});
  /* mühür halkası ve kubbe yansıması */
  var cyy=y-58,rr=46+2*Math.sin(t*1.6);ctx.strokeStyle='#7ff3ff';ctx.lineWidth=4;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(x,cyy,rr*.78,rr,0,0,6.283);ctx.stroke();
  var gr=ctx.createRadialGradient(x,cyy,4,x,cyy,rr);gr.addColorStop(0,'rgba(200,255,255,.55)');gr.addColorStop(.6,'rgba(60,170,200,.28)');gr.addColorStop(1,'rgba(20,60,80,.05)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,cyy,rr*.76,rr*.98,0,0,6.283);ctx.fill();
  ctx.globalAlpha=.5;ctx.strokeStyle='#bffaff';ctx.lineWidth=1;for(i=0;i<5;i++){var hy=cyy-rr*.7+i*rr*.35;hexRow(ctx,x,hy,rr*.6,8,(t*.5+i)%1)}ctx.globalAlpha=1;
  /* kırmızı çatlak (Sızıntı) */ctx.strokeStyle='rgba(255,70,70,'+(.5+.3*Math.sin(t*5))+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-6,cyy-rr*.8);ctx.lineTo(x+4,cyy-rr*.4);ctx.lineTo(x-3,cyy-rr*.1);ctx.lineTo(x+7,cyy+rr*.3);ctx.stroke();
  /* uçuşan parçalar */for(i=0;i<7;i++){a=t*.7+i*.9;var px=x+Math.cos(a)*(60+i*6),py=cyy+Math.sin(a*1.3)*24-((t*12+i*20)%40);ctx.fillStyle=i%3?'#7ff3ff':'#ffffff';ctx.globalAlpha=.75;ctx.fillRect(Math.round(px),Math.round(py),i%2?4:3,i%2?4:3)}ctx.globalAlpha=1;
  /* yazı */if(o.f){ctx.font='800 13px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#06161e';ctx.strokeText('KAYIP KENT ESTHAR',x,y+TS*1.6);ctx.fillStyle='#bff8ff';ctx.fillText('KAYIP KENT ESTHAR',x,y+TS*1.6)}
  ctx.restore()}
function hex(ctx,x,y,r,sq){ctx.beginPath();for(var i=0;i<6;i++){var a=i/6*6.283;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r*sq)}ctx.closePath()}
function hexRow(ctx,x,y,w,n,ph){for(var i=0;i<n;i++){var hx=x-w+((i+ph)/n)*2*w;ctx.beginPath();for(var k=0;k<6;k++){var a=k/6*6.283;ctx[k?'lineTo':'moveTo'](hx+Math.cos(a)*5,y+Math.sin(a)*5)}ctx.closePath();ctx.stroke()}}
/* ---- çizim: zindan içi (antik devre zemini) ---- */
function dgDraw(ctx,t){if(!G||G.mode!=='dungeon'||!G.dg||G.dg.id!==ID)return;var W=(G.dg.aw||20)*TS,H=(G.dg.ah||14)*TS,i;ctx.save();
  ctx.strokeStyle='rgba(127,243,255,.10)';ctx.lineWidth=1;for(i=TS;i<W;i+=TS*2){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.stroke()}for(i=TS;i<H;i+=TS*2){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(W,i);ctx.stroke()}
  for(i=0;i<14;i++){var px=((i*197)%(W/TS|0))*TS,py=((i*131)%(H/TS|0))*TS,ph=(t*.8+i*.37)%1;ctx.fillStyle='rgba(127,243,255,'+(1-ph)*.5+')';ctx.fillRect(px+TS*ph*2-2,py-2,4,4)}
  ctx.restore()}
setInterval(function(){try{tick(.25)}catch(e){if(!window.__akErr){window.__akErr=1;console.error('YAK',e)}}},250);
window.YAK={net:netMsg,done:function(){if(api())conquer()},tick:tick,draw:draw,dgDraw:dgDraw,kill:kill,enter:enter,panel:showPanel,story:storyPanel,memories:function(){memPanel(-1)},gate:function(){return gate},MEM:MEM,
  dbg:{solo:false,tp:function(){if(api()&&gate){G.px=gate.x;G.py=gate.y+TS*1.2}}}};
})();
