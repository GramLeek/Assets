const fs=require('fs'),assert=require('node:assert'),s=fs.readFileSync('index.html','utf8'),js=s.split('<script>').pop().split('</script>')[0];new Function(js);
const ids=[...s.matchAll(/ id="([\w-]+)"/g)].map(m=>m[1]);console.log('missing',Array.from(js.matchAll(/\$\("([\w-]+)"\)/g),m=>m[1]).filter(x=>!ids.includes(x)),'duplicates',ids.filter((x,i)=>ids.indexOf(x)!==i));
eval(js.slice(js.indexOf('function archive('),js.indexOf("$('pack').onclick"))+";archive(require('fs').readdirSync('hq').filter(x=>/^\\d|webm$/.test(x)).map(x=>[x,fs.readFileSync('hq/'+x)])).arrayBuffer().then(a=>fs.writeFileSync('pack.zip',Buffer.from(a)))");
const scan=new Function('fetch','CONFIG','delay','setScanProgress',js.slice(js.indexOf('function masterRows'),js.indexOf('function setScanProgress'))+js.slice(js.indexOf('async function scanJetton'),js.indexOf('let lastScanData'))+';return scanJetton');
(async()=>{for(const total of [100,0]){
const run=scan(async()=>({ok:true,json:async()=>({jetton_masters:[{total_supply:total}],jetton_wallets:[{balance:4},{balance:10}]})}),{},()=>{},()=>{});
if(total)assert.equal((await run('a'.repeat(48))).largest,10);else await assert.rejects(run('a'.repeat(48)),/INCOMPLETE/)}
console.log("Scanner checks passed")})();
