/**
 * Illustrated cast for AUREVON's existing Canvas plates. Like the distance
 * explainer, each drawing uses the sole as y=0, hip near -50 and head near
 * -101. All poses seek directly from the shot clock, including eye targets.
 * No external images, imported models, or global animation state.
 */
const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos;
const ink='#151d30', shade='#353f59', cream='#ffefd3', shine='#fffbee';
const unit=v=>Math.max(0,Math.min(1,v));
const ease=v=>(v=unit(v),v*v*(3-2*v));
const sweep=(t,inAt,outAt,r=.11)=>ease((t-inAt)/r)*ease((outAt-t)/r);
const chalk='#fff7df', brass='#ffbf59';

function pose(people,t,duration,box,i){
  const {x,y,w,h}=box, n=people.length, a=people[i];
  if(!(n===2||n===3)||!a||![x,y,w,h,t,duration].every(Number.isFinite)||Math.min(w,h,duration)<=0)
    throw new RangeError('Two or three performers and a finite stage are required');
  const seed=a.variant>>>0, v=unit(t/duration), sec=v*duration, beat=seed%97*.17;
  const face=box.facing===-1||box.facing===1?box.facing:i===0?1:i===n-1?-1:seed%2?1:-1;
  const heard=unit(box.heardPulse||0), seen=unit(box.seenPulse||0);
  const hit=Math.max(heard,seen*.44,a.action==='react'?sweep(v,.19+.03*i,.5+.03*i,.085):0);
  const cue=sweep(v,.045+i*.049,.79+i*.035,.17), follow=sin(sec*3.55+beat);
  const lift=cue*(.83+.17*follow), breath=sin(sec*2.67+beat);
  const moving=a.action==='walk'||a.action==='carry';
  // One short approach. A foot stays fixed on the floor until the other
  // has come down. Travel uses shot time so a held ending never foot-slides.
  const step=moving?ease((sec-.12*i)/Math.min(1.45,duration*.78)):0;
  const travel=step*24, footA=24*ease(step*2), footB=24*ease(step*2-1);
  const raiseA=9*sin(Math.PI*unit(step*2)), raiseB=9*sin(Math.PI*unit(step*2-1));
  const bob=-(raiseA+raiseB)*.27;
  const front=i===0, depth=front?1:i===1?.91:.96;
  const build=Number.isFinite(a.build)?Math.max(.9,Math.min(1.1,a.build)):1;
  const row=Math.min(h/146,w/n/116);
  const scale=row*depth*(.962+seed%5*.009);
  const spacing=Math.min(w/n,129*row);
  // Reserve more space for the forward hand than for the back.
  const px=x+w/2+(i-(n-1)/2)*spacing+face*scale*((moving?travel-12:0)-7);
  const py=y+h-row*(7+(1-depth)*93);
  const crouch=4*hit, hip=[breath*1.3,-49+bob+crouch];
  const lean=(a.action==='record'||a.action==='operate'?4:2)*lift-6*hit;
  const sx=hip[0]+lean+.75*sin(beat+sec*1.5),sy=-78+crouch+bob+breath*1.25;
  const tilt=.045*breath-.20*hit+(a.action==='record'?.24*cue:
      a.action==='observe'||a.action==='point'||a.prop==='telescope'?-.14*cue:.065*cue*follow);
  const head=[sx+2*lift,sy-22];
  const gaze=1.5*lift+1.15*sin(beat+sec*1.16), eyeY=-1.5+(a.action==='record'?2*cue:-cue);
  return {a,seed,face,scale,px,py,build,sec,beat,hit,seen,heard,breath,follow,lift,cue,v,
          head,tilt,hip,sx,sy,eyeX:10+gaze,eyeY,
          left:[-12+footA-travel,-3-raiseA],right:[11+footB-travel,-3-raiseB],
          stride:moving?sin(step*TAU):0};
}

export function getEyeAnchor(people,t,duration,box,index=0){
  const {head,tilt,eyeX,eyeY,face,scale,px,py}=pose(people,t,duration,box,index);
  return [px+face*scale*(head[0]+eyeX*cos(tilt)-eyeY*sin(tilt)),
          py+scale*(head[1]+eyeX*sin(tilt)+eyeY*cos(tilt))];
}

function brushes(c){
  function finish(fill,edge,width){
    if(fill){ c.fillStyle=fill;c.fill(); }
    if(edge){ c.lineWidth=width;c.strokeStyle=edge;c.stroke(); }
  }
  function path(points,fill=null,edge=ink,width=1.7){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
      const p=points[i];
      if(p.length===2)c.lineTo(...p);
      else if(p.length===4)c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if(fill)c.closePath();
    finish(fill,edge,width);
  }
  function oval(x,y,rx,ry,fill,edge=null,width=1.5){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);finish(fill,edge,width);
  }
  const line=(col,width,...points)=>path(points,null,col,width);
  function ramp(x1,y1,x2,y2,light,dark){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    g.addColorStop(0,light);g.addColorStop(1,dark);return g;
  }
  function local(x,y,rotate,fn){
    c.save();
    try{c.translate(x,y);c.rotate(rotate);fn();}finally{c.restore();}
  }
  return {c,path,oval,line,ramp,local};
}

function portrait(b,p,col){
  const {path,oval,line,ramp,local}=b;
  const {a,head,tilt,sec,beat,seed,eyeX,eyeY,hit,cue,follow,seen}=p;
  local(...head,tilt,()=>{
    const r=16+seed%3*.54;
    if(a.hat==='hood')oval(-2,-1,20,21,col,ink,2.6);
    if(a.hat==='bun'){
      oval(-13,-15,8.2,8.5,ink);
      line(col,3,[-17,-10],[-9,-17]);
    }
    oval(0,0,r,17.5,ramp(5,-10,-8,21,shine,'#e7be92'),ink,2.8);
    line('#fffdf3',1.4,[-13,-4],[-11,-12,-4,-13]);
    const blink=Math.max(seen*.94,sweep(((sec+seed*.024)%3.58),.14,.32,.075));
    const wide=1+.32*hit, brows=eyeY-6-hit*2.3;
    for(const x of [eyeX-9,eyeX]){
      oval(x,eyeY,1.78,Math.max(.46,2.85*(1-blink)*wide),ink);
      if(blink<.35)oval(x+.4,eyeY-1,.48,.6,shine);
      line(ink,1.45,[x-3,brows+.64],[x,brows-1.1,x+2.3,brows+.1]);
    }
    oval(-5,5.3,2.95,1.35,'#d6846a78');
    if(hit>.28)oval(7,7,1.9,1.6+hit*1.65,ink);
    else if(['explain','signal'].includes(a.action)&&cue>.2)
      oval(6.8,7,3.15,.95+cue*1.7*(1+sin(sec*14+beat))*.5,ink);
    else line(ink,1.53,[3,6],[6,8+(a.action==='record'?0:1.6+follow*.4),10,6.4]);
    const hair=['#24243b','#563535','#263854','#654535'][seed%4];
    if(!['hood','helmet','wrap'].includes(a.hat)){
      path([[-17,2],[-21,-14,-6,-17],[3,-21,13,-12],[5,-14,-2,-9],[-6,-7,-10,0],[-12,-3]],hair,ink);
      line('#ffffff38',1.3,[-13,-10],[-10,-15,-4,-14]);
    }
    if(a.hat==='glasses'){
      for(const x of [eyeX-9,eyeX])oval(x,eyeY,4.6,4.65,'#83cbc727',ink,1.4);
      line(ink,1.55,[eyeX-13,eyeY],[-13,-3]);
    }else if(a.hat==='headset'){
      line(ink,3,[-14,0],[-14,-24,2,-18]);
      oval(-13,1,4.6,6.7,col,ink,2.1);
      line(ink,1.52,[-13,5],[-12,10,-1,9]);oval(0,9,2.3,1.35,ink);
    }else if(a.hat==='hood'){
      path([[-17,6],[-25,-20,1,-20],[15,-20,18,-7],[8,-18,-8,-9],[-13,-5]],col);
    }else if(a.hat==='wrap'){
      path([[-17,1],[-27,-16,-9,-20],[10,-25,18,-10],[2,-12,-9,-4]],col);
      line(cream,1.7,[-14,-4],[-9,-14,10,-16]);
      line('#1a203d73',2,[-17,-10],[-5,-17,0,-19]);
    }else if(a.hat==='crown'){
      path([[-14,-11],[-17,-23],[-8,-17],[-2,-26],[5,-17],[14,-23],[13,-12]],brass);
      line(cream,1.4,[-12,-14],[10,-15]);oval(0,-16,2.25,2.4,col,ink,1);
    }else if(a.hat==='cap'||a.hat==='helmet'||a.hat==='hat'){
      const broad=a.hat==='hat';
      const cap=a.hat==='cap';
      path([[-17,-9],[-15,-25,10,-25,17,-10]],col,ink,2);
      line('#ffffff93',1.8,[-12,-15],[-8,-20,0,-19]);
      if(!cap)line(ink,2.7,[-16,-12],[14,-13]);
      const brim=broad?25:19;
      path([[-brim,-9],[12,-13,brim+4,-10],[brim+6,-7,12,-8],[-brim,-6]],col);
    }else if(a.hat==='quiff'){
      path([[-14,-11],[-18,-17,-16,-22],[-12,-16,-8,-19],[0,-26,13,-22],[19,-20,13,-14],[9,-10,-3,-12]],hair);
      line('#fcdec966',1.5,[-7,-16],[2,-22,10,-20]);
    }
  });
}

// The grip of every object is its local origin. Handles, spines and wrists
// follow one curve so a map cannot float away on a gesture or a camera seek.
function object(b,kind,p){
  const {oval,line,path,ramp}=b;
  const {sec,beat}=p;
  if(kind==='book'||kind==='map'){
    path([[-15,-14],[-8,-16,0,-11],[6,-16,14,-13],[13,1],[5,-1,0,3],[-6,0,-14,1]],chalk);
    line('#8c6e50',1,[0,-10],[0,2]);
    if(kind==='map'){
      line('#3e9da3',2,[-12,-5],[-7,-13,-2,-6],[4,-2,11,-9]);
      line('#c6533d',1.7,[5,-10],[9,-6]);line('#c6533d',1.7,[9,-10],[5,-6]);
    }else for(const i of [-9,-6,-3]){
      line(shade,.9,[-11,i],[-3,i+1]);line(shade,.9,[3,i+1],[10,i]);
    }
  }else if(kind==='scroll'){
    path([[-9,-16],[10,-16],[9,5],[-10,5]],'#f5ca85');
    for(const y of [-16,5])line('#995634',3.25,[-11,y],[12,y]);
    for(let k=0;k<4;k++)line('#735134',1.12,[-6,-12+k*3],[5-k%2*4,-12+k*3]);
    oval(6,2,3,3,'#c34933');
  }else if(kind==='flask'){
    path([[-3,-5],[3,-5],[3,1],[9,11,5,12],[-6,12],[-9,10,-3,1]],'#cae7ef');
    path([[-5,6],[5,4],[6,11],[-6,11]],'#13afa4',null);
    line(ink,2,[-4,-5],[4,-5]);oval(2,7,1,1,shine);
  }else if(kind==='radio'){
    line(ink,1.85,[3,-8],[5,-18]);
    path([[-6,-10],[6,-10],[6,6],[-6,6]],shade);
    line('#81e6c5',2.5,[-3,-6],[3,-6]);
    line(chalk,1,[-3,-2],[3,-2]);
  }else if(kind==='lantern'){
    oval(0,5,5,5,null,ink,1.6);
    oval(0,15,19,19,'#ffad3c27');
    path([[-6,9],[6,9],[5,22],[-5,22]],ramp(0,10,0,22,shine,'#f7982d'));
    for(const y of [8,22])line(ink,2.8,[-7,y],[7,y]);
    oval(0,17,2,4,shine);
  }else if(kind==='shield'){
    path([[-12,-12],[0,-17],[12,-12],[11,10,0,16],[-11,10,-12,-12]],'#725143',ink,2.4);
    line(brass,2,[-9,-10],[0,-13],[9,-10],[8,6,0,12],[-8,6,-9,-10]);
    oval(0,0,5,5,brass,ink,1.55);
  }else if(kind==='clock'){
    oval(0,-8,10.75,10.75,cream,ink,2.4);
    line(ink,1.65,[0,-15],[0,-8],[5,-6]);
    line('#c25b43',1.18,[0,-8],[8*sin(sec+beat),-8-8*cos(sec+beat)]);
  }else if(kind==='telescope'){
    line(ink,5,[-12,0],[10,0]);line(brass,3.2,[-10,0],[6,0]);
    path([[-1,-3],[14,-5],[14,5],[-1,3]],brass);
    oval(14,0,2,5,'#97e0ed',ink);
  }
}

function drawActor(b,p){
  const {c,oval,path,line,local}=b;
  const {a,seed,face,scale,px,py,build,sec,beat,hip,sx,sy,left,right,hit,lift,follow,breath,stride,cue,head,tilt,eyeX,eyeY}=p;
  const col=/^#[a-f0-9]{6}$/i.test(a.accent)?a.accent:'#ea8455';
  local(px,py,0,()=>{
    c.scale(face*scale,scale);
    oval(-3,1,31,4.2,'#090f2544');oval(0,.5,21,2.2,'#080e2688');
    for(const [i,foot] of [left,right].entries()){
      const [fx,fy]=foot,side=i===0?-1:1;
      if(fy>-6)oval(fx+1,1,9,1.95,'#0c132c88');
      const bend=4+(-3-fy)*.81;
      line(i?ink:'#303850',6.2*build,[hip[0]+side*1.6,hip[1]],
        [hip[0]+fx*.32+bend,(fy+hip[1])*.5,fx,fy]);
      line(ink,6.25,[fx-1,fy],[fx+5,fy-.1]);
      line(col,1.22,[fx-2,fy+2],[fx+6,fy+2]);
    }
    let far=[-16+6*stride,-46],near=[17-7*stride,-49+breath],toolTilt=-.08+.07*follow;
    const open=sin(sec*2.86+beat);
    switch(a.action){
      case 'point': near=[23+10*cue,sy+12-24*lift];far=[-9,-56];break;
      case 'explain':near=[24+3*open,sy+18-20*lift];far=[-18-5*cue,sy+18+6*open];break;
      case 'observe':near=[18,sy+12-33*cue];far=[-5,-55];break;
      case 'measure':near=[20+9*lift,sy+14-14*cue];far=[8,sy+13-10*cue];break;
      case 'record':near=[20,sy+17-7*cue];far=[14+3*sin(sec*10),sy+9-6*cue];break;
      case 'signal':near=[20+6*open,sy+14-39*lift];far=[-17,-56];break;
      case 'carry':near=[18,sy+18];far=[8,sy+18];break;
      case 'operate':near=[21+7*open,sy+21-5*lift];far=[14+5*lift,sy+14];break;
      case 'react':near=[17,sy+17-27*hit];far=[-16-5*hit,sy+15-23*hit];break;
    }
    const writes=a.action==='record'&&['book','map','scroll'].includes(a.prop);
    if(a.prop==='telescope'){
      const theta=tilt-.12+.045*follow;
      const ex=head[0]+eyeX*cos(tilt)-eyeY*sin(tilt);
      const ey=head[1]+eyeX*sin(tilt)+eyeY*cos(tilt);
      near=[ex+13*cos(theta),ey+13*sin(theta)];toolTilt=theta;
    }else if(a.prop==='radio')near=[19,sy+12-19*lift];
    else if(a.prop==='shield'&&a.action==='signal'){
      near=[21,sy+24-6*lift];far=[-20-5*open,sy+13-38*lift];
    }
    else if(a.prop==='lantern')near=[20,sy+25-15*lift];
    else if(a.prop&&a.prop!=='none')near=[Math.min(25,near[0]),Math.max(sy+9,near[1])];
    const arm=(end,back)=>{
      const midX=back?Math.min(-13,end[0]-5):Math.max(11,end[0]*.64);
      const midY=sy+(end[1]-sy)*.6+(a.action==='point'&&!back?3:15);
      line(back?shade:ink,5.3*build,[sx,sy+4],[midX,midY,...end]);
    };
    if(!writes){arm(far,true);oval(...far,3.5,3.5,cream,ink,1.9);}
    line(ink,8*build,[...hip],[sx,sy-8]);
    // Split-panel vest and scarf identify an actor even in silhouette.
    const hem=hip[1]-(seed%3===0?1:7),half=7.4*build;
    path([[sx-half,sy+2],[sx+half,sy+2],[hip[0]+half-1,hem],[hip[0]-half,hem]],col,ink,2.15);
    path([[sx-half,sy+3],[sx-1,sy+3],[hip[0],hem-1],[hip[0]-half+1,hem-1]],'#0f1a3c4f',null);
    if(seed%3===1)line(chalk,1.5,[sx+2,sy+6],[hip[0]+3,hem-2]);
    if(seed%3===2)line(cream,2,[hip[0]-5,hem-5],[hip[0]+5,hem-5]);
    if(a.hat==='helmet'||a.hat==='headset')path([[sx+1,sy+9],[sx+6,sy+9],[sx+6,sy+14],[sx+1,sy+14]],shine,ink,.8);
    else path([[sx-2,sy+2],[sx-8,sy-1],[sx-20,sy+4+2*follow,sx-27,sy+2+4*open],
               [sx-22,sy+9+3*open],[sx-14,sy+12+2*open,sx-2,sy+5]],col,ink,1.55);
    line(ink,7,[sx-7,sy+1],[sx+7,sy+1]);line(col,4.1,[sx-7,sy+.5],[sx+7,sy+.5]);
    portrait(b,p,col);
    arm(near,false);
    local(...near,toolTilt,()=>object(b,a.prop,p));
    if((!a.prop||a.prop==='none')&&a.action==='point')line(ink,3.25,near,[near[0]+6,near[1]-4*lift]);
    oval(...near,3.95,3.95,cream,ink,2.1);
    if(writes){
      const tip=[near[0]-3+3*sin(sec*9.8+beat),near[1]-6+1.4*sin(sec*5)];
      line(ink,4.55,[sx-5,sy+5],[sx-18,sy+24,tip[0]-5,tip[1]-5]);
      line(ink,2.1,[tip[0]-7,tip[1]-7],tip);
      oval(tip[0]-5,tip[1]-5,2.6,2.6,cream,ink,1.4);
    }
  });
}

export function drawEnsemble(ctx,people,t,duration,box){
  if(!Array.isArray(people)||![2,3].includes(people.length)||new Set(people.map(p=>p.id)).size!==people.length)
    throw new RangeError('Expected two or three distinct characters');
  const poses=people.map((_,i)=>pose(people,t,duration,box,i));
  ctx.save();
  try {
    ctx.lineCap=ctx.lineJoin='round';
    const b=brushes(ctx);
    for(const p of poses.sort((a,b)=>a.py-b.py))drawActor(b,p);
  }finally{ctx.restore();}
}
