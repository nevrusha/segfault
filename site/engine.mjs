// Only standard streams are available to the lesson program.
export function execute(module, input) {
  const bytes = new TextEncoder().encode(input), decoder = new TextDecoder()
  let memory, pos = 0, out = '', length = 0
  function transfer(read, fd, vec, count, result) {
    if (read ? fd !== 0 : fd !== 1 && fd !== 2) return 8
    const mem = new DataView(memory.buffer)
    let total = 0
    for (let i=0; i<count; i++,vec+=8) {
      const p=mem.getUint32(vec,true), n=mem.getUint32(vec+4,true)
      const buf=new Uint8Array(memory.buffer,p,n)
      if(read) {
        const chunk=bytes.subarray(pos,pos+n)
        buf.set(chunk)
        pos+=chunk.length
        total+=chunk.length
        if(chunk.length<n) break
      } else {
        if((length+=n)>64000) throw Error('Вывод длиннее 64 КБ')
        out+=decoder.decode(buf,{stream:true})
        total+=n
      }
    }
    mem.setUint32(result,total,true)
    return 0
  }
  function empty(a,b) {
    const mem=new DataView(memory.buffer)
    mem.setUint32(a,0,true)
    mem.setUint32(b,0,true)
    return 0
  }
  const exit={}
  const api={
    fd_read:transfer.bind(null,true),fd_write:transfer.bind(null,false),
    args_sizes_get:empty,environ_sizes_get:empty,args_get:()=>0,environ_get:()=>0,
    fd_fdstat_get(fd,p){if(fd>2)return 8;new Uint8Array(memory.buffer,p,24).fill(0)[0]=2;return 0},
    proc_exit(code){if(code)throw Error('Код выхода '+code);throw exit},
    fd_prestat_get:()=>8,fd_close:()=>0,fd_seek:()=>70,
    clock_time_get(id,precision,p){new DataView(memory.buffer).setBigUint64(p,BigInt(Date.now())*1000000n,true);return 0},
    random_get(p,n){crypto.getRandomValues(new Uint8Array(memory.buffer,p,n));return 0}
  }
  const inst=new WebAssembly.Instance(module,{wasi_snapshot_preview1:new Proxy(api,{get:(o,k)=>Object.hasOwn(o,k)?o[k]:()=>52})})
  memory=inst.exports.memory
  try {inst.exports._start()} catch(e){if(e!==exit)throw e}
  return out+decoder.decode()
}
export async function build(code,progress) {
  const {runClang}=await import('./clang/bundle.js')
  let log=''
  const stream=b=>{if(b && log.length<5000)log+=new TextDecoder().decode(b)}
  try {
    const files=await runClang(['clang++','-std=c++20','-fno-exceptions','-Wall','main.cpp','-o','app.wasm'],{'main.cpp':code},
      {stderr:stream,stdout:stream,fetchProgress:progress})
    return {module:await WebAssembly.compile(files['app.wasm']),log}
  } catch(e){throw Error(log||e.message||'Ошибка сборки')}
}

