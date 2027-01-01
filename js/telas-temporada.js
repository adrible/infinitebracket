// Telas das temporadas: criar, acompanhar o ano e virar para o próximo.

let currentSeasonId=null;   // liga aberta na tela
let seasonTab="year";       // "year" (Resumo), "history", "teams" ou "money"
let historyView="years";    // parte aberta da aba História: "titles", "years", "records" ou "stats"
let leagueView="table";     // aba aberta em uma competição da liga: "table" ou "games"
let leaguePart=0;           // última divisão ou copa aberta
let statsPart=0;            // competição mostrada em Estatísticas
let seasonYear=null;        // temporada encerrada em consulta; null: a atual
let draftOpen="";            // parte aberta em "Mudar" ao criar uma liga
let seasonDraft=null;       // formulário de criação
let seasonDivision=0;       // divisão mostrada em Times e forças
let pickingTeam=false;      // trocando o time da pessoa na tela Geral
let shownGames=new Set();  // competições com os jogos da rodada abertos no Resumo
let movesOpen=true;         // "Se acabasse hoje" aberto no Resumo

function currentSeason(){ return data.seasons.find(s=>s.id===currentSeasonId) || null; }
function crestName(t,size=22){ return teamLink(t,size); }

function renderSeasons(){
  data.seasons.forEach(s=>{ if(!s.tournaments) startSeason(s); });
  if(document.body.dataset.screen==="seasonCups") renderSeasonCups();
  const screen=document.body.dataset.screen;
  if(screen==="teamPage") renderTeamPage();
  if(screen==="duel") renderDuel();
  if(screen==="trophies") renderTrophies();
  if(screen==="trophy") renderTrophy();
  if(screen==="season") renderSeason();
  if(screen==="seasonEnd") renderSeasonEnd();
  if(screen==="career") renderCareer();
  if(screen==="careerPlan") renderCareerPlan();
  if(screen==="careerFeats") renderCareerFeats();
  if(screen==="seasonPick") renderSeasonPick();
  if(screen==="seasonCreate") renderSeasonCreate();
  if(screen==="seasonLink") renderSeasonLink();
}
function openSeason(id){
  currentSeasonId=id; seasonTab="year"; seasonYear=null; seasonDivision=0; titlesTable=0; titlesAll=false; recordsPart=0; openRecord=""; shownGames.clear(); pickingTeam=false; movesOpen=true; justPlayed=false; historyView="years"; statsPart=0;
  const s=currentSeason(); leaguePart=Math.max(0,s.divisions.findIndex(d=>d.ids.includes(s.myTeam)));
  go("season");
}
// part: posição da divisão ou copa; -1 é o Resumo. A aba escolhida (tabela, jogos) vale para a próxima parte.
function openSeasonPart(part){
  const s=currentSeason(), round=leagueMode() && part>=0 && part<s.divisions.length && leaguePart<s.divisions.length ? selectedRound : null;
  resetTournamentView();
  if(part<0){ go("season"); return; }
  leaguePart=part; selectedRound=round;
  if(seasonYear===null){ data.openSeason={id:s.id,division:part}; save(); }
  else{ const x=seasonEdition(s,seasonYear,part); viewedEdition=x?{competitionId:x.c.id,editionId:x.e.id,part}:{part}; }
  go("tournament");
}
// As quatro abas da liga. Resumo e História ficam em uma tela, Tabela e Jogos em outra.
function openLeagueTab(tab){
  const s=currentSeason();
  if(tab==="table" || tab==="games"){
    leagueView=tab;
    if(document.body.dataset.screen==="tournament" && leagueMode()){ renderTournament(); freeScroll(); window.scrollTo(0,0); }
    else openSeasonPart(clamp(leaguePart,0,seasonParts(s,seasonYear??s.number).length-1));
    return;
  }
  seasonTab=tab; openSeasonPart(-1);
}
function openSeasonYear(number,part=-1){
  const s=currentSeason();
  seasonYear=number===s.number ? null : number;
  if(part<0) seasonTab="year";
  openSeasonPart(part<seasonParts(s,number).length ? part : -1);
}
function openEdition(c,e){
  const s=e.season && data.seasons.find(x=>x.id===e.season.id);
  resetTournamentView();
  if(s && (e.season.number===s.number || s.history.some(h=>h.number===e.season.number))){
    currentSeasonId=s.id; openSeasonYear(e.season.number,e.season.division); return;
  }
  const league=leagueOf(c);
  if(league) currentSeasonId=league.id;
  seasonYear=null; viewedEdition={competitionId:c.id,editionId:e.id,...(league?{before:league.id}:{})};
  go("tournament");
}
// Abre um campeonato no que é mais atual: a temporada, a edição em andamento ou a última encerrada.
function openCompetition(id){
  const c=data.competitions.find(x=>x.id===id); if(!c) return;
  const league=leagueOf(c);
  currentCompetitionId=id;
  if(league){ openSeason(league.id); return; }
  if(liveEdition(c)){ openLiveEdition(); return; }
  if(c.editions.length){ openEdition(c,c.editions.at(-1)); return; }
  resetTournamentView(); seasonYear=null; viewedEdition={competitionId:c.id};
  go("tournament");
}
// O torneio em andamento, se ele for uma edição deste campeonato.
function liveEdition(c){ const t=data.activeTournament; return t && t.status!=="finished" && t.cfg.saveMode!=="single" && t.cfg.competitionId===c.id ? t : null; }
function openLiveEdition(){ data.openSeason=null; resetTournamentView(); seasonYear=null; save(); go("tournament"); }
function viewedCompetition(){ return data.competitions.find(c=>c.id===viewedEdition?.competitionId) || null; }

// ---------- Alto da liga: a temporada e as abas ----------
// As edições de antes das temporadas vêm primeiro. O valor delas começa com "e:".
function seasonYears(s,c=data.competitions.find(x=>x.id===s.divisions[0].competitionId)){
  const labels=new Map(c?editionLabels(c):[]), state=seasonFinished(s)?"Terminada":seasonStarted(s)?"Em andamento":"Por começar";
  const before=(c?.editions||[]).filter(e=>e.season?.id!==s.id).map(e=>({value:`e:${e.id}`,name:labels.get(e.id),champion:e.champion}));
  const who=id=>(s.teams[id]||s.guests[id])?.name;
  return [...before,...seasonChronicle(s).filter(y=>y.number!==s.number).sort((a,b)=>a.number-b.number).map(y=>({value:y.number,name:yearName(y.number),champion:who(y.titles[0]?.champion)})),{value:s.number,name:yearName(s.number),state}];
}
const yearName=n=>n>=1000 ? `${n}` : `Temporada ${n}`;
function competitionYears(c,value){
  const live=liveEdition(c), list=[...editionLabels(c).map(([id,name])=>({value:id,name,champion:c.editions.find(e=>e.id===id).champion})),...(live?[{value:"live",name:live.cfg.seasonName||"Edição nova",state:"Em andamento"}]:[])];
  return {kind:"edition",list,value};
}
// Dentro de uma temporada, a liga usa as abas próprias. Fora dela, a tela é a de um torneio comum.
function leagueMode(){ return viewedEdition ? seasonYear!==null : !!openSeasonData(); }
// Quais temporadas ou edições dá para escolher na tela de um torneio comum. null: torneio avulso.
function contextYears(){
  if(viewedEdition?.before){ const s=currentSeason(); return s && {kind:"season",list:seasonYears(s,viewedCompetition()||undefined),value:`e:${viewedEdition.editionId}`}; }
  if(viewedEdition){ const c=viewedCompetition(); return c && competitionYears(c,viewedEdition.editionId); }
  const t=data.activeTournament, c=t && historyOf(t);
  return c && !leagueOf(c) ? competitionYears(c,t.status==="finished"?t.editionId:"live") : null;
}
// O botão do alto, com a temporada ou edição na tela. Devolve se ele aparece.
let shownYears=null;
function showYears(years){
  shownYears=years?.list.length ? years : null;
  const now=shownYears?.list.find(x=>`${x.value}`===`${years.value}`), button=$("#yearButton");
  button.hidden=!shownYears;
  if(shownYears) button.innerHTML=`<span class="sr">${years.kind==="season"?"Temporada":"Edição"}: </span><span>${escapeHtml(now?.name||"Escolher")}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>`;
  return !!shownYears;
}
function openYears(){
  if(!shownYears) return;
  const {kind,list,value}=shownYears, season=kind==="season";
  $("#yearSheetBody").innerHTML=`<div class="section-title"><h3>Ver qual ${season?"temporada":"edição"}?</h3><button class="link" data-close-years>Fechar</button></div><div class="years">${[...list].reverse().map(x=>{
    const on=`${x.value}`===`${value}`;
    return `<button class="year-row" ${season?"data-season-year":"data-edition"}="${escapeAttr(x.value)}" ${on?`aria-current="true"`:""}><b>${escapeHtml(x.name)}</b>${x.state?`<span>${x.state}</span>`:x.champion?teamNameWithCrest(namedTeam(x.champion)):"<span></span>"}<small>${on?"na tela":x.state?"":"campeão"}</small></button>`;
  }).join("")}</div>`;
  $("#yearSheet").hidden=false;
  $("#yearSheetBody [aria-current]")?.focus({preventScroll:true});
}
function closeYears(){ $("#yearSheet").hidden=true; }
// active: a aba aberta. part: a divisão ou copa, quando a aba é de uma competição.
function leagueTabs(s,active,part=-1){
  const tabs=[["year","Resumo"],["table","Tabela"],["games","Jogos"],["history","História"]].map(([id,name])=>`<button class="tab ${id===active?"active":""}" data-league-tab="${id}" aria-pressed="${id===active}">${name}</button>`).join("");
  const names=seasonParts(s,seasonYear??s.number);
  return `<div class="tabs four">${tabs}</div>${part>=0 && names.length>1?`<div class="chips">${names.map((name,i)=>`<button class="chip ${i===part?"active":""}" data-season-part="${i}" aria-pressed="${i===part}">${escapeHtml(name)}</button>`).join("")}</div>`:""}`;
}
function contextDock(extra=""){
  if(seasonYear===null && !viewedEdition?.before) return viewedCompetition() ? competitionDock(viewedCompetition(),extra) : `<button class="primary" data-go="home">Voltar ao início</button>`;
  return `<button class="primary" data-season-year="${currentSeason().number}">Voltar à temporada ${currentSeason().number}</button>${extra}`;
}
// O mesmo botão em toda a liga: joga a próxima rodada de todas as competições.
function seasonRoundLabel(s){ return seasonFinished(s) ? "Próxima temporada" : seasonRound(s)===null ? "Jogar a próxima rodada das copas" : `Jogar ${seasonStepName(s)}`; }
function seasonDock(s){
  if(seasonYear!==null) return contextDock();
  return `<button class="primary" data-season-action="${seasonFinished(s)?"end":"round"}">${seasonRoundLabel(s)}</button>${seasonFinished(s)?"":`<button class="secondary" data-season-action="live" data-live-open>Ao vivo</button>`}`;
}
// t e part: a competição aberta, nas abas Tabela e Jogos.
function leagueMenu(s,t=null,part=-1){
  const done=seasonFinished(s), running=t && t.status!=="finished", name=t && escapeHtml(seasonParts(s,s.number)[part]);
  return [
    running&&`<button data-action="simulate-next">Jogar só um jogo</button>`,
    running&&!t.league&&`<button data-action="simulate-round">Jogar só ${name}: ${simulateLabel(t).replace("Jogar ","")}</button>`,
    running&&s.tournaments.length>1&&`<button data-action="simulate-all">Jogar só ${name}, até o fim</button>`,
    !done&&`<button data-season-action="simulate">Jogar a temporada inteira</button>`,
    t&&imageButtons(t),
    `<button data-league-tab="teams">Times e forças</button>`,
    `<button data-season-action="off">Desligar temporadas</button>`,
    `<button class="menu-danger" data-delete-season="${escapeAttr(s.id)}">Apagar campeonato</button>`
  ].filter(Boolean).join("");
}
// Uma divisão ou copa, da temporada de agora ou de uma encerrada. t: null se a edição foi apagada.
function renderLeaguePart(t){
  const s=currentSeason(), part=shownPart();
  setHeader(s.name,""); showYears({kind:"season",list:seasonYears(s),value:seasonYear??s.number});
  showContext($("#tournamentContext"),leagueTabs(s,leagueView,part));
  $("#tournamentHeadline").hidden=true; $("#tournamentTabs").innerHTML="";
  $("#tournamentBody").innerHTML=!t ? `<div class="empty-card"><strong>Esta edição foi apagada</strong><small>As outras competições e temporadas continuam aqui.</small></div>` : leagueView==="games" ? gamesMarkup(t) : leagueStory(t);
  $("#tournamentDock").innerHTML=seasonDock(s);
  $("#menuButton").hidden=!t;
  $("#tournamentMenu").innerHTML=!t ? "" : t.archived ? imageButtons(t) : leagueMenu(s,t,part);
  fitChampionName($("#tournamentBody"));
  if(t && openMatchId) renderMatchSheet();
}
// Tudo de uma competição em uma tela só, com o que está em disputa agora primeiro.
function leagueStory(t){
  const block=(title,html)=>`<section class="story"><h2>${title}</h2>${html}</section>`, only=!t.knockout.length;
  const table=t.league ? leagueMarkup(t) : t.groups.length ? groupsMarkup(t) : "";
  const access=t.access?.length ? block("Disputa de acesso",accessMarkup(t)) : "", bracket=only ? "" : block("Mata-mata",bracketMarkup(t,true));
  return [t.status==="finished"&&championMarkup(t),t.status==="finished"?bracket+access:access+bracket,table&&(only?table:block(t.league?"Primeira fase":"Grupos",(t.status==="finished"?"":bestCampaignMarkup(t))+table)),tournamentStarted(t)&&block("Números",numbersMarkup(t))].filter(Boolean).join("");
}
// Rodapé de um campeonato normal: jogar outra edição e, em pontos corridos, ligar as temporadas.
function competitionDock(c,extra=""){
  if(liveEdition(c)) return `<button class="primary" data-edition="live">Voltar à edição em andamento</button>`;
  const next=nextEditionName(c), canLink=c.paused || c.editions.at(-1)?.leagueTable?.length;
  return `<button class="primary" data-next-edition="${escapeAttr(c.id)}">Jogar ${escapeHtml(next.charAt(0).toLowerCase()+next.slice(1))}</button>${canLink?`<button class="secondary" data-link-seasons="${escapeAttr(c.id)}">Ligar temporadas</button>`:extra}`;
}
// Só redesenha quando muda, para a faixa não pular enquanto a pessoa rola.
function showContext(box,html){
  if(box.dataset.html===html) return;
  box.dataset.html=html; box.innerHTML=html; box.hidden=!html;
  const chip=box.querySelector(".chip.active"), row=chip?.parentElement;
  if(row) row.scrollLeft=chip.offsetLeft-row.offsetLeft-60;
}

// ---------- A temporada ----------
function seasonHeadline(s){
  if(!seasonStarted(s)) return `A temporada ${s.number} vai começar`;
  if(seasonFinished(s)) return `${s.tournaments[0].champion} é campeão da ${s.divisions[0].name} ${timesText(titleNumber(s.tournaments[0]))}`;
  const first=s.tournaments[0], sure=clinchNews(s) || penaltyNews(s) || clinchHeadline(first,{names:{own:s.divisions[0].name}});
  return sure || (tournamentStarted(first) ? headline(first) : headline(s.tournaments.find(tournamentStarted)));
}
// O que alguma divisão decidiu na última rodada jogada, da primeira para a última.
function clinchNews(s){
  const list=leagueTournaments(s), played=t=>t.league.rounds.findLastIndex(r=>r.matches.some(m=>m.played)), last=Math.max(...list.map(played));
  return list.map((t,i)=>played(t)===last ? clinchHeadline(t,{onlyNew:true,names:{own:s.divisions[i].name,up:s.divisions[i-1]?.name}}) : "").find(Boolean) || "";
}
function moveRow(s,m){
  const up=m.to<m.from;
  return `<div class="rank-row">${crestName(s.teams[m.id])}<small>${escapeHtml(s.divisions[m.from].name)} para <b class="delta ${up?"up":"down"} move-to">${escapeHtml(s.divisions[m.to].name)}</b></small></div>`;
}
// when: "today" (se acabasse hoje), "end" (a temporada acabou) ou "past" (já é outra temporada).
const MOVE_WORDS={today:["Subiriam","Cairiam"],end:["Sobem","Caem"],past:["Subiram","Caíram"]};
function movesMarkup(s,moves,when="end"){
  const [up,down]=MOVE_WORDS[when];
  return s.divisions.slice(0,-1).map((d,i)=>{
    const block=(title,list)=>list.length?`<section class="group"><h3>${title}</h3>${list.map(m=>moveRow(s,m)).join("")}</section>`:"";
    return block(`${up} para a ${escapeHtml(d.name)}`,moves.filter(m=>m.to===i && m.from===i+1))
      +block(`${down} para a ${escapeHtml(s.divisions[i+1].name)}`,moves.filter(m=>m.from===i && m.to===i+1));
  }).join("");
}
// O nome da próxima rodada ou fase da temporada: "rodada 5", "quartas", "disputa de acesso".
function seasonStepName(s){
  const n=seasonRound(s), t=leagueTournaments(s).find(x=>x.status!=="finished" && divisionStep(x)+1===n);
  return t.currentStage==="league" ? `rodada ${n}` : t.currentStage==="access" ? "disputa de acesso" : phaseText(t.knockout.at(-1).name,0)+legSuffix(t);
}
// Como cada divisão com mata-mata funciona, em uma frase.
function playoffRules(s){
  return s.divisions.filter(d=>d.qualifiers).map(d=>`${d.name}: os ${d.qualifiers} primeiros vão ao mata-mata, e quem vence a final é o campeão.${d.up>1?` Sobem o líder da primeira fase${d.up>2?", o campeão e o vencedor da disputa de acesso":" e o campeão"}.`:d.up?" Sobe o campeão.":""}`).join(" ");
}
function cupRules(s){
  const n=s.cups.find(c=>c.kind==="national"), c=s.cups.find(x=>x.kind==="continental"), all=s.cups.find(x=>x.kind==="super"), text=[];
  if(n) text.push(`${n.name}: os ${n.size} melhores da temporada anterior.`);
  if(c) text.push(`${c.name}: ${c.spots===1?"o campeão":`os ${c.spots} primeiros`} da ${s.divisions[0].name}${n?` e o campeão da ${n.name}`:""}.`);
  if(all) text.push(superRules(s,all.name));
  return escapeHtml(text.join(" "));
}
function superRules(s,name){
  const count=Object.keys(s.teams).length, prelim=isPowerOfTwo(count) ? 0 : 2*(count-prevPowerOfTwo(count));
  return `${name}: todos os ${count} times, em ida e volta e final única.${prelim?` Os ${prelim} ${s.history.length?"piores da temporada anterior":"mais fracos"} jogam a preliminar.`:""}`;
}
function berthsMarkup(s,out){
  const c=s.cups.find(x=>x.kind==="continental"); if(!c) return "";
  const n=s.cups.find(x=>x.kind==="national"), champion=nationalChampionId(s), byCup=champion && out.berths.at(-1)===champion;
  const why=!n ? `Os ${c.spots} primeiros da ${s.divisions[0].name}.` : byCup ? `Os ${c.spots} primeiros da ${s.divisions[0].name} e ${s.teams[champion].name}, campeão da ${n.name}.`
    : champion ? `${s.teams[champion].name} ganhou a ${n.name} e já tinha vaga: entra o ${c.spots+1}º da ${s.divisions[0].name}.` : `Os ${c.spots} primeiros da ${s.divisions[0].name} e o campeão da ${n.name}. Enquanto ela não acaba, conta o ${c.spots+1}º.`;
  return `<section class="group"><h3>${seasonFinished(s)?"Vão":"Iriam"} à ${escapeHtml(c.name)}</h3><div class="crest-row">${out.berths.map(id=>`<span title="${escapeAttr(s.teams[id].name)}">${teamCrest(s.teams[id],38)}<span class="sr">${escapeHtml(s.teams[id].name)}</span></span>`).join("")}</div><small>${escapeHtml(why)}</small></section>`;
}
function renderSeason(){
  const s=currentSeason(), box=$("#season");
  if(!s){ go("home"); return; }
  if(seasonYear!==null && !s.history.some(h=>h.number===seasonYear)) seasonYear=null;
  if(seasonTab==="money" && !s.money) seasonTab="year";
  const past=seasonYear!==null && seasonTab!=="history";
  if(past) seasonTab="year";
  setHeader(s.name,seasonTab==="teams"?"Times e forças":seasonTab==="money"?"Finanças dos clubes":"");
  showYears(seasonTab==="year" ? {kind:"season",list:seasonYears(s),value:seasonYear??s.number} : null);
  if(!box.querySelector("#seasonContext")) box.innerHTML=`<div id="seasonContext" class="context"></div><div id="seasonBody"></div>`;
  showContext($("#seasonContext"),leagueTabs(s,seasonTab));
  $("#seasonBody").innerHTML=seasonTab==="history" ? leagueHistoryMarkup(s) : seasonTab==="teams" ? seasonTeamsMarkup(s) : seasonTab==="money" ? moneyListMarkup(s)
    : `${past ? pastYearMarkup(s) : `<h2 class="headline"><span>${escapeHtml(seasonHeadline(s))}</span></h2>${seasonYearMarkup(s)}`}<div class="dock">${seasonDock(s)}</div>`;
  if(!past && seasonTab==="year") fitHeadline($("#seasonBody .headline"),!seasonFinished(s));
  $("#menuButton").hidden=past;
  $("#tournamentMenu").innerHTML=leagueMenu(s);
}
// Uma linha por competição, que abre a tabela ou a chave dela.
const CHEVRON=`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
function partRow(i,name,sub,team,note,extra=""){
  return `<button class="comp" data-season-part="${i}"><span class="comp-name"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(sub)}</small></span><span class="comp-side">${team?teamNameWithCrest(team,{size:20}):""}<small>${escapeHtml(note)}</small></span>${CHEVRON}${extra?`<small class="comp-extra">${extra}</small>`:""}</button>`;
}
function championRow(t,i,name){
  const times=timesText(titleNumber(t));
  return partRow(i,name,t.runnerUp?`Vice: ${t.runnerUp}`:"Encerrada",championTeam(t),`campeão${times?` ${times}`:""}`,campaignText(t)+bestCampaignText(t));
}
function seasonPartRow(s,t,i,name){
  if(t.status==="finished") return championRow(t,i,name);
  if(t.league){
    const [a,b]=leagueRows(t), started=tournamentStarted(t);
    const where=t.currentStage==="league" ? started ? `Rodada ${roundsPlayed(t)} de ${t.league.rounds.length}` : `${t.teams.length} times` : statusLine(t);
    return partRow(i,name,where,started?a:null,!started ? "por começar" : `${bestCampaign(t)?"melhor campanha":"líder"}, ${plural(a.pts,"ponto","pontos")}`);
  }
  const at=cupNextRound(s,t), last=lastResults(t), when=seasonRound(s)===null ? "agora" : at>leagueRounds(s) ? "na fase final das divisões" : `na rodada ${at}`;
  return partRow(i,name,last?`Volta ${when}`:`Começa ${when}`,null,last?last.name:`${t.teams.length} times`);
}
const roundsPlayed=t=>t.league.rounds.findLastIndex(r=>r.matches.some(m=>m.played))+1;
// O que não acontece aparece por extenso: "nenhuma derrota".
const countText=(n,none,one,many)=>n?plural(n,one,many):none;
function campaignText(t){
  const champion=championTeam(t), r=recordOf(t,champion.id), place=t.league && t.knockout.length ? leagueRows(t).findIndex(x=>x.name===t.champion)+1 : 0;
  return [place?`${place}º na primeira fase.`:"",r?`${countText(r.w,"Nenhuma vitória","vitória","vitórias")}, ${countText(r.d,"nenhum empate","empate","empates")} e ${countText(r.l,"nenhuma derrota","derrota","derrotas")}.`:""].filter(Boolean).join(" ");
}
function bestCampaignText(t){
  const x=bestCampaign(t); if(!x) return "";
  return `<span class="best-line">${x.name===t.champion?"Também fez a melhor campanha":`Melhor campanha: <b>${escapeHtml(x.name)}</b>`}, ${plural(x.pts,"ponto","pontos")}</span>`;
}
// O começo da tabela: os que vão ao mata-mata, ou os 4 primeiros. O seu time entra embaixo quando está fora deles.
function topTable(t){
  const all=leagueRows(t), size=t.cfg.leagueQualifiers||4, mine=myTeamOf(t), {tag}=leagueTags(t), at=all.findIndex(x=>x.id===mine);
  const places=[...all.keys()].slice(0,size); if(at>=size) places.push(at);
  return standings(places.map(i=>all[i]),(x,i)=>tag(x,places[i]),{delta:!t.archived,mine,places});
}
const gameRows=list=>`<div class="games">${list.map(gameRow).join("")}</div>`;
function roundGames(i,last){
  if(last.matches.length<3) return `<small class="round-name">${escapeHtml(last.name)}</small>${gameRows(last.matches)}`;
  const open=shownGames.has(i), name=escapeHtml(last.name.toLowerCase());
  return `<button class="link round-games" data-round-games="${i}" aria-expanded="${open}">${open?"Esconder os jogos":`Ver os ${last.matches.length} jogos`}: ${name}</button>${open?gameRows(last.matches):""}`;
}
// Uma competição no Resumo: a linha que abre tudo, o começo da tabela e os jogos da última rodada.
function competitionBlock(row,t,i){
  if(!t) return row;
  const final=t.status==="finished" && t.knockout.at(-1)?.matches.length===1 ? t.knockout.at(-1) : null, last=lastResults(t);
  const games=final ? roundGames(i,{name:"Final",matches:final.matches}) : last && t.status!=="finished" ? roundGames(i,last) : "";
  return `<div class="comp-block" data-part="${i}">${row}${t.league && tournamentStarted(t)?topTable(t):""}${games}</div>`;
}
// Números, jogo principal e destaques do ano. Os blocos existem desde antes da primeira rodada, para a tela não pular.
function yearFigures(y){
  const average=(y.games?y.goals/y.games:0).toFixed(1).replace(".",","), cell=(n,text)=>`<div><strong>${n}</strong><span>${text}</span></div>`;
  return `<div class="figures">${cell(y.games.toLocaleString("pt-BR",{useGrouping:"always"}),y.games===1?"jogo":"jogos")}${cell(y.goals.toLocaleString("pt-BR",{useGrouping:"always"}),y.goals===1?"gol":"gols")}${cell(average,"gols por jogo")}</div>`;
}
function derbyNote(m){ return isDerby(m.home,m.away) ? `<b class="derby">Clássico.</b> ` : ""; }
function bigGameMarkup(s){
  const x=bigGame(s); if(!x?.m) return "";
  const {t,m,part,byTable}=x, place=y=>`${leaguePlace(t,y.id)+1}º`, name=seasonParts(s,s.number)[part];
  const text=byTable ? `${place(m.home)} contra ${place(m.away)} da ${name}` : t.league ? `O jogo mais forte da abertura da ${name}` : `${stageText(m.stage)}, ${name}`;
  const first=m.legs?.length ? `, ida: ${m.legs[0].homeGoals} a ${m.legs[0].awayGoals}` : "";
  return `<section class="group" data-part="${part}"><h3>Jogo da próxima rodada</h3><div class="big-game">${gameRow(m)}<p>${derbyNote(m)}${escapeHtml(text+first)}</p></div></section>`;
}
// ---------- O seu time ----------
function goalText(s,g){
  const cup=s.cups.find(c=>c.kind==="continental")?.name;
  return {title:"ser campeão",up:`subir para a ${s.divisions[g.division-1]?.name}`,playoff:"chegar ao mata-mata",berth:`ganhar vaga na ${cup}`,half:`terminar entre os ${g.limit} primeiros`,safe:"não cair"}[g.kind];
}
const GOAL_STATES={waiting:["","Vai começar"],on:["up","No caminho"],off:["down","Fora da meta"],open:["","Em aberto"],met:["up","Cumprida"],missed:["down","Não cumprida"]};
function goalMarkup(s,id){
  const g=seasonGoal(s,id), [cls,text]=GOAL_STATES[goalState(s,id)];
  return `<div class="rank-row my-goal"><span>Meta: ${escapeHtml(goalText(s,g))}</span><b class="delta ${cls} move-to">${text}</b></div>`;
}
function myTeamPicker(s){
  const groups=s.divisions.map(d=>`<optgroup label="${escapeAttr(d.name)}">${options(d.ids.map(id=>[id,s.teams[id].name]).sort((a,b)=>a[1].localeCompare(b[1])),s.myTeam)}</optgroup>`).join("");
  return `<select data-my-team aria-label="O seu time"><option value="">${s.teams[s.myTeam]?"Nenhum time":"Escolher o meu time"}</option>${groups}</select>`;
}
// Os últimos 5 jogos do time na divisão e os números dele até aqui. A altura é a mesma antes do primeiro jogo.
function myFormMarkup(t,x,row){
  const own=playedGames(t).filter(g=>!g.sum && (g.home.id===x.id || g.away.id===x.id)).slice(-5);
  const mark=g=>{ const gap=(g.homeGoals-g.awayGoals)*(g.home.id===x.id?1:-1); return gap>0?["V","vitória","won"]:gap<0?["D","derrota","lost"]:["E","empate","drew"]; };
  const tiles=own.map(mark).map(([letter,word,cls])=>`<span class="tile ${cls}"><span aria-hidden="true">${letter}</span><span class="sr">${word}</span></span>`).join("");
  const cell=(n,text)=>`<div><b>${n||0}</b><small>${text}</small></div>`;
  return `<div class="my-numbers">${cell(row.w,"vitórias")}${cell(row.d,"empates")}${cell(row.l,"derrotas")}${cell(row.gf,"gols feitos")}${cell(row.ga,"sofridos")}</div><div class="my-form"><small>Últimos jogos na divisão</small><div>${tiles||"<small>nenhum ainda</small>"}</div></div>`;
}
function myTeamMarkup(s){
  const x=s.teams[s.myTeam];
  if(!x) return `<section class="group my-team">${s.career?careerRow(s):""}${myTeamPicker(s)}</section>`;
  const i=s.divisions.findIndex(d=>d.ids.includes(x.id)), t=s.tournaments[i], row=t.league.table.find(r=>r.id===x.id), name=s.divisions[i].name;
  const now=t.champion===x.name ? `Campeão da ${name}` : tournamentStarted(t) ? `${leaguePlace(t,x.id)+1}º na ${name}, ${plural(row.pts,"ponto","pontos")}` : name;
  const next=nextGameOf(s,x.id), parts=seasonParts(s,s.number), where=n=>`${parts[n.part]}, ${stageText(n.m.stage).toLowerCase()}`;
  const game=next ? `${gameRow(next.m)}<p>${derbyNote(next.m)}${escapeHtml(`${where(next)}${next.m.legs?.length?`, volta. Ida: ${next.m.legs[0].homeGoals} a ${next.m.legs[0].awayGoals}`:""}${next.also?`. Na mesma rodada: ${where(next.also)}`:""}`)}</p>`
    : `<p>${seasonFinished(s)?"A temporada acabou.":"Nenhum jogo marcado por enquanto."}</p>`;
  const shown=playedGames(t).filter(g=>!g.sum && (g.home.id===x.id || g.away.id===x.id)).at(-1);
  const before=shown ? `Último: ${shown.home.name} ${shown.homeGoals} a ${shown.awayGoals} ${shown.away.name}` : "";
  return `<section class="group my-team"><div class="my-head">${teamCrest(x,44)}<div class="grow" data-team="${escapeAttr(x.name)}" tabindex="0" role="link"><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(now)}</small></div><button class="link" data-pick-team aria-expanded="${pickingTeam}">${pickingTeam?"Fechar":"Trocar"}</button></div>
  ${pickingTeam?myTeamPicker(s):""}${goalMarkup(s,x.id)}${careerRow(s)}${myFormMarkup(t,x,row)}<small class="my-last">${escapeHtml(before)||"&nbsp;"}</small><small>${next?`Próximo jogo: ${slotText(s,next.t,next.m)}`:"Próximo jogo"}</small><div class="big-game" ${next?`data-part="${next.part}"`:""}>${game}</div></section>`;
}
function stageText(stage,leg){ return (/^Grupo /.test(stage) ? `Grupos, rodada ${roundNumber(stage)}` : phaseLabel(stage))+(leg?leg===1?", ida":", volta":""); }
function highlightsMarkup(s,y,names){
  const row=(title,x,value,sub)=>x?`<div class="highlight"><div><small>${title}</small>${crestName(x.team,20)}</div><b>${value(x)}<small>${escapeHtml(sub(x))}</small></b></div>`:"";
  const inGames=x=>`em ${plural(x.games,"jogo","jogos")}`, place=x=>`${x.place}º lugar`, rank=x=>`${x.rank}ª força da ${names[x.part]}`, g=y.rout?.game;
  const rows=row("Melhor ataque, por jogo",y.attack,x=>plural(x.goals,"gol","gols"),inGames)+row("Melhor defesa, por jogo",y.defense,x=>countText(x.goals,"Nenhum gol sofrido","gol sofrido","gols sofridos"),inGames)
    +row("Mais tempo sem perder",y.unbeaten,x=>plural(x.games,"jogo","jogos"),x=>names[x.part])+row("Surpresa",y.surprise,place,rank)+row("Decepção",y.letdown,place,rank)
    +(g?`<div class="highlight-game"><small>Maior goleada: ${escapeHtml(names[y.rout.part])}, ${escapeHtml(stageText(g.stage,g.leg).toLowerCase())}</small>${gameRow({...g,played:true,archived:true,allowDraw:true,winner:g.homeGoals>g.awayGoals?g.home:g.away})}</div>`:"");
  return rows?`<section class="group"><h3>Destaques da temporada</h3>${rows}</section>`:"";
}
// Os jogos da última rodada completa ou começada de uma competição: { name, matches }, ou null.
function lastResults(t){
  const access=t.access?.filter(r=>r.matches.some(m=>m.played)).at(-1);
  if(access) return {name:phaseLabel(access.name),matches:access.matches.filter(m=>m.played)};
  if(t.league && !t.knockout.some(r=>r.matches.some(hasScore))){ const n=lastLeagueRound(t); return n ? {name:`Rodada ${n}`,matches:leagueGames(t).filter(m=>m.played && gameRound(m)===n)} : null; }
  const phase=t.knockout.filter(r=>r.matches.some(hasScore)).at(-1), games=phase?.matches.filter(hasScore);
  if(phase) return {name:phaseLabel(phase.name)+(games.some(m=>m.played)?"":", ida"),matches:games};
  const played=t.groups.flatMap(g=>g.matches.filter(m=>m.played)), last=Math.max(0,...played.map(m=>roundNumber(m.stage)));
  return last ? {name:`Grupos, rodada ${last}`,matches:played.filter(m=>roundNumber(m.stage)===last)} : null;
}
function seasonYearMarkup(s){
  const y=yearNumbers(s,s.tournaments);
  const names=seasonParts(s,s.number);
  const parts=`${seasonFinished(s)?retroButton():""}${myTeamMarkup(s)}${calendarMarkup(s)}${moneyRow(s)}${penaltiesMarkup(s)}<section class="group"><h3>${names.length>1?"Competições":"Competição"}</h3>${s.tournaments.map((t,i)=>competitionBlock(seasonPartRow(s,t,i,names[i]),t,i)).join("")}</section>${yearFigures(y)}${bigGameMarkup(s)}${canAddSuper(s)?`<button class="secondary wide" data-season-cups>${s.cups.length?"Adicionar supercopa":"Adicionar copas"}</button>`:""}${highlightsMarkup(s,y,names)}`;
  if(s.divisions.length<2 && !s.cups.length) return parts;
  if(!seasonStarted(s)) return `${parts}<p class="lead">${s.divisions.slice(1).filter(d=>d.up).map((d)=>`${plural(d.up,"time sobe","times sobem")} da ${escapeHtml(d.name)}`).join(", ")}${s.divisions.length>1?".":""} ${s.divisions.length>1?"A mesma quantidade cai da divisão de cima.":""} ${escapeHtml(playoffRules(s))} ${cupRules(s)}</p>`;
  if(!leagueTournaments(s).some(tournamentStarted)) return parts;
  const out=seasonOutcome(s);
  const done=seasonFinished(s), moves=`${!done && s.divisions.some(d=>d.qualifiers&&d.up) ? `<p class="lead">As vagas de acesso que faltam saem do mata-mata e da disputa.</p>` : ""}${berthsMarkup(s,out)}<div class="groups">${movesMarkup(s,out.moves,done?"end":"today")}</div>`;
  return parts+(done ? `<h2>Como terminou</h2>${moves}` : `<button class="comp" data-moves aria-expanded="${movesOpen}"><span class="comp-name"><strong>Se acabasse hoje</strong><small>Quem subiria, quem cairia e quem iria às copas</small></span>${CHEVRON}</button>${movesOpen?moves:""}`);
}
// Uma temporada encerrada: campeões, primeiros colocados, finais e quem mudou de divisão.
function pastYearMarkup(s){
  const names=seasonParts(s,seasonYear), y=seasonChronicle(s).find(x=>x.number===seasonYear);
  const list=names.map((_,i)=>{ const x=seasonEdition(s,seasonYear,i); return x ? editionTournament(x.c,x.e) : null; }), numbers=yearNumbers(s,list,seasonYear);
  pastParts=list;
  const top=y.titles[0], champion=s.teams[top?.champion] || s.guests[top?.champion];
  return `<h2 class="headline">${escapeHtml(champion?`${champion.name} foi campeão da ${top.name} ${timesText(seasonTitles(s,seasonYear)[0][champion.name])}`.trim():`Temporada ${seasonYear}`)}</h2>${retroButton()}<section class="group"><h3>Competições</h3>${names.map((name,i)=>list[i] ? competitionBlock(championRow(list[i],i,name),list[i],i) : partRow(i,name,"Esta edição foi apagada",null,"")).join("")}</section>${pastPenalties(s,list)}${yearFigures(numbers)}<div class="groups">${highlightsMarkup(s,numbers,names)}</div><div class="groups">${movesMarkup(s,y.moves,"past")}</div>`;
}
function seasonTeamsMarkup(s){
  const i=clamp(seasonDivision,0,s.divisions.length-1), teams=s.divisions[i].ids.map(id=>s.teams[id]).sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));
  const chips=s.divisions.length>1?`<div class="chips">${s.divisions.map((d,k)=>`<button class="chip ${k===i?"active":""}" data-season-division="${k}" aria-pressed="${k===i}">${escapeHtml(d.name)}</button>`).join("")}</div>`:"";
  const outdated=outdatedPowers(s).length;
  return `${chips}<div class="switches"><label><input type="checkbox" id="seasonAutoPower" ${s.fixedPower?"":"checked"} /> A força muda a cada temporada</label></div>
  ${moneySwitch(s)}
  <p class="lead">A força é a média do ataque e da defesa: subir um baixa o outro.</p>
  <div class="team-list">${teams.map(t=>`<div class="team-row style-row">${crestName(t)}<div class="style-fields"><label class="power-edit">Força <input type="number" min="1" max="100" inputmode="numeric" value="${t.power}" data-season-power="${escapeAttr(t.id)}" /></label>${styleInputs(t,"data-season-style")}</div></div>`).join("")}</div>
  ${shufflePanel(s)}
  <div class="panel"><strong>Forças de ${POWER_YEAR}</strong><small>${outdated?`${plural(outdated,"time está","times estão")} com força diferente da lista atual do Brocket.`:"Os times já estão com as forças da lista atual do Brocket."}</small><button class="secondary" data-season-action="packPowers" ${outdated?"":"disabled"}>Usar as forças de ${POWER_YEAR}</button></div>
  <div class="panel"><label>Nome do campeonato<input data-season-name value="${escapeAttr(s.name)}" /></label></div>
  <div class="panel"><strong>Desligar temporadas</strong><small>O campeonato volta ao normal e guarda as edições encerradas. Dá para ligar de novo depois.</small><button class="secondary" data-season-action="off">Desligar temporadas</button></div>
  <div class="danger-zone"><strong>Apagar tudo</strong><small>Apaga o campeonato inteiro, com todas as divisões, copas, edições e estatísticas.</small><button class="danger" data-delete-season="${escapeAttr(s.id)}">Apagar campeonato</button></div>`;
}

// Atualiza só os campos do time mexido, para o teclado do celular não fechar.
function showSeasonTeam(el,t){
  const row=el.closest(".team-row");
  row.querySelector("[data-season-power]").value=t.power;
  row.querySelector("[data-side=attack]").value=teamAttack(t);
  row.querySelector("[data-side=defense]").value=teamDefense(t);
}

// ---------- Virada de ano ----------
function renderSeasonEnd(){
  const s=currentSeason();
  if(!s || !seasonFinished(s)){ go(s?"season":"home"); return; }
  setHeader(s.name,`Fim da temporada ${s.number}`);
  const out=seasonOutcome(s), top=out.moves.filter(m=>m.to===0)[0], down=out.moves.filter(m=>m.from===0).at(-1), name=m=>s.teams[m.id].name;
  const title=top&&down ? `${name(top)} sobe, ${name(down)} cai` : headline(s.tournaments[0]);
  const changes=Object.values(s.teams).map(t=>({t,now:out.powers[t.id] ?? t.power})).filter(x=>x.now!==x.t.power).sort((a,b)=>(b.now-b.t.power)-(a.now-a.t.power) || b.now-a.now);
  const row=x=>`<div class="rank-row">${crestName(x.t)}<small>${Math.abs(x.now-x.t.power)>MAX_POWER_CHANGE?"Guinada: ":""}${x.t.power} para <b class="delta ${x.now>x.t.power?"up":"down"} move-to">${x.now}</b></small></div>`;
  const some=(title,list)=>list.length?`<section class="group"><h3>${title}</h3>${list.slice(0,5).map(row).join("")}</section>`:"";
  $("#seasonEnd").innerHTML=`<h2 class="headline">${escapeHtml(title)}</h2>
  <div class="list">${[...s.divisions,...s.cups].map((d,i)=>`<div class="list-card">${teamCrest(championTeam(s.tournaments[i]),34)}<div class="grow"><strong>${escapeHtml(s.tournaments[i].champion)}</strong><small>Campeão da ${escapeHtml(d.name)}</small>${bestCampaign(s.tournaments[i])?`<small>Melhor campanha: ${escapeHtml(bestCampaign(s.tournaments[i]).name)}</small>`:""}</div></div>`).join("")}</div>
  ${careerClub(s)?careerEndMarkup(s,out.moves):s.teams[s.myTeam]?`<section class="group my-team"><h3>${escapeHtml(s.teams[s.myTeam].name)}</h3>${goalMarkup(s,s.myTeam)}</section>`:""}
  ${berthsMarkup(s,out)}
  <div class="groups">${movesMarkup(s,out.moves)}${s.fixedPower?"":some("Mais ganharam força",changes.filter(x=>x.now>x.t.power))+some("Mais perderam força",changes.filter(x=>x.now<x.t.power).reverse())}</div>
  ${moneyEndMarkup(s)}
  <p class="lead">Ainda dá para voltar e corrigir um resultado. Depois de começar a próxima, a temporada ${s.number} fica fechada.</p>
  <div class="dock"><button class="primary" data-season-action="start">Começar temporada ${s.number+1}</button></div>`;
}

// ---------- Criar ----------
function newSeasonDraft(preset){
  const {label,...ready}=structuredClone(SEASON_PRESETS[preset]||{});
  const cup={super:{on:false,name:"Supercopa"}};
  if(label) return {preset,number:POWER_YEAR,fixedPower:false,money:true,...cup,...ready};
  return {preset:"",name:"Minha liga",number:POWER_YEAR,fixedPower:false,money:true,...cup,divisions:[{name:"1ª divisão",source:"europeus",count:12,up:0},{name:"2ª divisão",source:"europaAlternativos",count:12,up:2}],
    national:{on:false,name:"Copa da liga"},continental:{on:false,name:"Copa continental",source:"globais",spots:4}};
}
const options=(list,value)=>list.map(([v,text])=>`<option value="${escapeAttr(v)}" ${String(v)===String(value)?"selected":""}>${escapeHtml(text)}</option>`).join("");
function cupsPanel(d,first,onlySuper=false){
  const {national:n,continental:c,super:all}=d, packsList=Object.entries(allPacks()).map(([k,p])=>[k,`${p.name} (${p.teams.length})`]);
  const text=(kind,field,value)=>`<input data-cup="${kind}" data-field="${field}" value="${escapeAttr(value)}" />`;
  const superFields=`<div class="switches"><label><input type="checkbox" data-cup="super" data-field="on" ${all.on?"checked":""} /> Supercopa, com todos os times da liga</label></div>
    <div class="form-grid" ${all.on?"":"hidden"}><label class="full">Nome${text("super","name",all.name)}</label></div>`;
  if(onlySuper) return `<div class="panel">${superFields}</div>`;
  return `<div class="panel"><div class="group-head"><h3>Copas</h3></div>
    <div class="switches"><label><input type="checkbox" data-cup="national" data-field="on" ${n.on?"checked":""} /> Copa nacional, em mata-mata</label></div>
    <div class="form-grid" ${n.on?"":"hidden"}><label class="full">Nome${text("national","name",n.name)}</label></div>
    <div class="switches"><label><input type="checkbox" data-cup="continental" data-field="on" ${c.on?"checked":""} /> Copa continental, com times de fora</label></div>
    <div class="form-grid" ${c.on?"":"hidden"}><label>Nome${text("continental","name",c.name)}</label><label>Vagas pela ${escapeHtml(first)}<select data-cup="continental" data-field="spots">${options([1,2,3,4,5,6,7,8].map(x=>[x,x]),c.spots)}</select></label>
    <label class="full">Adversários<select data-cup="continental" data-field="source">${options(packsList,c.source)}</select></label></div>
    <small class="muted">O campeão da copa nacional também ganha vaga na continental.</small>
    ${superFields}</div>`;
}
// O modelo pronto que combina com a primeira divisão de uma liga já criada.
function presetOfLeague(s){ return presetOfTeams(s.divisions[0].ids); }
function presetOfTeams(list){
  const ids=new Set(list);
  return Object.keys(SEASON_PRESETS).filter(k=>!SEASON_PRESETS[k].divisions[0].qualifiers).find(k=>seasonSourceTeams(SEASON_PRESETS[k].divisions[0].source).filter(t=>ids.has(t.id)).length>ids.size/2) || "";
}
// Ligar temporadas em um campeonato: a primeira divisão continua a última edição dele.
function newLinkDraft(c){
  const e=c.editions.filter(x=>x.leagueTable?.length).at(-1), d=newSeasonDraft(presetOfTeams(e.leagueTable.map(x=>teamId(x.team)))), ready=!!d.preset;
  const first={...d.divisions[0],source:`comp:${c.id}`,count:e.leagueTable.length};
  const lower=d.divisions.length>1 ? d.divisions.slice(1) : [{name:"2ª divisão",source:"europaAlternativos",count:12,up:2}];
  return {...d,name:c.name,number:c.editions.length+1,linked:c.id,access:ready && d.divisions.length>1,divisions:[first,...lower]};
}
function renderSeasonLink(){
  const d=seasonDraft, c=d && data.competitions.find(x=>x.id===d.linked);
  if(!c){ go("home"); return; }
  setHeader(c.name,"Temporadas");
  const lower=d.divisions.slice(1), {national:n,continental:k}=d, first=d.divisions[0].name;
  const option=(key,on,title,text)=>`<label class="option"><input type="checkbox" data-link-option="${key}" ${on?"checked":""} /><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(text)}</small></span></label>`;
  $("#seasonLink").innerHTML=`<h2 class="headline">Um ano passa a influenciar o outro</h2>
  <p class="lead">As edições de antes continuam como estão. A próxima já começa como temporada ${d.number}, com os mesmos ${d.divisions[0].count} times.</p>
  <div class="options">${option("access",d.access,"Acesso e rebaixamento",`${lower.map(x=>`${x.name}, com ${x.count} times`).join(", e ")}. Sobem ${lower.map(x=>x.up).join(" e ")}, e caem os mesmos tantos.`)}
  ${option("national",n.on,n.name,"Mata-mata com os melhores da temporada anterior.")}
  ${option("continental",k.on,k.name,`${plural(k.spots,"vaga","vagas")} pela ${first}, com adversários de fora.`)}
  ${option("power",!d.fixedPower,"A força dos times muda","Quem vai melhor que o esperado ganha força no ano seguinte.")}
  ${option("money",d.money,"Finanças dos clubes","Orçamento, prêmios e dívidas. Quem deve demais é punido e pode perder pontos.")}</div>
  <button class="link start" data-link-more>Mudar divisões, vagas e nomes</button>
  <div class="dock"><button class="primary" data-season-action="create">Ligar e começar temporada ${d.number}</button></div>`;
}
function renderSeasonCups(){
  const s=currentSeason(); if(!s || !canAddSuper(s)){ go(s?"season":"home"); return; }
  // Na liga europeia, e em quem já tem copas, só a supercopa vem marcada.
  const more=s.cups.length>0;
  if(more || s.divisions.some(d=>d.qualifiers)) seasonDraft ||= newSeasonDraft("europa");
  seasonDraft ||= (d=>d.preset?d:{...d,national:{...d.national,on:true},continental:{...d.continental,on:true}})(newSeasonDraft(presetOfLeague(s)));
  setHeader(s.name,more?"Adicionar supercopa":"Adicionar copas");
  $("#seasonCups").innerHTML=`${cupsPanel(seasonDraft,s.divisions[0].name,more)}<p class="lead">${escapeHtml(superRules(s,"Supercopa"))}</p><p class="lead">${more?`Ela começa já na temporada ${s.number}, e os resultados de agora ficam como estão.`:`As copas começam já na temporada ${s.number}. ${s.history.length?"Os classificados saem da última temporada.":"Como ainda não há temporada anterior, entram os times mais fortes."}`}</p><button class="big-action" data-season-action="addCups">Adicionar</button>`;
}
function renderSeasonCreate(){
  seasonDraft ||= newSeasonDraft("brasil");
  const d=seasonDraft;
  const comps=leagueCompetitions(), packsList=Object.entries(allPacks()).map(([k,p])=>[k,`${p.name} (${p.teams.length})`]);
  const source=v=>`<optgroup label="Lista de times">${options(packsList,v)}</optgroup>${comps.length?`<optgroup label="Continuar um campeonato seu">${options(comps.map(c=>[`comp:${c.id}`,`${c.name} (${plural(c.editions.length,"edição","edições")})`]),v)}</optgroup>`:""}`;
  if(d.linked) setHeader(d.name,"Temporadas");
  const named=d.divisions.map(x=>x.name).join(", "), cups=[d.national,d.continental,d.super].filter(x=>x.on).map(x=>x.name).join(", ");
  const picked=draftOpen==="team" || d.myTeam || !d.linked ? pickSeasonTeams(d.divisions).divisions || [] : [], all=picked.flat(), mine=all.find(t=>t.id===d.myTeam);
  const row=(key,label,value,inner)=>`<div class="sum-row"><span>${label}</span><b>${escapeHtml(value)}</b><button class="link" data-draft-open="${key}" aria-expanded="${draftOpen===key}">${draftOpen===key?"Pronto":"Mudar"}</button></div>${draftOpen===key?`<div class="sum-panel">${inner()}</div>`:""}`;
  $("#seasonCreate").innerHTML=`<h2 class="headline">${escapeHtml(d.name)}</h2>${all.length?`<div class="crest-row">${[...all].sort((a,b)=>b.power-a.power).slice(0,7).map(t=>teamCrest(t,30)).join("")}</div>`:""}
  <p class="lead">${d.preset||d.linked?"Já está pronto para começar. Mude só o que quiser.":"Escolha as divisões e os times. O resto já vem preenchido."}</p>
  <div class="sum">${row("name","Nome",d.name,()=>`<div class="panel"><label>Nome do campeonato<input data-draft="name" value="${escapeAttr(d.name)}" /></label></div>`)}
  ${row("start","Começa em",String(d.number||"Temporada 1"),()=>`<div class="panel"><label>Primeira temporada<input data-draft="number" type="number" min="1" inputmode="numeric" value="${escapeAttr(d.number)}" placeholder="1 ou 2027" /></label></div>`)}
  ${row("divisions",d.divisions.length>1?"Divisões":"Divisão",named,()=>`${d.divisions.map((x,i)=>`<div class="panel"><div class="group-head"><h3>${escapeHtml(x.name||`Divisão ${i+1}`)}</h3>${d.divisions.length>1&&i===d.divisions.length-1?`<button class="link" data-season-remove>Tirar</button>`:""}</div>
    <div class="form-grid"><label>Nome<input data-draft-row="${i}" data-field="name" value="${escapeAttr(x.name)}" /></label><label>Quantidade de times<select data-draft-row="${i}" data-field="count">${options(Array.from({length:21},(_,k)=>[k+4,k+4]),x.count)}</select></label>
    <label class="full">Times<select data-draft-row="${i}" data-field="source">${source(x.source)}</select></label><label>Turnos<select data-draft-row="${i}" data-field="turns">${options([["double","Turno e returno"],["single","Um turno"]],x.turns||"double")}</select></label><label>Campeão<select data-draft-row="${i}" data-field="qualifiers">${options([[0,"Líder da tabela"],[4,"Mata-mata com 4"],[8,"Mata-mata com 8"]],x.qualifiers||0)}</select></label>${i?`<label class="full">Sobem para a ${escapeHtml(d.divisions[i-1].name)}, e o mesmo número cai de lá<select data-draft-row="${i}" data-field="up">${options([1,2,3,4,5,6].map(n=>[n,n]),x.up)}</select></label>`:""}</div></div>`).join("")}
  ${d.divisions.length<4?`<button class="secondary wide" data-season-add>Adicionar divisão</button>`:""}<p class="lead">No mata-mata, os confrontos são em ida e volta e a final é em jogo único. Com ele sobem até 3: o líder da tabela, o campeão e o vencedor de uma disputa entre o 2º e o 4º lugar das duas fases. Para usar times seus, crie um pacote em Times.</p>`)}
  ${row("cups","Copas",cups||"Nenhuma",()=>cupsPanel(d,d.divisions[0].name))}
  ${row("powers","Forças",`${d.fixedPower?"Sempre as mesmas":"Mudam a cada temporada"}${d.shuffle?", embaralhadas":""}`,()=>`<div class="panel"><div class="switches"><label><input type="checkbox" data-draft="fixedPower" ${d.fixedPower?"":"checked"} /> A força muda a cada temporada</label><label><input type="checkbox" data-draft="shuffle" ${d.shuffle?"checked":""} /> Começar com as forças embaralhadas</label></div></div>`)}
  ${row("money","Finanças",d.money?"Ligadas":"Desligadas",()=>`<div class="panel"><div class="switches"><label><input type="checkbox" data-draft="money" ${d.money?"checked":""} /> Os clubes têm orçamento, prêmios e dívidas</label></div><small>O dinheiro é sorteado, sem olhar a força. Quem deve demais entra em transfer ban e pode perder pontos.</small></div>`)}
  ${row("team","Seu time",mine?.name||"Nenhum",()=>all.length ? `<div class="panel"><label>O time que você acompanha<select data-draft="myTeam"><option value="">Nenhum time</option>${d.divisions.map((x,i)=>`<optgroup label="${escapeAttr(x.name)}">${options(picked[i].map(t=>[t.id,t.name]).sort((a,b)=>a[1].localeCompare(b[1])),d.myTeam)}</optgroup>`).join("")}</select></label></div>` : `<p class="lead">Faltam times em uma das divisões. Ajuste em Divisões primeiro.</p>`)}</div>
  <div class="dock"><button class="primary" data-season-action="create">${d.linked?`Ligar e começar temporada ${escapeHtml(d.number)}`:"Começar"}</button></div>`;
}
function renderSeasonPick(){
  $("#seasonPick").innerHTML=`<h2>Escolha uma liga</h2><div class="ready-list">${Object.entries(SEASON_PRESETS).map(([k,p])=>readyRow(`data-season-preset="${k}"`,p.name,`${plural(p.divisions.length,"divisão","divisões")}, ${p.divisions.reduce((n,d)=>n+d.count,0)} times`,allPacks()[p.divisions[0].source].teams)).join("")}</div><button class="secondary wide" data-season-preset="">Montar a minha</button>`;
}

function leaveSeason(s){
  if(data.openSeason?.id===s.id) data.openSeason=null;
  resetTournamentView(); currentSeasonId=null; seasonYear=null;
}
const SEASON_ACTIONS={
  round(s){
    playSeasonRound(s); justPlayed=true; save();
    if(document.body.dataset.screen==="tournament"){ selectedRound=null; selectedPhase=null; keepScroll(renderTournament); }
    else if(document.body.dataset.screen==="season") keepScroll(renderSeason);
    else go("season");
  },
  day(s){
    playSeasonDay(s); justPlayed=true; save();
    if(document.body.dataset.screen==="tournament"){ selectedRound=null; selectedPhase=null; keepScroll(renderTournament); }
    else keepScroll(renderSeason);
  },
  live(s){ liveSeason(s); },
  simulate(s){
    if(!confirm(`Jogar todas as partidas que faltam na temporada ${s.number}, em todas as competições?`)) return;
    simulateSeason(s); justPlayed=true; save(); seasonTab="year"; go("season"); toast("Tudo foi jogado até o fim.");
  },
  end(){ go("seasonEnd"); },
  start(s){
    if(!advanceSeason(s)) return;
    resetTournamentView();
    seasonTab="year"; seasonYear=null; justPlayed=false; save(); go(s.career?"careerPlan":"season");
  },
  packPowers(s){
    if(!confirm(`Usar as forças de ${POWER_YEAR} em "${s.name}"?\n\nElas valem para os jogos que faltam e substituem as forças de agora, também as que você corrigiu à mão. Resultados, divisões e histórico ficam como estão.`)) return;
    usePackPowers(s); save(); renderSeason(); toast(`Forças de ${POWER_YEAR} em uso.`);
  },
  shuffle(s){
    if(!confirm(`Embaralhar as forças de "${s.name}"?\n\nCada time recebe a força de outro, por sorteio. Vale para os jogos que faltam. Resultados, divisões e histórico ficam como estão, e dá para voltar às forças originais.`)) return;
    shufflePowers(s); save(); renderSeason(); toast("Forças embaralhadas.");
  },
  restore(s){
    if(!confirm(`Voltar às forças originais em "${s.name}"?\n\nCada time volta à força que tinha antes do primeiro sorteio. Vale para os jogos que faltam.`)) return;
    restorePowers(s); save(); renderSeason(); toast("Forças originais de volta.");
  },
  off(s){
    const others=s.divisions.length+s.cups.length>1 ? " As outras competições continuam na lista, cada uma com as suas edições." : "";
    const lost=seasonStarted(s) && !seasonFinished(s) ? `\n\nA temporada ${s.number} está pela metade: os jogos dela serão perdidos, menos os das competições que já terminaram.` : "";
    if(!confirm(`Desligar as temporadas de "${s.name}"?\n\nO campeonato volta ao normal e guarda as edições encerradas.${others}${lost}`)) return;
    const c=pauseSeasons(s);
    leaveSeason(s); save(); openCompetition(c.id);
  },
  addCups(s){
    const out=addCups(s,seasonDraft);
    if(out.error){ alert(out.error); return; }
    seasonDraft=null; save(); go("season");
  },
  create(){
    const d=seasonDraft, first=d.divisions[0].source, linked=first.startsWith("comp:") && data.competitions.find(c=>`comp:${c.id}`===first);
    const out=createSeasons({...d,divisions:d.linked && !d.access ? d.divisions.slice(0,1) : d.divisions,number:d.number || (linked?linked.editions.length+1:1)});
    if(out.error){ alert(out.error); return; }
    if(d.myTeam) setMyTeam(out.season,d.myTeam);
    seasonDraft=null; save(); openSeason(out.season.id);
  }
};
const shownPart=()=>viewedEdition?.part ?? data.openSeason?.division ?? -1;
// value: número da temporada ou "e:" e a edição de antes das temporadas.
function chooseYear(value){
  const s=currentSeason(), part=document.body.dataset.screen==="tournament" && !viewedEdition?.before ? shownPart() : -1;
  if(!value.startsWith("e:")){ openSeasonYear(Number(value),part); return; }
  const tab=tournamentTab, c=data.competitions.find(x=>x.editions.some(e=>`e:${e.id}`===value));
  openEdition(c,c.editions.find(e=>`e:${e.id}`===value));
  tournamentTab=tab; renderTournament();
}
function linkSeasons(c){
  if(c.paused){
    if(!confirm(`Ligar as temporadas de "${c.paused.name}" de novo? Ela continua de onde parou, com as mesmas divisões, forças e histórico.`)) return;
    const s=resumeSeasons(c); save(); openSeason(s.id); return;
  }
  seasonDraft=newLinkDraft(c); go("seasonLink");
}
function switchEdition(id){
  if(id==="live"){ const tab=tournamentTab; openLiveEdition(); tournamentTab=tab; renderTournament(); return; }
  if(!viewedEdition) viewedEdition={competitionId:data.activeTournament.cfg.competitionId};
  viewedEdition={...viewedEdition,editionId:id}; selectedRound=null; selectedPhase=null; renderTournament();
}
document.addEventListener("click",e=>{
  if(e.target.closest("#yearButton")) openYears();
  else if(e.target.id==="yearSheet" || e.target.closest("#yearSheet button")) closeYears();
});
// Jogar ou editar um jogo na tela Geral: a partida é da competição em que ela aparece.
document.addEventListener("click",e=>{
  const part=e.target.closest("#season [data-part]");
  if(part && seasonYear===null && e.target.closest("[data-sim],[data-edit-match]")) data.openSeason={id:currentSeasonId,division:Number(part.dataset.part)};
},true);
document.addEventListener("click",e=>{
  const hit=s=>e.target.closest(s);
  if(hit("[data-season-new]")){
    go("seasonPick"); return;
  }
  const preset=hit("[data-season-preset]"); if(preset){ seasonDraft=newSeasonDraft(preset.dataset.seasonPreset); draftOpen=seasonDraft.preset ? "" : "divisions"; go("seasonCreate"); return; }
  const part=hit("[data-draft-open]"); if(part){ const key=part.dataset.draftOpen; draftOpen=draftOpen===key ? "" : key; renderSeasonCreate(); $(`[data-draft-open="${key}"]`).focus({preventScroll:true}); return; }
  if(hit("[data-season-add]")){ const n=seasonDraft.divisions.length; seasonDraft.divisions.push({...seasonDraft.divisions[n-1],name:`${n+1}ª divisão`,up:seasonDraft.divisions[n-1].up||2}); renderSeasonCreate(); return; }
  if(hit("[data-season-remove]")){ seasonDraft.divisions.pop(); renderSeasonCreate(); return; }
  if(hit("[data-pick-team]")){ pickingTeam=!pickingTeam; renderSeason(); $(pickingTeam?"[data-my-team]":"[data-pick-team]")?.focus({preventScroll:true}); return; }
  if(hit("[data-season-cups]")){ seasonDraft=null; go("seasonCups"); return; }
  const card=hit("[data-season]"); if(card){ openSeason(card.dataset.season); return; }
  const row=hit("[data-season-part]"); if(row){ openSeasonPart(Number(row.dataset.seasonPart)); return; }
  const year=hit("button[data-season-year]"); if(year){ chooseYear(year.dataset.seasonYear); return; }
  const link=hit("[data-link-seasons]"); if(link){ linkSeasons(data.competitions.find(c=>c.id===link.dataset.linkSeasons)); return; }
  if(hit("[data-link-more]")){ seasonDraft.access=true; draftOpen="divisions"; go("seasonCreate"); return; }
  const other=hit("button[data-edition]"); if(other){ switchEdition(other.dataset.edition); return; }
  const edition=hit("[data-open-edition]"); if(edition){ const c=data.competitions.find(x=>x.id===edition.dataset.of); openEdition(c,c.editions.find(x=>x.id===edition.dataset.openEdition)); return; }
  const tab=hit("[data-league-tab]"); if(tab){ openLeagueTab(tab.dataset.leagueTab); return; }
  const view=hit("[data-history-view]"); if(view){ historyView=view.dataset.historyView; renderSeason(); return; }
  const games=hit("[data-round-games]"); if(games){ const i=Number(games.dataset.roundGames); if(!shownGames.delete(i)) shownGames.add(i); renderSeason(); $(`[data-round-games="${i}"]`)?.focus({preventScroll:true}); return; }
  if(hit("[data-moves]")){ movesOpen=!movesOpen; renderSeason(); $("[data-moves]").focus({preventScroll:true}); return; }
  const division=hit("[data-season-division]"); if(division){ seasonDivision=Number(division.dataset.seasonDivision); renderSeason(); return; }
  if(hit("[data-open-single]")){ openSingle(); return; }
  const action=hit("[data-season-action]"); if(action) SEASON_ACTIONS[action.dataset.seasonAction](currentSeason());
});
document.addEventListener("change",e=>{
  const el=e.target;
  if(el.matches("[data-stats-part]")){ statsPart=Number(el.value); renderSeason(); return; }
  if(el.matches("[data-stats-view]")){ historyTab=el.value; renderSeason(); return; }
  if(el.matches("[data-my-team]")){ const s=currentSeason(); if(s.career && !confirmEndCareer(s,"Trocar de time")){ renderSeason(); return; } setMyTeam(s,el.value); pickingTeam=false; save(); renderSeason(); return; }
  if(el.matches("[data-season-power]")){ const s=currentSeason(), id=el.dataset.seasonPower; setSeasonPower(s,id,el.value); showSeasonTeam(el,s.teams[id]); save(); return; }
  if(el.matches("[data-season-style]")){ const s=currentSeason(), id=el.dataset.seasonStyle; setSeasonStyle(s,id,el.dataset.side,el.value); showSeasonTeam(el,s.teams[id]); save(); return; }
  if(el.matches("[data-season-name]")){ const s=currentSeason(); s.name=el.value.trim()||s.name; save(); setHeader(s.name,""); return; }
  if(el.dataset.linkOption){
    const on=el.checked, d=seasonDraft, key=el.dataset.linkOption;
    if(key==="access") d.access=on; else if(key==="power") d.fixedPower=!on; else if(key==="money") d.money=on; else d[key].on=on;
    return;
  }
  if(el.id==="seasonAutoPower"){ currentSeason().fixedPower=!el.checked; save(); return; }
  if(el.dataset.draft){ seasonDraft[el.dataset.draft]=el.dataset.draft==="fixedPower" ? !el.checked : el.type==="checkbox" ? el.checked : el.value; return; }
  if(el.dataset.cup){
    const field=el.dataset.field;
    seasonDraft[el.dataset.cup][field]=field==="on" ? el.checked : field==="spots" ? Number(el.value) : el.value;
    if(field==="on") (document.body.dataset.screen==="seasonCups" ? renderSeasonCups : renderSeasonCreate)();
    return;
  }
  // Não redesenha: o toque que tira o foco do campo pode ser no botão de criar, e ele sumiria antes do clique.
  if(el.dataset.draftRow) seasonDraft.divisions[el.dataset.draftRow][el.dataset.field]=["count","up","qualifiers"].includes(el.dataset.field)?Number(el.value):el.value;
});
