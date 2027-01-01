import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildSuit} from '../mecha/armor.js';
import {indexSuit} from '../mecha/index-geometry.js';
import {Float32BufferAttribute,Vector3} from '../mecha/three.js';
test('exact indexing preserves triangle order and every GPU attribute bit-for-bit',()=>{
 const rig=buildSuit(),original=[];
 rig.base.updateMatrixWorld(true);
 const v=new Vector3();
 rig.base.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,p=g.attributes.position,rest=new Float32Array(p.count*3);
  // Same bind-space coordinates as the occlusion bake.
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);v.x-=570;v.y+=1080;v.toArray(rest,3*i)}
  g.setAttribute('rest',new Float32BufferAttribute(rest,3));
  original.push({g,streams:Object.entries(g.attributes).map(([name,a])=>({name,size:a.itemSize,bits:new Uint32Array(a.array.buffer.slice(0))})),count:p.count});
 });
 const stats=indexSuit(rig);
 assert(stats.after<stats.before*.65,'expected significant duplicate removal');
 for(const {g,streams,count} of original){
  assert.equal(g.index.count,count);
  for(const {name,size,bits} of streams){
   const indexed=new Uint32Array(g.attributes[name].array.buffer);
   for(let i=0;i<count;i++)for(let k=0;k<size;k++)
    assert.equal(indexed[g.index.array[i]*size+k],bits[i*size+k],name+' mismatch');
  }
 }
 console.log('Identical original triangle vertices:',stats.before,'unique GPU vertex records:',stats.after);
});
