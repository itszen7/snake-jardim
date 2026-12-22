// ---- Regras ----
const player=(cells,dir,i)=>({s:cells,tail:[cells[3][0]-dir[0],cells[3][1]],dir,q:[],score:0,i,bul:[],combo:0,since:99,dead:false});
function freeCells(){
  const used=new Set([...ps.flatMap(p=>p.s),...rocks,...(food?[food]:[])].map(String)), out=[];
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(!used.has(x+','+y))out.push([x,y]);
  return out;
}
const pick=a=>a[Math.random()*a.length|0];
function placeFood(){food=null;food=pick(freeCells())||null;foodAge=0}
// Nunca se tocam nem encostam à parede, por isso nunca fecham um beco sem saída
function addRocks(n){
  while(n-->0&&rocks.length<ROCKS_MAX){
    const spot=pick(freeCells().filter(([x,y])=>x>1&&y>1&&x<N-2&&y<N-2
      &&rocks.every(r=>Math.max(Math.abs(r[0]-x),Math.abs(r[1]-y))>1)
      &&ps.every(p=>Math.abs(p.s[0][0]-x)+Math.abs(p.s[0][1]-y)>4)));
    if(!spot)return;
    spot.warn=WARN; rocks.push(spot);
  }
}
function reset(){
  ps=two?[player([[13,13],[14,13],[15,13],[16,13]],[-1,0],0),player([[6,6],[5,6],[4,6],[3,6]],[1,0],1)]
        :[player([[8,10],[7,10],[6,10],[5,10]],[1,0],0)];
  rocks=[];sparks=[];pops=[];rings=[];stains=[];acc=dying=shake=0;record=false;placeFood();hud();
}
function bump(id,v){
  const e=$(id); if(e.textContent===String(v))return;
  e.textContent=v; if(!calm.matches)e.animate?.([{transform:'scale(1.6) rotate(-6deg)'},{transform:'scale(.9)'},{transform:'none'}],{duration:320,easing:'ease-out'});
}
function hud(){
  [...$('pips').children].forEach((e,i)=>e.className=i<total()%LEVEL?'on':'');
  bump('score',ps[0].score); bump('score2',ps[1]?.score??0);
  bump('level',level()); bump('best',best);
  $('name1').textContent=two?'Setas':'Pontos';
  $('hud2').hidden=!two; $('hudBest').hidden=two;
  $('hint').textContent=two?'Setas contra WASD. Espaço pausa.':'Setas, WASD ou deslizar. Espaço pausa.';
}
function flash(text){
  $('flash').textContent=text;
  $('flash').getAnimations?.().forEach(a=>a.cancel());
  $('flash').animate?.(calm.matches?[{opacity:1},{opacity:1},{opacity:0}]:[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.08)',offset:.2},{opacity:1,transform:'scale(1)',offset:.7},{opacity:0,transform:'scale(1)'}],{duration:1100,easing:'ease-out'});
}
function setMode(m){
  mode=m;
  const live=m==='play'||m==='pause';
  $('pause').disabled=!live; $('pause').textContent=m==='pause'?'Continuar':'Pausa';
  $('over').hidden=m==='play'||m==='dying';
  $('go').hidden=m!=='pause'; $('one').hidden=$('two').hidden=m==='pause';
  if(m==='play'){wake();count=two?1800:0;cv.focus({preventScroll:true})}
  if(m==='pause'){$('msg').textContent='Pausa';$('sub').textContent='Carrega em espaço para continuar.'}
}
function start(t=two){if(t!==two)wins=[0,0];two=t;reset();setMode('play')}
function toggle(){
  if(mode==='play')setMode('pause');
  else if(mode==='pause'||mode==='ready')setMode('play');
  else if(mode==='over'&&performance.now()-overAt>500)start();  // evita recomeçar sem querer
}
function finish(){
  setMode('over'); overAt=performance.now();
  const alive=ps.filter(p=>!p.dead);
  if(two){
    const w=alive.length===1?ps.indexOf(alive[0]):-1;
    if(w>=0&&!finish.restored)wins[w]++;
    $('msg').textContent=w<0?'Empate!':w?'Ganha o WASD!':'Ganham as setas!';
    $('sub').textContent=`Pontos: setas ${ps[0].score}, WASD ${ps[1].score}.\nVitórias: setas ${wins[0]}, WASD ${wins[1]}.`;
  }else{
    const n=ps[0].score, pts=`${n} ${n===1?'ponto':'pontos'}`;
    $('msg').textContent=alive.length?'Tabuleiro cheio!':record?'Novo recorde!':'Fim de jogo';
    $('sub').textContent=record?`Fizeste ${pts}.`:`Fizeste ${pts}. Recorde: ${best}.`;
  }
}
function turn(p,d){
  if(!p)return;
  if(mode==='ready')setMode('play');
  if(mode!=='play')return;
  const l=p.q[p.q.length-1]||p.dir;
  if(p.q.length<2&&l[0]*d[0]+l[1]*d[1]===0)p.q.push(d);
}
function burst(x,y,colors,n,speed,extra){
  if(calm.matches)return;
  for(let i=0;i<n;i++){const a=Math.random()*6.28,v=speed*(.3+Math.random());sparks.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,g:9,r:.08+Math.random()*.1,spin:Math.random()*6,color:pick(colors),...extra})}
}
function petals(){
  if(calm.matches)return;
  for(let i=0;i<70;i++)sparks.push({x:Math.random()*N,y:-Math.random()*6,vx:Math.random()*3-1.5,vy:6+Math.random()*4,g:2,l:1,ms:2200,r:.16+Math.random()*.12,spin:Math.random()*6,petal:true,color:pick(['#ff9cc7','#fff','#ffd23f','#ff6f86'])});
}
function tick(){
  for(const p of ps){
    p.dir=p.q.shift()||p.dir;
    p.head=[p.s[0][0]+p.dir[0],p.s[0][1]+p.dir[1]];
    p.eat=!!food&&same(p.head,food);
  }
  const bodies=ps.flatMap(p=>p.eat?p.s:p.s.slice(0,-1));  // a cauda sai da casa neste passo
  for(const p of ps){
    const h=p.head;
    p.dead=h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||bodies.some(b=>same(b,h))||rocks.some(r=>!r.warn&&same(r,h))||ps.some(o=>o!==p&&same(o.head,h));
  }
  if(ps.some(p=>p.dead)){
    for(const p of ps)if(p.dead)burst(...p.s[0],['#fff','#ffd23f'],14,6);
    shake=1;dying=DEATH;sfx.die();setMode('dying');return;
  }
  const before=level(), had=total();
  for(const p of ps){
    p.s.unshift(p.head); p.since++;
    p.bul=p.bul.map(b=>b+2).filter(b=>b<p.s.length-1);
    if(!p.eat){p.tail=p.s.pop();continue}
    p.tail=p.s[p.s.length-1]; p.score++; p.bul.push(0);
    p.combo=p.since<28?p.combo+1:0; p.since=0;             // maçãs seguidas sobem de tom
    sfx.eat(p.combo); burst(...food,['#ff5a5f','#ffd3c4','#d7263d','#5bb83f'],16+Math.min(p.combo,8)*3,5);
    if(!calm.matches){
      pops.push({x:food[0]+.5,y:food[1],l:1,text:(p.combo+1)%3===0?`${p.combo+1} seguidas!`:'+1',size:Math.min(1.5,1.05+p.combo*.08)});rings.push({x:food[0]+.5,y:food[1]+.5,l:1});
      stains.push({l:1,d:Array.from({length:7},()=>[food[0]+Math.random()*1.6-.3,food[1]+Math.random()*1.6-.3,.04+Math.random()*.1])});shake=Math.max(shake,.22)}
    placeFood();
  }
  for(const r of rocks)if(r.warn&&(r.warn>1||!ps.some(p=>p.s.some(b=>same(b,r)))))if(!--r.warn){
    burst(...r,['#e8dcc0','#cdbb93','#8ccf4d'],12,4); shake=Math.max(shake,.5); sfx.thud();
  }
  if(total()===had)return;
  if(!two&&ps[0].score>best){best=ps[0].score;record=true;store.set('snake-neon-recorde',best)}
  if(level()>before){
    const first=had<ROCKS_AT&&total()>=ROCKS_AT;
    if(total()>=ROCKS_AT)addRocks(first?ROCKS_FIRST:ROCKS_MORE);
    flash(first?'Pedregulhos!':'Mais rápido!'); sfx.level();
    petals();
  }
  hud();
  if(!food)finish();
}
