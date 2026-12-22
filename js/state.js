// ---- Estado partilhado ----
const $=i=>document.getElementById(i), cv=$('cv'), c=cv.getContext('2d');
const gentle=matchMedia('(prefers-reduced-motion: reduce)');   // sistema pede menos movimento: o ecrã não treme
const ARROWS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const WASD={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
// A primeira versão dava 10 pontos por maçã: o recorde antigo é convertido
let best=+(store.get('snake-neon-recorde')??Math.floor((+store.get('snake-neon-best')||0)/10))||0;
let muted=store.get('snake-neon-mudo')==='1';

let effects=store.get('snake-neon-efeitos')!=='0';
const calm={get matches(){return !effects}};
let ps=[], two=false, wins=[0,0], rocks=[], food=null, foodAge=0, mode='ready', record=false;
let acc=0, last=0, count=0, dying=0, overAt=0, shake=0, sparks=[], pops=[], rings=[], stains=[];

const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const total=()=>ps.reduce((n,p)=>n+p.score,0);
const level=()=>Math.floor(total()/LEVEL)+1;
const step=()=>Math.max(FASTEST,SLOW-(level()-1)*FASTER);
