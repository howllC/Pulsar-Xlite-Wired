'use strict'
let testTransport=null
const $=s=>document.querySelector(s), send=(cmd,data={})=>testTransport?testTransport({cmd,...data}):window.chrome.webview.postMessage({cmd,...data}), copy=structuredClone, str=JSON.stringify
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let en=false,t=(a,b)=>en?b:a,tab=0,live=null,p=null,items=[],id=-1,name='',exe='',steps='',armed=false,busy=true,selected=3,notice,auto=false,err='',first=true
const defaults={dpi:[800,1200,3600,7200,12000,16000,20000],keys:[0,0,0,0,0,0,0],stage:0,mask:127,hz:1000,lod:2,ms:4,angle:false,ripple:false}
const icons=[
'M3 12h4l3-8 4 16 3-8h4',
'M12 2a10 10 0 1 0 .01 0 M12 7a5 5 0 1 0 .01 0 M12 1v4m0 14v4M1 12h4m14 0h4',
'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 2v8M5 10h14',
'M3 5h18v14H3zM7 9h.1m3.9 0h.1m3.9 0h.1M7 12h.1m3.9 0h.1m3.9 0h.1M9 15h6',
'M3 6h7l2 2h9v12H3zM3 6V4h6l2 2h8v2',
'M4 12a8 8 0 1 0 2-5L3 10m0-6v6h6M12 7v5l3 2',
'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
'M5 12l4 4L19 6',
'M3 3h14l4 4v14H3zM7 3v7h9V3M7 21v-7h10v7',
'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
'M12 4v16M4 12h16']
const icon=i=>'<svg class="icon" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'
const btn=(label,action,cl='',off=false)=>'<button class="'+cl+'" onclick="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>'
const toggle=(val,fn,off=false,label='')=>'<input type="checkbox" class="toggle" aria-label="'+label+'" onchange="'+fn+'" '+(val?'checked ':'')+(off?'disabled':'')+'>'
const title=()=>t(['Hassasiyet','Sensör','Tuş atamaları','Makrolar','Profiller','Yedekler'],['Sensitivity','Sensor','Button mapping','Macros','Profiles','Backups'])
const keys=()=>t(['Sol tık','Sağ tık','Orta tık','Geri','İleri','Yukarı kaydır','Aşağı kaydır'],['Left click','Right click','Middle click','Back','Forward','Scroll up','Scroll down'])
const actions=()=>({0:t('Varsayılan','Default'),176:keys()[0],177:keys()[1],178:keys()[2],179:keys()[3],180:keys()[4],181:keys()[5],182:keys()[6],191:t('DPI döngüsü','Cycle DPI'),202:t('Devre dışı','Disabled'),'-1':t('Özel • korunuyor','Custom • locked')})
function toast(text){clearTimeout(notice);$('#toast').textContent=text;$('#toast').hidden=false;notice=setTimeout(()=>$('#toast').hidden=true,3200)}
function stable(value){return JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)}
function dirty(){return !!live&&stable(p)!==stable(live)}
function footer(){
 $('#bottom').innerHTML='<div class="grow '+(dirty()?'warn':'muted')+'">'+(busy?t('Fareyle iletişim kuruluyor…','Communicating…'):!live?t('Çevrimdışı düzenleme','Offline editing'):dirty()?t('Uygulanmamış değişiklikler','Pending changes'):icon(7)+' '+t('Fareyle eşleşiyor','In sync'))+'</div>'+btn(t('Geri al','Revert'),'resetDraft()','plain',!dirty())+btn(icon(8)+t('Profili kaydet','Save profile'),'saveProfile()','',busy)+btn(icon(7)+t('Fareye uygula','Apply to mouse'),'apply()','primary',!dirty()||busy)
}
const toN=d=>d<=10000?d/50-1:d/100+99,fromN=n=>n<200?(n+1)*50:(n-99)*100
function changeD(n,repaint=true){
 n=Math.min(299,Math.max(0,Math.round(n)));if(!Number.isFinite(n))return draw()
 p.dpi[p.stage]=fromN(n)
 if(repaint)draw();else{$('#value').value=fromN(n);$('#v'+p.stage).textContent=fromN(n);$('#range').style.setProperty('--v',n/299*100+'%');footer()}
}
function stage(i){p.mask|=1<<i;p.stage=i;draw()}
function dpi(){
 let v=p.dpi[p.stage],n=toN(v)
 return '<section class="card panel"><div class="row between"><h2>'+t('DPI kademeleri','DPI stages')+'</h2><span class="count">0'+(p.stage+1)+' / 07</span></div><div><div class="hero">'+btn('−','changeD(toN(p.dpi[p.stage])-1)')+'<input id="value" aria-label="DPI" type="number" min="50" max="20000" value="'+v+'" onkeydown="if(event.key===\'Enter\')this.blur()" onchange="commitDpi(this)">'+btn('+','changeD(toN(p.dpi[p.stage])+1)')+'</div><input id="range" aria-label="DPI" class="slider" style="--v:'+n/299*100+'%" type="range" min="0" max="299" value="'+n+'" oninput="changeD(+this.value,false)" onchange="draw()"><div class="row between"><small>50 DPI</small><small>20 000 DPI</small></div></div><div class="stages">'+p.dpi.map((d,i)=>'<div class="stage '+(i==p.stage?'on':'')+'"><span class="num">0'+(i+1)+'</span><button onclick="stage('+i+')"><span class="dot" style="background:'+['#5c96ff','#40cfbe','#b08fff','#ffa758','#f77ca9','#f2db6d','#94a5c3'][i]+'"></span><b id="v'+i+'">'+d+'</b><small>DPI</small>'+(p.stage==i?'<span class="badge">'+t('Seçili','Selected')+'</span>':'')+'</button>'+toggle(p.mask&1<<i,'p.mask^=1<<'+i+';draw()',p.stage==i,'DPI '+(i+1))+'</div>').join('')+'</div><small>'+t('Düzenlemek için bir kademe seç. Anahtarlar DPI döngüsünü belirler.','Select a stage to edit. Switches control the DPI cycle.')+'</small></section>'
}
function seg(field,vals,u){return '<div class="seg">'+vals.map(v=>btn(v+' '+u,'p.'+field+'='+v+';draw()',p[field]==v?'sel':'')).join('')+'</div>'}
function sensor(){
 return '<section class="card panel"><div><h2>'+t('Raporlama hızı','Polling rate')+'</h2>'+seg('hz',[125,250,500,1000],'Hz')+'</div><div class="line"><h3>'+t('Kaldırma mesafesi','Lift-off distance')+'</h3>'+seg('lod',[1,2],'mm')+'</div><div class="line"><div class="row between"><h3>'+t('Tıklama gecikmesi','Debounce')+'</h3><span class="count">'+p.ms+' ms</span></div><input aria-label="Debounce" class="slider" style="--v:'+(p.ms-2)/30*100+'%" type="range" min="2" max="32" step="2" value="'+p.ms+'" oninput="this.previousElementSibling.lastChild.textContent=this.value+\' ms\'" onchange="p.ms=+this.value;draw()"><p>'+t('Çift tıklama sorunu yaşarsan süreyi artır.','Increase this delay if clicks register twice.')+'</p></div>'+[['angle',t('Açı düzeltme','Angle snapping'),t('Düz çizgilerde yönü sabitler.','Straightens small deviations.')],['ripple','Ripple Control',t('Yüksek DPI’da titreşimi filtreler.','Filters jitter at high DPI.')]].map(([k,a,b])=>'<div class="line row between"><div><h3>'+a+'</h3><p>'+b+'</p></div>'+toggle(p[k],'p.'+k+'=this.checked;footer()',false,a)+'</div>').join('')+'</section>'
}
function off(){if(armed){armed=false;send('off')}}
function normalize(x){
 if(!x||typeof x.name!='string'||!x.name.trim()||x.name.length>36||typeof x.exe!='string'||x.exe.length>64||x.exe&&!/^[\p{L}\p{N}_ .()+-]+\.exe$/iu.test(x.exe)||typeof x.steps!='string'||!/^[A-Z0-9]{0,24}$/.test(x.steps))throw Error('Profil biçimi / Profile format')
 const q=x.p
 if(!q||!Array.isArray(q.dpi)||q.dpi.length!=7||!q.dpi.every(d=>Number.isInteger(d)&&d>=50&&d<=20000&&Number.isInteger(toN(d)))||!Array.isArray(q.keys)||q.keys.length!=7||!q.keys.every(k=>Number.isInteger(k)&&Object.hasOwn(actions(),k))||!Number.isInteger(q.stage)||q.stage<0||q.stage>6||!Number.isInteger(q.mask)||q.mask<1||q.mask>127||!(q.mask&1<<q.stage)||![125,250,500,1000].includes(q.hz)||![1,2].includes(q.lod)||!Number.isInteger(q.ms)||q.ms%2||q.ms<2||q.ms>32||typeof q.angle!='boolean'||typeof q.ripple!='boolean')throw Error('DPI / Profile')
 return {name:x.name.trim(),exe:x.exe,steps:'',bank:cleanBank(x.bank,x.steps),p:Object.fromEntries(Object.keys(defaults).map(k=>[k,copy(q[k])]))}
}
const current=()=>normalize({name:name.trim()||'Xlite '+(items.length+1),exe:exe.trim(),steps,bank,p})
function protect(){if(live)p.keys=p.keys.map((k,i)=>i<2||live.keys[i]==-1||k==-1?live.keys[i]:k)}
function loadProfile(x,i){off();id=i;name=x.name;exe=x.exe;steps='';bank=cleanBank(x.bank,x.steps);mi=0;recording=false;p=copy(x.p);protect();draw()}
function changed(){return id<0?((live?dirty():stable(p)!==stable(defaults))||str(bank)!=str([freshMacro()])||exe||name):stable({name,exe,steps,bank,p})!==stable(items[id])}
function discard(){return !changed()||confirm(t('Kaydedilmemiş düzenlemeler bırakılsın mı?','Discard unsaved edits?'))}
function choose(i){if(discard())loadProfile(i<0?{name:'',exe:'',steps:'',p:live||defaults}:items[i],i);else draw()}
function create(){if(id<0&&(name||exe)&&!discard())return;recording=false;off();id=-1;name='';exe='';page(4);$('input[maxlength="36"]').focus()}
let stateLocked=false;function persist(){if(stateLocked)return toast(t('Kaydetme kilitli. Önce kitaplığı onar.','Library is read only.'));send('watch',{watch:auto});let text=str({en,items,auto,dark});if(text.length>100000)return toast(t('Kitaplık dolu. Profili dışa aktar.','Library full. Export profile.'));send('save',{text})}
function saveProfile(){if(stateLocked)return toast(t('Kitaplık salt okunur','Library is read only'));try{if(!name.trim()){page(4);$('input[maxlength="36"]').focus();return toast(t('Bir profil adı yazıp kaydet.','Enter a name and save.'))}
 let x=current();if(items.some((v,i)=>i!=id&&(v.name.toLowerCase()==x.name.toLowerCase()||x.exe&&v.exe.toLowerCase()==x.exe.toLowerCase())))return toast(t('Bu ad veya oyun zaten kullanılıyor.','Duplicate name or game.'))
 if(str([...items.filter((_,i)=>i!==id),x]).length>99000)throw Error(t('Kitaplık dolu. Profili dışa aktar.','Library full. Export profile.'));if(id<0){if(items.length>=80)throw Error('Max. 80');id=items.length}items[id]=x;name=x.name;exe=x.exe;persist();draw()}catch(e){toast(e.message)}}
function removeProfile(){if(!stateLocked&&id>=0&&confirm(t('Bu yerel profil silinsin mi?','Delete local profile?'))){items.splice(id,1);id=-1;name=exe=steps='';resetBank();persist();draw()}}
function exportProfile(){try{send('export',{text:JSON.stringify(current(),null,2)})}catch(e){toast(e.message)}}
function resetDraft(){p=copy(live);draw()}
let keepDraft=false;function refresh(){if(busy)return;keepDraft=!live&&!!changed();if(!keepDraft&&!discard())return;off();busy=true;draw();send('read')}
let pendingText='';function apply(){if(busy||!dirty())return;recording=false;pendingText=showChange();off();busy=true;draw();send('apply',{profile:copy(p)})}
window.chrome.webview.addEventListener('message',e=>receive(e.data))
function receive({kind,data}){
 try{
 switch(kind){
 case 'hubError':case 'devices':case 'copied':return supportEvent(kind,data)
 case 'unsupported':live=null;busy=false;recording=false;off();err=t('Uyumlu tek bir Xlite Wired bağla. Fare ve destek için ? düğmesini aç.','Connect one compatible Xlite Wired. Open ? for mouse support.');break
 case 'init':p=copy(defaults);loadState(data);send('watch',{watch:auto});break
 case 'read':case 'applied':busy=false;err=stateLocked?t('Profil kitaplığı okunamadı. Dosyayı korumak için kaydetme durduruldu.','Unreadable library. Saving suspended.') : '';live=copy(data);if(kind==='read'&&keepDraft){keepDraft=false;protect();toast(t('Fare bağlandı. Düzenlemelerin korundu.','Reconnected. Draft kept.'));break}p=copy(data);if(kind=='read'){id=-1;steps=name=exe='';resetBank()}else toast('✓  '+pendingText);break
 case 'usb':if(!data){live=null;busy=false;recording=false;off();err=t('USB bağlantısı kesildi.','USB disconnected.')}else if(!busy){refresh()}return draw()
 case 'front':if(auto&&!document.getElementById("hub")&&!document.getElementById('gameDialog')&&live&&!busy&&!armed&&!recording&&!changed()){let i=items.findIndex(x=>x.exe&&x.exe.toLowerCase()==data.toLowerCase());if(i>=0&&i!==id){loadProfile(items[i],i);toast(items[i].name)}}return
 case 'saved':err='';$('#error').textContent='';return toast(t('Yerel ayarlar kaydedildi.','Saved locally.'))
 case 'exported':return toast(t('Profil dışa aktarıldı.','Exported.'))
 case 'import':{let x=normalize(JSON.parse(data));if(discard())loadProfile(x,-1);break}
 case 'backup':if(discard()){loadProfile({name:t('Yedek','Backup'),exe:'',steps:'',p:data},-1);page(0)}break
 case 'armed':armed=data;{const el=$('#arm');if(el){el.className=armed?'sel':'primary';el.textContent='F'+(mac().hot-111)+t(armed?' devrede · Kapat':' ile etkinleştir',armed?' active · Disable':' · Enable')}}break
 case 'installed':for(const file of data)installed.add(fileKey(file));document.getElementById("gameDialog")?.refresh();return
 case 'gameIcon':if(typeof data.png==='string'&&/^[A-Za-z0-9+/=]+$/.test(data.png)){customIcons.set(fileKey(data.file),'data:image/png;base64,'+data.png);if(tab===4)draw()}return
 case 'game':setGame(data);break
 case 'cancel':busy=false;break
 case 'error':if(busy){live=null;off()}busy=false;err=data;toast(data);break
 }
 draw()
 }catch(e){toast(e.message);if(kind==='init'){stateLocked=true;err=e.message;draw()}}
}
