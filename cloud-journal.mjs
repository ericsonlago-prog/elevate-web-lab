// Experimental transport for existing study_progress table.
// Caller supplies authenticated user ID and a fresh access token.
export function cloudJournal({url,key,userId,token}){
 const endpoint=url.replace(/\/$/,'')+'/rest/v1/study_progress';
 const headers=()=>({apikey:key,Authorization:'Bearer '+token(),'Content-Type':'application/json'});
 async function pull(){
  const result=[];let offset=0;
  while(true){
   const q=new URLSearchParams({select:'item_key,data',user_id:'eq.'+userId,item_key:'like.journal_v1_*',order:'item_key.asc',limit:'200',offset:String(offset)});
   const r=await fetch(endpoint+'?'+q,{headers:headers()});
   if(!r.ok)throw Error('Cloud read failed: '+r.status);
   const rows=await r.json();result.push(...rows.map(x=>x.data));
   if(rows.length<200)return result;offset+=rows.length;
  }
 }
 async function push(ops){
  for(const op of ops){
   if(op.profile!==userId)throw Error('Profile mismatch');
   const r=await fetch(endpoint+'?on_conflict=user_id,item_key',{method:'POST',headers:{...headers(),Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({user_id:userId,item_key:'journal_v1_'+op.id,data:op,updated_at:new Date().toISOString()})});
   if(!r.ok)throw Error('Cloud write failed: '+r.status);
  }
 }
 return {pull,push};
}
