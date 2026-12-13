const assert=require('node:assert/strict');
const h=new Function('Deno','fetch',require('fs').readFileSync(__dirname+'/index.js','utf8')+';return handle')({env:{get:()=> 'example'},serve(){}},async url=>({ok:true,json:async()=>url.includes('masters?')?{jetton_masters:[{total_supply:'100'}]}:{jetton_wallets:[{balance:'20'},{balance:'15'}]}}));
const key=require('node:crypto').createHash('sha256').update('gramleek-webhook:example').digest('hex');
const test=(text,secret=key)=>h(new Request('https://example.org/',{method:'POST',headers:{'x-telegram-bot-api-secret-token':secret},body:JSON.stringify({message:{chat:{id:5},text}})}));
(async()=>{
assert.equal((await test('/start','bad')).status,403);
assert.equal(await (await test('/start@anotherbot')).text(),'OK');
for(const [msg,part] of [['/start','inspector'],['/play','#play'],['/stickers','#stickers'],['/cafe','LeekCafe'],['/scan hi','address'],['/leek','35.00%']]){
const result=await(await test(msg)).json();assert.ok(result.text.includes(part));assert.equal(result.chat_id,5)}
console.log('Bot tests passed')
})()
