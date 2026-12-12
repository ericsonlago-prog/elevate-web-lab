// Experimental pure merge projections over active study operations.
export function summarizeAttempts(ops){
 const groups=new Map();
 for(const o of ops){
  if(o.kind!=='attempt')continue;
  const key=JSON.stringify([o.category,o.scope,o.payload.questionId]);
  if(!groups.has(key))groups.set(key,new Map());
  groups.get(key).set(o.id,o);
 }
 return [...groups.entries()].map(([key,records])=>{
  const attempts=[...records.values()].sort((a,b)=>a.clock-b.clock||a.id.localeCompare(b.id));
  return {key,attempts,completed:attempts.some(o=>o.payload.correct),mastered:attempts.length>=2&&attempts.slice(-2).every(o=>o.payload.correct)};
 });
}
export function reviewAnnotations(ops){
 const groups=new Map();
 for(const o of ops){
  if(!['bookmark','highlight'].includes(o.category)||!o.payload.itemId)continue;
  const key=JSON.stringify([o.category,o.scope,o.payload.itemId]);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(o);
 }
 return [...groups.entries()].map(([key,records])=>{
  const superseded=new Set(records.flatMap(o=>o.payload.parents||[]));
  const heads=records.filter(o=>!superseded.has(o.id));
  return {key,heads,conflict:heads.length>1,deleted:heads.length===1&&heads[0].kind==='delete'};
 });
}
export function recentSessions(ops){
 const sessions=new Map();
 for(const o of ops){
  if(o.category!=='reading'||o.kind!=='position'||!o.payload.sessionId)continue;
  const key=JSON.stringify([o.device,o.payload.sessionId]);
  const prev=sessions.get(key);
  if(!prev||o.clock>prev.clock||(o.clock===prev.clock&&o.id>prev.id))sessions.set(key,o);
 }
 return [...sessions.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||b.id.localeCompare(a.id));
}
