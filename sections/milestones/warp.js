// Lightweight scroll-driven projected particles. No second WebGL context,
// no infinite animation loop; canvas is updated only by the Vault scroll RAF.
export function warp(canvas){
 let ctx=canvas.getContext('2d'),width=0,height=0,ratio=1;
 const rnd=i=>{const f=Math.sin(i*127.13+47.7)*43758.5453;return f-Math.floor(f)};
 const stars=Array.from({length:100},(_,i)=>({
  angle:rnd(i*5+1)*Math.PI*2,phase:rnd(i*5+2),radius:.68+rnd(i*5+3)*.55,color:rnd(i*5+4),
  strength:.15+rnd(i*5+5)*.68
 }));
 function render(travel,phone,approach){
  if(!ctx)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,1.5);
  if(width!==w||height!==h||ratio!==dpr){width=w;height=h;ratio=dpr;canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const cx=w*.5,cy=h*(phone?.39:.49),radius=Math.hypot(w,h)*.52;
  const projection=t=>.022+(1/Math.max(.07,1.08-t)-1/1.08)*.12;
  const phase=(travel*.39)%1;
  // A series of receding circular aperture outlines.
  for(let i=0;i<5;i++){
   const d=(i/5+phase+1)%1,r=projection(d)*radius;
   ctx.strokeStyle='rgba(170,198,245,'+(.13*Math.min(1,d*3)*(1-d)*approach)+')';
   ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,r,r*(phone?1.35:.88),0,0,Math.PI*2);ctx.stroke()
  }
  const count=phone?58:100;
  for(let i=0;i<count;i++){
   const s=stars[i],d=(s.phase+travel*.26+10)%1;
   const r=projection(d)*radius*s.radius,tail=projection(Math.max(0,d-(.025+.055*d*d)))*radius*s.radius;
   const x=Math.cos(s.angle),y=Math.sin(s.angle)*(phone?1.22:.87);
   const a=s.strength*Math.min(1,d*3)*Math.min(1,(1-d)*8)*approach;
   ctx.strokeStyle=s.color>.62?'rgba(255,206,96,'+a*.58+')':'rgba(178,208,255,'+a*.60+')';
   ctx.lineWidth=.6+d*1.7;ctx.lineCap='round';ctx.beginPath();
   ctx.moveTo(cx+x*tail,cy+y*tail);ctx.lineTo(cx+x*r,cy+y*r);ctx.stroke();
   if(d>.56&&d<.94){ctx.fillStyle='rgba(235,244,255,'+a*.38+')';ctx.beginPath();ctx.arc(cx+x*r,cy+y*r,1.1+d*.7,0,Math.PI*2);ctx.fill()}
  }
 }
 return {render}
}
