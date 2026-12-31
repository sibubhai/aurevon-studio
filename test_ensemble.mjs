import assert from 'node:assert/strict';
import {drawEnsemble,getEyeAnchor} from './ensemble.mjs';
const hats='cap glasses helmet hood wrap crown bun quiff hat headset'.split(' ');
const actions='point explain observe measure record signal carry walk operate react'.split(' ');
const props='none book map scroll flask radio lantern shield telescope clock'.split(' ');
function performers(n,offset=0){
  return Array.from({length:n},(_,i)=>({id:'P'+i,variant:(offset*941+i*713)>>>0,
    role:'Actor'+i,accent:['#c57621','#229879','#554592'][i],build:.9+.1*i,
    hat:hats[(offset+i)%10],action:actions[(offset+i*2)%10],prop:props[(Math.floor(offset/10)+i)%10]}));
}
function trace(people,t,box){
  let result=[],depth=0;
  const ctx=new Proxy({
    save(){depth++}, restore(){assert.ok(depth>0);depth--},
    createLinearGradient(){return {addColorStop(){}}}
  },{
    get(o,key){return o[key]||((...args)=>{
      assert.ok(args.every(Number.isFinite));result.push([key,...args]);
    });}
  });
  drawEnsemble(ctx,people,t,6,box);
  assert.equal(depth,0);
  return result;
}
const stage={x:51,y:101,w:507,h:290};
for(const n of [2,3]){
  for(let i=0;i<100;i++){
    const people=performers(n,i);
    const box={...stage,facing:i%2?-1:1,heardPulse:i%3===0?1:0,seenPulse:i%5===0?1:0};
    const start=trace(people,0,box);
    assert.notDeepEqual(trace(people,2.7,box),start);
    assert.deepEqual(trace(people,0,box),start);
    for(let actor=0;actor<n;actor++){
      const [x,y]=getEyeAnchor(people,2.7,6,box,actor);
      assert.ok(x>box.x+actor*box.w/n&&x<box.x+(actor+1)*box.w/n&&y>box.y&&y<box.y+box.h*.65);
    }
  }
}
assert.throws(()=>trace(performers(1),0,stage));
assert.throws(()=>trace([performers(2)[0],performers(2)[0]],0,stage));
assert.throws(()=>trace(performers(2),NaN,stage));
assert.throws(()=>trace(performers(2),0,{...stage,w:0}));
console.log('200 cast/pose combinations, deterministic seeking, eye geometry and guard tests passed');
