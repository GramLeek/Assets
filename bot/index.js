// GramLeekBot. Telegram's secret header authenticates delivery. No update storage.
const site='https://gramleek.xyz/';
const endpoint='https://iicdizirejrnxwcuncff.supabase.co/functions/v1/gramleek-bot';
const leek='EQAmoQqDz6woBJ1dvwFl14PHdD6CE3eVMd58INFRKp3n9Ycw';
async function scan(address){
 if(!/^(?:[EU]Q[\w-]{46}|0:[a-f0-9]{64})$/i.test(address))return 'Use /scan followed by a TON jetton master address.';
 const read=async path=>{
  const r=await fetch('https://toncenter.com/api/v3/jetton/'+path,{signal:AbortSignal.timeout(2800)});
  if(!r.ok)throw Error();return r.json();
 };
 const a=encodeURIComponent(address);
 const master=(await read('masters?address='+a+'&limit=1')).jetton_masters?.[0];
 if(!master?.total_supply)throw Error();
 await new Promise(resolve=>setTimeout(resolve,1050));
 const list=(await read('wallets?jetton_address='+a+'&exclude_zero_balance=true&limit=50&sort=desc')).jetton_wallets;
 const values=list.map(x=>Number(x.balance)).sort((a,b)=>b-a),total=Number(master.total_supply);
 const share=n=>100*values.slice(0,n).reduce((a,b)=>a+b,0)/total;
 if(!values.length||!Number.isFinite(share(50))||values.some(v=>v<0)||!(total>0)||share(50)>100.0001)throw Error();
 return ['GRAMLEAKS  /  '+new Date().toISOString().slice(0,10),address,...[1,10,20,50].map(n=>'Top '+n+' · '+share(n).toFixed(2)+'%'),'Mintable · '+(typeof master.mintable==='boolean'?String(master.mintable):'unknown'),'Admin · '+(master.admin_address?'present':'not returned'),'TON Center · Includes pools. Addresses may share owners.','https://tonviewer.com/'+a].join('\n');
}
async function reply(m){
 if(!m?.text||!m.chat?.id)return null;
 const [cmd,arg]=m.text.trim().split(/\s+/),[verb,target]=cmd.toLowerCase().split('@');
 if(target&&target!=='gramleekbot')return null;
 const menu=[[{text:'Play',url:site+'#play'},{text:'Stickers',url:site+'#stickers'}],[{text:'GramLeaks',url:site+'#gramleaks'},{text:'Leek Café',url:'https://t.me/LeekCafe'}]];
 const lines={'/start':'GramLeek · TON’s unofficial inspector.\n/scan <contract> — inspect a jetton\n/leek — LEEK report\n/play · /stickers · /cafe','/play':'Protect the pool. The admin is asleep.\n'+site+'#play','/stickers':'20 stills and one animation.\n'+site+'#stickers','/cafe':'Coffee break. https://t.me/LeekCafe'};
 let text=Object.hasOwn(lines,verb)?lines[verb]:null;
 if(verb==='/scan'||verb==='/leek'){
  try{text=await scan(verb==='/leek'?leek:arg||'')}catch{text='TON Center data unavailable. Try again later. '+site+'#gramleaks'}
 }
 return text?{method:'sendMessage',chat_id:m.chat.id,text,link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:menu}}:null;
}
async function handle(req){
 if(req.method!=='POST')return new Response(null,{status:405});
 const token=Deno.env.get('GRAMLEEK_BOT_TOKEN');
 if(!token)return new Response('Inactive',{status:503});
 const secret=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('gramleek-webhook:'+token))),n=>n.toString(16).padStart(2,'0')).join('');
 try{
  if(new URL(req.url).pathname.endsWith('/activate')){
   if(req.headers.get('x-activation-key')!==token)return new Response(null,{status:403});
   const api=async(method,body={})=>{
    const r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json();if(!d.ok)throw Error();return d.result;
   };
   if((await api('getMe')).username.toLowerCase()!=='gramleekbot')return new Response('Wrong bot',{status:409});
   const existing=(await api('getWebhookInfo')).url;
   if(existing&&existing!==endpoint)return new Response('A different webhook is already active',{status:409});
   await api('setWebhook',{url:endpoint,secret_token:secret,allowed_updates:['message'],max_connections:2});
   return new Response((await api('getWebhookInfo')).url===endpoint?'Connected':'Check Telegram');
  }
  if(req.headers.get('x-telegram-bot-api-secret-token')!==secret)return new Response(null,{status:403});
  const result=await reply((await req.json()).message);
  return result?Response.json(result):new Response('OK');
 }catch{return new Response('Request failed',{status:502})}
}
Deno.serve(handle);
