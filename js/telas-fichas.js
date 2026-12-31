// Fichas que sobem de baixo: a do time e a da partida. E o gráfico "Ano a ano" da página do time.

// ---------- De que torneio é a ficha ----------
// No Resumo da liga, cada bloco é de uma competição: part diz qual. Nas outras telas, vale o torneio aberto.
let sheetPart=-1, sheetTeam=null;
let pastParts=[];   // os torneios da temporada encerrada que está no Resumo
const sheetPartOf=el=>Number(el.closest("[data-part]")?.dataset.part ?? -1);
function sheetTournament(){
  if(document.body.dataset.screen!=="season") return shownTournament();
  return (seasonYear===null ? currentSeason()?.tournaments : pastParts)?.[sheetPart] || null;
}
// A tabela em que o time está: a da liga ou a do grupo dele.
function sheetTable(t,id){
  if(t.league && leagueRows(t).some(x=>x.id===id)) return leagueRows(t);
  return t.groups.map(g=>g.table||[]).find(rows=>rows.some(x=>x.id===id)) || [];
}

// ---------- Ficha do time ----------
const RESULT_WORDS={w:"venceu",d:"empatou",l:"perdeu"};
function openTeamSheet(id,part=sheetPart){
  sheetPart=part; sheetTeam=id; renderTeamSheet();
  if(!sheetTeam) return;
  $("#teamSheet").hidden=false; $("#teamSheetBody [data-close-team]").focus({preventScroll:true});
}
function closeTeamSheet(){ sheetTeam=null; $("#teamSheet").hidden=true; }
function lastGamesMarkup(list){
  return `<div class="last-games">${list.map(g=>`<div class="${g.result}"><b>${g.own} a ${g.other}</b>${teamCrest(g.rival,22)}<small>${g.sum?"na soma":RESULT_WORDS[g.result]}</small><span class="sr">contra ${escapeHtml(g.rival.name)}</span></div>`).join("")}</div>`;
}
function trailMarkup(list,n){
  const x=i=>26+i*318/(list.length-1), y=p=>10+(p-1)*62/(n-1);
  return `<svg class="trail" viewBox="0 0 358 84" role="img" aria-label="Começou em ${list[0]}º e está em ${list.at(-1)}º"><line x1="26" x2="344" y1="10" y2="10"/><line x1="26" x2="344" y1="72" y2="72"/><text x="0" y="14">1º</text><text x="0" y="76">${n}º</text><path d="${list.map((p,i)=>`${i?"L":"M"}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join("")}"/><circle cx="${x(list.length-1)}" cy="${y(list.at(-1)).toFixed(1)}" r="4.5"/></svg>`;
}
function renderTeamSheet(){
  const t=sheetTournament(), rows=t ? sheetTable(t,sheetTeam) : [], at=rows.findIndex(x=>x.id===sheetTeam), x=rows[at];
  if(!x){ closeTeamSheet(); return; }
  const inLeague=t.league && rows===leagueRows(t), games=teamGames(t,x.id), last=games.slice(-LAST_GAMES), places=inLeague && t.league.rounds.length ? positionsByRound(t)[x.id]||[] : [];
  const next=allTournamentMatches(t).find(m=>!m.played && (m.home.id===x.id || m.away.id===x.id)), [home,away]=pointsByPlace(t,x.id);
  // Na volta de um mata-mata, quem manda é o visitante da ida.
  const atHome=next && (next.home.id===x.id)!==(hasScore(next)), rival=next && (next.home.id===x.id ? next.away : next.home), neutral=next && isFinalStage(next.stage) && !isTwoLegged(t,next);
  const arrow=(row,label,d)=>`<button class="icon-btn" ${row?`data-sheet-team="${escapeAttr(row.id)}"`:"disabled"} aria-label="${label}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  $("#teamSheetBody").innerHTML=`<div class="section-title"><h3>Ficha do time</h3><button class="link" data-close-team>Fechar</button></div>
  <div class="team-top">${arrow(rows[at-1],"Time de cima na tabela","M5 15l7-7 7 7")}${teamCrest(x,48)}<div><strong>${escapeHtml(x.name)}</strong><small>${games.length?`${at+1}º lugar${inLeague?"":" no grupo"}, ${plural(x.pts||0,"ponto","pontos")}`:"Ainda não jogou"}</small></div>${arrow(rows[at+1],"Time de baixo na tabela","M5 9l7 7 7-7")}</div>
  ${last.length?`<h4>${last.length>1?`Últimos ${last.length} jogos`:"Último jogo"}</h4>${lastGamesMarkup(last)}`:""}
  ${places.length>1?`<h4>Posição rodada a rodada</h4>${trailMarkup(places,rows.length)}`:""}
  <div>${next?`<div class="rank-row"><span>Próximo jogo</span><span class="next-game">${teamCrest(rival,20)}<span class="team-name">${escapeHtml(rival.name)}</span><small>${neutral?"campo neutro":atHome?"em casa":"fora"}</small></span></div>`:""}${home+away?`<div class="rank-row"><span>Pontos</span><small>${home} em casa, ${away} fora${x.lost?`, ${plural(x.lost,"perdido","perdidos")} por punição`:""}</small></div>`:""}</div>
  <button class="secondary wide" data-team-page="${escapeAttr(x.name)}">Abrir a página do time</button>`;
}

// ---------- Ficha da partida ----------
function openMatch(id,part=-1){
  sheetPart=part; openMatchId=id;
  // No Resumo, jogar e digitar placar valem para a competição do bloco em que a pessoa tocou.
  if(document.body.dataset.screen==="season" && seasonYear===null && part>=0) data.openSeason={id:currentSeasonId,division:part};
  renderMatchSheet();
  if(!openMatchId) return;
  $("#matchSheet").hidden=false; $("#matchSheetBody [data-close-match]").focus({preventScroll:true});
}
function closeMatch(){ openMatchId=null; $("#matchSheet").hidden=true; }
const decimal=x=>x.toFixed(1).replace(".",",");
// Os dois times lado a lado. Um número que falta para um deles tira a linha.
function versusMarkup(t,m,h){
  const sides=[m.home,m.away].map(x=>{
    const rows=sheetTable(t,x.id), at=rows.findIndex(r=>r.id===x.id), games=teamGames(t,x.id), single=games.length && !games.some(g=>g.sum), known=tournamentStarted(t);
    return {place:known&&at>=0?at+1:null,power:t.archived?null:x.power??null,goals:single?games.reduce((n,g)=>n+g.own,0)/games.length:null,recent:games.length>=LAST_GAMES&&single?games.slice(-LAST_GAMES).reduce((n,g)=>n+RESULT_POINTS[g.result],0):null};
  });
  const row=(name,[a,b],show=x=>x,low=false)=>a===null||b===null?"":`<div><b class="${(low?a<b:a>b)?"best":""}">${show(a)}</b><span>${name}</span><b class="${(low?b<a:b>a)?"best":""}">${show(b)}</b></div>`;
  const of=key=>sides.map(x=>x[key]);
  const rows=row(t.league?"Posição na tabela":"Posição no grupo",of("place"),x=>`${x}º`,true)+row("Força",of("power"))+row("Gols por jogo",of("goals"),decimal)+row(`Pontos nos últimos ${LAST_GAMES}`,of("recent"))+(h.count?row("Vitórias no confronto",h.wins):"");
  return rows?`<div class="versus">${rows}</div>`:"";
}
function renderMatchSheet(){
  const t=sheetTournament(), m=t && allTournamentMatches(t).find(x=>x.id===openMatchId);
  if(!m){ closeMatch(); return; }
  const side=s=>`<div class="${sideState(m,s)}">${teamCrest(m[s],48)}<strong>${escapeHtml(m[s].name)}</strong></div>`;
  const leg=(name,l)=>`<p><span>${name}</span>${escapeHtml(l.home.name)} ${l.homeGoals} a ${l.awayGoals} ${escapeHtml(l.away.name)}</p>`;
  const tag=matchTag(m), h=headToHead(m.home.name,m.away.name), past=h.games.filter(g=>t.archived ? !(g.year===`${t.cfg.season?.number??t.cfg.seasonName}` && g.stage===m.stage) : g.id!==m.id).slice(0,3);
  const s=seasonOf(t), info=[s&&`<p><span>Data</span>${up1(slotText(s,t,m))}</p>`,m.late&&s&&`<p><span>Adiado</span>${lateReason(m)}.</p>`,isDerby(m.home,m.away)&&`<p><span>Clássico</span>Costuma ser mais equilibrado.</p>`,m.legs?.length&&leg("Ida",m.legs[0])+(m.legs[1]?leg("Volta",m.legs[1]):""),tag&&`<p><span>Decisão</span>${tag}</p>`,onlyAggregate(t,m)&&`<p>Foram dois jogos. Só a soma dos placares ficou guardada.</p>`].filter(Boolean).join("");
  $("#matchSheetBody").innerHTML=`<div class="section-title"><h3>${escapeHtml(stageText(m.stage))}${m.legs?.length===2||onlyAggregate(t,m)?", placar somado":m.legs?.length?", depois da ida":""}</h3><button class="link" data-close-match>Fechar</button></div>
  <div class="sheet-pair">${side("home")}${hasScore(m)?`<p><b class="tile big">${shownGoals(m,"home")}</b><b class="tile big">${shownGoals(m,"away")}</b></p>`:`<small>contra</small>`}${side("away")}</div>
  ${info?`<div class="sheet-info">${info}</div>`:""}${versusMarkup(t,m,h)}
  ${past.length?`<div><h4>Outros encontros</h4>${past.map(g=>`<div class="rank-row"><span>${escapeHtml(`${g.home.name} ${g.homeGoals} a ${g.awayGoals} ${g.away.name}`)}</span><small>${escapeHtml(g.year)}</small></div>`).join("")}</div>`:""}
  ${m.archived?"":`<div class="action-row">${m.played?"":`<button class="primary" data-sim="${m.id}">Jogar${isTwoLegged(t,m)?hasScore(m)?" volta":" ida":""}</button>`}<button class="secondary" data-edit-match="${m.id}">${m.played?"Editar placar":"Digitar placar"}</button></div>`}`;
}

// ---------- Ano a ano ----------
const LADDER={width:358,left:44,right:18,top:8,height:196};
let ladders=[];
function ladderText(s,p){
  if(!p.place) return `<b>${p.year}</b><span>Fora das divisões da liga</span>`;
  const division=escapeHtml(s.divisions[p.division].name);
  return `<b>${p.year}</b><span>${p.champion?`Campeão da ${division}${p.place>1?`, ${p.place}º na tabela`:""}`:`${p.place}º na ${division}`}${p.power?`, força ${p.power}`:""}</span>`;
}
const ladderX=(i,n)=>LADDER.left+(n>1?i*(LADDER.width-LADDER.left-LADDER.right)/(n-1):0);
function ladderMarkup(s,name,index,named){
  if(!index) ladders=[];
  const {sizes,years}=teamLadder(s,name), n=years.length; ladders[index]={s,years};
  if(years.filter(p=>p.place).length<2) return "";
  const c=LADDER, total=sizes.reduce((a,b)=>a+b,0), start=i=>sizes.slice(0,i).reduce((a,b)=>a+b,0), at=r=>c.top+r*c.height/total, y=p=>at(start(p.division)+p.place-.5), x=i=>ladderX(i,n);
  const path=years.map((p,i)=>p.place?`${i&&years[i-1].place?"L":"M"}${x(i).toFixed(1)} ${y(p).toFixed(1)}`:"").join(""), step=Math.ceil(n/8), dot=n>30?2.5:n>15?3.5:4.5;
  const shown=years.filter(p=>p.place), titles=shown.filter(p=>p.champion).length;
  return `<section class="group ladder" data-ladder="${index}"><h3>Ano a ano${named?`, ${escapeHtml(s.name)}`:""}</h3><div class="ladder-now" aria-live="polite">${ladderText(s,years.at(-1))}</div>
  <svg viewBox="0 0 ${c.width} 226" role="img" aria-label="Posição em ${plural(shown.length,"temporada","temporadas")}, com ${plural(titles,"título de divisão","títulos de divisão")}">${sizes.map((k,i)=>`<rect x="30" width="${c.width-32}" y="${(at(start(i))+1).toFixed(1)}" height="${(k*c.height/total-2).toFixed(1)}" rx="3"/><text x="0" y="${(at(start(i)+k/2)+4).toFixed(1)}">${i+1}ª</text>`).join("")}<line x1="${x(n-1)}" x2="${x(n-1)}" y1="${c.top}" y2="${c.top+c.height}"/><path d="${path}"/>${years.map((p,i)=>`${p.place?`<circle class="${p.champion?"won":""}" cx="${x(i).toFixed(1)}" cy="${y(p).toFixed(1)}" r="${p.champion?dot+2:dot}"/>`:""}${(n-1-i)%step?"":`<text x="${x(i).toFixed(1)}" y="221" text-anchor="middle">${p.year}</text>`}`).join("")}</svg>
  <small>${titles?"Bolinha de borda clara: campeão da divisão. ":""}Deslize no gráfico para ver cada ano.</small></section>`;
}
function showLadderYear(svg,clientX){
  const box=svg.closest("[data-ladder]"), {s,years}=ladders[box.dataset.ladder], n=years.length, area=svg.getBoundingClientRect();
  const i=clamp(Math.round(((clientX-area.left)/area.width*LADDER.width-LADDER.left)/((LADDER.width-LADDER.left-LADDER.right)/(n-1))),0,n-1), line=svg.querySelector("line");
  line.setAttribute("x1",ladderX(i,n)); line.setAttribute("x2",ladderX(i,n));
  box.querySelector(".ladder-now").innerHTML=ladderText(s,years[i]);
}
["pointerdown","pointermove"].forEach(name=>document.addEventListener(name,e=>{ const svg=e.target.closest?.("[data-ladder] svg"); if(svg) showLadderYear(svg,e.clientX); }));

document.addEventListener("click",e=>{
  const page=e.target.closest("[data-team-page]"); if(page){ closeTeamSheet(); openTeam(page.dataset.teamPage); return; }
  if(e.target.id==="teamSheet" || e.target.closest("[data-close-team]")){ closeTeamSheet(); return; }
  const team=e.target.closest("[data-sheet-team]"); if(team){ if(team.closest("#teamSheet")) openTeamSheet(team.dataset.sheetTeam); else openTeamSheet(team.dataset.sheetTeam,sheetPartOf(team)); return; }
  const game=e.target.closest("[data-sheet-game]"); if(game && !e.target.closest("button")) openMatch(game.dataset.sheetGame,sheetPartOf(game));
});
document.addEventListener("keydown",e=>{
  const team=["Enter"," "].includes(e.key) && e.target.closest?.('[data-sheet-team] [role="button"]');
  if(team){ e.preventDefault(); const row=team.closest("[data-sheet-team]"); openTeamSheet(row.dataset.sheetTeam,sheetPartOf(row)); }
});
