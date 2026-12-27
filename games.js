const builtInIcons=@@GAME_ICONS@@
const installed=new Set()
const customIcons=new Map()
function fileKey(file){return file.toLowerCase()}
function catalog(){
 const all=new Map()
 for(const [label,file,img,alias] of games)all.set(fileKey(file),{file,label,img,alias})
 for(const file of [...items.map(item=>item.exe),exe]){
  if(file&&!all.has(fileKey(file)))all.set(fileKey(file),{file,label:file.replace(/\.exe$/i,'')})
 }
 return [...all.values()].map(g=>({...g,local:installed.has(fileKey(g.file))})).sort((a,b)=>Number(b.local)-Number(a.local))
}
function gameIcon(file){
 const k=fileKey(file),record=games.find(g=>fileKey(g[1])===k)
 const img=record?builtInIcons[record[2]]:customIcons.get(k)
 return '<span class="gameAvatar '+(record?.[2]==='valorant'?'riot':'')+'">'+(img?'<img alt="" src="'+img+'">':icon(file?4:2))+'</span>'
}
function gameControl(){
 return '<div class="row pickerRow"><button class="gameChoice" id="gameChoice" aria-haspopup="dialog" onclick="openCatalog()">'+gameIcon(exe)+'<span class="grow"><b>'+esc(exe?gameTitle(exe):t('Oyun seç','Choose a game'))+'</b><small>'+esc(exe||t('Profil elle seçilir','Manual selection'))+'</small></span><svg class="icon" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button>'+btn(icon(4)+t('Göz at','Browse'),'send(\'game\')')+'</div>'
}
function openCatalog(){
 if($('#gameDialog'))return
 const dlg=document.createElement('dialog')
 dlg.id='gameDialog';dlg.setAttribute('aria-labelledby','dialogLabel')
 dlg.innerHTML='<div class="row between"><h2 id="dialogLabel">'+t('Oyun veya uygulama seç','Choose a game or app')+'</h2><button class="plain closeGame" aria-label="'+t('Kapat','Close')+'" onclick="closeCatalog()">×</button></div><label class="searchGames"><svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><input type="search" id="queryGames" autocomplete="off" placeholder="'+t('Oyun adı veya .exe ara','Search by name or .exe')+'"></label><div id="gameGrid"></div><div class="row between gameBottom"><small class="gameTotal"></small>'+btn(t('Bağlantıyı kaldır','Unlink game'),'chooseGame(-1)','plain',!exe)+btn(icon(4)+t('Bilgisayardan seç','Browse computer'),'closeCatalog();send(\'game\')')+'</div>'
 document.body.append(dlg)
 let results=[],index=-1
 const input=$('#queryGames'),grid=$('#gameGrid')
 function mark(n){
  if(!results.length)return
  index=(n+results.length)%results.length
  for(let i=0;i<grid.children.length;i++)grid.children[i].classList.toggle('kbd',i===index)
  grid.children[index].scrollIntoView({block:'nearest'})
 }
 function filter(){
  const tidy=v=>v.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');const q=tidy(input.value)
  results=catalog().filter(g=>tidy(g.label+' '+g.file+' '+(g.alias||'')).includes(q))
  index=-1
  grid.innerHTML=results.map((g,i)=>{
   let sel=fileKey(exe)===fileKey(g.file)
   return '<button data-game="'+i+'" aria-pressed="'+sel+'" class="gameTile '+(g.local?'installed ':'')+(sel?'sel':'')+'">'+gameIcon(g.file)+'<span>'+esc(g.label)+(g.local?'<small>'+t('Yüklü','Installed')+'</small>':'')+'</span>'+(sel?icon(7):'')+'</button>'
  }).join('')||'<p>'+t('Eşleşme yok. Bilgisayardan bir .exe seçebilirsin.','No matches. Browse to an .exe instead.')+'</p>'
  grid.scrollTop=0;dlg.querySelector('.gameTotal').textContent=results.length+' / '+catalog().length
 }
 dlg.choose=i=>{if(i>=results.length)return;const file=i<0?'':results[i].file;closeCatalog();setGame(file);$('#gameChoice')?.focus({preventScroll:true})}
 grid.onclick=e=>{const b=e.target.closest('[data-game]');if(b)dlg.choose(+b.dataset.game)}
 dlg.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();closeCatalog();return}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();if(results.length)dlg.choose(Math.max(index,0));return}
  if(e.target!==input&&!e.target.closest('[data-game]'))return
  const dx={ArrowDown:2,ArrowUp:-2,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(!dx||!results.length||(e.target===input&&Math.abs(dx)===1&&index<0))return
  e.preventDefault()
  const b=e.target.closest('[data-game]');if(b)index=+b.dataset.game
  mark(index<0?(dx>0?0:results.length-1):index+dx)
  if(b)grid.children[index]?.focus()
 }
 dlg.onclick=e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCatalog()}
 dlg.oncancel=e=>{e.preventDefault();closeCatalog()}
 dlg.refresh=filter;input.oninput=filter;filter();dlg.showModal();if(!testTransport)input.focus()
}
function chooseGame(i){$('#gameDialog')?.choose(i)}
function closeCatalog(){
 const d=$('#gameDialog')
 if(d){d.close();d.remove();$('#gameChoice')?.focus({preventScroll:true})}
}
