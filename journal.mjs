function canonical(v){if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';return JSON.stringify(v);}
// Local-first experimental operation journal. No network or real study content.
export function openJournal(profile, storage=localStorage) {
 if (!profile || typeof profile !== 'string') throw Error('Profile required');
 const key='elevate:journal:v1:'+encodeURIComponent(profile);
 const read=()=>JSON.parse(storage.getItem(key)||'{"operations":[]}').operations;
 const write=ops=>storage.setItem(key,JSON.stringify({operations:ops}));
 function merge(incoming) {
  const map=new Map(read().map(o=>[o.id,o]));
  for(const o of incoming){
   if(!o || typeof o.id!=='string'||o.profile!==profile||!Number.isSafeInteger(o.clock)||o.clock<1) throw Error('Invalid operation');
   if(map.has(o.id)&&canonical(map.get(o.id))!==canonical(o)) throw Error('Operation ID collision');
   map.set(o.id,o);
  }
  const result=[...map.values()].sort((a,b)=>a.clock-b.clock||a.id.localeCompare(b.id));
  write(result); return result;
 }
 function append(device,category,scope,kind,payload){
  if(!device||!category||!scope||!kind) throw Error('Missing record metadata');
  const ops=read();
  const clock=ops.reduce((n,o)=>Math.max(n,o.clock),0)+1;
  const op={id:crypto.randomUUID(),profile,device,category,scope,kind,payload,clock,createdAt:new Date().toISOString()};
  merge([op]); return op;
 }
 return {read,append,merge};
}
