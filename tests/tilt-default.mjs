// Test phone auto-calibration, user opt-out, and the permission-gated path.
import assert from 'node:assert/strict';
import {tiltControls} from '../mecha/tilt.js';
Object.defineProperty(globalThis,'navigator',{value:{maxTouchPoints:1},configurable:true});
globalThis.matchMedia=()=>({matches:true});
globalThis.screen={orientation:Object.assign(new EventTarget(),{angle:0})};
function mount(api,motion){
  const elements=new Map();
  globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true,DeviceOrientationEvent:api,DeviceMotionEvent:motion});
  globalThis.document=Object.assign(new EventTarget(),{hidden:false,body:{classList:{toggle(){}}},
    getElementById(id){
      if(!elements.has(id)){
        const span={textContent:''};
        elements.set(id,{span,querySelector(){return span},setAttribute(){},click(){this.onclick?.()}});
      }
      return elements.get(id)
    }});
  let enables=0;
  const controls=tiltControls({onReset(){},onEnable(){enables++}});
  const emit=(beta,gamma)=>window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta,gamma}));
  const gravity=(x,y,z)=>window.dispatchEvent(Object.assign(new Event('devicemotion'),{accelerationIncludingGravity:{x,y,z}}));
  return {controls,elements,emit,gravity,enables:()=>enables};
}
const phone=mount({});
phone.controls.startDefault();
assert.equal(phone.controls.enabled,true,'default sensor subscription');
phone.emit(50,0);
assert.equal(phone.controls.active,true,'calibration activates automatically');
assert.equal(phone.enables(),1);
phone.controls.stop();
assert.equal(phone.controls.enabled,false);
phone.emit(55,13);
assert.equal(phone.controls.active,false,'opt-out stays off');
let requests=0;
const permission=mount({async requestPermission(){requests++;return 'granted'}});
permission.controls.startDefault();
assert.equal(requests,0,'no permission prompt on page load');
assert.equal(permission.controls.enabled,true,'tilt mode selected while awaiting permission');
assert.equal(permission.elements.get('tilt').span.textContent,'Enable tilt');
permission.elements.get('tilt').click();
await Promise.resolve();
assert.equal(requests,1,'permission requested only via tap');
permission.emit(50,0);
assert.equal(permission.controls.active,true);
permission.controls.stop();
const alreadyAllowed=mount({async requestPermission(){throw new Error('no prompt needed')}});
alreadyAllowed.controls.startDefault();
alreadyAllowed.emit(42,0);
assert.equal(alreadyAllowed.controls.active,true,'existing browser grant should activate without a click');
alreadyAllowed.controls.stop();
const delayed=mount({});
delayed.controls.startDefault();
assert.equal(delayed.elements.get('tilt').span.textContent,'Tilt wait');
await new Promise(resolve=>setTimeout(resolve,4200));
assert.equal(delayed.controls.enabled,true,'late sensors must not cancel default tilt');
assert.equal(delayed.controls.active,false,'no fabricated motion data');
delayed.emit(50,0);
assert.equal(delayed.controls.active,true,'late reading calibrates without a second tap');
delayed.controls.stop();

const motionOnly=mount({},{});
motionOnly.controls.startDefault();
await new Promise(resolve=>setTimeout(resolve,500));
motionOnly.gravity(0,6.93,6.93);
assert.equal(motionOnly.controls.active,true,'gravity fallback activates automatically');
motionOnly.controls.stop();

globalThis.matchMedia=()=>({matches:false});
const desktop=mount({});
desktop.controls.startDefault();
assert.equal(desktop.controls.enabled,false,'touchscreen desktop defaults to cursor');
desktop.elements.get('tilt').click();
desktop.emit(50,0);
assert.equal(desktop.controls.active,true,'manual tilt is available on touch desktop');
desktop.controls.stop();

console.log('PASS default tilt, delayed sensor calibration, gravity fallback, opt-out, touchscreen desktop, gesture-gated permission');
