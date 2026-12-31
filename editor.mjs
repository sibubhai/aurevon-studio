import {paint} from './world.js'
const $=s=>document.getElementById(s), c=$('c')
let rows=[], duration=0, start=0, running=false, position=0
function load(list){
 rows=list; duration=0
 for(const r of rows){r.start=duration;duration+=r.seconds}
 $('seek').max=duration
 draw(0)
}
function draw(t){
 position=Math.min(t,duration)
 const row=rows.findLast(r=>r.start<=position)
 if(!row)return
 paint(c,row,position-row.start)
 $('seek').value=position
 $('clock').textContent=position.toFixed(1)+' / '+duration.toFixed(1)+' s'
}
function pause(){running=false;$('play').textContent='Play'}
function frame(ms){
 if(!running)return
 draw(Math.max(0,(ms-start)/1000))
 if(position>=duration)pause()
 else requestAnimationFrame(frame)
}
async function build(){
 pause()
 try{
  const data={script:$('script').value,style:$('style').value,seconds:Number($('seconds').value)||null}
  const res=await fetch('/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!res.ok)throw Error(await res.text())
  load(await res.json());draw(Math.min(.7,duration/2))
  $('status').textContent=rows.length+' scenes · '+duration.toFixed(1)+' seconds'
  $('shots').textContent=rows.map(r=>r.ensembleSet).join('  /  ')
 }catch(e){$('status').textContent=e.message}
}
const q=new URLSearchParams(location.search)
if(q.has('w')){
 c.width=Number(q.get('w'));c.height=Number(q.get('h'))
 try{
  load(await (await fetch('./scenes.json')).json())
  window.renderTime=draw;window.gpu='Canvas 2D';window.ready=true
 }catch(e){window.err=String(e);throw e}
}else{
 $('build').onclick=build
 $('play').onclick=()=>{
  if(running)return pause()
  if(position>=duration)draw(0)
  running=true;start=performance.now()-position*1000
  $('play').textContent='Pause';requestAnimationFrame(frame)
 }
 $('seek').oninput=e=>{pause();draw(Number(e.target.value))}
 $('rotate').onclick=()=>{
  const portrait=c.width<c.height
  c.width=portrait?960:540;c.height=portrait?540:960
  $('rotate').textContent=portrait?'Portrait':'Landscape';draw(position)
 }
 $('save').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([$('script').value],{type:'text/plain'}))
  link.download='story.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 build()
}
