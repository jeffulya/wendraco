// Growing up in seven forms. Each new form is grown from what this dragon has touched, breathed on and flown through,
// with enough chance in it that no two turn out the same.
import {T} from './gfx.js';
import {clamp,lerp} from './noise.js';
import {genome,scheme,PART,HPART,GROW,MAT,PATS,LEG} from './genome.js';
import {pickBreath,setBreath} from './breath.js';
const P=Math.PI,W='#fffaf0';
export const FORMS=['hatchling','nestling','youngling','fledgling','grown dragon','great dragon','elder dragon'];
export const AG=[0,.17,.34,.52,.70,.86,1];               // how adult each form's build is
export const SCALE=[.74,.90,1.08,1.29,1.56,1.94,2.75];  // how big each form stands
export const NEED=[0,.045,.14,.27,.41,.56,.71];           // how far through a journey before it can happen
export const formOf=a=>{let b=0,d=9;AG.forEach((x,i)=>{const e=Math.abs(x-a);if(e<d){d=e;b=i}});return b};
// what each influence grows: two colours, and the parts it favours
export const EL={
 bloom:{c:['#ff7fb5','#5fb544','#ffe14d'],horn:['leafy','antlers'],tail:['flower','vinetip'],wing:[2,10],back:['petals','glowcaps'],skin:[11,7],w:'all those green and growing things'},
 fire:{c:['#ff5a2e','#5a1f1a','#ffc93c'],horn:['ram','candle'],tail:['arrow','lantern','mace'],wing:[0,11],back:['spikes','plates'],skin:[2,13],w:'the heat'},
 bubble:{c:['#35c8e8','#1f5fb0','#c8fff4'],horn:['fins','shells'],tail:['fluke'],wing:[5],back:['sail','waves'],skin:[12],w:'so much time in the water'},
 sweet:{c:['#ff9ee0','#8f4a2e','#b9f0e0'],horn:['canes','cloudy'],tail:['lolly','bow'],wing:[12,3],back:['gumdrops'],skin:[4,8],w:'all that sugar'},
 wind:{c:['#dff1f5','#7fa8c8','#ffb08a'],horn:['crest','ears'],tail:['plume','fan'],wing:[1],back:['mane','puffs'],skin:[3,1],w:'the open air'},
 spark:{c:['#a98bff','#1a1440','#28e0ff'],horn:['neon'],tail:['dart','comet'],wing:[7,13],back:['rings','crest'],skin:[6],w:'the lightning'},
 frost:{c:['#8fd0ff','#3a5f9a','#ffffff'],horn:['crown'],tail:['crystal'],wing:[6],back:['shards'],skin:[10],w:'the cold and the crystal'},
 dust:{c:['#ffd23f','#4a2f8f','#ff8fd0'],horn:['halo','antennae'],tail:['star','comet'],wing:[9,3],back:['moons','crest'],skin:[16,9],w:'the starlight'},
 split:{c:['#7ddc6a','#7a3f9a','#ffd98a'],horn:['antenna','angler'],tail:['ball','vinetip'],wing:[3,9],back:['glowcaps','puffs'],skin:[14,16],w:'whatever was in that cell'},
 smash:{c:['#c98a5a','#4a3f3a','#ffc93c'],horn:['ram','mask'],tail:['mace','clocktail'],wing:[0,8],back:['plates','idol'],skin:[13,5],w:'all that breaking things'}};
export const LAND_EL={garden:'bloom',toys:'smash',reef:'bubble',cell:'split',village:'wind',candy:'sweet',forest:'bloom',paper:'wind',hallow:'fire',city:'spark',canyon:'smash',ice:'frost',cavern:'frost',castle:'smash',isles:'wind',sea:'bubble',jungle:'bloom',geo:'dust',space:'dust',starreef:'dust',quantum:'spark',dream:'sweet',mirror:'bubble'};
export const BREATH_EL={bubble:'bubble',fire:'fire',bloom:'bloom',spark:'spark',wind:'wind',dust:'dust',frost:'frost'};
const R=Math.random,rr=(a,b)=>a+(b-a)*R(),any=a=>a[R()*a.length|0],C=new T.Color(),C2=new T.Color(),hsl={};
// blend round the color wheel, so two bright colors never meet in gray
const h1={},h2={},mix=(a,b,k)=>{C.set(a).getHSL(h1);C2.set(b).getHSL(h2);if(h1.s<.12||h1.l>.93)h1.h=h2.h;if(h2.s<.12||h2.l>.95)h2.h=h1.h;let d=h2.h-h1.h;if(d>.5)d-=1;if(d<-.5)d+=1;return'#'+C.setHSL((h1.h+d*k+1)%1,clamp(lerp(h1.s,h2.s,k)*1.04),lerp(h1.l,h2.l,k)).getHexString()};
const shift=(h,dh,ds,dl)=>{C.set(h).getHSL(hsl);return'#'+C.setHSL((hsl.h+dh+1)%1,clamp(hsl.s*(1+ds)),clamp(hsl.l+dl,.06,.94)).getHexString()};
const HEAD=['brow','whisk','beard','frill','gem','tusk'],BODY=['shoulder','twin','fins','runes','barbs','collar'];
// choose an influence: mostly what you did, partly luck
export function sway(aff,not){const k=Object.keys(EL).filter(e=>e!==not),w=k.map(e=>Math.pow((aff?.[e]||0)+.35,1.35));let t=w.reduce((a,b)=>a+b)*R();for(let i=0;i<k.length;i++)if((t-=w[i])<=0)return k[i];return k[0]}
export const offer=(look,aff,born,seen)=>{const a=sway(aff);return pickBreath(look,a,sway(aff,a),born,seen)};
// ch: what you chose for its breath. Left out, chance decides
export function evolve(look,form,aff,born,ch){
  const L=JSON.parse(JSON.stringify(look)),a=sway(aff),b=sway(aff,a),A=EL[a],B=EL[b],ex=L.ex=L.ex||[],bd=L.bd=L.bd||{len:1,fat:1,neck:1,tail:1,leg:1,span:1,head:1};L.form=form;L.el=[a,b];const g=L.g=L.g||genome(),w=1+.6*g.k;
  // the build drifts its own way, further for the strange ones
  for(const k in bd)bd[k]=clamp(bd[k]*rr(1-.12*w,1+.16*w),.74-.08*g.k,(k==='span'||k==='tail'||k==='neck'?1.5:1.32)+.14*g.k);
  // color: small shifts most of the time, and now and then a whole new scheme
  const p=L.pal,dk=form>=4?-.05:0;
  if(form===(g.sc1??=2+(R()*2|0))||form===(g.sc2??=4+(R()*3|0))||form===1&&R()<.4){const q=scheme(any([A.c[0],B.c[0],A.c[2],p[2]]));for(let i=0;i<5;i++)p[i]=i===0||R()<.86?q[i]:mix(p[i],q[i],.5)}
  else{p[2]=shift(mix(p[2],A.c[0],.55),rr(-.05,.05),.1,0);p[3]=shift(mix(p[3],any([A.c[0],B.c[0],B.c[2]]),.45),rr(-.06,.06),.08,0);p[0]=shift(mix(p[0],any([A.c[0],A.c[1],B.c[1]]),rr(.12,.34)),rr(-.06,.06),.06,dk);p[1]=mix(p[1],B.c[2],.2);p[4]=mix(p[4],any([A.c[2],B.c[2]]),.5)}
  const has=t=>ex.some(q=>q.t===t),full=l=>ex.filter(q=>l.includes(q.t)).length>=(form<4?1:form<6?2:3),add=(t,el,o={})=>{const c=EL[el].c,own=R()<.5;ex.push({t,el,c:own?[p[2],p[0],p[4]]:[shift(c[0],rr(-.03,.03),0,0),c[1],c[2]],n:R(),s:rr(.85,1.25),a:R(),b:R(),f:form,...o})},new1=(list,el)=>{if(full(list)){const i=ex.findIndex(q=>list.includes(q.t));if(i<0||R()<.35)return;ex.splice(i,1)}const l=list.filter(t=>!has(t));if(l.length)add(any(l),el)};
  const odd=()=>{const t=g.odd[L.on||0];if(!t)return;L.on=(L.on||0)+1;if(t==='insw')add('insw',a);else if(t==='longleg'){L.legL=2.1}else add(t,b)},wk=()=>any(R()<.42?[14,15,16,17,18,19]:R()<.5?A.wing:B.wing);
  if(form===1){L.horn=any(A.horn);new1(HEAD,b);if(R()<.5)L.skin=any(PATS)}
  else if(form===2){L.tail=any(A.tail);L.back=any(B.back);new1(HEAD,a);odd()}
  else if(form===3){L.wing=g.pairs?wk():-1;new1(BODY,b);if(R()<.5)L.horn=any(B.horn);L.legs=g.legs;L.legk=g.legk;L.trail=g.trail;L.skin=any(R()<.6?PATS:A.skin)}
  else if(form===4){L.back=any(A.back);if(R()<.75)new1(BODY,a);if(R()<.6)new1(HEAD,b);if(R()<.45)add('spurs',b);odd();if(g.pairs>1)add('wing2',a,{w:R()<.5?L.wing:wk()});if(R()<.5)L.skin=any(R()<.7?PATS:B.skin)}
  else if(form===5){odd();if(g.k>1)odd();if(g.pairs>2)add('wing3',b,{w:R()<.4?L.wing:wk()});if(g.tails>1)add('tails',b,{k:any(R()<.5?[L.tail]:B.tail),m:Math.max(1,(g.tails-1)/2-(g.tails>5?1:0))});else if(R()<.5)L.tail=any(B.tail);if(R()<.5)new1(BODY,b);if(g.heads>1)L.heads=g.heads;L.glow=Math.max(L.glow||0,R()*.4)}
  else{while(g.odd[L.on||0])odd();if(g.pairs>3)add('wing4',a,{w:R()<.4?L.wing:wk()});const t=ex.find(q=>q.t==='tails');if(t)t.m=(g.tails-1)/2;for(const k of['crown','mantle','light','runes'])if(g.regal[k]&&!has(k)&&(k!=='light'||g.pairs))add(k,k==='mantle'?b:a);if(R()<.6)new1(BODY,a);if(R()<.6)new1(HEAD,b);L.glow=Math.max(L.glow||0,R()*.8)}
  // its wonders arrive one by one
  for(const s of g.sig)if(s.f===form){if(s.k==='mat')L.skin=MAT[s.t];else if(s.k==='life')add('grow',b,{k:s.t});(L.sig=L.sig||[]).push(s)}
  if((L.sig||[]).some(s=>s.k==='mat'))L.skin=MAT[L.sig.find(s=>s.k==='mat').t];
  L.gloss=[19,23,24].includes(L.skin)?1:L.skin===18?.8:(R()<.25?R():L.gloss||0);
  setBreath(L,form,ch||(R()<.55&&(L.brl||1)<3?'keep':pickBreath(L,a,b,born)),born);
    // what is already there grows with you
  for(const q of ex)if(q.f<form)q.s*=rr(1.05,1.2);
  return L}
// ---------- the parts themselves. h: drawn on the head; the rest lie along the body
const HD={
 brow:(k,q,z)=>{const n=1+Math.floor(q.n*2.6);for(const s of[-1,1])for(let i=0;i<n;i++){const l=(1.05-.22*i)*q.s*z,x=.30+.12*i,y=.50-.20*i;k.tube([[s*x,y,-.22+.12*i],[s*(x+.22*l+.18*q.a),y+.34*l*(1-q.b*.6),.12+.35*l],[s*(x+.34*l*q.a+.12),y+(.62-1.0*q.b)*l*.7,.35+1.15*l]],t=>.125*(1-t*.88)*Math.sqrt(z),[q.c[1],q.c[0]],{sm:5,m:8,g:.6})}},
 whisk:(k,q,z)=>{const n=1+Math.floor(q.n*2.9);for(const s of[-1,1])for(let i=0;i<n;i++){const l=(1.5-.3*i)*q.s*z;k.tube([[s*.24,-.02-.06*i,-1.25+.18*i],[s*(.6+.2*i),.10-.25*i,-1.05],[s*(.8+.25*l),-.05-.35*i+.3*q.a,-.4+.5*l],[s*(.75+.1*l),.25-.4*i,.1+1.1*l]],t=>.05*(1-t*.8),q.c[0],{sm:5,m:6,fl:.05,e:.35});k.sph(s*(.75+.1*l),.25-.4*i,.1+1.1*l,.07*z,q.c[2],{e:.9,w:8,h:6,fl:.05})}},
 beard:(k,q,z)=>{const n=5+Math.floor(q.n*5);for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2;k.leaf(t*.26,-.26,-.95+.5*Math.abs(t),(.75-.3*Math.abs(t))*q.s*z,.11,[q.c[0],q.c[2]],{rx:1.15+.3*q.a,ry:t*.4,cu:-.5,cup:.3,fl:.05})}},
 frill:(k,q,z)=>{const n=7+2*Math.floor(q.n*4);for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*(3.3+1.2*q.a),l=(1.15-.25*Math.abs(i/(n-1)-.5))*q.s*z*.92;k.at(0,.02,.12,{rz:-a},r=>r.leaf(0,.34,0,l,.24,[q.c[0],i%2?q.c[2]:q.c[1]],{rx:-1.05+.25*q.b,cup:.35,cu:.35,fl:.025}))}},
 gem:(k,q,z)=>{k.lathe(0,.46,-.72,[[.0,-.06],[.15*z,.05],[.09*z,.22*z],[0,.30*z]],q.c[0],{n:6,g:2,e:.65,rx:-.5});for(const s of[-1,1])k.sph(s*.17,.50,-.50,.055*z,q.c[2],{e:.9,w:8,h:6})},
 tusk:(k,q,z)=>{for(const s of[-1,1])for(let i=0;i<1+(q.n>.5);i++)k.tube([[s*(.30+.05*i),-.16,-.95+.3*i],[s*(.52+.1*q.a),-.30,-1.15+.3*i],[s*(.55+.12*q.a),.02+.25*q.b,-1.45-.25*z+.3*i]],t=>.085*z*(1-t*.8),['#fff1cf',W],{sm:4,m:7,g:.8})},
 crown:(k,q,z)=>{const n=7+2*Math.floor(q.n*4);for(let i=0;i<n;i++){const u=i/(n-1)-.5,a=u*(2.5+q.a),l=(1.75-2.0*u*u)*q.s;if(q.b<.5)k.tube([[Math.sin(a)*.42,.10+Math.cos(a)*.40,-.05],[Math.sin(a)*(.6+.5*l),.10+Math.cos(a)*(.5+.55*l),.25+.35*l],[Math.sin(a)*(.6+.75*l),.10+Math.cos(a)*(.5+1.05*l),.35+.35*l+.4*q.a]],t=>.12*(1-t*.9),[q.c[1],i%2?q.c[0]:q.c[2]],{sm:4,m:7,g:1,e:.25});else k.at(Math.sin(a)*.40,.10+Math.cos(a)*.38,0,{rz:-a,rx:.62},r=>r.lathe(0,0,0,[[.09,0],[.13,l*.55],[0,l*1.15]],[q.c[0],i%2?W:q.c[2]],{n:6,g:1.6,e:.5}))}k.tor(0,.95+.25*q.a,.35,.85,.045,q.c[2],{rx:P/2-.5,e:1,n:34,m:6});for(let i=0;i<8;i++){const a=i*.785;k.sph(Math.cos(a)*.85,.95+.25*q.a+Math.sin(a)*.42,.35+Math.sin(a)*.74,.075,i%2?q.c[0]:W,{e:1,w:7,h:5})}}};
export const headEx=(k,L,c)=>{const z=.72+.09*(L.form||0);for(const q of L.ex||[]){HD[q.t]?.(k,q,z);HPART[q.t]?.(k,c,z*.92,q)}};
export function bodyEx(k,L,x){const z=.70+.10*(L.form||0),{put,at,S,NN,WING,TAIL,sp,ch,c}=x,H=P/2;
 for(const q of L.ex||[]){const f=q.c;PART[q.t]?.(k,x,z,q);if(q.t==='grow')GROW[q.k]?.(k,x,z);
  if(q.t==='shoulder')for(const s of[-1,1])for(let i=0;i<3+Math.floor(q.n*3);i++)put(.25+.035*i,H-s*(.62+.12*(i%2)),{},r=>q.b<.5?r.lathe(0,-.08,0,[[.13*z,0],[.10*z,.4*q.s*z],[0,(.95-.12*i)*q.s*z]],[f[1],f[0]],{n:7,rx:.55+.2*q.a,rz:-s*.35,g:.8}):r.leaf(0,-.05,0,(1.25-.14*i)*q.s*z,.26*z,[f[0],f[2]],{rx:-.62,ry:-s*.4,cup:.4,cu:.3,fl:.03}));
  else if(q.t==='twin')for(let i=0;i<13;i++)for(const s of[-1,1]){const u=.10+i*.062,m=Math.sin((i+1)/14*P)*.8+.25;put(u,H-s*(.42+.16*q.a),{},r=>q.b<.5?r.cone(0,-.05,0,.085*m*z,(.5+.4*q.n)*m*q.s*z,[f[0],f[2]],{rx:.62,rz:-s*.28,b:0,n:7}):r.leaf(0,-.04,0,(.65+.4*q.n)*m*q.s*z,.12*z,[f[0],f[1]],{rx:-.66,ry:-s*.35,cu:.3,cup:.3,fl:.03}))}
  else if(q.t==='fins')for(let i=0;i<3+Math.floor(q.n*3);i++)for(const s of[-1,1])put(.52+i*.105,s>0?.10:P-.10,{},r=>r.leaf(0,-.05,0,(1.25-.17*i)*q.s*z,(.24+.12*q.a)*z,[f[0],f[2]],{rx:-.35-.3*q.b,cup:.12,fl:.045,sh:t=>Math.pow(Math.sin(Math.pow(t,.6)*P),.8)+.03}));
  else if(q.t==='runes')for(let i=0;i<9;i++){const u=.13+i*.085,r0=S(u,0)[2];put(u,H,{},r=>{r.at(0,-r0*1.04,0,{},b=>q.b<.5?b.tor(0,0,0,r0*1.075,.028*z,i%2?f[0]:f[2],{e:1,n:24,m:5}):b.tor(0,0,0,r0*1.075,.035*z,f[0],{e:1,n:18,m:5,arc:P*(.35+.4*q.a),a0:P*(.5-(.175+.2*q.a))}))})}
  else if(q.t==='barbs')for(let i=0;i<16;i++)for(const s of[-1,1])put(.12+i*.05,H-s*(1.15+.35*(i%3)),{},r=>r.cone(0,-.04,0,.055*z,(.24+.22*((i*7)%3)/2)*q.s*z,i%3?f[0]:f[2],{rx:.9,b:0,n:6}));
  else if(q.t==='collar')for(let i=0;i<22+Math.floor(q.n*10);i++){const a=i*2.4;put(.13+.03*(i%4),a,{},r=>r.leaf(0,-.05,0,(.72+.3*q.a)*q.s*z,.17*z,[f[i%2?0:1],f[2]],{rx:-.42-.12*(i%3),cu:-.2,cup:.35,fl:.035,n:4}))}
  else if(q.t==='spurs')for(const u of[.325,.60])for(const s of[-1,1])put(u,s>0?-.35:P+.35,{},r=>r.cone(0,-.05,.12,.10*z,.62*q.s*z,[f[1],f[0]],{rx:1.0,b:0,n:7}));
  else if(q.t==='mantle'){for(let i=0;i<30;i++){const u=.10+.20*(i/30),a=H+(((i*7)%11)/10-.5)*3.2;put(u,a,{},r=>r.leaf(0,-.05,0,(1.15-.4*(i/30))*q.s,.24,[f[0],i%3?f[2]:W],{rx:-.34-.10*(i%3),cu:-.25-.3*q.b,cup:.35,e:.3,fl:.045,n:5}))}for(let i=0;i<6;i++){const u=.2+i*.1;put(u,-H,{},r=>r.sph(0,0,0,.10,f[2],{e:1,w:8,h:6}))}}
  else if(q.t==='tails'){// extra tails, each bead tied to its own joint so they stream and lash with the real one
   const n=q.m||(q.f>5&&q.n>.4?2:1),U0=.60;for(const s of[-1,1])for(let m=0;m<n;m++){for(let i=0;i<15;i++){const t=i/14,u=lerp(U0,1,t),r0=S(U0,0)[2],off=t*t*(1.0+.55*q.a+.7*m)*z;at(u,1,0,b=>{const y=off*(.35+.5*m)*(q.b-.3);b.ell(s*off,y,0,r0*(1-t*.80)*.72,r0*(1-t*.80)*.72,.26+.1*(1-t),t>.55?f[0]:c.A,{t:t>.55?0:1,w:9,h:7})})}at(1,1,0,b=>b.at(s*(1.0+.55*q.a+.7*m)*z,(1.0+.55*q.a+.7*m)*z*(.35+.5*m)*(q.b-.3),.1,{s:.62*z},w=>TAIL[q.k]?.(w,{...c,C:f[0],G:f[2]})))}}
 }}
export function wings(k,L,x){const{c}=x,out=[];for(const q of L.ex||[])if(q.t==='light')out.push({u:.36,s:1,ry:.04,w:20,c:{...c,W:q.c[2],C:q.c[0],A:c.A}});else if(q.t==='insw')out.push({u:.40,ry:-.25,s:.62,w:14,c:{...c,W:q.c[2],C:q.c[0]}});else if(q.t==='wing2'||q.t==='wing3'||q.t==='wing4'){const i=+q.t[4]-2,s=[.72,.54,.42][i]*(.90+.24*q.a);out.push({u:[.47,.64,.78][i],ry:[.22,.42,.55][i],s,w:q.w,c:{...c,W:q.c[0],C:q.c[2],A:c.A}})}return out}
