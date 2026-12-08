const fs=require('fs');const {SourceMapConsumer}=require('/workspace/serbia-perf/app/node_modules/source-map');
const js=fs.readFileSync(process.argv[2],'utf8').split('\n');const map=JSON.parse(fs.readFileSync(process.argv[3]));
(async()=>{const smc=await new SourceMapConsumer(map);const sz={};let last=null;
smc.eachMapping(m=>{last=m;},null);
// approximate: bytes between consecutive mappings attributed to the earlier mapping's source
const ms=[];smc.eachMapping(m=>ms.push(m));
for(let i=0;i<ms.length;i++){const m=ms[i],n=ms[i+1];let b;if(n&&n.generatedLine===m.generatedLine)b=n.generatedColumn-m.generatedColumn;else b=(js[m.generatedLine-1]||'').length-m.generatedColumn;
const s=(m.source||'?').replace(/.*node_modules\//,'nm/');const pkg=s.startsWith('nm/')?s.split('/').slice(0,s.split('/')[1].startsWith('@')?3:2).join('/'):s.replace(/^\/src\/([^/]+\/)?.*/,'src/$1');sz[pkg]=(sz[pkg]||0)+b;}
const tot=Object.values(sz).reduce((a,b)=>a+b,0);console.log('mapped bytes',tot,'file bytes',fs.statSync(process.argv[2]).size);
Object.entries(sz).sort((a,b)=>b[1]-a[1]).slice(0,30).forEach(([k,v])=>console.log((v/1024).toFixed(0).padStart(7)+'KB '+k));})();
