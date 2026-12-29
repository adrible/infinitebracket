// Guarda o Brocket no aparelho para abrir sem internet. Não toca no localStorage, onde ficam os campeonatos.
//
// Com internet, abrir o site confere todos os arquivos e usa os mais novos. A cópia guardada só entra
// quando a conexão falha ou demora. Os arquivos trocam todos juntos: nunca metade de cada versão.
// A lista de arquivos sai do index.html e do style.css, então uma versão nova não precisa mudar nada aqui.
const SITE="brocket-site-", CRESTS="brocket-escudos", PATIENCE=4000;
const HOME=self.registration.scope;
const FIXED=/\/(fontes|libs)\//; // a versão está no nome do arquivo: não precisa conferir de novo
let behind=false;                // abriu com a cópia guardada porque a conexão demorou

// A página inicial é gravada por último: uma cópia sem ela ficou pela metade e não vale.
async function savedSite(){
  const names=(await caches.keys()).filter(n=>n.startsWith(SITE)).sort().reverse();
  for(const name of names){ const cache=await caches.open(name); if(await cache.match(HOME)) return {name,cache}; }
  return null;
}
async function download(url,signal){
  const res=await fetch(url,{cache:"no-cache",signal});
  const type=res.headers.get("content-type")||"";
  // O site responde a página inicial quando o arquivo não existe, e redes de hotel trocam a resposta pela delas.
  if(!res.ok || (url!==HOME && type.includes("text/html"))) throw new Error(`Resposta errada: ${url}`);
  return {url,type,body:await res.arrayBuffer()};
}
const textOf=file=>new TextDecoder().decode(file.body);
const local=(paths,base)=>paths.map(p=>new URL(p,base).href).filter(u=>u.startsWith(HOME) && u!==HOME);
async function siteFiles(old,signal){
  const get=async url=>{
    const kept=FIXED.test(url) && await old?.cache.match(url);
    return kept ? {url,type:kept.headers.get("content-type"),body:await kept.arrayBuffer()} : download(url,signal);
  };
  const home=await download(HOME,signal), html=textOf(home);
  if(!html.includes("<title>Brocket</title>")) throw new Error("Não é o Brocket");
  const first=await Promise.all([...new Set(local([...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>m[1]),HOME))].map(get));
  const inCss=first.filter(f=>f.url.endsWith(".css")).flatMap(f=>local([...textOf(f).matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]).filter(p=>!p.startsWith("data:")),f.url));
  return [...first,...await Promise.all([...new Set(inCss)].map(get)),home];
}
const same=(a,b)=>{ const x=new Uint8Array(a), y=new Uint8Array(b); return x.length===y.length && x.every((v,i)=>v===y[i]); };
// Baixa o site e troca a cópia guardada se algo mudou. Devolve true quando trocou.
async function refresh(signal){
  const old=await savedSite(), files=await siteFiles(old,signal);
  if(old){
    const equal=await Promise.all(files.map(async f=>{ const r=await old.cache.match(f.url); return !!r && same(await r.arrayBuffer(),f.body); }));
    if(equal.every(Boolean)) return false;
  }
  const name=SITE+String(Date.now()).padStart(15,"0"), cache=await caches.open(name);
  try{ for(const f of files) await cache.put(f.url,new Response(f.body,{headers:{"content-type":f.type}})); }
  catch(e){ await caches.delete(name); throw e; } // sem espaço: fica a cópia anterior
  await Promise.all((await caches.keys()).filter(n=>n.startsWith(SITE) && n<name).map(n=>caches.delete(n)));
  return true;
}

async function openSite(request){
  const stop=new AbortController(), timer=setTimeout(()=>stop.abort(),PATIENCE);
  try{ await refresh(stop.signal); behind=false; }
  catch{ behind=true; }
  finally{ clearTimeout(timer); }
  const site=await savedSite();
  return (await site?.cache.match(HOME)) || fetch(request);
}
async function siteFile(request){
  const site=await savedSite();
  return (await site?.cache.match(request,{ignoreSearch:true})) || fetch(request);
}
async function crest(request){
  const cache=await caches.open(CRESTS), saved=await cache.match(request.url,{ignoreVary:true});
  if(saved) return saved;
  const res=await fetch(request);
  if(res.ok && (res.headers.get("content-type")||"").startsWith("image/")) await cache.put(request.url,res.clone()).catch(()=>{});
  return res;
}

self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(refresh()); });
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const {request}=e, url=new URL(request.url);
  if(request.method!=="GET") return;
  if(request.mode==="navigate"){ if([HOME,`${HOME}index.html`].includes(url.origin+url.pathname)) e.respondWith(openSite(request)); return; }
  if(url.href.startsWith(HOME)) e.respondWith(siteFile(request));
  // Só os escudos que o site de origem deixa copiar: os outros ocupariam espaço demais.
  else if(request.destination==="image" && request.mode==="cors") e.respondWith(crest(request));
});
// A página avisa quando terminou de abrir. Se ela abriu com a cópia guardada, baixa a nova com calma para a próxima vez.
self.addEventListener("message",e=>{
  if(e.data!=="opened" || !behind) return;
  e.waitUntil(refresh().then(changed=>{ behind=false; if(changed) e.source?.postMessage("new-version"); }).catch(()=>{}));
});
