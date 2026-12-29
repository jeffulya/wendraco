// Small, fast simplex noise plus helpers used by the land, the food and the music.
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const seed=globalThis.__SEED??(Math.random()*1e9|0);
const P=new Uint8Array(512);{const r=rng(seed),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const GX=[1,-1,1,-1,1,-1,.4,-.4,.92,-.92,.92,-.92],GY=[.4,.4,-.4,-.4,1,1,1,1,.38,.38,-.38,-.38];
const F2=.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6;
export function noise(x,y){
  const s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),t=(i+j)*G2,x0=x-i+t,y0=y-j+t;
  const i1=x0>y0?1:0,j1=1-i1,x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;
  let n=0,g,q=.5-x0*x0-y0*y0;
  if(q>0){g=P[ii+P[jj]]%12;q*=q;n+=q*q*(GX[g]*x0+GY[g]*y0)}
  q=.5-x1*x1-y1*y1;if(q>0){g=P[ii+i1+P[jj+j1]]%12;q*=q;n+=q*q*(GX[g]*x1+GY[g]*y1)}
  q=.5-x2*x2-y2*y2;if(q>0){g=P[ii+1+P[jj+1]]%12;q*=q;n+=q*q*(GX[g]*x2+GY[g]*y2)}
  return 70*n;
}
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const hash2=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+seed|0;h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0};
