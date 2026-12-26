// Telas das temporadas: criar, acompanhar o ano e virar para o próximo.

let currentSeasonId=null;   // liga aberta na tela
let seasonTab="year";       // "year", "champions" ou "teams"
let seasonYear=null;        // temporada encerrada em consulta; null: a atual
let insideSeason=false;     // o torneio na tela foi aberto pela temporada, e não pelo menu Torneio
let seasonDraft=null;       // formulário de criação
let seasonDivision=0;       // divisão mostrada na aba Times

function currentSeason(){ return data.seasons.find(s=>s.id===currentSeasonId) || null; }
function crestName(t,size=22){ return teamLink(t,size); }

function renderSeasons(){
  data.seasons.forEach(s=>{ if(!s.tournaments) startSeason(s); });
  if(document.body.dataset.screen==="seasonCups") renderSeasonCups();
  const cards=data.seasons.map(s=>`<button class="list-card" data-season="${escapeAttr(s.id)}">${teamCrest(s.tournaments[0].league.table[0],34)}<div class="grow"><strong>${escapeHtml(s.name)}</strong><small>Temporada ${s.number}, ${plural(s.divisions.length,"divisão","divisões")}${s.cups.length?` e ${plural(s.cups.length,"copa","copas")}`:""}</small></div><span class="pill">Abrir</span></button>`).join("");
  $("#seasonList").innerHTML=cards || `<div class="empty-card"><strong>Nenhuma temporada criada</strong><small>Ligue divisões com acesso e rebaixamento e jogue um ano depois do outro.</small></div>`;
  $("#homeSeasons").innerHTML=cards;
  const screen=document.body.dataset.screen;
  if(screen==="teamPage") renderTeamPage();
  if(screen==="season") renderSeason();
  if(screen==="seasonEnd") renderSeasonEnd();
  if(screen==="seasonCreate") renderSeasonCreate();
}
function openSeason(id){ currentSeasonId=id; seasonTab="year"; seasonYear=null; seasonDivision=0; go("season"); }
// part: posição da divisão ou copa; -1 é a tela Geral. A aba escolhida (tabela, jogos) vale para a próxima parte.
function openSeasonPart(part,{keepTab=true}={}){
  const tab=keepTab?tournamentTab:null, s=currentSeason();
  resetTournamentView();
  if(part<0){ go("season"); return; }
  tournamentTab=tab; insideSeason=true;
  if(seasonYear===null){ data.openSeason={id:s.id,division:part}; save(); }
  else{ const x=seasonEdition(s,seasonYear,part); viewedEdition=x?{competitionId:x.c.id,editionId:x.e.id,part}:{part}; }
  go("tournament");
}
function openSeasonYear(number,part=-1){
  const s=currentSeason();
  seasonYear=number===s.number ? null : number;
  if(part<0) seasonTab="year";
  openSeasonPart(part<seasonParts(s,number).length ? part : -1);
}
function openEdition(c,e){
  const s=e.season && data.seasons.find(x=>x.id===e.season.id);
  resetTournamentView(); insideSeason=true;
  if(s && (e.season.number===s.number || s.history.some(h=>h.number===e.season.number))){
    currentSeasonId=s.id; openSeasonYear(e.season.number,e.season.division); return;
  }
  seasonYear=null; viewedEdition={competitionId:c.id,editionId:e.id};
  go("tournament");
}

// ---------- Faixa do alto: qual temporada ou edição, e qual competição ----------
const ARROWS={prev:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7"};
// list: [[valor, texto]], do mais antigo para o mais novo.
function yearNav(attribute,list,value,label){
  const i=list.findIndex(x=>`${x[0]}`===`${value}`);
  const arrow=(k,to,text)=>`<button class="icon-btn" ${list[to]?`${attribute}="${escapeAttr(list[to][0])}"`:"disabled"} aria-label="${text}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROWS[k]}"/></svg></button>`;
  return `<div class="round-nav">${arrow("prev",i-1,`${label} anterior`)}<select ${attribute}-select aria-label="${label}">${options([...list].reverse(),value)}</select>${arrow("next",i+1,`Próxima ${label.toLowerCase()}`)}</div>`;
}
function seasonContext(s,part){
  const number=seasonYear ?? s.number, state=seasonFinished(s)?"terminada":seasonStarted(s)?"em andamento":"por começar";
  const years=[...s.history.map(h=>[h.number,`Temporada ${h.number}, encerrada`]),[s.number,`Temporada ${s.number}, ${state}`]];
  return `${yearNav("data-season-year",years,number,"Temporada")}<div class="chips">${["Geral",...seasonParts(s,number)].map((name,i)=>`<button class="chip ${i-1===part?"active":""}" data-season-part="${i-1}" aria-pressed="${i-1===part}">${escapeHtml(name)}</button>`).join("")}</div>`;
}
// Na tela do torneio. Vazio: torneio avulso, sem faixa.
function contextMarkup(){
  if(viewedEdition && seasonYear===null){
    const c=data.competitions.find(x=>x.id===viewedEdition.competitionId);
    return c ? yearNav("data-edition",c.editions.map(e=>[e.id,`${`${e.name||"Edição"}`.split(" — ").slice(e.season?-1:1).join(", ") || e.name}, encerrada`]),viewedEdition.editionId,"Edição") : "";
  }
  if(viewedEdition) return currentSeason() ? seasonContext(currentSeason(),viewedEdition.part) : "";
  return openSeasonData() ? seasonContext(openSeasonData(),data.openSeason.division) : "";
}
function contextDock(){
  return seasonYear===null ? `<button class="primary" data-go="competitionDetail">Voltar ao campeonato</button>` : `<button class="primary" data-season-year="${currentSeason().number}">Voltar à temporada ${currentSeason().number}</button>`;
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
  if(seasonFinished(s)) return `${s.tournaments[0].champion} é campeão da ${s.divisions[0].name}`;
  return tournamentStarted(s.tournaments[0]) ? headline(s.tournaments[0]) : headline(s.tournaments.find(tournamentStarted));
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
function cupRules(s){
  const n=s.cups.find(c=>c.kind==="national"), c=s.cups.find(x=>x.kind==="continental"), text=[];
  if(n) text.push(`${n.name}: os ${n.size} melhores da temporada anterior.`);
  if(c) text.push(`${c.name}: ${c.spots===1?"o campeão":`os ${c.spots} primeiros`} da ${s.divisions[0].name}${n?` e o campeão da ${n.name}`:""}.`);
  return escapeHtml(text.join(" "));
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
  if(!s){ go("competitions"); return; }
  if(seasonYear!==null && !s.history.some(h=>h.number===seasonYear)) seasonYear=null;
  const past=seasonYear!==null, done=seasonFinished(s), round=seasonRound(s);
  setHeader(s.name,"");
  if(!box.querySelector("#seasonContext")) box.innerHTML=`<div id="seasonContext" class="context"></div><div id="seasonBody"></div>`;
  showContext($("#seasonContext"),seasonContext(s,-1));
  const tab=(id,name)=>`<button class="tab ${seasonTab===id?"active":""}" data-season-tab="${id}" aria-pressed="${seasonTab===id}">${name}</button>`;
  $("#seasonBody").innerHTML=past ? `${pastYearMarkup(s)}<div class="dock">${contextDock()}</div>`
    : `<h2 class="headline">${escapeHtml(seasonHeadline(s))}</h2><div class="tabs">${tab("year","Resumo")}${tab("champions","Histórico")}${tab("teams","Times")}</div>${{year:seasonYearMarkup,champions:championsMarkup,teams:seasonTeamsMarkup}[seasonTab](s)}<div class="dock">${done
      ? `<button class="primary" data-season-action="end">Próxima temporada</button>`
      : `<button class="primary" data-season-action="round">${round===null?"Jogar a próxima fase das copas":`Jogar rodada ${round}`}</button>`}</div>`;
  $("#menuButton").hidden=past || done;
  $("#tournamentMenu").innerHTML=`<button data-season-action="simulate">Simular a temporada inteira</button>`;
}
// Uma competição dentro da tela Geral, com um atalho para abrir inteira.
function partMarkup(i,name,sub,inner){
  return `<section class="group part" data-part="${i}"><div class="group-head"><h3>${escapeHtml(name)}</h3><button class="link" data-season-part="${i}">Ver tudo</button></div>${sub?`<small>${escapeHtml(sub)}</small>`:""}${inner}</section>`;
}
const gamesList=(matches,limit=8)=>`<div class="games">${matches.slice(0,limit).map(gameRow).join("")}</div>${matches.length>limit?`<small>E mais ${plural(matches.length-limit,"jogo","jogos")} em "Ver tudo".</small>`:""}`;
function topTable(t){ return standings(leagueRows(t).slice(0,4),leagueTags(t).tag,{delta:!t.archived}); }
function championLine(t){ return `<div class="list-card">${teamCrest(championTeam(t),34)}<div class="grow"><strong>${escapeHtml(t.champion)}</strong><small>Campeão${t.runnerUp?`, vice: ${escapeHtml(t.runnerUp)}`:""}</small></div></div>`; }
function finalGame(t){ const last=t.knockout.at(-1); return last?.matches.length===1 ? gamesList(last.matches) : ""; }
// Os jogos da última rodada completa ou começada de uma competição: { name, matches }, ou null.
function lastResults(t){
  if(t.league){ const r=t.league.rounds.filter(x=>x.matches.some(m=>m.played)).at(-1); return r && {name:r.name,matches:r.matches.filter(m=>m.played)}; }
  const phase=t.knockout.filter(r=>r.matches.some(m=>m.played)).at(-1);
  if(phase) return {name:phaseLabel(phase.name),matches:phase.matches.filter(m=>m.played)};
  const played=t.groups.flatMap(g=>g.matches.filter(m=>m.played)), last=Math.max(0,...played.map(m=>roundNumber(m.stage)));
  return last ? {name:`Grupos, rodada ${last}`,matches:played.filter(m=>roundNumber(m.stage)===last)} : null;
}
function divisionPart(s,i){
  const t=s.tournaments[i], d=s.divisions[i], last=lastResults(t);
  if(t.status==="finished") return partMarkup(i,d.name,"",championLine(t)+topTable(t));
  if(!last) return partMarkup(i,d.name,`${t.teams.length} times. Primeira rodada:`,gamesList(t.league.rounds[0].matches,i?3:10));
  // Só a primeira divisão mostra todos os jogos: as outras abrem em "Ver tudo".
  return partMarkup(i,d.name,i?`${last.name} de ${t.league.rounds.length}`:`Resultados da ${last.name.toLowerCase()}`,(i?"":gamesList(last.matches,12))+topTable(t));
}
function cupPart(s,i){
  const t=s.tournaments[i], last=lastResults(t), name=s.cups[i-s.divisions.length].name;
  if(t.status==="finished") return partMarkup(i,name,"",championLine(t)+finalGame(t));
  const when=seasonRound(s)===null ? "" : ` na rodada ${cupNextRound(s,t)}`;
  if(!last) return partMarkup(i,name,`${t.teams.length} times. Começa${when||" agora"}.`,"");
  return partMarkup(i,name,`Resultados: ${last.name.toLowerCase()}.${when?` Volta${when}.`:""}`,gamesList(last.matches));
}
function seasonYearMarkup(s){
  const parts=`<div class="groups">${s.divisions.map((_,i)=>divisionPart(s,i)).join("")}${s.cups.map((_,k)=>cupPart(s,s.divisions.length+k)).join("")}</div>${s.cups.length?"":`<button class="secondary wide" data-season-cups>Adicionar copas</button>`}`;
  if(s.divisions.length<2 && !s.cups.length) return parts;
  if(!seasonStarted(s)) return `${parts}<p class="lead">${s.divisions.slice(1).filter(d=>d.up).map((d)=>`${plural(d.up,"time sobe","times sobem")} da ${escapeHtml(d.name)}`).join(", ")}${s.divisions.length>1?".":""} ${s.divisions.length>1?"A mesma quantidade cai da divisão de cima.":""} ${cupRules(s)}</p>`;
  if(!leagueTournaments(s).some(tournamentStarted)) return parts;
  const out=seasonOutcome(s);
  return `${parts}<h2>${seasonFinished(s)?"Como terminou":"Se acabasse hoje"}</h2>${berthsMarkup(s,out)}<div class="groups">${movesMarkup(s,out.moves,seasonFinished(s)?"end":"today")}</div>`;
}
// Uma temporada encerrada: campeões, primeiros colocados, finais e quem mudou de divisão.
function pastYearMarkup(s){
  const names=seasonParts(s,seasonYear), y=seasonChronicle(s).find(x=>x.number===seasonYear);
  const top=y.titles[0], champion=s.teams[top?.champion] || s.guests[top?.champion];
  return `<h2 class="headline">${escapeHtml(champion?`${champion.name} foi campeão da ${top.name}`:`Temporada ${seasonYear}`)}</h2><div class="groups">${names.map((name,i)=>{
    const x=seasonEdition(s,seasonYear,i);
    if(!x) return partMarkup(i,name,"","<small>Esta edição foi apagada de Campeonatos.</small>");
    const t=editionTournament(x.c,x.e);
    return partMarkup(i,name,"",championLine(t)+(t.league?topTable(t):finalGame(t)));
  }).join("")}</div><div class="groups">${movesMarkup(s,y.moves,"past")}</div>`;
}
function seasonTeamsMarkup(s){
  const i=clamp(seasonDivision,0,s.divisions.length-1), teams=s.divisions[i].ids.map(id=>s.teams[id]).sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));
  const chips=s.divisions.length>1?`<div class="chips">${s.divisions.map((d,k)=>`<button class="chip ${k===i?"active":""}" data-season-division="${k}" aria-pressed="${k===i}">${escapeHtml(d.name)}</button>`).join("")}</div>`:"";
  return `${chips}<div class="switches"><label><input type="checkbox" id="seasonAutoPower" ${s.fixedPower?"":"checked"} /> A força muda a cada temporada</label></div>
  <p class="lead">A força é a média do ataque e da defesa: subir um baixa o outro.</p>
  <div class="team-list">${teams.map(t=>`<div class="team-row style-row">${crestName(t)}<div class="style-fields"><label class="power-edit">Força <input type="number" min="1" max="100" inputmode="numeric" value="${t.power}" data-season-power="${escapeAttr(t.id)}" /></label>${styleInputs(t,"data-season-style")}</div></div>`).join("")}</div>
  <div class="danger-zone"><strong>Apagar esta liga</strong><small>Apaga a temporada atual, as divisões e a força dos times. As edições encerradas continuam em Campeonatos.</small><button class="danger" data-season-action="delete">Apagar liga</button></div>`;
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
  if(!s || !seasonFinished(s)){ go(s?"season":"competitions"); return; }
  setHeader(s.name,`Fim da temporada ${s.number}`);
  const out=seasonOutcome(s), top=out.moves.filter(m=>m.to===0)[0], down=out.moves.filter(m=>m.from===0).at(-1), name=m=>s.teams[m.id].name;
  const title=top&&down ? `${name(top)} sobe, ${name(down)} cai` : `${s.tournaments[0].champion} é campeão`;
  const changes=Object.values(s.teams).map(t=>({t,now:out.powers[t.id] ?? t.power})).filter(x=>x.now!==x.t.power).sort((a,b)=>(b.now-b.t.power)-(a.now-a.t.power) || b.now-a.now);
  const row=x=>`<div class="rank-row">${crestName(x.t)}<small>${x.t.power} para <b class="delta ${x.now>x.t.power?"up":"down"} move-to">${x.now}</b></small></div>`;
  const some=(title,list)=>list.length?`<section class="group"><h3>${title}</h3>${list.slice(0,5).map(row).join("")}</section>`:"";
  $("#seasonEnd").innerHTML=`<h2 class="headline">${escapeHtml(title)}</h2>
  <div class="list">${[...s.divisions,...s.cups].map((d,i)=>`<div class="list-card">${teamCrest(championTeam(s.tournaments[i]),34)}<div class="grow"><strong>${escapeHtml(s.tournaments[i].champion)}</strong><small>Campeão da ${escapeHtml(d.name)}</small></div></div>`).join("")}</div>
  ${berthsMarkup(s,out)}
  <div class="groups">${movesMarkup(s,out.moves)}${s.fixedPower?"":some("Mais ganharam força",changes.filter(x=>x.now>x.t.power))+some("Mais perderam força",changes.filter(x=>x.now<x.t.power).reverse())}</div>
  <p class="lead">Ainda dá para voltar e corrigir um resultado. Depois de começar a próxima, a temporada ${s.number} fica fechada.</p>
  <div class="dock"><button class="primary" data-season-action="start">Começar temporada ${s.number+1}</button></div>`;
}

// ---------- Criar ----------
function newSeasonDraft(preset){
  const {label,...ready}=structuredClone(SEASON_PRESETS[preset]||{});
  if(label) return {preset,number:"",fixedPower:false,...ready};
  return {preset:"",name:"Minha liga",number:"",fixedPower:false,divisions:[{name:"1ª divisão",source:"europeus",count:12,up:0},{name:"2ª divisão",source:"europaAlternativos",count:12,up:2}],
    national:{on:false,name:"Copa da liga"},continental:{on:false,name:"Copa continental",source:"globais",spots:4}};
}
const options=(list,value)=>list.map(([v,text])=>`<option value="${escapeAttr(v)}" ${String(v)===String(value)?"selected":""}>${escapeHtml(text)}</option>`).join("");
function cupsPanel(d,first){
  const {national:n,continental:c}=d, packsList=Object.entries(allPacks()).map(([k,p])=>[k,`${p.name} (${p.teams.length})`]);
  const text=(kind,field,value)=>`<input data-cup="${kind}" data-field="${field}" value="${escapeAttr(value)}" />`;
  return `<div class="panel"><div class="group-head"><h3>Copas</h3></div>
    <div class="switches"><label><input type="checkbox" data-cup="national" data-field="on" ${n.on?"checked":""} /> Copa nacional, em mata-mata</label></div>
    <div class="form-grid" ${n.on?"":"hidden"}><label class="full">Nome${text("national","name",n.name)}</label></div>
    <div class="switches"><label><input type="checkbox" data-cup="continental" data-field="on" ${c.on?"checked":""} /> Copa continental, com times de fora</label></div>
    <div class="form-grid" ${c.on?"":"hidden"}><label>Nome${text("continental","name",c.name)}</label><label>Vagas pela ${escapeHtml(first)}<select data-cup="continental" data-field="spots">${options([1,2,3,4,5,6,7,8].map(x=>[x,x]),c.spots)}</select></label>
    <label class="full">Adversários<select data-cup="continental" data-field="source">${options(packsList,c.source)}</select></label></div>
    <small class="muted">O campeão da copa nacional também ganha vaga na continental.</small></div>`;
}
// O modelo pronto que combina com a primeira divisão de uma liga já criada.
function presetOfLeague(s){
  const ids=new Set(s.divisions[0].ids);
  return Object.keys(SEASON_PRESETS).find(k=>seasonSourceTeams(SEASON_PRESETS[k].divisions[0].source).filter(t=>ids.has(t.id)).length>ids.size/2) || "";
}
function renderSeasonCups(){
  const s=currentSeason(); if(!s || s.cups.length){ go(s?"season":"competitions"); return; }
  seasonDraft ||= (d=>d.preset?d:{...d,national:{...d.national,on:true},continental:{...d.continental,on:true}})(newSeasonDraft(presetOfLeague(s)));
  setHeader(s.name,"Adicionar copas");
  $("#seasonCups").innerHTML=`${cupsPanel(seasonDraft,s.divisions[0].name)}<p class="lead">As copas começam já na temporada ${s.number}. ${s.history.length?"Os classificados saem da última temporada.":"Como ainda não há temporada anterior, entram os times mais fortes."}</p><button class="big-action" data-season-action="addCups">Adicionar</button>`;
}
function renderSeasonCreate(){
  seasonDraft ||= newSeasonDraft("brasil");
  const d=seasonDraft;
  const comps=leagueCompetitions(), packsList=Object.entries(allPacks()).map(([k,p])=>[k,`${p.name} (${p.teams.length})`]);
  const source=v=>`<optgroup label="Lista de times">${options(packsList,v)}</optgroup>${comps.length?`<optgroup label="Continuar um campeonato seu">${options(comps.map(c=>[`comp:${c.id}`,`${c.name} (${plural(c.editions.length,"edição","edições")})`]),v)}</optgroup>`:""}`;
  $("#seasonCreate").innerHTML=`<div class="chips">${[...Object.entries(SEASON_PRESETS).map(([k,p])=>[k,p.label]),["","Montar a minha"]].map(([k,label])=>`<button class="chip ${d.preset===k?"active":""}" data-season-preset="${k}" aria-pressed="${d.preset===k}">${label}</button>`).join("")}</div>
  <div class="panel"><div class="form-grid"><label>Nome da liga<input data-draft="name" value="${escapeAttr(d.name)}" /></label><label>Primeira temporada<input data-draft="number" type="number" min="1" inputmode="numeric" value="${escapeAttr(d.number)}" placeholder="1 ou 2027" /></label></div>
  <div class="switches"><label><input type="checkbox" data-draft="fixedPower" ${d.fixedPower?"":"checked"} /> A força muda a cada temporada</label></div></div>
  ${d.divisions.map((x,i)=>`<div class="panel"><div class="group-head"><h3>${escapeHtml(x.name||`Divisão ${i+1}`)}</h3>${d.divisions.length>1&&i===d.divisions.length-1?`<button class="link" data-season-remove>Tirar</button>`:""}</div>
    <div class="form-grid"><label>Nome<input data-draft-row="${i}" data-field="name" value="${escapeAttr(x.name)}" /></label><label>Quantidade de times<select data-draft-row="${i}" data-field="count">${options(Array.from({length:21},(_,k)=>[k+4,k+4]),x.count)}</select></label>
    <label class="full">Times<select data-draft-row="${i}" data-field="source">${source(x.source)}</select></label>${i?`<label class="full">Sobem para a ${escapeHtml(d.divisions[i-1].name)}, e o mesmo número cai de lá<select data-draft-row="${i}" data-field="up">${options([1,2,3,4,5,6].map(n=>[n,n]),x.up)}</select></label>`:""}</div></div>`).join("")}
  ${d.divisions.length<4?`<button class="secondary wide" data-season-add>Adicionar divisão</button>`:""}
  ${cupsPanel(d,d.divisions[0].name)}
  <p class="lead">Cada divisão joga em turno e returno e guarda as edições em Campeonatos. Para usar times seus, crie um pacote em Times.</p>
  <button class="big-action" data-season-action="create">Criar temporadas</button>`;
}

const SEASON_ACTIONS={
  round(s){ playSeasonRound(s); save(); go("season"); },
  simulate(s){
    if(!confirm(`Simular todos os jogos que faltam na temporada ${s.number}, em todas as competições?`)) return;
    simulateSeason(s); save(); go("season"); toast("Tudo foi jogado até o fim.");
  },
  end(){ go("seasonEnd"); },
  start(s){
    if(!advanceSeason(s)) return;
    resetTournamentView();
    seasonTab="year"; seasonYear=null; save(); go("season");
  },
  delete(s){
    if(!confirm(`Apagar a liga "${s.name}"? As edições encerradas continuam em Campeonatos.`)) return;
    data.seasons=data.seasons.filter(x=>x!==s);
    if(data.openSeason?.id===s.id){ data.openSeason=null; resetTournamentView(); }
    currentSeasonId=null; seasonYear=null; save(); go("competitions");
  },
  addCups(s){
    const out=addCups(s,seasonDraft);
    if(out.error){ alert(out.error); return; }
    seasonDraft=null; save(); go("season");
  },
  create(){
    const d=seasonDraft, first=d.divisions[0].source, linked=first.startsWith("comp:") && data.competitions.find(c=>`comp:${c.id}`===first);
    const out=createSeasons({...d,number:d.number || (linked?linked.editions.length+1:1)});
    if(out.error){ alert(out.error); return; }
    seasonDraft=null; save(); openSeason(out.season.id);
  }
};
const shownPart=()=>viewedEdition?.part ?? data.openSeason?.division ?? -1;
function switchEdition(id){ viewedEdition={...viewedEdition,editionId:id}; selectedRound=null; selectedPhase=null; renderTournament(); }
// Simular ou editar um jogo na tela Geral: a partida é da competição em que ela aparece.
document.addEventListener("click",e=>{
  const part=e.target.closest("#season [data-part]");
  if(part && seasonYear===null && e.target.closest("[data-sim],[data-edit-match]")) data.openSeason={id:currentSeasonId,division:Number(part.dataset.part)};
},true);
document.addEventListener("click",e=>{
  const hit=s=>e.target.closest(s);
  if(hit("[data-season-new]")){ seasonDraft=null; go("seasonCreate"); return; }
  const preset=hit("[data-season-preset]"); if(preset){ seasonDraft=newSeasonDraft(preset.dataset.seasonPreset); const x=$("#seasonCreate .chips").scrollLeft; renderSeasonCreate(); $("#seasonCreate .chips").scrollLeft=x; return; }
  if(hit("[data-season-add]")){ const n=seasonDraft.divisions.length; seasonDraft.divisions.push({...seasonDraft.divisions[n-1],name:`${n+1}ª divisão`,up:seasonDraft.divisions[n-1].up||2}); renderSeasonCreate(); return; }
  if(hit("[data-season-remove]")){ seasonDraft.divisions.pop(); renderSeasonCreate(); return; }
  if(hit("[data-season-cups]")){ seasonDraft=null; go("seasonCups"); return; }
  const card=hit("[data-season]"); if(card){ openSeason(card.dataset.season); return; }
  const part=hit("[data-season-part]"); if(part){ openSeasonPart(Number(part.dataset.seasonPart),{keepTab:document.body.dataset.screen==="tournament"}); return; }
  const year=hit("button[data-season-year]"); if(year){ openSeasonYear(Number(year.dataset.seasonYear),document.body.dataset.screen==="tournament"?shownPart():-1); return; }
  const other=hit("button[data-edition]"); if(other){ switchEdition(other.dataset.edition); return; }
  const edition=hit("[data-open-edition]"); if(edition){ const c=data.competitions.find(x=>x.id===currentCompetitionId); openEdition(c,c.editions.find(x=>x.id===edition.dataset.openEdition)); return; }
  const tab=hit("[data-season-tab]"); if(tab){ seasonTab=tab.dataset.seasonTab; renderSeason(); return; }
  const division=hit("[data-season-division]"); if(division){ seasonDivision=Number(division.dataset.seasonDivision); renderSeason(); return; }
  if(hit("[data-open-single]")){ data.openSeason=null; resetTournamentView(); save(); go("tournament"); return; }
  const action=hit("[data-season-action]"); if(action) SEASON_ACTIONS[action.dataset.seasonAction](currentSeason());
});
document.addEventListener("change",e=>{
  const el=e.target;
  if(el.matches("[data-season-year-select]")){ openSeasonYear(Number(el.value),document.body.dataset.screen==="tournament"?shownPart():-1); return; }
  if(el.matches("[data-edition-select]")){ switchEdition(el.value); return; }
  if(el.matches("[data-season-power]")){ const s=currentSeason(), id=el.dataset.seasonPower; setSeasonPower(s,id,el.value); showSeasonTeam(el,s.teams[id]); save(); return; }
  if(el.matches("[data-season-style]")){ const s=currentSeason(), id=el.dataset.seasonStyle; setSeasonStyle(s,id,el.dataset.side,el.value); showSeasonTeam(el,s.teams[id]); save(); return; }
  if(el.id==="seasonAutoPower"){ currentSeason().fixedPower=!el.checked; save(); return; }
  if(el.dataset.draft){ seasonDraft[el.dataset.draft]=el.type==="checkbox" ? !el.checked : el.value; return; }
  if(el.dataset.cup){
    const field=el.dataset.field;
    seasonDraft[el.dataset.cup][field]=field==="on" ? el.checked : field==="spots" ? Number(el.value) : el.value;
    if(field==="on") (document.body.dataset.screen==="seasonCups" ? renderSeasonCups : renderSeasonCreate)();
    return;
  }
  // Não redesenha: o toque que tira o foco do campo pode ser no botão de criar, e ele sumiria antes do clique.
  if(el.dataset.draftRow) seasonDraft.divisions[el.dataset.draftRow][el.dataset.field]=["count","up"].includes(el.dataset.field)?Number(el.value):el.value;
});
