const c=document.getElementById('c'),x=c.getContext('2d'),$=id=>document.getElementById(id);
const T_AIR=.66,HJ=2.0,G=8*HJ/(T_AIR*T_AIR),V0=4*HJ/T_AIR,PW=.28; // zıplama süresi (sn), tepe (küp boyu), yerçekimi, ilk hız, oyuncu yarı genişliği
let W=300,H=500,S=34,GY=400,PX=90,VS=5.5; // S: küp boyu (px), VS: saniyede kaç küp ilerlenir
let pz=false,cdEnd=0,state='menu',lvl=1,best=1,lives=3,tm=-1,prevTm=null,hS=0,vy=0,grounded=true,rot=0,queuedUntil=-9,holding=false,inv=-9,perf=0,gems=0,obs=[],endT=0,bpm=100,spb=.6,t0=0,theme=null,nextStep=0,jn=0,popups=[],trail=[],flash=0,shake=0,custom=null,style='lofi',src=null;
try{best=+localStorage.getItem('yr-best')||1}catch(e){}
try{const s=localStorage.getItem('yr-style');if(s&&s!=='custom')style=s}catch(e){}
$('bs').textContent=best;
let muted=false;try{muted=localStorage.getItem('yr-mute')==='1'}catch(e){}
$('mt').classList.toggle('sus',muted);

/* ===== TEMALAR (akor/renk) ve STİLLER (enstrüman/tempo) ===== */
const THEMES=[
 {root:57,pent:[0,3,5,7,10],prog:[[0,'m'],[8,'M'],[3,'M'],[10,'M']],col:['#3df0ff','#ff7a3a'],sky:'#34195c'},
 {root:60,pent:[0,2,4,7,9],prog:[[0,'M'],[7,'M'],[9,'m'],[5,'M']],col:['#ffd23f','#ff7a2e'],sky:'#5a2a1a'},
 {root:62,pent:[0,3,5,7,10],prog:[[0,'m'],[10,'M'],[8,'M'],[7,'M']],col:['#b388ff','#3df0ff'],sky:'#1a1a5c'},
 {root:64,pent:[0,3,5,7,10],prog:[[0,'m'],[8,'M'],[3,'M'],[10,'M']],col:['#3ddbb0','#ffd23f'],sky:'#0f3a3a'},
 {root:55,pent:[0,2,4,7,9],prog:[[0,'M'],[7,'M'],[9,'m'],[5,'M']],col:['#6aa8ff','#ffb400'],sky:'#1d3a6a'}];
const STYLES={lofi:{bpm:[76,104]},synth:{bpm:[100,134]},house:{bpm:[112,144]},piyano:{bpm:[84,112]}};
const mtof=m=>440*Math.pow(2,(m-69)/12);

/* ===== SES MOTORU (WebAudio, tamamen kodla; yumuşak tınılar) ===== */
let AC=null,master=null,bus=null,dl=null,rvIn=null,noiseBuf=null,timer=0,paused=false;
function makeIR(){const len=AC.sampleRate*1.8|0,b=AC.createBuffer(2,len,AC.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}return b}
function initAudio(){
  if(AC){try{if(AC.state==='suspended')AC.resume()}catch(e){}return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{AC=new A()}catch(e){AC=null;return}
  master=AC.createGain();master.gain.value=muted?0:.7;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=8500;lp.Q.value=.4;
  const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=3;
  master.connect(lp);lp.connect(cp);cp.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  rvIn=AC.createGain();const cv=AC.createConvolver();cv.buffer=makeIR();const rv=AC.createGain();rv.gain.value=.32;rvIn.connect(cv);cv.connect(rv);rv.connect(master);
}
function newBus(){
  if(!AC)return;
  if(bus){const old=bus;old.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>{try{old.disconnect()}catch(e){}},900)}
  bus=AC.createGain();bus.gain.value=1;bus.connect(master);
  dl=AC.createDelay(1);dl.delayTime.value=spb*.75;const fb=AC.createGain(),lpd=AC.createBiquadFilter(),wet=AC.createGain();fb.gain.value=.26;wet.gain.value=.4;lpd.type='lowpass';lpd.frequency.value=2200;
  dl.connect(lpd);lpd.connect(fb);fb.connect(dl);lpd.connect(wet);wet.connect(bus);
}
function osc(type,f,t,d,g,o){o=o||{};const os=AC.createOscillator(),e=AC.createGain();os.type=type;os.frequency.setValueAtTime(f,t);
  if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+d);if(o.det)os.detune.value=o.det;
  let n=os;if(o.lp){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp;lp.Q.value=.5;os.connect(lp);n=lp}
  e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+(o.a||.008));e.gain.exponentialRampToValueAtTime(.0001,t+d);
  n.connect(e);e.connect(bus);if(o.send)e.connect(rvIn);if(o.dly)e.connect(dl);os.start(t);os.stop(t+d+.05)}
function noise(t,d,g,f,type){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),e=AC.createGain();s.buffer=noiseBuf;fl.type=type||'highpass';fl.frequency.value=f;
  e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(e);e.connect(bus);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const keys=(m,t,d,g)=>{const f=mtof(m);osc('sine',f,t,d,g,{send:1,a:.006});osc('sine',f*2,t,d*.5,g*.25,{send:1});osc('triangle',f,t,d*.8,g*.3,{lp:2600,det:5})};
const padv=(ns,t,d,g)=>{for(const m of ns){osc('triangle',mtof(m),t,d,g,{a:.5,lp:1100,send:1});osc('sine',mtof(m)/2,t,d,g*.7,{a:.6})}};
const bassv=(m,t,d,g)=>{osc('sine',mtof(m),t,d,g,{a:.01});osc('triangle',mtof(m),t,d*.9,g*.3,{lp:300,a:.01})};
const kick=(t,g)=>osc('sine',135,t,.26,g,{slide:46,a:.003});
const snare=(t,g)=>{noise(t,.13,g,1900,'bandpass');osc('triangle',190,t,.09,g*.45,{slide:120,a:.003})};
const hat=(t,g,op)=>noise(t,op?.1:.03,g,9000);
function chordOf(r,q,seventh){const a=[r,r+(q==='m'?3:4),r+7];if(seventh)a.push(r+(q==='m'?10:11));else a.push(r+12);return a}
function playStep(i,t){
  const th=theme,L=Math.min(lvl,12),bar=Math.floor(i/16),s=i%16,ch=th.prog[bar%4],cr=th.root+ch[0]-(ch[0]>6?12:0),calm=state==='win',intro=bar<2;
  const sev=style==='lofi'||style==='piyano',ct=chordOf(cr,ch[1],sev),bd=spb*4;
  if(s===0)padv(ct.slice(0,3),t,bd*.98,style==='synth'?.04:.028);
  if(intro||calm){if(s%4===2)hat(t,.03);if(intro&&s===0)bassv(cr-12,t,bd*.9,.3);if(calm&&s%2===0)keys(ct[[0,1,2,3,2,1,2,1][s/2|0]%4]+24,t,spb*.7,.05);return}
  if(style==='lofi'){
    if(s===0||s===10)kick(t,.5);if(s===4||s===12)snare(t,.12);if(s%2===0)hat(t,s%4===2?.035:.02);
    if(s===0)for(const m of ct)keys(m+12,t,spb*1.8,.05);if(s===(bar%2?10:6))for(const m of ct)keys(m+12,t,spb*.9,.04);
    if(s===0||s===10)bassv(cr-12,t,spb*1.4,.34);if(s===6)bassv(cr-5,t,spb*.9,.26);
    if(L>=2&&(s===2||s===7||s===11||s===14)&&(bar+s)%3)keys(th.root+24+th.pent[(bar*3+s)%5],t,spb*.8,.05)}
  else if(style==='synth'){
    if(s%4===0)kick(t,.62);if(s===4||s===12)snare(t,.16);if(s%4===2||s===15)hat(t,s===14?.07:.035,s===14);
    if(s%2===0)bassv(cr-12,t,spb*.2,.3);
    if(L>=2&&s%2===0){const a=[0,2,1,3,2,3,1,2][(s/2|0)%8];osc('triangle',mtof(ct[a%4]+12+(a>=3?12:0)),t,spb*.32,.07,{lp:2600,dly:1,send:1})}
    if(L>=4&&s===8&&bar%2)osc('sine',mtof(th.root+36+th.pent[bar%5]),t,spb*1.6,.09,{a:.05,send:1,dly:1})}
  else if(style==='house'){
    if(s%4===0)kick(t,.7);if(s===4||s===12)snare(t,.15);if(s%4===2)hat(t,.07,true);if(L>=3&&s%2===1)hat(t,.018);
    if(s%4===2)bassv(cr-12,t,spb*.3,.36);
    if(s===3||s===6||s===10)for(const m of ct.slice(0,3)){osc('sawtooth',mtof(m+12),t,spb*.35,.022,{lp:1500,send:1})}
    if(L>=3&&(s===0||s===5||s===8||s===13))keys(th.root+24+th.pent[(bar+s)%5],t,spb*.7,.05)}
  else{ // piyano
    if(s===0||s===8)kick(t,.3);if(s%4===2)hat(t,.022);
    if(s%2===0)keys(ct[[0,1,2,3,2,1,2,1][s/2|0]]+12,t,spb*1.1,.075);
    if(s===0)bassv(cr-12,t,spb*3,.3);
    if(L>=3&&s===12)keys(th.root+24+th.pent[(bar*2)%5],t,spb*1.4,.06)}
}
function sched(){
  if(!AC||paused||!theme||custom&&custom.on)return;const stepD=spb/4;
  while(t0+nextStep*stepD<AC.currentTime+.16){playStep(nextStep,t0+nextStep*stepD);nextStep++}
}
function nowT(){return AC?AC.currentTime-Math.min(.25,AC.outputLatency||AC.baseLatency||0):performance.now()/1000}
function snd(kind){
  if(!AC||muted||!bus)return;const n=AC.currentTime;
  if(kind==='jump'){
    const cu=custom&&custom.on,st=cu?spb/2:spb/4;let t=t0+Math.ceil((n-t0)/st-.001)*st;if(t<n+.004)t=n+.004;
    const idx=jn++;let m;
    if(cu){m=theme.root+12+theme.pent[idx%5]}
    else{const i=Math.round((t-t0)/(spb/4)),ch=theme.prog[((Math.floor(i/16)%4)+4)%4],cr=theme.root+ch[0]-(ch[0]>6?12:0),tn=[0,ch[1]==='m'?3:4,7,12];m=cr+12+tn[idx%4]+(idx%8>3?12:0)}
    const f=mtof(m),g=cu?.05:.09; // yumuşak kalimba/marimba tınısı: kısa, tatlı, armoni içinde
    osc('sine',f,t,.55,g,{send:1,a:.004});osc('sine',f*3,t,.1,g*.18,{send:1,a:.002});osc('triangle',f,t,.2,g*.45,{lp:1700,a:.004})}
  else if(kind==='perfect'){if(custom&&custom.on)return;const m=theme.root+36+theme.pent[2];osc('sine',mtof(m),n,.4,.16,{send:1});osc('sine',mtof(m+12),n+.06,.4,.12,{send:1})}
  else if(kind==='gem'){if(custom&&custom.on)return;osc('sine',mtof(theme.root+36+theme.pent[(jn++)%5]),n,.2,.12,{send:1})}
  else if(kind==='pad'){if(custom&&custom.on)return;osc('sine',420,n,.22,.2,{slide:900,a:.004});noise(n,.1,.06,2500,'bandpass')}
  else if(kind==='hurt'){if(custom&&custom.on){osc('sine',120,n,.25,.25,{slide:60,a:.004});return}osc('sawtooth',170,n,.3,.22,{slide:55,lp:700});noise(n,.16,.2,300,'lowpass');bus.gain.cancelScheduledValues(n);bus.gain.setValueAtTime(.35,n);bus.gain.setTargetAtTime(1,n+.12,.12)}
  else if(kind==='win'){const base=theme.root+12;[0,4,7,12,16,19,24].forEach((o,i)=>{osc('sine',mtof(base+o),n+.02+i*.09,.6,.15,{send:1});osc('triangle',mtof(base+o),n+.02+i*.09,.3,.04,{lp:2200})})}
  else if(kind==='over'){osc('sawtooth',280,n,.7,.2,{slide:60,lp:700});osc('sine',90,n,.5,.4,{slide:30})}
}

/* ===== KENDİ MÜZİĞİN: tempo ve vuruş analizi ===== */
function analyze(buf){
  const ch=buf.getChannelData(0),sr=buf.sampleRate,hop=512,n=Math.floor(ch.length/hop),E=new Float32Array(n);
  const EL=new Float32Array(n);let lpv=0;const al=1-Math.exp(-2*Math.PI*140/sr);
  for(let i=0;i<n;i++){let s=0,l=0;const o=i*hop;for(let j=1;j<hop;j++){s+=Math.abs(ch[o+j]-ch[o+j-1]);lpv+=al*(ch[o+j]-lpv);l+=lpv*lpv}E[i]=Math.log(1+s*4);EL[i]=Math.log(1+Math.sqrt(l/hop)*40)}
  const O=new Float32Array(n),norm=(X,Y)=>{const Z=new Float32Array(n);for(let i=0;i<n;i++){let a=0,k=0;for(let j=Math.max(0,i-8);j<i;j++){a+=X[j];k++}Z[i]=Math.max(0,X[i]-(k?a/k:0))}const so=Float32Array.from(Z).sort(),p=so[Math.floor(n*.95)]||1;for(let i=0;i<n;i++)Y[i]=Math.min(1.5,Z[i]/p)};
  const O1=new Float32Array(n),O2=new Float32Array(n);norm(E,O1);norm(EL,O2);for(let i=0;i<n;i++)O[i]=O1[i]*.4+O2[i]*.9;
  const fd=hop/sr,lo=Math.floor(60/180/fd),hi=Math.ceil(60/70/fd),lim=Math.min(n,Math.floor(150/fd));
  const ac=l=>{let s=0;for(let i=0;i+l<lim;i++)s+=O[i]*O[i+l];return s/Math.max(1,lim-l)};
  let bl=lo,bs=-1;for(let l=lo;l<=hi;l++){const b=60/(l*fd),pr=Math.exp(-.5*Math.pow(Math.log2(b/120)/.55,2)),sc=ac(l)*pr;if(sc>bs){bs=sc;bl=l}}
  const y0=ac(bl-1),y1=ac(bl),y2=ac(bl+1),dn=y0-2*y1+y2,off=dn?.5*(y0-y2)/dn:0;
  let b=60/((bl+Math.max(-.5,Math.min(.5,off)))*fd);while(b>160)b/=2;while(b<80)b*=2;
  const sp=60/b,at=s=>{const i=Math.round(s/fd);let m=0;for(let k=i-1;k<=i+1;k++)if(k>=0&&k<n&&O[k]>m)m=O[k];return m};
  let bp=0,bph=0;for(let ph=0;ph<sp;ph+=.005){let s=0;for(let k=0;ph+k*sp<Math.min(buf.duration-1,90);k++)s+=at(ph+k*sp);if(s>bp){bp=s;bph=ph}}
  return{bpm:b,phase:bph,at,dur:buf.duration}
}
async function loadSong(file){
  initAudio();if(!AC){$('ai').textContent=tt('Şarkı çözülemedi, başka dosya dene.');return false}
  $('ai').textContent=tt('Şarkı çözümleniyor…');await new Promise(r=>setTimeout(r,30));
  try{const ab=await file.arrayBuffer(),buf=await AC.decodeAudioData(ab);
    if(buf.duration<8)throw 0;const a=analyze(buf);custom={buf,a,on:false,name:file.name};
    $('ai').textContent=tt('Tempo')+': '+Math.round(a.bpm)+' BPM';return true}
  catch(e){custom=null;$('ai').textContent=tt('Şarkı çözülemedi, başka dosya dene.');return false}
}
const tt=s=>window.YT?YT(s):s;

/* ===== SEVİYE ÜRETİMİ (saniye tabanlı) ===== */
function rng(seed){let s=seed*9301+49297;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}}
const SPEC={spike:{hw:.35},spike2:{hw:.7},spike3:{hw:1.05},pit:{hw:1.1},pit2:{hw:2.2},hang:{hw:.6},block:{hw:1.2,h:1}};
function build(l,cu){
  VS=cu?6.3:Math.min(7.2,5+.15*l);
  const R=rng(cu?7+Math.floor(cu.a.bpm*10):l*7919+13),h2=spb/2,q=t=>Math.round(t/h2)*h2,first=Math.ceil(3.4/spb)*spb,step=Math.ceil(.72/h2)*h2;
  endT=cu?Math.min(cu.a.dur-cu.a.phase-2,140):first+Math.min(70,22+5*l);obs=[];
  const L=cu?Math.max(2,Math.min(9,Math.round((cu.a.bpm-70)/9))):l;
  const pool=L===1?[2.4]:L===2?[2.4,2]:L===3?[2.1,1.8]:L<=5?[1.7,1.4]:L<=8?[1.3,1.1,.9]:[1,.9,.8];
  const rnd=a=>a[Math.floor(R()*a.length)],sp1=L>=4?['spike','spike','spike2']:['spike'],sp2=L>=7?['spike','spike2','spike3']:sp1;
  const bn=Math.min(6,2+Math.floor((L-1)/2));
  const pats=[['single',4]];
  if(L>=2)pats.push(['pit',2],['block',2]);
  if(L>=2)pats.push(['burst',L>=5?4:2]);
  if(L>=3)pats.push(['zigzag',2],['platform',2]);
  if(L>=4)pats.push(['hang',2],['blockspike',2],['spike2',2]);
  if(L>=5)pats.push(['pit2',2]);
  if(L>=7)pats.push(['burst',3],['zigzag',2],['spike3',2]);
  const bag=[];for(const [n,w] of pats)for(let i=0;i<w;i++)bag.push(n);
  const mk=(type,hw,h)=>({type,hw:hw!=null?hw:SPEC[type].hw,h:h||0});
  const pieces=name=>{ // her desen: {dt: ilk parçadan itibaren saniye, ...}
    switch(name){
      case 'single':return[[0,mk(rnd(sp1))]];
      case 'spike2':return[[0,mk('spike2')]];
      case 'spike3':return[[0,mk('spike3')]];
      case 'pit':return[[0,mk('pit')]];
      case 'pit2':return[[0,mk('pit2')]];
      case 'hang':return[[0,mk('hang')]];
      case 'block':return[[0,mk('block',1+R()*.6,1)]];
      case 'blockspike':return[[0,mk('block',1+R()*.4,1)],[1.9,mk('spike')]];
      case 'platform':return[[0,mk('block',2+R()*1.2,1)]];
      case 'burst':{const n=Math.max(2,Math.min(bn,2+Math.floor(R()*(bn-1)))),a=[];let t=0;
        for(let i=0;i<n;i++){a.push([t,mk(rnd(sp2))]);t+=step+((L>=8&&R()<.35)?h2:0)}return a}
      case 'zigzag':{const n=3+(L>=6?1:0)+(L>=9?1:0),a=[];for(let i=0;i<n;i++)a.push([i*step,mk(i%2?'pit':rnd(sp1))]);return a}
    }};
  let prev=null;const core=[];
  while(true){
    let nm=rnd(bag);
    if(prev){if(nm==='hang'&&(prev.type==='block'||prev.type==='pit2'||prev.type==='pit'))nm='single';
      if((nm==='pit'||nm==='zigzag')&&prev.type==='pit')nm='single';
      if(nm==='pit2'&&(prev.type==='pit2'||prev.type==='block'))nm='pit'}
    const pc=pieces(nm),f0=pc[0][1];let t;
    if(!prev)t=first;
    else{let edge=rnd(pool);if(nm==='hang'||prev.type==='hang')edge=Math.max(edge,nm==='hang'?1.8:1.1);if(prev.type==='block'||prev.type==='pit2')edge=Math.max(edge,1.2);
      t=prev.t+edge+(prev.hw+f0.hw)/VS;if(nm==='pit2')t+=3.4/VS+.2;if(prev.type==='pit'&&f0.type==='pit2')t+=.3;t=q(t)}
    const last=pc[pc.length-1];if(t+last[0]>endT-3.5)break;
    for(const [dt,p] of pc){prev={type:p.type,t:q(t+dt),hw:p.hw,h:p.h};core.push(prev)}
  }
  if(cu){ // her engeli en güçlü yakın (davul) vuruşa oturt
    let lastT=-9;const out=[];
    for(const o of core){const cand=[-1,-.5,0,.5,1].map(k=>q(o.t+k*spb)),best=cand.reduce((a,b)=>cu.a.at(b+cu.a.phase)>cu.a.at(a+cu.a.phase)?b:a,o.t);
      let t=best;const need=o.type==='block'?1.1:.72;if(lastT>-9&&t<lastT+need)t=q(lastT+need+h2*.5);if(t>endT-3.5)continue;lastT=t;o.t=t;out.push(o)}
    core.length=0;core.push(...out);
  }
  for(const o of core)o.t+=T_AIR/2; // tuşa vuruşta bas: tepe noktası engelin üstüne gelir
  for(const o of core){obs.push(Object.assign({},o));
    if(o.type==='pit2')obs.push({type:'pad',t:o.t-(o.hw+.7)/VS,hw:.45});
    else if(o.type==='block'){const n=Math.max(3,Math.round(o.hw*2/1.2));for(let k=0;k<n;k++)obs.push({type:'g',t:o.t+(k-(n-1)/2)*(o.hw*1.7/Math.max(1,n-1))/VS,hg:o.h+.65,hw:.4})}
    else if(o.type!=='hang'){for(const [k,hg] of[[-.26,1.5],[0,2.15],[.26,1.5]])obs.push({type:'g',t:o.t+k,hg,hw:.4})}}
  obs.sort((a,b)=>a.t-b.t);
}
function setup(l,cu){
  custom=cu?custom:custom;if(custom)custom.on=!!cu;
  lvl=l;
  if(cu){theme=THEMES[Math.floor(custom.a.bpm)%5];bpm=Math.round(custom.a.bpm);}
  else{theme=THEMES[(l-1)%5];const r=STYLES[style].bpm;bpm=Math.round(Math.min(r[1],r[0]+(r[1]-r[0])*(l-1)/12))}
  spb=60/bpm;if(cu)spb=60/custom.a.bpm;
  build(l,cu?custom:null);
  lives=3;hS=0;vy=0;grounded=true;rot=0;queuedUntil=-9;holding=false;inv=-9;perf=0;gems=0;popups=[];trail=[];jn=0;flash=0;shake=0;nextStep=0;prevTm=null;tm=-3;
  initAudio();newBus();
  const lead=cu?.7:.35;t0=nowT()+lead;paused=false;
  if(src){try{src.stop()}catch(e){}src=null}
  if(cu&&AC){src=AC.createBufferSource();src.buffer=custom.buf;src.connect(bus);const at=t0-custom.a.phase;const when=Math.max(AC.currentTime+.03,at);src.start(when,Math.max(0,when-at))}
  clearInterval(timer);timer=setInterval(sched,25);sched();
  $('lv').textContent=cu?'♪':l;hearts();state='play';$('ov').classList.add('hid');
}
function hearts(){$('hp').innerHTML=OY.canHtml(Math.max(0,lives),3)}

/* ===== FİZİK / OYUN ===== */
function jumpNow(){vy=V0;grounded=false;snd('jump')}
function jump(){if(state!=='play')return;if(grounded)jumpNow();else queuedUntil=tm+.14}
function pop(t,col){popups.push({t,col,age:0})}
function hurt(ts){
  if(ts<inv)return;lives--;hearts();inv=ts+1.5;shake=1;snd('hurt');try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}
  pop(tt('Çarptın!'),'#ff6a4a');if(lives<=0)lose()}
function stopMusic(){if(src){try{src.stop()}catch(e){}src=null}}
function lose(){
  state='over';snd('over');clearInterval(timer);if(bus)bus.gain.setTargetAtTime(.0001,AC.currentTime+.3,.2);setTimeout(stopMusic,900);
  $('ot').textContent='Oyun bitti';$('op').innerHTML='Seviye <b>'+(custom&&custom.on?'♪':lvl)+'</b> · Rekor <b>'+best+'</b>';
  $('go').textContent='Tekrar dene';$('nw').classList.add('hid');$('ms').classList.remove('hid');$('ov').classList.remove('hid')}
function win(){
  state='win';snd('win');
  if(!(custom&&custom.on)&&lvl+1>best){best=lvl+1;$('bs').textContent=best;try{localStorage.setItem('yr-best',best)}catch(e){}}
  setTimeout(()=>{if(state!=='win')return;const cu=custom&&custom.on;$('ot').textContent=cu?'Şarkı tamam!':'Seviye '+lvl+' tamam';
    $('op').innerHTML='Mükemmel zıplama <b>'+perf+'</b><br>Kalan can <b>'+lives+'</b>';$('go').textContent=cu?'Tekrar oyna':'Sonraki seviye';$('nw').classList.add('hid');$('ms').classList.remove('hid');$('ov').classList.remove('hid')},1500)}
function simStep(ts,h){
  const prevH=hS;
  if(grounded&&(holding||ts<queuedUntil)){queuedUntil=-9;jumpNow()}
  vy-=G*h;hS+=vy*h;
  const invOn=ts<inv;let floor=0,pit=false;
  for(const o of obs){const dx=(o.t-ts)*VS;if(dx>4||dx<-4)continue;
    if(o.type==='block'){if(Math.abs(dx)<o.hw+PW&&o.h>floor)floor=o.h}
    else if(o.type==='pit'||o.type==='pit2'){if(Math.abs(dx)<o.hw-.15)pit=true}}
  const fl=pit&&!invOn?-99:floor;
  if(vy<=0&&hS<=fl&&prevH>=fl-.12){hS=fl;vy=0}
  else if(floor>hS+.15){if(!invOn)hurt(ts);hS=floor;vy=0}
  else if(fl>-90&&hS<fl){hS=fl;if(vy<0)vy=0}
  grounded=fl>-90&&hS<=fl+.001&&vy<=0;
  if(hS<-1.3){if(!invOn)hurt(ts);hS=floor;vy=0;inv=Math.max(inv,ts+1.2)}
  const mid=hS+.5;
  for(const o of obs){const dx=(o.t-ts)*VS;if(dx>3||dx<-3)continue;
    switch(o.type){
      case 'spike':case 'spike2':case 'spike3':if(Math.abs(dx)<o.hw+.15&&hS<.42)hurt(ts);break;
      case 'hang':if(Math.abs(dx)<o.hw+.2&&hS+1>1.35)hurt(ts);break;
      case 'pad':if(grounded&&!o.used&&Math.abs(dx)<.45){o.used=true;vy=V0*1.5;grounded=false;snd('pad')}break;
      case 'g':if(!o.got&&Math.abs(dx)<.5&&Math.abs(mid-o.hg)<.8){o.got=true;gems++;flash=Math.max(flash,.4);snd('gem')}break}
    if(!o.done&&o.t<=ts&&(o.type==='spike'||o.type==='spike2'||o.type==='spike3'||o.type==='pit')){o.done=true;
      if(hS>.5&&Math.abs(vy)<3.4&&state==='play'){perf++;flash=1;snd('perfect');pop(tt('Mükemmel!'),'#ffd23f')}}}
}
function update(){
  tm=nowT()-t0;if(prevTm===null)prevTm=tm;let dd=tm-prevTm;if(dd<0)dd=0;if(dd>.25)dd=.25;
  if(state==='play'||state==='win'){
    const n=Math.max(1,Math.ceil(dd/.008)),h=dd/n;
    for(let i=1;i<=n&&(state==='play'||state==='win');i++)simStep(prevTm+i*h,h);
    if(grounded){rot=Math.round(rot/(Math.PI/2))*(Math.PI/2)}else rot+=(Math.PI/T_AIR)*dd;
    trail.push({t:tm,h:hS});while(trail.length&&trail[0].t<tm-.35)trail.shift();
    if(state==='play'&&tm>=endT)win();
  }
  prevTm=tm;
  flash=Math.max(0,flash-dd*3);shake=Math.max(0,shake-dd*3);
  for(const p of popups)p.age+=dd;popups=popups.filter(p=>p.age<1.1);
}

/* ===== ÇİZİM ===== */
function rs(){const dpr=Math.min(window.devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||300;H=r.height||500;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
  S=Math.min(W*.085,H*.06);GY=H*.72;PX=W*.22}
addEventListener('resize',rs);
function spikeP(cx,w,h,up,fill,stroke){x.beginPath();if(up){x.moveTo(cx-w/2,GY);x.lineTo(cx,GY-h);x.lineTo(cx+w/2,GY)}else{x.moveTo(cx-w/2,hangY);x.lineTo(cx,hangY+h);x.lineTo(cx+w/2,hangY)}x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=2;x.stroke()}
let hangY=0;
/* ---- görünüm: gece manzarası, çelik zemin, ışıklı küp ---- */
OY.sahne((x,W,H)=>{x.fillStyle='#07060f';x.fillRect(0,0,W,H);OY.yildizlar(x,W,H,160,3)},{yan:0});
const RT={};
function ritimHaz(th){const k=W+'|'+H+'|'+S+'|'+THEMES.indexOf(th);if(RT.k===k)return;RT.k=k;const C=th.col;
 RT.gok=OY.tuval(W,GY,x=>{x.fillStyle=OY.lin(x,0,0,0,GY,['#05040f',OY.koyu(th.sky,.3),th.sky,OY.acik(th.sky,.25)]);x.fillRect(0,0,W,GY);OY.yildizlar(x,W,GY*.6,90,THEMES.indexOf(th)+2);const mr=W*.13,cy=GY*.34;x.fillStyle=OY.rad(x,W*.74,cy,mr*2.4,[OY.alfa(C[1],.4),OY.alfa(C[1],0)]);x.fillRect(0,0,W,GY);x.save();x.beginPath();x.arc(W*.74,cy,mr,0,7);x.clip();x.fillStyle=OY.lin(x,0,cy-mr,0,cy+mr,[OY.acik(C[0],.3),C[1]]);x.fillRect(W*.74-mr,cy-mr,2*mr,2*mr);x.fillStyle=th.sky;for(let i=0;i<6;i++)x.fillRect(W*.74-mr,cy+mr*(.1+i*.16),2*mr,mr*.035*(i+1));x.restore()},1);
 const dag=(h,c,s,y)=>OY.tuval(1024,h,x=>{const r=OY.rng(s);x.fillStyle=c;x.beginPath();x.moveTo(0,h);let X=0;x.lineTo(0,h*.6);while(X<1024){const w=60+r()*120;X+=w/2;x.lineTo(Math.min(1024,X),h*(.05+r()*.5));X+=w/2;x.lineTo(Math.min(1024,X),h*(.55+r()*.3))}x.lineTo(1024,h*.6);x.lineTo(1024,h);x.fill();if(y){x.fillStyle=OY.alfa(C[0],.5);const q=OY.rng(s+3);for(let i=0;i<60;i++)x.fillRect(q()*1024,h*(.6+q()*.35),3,4)}},1);
 RT.d1=dag(GY*.45,OY.kar(th.sky,'#000',.35),4);RT.d2=dag(GY*.3,OY.kar(th.sky,'#000',.65),9,1);
 RT.zem=OY.tuval(S,H-GY,x=>{OY.dose(x,OY.doku('metal','#23262d','#3a3f48',3),0,0,S,H-GY,.35);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,0,S,1.5);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(S-2,0,2,H-GY);for(let y=S;y<H-GY;y+=S)x.fillRect(0,y-1,S,2);x.fillStyle='#4b525c';x.beginPath();x.arc(S*.2,S*.25,1.6,0,7);x.arc(S*.8,S*.25,1.6,0,7);x.fill();x.fillStyle=C[0];x.fillRect(0,0,S,4);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,0,S,1.2);x.fillStyle=OY.lin(x,0,0,0,(H-GY)*.6,['rgba(0,0,0,0)','rgba(0,0,0,.5)']);x.fillRect(0,0,S,H-GY)});
 const sw=S*.7,sh=S*.8;RT.dik=[1,0].map(up=>OY.tuval(sw+8,sh+8,x=>{x.translate(4,4);if(!up){x.translate(0,sh);x.scale(1,-1)}x.fillStyle=OY.lin(x,0,0,sw,0,['#e8edf2','#9aa4ae','#4d5560']);OY.yol(x,[0,sh,sw/2,0,sw,sh]);x.fill();x.fillStyle='rgba(0,0,0,.25)';OY.yol(x,[sw/2,0,sw,sh,sw/2,sh]);x.fill();x.fillStyle=up?C[0]:C[1];OY.yol(x,[sw/2,0,sw*.62,sh*.24,sw*.38,sh*.24]);x.fill();x.fillStyle='#2a2f36';x.fillRect(-2,sh-3,sw+4,4)}));
 RT.kasa=OY.tuval(S,S,x=>{OY.dose(x,OY.doku('metal','#2c323a','#4a525c',5),0,0,S,S,.3);x.fillStyle=C[0];x.fillRect(0,0,S,3);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,S-3,S,3);x.fillRect(S-2,0,2,S);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,0,2,S);x.fillStyle='#ffb400';OY.yol(x,[S*.15,S*.75,S*.35,S*.75,S*.55,S*.45,S*.35,S*.45]);x.fill();OY.yol(x,[S*.55,S*.75,S*.75,S*.75,S*.95,S*.45,S*.75,S*.45]);x.fill()});
 RT.kup=OY.tuval(S,S,x=>{x.fillStyle='#0a0a0a';x.fillRect(0,0,S,S);x.fillStyle=OY.lin(x,0,0,S,S,['#ffd25a','#ffb400','#e08a00']);x.fillRect(2,2,S-4,S-4);x.fillStyle='#0a0a0a';OY.yol(x,[S*.55,2,S*.8,2,S*.45,S-2,S*.2,S-2]);x.globalAlpha=.16;x.fill();x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(S*.22,S*.28,S*.2,S*.22);x.fillRect(S*.58,S*.28,S*.2,S*.22);x.fillStyle='#0a0a0a';x.fillRect(S*.3,S*.34,S*.1,S*.13);x.fillRect(S*.66,S*.34,S*.1,S*.13);x.fillRect(S*.28,S*.66,S*.44,S*.08);x.fillStyle='rgba(255,255,255,.45)';x.fillRect(2,2,S-4,S*.08)});
 RT.isik=OY.isik(32,C[0],.6);RT.elm=OY.tuval(S*.4,S*.6,(x,w,h)=>{OY.yol(x,[w/2,0,w,h*.42,w/2,h,0,h*.42]);x.fillStyle=C[1];x.fill();OY.yol(x,[w/2,0,w,h*.42,w/2,h*.42]);x.fillStyle=OY.acik(C[1],.45);x.fill();OY.yol(x,[0,h*.42,w/2,h*.42,w/2,h]);x.fillStyle=OY.koyu(C[1],.25);x.fill()});
 RT.yay=OY.tuval(S,S*.4,(x,w,h)=>{x.fillStyle='#3a3f48';x.fillRect(w*.1,h*.55,w*.8,h*.45);x.fillStyle=OY.lin(x,0,0,0,h*.6,['#fff3b0','#ffb400']);OY.rr(x,0,h*.2,w,h*.4,h*.2);x.fill()})}
function render(){
  const th=theme||THEMES[0],t=state==='menu'?performance.now()/1000:tm,pxS=VS*S,C=th.col,bf=1-(((t/spb)%1)+1)%1,X=tt2=>PX+(tt2-t)*pxS,dt=OY.dt();ritimHaz(th);
  x.save();if(shake>0)x.translate((Math.random()-.5)*10*shake,(Math.random()-.5)*10*shake);
  x.drawImage(RT.gok,0,0,W,GY);
  for(const[im,k,y]of[[RT.d1,.06,GY-RT.d1.H],[RT.d2,.15,GY-RT.d2.H]]){const o=((t*pxS*k)%1024+1024)%1024;x.drawImage(im,-o,y,1024,im.H);x.drawImage(im,1024-o,y,1024,im.H);if(W>2048-o)x.drawImage(im,2048-o,y,1024,im.H)}
  const pits=obs.filter(o=>o.type==='pit'||o.type==='pit2').map(o=>[X(o.t)-o.hw*S,X(o.t)+o.hw*S]);
  const off=((t*pxS)%S+S)%S;for(let k=-1;k<W/S+2;k++){const px=k*S-off+PX%S;x.drawImage(RT.zem,px,GY,S,H-GY)}
  for(const [l,r] of pits){if(r<-20||l>W+20)continue;x.fillStyle='#030207';x.fillRect(l,GY-1,r-l,H-GY+2);x.fillStyle=OY.alfa(C[1],.5);x.fillRect(l,GY,4,H-GY);x.fillRect(r-4,GY,4,H-GY)}
  for(const o of obs){const cx=X(o.t);if(cx<-S*5||cx>W+S*5)continue;const w=o.hw*2*S;
    switch(o.type){
      case 'g':{if(o.got){if(!o.fx){o.fx=1;OY.sac(cx,GY-o.hg*S,10,{renk:[C[1],'#fff'],hiz:150,yer:0,omur:.45,boy:3,tip:'isik'})}break}const cy=GY-o.hg*S+Math.sin(t*4+o.t*3)*2;x.drawImage(RT.elm,cx-S*.2,cy-S*.3,S*.4,S*.6);break}
      case 'spike':case 'spike2':case 'spike3':{const n=o.type==='spike'?1:o.type==='spike2'?2:3,sw=S*.7;for(let i=0;i<n;i++)x.drawImage(RT.dik[0],cx+(i-(n-1)/2)*sw-sw/2-4,GY-S*.8-4);break}
      case 'block':{const bh=o.h*S;for(let a=0;a<w-.5;a+=S)for(let b=0;b<bh-.5;b+=S)x.drawImage(RT.kasa,0,0,RT.kasa.width*Math.min(1,(w-a)/S),RT.kasa.height,cx-w/2+a,GY-bh+b,Math.min(S,w-a),S);break}
      case 'pad':{x.drawImage(RT.yay,cx-S*.5,GY-S*.38,S,S*.4);break}
      case 'hang':{hangY=GY-S*1.3-S*.8;x.fillStyle='#4b525c';x.fillRect(cx-1.5,-10,3,hangY+10);x.fillStyle='#2a2f36';x.fillRect(cx-S*.75,hangY-5,S*1.5,7);for(let i=0;i<2;i++)x.drawImage(RT.dik[1],cx+(i-.5)*S*.7-S*.35-4,hangY-2);break}
    }}
  const fx=X(endT);if(state!=='menu'&&fx<W+S*4&&fx>-S*4){const ph=S*5;x.fillStyle='#d8dde2';x.fillRect(fx-3,GY-ph,6,ph);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=((i+j)&1)?'#fff':'#0a0a0a';x.fillRect(fx-S*2+i*S/2,GY-5-j*5,S/2+1,5)}
    x.fillStyle='#ffb400';const fw=S*2,w=Math.sin(performance.now()/180)*5;OY.yol(x,[fx+3,GY-ph,fx+3+fw,GY-ph+fw*.3+w,fx+3,GY-ph+fw*.65]);x.fill();x.fillStyle='#0a0a0a';x.beginPath();x.arc(fx,GY-ph,6,0,7);x.fill()}
  x.globalCompositeOperation='lighter';for(let i=0;i<trail.length;i+=2){const p=trail[i],a=(p.t-(t-.35))/.35;if(a<=0)continue;x.globalAlpha=a*.5;const q=S*1.1*a;x.drawImage(RT.isik,X(p.t)-q/2,GY-p.h*S-S*.5-q/2,q,q)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const air=!grounded&&state!=='menu',cyc=GY-(state==='menu'?0:hS)*S-S/2;
  x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(PX,GY+3,S*.5*(1-Math.min(.6,hS/6)),S*.09,0,0,7);x.fill();
  if(!(t<inv&&Math.floor(performance.now()/90)%2)){x.globalCompositeOperation='lighter';x.globalAlpha=.35+bf*.4;x.drawImage(RT.isik,PX-S*1.1,cyc-S*1.1,S*2.2,S*2.2);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.save();x.translate(PX,cyc);x.rotate(air?rot:0);x.drawImage(RT.kup,-S/2,-S/2,S,S);x.restore()}
  if(flash>0&&!RT.f){OY.sac(PX,cyc,14,{renk:['#ffb400','#fff',C[0]],hiz:220,yer:0,omur:.5,boy:3,tip:'isik'})}RT.f=flash>0;OY.parca(x,dt);
  if(state!=='menu'){const pw=W-130,pr=Math.max(0,Math.min(1,t/endT));x.fillStyle='rgba(0,0,0,.5)';OY.yol(x,[26,10,26+pw,10,20+pw,22,20,22]);x.fill();x.fillStyle='#ffb400';OY.yol(x,[26,10,26+pw*pr,10,20+pw*pr,22,20,22]);x.fill();x.fillStyle='#fff';x.fillRect(20+pw*pr-2,6,5,20)}
  if(state==='play'&&t<2.4){x.globalAlpha=Math.max(0,Math.min(1,(2.4-t)/1));OY.yazi(x,custom&&custom.on?'♪':tt('Seviye')+' '+lvl,W/2,H*.28,W*.12,'#fff','center',900);OY.yazi(x,bpm+' BPM',W/2,H*.28+W*.09,W*.05,'#ffb400','center',800);x.globalAlpha=1}
  for(const p of popups){x.globalAlpha=Math.max(0,1-p.age/1.1);OY.yazi(x,p.t,PX+W*.22,GY-S*4-p.age*40,W*.065,p.col,'center',900);x.globalAlpha=1}
  if(cdEnd){const r=Math.ceil((cdEnd-performance.now())/600);if(r>0){x.fillStyle='rgba(10,10,10,.55)';x.fillRect(0,0,W,H);OY.yazi(x,String(Math.min(3,r)),W/2,H*.45,W*.3,'#ffb400','center',900)}}
  x.restore();
}
function loop(){requestAnimationFrame(loop);if(state!=='menu')update();render()}

/* ===== DURAKLATMA ===== */
function pauseGame(){if(state!=='play'||pz)return;pz=true;holding=false;$('pz').classList.remove('hid');if(AC){try{AC.suspend()}catch(e){}paused=true}}
function resumeGame(){if(!pz)return;$('pz').classList.add('hid');cdEnd=performance.now()+1800;setTimeout(()=>{pz=false;cdEnd=0},1800)}
function showPb(){$('pb').classList.toggle('hid',state!=='play')}
setInterval(showPb,150);
$('pb').addEventListener('click',e=>{e.stopPropagation();pauseGame()});$('pb').addEventListener('pointerdown',e=>e.stopPropagation());
$('pr').onclick=resumeGame;
$('prs').onclick=()=>{pz=false;cdEnd=0;$('pz').classList.add('hid');const cu=custom&&custom.on;setup(cu?1:lvl,cu)};
$('pm').onclick=()=>{pz=false;cdEnd=0;$('pz').classList.add('hid');clearInterval(timer);stopMusic();state='menu';startLvl=lvl;$('ot').textContent='Yaxest Ritim';$('op').innerHTML=document.getElementById('op').dataset.intro||$('op').innerHTML;$('go').textContent='Başla';$('ms').classList.remove('hid');$('ov').classList.remove('hid')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key.toLowerCase()==='p'){if(pz&&!cdEnd)resumeGame();else pauseGame()}});

/* ===== GİRİŞ / ARAYÜZ ===== */
c.addEventListener('pointerdown',e=>{if(pz)return;holding=true;jump();try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
const rel=()=>{holding=false};c.addEventListener('pointerup',rel);c.addEventListener('pointercancel',rel);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(k===' '||k==='arrowup'||k==='w'){if(pz){e.preventDefault();return}if(state==='play'){holding=true;jump()}else if(!$('ov').classList.contains('hid'))$('go').click();e.preventDefault()}
  else if(k==='enter'&&state!=='play'&&!$('ov').classList.contains('hid'))$('go').click()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k===' '||k==='arrowup'||k==='w')holding=false});
let startLvl=1,sel='lofi';
function paintChips(){document.querySelectorAll('.ch').forEach(b=>b.classList.toggle('on',b.dataset.s===sel))}
function pickStyle(s){sel=s;if(s!=='custom'){style=s;try{localStorage.setItem('yr-style',s)}catch(e){}}paintChips()}
sel=style;paintChips();
$('chips').addEventListener('click',e=>{const b=e.target.closest('.ch');if(!b)return;
  if(b.dataset.s==='custom'){if(custom){pickStyle('custom');$('ai').textContent=tt('Tempo')+': '+Math.round(custom.a.bpm)+' BPM'}else $('fi').click();return}
  pickStyle(b.dataset.s);$('ai').textContent=''});
$('fi').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(await loadSong(f))pickStyle('custom')});
function goNext(){
  if(sel==='custom'&&custom){setup(1,true);return}
  if(sel==='custom'&&!custom){sel=style;paintChips()}
  custom&&(custom.on=false);
  if(state==='win'&&!(custom&&custom.on)&&prevSel===sel)setup(lvl+1);else if(state==='over'&&prevSel===sel)setup(lvl);else setup(state==='menu'?startLvl:lvl)}
let prevSel='lofi';
function wrapGo(){const was=state;const cu=sel==='custom'&&custom;
  if(cu){setup(1,true);prevSel=sel;return}
  if(was==='win')setup(lvl+1);else if(was==='over')setup(lvl);else setup(startLvl);prevSel=sel}
$('go').onclick=()=>{if(state==='menu'||state==='over'||state==='win')wrapGo()};
$('nw').onclick=()=>{startLvl=1;if(sel==='custom'&&!custom)sel=style;setup(1)};
$('mt').addEventListener('click',e=>{e.stopPropagation();muted=!muted;$('mt').classList.toggle('sus',muted);try{localStorage.setItem('yr-mute',muted?'1':'0')}catch(_){}if(master)master.gain.value=muted?0:.7});
$('mt').addEventListener('pointerdown',e=>e.stopPropagation());
setInterval(()=>{if(!AC)return;const stop=window.YMENU||document.hidden||pz;
  if(stop&&AC.state==='running'){paused=true;AC.suspend()}else if(!stop&&paused){paused=false;AC.resume()}},120);
if(best>1){startLvl=best;$('go').textContent='Devam et: seviye '+best;$('nw').classList.remove('hid')}
$('op').dataset.intro=$('op').innerHTML;requestAnimationFrame(loop);rs();
