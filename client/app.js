import {joinRoom} from 'trystero'
import {keys,hex,random,seal,openArchive,reducer} from './storage.js'
import {historySync} from './history.js'
import {calls} from './calls.js'

const $=id=>document.getElementById(id)
const node=(tag,text,cls)=>{
  const el=document.createElement(tag)
  el.textContent=text
  if(cls)el.className=cls
  return el
}
let timer
function notify(text){
  clearTimeout(timer)
  $('notice').textContent=text
  $('notice').hidden=false
  timer=setTimeout(()=>$('notice').hidden=true,6500)
}
const nav=[...document.querySelectorAll('[data-room]')]
const invite=location.hash.slice(1)
for(let i=0;i<45;i++)document.querySelector('.wave').append(node('i',''))
if(invite){
  $('title').textContent='Join your friends.'
  $('intro').textContent='Choose a name to enter this room. Your microphone and camera stay off until you join a call.'
  $('go').textContent='Join room →'
}
window.onhashchange=()=>location.reload()
async function init(){
  if(invite && !/^[0-9a-f]{64}$/.test(invite)){
    $('issue').textContent='This invite looks incomplete. Ask for the full link, including everything after #.'
    return
  }
  const core=await reducer(await (await fetch('core.wasm')).arrayBuffer())
  $('go').disabled=false
  $('join').onsubmit=async e=>{
    e.preventDefault()
    const name=$('name').value.trim()
    if(!name || /[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(name)){
      $('issue').textContent='Choose a visible display name.';return
    }
    $('go').disabled=true
    try{
      const secret=invite||hex(random(32))
      const k=await keys(secret)
      if(!invite)history.replaceState(null,'',location.pathname+'#'+secret)
      await enter(name,k,core)
    }catch{
      $('issue').textContent='Could not start the room. Use a current browser and reload this page.'
      $('go').disabled=false
    }
  }
}
init().catch(()=>$('issue').textContent='Could not load Pulse. Check your connection and reload in a current browser.')

async function enter(name,k,core){
  const peers=new Map(), cache='pulse:v2:'+k.address
  let legacy=[],syncState={reading:true}
  const cloud=historySync(k,merge,state=>{syncState=state;delivery()},notify)
  let messages=[], channel='general', storeQueue=Promise.resolve(), shutting=false
  let storageError=false
  try{
    const raw=localStorage.getItem(cache)
    const old=localStorage.getItem('pulse:v1:'+k.address)
    if(old && !localStorage.getItem('pulse:migrated:'+k.address)){
      legacy=core([],await openArchive(k.local,old))
    }
    messages=core(legacy,raw?await openArchive(k.local,raw):[])
  }catch{storageError=true}
  const room=joinRoom({
    appId:'pulse-friends-v1',password:k.password,identity:'none',maxReceiveBytes:1048576,
    relayConfig:{urls:['wss://no.str.cr','wss://nostr-01.yakihonne.com','wss://relay.primal.net','wss://relay.ditto.pub','wss://relay.nostr.net'],redundancy:5}
  },k.address)
  const presence=room.makeAction('presence'), chat=room.makeAction('chat')
  function send(action,value,target){
    if(shutting)return
    action.send(value,{target}).catch(()=>notify('Peer disconnected. Reopen the invite to reconnect.'))
  }
  const call=calls(room,$,notify,peers,announce)
  function announce(target){
    if(!shutting)send(presence,{name,...call.state()},target)
  }
  function update(){
    const count=peers.size+1, inCall=[...peers.values()].filter(p=>p.calling).length
    $('people').replaceChildren(node('div',name+' (you)','person'))
    for(const p of peers.values())$('people').append(node('div',p.name+(p.calling?' · call':''),'person'))
    $('count').textContent='Online · '+count
    $('status').textContent=(peers.size?count+' online':'Just you')+(inCall?' · '+inCall+' in call':'')
    delivery()
  }
  function delivery(){
    const {pending,reading,readFailed,writeFailed,volatile,next}=syncState
    $('older').hidden=!next
    $('older').disabled=reading
    $('refresh').disabled=reading
    $('delivery').textContent=writeFailed?'Waiting to save '+pending+(volatile?' · Keep this tab open':' · Retrying automatically'):
      pending?(volatile?'Keep this tab open · ':'')+'Saving '+pending+' encrypted message'+(pending===1?'':'s')+'…':
      readFailed?'History unavailable · Retrying automatically':
      reading?'Loading encrypted history…':storageError?'Cloud connected · Local cache unavailable':'Encrypted history synced'
    if(!pending&&!writeFailed&&!reading&&legacy.length){
      try{localStorage.setItem('pulse:migrated:'+k.address,'yes');legacy=[]}catch{}
    }
  }
  function render(force=false){
    const feed=$('feed')
    const follow=force||feed.scrollHeight-feed.clientHeight-feed.scrollTop<70
    const rows=[]
    for(const p of messages){
      if(p.channel!==channel)continue
      const item=node('article',''), detail=node('div','')
      const time=new Date(p.time)
      const stamp=node('time',time.toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))
      stamp.dateTime=time.toISOString()
      detail.append(node('bdi',p.name),stamp,node('p',p.body))
      item.append(node('span',Array.from(p.name)[0].toUpperCase(),'avatar'),detail)
      rows.push(item)
    }
    if(!rows.length)rows.push(node('h2','Welcome to #'+channel),node('small','Send the first message or copy your invite to bring friends here.'))
    feed.replaceChildren(...rows)
    if(follow)feed.scrollTop=feed.scrollHeight
  }
  function merge(incoming,own=false,older=false){
    if(!Array.isArray(incoming)||!incoming.length||incoming.length>100)return false
    let batch
    try{batch=core([],incoming)}catch{return false}
    const ids=new Set(messages.map(p=>p.id))
    const added=batch.filter(p=>!ids.has(p.id))
    if(!added.length)return false
    const feed=$('feed')
    messages=messages.concat(added).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id))
    const recent=messages.slice(-100)
    storeQueue=storeQueue.then(async()=>{
      if(!storageError)localStorage.setItem(cache,await seal(k.local,recent))
    }).catch(()=>{storageError=true;update()})
    for(const el of nav)if(el.dataset.room!==channel&&added.some(p=>p.channel===el.dataset.room))el.classList.add('unread')
    render(own)
    if(older)feed.scrollTop=0
    return true
  }
  room.onPeerJoin(({peerId})=>{
    peers.set(peerId,{name:'Connecting…'})
    update();announce(peerId)
    if(messages.length)send(chat,messages.slice(-100),peerId)
  })
  room.onPeerLeave(({peerId})=>{peers.delete(peerId);call.sync(peerId);update()})
  presence.onMessage((data,{peerId})=>{
    if(!peers.has(peerId)||typeof data?.name!=='string'||data.name.length>24)return
    peers.set(peerId,{name:data.name,calling:data.calling===true,cam:data.cam===true,mute:data.mute===true})
    call.sync(peerId);update()
  })
  chat.onMessage(batch=>merge(batch))
  room.onError(({code})=>{
    if(code==='peer-connect-failed')notify('Direct connection failed. Try another network or mobile data.')
    if(code==='identity-failed')notify('Unable to establish your identity. Reopen the invite.')
  })
  await room.ready
  $('lobby').hidden=true;$('room').hidden=false
  update();render(true)
  $('older').onclick=()=>cloud.pull(true)
  $('refresh').onclick=()=>cloud.retry()
  cloud.start(legacy)
  $('composer').onsubmit=e=>{
    e.preventDefault()
    const body=$('draft').value.trim()
    if(!body)return
    const post={name,id:hex(random(16)),channel,time:Date.now(),body}
    if(!merge([post],true)){notify('Could not save this message. Check your clock and try again.');return}
    cloud.enqueue([post])
    if(peers.size)send(chat,[post])
    $('draft').value='';$('draft').focus()
  }
  const drafts=new Map()
  for(const el of nav)el.onclick=()=>{
    drafts.set(channel,$('draft').value)
    channel=el.dataset.room
    $('draft').value=drafts.get(channel)||''
    $('topic').textContent='# '+channel
    $('draft').placeholder='Message #'+channel
    for(const tab of nav)tab.classList.toggle('selected',el===tab)
    el.classList.remove('unread')
    render(true)
  }
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(location.href);notify('Invite copied. Share privately and save it to return.')}
    catch{$('url').value=location.href;$('manual').showModal();$('url').select()}
  }
  $('done').onclick=()=>$('manual').close()
  function close(){
    if(shutting)return
    shutting=true;cloud.stop();call.stop();room.leave().catch(()=>{})
  }
  $('exit').onclick=()=>{close();location.replace(location.pathname)}
  window.addEventListener('pagehide',close)
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  window.addEventListener('offline',()=>notify('Offline. Use the same link to reconnect when back online.'))
}
