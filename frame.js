const controls='<div class="win">'+[['min','Küçült','M3 10H17'],['max','Büyüt / Geri yükle','M4 4H16V16H4Z'],['close','Kapat','M4 4L16 16M16 4L4 16']].map(([cmd,label,path])=>'<button title="'+label+'" aria-label="'+label+'" class="'+cmd+'" onclick="send(\''+cmd+'\')"><svg viewBox="0 0 20 20"><path d="'+path+'"/></svg></button>').join('')+'</div>'
$('#intro').insertAdjacentHTML('beforeend',controls)
const caption=el=>el.closest('#top,.brand')&&!el.closest('button,select,input,.win,nav')
document.addEventListener('mousedown',e=>{
 if(e.button!==0)return
 if(e.target.closest('.edg')){send('size',{text:e.target.dataset.hit});return}
 if(!caption(e.target))return
 if(e.detail==2){send('max');return}
 let x=e.clientX,y=e.clientY
 const move=ev=>{if(Math.abs(x-ev.clientX)+Math.abs(y-ev.clientY)>4){stop();if(ev.buttons===1)send('drag')}}
 const stop=()=>{window.removeEventListener('mousemove',move);window.removeEventListener('mouseup',stop)}
 window.addEventListener('mousemove',move);window.addEventListener('mouseup',stop)
})
;['0 auto 0 0','0 0 0 auto','0 0 auto 0','0 auto auto 0','0 0 auto auto','auto 0 0 0','auto auto 0 0','auto 0 0 auto'].forEach((inset,i)=>{
 const edge=document.createElement('div')
 edge.className='edg';edge.dataset.hit=String(10+i)
 edge.style.cssText='inset:'+inset+';cursor:'+['w','e','n','nw','ne','s','sw','se'][i]+'-resize;'+(i<2?'width:5px':i===2||i===5?'height:5px':'width:9px;height:9px')
 document.body.append(edge)
})
function hideIntro(){
 let el=$('#intro');if(!el)return
 document.querySelector('main').inert=false;el.classList.add('fade');setTimeout(()=>el.remove(),330)
}
$('#intro').onclick=e=>{if(!e.target.closest('.win'))hideIntro()}
document.querySelector('main').inert=true;setTimeout(hideIntro,1750)
send('start')
