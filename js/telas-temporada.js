// Telas das temporadas: criar, acompanhar o ano e virar para o próximo.

let currentSeasonId=null;   // liga aberta na tela
let seasonTab="year";       // "year", "champions" ou "teams"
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
function openSeason(id){ currentSeasonId=id; seasonTab="year"; seasonDivision=0; go("season"); }
function openSeasonTournament(i){
  data.openSeason={id:currentSeasonId,division:i};
  resetTournamentView(); save(); go("tournament");
}

// ---------- A temporada ----------
function seasonHeadline(s){
  if(!seasonStarted(s)) return `A temporada ${s.number} vai começar`;
  if(seasonFinished(s)) return `${s.tournaments[0].champion} é campeão da ${s.divisions[0].name}`;
  return tournamentStarted(s.tournaments[0]) ? headline(s.tournaments[0]) : headline(s.tournaments.find(tournamentStarted));
}
function divisionStatus(t){
  if(t.status==="finished") return `Encerrada, campeão: ${t.champion}`;
  if(!tournamentStarted(t)) return `${t.teams.length} times, ${t.league?`${t.league.rounds.length} rodadas`:t.groups.length?"grupos e mata-mata":"mata-mata"}`;
  if(!t.league) return t.currentStage==="groups" ? `Grupos, ${statusLine(t).toLowerCase()}` : t.knockout.at(-1).matches.length===1 ? `Final: ${t.knockout.at(-1).matches[0].home.name} e ${t.knockout.at(-1).matches[0].away.name}` : `${statusLine(t)}, ${plural(t.knockout.at(-1).matches.filter(m=>!m.played).length,"jogo","jogos")} a fazer`;
  return `Rodada ${currentLeagueRoundIndex(t)+1} de ${t.league.rounds.length}, líder: ${t.league.table[0].name}`;
}
function moveRow(s,m){
  const up=m.to<m.from;
  return `<div class="rank-row">${crestName(s.teams[m.id])}<small>${escapeHtml(s.divisions[m.from].name)} para <b class="delta ${up?"up":"down"} move-to">${escapeHtml(s.divisions[m.to].name)}</b></small></div>`;
}
function movesMarkup(s,moves,today=false){
  return s.divisions.slice(0,-1).map((d,i)=>{
    const block=(title,list)=>list.length?`<section class="group"><h3>${title}</h3>${list.map(m=>moveRow(s,m)).join("")}</section>`:"";
    return block(`${today?"Subiriam":"Sobem"} para a ${escapeHtml(d.name)}`,moves.filter(m=>m.to===i && m.from===i+1))
      +block(`${today?"Cairiam":"Caem"} para a ${escapeHtml(s.divisions[i+1].name)}`,moves.filter(m=>m.from===i && m.to===i+1));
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
  setHeader(s.name,`Temporada ${s.number}`);
  const tab=(id,name)=>`<button class="tab ${seasonTab===id?"active":""}" data-season-tab="${id}" aria-pressed="${seasonTab===id}">${name}</button>`;
  const done=seasonFinished(s);
  box.innerHTML=`<h2 class="headline">${escapeHtml(seasonHeadline(s))}</h2><div class="tabs">${tab("year","Temporada")}${tab("champions","Campeões")}${tab("teams","Times")}</div>${{year:seasonYearMarkup,champions:championsMarkup,teams:seasonTeamsMarkup}[seasonTab](s)}<div class="dock">${done
    ? `<button class="primary" data-season-action="end">Próxima temporada</button>`
    : `<button class="primary" data-season-action="simulate">Simular o que falta</button><button class="secondary" data-season-action="next">Próxima temporada</button>`}</div>`;
}
function seasonYearMarkup(s){
  const list=`<div class="list">${[...s.divisions,...s.cups].map((d,i)=>{
    const t=s.tournaments[i], face=t.status==="finished" ? championTeam(t) : t.league && tournamentStarted(t) ? t.league.table[0] : null;
    return `<button class="list-card" data-season-open="${i}">${face?teamCrest(face,34):""}<div class="grow"><strong>${escapeHtml(d.name)}</strong><small>${escapeHtml(divisionStatus(t))}</small></div><span class="pill">${t.status==="finished"?"Ver":"Jogar"}</span></button>`;
  }).join("")}</div>${s.cups.length?"":`<button class="secondary wide" data-season-cups>Adicionar copas</button>`}`;
  if(s.divisions.length<2 && !s.cups.length) return list;
  if(!seasonStarted(s)) return `${list}<p class="lead">${s.divisions.slice(1).filter(d=>d.up).map((d)=>`${plural(d.up,"time sobe","times sobem")} da ${escapeHtml(d.name)}`).join(", ")}${s.divisions.length>1?".":""} ${s.divisions.length>1?"A mesma quantidade cai da divisão de cima.":""} ${cupRules(s)}</p>`;
  if(!leagueTournaments(s).some(tournamentStarted)) return list;
  const out=seasonOutcome(s);
  return `${list}<h2>${seasonFinished(s)?"Como terminou":"Se acabasse hoje"}</h2>${berthsMarkup(s,out)}<div class="groups">${movesMarkup(s,out.moves,!seasonFinished(s))}</div>`;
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
  simulate(s){ simulateSeason(s); save(); go("season"); toast("Tudo foi jogado até o fim."); },
  next(s){
    if(!confirm("Ainda há jogos para fazer nesta temporada. Simular tudo o que falta e ver o resultado?")) return;
    simulateSeason(s); save(); go("seasonEnd");
  },
  end(){ go("seasonEnd"); },
  start(s){
    if(!advanceSeason(s)) return;
    if(data.openSeason?.id===s.id) resetTournamentView();
    seasonTab="year"; save(); go("season");
  },
  delete(s){
    if(!confirm(`Apagar a liga "${s.name}"? As edições encerradas continuam em Campeonatos.`)) return;
    data.seasons=data.seasons.filter(x=>x!==s);
    if(data.openSeason?.id===s.id){ data.openSeason=null; resetTournamentView(); }
    currentSeasonId=null; save(); go("competitions");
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
document.addEventListener("click",e=>{
  const hit=s=>e.target.closest(s);
  if(hit("[data-season-new]")){ seasonDraft=null; go("seasonCreate"); return; }
  const preset=hit("[data-season-preset]"); if(preset){ seasonDraft=newSeasonDraft(preset.dataset.seasonPreset); const x=$("#seasonCreate .chips").scrollLeft; renderSeasonCreate(); $("#seasonCreate .chips").scrollLeft=x; return; }
  if(hit("[data-season-add]")){ const n=seasonDraft.divisions.length; seasonDraft.divisions.push({...seasonDraft.divisions[n-1],name:`${n+1}ª divisão`,up:seasonDraft.divisions[n-1].up||2}); renderSeasonCreate(); return; }
  if(hit("[data-season-remove]")){ seasonDraft.divisions.pop(); renderSeasonCreate(); return; }
  if(hit("[data-season-cups]")){ seasonDraft=null; go("seasonCups"); return; }
  const card=hit("[data-season]"); if(card){ openSeason(card.dataset.season); return; }
  const open=hit("[data-season-open]"); if(open){ openSeasonTournament(Number(open.dataset.seasonOpen)); return; }
  const tab=hit("[data-season-tab]"); if(tab){ seasonTab=tab.dataset.seasonTab; renderSeason(); return; }
  const division=hit("[data-season-division]"); if(division){ seasonDivision=Number(division.dataset.seasonDivision); renderSeason(); return; }
  if(hit("[data-open-single]")){ data.openSeason=null; resetTournamentView(); save(); go("tournament"); return; }
  const action=hit("[data-season-action]"); if(action) SEASON_ACTIONS[action.dataset.seasonAction](currentSeason());
});
document.addEventListener("change",e=>{
  const el=e.target;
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
