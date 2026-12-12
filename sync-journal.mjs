// Experimental coordinator; UI and authentication integration pending.
export function syncJournal(journal,cloud){
 let running=null;
 function sync({mode='smart',selectedIds=[]}={}){
  if(running)return running;
  if(mode==='offline')return Promise.resolve({status:'offline'});
  if(!['smart','review'].includes(mode))return Promise.reject(Error('Invalid sync mode'));
  running=(async()=>{
   const remote=await cloud.pull();
   const local=journal.read();
   const known=new Set(local.map(o=>o.id));
   const remoteIds=new Set(remote.map(o=>o.id));
   const incoming=remote.filter(o=>!known.has(o.id));
   if(mode==='review'){
    const selected=new Set(selectedIds);
    journal.merge(incoming.filter(o=>selected.has(o.id)));
    return {status:'review',incoming:incoming.filter(o=>!selected.has(o.id)),outgoing:local.filter(o=>!remoteIds.has(o.id))};
   }
   journal.merge(remote);
   await cloud.push(journal.read().filter(o=>!remoteIds.has(o.id)));
   return {status:'synced',received:incoming.length};
  })().finally(()=>{running=null});
  return running;
 }
 return {sync};
}
