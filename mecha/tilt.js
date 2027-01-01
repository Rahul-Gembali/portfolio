// Work in screen coordinates. Project world up onto the device axes, so
// turning past vertical doesn't cause the 180 degree Euler-angle jump.
const rad=Math.PI/180;
export function screenTilt(x,y,z,angle){
  const a=angle*rad,c=Math.cos(a),s=Math.sin(a);
  const right=x*c-y*s,top=x*s+y*c;
  return {
    roll:Math.atan2(-right,Math.hypot(top,z))/rad,
    pitch:Math.atan2(top,z)/rad
  }
}
export function orientationTilt(beta,gamma,angle){
  const b=beta*rad,g=gamma*rad;
  return screenTilt(-Math.sin(g)*Math.cos(b),Math.sin(b),Math.cos(g)*Math.cos(b),angle)
}
export function response(delta,limit){
  const degrees=((delta+540)%360)-180;
  const t=Math.min(1,Math.max(0,(Math.abs(degrees)-1.5)/(limit-1.5)));
  return Math.sign(degrees)*t*(1.18-.18*t)
}

export function tiltControls({onReset,onEnable,onModeChange=()=>{}}){
  const button=document.getElementById('tilt'),center=document.getElementById('centerTilt');
  const group=document.getElementById('motion'),message=document.getElementById('motionStatus');
  const orientation=window.DeviceOrientationEvent,motion=window.DeviceMotionEvent;
  const currentAngle=()=>screen.orientation?.angle??window.orientation??0;
  const target={x:0,y:0};
  let active=false,pending=false,needsPermission=false,which='',neutral=null,last=null,angle=0;
  let authorized=false,token=0,polarity=0,timer,fallbackTimer,notice,rotationTimer,previousTime=0;

  function show(text,ms=2400){
    clearTimeout(notice);
    message.textContent=text;
    message.hidden=!text;
    if(text&&ms)notice=setTimeout(()=>message.hidden=true,ms)
  }
  function sync(){
    button.setAttribute('aria-pressed',String(active||pending));
    button.setAttribute('aria-busy',String(pending));
    button.querySelector('span').textContent=pending?(needsPermission?'Enable tilt':'Tilt wait'):active?'Tilt on':'Tilt';
    center.hidden=!active;
    document.body.classList.toggle('tilting',active||pending);
    onModeChange(active||pending)
  }
  function resetTarget(){
    target.x=target.y=0;
    previousTime=0;
    onReset()
  }
  function recenter(){
    neutral=last;
    resetTarget();
    show('Tilt centered',1300)
  }
  function reading(sample,source){
    if(document.hidden||rotationTimer||(!active&&!pending)||angle!==currentAngle())return;
    last=sample;
    if(!neutral){
      neutral=sample;
      which=source;
      clearTimeout(timer);clearTimeout(fallbackTimer);
      if(source==='orientation')window.removeEventListener('devicemotion',gravity);
      else window.removeEventListener('deviceorientation',attitude);
      pending=needsPermission=false;active=true;
      resetTarget();sync();
      show('Tilt only · Tap the target to recenter')
    }
    const now=performance.now();
    const dt=previousTime?Math.min(250,now-previousTime):0;
    previousTime=now;
    const factor=1-Math.exp(-dt/(which==='gravity'?105:42));
    const x=response(sample.roll-neutral.roll,23);
    // Downward device pitch maps to negative Y in the viewer.
    const y=response(neutral.pitch-sample.pitch,21);
    target.x+=(x-target.x)*factor;
    target.y+=(y-target.y)*factor;
    // Some browsers stop sending events while the phone is still.
    // Store the final goal so the animation can finish settling.
    goalX=x;goalY=y
  }
  let goalX=0,goalY=0;
  function attitude(e){
    if(Number.isFinite(e.beta)&&Number.isFinite(e.gamma))
      reading(orientationTilt(e.beta,e.gamma,angle),'orientation')
  }
  function gravity(e){
    const a=e.accelerationIncludingGravity;
    if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;
    const length=Math.hypot(a.x,a.y,a.z);
    if(length<6||length>14)return;
    // DeviceMotion gravity signs can differ between platforms.
    if(!polarity){
      const sample=screenTilt(a.x,a.y,a.z,angle);
      polarity=Math.cos((sample.pitch-45)*rad)>=0?1:-1
    }
    reading(screenTilt(a.x*polarity,a.y*polarity,a.z*polarity,angle),'gravity')
  }
  function detach(){
    window.removeEventListener('deviceorientation',attitude);
    window.removeEventListener('devicemotion',gravity);
    clearTimeout(timer);clearTimeout(fallbackTimer);clearTimeout(rotationTimer);rotationTimer=0;
    neutral=last=null;polarity=0;which='';
    goalX=goalY=0;resetTarget()
  }
  function stop(reason){
    token++;
    authorized=active=pending=needsPermission=false;
    detach();sync();show(reason)
  }
  function listen(){
    if(document.hidden)return;
    angle=currentAngle();
    // Do not silently switch to touch if mobile sensors start late, e.g.
    // following a tab restore or browser permission change. The selected
    // mode stays on until the user deliberately turns it off.
    const waiting=()=>{if(!neutral&&(active||pending))show(needsPermission?'Tap Enable tilt to allow motion':'Waiting for motion · Tap Tilt to use touch',4500)};
    if(orientation){
      window.addEventListener('deviceorientation',attitude);
      // Prefer attitude data, but try gravity promptly on phones whose
      // browser provides only DeviceMotion.
      if(motion)fallbackTimer=setTimeout(()=>{if(!neutral)window.addEventListener('devicemotion',gravity)},450)
    }else if(motion)window.addEventListener('devicemotion',gravity);
    timer=setTimeout(waiting,4000)
  }
  async function activate(automatic=false){
    if(active||pending)return;
    if(!window.isSecureContext||(!orientation&&!motion)){
      if(!automatic)show('Tilt unavailable here · Drag to aim');return
    }
    const api=orientation??motion;
    // Some browsers expose requestPermission even with permission already
    // granted. Default to passive listening, which never opens a prompt.
    // If a gesture is really required, the selected button offers it.
    if(automatic&&typeof api.requestPermission==='function'){
      const request=++token;
      pending=needsPermission=authorized=true;
      sync();onEnable();
      show('Tap Enable tilt to allow motion',3200);
      listen();
      if(navigator.permissions?.query){
        Promise.all(['accelerometer','gyroscope'].map(name=>navigator.permissions.query({name}))).then(results=>{
          if(token===request&&pending&&needsPermission&&results.every(result=>result.state==='granted')){
            needsPermission=false;sync();show('Hold your phone steady',2400)
          }
        }).catch(()=>{}) // Safari may not expose either permission descriptor.
      }
      return
    }
    const request=++token;
    pending=true;needsPermission=false;sync();
    try{
      // Request only after a deliberate tap, within the activation gesture.
      if(typeof api.requestPermission==='function'){
        const result=await api.requestPermission();
        if(token!==request)return;
        if(result!=='granted'){stop('Motion blocked · Use touch instead');return}
      }
      authorized=true;onEnable();
      show('Hold your phone steady',0);
      listen()
    }catch{
      if(token===request)stop('Motion unavailable · Drag to aim')
    }
  }
  function toggle(){
    if(pending&&needsPermission){
      // The explicit tap is the only gesture that invokes permission.
      token++;authorized=pending=needsPermission=false;detach();
      activate(false);return
    }
    if(active||pending){stop("Touch control");return}
    activate(false)
  }
  function rotated(){
    if(!authorized||document.hidden)return;
    detach();
    show('Hold steady to recenter',0);
    rotationTimer=setTimeout(()=>{rotationTimer=0;listen()},420)
  }
  function suspend(){
    if(authorized)detach();
  }
  function resume(){
    if(authorized&&!neutral&&!document.hidden){
      detach();listen()
    }
  }
  const mobile=matchMedia('(pointer: coarse)').matches||navigator.userAgentData?.mobile===true||
    (navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches);
  group.hidden=!(navigator.maxTouchPoints||mobile);
  if(!group.hidden){
    button.onclick=toggle;
    center.onclick=()=>{if(last){goalX=goalY=0;recenter()}};
    if(screen.orientation?.addEventListener)screen.orientation.addEventListener('change',rotated);
    else window.addEventListener('orientationchange',rotated);
    document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
    window.addEventListener('pagehide',suspend);
    window.addEventListener('pageshow',resume)
  }
  return {
    get active(){return active},
    get enabled(){return active||pending},
    stop:()=>stop(''),
    startDefault:()=>{if(mobile)activate(true)},
    recenter:()=>center.click(),
    apply(aim,dt){
      if(!active||!neutral)return;
      if(performance.now()-previousTime>45){
        const k=1-Math.exp(-dt*(which==='gravity'?10:24));
        target.x+=(goalX-target.x)*k;target.y+=(goalY-target.y)*k
      }
      aim.set(target.x,target.y)
    }
  }
}
