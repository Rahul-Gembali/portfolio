// A single browser frame request for the two interdependent stages.
// Drain layout first; a robot render requested by layout runs in that
// same frame. A callback re-enqueued during rendering runs next frame.
const layout=new Set(),render=new Set();
let id=0,flushing=false;
function ensure(){
 if(!id&&!flushing)id=requestAnimationFrame(flush)
}
function drain(queue,time){
 const batch=[...queue];queue.clear();
 for(const work of batch)try{work(time)}catch(error){console.error(error)}
}
function flush(time){
 id=0;flushing=true;
 try{drain(layout,time);drain(render,time)}
 finally{flushing=false;if(layout.size||render.size)ensure()}
}
export function layoutFrame(work){layout.add(work);ensure()}
export function renderFrame(work){render.add(work);ensure()}
