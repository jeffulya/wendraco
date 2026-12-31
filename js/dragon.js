// The dragon. One smooth body bent by a chain of joints, dressed by the lands it has flown through.
import {T,U,mat,smat} from './gfx.js';
import {Kit,col} from './shapes.js';
import {clamp,lerp,damp,sst} from './noise.js';
import {GIFT,SITES} from './gifts.js';
import {FORMS,AG,SCALE,formOf,headEx,bodyEx,wings} from './forms.js';
import {LEG} from './genome.js';
export const STAGES=FORMS.map((n,i)=>[AG[i],n]);
export const stageOf=formOf;
export const NN=26;const P=Math.PI,W='#fffaf0';
//  len  fat  head span legs neck
export const PLANS={
 serpent:{ad:[1.25,1.1,1.75,1.5,1.12,1.02,.9,1.5,.84],breath:'bubble',name:'Ribbon',line:'Long and bendy. Whips round corners tail last.',b:[1.28,.82,.95,.92,.7,1.1],look:{pal:['#3fc0b0','#fff1cf','#ff7a5a','#7fe0c8','#ffd23f'],skin:2,wing:0,horn:'ram',tail:'arrow',back:'spikes'}},
 drake:{ad:[1.55,1.32,1.35,1.2,1.38,1.12,1.25,1.7,.80],breath:'fire',name:'Drake',line:'The classic. Broad wings and a big grin.',b:[1,1,1,1.1,1,1],look:{pal:['#ef5a4a','#ffe0a0','#ffb52e','#ff9a5a','#ffe14d'],skin:2,wing:0,horn:'ram',tail:'arrow',back:'spikes'}},
 fluff:{ad:[1.3,1.25,1.3,1.05,1.42,1.40,1.25,1.4,.92],breath:'bloom',name:'Fluff',line:'Mostly fur. Always pleased to see you.',sn:.5,b:[.9,1.22,1.24,.95,1.05,.85],look:{pal:['#ffe6cf','#fffaf2','#ff9cc4','#ffd0e4','#ffe14d'],skin:1,wing:1,horn:'ears',tail:'brush',back:'mane'}},
 thorn:{ad:[1.2,1.2,1.2,1.0,1.62,1.45,1.55,1.8,.86],breath:'fire',name:'Thornback',line:'Stocky, plated and hard to stop.',b:[.88,1.24,1.1,.95,1.2,.8],look:{pal:['#8f9a4a','#f0e0a8','#c9583a','#c9b85a','#ffb52e'],skin:13,wing:0,horn:'ram',tail:'mace',back:'plates'}},
 shade:{ad:[1.7,1.25,1.5,1.2,1.10,.92,1.0,1.4,.82],breath:'spark',name:'Nightshade',line:'Smooth, dark and very quick.',sn:.6,b:[1.02,.94,1.12,1.3,.9,.9],look:{pal:['#3a3560','#6f68a8','#7dffe0','#4f4a86','#7dffe0'],skin:0,wing:13,horn:'ears',tail:'fluke',back:'none'}},
 gryph:{ad:[1.6,1.3,1.3,1.15,1.45,1.05,1.5,1.4,.84],breath:'wind',name:'Gryph',line:'Feathers from beak to tail.',sn:.75,b:[.88,1,1.05,1.32,1.1,.9],look:{pal:['#c98a4a','#fff1dc','#3f7fe0','#e8b87a','#ffd23f'],skin:3,wing:1,horn:'crest',tail:'fan',back:'mane'}},
 moth:{ad:[1.75,1.55,1.05,.95,1.25,1.3,.9,1.8,.9],breath:'dust',name:'Moth',line:'Round, soft and enormous of wing.',sn:.45,b:[.78,1.2,1.12,1.3,.8,.7],look:{pal:['#e8d0f5','#fff8ec','#8f6fe0','#ffb0d8','#ffe14d'],skin:1,wing:3,horn:'antennae',tail:'ball',back:'mane'}},
 manta:{ad:[1.8,1.6,1.6,1.0,1.25,1.1,.6,1.4,.84],breath:'frost',name:'Manta',line:'Half dragon, half wave.',sn:.6,b:[1.05,1.02,1.1,1.42,.5,.75],look:{pal:['#3f6fd6','#eaf8ff','#7ff0ec','#5a8fe8','#7ff0ec'],skin:12,wing:5,horn:'fins',tail:'fluke',back:'sail'}},
 wisp:{ad:[1.45,1.4,2.0,1.4,1.02,.9,.7,1.6,.82],breath:'dust',name:'Wisp',line:'Made of light, more or less.',b:[1.2,.76,1.05,1.1,.5,1.05],look:{pal:['#7a5cff','#e8dcff','#ff7ad9','#5ce0ff','#fff3b0'],skin:16,wing:9,horn:'halo',tail:'comet',back:'crest',glow:.8}}};
export const START=['serpent','drake','fluff'];
const prof=(u,f)=>{const a=[[0,.36],[.08,.33],[.17,.40],[.27,.60],[.38,.63],[.50,.54],[.60,.44],[.72,.28],[.86,.15],[1,.06]];let i=0;while(i<a.length-2&&u>a[i+1][0])i++;const t=clamp((u-a[i][0])/(a[i+1][0]-a[i][0])),s=t*t*(3-2*t);return lerp(a[i][1],a[i+1][1],s)*lerp(1,f,u<.1?.5:1)};
function sculpt(plan,L){
  const[len,fat,hd,span,leg,neck]=PLANS[plan].b,pal=L.pal,k=new Kit();k.no=1;const A=pal[0],B=pal[1],C=pal[2],Wc=pal[3],G=pal[4],Lb=6.3*len,sg=Lb/(NN-1);const at=(u,part,side,f)=>{k.cu={u:u*(NN-1),p:part,s:side,g:at.g||0,pv:at.pv};f(k);k.cu={u:0,p:9,s:0}};
  const V=[];// pattern coordinates for the lofted body
  {const w=20,h=58,Pp=[],Nn=[],I=[],us=[];for(let j=0;j<=h;j++){const u=j/h,r=prof(u,fat),dr=(prof(Math.min(1,u+.01),fat)-prof(Math.max(0,u-.01),fat))/(.02*Lb);for(let i=0;i<=w;i++){const a=i/w*2*P-P/2,c=Math.cos(a),s=Math.sin(a);Pp.push(c*r*.97,s*r*(s<0?.96:1.04),0);Nn.push(c,s,-dr);us.push(u);V.push(u*Lb,Math.abs(i/w*2-1)<1?(1-Math.abs(i/w*2-1))*P:0,r)}}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+w+1;I.push(a,a+1,b,b,a+1,b+1)}const st=k.p.length/3;k.cu=null;k.add(k.M,Pp,Nn,I,A,{t:1},0,1);for(let i=0;i<us.length;i++)k.u[st+i]={u:us[i]*(NN-1),p:0,s:0};
    // close the winding by hand, the body has no depth until it is bent
    k.wi=k.i.length}
  const head=k.p.length/3;
  const NH=L.heads||1,HE=NH===1?[[0,0,1,0]]:NH===2?[[-.95,0,.92,.10],[.95,0,.92,-.10]]:[[0,.10,1,0],[-1.45,-.05,.78,.18],[1.45,-.05,.78,-.18]];for(const[ox,oy,hz,hr]of HE){const hs=hd*hz;
  if(ox)for(let i=0;i<15;i++){const t=i/14,u=.27*(1-t),r=prof(u,fat)*lerp(1.0,.78,t),e=t*t*(3-2*t);at(u,1,0,k=>k.ell(ox*e*.98,oy*e+Math.sin(t*P)*.12,0,r,r,sg*.75,A,{t:1,w:12,h:8}))}
  at(0,1,0,k=>k.at(ox,.12+oy,-.12,{s:hs,ry:hr},k=>{const o={t:1};k.ell(0,.08,-.36,.55,.52,.66,A,{...o,w:20,h:14});const sn=PLANS[plan].sn||1,zz=z=>-.55+(z+.55)*sn;k.ell(0,-.06,zz(-1.02),.40,.29,.60*sn,A,{...o,w:18,h:12});k.ell(0,-.0,zz(-1.36),.31,.24,.30,A,{...o,w:14,h:10});for(const s of[-1,1]){k.ell(s*.15,.19,zz(-1.44),.10,.09,.12,A,{...o,w:9,h:6});k.ell(s*.17,.18,zz(-1.44)-.09,.045,.05,.04,'#2a1a2e',{w:7,h:5});k.ell(s*.36,-.10,-.52,.24,.24,.30,A,o);
      k.cu={...k.cu,g:2,pv:[ox+s*.35*hs,.12+oy+.30*hs,-.12-.62*hs]};k.ell(s*.35,.30,-.66,.235,.27,.235,W,{w:16,h:12,g:1});k.ell(s*.455,.31,-.80,.135,.18,.10,'#20162c',{w:12,h:9,rz:0,ry:s*-.5,g:1.2});k.ell(s*.445,.40,-.88,.05,.055,.035,'#ffffff',{w:7,h:5,e:1});k.ell(s*.35,.44,-.62,.255,.17,.25,A,{...o,rz:s*.35,rx:-.12,w:14,h:9});k.cu={...k.cu,g:0,pv:null};k.ell(s*.33,-.10,zz(-1.12),.10,.07,.10,L.cheek||'#ff9cae',{w:8,h:5})}
    k.cu={...k.cu,g:1,pv:[ox,.12+oy+.38*hs,-.12-.2*hs]};HORN[L.horn]?.(k,{A,B,C,W:Wc,G});k.cu={...k.cu,g:0,pv:null};headEx(k,L,{A,B,C,W:Wc,G})}));
  at(0,ox?1:2,0,k=>k.at(ox,.12+oy,-.12,{s:hs,ry:hr},k=>{const sn=PLANS[plan].sn||1,zz=z=>-.45+(z+.45)*sn;k.ell(0,-.20,zz(-.98),.33,.13,.56*sn,B,{w:16,h:9});k.ell(0,-.12,zz(-.92),.25,.05,.42*sn,'#e0556a',{w:12,h:6});for(const s of[-1,1])k.cone(s*.17,-.15,zz(-1.38),.045,.12,W,{b:0,n:7})}))}
  const S=(u,a)=>{const r=prof(u,fat);return[Math.cos(a)*r*.97,Math.sin(a)*r*(Math.sin(a)<0?.96:1.04),r]};
  const put=(u,a,o,f)=>{const[x,y]=S(u,a);at(u,1,0,k=>k.at(x,y,0,{rz:a-P/2,...o},f))},putB=(u,a,o,f)=>{const[x,y]=S(u,a);at.g=4;at.pv=[x,y,0];put(u,a,o,f);at.g=0};
  // legs
  const NL=L.legs??4,ll=L.legL||1,LP={0:[],2:[[.585,1.15]],4:[[.31,.92],[.585,1.08]],6:[[.27,.88],[.43,.96],[.60,1.08]],8:[[.24,.84],[.36,.92],[.49,1],[.62,1.08]]}[NL]||[];LP.forEach(([u,q],i)=>{for(const s of[-1,1]){const r=prof(u,fat);at.g=3;at.pv=[s*r*.66,-r*.42,0];at(u,3,s*(i<LP.length/2?1:2)*(1+.01*i),k=>k.at(s*r*.66,-r*.42,0,{s:leg*Math.sqrt(fat)*q},k=>{const lk=ll>1.5&&(!L.legk||L.legk==='stub')?'talon':L.legk;if(LEG[lk]){LEG[lk](k,s,ll,{A,B,C});return}k.ell(s*.06,-.10,.08,.21,.30,.28,A,{t:1});k.ell(s*.10,-.42,.26,.12,.27,.13,A,{t:1,rx:.5});k.ell(s*.10,-.64,.26,.16,.11,.24,C,{});for(let i=-1;i<2;i++)k.cone(s*.10+i*.09,-.66,.06,.045,.16,W,{rx:-P/2,b:0,n:6})}))}});
  at.g=0;COAT[L.skin]?.(k,{A,B,C,W:Wc,G,put,fat,Lb,S});BACK[L.back]?.(k,{A,B,C,W:Wc,G,put:putB,at,fat,S});at.g=0;bodyEx(k,L,{put,at,S,NN,TAIL,L,c:{A,B,C,W:Wc,G}});
  at.g=6;at.pv=[0,0,0];at(1,1,0,k=>k.at(0,0,0,{s:.9+fat*.2},k=>TAIL[L.tail]?.(k,{A,B,C,W:Wc,G})));
  // wings, drawn flat to the right then mirrored in the shader
  at.g=0;const uw=.30,sp=4.1*span,ch=1.75*Math.sqrt(span);const wingStart=k.p.length/3;k.cu={u:uw*(NN-1),p:4,s:0};WING(k,L.wing,{A,B,C,W:Wc,G,sp,ch});for(const q of wings(k,L,{WING,sp,ch,c:{A,B,C,W:Wc,G}})){k.cu={u:q.u*(NN-1),p:4,s:0};k.at(0,-.03,.15,{s:q.s,ry:-q.ry},b=>WING(b,q.w,{...q.c,sp,ch}))}
  const m=k.done({air:1}),n=m.nv,aU=new Float32Array(n*4),aV=new Float32Array(n*3),aP=new Float32Array(n*4);for(let i=0;i<n;i++){const c=k.u[i]||{u:0,p:1,s:0};if(c.g){aP[i*4]=c.pv[0];aP[i*4+1]=c.pv[1];aP[i*4+2]=c.pv[2];aP[i*4+3]=c.g}aU[i*4]=c.u;aU[i*4+1]=c.p;aU[i*4+2]=c.s;aU[i*4+3]=c.v||0;if(i*3<V.length){aV[i*3]=V[i*3];aV[i*3+1]=V[i*3+1];aV[i*3+2]=V[i*3+2]}else{const x=k.p[i*3],y=k.p[i*3+1],z=k.p[i*3+2];if(c.p===4){aV[i*3]=c.a?.[0]??Math.abs(x)/sp;aV[i*3+1]=clamp((z+.35)/(ch*1.4));aV[i*3+2]=c.f||0}else{aV[i*3]=z-1;aV[i*3+1]=P-Math.acos(clamp(y/Math.max(.05,Math.hypot(x,y)),-1,1));aV[i*3+2]=Math.hypot(x,y)}}}
  // wing twice: once per side
  const src=m.g,cnt=n+(n-wingStart),mk=(a,s,f)=>{const o=new Float32Array(cnt*s);o.set(a);for(let i=wingStart;i<n;i++)for(let j=0;j<s;j++)o[(i-wingStart+n)*s+j]=f(a[i*s+j],j);return o};
  const g=new T.BufferGeometry(),I0=m.i,w0=[];const body=[],wi=k.wi;
  // body winding: outward by construction
  for(let i=0;i<k.i.length;i+=3){if(i<wi){const j=Math.floor((i/6)/20),q=(i/6|0)%20,a=j*21+q,b=a+21;if(i%6===0)body.push(a,a+1,b,b,a+1,b+1)}else{body.push(I0[i],I0[i+1],I0[i+2]);if(I0[i]>=wingStart)w0.push(I0[i]-wingStart+n,I0[i+2]-wingStart+n,I0[i+1]-wingStart+n)}}
  g.setAttribute('position',new T.BufferAttribute(mk(src.position[0],3,(v,j)=>v),3));g.setAttribute('normal',new T.BufferAttribute(mk(src.normal[0],3,(v,j)=>v),3));g.setAttribute('aC',new T.BufferAttribute(mk(src.aC[0],4,v=>v),4));g.setAttribute('aX',new T.BufferAttribute(mk(src.aX[0],4,v=>v),4));g.setAttribute('aU',new T.BufferAttribute(mk(aU,4,(v,j)=>j===2?1:v),4));g.setAttribute('aV',new T.BufferAttribute(mk(aV,3,v=>v),3));g.setAttribute('aP',new T.BufferAttribute(mk(aP,4,v=>v),4));g.setIndex([...body,...w0]);
  return{g,sg,sp,len:Lb,span:sp*2,hd}
}
// ---------- what the lands give you
const pair=f=>k=>{for(const s of[-1,1])f(k,s)};
const HORN={
 ram:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.26,.46,-.2],[s*.42,.78,.1],[s*.46,.92,.52],[s*.36,.90,.86]],t=>.115*(1-t*.8),['#fff1cf',c.C],{sm:4,m:8});k.leaf(s*.44,.10,-.02,.62,.17,c.C,{ry:s*.7,rx:-.25,cup:.3})}},
 ears:(k,c)=>{for(const s of[-1,1]){k.leaf(s*.32,.36,-.2,.95,.27,c.A,{ry:s*.55,rx:-.85,cup:.5,cu:.5});k.leaf(s*.33,.40,-.18,.72,.15,c.C,{ry:s*.55,rx:-.87,cup:.5,cu:.5})}},
 leafy:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.2,.5,-.3],[s*.34,1,-.1],[s*.5,1.25,-.25]],.04,'#5fb544',{});k.leaf(s*.5,1.25,-.25,.62,.2,['#4fae3e','#b4ea5e'],{ry:s*.9,rx:-.4,cu:.6,fl:.05});k.leaf(s*.34,1,-.1,.5,.17,['#4fae3e','#b4ea5e'],{ry:-s*.5,rx:-.5,cu:.6,fl:.05});k.sph(s*.5,1.3,-.28,.09,c.C,{})}},
 antenna:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.2,.5,-.3],[s*.22,.95,-.2],[s*.34,1.3,-.3]],.045,'#fff8ec',{});k.sph(s*.34,1.36,-.32,.15,s>0?c.C:c.W,{g:1})}},
 fins:(k,c)=>{for(const s of[-1,1])for(let i=0;i<3;i++)k.leaf(s*.42,.16-i*.13,-.12,1-.16*i,.18,[c.C,c.W],{ry:s*(1.05-.25*i),rx:-.35+i*.3,cup:.2,fl:.06})},
 straw:(k,c)=>{k.lathe(0,.42,-.3,[[.92,0],[.52,.09],[.44,.5],[0,.6]],'#f2cf63',{n:20});k.cyl(0,.5,-.3,.5,.46,.16,c.C,{n:20});for(const s of[-1,1])k.leaf(s*.40,.18,-.08,.6,.18,c.A,{ry:s*.9,rx:-.1,cup:.4})},
 canes:(k,c)=>{for(const s of[-1,1])k.tube([[s*.24,.45,-.25],[s*.3,1.05,-.1],[s*.42,1.3,.08],[s*.6,1.2,.16],[s*.62,1,.16]],.085,W,{sm:6,m:8,g:.8,pat:(x,y,z,q)=>Math.floor((x*s+y*2)*5)%2?'#ff4a5e':q})},
 antlers:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.22,.45,-.25],[s*.45,.95,.05],[s*.78,1.25,.1],[s*.85,1.7,0]],t=>.085*(1-t*.6),'#c99a68',{sm:4});k.tube([[s*.42,.9,.02],[s*.36,1.35,-.2]],t=>.06*(1-t*.6),'#c99a68',{});k.tube([[s*.72,1.2,.1],[s*1.1,1.45,.2]],t=>.06*(1-t*.6),'#c99a68',{});k.leaf(s*.36,.30,-.1,.6,.18,c.A,{ry:s*1,rx:-.3,cup:.4})}},
 folds:(k,c)=>{for(const s of[-1,1]){k.leaf(s*.28,.40,-.2,1.15,.26,c.C,{ry:s*.4,rx:-.7,cup:.7,sh:t=>1-t});k.leaf(s*.40,.1,-.1,.7,.22,c.G,{ry:s*.9,rx:-.1,cup:.7,sh:t=>1-t})}},
 neon:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.26,.45,-.2],[s*.32,.75,.2],[s*.34,.8,.8]],.055,c.C,{e:1});k.tube([[s*.40,.25,-.1],[s*.48,.4,.35],[s*.5,.42,.8]],.04,c.B,{e:1})}k.tube([[-.52,.20,-.35],[-.36,.30,-.80],[0,.33,-.98],[.36,.30,-.80],[.52,.20,-.35]],.05,c.B,{e:1})},
 crown:(k,c)=>{for(let i=0;i<7;i++){const a=(i-3)*.38;k.lathe(Math.sin(a)*.42,.42+Math.cos(a)*.10,-.15,[[.09,0],[.10,.4+.12*(3-Math.abs(i-3))],[0,.6+.16*(3-Math.abs(i-3))]],['#bfefff','#ffffff'],{n:6,g:1.4,e:.2,rz:-a*.8,rx:.35})}},
 angler:(k,c)=>{k.tube([[0,.5,-.3],[0,1.1,-.5],[0,1.25,-1.1],[0,1.05,-1.55]],t=>.055*(1-t*.4),c.A,{sm:5});k.sph(0,.95,-1.62,.17,'#fff6b0',{e:1});for(const s of[-1,1])k.leaf(s*.38,.2,-.1,.7,.16,c.G,{ry:s*.9,rx:-.3,e:.6})},
 cloudy:(k,c)=>{for(const[x,y,z,r]of[[0,.55,-.2,.26],[.24,.5,-.1,.22],[-.24,.5,-.1,.22],[.42,.36,.02,.18],[-.42,.36,.02,.18],[0,.6,.12,.24]])k.sph(x,y,z,r,W,{e:.15});for(const s of[-1,1])k.tube([[s*.18,.65,-.1],[s*.28,1,.12],[s*.26,1.15,.45]],t=>.07*(1-t*.7),c.G,{sm:4,g:1})},
 shells:(k,c)=>{for(const s of[-1,1]){k.at(s*.44,.32,-.05,{ry:s*.8,rx:-.2},q=>{for(let i=-2;i<3;i++)q.leaf(0,0,0,.72-.05*Math.abs(i),.13,[c.C,W],{ry:i*.28,cup:.5})});k.sph(s*.2,.55,-.35,.09,W,{g:1.5})}},
 mask:(k,c)=>{k.slab(0,.42,-.5,[[-.62,0],[.62,0],[.5,.5],[.22,.36],[0,.72],[-.22,.36],[-.5,.5]],.14,'#ffd23f',{rx:.35,g:1});for(const x of[-.3,0,.3])k.sph(x,.62,-.52,.09,x?c.C:'#35d0c0',{g:1});for(const s of[-1,1])for(let i=0;i<3;i++)k.leaf(s*(.2+i*.14),.62,-.32,.95-.12*i,.12,[c.C,c.W,'#3fa7f5'][i],{ry:s*(.2+i*.3),rx:-.95+i*.12,cu:.4,fl:.04})},
 halo:(k,c)=>{k.tor(0,1.02,-.25,.5,.055,c.C,{rx:P/2-.25,e:1,n:30});for(const s of[-1,1])k.tube([[s*.24,.45,-.2],[s*.34,.8,.1],[s*.3,.95,.45]],t=>.08*(1-t*.8),c.G,{e:.7,sm:4})},
 antennae:(k,c)=>{for(const s of[-1,1]){k.tube([[s*.18,.48,-.35],[s*.4,1.05,-.45],[s*.85,1.3,-.3]],.035,c.C,{sm:5});for(let i=0;i<6;i++){const t=.35+i*.12;k.leaf(s*lerp(.18,.85,t),.48+t*.9,-.4,.34,.05,c.W,{ry:s*.3,rx:-.4,fl:.03})}k.sph(s*.85,1.3,-.3,.08,c.G,{e:.8})}},
 candle:(k,c)=>{for(let i=0;i<3;i++){const x=(i-1)*.28,h=.42+(i===1)*.2;k.cyl(x,.46,-.2,.075,.07,h,[c.C,W,c.W][i],{});k.ell(x,.6+h,-.2,.055,.12,.055,'#ffd23f',{e:1})}for(const s of[-1,1])k.leaf(s*.40,.16,-.1,.66,.2,c.A,{ry:s*.9,rx:-.2,cup:.4})},
 crest:(k,c)=>{for(let i=0;i<7;i++)k.leaf((i-3)*.05,.44,-.35+Math.abs(i-3)*.05,.95-.08*Math.abs(i-3),.12,i%2?c.C:c.W,{ry:(i-3)*.22,rx:-.75,cu:.5,cup:.3});k.cone(0,-.02,-1.42,.17,.42,'#ffb52e',{rx:-P/2-.35,n:12})}};
const TAIL={
 arrow:(k,c)=>{k.slab(0,0,.3,[[0,-.0],[.62,-.45],[.0,1],[-.62,-.45]],.14,c.C,{rx:P/2,bv:.05})},
 brush:(k,c)=>{k.ell(0,0,.55,.34,.34,.72,c.A,{lump:.04});k.ell(0,0,1.05,.2,.2,.38,c.C,{});for(let i=0;i<14;i++)k.leaf(0,0,.2+(i%4)*.2,.8,.14,i%3?c.A:c.C,{rz:i*.9,rx:-.28,cu:-.25,fl:.03})},
 flower:(k,c)=>{for(let r=0;r<2;r++)for(let i=0;i<8;i++)k.leaf(0,0,.12+r*.1,.85-r*.25,.22,r?c.B:c.C,{rz:i*.785+r*.4,rx:-.95+r*.35,cu:.5,cup:.3});k.sph(0,0,.3,.17,'#ffd23f',{})},
 ball:(k,c)=>{k.sph(0,0,.36,.40,c.C,{g:.8,lump:0});k.tor(0,0,.36,.40,.05,W,{ry:P/2})},
 fluke:(k,c)=>{for(const s of[-1,1])k.leaf(0,0,-.05,1.35,.38,[c.W,c.C],{ry:s*.75,cup:.15,fl:.05})},
 bow:(k,c)=>{for(const s of[-1,1]){k.leaf(0,0,.1,.75,.34,c.C,{ry:s*1.4,cup:.4});k.leaf(0,0,.1,.9,.16,c.C,{ry:s*.35,cup:.2,fl:.06})}k.sph(0,0,.12,.14,c.G,{})},
 lolly:(k,c)=>{k.cyl(0,0,.5,.5,.5,.24,c.C,{ry:0,rz:0,n:24,b:.1,g:1});k.tor(0,.12,.5,.3,.05,W,{rx:P/2});k.tor(0,.12,.5,.12,.05,W,{rx:P/2})},
 dart:(k,c)=>{for(const s of[-1,1]){k.leaf(0,0,-.2,1.25,.5,c.C,{ry:s*.35,rz:s*.4,sh:t=>1-t*.9});}k.leaf(0,0,-.2,1.1,.3,c.G,{rz:P/2,sh:t=>1-t*.8})},
 arrow2:(k,c)=>{},
 mace:(k,c)=>{k.sph(0,0,.34,.36,c.C,{});for(let i=0;i<12;i++){const y=1-(i+.5)/6,r=Math.sqrt(1-y*y),a=i*2.4;k.at(Math.cos(a)*r*.34,y*.34,.34+Math.sin(a)*r*.34,{rx:Math.sin(a)*r*1.4,rz:-Math.cos(a)*r*1.4+(y<0?P:0)*0},q=>q.cone(0,0,0,.09,y<-.3?-.3:.3,'#fff1cf',{b:0,n:7}))}},
 crystal:(k,c)=>{for(let i=0;i<6;i++)k.lathe(0,0,.05,[[.1,0],[.13,.5],[0,.95-.1*i]],['#bfefff',c.C],{rx:P/2+(i?.5:0)*Math.sin(i*1.26),rz:(i?.5:0)*Math.cos(i*1.26),n:6,g:1.4,e:.25})},
 lantern:(k,c)=>{k.ell(0,0,.42,.32,.36,.32,c.G,{e:.95});k.cyl(0,.3,.42,.16,.12,.12,c.A,{});k.cyl(0,-.4,.42,.12,.16,.12,c.A,{});for(let i=0;i<5;i++)k.tor(0,0,.42,.33,.025,c.A,{ry:i*.63})},
 plume:(k,c)=>{for(let i=0;i<7;i++){const a=(i-3)*.2;k.leaf(0,0,0,1.75-.12*Math.abs(i-3),.17,[c.A,i%2?c.C:c.W],{ry:a,rx:-.12+.05*(i%2),cu:-.2,cup:.25,fl:.04})}},
 fan:(k,c)=>{for(let i=0;i<9;i++)k.leaf(0,0,0,1.2,.17,[c.C,i%2?c.W:c.B],{ry:(i-4)*.21,cup:.45,fl:.03})},
 vinetip:(k,c)=>{k.tube([[0,0,0],[.2,.2,.4],[0,.5,.7],[-.25,.35,.6],[-.1,.15,.6]],t=>.075*(1-t*.5),'#5aa845',{sm:5});for(let i=0;i<4;i++)k.leaf(0,.1*i,.1+i*.14,.6,.2,['#3f9f4a',c.W],{ry:i*1.9,rx:-.4,cu:.5,fl:.04})},
 comet:(k,c)=>{k.star(0,0,.35,.46,.22,.22,c.C,{e:.9});for(let i=0;i<5;i++)k.cone(Math.cos(i*1.26)*.12,Math.sin(i*1.26)*.12,.45,.09,1.3+.2*i,c.G,{rx:P/2,e:.8,b:0,n:7})},
 star:(k,c)=>{k.star(0,0,.45,.62,.3,.2,c.C,{rx:P/2,e:.6,g:1})},
 clocktail:(k,c)=>{k.cyl(0,-.08,.55,.52,.52,.18,'#ffd23f',{n:26,g:1});k.cyl(0,.07,.55,.44,.44,.06,W,{n:26});k.box(0,.12,.4,.06,.03,.32,'#4a3f6a',{r:0});k.box(.1,.12,.55,.24,.03,.06,'#4a3f6a',{r:0})}};
const row=(p,n,u0,u1,f)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,u=lerp(u0,u1,t);p(u,P/2,{},k=>f(k,Math.sin(Math.min(1,t*1.15+.12)*P*.92)*.75+.3,i,t))}};
const BACK={none(){},
 spikes:(k,c)=>row(c.put,17,.05,.94,(k,s)=>k.cone(0,-.05,0,.15*s,.42*s,[c.C,'#fff1cf'],{rx:.55,b:.02,n:8})),
 petals:(k,c)=>row(c.put,13,.05,.9,(k,s,i)=>{for(const q of[-1,0,1])k.leaf(0,-.03,0,.62*s,.17*s,i%2?c.C:c.B,{ry:q*.6,rx:-.75,cu:.4,cup:.35})}),
 key:(k,c)=>c.put(.36,P/2,{},k=>{k.cyl(0,-.1,0,.09,.09,.55,'#cfd6de',{});k.at(0,.75,0,{},q=>{for(const s of[-1,1])q.tor(s*.3,0,0,.2,.075,'#ffd23f',{n:18,g:1});q.box(0,-.14,0,.3,.26,.14,'#ffd23f',{g:1})})})||row(c.put,8,.55,.94,(k,s,i)=>k.sph(0,0,0,.12*s,['#ff5a4e','#3fa7f5','#ffc93c','#5ecb6b'][i%4],{g:1})),
 sail:(k,c)=>row(c.put,20,.06,.86,(k,s,i)=>k.slab(0,0,0,[[-.17,-.05],[.17,-.05],[.36,.85*s],[-.0,.95*s]],.045,i%2?c.C:c.W,{ry:-P/2,bv:.015})),
 patches:(k,c)=>row(c.put,9,.1,.85,(k,s,i)=>k.cyl(0,-.02,0,.17*s,.14*s,.07,[c.C,c.W,c.G][i%3],{n:12})),
 gumdrops:(k,c)=>row(c.put,14,.06,.92,(k,s,i)=>k.lathe(0,-.05,0,[[.2*s,0],[.21*s,.08],[.1*s,.36*s],[0,.4*s]],['#ff4a5e','#ffd23f','#5ecb6b','#3fa7f5','#b678f0'][i%5],{n:12,g:.8,e:.15})),
 mane:(k,c)=>{for(let i=0;i<46;i++){const u=.0+.42*Math.pow(i/46,.9),a=P/2+(((i*7)%9)/8-.5)*2.1;c.put(u,a,{},q=>q.leaf(0,-.05,-.05,.72*(1-u*.8),.15,i%3===0?c.C:i%3===1?c.A:c.B,{rx:-.55,cu:-.35,cup:.3,fl:.03,n:4}))}row(c.put,8,.5,.92,(k,s)=>k.leaf(0,-.04,0,.55*s,.14*s,c.C,{rx:-.5,cu:-.3,fl:.03}))},
 pleats:(k,c)=>row(c.put,15,.05,.92,(k,s,i)=>k.slab(0,-.04,0,[[-.16,0],[.16,0],[.1,.62*s]],.05,i%2?c.C:c.G,{ry:-P/2,bv:0})),
 rings:(k,c)=>{for(let i=0;i<9;i++){const u=.1+i*.095,r=c.S(u,0)[2];c.put(u,P/2,{},q=>q.tor(0,-r*1.04,0,r*1.12,.03,i%2?c.C:c.B,{e:1,n:26,m:6}))}},
 plates:(k,c)=>row(c.put,13,.05,.9,(k,s,i)=>{for(const q of[-1,1])k.slab(q*.1,-.06,0,[[-.24*s,0],[.24*s,0],[.2*s,.42*s],[0,.68*s],[-.2*s,.42*s]],.09,[c.C,'#fff1cf'],{ry:-P/2,rz:0,rx:q*.0,bv:.03})}),
 shards:(k,c)=>row(c.put,14,.05,.92,(k,s,i)=>{for(const q of[-1,0,1])if(q===0||i%2)k.lathe(q*.12,-.06,0,[[.08*s,0],[.09*s,.4*s],[0,.62*s]],['#bfefff',c.C],{rx:.45,rz:-q*.55,n:6,g:1.4,e:.2})}),
 glowcaps:(k,c)=>row(c.put,12,.06,.9,(k,s,i)=>{const x=(i%2-.5)*.24;k.cyl(x,-.04,0,.035,.03,.3*s,'#d9fff4',{n:7,e:.3});k.lathe(x,.22*s,0,[[.05,.04],[.18*s,0],[.12*s,.12*s],[0,.15*s]],i%3?c.G:c.C,{e:.9,n:12})}),
 puffs:(k,c)=>row(c.put,15,.02,.94,(k,s,i)=>{k.sph(0,.05*s,0,.25*s,W,{e:.12});k.sph((i%2-.5)*.3*s,0,.05,.18*s,c.W,{e:.12})}),
 waves:(k,c)=>row(c.put,13,.06,.9,(k,s,i)=>k.leaf(0,-.05,-.1,.85*s,.13,[c.C,c.W],{rx:-1.15,cu:-1.2,cup:.1,fl:.03,sh:t=>1-t*.7})),
 idol:(k,c)=>row(c.put,8,.08,.86,(k,s,i)=>{k.box(0,-.08,0,.36*s,.34*s,.32*s,'#b9b59a',{r:.05});k.box(0,.2*s,0,.2*s,.16*s,.2*s,i%2?'#ffd23f':c.C,{r:.03,g:1});k.leaf(0,.1,0,.6*s,.15,['#3f9f4a',c.W],{rx:-.5,cu:-.3,fl:.03})}),
 moons:(k,c)=>{for(let i=0;i<7;i++){const u=.12+i*.115,r=c.S(u,0)[2];c.put(u,P/2,{},q=>q.turn(0,-r,0,(1+i*.17)*(i%2?1:-1),w=>w.sph(r+.42,-r,0,.13+.05*(i%3),['#ffd9b0','#e0dcec','#7fe9ff','#ffb8d0'][i%4],{e:.3})))}},
 crest:(k,c)=>row(c.put,16,.02,.94,(k,s,i)=>k.leaf(0,-.04,0,.9*s,.10,[c.C,c.G],{rx:-.8,cu:-.5,e:.6,fl:.05})),
 doors:(k,c)=>row(c.put,8,.08,.88,(k,s,i)=>{k.box(0,-.06,0,.34*s,.62*s,.08,['#ff6b8a','#3fa7f5','#ffd23f','#8f6fe0'][i%4],{r:.02});k.box(0,-.06,.03,.26*s,.54*s,.06,W,{r:.01});k.sph(.1*s,.24*s,-.06,.03,'#ffd23f',{})})};
// a second skin of real shapes laid along the body
const cover=(c,n,u0,u1,f)=>{for(let i=0;i<n;i++){const r=Math.floor(i/9),q=i%9,u=u0+(u1-u0)*(r+.5*(q%2))/(Math.ceil(n/9)),a=-P/2+.55+(q+.5)/9*(2*P-1.1);c.put(u,a,{},k=>f(k,i,1-u*.62))}};
const COAT={
 1:(k,c)=>cover(c,198,.03,.95,(k,i,s)=>k.leaf(0,-.03,-.05,.62*s,.13*s,i%7===0?c.C:i%3?c.A:c.B,{rx:-.13-.06*(i%3),cu:-.12,cup:.35,n:3,fl:.012})),
 3:(k,c)=>cover(c,171,.03,.95,(k,i,s)=>k.leaf(0,-.03,-.05,.56*s,.19*s,[c.A,i%5===0?c.C:i%2?c.W:c.A],{rx:-.10,cu:-.05,cup:.2,n:3,sh:t=>t>.75?Math.sqrt(Math.max(0,(1-t)/.25))*.9:.5+t*.5})),
 11:(k,c)=>cover(c,135,.03,.95,(k,i,s)=>k.leaf(0,-.03,-.05,.68*s,.21*s,[['#4fae3e','#6cc24a','#3f9e4a'][i%3],'#b4ea5e'],{rx:-.16,cu:.15,cup:.4,n:3,fl:.012})),
 10:(k,c)=>cover(c,90,.08,.9,(k,i,s)=>k.lathe(0,-.05,0,[[.10*s,0],[.11*s,.16*s],[0,.3*s]],[c.A,c.B],{rx:1.05,n:5,g:1.2,e:.1})),
 14:(k,c)=>cover(c,81,.02,.92,(k,i,s)=>k.sph(0,-.08*s,0,(.2+.05*(i%3))*s,i%4?c.A:c.B,{w:9,h:6,e:.1})),
 13:(k,c)=>cover(c,108,.04,.93,(k,i,s)=>k.box(0,-.05,0,.24*s,.12,.25*s,i%6===0?c.C:i%2?c.A:c.W,{r:.03}))};
function WING(k,kind,c){const{sp,ch}=c,cu=k.cu,mem=(lead,len,col2,o={})=>{const n=o.n||22,m=o.m||5,Pp=[],Nn=[],I=[];for(let i=0;i<=n;i++){const s=i/n;for(let j=0;j<=m;j++){const t=j/m;Pp.push((o.x0||0)+s*sp*(o.sx||1),.05-.16*Math.sin(t*P)*(1-s*.5)*(o.cam??1),lead(s)+len(s)*t);Nn.push(0,1,0)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}k.add(k.M,Pp,Nn,I,col2,{t:1,fl:o.fl},0,1)},
   arm=(lead,r,q,o={})=>k.tube([0,.2,.42,.7,.96].map(s=>[s*sp,.06,lead(s)]),t=>r*(1-t*.65),q,{m:8,sm:4,...o});
  const L=s=>-.35-Math.sin(Math.min(1,s*1.9)*P/2)*.55+Math.pow(s,2.2)*1.5;
  const sc=(n,d)=>s=>{const t=(s*n)%1;return 1-d*Math.sin(t*P)};
  if(kind===0||kind===13||kind===11||kind===7){const S=sc(4,.26);mem(L,s=>(ch*1.35*(1-s*.62)*S(s)+.12)*(1-Math.pow(s,9)),c.W,{n:28});arm(L,.13,c.A);for(let i=1;i<4;i++){const s=i/4,x=s*sp,z=L(s)+(ch*1.35*(1-s*.62)+.12);k.tube([[.42*sp*Math.min(1,s*1.6),.05,L(.42)],[lerp(.42*sp,x,.6),-.08,lerp(L(.42),z,.55)],[x,.03,z]],t=>.06*(1-t*.6),c.A,{m:6})}k.cone(.42*sp,.06,L(.42)-.05,.07,.34,'#fff1cf',{rx:-P/2,b:0,n:7})}
  else if(kind===1){arm(L,.14,c.A);const rows=[[12,1.0,1.9,.27,.06,c.W,c.C],[12,.96,1.25,.24,.10,c.A,c.W],[13,.9,.72,.2,.14,c.B,c.A]];rows.forEach(([n,e,l,w,y,a,b],r)=>{for(let i=0;i<n;i++){const s=(i+.5)/n*e,x=s*sp,fan=Math.pow(s,1.7)*1.15;k.leaf(x,y,L(s)+.02,l*ch*.62*(r?1:lerp(.72,1.15,Math.sin(s*P*.85))),w*1.35*sp/4.1,[a,i%4===3?c.C:b],{ry:fan,cup:.18,cu:.06,n:4,fl:.012,sh:t=>t>.8?Math.sqrt(Math.max(0,(1-t)/.2)):.62+t*.45})}})}
  else if(kind===2){mem(s=>-.95*Math.sin(Math.pow(s,.8)*P)*1.0+s*.6-.05,s=>2.2*Math.sin(Math.pow(s,.8)*P)*(1+.05*Math.sin(s*60))+.02,c.W,{n:36});k.tube([0,.3,.6,.95].map(s=>[s*sp,.07,s*.6+.1]),t=>.10*(1-t*.8),c.A,{})}
  else if(kind===3){mem(s=>-.55-1.25*Math.sin(Math.min(1,s*1.15)*P*.6)*s+s*.1,s=>1.5+.65*Math.sin(s*P)+(s>.8?-Math.pow((s-.8)/.2,2)*2.1:0),c.W,{n:26});mem(s=>.75+s*.2,s=>(1.55*Math.sin(Math.min(1,s*1.02+.12)*P*.94))+.05,c.C,{n:18,sx:.68,cam:.5});arm(s=>-.55-1.25*Math.sin(Math.min(1,s*1.15)*P*.6)*s+s*.1,.10,c.A)}
  else if(kind===4){mem(s=>-.5+s*1.35,s=>(1.9-s*1.5)*(1-Math.pow(s,14)),c.W,{n:12,m:2,cam:0});mem(s=>-.52+s*1.33,s=>.5*(1-s)+.04,c.C,{n:12,m:1,cam:-.5});}
  else if(kind===5){mem(s=>-.9*Math.cos(s*P/2)+s*s*1.4-.0,s=>(2.7*Math.pow(1-s,.75)+.05)*(1-Math.pow(s,12)),c.W,{n:26,fl:.01});arm(s=>-.9*Math.cos(s*P/2)+s*s*1.4,.12,c.A)}
  else if(kind===6){arm(L,.13,c.A);for(let i=0;i<9;i++){const s=(i+.4)/9,l=1.9*(1-.35*Math.abs(s-.5));k.at(s*sp,.05,L(s),{ry:Math.pow(s,1.6)*1.1},q=>q.lathe(0,0,0,[[.12,0],[.24*sp/4.1,l*.62],[0,l]],i%3===1?c.C:c.W,{rx:P/2,n:5,g:1.6,e:.15}))}}
  else if(kind===8){arm(L,.13,'#c98a55');for(let i=0;i<8;i++){const s=(i+.5)/8,l=1.75*(1-.45*s);k.at(s*sp,.05,L(s),{ry:Math.pow(s,1.7)*.7},q=>{q.box(0,-.05,l/2,.42*sp/4.1,.1,l,['#ff5a4e','#ffc93c','#3fa7f5','#5ecb6b'][i%4],{r:.05});q.cyl(0,.04,.14,.07,.07,.05,W,{n:9})})}}
  else if(kind===9){mem(s=>-.6-.5*Math.sin(s*P)+s*s*1.1,s=>(2.0*(1-s*.45)*(1+.10*Math.sin(s*44))+.1)*(1-Math.pow(s,14)),c.W,{n:46,fl:.012});arm(s=>-.6-.5*Math.sin(s*P)+s*s*1.1,.12,c.C)}
  else if(kind===10){arm(L,.12,'#5a8a3f');for(let i=0;i<7;i++){const s=.12+i*.135;k.leaf(s*sp,.06,L(s),2.2-.7*s,.42*sp/4.1,[['#2f8f4a','#4fae4a'][i%2],i%3===1?c.C:'#a5e06a'],{ry:Math.pow(s,1.4)*1.15,cup:.25,cu:.1,n:6,fl:.012,sh:t=>Math.sin(Math.pow(t,.65)*P)*(1-.16*(Math.sin(t*34)>0?1:0))+.03})}}
  else if(kind===14){for(const[zo,l,w,ry]of[[-.35,1.0,.62,-.10],[.35,.82,.50,.42],[.75,.55,.36,.85]])k.leaf(.02*sp,.02,zo,sp*1.02*l,w*ch*.62,c.W,{ry:P/2-ry,n:12,cup:.08,fl:.012,t:1,sh:t=>Math.sin(Math.pow(t,1.35)*P)*.92+.05});for(const zo of[-.35,.35])k.tube([[0,.05,zo],[.45*sp,.08,zo-.12+zo*.5],[.97*sp,.05,zo*2.0-.05]],t=>.05*(1-t*.8),c.C,{m:6,sm:4})}
  else if(kind===15){for(let i=0;i<7;i++){const a=(i-3)*.24,l=sp*(1-.09*Math.abs(i-2)),pts=[];for(let j=0;j<7;j++){const t=j/6;pts.push([t*l*Math.cos(a),.10*Math.sin(j*1.9+i)+.25*Math.sin(t*P),-.2+t*l*Math.sin(a)*.95+.22*ch*Math.sin(j*1.3+i*2)*t])}k.tube(pts,t=>.20*(1-t*.90),[c.A,c.C],{sm:4,m:8,t:1,fl:.03,pat:(x,y,z,q)=>q});for(let j=2;j<6;j++)k.sph(pts[j][0],pts[j][1]-.12*(1-j/7),pts[j][2],.075*(1-j/9),c.B,{w:6,h:4})}}
  else if(kind===16){for(let r=0;r<3;r++)for(let i=0;i<9-r;i++){const s=.20+(i+.5)/(9-r)*(.86-r*.13);k.leaf(s*sp,.05+.05*r,L(s)+.28+r*.50*ch*.6,(1.0-.18*r)*ch*.62,.17*sp/4.1,[[c.W,c.C,c.A][r],i%2?W:c.G],{ry:.12+Math.pow(s,1.6)*1.0,cup:.25,cu:.08,n:4,fl:.02,e:.18,sh:t=>t<.12?t*8:Math.pow(1-t,.45)})}for(let i=0;i<5;i++)k.sph((.16+.18*i)*sp,.08,L(.16+.18*i),.09,c.G,{e:1,w:8,h:6})}
  else if(kind===17||kind===18){const S=sc(5,.20);mem(L,s=>(ch*1.45*(1-s*.58)*S(s)+.12)*(1-Math.pow(s,9)),c.W,{n:32});arm(L,.14,kind===17?'#2a2036':c.A);for(let i=1;i<5;i++){const s=i/5,x=s*sp,z=L(s)+(ch*1.45*(1-s*.58)+.12);k.tube([[.40*sp*Math.min(1,s*1.6),.05,L(.40)],[x,.03,z]],t=>.05*(1-t*.6),kind===17?'#2a2036':c.G,{m:6,e:kind===17?0:.8})}}
  else if(kind===19){for(let i=0;i<11;i++){const s=.10+.088*i,f=Math.pow(s,1.5)*1.25;k.at(s*sp,.05+.03*(i%2),L(s),{ry:f},q=>{q.slab(0,0,ch*.52*(1.15-s*.35),[[-.16*sp/4.1,-ch*.55*(1.15-s*.35)],[.16*sp/4.1,-ch*.55*(1.15-s*.35)],[.24*sp/4.1,ch*.35],[0,ch*.62],[-.24*sp/4.1,ch*.35]],.07,[i%2?c.W:c.C,c.G],{rx:P/2,g:1.2,bv:.02})})}arm(L,.15,c.C)}
  else if(kind===20){for(let i=0;i<15;i++){const s=.16+i*.066;k.leaf(s*sp*1.02,-.05,L(Math.min(1,s))+.35,(2.3+1.5*Math.sin(s*2.2))*ch*.62,.22*sp/4.1,[i%2?c.W:c.C,'#ffffff'],{ry:.10+Math.pow(s,1.5)*.95,cup:.1,cu:.10,n:4,e:1,fl:.03,sh:t=>Math.pow(1-t,.55)*(t<.08?t*12:1)})}}
  else if(kind===12){arm(L,.11,c.B);for(let i=0;i<11;i++){const s=(i+.5)/11;k.leaf(s*sp,.05,L(s),1.9-.75*s,.2*sp/4.1,['#ff4a5e','#ffa14d','#ffe14d','#5ecb6b','#4dc8ff','#b678f0'][i%6],{ry:Math.pow(s,1.7)*.8,cup:.12,n:3,g:1,sh:t=>.9+.1*t})}}}
// ---------- drawing
export const DVS=`in vec4 aC,aX,aU,aP;in vec3 aV;uniform float uG[8];uniform vec4 uAg;uniform vec4 uJ[${NN}],uQ[${NN}];uniform float uSz,uJaw,uRB;uniform vec4 uFl,uF2;uniform vec4 uHQ;
#ifndef SHADOW
out vec3 vP,vN,vV;out vec4 vC;out vec2 vK;flat out float vPt;flat out float vGp;out vec2 vG;
#endif
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 p=position,n=normal;float pt=aU.y;
 p=aP.xyz+(p-aP.xyz)*uG[int(aP.w+.5)];
 if(aX.z<0.&&pt<3.5)p+=vec3(sin(uT*7.+p.z*4.+aU.x),cos(uT*6.+p.x*5.+aU.x*1.3),0.)*-aX.z*(1.+uF2.x*2.5)*2.*clamp(length(p.xy)*1.2+p.z*.4,0.,1.);
 if(pt>1.5&&pt<2.5){float a=uJaw;vec3 q=p-vec3(0.,-.05,-.35);q.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.yz;p=q+vec3(0.,-.05,-.35);}
 if(pt<2.5&&pt>.5&&aU.x<.5){float z0=-.12-.5*uAg.y;if(p.z<z0)p.z=z0+(p.z-z0)*uG[7];p=vec3(0.,.12,-.12)+(p-vec3(0.,.12,-.12))*uAg.x;p=qr(uHQ,p);n=qr(uHQ,n);}
 if(pt>2.5&&pt<3.5){float a=uF2.y*(aU.z*aU.z>2.?1.15:.8)+sin(uT*2.+aU.z)*.06;float y=p.y;float c=cos(a),s=sin(a);p.yz=mat2(c,-s,s,c)*p.yz;n.yz=mat2(c,-s,s,c)*n.yz;}
 float al=aU.x;
 if(pt>3.5&&pt<4.5){float sp=uF2.w;float side=aU.z>.5?-1.:1.;float s=p.x/sp;p.x*=uAg.z;p.z*=uAg.w;sp*=uAg.z;float x=p.x;
   float fd=uFl.z;float a1=uFl.x+uF2.z*side,a2=uFl.y+uF2.z*side*1.3;float xi=min(x,.42*sp),xo=max(x-.42*sp,0.);float th=mix(a1,a2,smoothstep(.25,.6,s));
   float sw1=fd*.55,sw2=fd*1.75;float z=p.z;float X=xi*cos(a1)*cos(sw1)+xo*cos(a2)*cos(sw2)+z*sin(mix(sw1,sw2,smoothstep(.2,.7,s)))*-.35;float Y=xi*sin(a1)+xo*sin(a2)*cos(sw2*.5);float Z=xi*sin(sw1)+xo*sin(sw2)+z*mix(1.,.62,fd);
   float tr=clamp(z*.6,0.,1.4);Y-=tr*uFl.w*(.25+s*.9);Y+=p.y*cos(th);X-=p.y*sin(th);Y+=sin(uT*9.+x*2.2+z*3.)*tr*.035*(.4+uF2.x*2.);
   p=vec3(X*side+side*.30*uRB,Y+.22*uRB,Z);vec3 nn=vec3(-sin(th)*side,cos(th),0.);n=normalize(mix(nn,vec3(n.x*side,n.y,n.z),step(n.y,.985)*.65));n.z+=uFl.w*.25;}
 float i=clamp(floor(al),0.,${NN-2}.);float f=al-i;int I=int(i);f=clamp(f,0.,1.);vec4 a=uJ[I],b=uJ[I+1],qa=uQ[I],qb=uQ[I+1];if(dot(qa,qb)<0.)qb=-qb;vec4 q=normalize(mix(qa,qb,f));vec3 c=mix(a.xyz,b.xyz,f);float w=mix(a.w,b.w,f);
 if(pt>3.5&&pt<4.5)w=1.;vec3 P=c+qr(q,p*uSz*vec3(w,w,1.));n=qr(q,n);
#ifdef SHADOW
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
#else
 vP=P;vN=n;vV=aV;vC=aC;vK=vec2(aX.x,max(aX.z,0.));vPt=pt;vGp=aP.w;vG=vec2(al/${NN-1}.+ (pt>3.5&&pt<4.5?aV.x*.35:0.),aU.w);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
#endif
}`;
const DFS=`in vec3 vP,vN,vV;in vec4 vC;in vec2 vK;flat in float vPt;flat in float vGp;in vec2 vG;uniform vec3 b0,b1,b2,b3,b4,uMp[60],uGc;uniform int uMs[12],uMn;uniform float uMk,uGm;uniform int uSk,uWi;uniform float uWp,uWd,uGo,uGw,uFlash,uFac,uRk;uniform vec3 uFlC;uniform vec4 uLv;uniform float uBh;uniform vec4 uF2;
vec3 hueR(vec3 c,float a){vec3 k=vec3(.57735);float s=sin(a),o=cos(a);return c*o+cross(k,c)*s+k*dot(k,c)*(1.-o);}
vec2 vor(vec2 s){vec2 i=floor(s),f=fract(s);float d1=9.,d2=9.;for(int u=-1;u<2;u++)for(int v=-1;v<2;v++){vec2 o=vec2(u,v);float e=length(o+h22(i+o)-f);if(e<d1){d2=d1;d1=e;}else if(e<d2)d2=e;}return vec2(d1,d2-d1);}
float ln(float x,float w){float f=fwidth(x);return smoothstep(w+f,w-f*.2,abs(fract(x-.5)-.5));}
float st(float a,float x){float f=fwidth(x)+1e-4;return smoothstep(a-f,a+f,x);}
void main(){float kk=vG.x-uWp;if(uWd>.5?kk>0.:kk<=0.)discard;vec3 n=normalize(uFac>.5&&vPt<.5?cross(dFdx(vP),dFdy(vP)):vN);if(!gl_FrontFacing&&uFac<.5)n=-n;if(uFac>.5&&vPt<.5&&dot(n,vN)<0.)n=-n;vec3 p0=b0,p1=b1,p2=b2,p3=b3,p4=b4;int sk=uSk;float band=0.,bedge=0.;if(uMn>0&&vGp<4.5){bool wg=vPt>3.5;float ne=max(5.,float(uMn)-1.+uMk),wd=(wg?.40:.46)/ne,x=wg?(1.-vV.x+.02*sin(vV.y*9.)):(.985-vG.x+.010*sin(vV.y*4.+vG.x*30.));if(wg?vV.x>.05:vG.x>.02){float i=floor(x/wd),f=x/wd-i;int n=int(i);if(x>=0.&&(n<uMn-1||(n==uMn-1&&f<uMk))){band=1.;sk=uMs[n];p0=uMp[n*5];p1=uMp[n*5+1];p2=uMp[n*5+2];p3=uMp[n*5+3];p4=uMp[n*5+4];float hi=n==uMn-1?uMk:1.;float w=fwidth(f);bedge=max(smoothstep(.07+w,.07-w,f)*step(.5,i),smoothstep(hi-.07-w,hi-.07+w,f)*step(float(uMn-1)-.5,i));}}}vec3 c=vC.rgb;float em=vK.x,g=vK.y;float dist=length(vP-uCam);
 if(vC.a>.5&&vPt<3.5){vec2 q=vec2(vV.x,(vV.y)*max(vV.z,.12));float ang=vV.y;float bl=st(-.98,-ang);float hd=step(.5,vPt);c=p0;vec3 d=p0*.74,l=mix(p0,vec3(1.),.35);int k=sk;
  if(k==0){c=mix(p0,p1,st(2.75,ang)*.35);}
  else if(k==1){vec2 s=vec2(q.x*2.6,ang*5.5);float r=floor(s.x);float t=h21(vec2(r,floor(s.y+r*.5)));float w=abs(fract(s.y+r*.5)-.5);c=mix(c,t<.25?d:t>.8?l:c,st(-.10-.2*fract(s.x),-w)*.7);}
  else if(k==2||k==12){float sc=k==2?3.4:4.2;vec2 s=vec2(q.x*sc,ang*2.6);float r=floor(s.x);vec2 f=vec2(fract(s.x),fract(s.y+mod(r,2.)*.5)-.5);float e=length(vec2(f.x-.05,f.y*1.35));float a=st(.62,e);float r2=r+1.;c=mix(l,p0,smoothstep(.1,.6,e));c=mix(c,d,a);if(k==12)c=mix(c,p3,.5*st(.5,vn(q*1.4)));else c=mix(c,p2,st(2.4,ang)*.55*(1.-a));}
  else if(k==3){c=mix(p0,p3,st(.5,vn(q*3.)));}
  else if(k==4){float s=fract(q.x*1.1+ang*.32);c=mix(p0,p1,st(.5,s));c=mix(c,p2,st(.42,s)*st(-.5,-s));g=.8;}
  else if(k==5){vec2 s=vec2(q.x*1.5,ang*1.3);vec2 i=floor(s),f=fract(s);float h=h21(i+2.);c=h<.3?p0:h<.55?p2:h<.8?p3:mix(p1,p0,.3);float o=step(.5,h21(i+9.));c=mix(c,mix(c,vec3(1.),.45),o*st(.5,abs(fract(f.x*4.)-.5)*2.)*.6);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float dsh=step(.45,fract((min(f.x,1.-f.x)<min(f.y,1.-f.y)?f.y:f.x)*7.));c=mix(c,vec3(1.,.97,.9),st(-.055,-abs(e-.09)+.0-.035)*dsh);}
  else if(k==6){vec2 s=vec2(q.x*2.2,ang*1.9);vec2 i=floor(s),f=fract(s)-.5;float h=h21(i+4.);float a=h<.5?abs(f.y):abs(f.x);if(h>.8)a=min(abs(f.x)+step(0.,f.y)*9.,abs(f.y)+step(0.,f.x)*9.);float w=st(-.07,-a);float nd=st(-.16,-length(f))*step(.7,h21(i+7.));float pu=.5+.5*sin(q.x*2.-uT*6.);vec3 nc=mix(p1,p2,step(.5,h21(i+3.)));c=mix(p0,nc,max(w,nd));em=max(em,max(w*(.45+.55*pu),nd));}
  else if(k==7){float s=q.x*1.7;float f=abs(fract(s+.12*ang)-.5)*2.;c=mix(p0,p1,.18*st(.5,f));c=mix(c,p2,ln(s*1.0,.02)*.6);}
  else if(k==8){float s=q.x*.95;float i=floor(s),f=fract(s);float h=fract(i*.381966);c=h<.25?p2:h<.5?p3:h<.75?p0:p4;c=mix(c,vec3(.99,.96,.9),st(.88,f));c*=.95+.07*vn(vec2(q.x*2.,ang*14.));}
  else if(k==9){vec2 s=vec2(q.x*3.4,ang*3.);vec2 i=floor(s);vec2 h=h22(i+3.);float r=length(fract(s)-.5-(h-.5)*.6);float a=st(-.05-.12*h.x*h.x,-r)*step(.3,h.y);float nb=vn(q*1.6+vec2(uT*.1,0.));c=mix(p0,p3,st(.52,nb)*.7);c=mix(c,p2,a);em=max(em,a*(.7+.3*sin(uT*4.+h.x*30.)));}
  else if(k==10){vec2 s=vec2(q.x*2.,ang*1.7);vec2 i=floor(s),f=fract(s);float t=step(f.x+f.y,1.);float h=h21(i+t*7.);c=mix(mix(p0,vec3(1.),.45),mix(p0,p2,.35),h);g=1.3;}
  else if(k==11){c=mix(p0,p3,st(.5,vn(q*2.5)));}
  else if(k==13){vec2 s=vec2(q.x*2.4,ang*1.9);s.y+=.5*mod(floor(s.x),2.);vec2 f=abs(fract(s)-.5);float h=h21(floor(s));c=mix(p0,p3,h*.6);c=mix(c,p0*.45,st(.42,max(f.x,f.y)));}
  else if(k==14){c=mix(p0,p3,st(.55,vn(q*1.8+vec2(uT*.2,0.)))*.6);}
  else if(k==15){float s=sin(q.x*3.+sin(ang*2.)*1.2);vec2 z=vec2(q.x*1.6,ang*1.6);float ch=mod(floor(z.x)+floor(z.y),2.);c=mix(p0,ch>.5?p1:p2,st(.15,s));c=mix(c,p3,st(.75,s));}
  else if(k==16){float s=vn(vec2(q.x*2.2-uT*.5,ang*1.2))*2.+q.x*.8;float f=fract(s);c=mix(p0,p2,st(.4,f));c=mix(c,p4,st(.74,f));em=max(em,.25+.6*st(.74,f));}
  else if(k==17){vec2 s=vec2(q.x*1.8,ang*1.5);vec2 i=floor(s),f=fract(s);float d1=9.,d2=9.;for(int u=-1;u<2;u++)for(int v=-1;v<2;v++){vec2 o=vec2(u,v);float e=length(o+h22(i+o)-f);if(e<d1){d2=d1;d1=e;}else if(e<d2)d2=e;}float a=st(-.09,-(d2-d1));c=mix(p0,p4,a);em=max(em,a*(.6+.4*sin(uT*2.5-q.x*1.4)));}
  else if(k==18){float w=vn(q*1.6+vec2(uT*.7,uT*.2)),w2=vn(q*3.1-vec2(uT*.5,0.));float l=smoothstep(.07,.0,abs(w-w2));c=mix(mix(p0,uSkyT,.25),mix(p3,vec3(1.),.35),smoothstep(.3,.8,w));c+=l*.55;g=2.;em=max(em,.16+l*.3);}
  else if(k==19){vec3 v0=normalize(vP-uCam),rf=refract(v0,n,.80);float y=clamp(rf.y*1.4+.35,0.,1.);c=mix(uSkyH,uSkyT,y);float ca=st(.72,fract(q.x*.9+ang*.3+dot(rf,vec3(2.)))) ;c=mix(c,p0,.28)+ca*.22;c=mix(c,p2,st(.90,fract(q.x*.45)));g=2.4;em=max(em,.42);}
  else if(k==20){float w=vn(q*1.3-vec2(uT*.5,0.))*.6+vn(q*3.2-vec2(uT*.9,uT*.2))*.4;float rim=1.-abs(dot(n,normalize(uCam-vP)));if(rim>.52+.55*w)discard;c=mix(p0,p1,smoothstep(.35,.7,w));c=mix(c,p4,smoothstep(.70,.80,w));em=max(em,.28);}
  else if(k==21){vec2 vv=vor(q*vec2(1.5,1.3));float gy=dot(p0,vec3(.33));c=mix(vec3(gy*.6+.25),p0,.22)*(.86+.24*vn(q*9.));c=mix(c,vec3(.12,.10,.13),st(-.05,-vv.y));c=mix(c,mix(p3,vec3(.35,.62,.25),.6),st(.56,vn(q*2.2))*st(1.3,ang));}
  else if(k==22){vec2 sc=gl_FragCoord.xy/52.;vec2 i=floor(sc);vec2 h=h22(i);float r=length(fract(sc)-.5-(h-.5)*.7);float nb=vn(sc*.42+vec2(uT*.05,0.)),nb2=vn(sc*.8+9.);c=mix(vec3(.03,.02,.10),p0*.35,.4);c=mix(c,p2,smoothstep(.45,.85,nb)*.75);c=mix(c,p4,smoothstep(.62,.9,nb2)*.6);c+=smoothstep(.05+.05*h.x,.0,r)*step(.35,h.y)*(1.1+.5*sin(uT*3.+h.x*40.));em=max(em,.85);}
  else if(k==23){vec2 s=vec2(q.x*1.5,ang*1.25);vec2 i=floor(s),f=fract(s)-.5;float h=h21(i+3.);float a=atan(f.y,f.x)+uT*(h>.5?1.2:-1.2)*(1.+uLv.z);float r=length(f);float gr=.36+.05*sign(sin(a*8.));c=mix(vec3(.80,.56,.24),vec3(.95,.78,.42),h);c=mix(c*.55,c,st(-gr,-r));c=mix(c,vec3(.30,.20,.12),st(-.12,-r));c=mix(c,p2,st(-.05,-r));c=mix(c,vec3(.25,.16,.1),st(.47,max(abs(f.x),abs(f.y))));g=1.9;}
  else if(k==24){float v1=dot(n,normalize(uCam-vP));vec3 ir=.55+.45*cos(6.283*(v1*1.3+q.x*.10+vec3(0.,.33,.67)));c=mix(mix(p0,vec3(1.),.45),ir,.46);g=2.2;em=max(em,.10);}
  else if(k==25){vec2 vv=vor(q*vec2(1.6,1.3)+vec2(0.,.0));float a=st(-.10,-vv.y),pu=.6+.4*sin(uT*2.-q.x*1.6);c=mix(vec3(.13,.09,.11),vec3(.24,.17,.18),vn(q*7.));vec3 ho=mix(vec3(1.,.30,.06),mix(p4,vec3(1.,.85,.3),.5),pu);c=mix(c,ho,a);em=max(em,a*(.7+.3*pu+uBh));}
  else if(k==26){float br=vn(vec2(q.x*1.1,ang*7.))*.55+vn(q*vec2(2.2,3.))*.45;float t1=.5+.18*sin(q.x*.9);c=mix(vec3(.97,.95,.90),vec3(.08,.07,.11),st(t1,br));c=mix(c,p2,st(.80,vn(q*.9+4.))*.9);}
  else if(k==27){float s=sin(q.x*3.4+(vn(q*1.1)-.5)*7.+abs(ang-3.14)*1.2);c=mix(p0,p2*.35,st(.30-.25*ang/3.14,s));}
  else if(k==28){vec2 vv=vor(q*vec2(1.5,1.2));c=mix(mix(p1,p0,.25),mix(p2,p0*.6,.35),st(.10,vv.y));}
  else if(k==29){vec2 vv=vor(q*vec2(2.1,1.7));float a=st(-.36,-vv.x),b2=st(-.20,-vv.x);c=mix(p0,p2*.35,a*step(.12,vn(q*5.)-.2));c=mix(c,mix(p0,p3,.6)*.85,b2);}
  else if(k==30){float a=vn(q*vec2(.62,.75)+3.),b2=vn(q*vec2(.8,.7)+20.);c=mix(vec3(.98,.96,.92),p2,st(.52,a));c=mix(c,mix(p0*.25,vec3(.08),.5),st(.68,b2));}
  else if(k==31){vec2 s=vec2(q.x*1.5,ang*1.6);s.y+=.5*mod(floor(s.x),2.);vec2 f=fract(s)-.5;float r=length(f*vec2(1.,1.1)),bk=1.;c=mix(p0,p3,st(-.42,-r));c=mix(c,p4,st(-.32,-r));c=mix(c,p2,st(-.23,-r));c=mix(c,vec3(.06,.05,.15),st(-.12,-r));em=max(em,.4*st(-.32,-r)*(1.-st(-.12,-r)));}
  else if(k==32){float u=clamp(vG.x*1.05,0.,1.);float d2=(h21(floor(q*vec2(9.,9.)))-.5)*.10;u=clamp(u+d2,0.,1.);c=u<.33?mix(p2,p0,st(.2,u)):u<.66?p0:mix(p3,p4,st(.84,u));}
  else if(k==33){float s=abs(vn(q*1.2+vn(q*2.6)*1.6)-.5);c=mix(p0,p1,.55*vn(q*.8));c=mix(c,p2,st(-.030,-s));c=mix(c,p4,st(-.012,-s));g=1.3;}
  else if(k==34){vec2 f=fract(vec2(q.x*1.5,ang*1.6));float a=step(.5,f.x),b2=step(.5,f.y);c=mix(p0,p2,.5*a);c=mix(c,p3,.5*b2);c=mix(c,vec3(1.),.8*(st(.94,f.x)+st(.94,f.y)));c*=.92+.08*step(.5,fract((q.x+ang)*9.));}
  else if(k==35){float z=abs(fract(ang*1.3)-.5)*1.1;float s=fract(q.x*1.25+z);c=s<.25?p2:s<.5?p0:s<.75?p3:p0;c=mix(c,p1,st(.94,s));}
  else if(k==36){vec2 s=q*vec2(1.9,1.65);s.x+=.5*mod(floor(s.y),2.);vec2 f=abs(fract(s)-.5);float e=max(f.x,f.y*.9+f.x*.35);float h=h21(floor(s));c=mix(p0,p3,h*.7);c=mix(c,p4,st(.43,e));em=max(em,st(.43,e)*.55+step(.86,h)*(.4+.4*sin(uT*2.+h*30.)));}
  else if(k==37){float y=vn(q*.8)*6.+vn(q*2.)*1.2;float s=fract(y);float i=floor(y);c=mix(p1,p0,clamp(i/6.,0.,1.));c=mix(c,p2,st(-.10,-abs(s-.5)+.0-.0)*.0+st(.90,s));}
  else if(k==38){float y=vn(vec2(q.x*.5-uT*.12,ang*1.1))*.6+vn(vec2(q.x*1.3-uT*.2,ang*2.))*.4;c=mix(p2,p3,smoothstep(.0,3.14,ang));c=mix(c,mix(p1,vec3(1.),.4),st(.52,y));c=mix(c,vec3(1.),st(.62,y)*.7);}
  else if(k==39){vec2 vv=vor(q*vec2(2.6,2.2));vec2 i=floor(q*vec2(2.6,2.2));float h=vn(q*3.+7.);c=h<.38?p0:h<.55?p2:h<.68?p3:p1;c=mix(c,vec3(1.,.80,.32),st(-.07,-vv.y));g=1.1;}
  if(vC.a>.5&&k!=5&&k!=8&&k!=9&&(k<18||k==27||k==28||k==29||k==31||k==35)){float y=q.x*2.6;vec3 bc=p1;bc=mix(bc,bc*.86,ln(y,.05)*(1.-hd));c=mix(c,bc,bl);if(bl>.5)em*=1.-bl*step(.5,float(k==17));}
 }
 if(vPt>3.5&&vC.a>.5){float s=vV.x,t=vV.y;vec3 b=c;int k=uWi;
  if(k==0){c=mix(b,b*.80,st(.55,fract(s*4.))*.0);c=mix(b,mix(b,p2,.75),st(.62,t+.10*sin(s*25.)));c=mix(c,b*.82,st(.5,vn(vec2(s*16.,t*3.)))*.35);}
  else if(k==2){float v=abs(fract((s*7.-abs(t-.45)*3.))-.5);c=mix(b,p1,st(-.05,-v)*.8);c=mix(c,mix(b,p2,.6),st(.33,abs(t-.45)));}
  else if(k==3){vec2 q=vec2((s-.66)*2.4,(t-.42)*1.6);float r=length(q);c=mix(b,p4,st(-.33,-r));c=mix(c,p0*.5,st(-.24,-r));c=mix(c,vec3(1.),st(-.11,-r));float e=st(.80,max(s,t*1.05));c=mix(c,p2*.7,e);vec2 dd=vec2(fract(s*11.)-.5,(max(s,t*1.05)-.9)*9.);c=mix(c,vec3(1.),e*st(-.26,-length(dd)));em=max(em,uGw*.4*st(-.33,-r));}
  else if(k==4){c=mix(b,b*.86,st(.5,fract(s*3.+t)));c=mix(c,p2,ln(t*5.,.03)*.6);}
  else if(k==5){c=mix(b,p1,st(.60,t+s*.15+.05*sin(s*20.))*.8);vec2 q=vec2(s*9.,t*6.);vec2 h=h22(floor(q));c=mix(c,p2,st(-.28*h.x,-length(fract(q)-.5))*step(.45,h.y));}
  else if(k==7){vec2 q=vec2(s*9.,t*5.);float a=max(ln(q.x,.05),ln(q.y,.05));c=mix(p0*.8,mix(p1,p2,s),a);em=max(em,a*(.7+.3*sin(uT*8.-s*12.)));}
  else if(k==9){float r=abs(fract(s*7.)-.5)*2.;c=mix(b,p2,st(.72,r)*.8);c=mix(c,p1,st(.70,t));c=mix(c,p4,ln(t*4.-uT*.4,.05)*.5);em=max(em,uGw*(.25+.5*st(.72,r)));}
  else if(k==11){vec2 q=vec2(s*6.,t*3.4);vec2 i=floor(q),f=fract(q);float h=h21(i+5.);c=h<.3?p0:h<.55?p2:h<.8?p3:p1;c=mix(c,mix(c,vec3(1.),.4),step(.5,h21(i+1.))*st(-.22,-length(f-.5)));float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));c=mix(c,vec3(1.,.97,.9),st(-.03,-abs(e-.09))*step(.45,fract((f.x+f.y)*6.)));}
  else if(k==14){vec2 q=vec2(s*15.,t*9.);vec2 vv=vor(q);vec3 v0=normalize(vP-uCam);c=mix(mix(uSkyH,uSkyT,clamp(v0.y+.4,0.,1.)),p3,.30);float v1=abs(dot(n,v0));c=mix(c,.55+.45*cos(6.283*(v1*1.4+s+vec3(0.,.33,.67))),.34);c=mix(c,p2*.45,st(-.05,-vv.y));em=max(em,.30);g=1.6;}
  else if(k==15){c=mix(b,p2,st(.6,s)*.6);c=mix(c,p1,st(-.16,-length(fract(vec2(s*13.,t*3.))-.5))*.7);}
  else if(k==17){vec2 q=vec2(s*9.,t*5.);vec2 vv=vor(q);float h=vn(floor(q)*3.7+5.);c=h<.35?p2:h<.5?p3:h<.65?p4:p0;c=mix(c*1.15,vec3(.08,.06,.12),st(-.075,-vv.y));em=max(em,.45*(1.-st(-.075,-vv.y)));g=1.2;}
  else if(k==18){vec2 sc=vec2(s*9.,t*5.);vec2 h=h22(floor(sc*2.4));float r=length(fract(sc*2.4)-.5-(h-.5)*.6);float nb=vn(sc*.7+vec2(uT*.08,0.));c=mix(vec3(.04,.03,.14),p2,smoothstep(.4,.85,nb)*.8);c=mix(c,p4,smoothstep(.6,.9,vn(sc*1.1+7.))*.6);c+=smoothstep(.10,.0,r)*step(.4,h.y);em=max(em,.8);}
  else if(k==13){vec2 q=vec2(s*22.,t*12.);vec2 h=h22(floor(q));float a=st(-.05-.18*h.x*h.x*h.x,-length(fract(q)-.5-(h-.5)*.5))*step(.35,h.y);float nb=vn(vec2(s*5.,t*4.+uT*.15));c=mix(b,p0*1.4+.03,st(.5,nb)*.6);c=mix(c,p4,a);c=mix(c,p2,st(.74,t)*.6);em=max(em,a*.9);}
 }
 if(uLv.x>.5&&vGp<4.5){float a=uLv.y;if(uLv.x<1.5)c=hueR(c,sin(uT*.16+uLv.z)*1.5*a);else if(uLv.x<2.5)c=mix(c,hueR(c,1.9),clamp(uF2.x*1.3,0.,1.)*a);else if(uLv.x<3.5){float w=pow(.5+.5*sin(vG.x*17.-uT*3.4),10.);c=mix(c,mix(c,p4,.8),w*a);em=max(em,w*.7*a);}}
 if(uBh>.01){float w=.5+.5*sin(vG.x*26.+uT*15.);float mk=uLv.x>3.5?1.:.35;c=mix(c,p4,uBh*w*.55*mk);em=max(em,uBh*w*mk*.9);}
 if(band>.5){float lu=dot(vC.rgb,vec3(.3,.6,.1));if(vC.a<.5||vPt>3.5)c=mix(c,(vPt>3.5?p3:p0)*(.45+.9*lu),vPt>3.5?.72:.6);c=mix(c,vec3(1.,.97,.9),bedge*.85);}
 if(vGp>4.5&&vGp<5.5){float lu=dot(c,vec3(.3,.6,.1));c=mix(c,uGc*(.30+1.0*lu),.34);em=max(em,uGm);}
 em=max(em,uGw*.12*vC.a);float sh=shadow(vP,n);vec3 o=lit(c,n,vP,mix(1.,sh,.75),clamp(em,0.,1.),max(g,uGo*vC.a));float f=1.-max(dot(n,normalize(uCam-vP)),0.);o+=mix(uSkyH,vec3(1.),.4)*(f*f*f*.42+.035+f*.10);o=mix(o,uFlC*1.2,uFlash*(.35+.65*f));o+=uFlC*smoothstep(.05,.0,abs(kk))*step(.001,uWp)*step(uWp,1.45)*1.2;o=mix(o,vec3(.05,.04,.10),uRk);O=outc(mix(o,haze(o,vP),.38),1.);}`;
function giftGeo(plan,fam,site){const[,fat,hd]=PLANS[plan].b,k=new Kit();k.no=1;const G=GIFT[fam].f,pv=[];SITES[site].p.forEach(([u,deg,sc],i)=>{let x,y,z=0,a=P/2-deg*P/180;if(u<0){x=Math.cos(a)*.42*hd;y=.12+(.10+Math.sin(a)*.50)*hd;z=-.12-.30*hd}else{const r=prof(u,fat);x=Math.cos(a)*r*.97;y=Math.sin(a)*r*(Math.sin(a)<0?.96:1.04)}k.cu={u:Math.max(0,u)*(NN-1),p:1,s:0,pv:[x,y,z]};k.at(x,y,z,{rz:a-P/2,s:sc*1.15},q=>G(q,i))});const m=k.done({air:1}),n=m.nv,aU=new Float32Array(n*4),aV=new Float32Array(n*3),aP=new Float32Array(n*4);for(let i=0;i<n;i++){const c=k.u[i];aU[i*4]=c.u;aU[i*4+1]=1;aP.set([...c.pv,5],i*4)}const g=new T.BufferGeometry(),s=m.g;g.setAttribute('position',new T.BufferAttribute(s.position[0],3));g.setAttribute('normal',new T.BufferAttribute(s.normal[0],3));g.setAttribute('aC',new T.BufferAttribute(s.aC[0],4));g.setAttribute('aX',new T.BufferAttribute(s.aX[0],4));g.setAttribute('aU',new T.BufferAttribute(aU,4));g.setAttribute('aV',new T.BufferAttribute(aV,3));g.setAttribute('aP',new T.BufferAttribute(aP,4));g.setIndex(new T.BufferAttribute(m.i,1));return g}
const M4=new T.Matrix4(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),qq=new T.Quaternion();
export class Dragon{
  constructor(view){this.view=view;this.pos=new T.Vector3();this.vel=new T.Vector3();this.q=new T.Quaternion();this.F=new T.Vector3(0,0,-1);this.R=new T.Vector3(1,0,0);this.Up=new T.Vector3(0,1,0);Object.assign(this,{yaw:0,pitch:0,roll:0,spin:0,size:1,ph:0,amp:.5,fold:0,flare:0,wrap:0,bank:0,lookY:0,lookP:0,jaw:0,leg:0,flash:0,wind:0,fv:0,fa:0,sq:0,sqv:0,fe2:0,fresh:true,wipe:9});
    this.j=[...Array(NN)].map(()=>new T.Vector4(0,0,0,1));this.qs=[...Array(NN)].map(()=>new T.Vector4(0,0,0,1));this.d=[...Array(NN)].map(()=>new T.Vector3(0,0,1));this.up=[...Array(NN)].map(()=>new T.Vector3(0,1,0));
    this.s={uJ:{value:this.j},uQ:{value:this.qs},uSz:{value:1},uJaw:{value:0},uFl:{value:new T.Vector4()},uF2:{value:new T.Vector4(0,0,0,4)},uHQ:{value:new T.Vector4(0,0,0,1)},uWp:{value:9},uFlash:{value:0},uFlC:{value:new T.Color('#fff')},uRk:{value:0},uG:{value:[1,1,1,1,1,1,1,1]},uAg:{value:new T.Vector4(1,1,1,1)},uMp:{value:[...Array(60)].map(()=>new T.Color())},uMs:{value:Array(12).fill(0)},uMn:{value:0},uMk:{value:1},uGc:{value:new T.Color('#fff')},uGm:{value:0},uBh:{value:0}};this.age=.5;this.ageT=.5;this.gifts=[];this.gcT=new T.Color('#fff');this.gmT=0;this.wn=Array(NN).fill(1);this.tips=[new T.Vector3(),new T.Vector3(),new T.Vector3()];this.parts=[]}
  look(plan,L,now){const s=sculpt(plan,L),u={...this.s,uRB:{value:1},uSk:{value:L.skin},uWi:{value:L.wing},uGo:{value:L.gloss||0},uGw:{value:L.glow||0},uFac:{value:L.facet?1:0},uWd:{value:1},uLv:{value:new T.Vector4({still:0,drift:1,speed:2,ripple:3,glowb:4}[L.g?.live]||0,(L.form||0)/6,(L.g?.sig[0]?.n||.3)*9,0)}};this.tone=L.pal.map(h=>new T.Color(h));this.tone.forEach((h,i)=>u['b'+i]={value:h});const m=new T.Mesh(s.g,mat(DVS,DFS,{side:T.DoubleSide,u})),h=new T.Mesh(s.g,smat(DVS,{side:T.DoubleSide,u}));m.frustumCulled=h.frustumCulled=false;const p={m,h,u,s};
    while(this.parts.length>1||(now&&this.parts.length))this.kill(this.parts.shift());if(this.parts.length)this.parts[0].u.uWd.value=0;this.parts.push(p);this.view.scene.add(m);this.view.shs.add(h);m.visible=h.visible=!this.hidden;this.sg=s.sg;this.sp0=s.sp;this.s.uF2.value.w=s.sp;this.s.uAg.value.y=s.hd;this.wipe=now?9:0;this.s.uFlC.value.set(L.pal[4]);this.L=L;this.plan=plan;this.hd=s.hd;this.shape(this.age)}
  // ---------- growing up. Every proportion slides from hatchling to elder, each kind towards its own adult build
  shape(a){this.age=a;{let i=0;while(i<5&&a>=AG[i+1])i++;this.fs=lerp(SCALE[i],SCALE[i+1],clamp((a-AG[i])/(AG[i+1]-AG[i])))}const A=PLANS[this.plan].ad,B=this.L?.bd||{len:1,fat:1,neck:1,tail:1,leg:1,span:1,head:1},big=lerp(1,1.22,a*a),e=a*a*(3-2*a),L=(x,y,p=1)=>lerp(x,y,Math.pow(a,p)),G=this.s.uG.value,v=this.s.uAg.value;v.x=L(1.62,A[8],.8)*lerp(1,B.head,.6)*lerp(1,1.12,a*a);v.z=L(.36,A[0]*1.42,1.05)*B.span*big;v.w=L(.58,A[1]*1.16)*lerp(1,B.span,.5)*big;G[1]=L(.22,A[7],1.1);G[2]=L(1.30,.70,.75);G[3]=L(.74,A[6])*B.leg;G[4]=L(.38,1.30);G[6]=L(.55,1.25);G[7]=L(.42,1.28);
    this.nk=L(.46,A[3]*1.22)*B.neck*big;this.tl=L(.38,A[2]*1.46,1.05)*B.tail*big;const w0=this.sp0*v.z*2;if(w0>25)v.z*=(25+(w0-25)*.3)/w0;this.nw=this.L?.wing===-1&&!(this.L.ex||[]).some(q=>q.t==='insw')?1:0;if(this.nw)v.z=Math.min(v.z,1.1);this.sp=this.sp0*v.z;this.span=this.sp*2;/* the body keeps pace with the wings */const ln=()=>this.sg*(7*this.nk+7*lerp(1,1.22,a)+11*this.tl),need=this.nw?this.sg*lerp(20,42,a):this.span*lerp(.42,.66,a*a);let l0=ln();if(l0<need){const f=Math.min(1.9,need/l0);this.tl*=f*1.08;this.nk*=lerp(1,f,.55);l0=ln()}this.len=l0;
    // chubby belly and stub tail first; deep chest and long lean tail later
    const b=[1.05,1.12,1.0,1.36,1.18,1.5,1.7],c=[.95,1.02,A[4],A[5],1.12,1.0,.9];for(let i=0;i<NN;i++){const u=i/(NN-1),k=[0,.16,.29,.42,.56,.76,1];let j=0;while(j<5&&u>k[j+1])j++;const t=clamp((u-k[j])/(k[j+1]-k[j])),s=t*t*(3-2*t);this.wn[i]=lerp(lerp(b[j],b[j+1],s),lerp(c[j],c[j+1],s),a)*lerp(1,B.fat,.8)*lerp(1,1.36,a*a)}}
  // gifts hang on their own small meshes, so a new one never disturbs the rest
  gift(fam,site,now){const g=giftGeo(this.plan,fam,site),u={...this.s,uRB:{value:1},uSk:{value:0},uWi:{value:0},uGo:{value:0},uGw:{value:0},uFac:{value:0},uWd:{value:1},uWp:{value:9},uG:{value:[1,1,1,1,1,0,1,1]}};for(let i=0;i<5;i++)u['b'+i]={value:new T.Color('#fff')};const m=new T.Mesh(g,mat(DVS,DFS,{side:T.DoubleSide,u})),h=new T.Mesh(g,smat(DVS,{side:T.DoubleSide,u}));m.frustumCulled=h.frustumCulled=false;const q={fam,site,m,h,u,s:now||0,v:0,to:now||.6};u.uG.value[5]=q.s;this.gifts.push(q);this.view.scene.add(m);this.view.shs.add(h);m.visible=h.visible=!this.hidden;return q}
  bare(){for(const g of this.gifts){this.view.scene.remove(g.m);this.view.shs.remove(g.h);g.m.geometry.dispose()}this.gifts=[]}
  // the marks: one band of every land, oldest at the tip of the tail and the tips of the wings
  marks(list,k){const s=this.s,l=list.slice(-12);s.uMn.value=l.length;s.uMk.value=k;l.forEach((d,i)=>{s.uMs.value[i]=d.skin;d.pal.forEach((h,j)=>s.uMp.value[i*5+j].set(h))})}
  kill(p){this.view.scene.remove(p.m);this.view.shs.remove(p.h);p.m.geometry.dispose()}
  show(v){this.hidden=!v;for(const p of[...this.parts,...this.gifts])p.m.visible=p.h.visible=v}
  axes(){this.F.set(0,0,-1).applyQuaternion(this.q);this.R.set(1,0,0).applyQuaternion(this.q);this.Up.set(0,1,0).applyQuaternion(this.q)}
  // radius of a ball around the whole animal, and its middle
  // how big it really is to the world around it
  get gt(){return{slither:[.5,.115,3.6,.50],swim:[2.6,.02,2.4,.4],dart:[.6,.035,9,.8],heavy:[1.5,0,1,1]}[this.L?.g?.gait]||[1,0,1,1]}
  get bs(){return this.size*lerp(1,this.fs||1,.7)}
  get R0(){return this.size*this.fs*Math.max(this.len*.5+.5+.5*this.s.uAg.value.x,this.span*.42)}
  update(dt){
    const S=this.size*this.fs,sg=this.sg*S,s=this.s;this.axes();if(this.wipe<1.6){this.wipe+=dt*1.5;if(this.wipe>=1.6)while(this.parts.length>1)this.kill(this.parts.shift())}s.uWp.value=this.wipe>=1.6?9:this.wipe;this.flash=Math.max(0,this.flash-dt*2.4);s.uFlash.value=Math.min(1.5,this.flash);
    this.sqv+=(-220*this.sq-15*this.sqv)*dt;this.sq=clamp(this.sq+this.sqv*dt,-.3,.35);s.uSz.value=S*(1+this.sq*.35);
    const da=this.ageT-this.age;if(Math.abs(da)>.0004)this.shape(this.age+da*(1-Math.exp(-dt*(this.quick?7:1.7))));else if(da)this.shape(this.ageT);for(const g of this.gifts){g.v+=((g.to-g.s)*70-g.v*9)*dt;g.s=Math.max(0,g.s+g.v*dt);g.u.uG.value[5]=g.s*lerp(.8,1.25,this.age)}s.uGc.value.lerp(this.gcT,1-Math.exp(-dt*.7));s.uGm.value=damp(s.uGm.value,this.gmT,.7,dt);const wn=this.wn,gN=sg*this.nk,gT=sg*this.tl;
    // body roll for tricks is separate so the spine twists into it
    qq.setFromAxisAngle(v1.set(0,0,1),this.spin);const q0=this.q.clone().multiply(qq);v1.set(0,1,0).applyQuaternion(q0);const C=7;// chest joint
    const F=this.F;const bend=this.bank;
    // neck: forward from the chest, leaning into the turn
    let p=v2.copy(this.pos);this.j[C].set(p.x,p.y,p.z,wn[C]);this.up[C].copy(v1);this.d[C].copy(F).negate();
    for(let i=C-1;i>=0;i--){const t=(C-i)/C;v3.copy(F).addScaledVector(this.R,bend*.38*t).addScaledVector(v1,(.42*lerp(.35,1.45,this.age)*Math.sin(t*2.6)+this.lookP*.25*t)*(1-this.fold*.6)).normalize();const q=this.j[i+1];this.j[i].set(q.x+v3.x*gN,q.y+v3.y*gN,q.z+v3.z*gN,wn[i]);this.d[i].copy(v3).negate();this.up[i].copy(v1)}
    // tail: every joint is towed by the one before, so turns crack through it like a whip
    for(let i=C+1;i<NN;i++){const t=(i-C)/(NN-1-C),a=this.j[i-1],b=this.j[i],d=this.d[i];if(this.fresh)d.copy(F).negate();else{v3.set(b.x-a.x,b.y-a.y,b.z-a.z).normalize();const k=1-Math.exp(-dt*lerp(30,6.5,t)*(1+this.wind*.8));d.copy(v3).lerp(this.d[i-1],k).normalize();const m=this.d[i-1].dot(d);if(m<.55)d.lerp(this.d[i-1],(.55-m)*.9).normalize()}
      const gt=this.gt,w=Math.sin(this.ph*.9-i*.42)*(.035+.05*this.fe2)*(1-this.fold*.5)*(.3+t)*gt[0];d.addScaledVector(this.up[i-1],w);if(gt[1]){v3.crossVectors(this.up[i-1],this.d[i-1]).normalize();d.addScaledVector(v3,Math.sin(U.uT.value*gt[2]-i*gt[3])*gt[1]*(.35+.65*t))}d.normalize();const gl=i<15?sg*lerp(1,1.22,this.age):gT;this.j[i].set(a.x+d.x*gl,a.y+d.y*gl,a.z+d.z*gl,wn[i]);const U1=this.up[i];if(this.fresh)U1.copy(v1);U1.lerp(this.up[i-1],1-Math.exp(-dt*lerp(40,14,t)));U1.addScaledVector(d,-U1.dot(d)).normalize()}
    this.fresh=false;
    for(let i=0;i<NN;i++){const z=this.d[i],y=this.up[i];v3.crossVectors(y,z).normalize();v1.crossVectors(z,v3);M4.makeBasis(v3,v1,z);qq.setFromRotationMatrix(M4);this.qs[i].set(qq.x,qq.y,qq.z,qq.w)}
    // head looks where you steer
    const e=EU.set(clamp(this.lookP,-.8,.8)*.7,clamp(this.lookY,-1,1)*.75,clamp(-this.lookY,-1,1)*.18);qq.setFromEuler(e);s.uHQ.value.set(qq.x,qq.y,qq.z,qq.w);s.uJaw.value=this.jaw*.75;
    // wings
    const fl=Math.sin(this.ph),A=this.amp;const a1=.12+fl*A*.72*(1-this.fold*.8)+this.flare*.30-this.wrap*1.15,a2=a1+Math.sin(this.ph-1.0)*A*.62*(1-this.fold)+.10-this.wrap*1.5-this.fold*.12;const fv=(a1-this.fa)/Math.max(dt,.001);this.fa=a1;this.fv=damp(this.fv,clamp(fv*.09,-.7,.7),18,dt);s.uFl.value.set(a1,a2,clamp(this.fold+this.wrap*.7),this.fv+this.flare*.35);s.uF2.value.x=this.wind;s.uF2.value.y=this.leg;s.uF2.value.z=this.bank*.0;
    // wing tips and tail tip, for trails
    const c=this.j[8],sp=this.sp*S,f=clamp(this.fold+this.wrap*.7);v1.copy(this.up[8]);v3.crossVectors(v1,this.d[8]).normalize();const X=(.42*Math.cos(a1)*Math.cos(f*.55)+.58*Math.cos(a2)*Math.cos(f*1.75))*sp,Y=(.42*Math.sin(a1)+.58*Math.sin(a2))*sp,Z=(.42*Math.sin(f*.55)+.58*Math.sin(f*1.75))*sp+.5*S;if(this.nw)for(const[i,k]of[[0,1],[1,-1]])this.tips[i].set(c.x+v3.x*k*S*.7,c.y+v3.y*k*S*.7,c.z+v3.z*k*S*.7);else for(const[i,k]of[[0,1],[1,-1]])this.tips[i].set(c.x+v3.x*X*k+v1.x*Y+this.d[8].x*Z,c.y+v3.y*X*k+v1.y*Y+this.d[8].y*Z,c.z+v3.z*X*k+v1.z*Y+this.d[8].z*Z);const t=this.j[NN-1];this.tips[2].set(t.x,t.y,t.z)}
}
const EU=new T.Euler(0,0,0,'YXZ');
