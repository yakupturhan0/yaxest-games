/* Yaxest yönetim paneli. Satır içi betik yerine ayrı dosyada: sayfa CSP'si 'unsafe-inline' olmadan yalnızca bu siteden gelen betikleri çalıştırır. */
var $=function(i){return document.getElementById(i)},A=window.YXAcct,Y=window.YD;
/* Yönetici olup olmadığına sayfa değil sunucu karar verir: hesap kimliği (uid) sunucunun listesinde olmalı ve doğrulama kodu girilmiş olmalı.
   Sunucunun verdiği 2 saatlik oturum yalnızca bu sekmenin belleğinde (sessionStorage) durur, sekme kapanınca silinir. */
var ASK='yx_yon_oturum';function ses(){try{var o=JSON.parse(sessionStorage.getItem(ASK)||'null'),s=A.state();return o&&s&&o.u===s.uid&&o.exp>Date.now()+6e4?o:null}catch(e){return null}}function sesSet(o){try{if(o)sessionStorage.setItem(ASK,JSON.stringify(o));else sessionStorage.removeItem(ASK)}catch(e){}}
var NOADM='';
var KEYS=[['gold','Diyar altını (oyun içi para)','🪙'],['jeton','Site jetonu (mağaza parası)','🎟️'],['gem','Diyar elması (premium para)','💎']].concat(Object.keys(Y.MATS).map(function(k){return[k,Y.MATS[k].n,Y.MATS[k].ic]}));
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
$('items').innerHTML=KEYS.map(function(k){return'<label class="it"><span>'+esc(k[1])+'</span><input type="number" min="0" max="1000000" data-k="'+k[0]+'" placeholder="0" inputmode="numeric"></label>'}).join('');
var PRE={'Başlangıç':{gold:500,wood:50,stone:50,copper:20},'Madenci':{iron:30,silver:15,i_copper:10,wood:40},'Usta':{i_iron:15,i_silver:10,i_gold:5,gold:2000},'Efsane':{core:2,crystal:10,i_mithril:5,gold:5000},'Site jetonu 500':{jeton:500},'Diyar altını 50.000':{gold:50000},'Site jetonu 5.000':{jeton:5000},'Elmas 100':{gem:100},'Elmas 1.000':{gem:1000}};
$('pre').innerHTML=Object.keys(PRE).map(function(n){return'<button class="alt" data-p="'+n+'" type="button">'+n+'</button>'}).join('');
document.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){clr();var p=PRE[b.dataset.p];Object.keys(p).forEach(function(k){var e=document.querySelector('[data-k="'+k+'"]');if(e)e.value=p[k]})}});
(function(){var o='';Object.keys(YL.CAT).forEach(function(sl){YL.CAT[sl].forEach(function(x){if(x.p>0)o+='<option value="cos.'+sl+'.'+x.id+'">'+esc(x.n)+' ('+sl+', '+x.p+' altın)</option>'})});$('cosel').insertAdjacentHTML('beforeend',o)})();
(function(){var P={pitik:['Pıtık',0],miyav:['Miyav',0],baykus:['Bilge Baykuş',1],robo:['Mini Robo',1],cemile:['Cemile',2],peri:['Ateş Perisi',2],hayalet:['Hayalet Boo',2],ejder:['Mini Ejder',3],altin:['Altın Kaplumbağa',4]},R=['Sıradan','Seçkin','Nadir','Epik','Efsanevi'],o='';Object.keys(P).forEach(function(k){o+='<option value="pet.'+k+'">'+P[k][0]+' ('+R[P[k][1]]+')</option>'});$('petsel').insertAdjacentHTML('beforeend',o)})();
function clr(){document.querySelectorAll('[data-k]').forEach(function(e){e.value=''});$('cosel').value='';$('petsel').value=''}$('clr').onclick=clr;
function isAdm(){return!!ses()}
/* Girişten sonra sunucuya sor: iki adımlı doğrulama kapalıysa oturum hemen gelir, açıksa kod kartı gösterilir */
var SOR=0;function sor(){var s=A.state();if(!s||isAdm()||NOADM||SOR)return;SOR=1;A.token().then(function(t){return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'giris',tok:t.idToken})}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){
  if(r.status===403)NOADM='Bu hesap yönetici değil.';else if(r.ok&&j.a2===0)sesSet({as:'',exp:j.exp,u:t.uid})})})}).catch(function(){}).then(function(){SOR=2;view()})}
function view(){var s=A.state();if(s&&!isAdm()&&!NOADM&&!SOR){sor();}$('login').hidden=!!s;$('a2f').hidden=!(s&&!isAdm()&&!NOADM&&SOR===2);if(s&&!$('a2f').hidden)setTimeout(function(){$('a2k').focus()},0);$('panel').hidden=$('hist').hidden=$('srv').hidden=$('pl').hidden=$('an').hidden=$('bl').hidden=$('sq').hidden=$('bg').hidden=$('om').hidden=$('mh').hidden=$('lg').hidden=!(s&&isAdm());
  $('who').innerHTML=s?(isAdm()?'<b>'+esc(s.email)+'</b> <a href="../hesap/#sifre">Şifre değiştir</a> <button class="alt" id="so" type="button">Çıkış</button>':NOADM?'<span class="er">'+esc(NOADM)+'</span> <button class="alt" id="so" type="button">Çıkış</button>':esc(s.email)+' <button class="alt" id="so" type="button">Çıkış</button>'):'Yönetici hesabıyla giriş yap.';
  if($('so'))$('so').onclick=function(){sesSet(null);NOADM='';A.signOut();SOR=0;view()};if(s&&isAdm()){hist();startSrv()}}
$('go').onclick=function(){$('le').textContent='';sesSet(null);NOADM='';SOR=0;A.signIn($('em').value.trim(),$('pw').value).then(view).catch(function(e){$('le').textContent=e.msg||'Giriş başarısız'})};
$('a2g').onclick=function(){var k=($('a2k').value||'').replace(/\s/g,'');$('a2e').textContent='';if(!/^\d{6}$/.test(k)){$('a2e').textContent='6 haneli kodu gir.';return}$('a2g').disabled=true;
  A.token().then(function(s){return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op:'giris',tok:s.idToken,kod:k})}).then(function(r){return r.json().catch(function(){return{err:'Yanıt okunamadı'}}).then(function(j){
    if(r.status===403){NOADM=j.e2==='ayar'?'İki adımlı doğrulama sunucuda henüz ayarlanmamış.':'Bu hesap yönetici değil.';return}if(!r.ok||!j.as)throw new Error(j.err||('HTTP '+r.status));sesSet({as:j.as,exp:j.exp,u:s.uid})})})})
   .then(function(){$('a2k').value='';view()}).catch(function(e){$('a2e').textContent=e.message||'Doğrulanamadı'}).then(function(){$('a2g').disabled=false})};
$('a2k').onkeydown=function(e){if(e.key==='Enter')$('a2g').click()};
$('all').onchange=function(){$('to').disabled=$('all').checked};
$('send').onclick=function(){var items={},n=0;document.querySelectorAll('[data-k]').forEach(function(e){var v=Math.floor(+e.value);if(v>0){items[e.dataset.k]=Math.min(v,1e6);n++}});
  if($('cosel').value){items[$('cosel').value]=1;n++}if($('petsel').value){items[$('petsel').value]=1;n++}var all=$('all').checked,nick=$('to').value.trim();if(!n){$('st').innerHTML='<span class="er">En az bir kalem gir.</span>';return}if(!all&&!nick){$('st').innerHTML='<span class="er">Oyuncu adı gir ya da “Herkese”yi seç.</span>';return}
  if(all&&!confirm('Hediye TÜM oyunculara gidecek. Emin misin?'))return;$('send').disabled=true;$('st').textContent='Gönderiliyor…';
  var gmsg=$('msg').value.trim()||'Yaxest\'ten hediye! 🎁';
  if(!all&&window.__admGive){/* tek oyuncu: sunucu üzerinden anında teslim (çevrimiçiyse hemen, değilse girişte) */
    var it2={},g2=0;Object.keys(items).forEach(function(k){if(k==='gold')g2=items[k];else if(Y.MATS[k])it2['m:'+k]=items[k];else it2[k]=items[k]});
    window.__admGive({op:'give',q:nick,g:g2,it:it2,msg:gmsg}).then(function(j){if(j&&j.err)throw new Error(j.err);$('st').innerHTML='<span class="ok">Gönderildi → '+esc(nick)+(j.sent?' · oyuncu çevrimiçi, <b>anında teslim edildi</b>.':' · çevrimdışı, girişte uygulanır.')+'</span>';clr();$('send').disabled=false}).catch(function(){$('st').textContent='Sunucu yanıt vermedi, klasik hediye olarak gönderiliyor…';classic()});return}
  classic();
  function classic(){
  A.sendGift({nick:all?'*':nick,items:items,msg:$('msg').value.trim()||'Yaxest\'ten hediye! 🎁'}).then(function(){$('st').innerHTML='<span class="ok">Gönderildi → '+(all?'herkes':esc(nick))+'. Oyuncu oyuna girince alır.</span>';clr();hist()}).catch(function(e){var m=e.message;$('st').innerHTML='<span class="er">'+(m==='NONICK'?'Bu takma adda oyuncu bulunamadı (adın kilitli olması gerekir).':m==='DENIED'?'İzin yok: Firestore kuralına gifts bölümü eklenmemiş olabilir.':'Gönderilemedi.')+(e.detail?'<br><small>Ayrıntı: '+esc(e.detail)+'</small>':'')+'</span>'}).then(function(){$('send').disabled=false})}};
function hist(){A.listGifts().then(function(l){if(!l.length){$('tb').textContent='Henüz hediye yok.';return}
  $('tb').innerHTML='<table><tr><th>Kime</th><th>İçerik</th><th>Durum</th><th></th></tr>'+l.map(function(g){var it=Object.keys(g.items||{}).map(function(k){var m=Y.MATS[k];return(g.items[k])+'× '+(k==='gold'?'Diyar altını':k==='jeton'?'Jeton':k==='gem'?'Elmas':k.indexOf('pet.')===0?'Yoldaş: '+k.slice(4):m?m.n:k.indexOf('cos.')===0?'Kostüm '+k.split('.')[2]:k)}).join(', ');
   return'<tr><td>'+esc(g.nick)+'</td><td>'+esc(it)+'<br><span class="mute">'+esc(g.msg||'')+'</span></td><td>'+(g.uid==='*'?'Herkes':g.claimed?'<span class="ok">Alındı</span>':'Bekliyor')+'</td><td>'+(!g.claimed?'<button class="teh" data-d="'+g.id+'" type="button">Sil</button>':'')+'</td></tr>'}).join('')+'</table>';
  document.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){if(!confirm('Bu hediye silinsin mi? Oyuncu henüz almadıysa artık alamaz.'))return;A.delGift(b.dataset.d).then(hist)}})}).catch(function(e){$('tb').innerHTML='<span class="er">Liste okunamadı'+(e.detail?': '+esc(e.detail):' (kural eklenmemiş olabilir)')+'</span>'})}
/* ===== Sunucu yönetimi (Worker /adm) ===== */
var API='https://dunya.yaxestgames.com/adm',WN=['Gün Doğumu','Kızıl Vadi','Kurt Geçidi','Zirve','Yıldız Ovası'],cur=null;
window.__admGive=function(o){return api(o)};function api(o){return A.token().then(function(s){var v=ses();o.tok=s.idToken;o.as=v&&v.as;return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json().catch(function(){return{err:'Yanıt okunamadı'}}).then(function(j){if(r.status===401&&j.e2==='kod'){sesSet(null);view()}if(!r.ok||j.err)throw new Error(j.err||('HTTP '+r.status));return j})})})}
function ago(t){var m=Math.round((Date.now()-t)/60000);return m<1?'az önce':m<60?m+' dk önce':m<1440?Math.round(m/60)+' sa önce':Math.round(m/1440)+' gün önce'}
function fdt(t){return t?new Date(t).toLocaleString('tr-TR'):'kalıcı'}
var WL=[],T={};
function itemName(k){var a=k.split(':');if(a[0]==='m')return(Y.MATS[a[1]]||{n:a[1]}).n;if(a[0]==='r')return(window.YR&&YR.R[a[1]]?YR.R[a[1]].n:'Rün '+a[1]);return k}
function invHtml(d){
  var h=function(t,l){return l.length?'<h4>'+t+'</h4><div class="chips">'+l.map(function(x){return'<span class="et">'+x+'</span>'}).join('')+'</div>':''};
  var m=Object.keys(d.mats||{}).map(function(k){var q=Y.MATS[k];return esc((q?q.n:k)+' ×'+d.mats[k])});
  var r=Object.keys(d.rn||{}).map(function(k){return esc(itemName('r:'+k)+' ×'+d.rn[k])});
  var w=(d.ow||[]).map(function(x){var a=x.split(':'),W=Y.WEAPONS[a[0]]&&Y.WEAPONS[a[0]][+a[1]];return esc(W?W.n:x)});
  var z=(d.oz||[]).map(function(x){var a=x.split(':'),W=Y.ARMOR[a[0]]&&Y.ARMOR[a[0]][+a[1]];return esc(W?W.n:x)});
  var e=Object.keys(d.pe||{}).map(function(k){var P=Y.PETD[k];return esc((P?P.n:k)+' yumurtası ×'+d.pe[k])});
  return h('Malzemeler',m)+h('Rünler',r)+h('Silahlar (sahip olunan)',w)+h('Zırhlar (sahip olunan)',z)+h('Yoldaş yumurtaları',e)||'<p class="mute">Envanter boş.</p>'}
function itemOpts(t){var o=[],k;
  if(t==='m')Object.keys(Y.MATS).forEach(function(k){o.push(['m:'+k,Y.MATS[k].n])});
  else if(t==='r'&&window.YR)Object.keys(YR.R).forEach(function(k){o.push(['r:'+k,YR.R[k].n])});
  else if(t==='w')Object.keys(Y.WEAPONS).forEach(function(c){Y.WEAPONS[c].forEach(function(x,i){if(i>0)o.push(['w:'+c+':'+i,x.n+' (Sv '+x.lv+')'])})});
  else if(t==='z')Object.keys(Y.ARMOR).forEach(function(c){Y.ARMOR[c].forEach(function(x,i){if(i>0)o.push(['z:'+c+':'+i,x.n+' (Sv '+x.lv+')'])})});
  else if(t==='e')Object.keys(Y.PETD).forEach(function(k){o.push(['e:'+k,Y.PETD[k].n+' yumurtası'])});
  return o.map(function(x){return'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')}
function renderPl(r,note){cur=r;var d=r.sn&&r.sn.d,on=r.on,b=r.ban&&(!r.ban.until||r.ban.until>Date.now())?r.ban:null,mt=r.mt&&r.mt>Date.now()?r.mt:0;
  var h='<div class="kim"><div><b class="ad">'+esc(r.n||'?')+'</b> <span class="mute">'+esc(r.pk)+'</span><br>'+
   (on?'<span class="nok ok">Çevrimiçi</span> · '+esc(WN[on.w-1]||('Dünya '+on.w))+' · Sv '+on.lv+(on.cg?' · ['+esc(on.cg)+']':'')+' · IP '+esc(on.ip||'?'):'<span class="nok mute">Çevrimdışı</span>')+
   (r.cl?'<br><span class="mute">Klan: '+esc(r.cl)+'</span>':'')+'<br><span class="mute">Düello '+(r.w||0)+' G / '+(r.l||0)+' M</span>'+
   (b?'<br><span class="er">Yasaklı: '+esc(b.reason||'—')+' · bitiş: '+fdt(b.until)+'</span>':'')+(mt?'<br><span class="er">Susturulmuş · '+fdt(mt)+'</span>':'')+
   ((r.q||[]).length?'<br><span class="mute">Teslim bekleyen '+r.q.length+' işlem var</span>':'')+'</div></div>';
  if(d){h+='<h3>Oyundaki durum <small>('+ago(r.sn.t)+' bildirildi, oyuncu tarafından)</small></h3><div class="chips"><span class="et">Sv '+d.lv+' '+esc(d.cls||'')+'</span><span class="et">'+d.gold+' altın</span><span class="et">Silah T'+d.wt+', zırh T'+d.at+'</span></div>'+invHtml(d)}
  else h+='<p class="mute">Bu oyuncudan henüz envanter bilgisi gelmedi (oyuna girip ~2 dk kalınca görünür).</p>';
  h+='<div class="blok"><h3>Eşya ver / al</h3><div class="row"><select id="ity" aria-label="Eşya türü"><option value="m">Malzeme</option><option value="r">Rün</option><option value="w">Silah</option><option value="z">Zırh</option><option value="e">Yoldaş yumurtası</option></select><select id="iit" aria-label="Eşya">'+itemOpts('m')+'</select><input id="iq" class="az" type="number" min="1" value="1" aria-label="Adet"><button id="igv" type="button">Ver</button><button id="itk" class="teh ayri" type="button">Al</button></div>'+
   '<h3>Altın</h3><div class="row"><input id="gq" type="number" min="1" placeholder="Miktar" aria-label="Altın miktarı"><button id="ggv" type="button">Ver</button><button id="gtk" class="teh ayri" type="button">Al</button></div>'+
   '<h3>Oyuncuya özel mesaj</h3><div class="row"><input id="pm" maxlength="140" placeholder="Mesaj" aria-label="Oyuncuya özel mesaj"><button id="pms" class="alt" type="button">Gönder</button></div></div>'+
   '<div class="blok tehlike"><h3>Seviye ayarla</h3><p class="mute">XP sıfırlanır.</p><div class="row"><input id="lq" type="number" min="1" max="150" placeholder="1-150" aria-label="Seviye"><button id="lgo" class="teh" type="button">Ayarla</button></div>'+
   '<h3>Yasakla</h3><div class="row"><select id="bm" aria-label="Yasak süresi"><option value="60">1 saat</option><option value="1440">1 gün</option><option value="10080">7 gün</option><option value="43200">30 gün</option><option value="0">Kalıcı</option></select><input id="br" placeholder="Sebep" aria-label="Yasak sebebi" maxlength="120"><button id="bgo" class="teh" type="button">Yasakla</button><button id="bun" class="alt ayri" type="button">Yasağı kaldır</button></div>'+
   '<h3>Sustur ya da at</h3><div class="row"><select id="mm" aria-label="Susturma süresi"><option value="10">10 dk</option><option value="60">1 saat</option><option value="1440">1 gün</option><option value="10080">7 gün</option></select><button id="mgo" class="teh" type="button">Sustur</button><button id="mun" class="alt" type="button">Susturmayı kaldır</button><button id="kgo" class="teh ayri" type="button">Sunucudan at</button></div></div>'+
   '<p id="pst" class="durumu" role="status"></p>';
  $('pd').innerHTML=h;var st=function(t,ok){$('pst').innerHTML='<span class="'+(ok?'ok':'er')+'">'+esc(t)+'</span>'};if(note)st(note,1);
  $('ity').onchange=function(){$('iit').innerHTML=itemOpts($('ity').value)};
  function act(o,okMsg,ask){if(ask&&!confirm(ask))return;st('Gönderiliyor…',1);o.q=r.pk;api(o).then(function(j){st(okMsg+(j.sent?' (oyuncu çevrimiçi, anında uygulandı)':' (çevrimdışı: girişte uygulanır)'),1);setTimeout(function(){find(r.pk,1,okMsg+(j.sent?' (anında uygulandı)':' (girişte uygulanır)'))},300)}).catch(function(e){st(e.message,0)})}
  var qn=function(){return Math.max(1,Math.floor(+$('iq').value)||1)};
  $('igv').onclick=function(){var it={};it[$('iit').value]=qn();act({op:'give',it:it,msg:'Yönetici hediyesi'},'Eşya verildi')};
  $('itk').onclick=function(){var it={};it[$('iit').value]=qn();act({op:'take',it:it,msg:'Yönetici düzenlemesi'},'Eşya alındı','Oyuncudan '+qn()+'× '+$('iit').selectedOptions[0].text+' alınacak. Emin misin?')};
  $('ggv').onclick=function(){var g=Math.floor(+$('gq').value);if(g>0)act({op:'give',g:g,msg:'Yönetici hediyesi'},'Altın verildi')};
  $('gtk').onclick=function(){var g=Math.floor(+$('gq').value);if(g>0)act({op:'take',g:g,msg:'Yönetici düzenlemesi'},'Altın alındı',g+' altın alınacak. Emin misin?')};
  $('lgo').onclick=function(){var v=Math.floor(+$('lq').value);if(v>=1&&v<=150)act({op:'setlv',v:v,msg:'Yönetici'},'Seviye ayarlandı','Seviye '+v+' yapılacak, XP sıfırlanacak. Emin misin?')};
  $('bgo').onclick=function(){act({op:'ban',mins:+$('bm').value,reason:$('br').value.trim()},'Yasaklandı','“'+(r.n||r.pk)+'” yasaklanacak ve sunucudan atılacak. Emin misin?')};
  $('bun').onclick=function(){act({op:'unban'},'Yasak kaldırıldı','Bu oyuncunun yasağı kaldırılsın mı?')};
  $('mgo').onclick=function(){act({op:'mute',mins:+$('mm').value},'Susturuldu','Oyuncu '+$('mm').selectedOptions[0].textContent+' susturulsun mu?')};
  $('mun').onclick=function(){act({op:'unmute'},'Susturma kaldırıldı','Susturma kaldırılsın mı?')};
  $('kgo').onclick=function(){act({op:'kick'},'Atıldı','Oyuncu sunucudan atılacak (yeniden girebilir). Emin misin?')};
  $('pms').onclick=function(){var m=$('pm').value.trim();if(m)act({op:'msg',m:m},'Mesaj gönderildi')}}
function find(q,keep,note){if(!keep)$('pd').innerHTML='<span class="mute">Aranıyor…</span>';return api({op:'find',q:q}).then(function(r){renderPl(r,note)}).catch(function(e){$('pd').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
function srv(){api({op:'online'}).then(function(j){var f=($('srvf').value||'').toLocaleLowerCase('tr'),l=j.list.filter(function(x){return!f||x.n.toLocaleLowerCase('tr').indexOf(f)>=0}).sort(function(a,b){return a.w-b.w||a.n.localeCompare(b.n)});
  var c={};j.list.forEach(function(x){c[x.w]=(c[x.w]||0)+1});$('srvn').textContent='Toplam '+j.list.length+': '+[1,2,3,4,5].map(function(w){return WN[w-1]+' '+(c[w]||0)}).join(', ');
  $('srvt').innerHTML=l.length?'<table><tr><th>Dünya</th><th>Oyuncu</th><th>Sv</th><th>Klan</th><th>IP</th><th></th></tr>'+l.map(function(x){return'<tr><td>'+esc(WN[x.w-1]||x.w)+'</td><td><b>'+esc(x.n)+'</b>'+(x.mu>Date.now()?' <span class="er">susturulmuş</span>':'')+'</td><td>'+x.lv+'</td><td>'+esc(x.cg)+'</td><td class="mute">'+esc(x.ip)+'</td><td><button class="alt" data-f="'+esc(x.pk)+'" type="button">Yönet</button></td></tr>'}).join('')+'</table>':'Çevrimiçi oyuncu yok.';
  document.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){$('pq').value=b.dataset.f;find(b.dataset.f);$('pl').scrollIntoView({behavior:'smooth'})}})}).catch(function(e){$('srvt').innerHTML='<span class="er">'+esc(e.message)+' (sunucu güncel değil olabilir)</span>'})}
function bans(){api({op:'bans'}).then(function(j){var k=Object.keys(j.bans||{}).filter(function(p){var b=j.bans[p];return!b.until||b.until>Date.now()});$('blt').innerHTML=k.length?'<table><tr><th>Oyuncu</th><th>Sebep</th><th>Bitiş</th><th></th></tr>'+k.map(function(p){var b=j.bans[p];return'<tr><td>'+esc(b.n)+'</td><td>'+esc(b.reason||'—')+'</td><td>'+fdt(b.until)+'</td><td><button class="alt" data-u="'+esc(p)+'" type="button">Kaldır</button></td></tr>'}).join('')+'</table>':'Yasaklı oyuncu yok.';
  document.querySelectorAll('[data-u]').forEach(function(b){b.onclick=function(){if(!confirm('Bu oyuncunun yasağı kaldırılsın mı?'))return;api({op:'unban',q:b.dataset.u}).then(bans).then(lg)}})}).catch(function(e){$('blt').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
function sus(){api({op:'sus'}).then(function(j){var k=Object.keys(j.sus||{});$('sqt').innerHTML=k.length?'<table><tr><th>Oyuncu</th><th>Neden</th><th>Zaman</th><th></th></tr>'+k.map(function(p){var b=j.sus[p];return'<tr><td>'+esc(b.n)+'</td><td>'+esc(b.why||'—')+'</td><td>'+fdt(b.t)+'</td><td><button class="alt" data-sq="'+esc(p)+'" type="button">Temize çıkar</button></td></tr>'}).join('')+'</table>':'Karantinada hesap yok.';
  document.querySelectorAll('[data-sq]').forEach(function(b){b.onclick=function(){if(!confirm('Hesap temize çıkarılsın mı? Pazar ve takas yeniden açılır.'))return;api({op:'unsus',q:b.dataset.sq}).then(sus).then(lg)}})}).catch(function(e){$('sqt').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
function pc(o){return o&&o.n?'<b>%'+Math.round(o.r/o.n*100)+'</b> <span class="mute">('+o.r+'/'+o.n+')</span>':'<span class="mute">–</span>'}
function misafir(){api({op:'misafir'}).then(function(j){var g=(j.gunler||[]).slice().reverse(),dt=function(d){return new Date(d*864e5-3*36e5+12*36e5).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})};
  var yz=function(a,b){return b?'%'+Math.round(a*100/b):'–'};
  if(!g.length){$('mht').innerHTML='<p>Henüz misafir yok. Biri "Hemen oyna"ya bastığında burada görünür.</p>';return}
  var oz=function(t,x){return '<div class="sy"><span class="mute">'+t+'</span><b>'+x.b+' → '+x.s3+' → '+x.c+' → '+x.k+'</b><small>Sv3 '+yz(x.s3,x.b)+' · kayıt '+yz(x.k,x.b)+' (Sv3\'ten '+yz(x.k,x.s3)+')</small></div>'};
  var h='<div class="sayilar">'+oz('Son 7 gün',j.h7)+oz('Son 30 gün',j.h30)+'</div><p class="mute">başladı → Sv3 → "Hesap aç"a bastı → hesap açtı</p>';
  h+='<div class="tablo"><table class="sayi-t"><tr><th>Gün</th><th>Başladı</th><th>Sv3</th><th>Tıkladı</th><th>Hesap</th><th>Oran</th></tr>';
  g.slice(0,21).forEach(function(x){h+='<tr><td>'+dt(x.d)+'</td><td>'+x.b+'</td><td>'+x.s3+'</td><td>'+x.c+'</td><td>'+x.k+'</td><td>'+yz(x.k,x.b)+'</td></tr>'});
  $('mht').innerHTML=h+'</table></div>'}).catch(function(e){$('mht').textContent='Okunamadı: '+((e&&e.message)||e)})}
function olcum(){api({op:'olcum'}).then(function(j){var g=(j.gunler||[]).slice().reverse(),dt=function(d){return new Date(d*864e5-3*36e5+12*36e5).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})};
  if(!g.length){$('omt').innerHTML='<p>Henüz ölçüm yok. Oyuncular dünyaya bağlandıkça burada görünür.</p>';return}
  var s7=g.filter(function(x){return x.d>j.today-7}),a7=s7.reduce(function(s,x){return s+x.aktif},0),m7=s7.reduce(function(s,x){return s+x.dk},0);
  var h='<div class="sayilar"><div class="sy"><b>'+(g[0].d===j.today?g[0].aktif:0)+'</b><span class="mute">bugün aktif</span></div><div class="sy"><b>'+(j.haftalik||0)+'</b><span class="mute">son 7 gün tekil</span></div><div class="sy"><b>'+(a7?Math.round(m7/a7):0)+' dk</b><span class="mute">oyuncu başı günlük</span></div></div>';
  h+='<table class="sayi-t"><tr><th>Gün</th><th>Aktif</th><th>Yeni</th><th>Dk / oyuncu</th><th>Oturum</th><th>D1</th><th>D7</th></tr>'+g.map(function(x){return'<tr><td>'+dt(x.d)+(x.d===j.today?' <span class="mute">(bugün)</span>':'')+'</td><td>'+x.aktif+'</td><td>'+x.yeni+'</td><td>'+(x.aktif?Math.round(x.dk/x.aktif):0)+'</td><td>'+x.oturum+'</td><td>'+pc(x.d1)+'</td><td>'+pc(x.d7)+'</td></tr>'}).join('')+'</table>';
  $('omt').innerHTML=h}).catch(function(e){$('omt').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
var bgArm=0;function bugs(){api({op:'bugs'}).then(function(j){var b=j.bugs||[],r=j.rp||[],h='';
  h+='<p class="mute">Bildirim: oyuncunun yazdığı. Otomatik: oyunun yakaladığı hata, yanında tekrar sayısı.</p>';
  h+=b.length?'<table><tr><th>Zaman</th><th>Tür</th><th>Rapor</th><th>Oyuncu · Durum</th></tr>'+b.map(function(x){return'<tr><td>'+fdt(x.t)+'</td><td>'+(x.k==='u'?'<b>Bildirim</b>':'Otomatik')+(x.c>1?' ×'+x.c:'')+'</td><td>'+esc(x.m)+(x.s?'<br><span class="mute">'+esc(x.s)+'</span>':'')+'</td><td>'+esc(x.fn||'?')+'<br><span class="mute">'+esc(x.at||'')+'<br>'+esc(x.d||'')+' · v'+esc(x.v||'?')+' · D'+esc(String(x.w||''))+'</span></td></tr>'}).join('')+'</table>':'<p>Hata raporu yok.</p>';
  h+='<h3>Oyuncu şikayetleri</h3>'+(r.length?'<table><tr><th>Zaman</th><th>Şikayet eden</th><th>Şikayet edilen</th><th>Neden</th></tr>'+r.map(function(x){return'<tr><td>'+fdt(x.t)+'</td><td>'+esc(x.fn||'?')+'</td><td>'+esc(x.k||'?')+'</td><td>'+esc(x.why||'—')+'</td></tr>'}).join('')+'</table>':'<p class="mute">Şikayet yok.</p>');
  $('bgt').innerHTML=h}).catch(function(e){$('bgt').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
function lg(){api({op:'log'}).then(function(j){$('lgt').innerHTML=j.log.length?'<table><tr><th>Zaman</th><th>İşlem</th><th>Oyuncu</th><th>Ayrıntı</th></tr>'+j.log.map(function(x){return'<tr><td>'+fdt(x.t)+'</td><td>'+esc(x.op)+'<br><span class="mute">'+esc((x.by||'').split('@')[0])+'</span></td><td>'+esc(x.n||'')+'</td><td class="mute">'+esc(x.d||'')+'</td></tr>'}).join('')+'</table>':'Kayıt yok.'}).catch(function(e){$('lgt').innerHTML='<span class="er">'+esc(e.message)+'</span>'})}
$('srvr').onclick=srv;$('srvf').oninput=srv;$('pgo').onclick=function(){var q=$('pq').value.trim();if(q)find(q)};$('pq').onkeydown=function(e){if(e.key==='Enter')$('pgo').click()};
$('ans').onclick=function(){var m=$('anm').value.trim();if(!m||!confirm('Duyuru tüm oyunculara gidecek:\n\n'+m))return;api({op:'ann',m:m}).then(function(j){$('anst').innerHTML='<span class="ok">Yayınlandı ('+j.sent+' oyuncuya).</span>';$('anm').value='';lg()}).catch(function(e){$('anst').innerHTML='<span class="er">'+esc(e.message)+'</span>'})};
var srvT=0;function startSrv(){srv();bans();sus();bugs();olcum();misafir();lg();if(!bgArm){bgArm=1;$('bgr').onclick=bugs;$('omr').onclick=olcum;$('mhr').onclick=misafir;$('bgc').onclick=function(){if($('bgc').dataset.ok!=='1'){$('bgc').dataset.ok='1';$('bgc').textContent='Emin misin? Tekrar bas';setTimeout(function(){$('bgc').dataset.ok='';$('bgc').textContent='Raporları temizle'},4000);return}api({op:'bugclr'}).then(bugs).then(lg)}}clearInterval(srvT);srvT=setInterval(function(){if($('srva').checked&&!document.hidden&&!$('srv').hidden)srv()},20000)}

/* Bölümler: yalnız görünüm; hangi kartın açılacağına yine view() karar verir */
(function(){var B=[].slice.call(document.querySelectorAll('#yt button')),S=document.querySelectorAll('.sek');
function ac(k){if(!B.some(function(b){return b.dataset.s===k}))k='oyuncu';S.forEach(function(e){e.hidden=e.dataset.s!==k});B.forEach(function(b){if(b.dataset.s===k){b.setAttribute('aria-current','page');$('yt').scrollLeft=b.offsetLeft-$('yt').clientWidth/2+b.offsetWidth/2}else b.removeAttribute('aria-current')})}
B.forEach(function(b){b.onclick=function(){ac(b.dataset.s);try{history.replaceState(null,'','#'+b.dataset.s)}catch(e){}scrollTo(0,0)}});ac(location.hash.slice(1))})();
view();
