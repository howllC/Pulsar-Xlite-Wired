(()=>{
const report={passed:[],failed:[]}
const orig=copy(live),requests=[]
testTransport=x=>requests.push(x)
const sendLast=()=>requests.at(-1)
function check(label,fn){try{if(!fn())throw Error('Assertion');report.passed.push(label)}catch(e){report.failed.push(label+' / '+e.message)}}
function rejected(fn){try{fn();return false}catch{return true}}
function reset(){en=dark=auto=armed=recording=false;items=[];receive({kind:'read',data:copy(orig)});page(0)}
window.checkSizes=()=>{
 let issues=[]
 for(let a of [true,false])for(let b of [true,false]){
 en=a;dark=b;for(const i of navItems){page(i);const sc=$('.screen');if(sc.scrollHeight>sc.clientHeight+2)issues.push([a,b,panelIds[i],'vertical',sc.scrollHeight-sc.clientHeight])
 for(const el of document.querySelectorAll('#top,#content,#bottom,.card,.assign,.stage,.stack,nav,.seg,.row,.split,.trio,.event,.editor,button')){
  if(el.matches('.card')&&el.scrollHeight>el.clientHeight+2)issues.push([en,dark,panelIds[i],el.className,'vertical card',el.scrollHeight-el.clientHeight]);if(el.scrollWidth>el.clientWidth+3)issues.push([en,dark,el.tagName,el.className,el.innerText.slice(0,30),el.scrollWidth-el.clientWidth])
 }
 }
 } return {width:innerWidth,height:innerHeight,issues}
}
try{
reset()
check('device read',()=>!!live&&!dirty()&&!busy)
check('five independent pages',()=>navItems.concat(0).every(i=>{
 document.querySelector('[data-nav="'+i+'"]').click()
 return $('#content').children.length===1&&$('#content').firstElementChild.id===panelIds[i]&&$('.screen').scrollTop===0&&$('#top nav .sel').dataset.nav===String(i)
}))
check('draft across pages',()=>{stage(3);changeD(42);page(2);page(4);name='Draft';page(3);addEvent(65);page(5);page(0);let ok=p.dpi[3]===2150&&name==='Draft'&&mac().events.length===1;reset();return ok})
check('button page popup',()=>{page(2);$('.assign').click();const ok=!!$('#popup')&&document.querySelectorAll('.assign').length===7;page(0);return ok&&!$('#popup')})
check('DPI and sensor together',()=>!!$('#range')&&!!$('.trio .seg')&&!$('#mapping'))
check('keyboard popup',()=>{const b=document.querySelectorAll('.pin')[3];b.focus();b.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));if(!$('#popup'))return false;$('#popup button').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return !$('#popup')&&document.activeElement===b})
check('primary button protected',()=>{let before=str(p.keys);assignKey(0,202);return str(p.keys)===before})
check('custom button protected',()=>{let k=p.keys[2];p.keys[2]=-1;assignKey(2,176);let ok=p.keys[2]===-1;p.keys[2]=k;return ok})
check('button change',()=>{p.keys[2]=0;assignKey(2,177);return p.keys[2]===177})
reset()
check('all seven stages',()=>p.dpi.every((v,i)=>{stage(i);return +$('#value').value===v&&!!(p.mask&1<<i)}))
check('DPI boundary',()=>{changeD(199);return p.dpi[p.stage]===10000&&fromN(200)===10100})
check('DPI input + step',()=>{let field=$('#value');field.value=1600;commitDpi(field);$('.hero button:last-child').click();return p.dpi[p.stage]===1650})
check('DPI limits',()=>{changeD(999);if(p.dpi[p.stage]!==20000)return false;changeD(-1);return p.dpi[p.stage]===50})
check('stage mask and active lock',()=>{const before=p.mask;$('.stage:not(.on) input').click();return p.mask!==before&&$('.stage.on input').disabled})
check('sensor choices',()=>{document.querySelectorAll('.trio .seg')[0].children[1].click();document.querySelectorAll('.trio .seg')[1].children[0].click();return p.hz===250&&p.lod===1})
check('debounce',()=>{let e=$('.trio input[aria-label=Debounce]');e.value=12;e.dispatchEvent(new Event('change'));return p.ms===12})
check('switches',()=>{let old=[p.angle,p.ripple];for(let i=0;i<2;i++)document.querySelectorAll('.trio .panel:last-child .toggle')[i].click();return p.angle!==old[0]&&p.ripple!==old[1]})
check('apply mocked once',()=>{let n=requests.length;apply();apply();return requests.length===n+1&&sendLast().cmd==='apply'&&busy})
check('verified acknowledgement',()=>{receive({kind:'applied',data:copy(p)});return !dirty()&&!busy&&!$('#toast').hidden})
check('failed readback',()=>{stage(2);apply();receive({kind:'error',data:'test'});return !live&&!busy&&$('#bottom .primary').disabled})
reset()
check('offline',()=>{receive({kind:'usb',data:false});return !live&&$('#bottom .primary').disabled})
check('offline draft preserved',()=>{stage(4);let n=requests.length;receive({kind:'usb',data:true});if(requests.length!==n+1||sendLast().cmd!=='read')return false;receive({kind:'read',data:copy(orig)});return p.stage===4&&!!live&&!busy})
reset()
check('legacy profile migration',()=>{let x=current();delete x.bank;x.steps='A2';return normalize(x).bank[0].events.length===2})
check('macro recording',()=>{page(3);startRecord();captureKey({key:'a',keyCode:65,preventDefault(){}});addEvent(1);startRecord();return mac().events.length===2})
check('macro reorder/delete',()=>{editEvent(0,1);editEvent(1,0);return mac().events.length===1&&mac().events[0][0]===1})
check('macro preview isolated',()=>{let n=requests.length;simulate();let ok=!!$('.event.run');stopPreview();return ok&&requests.length===n})
check('macro hotkey (mock)',()=>{arm();if(sendLast().cmd!=='arm')return false;receive({kind:'armed',data:true});addEvent(32);return !armed&&sendLast().cmd==='off'})
check('macro limits',()=>{for(let i=0;i<34;i++)addEvent(66);for(let i=0;i<9;i++)addMacro();return bank.length===8&&bank[0].events.length===32})
reset()
check('catalog assets',()=>games.length===65&&new Set(games.map(g=>fileKey(g[1]))).size===games.length&&games.every(([label,file,key])=>builtInIcons[key]?.startsWith('data:image/')&&normalize({...current(),exe:file})))
check('installed first and searchable',()=>{const saved=[...installed];try{installed.clear();openCatalog();receive({kind:'installed',data:['RUSTCLIENT.EXE']});const ok=$('.gameTile').classList.contains('installed')&&$('.gameTile').textContent.includes('Rust')&&document.querySelectorAll('.gameTile.installed').length===1;const q=$('#queryGames');q.value='rust';q.oninput();return ok&&!!$('.gameTile.installed small')}finally{closeCatalog();installed.clear();saved.forEach(x=>installed.add(x))}})
check('game selector',()=>{reset();page(4);openCatalog();let ok=$('#gameDialog').open&&document.querySelectorAll('.gameTile img').length===65;closeCatalog();return ok})
check('alias search and select',()=>{openCatalog();const input=$('#queryGames');input.value='LoL';input.oninput();input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return exe==='League of Legends.exe'&&!!$('#gameChoice img')&&!$('#gameDialog')})
check('empty search and escape',()=>{openCatalog();const q=$('#queryGames');q.value='impossible-query-123456';q.oninput();const none=!$('.gameTile');q.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return none&&!$('#gameDialog')&&exe==='League of Legends.exe'})
check('unlink',()=>{openCatalog();chooseGame(-1);const ok=exe==='';reset();return ok})
check('profile library icon',()=>{page(4);setGame('cs2.exe');saveProfile();let ok=!!$('#games .lib img');reset();return ok})
check('custom executable fallback',()=>{page(4);setGame('Example.exe');const ok=!!$('#gameChoice svg');reset();return ok})

check('profile game',()=>{page(4);setGame('cs2.exe');return name==='Counter-Strike 2'&&exe==='cs2.exe'})
check('save profile',()=>{saveProfile();if(sendLast().cmd!=='save'||items.length!==1||changed())throw Error([sendLast()?.cmd,items.length,changed(),$('#toast').innerText].join(' / '));return true})
check('duplicate game blocked',()=>{create();name='Other';exe='cs2.exe';saveProfile();return items.length===1})
check('state reload and auto-select',()=>{let state=JSON.parse(sendLast().text);state.auto=true;state.dark=true;reset();loadState(str(state));receive({kind:'front',data:'CS2.EXE'});return dark&&id===0})
check('export',()=>{exportProfile();return sendLast().cmd==='export'&&normalize(JSON.parse(sendLast().text)).exe==='cs2.exe'})
check('import',()=>{let text=sendLast().text;reset();receive({kind:'import',data:text});return id===-1&&exe==='cs2.exe'})
check('invalid profiles',()=>{let x=current();return [{...x,steps:'!? '},{...x,exe:'../test.exe'},{...x,p:{...p,ms:99}},{...x,p:{...p,keys:[1,2]}},{...x,bank:[{...mac(),events:[[0,80]]}]},{...x,p:{...p,dpi:Array(7).fill(10050)}}].every(a=>rejected(()=>normalize(a)))})
check('backup preview only',()=>{reset();let n=requests.length;receive({kind:'backup',data:{...orig,hz:orig.hz===125?500:125}});return !!dirty()&&requests.length===n})
check('theme + language persist',()=>{en=true;theme();const x=JSON.parse(sendLast().text);return x.dark&&x.en})
check('invalid state JSON',()=>rejected(()=>loadState('{')))
check('corrupt imports cannot replace edits',()=>{reset();const before=str(p);receive({kind:'import',data:'{'});return str(p)===before})
check('legacy Turkish names',()=>{let x=current();x.exe='Çizim (2).exe';return normalize(x).exe===x.exe})
check('popup editable assignment',()=>{reset();p.keys[2]=0;const b=document.querySelectorAll('.pin')[2];b.click();const menu=document.querySelectorAll('#popup button');if(menu.length<3)return false;menu[2].click();return !$('#popup')&&p.keys[2]===176})
check('macro capture rejects modifiers',()=>{reset();page(3);startRecord();let len=mac().events.length;captureKey({key:'v',ctrlKey:true,keyCode:86,preventDefault(){}});startRecord();return len===mac().events.length})
check('macro delay bounds',()=>rejected(()=>cleanBank([{label:'A',hot:119,repeat:1,events:[[65,49]]}]))&&rejected(()=>cleanBank([{label:'A',hot:119,repeat:1,events:[[65,2001]]}])))
check('macro repeat bounds',()=>rejected(()=>cleanBank([{label:'A',hot:119,repeat:4,events:[[65,99]]}])))

check('profile key order',()=>{reset();name='Test';saveProfile();p=Object.fromEntries(Object.entries(p).reverse());return !dirty()&&!changed()})
check('disconnected state',()=>{reset();receive({kind:'usb',data:false});let n=requests.length;apply();return !live&&n===requests.length})
check('corrupt library locked',()=>{reset();receive({kind:'init',data:'{'});const was=stateLocked;stateLocked=false;return was})
check('unsupported blocks apply',()=>{reset();receive({kind:'unsupported'});let n=requests.length;apply();const ok=n===requests.length&&!live;reset();return ok})
check('no unintended changes',()=>str(live)===str(orig))
}catch(e){report.failed.push(e.stack)}
reset();$('#toast').hidden=true;selected=3;draw()
return report
})()
