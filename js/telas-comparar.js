// Confronto entre dois times e gráfico de posições de uma divisão.

// ---------- Confronto ----------
const DUEL_LIMIT=10;
let duel={a:"",b:"",all:false};
function openDuel(a,b){ duel={a,b,all:false}; go("duel"); }
// Os dados de um time pelo nome: da liga aberta, dos times criados ou das listas.
function knownTeam(name){
  const id=teamId(name), leagues=[...data.seasons].sort((a,b)=>(b.id===currentSeasonId)-(a.id===currentSeasonId));
  for(const s of leagues) for(const t of [s.teams[id],s.guests[id]]) if(t?.name===name) return t;
  const pack=Object.values(allPacks()).flatMap(p=>p.teams).find(t=>t[0]===name);
  return data.customTeams.find(t=>t.name===name) || (pack ? {name:pack[0],power:pack[1],short:pack[2],crest:pack[3]} : {name});
}
// Como um mata-mata terminou, no jogo que decidiu.
function decisionText(g){
  const m=g.match; if(!m?.winner) return g.sum ? "Placar somado de ida e volta" : "";
  const score=(x,y)=>`${Math.max(x,y)} a ${Math.min(x,y)}`, extra=(m.meta||"").includes("A.P.") ? " na prorrogação" : (m.meta||"").includes("gol fora") ? " pelo gol fora" : "";
  if(m.pens) return `${m.winner.name} venceu nos pênaltis por ${score(m.pens.a,m.pens.b)}`;
  if(g.leg || g.sum) return `${m.winner.name} passou por ${score(m.homeGoals,m.awayGoals)} na soma${extra.replace(" na prorrogação",", com prorrogação").replace(" pelo gol fora",", pelo gol fora")}`;
  return extra ? `${m.winner.name} venceu${extra}` : "";
}
function duelGame(g){
  const winner=g.homeGoals===g.awayGoals?null:g.homeGoals>g.awayGoals?g.home:g.away, note=decisionText(g);
  return `<div class="highlight-game"><small>${escapeHtml(`${g.competition} ${g.year}, ${stageText(g.stage,g.leg).toLowerCase()}`)}</small>${gameRow({home:g.home,away:g.away,homeGoals:g.homeGoals,awayGoals:g.awayGoals,stage:g.stage,played:true,archived:true,allowDraw:true,winner})}${note?`<small class="game-note">${escapeHtml(note)}</small>`:""}</div>`;
}
function renderDuel(){
  const {a,b}=duel, box=$("#duel"); if(!a){ go("home"); return; }
  const rivals=rivalsOf(a), met=Object.keys(rivals).sort((x,y)=>x.localeCompare(y));
  const names=[...new Set([...data.competitions.flatMap(c=>c.editions.flatMap(e=>e.teams||[])),...openTournaments().flatMap(t=>t.teams.map(x=>x.name)),a,b])].filter(Boolean).sort((x,y)=>x.localeCompare(y));
  const never=names.filter(x=>x!==a && !rivals[x]), list=(xs,value)=>options(xs.map(x=>[x,x]),value);
  const side=(name,key,label,inner)=>`<div>${teamCrest(knownTeam(name),76)}<select data-duel="${key}" aria-label="${label}">${inner}</select></div>`;
  const h=headToHead(a,b), row=(name,text)=>`<div class="rank-row"><span>${escapeHtml(name)}</span><small>${escapeHtml(text)}</small></div>`;
  const figure=(cls,n,one,many,sub)=>`<div class="${cls}"><strong>${n}</strong><span>${n===1?one:many}${sub?`<br>${escapeHtml(sub)}`:""}</span></div>`;
  const total=h.wins[0]+h.draws+h.wins[1], bar=(cls,n)=>n?`<i class="${cls}" style="flex-grow:${n}"></i>`:"";
  const games=duel.all?h.games:h.games.slice(0,DUEL_LIMIT), finals=h.finals[0]+h.finals[1];
  box.innerHTML=`<div class="duel-teams">${side(a,"a","Primeiro time",list(names,a))}<span class="muted">contra</span>${side(b,"b","Segundo time",`${met.length?`<optgroup label="Já se enfrentaram">${list(met,b)}</optgroup>`:""}${never.length?`<optgroup label="Nunca se enfrentaram">${list(never,b)}</optgroup>`:""}`)}</div>
  ${!h.games.length?`<div class="empty-card"><strong>Nenhum jogo entre os dois</strong><small>Os jogos aparecem aqui quando eles se enfrentarem em um campeonato.</small></div>`
  :`${total?`<div class="figures duel-figures">${figure("one",h.wins[0],"vitória","vitórias",a)}${figure("tie",h.draws,"empate","empates")}${figure("two",h.wins[1],"vitória","vitórias",b)}</div><div class="duel-bar" aria-hidden="true">${bar("one",h.wins[0])}${bar("tie",h.draws)}${bar("two",h.wins[1])}</div>`:""}
  <div class="groups"><section class="group"><h3>${plural(h.count,"jogo","jogos")}</h3>${row("Gols",`${a} ${h.goals[0]}, ${b} ${h.goals[1]}`)}${row("Finais entre os dois",finals?`${a} ganhou ${h.finals[0]}, ${b} ganhou ${h.finals[1]}`:"Nenhuma")}${h.parts.map(([name,n])=>row(name,plural(n,"jogo","jogos"))).join("")}</section>
  <section class="group"><h3>Todos os jogos</h3>${games.map(duelGame).join("")}${games.length<h.games.length?`<button class="secondary wide" data-duel-all>Ver todos os jogos</button>`:""}</section></div>
  <p class="lead">Conta os jogos dos seus campeonatos. Jogo decidido nos pênaltis conta como empate.${h.sums?" Edições antigas guardaram só a soma de ida e volta: ela entra nos gols, mas não nas vitórias e empates.":""}</p>`}`;
}
document.addEventListener("change",e=>{
  const key=e.target.dataset?.duel; if(!key) return;
  const old=duel[key], other=key==="a"?"b":"a", value=e.target.value;
  duel={...duel,all:false,[key]:value,...(duel[other]===value?{[other]:old}:{})};
  renderDuel(); $(`[data-duel="${key}"]`).focus({preventScroll:true});
});

// ---------- Gráfico de posições ----------
const CHART={width:358,height:300,left:24,right:32,top:10,bottom:20};
const CHART_TEAMS=3;
let chartPick=null;   // {key, ids: [time ou null em cada cor], last: [ordem dos toques]}. null: os três primeiros
let chartRound=null;  // rodada em consulta no gráfico
const chartKey=t=>`${t.cfg.competitionId}:${t.editionId||t.id}`;
function chartIds(t){ return chartPick?.key===chartKey(t) ? chartPick.ids : firstChartIds(t); }
// Os três primeiros; o time da pessoa entra no lugar do terceiro.
function firstChartIds(t){
  const ids=t.league.table.slice(0,CHART_TEAMS).map(x=>x.id), mine=myTeamOf(t);
  return mine && !ids.includes(mine) && t.league.table.some(x=>x.id===mine) ? [...ids.slice(0,CHART_TEAMS-1),mine] : ids;
}
// O jogo do time naquela rodada: "2 a 1 contra MIL".
function roundGame(t,id,round){
  const m=t.league.rounds[round]?.matches.find(m=>m.home.id===id || m.away.id===id); if(!m?.played) return "";
  if(m.late) return "jogo adiado";
  const home=m.home.id===id;
  return escapeHtml(`${home?m.homeGoals:m.awayGoals} a ${home?m.awayGoals:m.homeGoals} contra ${teamShort(home?m.away:m.home)}`);
}
function chartKeys(t,positions,round){
  const teams=new Map(t.teams.map(x=>[x.id,x]));
  const at=round??positions[t.teams[0].id].length-1;
  return `<small>${round===null?"Depois da":"Na"} rodada ${at+1}</small>${chartIds(t).map((id,i)=>id?`<i class="line-${i}"></i><span>${positions[id][at]}º ${escapeHtml(teams.get(id).name)}</span><em>${roundGame(t,id,at)}</em>`:"").join("")}`;
}
function chartMarkup(t){
  if(!t.league?.rounds.length || t.league.table.length<2) return "";
  const positions=positionsByRound(t), table=t.league.table, n=table.length, done=positions[table[0].id]?.length||0;
  if(!done) return "";
  const c=CHART, total=t.league.rounds.length, right=c.width-c.right, ids=chartIds(t), teams=new Map(t.teams.map(x=>[x.id,x]));
  const x=i=>c.left+(total>1?i*(right-c.left)/(total-1):0), y=p=>c.top+(p-1)*(c.height-c.top-c.bottom)/(n-1);
  const path=id=>positions[id].map((p,i)=>`${i?"L":"M"}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join("");
  const ticks=(last,step)=>[1,...Array.from({length:Math.ceil(last/step)},(_,k)=>(k+1)*step).filter(v=>v<=last-step/2),last];
  const {divisionTier:tier,promotedCount,relegatedCount,leagueQualifiers:playoff}=t.cfg, up=playoff ? 0 : tier==="top" ? 0 : Number(promotedCount)||0, down=tier==="bottom" ? 0 : Number(relegatedCount)||0;
  const cuts=[playoff||up,down&&n-down].filter(Boolean), notes=[playoff&&`até o ${playoff}º vai ao mata-mata`,up&&(up===1?"o 1º sobe":`do 1º ao ${up}º sobem`),down&&(down===1?`o ${n}º cai`:`do ${n-down+1}º ao ${n}º caem`)].filter(Boolean);
  const ends=ids.map((id,i)=>id?`<circle class="line-${i}" cx="${x(done-1).toFixed(1)}" cy="${y(positions[id].at(-1)).toFixed(1)}" r="4"/>`:"").join("");
  const label=ids.filter(Boolean).map(id=>`${teams.get(id).name} em ${positions[id].at(-1)}º`).join(", ");
  chartRound=null;
  return `<section class="group position-chart"><h3>Posição rodada a rodada</h3><div class="chart-keys">${chartKeys(t,positions,null)}</div>
  <div class="chart-plot" data-chart data-rounds="${done}" data-total="${total}"><svg viewBox="0 0 ${c.width} ${c.height}" role="img" aria-label="Posição depois de ${plural(done,"rodada","rodadas")}: ${escapeAttr(label)}">
  ${ticks(n,5).map(v=>`<line class="grid" x1="${c.left}" x2="${right}" y1="${y(v)}" y2="${y(v)}"/><text x="${c.left-6}" y="${y(v)+4}" text-anchor="end">${v}º</text>`).join("")}${ticks(total,total>24?10:5).map(v=>`<text x="${x(v-1)}" y="${c.height-3}" text-anchor="middle">${v}</text>`).join("")}
  ${table.filter(r=>!ids.includes(r.id)).map(r=>`<path class="rest" d="${path(r.id)}"/>`).join("")}${cuts.map(v=>`<line class="cut" x1="${c.left}" x2="${right}" y1="${y(v+.5)}" y2="${y(v+.5)}"/>`).join("")}<line class="cross" y1="${c.top}" y2="${c.height-c.bottom}" visibility="hidden"/>
  ${ids.map((id,i)=>id?`<path class="line-${i}" d="${path(id)}"/>`:"").reverse().join("")}${ends}</svg>
  ${ids.map(id=>id?`<span class="chart-end" style="left:${((x(done-1)+18)/c.width*100).toFixed(2)}%;top:${(y(positions[id].at(-1))/c.height*100).toFixed(2)}%">${teamCrest(teams.get(id),18)}</span>`:"").join("")}</div>
  <small>${notes.length?`Tracejado: ${notes.join(", e ")}. `:""}Toque nos escudos para escolher até ${CHART_TEAMS} times, e deslize no gráfico para ver cada rodada.</small>
  <div class="chart-pick">${table.map(r=>`<button data-chart-team="${escapeAttr(r.id)}" aria-pressed="${ids.includes(r.id)}" aria-label="${escapeAttr(r.name)}"${ids.includes(r.id)?` class="line-${ids.indexOf(r.id)}"`:""}>${teamCrest(teams.get(r.id),26)}</button>`).join("")}</div></section>`;
}
// Cada time escolhido fica com a cor dele. Com as três cores em uso, sai o que foi escolhido há mais tempo.
function toggleChartTeam(t,id){
  const ids=[...chartIds(t)], last=chartPick?.key===chartKey(t) ? [...chartPick.last] : ids.filter(Boolean).reverse(), at=ids.indexOf(id);
  while(ids.length<CHART_TEAMS) ids.push(null);
  if(at>=0){ if(ids.filter(Boolean).length>1){ ids[at]=null; last.splice(last.indexOf(id),1); } }
  else{ let free=ids.indexOf(null); if(free<0) free=ids.indexOf(last.shift()); ids[free]=id; last.push(id); }
  chartPick={key:chartKey(t),ids,last};
}
function showChartRound(plot,clientX){
  const t=shownTournament(), box=plot.getBoundingClientRect(), c=CHART, total=Number(plot.dataset.total), right=c.width-c.right;
  const at=((clientX-box.left)/box.width*c.width-c.left)/(right-c.left), round=clamp(Math.round(at*(total-1)),0,Number(plot.dataset.rounds)-1);
  if(round===chartRound) return;
  chartRound=round;
  const cross=plot.querySelector(".cross"), x=c.left+(total>1?round*(right-c.left)/(total-1):0);
  cross.setAttribute("x1",x); cross.setAttribute("x2",x); cross.setAttribute("visibility","visible");
  plot.parentElement.querySelector(".chart-keys").innerHTML=chartKeys(t,positionsByRound(t),round);
}
["pointerdown","pointermove"].forEach(name=>document.addEventListener(name,e=>{ const plot=e.target.closest?.("[data-chart]"); if(plot) showChartRound(plot,e.clientX); }));

document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open-duel]"); if(open){ openDuel(open.dataset.openDuel,open.dataset.against); return; }
  if(e.target.closest("[data-duel-all]")){ duel.all=true; renderDuel(); return; }
  const team=e.target.closest("[data-chart-team]"); if(team){ const id=team.dataset.chartTeam; toggleChartTeam(shownTournament(),id); renderTournament(); $$("[data-chart-team]").find(x=>x.dataset.chartTeam===id)?.focus({preventScroll:true}); }
});
