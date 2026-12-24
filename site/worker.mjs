import {build,execute} from './engine.mjs'
let cached, last
onmessage=async ({data:{code,inputs}})=>{
  try {
    if(code!==last){
      const chunks=new Map()
      let shown=0
      cached=await build(code,({source,doneLength})=>{
        chunks.set(source,doneLength)
        const mb=Math.floor([...chunks.values()].reduce((a,b)=>a+b,0)/1e6)
        if(mb>shown){shown=mb;postMessage({mb})}
      })
      last=code
    }
    postMessage({running:true})
    postMessage({outputs:inputs.map(s=>execute(cached.module,s)),log:cached.log})
  }catch(e){postMessage({error:String(e.message||e)})}
}
