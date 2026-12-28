// A room-wide call is opt-in for each peer. Never send media to chat-only peers.
export function calls(room, $, notify, people, announce) {
  let local=null, joining=false, revision=0
  const sent=new Set(), tiles=new Map(), waiting=new Map()
  let self
  room.getSelf().then(info=>{self=info.peerId;for(const id of people.keys())sync(id)})
  const video={width:{ideal:960},height:{ideal:540},frameRate:{ideal:24,max:30}}
  const audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true}
  const tracks=()=>local?.getTracks() || []
  const active=id=>Boolean(local && people.get(id)?.calling)
  function remove(id) {
    const tile=tiles.get(id)
    if(tile){tile.firstChild.srcObject=null;tile.remove();tiles.delete(id)}
  }
  function tile(id,stream) {
    remove(id)
    const box=document.createElement('figure'), v=document.createElement('video'), label=document.createElement('figcaption')
    v.autoplay=true;v.playsInline=true;v.muted=id==='self'
    v.srcObject=stream
    box.append(v,label);$('tiles').append(box);tiles.set(id,box)
    v.play().catch(()=>{if(v.isConnected && !v.muted) $('play').hidden=false})
    refresh()
  }
  function state(){return {calling:!!local,mute:!!local&&!local.getAudioTracks()[0]?.enabled,cam:!!local?.getVideoTracks()[0]?.enabled}}
  function refresh(){
    const s=state()
    for(const id of ['voice','video']){$(id).hidden=!!local;$(id).disabled=joining}
    for(const id of ['mic','camera','hang','call'])$(id).hidden=!local
    $('mic').textContent=s.mute?'Unmute':'Mute'
    $('camera').textContent=s.cam?'Camera off':'Camera on'
    const inCall=[...people.values()].filter(p=>p.calling).length
    $('callinfo').textContent=inCall?'Room call · '+(inCall+1)+' joined · Encrypted':'Room call · Waiting for friends to join'
    for(const [id,box] of tiles){
      const p=id==='self'?{name:'You',...s}:people.get(id)
      if(!p)continue
      box.lastChild.textContent=p.name+(p.mute?' · muted':'')
      box.classList.toggle('audio',!p.cam)
    }
  }
  function sync(id){
    if(active(id)){
      if(waiting.has(id)){tile(id,waiting.get(id));waiting.delete(id)}
      // Serialize initial negotiation. The second peer answers, then adds its tracks.
      if(self && (self<id || tiles.has(id)) && !sent.has(id)){
        sent.add(id)
        room.addStream(local,{target:id}).catch(()=>{
          sent.delete(id)
          if(active(id))notify('Media connection failed. Hang up and rejoin to retry.')
        })
      }
    }else{
      if(sent.delete(id)&&local)room.removeStream(local,{target:id})
      remove(id);waiting.delete(id)
    }
    refresh()
  }
  room.onPeerStream((stream,{peerId})=>{
    if(active(peerId)){tile(peerId,stream);sync(peerId)}
    else if(local && people.has(peerId))waiting.set(peerId,stream)
  })
  function stop(){
    revision++
    const old=local
    local=null
    for(const t of old?.getTracks()||[])t.stop()
    if(old)room.removeStream(old)
    for(const id of tiles.keys())remove(id)
    sent.clear();waiting.clear();$('play').hidden=true
    refresh();announce()
  }
  function watch(stream){
    for(const track of stream.getTracks())track.onended=()=>{
      if(local===stream){stop();notify('A media device disconnected. Join again when ready.')}
    }
  }
  async function start(withVideo){
    if(local||joining)return
    joining=true;refresh()
    const ticket=++revision
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio,video:withVideo?video:false})
      if(ticket!==revision){stream.getTracks().forEach(t=>t.stop());return}
      local=stream;watch(local);tile('self',local);announce()
      for(const id of people.keys())sync(id)
    }catch{notify('Allow '+(withVideo?'microphone and camera':'microphone')+' access in your browser, then try again.')}
    finally{joining=false;refresh()}
  }
  $('voice').onclick=()=>start(false)
  $('video').onclick=()=>start(true)
  $('mic').onclick=()=>{
    for(const t of local.getAudioTracks())t.enabled=!t.enabled
    refresh();announce()
  }
  $('camera').onclick=async()=>{
    const old=local, camera=old.getVideoTracks()[0]
    if(camera){camera.enabled=!camera.enabled;refresh();announce();return}
    $('camera').disabled=true
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video})
      if(local!==old){stream.getTracks().forEach(t=>t.stop());return}
      const next=new MediaStream([...tracks(),...stream.getVideoTracks()])
      room.removeStream(old);sent.clear()
      local=next;watch(local);tile('self',local);announce()
      for(const id of people.keys())sync(id)
    }catch{notify('Allow camera access and try again.')}
    finally{$('camera').disabled=false}
  }
  $('play').onclick=async()=>{
    try{await Promise.all([...tiles.values()].map(box=>box.firstChild.play()));$('play').hidden=true}
    catch{notify('Tap Enable sound to play remote audio.')}
  }
  $('hang').onclick=stop
  return {state,sync,stop}
}
