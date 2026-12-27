let dark=false
const panelIds=['device','device','mapping','automation','games','history']
const navItems=[0,2,4,3,5]
const navTitle=i=>i===0?t('Fare','Mouse'):i===2?t('Tuşlar','Buttons'):title()[i]
function go(i){page(i);document.querySelector('[data-nav="'+tab+'"]')?.focus({preventScroll:true})}
function updateNav(){
 document.querySelectorAll('[data-nav]').forEach(b=>{
  const active=+b.dataset.nav===tab
  b.classList.toggle('sel',active)
  if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 })
}
function page(i){
 recording=false
 tab=navItems.includes(i)?i:0
 draw()
 $('.screen').scrollTop=0
}
function theme(){dark=!dark;persist();draw()}
function draw(){
 if(!p)return
 closePopup();stopPreview()
 const sc=$('.screen'),y=sc.scrollTop
 document.documentElement.lang=en?'en':'tr'
 document.documentElement.classList.toggle('night',dark)
 document.body.classList.toggle('busy',busy)
 $('#error').textContent=err
 $('#top').innerHTML='<div class="brand"><svg width="31" height="31" viewBox="0 0 24 24" aria-hidden="true" style="filter:drop-shadow(0 1px 2px #21487360)"><defs><linearGradient id="headerMetal" x2="0" y2="1"><stop stop-color="#9da4b0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path stroke="url(#headerMetal)" stroke-width="4" d="M4.5 4.2 19.1 20 M19.5 4.2 4.9 20"/></svg><h1>XLite</h1></div><nav>'+navItems.map(i=>'<button data-nav="'+i+'" class="plain" onclick="go('+i+')">'+navTitle(i)+'</button>').join('')+'</nav><span class="grow"></span><button class="plain hubBtn" aria-label="'+t('Fare ve destek','Mouse & support')+'" title="'+t('Fare ve destek','Mouse & support')+'" onclick="openSupport()">?</button><button class="plain" title="'+t('Tema değiştir','Toggle theme')+'" onclick="theme()">'+(dark?'☀':'☾')+'</button>'+btn(en?'EN':'TR','en=!en;persist();draw()','plain locale')+controls
 if($('#connecting'))$('#connecting').textContent=live?t('Xlite bağlandı','Xlite connected'):busy?t('USB bağlantısı kontrol ediliyor…','Checking USB connection…'):t('Çevrimdışı','Offline')
 const profile='<select aria-label="Profile" onchange="choose(+this.value)"><option value="-1">'+t('Cihaz ayarları','Device settings')+'</option>'+items.map((v,i)=>'<option value="'+i+'" '+(i===id?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select>'
 const heading='<div class="deviceHead row"><div class="grow"><h2>'+(live?'Pulsar Xlite':t('Xlite taslağı','Xlite draft'))+'</h2><p>PAW3370 · USB · '+t('Beyaz','White')+'</p></div><span class="'+(live?'status':'muted')+'"><i class="led '+(live?'green':'')+'"></i>'+(live?t('Bağlı','Connected'):t('Çevrimdışı','Offline'))+'</span><button class="plain smallbtn" aria-label="'+t('Fareden oku','Read mouse')+'" title="'+t('Fareden oku','Read mouse')+'" onclick="refresh()">'+icon(6)+'</button>'+profile+'<button class="smallbtn" title="'+t('Yeni profil','New profile')+'" onclick="create()">'+icon(10)+'</button></div>'
 const photo='<div class="card visual"><div class="scene"><div class="mousebox">'+$('#art').innerHTML+pinsUI()+'</div></div><small class="photoHint">'+t('Atama için numaraya sağ tıkla','Right-click a number to assign')+'</small><div class="stats">'+[[live?.dpi[live.stage],'DPI'],[live?.hz,'Hz'],[live?.ms,'ms']].map(([n,u])=>'<div><strong>'+(n??'—')+'</strong><small>'+u+'</small></div>').join('')+'</div></div>'
 const body=tab===0?heading+'<div class="trio">'+photo+dpi()+sensor()+'</div>':
  tab===2?photo+bindings():tab===3?macros():tab===4?profiles():backups()
 $('#content').innerHTML='<section class="view" id="'+panelIds[tab]+'" aria-label="'+navTitle(tab)+'">'+body+'</section>'
 sc.scrollTop=y;updateNav();footer();if(recording)$('#pad')?.focus({preventScroll:true})
}
$('.screen').addEventListener('scroll',closePopup.bind(null,false),{passive:true})
function commitDpi(el){
 let v=el.valueAsNumber,n=Number.isFinite(v)?Math.round(toN(v)):toN(p.dpi[p.stage])
 n=Math.max(0,Math.min(299,n));changeD(n,false);$('#range').value=n
}
function loadState(raw){
 if(!raw)return
 let state=JSON.parse(raw)
 if(!Array.isArray(state.items)||state.items.length>80)throw Error('Profil kitaplığı okunamadı.')
 const decoded=state.items.map(normalize)
 en=state.en===true;auto=state.auto===true;dark=state.dark===true;items=decoded
}
function showChange(){
 const a=live,b=p,changes=[]
 function add(key,label,unit=''){if(a[key]!==b[key])changes.push(label+'  '+a[key]+unit+' → '+b[key]+unit)}
 if(a.stage!==b.stage||a.dpi[a.stage]!==b.dpi[b.stage])changes.push('DPI  '+a.dpi[a.stage]+' → '+b.dpi[b.stage])
 add('ms',t('Gecikme','Debounce'),' ms');add('hz',t('Raporlama hızı','Polling'),' Hz');add('lod','LOD',' mm')
 if(str(a.keys)!==str(b.keys))changes.push(t('Tuş atamaları güncellendi','Bindings updated'))
 if(a.ripple!==b.ripple||a.angle!==b.angle)changes.push(t('Sensör güncellendi','Sensor updated'))
 if(!changes.length)changes.push(t('DPI kademeleri güncellendi','DPI stages updated'))
 return changes[0]+(changes.length>1?'  +'+(changes.length-1):'')
}
