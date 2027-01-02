// Flying lessons, given in the land you start in. Each one waits until you have done it.
import {T} from './gfx.js';
import {clamp} from './noise.js';
import {PLANS} from './dragon.js';
import {THROW} from './throws.js';
import {pic} from './pics.js';
const BR={fire:'fire. It chars things, and flowers grow back',frost:'frost. Frozen things shatter, and water turns to ice',bloom:'blossom. It makes things grow and flower',bubble:'bubbles. They lift things into the air',spark:'lightning. It leaps from one thing to the next',wind:'a gale. It sends everything flying',dust:'stardust. It turns things into other things'};
export class Lessons{
  constructor(G){this.G=G;this.on=0;const $=i=>document.getElementById(i);this.el=$('less');this.t=$('ltxt');this.k=$('lkey');this.h=$('lhand');this.b=$('lbar2');$('lskip').onclick=()=>this.stop(1)}
  start(){const G=this.G,P=G.play;G.shutSay();this.on=1;this.h.hidden=false;this.i=-1;this.el.hidden=false;const D=G.dragon;let y0=0,yw=0;const br=P.br,tw=THROW[P.run.plan].d;
    // text for touch, keys, controller; the gesture to show; what counts as done
    this.L=[
     ['Turn left and right',['Drag your thumb sideways','Left and right arrows','Left stick'],'drag',()=>{this.a=(this.a||0)+(D.wy<-.9?1:0);this.c=(this.c||0)+(D.wy>.9?1:0);return Math.min(1,this.a/22)*.5+Math.min(1,this.c/22)*.5}],
     ['Climb',['Drag up. Let go and you keep rising for a moment','Up arrow. Let go and you keep rising for a moment','Left stick up'],'up',()=>{this.a=(this.a||0)+Math.max(0,D.vel.y)/60;return this.a/(11+D.size*3)}],
     ['Dive',['Drag down','Down arrow','Left stick down'],'down',()=>{this.a=(this.a||0)+Math.max(0,-D.vel.y)/60;return this.a/(9+D.size*3)}],
     ['Hurry',['Press and hold a second finger','Hold Space','Hold RT'],'two',()=>{this.a=(this.a||0)+(G.input.surge>.5?1/60:0);return this.a/1.1}],
     ['Slow down',['Hold the wing button, or tap it once to stay slow. You turn tighter too','Hold Shift. You turn tighter too','Hold LT. You turn tighter too'],'slow',()=>{this.a=(this.a||0)+(G.input.slow>.5?1/60:0);return this.a/1.1}],
     ['Gather magic',['Fly, and magic builds up around you. Double-tap to draw in more','Fly, and magic builds up around you. Press F to draw in more','Fly, and magic builds up around you. Press X to draw in more'],'dbl',()=>P.did==='draw'?1:0,()=>this.scatter(16),'t:'+G.phys.thw],
     ['Let your magic go',['Tap the spark button. '+tw,'Press G. '+tw,'Click the right stick. '+tw],'throw',()=>P.did==='cast'?1:0,()=>{this.target();G.magic.give(.7)},'t:'+G.phys.thw],
     ['Breathe',['Hold the breath button. Yours is '+(BR[br]||'changing things'),'Hold B. Yours is '+(BR[br]||'changing things'),'Hold B. Yours is '+(BR[br]||'changing things')],'breath',()=>{this.a=(this.a||0)+(P.brT>0?1/60:0);return this.a/1.1},()=>this.target(),'b:'+br],
     ['Roll',['Flick a second finger sideways, or slide your thumb across the flame or wing button. Your magic flies ahead','Q or E, even while you breathe. Your magic flies ahead','LB or RB, even while you breathe. Your magic flies ahead'],'fr',()=>P.did&&P.did[0]==='r'?1:0,()=>{this.target();G.magic.give(.6)}],
     ['Whip around',['Flick down. Your magic sweeps out in an arc','Press X. Your magic sweeps out in an arc','Stick down and Y. Your magic sweeps out in an arc'],'fd',()=>P.did==='whip'?1:0,()=>{this.target();G.magic.give(.6)}],
     ['Loop',['Flick up. Your magic bursts out all around','Press R. Your magic bursts out all around','Press Y. Your magic bursts out all around'],'fu',()=>P.did==='loop'?1:0,()=>{this.target();G.magic.give(.8)}]];
    this.next(1)}
  // something to practise on, set down just ahead
  scatter(n,near){const G=this.G,D=G.dragon,L=G.world.L,S=D.size;for(let i=0;i<n;i++){const q=L.tiny[i%L.tiny.length],d=S*(near?5:9)+i*S*.9,o=(Math.random()-.5)*S*10,x=D.pos.x+D.F.x*d+D.R.x*o,z=D.pos.z+D.F.z*d+D.R.z*o,h=L.g?Math.max(G.world.h(x,z)+1.5,D.pos.y-S*3):D.pos.y+(Math.random()-.5)*S*6;const e=G.world.add(q[0],x,h,z,S*(.9+Math.random()*.7),Math.random()*6,q[1]&&q[1][Math.random()*q[1].length|0],{now:1,nl:1,mv:'bob'});G.world.loose.push(e)}}
  target(){const G=this.G,D=G.dragon,L=G.world.L,S=D.size,c=L.p.filter(p=>{const d=G.TH[p[0]];return d.L===1&&!d.ghost&&d.T<4&&!d.bub&&d.how!=='bounce'}).slice(0,6);if(!c.length)return;for(let i=0;i<3;i++){const p=c[Math.random()*c.length|0],d=S*(24+i*13),o=(i-1)*S*7,x=D.pos.x+D.F.x*d+D.R.x*o,z=D.pos.z+D.F.z*d+D.R.z*o,dd=G.TH[p[0]],h=L.g?G.world.h(x,z):D.pos.y,y=L.g&&!dd.air?h-.1:L.g?h+12:h,t=p[4]?.tint;if(L.water&&L.g&&h<L.water.y&&!dd.air&&!dd.uw)continue;const e=G.world.add(p[0],x,y,z,Math.max(1,S),D.yaw,t&&t[0],{now:1,nl:1});G.world.loose.push(e)}}
  next(first){this.i++;this.a=this.c=0;this.ok=0;this.wait=0;this.G.play.did=null;if(this.i>=this.L.length){this.stop();return}const q=this.L[this.i];if(!first)this.G.audio.light();const d={touch:0,keys:1,pad:2}[this.G.input.dev]??0;this.dv=d;this.t.textContent=q[0];document.getElementById('lpic').innerHTML=pic(q[5]||'i:'+({drag:'wings',up:'wings',down:'wings',two:'twohand',slow:'wings',dbl:'tap',fr:'roll',fd:'whip',fu:'loop'}[q[2]]||'wings'));this.k.textContent=q[1][d];this.h.className=d?'none':q[2];this.el.classList.remove('done');this.G.actHint(q[2]);if(q[4])q[4]();this.re=0;this.pr=0}
  update(dt){if(!this.on)return;const q=this.L[this.i],d={touch:0,keys:1,pad:2}[this.G.input.dev]??0;if(d!==this.dv){this.dv=d;this.k.textContent=q[1][d];this.h.className=d?'none':q[2]}if(this.ok){if((this.ok-=dt)<=0){this.ok=0;this.next()}return}const p=clamp(q[3](dt));this.pr=Math.max(this.pr,p);this.b.style.setProperty('--p',this.pr*100+'%');this.re+=dt;if(q[4]&&this.re>9){this.re=0;q[4]()}if(p>=1){this.ok=.85;this.el.classList.add('done');this.G.audio.thing('bell',1)}}
  stop(skip){this.on=0;this.el.hidden=this.h.hidden=true;this.h.className='none';this.G.actHint(null);if(!skip)this.G.say('You have wings',2200);this.G.lessonsDone(skip)}
}
