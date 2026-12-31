import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {getEyeAnchor} from './ensemble.mjs';
import {paintSet,studyFrame} from './ensemble_sets.mjs';

function sample(ensembleSet,time,pan,layout,study,frame=null,opticalStudy){
  const hash=createHash('sha256');
  let depth=0;
  const command=(name,...args)=>{
    for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),name);
    hash.update(JSON.stringify([name,...args]));
  };
  const c={save(){depth++},restore(){assert.ok(depth>0);depth--}};
  for(const name of ['moveTo','lineTo','translate','rotate','arc','fillRect','fill','stroke','beginPath','closePath','clip','quadraticCurveTo','ellipse','scale','fillText']){
    c[name]=(...args)=>command(name,...args);
  }
  for(const name of ['createLinearGradient','createRadialGradient']){
    c[name]=(...args)=>{
      command(name,...args);
      return {addColorStop(a,hue){assert.match(hue,/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);command('stop',a,hue)}};
    };
  }
  paintSet(c,{ensembleSet,layout,seconds:7,study,opticalStudy},time,pan,frame);
  assert.equal(depth,0);
  return hash.digest('hex');
}
const sets='fort court harbor trade field archive relay optics orbit energy distance nature workshop expedition street'.split(' ');
const fingerprints=new Set();
for(const multiple of [3,4]){
  const start=-224,end=-224/(multiple-1);
  for(const language of ['hi','en']){
    const study={kind:'shadow',start,end,language,show:'move',portrait:language==='hi'};
    const geometry={kind:'point_shadow',start,end};
    assert.equal(studyFrame(study,0).ratio,2);
    assert.equal(studyFrame(study,1).ratio,multiple);
    for(let n=0;n<=30;n++){
      const {x,ratio}=studyFrame(study,n/30);
      assert.ok(Math.abs(28*ratio/(224-x)-28/(-x))<1e-9);
    }
    for(const show of ['equal','baseline','trace','return','measure']){
      const s={...study,show};
      assert.notEqual(sample('optics',0,0,2,s,null,geometry),sample('optics',6,0,2,s,null,geometry));
    }
    assert.throws(()=>sample('optics',1,0,2,study,null,{...geometry,end:-86}),/Projection mismatch/);
  }
}
for(const kind of sets){
  const first=sample(kind,.37,73,4);
  assert.notEqual(first,sample(kind,4.6,73,4));
  assert.equal(first,sample(kind,.37,73,4));
  fingerprints.add(first);
  for(let layout=0;layout<7;layout++)sample(kind,7,(layout-3)*72,layout);
}
assert.equal(fingerprints.size,sets.length);
assert.throws(()=>sample('unknown',0,0,0),RangeError);
console.log('15 unique animated sets, deterministic seeking and 105 layout checks passed');
for(const portrait of [false,true]){
  for(const [kind,set,steps] of [['mirror','optics','question incoming normal measure both turn trace'],
    ['motion','distance','start line blue gold race left right gap'],
    ['trade','trade','map hubs cloth land sea spice ideas network']]){
    for(const show of steps.split(' ')){
      const study={kind,portrait,show,start:37,end:52,blue:4,gold:9,seconds:6,language:portrait?'hi':'en'};
      const a=sample(set,.65,0,2,study);
      assert.equal(a,sample(set,.65,0,2,study));
      if(kind==='motion'){
        const f=studyFrame(study,1);
        if(show==='gap')assert.equal(f.gold-f.blue,30);
      }
      if(kind==='mirror'){
        const f=studyFrame(study,1);
        assert.ok(Math.abs(Math.atan2(f.x,f.y)*180/Math.PI-52)<1e-8);
      }
    }
  }
}
console.log('46 deterministic diagram stages and end-state checks passed');

// world.js is an inlined paint function body. Exercise the production camera
// itself without Chromium or importing a second implementation of its maths.
const world=readFileSync(new URL('./world.js',import.meta.url),'utf8');
const focus=runInNewContext('('+world.match(/function ensembleRecovery\([\s\S]*?\n\}/)[0]+')');
assert.equal(focus({variant:1},false,.5),null);
assert.equal(focus({ensemble:[{},{}]},false,.5),null);
let checks=0;
for(const portrait of [true,false])for(const variant of [1,2]){
  for(let layout=0;layout<7;layout++)for(const count of [2,3]){
    const ensemble=Array.from({length:count},(_,i)=>({
      variant:47+layout+i,action:i===layout%count?'explain':i?'observe':'carry'
    }));
    const row={layout,ensemble,variant};
    const first=focus(row,portrait,0),middle=focus(row,portrait,.52),last=focus(row,portrait,1);
    assert.ok(Math.abs(first.pan-last.pan)>180);
    assert.ok(Math.abs(first.zoom-middle.zoom)>.03);
    assert.deepEqual(middle,focus(row,portrait,.52));
    let previous;
    for(let f=0;f<=120;f++){
      const frame=focus(row,portrait,f/120);
      const {zoom,cx,cy,pan,box}=frame,half=portrait?303.75:960;
      const inside=x=>Math.abs(x-cx)*zoom<half-8;
      const visible=y=>540+(y-cy)*zoom;
      assert.ok(inside(box.x)&&inside(box.x+box.w));
      assert.ok(visible(box.y+box.h)<(portrait?818:893));
      for(const edge of [-1,1]){
        assert.ok(inside(960+pan*.13+edge*316*(portrait?.78:1)));
        assert.ok(inside(960+pan*.11+edge*312*(portrait?.79:1)));
        assert.ok(visible((portrait?311:264)+edge*154*(portrait?.78:1))>20);
      }
      for(let i=0;i<count;i++){
        const [x,y]=getEyeAnchor(ensemble,f/30,4,box,i);
        assert.ok(inside(x)&&visible(y)>0&&visible(y)<800);
        assert.ok(y>(portrait?311+.78*146:264+146));
      }
      if(previous){
        assert.ok(Math.abs(previous.cx-cx)<20);
        assert.ok(Math.abs(previous.zoom-zoom)<.012);
      }
      previous=frame;checks++;
    }
    if(layout===0&&count===2){
      const light={kind:'point_shadow',start:-236,end:-86};
      const shot=t=>{
        const cam=focus(row,portrait,t/7);
        return sample('optics',t,cam.pan,layout,null,cam,light);
      };
      const a=shot(1.5);
      assert.notEqual(a,shot(4.8));
      assert.equal(a,shot(1.5));
      assert.throws(()=>sample('optics',1.5,0,layout,null,middle,{...light,start:-50}),/lamp position/);
    }
  }
}
console.log(checks+' camera frames checked for diagram edges, cast, caption clearance and smooth seeking');
