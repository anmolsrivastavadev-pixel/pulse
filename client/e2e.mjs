// Disposable browser profiles, synthetic media only. Uses live signalling relays.
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const mime={'/':'text/html','/app.js':'text/javascript','/room.css':'text/css','/core.wasm':'application/wasm','/pulse.svg':'image/svg+xml'}
const s=createServer(async(req,res)=>{
  if(!Object.hasOwn(mime,req.url)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',mime[req.url])
  res.end(await readFile('docs'+(req.url==='/'?'/index.html':req.url)))
})
await new Promise(r=>s.listen(0,'127.0.0.1',r))
const root=process.env.PULSE_URL||'http://127.0.0.1:'+s.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']})
const errors=[]
async function join(link,name,narrow=false){
  const p=await browser.newPage({viewport:narrow?{width:390,height:844}:{width:1280,height:840}})
  p.setDefaultTimeout(35000)
  p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.message.slice(0,110))})
  p.on('console',m=>{if(/Content Security|Refused|Uncaught/.test(m.text()))console.log(m.text().slice(0,110))})
  p.on('request',r=>{if(r.url().includes(link.split('#')[1]||'never-present'))errors.push('Secret in request')})
  await p.goto(link,{waitUntil:'domcontentloaded'})
  await p.fill('#name',name);await p.click('#go');await p.waitForSelector('#room')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  return p
}
const message=async(p,body)=>{await p.fill('#draft',body);await p.click('#send')}
async function remote(p,kind){
  await p.waitForFunction(k=>[...document.querySelectorAll('video')].some(v=>!v.muted&&!v.paused&&v.srcObject?.getTracks().some(t=>t.kind===k&&!t.muted&&t.readyState==='live')&&(k!=='video'||v.videoWidth>0)),kind)
}
try{
  const owner=await join(root,'Creator')
  const link=owner.url()
  await owner.close()
  console.log('Room creator exited')
  const a=await join(link,'Ada')
  assert.match(link,/#([a-f0-9]{64})$/)
  await message(a,'Early hello')
  const b=await join(link,'Ray',true)
  await b.getByText('Early hello').waitFor()
  await message(b,'Hi there <img onerror=bad>')
  await a.getByText('Hi there <img onerror=bad>').waitFor()
  console.log('PASS backfill, text reply, mobile width')
  await a.click('#voice')
  await b.waitForFunction(()=>document.querySelector('#status').textContent.includes('in call'))
  assert.equal(await b.locator('video').count(),0)
  await b.click('#voice')
  console.log('Both peers requested audio')
  await Promise.all([remote(a,'audio'),remote(b,'audio')])
  console.log('PASS opt-in and two-way audio')
  await a.click('#mic')
  await b.getByText('Ada · muted').waitFor()
  await a.click('#mic')
  await a.click('#camera')
  await remote(b,'video')
  console.log('PASS mute and camera upgrade')
  await b.click('#hang');await a.click('#hang')
  await a.waitForSelector('video',{state:'detached'})
  await a.click('#video');await b.click('#video')
  await Promise.all([remote(a,'video'),remote(b,'video'),remote(a,'audio'),remote(b,'audio')])
  console.log('PASS two-way video with audio')
  const c=await join(link,'Third')
  await c.getByText('Early hello').waitFor()
  await c.waitForFunction(()=>document.querySelector('#status').textContent.includes('3 online'))
  assert.equal(await c.locator('video').count(),0)
  await c.click('#video')
  await Promise.all([a,b,c].map(p=>p.waitForFunction(()=>[...document.querySelectorAll('video')].filter(v=>!v.muted&&!v.paused&&v.videoWidth&&v.srcObject?.getAudioTracks().some(t=>!t.muted)).length===2)))
  console.log('PASS 3-way video with audio after creator left')
  await c.close()
  await b.click('#hang');await a.click('#hang')
  await a.close()
  await b.reload()
  await b.fill('#name','Ray');await b.click('#go')
  await b.getByText('Early hello').waitFor()
  assert(!await b.evaluate(()=>JSON.stringify(localStorage).includes('Early hello')))
  console.log('PASS encrypted reload after room creator exits')
  assert.deepEqual(errors,[])
}catch(error){
  for(const c of browser.contexts())for(const p of c.pages()){
    console.log(await p.evaluate(()=>({
      status:document.querySelector('#status')?.textContent,
      notice:document.querySelector('#notice')?.textContent,
      media:[...document.querySelectorAll('video')].map(v=>[v.muted,v.paused,v.videoWidth,v.srcObject?.getTracks().map(t=>t.kind+'/'+t.readyState+'/'+t.muted).join(',')])
    })))
  }
  throw error
}finally{
  await browser.close();s.close()
}
