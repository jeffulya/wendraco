// The playing area. Usually the whole window; with "Play sideways" on in an upright window, it is turned a quarter to fill the screen lengthways.
export const VP={w:innerWidth,h:innerHeight,rot:false,side:false};
export function fit(){const W=innerWidth,H=innerHeight,r=VP.rot=VP.side&&H>W,b=document.body;VP.w=r?H:W;VP.h=r?W:H;b.style.width=VP.w+'px';b.style.height=VP.h+'px';document.documentElement.classList.toggle('rot',r)}
// where a pointer is inside the playing area
export const px=e=>VP.rot?e.clientY:e.clientX,py=e=>VP.rot?innerWidth-e.clientX:e.clientY;
