// Reabre edições encerradas: transforma o que ficou salvo no histórico em um torneio só para consulta. Sem tela aqui.

// Os dados do time vêm da liga da edição ou dos times criados; o histórico guarda só o nome.
function editionTeams(e,s){
  const known=new Map([...data.customTeams,...Object.values(s?.guests||{}),...Object.values(s?.teams||{})].map(t=>[t.name,t]));
  const names=[...(e.teams||[]),...(e.leagueTable||[]).map(r=>r.team),...editionMatches(e).flatMap(m=>[m.home,m.away]),e.champion,e.runnerUp];
  return [...new Set(names.filter(Boolean))].map(name=>({short:known.get(name)?.short||"",crest:known.get(name)?.crest||"",id:teamId(name),name}));
}
// O resultado tem a mesma forma de um torneio encerrado, com archived: true. Não é salvo em lugar nenhum.
function editionTournament(c,e){
  const s=e.season && data.seasons.find(x=>x.id===e.season.id), teams=editionTeams(e,s), byName=new Map(teams.map(t=>[t.name,t]));
  const label=e.season ? `Temporada ${e.season.number}` : `${e.name||""}`.split(" — ").at(-1), up=(e.promoted||[]).length, down=(e.relegated||[]).length;
  const cfg={name:e.name||c.name,championshipName:c.name,divisionName:e.divisionName||"",seasonName:label,saveMode:"history",competitionId:c.id,season:e.season,legs:e.legs||"single",
    divisionTier:up?(down?"middle":"bottom"):"top",promotedCount:up,relegatedCount:down,...(e.leagueQualifiers?{leagueQualifiers:e.leagueQualifiers}:{}),tiePreset:e.tiePreset||"brasileirao"};
  const t={archived:true,editionId:e.id,cfg,teams,status:"finished",champion:e.champion||"",runnerUp:e.runnerUp||"",groups:[],knockout:[],league:null,currentStage:""};
  const matches=editionMatches(e).filter(m=>byName.has(m.home) && byName.has(m.away)).map(m=>{
    const home=byName.get(m.home), away=byName.get(m.away), stage=`${m.stage||"Jogos"}`;
    const out={id:uid(),archived:true,home,away,stage,allowDraw:/Rodada \d/.test(stage),played:true,homeGoals:Number(m.homeGoals)||0,awayGoals:Number(m.awayGoals)||0,winner:byName.get(m.winner)||null,loser:byName.get(m.loser)||null,meta:m.meta||"",pens:m.pens||null};
    if(m.late) out.late={to:m.late[0],why:m.late[1]};
    if(m.legs) out.legs=m.legs.map(([hg,ag],k)=>({home:k?away:home,away:k?home:away,homeGoals:hg,awayGoals:ag}));
    return out;
  });
  const stages=list=>[...list.reduce((map,m)=>map.set(m.stage,[...(map.get(m.stage)||[]),m]),new Map())].map(([name,games])=>({name,matches:games}));
  const inGroup=m=>/^Grupo .+ - Rodada \d+$/.test(m.stage), inLeague=m=>/^Rodada \d+$/.test(m.stage);
  t.knockout=stages(matches.filter(m=>!inGroup(m) && !inLeague(m) && !isAccessStage(m.stage)));
  t.knockout.forEach((r,i)=>{
    const next=t.knockout[i+1]; if(r.name!=="Rodada preliminar" || !next) return;
    const played=new Set(r.matches.flatMap(m=>[m.home.id,m.away.id]));
    r.byes=next.matches.flatMap(m=>[m.home,m.away]).filter(x=>!played.has(x.id));
  });
  if(Array.isArray(e.penalties)) t.penalties=e.penalties.filter(p=>byName.has(p?.team)).map(p=>({...p,id:byName.get(p.team).id,points:Number(p.points)||0}));
  t.promoted=(e.promoted||[]).map(n=>byName.get(n)?.id).filter(Boolean);
  const access=stages(matches.filter(m=>isAccessStage(m.stage)));
  if(access.length) t.access=access.map((r,i)=>{
    // Quem esperou uma fase aparece na seguinte, ou subiu direto se não houve outra.
    const direct=new Set([(e.leagueTable||[])[0]?.team,e.champion]), played=new Set(r.matches.flatMap(m=>[m.home.id,m.away.id]));
    const next=access[i+1]?.matches.flatMap(m=>[m.home,m.away]) || teams.filter(x=>t.promoted.includes(x.id) && !direct.has(x.name));
    const earlier=new Set(access.slice(0,i).flatMap(x=>x.matches.map(m=>m.loser?.id))), byes=next.filter(x=>!played.has(x.id) && !earlier.has(x.id));
    return {...r,...(byes.length?{byes}:{})};
  });
  editionGroups(t,e,matches.filter(inGroup));
  const rounds=stages(matches.filter(inLeague));
  if(e.leagueTable?.length || rounds.length) t.league=editionLeague(t,e,rounds);
  return t;
}
const ROW_NUMBERS=["pts","w","d","l","gf","ga","gd"];
function editionLeague(t,e,rounds){
  // O sorteio de desempate daquele ano. Quem não o guardou usa a tabela final, para o gráfico não mudar a cada vez que abre.
  const drawn=(e.teams||[]).map((name,i)=>[name,e.draw?.[i]]), draw=new Map(e.draw ? drawn : (e.leagueTable||[]).map((r,i)=>[r.team,i]));
  const league={teams:t.teams.map(x=>({...blankStats(x),sortSeed:draw.get(x.name)??0})),table:[],rounds};
  if(e.leagueTable?.length) league.table=e.leagueTable.map(r=>({...t.teams.find(x=>x.name===r.team),...Object.fromEntries(ROW_NUMBERS.map(k=>[k,Number(r[k])||0]))}));
  else{ rounds.flatMap(r=>r.matches).forEach(m=>applyStats(league.teams,m)); league.table=sortedRows(league.teams,t.cfg); }
  league.table.forEach(x=>{ const lost=(t.penalties||[]).filter(p=>p.id===x.id).reduce((n,p)=>n+p.points,0); if(lost) x.lost=lost; });
  return league;
}
function sortedRows(rows,cfg){ rows.forEach(x=>{ x.gd=x.gf-x.ga; x.sortSeed=0; }); return [...rows].sort((a,b)=>compareRows(a,b,cfg)); }
// As edições até a 0.15.0 não guardavam a ordem dos grupos: ela é refeita pelos jogos.
// Quem avançou fica na frente de quem empatou em pontos com ele e não avançou.
function editionGroups(t,e,matches){
  const advanced=new Set(t.knockout.slice(0,1).flatMap(r=>[...r.matches.flatMap(m=>[m.home.id,m.away.id]),...(r.byes||[]).map(x=>x.id)]));
  const names=[...new Set(matches.map(m=>m.stage.replace(/^Grupo (.+) - Rodada \d+$/,"$1")))];
  t.groups=names.map((name,i)=>{
    const own=matches.filter(m=>m.stage.startsWith(`Grupo ${name} - `)), teams=[...new Map(own.flatMap(m=>[m.home,m.away]).map(x=>[x.id,blankStats(x)])).values()];
    own.forEach(m=>applyStats(teams,m));
    const order=e.groupOrder?.[i], place=x=>order.indexOf(x.name), table=sortedRows(teams,t.cfg);
    if(order && teams.every(x=>place(x)>=0)) table.sort((a,b)=>place(a)-place(b));
    else table.sort((a,b)=>b.pts-a.pts || advanced.has(b.id)-advanced.has(a.id));
    return {name,teams,table,matches:own,byes:[]};
  });
  t.advanced=advanced;
}

// Edição de uma parte da temporada (divisão ou copa, pela posição): { c, e } ou null se foi apagada.
function seasonEdition(s,number,part){
  for(const c of data.competitions) for(const e of c.editions) if(e.season?.id===s.id && e.season.number===number && e.season.division===part) return {c,e};
  return null;
}
// As partes de uma temporada, da primeira divisão até a última copa: [nomes]. Um ano antigo pode ter tido menos copas.
function seasonParts(s,number){
  const h=number===s.number ? null : s.history.find(x=>x.number===number);
  return h ? [...h.divisions,...(h.cups||[])].map(x=>x.name) : [...s.divisions,...s.cups].map(x=>x.name);
}

// ---------- Jogar outra edição ----------
const RULES=["format","teamCount","legs","finalRule","upset","realism","extraTime","penalties","awayGoals","leagueTurns","groupTurns","groupCount","groupSize","qualifiersPerGroup","bestExtraQualifiers","groupRelegatedCount","bracketShuffle","groupShuffle","tiePreset","divisionTier","promotedCount","relegatedCount","divisionName"];
function rulesOf(cfg){ return Object.fromEntries(RULES.filter(k=>cfg[k]!==undefined && cfg[k]!=="").map(k=>[k,cfg[k]])); }
// Edições antigas não guardavam as regras: elas saem da forma dos jogos.
function editionRules(c,e){
  if(e.rules) return e.rules;
  const t=editionTournament(c,e), {divisionTier,promotedCount,relegatedCount,divisionName,legs,tiePreset}=t.cfg;
  const twice=(matches,n)=>matches>n*(n-1)/2 ? "double" : "single";
  const rules={teamCount:t.teams.length,legs,tiePreset,divisionTier,promotedCount,relegatedCount,divisionName};
  if(t.groups.length){
    const inside=t.groups.map(g=>g.table.filter(x=>t.advanced.has(x.id)).length), per=Math.max(1,Math.min(...inside)), g=t.groups[0];
    return {...rules,format:"groups",groupCount:t.groups.length,groupSize:Math.max(...t.groups.map(x=>x.teams.length)),groupTurns:twice(g.matches.length,g.teams.length),qualifiersPerGroup:per,bestExtraQualifiers:Math.max(0,t.advanced.size-per*t.groups.length)};
  }
  if(t.league) return {...rules,format:"league",leagueTurns:twice(t.league.rounds.flatMap(r=>r.matches).length,t.teams.length)};
  return {...rules,format:"playoffs"};
}
function editionLabel(e){ return `${e.name||""}`.split(" — ").at(-1); }
// [[id, nome]], na ordem. Nomes repetidos viram "Edição 1", "Edição 2".
function editionLabels(c){
  const names=c.editions.map(editionLabel);
  return c.editions.map((e,i)=>[e.id,names[i] && names.filter(x=>x===names[i]).length===1 ? names[i] : `Edição ${i+1}`]);
}
function nextEditionName(c){
  const names=editionLabels(c).map(x=>x[1]), next=names.at(-1)?.replace(/\d+$/,n=>Number(n)+1);
  return next && next!==names.at(-1) && !names.includes(next) && !c.editions.some(e=>editionLabel(e)===next) ? next : `Edição ${c.editions.length+1}`;
}
// Edições antigas guardaram só a soma dos dois jogos de um confronto de ida e volta.
function onlyAggregate(t,m){ return !!t.archived && t.cfg.legs==="two" && !m.legs && !m.allowDraw && !isFinalStage(m.stage) && !isAccessStage(m.stage); }
// Os jogos já disputados de um torneio, com a ida e a volta separadas: [{ home, away, homeGoals, awayGoals, stage, leg }].
// Edições antigas guardaram só o placar somado de ida e volta: ele entra como um item com sum: true.
function gamesOf(t,m){
  return m.legs?.length
    ? m.legs.map((g,i)=>({home:g.home,away:g.away,homeGoals:g.homeGoals,awayGoals:g.awayGoals,stage:m.stage,leg:i+1}))
    : [{home:m.home,away:m.away,homeGoals:m.homeGoals,awayGoals:m.awayGoals,stage:m.stage,...(onlyAggregate(t,m)?{sum:true}:{})}];
}
function playedGames(t){ return allTournamentMatches(t).filter(hasScore).flatMap(m=>gamesOf(t,m)); }
// Vitórias, empates e derrotas de um time no torneio. null: só há o placar somado de algum confronto dele.
function recordOf(t,id){
  const own=playedGames(t).filter(g=>g.home.id===id || g.away.id===id), r={w:0,d:0,l:0};
  if(!own.length || own.some(g=>g.sum)) return null;
  own.forEach(g=>{ const gap=(g.homeGoals-g.awayGoals)*(g.home.id===id?1:-1); r[gap>0?"w":gap?"l":"d"]++; });
  return r;
}

// ---------- Fichas e tabela por recorte ----------
// Os jogos que um time já disputou no torneio, do primeiro ao último, vistos por ele: [{ own, other, rival, home, stage, result }].
function teamGames(t,id){
  return playedGames(t).filter(g=>g.home.id===id || g.away.id===id).map(g=>{
    const home=g.home.id===id, own=home?g.homeGoals:g.awayGoals, other=home?g.awayGoals:g.homeGoals;
    return {own,other,rival:home?g.away:g.home,home,stage:g.stage,leg:g.leg,sum:g.sum,result:own>other?"w":own<other?"l":"d"};
  });
}
const RESULT_POINTS={w:3,d:1,l:0};
// Pontos em casa e fora, só nos pontos corridos: [em casa, fora].
function pointsByPlace(t,id){
  const out=[0,0]; teamGames(t,id).filter(g=>/Rodada \d/.test(g.stage)).forEach(g=>{ out[g.home?0:1]+=RESULT_POINTS[g.result]; });
  return out;
}
// A tabela da liga contando só uma parte dos jogos: "home", "away" ou "last" (os últimos 5 de cada time).
const LAST_GAMES=5;
function scopedTable(t,scope){
  const games=new Map(t.league.teams.map(x=>[x.id,[]]));
  leagueGames(t).forEach(m=>{ if(!m.played) return; games.get(m.home.id)?.push([true,m.homeGoals,m.awayGoals]); games.get(m.away.id)?.push([false,m.awayGoals,m.homeGoals]); });
  const rows=t.league.teams.map(x=>{
    const row={...x,pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,posDelta:0,lost:0}, own=games.get(x.id);
    (scope==="last" ? own.slice(-LAST_GAMES) : own.filter(g=>g[0]===(scope==="home"))).forEach(([,gf,ga])=>{
      const r=gf>ga?"w":gf<ga?"l":"d"; row[r]++; row.pts+=RESULT_POINTS[r]; row.gf+=gf; row.ga+=ga;
    });
    return row;
  });
  return sortedRows(rows,t.cfg);
}
// A posição do time em cada temporada encerrada, da mais antiga para a mais nova: { sizes: [times por divisão], years: [{ year, division, place, champion, power } ou { year }] }.
function teamLadder(s,name){
  const id=teamId(name), powers=powerByYear(s,id), sizes=s.divisions.map(d=>d.ids.length);
  const editions=s.divisions.map(d=>new Map((data.competitions.find(c=>c.id===d.competitionId)?.editions||[]).filter(e=>e.season?.id===s.id).map(e=>[e.season.number,e])));
  const years=s.history.map(h=>{
    for(let i=0;i<editions.length;i++){
      const e=editions[i].get(h.number), table=e?.leagueTable||[], at=table.findIndex(r=>r.team===name);
      if(at<0) continue;
      sizes[i]=Math.max(sizes[i],table.length);
      return {year:h.number,division:i,place:at+1,champion:e.champion===name,power:powers[h.number]};
    }
    return {year:h.number};
  });
  return {sizes,years};
}

// ---------- Confronto entre dois times ----------
// Torneios que ainda não viraram edição: os do ano atual de cada liga e o avulso ligado a um campeonato.
function openTournaments(){
  return [...data.seasons.flatMap(s=>s.tournaments||[]),data.activeTournament].filter(t=>t && t.status!=="finished" && t.cfg.saveMode!=="single");
}
// Quantas vezes um time já enfrentou cada outro: { nome: partidas }. Um confronto de ida e volta conta uma vez.
function rivalsOf(name){
  const out={}, add=(h,a)=>{ const x=h===name?a:a===name?h:""; if(x) out[x]=(out[x]||0)+1; };
  data.competitions.forEach(c=>c.editions.forEach(e=>{ if((e.teams||[name]).includes(name)) editionMatches(e).forEach(m=>add(m.home,m.away)); }));
  openTournaments().forEach(t=>allTournamentMatches(t).filter(hasScore).forEach(m=>add(m.home.name,m.away.name)));
  return out;
}
// Só os jogos de uma edição entre dois times. No formato curto, os outros nem são abertos.
function pairMatches(e,a,b){
  if(Array.isArray(e.games)){
    const i=e.teams.indexOf(a), j=e.teams.indexOf(b); if(i<0 || j<0) return [];
    return editionMatches({...e,games:e.games.filter(([,h,w])=>(h===i && w===j) || (h===j && w===i))});
  }
  return editionMatches(e).filter(m=>(m.home===a && m.away===b) || (m.home===b && m.away===a));
}
// Tudo entre dois times, do jogo mais novo para o mais antigo. a e b são nomes.
// { games: [{...jogo, competition, year, match}], count, wins: [a, b], draws, goals: [a, b], finals: [a, b], sums, parts: [[competição, jogos]] }
// match só vem no jogo que decidiu um mata-mata. Os placares somados (sum) contam nos gols, mas não em vitórias e empates.
function headToHead(a,b){
  const pair=(h,w)=>(h===a && w===b) || (h===b && w===a), sources=[];
  data.competitions.forEach(c=>c.editions.forEach(e=>{
    const matches=pairMatches(e,a,b);
    if(matches.length) sources.push({c,t:editionTournament(c,{...e,games:undefined,matches,leagueTable:null}),order:e.season?e.season.number:Number(e.date)||0});
  }));
  openTournaments().forEach(t=>sources.push({c:data.competitions.find(c=>c.id===t.cfg.competitionId),t,order:t.cfg.season?t.cfg.season.number:Infinity}));
  const own=sources.map(x=>({...x,matches:allTournamentMatches(x.t).filter(m=>hasScore(m) && pair(m.home.name,m.away.name))})).filter(x=>x.matches.length);
  // Se todos os jogos são da mesma liga, o nome dela não precisa se repetir em cada divisão.
  const leagues=new Set(own.map(x=>x.c && leagueOf(x.c))), league=leagues.size===1 ? [...leagues][0] : null;
  const title=x=>(league && [...league.divisions,...league.cups].find(d=>d.competitionId===x.c.id)?.name) || x.c?.name || x.t.cfg.championshipName;
  const out={games:[],count:0,wins:[0,0],draws:0,goals:[0,0],finals:[0,0],sums:0,parts:[]}, parts=new Map();
  own.forEach(x=>x.matches.forEach(m=>{
    const games=gamesOf(x.t,m), competition=title(x);
    if(m.played && !m.allowDraw) games.at(-1).match=m;
    if(m.played && isFinalStage(m.stage) && m.winner) out.finals[m.winner.name===a?0:1]++;
    games.forEach(g=>{
      const [ga,gb]=g.home.name===a ? [g.homeGoals,g.awayGoals] : [g.awayGoals,g.homeGoals], n=g.sum?2:1;
      out.goals[0]+=ga; out.goals[1]+=gb; out.count+=n; parts.set(competition,(parts.get(competition)||0)+n);
      if(g.sum) out.sums++; else if(ga===gb) out.draws++; else out.wins[ga>gb?0:1]++;
      out.games.push({...g,id:m.id,competition,year:x.t.cfg.season?`${x.t.cfg.season.number}`:x.t.cfg.seasonName||"",order:x.order});
    });
  }));
  out.games=out.games.reverse().sort((g,h)=>h.order===g.order ? 0 : h.order-g.order);
  out.parts=[...parts].sort((g,h)=>h[1]-g[1]);
  return out;
}

// ---------- Posição rodada a rodada ----------
// { id: [posição depois de cada rodada] }. Só entram as rodadas completas, na ordem.
function positionsByRound(t){
  const list=leagueGames(t), all=t.league.rounds.map((_,i)=>list.filter(m=>gameRound(m)===i+1)), open=all.findIndex(r=>r.some(m=>!m.played)), rounds=all.slice(0,open<0?undefined:open);
  const rows=t.league.teams.map(x=>({...x,pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0})), out=Object.fromEntries(rows.map(x=>[x.id,[]]));
  rounds.forEach((r,i)=>{
    r.forEach(m=>applyStats(rows,m)); rows.forEach(x=>{ x.gd=x.gf-x.ga; });
    rows.forEach(x=>{ x.pts-=(t.penalties||[]).filter(p=>p.id===x.id && p.round===i+1).reduce((n,p)=>n+p.points,0); });
    // Com a fase terminada, a última posição é a da tabela, que já resolveu os empates.
    const order=open<0 && i===rounds.length-1 && t.league.table.length===rows.length ? t.league.table : [...rows].sort((a,b)=>compareRows(a,b,t.cfg));
    order.forEach((x,k)=>out[x.id].push(k+1));
  });
  return out;
}
