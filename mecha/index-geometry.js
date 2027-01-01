// Exact lossless indexing of rigid armor. Every per-vertex attribute is
// compared bit-for-bit; never weld seams, smooth normals, or simplify triangles.
// Run after the bind-space AO bake (which consumes the original triangle list).

export function indexGeometry(geometry){
 if(geometry.index)return {before:geometry.attributes.position.count,after:geometry.attributes.position.count};
 const attrs=Object.entries(geometry.attributes),count=geometry.attributes.position.count;
 const streams=attrs.map(([name,a])=>({name,a,bits:new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length),size:a.itemSize}));
 const heads=new Map(),next=new Int32Array(count),representatives=new Uint32Array(count);
 const remap=new (count>65535?Uint32Array:Uint16Array)(count);
 let unique=0;
 function equal(i,j){
  for(const {bits,size} of streams)for(let k=0;k<size;k++)
   if(bits[i*size+k]!==bits[j*size+k])return false;
  return true
 }
 for(let i=0;i<count;i++){
  let hash=2166136261;
  for(const {bits,size} of streams)for(let k=0;k<size;k++)
   hash=Math.imul(hash^bits[i*size+k],16777619)>>>0;
  const first=heads.get(hash)??-1;
  let id=first;
  while(id!==-1&&!equal(i,representatives[id]))id=next[id];
  if(id===-1){
   id=unique++;representatives[id]=i;next[id]=first;heads.set(hash,id)
  }
  remap[i]=id
 }
 if(unique===count)return {before:count,after:count};
 for(const {name,a,size} of streams){
  const arr=new a.array.constructor(unique*size);
  for(let i=0;i<unique;i++)for(let k=0;k<size;k++)arr[i*size+k]=a.array[representatives[i]*size+k];
  geometry.setAttribute(name,new a.constructor(arr,size,a.normalized).setUsage(a.usage))
 }
 geometry.setIndex(Array.from(remap));
 return {before:count,after:unique}
}
export function indexSuit(rig){
 let before=0,after=0;
 rig.base.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const result=indexGeometry(mesh.geometry);before+=result.before;after+=result.after
 });
 return {before,after}
}
