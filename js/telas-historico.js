// Campeões de cada temporada e página de cada time.

let teamPageName="", teamPageBack="home", teamPageAll=false;

// Nome que abre a página do time. Dentro de botões e formulários, use teamNameWithCrest.
function teamLink(t,size=22){ return `<span class="team" data-team="${escapeAttr(t.name)}" tabindex="0" role="link">${teamCrest(t,size)}<span class="team-name">${escapeHtml(t.name)}</span></span>`; }
function openTeam(name){
  const from=document.body.dataset.screen;
  // Um time aberto pela taça que veio da página de outro time volta para onde o primeiro voltaria.
  if(from!=="teamPage" && from!=="duel" && !(from==="trophy" && trophyBack==="teamPage")) teamPageBack=from;
  teamPageName=name; teamPageAll=false;
  go("teamPage");
}

// ---------- Campeões ----------
const TITLES_LIMIT=10;
let titlesTable=0, titlesAll=false;
function titlesMarkup(s){
  const tables=titleTables(s), t=tables[titlesTable] || tables[0];
  if(!tables.some(x=>x.rows.length)) return `<div class="empty-card"><strong>Nenhum título ainda</strong><small>Os campeões entram aqui quando as competições terminam.</small></div>`;
  const chips=tables.length>1?`<select data-titles aria-label="Competição">${options(tables.map((x,i)=>[i,x.name]),tables.indexOf(t))}</select>`:"";
  // Com três ou mais competições as colunas não cabem no celular: fica só o total.
  const split=t.parts.length===2, known=new Map([...Object.values(s.guests),...Object.values(s.teams)].map(x=>[x.name,x]));
  const rows=titlesAll?t.rows:t.rows.slice(0,TITLES_LIMIT);
  const table=t.rows.length?`<table class="standings titles"><thead><tr><th scope="col"><span class="sr">Posição</span></th><th scope="col">Time</th>${split?t.parts.map(p=>`<th scope="col" class="part-name">${escapeHtml(p)}</th>`).join(""):""}<th scope="col">${split?"Total":"Títulos"}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.place}</td><th scope="row">${teamLink(known.get(r.name)||namedTeam(r.name))}</th>${split?r.counts.map(n=>`<td>${n}</td>`).join(""):""}<td class="pts">${r.total}</td></tr>`).join("")}</tbody></table>`
    : `<small class="muted">Ninguém ganhou ainda.</small>`;
  return `<section class="group tall titles-box">${chips}${table}${rows.length<t.rows.length?`<button class="secondary wide" data-titles-all>Ver os ${t.rows.length} times</button>`:""}</section>${campaignsMarkup(s,tables.indexOf(t))}<button class="secondary wide" data-open-trophies>Galeria de troféus</button>`;
}
// Quem mais terminou a primeira fase em 1º, só nas divisões em que o mata-mata decide o título.
function campaignsMarkup(s,part){
  const rows=bestCampaignTable(s,part); if(!rows.length) return "";
  return `<section class="group"><h3>Melhores campanhas</h3>${rows.slice(0,TITLES_LIMIT).map(r=>`<div class="rank-row"><span class="grow">${teamLink(knownTeam(r.name))}<small>${escapeHtml(r.years.join(", "))}</small></span><strong>${r.years.length}</strong></div>`).join("")}<p class="lead">Quem terminou a primeira fase em 1º lugar. Não conta como título.</p></section>`;
}
function championsMarkup(s){
  const years=seasonChronicle(s), who=id=>s.teams[id] || s.guests[id];
  if(!years.length) return `<div class="empty-card"><strong>Nenhuma temporada encerrada</strong><small>Os campeões aparecem aqui quando todas as competições do ano terminarem.</small></div>`;
  const names=list=>list.map(m=>escapeHtml(who(m.id)?.name||"")).filter(Boolean).join(", ");
  return `<div class="groups">${years.map(y=>`<section class="group year"><div class="group-head"><h3>Temporada ${y.number}</h3><button class="link" data-season-year="${y.number}">Ver tudo</button></div>${y.titles.map(t=>{
    const x=who(t.champion), vice=who(t.runnerUp), best=who(t.best);
    return x?`<div class="year-line"><small>${escapeHtml(t.name)}</small><div>${teamLink(x,24)}${vice?`<small class="vice">vice: ${escapeHtml(vice.name)}</small>`:""}${best?`<small class="vice">melhor campanha: ${escapeHtml(best.name)}</small>`:""}</div></div>`:"";
  }).join("")}${s.divisions.slice(0,-1).map((d,i)=>{
    const up=y.moves.filter(m=>m.to===i && m.from>i), down=y.moves.filter(m=>m.from===i && m.to>i);
    return up.length+down.length?`<div class="year-line"><small>Entre a ${i+1}ª e a ${i+2}ª</small><div>${up.length?`<small class="moved"><b class="delta up">Subiram:</b> ${names(up)}</small>`:""}${down.length?`<small class="moved"><b class="delta down">Caíram:</b> ${names(down)}</small>`:""}</div></div>`:"";
  }).join("")}</section>`).join("")}</div>`;
}

// ---------- Recordes da liga ----------
const RECORD_TITLES={points:"Maior pontuação",attack:"Melhor ataque",defense:"Melhor defesa",wins:"Mais vitórias",unbeaten:"Maior invencibilidade",winning:"Mais vitórias seguidas",titles:"Mais títulos seguidos",rout:"Maior goleada",goals:"Jogo com mais gols"};
const RECORD_UNITS={points:["ponto","pontos"],attack:["gol","gols"],defense:["gol sofrido","gols sofridos"],wins:["vitória","vitórias"],unbeaten:["jogo","jogos"],winning:["vitória","vitórias"],titles:["título","títulos"]};
let recordsPart=0, openRecord="";
function recordGame(id,r,first){
  const g=r.game;
  return `<div class="highlight-game"><small>${escapeHtml(`${first?`${RECORD_TITLES[id]}: `:""}${r.when}, ${stageText(g.stage,g.leg).toLowerCase()}`)}</small>${gameRow({...g,played:true,archived:true,allowDraw:true,winner:g.homeGoals===g.awayGoals?null:g.homeGoals>g.awayGoals?g.home:g.away})}</div>`;
}
function recordRow(id,r,first){
  const value=id==="defense" && !r.value ? "Nenhum gol" : plural(r.value,...RECORD_UNITS[id]), sub=`${r.when}${r.games?`, ${plural(r.games,"jogo","jogos")}`:""}${r.open?", ainda vale":""}`;
  return `<div class="highlight"><div>${first?`<small>${RECORD_TITLES[id]}</small>`:""}${teamLink(r.team,20)}</div><b>${value}<small>${escapeHtml(sub)}</small></b></div>`;
}
function recordsMarkup(s){
  const names=[...s.divisions,...s.cups].map(d=>d.name), part=recordsPart<names.length?recordsPart:0, records=competitionRecords(s,part);
  const chips=names.length>1?`<select data-records aria-label="Competição">${options(names.map((n,i)=>[i,n]),part)}</select>`:"";
  if(!records.length) return `${chips}<div class="empty-card"><strong>Nenhum recorde ainda</strong><small>Eles aparecem com os primeiros jogos.</small></div>`;
  const row=({id,rows,tied})=>{
    const open=openRecord===id, game=!!rows[0].game;
    const list=(open?rows:rows.slice(0,1)).map((r,i)=>(game?recordGame:recordRow)(id,r,!i)).join("");
    const more=rows.length>1?`<button class="link record-more" data-record="${id}" aria-expanded="${open}">${open?"Fechar":`Ver os ${rows.length} primeiros${tied?`, ${tied+1} empatados no topo`:""}`}</button>`:"";
    return `<div class="record">${list}${more}</div>`;
  };
  const block=(title,ids)=>{ const own=records.filter(r=>ids.includes(r.id)); return own.length?`<section class="group"><h3>${title}</h3>${own.map(row).join("")}</section>`:""; };
  const league=part<s.divisions.length;
  return `${chips}<div class="groups">${block("Em uma temporada",["points","attack","defense","wins"])}${block("Sequências",["unbeaten","winning","titles"])}${block("Jogos",["rout","goals"])}</div>
  <p class="lead">${league?"Pontos, ataque, defesa e vitórias contam a fase de pontos corridos, depois que ela termina. ":""}As sequências contam só os jogos desta competição e continuam de uma temporada para a outra.</p>`;
}
// ---------- Aba História da liga ----------
const HISTORY_VIEWS=[["titles","Títulos"],["years","Temporadas"],["records","Recordes"],["stats","Estatísticas"]];
function leagueHistoryMarkup(s){
  return `<div class="chips fit">${HISTORY_VIEWS.map(([id,name])=>`<button class="chip ${id===historyView?"active":""}" data-history-view="${id}" aria-pressed="${id===historyView}">${name}</button>`).join("")}</div>${{titles:titlesMarkup,years:championsMarkup,records:recordsMarkup,stats:statsMarkup}[historyView](s)}`;
}
// Os números de sempre de cada competição, com as edições dela.
function statsMarkup(s){
  const list=[...s.divisions,...s.cups], part=statsPart<list.length?statsPart:0, c=data.competitions.find(x=>x.id===list[part].competitionId);
  const pick=`<div class="form-grid">${list.length>1?`<label>Competição<select data-stats-part>${options(list.map((d,i)=>[i,d.name]),part)}</select></label>`:""}<label>Ver<select data-stats-view>${options(HISTORY_TABS,historyTab)}</select></label></div>`;
  return `${pick}${c&&c.editions.length?historyMarkup(c,historyTab):`<div class="empty-card"><strong>Nenhuma edição encerrada</strong><small>As estatísticas aparecem quando a primeira temporada terminar.</small></div>`}`;
}

// ---------- Aba História de um campeonato ----------
const HISTORY_TABS=[["overview","Resumo"],["rankings","Rankings"],["teams","Times"],["records","Recordes"],["editions","Edições"],["settings","Ajustes"]];
function historyMarkup(c,only=""){
  const tab=only || historyTab;
  const chips=only ? "" : `<div class="chips">${HISTORY_TABS.map(([id,name])=>`<button class="chip ${id===tab?"active":""}" data-history-tab="${id}" aria-pressed="${id===tab}">${name}</button>`).join("")}</div>`;
  if(tab==="settings") return `${chips}<div class="history">${historySettings(c)}</div>`;
  if(tab==="editions") return `${chips}<div class="list">${historyEditions(c)}</div>`;
  return `${chips}<div class="history">${{overview:historyOverview,rankings:historyRankings,teams:historyTeams,records:historyRecords}[tab](statsFor(c))}</div>`;
}
const hasFinals=s=>s.matches.some(m=>isFinalStage(m.stage)), hasLeague=s=>s.editions.some(e=>e.format==="Pontos corridos" || e.leagueTable);
const statGrid=cards=>`<div class="stat-grid">${cards.filter(Boolean).join("")}</div>`;
function historyOverview(s){
  const stat=(name,value)=>`<div class="stat"><small>${name}</small><strong>${escapeHtml(value)}</strong></div>`;
  return `<div class="hero-stats">${stat("Edições",s.editions.length)}${stat("Jogos salvos",s.matches.length)}${stat("Times",s.teams.length)}${stat("Maior campeão",s.topChampion)}</div>`+statGrid([featureTeam("Maior campeão",s.topChampion),featureTeam("Vice-campeão",rankEntries(s.vices)[0]?.[0]||"—"),feature("Maior goleada",matchText(s.biggestWin)),hasFinals(s)&&feature("Final com mais gols",matchText(s.finalGoals)),rankCard("Maiores campeões",s.titles,"título","títulos"),hasFinals(s)&&rankCard("Mais finais",s.finals,"final","finais")]);
}
function historyRankings(s){
  const cup=hasFinals(s), league=hasLeague(s);
  return statGrid([rankCard("Maiores campeões",s.titles,"título","títulos"),rankCard("Maiores vices",s.vices,"vice","vices"),cup&&rankCard("Mais finais",s.finals,"final","finais"),rankCard("Mais participações",s.parts,"participação","participações"),cup&&rankCard("Títulos nos pênaltis",s.pensTitles,"título","títulos"),league&&rankCard("Mais pontos em ligas",s.leaguePoints,"ponto","pontos"),league&&rankCard("Mais vitórias em ligas",s.leagueWins,"vitória","vitórias")]);
}
function historyTeams(s){
  const rows=Object.values(s.teamStats).sort((a,b)=>b.titles-a.titles||b.points-a.points||b.gd-a.gd||b.gf-a.gf);
  return `<div class="list">${rows.map(t=>`<div class="list-card"><div><strong>${teamLink(namedTeam(t.team))}</strong><small>${plural(t.titles,"título","títulos")}, ${plural(t.vices,"vice","vices")}, ${plural(t.parts,"participação","participações")}</small><small>${plural(t.played,"jogo","jogos")}: ${plural(t.w,"vitória","vitórias")}, ${plural(t.d,"empate","empates")}, ${plural(t.l,"derrota","derrotas")}. ${plural(t.gf,"gol feito","gols feitos")}, ${t.ga} sofridos</small></div><span class="pill">${plural(t.points,"ponto","pontos")}</span></div>`).join("") || `<small class="muted">Sem dados ainda.</small>`}</div>`;
}
function historyRecords(s){
  const league=hasLeague(s);
  return statGrid([feature("Maior goleada",matchText(s.biggestWin)),hasFinals(s)&&feature("Final com mais gols",matchText(s.finalGoals)),feature("Campeões invictos",[...new Set(s.undefeated)].slice(0,5).join(", ")||"—"),league&&rankCard("Melhor ataque em ligas",s.leagueGF,"gol","gols"),league&&rankCard("Menos gols sofridos em ligas",s.leagueDefense,"gol sofrido","gols sofridos",true)]);
}
function historyEditions(c){
  const labels=new Map(editionLabels(c));
  return [...c.editions].reverse().map(e=>`<div class="list-card edition">${teamCrest(namedTeam(e.champion),34)}<div><strong>${escapeHtml(labels.get(e.id))}</strong><small>${escapeHtml(e.format||"")}${e.champion?`, campeão: ${escapeHtml(e.champion)}`:""}</small><small>${plural((e.teams||[]).length,"time","times")}, ${plural((e.games||e.matches||[]).length,"jogo","jogos")}</small></div><div class="competition-actions"><button class="pill" data-open-edition="${escapeAttr(e.id)}" data-of="${escapeAttr(c.id)}">Abrir</button><button class="mini-danger" data-delete-edition="${escapeAttr(e.id)}" data-of="${escapeAttr(c.id)}">Apagar</button></div></div>`).join("") || `<small class="muted">Nenhuma edição encerrada.</small>`;
}
function historySettings(c){
  const league=leagueOf(c), zone=(title,text,attribute,button)=>`<div class="danger-zone"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(text)}</small><button class="danger" ${attribute}>${button}</button></div>`;
  return `<div class="panel"><label>Nome<input id="editCompetitionName" value="${escapeAttr(c.name)}" /></label><button class="primary" data-rename-competition="${escapeAttr(c.id)}">Salvar nome</button></div>
  ${league ? zone(`Apagar as edições de ${c.name}`,`A competição continua em ${league.name}, sem as edições encerradas.`,`data-delete-competition="${escapeAttr(c.id)}"`,"Apagar edições")
    +zone(`Apagar ${league.name}`,"Apaga o campeonato inteiro, com todas as divisões, copas, edições e estatísticas.",`data-delete-season="${escapeAttr(league.id)}"`,"Apagar campeonato")
    : zone(`Apagar ${c.name}`,"Remove o campeonato, com todas as edições e estatísticas.",`data-delete-competition="${escapeAttr(c.id)}"`,"Apagar campeonato")}`;
}

// ---------- Página do time ----------
function campaignResult(c){
  if(c.champion) return c.position?"1º":"Campeão";
  if(c.position) return `${c.position}º`;
  return c.runnerUp ? "Vice" : phaseLabel(c.stage||"Jogou");
}
function campaignTable(rows,withPower){
  return `<table class="standings campaigns"><thead><tr><th scope="col">Ano</th><th scope="col">Competição</th><th scope="col">Resultado</th>${withPower?`<th scope="col">Força</th>`:""}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.champion?"is-champion":""}"><td>${escapeHtml(r.year)}</td><th scope="row"><span class="team-name">${escapeHtml(r.competition)}</span></th><td><span class="pos">${escapeHtml(r.result)}</span></td>${withPower?`<td>${r.power??""}</td>`:""}</tr>`).join("")}</tbody></table>`;
}
function renderTeamPage(){
  const name=teamPageName, h=teamHistory(name), id=teamId(name);
  // Se o time está em mais de uma liga, vale a que está aberta.
  const leagues=data.seasons.filter(s=>s.teams[id]?.name===name || s.guests[id]?.name===name).sort((a,b)=>(b.id===currentSeasonId)-(a.id===currentSeasonId));
  const known=knownTeam(name), rival=h.rival?.name || rankEntries(rivalsOf(name))[0]?.[0];
  const titles=h.campaigns.filter(c=>c.champion);
  const sections=leagues.map(s=>{
    const powers=powerByYear(s,id), order=x=>x.season.division;
    const rows=h.campaigns.filter(c=>c.season?.id===s.id).sort((a,b)=>b.season.number-a.season.number || order(a)-order(b)).map(c=>({year:c.season.number,competition:c.competition,champion:c.champion,result:campaignResult(c),power:powers[c.season.number]}));
    const now=s.tournaments.map((t,i)=>({t,i})).filter(({t})=>t.status!=="finished" && t.teams.some(x=>x.id===id)).map(({t})=>{
      const alive=!t.knockout.length || t.knockout.at(-1).matches.some(m=>(m.home.id===id||m.away.id===id) && (!m.played || m.winner?.id===id)) || t.knockout.at(-1).byes?.some(x=>x.id===id);
      const inPlayoff=t.league && t.knockout.some(r=>r.matches.some(m=>m.home.id===id||m.away.id===id)), inAccess=t.access?.at(-1);
      const waiting=inAccess && (inAccess.byes?.some(x=>x.id===id) || inAccess.matches.some(m=>(m.home.id===id||m.away.id===id) && !m.played));
      const place=waiting ? "Disputa de acesso" : t.access && t.champion===null && playedFinal(t)?.winner.id===id ? "Campeão" : inPlayoff ? alive && !t.access ? "Na disputa" : `${t.league.table.findIndex(x=>x.id===id)+1}º` : t.league && tournamentStarted(t) ? `${t.league.table.findIndex(x=>x.id===id)+1}º` : t.league ? "A jogar" : !tournamentStarted(t) ? "A jogar" : alive ? "Na disputa" : "Eliminado";
      return {year:s.number,competition:t.cfg.championshipName,result:place,power:powers[s.number]};
    });
    return {title:s.name,rows:[...now,...rows]};
  });
  const rest=h.campaigns.filter(c=>!c.season || !leagues.some(s=>s.id===c.season.id)).reverse().map(c=>({year:c.season?c.season.number:c.label.replace(/^Temporada /,""),competition:c.competition,champion:c.champion,result:campaignResult(c)}));
  if(rest.length) sections.push({title:leagues.length?"Outros campeonatos":"Campanhas",rows:rest,plain:true});
  const byCompetition={};
  titles.forEach(c=>{ (byCompetition[c.competition] ||= []).push(c.season?c.season.number:c.label.replace(/^Temporada /,"")); });
  const best={};
  h.campaigns.filter(c=>c.best).forEach(c=>{ (best[c.competition] ||= []).push(c.season?c.season.number:c.label); });
  const bestIn=Object.entries(best);
  const LIMIT=10, long=sections.some(x=>x.rows.length>LIMIT);
  const mark=(label,text)=>text?`<div class="rank-row"><span>${label}</span><small>${escapeHtml(text)}</small></div>`:"";
  const game=x=>x && `${x.own} a ${x.other} ${x.own>x.other?"em cima de":"para"} ${x.rival}`;
  const played=h.w+h.d+h.l;
  setHeader(name,known.power?`Força ${known.power}`:"");
  $("#teamPage").innerHTML=`<div class="team-hero">${teamCrest(known,76)}<h2 class="headline">${escapeHtml(titles.length?`${plural(titles.length,"título conquistado","títulos conquistados")}`:h.campaigns.length?"Ainda em busca do primeiro título":"Nenhuma campanha encerrada")}</h2></div>
  ${titles.length?teamTrophies(byCompetition):""}
  <div class="figures"><div><strong>${h.w}</strong><span>${h.w===1?"vitória":"vitórias"}</span></div><div><strong>${h.d}</strong><span>${h.d===1?"empate":"empates"}</span></div><div><strong>${h.l}</strong><span>${h.l===1?"derrota":"derrotas"}</span></div></div>
  ${leagues.map(s=>clubMoneyMarkup(s,id)).join("")}
  ${rival?`<button class="secondary wide" data-open-duel="${escapeAttr(name)}" data-against="${escapeAttr(rival)}">Comparar com outro time</button>`:""}
  ${leagues.map((s,i)=>ladderMarkup(s,name,i,leagues.length>1)).join("")}
  <div class="groups">${sections.filter(x=>x.rows.length).map(x=>`<section class="group tall"><h3>${escapeHtml(x.title)}</h3>${campaignTable(teamPageAll?x.rows:x.rows.slice(0,LIMIT),!x.plain)}</section>`).join("")}
  ${played?`<section class="group"><h3>Marcas</h3>${bestIn.map(([where,years])=>mark("Melhor campanha",`${where}: ${years.join(", ")}`)).join("")}${mark("Maior vitória",game(h.bestWin))}${mark("Maior derrota",game(h.worstLoss))}${mark("Quem mais enfrentou",h.rival&&`${h.rival.name}, ${plural(h.rival.times,"vez","vezes")}`)}${mark("Gols",`${h.gf} feitos, ${h.ga} sofridos`)}</section>`:""}</div>
  ${long&&!teamPageAll?`<button class="secondary wide" data-team-all>Ver todas as campanhas</button>`:""}
  <p class="lead">Conta todas as edições salvas. Em confrontos de ida e volta, a vitória é de quem avançou.</p>`;
}

document.addEventListener("click",e=>{
  const history=e.target.closest("[data-history-tab]"); if(history){ historyTab=history.dataset.historyTab; const x=history.parentElement.scrollLeft; renderTournament(); $("#tournamentBody .chips").scrollLeft=x; return; }
  const record=e.target.closest("[data-record]"); if(record){ openRecord=openRecord===record.dataset.record?"":record.dataset.record; renderSeason(); return; }
  if(e.target.closest("[data-titles-all]")){ titlesAll=true; renderSeason(); return; }
  if(e.target.closest("[data-team-all]")){ teamPageAll=true; renderTeamPage(); return; }
  const el=e.target.closest("[data-team]");
  if(el && !e.target.closest("button,a,label,input")) openTeam(el.dataset.team);
});
document.addEventListener("keydown",e=>{ if(e.key==="Enter" && e.target.matches?.('[role="link"]')) openTeam(e.target.closest("[data-team]").dataset.team); });
document.addEventListener("change",e=>{
  if(e.target.matches("[data-titles]")){ titlesTable=Number(e.target.value); titlesAll=false; renderSeason(); }
  if(e.target.matches("[data-records]")){ recordsPart=Number(e.target.value); openRecord=""; renderSeason(); }
});
