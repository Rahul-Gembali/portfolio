import assert from 'node:assert/strict';
import {test} from 'node:test';
import {layoutFrame,renderFrame} from '../shared/frame.js';
test('one frame flushes coalesced layout before render, then schedules next render',()=>{
 const callbacks=[];
 globalThis.requestAnimationFrame=fn=>{callbacks.push(fn);return callbacks.length};
 const sequence=[];
 const draw=()=>sequence.push('render');
 const layout=()=>{sequence.push('layout');renderFrame(draw)};
 renderFrame(draw);layoutFrame(layout);layoutFrame(layout);
 assert.equal(callbacks.length,1);
 callbacks.shift()(10);assert.deepEqual(sequence,['layout','render']);
 assert.equal(callbacks.length,0);
 const loop=()=>{sequence.push('loop');renderFrame(draw)};
 renderFrame(loop);callbacks.shift()(20);
 assert.equal(callbacks.length,1);callbacks.shift()(30);
 assert.deepEqual(sequence,['layout','render','loop','render']);
});
