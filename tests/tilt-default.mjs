// Test phone auto-calibration, user opt-out, and the permission-gated path.
import assert from 'node:assert/strict';
import {tiltControls} from '../mecha/tilt.js';
Object.defineProperty(globalThis,'navigator',{value:{maxTouchPoints:1},configurable:true});
globalThis.matchMedia=()=>({matches:true});
globalThis.screen={orientation:Object.assign(new EventTarget(),{angle:0})};
function mount(api){
  const elements=new Map();
  globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true,DeviceOrientationEvent:api});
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
  return {controls,elements,emit,enables:()=>enables};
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
assert.equal(permission.controls.enabled,false);
assert.equal(permission.elements.get('tilt').span.textContent,'Enable tilt');
permission.elements.get('tilt').click();
await Promise.resolve();
assert.equal(requests,1,'permission requested only via tap');
permission.emit(50,0);
assert.equal(permission.controls.active,true);
permission.controls.stop();
console.log('PASS default tilt, opt-out, gesture-gated permission');
