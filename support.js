let diagnostic=null
function openSupport(){
 if(busy||recording)return toast(t('Önce işlemi tamamla.','Finish the current action first.'))
 if($('#hub'))return
 off();stopPreview();diagnostic=null
 const d=document.createElement('dialog')
 d.id='hub';d.setAttribute('aria-labelledby','hubTitle')
 d.innerHTML='<div class="row between"><h2 id="hubTitle">'+t('Fare ve destek','Mouse & support')+'</h2><button class="plain closeGame" aria-label="'+t('Kapat','Close')+'">×</button></div><div class="hubBody"></div><small id="copyStatus" role="status"></small>'
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal();send('devices')
}
function reportText(){
 const m=diagnostic.mouse
 return ['XLite 1.5.6 · '+(diagnostic.portable?'Portable':'Windows'),'Windows build '+diagnostic.windows,m.model+' · '+m.id,'Device '+(m.available?(live?'connected':'read failed'):'unavailable'),'Page '+['Mouse','Sensor','Buttons','Macros','Profiles','Backups'][tab],'Status '+(err?'error':'OK')].join('\n')
}
function supportEvent(kind,data){
 const d=$('#hub')
 if(!d)return
 if(kind!=='devices'){
  $('#copyStatus').textContent=kind==='copied'?t('Kopyalandı','Copied'):t('İşlem başarısız. Tekrar dene.','Action failed. Try again.')
  return
 }
 diagnostic=data
 const m=data.mouse
 const state=m.available?(live?t('Bağlı','Connected'):t('Okuma bekleniyor','Waiting for read')):t('Tek bir kablolu Xlite 2021 bağla','Connect one Xlite Wired 2021')
 d.querySelector('.hubBody').innerHTML='<div class="hubCard"><b>'+esc(m.model)+'</b><small>PAW3370 · USB · '+t('Beyaz','White')+' · '+state+'</small></div><pre>'+esc(reportText())+'</pre><p>'+t('GitHub herkese açıktır. Özeti kontrol edip forma kendin yapıştır.','GitHub is public. Review the summary before pasting it into the form.')+'</p><div class="hubRow">'+btn(t('Özeti kopyala','Copy summary'),"send('copy',{text:reportText()})")+btn(t('Hata bildir','Report a bug'),"send('bug')",'primary')+'</div>'
}
