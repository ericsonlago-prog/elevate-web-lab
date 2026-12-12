// Experimental study record layer for journal.mjs.
export function studyRecords(journal,device){
 const categories=new Set(['reading','bookmark','highlight','recall','stq','urq','preferences']);
 function add(category,scope,kind,payload){
  if(!categories.has(category)||typeof scope!=='string'||!scope) throw Error('Invalid study scope');
  const resets=journal.read().filter(o=>o.kind==='reset'&&o.category===category&&(scope===o.scope||scope.startsWith(o.scope+'/'))).map(o=>o.id);
  return journal.append(device,category,scope,kind,{...payload,observedResets:resets});
 }
 function attempt(category,scope,questionId,correct){
  if(!['recall','stq','urq'].includes(category)||typeof correct!=='boolean'||!questionId) throw Error('Invalid attempt');
  return add(category,scope,'attempt',{questionId,correct});
 }
 function reset(category,scope){return add(category,scope,'reset',{});}
 function active(){
  const all=journal.read(), resets=all.filter(o=>o.kind==='reset');
  return all.filter(o=>o.kind!=='reset'&&resets.every(r=>r.category!==o.category||!(o.scope===r.scope||o.scope.startsWith(r.scope+'/'))||o.payload.observedResets?.includes(r.id)));
 }
 function reviewExcluded(){const ids=new Set(active().map(o=>o.id));return journal.read().filter(o=>o.kind!=='reset'&&!ids.has(o.id));}
 return {add,attempt,reset,active,reviewExcluded};
}
