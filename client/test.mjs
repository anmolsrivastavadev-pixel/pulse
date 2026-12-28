import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {keys,openArchive,seal,reducer,random,hex} from './storage.js'

test('archive authenticates, changes nonce and is scoped to one link',async()=>{
  const a=await keys(hex(random(32))), b=await keys(hex(random(32)))
  const history=[{body:'private'}], first=await seal(a.local,history)
  assert.notEqual(first,await seal(a.local,history))
  assert.deepEqual(await openArchive(a.local,first),history)
  await assert.rejects(openArchive(b.local,first))
  const modified=Buffer.from(first,'base64')
  modified[modified.length-1]^=1
  await assert.rejects(openArchive(a.local,modified.toString('base64')))
})
test('Blood WebAssembly keeps older posts while merging batches in order',async()=>{
  const merge=await reducer(await readFile('docs/core.wasm'))
  const data=Array.from({length:100},(_,i)=>({name:'T',id:hex(random(16)),body:'🌻',time:101-i,channel:'random'}))
  const items=merge([],data)
  assert.equal(items.length,100)
  assert.deepEqual(merge(items,data),items)
  assert.equal(items[0].time,2)
  const next=merge(items,[{...data[0],id:hex(random(16)),time:102}])
  assert.equal(next.length,101)
  assert.equal(next[0].time,2)
  assert.throws(()=>merge([],['not a post']))
  assert.deepEqual(merge([],[{...data[0],channel:'unknown'}]),[])
})
