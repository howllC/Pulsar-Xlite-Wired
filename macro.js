const freshMacro=(n=1)=>({label:'Makro '+n,hot:119,repeat:1,events:[]})
let bank=[freshMacro()],mi=0,recording=false,lastHit=0,playingTimer=0,interval=100
const mac=()=>bank[mi]
const labels=()=>({1:t('Sol tık','Left click'),2:t('Sağ tık','Right click'),4:t('Orta tık','Middle click'),9:'Tab',13:'Enter',32:t('Boşluk','Space'),37:'←',38:'↑',39:'→',40:'↓'})
const validKey=k=>Number.isInteger(k)&&(k>=65&&k<=90||k>=48&&k<=57||Object.hasOwn(labels(),k))
const label=k=>labels()[k]||String.fromCharCode(k)
function cleanBank(src,legacy){
 let list=src??[{...freshMacro(),events:[...(legacy||'')].map(c=>[c.charCodeAt(0),100])}]
 if(!Array.isArray(list)||!list.length||list.length>8)throw Error('Makro / Macro')
 return list.map(({label,hot,repeat,events})=>{
 if(typeof label!='string'||label.length>28||![117,118,119,120,121].includes(hot)||![1,2,3].includes(repeat)||!Array.isArray(events)||events.length>32||events.some(a=>!Array.isArray(a)||a.length!==2||!validKey(a[0])||!Number.isInteger(a[1])||a[1]<50||a[1]>2000))throw Error('Makro / Macro')
 return {label,hot,repeat,events:copy(events)}
 })
}
function resetBank(){stopPreview();off();bank=[freshMacro()];mi=0;recording=false}
function selectMacro(i){stopPreview();off();recording=false;mi=i;draw()}
function addMacro(){if(bank.length<8){bank.push(freshMacro(bank.length+1));selectMacro(bank.length-1)}}
function deleteMacro(){if(!confirm(t('Bu makro silinsin mi?','Delete this macro?')))return;bank.splice(mi,1);if(!bank.length)bank=[freshMacro()];selectMacro(0)}
function addEvent(k){
 let q=mac().events;if(!validKey(k))return
 if(q.length>=32){recording=false;draw();return toast(t('En çok 32 adım.','32 steps maximum.'))}
 stopPreview();off();let now=performance.now()
 if(recording&&lastHit&&q.length)q.at(-1)[1]=Math.min(2000,Math.max(50,Math.round(now-lastHit)))
 lastHit=now;q.push([k,interval]);refreshRows();if(recording)$('#pad').focus()
}
function editEvent(i,move){
 stopPreview();off();let a=mac().events
 if(move===0)a.splice(i,1)
 else if(i+move>=0&&i+move<a.length)[a[i+move],a[i]]=[a[i],a[i+move]]
 refreshRows()
}
function refreshRows(){
 if(!$('#timeline'))return
 $('#timeline').innerHTML=eventsHTML();$('#tot').textContent=mac().events.length+' / 32'
 $('#timeline').scrollTop=$('#timeline').scrollHeight
 $('#macroCount').textContent=mac().events.length+t(' adım',' steps')
 $('#arm').disabled=!live||recording||!mac().events.length
 $('#simulate').disabled=recording||!mac().events.length
}
function eventsHTML(){return mac().events.map(([k,d],i)=>'<div class="event"><small>'+String(i+1).padStart(2,'0')+'</small>'+icon(k<=4?2:3)+'<b class="grow">'+label(k)+'</b><input aria-label="ms" type="number" min="50" max="2000" value="'+d+'" onchange="off();stopPreview();this.value=mac().events['+i+'][1]=Math.max(50,Math.min(2000,Math.round(+this.value)))"><small>ms</small>'+btn('↑','editEvent('+i+',-1)','plain',!i)+btn('↓','editEvent('+i+',1)','plain',i===mac().events.length-1)+btn('×','editEvent('+i+',0)','plain danger')+'</div>').join('')||'<div class="empty">'+icon(3)+'<b>'+t('İlk adımı ekle','Add the first step')+'</b><small>'+t('Kaydı başlat veya yukarıdan bir eylem seç.','Start recording or choose an action above.')+'</small></div>'}
function startRecord(){off();stopPreview();recording=!recording;lastHit=0;draw();if(recording)$('#pad').focus()}
function captureKey(e){if(!recording)return;e.preventDefault();if(e.key==='Escape')return startRecord();if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)addEvent(e.keyCode)}
function stopPreview(){clearTimeout(playingTimer);playingTimer=0;document.querySelectorAll('.event.run').forEach(el=>el.classList.remove('run'));if($('#simulate'))$('#simulate').textContent=t('Önizle','Preview')}
function simulate(){
 if(playingTimer)return stopPreview()
 let q=mac().events,i=0;if(!q.length)return
 $('#simulate').textContent=t('Durdur','Stop')
 function tick(){
 if(!$('#timeline')||i>=q.length*mac().repeat)return stopPreview()
 const rows=document.querySelectorAll('.event'),n=i%q.length
 rows.forEach((el,j)=>el.classList.toggle('run',j===n));rows[n]?.scrollIntoView({block:'nearest'});i++;playingTimer=setTimeout(tick,q[n][1])
 }tick()
}
function arm(){if(armed){off();draw();return}if(mac().events.length&&!recording)send('arm',{steps:mac().events.map(x=>x[0]),delays:mac().events.map(x=>x[1]),hot:mac().hot,repeat:mac().repeat})}
function macros(){
 const m=mac(),l=labels()
 const opts=(list,cur,fmt)=>list.map(i=>'<option value="'+i+'" '+(i===cur?'selected':'')+'>'+esc(fmt(i))+'</option>').join('')
 return '<div class="split editor"><section class="card stack"><div class="row between"><h2>'+t('Makrolarım','My macros')+'</h2>'+btn(icon(10),'addMacro()','smallbtn',bank.length>=8)+'</div><small>'+esc(name||t('Açık profil','Current profile'))+'</small>'+bank.map((x,i)=>'<button class="lib '+(mi===i?'sel':'')+'" onclick="selectMacro('+i+')">'+icon(3)+'<div><b '+(mi===i?'id="mTitle"':'')+'>'+esc(x.label||'—')+'</b><small '+(mi===i?'id="macroCount"':'')+'>'+x.events.length+t(' adım',' steps')+'</small></div></button>').join('')+'<div class="grow"></div><div class="line"><h3>'+t('Çalıştırma','Playback')+'</h3></div><div class="row"><select class="grow" onchange="off();mac().hot=+this.value;draw()">'+opts([117,118,119,120,121],m.hot,i=>'F'+(i-111))+'</select><select class="grow" onchange="off();mac().repeat=+this.value;draw()">'+opts([1,2,3],m.repeat,i=>i+t(' kez','×'))+'</select></div><button id="arm" class="'+(armed?'sel':'primary')+'" onclick="arm()" '+(!live||recording||!m.events.length?'disabled':'')+'>F'+(m.hot-111)+t(armed?' devrede · Kapat':' ile etkinleştir',armed?' active · Disable':' · Enable')+'</button><small>'+t('Etkin kısayol başka uygulamada çalışır. Durdurmak için Esc.','An armed hotkey plays in another app. Esc stops it.')+'</small></section><section class="card stack"><div class="row"><input class="grow" maxlength="28" value="'+esc(m.label)+'" oninput="mac().label=this.value;document.getElementById(\'mTitle\').textContent=this.value||\'—\'">'+btn(t('Sil','Delete'),'deleteMacro()','plain danger')+'</div><div class="row wrap">'+btn('<i class="rec"></i>'+t(recording?'Kaydı bitir':'Kayıt başlat',recording?'Stop':'Record'),'startRecord()',recording?'hot':'')+'<select class="grow" onchange="addEvent(+this.value);this.selectedIndex=0"><option value="0">'+t('+ Adım ekle','+ Add step')+'</option>'+opts([...Object.keys(l).map(Number),...Array.from({length:26},(_,i)=>65+i),...Array.from({length:10},(_,i)=>48+i)],-1,label)+'</select><button id="simulate" onclick="simulate()" '+(!m.events.length||recording?'disabled':'')+'>'+t('Önizle','Preview')+'</button></div>'+(recording?'<div id="pad" tabindex="0" onkeydown="captureKey(event)" oncontextmenu="event.preventDefault()" onmousedown="event.preventDefault();addEvent([1,4,2][event.button])">'+t('Burada yaz veya tıkla · Esc ile bitir','Type or click here · Esc to finish')+'</div>':'')+'<div class="row between"><span class="cap">'+t('Adım sırası','Sequence')+'</span><small>'+t('Adım sonrası bekleme','Delay after step')+'</small><small id="tot">'+m.events.length+' / 32</small></div><div id="timeline">'+eventsHTML()+'</div><div class="row wrap"><small class="grow">'+t('Tüm adımlara bekleme ekle','Set all delays')+'</small><select onchange="interval=+this.value">'+opts([50,100,150,250,500,1000],interval,i=>i+' ms')+'</select>'+btn(t('Ayarla','Set'),'off();stopPreview();mac().events.forEach(a=>a[1]=interval);refreshRows()')+'</div><small>'+t('Önizleme yalnızca sırayı gösterir. Makrolar bu bilgisayardaki profile kaydedilir.','Preview highlights steps only. Macros are saved in the local profile.')+'</small></section></div>'
}
