// ---- Controlos ----
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const a=ARROWS[e.key], w=WASD[e.code], k=e.key, onButton=e.target.closest?.('button');
  if(a||w){e.preventDefault();if(!e.repeat)turn(w&&two?ps[1]:ps[0],a||w)}
  else if((k===' '||k==='Enter')&&!onButton){e.preventDefault();if(!e.repeat&&(k===' '||mode!=='play'))toggle()}
  else if(e.repeat)return;
  else if(k==='p'||k==='P'){if(mode!=='over')toggle()}
  else if(k==='m'||k==='M')mute();
});
const touches=new Map();
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect();
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,i:two&&e.clientX<r.left+r.width/2?1:0});
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
  const f=touches.get(e.pointerId); if(!f)return;
  const x=e.clientX-f.x, y=e.clientY-f.y;
  if(Math.max(Math.abs(x),Math.abs(y))<22)return;
  turn(ps[f.i],Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]); f.x=e.clientX; f.y=e.clientY;
});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>touches.delete(e.pointerId));
function muteLabel(){$('mute').textContent=muted?'Som: não':'Som: sim';$('mute').setAttribute('aria-pressed',muted);$('fx').textContent=effects?'Efeitos: sim':'Efeitos: não'}
function mute(){muted=!muted;store.set('snake-neon-mudo',muted?1:0);muteLabel();if(!muted){wake();sfx.beep(true)}}
$('go').onclick=toggle; $('pause').onclick=toggle; $('again').onclick=()=>start();
$('one').onclick=()=>start(false); $('two').onclick=()=>start(true);
$('mute').onclick=()=>{mute();if(mode==='play')cv.focus({preventScroll:true})};
$('fx').onclick=()=>{effects=!effects;store.set('snake-neon-efeitos',effects?1:0);muteLabel();if(!effects)sparks=[],pops=[],rings=[],stains=[];if(mode==='play')cv.focus({preventScroll:true})};
const away=()=>{if(mode==='play')setMode('pause')};
addEventListener('blur',away); document.addEventListener('visibilitychange',()=>document.hidden&&away());
const sizer=new ResizeObserver(()=>{cv.width=cv.height=Math.max(1,Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1)));paintArt()});
sizer.observe(cv);
