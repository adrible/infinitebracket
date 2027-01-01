// Temporadas: divisões ligadas, acesso, rebaixamento e força que muda de um ano para o outro. Sem tela aqui.
//
// Uma liga com temporadas guarda:
//   teams      {id: {id, name, short, crest, source, base, power, style, original}}, base é a força original (só os adversários de fora tendem a voltar para ela);
//              original só existe com as forças embaralhadas: é a base de antes do primeiro sorteio;
//              style só existe se o ataque ou a defesa foram corrigidos à mão
//   divisions  [{name, competitionId, ids, up, turns, qualifiers}], da primeira para a última; up é quantos sobem para a divisão de cima;
//              turns "single" é um turno só; qualifiers é quantos vão da tabela para o mata-mata que decide o campeão
//   cups       [{kind, name, competitionId, ids, ...}], ids são os classificados para a copa desta temporada
//   guests     {id: time}, adversários de fora que completam a copa continental
//   tournaments primeiro um por divisão, depois um por copa, só da temporada atual
//   money      finanças dos clubes, em js/financas.js; só existe com elas ligadas
//   myTeam     id do time que a pessoa acompanha nesta liga; só existe se ela escolheu
//   career     carreira com esse time, em js/carreira.js; só existe se ela começou uma
//   history    [{number, divisions: [{name, rows: [[id, força], ...], champion, runnerUp}]}], na ordem da classificação final;
//              champion e runnerUp só existem quando o mata-mata decidiu

const MAX_POWER_CHANGE=3;
// Guinada: por ano, 3 em cada 100 times ganham ou perdem 6 pontos de uma vez, seja qual for a campanha.
const SWING_POWER=6, SWING_CHANCE=.03;
const SEASON_PRESET={name:"Brasileirão",divisions:[{name:"Série A",source:"brasileiros",count:20,up:0},{name:"Série B",source:"brasilB",count:20,up:4},{name:"Série C",source:"brasilC",count:24,up:4}],
  national:{on:true,name:"Copa do Brasil"},continental:{on:true,name:"Libertadores",source:"sulamericanos",spots:6}};

// Na Europa há só a primeira divisão, sem rebaixamento. Os quatro primeiros vão à Champions League.
const europeanLeague=(label,name,division,source,count,cup)=>({label,name,divisions:[{name:division,source,count,up:0}],national:{on:false,name:cup},continental:{on:true,name:"Champions League",source:"championsLeague",spots:4}});
const SEASON_PRESETS={
  brasil:{label:"Brasil",...SEASON_PRESET},
  inglaterra:europeanLeague("Inglaterra","Liga inglesa","Premier League","inglaterra",20,"Copa da Inglaterra"),
  espanha:europeanLeague("Espanha","Liga espanhola","La Liga","espanha",20,"Copa do Rei"),
  italia:europeanLeague("Itália","Liga italiana","Serie A Italiana","italia",20,"Copa da Itália"),
  alemanha:europeanLeague("Alemanha","Liga alemã","Bundesliga","alemanha",18,"Copa da Alemanha"),
  franca:europeanLeague("França","Liga francesa","Ligue 1","franca",18,"Copa da França"),
  europa:{label:"Europa, 3 divisões",name:"Liga Europeia",number:2027,
    divisions:[{name:"Primeira divisão",source:"ligaEuropeia",count:20,up:0,turns:"single",qualifiers:8},{name:"Segunda divisão",source:"ligaEuropeia",count:20,up:3,turns:"single",qualifiers:8},
      {name:"Terceira divisão",source:"ligaEuropeia",count:20,up:3,turns:"single",qualifiers:8}],
    national:{on:false,name:"Copa da Liga"},continental:{on:false,name:"Copa Mundial",source:"globais",spots:4},super:{on:true,name:"Supercopa"}}
};
const MAX_PLAYOFF_ACCESS=3; // líder, campeão e uma vaga em disputa

// De onde saem os times de uma divisão: um pacote ou a última edição de um campeonato de pontos corridos.
function leagueCompetitions(){ return freeCompetitions().filter(c=>c.editions.some(e=>e.leagueTable?.length)); }
function seasonSourceTeams(source){
  const list=Object.values(allPacks()).flatMap(p=>p.teams.map(([name,power,short,crest])=>team(name,power,p.name,short,crest)));
  if(source.startsWith("comp:")){
    const known=new Map([...list.reverse(),...data.customTeams].map(t=>[t.id,t]));
    const last=data.competitions.find(c=>`comp:${c.id}`===source)?.editions.filter(e=>e.leagueTable?.length).at(-1);
    return (last?.leagueTable||[]).map(r=>({...(known.get(teamId(r.team)) || team(r.team,70)),name:r.team,id:teamId(r.team)}));
  }
  const pack=allPacks()[source];
  return (pack?.teams||[]).map(([name,power,short,crest])=>team(name,power,pack.name,short,crest)).sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));
}
// Cada time entra em uma divisão só. Se faltar algum, completa com quem sobrou das listas das outras divisões.
// Devolve { divisions: [[times]] } ou { error }.
function pickSeasonTeams(rows){
  const used=new Set(), sources=rows.map(r=>seasonSourceTeams(r.source));
  const take=(list,n)=>{ const out=[]; for(const t of list){ if(out.length>=n) break; if(!t.id || used.has(t.id)) continue; used.add(t.id); out.push(t); } return out; };
  // Campeonatos que já existem escolhem primeiro: os times deles não podem ser levados por outra divisão.
  const order=rows.map((_,i)=>i).sort((a,b)=>rows[b].source.startsWith("comp:")-rows[a].source.startsWith("comp:") || a-b);
  const divisions=[];
  order.forEach(i=>{ divisions[i]=take(sources[i],rows[i].count); });
  // Quem continua um campeonato pode ter tirado um time da lista de outra divisão. A vaga vai para quem ficou
  // de fora da lista de origem dele. Ex.: Goiás na Série A de antes abre vaga na Série B para o Cuiabá.
  const linked=new Set(rows.flatMap((r,i)=>r.source.startsWith("comp:")?divisions[i].map(t=>t.id):[]));
  const shared=k=>seasonSourceTeams(k).filter(t=>linked.has(t.id)).length;
  const home=linked.size ? Object.keys(allPacks()).map(k=>[k,shared(k)]).sort((a,b)=>b[1]-a[1])[0] : null;
  const spare=[...sources.flat().sort((a,b)=>b.power-a.power),...(home?.[1]?seasonSourceTeams(home[0]).reverse():[])];
  for(const [i,r] of rows.entries()){
    divisions[i].push(...take(spare,r.count-divisions[i].length));
    if(divisions[i].length<r.count) return {error:`Faltam times para ${r.name}: a lista escolhida tem só ${divisions[i].length} dos ${r.count}. Diminua a quantidade ou escolha outra lista.`};
  }
  return {divisions};
}
// spec: { name, number, fixedPower, shuffle, money, divisions: [{ name, source, count, up, turns, qualifiers }] }. Devolve { season } ou { error }.
function createSeasons(spec){
  const rows=spec.divisions.map(r=>({...r,name:r.name.trim(),count:Number(r.count),up:Number(r.up)||0,qualifiers:Number(r.qualifiers)||0}));
  if(!spec.name.trim() || rows.some(r=>!r.name)) return {error:"Dê um nome para a liga e para cada divisão."};
  if(new Set(rows.map(r=>normalizeCompetitionName(r.name))).size<rows.length) return {error:"Cada divisão precisa de um nome diferente."};
  if(new Set(rows.map(r=>r.source).filter(x=>x.startsWith("comp:"))).size<rows.filter(r=>r.source.startsWith("comp:")).length) return {error:"Duas divisões não podem continuar o mesmo campeonato."};
  for(const [i,r] of rows.entries()){
    const moves=(i?r.up:0)+(rows[i+1]?.up||0);
    if(moves>=r.count) return {error:`${r.name}: sobem e caem ${moves} times, mas a divisão tem ${r.count}. Diminua o acesso ou aumente a divisão.`};
    const down=rows[i+1]?.up||0;
    if(r.qualifiers && r.qualifiers+down>r.count) return {error:`${r.name}: ${r.qualifiers} vão ao mata-mata${down?` e ${down} caem`:""}, mas a divisão tem ${r.count} times. Aumente a divisão ou diminua o mata-mata.`};
    if(i && r.qualifiers && r.up>MAX_PLAYOFF_ACCESS) return {error:`${r.name}: com mata-mata, sobem no máximo ${MAX_PLAYOFF_ACCESS}: o líder, o campeão e o vencedor da disputa de acesso.`};
  }
  const picked=pickSeasonTeams(rows);
  if(picked.error) return picked;
  const s={id:uid(),name:spec.name.trim(),number:Math.max(1,Math.floor(Number(spec.number)||1)),fixedPower:!!spec.fixedPower,teams:{},guests:{},divisions:[],cups:[],tournaments:null,history:[],createdAt:new Date().toISOString()};
  picked.divisions.flat().forEach(t=>{ s.teams[t.id]=compactCrests({id:t.id,name:t.name,short:t.short||"",crest:t.crest||"",source:t.source||"",power:t.power,base:t.power},data.crests); });
  s.divisions=rows.map((r,i)=>({name:r.name,up:i?r.up:0,...(r.turns==="single"?{turns:"single"}:{}),...(r.qualifiers?{qualifiers:r.qualifiers}:{}),ids:picked.divisions[i].map(t=>t.id),competitionId:r.source.startsWith("comp:")?r.source.slice(5):""}));
  if(spec.shuffle) shufflePowers(s);
  const cups=buildCups(s,spec);
  if(cups.error) return cups;
  s.cups=cups.cups; s.guests=cups.guests;
  if(spec.money) startMoney(s);
  startSeason(s);
  data.seasons.push(s);
  return {season:s};
}

// ---------- Copas ----------
// Nacional: mata-mata com toda a primeira divisão e os melhores das outras.
// Continental: os primeiros da primeira divisão, o campeão da copa nacional e times de fora.
// Super: mata-mata com todos os times da liga. Se eles não fecham a chave, os últimos da temporada anterior jogam uma preliminar.
const CUP_SIZES=[32,16,8,4];
function cupSize(available,min){ return CUP_SIZES.find(n=>n<=available && n>=min) || 0; }
// spec: { national: {on, name}, continental: {on, name, source, spots}, super: {on, name} }. Devolve { cups, guests } ou { error }.
function buildCups(s,spec){
  const cups=[], guests={}, n=spec.national, c=spec.continental, all=spec.super, top=s.divisions[0].ids.length;
  if([n,c,all].some(x=>x?.on && !x.name.trim())) return {error:"Dê um nome para cada copa."};
  if(n?.on) cups.push({kind:"national",name:n.name.trim(),size:cupSize(Object.keys(s.teams).length,4)});
  if(c?.on){
    const spots=Math.max(1,Number(c.spots)||0), ours=spots+(n?.on?1:0);
    if(ours>top) return {error:`${c.name}: são ${ours} vagas, mas ${s.divisions[0].name} tem ${top} times. Diminua as vagas.`};
    const outside=seasonSourceTeams(c.source).filter(t=>!s.teams[t.id]), size=cupSize(ours+outside.length,8);
    if(!size || size<=ours) return {error:`${c.name}: faltam adversários. A lista escolhida tem ${outside.length} times de fora da sua liga, e a copa precisa de pelo menos ${Math.max(8,CUP_SIZES.filter(x=>x>ours).at(-1)||32)-ours}.`};
    outside.slice(0,size-ours).forEach(t=>{ guests[t.id]=compactCrests({id:t.id,name:t.name,short:t.short||"",crest:t.crest||"",source:t.source||"",power:t.power,base:t.power},data.crests); });
    cups.push({kind:"continental",name:c.name.trim(),spots});
  }
  if(all?.on) cups.push({kind:"super",name:all.name.trim()});
  if(new Set(cups.map(x=>normalizeCompetitionName(x.name))).size<cups.length) return {error:"Cada copa precisa de um nome diferente."};
  // Sem classificação anterior, a força decide. Em uma liga que já tem história, vale a última temporada.
  const last=s.history.at(-1)?.divisions.map(d=>d.rows.map(r=>r[0]));
  const tables=last?.length===s.divisions.length ? last : s.divisions.map(d=>[...d.ids].sort((a,b)=>s.teams[b].power-s.teams[a].power));
  fillCups({...s,cups,guests},tables,null);
  if(tables!==last) cups.filter(x=>x.kind==="super").forEach(x=>x.ids.sort((a,b)=>s.teams[b].power-s.teams[a].power));
  return {cups,guests};
}
// Escreve os classificados de cada copa a partir das tabelas finais, da primeira divisão para a última.
function fillCups(s,tables,nationalChampion){
  s.cups.forEach(c=>{ c.ids=c.kind==="super" ? tables.flat() : c.kind==="national" ? tables.flat().slice(0,c.size) : [...continentalBerths(s,tables[0],nationalChampion),...Object.keys(s.guests)]; });
}
// Se o campeão da copa nacional já tem vaga pela tabela, ou ainda não existe, a vaga passa para o próximo colocado.
function continentalBerths(s,table,nationalChampion){
  const c=s.cups.find(x=>x.kind==="continental"), byTable=table.slice(0,c.spots);
  if(!s.cups.some(x=>x.kind==="national")) return byTable;
  return [...byTable,nationalChampion && !byTable.includes(nationalChampion) ? nationalChampion : table[c.spots]];
}
function nationalChampionId(s){
  const i=s.cups.findIndex(c=>c.kind==="national"), t=s.tournaments[s.divisions.length+i];
  return i>=0 && t.status==="finished" ? t.teams.find(x=>x.name===t.champion)?.id : null;
}
// Quem está ficando com vaga na copa continental da próxima temporada, para marcar a tabela.
function seasonBerths(t){
  const s=data.seasons.find(x=>x.id===t.cfg.season.id), c=s?.cups.find(x=>x.kind==="continental");
  if(t.archived) return c ? pastBerths(s,c,t) : null;
  if(!c || !s.tournaments.includes(t)) return null;
  return {name:c.name,ids:new Set(continentalBerths(s,s.tournaments[0].league.table.map(x=>x.id),nationalChampionId(s)))};
}
// As vagas que saíram de uma temporada encerrada, pela tabela e pelo campeão da copa nacional daquele ano.
function pastBerths(s,c,t){
  const h=s.history.find(x=>x.number===t.cfg.season.number), cup=s.cups.find(x=>x.kind==="national"), was=name=>h.cups?.find(x=>x.name===name);
  if(!h || !was(c.name) || t.cfg.season.division) return null;
  return {name:c.name,ids:new Set(continentalBerths(s,h.divisions[0].rows.map(r=>r[0]),cup && was(cup.name)?.champion))};
}
function canAddSuper(s){ return !s.cups.some(c=>c.kind==="super"); }
function addCups(s,spec){
  // Quem já tem copas só pode ganhar a supercopa. Ela entra no fim da lista: a posição das outras está nas edições salvas.
  const from=s.cups.length;
  const out=from && !canAddSuper(s) ? {error:"Esta liga já tem supercopa."} : buildCups(s,from ? {super:spec.super} : spec);
  if(out.error || !out.cups.length) return out.error ? out : {error:"Escolha pelo menos uma copa."};
  if(out.cups.some(x=>s.cups.some(y=>normalizeCompetitionName(x.name)===normalizeCompetitionName(y.name)))) return {error:"Já existe uma copa com esse nome."};
  const guests=s.guests, others=s.tournaments.slice(s.divisions.length), started=seasonStarted(s), fresh=[];
  s.cups.push(...out.cups); if(!from) s.guests=out.guests;
  for(const i of out.cups.keys()){
    const t=startCup(s,from+i); fresh.push(t);
    if(!started) continue;
    t.cfg.slots=lateCupSlots(s,t,[...others,...fresh.slice(0,-1)]);
    if(t.cfg.slots) continue;
    // Nada mudou: saem a copa e o campeonato vazio que ela criou.
    const made=new Set(s.cups.splice(from).map(c=>c.competitionId)); s.guests=guests;
    data.competitions=data.competitions.filter(c=>!made.has(c.id) || c.editions.length);
    return {error:`Faltam poucas rodadas nesta temporada, e a copa não cabe. Adicione depois de começar a temporada ${s.number+1}.`};
  }
  s.tournaments.push(...fresh);
  return {season:s};
}
function startCup(s,i){
  const cup=s.cups[i], c=seasonCompetition(cup,cup.name,s), n=cup.ids.length, knockout=cup.kind!=="continental";
  const cfg={id:uid(),championshipName:c.name,seasonName:`Temporada ${s.number}`,divisionName:"",saveMode:"history",competitionId:c.id,teamCount:n,
    upset:"medium",realism:"realistic",legs:"two",finalRule:"single",extraTime:false,penalties:true,awayGoals:false,season:{id:s.id,number:s.number,division:s.divisions.length+i,cup:cup.kind},
    ...(knockout ? {format:"playoffs",tiePreset:"brasileirao",...(cup.kind==="super"?{bracketShuffle:"ranking",redraw:true}:{bracketShuffle:"shuffle"})}
      : {format:"groups",groupCount:n/4,groupSize:4,qualifiersPerGroup:2,bestExtraQualifiers:0,groupRelegatedCount:0,groupTurns:"double",groupShuffle:"pots",tiePreset:"grupos"})};
  cfg.name=autoEditionName(cfg);
  const list=cup.ids.map(id=>seasonTeam(s.teams[id]||s.guests[id])), teams=knockout ? orderForBracket(list,cfg) : orderForGroups(list,cfg);
  const t=newSeasonTournament(cfg,teams);
  if(knockout) setupKnockout(t,teams); else setupGroups(t);
  return t;
}

// ---------- O ano ----------
// O campeonato que guarda as edições pode ter sido apagado entre uma temporada e outra.
// Se já existe outro campeonato com o mesmo nome, o da liga leva o nome dela entre parênteses.
function seasonCompetition(owner,name,s){
  let c=data.competitions.find(x=>x.id===owner.competitionId);
  if(!c){ const taken=data.competitions.some(x=>normalizeCompetitionName(x.name)===normalizeCompetitionName(name)); c={id:uid(),name:taken?`${name} (${s.name})`:name,editions:[]}; owner.competitionId=c.id; data.competitions.push(c); }
  return c;
}
// A liga com temporadas a que um campeonato pertence. Sem liga, ele é um campeonato normal.
function leagueOf(c){ return data.seasons.find(s=>[...s.divisions,...s.cups].some(d=>d.competitionId===c.id)) || null; }
function freeCompetitions(){ return data.competitions.filter(c=>!leagueOf(c)); }
// ---------- Apagar ----------
// O torneio aberto fora das temporadas sai junto com o campeonato ou a edição dele: sozinho, ele continuava no Início.
function removeActiveOf(match){ const t=data.activeTournament; if(t && t.cfg.saveMode!=="single" && match(t)) data.activeTournament=null; }
// Uma competição de liga perde só as edições: ela continua fazendo parte da temporada.
function removeCompetition(c){
  if(leagueOf(c)) c.editions=[]; else data.competitions=data.competitions.filter(x=>x!==c);
  removeActiveOf(t=>t.cfg.competitionId===c.id);
}
function removeEdition(c,id){
  c.editions=c.editions.filter(e=>e.id!==id);
  removeActiveOf(t=>t.cfg.competitionId===c.id && t.editionId===id);
}
function removeSeason(s){
  const own=new Set([...s.divisions,...s.cups].map(x=>x.competitionId));
  data.seasons=data.seasons.filter(x=>x!==s);
  if(data.openSeason?.id===s.id) data.openSeason=null;
  data.competitions.filter(c=>own.has(c.id) && !leagueOf(c)).forEach(removeCompetition);
}
// Desligar: os campeonatos ficam com as edições encerradas, e o da primeira divisão guarda a liga para ligar de novo.
function pauseSeasons(s){
  if(seasonFinished(s)) advanceSeason(s);
  const c=seasonCompetition(s.divisions[0],s.divisions.length>1?`${s.name} ${s.divisions[0].name}`:s.divisions[0].name,s);
  data.seasons=data.seasons.filter(x=>x!==s);
  // As outras competições que ainda não têm edições somem da lista; elas voltam se a liga for ligada de novo.
  const own=new Set([...s.divisions,...s.cups].map(d=>d.competitionId));
  data.competitions=data.competitions.filter(x=>x===c || !own.has(x.id) || x.editions.length || leagueOf(x));
  c.paused={...s,tournaments:null};
  return c;
}
// Volta com as mesmas divisões, forças e histórico. Se uma copa do ano interrompido chegou ao fim, o número dele já está usado.
function resumeSeasons(c){
  const {paused:s}=c;
  delete c.paused;
  // Um campeonato que entrou em outra liga enquanto esta estava desligada continua lá.
  [...s.divisions,...s.cups].forEach(d=>{ if(data.seasons.some(x=>[...x.divisions,...x.cups].some(y=>y.competitionId===d.competitionId))) d.competitionId=""; });
  while(data.competitions.some(x=>x.editions.some(e=>e.season?.id===s.id && e.season.number===s.number))) s.number++;
  startSeason(s);
  data.seasons.push(s);
  return s;
}
function seasonTeam({base,original,...t}){ return t; }
function newSeasonTournament(cfg,teams){
  return {id:uid(),cfg,teams,status:"running",saved:false,champion:null,runnerUp:null,groups:[],knockout:[],league:null,currentStage:"",createdAt:new Date().toISOString()};
}
function seasonDivisionCfg(s,i){
  const d=s.divisions[i], last=s.divisions.length-1, c=seasonCompetition(d,last?`${s.name} ${d.name}`:d.name,s);
  const cfg={id:uid(),championshipName:c.name,seasonName:`Temporada ${s.number}`,divisionName:"",divisionTier:i===0?"top":i===last?"bottom":"middle",
    promotedCount:d.up,relegatedCount:s.divisions[i+1]?.up||0,saveMode:"history",competitionId:c.id,format:"league",teamCount:d.ids.length,leagueTurns:d.turns==="single"?"single":"double",
    tiePreset:"brasileirao",upset:"medium",realism:"realistic",legs:"single",finalRule:"single",extraTime:true,penalties:true,awayGoals:false,season:{id:s.id,number:s.number,division:i},
    ...(d.qualifiers?{leagueQualifiers:d.qualifiers,legs:"two",extraTime:false}:{})};
  return {...cfg,name:autoEditionName(cfg)};
}
function startSeason(s){
  s.tournaments=s.divisions.map((d,i)=>{
    const t=newSeasonTournament(seasonDivisionCfg(s,i),shuffle(d.ids).map(id=>seasonTeam(s.teams[id])));
    setupLeague(t);
    return t;
  });
  s.cups.forEach((c,i)=>s.tournaments.push(startCup(s,i)));
}
function tournamentStarted(t){ return allTournamentMatches(t).some(hasScore); }
function leagueTournaments(s){ return s.tournaments.slice(0,s.divisions.length); }
function seasonFinished(s){ return s.tournaments.every(t=>t.status==="finished"); }
function seasonStarted(s){ return s.tournaments.some(tournamentStarted); }
function simulateSeason(s){
  s.tournaments.forEach(t=>{ if(t.status!=="finished"){ playAll(t); saveEdition(t); } });
}

// ---------- Calendário ----------
// A temporada anda uma rodada por vez em todas as divisões. As copas se espalham pelo ano e a final cai na última rodada.
// No mata-mata em dois jogos, a ida e a volta são rodadas diferentes.
function phaseSteps(t,stage){ return t.cfg.legs==="two" && !(isFinalStage(stage) && t.cfg.finalRule==="single") ? 2 : 1; }
function bracketSteps(t,phases){ return phases ? (phases-1)*phaseSteps(t,"")+phaseSteps(t,"Final") : 0; }
// Quantas rodadas de mata-mata já passaram.
function knockoutDone(t){
  return t.knockout.reduce((n,r)=>n+(r.matches.every(m=>m.played) ? phaseSteps(t,r.name) : r.matches.every(hasScore) ? 1 : 0),0);
}
function cupSteps(t){
  const groupRounds=t.groups.length ? Math.max(...t.groups.flatMap(g=>g.matches.map(m=>roundNumber(m.stage)))) : 0;
  const entrants=t.groups.length ? qualifiedCount(t.groups.map(g=>g.teams.length),t.cfg) : t.teams.length;
  const openRound=Math.min(...t.groups.flatMap(g=>g.matches.filter(m=>!m.played)).map(m=>roundNumber(m.stage)));
  const done=(t.currentStage==="groups" ? openRound-1 : groupRounds)+knockoutDone(t);
  return {done,total:groupRounds+bracketSteps(t,Math.ceil(Math.log2(entrants)))};
}
function leagueRounds(s){ return Math.max(...leagueTournaments(s).map(t=>t.league.rounds.length)); }
// Rodadas do ano, com as fases do mata-mata das divisões. A disputa de acesso fica depois, porque o tamanho dela varia.
function seasonRounds(s){ return Math.max(...leagueTournaments(s).map(t=>t.league.rounds.length+(t.cfg.leagueQualifiers?bracketSteps(t,Math.log2(t.cfg.leagueQualifiers)):0))); }
// A posição da próxima rodada ou fase de uma divisão, começando em 0.
function divisionStep(t){
  if(t.currentStage==="league") return currentLeagueRoundIndex(t);
  return t.league.rounds.length+knockoutDone(t)+(t.access ? t.access.length-1 : 0);
}
// A próxima rodada da temporada, começando em 1. null: as divisões acabaram e só restam copas, ou nada.
function seasonRound(s){
  const open=leagueTournaments(s).filter(t=>t.status!=="finished");
  return open.length ? Math.min(...open.map(divisionStep))+1 : null;
}
// Em que rodada da temporada uma copa joga a próxima fase.
function cupNextRound(s,t){ return cupSlots(s,t)[cupSteps(t).done] ?? seasonRounds(s); }
// As rodadas da temporada em que uma copa joga, na ordem das fases dela. Duas copas não caem na mesma semana.
// A última copa da lista termina na última rodada; as finais das outras são logo antes.
// Uma copa adicionada com o ano andando guarda as rodadas dela em cfg.slots: as que já passaram não servem.
// Com copas demais para poucas rodadas, duas dividem a mesma semana, em dias diferentes (cupDay, em calendario.js).
function cupSlots(s,cup){
  if(cup.cfg.slots) return cup.cfg.slots;
  const rounds=seasonRounds(s), cups=s.tournaments.slice(s.divisions.length).filter(t=>!t.cfg.slots), even=(k,total)=>Math.ceil((k+1)*rounds/total);
  const steps=cups.flatMap((t,i)=>{ const {total}=cupSteps(t); return Array.from({length:total},(_,k)=>({t,i,k,at:even(k,total)})); });
  const crowded=steps.length>rounds, out=[]; let free=rounds;
  steps.sort((a,b)=>b.at-a.at || b.i-a.i || b.k-a.k).forEach(x=>{
    if(crowded && x.t!==cup) return;
    const at=Math.max(1,Math.min(x.at,free)); free=at-1; if(x.t===cup) out[x.k]=at;
  });
  return out;
}
// As rodadas de uma copa nova, da próxima rodada em diante: [rodadas], ou null se ela não cabe no que falta do ano.
// Foge das semanas que já têm copa ou jogo adiado. Se não der, divide a semana com outra copa.
function lateCupSlots(s,t,others){
  const now=seasonRound(s), {total}=cupSteps(t); if(now===null) return null;
  const late=new Set(leagueTournaments(s).flatMap(x=>lateGames(x).map(m=>m.late.to))), cups=new Set(others.flatMap(x=>cupSlots(s,x)));
  const weeks=Array.from({length:seasonRounds(s)-now},(_,i)=>now+1+i).filter(r=>!late.has(r)), empty=weeks.filter(r=>!cups.has(r));
  const free=empty.length>=total ? empty : weeks; if(free.length<total) return null;
  return Array.from({length:total},(_,k)=>free[Math.ceil((k+1)*free.length/total)-1]);
}
// Quem joga na próxima rodada da temporada.
function dueTournaments(s){
  const round=seasonRound(s);
  return s.tournaments.filter(t=>t.status!=="finished" && (t.league ? divisionStep(t)+1===round : round===null || cupNextRound(s,t)<=round));
}
function playSeasonRound(s){
  const due=dueTournaments(s);
  due.forEach(t=>{ playMatches(t,currentRoundMatches(t)); saveEdition(t); });
  postponeGames(s);
  return due;
}
// A rodada de uma divisão, junto com as outras: quem está atrás alcança, quem está na frente espera.
function playDivisionRound(s,t){
  const round=divisionStep(t)+1;
  while(seasonRound(s)!==null && seasonRound(s)<=round) playSeasonRound(s);
}

// A guinada de um time ao fim do ano: 6, -6 ou 0, que é o normal. Também sai do time e do ano.
function powerSwing(s,id,year=s.number){
  const draw=(crestHash(`guinada:${s.id}:${year}:${id}`)%10007)/10007;
  return draw<SWING_CHANCE/2 ? SWING_POWER : draw<SWING_CHANCE ? -SWING_POWER : 0;
}
// Quem terminou acima do esperado para a sua força sobe, quem terminou abaixo cai. O que muda fica: nada puxa de volta para a original.
// A sorte sai do time e do ano: a prévia da virada e a virada de verdade dão sempre o mesmo número.
function nextPower(s,rows){
  const n=rows.length, expected=new Map([...rows].sort((a,b)=>s.teams[b.id].power-s.teams[a.id].power).map((x,i)=>[x.id,i]));
  return rows.map((x,place)=>{
    const t=s.teams[x.id], surprise=(expected.get(x.id)-place)/Math.max(1,n-1);
    const luck=(crestHash(`${s.id}:${s.number}:${x.id}`)%2001)/1000-1;
    const free=powerSwing(s,x.id) || clamp(Math.round(surprise*5+luck),-MAX_POWER_CHANGE,MAX_POWER_CHANGE);
    const change=s.money?.clubs[x.id]?.ban ? Math.min(0,free) : free; // com transfer ban, o clube não ganha força
    return [x.id,clamp(t.power+change,1,100)];
  });
}
// O que acontece se a temporada acabar com as tabelas de agora. Não muda nada.
// { moves: [{id, from, to}], divisions: [[ids]], powers: {id: força}, berths: [ids na copa continental] }
function seasonOutcome(s){
  const tables=leagueTournaments(s).map(t=>t.league.table), last=tables.length-1;
  const divisions=tables.map(()=>[]), moves=[];
  tables.forEach((table,i)=>{
    const t=s.tournaments[i], up=new Set(!i ? [] : t.cfg.leagueQualifiers ? promotedIds(t) : table.slice(0,s.divisions[i].up).map(x=>x.id)), down=i<last?s.divisions[i+1].up:0;
    table.forEach((x,pos)=>{
      const to=up.has(x.id) ? i-1 : pos>=table.length-down ? i+1 : i;
      divisions[to].push(x.id);
      if(to!==i) moves.push({id:x.id,from:i,to});
    });
  });
  const powers=Object.fromEntries(s.fixedPower ? Object.values(s.teams).map(t=>[t.id,t.power]) : tables.flatMap(t=>nextPower(s,t)));
  const berths=s.cups.some(c=>c.kind==="continental") ? continentalBerths(s,tables[0].map(x=>x.id),nationalChampionId(s)) : [];
  return {moves,divisions,powers,berths};
}
function advanceSeason(s){
  if(!seasonFinished(s)) return false;
  const out=seasonOutcome(s);
  const id=(t,name)=>t.teams.find(x=>x.name===name)?.id;
  closeCareer(s,out.moves); // antes das contas: guarda o caixa do ano
  const money=s.money && closeMoney(s,out.moves);
  fillCups(s,leagueTournaments(s).map(t=>t.league.table.map(x=>x.id)),nationalChampionId(s));
  s.history.push({number:s.number,cups:s.cups.map((c,i)=>{ const t=s.tournaments[s.divisions.length+i]; return {name:c.name,champion:id(t,t.champion),runnerUp:id(t,t.runnerUp)}; }),divisions:leagueTournaments(s).map((t,i)=>({name:s.divisions[i].name,rows:t.league.table.map(x=>[x.id,s.teams[x.id].power]),...(t.cfg.leagueQualifiers?{champion:id(t,t.champion),runnerUp:id(t,t.runnerUp)}:{})}))});
  s.divisions.forEach((d,i)=>{ d.ids=out.divisions[i]; });
  if(money) planMoney(s,money);
  Object.entries(out.powers).forEach(([id,p])=>{ s.teams[id].power=p; });
  // Os adversários de fora não jogam a liga: a força deles só oscila perto da original.
  if(!s.fixedPower) Object.values(s.guests).forEach(t=>{ t.power=clamp(t.power+Math.round((crestHash(`${s.id}:${s.number}:${t.id}`)%2001)/1000-1+(t.base-t.power)*.25),1,100); });
  s.number++;
  openCareerYear(s);
  startSeason(s);
  return true;
}
// Os anos encerrados, do mais novo para o mais antigo. O ano atual entra quando todas as competições acabam.
// best só existe nas divisões com mata-mata: é quem terminou em 1º na tabela.
// [{ number, titles: [{name, champion, runnerUp, best}], moves: [{id, from, to}] }], com ids dos times.
function seasonChronicle(s){
  const years=s.history.map((h,k)=>{
    const next=(s.history[k+1]?.divisions.map(d=>d.rows.map(r=>r[0])) || s.divisions.map(d=>d.ids)).map(ids=>new Set(ids));
    return {number:h.number,titles:[...h.divisions.map(d=>({name:d.name,champion:d.champion||d.rows[0]?.[0],runnerUp:d.runnerUp||d.rows[1]?.[0],...(d.champion?{best:d.rows[0]?.[0]}:{})})),...(h.cups||[])],
      moves:h.divisions.flatMap((d,from)=>d.rows.map(r=>({id:r[0],from,to:next.findIndex(x=>x.has(r[0]))})).filter(m=>m.to>=0 && m.to!==from))};
  });
  if(seasonFinished(s)) years.push({number:s.number,moves:seasonOutcome(s).moves,titles:[...s.divisions,...s.cups].map((d,i)=>{
    const t=s.tournaments[i], id=name=>t.teams.find(x=>x.name===name)?.id, best=bestCampaign(t);
    return {name:d.name,champion:id(t.champion),runnerUp:id(t.runnerUp),...(best?{best:best.id}:{})};
  })});
  return years.reverse();
}
// Quantas vezes cada time ganhou cada competição da liga: [{ time: títulos }], na ordem das divisões e copas.
// Conta os anos encerrados, o que já acabou no ano atual e as edições jogadas fora das temporadas.
// until: conta só até essa temporada.
function seasonTitles(s,until=s.number){
  const counts=[...s.divisions,...s.cups].map(()=>({})), add=(i,name)=>{ if(name && counts[i]) counts[i][name]=(counts[i][name]||0)+1; };
  seasonChronicle(s).filter(y=>y.number!==s.number && y.number<=until).forEach(y=>y.titles.forEach((t,i)=>add(i,(s.teams[t.champion]||s.guests[t.champion])?.name)));
  if(until>=s.number) s.tournaments.forEach((t,i)=>{ if(t.status==="finished") add(i,t.champion); });
  const counted=new Set([...s.history.map(h=>h.number),s.number]);
  [...s.divisions,...s.cups].forEach((d,i)=>{
    // As edições ficam em ordem: as de fora contam até a posição da primeira temporada depois de "until".
    const list=data.competitions.find(c=>c.id===d.competitionId)?.editions||[], later=list.findIndex(e=>e.season?.id===s.id && e.season.number>until);
    list.slice(0,later<0?undefined:later).forEach(e=>{ if(!(e.season?.id===s.id && counted.has(e.season.number))) add(i,e.champion); });
  });
  return counts;
}
// Os campeões de uma competição da liga, do mais antigo para o mais novo: [{ label, champion }].
// Conta o mesmo que seasonTitles; as edições de fora ficam onde aconteceram, entre as temporadas.
function seasonWinners(s,part){
  const list=[], who=id=>(s.teams[id]||s.guests[id])?.name, counted=new Set([...s.history.map(h=>h.number),s.number]);
  seasonChronicle(s).filter(y=>y.number!==s.number).forEach(y=>list.push({at:y.number,label:`${y.number}`,champion:who(y.titles[part]?.champion)}));
  const now=s.tournaments[part];
  if(now.status==="finished") list.push({at:s.number,label:`${s.number}`,champion:now.champion});
  const c=data.competitions.find(x=>x.id===[...s.divisions,...s.cups][part].competitionId), labels=new Map(c?editionLabels(c):[]), own=e=>e.season?.id===s.id && counted.has(e.season.number);
  (c?.editions||[]).forEach((e,i)=>{ if(!own(e)) list.push({at:(c.editions.slice(i).find(own)?.season.number??Infinity)-.5,label:labels.get(e.id),champion:e.champion}); });
  return list.filter(x=>x.champion).sort((a,b)=>a.at-b.at || 0).map(({label,champion})=>({label,champion}));
}
// A melhor campanha de cada ano em uma divisão com mata-mata, do mais antigo para o mais novo: [{ label, team }].
// Conta separado dos títulos. O ano atual entra quando a primeira fase acaba; as edições de fora ficam onde aconteceram.
function seasonCampaigns(s,part){
  const d=s.divisions[part], list=[]; if(!d) return list;
  s.history.forEach(h=>{ const old=h.divisions[part]; if(old?.champion) list.push({at:h.number,label:`${h.number}`,team:s.teams[old.rows[0]?.[0]]?.name}); });
  const now=bestCampaign(s.tournaments[part]);
  if(now) list.push({at:s.number,label:`${s.number}`,team:now.name});
  const c=data.competitions.find(x=>x.id===d.competitionId), labels=new Map(c?editionLabels(c):[]), counted=new Set([...s.history.map(h=>h.number),s.number]), own=e=>e.season?.id===s.id && counted.has(e.season.number);
  (c?.editions||[]).forEach((e,i)=>{ if(e.leagueQualifiers && !own(e)) list.push({at:(c.editions.slice(i).find(own)?.season.number??Infinity)-.5,label:labels.get(e.id),team:e.leagueTable?.[0]?.team}); });
  return list.filter(x=>x.team).sort((a,b)=>a.at-b.at || 0).map(({label,team})=>({label,team}));
}
// Quem mais fez a melhor campanha: [{ name, years, place }].
function bestCampaignTable(s,part){
  const years={}; seasonCampaigns(s,part).forEach(x=>{ (years[x.team] ||= []).push(x.label); });
  const rows=Object.entries(years).map(([name,years])=>({name,years})).sort((a,b)=>b.years.length-a.years.length || a.name.localeCompare(b.name));
  rows.forEach((r,i)=>{ r.place=i && rows[i-1].years.length===r.years.length ? rows[i-1].place : i+1; });
  return rows;
}
// Tudo o que vai para a galeria: [{ key, name, items: [{ key, name, trophy, winners }] }], as ligas e depois os outros campeonatos.
function trophyShelves(){
  const free=freeCompetitions().filter(c=>c.editions.length).map(c=>{ const labels=new Map(editionLabels(c)); return {key:`c:${c.id}`,name:c.name,trophy:competitionTrophy(c),winners:c.editions.filter(e=>e.champion).map(e=>({label:labels.get(e.id),champion:e.champion}))}; });
  return [...data.seasons.map(s=>({key:s.id,name:s.name,items:[...s.divisions,...s.cups].map((d,i)=>({key:`s:${s.id}:${i}`,name:d.name,trophy:seasonTrophy(s,i),winners:seasonWinners(s,i)}))})),
    ...(free.length?[{key:"",name:data.seasons.length?"Outros campeonatos":"Campeonatos",items:free}]:[])];
}
// Quantas vezes o campeão deste torneio já ganhou a competição, contando esta. 0: torneio avulso ou sem campeão.
function titleNumber(t){
  if(!t.champion || t.cfg.saveMode==="single") return 0;
  const s=t.cfg.season && data.seasons.find(x=>x.id===t.cfg.season.id);
  if(s) return seasonTitles(s,t.cfg.season.number)[t.cfg.season.division]?.[t.champion]||0;
  const list=data.competitions.find(c=>c.id===t.cfg.competitionId)?.editions||[], at=list.findIndex(e=>e.id===t.editionId);
  return at<0 ? 0 : list.slice(0,at+1).filter(e=>e.champion===t.champion).length;
}
function timesText(n){ return n ? `pela ${n}ª vez` : ""; }
// As tabelas de títulos da liga: cada competição, a primeira divisão somada à supercopa e a soma de tudo.
// [{ name, parts: [nomes somados], rows: [{ name, counts, total, place }] }]
function titleTables(s){
  const counts=seasonTitles(s), names=[...s.divisions,...s.cups].map(d=>d.name), all=names.map((_,i)=>i), top=s.divisions.length+s.cups.findIndex(c=>c.kind==="super");
  const sums=all.map(i=>[names[i],[i]]);
  if(top>=s.divisions.length) sums.push([`${names[0]} + ${names[top]}`,[0,top]]);
  if(all.length>1) sums.push(["Tudo",all]);
  return sums.map(([name,parts])=>{
    const teams=[...new Set(parts.flatMap(i=>Object.keys(counts[i])))];
    const rows=teams.map(team=>{ const own=parts.map(i=>counts[i][team]||0); return {name:team,counts:own,total:own.reduce((a,b)=>a+b,0)}; })
      .sort((a,b)=>b.total-a.total || a.name.localeCompare(b.name));
    rows.forEach((r,i)=>{ r.place=i && rows[i-1].total===r.total ? rows[i-1].place : i+1; });
    return {name,parts:parts.map(i=>names[i]),rows};
  });
}
// ---------- Recordes ----------
// Os torneios de uma competição da liga, do mais antigo para o mais novo: [{ t, label, number }].
// Entram as edições de antes das temporadas e a do ano atual, mesmo em andamento.
function recordEditions(s,part){
  const c=data.competitions.find(x=>x.id===[...s.divisions,...s.cups][part]?.competitionId), labels=new Map(c?editionLabels(c):[]);
  const list=(c?.editions||[]).map(e=>{ const own=e.season?.id===s.id; return {t:editionTournament(c,e),label:own?`${e.season.number}`:labels.get(e.id),number:own?e.season.number:null}; });
  const now=s.tournaments[part];
  if(now.status!=="finished") list.push({t:now,label:`${s.number}`,number:s.number});
  return list;
}
const RECORDS_LIMIT=5;
// Os recordes de uma competição, só com os que já existem: [{ id, rows: [{ team, value, games, when, open, place, game, stage, leg }], tied }].
// Pontos, ataque e defesa de uma divisão valem na fase de pontos corridos já completa e comparam a média por jogo,
// porque uma edição antiga pode ter outro número de rodadas. Nas copas o ataque é o total de gols.
// As sequências passam de uma temporada para a outra. open: a sequência ainda não acabou.
function competitionRecords(s,part){
  const list=recordEditions(s,part), out={points:[],attack:[],defense:[],wins:[],unbeaten:[],winning:[],titles:[],rout:[],goals:[]};
  const runs={unbeaten:new Map(),winning:new Map()}; let reign=null, before=null;
  const close=(kind,id)=>{ const r=runs[kind].get(id); if(r) out[kind].push(r); runs[kind].delete(id); };
  const closeAll=()=>["unbeaten","winning"].forEach(k=>[...runs[k].keys()].forEach(id=>close(k,id)));
  const step=(kind,team,goes,label)=>{
    if(!goes) return close(kind,team.id);
    const r=runs[kind].get(team.id)||{team,value:0,from:label}; r.value++; r.to=label; runs[kind].set(team.id,r);
  };
  for(const {t,label,number} of list){
    // Sem a edição de um ano, que foi apagada, não dá para saber se a sequência continuou.
    if(before!==null && number!==null && number>before+1){ closeAll(); reign=null; }
    if(number!==null) before=number;
    const games=playedGames(t);
    if(t.league && (t.archived || t.currentStage!=="league")) t.league.table.forEach(x=>{
      const n=x.w+x.d+x.l, add=(k,value,rate=value/n)=>out[k].push({team:x,value,games:n,when:label,rate}); if(!n) return;
      add("points",x.pts); add("attack",x.gf); add("defense",x.ga,-x.ga/n); add("wins",x.w);
    });
    else if(!t.league && t.status==="finished"){
      const goals=new Map();
      games.forEach(g=>[[g.home,g.homeGoals],[g.away,g.awayGoals]].forEach(([team,n])=>{ const r=goals.get(team.id)||{team,value:0,games:0,when:label}; r.value+=n; r.games+=g.sum?2:1; goals.set(team.id,r); }));
      out.attack.push(...goals.values());
    }
    games.forEach(g=>{
      const gap=g.homeGoals-g.awayGoals;
      [[g.home,gap],[g.away,-gap]].forEach(([team,x])=>{ step("unbeaten",team,!g.sum && x>=0,label); step("winning",team,!g.sum && x>0,label); });
      if(g.sum) return;
      const total=g.homeGoals+g.awayGoals, row={game:g,when:label};
      if(gap) out.rout.push({...row,value:Math.abs(gap),rate:Math.abs(gap)*100+total});
      out.goals.push({...row,value:total,rate:total});
    });
    if(t.champion){
      if(reign?.team.name===t.champion){ reign.value++; reign.to=label; }
      else out.titles.push(reign={team:t.teams.find(x=>x.name===t.champion)||{id:teamId(t.champion),name:t.champion},value:1,from:label,to:label});
    }
  }
  ["unbeaten","winning"].forEach(k=>runs[k].forEach(r=>{ r.open=true; })); closeAll();
  // Uma sequência de um jogo ou de um título só não é recorde.
  ["unbeaten","winning","titles"].forEach(k=>{ out[k]=out[k].filter(r=>r.value>1).map(r=>({...r,when:r.from===r.to?r.from:`${r.from} a ${r.to}`})); });
  return Object.entries(out).filter(([,rows])=>rows.length).map(([id,rows])=>{
    // Em caso de empate, quem chegou primeiro à marca fica na frente: a lista já está na ordem dos anos.
    const rate=r=>r.rate ?? r.value; rows.sort((a,b)=>rate(b)-rate(a));
    const top=rows.slice(0,RECORDS_LIMIT); top.forEach((r,i)=>{ r.place=i && rate(top[i-1])===rate(r) ? top[i-1].place : i+1; });
    return {id,rows:top,tied:rows.filter(r=>rate(r)===rate(rows[0])).length-1};
  });
}
// Os números de um ano: list são os torneios dele, na ordem das divisões e copas; null onde a edição foi apagada.
// { games, goals, attack, defense: {team, goals, games}, unbeaten: {team, games, part}, surprise, letdown: {team, place, rank, part}, rout: {game, part} }
// Os destaques são só dos times das divisões: um adversário de fora joga poucas vezes.
function yearNumbers(s,list,number=s.number){
  const played=list.map(t=>t?playedGames(t):[]), all=played.flat(), league=list.slice(0,s.divisions.length), old=s.history.find(h=>h.number===number);
  const out={games:all.reduce((n,g)=>n+(g.sum?2:1),0),goals:all.reduce((n,g)=>n+g.homeGoals+g.awayGoals,0),attack:null,defense:null,unbeaten:null,surprise:null,letdown:null,rout:null};
  if(!all.length) return out;
  const own=new Map(league.flatMap(t=>t?.league?.table.map(x=>[x.id,{team:x,for:0,against:0,games:0}])||[]));
  const add=(x,scored,taken,n)=>{ const r=own.get(x.id); if(r){ r.for+=scored; r.against+=taken; r.games+=n; } };
  all.forEach(g=>{ const n=g.sum?2:1; add(g.home,g.homeGoals,g.awayGoals,n); add(g.away,g.awayGoals,g.homeGoals,n); });
  const rows=[...own.values()].filter(r=>r.games), best=(key,sign)=>{ const r=[...rows].sort((a,b)=>sign*(b[key]/b.games-a[key]/a.games) || b.games-a.games || a.team.name.localeCompare(b.team.name))[0]; return r ? {team:r.team,goals:r[key],games:r.games} : null; };
  out.attack=best("for",1); out.defense=best("against",-1);
  league.forEach((t,part)=>{
    if(!t?.league) return;
    // Um placar somado não diz se houve derrota: a sequência recomeça depois dele.
    const run=new Map();
    played[part].forEach(g=>[[g.home,g.homeGoals-g.awayGoals],[g.away,g.awayGoals-g.homeGoals]].forEach(([team,gap])=>{
      const n=g.sum || gap<0 ? 0 : (run.get(team.id)||0)+1; run.set(team.id,n);
      if(n>(out.unbeaten?.games||0)) out.unbeaten={team,games:n,part};
    }));
    if(!t.league.table.some(x=>x.w||x.d||x.l)) return;
    const powers=new Map(old ? old.divisions[part]?.rows : t.league.table.map(x=>[x.id,s.teams[x.id]?.power]));
    t.league.table.forEach((x,i)=>{
      if(!powers.get(x.id)) return;
      const place=i+1, rank=1+[...powers.values()].filter(p=>p>powers.get(x.id)).length, gain=rank-place, row={team:x,place,rank,part};
      if(gain>0 && gain>(out.surprise ? out.surprise.rank-out.surprise.place : 0)) out.surprise=row;
      if(gain<0 && gain<(out.letdown ? out.letdown.rank-out.letdown.place : 0)) out.letdown=row;
    });
  });
  const size=g=>Math.abs(g.homeGoals-g.awayGoals)*100+g.homeGoals+g.awayGoals;
  played.forEach((games,part)=>games.forEach(g=>{ if(!g.sum && g.homeGoals!==g.awayGoals && size(g)>(out.rout ? size(out.rout.game) : 0)) out.rout={game:g,part}; }));
  return out;
}
// O jogo mais importante da próxima rodada: { t, m, part }, ou null com a temporada encerrada.
// Nas divisões vale a posição na tabela; antes da primeira rodada e nas copas, a força.
function bigGame(s){
  const round=seasonRound(s), part=s.tournaments.findIndex(t=>t.status!=="finished" && (round===null || (t.league && divisionStep(t)+1===round))), t=s.tournaments[part];
  if(!t) return null;
  const byTable=t.league && tournamentStarted(t), value=x=>byTable ? leaguePlace(t,x.id) : -(x.power||70);
  return {t,part,byTable,m:[...currentRoundMatches(t)].sort((a,b)=>value(a.home)+value(a.away)-value(b.home)-value(b.away))[0]};
}
// ---------- O time da pessoa ----------
// Trocar de time encerra a carreira, que fica guardada.
function setMyTeam(s,id){ if(s.career && s.career.id!==id) endCareer(s); if(s.teams[id]) s.myTeam=id; else delete s.myTeam; }
function myTeamOf(t){ const s=t?.cfg.season && data.seasons.find(x=>x.id===t.cfg.season.id); return s && s.teams[s.myTeam] ? s.myTeam : null; }
// A meta do ano sai da força do time dentro da divisão dele e do que a divisão oferece.
// { kind, limit, division }: "title", "up", "playoff", "berth", "half" ou "safe"; limit é a pior posição que cumpre a meta.
// Na carreira, vale a meta que a pessoa escolheu para o ano.
function seasonGoal(s,id){ return s.career?.id===id && s.career.goal || boardGoal(s,id); }
function boardGoal(s,id){
  const i=s.divisions.findIndex(d=>d.ids.includes(id)); if(i<0) return null;
  const d=s.divisions[i], n=d.ids.length, up=i?d.up:0, down=s.divisions[i+1]?.up||0, spots=i?0:s.cups.find(c=>c.kind==="continental")?.spots||0;
  const rank=[...d.ids].sort((a,b)=>s.teams[b].power-s.teams[a].power || s.teams[a].name.localeCompare(s.teams[b].name)).indexOf(id)+1;
  const goal=(kind,limit)=>({kind,limit,division:i,rank});
  if(down && rank>n-down-3) return goal("safe",n-down);
  if(up && rank<=up+3) return goal("up",d.qualifiers||up);
  if(!i && rank<=3) return goal("title",d.qualifiers||1);
  if(d.qualifiers) return goal("playoff",d.qualifiers);
  if(spots && rank<=spots+3) return goal("berth",spots);
  return goal("half",Math.ceil(n/2));
}
// Como está a meta: "waiting" (nada jogado), "on" ou "off" (com a tabela de agora), "open" (depende do mata-mata), "met" ou "missed".
function goalState(s,id){
  const g=seasonGoal(s,id), t=s.tournaments[g.division], place=leaguePlace(t,id)+1, inside=place<=g.limit, over=t.currentStage!=="league" || t.status==="finished";
  if(!tournamentStarted(t)) return "waiting";
  if(!over) return inside ? "on" : "off";
  if(g.kind!=="title" && g.kind!=="up") return inside ? "met" : "missed";
  const champion=t.champion || (t.cfg.leagueQualifiers && playedFinal(t)?.winner.name), won=champion===s.teams[id].name;
  if(g.kind==="up" ? promotedIds(t).includes(id) || (t.status==="finished" && !t.cfg.leagueQualifiers && inside) : won) return "met";
  if(t.status==="finished" || !inside) return "missed";
  // Sem o título, ainda dá para subir pela disputa de acesso. Quem perdeu um mata-mata não pode mais ser campeão.
  if(g.kind==="up") return t.currentStage==="access" && t.access.some(r=>r.matches.some(m=>m.loser?.id===id)) ? "missed" : "open";
  return champion || t.knockout.some(r=>r.matches.some(m=>m.loser?.id===id)) ? "missed" : "open";
}
// O próximo jogo do time: { t, part, m, also: outra competição na mesma rodada, ou null }. null: o ano dele acabou, ou o adversário ainda não saiu.
function nextGameOf(s,id){
  const own=m=>!m.played && (m.home.id===id || m.away.id===id), league=seasonRound(s)!==null;
  const list=s.tournaments.map((t,part)=>{
    const m=t.status==="finished" ? null : t.currentStage==="league" ? leagueGames(t).find(own)
      : t.currentStage==="groups" ? t.groups.flatMap(g=>g.matches).filter(own).sort((a,b)=>roundNumber(a.stage)-roundNumber(b.stage))[0]
      : allTournamentMatches(t).find(own);
    if(!m) return null;
    const round=t.league ? t.currentStage==="league" ? gameRound(m) : divisionStep(t)+1 : league ? cupNextRound(s,t) : 0;
    return {t,part,m,round};
  }).filter(Boolean).sort((a,b)=>a.round-b.round || a.part-b.part);
  return list.length ? {...list[0],also:list[1]?.round===list[0].round ? list[1] : null} : null;
}
// Força do time em cada temporada de uma liga: { número: força }.
function powerByYear(s,id){
  const out={[s.number]:s.teams[id]?.power ?? s.guests[id]?.power};
  s.history.forEach(h=>h.divisions.forEach(d=>d.rows.forEach(r=>{ if(r[0]===id) out[h.number]=r[1]; })));
  return out;
}
// Correção à mão: vale para os jogos que faltam e vira a nova força original do time.
function setSeasonPower(s,id,value){
  const t=s.teams[id]; if(!t) return;
  t.power=t.base=clamp(Math.round(Number(value))||t.power,1,100);
  updateSeasonTeam(s,id,{power:t.power});
}
// Forças que vêm no Brocket. Times clássicos e Blue Lock repetem nomes de seleções e clubes, por isso ficam de fora.
const POWER_YEAR=2027;
function packPowers(){ return new Map(Object.entries(packs).filter(([k])=>!["classicos","bluelock"].includes(k)).flatMap(([,p])=>p.teams.map(([name,power])=>[teamId(name),power]))); }
// Times da liga, e adversários de fora, que estão com outra força. Os times criados pela pessoa não entram. [{t, now}]
function outdatedPowers(s){
  const known=packPowers(), own=new Set(data.customTeams.map(t=>t.id));
  return [...Object.values(s.teams),...Object.values(s.guests)].map(t=>({t,now:known.get(t.id)})).filter(x=>x.now && !own.has(x.t.id) && (x.now!==x.t.power || x.now!==x.t.base || "original" in x.t));
}
// `original` é a força guardada quando a liga está embaralhada: com as forças da lista, ela deixa de valer.
// Vale para os jogos que faltam. Resultados, divisões, histórico e estilo ficam como estão.
function usePackPowers(s){ outdatedPowers(s).forEach(({t,now})=>{ t.power=t.base=now; delete t.original; updateSeasonTeam(s,t.id,{power:now}); }); }
// Sorteia as forças de agora entre os times da liga: o conjunto é o mesmo, só muda de dono. Os adversários de fora não entram.
// Vale para os jogos que faltam. Ninguém troca de divisão, e o estilo fica com o time.
function shufflePowers(s){
  const teams=Object.values(s.teams), powers=shuffle(teams.map(t=>t.power));
  teams.forEach((t,i)=>{ t.original??=t.base; t.power=t.base=powers[i]; updateSeasonTeam(s,t.id,{power:t.power}); });
}
function powersShuffled(s){ return Object.values(s.teams).some(t=>"original" in t); }
function restorePowers(s){ Object.values(s.teams).filter(t=>"original" in t).forEach(t=>{ t.power=t.base=t.original; delete t.original; updateSeasonTeam(s,t.id,{power:t.power}); }); }
// side: "attack" ou "defense". O estilo novo acompanha o time nas próximas temporadas.
function setSeasonStyle(s,id,side,value){
  const t=s.teams[id]; if(!t) return;
  t.style=styleFor(t,side,value);
  updateSeasonTeam(s,id,{style:t.style});
}
function updateSeasonTeam(s,id,changes){
  s.tournaments?.forEach(x=>[...x.teams,...(x.league?.teams||[]),...x.groups.flatMap(g=>[...g.teams,...g.table]),...allTournamentMatches(x).flatMap(m=>[m.home,m.away])].forEach(y=>{ if(y.id===id) Object.assign(y,changes); }));
}
