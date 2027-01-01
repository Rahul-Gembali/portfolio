// Lightweight scroll-driven projected particles. No second WebGL context,
// no infinite animation loop; canvas is updated only by the Vault scroll RAF.
export function warp(canvas){
 let ctx=canvas.getContext('2d'),width=0,height=0,ratio=1;
 const rnd=i=>{const f=Math.sin(i*127.13+47.7)*43758.5453;return f-Math.floor(f)};
 const stars=Array.from({length:100},(_,i)=>({
  cos:Math.cos(rnd(i*5+1)*Math.PI*2),sin:Math.sin(rnd(i*5+1)*Math.PI*2),phase:rnd(i*5+2),radius:.68+rnd(i*5+3)*.55,color:rnd(i*5+4),
  strength:.15+rnd(i*5+5)*.68
 }));
 const projection=t=>.022+(1/Math.max(.07,1.08-t)-1/1.08)*.12;
 let previousTravel,previousPhone,previousApproach;
 function render(travel,phone,approach,w,h){
  if(!ctx)return;
  if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,1.5);
  const resized=width!==w||height!==h||ratio!==dpr;
  if(!resized&&travel===previousTravel&&phone===previousPhone&&approach===previousApproach)return;
  previousTravel=travel;previousPhone=phone;previousApproach=approach;
  if(resized){width=w;height=h;ratio=dpr;canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const cx=w*.5,cy=h*(phone?.39:.49),radius=Math.hypot(w,h)*.52;
  const phase=(travel*.39)%1;
  // A series of receding circular aperture outlines.
  for(let i=0;i<5;i++){
   const d=(i/5+phase+1)%1,r=projection(d)*radius;
   ctx.strokeStyle='rgba(170,198,245,'+(.13*Math.min(1,d*3)*(1-d)*approach)+')';
   ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,r,r*(phone?1.35:.88),0,0,Math.PI*2);ctx.stroke()
  }
  const count=phone?58:100;ctx.lineCap='round';
  for(let i=0;i<count;i++){
   const s=stars[i],d=(s.phase+travel*.26+10)%1;
   const r=projection(d)*radius*s.radius,tail=projection(Math.max(0,d-(.025+.055*d*d)))*radius*s.radius;
   const x=s.cos,y=s.sin*(phone?1.22:.87);
   const a=s.strength*Math.min(1,d*3)*Math.min(1,(1-d)*8)*approach;
   const x0=cx+x*tail,y0=cy+y*tail,x1=cx+x*r,y1=cy+y*r;
   // Both endpoints outside the same edge cannot contribute a visible
   // pixel (include generous margin for the line width and star radius).
   if(a<=0||(x0< -6&&x1< -6)||(x0>w+6&&x1>w+6)||(y0< -6&&y1< -6)||(y0>h+6&&y1>h+6))continue;
   ctx.strokeStyle=s.color>.62?'rgba(255,206,96,'+a*.58+')':'rgba(178,208,255,'+a*.60+')';
   ctx.lineWidth=.6+d*1.7;ctx.beginPath();
   ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
   if(d>.56&&d<.94){ctx.fillStyle='rgba(235,244,255,'+a*.38+')';ctx.beginPath();ctx.arc(x1,y1,1.1+d*.7,0,Math.PI*2);ctx.fill()}
  }
 }
 return {render}
}
