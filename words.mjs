import {getStore} from '@netlify/blobs';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'};
export default async (request)=>{
 try{
  const store=getStore('khmara-sliv');
  if(request.method==='POST'){
   const data=await request.json();const word=String(data.word||'').trim().replace(/\s+/g,' ').slice(0,45);
   if(!word)return new Response(JSON.stringify({error:'Введіть слово'}),{status:400,headers});
   const id=`${Date.now()}-${crypto.randomUUID()}`;
   await store.setJSON(id,{id,word,createdAt:Date.now()});
   return new Response(JSON.stringify({ok:true}),{status:201,headers});
  }
  if(request.method==='GET'){
   const {blobs}=await store.list({paginate:false});
   const recent=blobs.sort((a,b)=>b.key.localeCompare(a.key)).slice(0,150);
   const entries=(await Promise.all(recent.map(x=>store.get(x.key,{type:'json'})))).filter(Boolean).sort((a,b)=>a.createdAt-b.createdAt);
   return new Response(JSON.stringify({entries}),{headers});
  }
  return new Response(JSON.stringify({error:'Method not allowed'}),{status:405,headers});
 }catch(e){return new Response(JSON.stringify({error:'Помилка сховища'}),{status:500,headers});}
};
export const config={path:'/.netlify/functions/words'};
