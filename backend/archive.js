import {createHash} from 'node:crypto'
export const digest=value=>createHash('sha256').update(value).digest('hex')
export function valid(row){
  return row && typeof row.id==='string' && /^[0-9a-f]{32}$/.test(row.id) &&
    typeof row.box==='string' && row.box.length>=64 && row.box.length<=10240 &&
    row.box.length%4===0 && /^[A-Za-z0-9+/]+={0,2}$/.test(row.box)
}

// Cursor 0 starts at the newest record. Treat PostgreSQL bigint as a string.
export async function read(sql,room,before){
  const rows=await sql`
    SELECT seq::text AS cursor,id,box FROM pulse.messages
    WHERE room=${room} AND seq<${before==='0'?'9223372036854775807':before}::bigint
    ORDER BY seq DESC LIMIT 65`
  const more=rows.length>64
  if(more)rows.pop()
  return {rows,next:more?rows.at(-1).cursor:null}
}

export async function append(sql,room,rows){
  const data=JSON.stringify(rows.map(({id,box})=>({id,box})))
  await sql`
    INSERT INTO pulse.messages(room,id,box)
    SELECT ${room},id,box FROM jsonb_to_recordset(${data}::jsonb) AS p(id text,box text)
    ORDER BY id ON CONFLICT(room,id) DO NOTHING`
  return {saved:rows.length}
}
