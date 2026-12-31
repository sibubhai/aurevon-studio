import {drawEnsemble} from './ensemble.mjs'
import {paintSet} from './ensemble_sets.mjs'

export function paint(target,row,time) {
// Layered sets share the Premium district, character cards and documentary lighting.
// Pasted-story review timeline. The original editor and authored studies keep their cameras.
if(row.storyShot && row.ensemble){
 const ctx=target.getContext('2d'),H=960,W=H*target.width/target.height,vertical=W<H;
 const span=row.seconds,castList=row.ensemble,n=castList.length;
 const {sin,cos,PI}=Math,idx=row.storyShot-1,dir=(idx%2?1:-1);
 const sat=z=>Math.max(0,Math.min(1,z)),ease=z=>(z=sat(z),z*z*(3-2*z));
 const mystery=row.storyStyle==='Mystery',village=row.storyStyle==='Village';
 const cinema=row.storyStyle==='Cinema',snappy=row.storyStyle==='Shorts';
 const cuts=Math.ceil(span/(snappy?1.08:row.variant===2?1.25:1.69)),part=span/cuts;
 const t=Math.max(0,Math.min(span-.00001,time)),j=Math.floor(t/part),u=t/part-j;
 ctx.save();ctx.setTransform(target.height/H,0,0,target.height/H,0,0);
 ctx.fillStyle='#161929';ctx.fillRect(0,0,W,H);
 // A continuous track on each plane. Cut to a reaction with a foreground wipe.
 function view(beat,phase){
  const side=beat%2?-dir:dir,move=side*(phase-.5),close=(beat+idx)%2===1;
  const focus=(beat+idx)%n;
  const angle=.058*move;
  const scaleBG=(close?1.53:1.32)+.23*move;
  ctx.save();ctx.translate(W/2-move*W*.25,476-39*sin(phase*PI*2));ctx.rotate(-angle);
  ctx.scale(scaleBG,scaleBG);ctx.translate(-960,-510);
  paintSet(ctx,row,t,-move*355);
  if(village&&row.ensembleSet==='nature'){
   for(let k=-2;k<3;k++){
    ctx.save();ctx.translate(960+k*268+move*128,443+Math.abs(k)*21);
    ctx.fillStyle=k%2?'#de9654':'#fff0b8';ctx.fillRect(-110,-79,220,162);
    ctx.fillStyle='#49283a';ctx.fillRect(-25,-36,50,119);
    ctx.fillStyle='#c85435';ctx.beginPath();ctx.moveTo(-135,-69);ctx.lineTo(0,-185);
    ctx.lineTo(135,-69);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#f5a24b';ctx.lineWidth=4;
    for(let x=-110;x<=110;x+=18){ctx.beginPath();ctx.moveTo(x*.18,-158);ctx.lineTo(x,-71);ctx.stroke()}
    for(const side of [-1,1]){
     ctx.fillStyle='#804437';ctx.fillRect(66*side-19,-34,38,52);
     ctx.fillStyle='#ffcc73';ctx.fillRect(66*side-15,-30,30,44)
    }
    ctx.restore()
   }
  }
  ctx.restore();
  if(mystery||row.light==='night'){
   ctx.fillStyle='#070e39ad';ctx.fillRect(0,0,W,H);
   const mx=W*(.5+.26*move),my=184+20*sin(t*.88);
   const halo=ctx.createRadialGradient(mx,my,33,mx,my,206);
   halo.addColorStop(0,'#89dcffaa');halo.addColorStop(1,'#65caff00');
   ctx.fillStyle=halo;ctx.fillRect(mx-206,my-206,412,412);
   ctx.fillStyle='#fffce2';ctx.beginPath();ctx.arc(mx,my,41,0,2*PI);ctx.fill()
  }
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#10132b72');shade.addColorStop(.28,'#35203810');
  shade.addColorStop(.62,'#140b2733');shade.addColorStop(1,'#130f25fa');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  const warm=!mystery&&(village||['fort','court','field','archive','trade'].includes(row.ensembleSet));
  const color=warm?'#ffc05a':'#9bedff';
  const bx=W*(.5+.35*move),by=400+125*sin(2*PI*phase);
  const glow=ctx.createRadialGradient(bx,by,0,bx,by,W*.63);
  glow.addColorStop(0,color+'58');glow.addColorStop(1,color+'00');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  const box={x:0,y:0,w:vertical?550:1310,h:vertical?394:610};
  const spacing=Math.min(box.w/n,129*Math.min(box.h/146,box.w/n/116));
  const aim=(focus-(n-1)/2)*spacing;
  const z=(close?(vertical?(n===3?2.32:1.77):1.41):1.04)+move*.27;
  const top=close?450:475;
  ctx.save();ctx.translate(W*.5+W*.132*move,top+31*sin(phase*2*PI));
  ctx.rotate(angle);ctx.scale(z,z);
  const faceAim=vertical?aim*.88:aim*.52;
  ctx.translate(-box.w/2-(close?faceAim:0),-(box.h-(close?.55:.46)*Math.min(box.h,box.w/n*1.26)));
  // Anchor the floor to the actors' depth plane, independent of background tracking.
  const ground=box.h-box.h*.18,mid=box.w/2;
  const tiles=ctx.createLinearGradient(0,ground,0,ground+350);
  tiles.addColorStop(0,warm?'#a56b47':'#536b78');tiles.addColorStop(1,'#151528');
  ctx.fillStyle=tiles;ctx.fillRect(-W,ground,W*3,1500);
  ctx.fillStyle=warm?'#ffc268':'#9dbdca';ctx.fillRect(-W,ground,W*3,4);
  ctx.lineWidth=2;ctx.strokeStyle='#f7d29347';ctx.beginPath();
  for(let p=-18;p<19;p++){ctx.moveTo(mid+p*68,ground);ctx.lineTo(mid+p*372,ground+660)}
  for(let q=1;q<=10;q++){ctx.moveTo(-W,ground+q*q*7);ctx.lineTo(W*2,ground+q*q*7)}
  ctx.stroke();
  box.heardPulse=.4*Math.pow(Math.max(0,sin(t*4.8+idx)),4);
  drawEnsemble(ctx,castList,t,span,box);ctx.restore();
  const insert=row.storyInsert;
  if(insert&&beat%2===0){
   const k=ease((phase-.04)/.86),distance=insert.start+(insert.end-insert.start)*k;
   ctx.save();ctx.translate(W/2+W*move*.09,569+27*sin(phase*PI));
   const scale=(vertical?.89:1.3)*(1+move*.17);
   ctx.scale(scale,scale);ctx.rotate(-.075*move);
   function disc(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=fill;ctx.fill()
   }
   if(insert.subject==='spears'){
    for(const side of [-1,1]){
     ctx.save();ctx.translate(side*164,66+side*27);ctx.rotate(-side*distance*PI*.5);
     ctx.fillStyle='#432030';ctx.fillRect(-10,-335,20,340);
     ctx.fillStyle='#c97a36';ctx.fillRect(-5,-335,8,339);
     ctx.fillStyle='#ffd56c';ctx.fillRect(-13,-312,26,16);
     ctx.fillStyle='#c6edff';ctx.beginPath();ctx.moveTo(0,-402);ctx.lineTo(-26,-335);ctx.lineTo(0,-317);
     ctx.lineTo(26,-335);ctx.fill();ctx.fillStyle='#749396';ctx.beginPath();ctx.moveTo(0,-402);
     ctx.lineTo(0,-317);ctx.lineTo(26,-335);ctx.fill();ctx.restore()
    }
   }else{
    const coin=insert.subject==='coin',sx=coin?0:12,lx=sx-distance;
    const pool=ctx.createRadialGradient(80,-205,8,80,-205,503);
    pool.addColorStop(0,'#fff0af');pool.addColorStop(.57,'#d29255');pool.addColorStop(1,'#251636');
    ctx.fillStyle=pool;ctx.fillRect(-1300,-1200,2600,1800);
    function figure(x,y,z,shadow){
     ctx.save();ctx.translate(x,y);ctx.scale(z,z);
     const dark=shadow?'#322038':'#26324a',gold=shadow?dark:'#ffd367',red=shadow?dark:'#be3b28';
     if(coin){
      disc(0,-47,48,dark);disc(0,-47,43,gold);
      if(!shadow){disc(0,-47,36,'#af5628');disc(0,-47,32,gold);disc(-9,-58,14,'#fff2b4')}
     }else{
      ctx.fillStyle=dark;ctx.fillRect(-20,-48,14,49);ctx.fillRect(6,-48,14,49);
      ctx.fillStyle=red;ctx.fillRect(-24,-91,48,51);ctx.fillStyle=dark;ctx.fillRect(-33,-88,9,55);
      ctx.fillRect(24,-88,9,55);disc(0,-106,23,shadow?dark:'#ffbd78');
      ctx.fillStyle=dark;ctx.fillRect(-23,-150,46,40);ctx.fillRect(-25,-116,55,9);
      disc(0,-130,6,gold);disc(8,-99,3,dark);
      for(let i=0;i<3;i++)disc(0,-78+i*14,3,gold)
     }
     ctx.restore()
    }
    const mag=1+103/distance;
    figure(66+move*63,-100+26*(mag-1),mag*(coin?1.35:1),true);
    ctx.fillStyle='#562737';ctx.fillRect(-1300,0,2600,700);
    ctx.fillStyle='#ffb34b';ctx.fillRect(-1300,0,2600,6);
    figure(sx,0,1,false);
    const flame=ctx.createRadialGradient(lx,-73,2,lx,-73,116);
    flame.addColorStop(0,'#fff5bd');flame.addColorStop(.5,'#ffae3199');flame.addColorStop(1,'#ffbb2200');
    ctx.fillStyle=flame;ctx.fillRect(lx-120,-195,240,240);
    ctx.fillStyle='#572039';ctx.fillRect(lx-24,-16,48,19);ctx.fillRect(lx-6,-57,12,53);
    ctx.fillStyle='#ad522e';ctx.fillRect(lx-33,-57,66,16);
    ctx.fillStyle='#fff5b2';ctx.beginPath();ctx.ellipse(lx,-76,11,22+4*sin(17*t),.14*sin(9*t),0,2*PI);ctx.fill()
   }
   ctx.restore()
  }
  // Different depths of hanging lights or drifting outdoor flecks.
  for(let b=0;b<34;b++){
   const depth=1+b%3,x=((b*211.7+t*depth*55+W+move*depth*54)%(W+120))-60;
   const y=915-((b*193+t*depth*49)%875)+18*sin(t*3+b);
   ctx.save();ctx.translate(x,y);ctx.rotate(t*2+b);
   ctx.fillStyle=color+(b%3?'88':'52');ctx.beginPath();
   ctx.ellipse(0,0,depth*1.9,1.05*depth,0,0,PI*2);ctx.fill();ctx.restore();
  }
  if(mystery||row.weather==='rain'){
   ctx.strokeStyle='#c3eaff66';ctx.lineWidth=1.15;ctx.beginPath();
   for(let b=0;b<108;b++){
    const y=(b*91+t*(340+93*(b%4)))%1000-35,x=(b*173+W-y*.18+move*70)%(W+180);
    ctx.moveTo(x,y);ctx.lineTo(x-5,y+29)
   }
   ctx.stroke()
  }
  if(cinema){
   ctx.save();ctx.globalCompositeOperation='screen';
   for(let q=0;q<5;q++){
    const a=idx*1.34+q*2.4+t*(.31+q*.083),x=W*(.5+.63*sin(a)),y=480+438*cos(a*1.35);
    const r=120+53*q,g=ctx.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,q%2?'#ff84464d':'#32d4ed40');g.addColorStop(1,'#240f4200');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
   }
   ctx.restore()
  }
  if(warm&&!village)for(const s of [-1,1]){
   ctx.save();ctx.translate(W/2+s*W*.47+move*W*.195,-14);ctx.rotate(.13*sin(2.6*t+s));
   const h=121+39*s+20*sin(t*2);
   ctx.fillStyle='#241630';ctx.fillRect(-3,0,6,h);ctx.translate(0,h);
   ctx.beginPath();ctx.ellipse(0,0,41,54,0,0,2*PI);ctx.fillStyle='#ad3532';ctx.fill();
   ctx.beginPath();ctx.ellipse(0,0,24,52,0,0,2*PI);ctx.fillStyle='#ff9043';ctx.fill();
   ctx.fillStyle='#ffda7a';ctx.fillRect(-6,-50,12,100);
   ctx.fillStyle='#3a1e37';for(const e of [-54,45])ctx.fillRect(-24,e,48,11);
   ctx.fillStyle='#db4436';ctx.fillRect(-4,55,8,31);ctx.restore();
  }
 }
 view(j,u);
 if(j&&u*part<.26){
  const edge=(W+260)*(1-ease(u*part/.26));
  ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(edge,0);ctx.lineTo(edge-260,H);ctx.lineTo(0,H);ctx.clip();
  view(j-1,1);ctx.restore()
 }
 const edge=Math.min(t,span-t);
 if(edge<.16){ctx.fillStyle='rgba(12,13,28,'+(.94*(1-ease(edge/.16)))+')';ctx.fillRect(0,0,W,H)}
 const now=Math.round(t*48000);
 let phrase,active;
 if(row.measuredWords){
  const g=row.measuredWords.find(a=>now>=a[0][1]&&now<a[a.length-1][2]);
  if(g){phrase=g.map(([w])=>w).join(' ');active=g}
 }else{
  const ws=row.text.trim().split(/\s+/);
  const k=Math.min(ws.length-1,Math.floor(now*ws.length/Math.max(1,row.speech||span*48000)));
  const size=vertical?4:7;
  phrase=ws.slice(Math.floor(k/size)*size,Math.floor(k/size)*size+size).join(' ');
 }
 if(phrase){
  ctx.textAlign='center';ctx.lineJoin='round';ctx.font='900 '+(vertical?41:50)+'px "Arial Black","Nirmala UI",sans-serif';
  ctx.strokeStyle='#150f22';ctx.lineWidth=10;
  if(active){
   ctx.save();ctx.translate(W/2,H*.818);ctx.textAlign='left';
   const gap=ctx.measureText(' ').width,widths=active.map(([w])=>ctx.measureText(w).width);
   const full=widths.reduce((a,b)=>a+b,0)+gap*(active.length-1);
   ctx.scale(Math.min(1,W*.86/full),1);
   let x=-full/2;
   active.forEach(([word,start,end],i)=>{
    ctx.fillStyle=now>=start&&now<end?'#ffcf43':'#fffaf0';
    ctx.strokeText(word,x,0);ctx.fillText(word,x,0);x+=widths[i]+gap
   });
   ctx.restore()
  }else{
   ctx.strokeText(phrase,W/2,H*.818,W*.84);
   ctx.fillStyle='#fff0c2';ctx.fillText(phrase,W/2,H*.818,W*.84);
  }
 }
 ctx.textAlign='center';ctx.fillStyle='#fff3d6';ctx.font='bold 13px "Segoe UI"';ctx.fillText('A U R E V O N',W/2,58);
 ctx.restore();return;
}
}

export function ensembleRecovery(row,portrait,v){
 const {layout,ensemble,variant}=row;
 if(!ensemble||![1,2].includes(variant))return null;
 const cue=(a,b)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
 const reveal=cue(.12,.38),reaction=cue(.59,.88),drift=cue(0,1);
 const lead=ensemble.findIndex(p=>['point','operate','explain','carry'].includes(p.action));
 const direction=lead===ensemble.length-1?-1:1;
 const insert=variant===1?reveal-reaction:1-.66*reveal-.34*reaction;
 const follow=variant===1?(-1+reveal+reaction):(.76*drift+.24*reaction);
 const zoom=1.008+(portrait?.075:.144)*insert+.009*drift;
 const center=portrait?960:960+[-226,214,0,176,-194,133,-104][layout%7];
 const width=portrait?509:ensemble.length===3?1100:920;
 const floor=(portrait?779:830)-layout%3*8;
 const height=portrait?303:410;
 const pan=-direction*(portrait?128:285)*(variant===1?.69*follow+.31*(2*drift-1):2*follow-1);
 const object=960+.13*pan;
 const half=(portrait?303.75:960)/zoom;
 const castSpace=half-width/2-(portrait?12:38);
 const boardSpace=half-(portrait?257:360);
 const left=Math.max(center-castSpace,object-boardSpace);
 const right=Math.min(center+castSpace,object+boardSpace);
 const aim=center+direction*follow*(portrait?7:176);
 const wanted=aim+(object-aim)*insert*.86;
 return {zoom,pan,cx:Math.max(left,Math.min(right,wanted)),cy:554-12*insert,
         box:{x:center-width/2,y:floor-height,w:width,h:height},
         portrait,insert,reveal,reaction,direction};
}
