// Every breath there is. It starts as the one the dragon hatched with, and blends or turns into another each time it changes.
import {T,U} from './gfx.js';
import {ER,STAIN} from './things5.js';
import {clamp,lerp} from './noise.js';
const R=Math.random,any=a=>a[R()*a.length|0],rnd=(x=1)=>(R()-.5)*2*x;
// b: the older breath it is nearest to, for anything not listed. k: shape of the particles. sz, gr, g: how they swell and fall
export const BR={
 fire:{b:'fire',w:'fire',k:5},frost:{b:'frost',w:'frost',k:2},bloom:{b:'bloom',w:'blossom',k:7},bubble:{b:'bubble',w:'bubbles',k:0},spark:{b:'spark',w:'lightning',k:3},wind:{b:'wind',w:'gales',k:1},dust:{b:'dust',w:'stardust',k:3},
 steam:{b:'wind',w:'scalding steam',n:'Steam',d:'It lifts whatever it touches',C:['#ffffff','#eef6fa','#cfe0ea','#ffd9c0'],k:5,e:.35,sz:1.5,gr:3.4,st:[.86,.92,.94,.04],er:'ergeys',f:900},
 magma:{b:'fire',w:'molten rock',n:'Molten rock',d:'It melts what it lands on',C:['#fff0a0','#ffb02e','#ff5a1e','#6a1a14'],k:0,e:1,sz:.85,gr:.4,g:26,st:[.16,.07,.05,.32],er:'erfire',f:210},
 hail:{b:'frost',w:'crystal hail',n:'Crystal hail',d:'It freezes things, then shatters them',C:['#ffffff','#bfefff','#a98bff','#7fe9ff'],k:2,e:.8,sz:1.0,gr:-.2,st:[.70,.84,1,.12],er:'erfrost',f:5200},
 stone:{b:'dust',w:'petrifying dust',n:'Petrifying dust',d:'It turns things to stone',C:['#d9d2c4','#a9a294','#8f8aa5','#fff1cf'],k:8,e:0,sz:1.1,gr:.8,st:[.62,.60,.58,0],er:'erston',f:340},
 sweet:{b:'bloom',w:'melted sugar',n:'Melted sugar',d:'Everything it touches turns to sweets',C:['#ff9ee0','#fff8ec','#b9f0e0','#ffd23f'],k:4,e:.4,sz:1.1,gr:.6,g:12,st:[1,.72,.88,.05],er:'erswt',f:1300},
 void:{b:'spark',w:'a hungry dark',n:'A hungry dark',d:'It pulls the world in, then lets go',C:['#1a0f33','#5a2fd0','#ff4fd8','#0a0618'],k:0,e:.5,sz:1.2,gr:-.8,st:[.10,.05,.20,.22],er:'ervoid',f:120},
 shrink:{b:'dust',w:'a shrinking mist',n:'A shrinking mist',d:'Big things become small enough to carry',C:['#c8fff0','#7dffb0','#fff8ec','#5ce0ff'],k:3,e:.9,sz:.7,gr:-1,st:[.66,.95,.84,.10],er:'erfairy',f:3000},
 swell:{b:'bloom',w:'a swelling light',n:'A swelling light',d:'Whatever it touches grows enormous',C:['#fff3b0','#ffd23f','#ffb0d8','#ffffff'],k:0,e:1,sz:1.0,gr:3,st:[1,.90,.52,.18],er:'erbloom',f:640},
 song:{b:'wind',w:'a song that shakes the ground',n:'A song',d:'The ground shakes and things fall over',C:['#ffffff','#ffd23f','#7fe9ff','#ff9cc4'],k:6,e:1,sz:1.3,gr:5,st:[.95,.86,.70,.06],er:'ertone',f:420},
 prism:{b:'spark',w:'split light',n:'Split light',d:'It repaints the world and makes copies of it',C:['#ff4a5e','#ffb52e','#ffe14d','#5ecb6b','#3fa7f5','#b678f0'],k:3,e:1,sz:.9,gr:.2,st:[.96,.94,1,.12],er:'erpris',f:4000},
 tide:{b:'bubble',w:'the sea',n:'The sea',d:'It washes everything along',C:['#bff4ff','#3fc0e8','#1f8fc4','#ffffff'],k:4,e:.25,sz:1.3,gr:.7,g:18,st:[.16,.52,.62,.10],er:'ertide',f:700},
 ink:{b:'dust',w:'living ink',n:'Living ink',d:'It draws over whatever it touches',C:['#14101f','#2b2348','#f7f1ea','#5a4a8a'],k:4,e:0,sz:1.2,gr:1.4,g:6,st:[.07,.06,.12,0],er:'erink',f:520},
 split:{b:'bubble',w:'copies of things',n:'Copies',d:'One thing becomes three',C:['#7ddc6a','#d5b0ff','#ffd98a','#ffffff'],k:0,e:.7,sz:1.0,gr:1.4,st:[.62,.86,.50,.12],er:'erbub',f:1000},
 comet:{b:'fire',w:'falling stars',n:'Falling stars',d:'It calls stars down out of the sky',C:['#ffffff','#ffe14d','#ff9cc4','#7fe9ff'],k:3,e:1,sz:1.0,gr:.2,st:[.30,.18,.40,.26],er:'ercom',f:2400}};
for(const k in BR){const q=BR[k];if(q.st)STAIN[k]=q.st;if(q.er)ER[k]=q.er}
export const baseOf=k=>BR[k]?.b||'fire';
const EB={bloom:'bloom',fire:'fire',bubble:'bubble',sweet:'sweet',wind:'wind',spark:'spark',frost:'frost',dust:'dust',split:'split',smash:'stone'};
const MIXS={'bubble+fire':['steam'],'fire+frost':['steam','hail'],'fire+smash':['magma'],'dust+fire':['comet'],'fire+spark':['comet','magma'],'fire+wind':['steam','comet'],'bloom+fire':['swell','magma'],'fire+sweet':['magma','sweet'],'frost+spark':['hail'],'frost+wind':['hail','ink'],'bubble+frost':['tide','hail'],'dust+frost':['prism'],'frost+smash':['stone','hail'],'bloom+frost':['shrink'],'dust+spark':['prism','void'],'bubble+spark':['song','prism'],'spark+wind':['song'],'smash+spark':['void','song'],'bloom+spark':['swell'],'dust+wind':['ink','comet'],'bubble+wind':['tide','steam'],'bloom+wind':['song','ink'],'bloom+bubble':['tide','swell'],'bloom+dust':['shrink','swell'],'bubble+dust':['prism','void'],'dust+smash':['stone','void'],'smash+wind':['song','stone'],'bubble+smash':['tide'],'bloom+smash':['stone','swell'],'split+dust':['void','split']};
const SHAPES=[[0],[1],[2,3,8,10],[3,8,9,11,7],[4,7,9,10,11],[5,9,7,11,8],[6,5,7,11,9,6]];
export function nextBreath(L,form,aff,a,b,born){const cur=L.breath||born||'fire',was=L.brs=L.brs||[cur];
  if(form>1||R()<.55){let k=null;const m=MIXS[[EB[a]==='stone'?'smash':EB[a],baseOf(cur)].sort().join('+')]||MIXS[[baseOf(cur),b].sort().join('+')];if(m&&R()<.55)k=any(m);if(!k||k===cur){const l=[EB[a],EB[b],...Object.keys(BR)].filter(x=>x!==cur&&!was.includes(x));k=any(R()<.4?l.slice(0,2):l)||any(Object.keys(BR).filter(x=>x!==cur))}L.breath=k;was.push(k)}
  L.bsh=any(SHAPES[form].filter(x=>x!==L.bsh||SHAPES[form].length<2))}
const L0=new T.Vector3();
// ---------- what the newer breaths do to a thing. P: the physics, e: the thing, bp: strength
export function touchBy(P,e,k,dep){const G=P.G,w=G.world,D=G.dragon,S=D.size,Sb=D.bs,d=e.d,need=d.T*e.s,bp=P.bp??(1+1.2*D.age),cx=e.x,cy=e.y+d.m.cy*e.s*(e.flip?-1:1),cz=e.z,r0=e.r,small=need<=Sb*1.35*bp+.2,mid=need<=Sb*3*bp,Q=BR[k],F=D.F,can=!d.decor&&!e.flip&&!e.grp&&d.L<4;
  const puff=(n=12,o={})=>G.bits.burst(cx,cy,cz,Q.C,{n:clamp(n+r0*2,6,30),sp:5+r0,up:3,s:.25+r0*.10,k:Q.k===6?3:Q.k,l:1,g:4,dr:1.4,sd:r0*.5,e:Q.e,...o});
  const hurt=x=>{P.at(cx,cy,cz);P.hurt(e,x*bp,null)};
  if(k==='steam'){puff(14,{k:5,g:-8,up:9,gr:1.6});if(e.fx===2)P.mark(e,0);if(small)P.brk(e,L0.set(rnd(8),42+S*7,rnd(8)).clone(),0);else{w.push(e,rnd(3),rnd(3),7);hurt(.35)}}
  else if(k==='magma'){puff(10,{g:20,up:8});P.burn(e,1.2);if(!e.dead&&!e.body)hurt(.75)}
  else if(k==='hail'){if(e.fx!==2){P.mark(e,2);e.mv=null;puff(10,{k:2});G.audio.thing('glass',r0*.4,.5)}if(mid&&!d.decor)P.later(.25+R()*.4,()=>!e.dead&&!e.body&&P.brk(e,L0.set(rnd(14),14,rnd(14)).clone(),0));else hurt(.7)}
  else if(k==='stone'){if(e.fx===5){hurt(.8);return}P.mark(e,5);e.mv=null;const i=w.movers.indexOf(e);if(i>=0)w.movers.splice(i,1);puff(10,{k:8});G.audio.thing('stone',r0*.4,.6)}
  else if(k==='sweet'){if(can){puff(14,{k:7});if(d.L<3)P.hit(e,'sweet',cx-F.x,cy,cz-F.z);else hurt(.7)}else hurt(.5)}
  else if(k==='void'){puff(8,{g:0,gr:-1});if(small)P.brk(e,L0.set(-F.x*20+rnd(20),20,-F.z*20+rnd(20)).clone(),0);else{w.push(e,-F.x*3,-F.z*3,4);hurt(.55)}}
  else if(k==='shrink'){if(!can||e.shr>1){hurt(.3);return}e.shr=(e.shr||0)+1;e.gro=Math.max(e.s*.34,Sb*.55/Math.max(d.m.r,.1));if(e.gro<e.s)(P.gr=P.gr||[]).push(e);puff(16);G.audio.thing('bell',r0*.3,.7);P.later(.75,()=>{if(!e.dead&&!e.body&&P.wn<P.room()&&d.T*e.s*.7<=Sb*1.6)P.grab(e,1)})}
  else if(k==='swell'){if(!can||(e.swl||0)>2){hurt(.3);return}e.swl=(e.swl||0)+1;e.gro=e.s*(1.35+.25*Math.min(2,bp));(P.gr=P.gr||[]).push(e);w.push(e,0,0,-7);puff(16,{k:3});G.audio.thing('jelly',r0*.5,.7);G.gain(r0*.4,0,e,1)}
  else if(k==='song'){w.push(e,rnd(9),rnd(9),9);if(small)P.later(.1+R()*.4,()=>!e.dead&&!e.body&&P.brk(e,L0.set(F.x*16+rnd(10),12+S*2,F.z*16+rnd(10)).clone(),0));else hurt(.55);if((P.sgT||0)<U.uT.value){P.sgT=U.uT.value+.11;G.audio.play&&G.audio.c&&G.audio.play(D.L.g?.voice.v||'bell',G.audio.note(R()*8|0,1),G.audio.c.currentTime,.10,G.audio.fx)}}
  else if(k==='prism'){const c=new T.Color(any(Q.C));e.c=[c.r*1.05,c.g*1.05,c.b*1.05];if(e.i>=0)e.pool.put(e);puff(12);if(can&&!e.cp&&R()<.35)P.hit(e,'split',cx,cy,cz);else if(!small)hurt(.4);G.gain(r0*.4,0,e,1)}
  else if(k==='tide'){puff(16,{k:4,up:7,g:20});if(e.fx===1)P.mark(e,0);if(small)P.brk(e,L0.set(F.x*(34+S*4)+rnd(8),7,F.z*(34+S*4)+rnd(8)).clone(),0);else{w.push(e,F.x*5,F.z*5,2);hurt(.45)}if(w.L.g)G.sims.stamp(cx,cz,r0*1.6+S,.7,0,.4,1);G.audio.thing('splash',r0*.4,.5)}
  else if(k==='ink'){P.mark(e,6);puff(10,{g:9});if(!small)hurt(.35);G.gain(r0*.4,0,e,1)}
  else if(k==='split'){if(can)P.hit(e,'split',cx,cy,cz);else hurt(.4)}
  else if(k==='comet'){if(dep<1&&(P.cmT||0)<U.uT.value){P.cmT=U.uT.value+.16;const h=Sb*(18+R()*8);P.shot('comet',cx-h*.4+rnd(4),cy+h,cz+rnd(6),L0.set(.38,-1,rnd(.1)).normalize(),60+S*24,D.size*D.fs*.55,Sb*2.6+2,h*1.6)}else P.burn(e,.8)}
}
