// What its magic does belongs to the dragon. Each kind of dragon changes the world its own way, always.
import {T,U} from './gfx.js';
import {STAIN} from './things5.js';
const R=Math.random,any=a=>a[R()*a.length|0],rnd=(x=1)=>(R()-.5)*2*x;
// k: kind, b: the older effect it builds on, w: in a word, d: what it does. C colors, p particle, pid ground pattern, look: how things look afterwards
export const THROW={
 serpent:{k:'paint',w:'paint',d:'Its magic pours out in ribbons of color and repaints everything it touches.',C:['#ff4a7e','#ffb52e','#ffe14d','#3fd07a','#3fa7f5','#b678f0'],p:4,e:.5,st:[1,.45,.65,.05],pid:7,look:8,snd:'splash'},
 drake:{k:'tfire',b:'fire',w:'fireballs',d:'Its magic roars out as fireballs and sets things burning.',C:['#fff3b0','#ffb02e','#ff5a1e'],p:5,e:1,st:[.16,.07,.06,.1],pid:3,look:1,snd:'drum'},
 fluff:{k:'tbloom',b:'bloom',w:'spring',d:'Its magic spins out as petals. Where they land, flowers and trees shoot up and everything grows.',C:['#ff8fc0','#ffe14d','#ffffff','#8fe06a'],p:7,e:.3,st:[.55,.85,.40,.02],pid:4,look:3,snd:'leaf'},
 thorn:{k:'boulder',b:'smash',w:'boulders',d:'Its magic wakes old stone and hurls boulders that knock everything down.',C:['#d9cfc0','#a89c8c','#fff1cf'],p:8,e:0,st:[.56,.50,.46,0],pid:1,look:5,snd:'stone'},
 shade:{k:'neon',b:'spark',w:'lightning',d:'Its magic leaps about as lightning and leaves the world glowing neon.',C:['#ffffff','#28e0ff','#ff4fd8','#a98bff'],p:3,e:1,st:[.09,.05,.24,.1],pid:5,look:7,snd:'zap'},
 gryph:{k:'twind',b:'wind',w:'whirlwinds',d:'Its magic flies out as feathers of wind and whirls everything away.',C:['#7fe3d0','#eafff8','#58bfe0'],p:1,e:.4,st:[.66,.84,.56,.02],pid:12,look:13,snd:'leaf'},
 moth:{k:'tsweet',b:'sweet',w:'sweets',d:'Its magic bounces out as candy and turns whatever it touches into sweets.',C:['#ff9ee0','#fff8ec','#b9f0e0','#ffd23f'],p:3,e:.6,st:[1,.72,.88,.05],pid:6,look:9,snd:'jelly'},
 manta:{k:'tfrost',b:'frost',w:'ice',d:'Its magic glides out as snowflakes, freezes the land and raises great spikes of ice.',C:['#ffffff','#bfefff','#8fd0ff'],p:2,e:.7,st:[.78,.92,1,.06],pid:2,look:2,snd:'glass'},
 wisp:{k:'float',b:'dust',w:'weightlessness',d:'Its magic wanders out as stars. What they touch grows weightless and drifts off glowing.',C:['#ffe14d','#b08fff','#7fe9ff','#ffffff'],p:3,e:1,st:[.16,.10,.38,.2],pid:8,look:10,snd:'bell'}};
export const TK={};for(const p in THROW){const t=THROW[p];TK[t.k]=t;STAIN[t.k]=t.st}
// what one thing does when a throw reaches it. Returns the older effect to go on with, or nothing when it is all done here
export function hitBy(P,e,t,x,y,z){const G=P.G,D=G.dragon,S=D.size,Sb=D.bs,A=D.age,w=G.world,d=e.d,need=d.T*e.s,small=need<=S*(1.2+1.6*A),mid=need<=S*(2+3*A),cx=e.x,cy=e.y+d.m.cy*e.s*(e.flip?-1:1),cz=e.z,big=d.decor||d.L>3,puff=(n,o={})=>G.bits.burst(cx,cy,cz,t.C,{n:Math.min(34,n+e.r*2),sp:5+e.r,up:4,s:.25+Math.min(4,e.r*.10)+S*.05,k:t.p,l:1.1,g:t.p===4?16:3,dr:1.3,sd:e.r*.6,e:t.e,...o});
  if(big){P.mark(e,t.look,1);puff(20);if(t.k==='paint'){const c=new T.Color(any(t.C));e.c=[c.r,c.g,c.b];e.pool.put(e)}return null}
  if(t.k==='paint'){const c=new T.Color(any(t.C));e.c=[c.r*1.05,c.g*1.05,c.b*1.05];P.mark(e,8,1);puff(16);w.push(e,rnd(4),rnd(4),-6);P.at(cx,cy,cz);P.hurt(e,.22,null);G.gain(e.r*.5,0,e,1);return null}
  if(t.k==='tfire'){puff(8,{g:-7});P.burn(e,1.5);if(e.fx!==1)P.mark(e,1);if(!small){P.at(cx,cy,cz);P.hurt(e,.55+.5*A,null)}return null}
  if(t.k==='tbloom'){const r=e.r;if(w.L.g)P.sprout(cx,cz,Math.max(2,r),4+Math.round(A*4));P.mark(e,3,1);puff(18);if(!d.decor&&!e.grp&&(e.tgr=(e.tgr||0)+1)<4&&d.L<4){e.gro=e.s*(1.22+.2*A);(P.gr=P.gr||[]).push(e)}w.push(e,0,0,-6);G.gain(r*.5,0,e,1);return null}
  if(t.k==='neon'){const first=e.fx!==7;P.mark(e,7,1);puff(8);if(first&&R()<.6)P.bolt({x:x+rnd(2),y:y+S*2,z:z+rnd(2)},{x:cx,y:cy,z:cz});if((P.nz||0)<U.uT.value){P.nz=U.uT.value+.09;G.audio.thing('zap',S,.55)}if(first){let c=0;w.near(cx,cy,cz,Sb*(2.5+3*A)+e.r,q=>{if(c>1+A*3||q===e||q.fx===7||q.d.ghost||q.d.tiny||q.dead||q.body||R()<.4)return;c++;P.later(.10+c*.07,()=>{if(q.dead||q.body||q.fx===7)return;P.bolt({x:cx,y:cy,z:cz},{x:q.x,y:q.y+q.d.m.cy*q.s,z:q.z});P.mark(q,7,1);G.gain(q.r*.3,0,q,1)})},3)}P.at(cx,cy,cz);P.hurt(e,.3,null);G.gain(e.r*.4,0,e,1);return null}
  if(t.k==='tfrost'){if(e.fx===2){if(mid)P.brk(e,new T.Vector3(rnd(12),12,rnd(12)),0);else{P.at(cx,cy,cz);P.hurt(e,.9,null)}return null}P.mark(e,2,1);e.mv=null;const i=w.movers.indexOf(e);if(i>=0)w.movers.splice(i,1);puff(12);G.audio.thing('glass',e.r*.4,.5);if(R()<.3){const a=R()*6.283,q=e.r+Sb*(1+R());P.erupt(cx+Math.cos(a)*q,cz+Math.sin(a)*q,'frost',Sb*(.22+.3*R()),cy)}G.gain(e.r*.4,0,e,1);return null}
  if(t.k==='float'){puff(10,{up:9,g:-4});if(small&&P.fn<(G.view.lite?30:60)&&!e.grp){if(e.key)w.gone.add(e.key);P.mark(e,10,1);P.body(e,rnd(4),7+rnd(3),rnd(4),.5);if(e.body){e.body.m=4;e.body.t=0;e.body.top=e.body.y+Sb*(3+6*R())+e.r}G.gain(e.r*.5,0,e,1)}else if(!e.lft){e.lft=1;P.mark(e,10,1);(P.li=P.li||[]).push({e,t:0,y:e.y,h:Math.min(Sb*3,e.r*.7)+S});G.gain(e.r*.5,0,e,1)}return null}
  if(t.k==='tsweet'){P.mark(e,9,1);puff(12)}
  if(t.k==='twind')puff(6);
  return t.b}
// a whole volley landing together
export function volleyBy(P,t,x,y,z,q){const G=P.G,w=G.world,D=G.dragon,S=D.bs,near=(r,n,f)=>{let c=0;w.near(x,y,z,r,e=>{if(c>n||e.d.ghost||e.d.tiny||e.dead||e.body)return;const i=c++;P.later(.1+i*.05,()=>!e.dead&&!e.body&&f(e))},4)};
  if(t.k==='paint'){for(let i=0;i<5+14*q;i++)P.later(i*.07,()=>{const a=R()*6.283,r=S*(2+11*R()),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=w.L.g?w.h(X,Z):y+rnd(S*5),c=any(t.C);if(w.L.g){P.brush('paint',c);G.sims.stamp(X,Z,S*(1.6+2.8*R()),.2,0,.4,1)}G.bits.burst(X,Y+S*.5,Z,c,{n:16,sp:8+S*3,up:12+S*3,s:S*.35,k:4,l:1,g:24,e:.4});G.audio.thing('splash',S,.5)});near(S*13,40,e=>hitBy(P,e,t,x,y,z));return true}
  if(t.k==='float'){near(S*13,40,e=>hitBy(P,e,t,x,y,z));G.bits.burst(x,y,z,t.C,{n:60,sp:S*6,up:S*4,s:S*.3,k:3,l:2.2,g:-3,dr:1,e:1});return true}
  if(t.k==='boulder')for(let i=0;i<3+7*q;i++)P.later(.15+i*.05,()=>{const a=R()*6.283,e=P.bit('chunk',x+Math.cos(a)*S,y+S,z+Math.sin(a)*S,S*(.9+1.3*R()),any(['#b9b0a8','#8f8894','#d9cfc0']),Math.cos(a)*(16+S*5),12+S*3,Math.sin(a)*(16+S*5));if(e.body){e.body.thr=1;e.body.pw='boulder'}});
  if(t.k==='neon')near(S*12,34,e=>hitBy(P,e,t,x,y,z));
  return false}
