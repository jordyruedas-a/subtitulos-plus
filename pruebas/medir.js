// Corre background.js real (arreglos incluidos) en Node sobre un volcado {cues:[{t}]} y guarda en->es en orden.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.resolve(__dirname,'..');
let oyente=null;
const ctx={fetch,console,encodeURIComponent,setTimeout,Map,Set,JSON,Promise,module:undefined,
  chrome:{runtime:{onMessage:{addListener:f=>oyente=f}}},
  importScripts:(...f)=>f.forEach(x=>vm.runInContext(fs.readFileSync(path.join(raiz,x),'utf8'),ctx))};
ctx.globalThis=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'background.js'),'utf8'),ctx);
const d=require(path.resolve(process.argv[2]));
const lista=d.cues.map(c=>c.t);
const msg = process.argv[4] ? {tipo:'traducir',lista,orden:true} : {tipo:'traducir',lista};
oyente(msg,null,res=>{
  const L=ctx.SubesArreglos.limpiar;
  const out=lista.map(t=>({en:L(t),es:res[L(t)]}));
  fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
  console.log('frases',out.length,'sin traducir',out.filter(x=>x.es==null).length);
});
