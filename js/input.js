// One way of reading touch, mouse, keyboard and controller. x: right, y: climb, plus flicks for tricks.
import {clamp,damp} from './noise.js';
import {VP,px as cx,py as cy} from './screen.js';
export class Input{
  constructor(el){
    this.x=0;this.y=0;this.surge=0;this.slow=0;this.breath=0;this.bb=0;this.sb=0;this.idle=0;this.dev=matchMedia('(pointer:coarse)').matches?'touch':'keys';this.k=new Set();this.on={};this.invert=false;this.pt=new Map();this.zoom=1;this.look=[0,0];this.pb=[];this.dt={};
    const fire=this.fire=(n,...a)=>this.on[n]?.(...a);
    addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code;if(/^(Arrow|Space|Key[WASDFCQERXTMBG])/.test(c)&&!/INPUT|SELECT/.test(e.target.tagName)&&this.live)e.preventDefault();if(!e.repeat){this.dev='keys';if(c==='Escape'||c==='KeyM')fire('menu');else if(c==='KeyF')fire('sing');else if(c==='KeyG'&&this.live)fire('toss');else if(c==='Space'||c==='Enter')fire('tap',e);
        if(this.live){if(c==='KeyQ')fire('trick','rollL');else if(c==='KeyE')fire('trick','rollR');else if(c==='KeyR')fire('trick','loop');else if(c==='KeyX')fire('trick','whip');else if(c==='KeyT')fire('trick','drill');const d={ArrowLeft:'rollL',KeyA:'rollL',ArrowRight:'rollR',KeyD:'rollR',ArrowUp:'loop',KeyW:'loop',ArrowDown:'whip',KeyS:'whip'}[c],n=performance.now();if(d){if(this.dt.d===d&&n-this.dt.t<270){fire('trick',d);this.dt.d=null}else this.dt={d,t:n}}}
        else if(/^Arrow/.test(c))fire('nav',c.slice(5).toLowerCase(),e)}this.k.add(c)});
    addEventListener('keyup',e=>this.k.delete(e.code));addEventListener('blur',()=>{this.k.clear();this.pt.clear();this.main=null});
    el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}this.dev=e.pointerType==='mouse'?'keys':'touch';const n=performance.now(),p={x:cx(e),y:cy(e),ox:cx(e),oy:cy(e),sx:cx(e),sy:cy(e),t:n,t0:n};this.pt.set(e.pointerId,p);fire('tap',e);
      if(e.button===2)p.look=1;else if(this.main==null){this.main=e.pointerId;if(n-(this.lt||0)<300&&Math.hypot(cx(e)-this.ltx,cy(e)-this.lty)<50)fire('sing');this.lt=n;this.ltx=cx(e);this.lty=cy(e)}else p.surge=1});
    el.addEventListener('pointermove',e=>{const p=this.pt.get(e.pointerId);if(!p)return;const dx=cx(e)-p.x,dy=cy(e)-p.y;p.x=cx(e);p.y=cy(e);if(p.look){this.look[0]-=dx*.006;this.look[1]+=dy*.004}
      // a quick flick of the second finger is a trick
      if(p.surge&&!p.fl){const fx=p.x-p.sx,fy=p.y-p.sy,l=Math.hypot(fx,fy);if(performance.now()-p.t>260){p.sx=p.x;p.sy=p.y;p.t=performance.now()}else if(l>46){p.fl=1;const n=performance.now(),d=Math.abs(fx)>Math.abs(fy)?(fx>0?'rollR':'rollL'):(fy<0?'loop':'whip');if(this.lf===d&&n-this.lft<900&&d[0]==='r'){fire('trick','drill');this.lf=null}else{fire('trick',d);this.lf=d;this.lft=n}}}});
    const up=e=>{this.pt.delete(e.pointerId);if(this.main===e.pointerId)this.main=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('wheel',e=>{e.preventDefault();this.zoom=clamp(this.zoom*(1+Math.sign(e.deltaY)*.08),.55,2)},{passive:false});addEventListener('gamepadconnected',()=>{this.dev='pad'})}
  drop(){this.pt.clear();this.main=null;this.bb=this.sb=0}
  pad(){try{for(const p of navigator.getGamepads?.()||[])if(p&&p.connected)return p}catch(e){}return null}
  update(dt){
    let x=0,y=0,s=0,w=0,active=false,an=false;const k=this.k,K=(...a)=>a.some(c=>k.has(c))?1:0;x+=K('ArrowRight','KeyD')-K('ArrowLeft','KeyA');y+=K('ArrowUp','KeyW')-K('ArrowDown','KeyS');s=K('Space');w=K('ShiftLeft','ShiftRight')||this.sb;let bt=K('KeyB')||this.bb;if(k.size)active=true;
    if(this.main!=null){const p=this.pt.get(this.main);if(p){const R=Math.min(VP.w,VP.h)*.115+14;let dx=(p.x-p.ox)/R,dy=(p.oy-p.y)/R;const l=Math.hypot(dx,dy);if(l>1.05){p.ox=p.x-dx/l*R*1.05;p.oy=p.y+dy/l*R*1.05}const dz=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.07)/.93;x+=dz(clamp(dx,-1,1));y+=dz(clamp(dy,-1,1));active=an=true}}
    for(const p of this.pt.values())if(p.surge&&!p.fl&&performance.now()-p.t0>25)s=1;
    const g=this.pad();if(g){const d=v=>Math.abs(v)<.13?0:(v-Math.sign(v)*.13)/.87,cu=v=>v*(.45+.55*Math.abs(v)),a=g.axes,b=i=>g.buttons[i]?.value||0,P=i=>{const n=b(i)>.5,o=this.pb[i];this.pb[i]=n;return n&&!o};const px=cu(d(a[0]||0)),py=-cu(d(a[1]||0)),rx=d(a[2]||0),ry=d(a[3]||0);x+=px;y+=py;if(px||py)an=true;this.look[0]-=rx*dt*3;this.look[1]+=ry*dt*2;if(rx||ry)active=true;s=Math.max(s,b(0),b(7));w=Math.max(w,b(6));bt=Math.max(bt,b(1));if(this.live&&(P(11)||P(12)))this.fire('toss');
      const A=P(0),B=P(1),X=P(2),Y=P(3),L=P(4),R=P(5),st=P(9),dn=this.live?[]:['up','down','left','right'].filter((_,i)=>P(12+i));if(px||py||s||w||A||B||X||Y||L||R||st||dn.length){this.dev='pad';active=true}
      if(st)this.fire('menu');if(this.live){if(X)this.fire('sing');if(L)this.fire('trick','rollL');if(R)this.fire('trick','rollR');if(Y)this.fire('trick',py<-.4?'whip':Math.abs(px)>.5?'drill':'loop')}if(A)this.fire('padA');if(B)this.fire('padB');dn.forEach(n=>this.fire('nav',n));
      if(!this.live){this.nt=(this.nt||0)-dt;const n=Math.abs(px)>.5?(px>0?'right':'left'):Math.abs(py)>.5?(py>0?'up':'down'):null;if(!n)this.nt=0;else if(this.nt<=0){this.nt=.28;this.fire('nav',n)}}}
    x=clamp(x,-1,1);y=clamp(y,-1,1)*(this.invert?-1:1);const q=an?42:30;this.x=damp(this.x,x,q,dt);this.y=damp(this.y,y,q,dt);this.surge=s>this.surge?s:damp(this.surge,s,16,dt);this.slow=damp(this.slow,w,30,dt);this.breath=bt;if(bt)active=true;this.idle=active?0:this.idle+dt}
}
