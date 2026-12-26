// Campeões de cada temporada e página de cada time.

let teamPageName="", teamPageBack="home", teamPageAll=false;

// Nome que abre a página do time. Dentro de botões e formulários, use teamNameWithCrest.
function teamLink(t,size=22){ return `<span class="team" data-team="${escapeAttr(t.name)}" tabindex="0" role="link">${teamCrest(t,size)}<span class="team-name">${escapeHtml(t.name)}</span></span>`; }
function openTeam(name){
  const from=document.body.dataset.screen;
  if(from!=="teamPage") teamPageBack=from;
  teamPageName=name; teamPageAll=false;
  go("teamPage");
}

// ---------- Campeões ----------
function championsMarkup(s){
  const years=seasonChronicle(s), who=id=>s.teams[id] || s.guests[id];
  if(!years.length) return `<div class="empty-card"><strong>Nenhuma temporada encerrada</strong><small>Os campeões aparecem aqui quando todas as competições do ano terminarem.</small></div>`;
  const titles={};
  years.forEach(y=>y.titles.forEach(t=>{ const x=who(t.champion); if(x) titles[x.name]=(titles[x.name]||0)+1; }));
  const names=list=>list.map(m=>escapeHtml(who(m.id)?.name||"")).filter(Boolean).join(", ");
  return `${years.length>1?rankCard("Mais títulos, somando tudo",titles,"título","títulos"):""}<div class="groups">${years.map(y=>`<section class="group year"><div class="group-head"><h3>Temporada ${y.number}</h3><button class="link" data-season-year="${y.number}">Ver tudo</button></div>${y.titles.map(t=>{
    const x=who(t.champion), vice=who(t.runnerUp);
    return x?`<div class="list-card"><div class="grow">${teamLink(x,30)}<small>${escapeHtml(t.name)}${vice?`, vice: ${escapeHtml(vice.name)}`:""}</small></div></div>`:"";
  }).join("")}${s.divisions.slice(0,-1).map((d,i)=>{
    const up=y.moves.filter(m=>m.to===i && m.from>i), down=y.moves.filter(m=>m.from===i && m.to>i);
    return up.length+down.length?`<p>${up.length?`<b class="delta up">Subiram para a ${escapeHtml(d.name)}:</b> ${names(up)}. `:""}${down.length?`<b class="delta down">Caíram:</b> ${names(down)}.`:""}</p>`:"";
  }).join("")}</section>`).join("")}</div>`;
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
  const member=leagues[0] && (leagues[0].teams[id] || leagues[0].guests[id]);
  const known=member || data.customTeams.find(t=>t.name===name) || Object.values(allPacks()).flatMap(p=>p.teams).filter(t=>t[0]===name).map(([n,power,short,crest])=>({name:n,power,short,crest}))[0] || {name};
  const titles=h.campaigns.filter(c=>c.champion);
  const sections=leagues.map(s=>{
    const powers=powerByYear(s,id), order=x=>x.season.division;
    const rows=h.campaigns.filter(c=>c.season?.id===s.id).sort((a,b)=>b.season.number-a.season.number || order(a)-order(b)).map(c=>({year:c.season.number,competition:c.competition,champion:c.champion,result:campaignResult(c),power:powers[c.season.number]}));
    const now=s.tournaments.map((t,i)=>({t,i})).filter(({t})=>t.status!=="finished" && t.teams.some(x=>x.id===id)).map(({t})=>{
      const alive=!t.knockout.length || t.knockout.at(-1).matches.some(m=>(m.home.id===id||m.away.id===id) && (!m.played || m.winner?.id===id)) || t.knockout.at(-1).byes?.some(x=>x.id===id);
      const place=t.league && tournamentStarted(t) ? `${t.league.table.findIndex(x=>x.id===id)+1}º` : t.league ? "A jogar" : !tournamentStarted(t) ? "A jogar" : alive ? "Na disputa" : "Eliminado";
      return {year:s.number,competition:t.cfg.championshipName,result:place,power:powers[s.number]};
    });
    return {title:s.name,rows:[...now,...rows]};
  });
  const rest=h.campaigns.filter(c=>!c.season || !leagues.some(s=>s.id===c.season.id)).reverse().map(c=>({year:c.season?c.season.number:c.label.replace(/^Temporada /,""),competition:c.competition,champion:c.champion,result:campaignResult(c)}));
  if(rest.length) sections.push({title:leagues.length?"Outros campeonatos":"Campanhas",rows:rest,plain:true});
  const byCompetition={};
  titles.forEach(c=>{ (byCompetition[c.competition] ||= []).push(c.season?c.season.number:c.label.replace(/^Temporada /,"")); });
  const LIMIT=10, long=sections.some(x=>x.rows.length>LIMIT);
  const mark=(label,text)=>text?`<div class="rank-row"><span>${label}</span><small>${escapeHtml(text)}</small></div>`:"";
  const game=x=>x && `${x.own} a ${x.other} ${x.own>x.other?"em cima de":"para"} ${x.rival}`;
  const played=h.w+h.d+h.l;
  setHeader(name,known.power?`Força ${known.power}`:"");
  $("#teamPage").innerHTML=`<div class="team-hero">${teamCrest(known,76)}<h2 class="headline">${escapeHtml(titles.length?`${plural(titles.length,"título conquistado","títulos conquistados")}`:h.campaigns.length?"Ainda em busca do primeiro título":"Nenhuma campanha encerrada")}</h2></div>
  <div class="figures"><div><strong>${h.w}</strong><span>${h.w===1?"vitória":"vitórias"}</span></div><div><strong>${h.d}</strong><span>${h.d===1?"empate":"empates"}</span></div><div><strong>${h.l}</strong><span>${h.l===1?"derrota":"derrotas"}</span></div></div>
  <div class="groups">${titles.length?`<section class="group"><h3>Títulos</h3>${Object.entries(byCompetition).sort((a,b)=>b[1].length-a[1].length).map(([c,years])=>`<div class="rank-row"><span class="grow"><span class="team-name">${escapeHtml(c)}</span><small>${escapeHtml(years.join(", "))}</small></span><strong>${years.length}</strong></div>`).join("")}</section>`:""}
  ${sections.filter(x=>x.rows.length).map(x=>`<section class="group tall"><h3>${escapeHtml(x.title)}</h3>${campaignTable(teamPageAll?x.rows:x.rows.slice(0,LIMIT),!x.plain)}</section>`).join("")}
  ${played?`<section class="group"><h3>Marcas</h3>${mark("Maior vitória",game(h.bestWin))}${mark("Maior derrota",game(h.worstLoss))}${mark("Quem mais enfrentou",h.rival&&`${h.rival.name}, ${plural(h.rival.times,"vez","vezes")}`)}${mark("Gols",`${h.gf} feitos, ${h.ga} sofridos`)}</section>`:""}</div>
  ${long&&!teamPageAll?`<button class="secondary wide" data-team-all>Ver todas as campanhas</button>`:""}
  <p class="lead">Conta as edições salvas em Campeonatos. Em confrontos de ida e volta, a vitória é de quem avançou.</p>`;
}

document.addEventListener("click",e=>{
  if(e.target.closest("[data-team-all]")){ teamPageAll=true; renderTeamPage(); return; }
  const el=e.target.closest("[data-team]");
  if(el && !e.target.closest("button,a,label,input")) openTeam(el.dataset.team);
});
document.addEventListener("keydown",e=>{ if(e.key==="Enter" && e.target.matches?.('[role="link"]')) openTeam(e.target.closest("[data-team]").dataset.team); });
