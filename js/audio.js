// A small band that makes itself up as you fly. Each art style has its own scale and lead instrument.
import {rng,clamp,lerp} from './noise.js';
import {BR} from './breath.js';
const hz=m=>440*Math.pow(2,(m-69)/12);
//                 scale over D            chords (scale steps)              lead      beat
const SONG=[
 {sc:[0,2,3,5,7,9,10],pr:[[0,2,4],[5,7,9],[3,5,7],[6,8,10]],v:'synth',bpm:84,arp:1,beat:1},
 {sc:[0,2,4,5,7,9,11],pr:[[0,2,4],[5,7,9],[3,5,7],[4,6,8]],v:'kalimba',bpm:72,arp:0,beat:0},
 {sc:[0,2,5,7,9],pr:[[0,2,3],[1,3,5],[0,2,4],[3,5,7]],v:'koto',bpm:62,arp:0,beat:0},
 {sc:[0,2,4,7,9],pr:[[0,2,3],[4,5,7],[1,3,5],[3,5,6]],v:'box',bpm:78,arp:1,beat:1},
 {sc:[0,2,5,7,9],pr:[[0,2,3],[3,5,7],[1,3,5],[0,3,5]],v:'marimba',bpm:76,arp:0,beat:1},
 {sc:[0,2,4,6,7,9,11],pr:[[0,2,4],[1,3,5],[0,4,6],[5,7,9]],v:'bell',bpm:66,arp:1,beat:0}];
const MAP=[0,1,2,3,4,5];
export class Audio{
  constructor(){this.style=0;this.ec=0;this.et=-9;this.music=true;this.sfx=true;this.tense=0;this.step=0;this.r=rng(Date.now());this.motifs()}
  motifs(){const r=this.r,m=()=>{let n=2+(r()*4|0);return[...Array(8)].map((_,i)=>{if(i&&r()>(i%2?.42:.74))return null;n=clamp(n+[-2,-1,-1,1,1,2][r()*6|0],-1,8);return n})};const a=m(),b=m(),v=a.map((n,i)=>i>5&&n!==null?n+(r()<.5?1:-1):n);this.tune=[a,v,b,a.map((n,i)=>i===7?null:n)]}
  start(){
    if(this.c){if(this.c.state!=='running')this.c.resume().catch(()=>{});return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;let c;try{c=this.c=new A()}catch(e){return}c.resume?.().catch(()=>{});
    const out=c.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=3;out.connect(c.destination);
    const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};this.main=G(0,out);this.main.gain.linearRampToValueAtTime(.8,c.currentTime+3);this.mus=G(this.music?1:0,this.main);this.fx=G(this.sfx?1:0,this.main);
    const len=c.sampleRate*3.4,ir=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<len;i++){const e=Math.pow(1-i/len,2.6);l+=((Math.random()*2-1)-l)*(.65-.45*i/len);d[i]=l*e}}
    const rv=c.createConvolver();rv.buffer=ir;const wet=G(.9,this.main);rv.connect(wet);this.rm=G(.5,rv);this.rf=G(.5,rv);this.mus.connect(this.rm);this.fx.connect(this.rf);
    const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
    const w=c.createBufferSource();w.buffer=nb;w.loop=true;this.wf=c.createBiquadFilter();this.wf.type='bandpass';this.wf.Q.value=.6;this.wf.frequency.value=300;this.wg=G(0,this.fx);w.connect(this.wf);this.wf.connect(this.wg);w.start();
    this.next=c.currentTime+.3;this.iv=setInterval(()=>this.run(),60)}
  set(k,v){this[k]=v;if(this.c)(k==='music'?this.mus:this.fx).gain.setTargetAtTime(v?1:0,this.c.currentTime,.3)}
  hush(on){if(this.c)this.c[on?'suspend':'resume']?.().catch(()=>{})}
  note(st,o=0){const s=SONG[MAP[this.style]].sc,n=s.length,k=Math.floor(st/n);return 62+s[st-k*n]+12*(k+o)}
  tone(f,t,dur,vol,type='sine',o={}){const c=this.c,q=c.createOscillator(),g=c.createGain();q.type=type;q.frequency.value=f;if(o.det)q.detune.value=o.det;if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+dur*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.at||.006));g.gain.exponentialRampToValueAtTime(.0004,t+dur);let n=q;if(o.lp){const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(o.lp,t);if(o.lp2)b.frequency.exponentialRampToValueAtTime(o.lp2,t+dur*.7);q.connect(b);n=b}n.connect(g);g.connect(o.out||this.mus);q.start(t);q.stop(t+dur+.05)}
  hiss(t,dur,vol,f,o={}){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+dur);b.Q.value=o.q||.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*(o.at||.1));g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(b);b.connect(g);g.connect(o.out||this.fx);s.start(t,Math.random()*1.4);s.stop(t+dur+.05)}
  play(v,m,t,vol,out){const f=hz(m),o={out};
    if(v==='synth'){this.tone(f,t,.9,vol*.42,'sawtooth',{lp:2400,lp2:400,out});this.tone(f,t,.9,vol*.4,'square',{lp:1500,lp2:300,det:7,out})}
    else if(v==='kalimba'){this.tone(f,t,1.5,vol,'sine',o);this.tone(f*3.01,t,.35,vol*.22,'sine',o)}
    else if(v==='koto'){this.tone(f,t,1.9,vol*.62,'triangle',{lp:3600,lp2:500,out});this.tone(f*2,t,.6,vol*.25,'sawtooth',{lp:2600,lp2:300,out})}
    else if(v==='box'){this.tone(f*2,t,1.5,vol*.6,'sine',o);this.tone(f*6.1,t,.3,vol*.12,'sine',o);this.tone(f,t,1,vol*.25,'sine',o)}
    else if(v==='marimba'){this.tone(f,t,.8,vol*1.1,'sine',o);this.tone(f*4,t,.14,vol*.3,'sine',o)}
    else{this.tone(f,t,3,vol*.6,'sine',o);this.tone(f*2.76,t,1.7,vol*.2,'sine',o);this.tone(f*5.4,t,.7,vol*.08,'sine',o)}}
  run(){const c=this.c;if(!c||c.state!=='running')return;if(this.next<c.currentTime-1)this.next=c.currentTime+.05;while(this.next<c.currentTime+.18){const s=SONG[MAP[this.style]];this.beat(this.next,this.step,s);this.next+=60/(s.bpm*(1+this.tense*.35))/2;this.step++}}
  beat(t,k,s){ // one eighth note
    const bar=k>>3,i=k&7,ch=s.pr[(bar>>1)%s.pr.length],sec=bar%32,lead=sec>=2&&!(sec>=22&&sec<26);if(k&&k%256===0)this.motifs();const spd=this.speed||0;
    if(i===0&&!(bar&1)){const d=60/s.bpm*8.4;ch.forEach((n,j)=>{for(const e of[-6,6])this.tone(hz(this.note(n,-1)),t,d,.05,s.v==='synth'?'sawtooth':'triangle',{lp:s.v==='synth'?620:900,det:e,at:d*.32})});this.tone(hz(this.note(ch[0],-2)),t,d*.95,.17,'sine',{at:.25})}
    if(s.arp&&sec>=4){const n=ch[[0,1,2,1,0,2,1,2][i]];this.play(s.v,this.note(n,i%4===3?1:0),t,.045+.02*spd)}
    if(lead){const n=this.tune[bar&3][i];if(n!==null)this.play(s.v,this.note(n+(ch[0]>4?-1:0),s.v==='marimba'?0:1),t+(Math.random()*.012),.15*(i%4===0?1.15:.9))}
    if(this.dv&&this.dvf>1&&sec>=2&&(i===2||i===6||this.dvf>4&&i===3)){const n=this.tune[(bar+1)&3][(i+3)&7]??ch[i%3];if((bar+i)%3)this.play(this.dv.v,this.note(n+(i>4?2:0),this.dv.p<1?-1:1),t+.02,.05+.012*this.dvf)}
    if((s.beat||this.tense)&&sec>=8&&sec<30||this.tense){if(i===0||(i===5&&spd>.4)||(this.tense&&i%2===0))this.tone(this.tense?74:62,t,.32,.26+this.tense*.2,'sine',{to:38});if(i===4)this.hiss(t,.16,.045+this.tense*.06,1900,{out:this.mus});if(i%2)this.hiss(t,.05,.018+.022*spd,7500,{type:'highpass',out:this.mus})}
  }
  wind(sp,low){if(!this.c)return;const t=this.c.currentTime;this.speed=sp;this.wg.gain.setTargetAtTime(.035+.20*sp*sp+low*.03,t,.18);this.wf.frequency.setTargetAtTime(230+1500*sp,t,.18)}
  flap(v,size){if(this.c)this.hiss(this.c.currentTime,.34+size*.08,.10*v,420/Math.sqrt(size),{to:130,at:.35})}
  eat(kind){if(!this.c)return;const t=this.c.currentTime;this.ec=t-this.et<2.5?(this.ec+1)%10:0;this.et=t;this.play(['kalimba','marimba','box','bell','synth','bell'][kind],this.note(this.ec+2,1),t,.17,this.fx)}
  gate(){if(!this.c)return;const t=this.c.currentTime;for(let i=0;i<9;i++)this.play('bell',this.note(i*1,1),t+i*.085,.10,this.fx);this.hiss(t,2.2,.16,300,{to:4200,at:.4})}
  grow(){if(!this.c)return;const t=this.c.currentTime;[0,2,4,7,9].forEach((n,i)=>this.play('bell',this.note(n,0),t+i*.13,.13,this.fx));this.tone(hz(38),t,3.2,.26,'sine',{at:.8})}
  whoosh(p=1){if(!this.c)return;const t=this.c.currentTime;this.hiss(t,.55,.30*p,260,{to:1500,at:.45,q:1.1});this.hiss(t+.18,.5,.16*p,900,{to:180,at:.2})}
  boom(){if(!this.c)return;const t=this.c.currentTime;this.hiss(t,1.1,.30,700,{to:70,at:.05,q:.5});this.tone(90,t,.8,.34,'sine',{to:30,out:this.fx})}
  sing(size){if(!this.c)return;const V=this.dv;if(V){const t=this.c.currentTime,f=hz(this.note(4,0))*V.p/Math.pow(size,.3);for(let i=0;i<=V.n;i++){const m=Math.pow(2,V.m[i%4]/12),q=t+i*(.16+.10/V.p);this.tone(f*m*.9,q,.55+.5/V.p,.13/(1+.4*i),V.t,{lp:V.t==='sine'?4000:1500,to:f*m*(i%2?1.18:.86),at:.05,out:this.fx});if(V.n>2)this.tone(f*m*1.5,q+.04,.4,.04,'sine',{out:this.fx})}return}const c=this.c,t=c.currentTime,f=hz(this.note(4,0))/Math.pow(size,.35);for(const[m,v,d]of[[1,.16,0],[1.5,.07,8],[2,.05,-6]]){const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='triangle';o.detune.value=d;o.frequency.setValueAtTime(f*m*.8,t);o.frequency.exponentialRampToValueAtTime(f*m*1.25,t+.5);o.frequency.exponentialRampToValueAtTime(f*m,t+1.1);o.frequency.exponentialRampToValueAtTime(f*m*.7,t+2);l.frequency.value=5;lg.gain.value=f*.018;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.25);g.gain.exponentialRampToValueAtTime(.0005,t+2.1);o.connect(g);g.connect(this.fx);o.start(t);l.start(t);o.stop(t+2.2);l.stop(t+2.2)}}
  hit(p){if(!this.c)return;const t=this.c.currentTime;this.hiss(t,.6,.28*p,1600,{to:200,at:.04});this.tone(110,t,.5,.4*p,'sine',{to:36,out:this.fx});this.play('bell',this.note(4+(p*5|0),1),t,.16*p,this.fx)}

  // ---------- the sounds of touching things
  thing(k,sz=1,v=1){if(!this.c||!this.sfx)return;const t=this.c.currentTime,lt=this.lt||(this.lt={});if(t-(lt[k]||-1)<.045)return;const busy=(this.bz=Math.max(0,(this.bz||0)-(t-(this.bt||t))*9)+1);this.bt=t;lt[k]=t;if(busy>9)return;const p=1/Math.pow(Math.max(.4,sz),.55),r=.9+Math.random()*.2,f=p*r,o={out:this.fx};v*=.85;
    if(k==='wood'){this.tone(230*f,t,.16,.26*v,'triangle',{to:110*f,...o});this.hiss(t,.07,.16*v,1500*f,{q:1.2})}
    else if(k==='stone'){this.tone(110*f,t,.3,.34*v,'sine',{to:44*f,...o});this.hiss(t,.34,.20*v,620*f,{to:160,q:.6})}
    else if(k==='glass'){for(let i=0;i<5;i++)this.tone((1900+Math.random()*2600)*Math.sqrt(f),t+i*.022+Math.random()*.02,.22+Math.random()*.25,.055*v,'sine',o);this.hiss(t,.28,.15*v,5200,{type:'highpass'})}
    else if(k==='paper'){this.hiss(t,.16,.22*v,2400*f,{to:4800,q:.9,at:.3});this.hiss(t+.07,.12,.13*v,3600,{q:1.4})}
    else if(k==='metal'){this.tone(410*f,t,.7,.13*v,'triangle',o);this.tone(1130*f,t,.5,.07*v,'sine',o);this.hiss(t,.05,.12*v,3000,{})}
    else if(k==='bell'){this.play('bell',this.note(2+(Math.random()*6|0),1),t,.15*v,this.fx)}
    else if(k==='pop'){this.tone(420*f,t,.09,.34*v,'sine',{to:1250*f,...o});this.hiss(t+.03,.05,.09*v,3200,{})}
    else if(k==='jelly'){this.tone(150*f,t,.34,.34*v,'sine',{to:380*f,...o});this.tone(300*f,t+.05,.26,.14*v,'triangle',{to:560*f,...o})}
    else if(k==='drum'){this.tone(130*f,t,.45,.46*v,'sine',{to:62*f,...o});this.hiss(t,.05,.14*v,900,{})}
    else if(k==='leaf'){this.hiss(t,.26,.13*v,3300*f,{to:1700,q:.7,at:.25})}
    else if(k==='splash'){this.hiss(t,.6*Math.min(2,Math.sqrt(sz)),.30*v,900*f,{to:300,q:.5,at:.06});this.hiss(t+.05,.5,.14*v,3800,{to:1200,at:.2});this.tone(170*f,t,.25,.2*v,'sine',{to:70,...o})}
    else if(k==='tick'){this.tone((620+Math.random()*420)*Math.sqrt(f),t,.05,.10*v,'triangle',{to:1100,...o})}
    else if(k==='claw'){for(let i=0;i<4;i++)this.hiss(t+i*.028,.09,.20*v,3200-i*380,{to:900,q:2.4});this.tone(190*f,t,.12,.2*v,'sawtooth',{lp:1200,to:70,...o})}
    else if(k==='zap'){for(let i=0;i<4;i++)this.tone(1400*Math.random()+500,t+i*.03,.05,.09*v,'square',{lp:4200,to:180,...o});this.hiss(t,.14,.16*v,5200,{type:'highpass'})}
    else if(k==='rip'){for(let i=0;i<5;i++)this.hiss(t+i*.032,.06,(.24-.03*i)*v,1700+i*650,{q:1.1})}
    else if(k==='honk'){this.tone(392*r,t,.18,.10*v,'square',{lp:1400,...o});this.tone(494*r,t,.18,.08*v,'square',{lp:1400,...o})}
    else if(k==='baa'){this.tone(430*r,t,.36,.14*v,'sawtooth',{lp:1300,to:340,...o})}
    else if(k==='moo'){this.tone(150*r,t,.6,.18*v,'sawtooth',{lp:700,to:118,...o})}
    else{this.tone(170*f,t,.16,.28*v,'sine',{to:80*f,...o});this.hiss(t,.09,.09*v,800,{})}}
  breath(k){if(!this.c||!this.sfx)return;const t=this.c.currentTime;if(t-(this.lb||0)<.09)return;this.lb=t;const f={fire:480,frost:3600,bloom:1500,bubble:900,spark:4600,wind:760,dust:2600}[k]||BR[k]?.f||900;this.hiss(t,.26,.17,f*(.85+Math.random()*.3),{to:f*.6,at:.2,q:k==='fire'?.5:.9});if(k==='fire')this.tone(70+Math.random()*20,t,.16,.12,'sine',{to:48,out:this.fx});if(k==='bubble'&&Math.random()<.5)this.tone(300+Math.random()*500,t,.07,.08,'sine',{to:900,out:this.fx});if((k==='dust'||k==='bloom')&&Math.random()<.35)this.play('kalimba',this.note(Math.random()*7|0,1),t,.06,this.fx)}
  // letting magic go: a breath in, then each kind its own voice, deeper and longer the larger the dragon
  cast(k,f=0,m=1){if(!this.c||!this.sfx)return;const t=this.c.currentTime,b=.6+.07*f,v=(.10+.10*m)*(.8+.05*f),n=2+Math.round(f*.8*m),o={out:this.fx};this.hiss(t,.35+.10*f,.16*b+.10*m,k==='boulder'?160:k==='tfire'?380:k==='tfrost'?2600:620,{to:k==='boulder'?90:k==='tfrost'?6200:2400,at:.3,q:.8});if(f>2)this.tone(70-4*f,t,.5+.12*f,.10+.12*m,'sine',{to:34,...o});
    for(let i=0;i<n;i++){const q=t+i*(.055+.008*f);if(k==='paint')this.play('kalimba',this.note([0,2,4,7,9,11,14][i%7],1),q,v,this.fx);else if(k==='tfire')this.tone(150+i*22,q,.34,v*1.1,'sawtooth',{to:60,lp:700,...o});else if(k==='tbloom')this.play('koto',this.note([0,4,2,7,4,9,7][i%7],1),q,v,this.fx);else if(k==='boulder')this.tone(74-i*4,q*1,.5,v*1.5,'triangle',{to:36,...o});else if(k==='neon')this.tone(1500-i*130,q,.13,v*.7,'square',{to:280,lp:2600,...o});else if(k==='twind')this.hiss(q,.34,v*1.2,700+i*260,{to:3200,at:.5,q:2.2});else if(k==='tsweet')this.play('marimba',this.note([4,2,5,3,7,5,9][i%7],1),q*1,v*1.1,this.fx);else if(k==='tfrost')this.tone(1500*Math.pow(1.19,i%7),q,.7,v*.5,'sine',o);else this.play('bell',this.note([0,7,4,11,9,14,12][i%7],1),q+i*.03,v*.9,this.fx)}}
  light(){if(!this.c)return;const t=this.c.currentTime;this.ec=t-this.et<1.6?Math.min(this.ec+1,14):0;this.et=t;this.play('kalimba',this.note(this.ec+1,1),t,.13,this.fx)}
  kick(){if(!this.c)return;const t=this.c.currentTime;this.hiss(t,.42,.34,420,{to:2600,at:.12,q:.9});this.tone(120,t,.22,.26,'sine',{to:52,out:this.fx})}
}
