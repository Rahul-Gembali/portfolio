// Run with node --test tests/vault-flight.mjs. Verify geometry without a DOM.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../sections/milestones/flight.js',import.meta.url),'utf8');
const {flight,SPACING,READ_DEPTH}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const viewports=[[390,844,true],[320,640,true],[768,1024,true],[900,720,false],[1280,800,false],[1920,1080,false]];
for(const [w,h,phone] of viewports)test(`Vault perspective projection at ${w}x${h}`,()=>{
 const width=phone?Math.min(w*.46,255):Math.min(w*.242,365);
 const exits=new Set();
 for(let i=0;i<14;i++)for(const aspect of phone?[1.13,1.22]:[1.25,1.45]){
  const at=t=>flight(i,t,phone,w,h,width,aspect);
  assert.equal(at(-.001),null);
  const born=at(0),reading=at(READ_DEPTH);
  assert.equal(born.x,.5);assert.equal(born.front,false);
  assert.equal(born.clickable,false);
  assert(born.zoom<.1);
  assert(reading.zoom>born.zoom);
  assert(reading.clickable,`Record ${i} must be inspectable at its reading plane`);
  assert(reading.coverage>.75,`Record ${i} should be comfortably on the screen`);
  exits.add(reading.exit);
  const incoming=at(READ_DEPTH-SPACING);
  assert(incoming&&incoming.zoom<reading.zoom);
  // At the hard culling boundary every direction is already offscreen.
  assert.equal(at(1.15),null);
 }
 assert.deepEqual([...exits].sort(),['bottom','left','right','top']);
});
