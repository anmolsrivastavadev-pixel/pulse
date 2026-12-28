// Uses a disposable random room and synthetic posts on the live API.
// STAGED=1 serves the local static files at the target origin for preflight.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {archiveRequest} from './history.js'
import {hex,random,keys,seal} from './storage.js'
const site='https://anmolsrivastavadev-pixel.github.io/pulse/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
let link=site
const errors=[]
async function join(name,prepare){
  const p=await browser.newPage()
  p.setDefaultTimeout(45000)
  if(process.env.STAGED)await p.route(site+'**',async r=>{
    const filename=new URL(r.request().url()).pathname.split('/').pop()||'index.html'
    if(!['index.html','core.wasm','app.js','room.css','pulse.svg'].includes(filename))return r.abort()
    await r.fulfill({path:'docs/'+filename})
  })
  p.on('pageerror',err=>errors.push(err.message))
  p.on('response',res=>{if(res.status()>=400)console.log('response',res.status(),new URL(res.url()).pathname)})
  p.on('request',req=>{
    if(req.url().endsWith('/api/history')){
      const content=JSON.stringify([req.headers(),req.postData()])
      if(content.includes('private-test')||content.includes(link.split('#')[1]||'never-present'))errors.push('plaintext leak')
    }
  })
  await p.goto(link)
  if(prepare)await prepare(p)
  await p.fill('#name',name)
  await p.click('#go')
  await p.waitForSelector('#room')
  link=p.url()
  return p
}
async function post(p,body){
  await p.fill('#draft',body)
  await p.click('#send')
  await p.getByText('Encrypted history synced',{exact:true}).waitFor()
}
try{
  let p=await join('Creator')
  await post(p,'private-test from the first person')
  await p.close()
  console.log('PASS saved and closed every browser context')
  const k=await keys(link.split('#')[1])
  const origin=globalThis.fetch
  globalThis.fetch=(url,init)=>origin(url,{...init,headers:{...init.headers,Origin:new URL(site).origin}})
  const rows=[]
  for(let i=0;i<108;i++){
    const entry={id:hex(random(16)),body:'private-test '+i,channel:'general',name:'Fixture',time:Date.now()+i}
    rows.push({id:entry.id,box:await seal(k.cloud,entry)})
  }
  for(let i=0;i<rows.length;i+=24)await archiveRequest(k.access,{op:'append',rows:rows.slice(i,i+24)})
  const other=await archiveRequest(hex(random(32)),{op:'read'})
  assert.equal(other.rows.length,0)
  p=await join('Different device')
  await p.click('#older')
  await p.getByText('private-test from the first person').waitFor()
  assert.equal(await p.locator('#feed article').count(),109)
  console.log('PASS 109 encrypted messages recovered in a fresh profile, wrong credential isolated')
  await p.context().setOffline(true)
  await p.fill('#draft','private-test retry');await p.click('#send')
  await p.getByText(/Waiting to save/).waitFor()
  assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('private-test')))
  await p.context().setOffline(false)
  await p.getByText('Encrypted history synced',{exact:true}).waitFor()
  await p.close()
  const recovered=await join('Later reader')
  await recovered.getByText('private-test retry',{exact:true}).waitFor()
  await recovered.close()
  console.log('PASS encrypted pending queue and delivery after reconnect')
  const oldPost={id:hex(random(16)),body:'private-test previous version',channel:'general',name:'Existing member',time:Date.now()}
  const old=await seal(k.local,[oldPost])
  const legacy=await join('Returning reader',page=>page.evaluate(({key,value})=>localStorage.setItem(key,value),{key:'pulse:v1:'+k.address,value:old}))
  await legacy.getByText('Encrypted history synced',{exact:true}).waitFor()
  await legacy.close()
  const check=await join('New reader')
  await check.getByText('private-test previous version',{exact:true}).waitFor()
  await check.close()
  console.log('PASS migration of existing encrypted history')
  if(process.env.GROUP){
    const group=[]
    for(let i=0;i<9;i++)group.push(await join('Guest '+i))
    await Promise.all(group.map(g=>g.getByText('9 online',{exact:true}).waitFor({timeout:65000})))
    await post(group[8],'private-test ninth member')
    await group[0].getByText('private-test ninth member').waitFor()
    console.log('PASS 9 connected browser profiles and ninth sender')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
