// Illustrated scenery in the native 1920 x 1080 world coordinate system.
// Current shot time alone drives motion so cached scenes can be sought exactly.
export function studyFrame(study,progress){
  const u=Math.max(0,Math.min(1,progress));
  if(study.kind==='shadow'){
    if(![study.start,study.end].every(d=>[-224,-112,-224/3].includes(d)))throw Error('Invalid projection');
    const q=Math.min(1,Math.max(0,(u-.1)/.68));
    const x=q===1?study.end:study.start+(study.end-study.start)*q*q*(3-2*q);
    return {x,ratio:1-224/x};
  }
  if(study.kind==='mirror'){
    if(![study.start,study.end].every(a=>Number.isInteger(a)&&a>=15&&a<=60))throw Error('Invalid incidence');
    const q=Math.min(1,u*1.4),deg=study.start+(study.end-study.start)*q*q*(3-2*q);
    const a=deg*Math.PI/180;
    return {deg,a,x:222*Math.sin(a),y:222*Math.cos(a)};
  }
  if(study.kind==='motion'){
    const {seconds,blue,gold,show}=study;
    if(![seconds,blue,gold].every(Number.isInteger)||seconds<3||seconds>6||
        Math.min(blue,gold)<2||Math.max(blue,gold)>10||blue===gold)throw Error('Invalid motion example');
    const time=['start','line'].includes(show)?0:['blue','gold'].includes(show)?Math.min(1,u*1.4):
          show==='race'?seconds*Math.min(1,u*1.15):seconds;
    return {time,blue:blue*time,gold:gold*time,extent:Math.max(blue,gold)*seconds};
  }
  throw Error('Unrecognized study');
}
export function paintSet(c,row,time,pan=0,frame=null){
  const kind=row.ensembleSet, seed=(row.layout||0)+1, t=time, phase=t+seed;
  const {sin,cos,PI}=Math, TAU=2*PI;
  const u=Math.min(1,Math.max(0,t/(row.seconds||6)));
  const ink='#172738',gold='#edb458',cream='#ffe1aa',teal='#308b89',red='#b13f36';
  const parchment=['#f4c581','#b6794e'],wood=['#795041','#482d31'];
  const p=(n)=>.5+.5*sin(n*43.184+seed*92.7);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const shape=(color,...pts)=>{
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fillStyle=color;c.fill();
  };
  const line=(x,y,X,Y,col,width=3)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  const oval=(x,y,a,b,color,angle=0,stroke=0)=>{
    c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);
    if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  };
  const gradient=(top,bottom,first,last)=>{
    const g=c.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,first);g.addColorStop(1,last);return g;
  };
  const glow=(x,y,r,color)=>{
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,light);
  };
  const arch=(x,y,w,h,color)=>{
    const r=w/2;
    c.beginPath();c.moveTo(x-r,y+h);c.lineTo(x-r,y+r);
    c.arc(x,y+r,r,PI,TAU);c.lineTo(x+r,y+h);c.closePath();
    c.fillStyle=color;c.fill();
  };
  function flag(x,y,h,z,col){
    const w=z*142, flutter=2.8*phase+x*.11;
    line(x,y+h,x,y-8*z,'#422f27',7*z);oval(x,y-9*z,8*z,9*z,gold);
    const wave=s=>y+s*z*(10+15*sin(7*s-flutter));
    for(let i=0;i<10;i++){
      const a=i/10,b=(i+1)/10,l=x+a*w,r=x+b*w+1;
      const patch=color=>shape(color,l,wave(a),r,wave(b),r,wave(b)+z*(78-25*b),
                               l,wave(a)+z*(78-25*a));
      patch(col);patch(sin(7*a-flutter)>0?'#ffdd9833':'#160e2c31');
    }
    const cy=wave(.3)+z*34;
    shape(cream,x+26*z,cy,x+43*z,cy-17*z,x+60*z,cy,x+43*z,cy+17*z);
  }
  function lamp(x,y,z){
    const h=z*(39+6*sin(t*9+x));
    glow(x,y-20*z,125*z,'#ff982981');
    shape('#ff8b2c',x-13*z,y,x+sin(phase*6)*10*z,y-h,x+14*z,y);
    oval(x,y-7*z,7*z,15*z,'#fff3b0');
    shape('#523739',x-26*z,y,x+26*z,y,x+10*z,y+17*z,x-10*z,y+17*z);
    line(x-26*z,y,x+26*z,y,gold,z*5);line(x,y+16*z,x,y+55*z,wood[1],z*9);
  }
  function hills(base,hues){
    hues.forEach((hue,j)=>{
      const points=[-600,940];
      for(let k=-5;k<=21;k++){
        const x=k*148+pan*(.09+j*.13);
        points.push(x,base+92*j-108*p(k+j*6)-54*cos(k*.68+seed));
      }
      shape(hue,...points,3200,940);
    });
  }
  function floor(y,first,last){
    rect(-450,y,2800,1230-y,gradient(y,1120,first,last));
    for(let i=-9;i<=9;i++)line(960+i*114+pan*.43,y,960+i*393+pan,1220,'#110e2626',3);
    for(const d of [16,43,89,166,297,520])line(-450,y+d,2400,y+d,'#1813272b',3);
  }
  function fort(){
    hills(488,['#b48866','#816453']);
    floor(702,'#c58b61','#644343');
    c.save();c.translate(960+pan*.24,0);
    function wall(x,y,w,col){
      rect(x,y,w,702-y,gradient(y,712,col,'#784336'));
      for(let i=0;i<w-24;i+=48){
        rect(x+i,y-28,29,30,col);rect(x+i,y-29,27,4,'#ffdda7');
      }
      for(let i=0;y+30*i<680;i++){
        line(x,y+30*i,x+w,y+30*i,'#52333937',2);
        for(let dx=31+i%2*42;dx<w;dx+=83)
          rect(x+dx,y+30*i,2,30,'#3c213836');
      }
      rect(x,y+21,w,16,'#713b34');rect(x,y+19,w,4,cream);
    }
    wall(-1470,445,2940,'#ad694d');wall(-262,345,524,'#d9915a');
    for(let i=-10;i<=10;i++)arch(i*100,515,58,125,'#562e32');
    for(const side of [-1,1]){
      const x=side*241;
      wall(x-87,256,174,'#d88652');rect(x+28,243,59,459,'#40263a47');
      for(let i=-1;i<2;i++){
        arch(x+i*47,328,21,67,'#422b35');rect(x+i*47-9,390,23,3,gold);
      }
      for(let i=0;i<2;i++)rect(x-96,460+i*135,192,11,'#e6a568');
      flag(x-14,113+side*15,115-side*15,1,side>0?red:'#88414a');
      lamp(side*140,515,.94);
    }
    arch(0,391,253,311,cream);arch(0,405,231,297,'#5b2c32');arch(0,417,212,285,ink);
    const lift=58+144*u*u*(3-2*u);
    c.save();arch(0,417,212,285,ink);c.clip();
    for(let i=-5;i<=5;i++)line(i*21,398,i*21,702-lift,'#734a39',10);
    for(let i=0;i<8;i++)rect(-114,677-lift-i*35,225,8,'#b9814e');
    c.restore();c.restore();
  }
  function interior(court){
    rect(-450,-150,2800,910,gradient(0,712,court?'#342436':'#192839','#734037'));
    floor(695,court?'#b88053':'#996449','#372933');
    c.save();c.translate(960+pan*.18,0);
    const gleam=gradient(160,610,'#ffe5a7','#d38450');
    for(let i=-4;i<=4;i++){
      const x=i*314;
      if(court||!i){
        arch(x,121,264,575,'#be764c');arch(x,135,240,560,'#391e30');
        arch(x,154,215,541,gleam);
        for(let j=-2;j<=2;j++)line(x+j*39,207,x+j*39,695,'#93473970',5);
        for(let j=0;j<8;j++)line(x-107,262+j*50,x+107,262+j*50,'#863c3780',4);
        glow(x,370,284,'#ffce7649');
      }else{
        for(let j=0;j<6;j++){
          const y=218+j*92;
          rect(x-144,y-89,288,87,'#291e29');
          for(let b=0;b<14;b++){
            const h=40+p(i*144+j*17+b)*42,X=x-136+b*20;
            rect(X,y-h,18,h,[red,teal,'#80523f','#ce8353','#5b4b54'][(b+j*3)%5]);
            rect(X,y-h+9,17,3,gold);rect(X+3,y-13,11,3,cream);
          }
          rect(x-142,y,284,7,'#bf7342');
        }
      }
      if(court){
        const drift=10*sin(phase+x);
        for(const s of [-1,1]){
          shape('#84303a',x+s*134,75,x+s*12,75,x+s*108+drift,399,x+s*74+drift,681,x+s*129,681);
          line(x+s*20,86,x+s*108+drift,399,gold,4);
        }
      }
    }
    if(court){
      shape('#8d2934',-118,632,118,632,543,1250,-543,1250);
      for(const s of [-1,1])line(s*97,632,s*469,1250,gold,13);
      arch(0,303,135,277,'#754532');arch(0,313,119,261,gold);arch(0,324,102,231,red);
      rect(-108,504,216,26,gold);rect(-95,530,190,57,'#6d3a34');
      for(let i=0;i<4;i++){
        rect(-144-i*33,587+i*27,288+i*66,27,wood[i%2]);
        rect(-144-i*33,587+i*27,288+i*66,6,'#dea461');
      }
    }else{
      rect(-224,219,448,331,gradient(230,540,...parchment));
      for(const y of [214,550])rect(-244,y,488,13,wood[1]);
      shape('#568575',-192,254,-95,270,-85,320,-14,338,-54,381,-118,375,-143,457,-192,423);
      shape('#597264',72,257,165,281,194,496,146,478,92,372,29,349);
      for(let i=0;i<17;i++){
        const q=i/16;
        oval(-134+265*q,355+89*sin(PI*q),5,5,q<=u?red:'#784d39');
      }
    }
    c.restore();
    for(let i=-4;i<=3;i++){
      const x=1117+314*i+pan*.45;
      rect(x-25,64,50,621,gradient(64,675,'#bd7549','#663638'));
      rect(x-23,66,9,596,gold);
      for(const y of [65,90,652,675])rect(x-44,y,88,19,'#db9a54');
      lamp(x,427,1);
    }
  }
  function harbor(){
    hills(481,['#737577','#405265']);
    rect(-470,536,2860,349,gradient(536,877,'#578790','#173952'));
    for(let i=0;i<100;i++){
      const x=p(i)*2160-123+sin(phase+i)*32,y=537+p(i*7)*280;
      line(x,y,x+28+(y-536)*.25,y,i%3?'#caeaf550':'#ffe1a37d',3);
    }
    c.save();c.translate(954+pan*.31+(u-.5)*145,546+sin(phase*1.9)*8);c.rotate(.024*sin(phase));
    oval(0,16,342,16,'#14293e99');
    for(const [x,h] of [[-145,278],[16,387],[149,252]]){
      line(x,0,x,-h,wood[1],9);flag(x,-h,54,.45,red);
      const billow=14*sin(phase*2+x);
      shape(gradient(-h,-50,'#ffdda1','#b4774b'),x+6,-h+47,x+86+billow,-h*.54,x+101,-70,x+6,-59);
      shape(cream,x-4,-h+65,x-9,-75,x-100,-84);
      line(x,-h+31,x-104,-47,wood[1],2);
    }
    shape(wood[1],-310,-67,320,-71,247,5,-226,5);
    line(-306,-63,316,-67,gold,8);
    for(let x=-232;x<257;x+=41)oval(x,-30,8,8,ink);
    c.restore();
    floor(758,'#8c6044','#392b30');
    for(let i=-4;i<=4;i++){
      const x=960+314*i+pan*.6;
      rect(x-24,655,48,142,wood[1]);oval(x,655,24,9,'#c28b60');
      for(let j=0;j<4;j++)rect(x-29,674+j*9,58,7,gold);
      c.beginPath();c.moveTo(x,692);c.quadraticCurveTo(x+156,790,x+314,692);
      c.lineWidth=7;c.strokeStyle='#c39663';c.stroke();
    }
  }
  function trade(){
    floor(695,'#bd8251','#77503e');
    for(let i=-3;i<=3;i++){
      const x=960+i*430+pan*.42,y=244+33*sin(seed+i);
      rect(x-196,y,392,690-y,'#52363a');
      for(let j=0;j<8;j++){
        const l=x-214+53*j,h=y+135+7*sin(t*2+j);
        const col=j%2?cream:[red,teal,'#ad722e'][(i+3)%3];
        shape(col,x-168+42*j,y,x-126+42*j,y,l+54,h,l,h);
        oval(l+26,h,27,19,col);
      }
      for(const s of [-1,1])rect(x+s*190-6,y+165,15,672-y-165,'#996047');
      rect(x-203,551,406,142,gradient(550,695,...wood));
      for(let f=0;f<4;f++){
        const X=x-139+f*92;
        for(let j=0;j<10;j++)oval(X-29+p(j*11)*58,488+p(j)*48,15,17,[gold,red,'#8ea15c','#bc673d'][f]);
        shape('#d7975c',X-44,523,X+44,523,X+32,556,X-32,556);
        rect(X-48,523,96,6,'#ffe0a1');
      }
    }
  }
  function field(){
    hills(375,['#906f66','#65515a','#493e4a']);
    rect(-500,700,3000,500,gradient(700,1080,'#b59865','#5f4537'));
    for(let i=0;i<44;i++){
      const x=i*49+pan*.34,y=618+52*p(i);
      line(x,y-120*p(i+3)-50,x-6,y,ink,4);
      oval(x,y,28,37,'#46333a');oval(x,y,21,29,'#9e6d46',0,3);
    }
    for(let i=-3;i<=3;i++){
      const h=379+p(i)*160;
      flag(884+i*300+pan*.56,708-h,h,.92+p(i)*.4,i%2?red:'#22565e');
    }
    for(let i=0;i<9;i++)glow(i*314-270+sin(.62*phase+i)*205,658,226,'#ffcc8d31');
  }
  function label(x,y,text,color=cream,size=24,width=260){
    c.save();c.font='bold '+size+'px "Nirmala UI", "Segoe UI", sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y,width);c.restore();
  }
  function mirror(s){
    const {a,x,y,deg}=studyFrame(s,u),hi=s.language==='hi',h=105;
    const normal=!['question','incoming'].includes(s.show),both=['both','turn','trace'].includes(s.show);
    const measure=both||s.show==='measure';
    rect(-269,h,538,9,'#c5fbff');rect(-269,h+9,538,8,'#4b9caf');
    for(let n=-255;n<=256;n+=18)line(n,h+11,n-8,h+21,'#93cddb',2);
    if(normal){
      const length=s.show==='normal'?205*Math.min(1,1.6*u):205;
      for(let n=0;n<length;n+=13)line(0,h-n,0,h-n-6,'#cbecee',2.5);
      label(0,-119,hi?'अभिलंब':'Normal','#cbecee',22);
    }
    for(const sign of [-1,1]){
      const out=sign===1,color=out?'#6ae5f9':'#ffc458';
      if(out&&!both){
        if(s.show==='question')label(141,-22,'?',cream,62);
        continue;
      }
      const front=s.show==='trace'?Math.min(1,Math.max(0,u*2.7-(out?1:0))):1;
      const x1=out?0:-x,y1=out?h:h-y;
      const dx=x,dy=out?-y:y;
      line(x1,y1,x1+dx*front,y1+dy*front,color+'36',12);
      line(x1,y1,x1+dx*front,y1+dy*front,color,4);
      if(front>.01){
        const q=((t*.71)%1)*front,px=x1+dx*q,py=y1+dy*q;
        glow(px,py,22,color+'ad');
        const vx=dx/222,vy=dy/222;
        shape(color,px+9*vx,py+9*vy,px-9*vx-6*vy,py-9*vy+6*vx,px-9*vx+6*vy,py-9*vy-6*vx);
      }
      if(measure&&front>.6){
        c.beginPath();c.arc(0,h,64,-PI/2,-PI/2+sign*a,!out);
        c.strokeStyle=color;c.lineWidth=3;c.stroke();
        const bx=sign*217,by=-83;
        rect(bx-46,by-21,92,42,'#0a2237');
        label(bx,by,Math.round(deg)+'°',color,30);
        line(bx-sign*39,by+20,sign*81*sin(a/2),h-81*cos(a/2),color+'88',1.2);
      }
    }
    glow(-x,h-y,38,'#ffce71d5');oval(-x,h-y,10,10,cream);
    glow(0,h,32,'#ffdf78cd');
    if(s.show==='incoming')label(125,0,hi?'आपतित किरण':'Incident ray',gold,24,202);
  }
  function motion(s){
    const f=studyFrame(s,u),k=458/f.extent,hi=s.language==='hi';
    label(0,-114,f.time.toFixed(1)+(hi?' सेकंड':' s'),cream,25);
    line(-226,-76,-226,100,'#fbe8be',3);
    for(const [i,key] of ['blue','gold'].entries()){
      const y=-22+i*111,x=-226+f[key]*k,col=i?'#ffd45c':'#65daff';
      const muted=(s.show==='blue'&&i)||(s.show==='gold'&&!i);
      c.save();if(muted)c.globalAlpha*=.35;
      line(-253,y+9,264,y+9,'#6d8f9f',4);line(-226,y+9,x,y+9,col,6);
      for(let j=0;j<=s.seconds;j++){
        const p=-226+k*j*s[key];line(p,y+9,p,y+15,col,2);
      }
      rect(x-24,y-17,48,16,col);rect(x-16,y-31,25,15,col);
      for(const q of [-14,14]){
        oval(x+q,y,8,8,ink);oval(x+q,y,4,4,col);
        line(x+q,y,x+q+6*cos((x+226)/8),y+6*sin((x+226)/8),cream,2);
      }
      label(-159,y-55,s[key]+(hi?' मी/से':' m/s'),col,23,137);
      if(!['start','line'].includes(s.show)){
        const n=Math.round(f[key]*10)/10;
        label(148,y-55,n+(hi?' मीटर':' m'),col,26,165);
      }
      c.restore();
    }
    if(s.show==='gap'){
      const l=-226+Math.min(f.blue,f.gold)*k;
      line(l,-94,232,-94,cream,2);
      label(0,113,(hi?'अंतर ':'Gap ')+Math.abs(f.blue-f.gold)+(hi?' मीटर':' m'),cream,23);
    }
    if(s.show==='start'||s.show==='line')glow(-226,4,52+11*sin(phase*3),'#ffc86966');
  }
  function routes(s){
    const hi=s.language==='hi',q=u*u*(3-2*u);
    const mode=s.show;
    // Let the existing moving sailboat occupy the frame during the sea crossing.
    if(mode==='sea')return;
    c.save();c.translate(960+pan*.11,mode==='cloth'?(frame?330:430):270);
    if(frame?.portrait||s.portrait)c.scale(.79,.79);
    if(mode==='cloth'){
      // Two silk rolls at the market stall. The loose end unfurls as it changes hands.
      const w=132+254*q;
      rect(-241,54,483,24,wood[0]);rect(-239,68,478,11,wood[1]);
      for(let i=0;i<2;i++){
        const x=-183+i*48;
        rect(x-21,-94,42,148,i?'#377b82':'#a93940');
        oval(x,-94,21,9,i?'#68afb1':'#e78964');
        oval(x,-94,9,4,wood[1]);
      }
      for(let i=0;i<w;i+=3){
        const wave=sin(i*.048+t*3);
        const y=-81+wave*6+10*i/w;
        rect(i-177,y,4,120,wave>.3?'#e46249':wave<-.4?'#ae3d42':'#ce4c43');
        for(const j of [7,13,107,113])rect(i-177,y+j,4,3,cream);
        if(i%36===0&&i<w-16)shape(gold,i-177,y+43,i-165,y+60,i-177,y+77,i-189,y+60);
      }
      c.restore();return;
    }
    if(mode==='spice'){
      c.translate(96,133);
      for(let i=0;i<3;i++){
        c.save();c.translate((i-1)*134,11*sin(i*2)+3*sin(t*2+i));
        shape('#945233',-60,-23,60,-23,53,69,-55,69);
        oval(0,66,54,12,'#804427');oval(0,-23,61,17,cream);
        for(let j=0;j<52;j++){
          const a=2.4*j,r=Math.sqrt(j/52);
          oval(48*r*cos(a),-39+20*r*sin(a)+12*r,8,6,['#b32e1e','#f8a62e','#624336'][i]);
        }
        oval(0,-20,60,16,'#d19a58',0,5);rect(-55,27,110,6,'#e3ae6d');
        c.restore();
      }
      c.restore();return;
    }
    if(mode==='ideas'){
      // Reveal a woven motif in one manuscript and then in the second.
      for(const side of [-1,1]){
        c.save();c.translate(136*side,0);c.rotate(side*.064);
        rect(-105,-109,210,218,'#edc995');
        for(const y of [-110,110])rect(-115,y-4,230,11,wood[0]);
        const n=side===-1?24:Math.floor(q*24);
        for(let i=0;i<n;i++){
          const x=i%4*40-60,y=Math.floor(i/4)*32-80;
          shape(i%3?teal:red,x,y-15,x+17,y,x,y+15,x-17,y);
          oval(x,y,4,4,cream);
        }
        c.restore();
      }
      c.restore();return;
    }
    rect(-312,-122,624,244,'#30212acc');rect(-306,-116,612,232,gradient(-114,112,'#f6d699','#ca8e55'));
    shape('#55909b',-306,32,-194,57,-99,22,-46,51,42,14,97,43,146,21,238,28,306,-10,306,116,-306,116);
    const names={map:['Trade routes','व्यापार मार्ग'],hubs:['Markets','बाज़ार'],cloth:['Silk','रेशम'],
      land:['Caravan','कारवाँ'],sea:['Sea trade','समुद्री व्यापार'],spice:['Spices','मसाले'],
      ideas:['Exchange of skills','हुनर का आदान प्रदान'],network:['Goods and ideas','सामान और विचार']};
    label(0,-84,names[mode][hi?1:0],ink,28,460);
    for(const sea of [false,true]){
      const points=sea?[[-270,22],[-182,81],[-51,65],[65,87],[178,54],[270,6]]:
                              [[-270,22],[-179,-40],[-55,-4],[49,-38],[160,-22],[270,6]];
      const both=['map','network','ideas'].includes(mode);
      const focus=both||sea===['sea','spice'].includes(mode),col=sea?'#fff4c7':'#883130';
      c.save();if(!focus)c.globalAlpha=.26;
      for(let i=0;i<5;i++){
        const [x,y]=points[i],[X,Y]=points[i+1],v=Math.min(1,Math.max(0,q*5-i));
        line(x,y,X,Y,ink+'61',2);line(x,y,x+v*(X-x),y+v*(Y-y),col,5);
        if(focus&&q*5>=i&&(q*5<i+1||i===4)){
          const px=x+v*(X-x),py=y+v*(Y-y);
          glow(px,py,36,'#ffefafcb');
          if(sea){
            shape(wood[1],px-19,py,px+18,py,px+9,py+9,px-12,py+9);
            shape(cream,px,py-27,px,py-2,px+14,py-3);line(px,py-28,px,py,ink,2);
          }else{
            rect(px-11,py-16,22,15,red);line(px,py-16,px,py,gold,3);
          }
        }
      }
      for(const [x,y] of points){oval(x,y,6,6,ink);oval(x,y,3,3,cream)}
      c.restore();
    }
    c.restore();
  }
  function diagram(){
    // Different practical surroundings for the experiment, the workshop and the receiver.
    if(['energy','workshop','optics','relay'].includes(kind)){
      const base=kind==='workshop'?'#653d35':kind==='energy'?'#21354c':kind==='relay'?'#0b2038':'#25485a';
      const light=kind==='workshop'?'#efa453':kind==='energy'?'#4cddb5':kind==='relay'?'#7db6fe':'#8be8ee';
      rect(-400,-250,2720,997,gradient(-100,750,base,'#111f33'));
      for(let i=-4;i<=4;i++){
        const x=960+i*244+pan*.25;
        rect(x-110,44,220,614,'#091b29');rect(x-108,46,216,609,base);
        rect(x-92,67,184,6,light);glow(x,75,135,light+'39');
        if(kind==='optics'&&row.opticalStudy?.kind==='point_shadow'){
          rect(x-96,139,192,390,'#102437');
          line(x-90,539,x+90,539,light+'67',3);
        }else if(kind==='optics'){
          for(let j=0;j<4;j++)line(x-97+j*34,600,x+69+j*14,175,['#fb826f','#f7d65a','#66efc1','#87bbf8'][j]+'5a',5);
        }else if(kind==='workshop'){
          for(let j=0;j<3;j++){
            const y=163+j*166;rect(x-105,y+99,210,13,'#342127');
            for(let n=0;n<4;n++){
              const h=32+p(i*17+n*7+j)*61;
              rect(x-96+n*50,y+99-h,43,h,n%2?'#b27146':'#80574b');
              rect(x-89+n*50,y+109-h,24,9,cream);
            }
          }
        }else if(kind==='energy'){
          for(let j=0;j<5;j++){
            const y=156+j*96;rect(x-80,y,164,69,ink);
            rect(x-75,y+6,148*(.56+.37*sin(phase+i+j*.42)),56,light+'99');
          }
        }else{
          for(let j=0;j<3;j++){
            const y=205+j*160;
            rect(x-93,y-70,186,141,'#08192b');
            for(let n=0;n<44;n++)rect(x-84+n*3.8,y+23*sin(n*.29-phase*4)*sin(phase+n*.16+j),4,3,light);
          }
        }
      }
      rect(-400,665,2720,64,'#111b28');rect(-400,671,2720,4,light+'80');
    }
    const boardX=960+pan*.13,boardY=frame&&kind!=='orbit'?(frame.portrait?311:264):340;
    const boardScale=(frame?.portrait||row.study?.portrait) ? .78 : 1;
    const shadow=kind==='optics'&&row.opticalStudy?.kind==='point_shadow';
    // Backlight belongs to the demonstration surface, not the foreground cast.
    // For the shadow experiment track the physical lamp, independently of the lens.
    let lamp;
    if(shadow){
      const a=row.opticalStudy;
      if(row.study?.kind==='shadow'){
        if(a.start!==row.study.start||a.end!==row.study.end)throw Error('Projection mismatch');
        lamp=studyFrame(row.study,u).x;
      }else{
        if(![-236,-86].includes(a.start)||![-236,-86].includes(a.end))throw Error('Invalid lamp position');
        lamp=a.start+u*u*(3-2*u)*(a.end-a.start);
      }
    }
    if(frame&&kind!=='orbit'){
      const fx=boardX+boardScale*(shadow?lamp:0);
      glow(fx,boardY,560+246*frame.insert,shadow?'#ffbf5559':'#80ddff42');
      glow(boardX+boardScale*224,boardY,210+317*frame.reveal,shadow?'#ffc96d45':'#9feffe38');
    }
    c.save();c.translate(boardX,boardY);
    if(boardScale!==1)c.scale(boardScale,boardScale);
    if(kind==='orbit'){
      // The existing native solar plate already draws planets. Observe it from a glazed gallery.
      for(const side of [-1,1]){
        shape('#142337',470*side,-480,524*side,-480,672*side,601,565*side,601);
        line(464*side,-480,565*side,601,'#45758e',10);
      }
      for(let i=0;i<45;i++){
        const x=(i*319+12*t)%2100-1050;
        oval(x,p(i)*364-231,2,2,'#d5eafa99');
      }
      c.restore();return;
    }
    for(const s of [-1,1])line(s*224,94,s*224,395,'#304654',14);
    rect(-316,-154,632,300,'#405468');rect(-308,-146,616,282,gradient(-146,134,'#162239','#124250'));
    for(let i=-12;i<=12;i++)line(i*24,-134,i*24,126,'#91cad515',1);
    for(let i=-5;i<=5;i++)line(-293,i*24,293,i*24,'#91cad515',1);
    line(-306,-145,307,-145,'#93cdc9',3);
    if(row.study?.kind==='mirror'){
      mirror(row.study);
    }else if(row.study?.kind==='motion'){
      motion(row.study);
    }else if(shadow){
      // Tangent rays intersect a fixed wall. A closer light widens the projected shadow.
      const X=lamp,W=224,H=28;
      const h=H*(W-X)/(-X);
      shape('#ffe7ae33',X,0,W,-132,W,132);
      shape('#040e23ec',0,-H,W,-h,W,h,0,H);
      rect(W,-128,14,256,cream);rect(W,-h,14,h*2,'#645066');
      line(-267,90,10,90,'#a58c68',6);
      line(X,16,X,88,gold,6);rect(X-20,84,40,10,cream);
      line(0,H,0,89,'#79879a',4);rect(-6,-H,6,H*2,'#9ad2ca');
      for(const sign of [-1,1]){
        line(X,0,0,sign*H,cream,3);line(0,sign*H,W,sign*h,gold,2);
        const q=(t*.68)%1;
        glow(X+(W-X)*q,sign*h*q,13,'#fff5bbac');
        line(W+25,sign*h,W+45,sign*h,'#ffae76',3);
      }
      line(W+35,-h,W+35,h,'#ffae76',2);
      if(frame){
        // Trace the two tangent rays once, then mark the measured shadow.
        // Both markers remain on the actual wall intersections as the source moves.
        const trace=Math.min(1,Math.max(0,(u-.09)/.57));
        const q=trace*trace*(3-2*trace);
        for(const sign of [-1,1]){
          const px=X+(W-X)*q,py=sign*h*q;
          line(X,0,px,py,'#fff09c',3.6);
          glow(px,py,26,'#fff5b89e');
          if(frame.reaction>0){
            const tip=sign*h;
            const n=frame.reaction*9;
            shape(cream,W+35,tip,W+35-n*.66,tip-sign*n,W+35+n*.66,tip-sign*n);
          }
        }
      }
      glow(X,0,94,'#f8bf4eae');oval(X,0,12,12,'#fff9cd');
        if(row.study?.kind==='shadow'){
          const {show,language}=row.study,hi=language==='hi';
          label(X,-73,hi?'रोशनी':'Light',cream,23,91);
          label(9,-74,hi?'कार्ड':'Card',cream,23,68);
          if(['baseline','move','measure','return'].includes(show)){
            // Only label the integer ratio after the lamp has settled.
            const ratio=h/H;
            if(Math.abs(ratio-Math.round(ratio))<1e-8){
              label(124,-110,Math.round(ratio)+'×',gold,36,93);
            }
          }else if(show==='equal'){
            for(const from of [-224,0]){
              line(from+7,112,from+217,112,gold,2);
              label(from+112,130,hi?'समान दूरी':'Equal gap',cream,21,154);
            }
          }else label(133,-109,hi?'परछाई':'Shadow',gold,25,128);
        }
    }else if(kind==='optics'){
      shape('#8fe5ee61',-119,94,-9,-110,101,94);
      line(-119,94,-9,-110,'#a3ffff',4);line(-9,-110,101,94,'#a3ffff',4);
      line(-119,94,101,94,'#a3ffff',4);
      line(-290,-63,-62,-12,cream,10);line(-62,-12,44,-12,'#ffffff',7);
      const beam=(t*.88)%1;
      glow(-290+228*beam,-63+51*beam,47,'#fffaca9e');
      ['#ff5842','#ff9335','#fed561','#43dca6','#50bdff','#9472ff','#ce75fa'].forEach((color,i)=>{
        const dy=15+i*16;
        line(44,-12,295,dy,color,5);
        glow(44+251*beam,-12+beam*(dy+12),20,color+'90');
      });
    }else if(kind==='relay'){
      for(const s of [-1,1]){
        const x=s*196;line(x-48,95,x,-72,cream,7);line(x+48,95,x,-72,cream,7);
        for(let i=0;i<4;i++)line(x-13-i*9,-27+34*i,x+13+i*9,-27+34*i,gold,4);
        oval(x,-76,9,9,gold);
      }
      for(let i=0;i<6;i++){
        const v=(i/6+t*.57)%1,x=-196+392*v;
        c.beginPath();c.moveTo(x-15,-114);c.quadraticCurveTo(x+19,-73,x-15,-32);
        c.strokeStyle='#82f0ff';c.lineWidth=5;c.stroke();
      }
      glow(196,-76,52+14*sin(t*6*TAU*.57),'#fce074a3');
    }else if(kind==='energy'){
      // Closed circuit with a cell and a globe.
      const wire=(a,b,x,y)=>line(a,b,x,y,'#9fdeda',6);
      wire(-181,-70,-181,77);wire(181,-70,181,77);
      wire(-181,-70,-44,-70);wire(44,-70,181,-70);
      wire(-181,77,-14,77);wire(14,77,181,77);
      line(-14,36,-14,118,cream,6);line(14,54,14,100,cream,10);
      oval(0,-70,44,44,gold,0,6);line(-29,-99,29,-41,gold,5);line(29,-99,-29,-41,gold,5);
      glow(0,-70,90+8*sin(phase*3),'#ffe172c8');
      for(let i=0;i<4;i++){
        const step=(i/4+t*.42)%1;
        oval(-21-step*154,77,5,5,cream);oval(21+step*154,77,5,5,cream);
      }
    }else if(kind==='distance'){
      line(-236,53,236,53,cream,4);
      for(let i=-4;i<=4;i++)line(i*59,38,i*59,67,cream,3);
      const x=-236+472*u;
      rect(-236,46,x+236,12,'#4fcace');line(x,32,x,-28,gold,4);oval(x,-28,15,15,gold);
      oval(0,-82,34,34,cream,0,3);line(0,-82,26*sin(u*TAU),-82-26*cos(u*TAU),cream,4);
    }else{
      for(const s of [-1,1]){
        c.save();c.translate(s*83,-4);c.rotate(s*t*.74+(s===1?PI/12:0));
        const hue=s>0?gold:'#80dadb';
        for(let i=0;i<12;i++){c.rotate(PI/6);rect(-10,-91,20,22,hue)}
        oval(0,0,65,65,hue,0,22);
        for(let i=0;i<3;i++){c.rotate(PI/3);line(0,-58,0,58,hue,13)}
        oval(0,0,19,19,ink);oval(0,0,9,9,hue);c.restore();
      }
    }
    c.restore();
  }
  function outdoors(){
    if(kind==='nature'){
      for(let i=-3;i<=3;i++){
        const x=960+i*297+pan*.35;
        line(x,720,x,421,'#275d45',10);
        for(let j=0;j<8;j++){
          const a=(j%2?1:-1),angle=-.47+.08*sin(t*2+i+j);
          oval(x+59*a,630-j*32,73,28,j%3?'#679c4a':'#cacc5f',a*angle);
          line(x,661-j*32,x+113*a,604-j*32,'#295744',4);
        }
        for(let j=0;j<8;j++)oval(x+28*cos(j*PI/4),414+28*sin(j*PI/4),16,16,cream);
        oval(x,414,19,19,'#dc8529');
      }
    }else if(kind==='expedition'){
      hills(408,['#8b9f9f','#617882']);
      for(let i=-3;i<4;i++){
        const x=i*385+960+pan*.32,y=101+p(i)*264;
        shape('#405769',x-387,646,x,y,x+395,646);
        shape('#77868c',x-387,646,x,y,x-84,646);
        shape('#e2e1d2',x-88,y+124,x,y,x+87,y+121,x+21,y+84,x,y+137,x-51,y+99);
      }
      flag(811+pan*.55,434,274,.76,red);
    }else{
      const x=-384+2630*u;
      rect(x-177,534,353,148,'#345568');rect(x-177,634,353,14,gold);
      for(let j=-2;j<=2;j++)rect(x+j*65-27,549,54,61,'#a7c7c9');
      for(const s of [-1,1]){oval(x+s*106,680,30,30,ink);oval(x+s*106,680,13,13,cream)}
    }
  }
  c.save();
  try{
    c.lineCap='round';c.lineJoin='round';
    switch(kind){
      case 'court':case 'archive':interior(kind==='court');break;
      case 'fort':fort();break;
      case 'harbor':harbor();break;
      case 'trade':trade();break;
      case 'field':field();break;
      case 'optics':case 'relay':case 'distance':case 'orbit':case 'energy':case 'workshop':diagram();break;
      case 'nature':case 'expedition':case 'street':outdoors();break;
      default:throw new RangeError('Unsupported ensemble scenery');
    }
    if(row.study?.kind==='trade')routes(row.study);
  }finally{c.restore()}
}
