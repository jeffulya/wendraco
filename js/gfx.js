// The look: smooth shapes, soft two-tone light, one crisp shadow, clean haze. No screen filters, so nothing shimmers.
import {VP,fit} from './screen.js';
import * as T from '../lib/three.module.min.js';
import {clamp} from './noise.js';
export {T};
const V=(x=0,y=0,z=0)=>({value:new T.Vector3(x,y,z)}),C=c=>({value:new T.Color(c)});
export const U={uT:{value:0},uL:V(.4,.8,.3),uSun:C('#fff'),uSkyT:C('#58b8ff'),uSkyH:C('#d8f2ff'),uAmb:C('#9fc4ff'),uGnd:C('#8fae70'),uFogD:{value:.0011},uFogC:C('#d8f2ff'),
  uKind:{value:0},uSunC:C('#fff6d8'),uSunR:{value:.05},uGlow:{value:0},uRim:{value:.35},uExp:{value:1},
  uSh:{value:null},uShM:{value:new T.Matrix4()},uShK:{value:1},uShC:V(),uShR:{value:100},
  uCam:V(),uDr:V(),uDrR:{value:6},uCamD:{value:20},uFadeOn:{value:1},
  uWat:{value:new T.Vector4(-1e5,0,0,0)},uWc:C('#1f8fb0'),uWs:C('#7fe0ea'),uUnder:{value:0},
  uBend:{value:null},uBendW:{value:new T.Vector4(0,0,120,0)},uWave:{value:null},uPaint:{value:null},uPCol:{value:null},uPPat:{value:null},uPs:{value:1},uPaintW:{value:new T.Vector4(0,0,800,0)},
  uRes:{value:new T.Vector2(1,1)}};
export const HEAD=`precision highp float;precision highp int;
uniform float uT,uFogD,uGlow,uRim,uExp,uShK,uShR,uDrR,uCamD,uFadeOn,uUnder,uKind,uSunR;uniform vec3 uL,uSun,uSkyT,uSkyH,uAmb,uGnd,uFogC,uSunC,uShC,uCam,uDr,uWc,uWs;uniform mat4 uShM;uniform vec4 uWat,uBendW,uPaintW;uniform vec2 uRes;uniform sampler2D uBend,uWave,uPaint,uPCol,uPPat;uniform float uPs;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec2 bendUV(vec3 P){return fract(P.xz/uBendW.z);}
float bendK(vec3 P){vec2 d=abs(P.xz-uBendW.xy)/uBendW.z;return smoothstep(.49,.40,max(d.x,d.y));}
float paintK(vec3 P){vec2 d=abs(P.xz-uPaintW.xy)/uPaintW.z;return smoothstep(.495,.44,max(d.x,d.y));}
vec4 paintAt(vec3 P){return texture(uPaint,fract(P.xz/uPaintW.z))*paintK(P);}
`;
export const LIGHT=`uniform highp sampler2DShadow uSh;
float shadow(vec3 P,vec3 n){vec3 d=P-uShC;float e=1.-smoothstep(.8,.98,length(d.xz)/uShR);if(e<=0.||uShK<=0.)return 1.;P+=n*uShR*.0022;vec4 q=uShM*vec4(P,1.);vec3 s=q.xyz*.5+.5;s.z-=.0009;float t=1./2048.,a=0.;
 a+=texture(uSh,s+vec3(-.6*t,-1.2*t,0.));a+=texture(uSh,s+vec3(1.2*t,-.6*t,0.));a+=texture(uSh,s+vec3(.6*t,1.2*t,0.));a+=texture(uSh,s+vec3(-1.2*t,.6*t,0.));return mix(1.,a*.25,e*uShK);}
vec3 skyG(vec3 d){float y=max(d.y,0.);vec3 c=mix(uSkyH,uSkyT,smoothstep(0.,.55,y));return mix(c,uFogC,smoothstep(.10,.0,d.y));}
vec3 lit(vec3 a,vec3 n,vec3 P,float sh,float em,float gloss){
 vec3 v=normalize(uCam-P);float d=dot(n,uL);float k=smoothstep(-.12,.55,d)*sh;vec3 amb=mix(uGnd,uAmb,n.y*.5+.5);
 vec3 c=a*(amb+uSun*k);float f=1.-max(dot(n,v),0.);f*=f*f;c+=uSkyH*f*uRim*(.35+.65*k)*(.4+a);
 if(gloss>0.){vec3 h=normalize(uL+v);float s=dot(n,h);c+=uSun*gloss*smoothstep(.965,.985,s)*sh*.8;c+=uSkyH*gloss*f*.5;}
 return mix(c,a*(1.15+uGlow*.5),em);}
vec3 haze(vec3 c,vec3 P){vec3 d=P-uCam;float l=length(d);d/=max(l,.001);float f=1.-exp(-pow(l*uFogD,1.6));f*=mix(1.,.65,smoothstep(0.,.35,d.y));c=mix(c,skyG(d),f);
 if(uUnder>.5){float w=1.-exp(-l*.0044/ max(uDrR*.12,.8));vec3 wc=uWc*mix(.85,1.6,smoothstep(-.6,.8,d.y));c=mix(c*mix(vec3(1.),uWs*1.1,.35),wc,w);}
 return c;}
vec3 caus(vec3 P){if(P.y>uWat.x||uWat.y<.5)return vec3(0.);vec2 p=P.xz*.13;float a=0.;for(int i=0;i<2;i++){p=p*1.35+vec2(uT*.22,-uT*.17);vec2 q=fract(p)-.5;vec2 o=h22(floor(p))-.5;a+=smoothstep(.12,.0,abs(length(q-o*.3)-.33));}return uWs*a*.10*smoothstep(uWat.x-90.,uWat.x-1.,P.y);}
float gA=1.;vec4 outc(vec3 c,float a){c*=uExp;c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)*.55);c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));return vec4(c,a*gA);}
// anything that comes between you and the dragon melts away
void fadeM(vec3 P,float mg){if(uFadeOn<.5)return;vec3 d=uDr-uCam;float L=length(d);d/=L;vec3 q=P-uCam;float t=dot(q,d);if(t>L-uDrR*mg)return;float r=length(q-d*t);float k=smoothstep(uDrR*1.2,uDrR*.8,r*L/max(t+uDrR*.4,.1));k=max(k,smoothstep(uDrR*.55,uDrR*.25,length(q)));if(k>.0){vec2 g=floor(mod(gl_FragCoord.xy,2.));gA=1.-k*.93+(g.x*.5+g.y*.25-.375+.5*g.x*g.y*-.5)*.13;if(gA<.06)discard;}}
void fade(vec3 P){fadeM(P,.38);}
`;
export const share=o=>Object.assign({},U,o);
export function mat(vs,fs,o={}){const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:share(o.u||{}),vertexShader:HEAD+(o.def||'')+vs,fragmentShader:HEAD+LIGHT+(o.def||'')+'layout(location=0) out vec4 O;\n'+fs,transparent:!!o.tr,depthWrite:o.dw??!o.tr,depthTest:o.dt??true,side:o.side??T.FrontSide,blending:o.add?T.AdditiveBlending:T.NormalBlending});if(o.a2c)m.alphaToCoverage=true;return m}
export function smat(vs,o={}){return new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:share(o.u||{}),vertexShader:HEAD+'#define SHADOW 1\n'+(o.def||'')+vs,fragmentShader:'precision highp float;layout(location=0) out vec4 O;void main(){O=vec4(1.);}',side:o.side??T.FrontSide,colorWrite:false})}

export class View{
  constructor(canvas,lite){
    this.lite=lite;const r=this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',stencil:false});r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.sortObjects=true;r.info.autoReset=false;
    this.scene=new T.Scene();this.shs=new T.Scene();this.cam=new T.PerspectiveCamera(60,1,.4,6000);
    for(const s of[this.scene,this.shs])s.matrixWorldAutoUpdate=true;
    const n=this.shN=2048,d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.magFilter=d.minFilter=T.LinearFilter;this.rt=new T.WebGLRenderTarget(n,n,{depthTexture:d,format:T.RGBAFormat});U.uSh.value=d;
    this.lc=new T.OrthographicCamera(-1,1,1,-1,1,2000);this.scale=1;this.fsS=new T.Scene();this.fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.fs=new T.Mesh(g);this.fs.frustumCulled=false;this.fsS.add(this.fs);
    // the sky: a clean gradient, a big soft sun or moon, and one idea per land
    const sky=new T.Mesh(g.clone(),mat(`out vec3 vD;uniform mat4 uIV;void main(){gl_Position=vec4(position.xy,.99999,1.);vec4 a=uIV*vec4(position.xy,1.,1.);vD=a.xyz/a.w-uCam;}`,`in vec3 vD;float vw(vec2 s,vec2 m,vec2 o){return mix(vn(s*m+o),vn((s-vec2(6.28318,0.))*m+o),smoothstep(2.2,3.14159,s.x));}vec3 aur(float X,float y){float x=X*2.+vn(vec2(X*3.,uT*.05))*1.5;float b=vn(vec2(x*2.,uT*.12)),h=.22+.16*b;float r=smoothstep(h,h+.03,y)*exp(-(y-h)*7.)*(.55+.45*vn(vec2(x*24.,uT*.6)));return mix(vec3(.15,1.,.6),vec3(.65,.25,1.),clamp((y-h)*3.,0.,1.))*r;}void main(){vec3 d=normalize(vD);vec3 c=skyG(d);float m=dot(d,uL);int k=int(uKind+.5);float y=d.y;
 vec2 sp=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));
 if(k==1||k==2||k==5){vec2 q=sp*vec2(26.,30.);vec2 i=floor(q),f=fract(q)-.5;vec2 h=h22(i+3.7);float r=length((f-(h-.5)*.6)*vec2(max(cos(sp.y),.25),1.)),s=.035+.09*pow(h.x,9.);float w=fwidth(q.y)*.8;c+=vec3(1.,.95,.85)*smoothstep(s+w,s-w*.3,r)*step(.45,h.y)*(.6+.4*sin(uT*2.+h.x*40.))*(k==5?1.:smoothstep(.02,.2,y));}
 if(k==2)c+=mix(aur(sp.x,y),aur(sp.x-6.28318,y),smoothstep(2.2,3.14159,sp.x));
 if(k==3){float a=atan(dot(d,normalize(cross(uL,vec3(0.,1.,0.)))),d.y-uL.y);float r=smoothstep(-.05,.05,sin(a*14.+uT*.06));c=mix(c,c*1.10+uSunC*.05,r*smoothstep(-.02,.2,y)*.7);}
 if(k==4){float s=vw(sp,vec2(2.,7.),vec2(uT*.01,0.))*.6+y*2.4;float b=abs(fract(s*2.2)-.5)*2.;c=mix(c,mix(uSunC,uSkyT*1.2,.4),smoothstep(.62,.66,b)*.28*smoothstep(0.,.15,y));}
 if(k==5){float n=vw(sp,vec2(2.2),vec2(7.))*.6+vw(sp,vec2(5.),vec2(uT*.01,3.))*.4;c+=mix(vec3(.5,.1,.8),vec3(.05,.5,.9),vw(sp,vec2(1.3),vec2(0.)))*smoothstep(.45,.8,n)*.55;}
 if(k==6){vec2 q=vec2(sp.x*5.0930,y*9.);float ch=step(.5,fract((floor(q.x)+floor(q.y))*.5));c=mix(c,c*1.12+vec3(.03),ch*smoothstep(.02,.3,y));}
 float sr=uSunR,ang=acos(clamp(m,-1.,1.));if(sr>0.){float w=max(fwidth(ang),.0008);c+=uSunC*exp(-ang*5.)*.18;c=mix(c,uSunC*1.25,smoothstep(sr+w,sr-w,ang));}
 if(uUnder>.5)c=uWc*mix(.85,1.6,smoothstep(-.6,.8,d.y));
 O=outc(c,1.);}`,{u:{uIV:this.iv={value:new T.Matrix4()}},dw:false}));sky.frustumCulled=false;sky.renderOrder=50;this.scene.add(sky);
    this.size()}
  size(){fit();const w=VP.w,h=VP.h,d=Math.min(devicePixelRatio||1,this.lite?2:3)*this.scale;this.r.setPixelRatio(d);this.r.setSize(w,h,false);this.cam.aspect=w/h;U.uRes.value.set(w*d,h*d)}
  pass(m,rt){this.fs.material=m;this.r.setRenderTarget(rt);this.r.render(this.fsS,this.fsC)}
  shadow(c,R){const l=this.lc,L=U.uL.value;const st=2*R/this.shN;l.left=l.bottom=-R;l.right=l.top=R;l.near=1;l.far=R*7;l.position.copy(c).addScaledVector(L,R*3.5);l.up.set(0,0,1);l.lookAt(c);l.updateMatrixWorld();// snap to texels so shadows never crawl
    const e=l.matrixWorld.elements,x=c.x*e[0]+c.y*e[1]+c.z*e[2],y=c.x*e[4]+c.y*e[5]+c.z*e[6],dx=Math.round(x/st)*st-x,dy=Math.round(y/st)*st-y;l.position.x+=e[0]*dx+e[4]*dy;l.position.y+=e[1]*dx+e[5]*dy;l.position.z+=e[2]*dx+e[6]*dy;l.updateMatrixWorld();l.updateProjectionMatrix();U.uShM.value.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse);U.uShC.value.copy(c);U.uShR.value=R;
    this.r.setRenderTarget(this.rt);this.r.clear();this.r.render(this.shs,l)}
  frame(){const c=this.cam;c.updateMatrixWorld();c.updateProjectionMatrix();U.uCam.value.setFromMatrixPosition(c.matrixWorld);this.iv.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse);this.r.info.reset();this.r.setRenderTarget(null);this.r.clear();this.r.render(this.scene,c)}
}
