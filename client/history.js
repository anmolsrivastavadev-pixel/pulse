import {seal,openArchive} from './storage.js'

const endpoint='https://pulse-history-7f65d2dd.vercel.app/api/history'

export async function archiveRequest(access,payload){
  const body=JSON.stringify(payload)
  const response=await fetch(endpoint,{
    method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},
    body,keepalive:body.length<50000,signal:AbortSignal.timeout(20000)
  })
  if(!response.ok)throw Error('History unavailable')
  return response.json()
}

// Start transport immediately after encrypting. Persist unsent ciphertext
// by message ID so a reload, lost acknowledgement or duplicate tab is safe.
export function historySync(k,merge,status,warn){
  const prefix='pulse:out:'+k.address+':'
  const queue=new Map()
  let preparing=0, writing=false, reading=false, stopped=false
  let retry, delay=3000, next, newest, readFailed=false, writeFailed=false, volatile=false
  const report=()=>status({pending:preparing+queue.size,reading,readFailed,writeFailed,volatile,next})
  function later(){
    if(stopped||retry)return
    retry=setTimeout(()=>{retry=null;resume()},delay)
    delay=Math.min(120000,delay*2)
  }
  async function flush(){
    if(writing||!queue.size||stopped)return
    writing=true
    try{
      while(queue.size&&!stopped){
        const rows=Array.from(queue.values()).slice(0,24)
        const result=await archiveRequest(k.access,{op:'append',rows})
        if(result.saved!==rows.length)throw Error('Unconfirmed')
        for(const {id} of rows){
          queue.delete(id)
          try{localStorage.removeItem(prefix+id)}catch{}
        }
        writeFailed=false;volatile=false;delay=3000;report()
      }
    }catch{writeFailed=true;later()}
    finally{writing=false;report()}
  }
  async function enqueue(posts){
    preparing+=posts.length;report()
    await Promise.all(posts.map(async p=>{
      try{
        const box=await seal(k.cloud,p)
        queue.set(p.id,{id:p.id,box})
        try{localStorage.setItem(prefix+p.id,box)}catch{volatile=true}
      }catch{warn('Encryption failed. This message could not be saved.')}
      finally{preparing--}
    }))
    report();flush()
  }
  async function pull(older=false){
    if(reading||stopped||(older&&!next))return
    reading=true;report()
    try{
      const result=await archiveRequest(k.access,{op:'read',before:older?next:'0'})
      if(!Array.isArray(result.rows)||result.rows.length>64)throw Error('Invalid archive')
      const items=await Promise.all(result.rows.map(async({id,box})=>{
        try{
          const p=await openArchive(k.cloud,box)
          if(p.id===id)return p
        }catch{}
        return null
      }))
      if(items.includes(null))warn('Some history could not be verified and was skipped.')
      merge(items.filter(Boolean),false,older)
      if(older||!newest)next=result.next
      else if(result.next && !result.rows.some(row=>row.cursor===newest))next=result.next
      if(!older)newest=result.rows[0]?.cursor
      readFailed=false
    }catch{readFailed=true;later()}
    finally{reading=false;report()}
  }
  function resume(){
    if(stopped)return
    flush()
    if(readFailed)pull()
  }
  async function start(legacy){
    const restored=[]
    try{
      for(const key of Object.keys(localStorage)){
        if(!key.startsWith(prefix))continue
        const box=localStorage.getItem(key),id=key.slice(prefix.length)
        try{
          const post=await openArchive(k.cloud,box)
          if(post.id===id){queue.set(id,{id,box});restored.push(post)}
        }catch{warn('Could not read an unsent message.')}
      }
    }catch{volatile=true}
    for(let i=0;i<restored.length;i+=100)merge(restored.slice(i,i+100))
    window.addEventListener('online',reconnect)
    if(legacy.length)await enqueue(legacy)
    flush();pull()
  }
  function reconnect(){flush();pull()}
  function stop(){
    stopped=true;clearTimeout(retry);window.removeEventListener('online',reconnect)
  }
  return {start,enqueue,pull,stop,retry:()=>{flush();pull()}}
}
