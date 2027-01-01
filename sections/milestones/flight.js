// Perspective projection in normalized viewport coordinates. A record never
// fades in: it is born behind the chest at a tiny scale, then physically
// emerges from the robot silhouette. A late bend sends it beyond an edge.
export const SPACING=.245;
export const READ_DEPTH=.66;
export const MAX_DEPTH=1.15;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const routes=[
 // desktop dx,dy; mobile dx,dy, scale; final exit
 [-.31,.025,-.245,.265,1,'left'],
 [ .31,.10, .245,.285,1,'right'],
 [-.285,-.19,-.30,-.17,.79,'top'],
 [ .29,.19, .245,.28,1,'bottom'],
 [-.31,.16,-.245,.30,1,'bottom'],
 [ .29,-.18, .30,-.17,.79,'top'],
 [-.32,-.035,-.245,.26,1,'left'],
 [ .32,.01, .245,.255,1,'right'],
 [-.29,-.18,-.30,-.17,.79,'top'],
 [ .30,.16, .245,.30,1,'bottom'],
 [-.31,.05,-.245,.27,1,'left'],
 [ .29,-.19, .30,-.17,.79,'top'],
 [-.29,.19,-.245,.30,1,'bottom'],
 [ .31,.06, .245,.27,1,'right']
];
export function flight(index,u,phone,w,h,baseWidth,aspect=1.25){
 if(u<0||u>MAX_DEPTH)return null;
 const route=routes[index%routes.length];
 const dx=route[phone?2:0],dy=route[phone?3:1];
 const exit=route[5],originY=phone?.39:.49;
 // Reciprocal depth, rather than an opacity or flat scale tween.
 const distance=t=>1/Math.max(.23,1.65-1.2*t)-1/1.65;
 const p=distance(u)/distance(READ_DEPTH);
 const spill=Math.max(0,p-1);
 // Spread the early trajectories so incoming cards peek out from behind
 // the silhouette sooner, while retaining the same reading position.
 const spread=p+.22*Math.sin(Math.PI*clamp(p));
 // Straight at the reading plane; curve up/down or sideways only once close.
 let x=.5+dx*spread,y=originY+dy*spread;
 if(exit==='left'||exit==='right'){
  x+=Math.sign(dx)*.16*spill**1.45;
  y=originY+dy*(spread-.66*spill)
 }else{
  y+=(exit==='top'?-1:1)*.23*spill**1.5;
  x=.5+dx*(spread-.42*spill)
 }
 const limit=phone?1.62:1.82;
 const zoom=Math.min(limit,.065+.935*p)*(phone?route[4]:1);
 const halfW=baseWidth*zoom/(2*w),halfH=baseWidth/aspect*zoom/(2*h);
 // Cards can disappear only after they have gone past the extended viewport.
 const off=x+halfW<-.06||x-halfW>1.06||y+halfH<-.06||y-halfH>1.06;
 if(off)return null;
 const sign=Math.sign(dx);
 const tilt=sign*(-13*(1-clamp(p))+7*clamp(spill,.0,1))+(exit==='top'?-4:exit==='bottom'?4:0)*clamp(p);
 const yaw=sign*(24*(1-clamp(p))-15*clamp(spill));
 // The rear deck is physically below the transparent robot canvas. Move to
 // the front only once the card has cleared the opaque face/chest area.
 const outside=phone
  ? x+halfW<.395||x-halfW>.605||y-halfH>.52||y+halfH<.145
  : x+halfW<.37||x-halfW>.63||y-halfH>.75||y+halfH<.19;
 const front=u>.49&&outside;
 const coverage=Math.max(0,Math.min(1,x+halfW)-Math.max(0,x-halfW))*Math.max(0,Math.min(.91,y+halfH)-Math.max(.055,y-halfH))/(4*halfW*halfH);
 const clickable=front&&coverage>.28&&zoom>.47;
 return {x,y,zoom,tilt,yaw,front,clickable,p,coverage,exit}
}
