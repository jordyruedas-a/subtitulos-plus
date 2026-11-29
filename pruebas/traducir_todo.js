// Corre background.js real (con arreglos.js) en Node y traduce todas las frases de frases.json
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.resolve(__dirname,'..');
let oyente=null;
const ctx={fetch,console,encodeURIComponent,setTimeout,Map,Set,JSON,module:undefined,
  chrome:{runtime:{onMessage:{addListener:f=>oyente=f}}},
  importScripts:(...f)=>f.forEach(x=>vm.runInContext(fs.readFileSync(path.join(raiz,x),'utf8'),ctx))};
ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'background.js'),'utf8'),ctx);
const d=require('./frases.json');const en=d.find(t=>t.label==='English').cues;
const lista=en.map(c=>c.t);
oyente({tipo:'traducir',lista},null,res=>{
  const L=ctx.SubesArreglos.limpiar;
  [...new Set(lista.map(L))].forEach((k,i)=>console.log(i,k,'\n   =>',res[k]));
});
