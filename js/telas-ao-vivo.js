// Tela da rodada ao vivo: o relógio, o placar grande e a tabela que se mexe a cada gol. A conta fica em ao-vivo.js.
const LIVE_TICK=400, LIVE_SPEEDS=[1,2,4], LIVE_SPEED="brocket-live-speed"; // a velocidade fica fora dos dados salvos
const PENS_PART=9; // depois das partes com relógio, a disputa de pênaltis
let live=null, liveSpeed=1;
try{ liveSpeed=LIVE_SPEEDS.find(x=>x===Number(localStorage.getItem(LIVE_SPEED))) || 1; }catch{}

// Joga e salva a rodada como o botão amarelo, e só então conta como ela foi.
// top: o jogo que começa no placar grande. O do time da pessoa vem antes dele.
function openLive({tournaments,names,title,play,back,day=false,mine=null,top=null,berths=null}){
  const read=watchRound(tournaments,names);
  play();
  const comps=read(); if(!comps.length) return;
  comps.forEach((c,i)=>{ c.i=i; if(berths && c.t===tournaments[0]) c.berths=berths; });
  const games=comps.flatMap(c=>c.games), first=games.find(g=>mine && (g.home.id===mine || g.away.id===mine)) || games.find(g=>g.id===top) || games[0], comp=comps[first.comp];
  live={title:title.charAt(0).toUpperCase()+title.slice(1),back,day,comps,games,mine,top:first,comp,view:comp.rows?"table":"games",part:0,min:0,kick:0,state:"play",text:"Bola rolando",timer:0,endedAt:0};
  if(first.first) live.text=`Na ida: ${first.home.name} ${first.first[0]} a ${first.first[1]} ${first.away.name}`;
  drawLive();
  $("#live").hidden=false; $(".app").inert=true;
  $("#livePause").focus({preventScroll:true});
  live.timer=setTimeout(stepLive,900);
}
function liveSeason(s){
  const cup=s.cups.find(c=>c.kind==="continental"), champion=cup && nationalChampionId(s); // o campeão da copa nacional de antes da rodada
  openLive({tournaments:s.tournaments,names:seasonParts(s,s.number),title:dayText(nextDay(s)[0].day),play:()=>SEASON_ACTIONS.day(s),back:"Voltar à liga",day:true,
    mine:s.teams[s.myTeam]?.id,top:bigGame(s)?.m?.id,berths:cup && (ids=>continentalBerths(s,ids,champion))});
}
// Torneio avulso. No placar grande começa o jogo entre os mais bem colocados ou, sem tabela, entre os mais fortes.
function liveRound(){
  const t=currentTournament(); if(!t || t.status==="finished") return;
  const table=t.currentStage==="league" && tournamentStarted(t), value=x=>table ? leaguePlace(t,x.id) : -(x.power||70);
  const top=[...currentRoundMatches(t)].sort((a,b)=>value(a.home)+value(a.away)-value(b.home)-value(b.away))[0];
  openLive({tournaments:[t],names:[""],title:simulateLabel(t).replace("Jogar ",""),play:simulateRound,back:"Voltar ao torneio",top:top?.id});
}

// ---------- O relógio ----------
const liveParts=()=>live.games.some(g=>g.et)?3:2;
function liveWait(ms){ clearTimeout(live.timer); if(live.state==="play") live.timer=setTimeout(stepLive,ms/liveSpeed); }
function stepLive(){
  if(live?.state!=="play") return;
  if(live.part===PENS_PART){ kickLive(); return; }
  const p=LIVE_PARTS[live.part], last=p.cap-p.base+p.add, next=(part,text,wait)=>{ live.part=part; live.min=0; live.text=text; updateLive(); liveWait(wait); };
  if(live.min>=last){
    if(live.part+1<liveParts()) next(live.part+1,live.part?"Prorrogação":"Começa o segundo tempo",700);
    else if(live.games.some(g=>g.kicks.length)) next(PENS_PART,"Disputa de pênaltis",1100);
    else endLive();
    return;
  }
  live.min++;
  const goals=goalsNow(), rest=live.part===0 && live.min===last;
  if(rest) live.text="Intervalo";
  updateLive(goals);
  liveWait(rest ? 1600 : goals.some(x=>x.g===live.top) ? 1700 : LIVE_TICK);
}
// Os gols deste minuto. O aviso é do jogo do placar grande, da competição na tela ou de outra, nesta ordem.
function goalsNow(){
  const at=liveAt(live.part,live.min), out=[];
  live.games.forEach(g=>g.list.filter(x=>x.at===at).forEach(x=>{ g.now[x.side]++; out.push({g,x}); }));
  const said=out.find(o=>o.g===live.top) || out.find(o=>o.g.comp===live.comp.i) || out[0];
  if(said) live.text=`${liveLabel(said.x.part,said.x.min)}' Gol: ${said.g.home.name} ${said.g.now[0]} a ${said.g.now[1]} ${said.g.away.name}`;
  return out;
}
function kickLive(){
  live.kick++; updateLive();
  if(live.games.every(g=>g.kicks.length<=live.kick)) live.timer=setTimeout(endLive,900/liveSpeed); else liveWait(850);
}
// O fim, na hora dele ou pulando: todos vão para o placar que já estava salvo.
function endLive(){
  clearTimeout(live.timer);
  live.games.forEach(g=>{ g.now=[...g.goals]; });
  live.state="end"; live.kick=Infinity; live.endedAt=performance.now(); live.text=liveEndText();
  updateLive();
}
function liveEndText(){
  const {t,name,group,rows,start,fresh}=live.comp;
  if(live.top.stage==="Final" && live.top.winner) return `Fim. ${live.top.winner} é campeão`;
  if(!rows) return "Fim. Todos os jogos acabaram";
  const lead=liveRows(live.comp)[0];
  if(t.status==="finished" && t.champion===lead.name) return `Fim. ${lead.name} é campeão`;
  return `Fim. ${lead.name} ${fresh?"sai na":start.get(lead.id)?"assume a":"segue na"} ${fresh?"frente":"liderança"}${group===null?"":` do ${name}`}`;
}
function closeLive(){
  if(!live) return;
  clearTimeout(live.timer); live=null;
  $("#live").hidden=true; $(".app").inert=false;
  $(".screen.active [data-live-open]")?.focus({preventScroll:true});
}

// ---------- A tela ----------
// Desenhada uma vez. A cada minuto, updateLive só troca o que mudou.
const liveOver=()=>live.state==="end";
const inPens=g=>g.kicks.length>0 && (live.part===PENS_PART || liveOver());
function liveClock(g){
  if(liveOver()) return g.pens ? `Pênaltis: ${g.pens[0]} a ${g.pens[1]}` : "Fim";
  if(live.part===PENS_PART) return g.kicks.length ? "Pênaltis" : "Encerrado";
  if(live.part===2 && !g.et) return "Encerrado";
  const p=LIVE_PARTS[0];
  return live.part===0 && live.min===p.cap+p.add ? "Intervalo" : `${liveLabel(live.part,live.min)}'`;
}
const GOAL_LINES=`<div class="live-goals"><small></small><small></small></div>`;
function drawLive(){
  $("#live").innerHTML=`<div class="live-board"><div class="live-head"><strong>${escapeHtml(live.title)}</strong><button class="live-speed" data-live="speed"></button></div><div id="liveTop"></div><div class="live-bar"><i></i></div></div>
  <p class="live-text" role="status"></p>
  <div class="tabs live-tabs">${[["table","Tabela"],["games","Jogos"]].map(([k,name])=>`<button class="tab" data-live-view="${k}">${name}</button>`).join("")}</div>
  <div class="live-body">${live.comps.length>1?`<div class="chips">${live.comps.map(c=>`<button class="chip" data-live-comp="${c.i}">${escapeHtml(c.name)}</button>`).join("")}</div>`:""}<div id="liveList"></div></div>
  <div class="dock live-dock"><button class="secondary" id="livePause" data-live="pause"></button><button class="primary" id="liveNext"></button></div>`;
  drawLiveTop(); drawLiveList(); updateLive();
}
function drawLiveTop(){
  const g=live.top, side=t=>`<div class="live-side">${teamCrest(t,44)}<span>${escapeHtml(t.name)}</span></div>`;
  $("#liveTop").innerHTML=`<div class="live-top">${side(g.home)}<div class="live-mid"><span class="live-clock"></span><p><b class="tile big">${g.now[0]}</b><b class="tile big">${g.now[1]}</b></p></div>${side(g.away)}</div>${GOAL_LINES}`;
}
function liveTableRow(c,x){
  const g=c.games.find(g=>g.home.id===x.id || g.away.id===x.id), away=g?.away.id===x.id, rival=g && (away ? g.home : g.away);
  return `<tr data-id="${escapeAttr(x.id)}"${g?` data-live-game="${g.id}"`:""}><td><span class="pos"></span></td><th scope="row"><span class="team"${g?` tabindex="0" role="button"`:""}>${teamCrest(x,19)}<span class="team-name">${escapeHtml(x.name)}</span>${x.id===live.mine?`<span class="sr">, o seu time</span>`:""}<span class="move"></span></span></th><td>${g?`<span class="live-now" data-side="${away?1:0}"><b></b><i>a</i><b></b>${teamCrest(rival,16)}<span class="sr">contra ${escapeHtml(rival.name)}</span></span>`:`<small>${live.day?"outro dia":"folga"}</small>`}</td><td class="pts"></td><td class="gd"></td></tr>`;
}
function liveGameRow(g){
  const side=(t,cls)=>`<span class="game-team ${cls}">${teamCrest(t,22)}<span>${escapeHtml(t.name)}</span></span>`;
  return `<div class="live-game" data-live-game="${g.id}" tabindex="0" role="button"><div class="game">${side(g.home,"home")}<span class="game-score"><b class="tile">${g.now[0]}</b><b class="tile">${g.now[1]}</b></span>${side(g.away,"away")}</div>${GOAL_LINES}</div>`;
}
function drawLiveList(){
  const c=live.comp, table=c.rows && live.view==="table";
  $("#liveList").innerHTML=table ? `<table class="standings live-table"><thead><tr><th scope="col"><span class="sr">Posição</span></th><th scope="col">Time</th><th scope="col">Agora</th><th scope="col">P</th><th scope="col">SG</th></tr></thead><tbody>${liveRows(c).map(x=>liveTableRow(c,x)).join("")}</tbody></table>`
    : `<div class="games">${c.games.map(liveGameRow).join("")}</div>`;
  $(".live-tabs").hidden=!c.rows;
  $$("[data-live-view]").forEach(x=>{ const on=x.dataset.liveView===live.view; x.classList.toggle("active",on); x.setAttribute("aria-pressed",on); });
  $$("[data-live-comp]").forEach(x=>{
    const on=Number(x.dataset.liveComp)===c.i; x.classList.toggle("active",on); x.setAttribute("aria-pressed",on);
    if(on){ x.classList.remove("goal"); const row=x.parentElement; row.scrollLeft=x.offsetLeft-row.offsetLeft-60; }
  });
}
const setText=(el,text)=>{ if(el.textContent===`${text}`) return false; el.textContent=text; return true; };
function setScore(tiles,g){ tiles.forEach((tile,k)=>{ if(setText(tile,g.now[k]) && !calmScreen()) flipTiles([tile],0,0); tile.classList.toggle("ahead",g.now[k]>g.now[1-k]); }); }
// Embaixo do placar: os minutos dos gols e, na disputa, uma bolinha por pênalti.
function setGoalLines(g,box){
  const at=liveOver() || live.part===PENS_PART ? Infinity : liveAt(live.part,live.min);
  [...box.children].forEach((el,k)=>{
    const html=inPens(g) ? g.kicks.slice(0,live.kick).filter(x=>x.side===k).map(x=>`<i class="${x.ok?"in":"out"}"><span class="sr">${x.ok?"gol":"perdeu"}</span></i>`).join("")
      : g.list.filter(x=>x.side===k && x.at<=at).map(x=>`<span>${liveLabel(x.part,x.min)}'</span>`).join("");
    if(el.dataset.html!==html){ el.dataset.html=html; el.innerHTML=html; }
  });
}
function updateLive(goals=[]){
  const g=live.top, over=liveOver(), next=$("#liveNext"), pause=$("#livePause"), speed=$(".live-speed");
  setText($(".live-clock"),liveClock(g));
  setScore($$("#liveTop .tile"),g); setGoalLines(g,$("#liveTop .live-goals"));
  if(goals.some(x=>x.g===g) && !calmScreen()) $(".live-board").animate([{backgroundColor:"#FFCB2E"},{backgroundColor:"#062117"}],{duration:900,easing:"ease-out"});
  const long=LIVE_PARTS.slice(0,liveParts()).map(p=>p.cap-p.base+p.add), sum=list=>list.reduce((a,b)=>a+b,0);
  $(".live-bar i").style.transform=`scaleX(${over || live.part===PENS_PART ? 1 : (sum(long.slice(0,live.part))+live.min)/sum(long)})`;
  setText($(".live-text"),live.text);
  setText(speed,`Velocidade ${liveSpeed}x`); speed.hidden=over;
  setText(pause,live.state==="pause"?"Continuar":"Pausar"); pause.hidden=over;
  setText(next,over?live.back:"Pular para o fim"); next.dataset.live=over?"close":"skip";
  goals.forEach(x=>{ if(x.g.comp!==live.comp.i) $(`[data-live-comp="${x.g.comp}"]`)?.classList.add("goal"); });
  if($("#liveList tbody")) updateLiveTable(goals);
  else $$("#liveList .live-game").forEach(el=>{ const x=live.comp.games.find(y=>y.id===el.dataset.liveGame); setScore([...el.querySelectorAll(".tile")],x); setGoalLines(x,el.querySelector(".live-goals")); });
}
function updateLiveTable(goals){
  const c=live.comp, body=$("#liveList tbody"), rows=liveRows(c), tags=liveTags(live.comps,c,rows,liveOver()), berths=new Set(c.berths?.(rows.map(x=>x.id)));
  const lines=new Map([...body.rows].map(tr=>[tr.dataset.id,tr])), before=new Map([...lines].map(([id,tr])=>[id,tr.offsetTop]));
  const moved=rows.some((x,i)=>body.rows[i].dataset.id!==x.id);
  if(moved){ const focus=document.activeElement; body.append(...rows.map(x=>lines.get(x.id))); if(body.contains(focus)) focus.focus({preventScroll:true}); }
  rows.forEach((x,i)=>{
    const tr=lines.get(x.id), cell=q=>tr.querySelector(q), was=c.start.get(x.id)-i, now=cell(".live-now"), moving=[...tr.classList].filter(k=>k==="moving"||k==="rising");
    tr.className=[`is-${tags[i] || (berths.has(x.id)?"cup":"none")}`,x.id===live.mine&&"is-mine",...moving].filter(Boolean).join(" ");
    setText(cell(".pos"),i+1); setText(cell(".pts"),x.pts); setText(cell(".gd"),signed(x.gd));
    const move=cell(".move"); setText(move,was?`${was>0?"↑":"↓"}${Math.abs(was)}`:""); move.className=`move delta ${was>0?"up":"down"}`;
    if(!now) return;
    const g=c.games.find(g=>g.home.id===x.id || g.away.id===x.id), k=Number(now.dataset.side), own=g.now[k], other=g.now[1-k], [a,b]=now.querySelectorAll("b");
    setText(a,own); setText(b,other); now.classList.toggle("ahead",own>other); now.classList.toggle("behind",own<other);
  });
  if(calmScreen()) return;
  if(moved) lines.forEach((tr,id)=>{
    const d=before.get(id)-tr.offsetTop; if(!d) return;
    tr.classList.add("moving"); tr.classList.toggle("rising",d>0);
    const moves=[...tr.cells].map(cell=>cell.animate([{transform:`translateY(${d}px)`},{transform:"none"}],SLIDE));
    moves[0].onfinish=()=>tr.classList.remove("moving","rising");
  });
  goals.filter(o=>o.g.comp===c.i).forEach(({g,x})=>lines.get((x.side?g.away:g.home).id)?.querySelector(".live-now").animate([{backgroundColor:"#FFCB2E",color:"#062117"},{backgroundColor:"#FFCB2E",color:"#062117",offset:.5},{}],{duration:1500}));
}
const LIVE_ACTIONS={
  speed(){ liveSpeed=LIVE_SPEEDS[(LIVE_SPEEDS.indexOf(liveSpeed)+1)%LIVE_SPEEDS.length]; try{ localStorage.setItem(LIVE_SPEED,liveSpeed); }catch{} updateLive(); },
  pause(){ const paused=live.state==="pause"; live.state=paused?"play":"pause"; if(paused) liveWait(200); else clearTimeout(live.timer); updateLive(); },
  skip:endLive,
  // Se a rodada acabou neste instante, o toque era para "Pular", que virou este botão.
  close(){ if(performance.now()-live.endedAt>500) closeLive(); }
};
function showLiveGame(id){ live.top=live.games.find(g=>g.id===id); drawLiveTop(); updateLive(); }
$("#live").addEventListener("click",e=>{
  const hit=s=>e.target.closest(s); if(!live) return;
  const action=hit("[data-live]"); if(action){ LIVE_ACTIONS[action.dataset.live](); return; }
  const view=hit("[data-live-view]"); if(view){ live.view=view.dataset.liveView; drawLiveList(); updateLive(); return; }
  const comp=hit("[data-live-comp]"); if(comp){ live.comp=live.comps[comp.dataset.liveComp]; drawLiveList(); updateLive(); return; }
  const game=hit("[data-live-game]"); if(game) showLiveGame(game.dataset.liveGame);
});
$("#live").addEventListener("keydown",e=>{
  const game=e.target.matches("[role=button]") && (e.key==="Enter" || e.key===" ") && e.target.closest("[data-live-game]");
  if(game){ e.preventDefault(); showLiveGame(game.dataset.liveGame); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeLive(); }); // a rodada já está salva
