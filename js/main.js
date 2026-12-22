// ---- Ciclo principal e arranque ----
const fade=(a,dt,ms)=>a.filter(o=>(o.l-=dt/(o.ms||ms))>0);
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.max(0,Math.min(100,now-last)); last=now;
  if(mode==='play'){
    if(count>0){const b=Math.ceil(count/600);if(count===1800)sfx.beep();count-=dt;if(Math.ceil(count/600)<b)sfx.beep(count<=0)}
    else{acc+=dt;while(mode==='play'&&acc>=step()){acc-=step();tick()}}
  }
  if(mode==='dying'){
    dying-=dt;
    // Depois do choque o corpo rebenta em confetes, da cabeça à cauda
    const go=(DEATH-dying-260)/600;
    if(!calm.matches&&go>0)for(const p of ps)if(p.dead){
      const to=Math.min(p.s.length,Math.ceil(go*p.s.length)); let n=0;
      p.cut=Math.max(0,p.cut??0);
      while(p.cut<to){const sk=SKIN[p.i];burst(...p.s[p.cut],[sk.base,sk.light,sk.spot],7,5,{petal:true,g:6});p.cut++;n++}
      if(n)sfx.pop(p.cut/p.s.length);
    }
    if(dying<=0)finish();
  }
  if(mode!=='pause'){
    foodAge+=dt; shake=Math.max(0,shake-dt/420);
    for(const s of sparks){s.x+=s.vx*dt/1000;s.y+=s.vy*dt/1000;s.vy+=s.g*dt/1000;s.vx*=.98}
    sparks=fade(sparks,dt,700);pops=fade(pops,dt,800);rings=fade(rings,dt,450);stains=fade(stains,dt,6000);
  }
  draw(now);
}

function boot(d){
  paintArt();
  muteLabel(); two=d?.v===2&&d.two; reset();
  if(d?.v===2){
    ({ps,wins,food,record}=d); ps.forEach((p,i)=>p.i=i); rocks=d.rocks.map(([x,y,warn])=>Object.assign([x,y],{warn})); hud();
    if(d.mode==='over'||d.mode==='dying'){finish.restored=d.mode==='over';finish();finish.restored=false}
    else if(d.mode!=='ready')setMode('pause');
  }
  requestAnimationFrame(t=>{last=t;frame(t)});
}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({v:2,two,ps,wins,rocks:rocks.map(r=>[...r,r.warn]),food,record,mode}));
hot?.ready?hot.ready(boot):boot(hot?.data);
