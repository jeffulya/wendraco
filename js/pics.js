// Pictures to go with the words, so the game can be followed without reading. The large ones were photographed in the game itself.
const BR='fire frost bloom bubble spark wind dust steam magma hail stone sweet void shrink swell song prism tide ink split comet'.split(' ');
const N=[...BR.flatMap(b=>[1,2,3].map(l=>b+l)),...'paint tfire tbloom boulder neon twind tsweet tfrost float land giant crea sky wonder'.split(' ').map(x=>x+1)],C=9,RW=Math.ceil(N.length/C),SRC=new URL('pics.webp',import.meta.url).href;
{const s=document.createElement('style');s.textContent=`.pc{display:block;aspect-ratio:4/3;border-radius:14px;background:#8fd0ff url(${SRC}) calc(var(--x)*100%) calc(var(--y)*100%)/${C*100}% ${RW*100}% no-repeat;position:relative;flex:none}`;document.head.append(s);const m=new Image();m.src=SRC;m.decode?.().catch(()=>{});const k=document.createElement('i');k.className='pc';k.style.cssText='position:fixed;left:0;top:0;width:3px;opacity:.02;pointer-events:none;border-radius:0;z-index:0';document.body.append(k)}
const K='stroke="#2b2348" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"',sv=x=>`<svg class="gy" viewBox="0 0 36 36" fill="none" ${K} aria-hidden="true">${x}</svg>`,S='#ffd23f',R='#ff5a4e',B='#8fd0ff',G='#8fd45c',W='#fffaf0';
export const GY={
 spark:`<path d="M17 4c1.500 8 4 10.500 12 12-8 1.500-10.500 4-12 12-1.500-8-4-10.500-12-12 8-1.500 10.500-4 12-12z" fill="${S}"/><path d="M28.500 23.500c.6 3.100 1.400 3.900 4.500 4.500-3.100.6-3.900 1.400-4.500 4.500-.6-3.100-1.400-3.900-4.500-4.500 3.100-.6 3.900-1.400 4.500-4.500z" fill="${R}" stroke-width="2"/>`,
 flame:`<path d="M18 3c2 6 10 9 10 18a10 10 0 0 1-20 0c0-5 3-7 4-11 2 2 3 3 3 5 2-3 4-7 3-12z" fill="${R}"/><path d="M18 18c1 3 4.500 4 4.500 8a4.500 4.500 0 0 1-9 0c0-3.500 3.500-5 4.500-8z" fill="${S}" stroke="none"/>`,
 wings:`<path d="M4 12c7-6 12-5 14 2 2-7 7-8 14-2-3 1-5 3-5 7-4-1-7 1-9 5-2-4-5-6-9-5 0-4-2-6-5-7z" fill="${B}"/>`,
 all:`<path d="M3 15c5-5 9-5 12-1l1-5c0-4 6-4 6 0l-1 5c3-4 7-4 12 1-5 0-8 2-10 6-1 5-2 8 2 11-7 0-9-5-8-11-3-4-8-6-14-6z" fill="${G}"/>`,
 head:`<path d="M9 9 6 3M20 8l3-5M6 17c0-6 4-9 9-9 7 0 9 5 15 7 3 1 2 6-2 7-4 2-6 6-12 6S6 24 6 17z" fill="${G}"/><circle cx="17" cy="15.500" r="1.800" fill="#2b2348" stroke="none"/><path d="M19 22c3 1 6 0 9-1"/>`,
 back:`<path d="M3 27c5-13 23-15 30-2z" fill="${G}"/><path d="m9 18 1-7 6 3.500M16 14.500l4-7 4 7.500M25 15.500l6-3v8" fill="${S}"/>`,
 legs:`<path d="M12 4v12c0 5-4 6-4 11h13c0-4-2-5-2-10V4z" fill="${G}"/><path d="M8 27v4M14 27v4M20.500 27v4"/>`,
 tail:`<path d="M4 8c9-2 13 2 12 8s2 9 7 8" stroke-width="6.500"/><path d="M4 8c9-2 13 2 12 8s2 9 7 8" stroke="${G}" stroke-width="2.600"/><path d="m22 18 11 7-10 6 2-6.500z" fill="${S}"/>`,
 look:`<circle cx="15" cy="15" r="10" fill="${B}"/><path d="m23 23 9 9" stroke-width="5"/><path d="M10 14c1-3 3-4 5-4" stroke="${W}"/>`,
 egg:`<path d="M18 4c6 0 11 9 11 17a11 11 0 0 1-22 0C7 13 12 4 18 4z" fill="${W}"/><path d="m8 20 5-4 4 5 5-5 6 4" /><circle cx="17" cy="10.500" r="1.800" fill="${R}" stroke="none"/><circle cx="22" cy="26" r="2.200" fill="${B}" stroke="none"/>`,
 book:`<path d="M18 9c-4-4-9-4-14-3v22c5-1 10-1 14 3 4-4 9-4 14-3V6c-5-1-10-1-14 3z" fill="${W}"/><path d="M18 9v22"/><path d="M8 13c2-.5 4 0 6 1M8 18c2-.5 4 0 6 1" stroke-width="2"/><circle cx="25" cy="17" r="3.500" fill="${G}" stroke-width="2"/>`,
 tap:`<path d="M13 18V9a2.800 2.800 0 0 1 5.600 0v7l8 2c3 1 4 3 3.400 6l-1 5c-.5 2-2 3-4 3h-6c-2 0-3-.6-4.500-2.200L8 23c-1.500-2 1-4.500 3-3z" fill="${W}"/><path d="M8 9a8 8 0 0 1 16 0" stroke="${S}"/>`,
 grow:`<path d="M18 32V17" /><path d="M18 19C17 11 11 8 5 9c0 7 5 11 13 10zM18 16c0-7 6-11 13-10 0 7-5 11-13 10z" fill="${G}"/>`,
 roll:`<path d="M31 18a13 9 0 1 1-6-7.500"/><path d="m26 3 .500 8.500-8.500-1" /><circle cx="18" cy="18" r="3.600" fill="${G}"/>`,
 loop:`<path d="M3 30h11a12 12 0 1 1 8 0h9"/><path d="m27 25 6 5-6 4"/><circle cx="18" cy="18.500" r="3.600" fill="${G}"/>`,
 whip:`<path d="M30 30V16a8 8 0 0 0-16 0v10"/><path d="m8 21 6 7 6-7"/>`,
 drill:`<path d="M5 6c9 4 17 4 26 0M8 14c7 3 13 3 20 0M12 21c4 2 8 2 12 0M15.500 28c2 1 3 1 5 0"/>`,
 door:`<circle cx="18" cy="18" r="13" fill="${B}"/><circle cx="18" cy="18" r="7.500" fill="${W}"/>`,
 up:`<path d="M18 31V9M8 18 18 7l10 11" stroke-width="5.500"/><path d="M18 31V9M8 18 18 7l10 11" stroke="${S}" stroke-width="2"/>`,
 keep:`<path d="M18 31C7 24 3 18 4 12c1-7 11-8 14-1 3-7 13-6 14 1 1 6-3 12-14 19z" fill="${R}"/>`,
 copy:`<rect x="5" y="5" width="19" height="19" rx="4" fill="${B}"/><rect x="12" y="12" width="19" height="19" rx="4" fill="${W}"/>`,
 home:`<path d="M4 18 18 5l14 13M8 16v15h20V16" fill="${W}"/><path d="M15 31v-9h6v9" fill="${S}"/>`,
 help:`<circle cx="18" cy="18" r="14" fill="${W}"/><path d="M13 14c0-7 11-6 10 0-.5 3-5 3-5 7M18 26.500v.2"/>`,
 land:`<path d="M3 29 13 9l7 12 4-6 9 14z" fill="${G}"/>`,
 twohand:`<path d="M9 20v-9a2.600 2.600 0 0 1 5.200 0v7M14.200 18v-9a2.600 2.600 0 0 1 5.200 0v9l6 1.500c3 1 4 3 3.400 6l-1 3c-.5 2-2 3-4 3h-6c-4 0-6-4-8.600-10" fill="${W}"/><path d="M25 7h7M28.500 3.500 32 7l-3.500 3.500" stroke="${R}"/>`};
export const gy=k=>sv(GY[k]||'');
// 'b:fire2' a breath, 't:paint' a kind of magic, 'g:sky' a great gift, 'i:tap' a small drawing
export const pic=(k,c='')=>{if(!k)return'';const[t,n]=k.split(':');if(t==='i')return gy(n);let i=N.indexOf(/\d$/.test(n)?n:n+1);if(i<0)return'';return`<i class="pc ${c}" style="--x:${(i%C)/(C-1)};--y:${Math.floor(i/C)/(RW-1)}"></i>`};
// how deep a breath has gone, in flames
export const flames=n=>[1,2,3].map(i=>`<svg class="fl${i>n?' no':''}" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3c2 6 10 9 10 18a10 10 0 0 1-20 0c0-5 3-7 4-11 2 2 3 3 3 5 2-3 4-7 3-12z"/></svg>`).join('');
export const label=(b,k)=>{if(!b||b.querySelector('.gy'))return;const t=b.textContent;b.innerHTML=gy(k);b.append(t)};
