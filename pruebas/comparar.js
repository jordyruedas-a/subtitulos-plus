const d=require('./frases.json');const en=d.find(t=>t.label==='English').cues.slice(0,150);
const limpiar=t=>String(t||'').replace(/\s*\n\s*/g,' ').replace(/\s+/g,' ').trim();
async function pedir(texto,sl='auto'){const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl='+sl+'&tl=es&dt=t&q='+encodeURIComponent(texto));const j=await r.json();return (j[0]||[]).map(x=>x[0]).join('');}
(async()=>{
 const ks=[...new Set(en.map(c=>limpiar(c.t)))];
 const lote=(await pedir(ks.join('\n'))).split('\n');
 console.log('lote',lote.length,'de',ks.length);
 for(let i=0;i<ks.length;i++){console.log(i,ks[i],'\n   =>',lote[i]);}
})();
