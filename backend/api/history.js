import {neon} from '@neondatabase/serverless'
import {append,digest,read,valid} from '../archive.js'

const origin='https://anmolsrivastavadev-pixel.github.io'
const limits=new Map()
function allowed(ip){
  const now=Date.now(), key=digest(ip)
  if(limits.size>4096)limits.clear()
  const entry=limits.get(key)
  if(!entry||entry.reset<now){limits.set(key,{reset:now+60000,count:1});return true}
  return ++entry.count<=150
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Vary','Origin')
  if(req.headers.origin!==origin)return res.status(403).end()
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers','authorization, content-type')
  res.setHeader('Access-Control-Max-Age','3600')
  if(req.method==='OPTIONS')return res.status(204).end()
  if(req.method!=='POST')return res.status(405).end()
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1]
  if(!token)return res.status(401).end()
  if(!allowed(req.headers['x-real-ip']||'unknown'))return res.status(429).end()
  if(!req.headers['content-type']?.startsWith('application/json') || Number(req.headers['content-length'])>280000)return res.status(400).end()
  const {op,rows,before='0'}=req.body||{}
  if(op==='read'){
    if(typeof before!=='string'||!/^\d{1,18}$/.test(before))return res.status(400).end()
  }else if(op!=='append'||!Array.isArray(rows)||!rows.length||rows.length>24||!rows.every(valid)){
    return res.status(400).end()
  }
  const room=digest(token)
  try{
    const sql=neon(process.env.DATABASE_URL)
    const result=op==='read'?await read(sql,room,before):await append(sql,room,rows)
    return res.status(200).json(result)
  }catch(e){
    const status=e.response?.status
    console.error('archive operation failed',op,e.name,status,e.code)
    return res.status(status===429?429:503).json({error:'Storage unavailable'})
  }
}
