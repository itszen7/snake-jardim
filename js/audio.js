// ---- Som ----
let ac=null;
function wake(){if(muted)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
function note(f,at=0,len=.12,type='triangle',vol=.16,to=f){
  if(muted||!ac)return;
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len);
}
let hiss=null;
function crunch(vol=.2,len=.09,freq=1800){
  if(muted||!ac)return;
  if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ac.currentTime,o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  o.buffer=hiss;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+len);
}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24];
const sfx={
  eat(n){const f=440*2**(SCALE[Math.min(n,10)]/12);crunch(.35);note(f);note(f*1.5,.06,.16)},
  level(){[523,659,784,1047].forEach((f,i)=>note(f,.08+i*.07,.2,'triangle',.14))},
  die(){crunch(.5,.2,500);note(300,0,.3,'triangle',.22,70)},
  pop(k){note(500+k*700,0,.07,'sine',.14,900+k*900)},
  thud(){crunch(.6,.18,220);note(120,0,.2,'sine',.3,45)},
  beep(hi){note(hi?880:440,0,hi?.25:.1,'triangle',.13)}
};
