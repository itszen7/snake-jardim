// ---- Desenho ----
const SKIN=[{base:'#4169ff',edge:'#1c2f94',light:'#86a6ff',spot:'#ffe066'},{base:'#ff8b2b',edge:'#96400a',light:'#ffc078',spot:'#fff3d6'}];
const INK='#173d22', dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()};
const oval=(g,x,y,a,b,f,rot=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),rot,0,7);g.fill()};

// Relva, maçã e pedregulhos são pintados uma vez por tamanho e depois só copiados
let art={};
function sheet(w,h,px,paint){
  const s=document.createElement('canvas');s.width=Math.ceil(w*px);s.height=Math.ceil(h*px);
  const g=s.getContext('2d');g.scale(px,px);paint(g);return s;
}
function paintArt(){
  const px=cv.width/N; let seed=7; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  art.grass=sheet(N,N,px,g=>{
    for(let x=0;x<N;x++)for(let y=0;y<N;y++){g.fillStyle=(x+y)%2?'#8ccf4d':'#9bda5a';g.fillRect(x,y,1.02,1.02)}
    g.lineCap='round';g.lineWidth=.06;
    for(let i=0;i<90;i++){
      const x=rnd()*N,y=rnd()*N;g.strokeStyle=i%2?'#6fb537':'#b4ea74';g.beginPath();
      for(const k of [-.13,0,.13]){g.moveTo(x+k*.5,y);g.lineTo(x+k,y-.2-(k?0:.08))}g.stroke();
    }
    for(let i=0;i<26;i++){
      const x=rnd()*N,y=rnd()*N,f=['#fff','#fff','#ffd9ec'][i%3];
      for(let k=0;k<5;k++)oval(g,x+Math.cos(k*1.257)*.1,y+Math.sin(k*1.257)*.1,.075,.075,f);
      oval(g,x,y,.055,.055,'#ffc21a');
    }
    for(const [x1,y1] of [[.7,0],[0,.7]]){const s=g.createLinearGradient(0,0,x1,y1);s.addColorStop(0,'#1d4a1a66');s.addColorStop(1,'#1d4a1a00');g.fillStyle=s;g.fillRect(0,0,N,N)}
  });
  art.apple=sheet(1.6,1.6,px,g=>{
    const f=g.createRadialGradient(.6,.65,.05,.8,.9,.62);f.addColorStop(0,'#ff7a6b');f.addColorStop(.5,'#ec2f3f');f.addColorStop(1,'#a80f2b');
    g.beginPath();g.moveTo(.8,.55);g.bezierCurveTo(1.05,.32,1.42,.5,1.33,.95);g.bezierCurveTo(1.27,1.3,1.02,1.5,.8,1.38);g.bezierCurveTo(.58,1.5,.33,1.3,.27,.95);g.bezierCurveTo(.18,.5,.55,.32,.8,.55);
    g.fillStyle=f;g.fill();g.strokeStyle='#6d0a1d';g.lineWidth=.06;g.stroke();
    g.strokeStyle='#5b3315';g.lineWidth=.09;g.lineCap='round';g.beginPath();g.moveTo(.8,.58);g.quadraticCurveTo(.8,.35,.9,.24);g.stroke();
    g.fillStyle='#3fa535';g.strokeStyle='#1f6420';g.lineWidth=.04;g.beginPath();g.moveTo(.87,.4);g.quadraticCurveTo(1,.08,1.36,.2);g.quadraticCurveTo(1.2,.5,.87,.4);g.fill();g.stroke();
    oval(g,.53,.75,.08,.15,'#ffffffcc',.5);
  });
  art.rocks=[0,1,2].map(k=>sheet(1.3,1.3,px,g=>{
    const p=[[.18,.75],[.28,.35],[.62,.18],[.98,.3],[1.13,.7],[1,1.05],[.6,1.12],[.27,1.05]].map(([x,y])=>[x+(rnd()-.5)*.09,y+(rnd()-.5)*.09]);
    const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    g.beginPath();g.moveTo(...m(p[7],p[0]));p.forEach((q,i)=>g.quadraticCurveTo(...q,...m(q,p[(i+1)%8])));g.closePath();
    const f=g.createLinearGradient(.3,.2,.95,1.1);f.addColorStop(0,'#f4f1ea');f.addColorStop(.5,'#b9b6bb');f.addColorStop(1,'#6c6976');
    g.fillStyle=f;g.fill();g.save();g.clip();
    oval(g,.48,.42,.2,.11,'#ffffff80',-.5);oval(g,.9-k*.1,1.02,.2,.1,'#5f9e33');
    g.strokeStyle='#5a5764';g.lineWidth=.04;g.beginPath();g.moveTo(.78-k*.12,.55);g.lineTo(.68,.74);g.lineTo(.8-k*.06,.9);g.stroke();
    g.restore();g.strokeStyle='#3f3c49';g.lineWidth=.06;g.stroke();
  }));
}

// Curva suave pelas casas do corpo; cada amostra guarda a distância à cabeça
function trace(pts){
  const cum=[0],out=[],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2], n=pts.length;
  for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  for(let i=0;i<n;i++){
    const a=i?mid(pts[i-1],pts[i]):pts[0], b=i<n-1?mid(pts[i],pts[i+1]):pts[i], q=pts[i];
    const da=i?(cum[i-1]+cum[i])/2:0, db=i<n-1?(cum[i]+cum[i+1])/2:cum[i];
    for(let j=0;j<7;j++){const k=j/7,l=1-k;out.push([l*l*a[0]+2*l*k*q[0]+k*k*b[0],l*l*a[1]+2*l*k*q[1]+k*k*b[1],da+(db-da)*k])}
  }
  return [out,cum[n-1]];
}
function drawSnake(p,t,now){
  const s=p.s, sk=SKIN[p.i], mix=(a,b)=>[a[0]+(b[0]-a[0])*t+.5,a[1]+(b[1]-a[1])*t+.5];
  const head=mix(s[1],s[0]);
  let [body,len]=trace([head,...s.slice(1).map(q=>[q[0]+.5,q[1]+.5]),mix(p.tail,s[s.length-1])]);
  const cut=p.cut??-1; body=body.filter(q=>q[2]>=cut);
  const rad=d=>{let r=.4-.24*Math.max(0,1-(len-d)/2.6);for(const b of p.bul)r+=.15*Math.exp(-4*(d-(b-1+2*t))**2);return r};
  const blobs=(f,grow,dx=0,dy=0,k=1)=>{c.fillStyle=f;c.beginPath();for(const [x,y,d] of body){const r=rad(d)*k+grow;c.moveTo(x+dx+r,y+dy);c.arc(x+dx,y+dy,r,0,7)}c.fill()};
  blobs('#1d4a1a40',0,.1,.17); blobs(sk.edge,.06); blobs(sk.base,0); blobs(sk.light,0,-.09,-.11,.42);
  let k=1; for(const [x,y,d] of body)if(d>=k){dot(x+.03,y+.03,rad(d)*.42,sk.spot);k=Math.floor(d)+1}
  if(cut>=0)return;
  // Cabeça: roda com a curva, estica ao comer, olhos seguem a maçã
  const now1=Math.atan2(s[0][1]-s[1][1],s[0][0]-s[1][0]), was=Math.atan2(s[1][1]-s[2][1],s[1][0]-s[2][0]);
  let da=now1-was; da=Math.atan2(Math.sin(da),Math.cos(da));
  const ang=was+da*Math.min(1,t*1.6), near=!p.dead&&food&&Math.abs(food[0]-s[0][0])+Math.abs(food[1]-s[0][1])<3;
  const gulp=calm.matches||p.since>1?0:Math.sin(Math.min(1,(p.since+t)/2)*Math.PI)*.2;
  c.save();c.translate(...head);
  oval(c,.1,.17,.52,.48,'#1d4a1a40',ang);
  c.rotate(ang);c.scale(1+gulp,1+gulp);
  if(!near&&!p.dead&&(now/1000+p.i*.7)%1.7<.35){
    c.strokeStyle='#e0244f';c.lineWidth=.08;c.lineCap='round';c.beginPath();c.moveTo(.4,0);c.lineTo(.78,0);c.lineTo(.92,-.1);c.moveTo(.78,0);c.lineTo(.92,.1);c.stroke();
  }
  oval(c,.06,0,.56,.5,sk.edge);oval(c,.06,0,.5,.44,sk.base);
  c.save();c.rotate(-ang);oval(c,-.1,-.17,.22,.13,sk.light,-.5);c.restore();
  if(near){oval(c,.36,0,.21,.29,'#5a0f24');oval(c,.4,0,.13,.16,'#ff6f86')}
  else for(const e of [-1,1])oval(c,.46,e*.1,.035,.03,sk.edge);
  const look=food?Math.atan2(food[1]+.5-head[1],food[0]+.5-head[0])-ang:0;
  for(const e of [-1,1]){
    const x=.06,y=e*.29;
    if(p.dead||(!calm.matches&&(now+p.i*900)%3100<120)){
      oval(c,x,y,.19,.19,sk.light);c.strokeStyle=INK;c.lineWidth=.07;c.lineCap='round';c.beginPath();
      if(p.dead){c.moveTo(x-.1,y-.1);c.lineTo(x+.1,y+.1);c.moveTo(x+.1,y-.1);c.lineTo(x-.1,y+.1)}else{c.moveTo(x,y-.12);c.lineTo(x,y+.12)}
      c.stroke();continue;
    }
    oval(c,x,y,.21,.21,sk.edge);oval(c,x,y,.175,.175,'#fff');
    const lx=x+Math.cos(look)*.07,ly=y+Math.sin(look)*.07;
    oval(c,lx,ly,.1,.1,'#14142b');oval(c,lx-.03,ly-.03,.035,.035,'#fff');
  }
  c.restore();
}
function drawRock(r,i,t,now){
  const [x,y]=r, h=r.warn?Math.max(r.warn-t,.8)/WARN:0, up=calm.matches?0:h*h*3.2, near=1-h;
  oval(c,x+.57,y+.78,.2+.32*near,.12+.18*near,'#1d4a1a55');
  if(r.warn){
    c.strokeStyle='#d7263d';c.lineWidth=.09;c.globalAlpha=calm.matches?.9:.55+.45*Math.sin(now/60);
    c.strokeRect(x+.08,y+.08,.84,.84);
  }
  c.globalAlpha=r.warn?.35+.65*near:1;
  c.drawImage(art.rocks[(x+y)%3],x-.24,y-.32-up,1.48,1.48);c.globalAlpha=1;
}
function label(text,x,y,size,fill='#fff'){
  c.font=`${size}px 'Lilita One',sans-serif`;c.textAlign='center';c.lineJoin='round';
  c.lineWidth=size*.2;c.strokeStyle=INK;c.strokeText(text,x,y);c.fillStyle=fill;c.fillText(text,x,y);
}
function butterfly(i,now){
  const a=now/(5200+i*1700)+i*3, x=N/2+Math.cos(a*1.3)*N*.46, y=N/2+Math.sin(a*1.9+i)*N*.44, w=.12+.2*Math.abs(Math.sin(now/90+i));
  oval(c,x+.35,y+.7,w*.8,.1,'#1d4a1a30');
  for(const e of [-1,1]){oval(c,x+e*w*.7,y-.08,w,.2,['#fff','#ffe27a'][i],e*.4);oval(c,x+e*w*.55,y+.15,w*.7,.13,['#ffe3f1','#ffc93c'][i],-e*.4)}
  oval(c,x,y,.045,.2,INK);
}
function draw(now){
  const px=cv.width/N, still=calm.matches, t=(mode!=='play'&&mode!=='pause')?1:Math.min(1,acc/step());
  c.setTransform(1,0,0,1,0,0);
  const k=still||gentle.matches?0:shake*shake*px*.5;
  c.drawImage(art.grass,0,0);
  c.setTransform(px,0,0,px,(Math.random()-.5)*k*2,(Math.random()-.5)*k*2);
  if(k)c.drawImage(art.grass,0,0,N,N);
  for(const s of stains){c.globalAlpha=Math.min(.5,s.l);for(const [x,y,r] of s.d)dot(x,y,r,'#c9354a')}
  c.globalAlpha=1;
  for(const r of rings){c.globalAlpha=r.l*.8;c.strokeStyle='#fff';c.lineWidth=.16*r.l;c.beginPath();c.arc(r.x,r.y,(1-r.l)*1.8+.4,0,7);c.stroke()}
  c.globalAlpha=1;
  rocks.forEach((r,i)=>r.warn||drawRock(r,i,t,now));
  if(food){
    const a=still?1:Math.min(1,foodAge/420), z=a<1?1+Math.sin(a*9.4)*(1-a)*.6-(1-a)**3:1+(still?0:Math.sin(now/260)*.05);
    const hop=still?0:Math.abs(Math.sin(now/420))*.12;
    oval(c,food[0]+.56,food[1]+.86,.36*z-hop,.15*z-hop*.3,'#1d4a1a50');
    c.save();c.translate(food[0]+.5,food[1]+.92-hop);c.scale(z,a<1?z:2-z);c.drawImage(art.apple,-.68,-1.18,1.36,1.36);c.restore();
  }
  for(const p of ps)if(!p.dead||still||mode==='dying')drawSnake(p,t,now);
  rocks.forEach((r,i)=>r.warn&&drawRock(r,i,t,now));
  for(const s of sparks){
    c.globalAlpha=Math.min(1,s.l*2);
    if(s.petal)oval(c,s.x,s.y,s.r,s.r*(.25+.5*Math.abs(Math.sin(now/130+s.spin))),s.color,s.spin+now/500);
    else dot(s.x,s.y,s.r*(.35+.65*s.l),s.color);
  }
  c.globalAlpha=1;
  if(!still){
    for(let i=0;i<2;i++){const x=(now/900+i*17)%34-7;for(const [a,b,r] of [[0,0,3],[2.6,.5,2.2],[-2.5,.6,2]])oval(c,x+a,5+i*9+b,r,r*.5,'#1d4a1a0f')}
    butterfly(0,now);butterfly(1,now);
  }
  for(const p of pops){const g=1-p.l;c.globalAlpha=Math.min(1,p.l*2);label(p.text,Math.max(p.text.length*.27,Math.min(N-p.text.length*.27,p.x)),Math.max(1.2,p.y-g*1.6),p.size*Math.min(1,.4+g*5))}
  c.globalAlpha=1;
  if(mode==='play'&&count>0){const f=count/600%1;label(Math.ceil(count/600),N/2,N/2+1.6,4+(still?0:f*f*2),'#ffd23f')}
}
