// ---------- Uso sem internet ----------
// O sw.js guarda o site. Aqui ficam o registro dele, os escudos guardados com antecedência e o aviso em Ajustes.
const CREST_CACHE="brocket-escudos";
const offlineCapable="serviceWorker" in navigator && "caches" in window;
const allCrests=()=>[...new Set(Object.keys(REAL_CRESTS).flatMap(name=>[realCrest(name,false),realCrest(name,true)]))];

async function renderOffline(){
  const el=$("#offlineStatus");
  if(!offlineCapable){ el.textContent="Este navegador não guarda o Brocket para abrir sem internet."; return; }
  const sites=(await caches.keys()).filter(n=>n.startsWith("brocket-site-"));
  const ready=(await Promise.all(sites.map(async n=>(await caches.open(n)).match(new URL("./",location.href).href)))).some(Boolean);
  if(!ready){ el.textContent="O Brocket ainda não está guardado neste aparelho. Abra com internet e espere um pouco."; return; }
  const all=allCrests(), kept=new Set((await (await caches.open(CREST_CACHE)).keys()).map(r=>r.url));
  const have=all.filter(u=>kept.has(new URL(u).href)).length;
  el.textContent=have===all.length ? "Pronto: o Brocket e os escudos estão guardados neste aparelho."
    : `Pronto: o Brocket está guardado neste aparelho. Escudos guardados: ${have} de ${all.length}. Os que faltam aparecem desenhados.`;
}
// Poucos de cada vez, para não atrapalhar quem já está jogando. O que faltar fica para a próxima vez que abrir.
async function keepCrests(){
  const cache=await caches.open(CREST_CACHE), kept=new Set((await cache.keys()).map(r=>r.url));
  const missing=allCrests().filter(u=>!kept.has(new URL(u).href));
  let fails=0;
  const worker=async()=>{
    while(missing.length && fails<8 && navigator.onLine){
      const url=missing.shift();
      try{
        const res=await fetch(url,{mode:"cors"});
        if(!res.ok || !(res.headers.get("content-type")||"").startsWith("image/")) throw new Error(url);
        await cache.put(url,res);
      }catch{ fails++; }
    }
  };
  await Promise.all([worker(),worker(),worker(),worker()]);
}
async function startOffline(){
  try{
    navigator.serviceWorker.addEventListener("message",e=>{ if(e.data==="new-version") toast("Versão nova guardada. Feche e abra o Brocket para usar."); });
    await navigator.serviceWorker.register("sw.js",{updateViaCache:"none"});
    const {active}=await navigator.serviceWorker.ready;
    active.postMessage("opened");
    await renderOffline();
    if(!navigator.connection?.saveData) await keepCrests();
  }catch{} // sem espaço ou bloqueado pelo navegador: o site segue funcionando com internet
  renderOffline().catch(()=>{});
}
// O gerador de imagens copia a tela para uma página à parte, que não enxerga os arquivos guardados.
// Sem isto, a imagem baixada sem internet sai sem cores, fontes e escudos.
const dataUrl=blob=>new Promise((ok,fail)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=fail; r.readAsDataURL(blob); });
let styleText=null;
async function embedStyles(doc){
  try{
    if(!styleText){
      const link=document.querySelector('link[rel="stylesheet"]').href, res=await fetch(link);
      if(!res.ok) return;
      let css=await res.text();
      const files=[...new Set([...css.matchAll(/url\("(fontes\/[^"]+)"\)/g)].map(m=>m[1]))];
      const fonts=await Promise.all(files.map(async f=>[f,await dataUrl(await (await fetch(new URL(f,link))).blob())]));
      fonts.forEach(([f,data])=>{ css=css.replaceAll(f,data); });
      styleText=css;
    }
    const style=doc.createElement("style");
    style.textContent=styleText; doc.head.appendChild(style);
    await Promise.all([...doc.fonts].map(f=>f.load().catch(()=>{})));
  }catch{} // fica o caminho normal, que funciona com internet
}
async function embedCrests(sheet){
  if(!offlineCapable) return;
  await Promise.all([...sheet.querySelectorAll('img[src^="http"]')].map(async img=>{
    try{ const saved=await caches.match(img.src,{cacheName:CREST_CACHE,ignoreVary:true}); if(saved) img.src=await dataUrl(await saved.blob()); }catch{}
  }));
}
renderOffline().catch(()=>{});
if(offlineCapable){
  if(document.readyState==="complete") startOffline(); else window.addEventListener("load",startOffline);
  window.addEventListener("online",()=>keepCrests().then(renderOffline).catch(()=>{}));
}
