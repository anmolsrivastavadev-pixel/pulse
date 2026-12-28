const enc = new TextEncoder()
const dec = new TextDecoder()
export const random = n => crypto.getRandomValues(new Uint8Array(n))
export const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

export async function keys(secret) {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'HKDF', false, ['deriveKey','deriveBits'])
  const plan = label => ({name:'HKDF', hash:'SHA-256', salt:enc.encode('pulse-web-v1'), info:enc.encode(label)})
  const address = hex(new Uint8Array(await crypto.subtle.deriveBits(plan('room-id'),base,256)))
  const local = await crypto.subtle.deriveKey(plan('archive'),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const password = hex(new Uint8Array(await crypto.subtle.deriveBits(plan('signalling'),base,256)))
  const cloud = await crypto.subtle.deriveKey(plan('history-v2'),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const access = hex(new Uint8Array(await crypto.subtle.deriveBits(plan('history-access-v2'),base,256)))
  return {address, local, password, cloud, access}
}

export async function seal(local, history) {
  const iv = random(12)
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv}, local, enc.encode(JSON.stringify(history))))
  let raw = String.fromCharCode(...iv)
  for (let offset=0; offset<ciphertext.length; offset+=8192)
    raw += String.fromCharCode(...ciphertext.subarray(offset,offset+8192))
  return btoa(raw)
}

export async function openArchive(local, raw) {
  const data = Uint8Array.from(atob(raw), ch => ch.charCodeAt(0))
  const buf = await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},local,data.slice(12))
  return JSON.parse(dec.decode(buf))
}

export async function reducer(binary) {
  const {instance:{exports:e}} = await WebAssembly.instantiate(binary)
  e.__wasm_call_ctors?.()
  const cap=2097152
  const src=e.blood_alloc(cap,16)>>>0, dst=e.blood_alloc(cap,16)>>>0
  if (!src || !dst) throw Error('Insufficient memory')
  return (history,incoming,now=Date.now()) => {
    const data=enc.encode(JSON.stringify({history,incoming,now}))
    if(data.length>cap) throw Error('Too much history')
    new Uint8Array(e.memory.buffer,src,data.length).set(data)
    const len=e.reduce_room(src,data.length,dst,cap)>>>0
    if(!len || len>cap) throw Error('Invalid messages')
    return JSON.parse(dec.decode(new Uint8Array(e.memory.buffer,dst,len)))
  }
}
