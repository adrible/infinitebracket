// Temporadas: divisões ligadas, acesso, rebaixamento e força que muda de um ano para o outro. Sem tela aqui.
//
// Uma liga com temporadas guarda:
//   teams      {id: {id, name, short, crest, source, base, power}}, base é a força para onde o time tende a voltar
//   divisions  [{name, competitionId, ids, up}], da primeira para a última; up é quantos sobem para a divisão de cima
//   tournaments um torneio de pontos corridos por divisão, só da temporada atual
//   history    [{number, divisions: [{name, rows: [[id, força], ...]}]}], na ordem da classificação final

const MAX_POWER_CHANGE=3;
const SEASON_PRESET={name:"Brasileirão",divisions:[{name:"Série A",source:"brasileiros",count:20,up:0},{name:"Série B",source:"brasilB",count:20,up:4},{name:"Série C",source:"brasilC",count:20,up:4}]};

// De onde saem os times de uma divisão: um pacote ou a última edição de um campeonato de pontos corridos.
function leagueCompetitions(){ return data.competitions.filter(c=>c.editions.some(e=>e.leagueTable?.length)); }
function seasonSourceTeams(source){
  const list=Object.values(allPacks()).flatMap(p=>p.teams.map(([name,power,short,crest])=>team(name,power,p.name,short,crest)));
  if(source.startsWith("comp:")){
    const known=new Map([...list.reverse(),...data.customTeams].map(t=>[t.id,t]));
    const last=data.competitions.find(c=>`comp:${c.id}`===source)?.editions.filter(e=>e.leagueTable?.length).at(-1);
    return (last?.leagueTable||[]).map(r=>({...(known.get(slug(r.team)) || team(r.team,70)),name:r.team,id:slug(r.team)}));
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
// spec: { name, number, fixedPower, divisions: [{ name, source, count, up }] }. Devolve { season } ou { error }.
function createSeasons(spec){
  const rows=spec.divisions.map(r=>({...r,name:r.name.trim(),count:Number(r.count),up:Number(r.up)||0}));
  if(!spec.name.trim() || rows.some(r=>!r.name)) return {error:"Dê um nome para a liga e para cada divisão."};
  if(new Set(rows.map(r=>normalizeCompetitionName(r.name))).size<rows.length) return {error:"Cada divisão precisa de um nome diferente."};
  if(new Set(rows.map(r=>r.source).filter(x=>x.startsWith("comp:"))).size<rows.filter(r=>r.source.startsWith("comp:")).length) return {error:"Duas divisões não podem continuar o mesmo campeonato."};
  for(const [i,r] of rows.entries()){
    const moves=(i?r.up:0)+(rows[i+1]?.up||0);
    if(moves>=r.count) return {error:`${r.name}: sobem e caem ${moves} times, mas a divisão tem ${r.count}. Diminua o acesso ou aumente a divisão.`};
  }
  const picked=pickSeasonTeams(rows);
  if(picked.error) return picked;
  const s={id:uid(),name:spec.name.trim(),number:Math.max(1,Math.floor(Number(spec.number)||1)),fixedPower:!!spec.fixedPower,teams:{},divisions:[],tournaments:null,history:[],createdAt:new Date().toISOString()};
  picked.divisions.flat().forEach(t=>{ s.teams[t.id]=compactCrests({id:t.id,name:t.name,short:t.short||"",crest:t.crest||"",source:t.source||"",power:t.power,base:t.power},data.crests); });
  s.divisions=rows.map((r,i)=>({name:r.name,up:i?r.up:0,ids:picked.divisions[i].map(t=>t.id),competitionId:r.source.startsWith("comp:")?r.source.slice(5):""}));
  startSeason(s);
  data.seasons.push(s);
  return {season:s};
}
function seasonDivisionCfg(s,i){
  const d=s.divisions[i], last=s.divisions.length-1;
  // O campeonato pode ter sido apagado entre uma temporada e outra.
  let c=data.competitions.find(x=>x.id===d.competitionId);
  if(!c){ c={id:uid(),name:`${s.name} ${d.name}`,editions:[]}; d.competitionId=c.id; data.competitions.push(c); }
  const cfg={id:uid(),championshipName:c.name,seasonName:`Temporada ${s.number}`,divisionName:"",divisionTier:i===0?"top":i===last?"bottom":"middle",
    promotedCount:d.up,relegatedCount:s.divisions[i+1]?.up||0,saveMode:"history",competitionId:c.id,format:"league",teamCount:d.ids.length,leagueTurns:"double",
    tiePreset:"brasileirao",upset:"medium",realism:"realistic",legs:"single",finalRule:"single",extraTime:true,penalties:true,awayGoals:false,season:{id:s.id,number:s.number,division:i}};
  return {...cfg,name:autoEditionName(cfg)};
}
function startSeason(s){
  s.tournaments=s.divisions.map((d,i)=>{
    const teams=shuffle(d.ids).map(id=>{ const {base,...t}=s.teams[id]; return t; });
    const t={id:uid(),cfg:seasonDivisionCfg(s,i),teams,status:"running",saved:false,champion:null,runnerUp:null,groups:[],knockout:[],league:null,currentStage:"",createdAt:new Date().toISOString()};
    setupLeague(t);
    return t;
  });
}
function seasonFinished(s){ return s.tournaments.every(t=>t.status==="finished"); }
function seasonStarted(s){ return s.tournaments.some(t=>t.league.rounds.some(r=>r.matches.some(m=>m.played))); }
function simulateSeason(s){
  s.tournaments.forEach(t=>{ if(t.status!=="finished"){ playAll(t); saveEdition(t); } });
}

// Quem terminou acima do esperado para a sua força sobe, quem terminou abaixo cai.
// A sorte sai do time e do ano: a prévia da virada e a virada de verdade dão sempre o mesmo número.
function nextPower(s,rows){
  const n=rows.length, expected=new Map([...rows].sort((a,b)=>s.teams[b.id].power-s.teams[a.id].power).map((x,i)=>[x.id,i]));
  return rows.map((x,place)=>{
    const t=s.teams[x.id], surprise=(expected.get(x.id)-place)/Math.max(1,n-1);
    const luck=(crestHash(`${s.id}:${s.number}:${x.id}`)%2001)/1000-1;
    const change=clamp(Math.round(surprise*5+luck+(t.base-t.power)*.25),-MAX_POWER_CHANGE,MAX_POWER_CHANGE);
    return [x.id,clamp(t.power+change,1,100)];
  });
}
// O que acontece se a temporada acabar com as tabelas de agora. Não muda nada.
// { moves: [{id, from, to}], divisions: [[ids]], powers: {id: força} }
function seasonOutcome(s){
  const tables=s.tournaments.map(t=>t.league.table), last=tables.length-1;
  const divisions=tables.map(()=>[]), moves=[];
  tables.forEach((table,i)=>{
    const up=i?s.divisions[i].up:0, down=i<last?s.divisions[i+1].up:0;
    table.forEach((x,pos)=>{
      const to=pos<up ? i-1 : pos>=table.length-down ? i+1 : i;
      divisions[to].push(x.id);
      if(to!==i) moves.push({id:x.id,from:i,to});
    });
  });
  const powers=Object.fromEntries(s.fixedPower ? Object.values(s.teams).map(t=>[t.id,t.power]) : tables.flatMap(t=>nextPower(s,t)));
  return {moves,divisions,powers};
}
function advanceSeason(s){
  if(!seasonFinished(s)) return false;
  const out=seasonOutcome(s);
  s.history.push({number:s.number,divisions:s.tournaments.map((t,i)=>({name:s.divisions[i].name,rows:t.league.table.map(x=>[x.id,s.teams[x.id].power])}))});
  s.divisions.forEach((d,i)=>{ d.ids=out.divisions[i]; });
  Object.entries(out.powers).forEach(([id,p])=>{ s.teams[id].power=p; });
  s.number++;
  startSeason(s);
  return true;
}
// Correção à mão: vale para os jogos que faltam e vira a nova força original do time.
function setSeasonPower(s,id,value){
  const t=s.teams[id]; if(!t) return;
  t.power=t.base=clamp(Math.round(Number(value))||t.power,1,100);
  s.tournaments.forEach(x=>[...x.teams,...x.league.teams,...allTournamentMatches(x).flatMap(m=>[m.home,m.away])].forEach(y=>{ if(y.id===id) y.power=t.power; }));
}
