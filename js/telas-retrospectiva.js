// Retrospectiva da temporada: o ano em telas cheias, e cada tela vira uma imagem para enviar. A conta fica em retrospectiva.js.

let retro=null; // {s, number, pages, at, shots: Map de página para arquivo, drawnAt, wait, busy}
const RETRO_SIZE=[390,693.34], RETRO_PIXELS=1080; // a imagem sai com 1080 por 1920

// ---------- As telas ----------
const retroTeam=(t,size,onLight)=>`<span class="retro-team">${teamCrest(t,size,onLight)}<b>${escapeHtml(t.name)}</b></span>`;
// Nome comprido diminui para caber na linha.
const retroName=(name,max)=>`<h2 style="font-size:${Math.round(name.length>12 ? max*12/name.length+8 : max)}px">${escapeHtml(name)}</h2>`;
const retroGame=g=>`<div class="retro-game">${[[g.home,g.homeGoals],[g.away,g.awayGoals]].map(([t,n])=>`<div>${teamCrest(t,46,true)}<b>${escapeHtml(t.name)}</b><i>${n}</i></div>`).join("")}</div>`;
const highFirst=g=>`${Math.max(g.homeGoals,g.awayGoals)} a ${Math.min(g.homeGoals,g.awayGoals)}`;
// Só entra o que aconteceu no ano: [{ cls, body }].
function retroPages(s,r){
  const pages=[], add=(cls,body)=>pages.push({cls,body}), {numbers:y,titles,names}=r, first=titles[0];
  const number=n=>n.toLocaleString("pt-BR",{useGrouping:"always"}), where=x=>`<p>${escapeHtml(`${names[x.part]}, ${stageText(x.game.stage,x.game.leg).toLowerCase()}`)}</p>`;
  const cup=(part,w)=>TROPHY.svg(seasonTrophy(s,part),{w});
  add("amber cover",`<p class="retro-lead">${escapeHtml(s.name)}</p><div class="retro-year">${[...`${r.number}`].map(c=>`<span>${c}</span>`).join("")}</div>${y.games?`<h2>O ano em ${number(y.games)} ${y.games===1?"jogo":"jogos"} e ${number(y.goals)} ${y.goals===1?"gol":"gols"}</h2>`:""}<div class="retro-crests">${titles.slice(0,6).map(t=>teamCrest(t.champion,54,true)).join("")}</div>`);
  if(first){
    const c=first.champion, t=r.list[first.part], final=t?.league && t.knockout.at(-1)?.matches.length===1 && !t.knockout.at(-1).matches[0].legs ? t.knockout.at(-1).matches[0] : null, w=t && recordOf(t,c.id);
    add("champ",`<div class="retro-cup">${cup(first.part,190)}</div>${teamCrest(c,84)}${retroName(c.name,74)}<p class="retro-lead">${escapeHtml(`Campeão da ${first.name} ${timesText(seasonTitles(s,r.number)[first.part][c.name])}`.trim())}</p>${final?.winner?`<p>${escapeHtml(`Final: ${highFirst(final)}${final.pens?" e pênaltis":""} contra ${(final.winner.id===final.home.id?final.away:final.home).name}`)}</p>`:""}${w?`<p>${plural(w.w,"vitória","vitórias")}, ${plural(w.d,"empate","empates")} e ${plural(w.l,"derrota","derrotas")}</p>`:""}`);
  }
  if(titles.length>1) add("board cups",`<h2>Também levantaram taça</h2>${titles.slice(1).map(t=>`<div class="retro-line">${cup(t.part,74)}<div><small>${escapeHtml(t.name)}</small>${retroTeam(t.champion,34)}${t.runnerUp?`<small>vice: ${escapeHtml(t.runnerUp.name)}</small>`:""}</div></div>`).join("")}`);
  if(r.upset) add("chalk",`<h2 class="huge">Deu zebra</h2>${retroGame(r.upset.game)}<p class="retro-lead">${escapeHtml(`${r.upset.winner.name} tinha força ${r.upset.powers[0]}. ${r.upset.loser.name}, ${r.upset.powers[1]}.`)}</p>${where(r.upset)}`);
  if(r.rout || r.most) add("sky",`${r.rout?`<h2 class="huge">${highFirst(r.rout.game)}</h2><p class="retro-lead">A maior goleada do ano</p>${retroGame(r.rout.game)}${where(r.rout)}`:""}${r.most?`<h3>O jogo com mais gols</h3>${retroGame(r.most.game)}${where(r.most)}`:""}`);
  const line=(label,t,value,note)=>`<div class="retro-line"><div><small>${label}</small>${retroTeam(t,34)}</div><strong>${value}<small>${escapeHtml(note)}</small></strong></div>`, rank=x=>`era a ${x.rank}ª força da ${names[x.part]}`;
  const best=[y.attack&&line("Melhor ataque",y.attack.team,y.attack.goals,`${y.attack.goals===1?"gol":"gols"} em ${plural(y.attack.games,"jogo","jogos")}`),y.defense&&line("Melhor defesa",y.defense.team,y.defense.goals,`${y.defense.goals===1?"sofrido":"sofridos"} em ${plural(y.defense.games,"jogo","jogos")}`),
    y.unbeaten&&line("Mais tempo sem perder",y.unbeaten.team,y.unbeaten.games,y.unbeaten.games===1?"jogo":"jogos"),y.surprise&&line("Surpresa",y.surprise.team,`${y.surprise.place}º`,rank(y.surprise)),y.letdown&&line("Decepção",y.letdown.team,`${y.letdown.place}º`,rank(y.letdown))].filter(Boolean).join("");
  if(best) add("board",`<h2>Os donos dos números</h2>${best}`);
  if(r.moves.length){
    const half=(up,title)=>{ const own=r.moves.filter(m=>(m.to<m.from)===up); return `<div class="retro-half ${up?"rose":"fell"} ${own.length>8?"many":""}"><h2>${title}</h2><div class="retro-cols">${s.divisions.map((d,i)=>{ const list=own.filter(m=>(up?m.to:m.from)===i); return list.length?`<div><small>${up?"Para a":"Da"} ${escapeHtml(d.name)}</small>${list.map(m=>retroTeam(s.teams[m.id],own.length>8?20:30,up)).join("")}</div>`:""; }).join("")}</div></div>`; };
    add("red halves",half(true,"Subiram")+half(false,"Caíram"));
  }
  if(r.fines.length) add("red",`<h2 class="huge">Na mesa do tribunal</h2>${r.fines.slice(0,5).map(p=>`<div class="retro-line"><div>${retroTeam(p.team,38)}<small>${p.kind==="debt"?`Dívida de ${escapeHtml(moneyText(s,p.debt))}`:`Escalação irregular. ${escapeHtml(clauseText(p))}`}</small></div><strong>−${p.points}<small>pontos</small></strong></div>`).join("")}${r.fines.length>5?`<p>E mais ${plural(r.fines.length-5,"clube","clubes")}.</p>`:""}`);
  const m=r.mine;
  if(m) add("champ",`<p class="retro-lead">O ano do seu time</p>${teamCrest(m.team,120)}${retroName(m.team.name,74)}<p class="retro-lead">${m.champion?"Campeão da":`${m.place}º lugar na`} ${escapeHtml(names[m.part])}</p><div class="retro-three">${[[m.w,"vitória","vitórias"],[m.d,"empate","empates"],[m.l,"derrota","derrotas"]].map(([n,one,many])=>`<div><b>${n}</b><small>${n===1?one:many}</small></div>`).join("")}</div>${m.best?`<p>${escapeHtml(`Melhor vitória: ${m.best.own} a ${m.best.other} em cima de ${m.best.rival.name}`)}</p>`:""}${m.goal?`<p class="retro-tag">Meta ${m.met?"cumprida":"não cumprida"}: ${escapeHtml(goalText(s,m.goal))}</p>`:""}`);
  const fact=(label,body)=>`<div class="retro-fact"><small>${escapeHtml(label)}</small>${body}</div>`, text=x=>`<b>${escapeHtml(x)}</b>`;
  add("amber",`<p class="retro-lead">${escapeHtml(`${s.name} ${r.number}`)}</p>${first?`<div class="retro-main">${teamCrest(first.champion,72,true)}<div><small>Campeão</small>${retroName(first.champion.name,54)}</div></div>`:""}${titles.slice(1).map(t=>fact(t.name,retroTeam(t.champion,24,true))).join("")}${r.upset?fact("Zebra",text(`${r.upset.winner.name} ${highFirst(r.upset.game)} ${r.upset.loser.name}`)):""}${y.surprise?fact("Surpresa",retroTeam(y.surprise.team,24,true)):""}${y.letdown?fact("Decepção",retroTeam(y.letdown.team,24,true)):""}${r.fines.length?fact("Perderam pontos",text([...new Set(r.fines.map(p=>p.team.name))].join(", "))):""}`);
  return pages;
}
const retroCard=p=>`<div class="retro-page ${p.cls}"><div class="retro-body"><div class="retro-fit">${p.body}</div></div><footer>Brocket</footer></div>`;
// Se o conteúdo não cabe, ele diminui por inteiro: nada fica cortado e a tela não rola.
function fitRetro(box){
  const body=box.querySelector(".retro-body"), fit=body.firstElementChild, css=getComputedStyle(body);
  const scale=Math.min(1,(body.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom))/fit.scrollHeight);
  fit.style.transform=scale<1 ? `scale(${scale})` : "";
}

// ---------- Abrir, passar e fechar ----------
function retroButton(){ return `<button class="retro-open" data-retro="open"><span><strong>Retrospectiva</strong><small>O ano em telas, para mandar aos amigos</small></span>${CHEVRON}</button>`; }
function openRetro(s,number){
  const r=retrospective(s,number); if(!r) return;
  retro={pages:retroPages(s,r),name:slug(`${s.name}-${number}`),at:0,shots:new Map(),drawnAt:0,wait:0,busy:false};
  $("#retro").hidden=false; $(".app").inert=true; drawRetro();
}
function closeRetro(){
  if(!retro) return;
  clearTimeout(retro.wait); retro=null;
  $("#retro").hidden=true; $("#retro").innerHTML=""; $(".app").inert=false;
  $('[data-retro="open"]')?.focus({preventScroll:true});
}
function drawRetro(){
  const {pages,at}=retro, last=at===pages.length-1;
  $("#retro").innerHTML=`<div class="retro-frame">${retroCard(pages[at])}<div class="retro-bars" role="img" aria-label="Tela ${at+1} de ${pages.length}">${pages.map((_,i)=>`<i class="${i<=at?"on":""}"></i>`).join("")}</div>
  <button class="retro-side back" data-retro="back" aria-label="Tela anterior" ${at?"":"disabled"}></button><button class="retro-side next" data-retro="next" tabindex="-1" aria-hidden="true"></button>
  <button class="retro-close" data-retro="close" aria-label="Fechar"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="retro-dock"><button class="secondary" data-retro="one">Enviar esta</button><button class="primary" data-retro="${last?"all":"next"}">${last?`Enviar as ${pages.length}`:"Próxima"}</button></div></div>`;
  retro.drawnAt=performance.now();
  fitRetro($("#retro")); $("#retro .primary").focus({preventScroll:true});
  // A imagem é feita antes de ser pedida: o iPhone só abre o menu de enviar logo depois do toque.
  clearTimeout(retro.wait); retro.wait=setTimeout(()=>prepareRetro(last ? pages.map((_,i)=>i) : [at]).catch(()=>{}),500);
}
function moveRetro(step){ const at=retro.at+step; if(at<0 || at>=retro.pages.length) return; retro.at=at; drawRetro(); }

// ---------- Enviar ----------
async function retroShot(page,name){
  const sheet=document.createElement("div"); sheet.className="retro-sheet"; sheet.innerHTML=retroCard(page); document.body.append(sheet);
  try{
    await document.fonts.ready;
    for(let i=0;i<20 && [...sheet.querySelectorAll("img[data-crest]")].some(x=>crestState.get(x.dataset.crest)==="loading");i++) await new Promise(r=>setTimeout(r,100));
    sheet.querySelectorAll("img[data-drawn]").forEach(x=>{ x.src=x.dataset.drawn; });
    await embedCrests(sheet);
    await Promise.all([...sheet.querySelectorAll("img")].map(i=>i.decode().catch(()=>{})));
    fitRetro(sheet);
    const canvas=await html2canvas(sheet,{backgroundColor:null,width:RETRO_SIZE[0],height:RETRO_SIZE[1],scale:RETRO_PIXELS/RETRO_SIZE[0],useCORS:true,logging:false,onclone:embedStyles,windowWidth:Math.max(RETRO_SIZE[0],window.innerWidth)});
    const blob=await new Promise(done=>canvas.toBlob(done,"image/png")); canvas.width=canvas.height=0;
    if(!blob) throw new Error("Imagem vazia");
    return new File([blob],name,{type:"image/png"});
  } finally{ sheet.remove(); }
}
// Faz as imagens que faltam, uma por vez. Quem chega no meio espera a vez.
function prepareRetro(list){
  const own=retro, run=async()=>{ for(const i of list){ if(retro!==own) return; if(!own.shots.has(i)) own.shots.set(i,await retroShot(own.pages[i],`${own.name}-${String(i+1).padStart(2,"0")}.png`)); } };
  return own.queue=(own.queue||Promise.resolve()).catch(()=>{}).then(run);
}
async function sendRetro(list,button){
  const own=retro; if(own.busy) return;
  if(typeof html2canvas!=="function"){ toast("Não consegui abrir o gerador de imagens. Feche e abra o Brocket."); return; }
  const text=button.textContent;
  own.busy=true;
  try{
    if(list.some(i=>!own.shots.has(i))){
      button.textContent="Preparando..."; clearTimeout(own.wait);
      await prepareRetro(list);
    }
    if(retro!==own) return;
    const files=list.map(i=>own.shots.get(i));
    if(matchMedia("(pointer:coarse)").matches && navigator.canShare?.({files})){
      try{ await navigator.share({files}); return; }
      catch(e){
        if(e.name==="AbortError") return;
        if(e.name==="NotAllowedError"){ toast("Imagem pronta. Toque de novo para enviar."); return; }
      }
    }
    files.forEach(file=>{ const a=document.createElement("a"), url=URL.createObjectURL(file); a.href=url; a.download=file.name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),60000); });
    toast(files.length===1?"Imagem salva.":`${files.length} imagens salvas.`);
  }catch{ toast("Não consegui gerar a imagem."); }
  finally{ own.busy=false; if(button.isConnected) button.textContent=text; }
}

document.addEventListener("click",e=>{
  const button=e.target.closest("[data-retro]"), action=button?.dataset.retro; if(!action) return;
  if(action==="open"){ const s=currentSeason(); if(s) openRetro(s,seasonYear??s.number); return; }
  if(!retro) return;
  if(action==="close") closeRetro();
  else if(action==="back") moveRetro(-1);
  else if(action==="next") moveRetro(1);
  // Quem passa as telas depressa não pode enviar sem querer: na última, o botão fica no mesmo lugar.
  else if(performance.now()-retro.drawnAt>500) sendRetro(action==="all" ? retro.pages.map((_,i)=>i) : [retro.at],button);
});
document.addEventListener("keydown",e=>{ if(!retro) return; if(e.key==="Escape") closeRetro(); else if(e.key==="ArrowRight") moveRetro(1); else if(e.key==="ArrowLeft") moveRetro(-1); });
window.addEventListener("resize",()=>{ if(retro) fitRetro($("#retro")); });
