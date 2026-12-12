/* Yaxest Rapper Tycoon (studyo/): sokak köşesinden stadyuma uzanan rap idle/tycoon oyunu.
   - Bütün çizimler bu dosyada canvas ile yapılır (dış görsel, marka, logo, gerçek kişi yok).
   - Kayıt: localStorage 'yx-tc-rap'. backup.js'teki /^yx-tc-/ kuralıyla birleşir ('all' = ömür boyu kazanç, hiç azalmaz).
   - Eski Yaxest Stüdyo kaydı 'yx-tc-studyo' HİÇ yazılmaz. İlk açılışta (ya da yedekten daha ileri bir eski kayıt gelince) okunup çevrilir:
     ekip sayıları, para, yükseltmeler, başarımlar, ★ şöhret, dokunma ve görevler korunur; eski hayranlar hediye edilir.
   - Jeton yalnızca görev, başarım ve Yeni Dönem'den gelir (economy.js, why: quest/ach/prestige). Gerçek para, reklam yok.
   - Sayaçlar duvar saatine bağlıdır (kayıt süresi, çevrimdışı kazanç); sekme gizliyken rAF durunca da doğru kalır. */
(function(){
'use strict';
var T=function(s){try{return window.YT?YT(s):s}catch(e){return s}};
function F(s){var a=arguments;return T(s).replace(/\{(\d)\}/g,function(_,d){var v=a[+d+1];return v==null?'':v})}
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid'];
function fmt(n){if(!isFinite(n))return'∞';if(n<1000)return n<10?(Math.round(n*100)/100)+'':n<100?(Math.round(n*10)/10)+'':Math.floor(n)+'';
  var e=Math.min(SUF.length-1,Math.floor(Math.log10(n)/3)),v=n/Math.pow(1000,e);return(v<10?v.toFixed(2):v<100?v.toFixed(1):v.toFixed(0))+SUF[e]}
function fmtT(s){s=Math.max(0,Math.ceil(s));var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' '+T('sa')+' '+m+' '+T('dk'):m?m+' '+T('dk')+' '+(s%60)+' '+T('sn'):s+' '+T('sn')}
function rng(s){s=s|0||1;return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
function lin(x,x0,y0,x1,y1,st){var g=x.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<st.length;i++)g.addColorStop(st.length>1?i/(st.length-1):0,st[i]);return g}
function mk(w,h,fn,k){k=k||1;var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));c.W=w;c.H=h;var x=c.getContext('2d');x.scale(k,k);x.lineJoin=x.lineCap='round';fn(x,w,h);return c}

/* ================= veri ================= */
var CUR='₺',G=1.15,P0=1e7,BPM=92,BEAT=60/BPM,SONGMAX=30;
var MS=[10,25,50,100,150,200,300,400,500,600,700,800,900,1000];
/* ekip: maliyet ve gelir eski Stüdyo binalarıyla birebir aynı; eski sayılar aynen taşınır */
var CREW=[{n:'Beatmaker',c:15,r:.5,d:'Odasında ilk beatlerini hazırlar'},{n:'DJ',c:120,r:4,d:'Plakları döndürür, kalabalığı ısıtır'},{n:'Dans Ekibi',c:1100,r:32,d:'Sahnede koreografi yapar'},
 {n:'Grafiti Ekibi',c:12000,r:260,d:'Duvarları senin renklerine boyar'},{n:'Ses Mühendisi',c:130000,r:2100,d:'Kayıtların kalitesini artırır'},{n:'Menajer',c:1.4e6,r:16000,d:'Konserleri ve anlaşmaları ayarlar'},
 {n:'Klip Ekibi',c:2e7,r:130000,d:'Şarkılarına klip çeker'},{n:'Radyo Programı',c:3.3e8,r:1e6,d:'Her akşam şarkıların çalar'},{n:'Plak Şirketi',c:5.1e9,r:8e6,d:'Kendi plak şirketin'},{n:'Dünya Turu',c:7.5e10,r:6.5e7,d:'Kıtalar arası konser turu'}];
/* yükseltmeler: sıra, maliyet ve etki eski Stüdyo ile aynı (alınanlar korunur) */
var UPG=[['Sosyal Medya Kampanyası',400,'all',1.25],['Vokal Koçu',6000,'all',1.5],['Mikrofon Tekniği I',1500,'tap',3],['Dağıtım Anlaşması',9e4,'all',1.75],
 ['Gece Yayını',3e5,'off',4],['Ortak Düet Projesi',2e6,'all',2],['Mikrofon Tekniği II',4e6,'tap',5],['Sürpriz Davetler',1.5e7,'ev',2],
 ['Akıllı Beat Makinesi',2e8,'all',2.5],['Mikrofon Tekniği III',6e8,'tap',8],['Konser Işık Şovu',1e10,'all',3],['Gece Yayını II',2e10,'off',8],['Küresel Hayran Kulübü',6e11,'all',5],['Efsane Albüm',1e13,'all',8]];
/* mekânlar: f=gereken hayran, c=taşınma bedeli, t=dokunma çarpanı, fa=hayran çarpanı */
var VEN=[{n:'Sokak Köşesi',f:0,c:0,t:1,fa:.25},{n:'Metro Altgeçidi',f:100,c:500,t:1.5,fa:1},{n:'Mahalle Parkı',f:1500,c:2e4,t:2,fa:4},{n:'Kulüp Sahnesi',f:2e4,c:1e6,t:2.5,fa:15},
 {n:'Konser Salonu',f:2.5e5,c:5e7,t:3,fa:60},{n:'Açık Hava Festivali',f:3e6,c:3e9,t:3.5,fa:250},{n:'Arena',f:4e7,c:2e11,t:4,fa:1000},{n:'Stadyum',f:5e8,c:2e13,t:5,fa:4000}];
var SL=['sapka','ust','taki','gozluk','ayak'],SLN={sapka:'Şapka',ust:'Üst',taki:'Takı',gozluk:'Gözlük',ayak:'Ayakkabı'};
var WAR={sapka:[{n:'Şapkasız',c:0,p:0},{n:'Bere',c:200,p:2},{n:'Siperli Şapka',c:5000,p:5},{n:'Kova Şapka',c:1.5e5,p:10},{n:'Stüdyo Kulaklığı',c:2e7,p:18},{n:'Altın Taç',c:5e9,p:40}],
 ust:[{n:'Beyaz Tişört',c:0,p:0},{n:'Eşofman Üstü',c:500,p:3},{n:'Kapüşonlu',c:2e4,p:6},{n:'Kot Ceket',c:6e5,p:12},{n:'Puf Mont',c:3e7,p:20},{n:'Pullu Sahne Ceketi',c:2e9,p:35},{n:'Altın Ceket',c:1e12,p:60}],
 taki:[{n:'Takısız',c:0,p:0},{n:'İnce Zincir',c:1000,p:3},{n:'Kalın Zincir',c:1e5,p:8},{n:'Mikrofon Kolye',c:1e7,p:15},{n:'Parıltılı Zincir',c:1e10,p:30}],
 gozluk:[{n:'Gözlüksüz',c:0,p:0},{n:'Güneş Gözlüğü',c:3000,p:3},{n:'Yuvarlak Gözlük',c:3e6,p:10},{n:'Kalkan Gözlük',c:3e9,p:25}],
 ayak:[{n:'Beyaz Spor',c:0,p:0},{n:'Yüksek Bilekli',c:8000,p:4},{n:'Hava Tabanlı',c:8e5,p:10},{n:'Altın Bağcıklı',c:8e8,p:25}]};
var WID={};SL.forEach(function(k){WAR[k].forEach(function(_,i){if(i)WID[k+i]=1})});
var CARS=[{n:'Kaykay',c:300,b:.05},{n:'Elektrikli Scooter',c:2e4,b:.1},{n:'Şehir Arabası',c:2e6,b:.2},{n:'Klasik Kupa',c:2e8,b:.35},{n:'Arazi Aracı',c:2e10,b:.5},{n:'Spor Araba',c:2e12,b:.75},{n:'Tur Otobüsü',c:2e14,b:1}];
var TEN=['#f3d2b3','#dfa57c','#a86f45','#6a4126'];
/* şarkı temaları: f=hayran, m=gelir, q=kalite katkısı. Adlar ve nakaratlar küçük, temiz listelerden kurulur. */
var TH=[{n:'Mahalle',f:1.25,m:1,q:0,a:['Mahalle','Kaldırım','Köşe Başı','Eski Sokak'],b:['Marşı','Hikâyesi','Sesi','Işıkları'],h:['Bu sokaklar beni büyüttü, her köşede bir hikâye var.','Kaldırımda başladı her şey, şimdi bütün şehir dinliyor.']},
 {n:'Azim',f:1,m:1,q:6,a:['Yokuş','Son Raunt','Sabah Beşte','Uzun Yol'],b:['Ritmi','Sözü','Adımı','Yürüyüşü'],h:['Düştüm kalktım, yine sahnedeyim; pes etmek yok bu defterde.','Sabah beşte kalktım, hayalime koştum.']},
 {n:'Dostluk',f:1.12,m:1.12,q:0,a:['Kanka','Omuz Omuza','Eski Dost','Ekip'],b:['Şarkısı','Sözü','Günleri','Masalı']},
 {n:'Yolculuk',f:1,m:1.25,q:0,a:['Otoban','Gece Treni','Rota','Son Durak'],b:['Turu','Yolu','Rüzgârı','Haritası']},
 {n:'Hayaller',f:1.1,m:1,q:3,a:['Yıldız','Rüya','Gökyüzü','Uzak Şehir'],b:['Peşinde','Masalı','Işığı','Çağrısı']},
 {n:'Aile',f:1.15,m:1.05,q:1,a:['Ev','Sofra','Kardeş','Eski Fotoğraf'],b:['Sıcaklığı','Şarkısı','Hikâyesi','Kokusu']}];
TH[2].h=['Omuz omuza yürüdük, yol uzun ama ekip sağlam.','Zor günde yanımdaydın, bu şarkı senin için.'];
TH[3].h=['Gece treni, cam kenarı, aklımda yeni bir nakarat.','Haritada yeni şehir, sahnede aynı heves.'];
TH[4].h=['Gökyüzü sınır değil, sadece ilk durak.','Rüyamda gördüğüm sahne şimdi gerçek oldu.'];
TH[5].h=['Evin ışığı yanıyor, sofrada yerim hazır.','Her şarkımda biraz ev, biraz annemin sesi var.'];
var NAMES=['MC Rüzgâr','Kara Kalem','Genç Usta','Sokak Şairi','MC Yıldız','Gece Kuşu','Beton Çiçeği','Ritim Ustası','Kuzey Sesi','MC Fırtına','Asfalt Kalemi','Mavi Kasket','Yeni Nesil','MC Pusula','Kafiye Avcısı','Sarı Mikrofon'];
var ACH=[['e3','Toplam kazanç: {0}',1e3,'tot',2],['e6','Toplam kazanç: {0}',1e6,'tot',4],['e9','Toplam kazanç: {0}',1e9,'tot',8],['e12','Toplam kazanç: {0}',1e12,'tot',12],['e15','Toplam kazanç: {0}',1e15,'tot',20],['e18','Toplam kazanç: {0}',1e18,'tot',30],
 ['t100','Dokunma: {0}',100,'taps',2],['t1k','Dokunma: {0}',1000,'taps',5],['t10k','Dokunma: {0}',10000,'taps',12],
 ['b50','Toplam ekip: {0}',50,'bld',3],['b250','Toplam ekip: {0}',250,'bld',8],['b1k','Toplam ekip: {0}',1000,'bld',15],
 ['p1','Yeni dönem: {0}',1,'pr',10],['p5','Yeni dönem: {0}',5,'pr',25],['v1','Sürpriz davet: {0}',1,'ev',2],['v25','Sürpriz davet: {0}',25,'ev',10],
 ['s1','Şarkı yayınla: {0}',1,'song',2],['s10','Şarkı yayınla: {0}',10,'song',5],['s50','Şarkı yayınla: {0}',50,'song',10],['h1','Hit şarkı: {0}',1,'hit',3],
 ['f1k','Hayran: {0}',1e3,'fans',3],['f1m','Hayran: {0}',1e6,'fans',8],['f1b','Hayran: {0}',1e9,'fans',15],['m3','Açılan mekân: {0}',3,'ven',4],['m7','Açılan mekân: {0}',7,'ven',15],
 ['w5','Kıyafet ve takı: {0}',5,'war',4],['c1','Araba: {0}',1,'car',2],['c5','Araba: {0}',5,'car',8],['fs1','Freestyle: {0}',1,'fs',2]];
var ACHID={};ACH.forEach(function(a){ACHID[a[0]]=1});
var QT={tap:1,buy:1,earn:1,song:1,fans:1};
window.YXRapData={CREW:CREW,UPG:UPG,VEN:VEN,WAR:WAR,CARS:CARS,TH:TH,NAMES:NAMES,ACH:ACH};

/* ================= kayıt ================= */
var KEY='yx-tc-rap',OLD='yx-tc-studyo',NC=CREW.length;
function num(v,max){v=+v;return isFinite(v)&&v>0?Math.min(v,max||1e300):0}
function int(v,max){return Math.floor(num(v,max))}
function zeros(n){var a=[];for(var i=0;i<n;i++)a.push(0);return a}
function def(){return{v:2,m:0,tot:0,all:0,n:zeros(NC),u:{},ach:{},pp:0,taps:0,ev:0,pr:0,q:[],qd:0,last:Date.now(),boost:0,jb:0,
 fans:0,vb:0,v:0,songs:[],catM:0,catF:0,sc:0,hits:0,rec:null,th:0,wo:{},we:{sapka:0,ust:0,taki:0,gozluk:0,ayak:0},ten:1,ad:'',co:{},cs:-1,fs:0,mig:null}}
function okQ(q){return q&&typeof q==='object'&&QT[q.t]&&num(q.g)>0}
function clean(s){var d=def();if(!s||typeof s!=='object')return d;
 ['m','tot','all','fans','catM','catF','boost','jb'].forEach(function(k){d[k]=num(s[k])});
 ['pp','taps','ev','pr','qd','sc','hits','fs'].forEach(function(k){d[k]=int(s[k],1e12)});
 d.last=num(s.last)||Date.now();if(d.last>Date.now())d.last=Date.now();
 for(var i=0;i<NC;i++)d.n[i]=int(s.n&&s.n[i],1e5);
 if(s.u&&typeof s.u==='object')for(var k in s.u)if(/^\d+$/.test(k)&&+k<UPG.length&&s.u[k])d.u[k]=1;
 if(s.ach&&typeof s.ach==='object')for(var a in s.ach)if(ACHID[a]&&s.ach[a])d.ach[a]=1;
 d.vb=Math.min(VEN.length-1,int(s.vb));d.v=Math.min(d.vb,int(s.v));
 if(Array.isArray(s.songs))d.songs=s.songs.filter(function(o){return o&&typeof o==='object'}).slice(0,SONGMAX).map(function(o){return{n:String(o.n||'').slice(0,40),th:Math.min(TH.length-1,int(o.th)),q:Math.min(100,int(o.q)),h:o.h?1:0,m:num(o.m),f:num(o.f),t:num(o.t)}});
 if(s.rec&&typeof s.rec==='object'&&num(s.rec.e))d.rec={s:num(s.rec.s),e:num(s.rec.e),th:Math.min(TH.length-1,int(s.rec.th)),qb:Math.min(20,num(s.rec.qb)),c:num(s.rec.c)};
 d.th=Math.min(TH.length-1,int(s.th));
 if(s.wo&&typeof s.wo==='object')for(var w in s.wo)if(WID[w]&&s.wo[w])d.wo[w]=1;
 if(s.we&&typeof s.we==='object')SL.forEach(function(k){var i=int(s.we[k]);if(i<WAR[k].length&&(i===0||d.wo[k+i]))d.we[k]=i});
 d.ten=s.ten==null?1:Math.min(TEN.length-1,int(s.ten));
 d.ad=typeof s.ad==='string'?s.ad.slice(0,24):'';
 if(s.co&&typeof s.co==='object')for(var c in s.co)if(/^\d+$/.test(c)&&+c<CARS.length&&s.co[c])d.co[c]=1;
 d.cs=s.cs!=null&&d.co[s.cs]?+s.cs:-1;
 if(Array.isArray(s.q))d.q=s.q.filter(okQ).slice(0,3).map(function(q){return{t:q.t,g:num(q.g),p:Math.min(num(q.p),num(q.g)),j:Math.min(14,int(q.j)),m:num(q.m)}});
 if(s.mig&&typeof s.mig==='object')d.mig={all:num(s.mig.all),t:num(s.mig.t),gift:num(s.mig.gift)};
 return d}
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){return def()}}
var S=load(),migrated=null;
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* eski Stüdyo kaydını çevir. Eski anahtar okunur, asla yazılmaz.
   Tetik: eski kaydın 'all' değeri daha önce çevrilenden büyükse (ilk açılış ya da yedekten daha ileri bir eski kayıt).
   Yeni oyunda daha çok ilerlenmişse eski kayıt yalnızca not edilir, ilerleme ezilmez. Aynı kayıt iki kez çevrilmez. */
function migrate(){var o;try{o=JSON.parse(localStorage.getItem(OLD)||'null')}catch(e){o=null}
 if(!o||typeof o!=='object')return null;
 var oa=num(o.all),ma=S.mig?S.mig.all:-1;if(!(oa>ma))return null;
 var fresh=!S.mig&&S.all===0&&S.taps===0&&!S.sc;
 if(!fresh&&oa<=S.all){S.mig={all:oa,t:Date.now(),gift:S.mig?S.mig.gift:0};return null}
 var c=clean(o),k=S;S=def();
 ['m','tot','all','n','u','pp','taps','ev','pr','last','boost','jb','qd','q'].forEach(function(f){S[f]=c[f]});
 for(var a in k.ach)S.ach[a]=1;for(var b in c.ach)S.ach[b]=1;
 ['wo','we','ten','ad','co','cs','sc','hits','fs','th'].forEach(function(f){S[f]=k[f]});
 if(!fresh){S.songs=k.songs;S.catM=k.catM;S.catF=k.catF;S.vb=k.vb;S.v=k.v;S.fans=k.fans}
 var gift=Math.floor(Math.sqrt(c.all)*.5);S.fans=Math.max(S.fans,gift);
 S.mig={all:oa,t:Date.now(),gift:gift};return{gift:gift,crew:c.n.reduce(function(s,v){return s+v},0),pp:c.pp,m:c.m}}
migrated=migrate();
if(!S.ad)S.ad=NAMES[Math.floor(Math.random()*NAMES.length)];
if(migrated)save();

/* ================= hesaplar ================= */
function msMult(n){var m=1;for(var i=0;i<MS.length;i++)if(n>=MS[i])m*=2;return m}
function nextMs(n){for(var i=0;i<MS.length;i++)if(n<MS[i])return MS[i];return 0}
function costOf(c,owned,k){return c*Math.pow(G,owned)*(Math.pow(G,k)-1)/(G-1)}
function maxBuy(c,owned,money){var k=0,tot=0;while(k<1000){var nx=c*Math.pow(G,owned+k);if(tot+nx>money)break;tot+=nx;k++}return{k:k,cost:tot}}
function upK(t){var m=1;UPG.forEach(function(u,i){if(S.u[i]&&u[2]===t)m*=u[3]});return m}
function achCount(){var n=0;for(var k in S.ach)n++;return n}
function carMult(){var m=1;for(var i in S.co)m*=1+CARS[i].b;return m}
function carCount(){var n=0;for(var i in S.co)n++;return n}
function warCount(){var n=0;for(var i in S.wo)n++;return n}
function tarz(){var p=0;SL.forEach(function(k){p+=WAR[k][S.we[k]].p});return p}
function styleM(){return 1+tarz()/100}
function fanM(){return 1+Math.log10(1+S.fans)*.3}
function venM(){return 1+.25*S.vb}
function boostM(){var n=Date.now();return(n<S.boost?2:1)*(n<S.jb?2:1)}
function glob(){return(1+.02*achCount())*(1+.07*S.pp)*upK('all')*boostM()*carMult()*venM()*fanM()}
function crewRaw(){var s=0;for(var i=0;i<NC;i++)s+=S.n[i]*CREW[i].r*msMult(S.n[i]);return s}
function songRaw(){var s=S.catM;for(var i=0;i<S.songs.length;i++)s+=S.songs[i].m;return s}
function ips(){return(crewRaw()+songRaw())*glob()}
function tapVal(){return(1+ips()*.08)*upK('tap')*VEN[S.vb].t}
function fpt(){return VEN[S.vb].fa*styleM()}
function songFans(){var s=S.catF;for(var i=0;i<S.songs.length;i++)s+=S.songs[i].f;return s}
function fps(){return songFans()*styleM()+Math.sqrt(crewRaw()*glob())*.02}
function bldCount(){var s=0;for(var i=0;i<NC;i++)s+=S.n[i];return s}
function ppGain(){return Math.max(0,Math.floor(Math.sqrt(S.tot/P0)))}
function offCap(){return 2*3600*upK('off')}
function songCost(){return Math.max(40,Math.round(ips()*40))}
function songDur(){return Math.min(40,12+S.vb*4)}
function earn(a){if(!(a>0))return;S.m+=a;S.tot+=a;S.all+=a;qp('earn',a)}
function addFans(f){if(!(f>0))return;S.fans+=f;qp('fans',f)}
function jeton(n,why){try{if(window.YX)return YX.earn(n,why,1)}catch(e){}return 0}
var gest=false;['pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){gest=true},{capture:true,passive:true})});
function sfx(n){if(!gest)return;try{window.YS&&YS.play(n)}catch(e){}}

/* ================= görevler ================= */
function genQ(){var tier=1+Math.floor(S.qd/4)+S.pr*2,r=Math.random(),ip=Math.max(1,ips()),j=3+Math.min(6,tier);
 if(r<.22)return{t:'tap',g:Math.round(40*tier*(1+Math.random())),p:0,j:j,m:ip*240+60};
 if(r<.44)return{t:'buy',g:Math.round(4+tier*3*(1+Math.random())),p:0,j:j,m:ip*240+60};
 if(r<.64)return{t:'earn',g:Math.round(ip*(500+400*Math.random())+500),p:0,j:4+Math.min(8,tier),m:ip*300+80};
 if(r<.82)return{t:'song',g:1+Math.floor(Math.random()*Math.min(3,tier)),p:0,j:j,m:ip*260+60};
 return{t:'fans',g:Math.round(Math.max(30,fps()*200+fpt()*60)),p:0,j:j,m:ip*240+60}}
function ensureQ(){while(S.q.length<3)S.q.push(genQ())}
function qp(t,a){for(var i=0;i<S.q.length;i++){var q=S.q[i];if(q.t===t&&q.p<q.g)q.p=Math.min(q.g,q.p+a)}}
function qText(q){return F({tap:'Dokun: {0}',buy:'Ekip üyesi al: {0}',earn:'Kazan: {0}',song:'Şarkı yayınla: {0}',fans:'Hayran kazan: {0}'}[q.t],fmt(q.g)+(q.t==='earn'?' '+CUR:''))}

/* ================= ses: dokunuşla çalınan davul (WebAudio, dosya yok) ================= */
var AC=null,AG=null;
function muted(){try{return localStorage.getItem('yx-mute')==='1'}catch(e){return false}}
function audio(){if(AC||!(window.AudioContext||window.webkitAudioContext))return;try{AC=new(window.AudioContext||window.webkitAudioContext)();AG=AC.createGain();AG.gain.value=.32;AG.connect(AC.destination)}catch(e){AC=null}}
var NB=null;function noise(){if(NB)return NB;var n=AC.sampleRate*.25|0;NB=AC.createBuffer(1,n,AC.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;return NB}
function drum(k){if(!AC||muted()||window.YMENU)return;try{if(AC.state==='suspended')AC.resume();var t=AC.currentTime,g=AC.createGain();g.connect(AG);
 if(k==='kick'){var o=AC.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);o.start(t);o.stop(t+.24)}
 else{var s=AC.createBufferSource();s.buffer=noise();var f=AC.createBiquadFilter();f.type=k==='hat'?'highpass':'bandpass';f.frequency.value=k==='hat'?7000:1700;s.connect(f);f.connect(g);
  var L=k==='hat'?.05:.13;g.gain.setValueAtTime(k==='hat'?.25:.55,t);g.gain.exponentialRampToValueAtTime(.001,t+L);s.start(t);s.stop(t+L+.02)}}catch(e){}}

/* ================= çizim: karakter ================= */
function skinOf(i){return TEN[i]||TEN[1]}
function topCol(i){return['#f2f2f2','#141414','#3a3d44','#3b5b85','#ffb400','#151515','#e0a91c'][i]||'#f2f2f2'}
function limb(x,a,b,c,d,e,f,col,fore,w){x.lineWidth=w||8;x.strokeStyle=col;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);if(!fore){x.lineTo(e,f)}x.stroke();if(fore){x.strokeStyle=fore;x.beginPath();x.moveTo(c,d);x.lineTo(e,f);x.stroke()}}
function shoe(x,i,cx){var c=['#f4f4f4','#111','#f4f4f4','#111'][i]||'#f4f4f4',so=['#8a8a8a','#eeeeee','#ffb400','#ffcc33'][i]||'#888';
 if(i===1){x.fillStyle=c;rr(x,cx-6.5,-13,13,12,3);x.fill();x.fillStyle='#f4f4f4';rr(x,cx-7.5,-6,15,4,2);x.fill()}else{x.fillStyle=c;rr(x,cx-7,-8,14,7,3.5);x.fill()}
 x.fillStyle=so;rr(x,cx-7.5,-2.6,15,2.8,1.4);x.fill();
 if(i===2){x.fillStyle='#fff7d6';x.beginPath();x.ellipse(cx+2,-1.4,2.2,1.1,0,0,7);x.fill()}
 if(i===3){x.fillStyle='#ffcc33';for(var k=0;k<3;k++)x.fillRect(cx-3+k*2.2,-7,1.2,1.2)}}
function torso(x,i,tw){var c=topCol(i);
 if(i===6){x.fillStyle=lin(x,-18,-78,18,-40,['#ffe08a','#e0a91c','#a8740e'])}else x.fillStyle=c;
 if(i===4){rr(x,-19.5,-78,39,39,10);x.fill();x.fillStyle='#e09a00';for(var y=-71;y<-42;y+=7)x.fillRect(-19,y,38,1.6);return}
 rr(x,-17,-77,34,37,8);x.fill();
 if(i===0){x.fillStyle='#ffb400';rr(x,-6,-66,12,9,2);x.fill();x.fillStyle='#111';x.beginPath();x.moveTo(-3,-58);x.lineTo(0,-64);x.lineTo(3,-58);x.fill()}
 if(i===1){x.fillStyle='#8a8a8a';x.fillRect(-.8,-76,1.6,35);x.fillStyle='#ffb400';rr(x,-7,-78.5,14,4,2);x.fill()}
 if(i===2){x.fillStyle='#2c2f35';rr(x,-10,-53,20,9,3);x.fill();x.strokeStyle='#e8e8e8';x.lineWidth=1.2;x.beginPath();x.moveTo(-4,-76);x.lineTo(-4,-66);x.moveTo(4,-76);x.lineTo(4,-66);x.stroke()}
 if(i===3){x.fillStyle='#f2f2f2';x.fillRect(-6,-77,12,36);x.fillStyle='#2c4766';x.beginPath();x.moveTo(-6,-77);x.lineTo(-12,-77);x.lineTo(-6,-66);x.fill();x.beginPath();x.moveTo(6,-77);x.lineTo(12,-77);x.lineTo(6,-66);x.fill();x.fillStyle='#d9b45a';x.fillRect(-9,-60,1.6,1.6);x.fillRect(8,-60,1.6,1.6)}
 if(i===5){for(var a=0;a<22;a++){var px=-15+(a*7.3%30),py=-74+(a*11.7%32);x.fillStyle=(a+Math.floor(tw*3))%4===0?'#ffffff':'#ffb400';x.fillRect(px,py,1.6,1.6)}}
 if(i===6){x.fillStyle='#141414';x.beginPath();x.moveTo(-5,-77);x.lineTo(-11,-77);x.lineTo(-3,-60);x.fill();x.beginPath();x.moveTo(5,-77);x.lineTo(11,-77);x.lineTo(3,-60);x.fill()}}
function chain(x,i,tw){if(!i)return;var w=[0,1.3,2.6,2,3][i],c=i===4?'#fff2b0':'#ffcc33';x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-7,-78);x.quadraticCurveTo(0,i>2?-60:-64,7,-78);x.stroke();
 if(i===2){x.fillStyle='#e0a000';for(var k=-2;k<=2;k++)x.fillRect(k*2.6-1,-70.5+Math.abs(k)*1.6,2,2)}
 if(i===3){x.fillStyle='#ffcc33';rr(x,-1.5,-67,3,6,1);x.fill();x.fillStyle='#d9d9d9';x.beginPath();x.arc(0,-68,2.6,0,7);x.fill()}
 if(i===4){x.fillStyle='#ffb400';star(x,0,-66,4);var s=.5+.5*Math.sin(tw*5);x.fillStyle='rgba(255,255,255,'+s+')';star(x,4,-71,2)}}
function star(x,cx,cy,r){x.beginPath();for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()}
function head(x,o,talk,tw){var sk=skinOf(o.ten);
 x.fillStyle=sk;x.fillRect(-4,-84,8,8);x.beginPath();x.arc(-11,-92,3,0,7);x.arc(11,-92,3,0,7);x.fill();x.beginPath();x.ellipse(0,-93,11,12.5,0,0,7);x.fill();
 var h=o.sapka;
 if(h!==1&&h!==2&&h!==3){x.fillStyle='#17110d';x.beginPath();x.ellipse(0,-95,11.6,10.5,0,Math.PI,2*Math.PI);x.fill();x.fillRect(-11.6,-96,3,5);x.fillRect(8.6,-96,3,5)}
 // yüz
 var bl=(tw%4)<.12;x.fillStyle='#1a1210';if(bl){x.fillRect(-6,-93,4,1);x.fillRect(2,-93,4,1)}else{x.fillRect(-5.2,-95,2.4,3);x.fillRect(2.8,-95,2.4,3)}
 x.fillRect(-6.5,-98.5,4.5,1.3);x.fillRect(2,-98.5,4.5,1.3);
 if(talk>.35){x.fillStyle='#5a1f1a';x.beginPath();x.ellipse(0,-86.5,2.8,1.4+talk*1.6,0,0,7);x.fill()}else{x.strokeStyle='#5a1f1a';x.lineWidth=1.2;x.beginPath();x.arc(0,-89,3.2,.35,Math.PI-.35);x.stroke()}
 var g=o.gozluk;
 if(g===1){x.fillStyle='#0d0d0d';rr(x,-9.5,-96.5,8,5.2,2);x.fill();rr(x,1.5,-96.5,8,5.2,2);x.fill();x.fillRect(-1.6,-95.4,3.2,1.2);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-8,-95.5,2,1)}
 if(g===2){x.fillStyle='#111';x.beginPath();x.arc(-5,-93.8,4,0,7);x.arc(5,-93.8,4,0,7);x.fill();x.fillStyle='rgba(255,180,0,.8)';x.beginPath();x.arc(-5,-93.8,2.9,0,7);x.arc(5,-93.8,2.9,0,7);x.fill()}
 if(g===3){x.fillStyle=lin(x,-11,0,11,0,['#ffb400','#fff3c4','#ffb400']);rr(x,-11.5,-97.5,23,6,3);x.fill()}
 if(h===1){x.fillStyle='#ffb400';x.beginPath();x.ellipse(0,-99,12,10,0,Math.PI,2*Math.PI);x.fill();x.fillStyle='#d89300';rr(x,-12.5,-102,25,6,3);x.fill()}
 if(h===2){x.fillStyle='#111';x.beginPath();x.ellipse(0,-99,11.8,9,0,Math.PI,2*Math.PI);x.fill();x.beginPath();x.ellipse(7,-99.6,10.5,2.4,0,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(0,-107.6,1.6,0,7);x.fill()}
 if(h===3){x.fillStyle='#ebe5d6';rr(x,-10,-110,20,11,5);x.fill();x.beginPath();x.moveTo(-17,-98.5);x.lineTo(17,-98.5);x.lineTo(12,-104);x.lineTo(-12,-104);x.fill();x.fillStyle='#141414';x.fillRect(-10,-103.5,20,2.6)}
 if(h===4){x.strokeStyle='#111';x.lineWidth=3;x.beginPath();x.arc(0,-93,13.5,Math.PI*1.03,Math.PI*1.97);x.stroke();x.fillStyle='#111';rr(x,-16,-99,6.5,12,3);x.fill();rr(x,9.5,-99,6.5,12,3);x.fill();x.fillStyle='#ffb400';rr(x,-15,-96,2.5,6,1);x.fill();rr(x,12.5,-96,2.5,6,1);x.fill()}
 if(h===5){x.fillStyle='#ffc21a';x.beginPath();x.moveTo(-10,-102);x.lineTo(-10,-112);x.lineTo(-5,-106);x.lineTo(0,-114.5);x.lineTo(5,-106);x.lineTo(10,-112);x.lineTo(10,-102);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-5,-104,1.2,0,7);x.arc(0,-104,1.4,0,7);x.arc(5,-104,1.2,0,7);x.fill()}}
/* o: {sapka,ust,taki,gozluk,ayak,ten}; arm: mikrofon kolu (0 göğüste, 1 ağızda); arm2: sol kol (1 havada); nomic: dansçı */
function rapper(x,o,arm,arm2,tw,nomic){var sk=skinOf(o.ten),tc=topCol(o.ust),fore=o.ust===0?sk:null;
 x.fillStyle='#1d2430';rr(x,-12,-46,11,43,4);x.fill();rr(x,1,-46,11,43,4);x.fill();
 shoe(x,o.ayak,-6.5);shoe(x,o.ayak,6.5);
 if(o.ust===2){x.fillStyle='#2c2f35';x.beginPath();x.ellipse(0,-79,13,7,0,0,7);x.fill()}
 var e2x=-21-3*arm2,e2y=-57-27*arm2,h2x=-19-3*arm2,h2y=-44-56*arm2;
 limb(x,-14,-72,e2x,e2y,h2x,h2y,o.ust===6?'#e0a91c':tc,fore);x.fillStyle=sk;x.beginPath();x.arc(h2x,h2y,3.6,0,7);x.fill();
 torso(x,o.ust,tw);chain(x,o.taki,tw);head(x,o,nomic?0:arm,tw);
 var ex=22-2*arm,ey=-58-18*arm,hx=nomic?19+4*arm:10-3*arm,hy=nomic?-44-50*arm:-62-21*arm;
 limb(x,14,-72,ex,ey,hx,hy,o.ust===6?'#e0a91c':tc,fore);
 if(!nomic){x.save();x.translate(hx,hy);x.rotate(-.55);x.fillStyle='#1b1b1b';rr(x,-2.2,-13,4.4,14,2);x.fill();x.fillStyle='#a9aeb4';x.beginPath();x.arc(0,-15,4.4,0,7);x.fill();x.fillStyle='#6d7278';x.fillRect(-3,-16,6,1);x.fillRect(-3,-14,6,1);x.restore()}
 x.fillStyle=sk;x.beginPath();x.arc(hx,hy,3.6,0,7);x.fill()}

/* ================= çizim: arabalar (özgün, sade yan görünüş; hiçbir modele benzemez) ================= */
var CARL=[60,50,90,120,105,120,210];
function wheel(x,cx,cy,r,rim,ww){x.fillStyle='#0d0d0d';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();if(ww){x.fillStyle='#f2f2f2';x.beginPath();x.arc(cx,cy,r*.72,0,7);x.fill();x.fillStyle='#0d0d0d';x.beginPath();x.arc(cx,cy,r*.56,0,7);x.fill()}x.fillStyle=rim||'#9aa0a6';x.beginPath();x.arc(cx,cy,r*.45,0,7);x.fill();x.fillStyle='#2a2a2a';x.beginPath();x.arc(cx,cy,r*.14,0,7);x.fill()}
function poly(x,p){x.beginPath();x.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()}
function car(x,i){
 if(i===0){x.fillStyle='#111';rr(x,-29,-13,58,4.5,2.2);x.fill();x.fillStyle='#ffb400';rr(x,-27,-13.5,54,1.6,1);x.fill();x.fillStyle='#777';x.fillRect(-21,-9,8,3);x.fillRect(13,-9,8,3);x.fillStyle='#ffb400';x.beginPath();x.arc(-17,-4,4,0,7);x.arc(17,-4,4,0,7);x.fill();return}
 if(i===1){x.fillStyle='#e8e8e8';rr(x,-22,-12,38,4.5,2);x.fill();x.strokeStyle='#2a2a2a';x.lineWidth=3;x.beginPath();x.moveTo(13,-12);x.lineTo(19,-52);x.moveTo(12,-52);x.lineTo(26,-52);x.stroke();x.fillStyle='#ffb400';x.beginPath();x.arc(18.6,-44,2.6,0,7);x.fill();wheel(x,-18,-6,6,'#ffb400');wheel(x,20,-6,6,'#ffb400');return}
 if(i===2){x.fillStyle='#f2f2f2';x.beginPath();x.moveTo(-40,-10);x.lineTo(-40,-27);x.quadraticCurveTo(-38,-33,-30,-34);x.lineTo(-19,-50);x.lineTo(13,-50);x.lineTo(29,-33);x.lineTo(40,-31);x.quadraticCurveTo(45,-29,45,-21);x.lineTo(45,-10);x.closePath();x.fill();
  x.fillStyle='#1d2b3a';poly(x,[-16,-47,11,-47,24,-34,-26,-34]);x.fillStyle='#f2f2f2';x.fillRect(-3,-48,3,15);x.fillStyle='#ffd34d';rr(x,40,-28,5,4,1.5);x.fill();x.fillStyle='#b0372b';x.fillRect(-41,-28,3,5);x.fillStyle='#2a2a2a';x.fillRect(-41,-13,87,4);wheel(x,-25,-9,8.5);wheel(x,28,-9,8.5);return}
 if(i===3){x.fillStyle='#7a1418';x.beginPath();x.moveTo(-56,-11);x.lineTo(-56,-24);x.quadraticCurveTo(-52,-31,-40,-31);x.lineTo(-22,-32);x.quadraticCurveTo(-13,-49,4,-48);x.lineTo(13,-48);x.quadraticCurveTo(26,-46,31,-32);x.lineTo(52,-30);x.quadraticCurveTo(59,-28,59,-19);x.lineTo(59,-11);x.closePath();x.fill();
  x.fillStyle='#1d2027';poly(x,[-17,-33,-8,-45,3,-45,3,-33]);poly(x,[7,-45,13,-45,24,-33,7,-33]);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(-50,-27,100,2);x.fillStyle='#d9d9d9';rr(x,-60,-15,8,4,2);x.fill();rr(x,54,-15,8,4,2);x.fill();x.fillStyle='#ffe9a6';x.beginPath();x.arc(56,-25,2.4,0,7);x.fill();wheel(x,-35,-9,9,'#d9d9d9',1);wheel(x,36,-9,9,'#d9d9d9',1);return}
 if(i===4){x.fillStyle='#1b1b1b';rr(x,-48,-50,96,40,6);x.fill();x.fillStyle='#2c3e50';rr(x,-40,-46,64,14,2);x.fill();x.fillStyle='#1b1b1b';x.fillRect(-20,-46,3,14);x.fillRect(3,-46,3,14);x.fillStyle='#555';x.fillRect(-38,-55,72,3);x.fillRect(-30,-53,2,3);x.fillRect(26,-53,2,3);
  x.fillStyle='#ffb400';x.beginPath();x.arc(44,-22,2.6,0,7);x.fill();x.fillRect(-48,-30,96,2.5);wheel(x,-52,-30,9,'#3a3a3a');wheel(x,-28,-10,11);wheel(x,30,-10,11);return}
 if(i===5){x.fillStyle='#ffb400';poly(x,[-57,-11,-57,-23,-42,-27,-15,-40,14,-40,35,-27,59,-21,59,-11]);x.fillStyle='#111';poly(x,[-11,-37,12,-37,28,-27,-31,-27]);x.fillRect(-57,-14,116,4);x.fillRect(-60,-32,14,3);x.fillRect(-52,-30,3,5);
  x.fillStyle='#fff';x.fillRect(53,-22,5,2);wheel(x,-35,-10,9.5,'#ffb400');wheel(x,37,-10,9.5,'#ffb400');return}
 if(i===6){x.fillStyle='#f2f2f2';rr(x,-104,-74,208,64,9);x.fill();x.fillStyle='#161616';rr(x,-94,-66,172,22,3);x.fill();rr(x,82,-66,18,30,3);x.fill();x.fillStyle='#ffb400';x.fillRect(-104,-38,208,7);
  x.fillStyle='#161616';x.font='italic 900 12px "Bricolage Grotesque",system-ui,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillText('YAXEST TUR',-86,-21);x.fillStyle='#ffd34d';x.fillRect(98,-24,5,5);wheel(x,-68,-10,11);wheel(x,66,-10,11)}}

/* ================= çizim: mekânlar ================= */
function glowAt(x,cx,cy,r,c){var g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}
var BGF=[
function(x,W,H,fy,r){ // 0 sokak köşesi: tuğla duvar, kepenk, sprey desenleri, sokak lambası
 x.fillStyle='#331f19';x.fillRect(0,0,W,fy);var bh=Math.max(8,H*.036),bw=bh*2.6;
 for(var y=0,row=0;y<fy;y+=bh,row++)for(var X=(row%2?-bw/2:0);X<W;X+=bw){var v=r();x.fillStyle=v<.3?'#4a3027':v<.6?'#43291f':'#3b241c';x.fillRect(X+1,y+1,bw-2,bh-2)}
 var kx=W*.6,kw=W*.3,ky=fy-H*.44;x.fillStyle='#5b6068';x.fillRect(kx,ky,kw,fy-ky);x.fillStyle='#4a4e55';for(var y2=ky+4;y2<fy;y2+=6)x.fillRect(kx,y2,kw,2.2);x.fillStyle='#24262b';x.fillRect(kx-5,ky-9,kw+10,10);
 x.lineWidth=Math.max(4,H*.022);x.strokeStyle='#ffb400';x.beginPath();x.moveTo(kx+kw*.08,ky+H*.13);x.bezierCurveTo(kx+kw*.3,ky,kx+kw*.5,ky+H*.26,kx+kw*.88,ky+H*.07);x.stroke();
 x.strokeStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(kx+kw*.3,ky+H*.27,H*.05,0,Math.PI*1.6);x.stroke();x.fillStyle='#ffb400';star(x,kx+kw*.72,ky+H*.25,H*.04);
 x.fillStyle='rgba(255,255,255,.7)';star(x,kx+kw*.52,ky+H*.33,H*.018);
 var wx=W*.06,wy=H*.08,ww=W*.2,wh=H*.2;x.fillStyle='#1b1410';x.fillRect(wx-4,wy-4,ww+8,wh+8);x.fillStyle=lin(x,0,wy,0,wy+wh,['#ffd27a','#d9902f']);x.fillRect(wx,wy,ww,wh);x.fillStyle='#1b1410';x.fillRect(wx+ww/2-1.5,wy,3,wh);x.fillRect(wx,wy+wh/2-1.5,ww,3);
 var lx=W*.95;x.fillStyle='#161616';x.fillRect(lx-2,H*.12,4,fy-H*.12);x.fillRect(lx-14,H*.12,14,3);x.fillStyle='#ffe3a0';rr(x,lx-18,H*.12,9,5,2);x.fill();
 x.globalCompositeOperation='lighter';glowAt(x,lx-13,H*.16,H*.35,'rgba(255,190,90,.35)');x.globalCompositeOperation='source-over';
 x.fillStyle='#5d6066';x.fillRect(0,fy,W,H*.035);x.fillStyle='#2b2d31';x.fillRect(0,fy+H*.035,W,H);x.fillStyle='rgba(255,190,90,.08)';x.beginPath();x.ellipse(W*.78,fy+H*.1,W*.12,H*.02,0,0,7);x.fill()},
function(x,W,H,fy,r){ // 1 metro altgeçidi: fayans, sarı hat bandı, tünel ağzı, floresan
 x.fillStyle='#aeb3ab';x.fillRect(0,0,W,fy);var ts=Math.max(10,H*.05);
 for(var y=0;y<fy;y+=ts)for(var X=0;X<W;X+=ts){var v=r();x.fillStyle=v<.5?'#dfe2dc':v<.85?'#d6dad3':'#e8eae5';x.fillRect(X+1,y+1,ts-2,ts-2)}
 x.fillStyle='#111';x.fillRect(0,H*.36,W,H*.012);x.fillStyle='#ffb400';x.fillRect(0,H*.372,W,H*.05);x.fillStyle='#111';x.fillRect(0,H*.422,W,H*.012);
 x.fillStyle='#0c0c0e';x.beginPath();x.moveTo(W*.02,fy);x.lineTo(W*.02,H*.42);x.arc(W*.14,H*.42,W*.12,Math.PI,0);x.lineTo(W*.26,fy);x.fill();x.fillStyle='rgba(255,255,255,.05)';x.fillRect(W*.04,fy-H*.05,W*.2,H*.012);
 x.fillStyle='#8d938c';x.fillRect(W*.74,0,W*.05,fy);x.fillStyle='#7a8079';x.fillRect(W*.785,0,W*.008,fy);
 x.fillStyle='#163a5c';rr(x,W*.82,H*.12,W*.15,H*.1,3);x.fill();x.fillStyle='#fff';poly(x,[W*.85,H*.17,W*.9,H*.14,W*.9,H*.155,W*.94,H*.155,W*.94,H*.185,W*.9,H*.185,W*.9,H*.2]);
 for(var i=0;i<4;i++){var lx=W*(.12+i*.25);x.fillStyle='#fff';x.fillRect(lx-W*.05,H*.03,W*.1,H*.018);x.globalCompositeOperation='lighter';glowAt(x,lx,H*.04,H*.12,'rgba(220,240,255,.25)');x.globalCompositeOperation='source-over'}
 x.fillStyle='#6a6d70';x.fillRect(0,fy,W,H);x.fillStyle='#ffb400';x.fillRect(0,fy+H*.025,W,H*.014);x.fillStyle='#55585b';x.fillRect(0,fy+H*.05,W,H)},
function(x,W,H,fy,r){ // 2 mahalle parkı: gece gökyüzü, ay, ağaçlar, ampul zinciri, ahşap sahne
 x.fillStyle=lin(x,0,0,0,fy,['#07101f','#13284a','#1f3b5e']);x.fillRect(0,0,W,fy);
 for(var i=0;i<70;i++){x.fillStyle='rgba(255,255,255,'+(r()*.7+.2)+')';x.fillRect(r()*W,r()*fy*.6,1.4,1.4)}
 x.globalCompositeOperation='lighter';glowAt(x,W*.84,H*.14,H*.16,'rgba(240,235,210,.25)');x.globalCompositeOperation='source-over';x.fillStyle='#f3efe2';x.beginPath();x.arc(W*.84,H*.14,H*.055,0,7);x.fill();
 function tree(cx,s){x.fillStyle='#0b1f14';x.fillRect(cx-s*.08,fy-s*.9,s*.16,s*.9);x.fillStyle='#0f2a1b';[[0,-1.1,.5],[-.35,-.85,.38],[.35,-.85,.38],[0,-.7,.42]].forEach(function(c){x.beginPath();x.arc(cx+c[0]*s,fy+c[1]*s,c[2]*s,0,7);x.fill()})}
 tree(W*.08,H*.5);tree(W*.24,H*.38);tree(W*.78,H*.42);tree(W*.95,H*.55);
 x.fillStyle='#10301c';x.fillRect(0,fy,W,H);x.fillStyle='#6b4a2b';x.fillRect(W*.18,fy-H*.025,W*.64,H*.07);x.fillStyle='#5a3d22';for(var p=W*.18;p<W*.82;p+=W*.04)x.fillRect(p,fy-H*.025,1.5,H*.07);
 x.strokeStyle='#222';x.lineWidth=1.2;x.beginPath();x.moveTo(0,H*.2);x.quadraticCurveTo(W*.5,H*.38,W,H*.2);x.stroke();
 for(var b=1;b<16;b++){var t=b/16,bx=W*t,by=(1-t)*(1-t)*H*.2+2*t*(1-t)*H*.38+t*t*H*.2;x.globalCompositeOperation='lighter';glowAt(x,bx,by+3,H*.04,'rgba(255,190,60,.45)');x.globalCompositeOperation='source-over';x.fillStyle='#ffd34d';x.beginPath();x.arc(bx,by+3,2.3,0,7);x.fill()}},
function(x,W,H,fy,r){ // 3 kulüp sahnesi: LED duvar, hoparlör kuleleri, truss
 x.fillStyle='#0b0b10';x.fillRect(0,0,W,H);var lx=W*.18,lw=W*.64,ly=H*.1,lh=H*.5,cs=Math.max(7,H*.03);x.fillStyle='#101018';x.fillRect(lx,ly,lw,lh);
 for(var y=ly;y<ly+lh-cs/2;y+=cs)for(var X=lx;X<lx+lw-cs/2;X+=cs){x.fillStyle=r()<.08?'rgba(255,180,0,.45)':'#191924';x.fillRect(X+1,y+1,cs-2,cs-2)}
 x.fillStyle='#333';x.fillRect(0,H*.03,W,H*.035);x.fillStyle='#222';for(var t=0;t<W;t+=H*.035){poly(x,[t,H*.065,t+H*.0175,H*.03,t+H*.035,H*.065])}
 function sp(cx){x.fillStyle='#141414';x.fillRect(cx-W*.07,fy-H*.5,W*.14,H*.5);for(var k=0;k<3;k++){var cy=fy-H*(.42-k*.15);x.fillStyle='#2a2a2a';x.beginPath();x.arc(cx,cy,W*.045,0,7);x.fill();x.fillStyle='#0b0b0b';x.beginPath();x.arc(cx,cy,W*.02,0,7);x.fill()}}
 sp(W*.07);sp(W*.93);x.fillStyle='#121212';x.fillRect(0,fy,W,H);x.fillStyle='#2a2a2a';x.fillRect(0,fy,W,H*.012);x.fillStyle='rgba(255,180,0,.06)';for(var q=0;q<W;q+=W*.1)x.fillRect(q,fy+H*.06,W*.05,H*.2)},
function(x,W,H,fy,r){ // 4 konser salonu: perdeler, balkon, ahşap sahne, sahne ışıkları
 x.fillStyle='#24160f';x.fillRect(0,0,W,fy);x.fillStyle='#2d1b12';for(var p=0;p<W;p+=W*.06)x.fillRect(p,0,W*.03,fy);
 for(var row=0;row<3;row++){var yy=H*(.32+row*.07);x.fillStyle='#3a2418';x.fillRect(W*.2,yy+H*.03,W*.6,H*.012);for(var s=W*.22;s<W*.78;s+=W*.03){x.fillStyle=r()<.6?'#1a100b':'#4a2f1f';x.beginPath();x.arc(s,yy+H*.018,H*.011,0,7);x.fill()}}
 function cur(x0,x1){for(var c=x0;c<x1;c+=W*.025){x.fillStyle=lin(x,c,0,c+W*.025,0,['#4d0c10','#86181f','#4d0c10']);x.fillRect(c,0,W*.026,fy)}}
 cur(0,W*.17);cur(W*.83,W);x.fillStyle='#6b1418';x.fillRect(0,0,W,H*.08);for(var v=0;v<W;v+=W*.08){x.beginPath();x.arc(v+W*.04,H*.08,W*.04,0,Math.PI);x.fill()}
 x.fillStyle='#d9a441';x.fillRect(0,H*.075,W,H*.008);
 x.fillStyle='#5c3b1f';x.fillRect(0,fy,W,H);x.fillStyle='#4d3118';for(var y=fy;y<H;y+=H*.03)x.fillRect(0,y,W,1.2);x.fillStyle='#2a1a10';x.fillRect(0,fy+H*.08,W,H);
 for(var f=W*.05;f<W;f+=W*.1){x.globalCompositeOperation='lighter';glowAt(x,f,fy+H*.075,H*.06,'rgba(255,200,90,.35)');x.globalCompositeOperation='source-over'}},
function(x,W,H,fy,r){ // 5 açık hava festivali: gün batımı, tepeler, truss, flamalar
 x.fillStyle=lin(x,0,0,0,fy,['#171a44','#3b2f6b','#c8623a','#ffb400']);x.fillRect(0,0,W,fy);
 x.globalCompositeOperation='lighter';glowAt(x,W*.5,fy-H*.1,H*.3,'rgba(255,200,90,.35)');x.globalCompositeOperation='source-over';x.fillStyle='#ffd98a';x.beginPath();x.arc(W*.5,fy-H*.08,H*.09,Math.PI,0);x.fill();
 x.fillStyle='#2a2050';x.beginPath();x.moveTo(0,fy);for(var h=0;h<=W;h+=W/12)x.lineTo(h,fy-H*(.08+.06*Math.sin(h/W*9+1)));x.lineTo(W,fy);x.fill();
 function tower(cx){x.fillStyle='#3a3a3a';x.fillRect(cx-W*.022,H*.08,W*.044,fy-H*.08);x.fillStyle='#262626';for(var y=H*.1;y<fy;y+=H*.05)poly(x,[cx-W*.022,y,cx+W*.022,y+H*.025,cx-W*.022,y+H*.05,cx-W*.016,y+H*.025])}
 tower(W*.06);tower(W*.94);x.fillStyle='#3a3a3a';x.fillRect(W*.04,H*.07,W*.92,H*.045);x.fillStyle='#262626';for(var t=W*.04;t<W*.96;t+=H*.045)poly(x,[t,H*.115,t+H*.0225,H*.07,t+H*.045,H*.115]);
 x.fillStyle='#111';x.fillRect(W*.13,H*.12,W*.06,H*.3);x.fillRect(W*.81,H*.12,W*.06,H*.3);
 var fl=['#ffb400','#ffffff','#111111'];for(var k=0;k<12;k++){var fx=W*(.2+k*.055);x.fillStyle=fl[k%3];poly(x,[fx,H*.12,fx+W*.04,H*.12,fx+W*.02,H*.17])}
 x.fillStyle='#151515';x.fillRect(0,fy,W,H);x.fillStyle='#262626';x.fillRect(0,fy,W,H*.012)},
function(x,W,H,fy,r){ // 6 arena: basamaklı tribün, dev ekranlar, ışık rampası
 x.fillStyle='#07080d';x.fillRect(0,0,W,H);
 for(var b=0;b<3;b++){var y0=H*(.2+b*.13);x.fillStyle=['#10131d','#141826','#181d2e'][b];x.fillRect(0,y0,W,H*.13);for(var i=0;i<W*.6;i++){x.fillStyle=r()<.06?'rgba(255,180,0,.8)':r()<.5?'#2a3040':'#3a4256';x.fillRect(r()*W,y0+r()*H*.12,2,2)}}
 function scr(x0){x.fillStyle='#0b0b0b';x.fillRect(x0-3,H*.08,W*.2+6,H*.22+6);x.fillStyle=lin(x,0,H*.09,0,H*.32,['#173a6b','#0a1a33']);x.fillRect(x0,H*.095,W*.2,H*.21)}
 scr(W*.03);scr(W*.77);x.fillStyle='#1f1f1f';x.fillRect(0,H*.02,W,H*.03);for(var l=W*.05;l<W;l+=W*.09){x.fillStyle='#333';x.beginPath();x.arc(l,H*.06,H*.015,0,7);x.fill()}
 x.fillStyle=lin(x,0,fy,0,H,['#1a1a1a','#0a0a0a']);x.fillRect(0,fy,W,H);x.fillStyle='#ffb400';x.fillRect(0,fy+H*.03,W,H*.006)},
function(x,W,H,fy,r){ // 7 stadyum: gece, projektör kuleleri, dev tribün, kemer sahne
 x.fillStyle=lin(x,0,0,0,fy,['#020512','#0a1430','#14234a']);x.fillRect(0,0,W,H);for(var i=0;i<40;i++){x.fillStyle='rgba(255,255,255,'+(r()*.6+.2)+')';x.fillRect(r()*W,r()*H*.2,1.3,1.3)}
 x.fillStyle='#101627';x.beginPath();x.moveTo(0,H*.62);x.lineTo(0,H*.3);x.quadraticCurveTo(W*.5,H*.18,W,H*.3);x.lineTo(W,H*.62);x.fill();
 for(var k=0;k<W*1.6;k++){var px=r()*W,py=H*.3+r()*H*.3;if(py<H*.3-(.12*H)*(1-Math.pow((px/W-.5)*2,2))+H*.012)continue;x.fillStyle=r()<.05?'rgba(255,220,120,.9)':r()<.5?'#26304a':'#334063';x.fillRect(px,py,1.8,1.8)}
 function fl(cx){x.fillStyle='#2a2a2a';x.fillRect(cx-2,H*.06,4,H*.5);x.fillStyle='#1a1a1a';x.fillRect(cx-W*.05,H*.03,W*.1,H*.06);x.fillStyle='#fff';for(var a=0;a<4;a++)for(var c=0;c<2;c++)x.fillRect(cx-W*.045+a*W*.024,H*.035+c*H*.027,W*.018,H*.02);x.globalCompositeOperation='lighter';glowAt(x,cx,H*.06,H*.3,'rgba(220,235,255,.3)');x.globalCompositeOperation='source-over'}
 fl(W*.07);fl(W*.93);x.strokeStyle='#2b2b2b';x.lineWidth=H*.03;x.beginPath();x.arc(W*.5,fy,W*.33,Math.PI,0);x.stroke();x.strokeStyle='rgba(255,180,0,.8)';x.lineWidth=2;x.beginPath();x.arc(W*.5,fy,W*.33-H*.02,Math.PI,0);x.stroke();
 x.fillStyle='#121212';x.fillRect(0,fy,W,H);x.fillStyle='#ffb400';x.fillRect(0,fy+H*.03,W,H*.006)}];

/* ================= simgeler (liste için, bir kez çizilip önbelleğe alınır) ================= */
var ICO={};
function ico(key,fn){if(ICO[key])return ICO[key];var c=mk(56,56,fn,2);try{ICO[key]=c.toDataURL()}catch(e){ICO[key]=''}return ICO[key]}
function eqWith(sl,i){var o={sapka:0,ust:0,taki:0,gozluk:0,ayak:0,ten:S.ten};if(sl)o[sl]=i;return o}
function warIco(sl,i){return ico('w'+sl+i+'-'+S.ten,function(x){var z={sapka:[2.1,-96],gozluk:[2.6,-93],ust:[1.15,-62],taki:[1.9,-72],ayak:[3,-6]}[sl];x.translate(28,30);x.scale(z[0],z[0]);x.translate(0,-z[1]);rapper(x,eqWith(sl,i),0,0,0,1)})}
function avIco(){var o={sapka:S.we.sapka,ust:S.we.ust,taki:S.we.taki,gozluk:S.we.gozluk,ayak:S.we.ayak,ten:S.ten};return ico('a'+JSON.stringify(o),function(x){x.translate(28,30);x.scale(1.5,1.5);x.translate(0,82);rapper(x,o,.6,0,0)})}
function carIco(i){return ico('c'+i,function(x){var s=46/CARL[i];x.translate(28,40);x.scale(s,s);car(x,i)})}
function venIco(i){return ico('v'+i,function(x){var c=mk(96,96,function(y){BGF[i](y,96,96,96*.78,rng(i*97+11))},1);x.drawImage(c,0,0,56,56)})}
var CI=[
 function(x){x.fillStyle='#1d1d1d';rr(x,8,10,40,36,4);x.fill();for(var i=0;i<16;i++){x.fillStyle=[1,6,9,15].indexOf(i)>=0?'#ffb400':i===4?'#fff':'#3a3a3a';x.fillRect(12+(i%4)*8.5,14+Math.floor(i/4)*7.5,6.5,5.5)}},
 function(x){x.fillStyle='#1d1d1d';rr(x,6,12,44,34,4);x.fill();x.fillStyle='#0a0a0a';x.beginPath();x.arc(24,29,13,0,7);x.fill();x.strokeStyle='#2c2c2c';x.lineWidth=1;for(var r=6;r<13;r+=2.4){x.beginPath();x.arc(24,29,r,0,7);x.stroke()}x.fillStyle='#ffb400';x.beginPath();x.arc(24,29,4,0,7);x.fill();x.strokeStyle='#e8e8e8';x.lineWidth=2;x.beginPath();x.moveTo(44,16);x.lineTo(42,32);x.lineTo(34,36);x.stroke()},
 function(x){x.save();x.translate(18,50);x.scale(.42,.42);rapper(x,{sapka:1,ust:1,taki:0,gozluk:0,ayak:0,ten:1},.9,1,0,1);x.restore();x.save();x.translate(38,50);x.scale(.42,.42);rapper(x,{sapka:0,ust:4,taki:0,gozluk:1,ayak:1,ten:3},1,.2,0,1);x.restore()},
 function(x){x.fillStyle='#ffb400';rr(x,14,18,16,32,4);x.fill();x.fillStyle='#111';rr(x,16,10,12,9,3);x.fill();x.fillStyle='#e8e8e8';x.fillRect(19,7,6,4);x.fillStyle='#111';x.fillRect(14,30,16,4);for(var i=0;i<14;i++){x.fillStyle='rgba(255,255,255,'+(.3+(i%3)*.2)+')';x.beginPath();x.arc(32+(i*7%16),6+(i*5%14),1.2+(i%3)*.6,0,7);x.fill()}},
 function(x){x.fillStyle='#1d1d1d';rr(x,6,12,44,34,4);x.fill();for(var i=0;i<4;i++){x.fillStyle='#0a0a0a';x.fillRect(12+i*10,18,3,22);x.fillStyle='#ffb400';x.fillRect(9.5+i*10,18+[12,4,16,8][i],8,4)}},
 function(x){x.fillStyle='#111';rr(x,16,6,24,44,5);x.fill();x.fillStyle=lin(x,0,10,0,44,['#ffb400','#e08a00']);rr(x,18.5,10,19,34,2);x.fill();x.fillStyle='#fff';x.fillRect(21,15,13,2);x.fillRect(21,20,9,2);x.fillRect(21,25,11,2);x.fillStyle='#fff';x.beginPath();x.arc(40,12,6,0,7);x.fill();x.fillStyle='#111';x.fillRect(39,8,2,5);x.fillRect(39,14,2,2)},
 function(x){x.fillStyle='#222';rr(x,8,22,32,22,3);x.fill();x.beginPath();x.arc(16,16,7,0,7);x.arc(31,16,7,0,7);x.fill();x.fillStyle='#555';x.beginPath();x.arc(16,16,3,0,7);x.arc(31,16,3,0,7);x.fill();x.fillStyle='#333';poly(x,[40,28,50,22,50,44,40,38]);x.fillStyle='#ffb400';x.beginPath();x.arc(14,28,2.2,0,7);x.fill()},
 function(x){x.fillStyle='#d9d9d9';poly(x,[28,10,36,50,31,50,28,30,25,50,20,50]);x.fillStyle='#ffb400';x.beginPath();x.arc(28,10,3,0,7);x.fill();x.strokeStyle='#ffb400';x.lineWidth=2.4;for(var k=1;k<4;k++){x.globalAlpha=1-k*.22;x.beginPath();x.arc(28,10,k*6,-.9,.9);x.stroke();x.beginPath();x.arc(28,10,k*6,Math.PI-.9,Math.PI+.9);x.stroke()}x.globalAlpha=1},
 function(x){x.fillStyle='#1d1d1d';rr(x,6,6,44,44,3);x.fill();x.fillStyle=lin(x,10,10,46,46,['#ffe08a','#e0a91c','#9a6a0c']);x.beginPath();x.arc(28,28,17,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(var r=8;r<17;r+=2.5){x.beginPath();x.arc(28,28,r,0,7);x.stroke()}x.fillStyle='#111';x.beginPath();x.arc(28,28,5,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(28,28,1.6,0,7);x.fill()},
 function(x){x.fillStyle='#163a5c';x.beginPath();x.arc(28,30,18,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.ellipse(22,24,7,5,.4,0,7);x.ellipse(34,36,6,8,-.3,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=1.6;x.setLineDash([3,3]);x.beginPath();x.arc(28,30,24,Math.PI*1.1,Math.PI*1.8);x.stroke();x.setLineDash([]);x.fillStyle='#fff';x.save();x.translate(46,14);x.rotate(.7);poly(x,[0,-5,1.5,0,6,2,1.5,2.5,1,6,-1,6,-1.5,2.5,-6,2,-1.5,0]);x.restore()}];
function crewIco(i){return ico('k'+i,CI[i])}
function songIco(h){return ico('s'+h,function(x){x.fillStyle=h?lin(x,10,10,46,46,['#ffe08a','#e0a91c']):'#0d0d0d';x.beginPath();x.arc(28,28,22,0,7);x.fill();x.strokeStyle=h?'rgba(0,0,0,.2)':'#262626';x.lineWidth=1;for(var r=9;r<22;r+=3){x.beginPath();x.arc(28,28,r,0,7);x.stroke()}x.fillStyle=h?'#111':'#ffb400';x.beginPath();x.arc(28,28,7,0,7);x.fill();x.fillStyle=h?'#ffb400':'#111';x.beginPath();x.arc(28,28,1.8,0,7);x.fill()})}
function upIco(t){return ico('u'+t,function(x){x.fillStyle='#ffb400';if(t==='tap'){x.save();x.translate(28,52);x.scale(.5,.5);x.translate(-6,0);x.fillStyle='#ffb400';x.save();x.translate(10,-62);x.rotate(-.55);x.fillStyle='#111';rr(x,-5,-26,10,28,4);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(0,-32,10,0,7);x.fill();x.restore();x.restore()}
 else if(t==='off'){x.beginPath();x.arc(28,28,18,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(33,23,15,0,7);x.fill()}
 else if(t==='ev'){x.fillStyle='#ffb400';star(x,28,28,20)}
 else if(t==='jb'){x.beginPath();x.arc(28,28,19,0,7);x.fill();x.fillStyle='#111';poly(x,[31,9,18,31,27,31,24,47,38,24,29,24])}
 else{poly(x,[28,6,46,30,35,30,35,50,21,50,21,30,10,30])}})}

/* ================= sahne ================= */
var cv,x,W=360,H=260,dpr=1,BGC={},CROWD=[],CARC={},t0=performance.now(),tAnim=0,pops=[],conf=[],gold=null,goldT=35+Math.random()*40,armT=0,arm2T=0,flow=0,fsEnd=0,combo=0,lastWall=Date.now(),lastTap=0,beatSeen=-1,fw=[];
function now(){return performance.now()}
function beatPos(){return(now()-t0)/1000/BEAT}
function phase(){var b=beatPos();return b-Math.floor(b)}
function sizeCv(){dpr=Math.min(window.devicePixelRatio||1,2);var r=cv.getBoundingClientRect();W=Math.max(200,r.width||360);H=Math.max(160,r.height||260);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);BGC={};CARC={};buildCrowd()}
function bgFor(i){var k=i+'|'+W+'|'+H;if(BGC[k])return BGC[k];BGC={};return BGC[k]=mk(W,H,function(y){BGF[i](y,W,H,H*.78,rng(i*97+11))},dpr)}
function buildCrowd(){CROWD=[];for(var r=0;r<3;r++){var s=1+r*.22,hr=H*.13*s,R=rng(500+r*31),ppl=[];
  CROWD.push(mk(W,hr*1.5,function(y){var sp=H*.075*s;for(var px=-sp*(r%2?.5:0);px<W+sp;px+=sp*(.85+R()*.3)){var hx=px+R()*sp*.3,hy=hr*.42+R()*hr*.12,hrr=H*.028*s,c=['#0b0b0b','#141414','#1b1712','#101318'][Math.floor(R()*4)];y.fillStyle=c;
    rr(y,hx-hrr*1.9,hy+hrr*.8,hrr*3.8,hr*1.2,hrr*1.2);y.fill();y.beginPath();y.arc(hx,hy,hrr,0,7);y.fill();if(R()<.22){y.strokeStyle=c;y.lineWidth=hrr*.7;y.beginPath();y.moveTo(hx+hrr*1.3,hy+hrr*1.3);y.lineTo(hx+hrr*1.9,hy-hrr*1.8);y.stroke();ppl.push([hx+hrr*1.9,hy-hrr*1.8])}
    y.fillStyle='rgba(255,190,80,.12)';y.beginPath();y.arc(hx,hy-hrr*.2,hrr*.85,Math.PI*1.1,Math.PI*1.9);y.fill()}},dpr));CROWD[r].ph=ppl}}
function carSprite(i){var L=CARL[i],ck=Math.min(W*.28,H*.6)/Math.max(110,L)*(i<2?1.25:1),k=i+'';if(CARC[k])return CARC[k];
 var c=mk(L*ck+12,62*ck+8,function(y){y.translate(L*ck/2+6,62*ck+4);y.scale(ck,ck);y.fillStyle='rgba(0,0,0,.35)';y.beginPath();y.ellipse(0,0,L*.55,4,0,0,7);y.fill();car(y,i)},dpr);return CARC[k]=c}
function crowdFrac(){return Math.max(.08,Math.min(1,.08+Math.log10(1+S.fans)/8))}
function pop(px,py,s,c){if(pops.length>24)pops.shift();pops.push({x:px,y:py,t:0,s:s,c:c})}
function confetti(n,px,py){for(var i=0;i<n&&conf.length<120;i++)conf.push({x:px==null?Math.random()*W:px,y:py==null?-10:py,vx:(Math.random()-.5)*160,vy:py==null?40+Math.random()*80:-120-Math.random()*160,r:Math.random()*6,c:['#ffb400','#ffffff','#ffd34d'][i%3],l:2.2})}
function rapperAt(){return[W*.5,H*.78]}
function kRap(){return Math.min(H*.0056,W*.0075)}
function fsOn(){return Date.now()<fsEnd}
function scene(dt){var tw=now()/1000,b=beatPos(),ph=b-Math.floor(b),bi=Math.floor(b),fy=H*.78,k=kRap(),vi=S.v;
 x.setTransform(dpr,0,0,dpr,0,0);x.drawImage(bgFor(vi),0,0,W,H);
 var pulse=Math.pow(1-ph,3),fsx=fsOn();
 // dinamik ışıklar
 if(vi>=3||fsx){x.globalCompositeOperation='lighter';for(var i=0;i<3;i++){var ox=W*(.2+i*.3),a=Math.sin(tw*.7+i*2)*.5+(i-1)*.25,len=H*1.1;x.fillStyle='rgba(255,'+(i===1?'255,255':'190,60')+','+(.07+.05*pulse)+')';x.beginPath();x.moveTo(ox,0);x.lineTo(ox+Math.sin(a-.12)*len,Math.cos(a-.12)*len);x.lineTo(ox+Math.sin(a+.12)*len,Math.cos(a+.12)*len);x.fill()}x.globalCompositeOperation='source-over'}
 if(vi===3){var cs=Math.max(7,H*.03),cols=Math.floor(W*.64/cs),rows=Math.floor(H*.5/cs);x.fillStyle='rgba(255,180,0,'+(.35*pulse+.1)+')';for(var c=0;c<cols;c++){var hh=Math.floor(rows*(.25+.6*Math.abs(Math.sin(c*.7+bi*.9))));x.fillRect(W*.18+c*cs+1,H*.1+(rows-hh)*cs+1,cs-2,hh*cs-2)}}
 if(vi===6){x.fillStyle='rgba(255,180,0,'+(.2*pulse)+')';x.fillRect(W*.03,H*.095,W*.2,H*.21);x.fillRect(W*.77,H*.095,W*.2,H*.21)}
 // zemindeki ritim halkası
 var rx=W*.5;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(rx,fy,k*26,k*5,0,0,7);x.fill();
 x.strokeStyle='rgba(255,180,0,'+(.85*pulse)+')';x.lineWidth=2.5;x.beginPath();x.ellipse(rx,fy,k*(22+20*(1-pulse)),k*(4.5+4*(1-pulse)),0,0,7);x.stroke();
 // ekip sahnede: DJ masası, dansçılar, kamera
 if(S.n[1]>0)dj(x,W*.84,fy-H*.04,k*.8,tw,pulse);
 if(S.n[2]>0){var bob=Math.abs(Math.sin(b*Math.PI))*3*k;[[W*.27,{sapka:1,ust:1,taki:0,gozluk:0,ayak:0,ten:2}],[W*.71,{sapka:0,ust:4,taki:0,gozluk:1,ayak:1,ten:0}]].forEach(function(d,j){x.save();x.translate(d[0],fy-H*.02-bob);x.scale(k*.72,k*.72);rapper(x,d[1],.5+.5*Math.sin(b*Math.PI+j*2),.5+.5*Math.sin(b*Math.PI*.5+j),tw,1);x.restore()})}
 // rapçi
 var jump=fsx?Math.abs(Math.sin(b*Math.PI))*7*k:pulse*1.6*k;
 x.save();x.translate(rx,fy-jump);x.scale(k,k);var o={sapka:S.we.sapka,ust:S.we.ust,taki:S.we.taki,gozluk:S.we.gozluk,ayak:S.we.ayak,ten:S.ten};rapper(x,o,Math.min(1,armT),Math.min(1,arm2T+(fsx?.6+.4*Math.sin(b*Math.PI):0)),tw);x.restore();
 if(S.n[6]>0)camera(x,W*.92,fy+H*.02,k,tw);
 // araba
 if(S.cs>=0){var cs2=carSprite(S.cs);x.drawImage(cs2,W*.17-cs2.width/dpr/2,fy+H*.035-cs2.height/dpr+4,cs2.width/dpr,cs2.height/dpr)}
 // kalabalık
 var fr=crowdFrac(),ys=[H*.8,H*.86,H*.93];
 for(var r=0;r<3;r++){if(fr<[.42,.2,0][r])continue;var cv2=CROWD[r];if(!cv2)continue;var wv=W*Math.min(1,fr*(1.25-r*.12)),bob2=Math.sin(b*Math.PI*2+r)*(S.fans>0?2:0);
  x.save();x.beginPath();x.rect((W-wv)/2,0,wv,H);x.clip();x.drawImage(cv2,0,ys[r]-cv2.H*.3+Math.max(0,bob2),W,cv2.H);
  if(vi>=2)for(var p=0;p<cv2.ph.length;p++){var q=cv2.ph[p];if(q[0]<(W-wv)/2||q[0]>(W+wv)/2)continue;var tl=.5+.5*Math.sin(tw*3+p*1.7);x.fillStyle='rgba(255,236,170,'+(.5+.5*tl)+')';x.fillRect(q[0]-1.5,ys[r]-cv2.H*.3+q[1]-3,3,4.5)}
  x.restore()}
 // havai fişek (stadyum ve freestyle)
 if((vi===7||fsx)&&bi!==beatSeen&&bi%4===0){fw.push({x:W*(.15+Math.random()*.7),y:H*(.08+Math.random()*.22),t:0})}
 beatSeen=bi;fw=fw.filter(function(f){f.t+=dt;return f.t<1.2});fw.forEach(function(f){var R=f.t*H*.16,al=1-f.t/1.2;for(var a=0;a<14;a++){var an=a/14*Math.PI*2;x.fillStyle=a%2?'rgba(255,180,0,'+al+')':'rgba(255,255,255,'+al+')';x.fillRect(f.x+Math.cos(an)*R-1.5,f.y+Math.sin(an)*R+f.t*f.t*20-1.5,3,3)}});
 // sürpriz davet: altın mikrofon
 if(gold){var gy=gold.yy;x.save();x.globalCompositeOperation='lighter';glowAt(x,gold.x,gy,34,'rgba(255,200,60,'+(.45+.25*Math.sin(tw*8))+')');x.restore();x.save();x.translate(gold.x,gy);x.rotate(Math.sin(tw*4)*.25);x.fillStyle='#b98400';rr(x,-4,-2,8,22,3);x.fill();x.fillStyle='#ffcc33';x.beginPath();x.arc(0,-8,10,0,7);x.fill();x.fillStyle='#e0a000';x.fillRect(-8,-10,16,2);x.fillRect(-8,-6,16,2);x.restore()}
 // konfeti
 conf=conf.filter(function(c){c.l-=dt;c.vy+=200*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=dt*6;return c.l>0&&c.y<H+20});conf.forEach(function(c){x.fillStyle=c.c;x.save();x.translate(c.x,c.y);x.rotate(c.r);x.fillRect(-3,-1.5,6,3);x.restore()});
 // alt şerit: akış çubuğu, ölçü noktaları, mekân adı
 var bw=Math.min(W*.42,220),bx=W-bw-10,by=H-16;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(bx-4,by-14,bw+8,24);x.fillStyle='#2a2a2a';x.fillRect(bx,by,bw,6);x.fillStyle=fsx?'#ffffff':'#ffb400';x.fillRect(bx,by,bw*Math.min(1,flow/100),6);
 x.font='900 10px "Bricolage Grotesque",system-ui,sans-serif';x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#fff';x.fillText(fsx?T('FREESTYLE ×3'):T('AKIŞ'),bx,by-3);
 for(var d=0;d<4;d++){x.fillStyle=d===bi%4?'#ffb400':'rgba(255,255,255,.3)';x.fillRect(bx+bw-44+d*12,by-11,8,8)}
 x.font='italic 900 '+Math.round(Math.max(11,H*.042))+'px "Bricolage Grotesque",system-ui,sans-serif';var vn=T(VEN[vi].n).toLocaleUpperCase('tr');x.textAlign='left';x.fillStyle='rgba(0,0,0,.6)';x.fillText(vn,11,H-9);x.fillStyle='#ffb400';x.fillText(vn,10,H-10);
 x.font='800 '+Math.round(Math.max(10,H*.034))+'px "Bricolage Grotesque",system-ui,sans-serif';x.fillStyle='#fff';x.fillText(S.ad,10,H-10-Math.max(13,H*.05));
 // kayıt göstergesi
 if(S.rec){var left=(S.rec.e-Date.now())/1000,done=left<=0,tx=done?T('ŞARKI HAZIR'):T('KAYIT')+' '+Math.ceil(left)+' '+T('sn');x.font='900 11px "Bricolage Grotesque",system-ui,sans-serif';var tw2=x.measureText(tx).width+26;x.fillStyle='rgba(0,0,0,.6)';x.fillRect(W-tw2-8,8,tw2,22);x.fillStyle=done||Math.floor(tw*2)%2?'#ffb400':'#6b4b00';x.beginPath();x.arc(W-tw2+3,19,4,0,7);x.fill();x.fillStyle='#fff';x.textAlign='left';x.fillText(tx,W-tw2+12,23);
  if(!done){var p=1-left/((S.rec.e-S.rec.s)/1000);x.fillStyle='#ffb400';x.fillRect(W-tw2-8,30,tw2*Math.max(0,Math.min(1,p)),2.5)}}
 // ipucu
 if(S.taps<12&&!window.YMENU){x.textAlign='center';x.font='900 '+Math.round(Math.max(13,H*.05))+'px "Bricolage Grotesque",system-ui,sans-serif';x.fillStyle='rgba(0,0,0,.55)';var hy=H*.3+pulse*4;x.fillText(T('Ritme dokun!'),W*.5+1,hy+1);x.fillStyle='#ffb400';x.fillText(T('Ritme dokun!'),W*.5,hy)}
 // yazılar
 pops=pops.filter(function(p){p.t+=dt;return p.t<1});pops.forEach(function(p){var al=Math.max(0,1-p.t);x.globalAlpha=al;x.textAlign='center';x.font='900 '+(p.c?17:15)+'px "Bricolage Grotesque",system-ui,sans-serif';x.fillStyle='rgba(0,0,0,.7)';x.fillText(p.s,p.x+1,p.y-p.t*42+2);x.fillStyle=p.c?'#ffb400':'#fff';x.fillText(p.s,p.x,p.y-p.t*42)});x.globalAlpha=1}
function dj(x,cx,fy,k,tw,pulse){x.save();x.translate(cx,fy);x.scale(k,k);
 x.save();x.translate(0,-10);x.scale(.62,.62);rapper(x,{sapka:4,ust:2,taki:0,gozluk:0,ayak:0,ten:2},.2,.4+.4*pulse,tw,1);x.restore();
 x.fillStyle='#161616';rr(x,-30,-44,60,44,3);x.fill();x.fillStyle='#232323';x.fillRect(-30,-44,60,6);x.fillStyle='#0a0a0a';x.beginPath();x.ellipse(-14,-44,10,2.6,0,0,7);x.ellipse(14,-44,10,2.6,0,0,7);x.fill();
 x.fillStyle='#ffb400';x.fillRect(-26,-30,52,3);x.fillStyle='rgba(255,180,0,'+(.3+.6*pulse)+')';for(var i=0;i<6;i++)x.fillRect(-22+i*8,-20,5,10*(.3+.7*Math.abs(Math.sin(tw*4+i))));x.restore()}
function camera(x,cx,fy,k,tw){x.save();x.translate(cx,fy);x.scale(k,k);x.strokeStyle='#333';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-34);x.lineTo(-10,0);x.moveTo(0,-34);x.lineTo(10,0);x.moveTo(0,-34);x.lineTo(0,0);x.stroke();
 x.fillStyle='#222';rr(x,-12,-50,22,15,3);x.fill();x.fillStyle='#444';x.beginPath();x.arc(-14,-43,5,0,7);x.fill();x.fillStyle=Math.floor(tw*2)%2?'#ffb400':'#553c00';x.beginPath();x.arc(6,-47,1.8,0,7);x.fill();x.restore()}

/* ================= eylemler ================= */
var mode=1,tab='ekip';
function tap(px,py){if(window.YMENU)return;audio();var ph=phase(),d=Math.min(ph,1-ph)*BEAT,perf=d<.11,fs=fsOn(),mult=(perf?2:1)*(fs?3:1),v=tapVal()*mult,f=fpt()*mult;
 earn(v);addFans(f);S.taps++;qp('tap',1);lastTap=Date.now();
 if(perf){combo++;if(!fs)flow=Math.min(100,flow+12)}else{combo=0;if(!fs)flow=Math.min(100,flow+4)}
 if(!fs&&flow>=100){fsEnd=Date.now()+8000;S.fs++;sfx('win');toast(T('FREESTYLE! 8 saniye boyunca her şey ×3'));confetti(40,W*.5,H*.4)}
 if(S.rec&&perf&&S.rec.e>Date.now())S.rec.qb=Math.min(20,S.rec.qb+.5);
 drum(perf?'kick':'snare');if(!perf)drum('hat');armT=1;if(perf)arm2T=1;
 pop(px,py,'+'+fmt(v),perf);if(perf){var ra=rapperAt();pop(ra[0],ra[1]-kRap()*118,combo>2?T('TAM RİTİM!')+' ×'+combo:T('TAM RİTİM!'),1)}}
function buyCrew(i){var u=CREW[i],o=S.n[i],k,cost;if(mode==='max'){var r=maxBuy(u.c,o,S.m);k=r.k;cost=r.cost;if(!k)return}else{k=mode;cost=costOf(u.c,o,k);if(S.m<cost)return}
 S.m-=cost;S.n[i]+=k;qp('buy',k);sfx('pop')}
function buyUp(i){var u=UPG[i],cost=u[1]*CREW[0].c;if(S.u[i]||S.m<cost)return;S.m-=cost;S.u[i]=1;sfx('good');toast(T(u[0]))}
function claimQ(i){var q=S.q[i];if(!q||q.p<q.g)return;var j=jeton(q.j,'quest');S.m+=q.m;S.q[i]=genQ();S.qd++;sfx('win');toast('+'+fmt(q.m)+' '+CUR+(j?' · +'+j+' '+T('jeton'):''))}
function startRec(){if(S.rec)return;var c=songCost();if(S.m<c){toast(F('Yetersiz para: {0} gerekli',fmt(c)+' '+CUR));return}
 S.m-=c;var d=songDur();S.rec={s:Date.now(),e:Date.now()+d*1000,th:S.th,qb:0,c:c};sfx('good');toast(F('Kayıt başladı: {0}. Ritimde dokun, kalite artar.',fmtT(d)))}
function songName(th){var t=TH[th];return T(t.a[Math.floor(Math.random()*t.a.length)])+' '+T(t.b[Math.floor(Math.random()*t.b.length)])}
function release(){var r=S.rec;if(!r||r.e>Date.now())return;var th=TH[r.th],q=Math.round(Math.max(1,Math.min(100,35+Math.random()*45+th.q+r.qb+Math.min(12,Math.log2(1+S.n[4])*2)))),h=q>=90?1:0,hm=h?3:1;
 var f=VEN[S.vb].fa*q/60*th.f*hm,m=Math.max(.4,crewRaw())*.12*q/100*th.m*hm,burst=f*60*styleM(),s={n:songName(r.th),th:r.th,q:q,h:h,m:m,f:f,t:Date.now()};
 S.songs.unshift(s);while(S.songs.length>SONGMAX){var o=S.songs.pop();S.catM+=o.m;S.catF+=o.f}
 S.rec=null;S.sc++;if(h)S.hits++;addFans(burst);qp('song',1);sfx(h?'win':'gem');if(h)confetti(70);
 var hook=th.h[Math.floor(Math.random()*th.h.length)];
 modal('<h2>'+esc(h?T('HİT ŞARKI!'):T('Şarkı yayında!'))+'</h2><img alt="" src="'+songIco(h)+'" width="72" height="72" style="margin:0 auto"><p><b style="color:#fff;font-size:1.1rem">'+esc(s.n)+'</b><br>'+esc(T(th.n))+' · '+esc(F('Kalite {0}',q))+'</p><p class="hook">“'+esc(T(hook))+'”</p><p>+'+fmt(burst)+' '+esc(T('hayran'))+' · +'+fmt(m*glob())+' '+CUR+'/'+esc(T('sn'))+'</p>',T('Harika!'))}
function buyVen(i){var v=VEN[i];if(i<=S.vb){S.v=i;sfx('pop');return}if(i!==S.vb+1||S.fans<v.f||S.m<v.c)return;S.m-=v.c;S.vb=i;S.v=i;sfx('win');confetti(50);toast(F('Yeni sahne: {0}',T(v.n)))}
function warAct(sl,i){var it=WAR[sl][i];if(i===0||S.wo[sl+i]){S.we[sl]=i;sfx('pop');ICO={};return}if(S.m<it.c)return;S.m-=it.c;S.wo[sl+i]=1;S.we[sl]=i;sfx('good');toast(F('{0} senin! Tarz +{1}',T(it.n),it.p))}
function carAct(i){if(S.co[i]){S.cs=S.cs===i?-1:i;sfx('pop');return}var c=CARS[i];if(S.m<c.c)return;S.m-=c.c;S.co[i]=1;S.cs=i;sfx('win');toast(F('{0} garajında! Gelir +%{1}',T(c.n),Math.round(c.b*100)))}
function jbBuy(){try{if(window.YX&&YX.spend(12)){S.jb=Math.max(S.jb,Date.now())+300000;sfx('good');toast(T('Gelir ×2 · 5 dakika'))}else toast(F('Yetersiz jeton: {0} gerekli',12))}catch(e){}}
function prestige(){var g=ppGain();if(g<1)return;modal('<h2>'+esc(T('Yeni Dönem'))+'</h2><p>'+esc(T('Para, ekip, yükseltmeler, mekânlar, hayranlar ve şarkılar sıfırlanır. ★ şöhret, kıyafetler, arabalar ve başarımlar kalır.'))+'</p><p style="color:#ffb400;font-weight:900">+'+g+' ★</p>',T('Yeni döneme başla'),function(){
 S.pp+=g;S.pr++;var k=S;S=def();['pp','pr','ach','taps','ev','all','q','qd','wo','we','ten','ad','co','cs','fs','sc','hits','mig','th','boost','jb'].forEach(function(f){S[f]=k[f]});
 var j=jeton(Math.min(5+Math.round(8*Math.log10(g+1)),100),'prestige');save();sfx('win');confetti(80);toast('+'+g+' ★'+(j?' · +'+j+' '+T('jeton'):''));render(1)},T('Vazgeç'))}
function checkAch(){if(!gest)return;ACH.forEach(function(a){if(S.ach[a[0]])return;var m=a[3],v=m==='tot'?S.all:m==='taps'?S.taps:m==='bld'?bldCount():m==='pr'?S.pr:m==='ev'?S.ev:m==='song'?S.sc:m==='hit'?S.hits:m==='fans'?S.fans:m==='ven'?S.vb+1:m==='war'?warCount():m==='car'?carCount():S.fs;
 if(v>=a[2]){S.ach[a[0]]=1;var j=jeton(a[4],'ach');sfx('gem');toast(T(a[1]).replace('{0}',fmt(a[2]))+(j?' · +'+j+' '+T('jeton'):''))}})}

/* ================= arayüz ================= */
function toast(m){var t=$('ttoast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.to);toast.to=setTimeout(function(){t.classList.remove('on')},2600)}
function modal(html,ok,cb,no){var w=document.createElement('div');w.className='rmod';w.setAttribute('role','dialog');w.innerHTML='<div class="bx">'+html+'<button class="tbuy rxbig" type="button" data-ok="1">'+esc(ok)+'</button>'+(no?'<button class="rno" type="button">'+esc(no)+'</button>':'')+'</div>';
 document.body.appendChild(w);w.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;w.remove();if(b.dataset.ok&&cb)cb()});var f=w.querySelector('button');if(f)f.focus()}
var TABS=[['ekip','Ekip'],['gel','Geliştir'],['sarki','Şarkı'],['mekan','Mekân'],['tarz','Tarz'],['garaj','Garaj'],['gorev','Görev'],['sohret','Şöhret']];
function model(){var R=[],m=S.m;
 if(tab==='ekip'){R.push({k:'seg',id:'mode',it:[['1','×1'],['10','×10'],['100','×100'],['max',T('Maks')]].map(function(a){return{a:'mode:'+a[0],t:a[1],on:String(mode)===a[0]}})});
  var lockShown=false;for(var i=0;i<NC;i++){var u=CREW[i],o=S.n[i],show=i===0||S.n[i-1]>0||o>0||m>=costOf(CREW[i-1].c,S.n[i-1],1)*.5;
   if(!show){if(lockShown)break;lockShown=true;R.push({k:'row',id:'c'+i,ic:'',t:'???',s:T('Önceki ekip üyesini al'),b:'',d:1,c:'lk'});continue}
   var kk=mode==='max'?Math.max(1,maxBuy(u.c,o,m).k):mode,cost=costOf(u.c,o,kk),ok=m>=cost,nx=nextMs(o);
   R.push({k:'row',id:'c'+i,ic:crewIco(i),t:T(u.n)+(o?' · '+o:''),s:fmt(u.r*msMult(o)*glob())+' '+CUR+'/'+T('sn')+(o?' '+T('her biri'):'')+(nx?' · '+T('Sonraki ×2')+': '+nx:'')+(o?'':' · '+T(u.d)),b:(mode==='max'?'×'+kk+' ':'')+fmt(cost)+' '+CUR,d:!ok,c:ok?'can':'',a:'crew:'+i})}}
 else if(tab==='gel'){var any=0;UPG.map(function(u,i){return i}).sort(function(a,b){return UPG[a][1]-UPG[b][1]}).forEach(function(i){if(S.u[i])return;any=1;var u=UPG[i],cost=u[1]*CREW[0].c;
   R.push({k:'row',id:'u'+i,ic:upIco(u[2]),t:T(u[0]),s:u[2]==='all'?T('Tüm gelir')+' ×'+u[3]:u[2]==='tap'?T('Dokunma geliri')+' ×'+u[3]:u[2]==='off'?T('Çevrimdışı kazanç süresi')+' ×'+u[3]:T('Sürpriz davetler daha sık'),b:fmt(cost)+' '+CUR,d:m<cost,c:m>=cost?'can':'',a:'up:'+i})});
  if(!any)R.push({k:'note',id:'nou',t:T('Bütün geliştirmeler alındı!')});
  var jbl=Math.max(0,(S.jb-Date.now())/1000);R.push({k:'row',id:'jb',ic:upIco('jb'),t:T('Jetonla hızlandır'),s:T('5 dakika boyunca gelir ×2')+(jbl>0?' · '+fmtT(jbl):''),b:'12 '+T('jeton'),d:0,a:'jb'})}
 else if(tab==='sarki'){var r=S.rec;
  if(r){var left=(r.e-Date.now())/1000;if(left>0){R.push({k:'bar',id:'rec',t:F('Kayıtta: {0}',T(TH[r.th].n)),s:F('Kalan {0} · Ritim katkısı +{1} kalite',fmtT(left),Math.floor(r.qb)),p:1-left/((r.e-r.s)/1000)});R.push({k:'note',id:'rn',t:T('Kayıt sürerken sahnede tam ritimde dokun: her tam ritim kaliteyi artırır. 90 ve üstü kalite HİT olur, ×3 kazandırır.')})}
   else R.push({k:'big',id:'rel',t:T('Şarkıyı yayınla'),a:'rel'})}
  else{R.push({k:'h',id:'h1',t:T('Tema seç')});R.push({k:'seg',id:'th',c:'t3',it:TH.map(function(t,i){return{a:'th:'+i,t:T(t.n),on:S.th===i}})});var th=TH[S.th];
   R.push({k:'note',id:'thn',t:[th.f>1?F('Hayran +%{0}',Math.round((th.f-1)*100)):'',th.m>1?F('Dinlenme geliri +%{0}',Math.round((th.m-1)*100)):'',th.q?F('Kalite +{0}',th.q):''].filter(Boolean).join(' · ')});
   var sc=songCost();R.push({k:'big',id:'rec2',t:F('Kayda gir · {0}',fmt(sc)+' '+CUR)+' · '+fmtT(songDur()),a:'rec',d:m<sc})}
  R.push({k:'note',id:'st',t:F('Şarkılar: {0} · Hit: {1} · Şarkılardan {2} ve {3} hayran/sn',S.sc,S.hits,fmt(songRaw()*glob())+' '+CUR+'/'+T('sn'),fmt(songFans()*styleM()))});
  if(S.songs.length){R.push({k:'h',id:'h2',t:T('Son şarkılar')});S.songs.slice(0,12).forEach(function(s,i){R.push({k:'row',id:'s'+s.t+'-'+i,ic:songIco(s.h),t:(s.h?'HIT · ':'')+s.n,s:T(TH[s.th].n)+' · '+F('Kalite {0}',s.q)+' · +'+fmt(s.m*glob())+' '+CUR+'/'+T('sn')+' · +'+fmt(s.f*styleM())+' '+T('hayran')+'/'+T('sn'),c:s.h?'on':''})})}}
 else if(tab==='mekan'){R.push({k:'note',id:'mn',t:F('Hayran: {0} · Her mekân dokunmayı, hayran kazanımını ve bütün geliri artırır.',fmt(S.fans))});
  for(var v=0;v<VEN.length;v++){var V=VEN[v],own=v<=S.vb,nxt=v===S.vb+1;if(v>S.vb+2)break;var info=T('Dokunma')+' ×'+V.t+' · '+T('Gelir')+' +%'+(v*25)+' · '+T('Hayran')+' ×'+V.fa;
   if(own)R.push({k:'row',id:'v'+v,ic:venIco(v),t:T(V.n),s:info,b:v===S.v?T('Sahnedesin'):T('Sahneye çık'),d:v===S.v,c:v===S.v?'on':'',a:'ven:'+v});
   else if(nxt){var ok2=S.fans>=V.f&&m>=V.c;R.push({k:'row',id:'v'+v,ic:venIco(v),t:T(V.n),s:(S.fans<V.f?F('Gerekli: {0} hayran',fmt(V.f))+' · ':'')+info,b:fmt(V.c)+' '+CUR,d:!ok2,c:ok2?'can':'',a:'ven:'+v})}
   else R.push({k:'row',id:'v'+v,ic:'',t:'???',s:F('Gerekli: {0} hayran',fmt(V.f)),b:'',d:1,c:'lk'})}}
 else if(tab==='tarz'){R.push({k:'row',id:'ad',ic:avIco(),t:S.ad,s:T('Sahne adın'),b:T('Yeni ad'),a:'ad'});
  R.push({k:'ten',id:'ten'});R.push({k:'note',id:'tz',t:F('Tarz puanı: {0} · Hayran kazanımı +%{0}',tarz())});
  SL.forEach(function(sl){R.push({k:'h',id:'h'+sl,t:T(SLN[sl])});WAR[sl].forEach(function(it,i){var own=i===0||S.wo[sl+i],on=S.we[sl]===i;
   R.push({k:'row',id:'w'+sl+i,ic:warIco(sl,i),t:T(it.n),s:it.p?F('Tarz +{0}',it.p):T('Temel'),b:on?T('Üstünde'):own?T('Giy'):fmt(it.c)+' '+CUR,d:on||(!own&&m<it.c),c:on?'on':(!own&&m>=it.c)?'can':'',a:'war:'+sl+':'+i})})})}
 else if(tab==='garaj'){R.push({k:'note',id:'gn',t:F('Garaj geliri: ×{0}. Arabalar Yeni Dönem\'de kaybolmaz.',(Math.round(carMult()*100)/100))});
  CARS.forEach(function(c,i){var own=S.co[i],on=S.cs===i;R.push({k:'row',id:'car'+i,ic:carIco(i),t:T(c.n),s:F('Gelir +%{0}',Math.round(c.b*100))+(own?' · '+T('Garajında'):''),b:on?T('Sahneden indir'):own?T('Sahneye çıkar'):fmt(c.c)+' '+CUR,d:!own&&m<c.c,c:on?'on':(!own&&m>=c.c)?'can':'',a:'car:'+i})})}
 else if(tab==='gorev'){ensureQ();S.q.forEach(function(q,i){var ok=q.p>=q.g;R.push({k:'row',id:'q'+i+q.t+q.g,ic:upIco(q.t==='tap'?'tap':q.t==='song'?'ev':'all'),t:qText(q),s:fmt(Math.min(q.p,q.g))+' / '+fmt(q.g)+' · '+T('Ödül')+': '+q.j+' '+T('jeton')+' + '+fmt(q.m)+' '+CUR,b:T('Al'),d:!ok,c:ok?'can':'',a:'q:'+i})})}
 else{var g=ppGain();R.push({k:'html',id:'pr',h:'<div class="tpr"><b>'+esc(T('Yeni Dönem'))+'</b><p>'+esc(T('Sahneyi sıfırla, kalıcı ★ şöhret kazan. Her ★ bütün geliri %7 artırır.'))+'</p><p class="tbig">★ '+S.pp+' · +%'+Math.round(S.pp*7)+'</p></div>'});
  R.push({k:'big',id:'prb',t:g>=1?F('Yeni döneme başla (+{0} ★)',g):F('Henüz değil · {0} toplam kazanç gerekli',fmt(P0)+' '+CUR),a:'pr',d:g<1});
  var h='<h3 class="rh3">'+esc(T('Başarımlar'))+' '+achCount()+'/'+ACH.length+'</h3><div class="tach">';ACH.forEach(function(a){h+='<div class="ta'+(S.ach[a[0]]?' on':'')+'">'+esc(T(a[1]).replace('{0}',fmt(a[2])))+'</div>'});R.push({k:'html',id:'ach',h:h+'</div>'})}
 return R}
var ELS={},SIG='';
function build(r){var d=document.createElement('div');d.dataset.id=r.id;
 if(r.k==='row'){d.className='trow';d.innerHTML='<div class="tic"><img alt="" width="52" height="52"></div><div class="tmid"><b></b><small></small></div><button class="tbuy" type="button"></button>'}
 else if(r.k==='seg'){d.className='tseg'+(r.c?' '+r.c:'');d.innerHTML=r.it.map(function(b){return'<button type="button" data-a="'+b.a+'" aria-pressed="false"></button>'}).join('')}
 else if(r.k==='h'){d.className='rh3'}
 else if(r.k==='note'){d.className='rnote'}
 else if(r.k==='bar'){d.className='trow rbarrow';d.innerHTML='<div class="tic"><img alt="" width="52" height="52" src="'+songIco(0)+'"></div><div class="tmid"><b></b><div class="rbar"><i></i></div><small></small></div>'}
 else if(r.k==='big'){d.className='rxbigw';d.innerHTML='<button class="tbuy rxbig" type="button"></button>'}
 else if(r.k==='ten'){d.className='rten';d.innerHTML=TEN.map(function(c,i){return'<button type="button" data-a="ten:'+i+'" aria-label="'+esc(T('Ten rengi'))+' '+(i+1)+'" style="background:'+c+'"></button>'}).join('')}
 return d}
function patch(d,r){function txt(e,s){if(e&&e.textContent!==s)e.textContent=s}
 if(r.k==='row'){d.className='trow'+(r.c?' '+r.c:'');var im=d.querySelector('img');if(r.ic){if(im.getAttribute('src')!==r.ic)im.src=r.ic;im.hidden=false}else im.hidden=true;
  txt(d.querySelector('b'),r.t);txt(d.querySelector('small'),r.s||'');var bt=d.querySelector('button');bt.hidden=!r.b&&!r.a;txt(bt,r.b||'');bt.disabled=!!r.d;if(r.a)bt.dataset.a=r.a;bt.classList.toggle('kilit',r.c==='lk')}
 else if(r.k==='seg'){var bs=d.querySelectorAll('button');r.it.forEach(function(b,i){txt(bs[i],b.t);bs[i].setAttribute('aria-pressed',b.on?'true':'false')})}
 else if(r.k==='h'||r.k==='note')txt(d,r.t);
 else if(r.k==='bar'){txt(d.querySelector('b'),r.t);txt(d.querySelector('small'),r.s);d.querySelector('.rbar i').style.width=Math.round(Math.max(0,Math.min(1,r.p))*100)+'%'}
 else if(r.k==='big'){var b2=d.querySelector('button');txt(b2,r.t);b2.disabled=!!r.d;b2.dataset.a=r.a}
 else if(r.k==='ten'){d.querySelectorAll('button').forEach(function(b,i){b.setAttribute('aria-pressed',S.ten===i?'true':'false')})}
 else if(r.k==='html'){if(d.__h!==r.h){d.__h=r.h;d.innerHTML=r.h}}}
function render(force){var L=$('tl');if(!L)return;var R=model(),sig=tab+'|'+R.map(function(r){return r.k+':'+r.id}).join(',');
 if(force||sig!==SIG){SIG=sig;ELS={};L.textContent='';R.forEach(function(r){var d=build(r);ELS[r.id]=d;L.appendChild(d)})}
 R.forEach(function(r){patch(ELS[r.id],r)});
 document.querySelectorAll('.ttabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.t===tab?'true':'false')})}
function act(a){var p=a.split(':');
 if(p[0]==='mode')mode=p[1]==='max'?'max':+p[1];else if(p[0]==='crew')buyCrew(+p[1]);else if(p[0]==='up')buyUp(+p[1]);else if(p[0]==='jb')jbBuy();
 else if(p[0]==='th')S.th=+p[1];else if(p[0]==='rec')startRec();else if(p[0]==='rel')release();else if(p[0]==='ven')buyVen(+p[1]);
 else if(p[0]==='war')warAct(p[1],+p[2]);else if(p[0]==='car')carAct(+p[1]);else if(p[0]==='q')claimQ(+p[1]);else if(p[0]==='pr')prestige();
 else if(p[0]==='ten'){S.ten=+p[1];ICO={};sfx('pop')}else if(p[0]==='ad'){var c=S.ad;while(c===S.ad)c=NAMES[Math.floor(Math.random()*NAMES.length)];S.ad=c;ICO={};sfx('pop')}
 render()}
var hudS='';
function hud(){var m=fmt(S.m)+' '+CUR,i=fmt(ips())+' '+CUR+'/'+T('sn')+' · '+fmt(S.fans)+' '+T('hayran'),b='',bs=Math.max(0,(S.boost-Date.now())/1000),jb=Math.max(0,(S.jb-Date.now())/1000);
 if(bs>0||jb>0)b='×'+((bs>0?2:1)*(jb>0?2:1))+' · '+fmtT(Math.max(bs,jb));var s=m+'|'+i+'|'+b;if(s===hudS)return;hudS=s;$('tmon').textContent=m;$('tips').textContent=i;var bd=$('tbad');bd.hidden=!b;bd.textContent=b}

/* ================= döngü ================= */
var lastF=0,ft=[];
function frame(ts){requestAnimationFrame(frame);var dt=Math.min(.1,(ts-(lastF||ts))/1000);lastF=ts;if(ft.length>240)ft.shift();ft.push(dt);
 var nw=Date.now(),gap=(nw-lastWall)/1000;lastWall=nw;
 if(gap>2){var g=Math.min(gap,offCap());earn(ips()*g*.5);addFans(fps()*g*.5)}else{earn(ips()*gap);addFans(fps()*gap)}
 if(window.YMENU)dt=0;
 goldT-=dt;if(!gold&&goldT<=0){gold={x:-20,y:H*(.18+Math.random()*.25),vx:W*(.09+Math.random()*.06),t:0};goldT=(50+Math.random()*70)/upK('ev')}
 if(gold){gold.x+=gold.vx*dt;gold.t+=dt;gold.yy=gold.y+Math.sin(gold.t*3)*12;if(gold.x>W+30)gold=null}
 armT=Math.max(0,armT-dt*3);arm2T=Math.max(0,arm2T-dt*2.2);if(!fsOn()){if(fsEnd){fsEnd=0;flow=0}flow=Math.max(0,flow-dt*7)}else flow=100*(fsEnd-nw)/8000;
 if(dt>0||!tAnim){tAnim+=dt;scene(dt)}hud()}
function mount(){var root=$('tc');
 root.innerHTML='<div class="thd"><a href="../">← Yaxest</a><b>'+esc(T('Rapper Tycoon'))+'</b><span class="yx-chip"><b data-yx="coins">0</b></span></div>'+
  '<div class="tsc"><canvas id="tcv" aria-label="'+esc(T('Sahne: ritme dokun'))+'"></canvas><div class="thud"><b id="tmon">0</b><small id="tips"></small></div><div id="tbad" hidden></div></div>'+
  '<div class="ttabs" role="tablist">'+TABS.map(function(t){return'<button type="button" role="tab" data-t="'+t[0]+'">'+esc(T(t[1]))+'</button>'}).join('')+'</div><div id="tl"></div><div id="ttoast" role="status"></div>';
 try{if(window.YX)YX.refresh&&YX.refresh()}catch(e){}
 cv=$('tcv');x=cv.getContext('2d');sizeCv();addEventListener('resize',function(){clearTimeout(sizeCv.t);sizeCv.t=setTimeout(sizeCv,120)});
 cv.addEventListener('pointerdown',function(e){var r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
  if(gold&&Math.hypot(px-gold.x,py-gold.yy)<36){var big=ips()*900+tapVal()*20;earn(big);addFans(fpt()*40);S.ev++;pop(gold.x,gold.yy,'+'+fmt(big),1);sfx('gem');S.boost=Math.max(S.boost,Date.now()+60000);gold=null;confetti(30,px,py);toast(T('Sürpriz davet! 1 dakika gelir ×2'));return}
  tap(px,py)});
 addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&(e.target===document.body||e.target===cv)&&!window.YMENU){e.preventDefault();if(e.repeat)return;var p=rapperAt();tap(p[0]+(Math.random()-.5)*60,p[1]-kRap()*60)}});
 root.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!root.contains(b))return;if(b.closest('.ttabs')){tab=b.dataset.t;render(1);var l=$('tl');if(l&&l.getBoundingClientRect().top<0)l.scrollIntoView({block:'start'});return}if(b.dataset.a&&!b.disabled)act(b.dataset.a)});
 render(1);setInterval(function(){checkAch();ensureQ();save();render()},500);
 document.addEventListener('visibilitychange',function(){if(document.hidden)save()});addEventListener('pagehide',save);
 var away=(Date.now()-S.last)/1000;
 if(migrated)modal('<h2>'+esc(T('Stüdyo artık bir rap stüdyosu!'))+'</h2><p>'+esc(F('Eski Stüdyo kaydın korundu: {0} ekip üyesi, {1} ve {2} ★ şöhret seninle.',migrated.crew,fmt(migrated.m)+' '+CUR,migrated.pp))+'</p><p class="hook">'+esc(F('Eski oyunlarının {0} hayranı seni dinlemeye geldi.',fmt(migrated.gift)))+'</p>',T('Sahneye çık'));
 else if(away>60&&ips()>0){var dt=Math.min(away,offCap()),g=ips()*dt*.5,fg=fps()*dt*.5;earn(g);addFans(fg);modal('<h2>'+esc(T('Tekrar hoş geldin!'))+'</h2><p>'+esc(T('Sen yokken şarkıların çaldı'))+' ('+fmtT(dt)+')</p><p class="hook">+'+fmt(g)+' '+CUR+' · +'+fmt(fg)+' '+esc(T('hayran'))+'</p>',T('Topla'))}
 lastWall=Date.now();requestAnimationFrame(frame)}
window.YXRap={S:function(){return S},phase:phase,BEAT:BEAT,ips:ips,fps:fps,tapVal:tapVal,save:save,frames:function(){return ft.slice()},render:render,clean:clean,KEY:KEY,OLD:OLD};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
