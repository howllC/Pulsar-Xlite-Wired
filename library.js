const games=@@CATALOG@@
function gameTitle(file){return games.find(g=>g[1].toLowerCase()==file.toLowerCase())?.[0]||file||t('Elle seçilir','Manual')}
function setGame(file){
 if(games.some(g=>g[0]===name)||!name.trim()||name==gameTitle(exe))name=file?gameTitle(file).replace(/\.exe$/i,'').slice(0,36):name
 exe=file;draw()
}
function profiles(){
 const library=items.map((x,i)=>'<button class="lib '+(i===id?'sel':'')+'" onclick="choose('+i+')">'+gameIcon(x.exe)+'<div><b>'+esc(x.name)+'</b><small>'+esc(gameTitle(x.exe))+' · '+x.p.dpi[x.p.stage]+' DPI</small></div>'+(id===i?icon(7):'')+'</button>').join('')
 return '<div class="split"><section class="card stack"><div class="row between"><h2>'+t('Profillerim','My profiles')+'</h2><span class="count">'+items.length+'</span></div>'+btn(icon(10)+t('Yeni profil','New profile'),'create()','sel')+(library||'<p>'+t('Her oyun için farklı bir DPI, tuş düzeni ve makro seti kaydedebilirsin.','Save different DPI, bindings and macros for each game.')+'</p>')+'<div class="grow"></div>'+btn(icon(4)+t('Dosyadan içe aktar','Import profile'),'send(\'import\')','plain')+'</section><section class="card stack"><div class="row between"><h2>'+t(id<0?'Profil oluştur':'Profili düzenle',id<0?'Create profile':'Edit profile')+'</h2><span class="tag">'+(id<0?t('Yeni','New'):'#'+(id+1))+'</span></div><label class="field">'+t('Profil adı','Profile name')+'<input maxlength="36" placeholder="'+t('Örn. CS2 rekabetçi','e.g. CS2 competitive')+'" value="'+esc(name)+'" oninput="name=this.value"></label><div class="field">'+t('Oyun veya uygulama','Game or application')+gameControl()+'</div><div class="row line"><div class="grow"><h3>'+t('Oyun açıldığında profili seç','Select profile on game focus')+'</h3><p>'+t('Tüm profiller için geçerli. XLite profili seçer. Ayarları değiştirmek için “Fareye uygula”ya bas.','Applies to all profiles. XLite selects the profile. Press Apply to mouse to write.')+'</p></div>'+toggle(auto,'auto=this.checked;persist()',false,'Auto')+'</div><div class="line"><h3>'+t('Kaydedilecek ayarlar','Settings to save')+'</h3><div class="seg">'+btn(p.dpi[p.stage]+' DPI','page(0)')+btn(p.hz+' Hz','page(1)')+btn(t('Tuşlar','Buttons'),'page(2)')+btn(t('Makrolar','Macros'),'page(3)')+'</div></div><div class="grow"></div><div class="row between">'+btn(t('Dışa aktar','Export'),'exportProfile()','plain')+btn(t('Profili sil','Delete profile'),'removeProfile()','plain danger',id<0)+'</div></section></div>'
}
function pinsUI(){
 const anchors=[[38,29,14,22],[62,29,86,22],[50,27,86,36],[31,58,14,58],[31,44,14,44],[50,21,86,9],[50,34,86,50]]
 return anchors.map(([x,y,u,v],i)=>'<div class="wire '+(i===selected?'lit':'')+'"><svg viewBox="0 0 100 100"><path d="M'+x+' '+y+' L'+(u<50?x-5:x+5)+' '+v+' H'+u+'"/><circle cx="'+x+'" cy="'+y+'" r="1.1"/></svg><button class="pin '+(i===selected?'active':'')+'" style="left:'+u+'%;top:'+v+'%" data-slot="'+i+'" onclick="pick(event,'+i+')" title="'+keys()[i]+'">'+(i+1)+'</button></div>').join('')
}
function bindings(){
 return '<section class="card panel"><h2>'+t('Tuş işlevleri','Assignments')+'</h2>'+keys().map((k,i)=>'<button data-slot="'+i+'" class="assign '+(i===selected?'sel':'')+'" onclick="pick(event,'+i+')"><b>'+(i+1)+'</b><span class="grow">'+k+'</span><small>'+esc(actions()[p.keys[i]])+'</small><span>'+(locked(i)?'•':'›')+'</span></button>').join('')+'<small>'+t('İşlev seçmek için numaraya veya satıra sağ tıkla. Ana ve özel tuşlar korunur.','Right-click a number or row to assign. Primary and custom keys stay protected.')+'</small></section>'
}
function locked(i){return i<2||p.keys[i]===-1}
let opener=null
function closePopup(back=false){$('#popup')?.remove();if(back)opener?.focus({preventScroll:true});opener=null}
function pick(e,i){
 e.preventDefault();closePopup();opener=e.target.closest('[data-slot]')||document.querySelector('.pin[data-slot="'+i+'"]');selected=i
 document.querySelectorAll('.wire').forEach((el,k)=>{el.classList.toggle('lit',k===i);el.querySelector('button').classList.toggle('active',k===i)})
 document.querySelectorAll('.assign').forEach((el,k)=>el.classList.toggle('sel',k===i))
 const menu=document.createElement('div');menu.id='popup';menu.role='dialog'
 menu.innerHTML='<div class="row between"><h3>'+ (i+1)+' · '+keys()[i]+'</h3>'+btn('×','closePopup()','plain smallbtn')+'</div>'+(locked(i)?'<p>'+t('Bu tuşun mevcut ataması korunuyor.','This assignment is protected.')+'</p>':Object.entries(actions()).filter(([k])=>k!=-1).map(([k,val])=>btn('<span class="grow">'+val+'</span>'+(p.keys[i]==k?icon(7):''),'assignKey('+i+','+k+')',p.keys[i]==k?'sel':'plain')).join(''))
 document.body.append(menu)
 const rect=e.target.getBoundingClientRect()
 menu.style.left=Math.max(10,Math.min(innerWidth-menu.offsetWidth-12,(e.clientX||rect.left)+8))+'px'
 menu.style.top=Math.max(10,Math.min(innerHeight-menu.offsetHeight-12,(e.clientY||rect.top)-30))+'px'
 ;(menu.querySelector('.sel')||menu.querySelector('button'))?.focus();menu.onkeydown=e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const a=[...menu.querySelectorAll('button')];a[(a.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:a.length-1))%a.length].focus()}
}
function assignKey(i,k){if(!locked(i)&&k>=0&&Object.hasOwn(actions(),k)){p.keys[i]=k;closePopup();draw()}}
document.addEventListener('contextmenu',e=>{
 const slot=e.target.closest('[data-slot]')
 if(slot)return pick(e,+slot.dataset.slot)
 if(!e.target.closest('.mousebox'))return
 const r=$('.mousebox').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100
 pick(e,x<34&&y>36?(y<51?4:3):Math.abs(x-50)<5&&y<41?(y<24?5:y>31?6:2):x<50?0:1)
})
document.addEventListener('mousedown',e=>{if(!e.target.closest('#popup'))closePopup()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePopup(true)})
window.addEventListener('resize',closePopup)

function backups(){return '<div class="wide"><section class="card panel"><h2>'+t('Cihaz yedekleri','Device backups')+'</h2><p>'+t('XLite her yazmadan önce iki USB ayar paketini bilgisayara kaydeder. Yükleme, düzenlenebilen ayarları önizlemeye getirir. Özel tuşlar ve makro belleği değiştirilmez.','XLite stores both configuration packets before writing. Load editable settings into the preview. Custom keys and macro storage are left alone.')+'</p><div class="hint">%LOCALAPPDATA%\\XLITE Studio\\Backups</div><div>'+btn(icon(5)+t('Yedeği önizle','Preview backup'),'send(\'restore\')')+'</div></section><section class="card panel"><h2>USB · 2EA8 / 2203</h2><p>'+t('Kablolu Xlite · PAW3370 · 64 bayt × 2. Bağlantı kesilirse yeniden oku. Orijinal Pulsar yazılımını aynı anda kullanma.','Wired Xlite · PAW3370 · 64 bytes × 2. Read again after reconnecting. Close the original software before applying.')+'</p><div>'+btn(icon(6)+t('Fareden oku','Read device'),'refresh()')+'</div></section></div>'}

