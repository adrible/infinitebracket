function currentLeagueRoundIndex(t){
  const open=(t?.league?.rounds||[]).flatMap(r=>r.matches).filter(m=>!m.played);
  return open.length ? Math.min(...open.map(gameRound))-1 : Math.max(0,(t?.league?.rounds.length||0)-1);
}
// A rodada em que o jogo cai: a dele ou, se foi adiado, a da data nova.
function gameRound(m){ return m.late ? m.late.to : roundNumber(m.stage); }
// Os jogos dos pontos corridos na ordem em que acontecem: um adiado entra logo antes dos jogos da rodada da data nova.
function leagueGames(t){
  const list=(t.league?.rounds||[]).flatMap(r=>r.matches);
  return list.some(m=>m.late) ? list.sort((a,b)=>gameRound(a)-gameRound(b) || !!b.late-!!a.late) : list;
}

function isPowerOfTwo(n){ return n>0 && (n & (n-1))===0; }
function prevPowerOfTwo(n){ let p=1; while(p*2<n) p*=2; return p; }
function tieCriteria(c){
  const preset=c?.tiePreset || "brasileirao";
  const map={
    brasileirao:["pts","w","gd","gf","gaAsc","draw"],
    grupos:["pts","gd","gf","w","gaAsc","draw"],
    defensivo:["pts","w","gd","gaAsc","gf","draw"]
  };
  return map[preset] || map.brasileirao;
}
function compareRows(a,b,cfg){
  for(const key of tieCriteria(cfg)){
    if(key==="pts" && b.pts!==a.pts) return b.pts-a.pts;
    if(key==="w" && b.w!==a.w) return b.w-a.w;
    if(key==="gd" && b.gd!==a.gd) return b.gd-a.gd;
    if(key==="gf" && b.gf!==a.gf) return b.gf-a.gf;
    if(key==="gaAsc" && a.ga!==b.ga) return a.ga-b.ga;
  }
  return (a.sortSeed||0)-(b.sortSeed||0) || a.name.localeCompare(b.name);
}
function snapshotPositions(t){
  const snap={groups:{},league:{}};
  (t.groups||[]).forEach(g=>(g.table.length?g.table:g.teams).forEach((x,i)=>snap.groups[x.id]=i+1));
  if(t.league) (t.league.table.length?t.league.table:t.league.teams).forEach((x,i)=>snap.league[x.id]=i+1);
  return snap;
}
function applyPositionDeltas(t,before){
  (t.groups||[]).forEach(g=>(g.table.length?g.table:g.teams).forEach((x,i)=>x.posDelta=(before.groups[x.id]||i+1)-(i+1)));
  if(t.league) (t.league.table.length?t.league.table:t.league.teams).forEach((x,i)=>x.posDelta=(before.league[x.id]||i+1)-(i+1));
}
// Quando a chave não fecha, os primeiros da lista entram direto e os demais jogam a preliminar.
function splitPreliminary(teams){
  const cut=isPowerOfTwo(teams.length) ? 0 : 2*prevPowerOfTwo(teams.length)-teams.length;
  return {byes:teams.slice(0,cut),prelim:teams.slice(cut)};
}
function orderForBracket(teams,c){
  if(c.bracketShuffle==="strength"){
    // Os mais fortes pulam a preliminar; nos jogos, o mais forte que resta pega o mais fraco.
    const {byes,prelim}=splitPreliminary([...teams].sort((a,b)=>b.power-a.power)), out=[...byes];
    while(prelim.length){ out.push(prelim.shift()); if(prelim.length) out.push(prelim.pop()); }
    return out;
  }
  // A lista chega da melhor para a pior campanha: só as piores jogam a preliminar.
  if(c.bracketShuffle==="ranking"){ const {byes,prelim}=splitPreliminary(teams); return [...shuffle(byes),...shuffle(prelim)]; }
  return shuffle(teams);
}
// Devolve a lista na ordem dos grupos; splitIntoGroups recorta cada grupo depois.
function orderForGroups(teams,c){
  const count=Math.max(1,Number(c.groupCount)||Math.ceil(teams.length/(Number(c.groupSize)||4)));
  if(c.groupShuffle!=="pots" && c.groupShuffle!=="balanced") return shuffle(teams);
  const sorted=[...teams].sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));
  const groups=Array.from({length:count},()=>[]);
  for(let i=0;i<sorted.length;i+=count){
    // Cada pote dá um time por grupo. Ex.: 32 times em 8 grupos => 4 potes de 8.
    const pot=sorted.slice(i,i+count);
    (c.groupShuffle==="pots"?shuffle(pot):pot).forEach((t,idx)=>groups[idx].push(t));
  }
  return shuffle(groups.map(g=>shuffle(g))).sort((a,b)=>b.length-a.length).flat();
}
// Todos contra todos, em turno único. Devolve as rodadas: { pairs: [[mandante, visitante]], bye }.
// O mando alterna: o time fixo troca de lado a cada rodada, e os outros trocam conforme o lugar na roda.
// Com número ímpar, o lugar fixo fica vazio: quem cai nele descansa.
function roundRobin(teams){
  const ring=teams.length%2 ? [null,...teams] : [...teams];
  const n=ring.length, rounds=[];
  for(let r=0;r<n-1;r++){
    const round={pairs:[],bye:null};
    for(let i=0;i<n/2;i++){
      const a=ring[i], b=ring[n-1-i];
      if(!a||!b) round.bye=a||b;
      else round.pairs.push((i ? i : r)%2 ? [b,a] : [a,b]);
    }
    rounds.push(round); ring.splice(1,0,ring.pop());
  }
  return rounds;
}
function blankStats(t){ return {...t, pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,sortSeed:Math.random()}; }
function roundRobinScheduleDetailed(rows, groupName, double=false){
  const rounds=[], byes=[];
  roundRobin(rows).forEach(({pairs,bye},r)=>{
    const stage=`Grupo ${groupName} - Rodada ${r+1}`;
    rounds.push(shuffle(pairs.map(([a,b])=>newMatch(a,b,stage,true))));
    if(bye) byes.push({stage,team:bye});
  });
  if(double){
    const baseLen=rounds.length;
    const more=rounds.slice(0,baseLen).map((matches,idx)=>matches.map(m=>newMatch(m.away,m.home,`Grupo ${groupName} - Rodada ${baseLen+idx+1}`,true)));
    const moreByes=byes.slice(0,baseLen).map((b,idx)=>({stage:`Grupo ${groupName} - Rodada ${baseLen+idx+1}`, team:b.team}));
    rounds.push(...more); byes.push(...moreByes);
  }
  return {matches:rounds.flat(), byes};
}

// Grupos finais: respeita a montagem manual e completa as vagas restantes.
function completeManualGroups(ordered,c,manual=null){
  const count=Number(c.groupCount)||Math.ceil(c.teamCount/c.groupSize);
  const size=Number(c.groupSize);
  if(!Array.isArray(manual) || !manual.some(g=>g?.length)) return splitIntoGroups(ordered,count);
  const groups=Array.from({length:count},()=>[]);
  const byId=new Map(ordered.map(t=>[t.id,t])), used=new Set();
  manual.slice(0,count).forEach((group,idx)=>(group||[]).forEach(t=>{
    if(!t || !byId.has(t.id) || used.has(t.id) || groups[idx].length>=size) return;
    groups[idx].push(byId.get(t.id));
    used.add(t.id);
  }));
  ordered.filter(t=>!used.has(t.id)).forEach(t=>{
    groups.reduce((best,g)=>g.length<best.length?g:best).push(t);
  });
  return groups;
}

function setupGroups(t,manual=null){
  const c=t.cfg;
  completeManualGroups([...t.teams],c,manual).forEach((source,idx)=>{
    const g={ name:String.fromCharCode(65+idx), teams:source.map((team,seed)=>({...blankStats(team),sortSeed:idx*100+seed})), matches:[], table:[] };
    const sched=roundRobinScheduleDetailed(g.teams,g.name,c.groupTurns==="double");
    g.matches=sched.matches; g.byes=sched.byes;
    g.table=[...g.teams]; t.groups.push(g);
  });
  t.currentStage="groups";
}
// Depois dos grupos os times chegam ordenados por campanha; no mata-mata direto, pela ordem do sorteio.
function setupKnockout(t, orderedTeams){
  const seeded=t.cfg.format!=="playoffs";
  const teams=orderedTeams.filter(Boolean);
  if(teams.length<2) return;
  const round=(name,pairs)=>({name, matches:pairs.map(([a,b])=>knockoutMatch(t,a,b,name))});
  t.currentStage="knockout";
  if(isPowerOfTwo(teams.length)){
    t.knockout=[round(roundName(teams.length), seeded?seededPairs(teams):sequentialPairs(teams))];
    t.autoAdjustment=null;
    return;
  }
  const {byes,prelim}=splitPreliminary(teams);
  t.knockout=[{...round("Rodada preliminar", seeded?seededPairs(prelim):sequentialPairs(prelim)), byes}];
  t.autoAdjustment={classified:teams.length,target:prevPowerOfTwo(teams.length),byes:byes.length,prelimTeams:prelim.length,prelimWinners:prelim.length/2};
}
function setupLeague(t){
  const teams=t.teams.map(blankStats);
  const rounds=roundRobin(teams).map(({pairs},r)=>({name:`Rodada ${r+1}`,matches:shuffle(pairs.map(([a,b])=>newMatch(a,b,`Rodada ${r+1}`,true)))}));
  if(t.cfg.leagueTurns==="double"){
    const second=rounds.map((r,i)=>({name:`Rodada ${rounds.length+i+1}`,matches:r.matches.map(m=>newMatch(m.away,m.home,`Rodada ${rounds.length+i+1}`,true))}));
    rounds.push(...second);
  }
  t.league={teams,table:[...teams],rounds}; t.currentStage="league";
}
function newMatch(home,away,stage,allowDraw){ return { id:uid(), home, away, stage, allowDraw, played:false, homeGoals:null, awayGoals:null, winner:null, loser:null, meta:"" }; }
function roundName(size){ return size===2?"Final":size===4?"Semifinal":size===8?"Quartas":size===16?"Oitavas":`Fase ${size}`; }

function allTournamentMatches(t){ return [...leagueGames(t), ...(t.groups||[]).flatMap(g=>g.matches), ...(t.knockout||[]).flatMap(r=>r.matches), ...(t.access||[]).flatMap(r=>r.matches)]; }
// Em ida e volta, todos jogam a ida antes da primeira volta. Entre as duas, m.legs guarda só a ida e m.played continua falso.
function hasScore(m){ return m.played || m.legs?.length>0; }
function sameLeg(open){ const first=open.filter(m=>!hasScore(m)); return first.length ? first : open; }
function nextPlayable(t){ return sameLeg(allTournamentMatches(t).filter(m=>!m.played))[0]; }
function currentRoundMatches(t){
  if(!t) return [];
  if(t.currentStage==="groups"){
    const open=t.groups.flatMap(g=>g.matches.filter(m=>!m.played));
    const current=Math.min(...open.map(m=>roundNumber(m.stage)));
    return open.filter(m=>roundNumber(m.stage)===current);
  }
  if(t.currentStage==="league"){ const round=currentLeagueRoundIndex(t)+1; return leagueGames(t).filter(m=>!m.played && gameRound(m)===round); }
  const rounds=t.currentStage==="knockout" ? t.knockout : t.currentStage==="access" ? t.access : [];
  return sameLeg((rounds||[]).find(r=>r.matches.some(m=>!m.played))?.matches.filter(m=>!m.played) || []);
}
// Quantos passam, pelos tamanhos dos grupos: cada grupo cede no máximo uma vaga adicional.
function qualifiedCount(sizes,c){
  const per=clamp(Number(c.qualifiersPerGroup)||2,0,99), extra=Number(c.bestExtraQualifiers)||0;
  return sizes.reduce((n,size)=>n+Math.min(size,per),0)+Math.min(extra,sizes.filter(size=>size>per).length);
}
function rankedQualifiedFromGroups(t){
  t.groups.forEach(g=>sortGroup(g,t.cfg));
  const q=[];
  const per=clamp(Number(t.cfg.qualifiersPerGroup)||2,0,99);
  const extra=Number(t.cfg.bestExtraQualifiers)||0;
  const extras=[];
  t.groups.forEach(g=>{
    g.table.slice(0,per).forEach((tm,i)=>q.push({...tm, group:g.name, pos:i+1}));
    if(extra>0){
      const cand=g.table[per];
      if(cand) extras.push({...cand, group:g.name, pos:per+1});
    }
  });
  extras.sort((a,b)=>compareRows(a,b,t.cfg));
  extras.slice(0,extra).forEach(tm=>q.push({...tm, extraQualified:true}));
  q.sort((a,b)=> a.pos-b.pos || compareRows(a,b,t.cfg));
  q.forEach((x,i)=>x.sortSeed=i+1);
  t.autoAdjustment={classified:q.length, groups:t.groups.length, perGroup:per, extraQualified:Math.min(extra,extras.length)};
  return q;
}
function advanceIfNeeded(t){
  if(t.currentStage==="groups" && t.groups.every(g=>g.matches.every(m=>m.played))){
    const qualified=rankedQualifiedFromGroups(t);
    if(qualified.length<2){
      const table=t.groups[0].table;
      finishTournament(t,{winner:table[0],loser:table[1]});
      return;
    }
    setupKnockout(t, qualified);
  }
  if(t.currentStage==="knockout"){
    const last=t.knockout.at(-1); if(last && last.matches.every(m=>m.played)){
      if(last.matches.length===1 && !last.byes?.length){ if(!startAccess(t)) finishTournament(t,last.matches[0]); return; }
      const winners=last.matches.map(m=>m.winner).filter(Boolean);
      const teams=[...(last.byes||[]),...winners], name=roundName(teams.length);
      // cfg.redraw: cada fase tem um sorteio novo, sem chave definida antes.
      const pairs=t.cfg.redraw ? sequentialPairs(shuffle(teams)) : !last.byes?.length ? sequentialPairs(teams) : t.cfg.format!=="playoffs" ? seededPairs(teams) : sequentialPairs(shuffle(teams));
      t.knockout.push({name, matches:pairs.map(([a,b])=>knockoutMatch(t,a,b,name))});
    }
  }
  if(t.currentStage==="access") advanceAccess(t);
  if(t.currentStage==="league" && t.league.rounds.every(r=>r.matches.every(m=>m.played))){
    sortLeague(t);
    if(t.cfg.leagueQualifiers){ setupKnockout(t,leagueQualified(t)); return; }
    finishTournament(t,{winner:t.league.table[0], loser:t.league.table[1]});
  }
}

// ---------- Pontos corridos com mata-mata e disputa de acesso ----------
// cfg.leagueQualifiers: quantos passam da tabela para o mata-mata. Sem ele, o líder da tabela é o campeão.
// Em uma divisão com acesso sobem o líder da tabela, o campeão e quem vencer a disputa (t.access), até completar cfg.promotedCount.
function leagueQualified(t){ return t.league.table.slice(0,t.cfg.leagueQualifiers).map(x=>t.teams.find(y=>y.id===x.id)); }
// A melhor campanha: quem terminou em 1º na tabela que leva ao mata-mata. Não é o título. null: a primeira fase não acabou, ou o líder já é o campeão.
function bestCampaign(t){ return t?.league && t.cfg.leagueQualifiers && (t.archived || t.status==="finished" || t.currentStage!=="league") ? t.league.table[0]||null : null; }
function leaguePlace(t,id){ return t.league.table.findIndex(x=>x.id===id); }
// Em ida e volta, a melhor campanha da tabela joga a segunda partida em casa.
function knockoutMatch(t,a,b,stage){
  if(!t.cfg.leagueQualifiers) return newMatch(a,b,stage,false);
  const [best,other]=leaguePlace(t,a.id)<leaguePlace(t,b.id) ? [a,b] : [b,a];
  return t.cfg.legs==="two" && !isFinalStage(stage) ? newMatch(other,best,stage,false) : newMatch(best,other,stage,false);
}
function isAccessStage(stage){ return /^Acesso \d+$/.test(stage||""); }
function playedFinal(t){ const r=t.knockout.at(-1); return r?.matches.length===1 && !r.byes?.length && r.matches[0].played ? r.matches[0] : null; }
// Quem já tem vaga sem depender da disputa.
function directAccess(t){
  const final=playedFinal(t), up=Number(t.cfg.promotedCount)||0;
  return !up ? [] : [...new Set([up>1&&t.league.table[0]?.id,final?.winner.id].filter(Boolean))];
}
function accessSpots(t){ return Math.max(0,(Number(t.cfg.promotedCount)||0)-directAccess(t).length); }
// Do 2º ao 4º da tabela e do mata-mata, sem quem já subiu. Quem está nas duas listas entra uma vez.
function accessEntrants(t){
  const semis=t.knockout.at(-2)?.matches.map(m=>m.loser.id)||[], out=new Set(directAccess(t));
  return [...new Set([...t.league.table.slice(1,4).map(x=>x.id),playedFinal(t).loser.id,...semis])].filter(id=>!out.has(id));
}
function startAccess(t){
  if(!t.cfg.leagueQualifiers || !accessSpots(t)) return false;
  t.access=[]; t.currentStage="access";
  addAccessRound(t,accessEntrants(t));
  return true;
}
// Colocação no mata-mata: campeão 1, vice 2, semifinal 3, quartas 5. Quem cai na mesma fase divide a colocação. null: não jogou.
function knockoutPlace(t,id){
  if(playedFinal(t)?.winner.id===id) return 1;
  const out=t.knockout.find(r=>r.matches.some(m=>m.loser?.id===id));
  return out ? out.matches.length+(out.byes?.length||0)+1 : null;
}
// Campanha para a disputa de acesso: média das colocações na primeira fase e no mata-mata. Quanto menor, melhor.
function accessCampaign(t,id){
  const league=leaguePlace(t,id)+1, knockout=knockoutPlace(t,id);
  return {id,league,knockout,average:(league+(knockout??league))/2};
}
// Da melhor para a pior. Na média igual, vale a posição na tabela.
function rankAccess(t,ids){ return ids.map(id=>accessCampaign(t,id)).sort((a,b)=>a.average-b.average || a.league-b.league); }
// A cada fase, a melhor campanha pega a pior e joga em casa. Se a chave não fecha, os melhores esperam.
function addAccessRound(t,ids){
  const teams=rankAccess(t,[...ids]).map(c=>t.teams.find(x=>x.id===c.id)), {byes,prelim}=splitPreliminary(teams);
  const stage=`Acesso ${t.access.length+1}`;
  t.access.push({name:stage,matches:seededPairs(prelim).map(([a,b])=>newMatch(a,b,stage,false)),...(byes.length?{byes}:{})});
}
function accessLeft(t){ const r=t.access?.at(-1); return r?.matches.every(m=>m.played) ? [...(r.byes||[]),...r.matches.map(m=>m.winner)].map(x=>x.id) : []; }
function advanceAccess(t){
  const left=accessLeft(t); if(!left.length) return;
  if(left.length<=accessSpots(t)) finishTournament(t,playedFinal(t));
  else addAccessRound(t,left);
}
// Quem já garantiu a subida. Antes do fim, o líder da tabela aparece porque é quem está com a vaga.
function promotedIds(t){
  if(t.archived) return t.promoted||[];
  const left=t.access ? accessLeft(t) : [];
  return [...directAccess(t),...(left.length && left.length<=accessSpots(t) ? left : [])];
}
// ---------- Vaga garantida antes do fim ----------
// Um time garante uma das "spots" primeiras posições quando não existe resultado possível, nos jogos que faltam,
// que ponha "spots" adversários na frente dele. A conta supõe o pior: ele perde tudo, e os adversários vencem todo jogo
// que não é entre eles. Nos jogos entre eles, testa vitória de cada lado e empate. O saldo pode virar enquanto houver jogo.
const CLINCH_TRIES=20000; // se a conta passar disso, a vaga ainda não é anunciada
function clinchedIds(rows,open,spots,cfg){
  const games=new Map(rows.map(x=>[x.id,0]));
  open.forEach(m=>[m.home.id,m.away.id].forEach(id=>games.set(id,games.get(id)+1)));
  const winsFirst=tieCriteria(cfg)[1]==="w";
  return [...rows].sort((a,b)=>compareRows(a,b,cfg)).slice(0,spots).filter(x=>{
    const ahead=y=>{
      if(y.pts!==x.pts) return y.pts>x.pts;
      if(winsFirst && y.w!==x.w) return y.w>x.w;
      return games.get(x.id)+games.get(y.id)>0 || compareRows(y,x,cfg)<0;
    };
    const rivals=rows.filter(y=>y.id!==x.id).map(y=>({...y,pts:y.pts+3*games.get(y.id),w:y.w+games.get(y.id)})).filter(ahead).sort((a,b)=>b.pts-a.pts);
    let tries=0;
    // Cada jogo entre dois escolhidos tira pontos de um deles, ou dos dois.
    const fits=(group,left)=>{
      if(tries++>CLINCH_TRIES) return true;
      if(!group.every(ahead)) return false;
      if(!left.length) return true;
      const [m,...rest]=left, drop=lost=>group.map(y=>lost[y.id]?{...y,pts:y.pts-lost[y.id],w:y.w-1}:y);
      return [{[m.away.id]:3},{[m.home.id]:3},{[m.home.id]:2,[m.away.id]:2}].some(lost=>fits(drop(lost),rest));
    };
    const canPass=(ids,from)=>{
      const group=rivals.filter(y=>ids.includes(y.id));
      if(!fits(group,open.filter(m=>ids.includes(m.home.id) && ids.includes(m.away.id)))) return false;
      return ids.length===spots || rivals.slice(from).some((y,i)=>canPass([...ids,y.id],from+i+1));
    };
    return !canPass([],0);
  }).map(x=>x.id);
}
// O que já está garantido nos pontos corridos antes da última rodada, contando a rodada em que se garantiu.
// { round, total, leader: {id, round} ou null, access: [ids que garantiram o acesso nesta rodada] }, ou null fora dessa fase.
function leagueClinches(t){
  const rounds=t.league?.rounds||[], round=rounds.findLastIndex(r=>r.matches.some(m=>m.played))+1;
  if(t.currentStage!=="league" || t.status==="finished" || !round) return null;
  // n: conta só os jogos das primeiras n rodadas.
  const at=(n,spots)=>{
    const all=leagueGames(t).map(m=>[m,m.played && gameRound(m)<=n]), rows=t.league.teams.map(x=>({...x,pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0}));
    all.forEach(([m,counts])=>{ if(counts) applyStats(rows,m); });
    losePoints(t,rows,n);
    rows.forEach(x=>x.gd=x.gf-x.ga);
    return clinchedIds(rows,all.filter(x=>!x[1]).map(x=>x[0]),spots,t.cfg);
  };
  const [id]=at(round,1);
  let since=round;
  while(id && since>1 && at(since-1,1)[0]===id) since--;
  const up=t.cfg.leagueQualifiers || (t.cfg.divisionTier||"top")==="top" ? 0 : Number(t.cfg.promotedCount)||0;
  const now=up ? at(round,up) : [], before=now.length && round>1 ? at(round-1,up) : [];
  return {round,total:rounds.length,leader:id?{id,round:since}:null,access:now.filter(x=>!before.includes(x))};
}
function finishTournament(t, finalMatch){
  t.status="finished"; t.champion=finalMatch.winner.name; t.runnerUp=finalMatch.loser?.name || "—"; t.finishedAt=new Date().toISOString();
}
function playGroupOrLeague(a,b,c,form){ const r=playSingle(a,b,c,{form}); return {...r,winner:r.homeGoals===r.awayGoals?null:(r.homeGoals>r.awayGoals?a:b),loser:r.homeGoals===r.awayGoals?null:(r.homeGoals>r.awayGoals?b:a),meta:""}; }
function twoLegMeta(a,b,l1,l2Home,l2Away,notes=[]){
  return notes.join(" • ");
}
function legDetail(home,away,hg,ag){
  return {home, away, homeGoals:hg, awayGoals:ag};
}

// first: a ida já jogada. Sem ela, joga os dois jogos.
function playKnockout(a,b,c,isFinal,form,first){
  const two = c.legs==="two" && !(isFinal && c.finalRule==="single");
  if(!two){
    const context={neutral:isFinal,form};   // final em jogo único: campo neutro
    let r=playSingle(a,b,c,context), hg=r.homeGoals, ag=r.awayGoals;
    let meta="Jogo único";
    let usedET=false;
    if(hg===ag && c.extraTime){
      const et=extraGoals(a,b,c,context);
      hg+=et.homeGoals; ag+=et.awayGoals;
      usedET=true;
      meta="A.P.";
    }
    if(hg===ag && c.penalties){
      const p=pens(a,b);
      const win=p.winA;
      meta=[usedET?"A.P.":"","pênaltis"].filter(Boolean).join(" • ");
      return {homeGoals:hg,awayGoals:ag,winner:win?a:b,loser:win?b:a,meta,pens:p};
    }
    if(hg===ag){
      const win=Math.random()+(((a.power||70)-(b.power||70))/180)>.5;
      if(win) hg++; else ag++;
      meta=usedET?"A.P.":"desempate";
    }
    const win=hg>ag;
    return {homeGoals:hg,awayGoals:ag,winner:win?a:b,loser:win?b:a,meta};
  }

  const l1=first||playSingle(a,b,c,{form}), l2=playSingle(b,a,c,{form});
  let l2Home=l2.homeGoals, l2Away=l2.awayGoals; // volta: casa é b, visitante é a
  let ga=l1.homeGoals+l2Away, gb=l1.awayGoals+l2Home;
  let usedET=false;

  if(ga===gb && c.awayGoals){
    const awayA=l2Away, awayB=l1.awayGoals;
    if(awayA!==awayB){
      const meta = twoLegMeta(a,b,l1,l2Home,l2Away,["gol fora"]);
      const legs=[legDetail(a,b,l1.homeGoals,l1.awayGoals),legDetail(b,a,l2Home,l2Away)];
      const win=awayA>awayB;
      return {homeGoals:ga,awayGoals:gb,winner:win?a:b,loser:win?b:a,meta,legs};
    }
  }

  if(ga===gb && c.extraTime){
    const et=extraGoals(b,a,c,{form});   // a prorrogação é na casa de quem joga a volta
    l2Away+=et.awayGoals;
    l2Home+=et.homeGoals;
    ga+=et.awayGoals;
    gb+=et.homeGoals;
    usedET=true;
  }

  let meta = twoLegMeta(a,b,l1,l2Home,l2Away,usedET ? ["A.P."] : []);
  let legs=[legDetail(a,b,l1.homeGoals,l1.awayGoals),legDetail(b,a,l2Home,l2Away)];

  if(ga===gb && c.penalties){
    const p=pens(a,b);
    meta = twoLegMeta(a,b,l1,l2Home,l2Away,[
      ...(usedET ? ["A.P."] : []),
      "pênaltis"
    ]);
    legs=[legDetail(a,b,l1.homeGoals,l1.awayGoals),legDetail(b,a,l2Home,l2Away)];
    const win=p.winA;
    return {homeGoals:ga,awayGoals:gb,winner:win?a:b,loser:win?b:a,meta,pens:p,legs};
  }
  if(ga===gb){
    const win=Math.random()+(((a.power||70)-(b.power||70))/180)>.5;
    if(win){ ga++; l2Away++; } else { gb++; l2Home++; }
    meta = twoLegMeta(a,b,l1,l2Home,l2Away,[...(usedET ? ["A.P."] : []),"desempate"]);
    legs=[legDetail(a,b,l1.homeGoals,l1.awayGoals),legDetail(b,a,l2Home,l2Away)];
  }
  legs=[legDetail(a,b,l1.homeGoals,l1.awayGoals),legDetail(b,a,l2Home,l2Away)];
  const win=ga>gb;
  return {homeGoals:ga,awayGoals:gb,winner:win?a:b,loser:win?b:a,meta,legs};
}

// ---------- Motor de placares ----------
// Os números foram ajustados com o Brasileirão e conferidos com a Premier League: "Média" e "Realista" ficam perto deles.
// weight: quanto pesa cada ponto de diferença de força. luck: quanto o dia do time muda os gols esperados.
const UPSET_LEVELS={low:{weight:.052,luck:0},medium:{weight:.04,luck:.05},high:{weight:.028,luck:.15},chaos:{weight:.014,luck:.25}};
const SCORE_LEVELS={realistic:{goals:1.19,luck:0},normal:{goals:1.32,luck:.05},chaotic:{goals:1.55,luck:.2}};
const HOME_EDGE=.19, MAX_GOALS=9, AUTO_STYLE=4, MAX_STYLE=15;
function upsetLevel(c){ return UPSET_LEVELS[c?.upset] || UPSET_LEVELS.medium; }
function scoreLevel(c){ return SCORE_LEVELS[c?.realism] || SCORE_LEVELS.realistic; }

// Estilo: quantos pontos o ataque fica acima da força; a defesa fica o mesmo tanto abaixo.
// Sem correção à mão, sai do nome do time e é sempre o mesmo.
function teamStyle(t){
  if(Number.isFinite(t.style)) return clamp(t.style,-MAX_STYLE,MAX_STYLE);
  return Math.round(((crestHash(`estilo:${slug(t.name)}`)%2001)/1000-1)*AUTO_STYLE);
}
function teamAttack(t){ return (t.power||70)+teamStyle(t); }
function teamDefense(t){ return (t.power||70)-teamStyle(t); }
// Corrigir um lado move o outro, porque a média dos dois é a força.
function styleFor(t,side,value){
  const power=t.power||70, n=Number(value);
  if(`${value}`.trim()==="" || !Number.isFinite(n)) return teamStyle(t);
  return clamp(Math.round(side==="attack" ? n-power : power-n),-MAX_STYLE,MAX_STYLE);
}

// Fase: média de pontos acima ou abaixo do esperado nos últimos jogos do campeonato, em pontos de força.
// Sai sempre dos resultados, então não é gravada e acompanha as correções à mão.
const FORM_GAMES=5, FORM_WEIGHT=2.5, MAX_FORM=3, FORM_MARK=2;
function expectedPoints(a,b,c,neutral){ return clamp(1.37+(neutral?0:.32)+((a.power||70)-(b.power||70))*upsetLevel(c).weight*1.6,.2,2.75); }
function teamForms(t){
  const last=new Map();
  const add=(team,surprise)=>{ const list=last.get(team.id)||[]; list.push(surprise); if(list.length>FORM_GAMES) list.shift(); last.set(team.id,list); };
  const points=(x,y)=>x>y?3:x===y?1:0;
  allTournamentMatches(t).filter(hasScore).forEach(m=>(m.legs?.length ? m.legs : [m]).forEach(g=>{
    const neutral=g===m && isFinalStage(m.stage);
    add(g.home,points(g.homeGoals,g.awayGoals)-expectedPoints(g.home,g.away,t.cfg,neutral));
    add(g.away,points(g.awayGoals,g.homeGoals)-(neutral?expectedPoints(g.away,g.home,t.cfg,true):2.74-expectedPoints(g.home,g.away,t.cfg,false)));
  }));
  return new Map([...last].map(([id,list])=>[id,clamp(list.reduce((x,y)=>x+y,0)/FORM_GAMES*FORM_WEIGHT,-MAX_FORM,MAX_FORM)]));
}
// Ano do time: nas ligas e temporadas, cada time rende um pouco acima ou abaixo da força durante o ano todo.
// Sai do ano e do nome, então é igual nas copas da mesma temporada e não é gravado.
// Nas temporadas, um ano carrega boa parte do anterior: um campeão perde o embalo aos poucos, não de uma vez.
// Um ano ruim pesa mais do que um ano bom: nas ligas de verdade, o último fica mais longe do meio do que o campeão.
const GOOD_YEAR=3, BAD_YEAR=5, YEAR_CARRY=.85, YEAR_MEMORY=12;
const yearBoosts=new Map(); // contas já feitas: a mesma temporada pergunta por cada time em toda rodada
function yearLuck(key){
  const luck=i=>(crestHash(`ano:${i}:${key}`)%10007+.5)/10007;
  return Math.sqrt(-2*Math.log(luck(1)))*Math.cos(2*Math.PI*luck(2));
}
function yearBoost(t,team){
  const s=t.cfg.season;
  if(!s && t.cfg.format!=="league") return 0;
  const key=`${s?`${s.id}:${s.number}`:t.id||""}:${team.id}`;
  if(yearBoosts.has(key)) return yearBoosts.get(key);
  let year=0, total=0;
  if(s) for(let k=0;k<YEAR_MEMORY;k++){ const part=YEAR_CARRY**k; year+=part*yearLuck(`${s.id}:${s.number-k}:${team.id}`); total+=part*part; }
  else{ year=yearLuck(key); total=1; }
  year=clamp(year/Math.sqrt(total),-2.5,2);
  const boost=year*(year>0?GOOD_YEAR:BAD_YEAR);
  yearBoosts.set(key,boost);
  return boost;
}
// O que soma na força de cada time nesta partida: a fase e o ano.
function matchBoosts(t){
  const forms=teamForms(t);
  return new Map(t.teams.map(x=>[x.id,(forms.get(x.id)||0)+yearBoost(t,x)]));
}
function formMark(value){ return value>=FORM_MARK ? "good" : value<=-FORM_MARK ? "bad" : ""; }

// Clássicos: rivalidades conhecidas, pelo nome do time. Em cada grupo, todos são rivais de todos.
// Nos clássicos de verdade, jogar em casa ajuda um terço a menos e saem menos gols. O favorito pesa quase igual.
const DERBY_EDGE=HOME_EDGE*2/3, DERBY_GOALS=.94;
const DERBIES=`Flamengo/Fluminense/Vasco/Botafogo; Corinthians/Palmeiras/São Paulo/Santos; Grêmio/Internacional; Atlético-MG/Cruzeiro/América-MG; Athletico-PR/Coritiba; Bahia/Vitória; Ceará/Fortaleza;
Sport/Náutico/Santa Cruz; Goiás/Vila Nova/Atlético-GO; Avaí/Figueirense; Remo/Paysandu; Guarani/Ponte Preta; CRB/CSA; ABC/América-RN; Juventude/Caxias;
Arsenal/Tottenham/Chelsea; Liverpool/Everton; Liverpool/Manchester United; Manchester United/Manchester City; Manchester United/Leeds United; Newcastle/Sunderland; Chelsea/Fulham; Fulham/Brentford; Brighton/Crystal Palace;
Real Madrid/Barcelona; Real Madrid/Atlético de Madrid; Barcelona/Espanyol; Sevilla/Betis; Athletic Bilbao/Real Sociedad; Valencia/Levante; Celta de Vigo/Deportivo La Coruña;
Milan/Inter de Milão; Juventus/Inter de Milão; Juventus/Torino; Roma/Lazio;
Borussia Dortmund/Schalke 04; Borussia Dortmund/Bayern München; Hamburgo/Werder Bremen; Colônia/Borussia Mönchengladbach; Colônia/Bayer Leverkusen;
PSG/Marseille; PSG/Paris FC; Lille/Lens; Nice/Monaco; Benfica/Porto/Sporting; Ajax/Feyenoord/PSV; Celtic/Rangers; Galatasaray/Fenerbahçe;
Boca Juniors/River Plate; Independiente/Racing; Peñarol/Nacional-URU; Colo-Colo/Universidad de Chile; Olimpia/Cerro Porteño; Atlético Nacional/Millonarios; Universitario/Sporting Cristal;
América-MEX/Chivas; América-MEX/Cruz Azul; Monterrey/Tigres; Saprissa/Alajuelense; Al Ahly/Zamalek; Wydad Casablanca/Raja Casablanca; Simba SC/Young Africans; Al Hilal/Al Nassr; Al Ittihad/Al Ahli; Ulsan HD/Jeonbuk Hyundai;
Brasil/Argentina; Argentina/Uruguai; Brasil/Uruguai; Inglaterra/Escócia; Inglaterra/Alemanha; Holanda/Alemanha; Holanda/Bélgica; Espanha/Portugal; Estados Unidos/México; Japão/Coreia do Sul`.split(";").map(g=>g.trim().split("/"));
const derbyRivals=new Map();
DERBIES.forEach(g=>g.forEach(x=>derbyRivals.set(x,new Set([...(derbyRivals.get(x)||[]),...g.filter(y=>y!==x)]))));
function isDerby(a,b){ return !!derbyRivals.get(a?.name)?.has(b?.name); }

// Gols esperados de cada lado. context: { neutral, form }, form é o mapa de matchBoosts.
function expectedGoals(a,b,c,{neutral=false,form}={}){
  const w=upsetLevel(c).weight, derby=isDerby(a,b), edge=neutral?0:derby?DERBY_EDGE:HOME_EDGE, phase=(form?.get(a.id)||0)-(form?.get(b.id)||0);
  const base=scoreLevel(c).goals*(derby?DERBY_GOALS:1), goals=(attack,defense,extra)=>base*Math.exp(w*(attack-defense)+extra);
  return {home:goals(teamAttack(a),teamDefense(b),w*phase+edge),away:goals(teamAttack(b),teamDefense(a),-w*phase-edge)};
}
function gaussian(){ return Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random()); }
function playSingle(a,b,c,context){
  const x=expectedGoals(a,b,c,context), luck=upsetLevel(c).luck+scoreLevel(c).luck;
  const score=goals=>clamp(poisson(goals*Math.exp(gaussian()*luck)),0,MAX_GOALS);
  return {homeGoals:score(x.home),awayGoals:score(x.away)};
}
function poisson(lambda){
  const L=Math.exp(-clamp(lambda,.05,12));
  let k=0, p=1;
  do{ k++; p*=Math.random(); }while(p>L);
  return k-1;
}
// Meia hora de jogo, com times cansados: cerca de um quinto dos gols de uma partida.
function extraGoals(a,b,c,context){
  const x=expectedGoals(a,b,c,context), score=goals=>clamp(poisson(goals*.2),0,3);
  return {homeGoals:score(x.home),awayGoals:score(x.away)};
}
// Disputa de pênaltis cobrança a cobrança: cinco para cada lado, parando quando não dá mais para alcançar,
// e depois alternadas. A força decide só quem vence; a cobrança entra três vezes em quatro.
function pens(a,b){
  const bias=((a.power||70)-(b.power||70))/220, winA=Math.random()+bias>.5, goals=[0,0], kicks=[0,0];
  const left=i=>Math.max(0,5-kicks[i]), decided=()=>goals[0]>goals[1]+left(1) || goals[1]>goals[0]+left(0);
  for(let i=0;!(decided() && (kicks[0]<=5 && kicks[1]<=5 || kicks[0]===kicks[1]));i=1-i){ kicks[i]++; if(Math.random()<.75) goals[i]++; }
  const hi=Math.max(...goals), lo=Math.min(...goals);
  return winA?{a:hi,b:lo,winA}:{a:lo,b:hi,winA};
}
function updateLeagueTable(t,m){ applyStats(t.league.teams,m); sortLeague(t); }
function sortLeague(t){ t.league.teams.forEach(x=>x.gd=x.gf-x.ga); t.league.table=[...t.league.teams].sort((a,b)=>compareRows(a,b,t.cfg)); }
function updateGroupTable(t,m){ const g=t.groups.find(x=>x.matches.some(mm=>mm.id===m.id)); if(!g) return; applyStats(g.teams,m); sortGroup(g,t.cfg); }
function sortGroup(g,cfg){ g.teams.forEach(x=>x.gd=x.gf-x.ga); g.table=[...g.teams].sort((a,b)=>compareRows(a,b,cfg)); }
function applyStats(rows,m){ const h=rows.find(x=>x.id===m.home.id), a=rows.find(x=>x.id===m.away.id); h.gf+=m.homeGoals; h.ga+=m.awayGoals; a.gf+=m.awayGoals; a.ga+=m.homeGoals; if(m.homeGoals>m.awayGoals){h.pts+=3;h.w++;a.l++;} else if(m.homeGoals<m.awayGoals){a.pts+=3;a.w++;h.l++;} else {h.pts++;a.pts++;h.d++;a.d++;} }

// Tira da tabela os pontos das punições (js/financas.js) dadas até a rodada pedida. x.lost marca a linha de quem perdeu.
function losePoints(t,rows,until=Infinity){
  (t.penalties||[]).filter(p=>p.round<=until).forEach(p=>{ const x=rows.find(r=>r.id===p.id); if(x){ x.pts-=p.points; x.lost=(x.lost||0)+p.points; } });
}
function recalcLeague(t){
  if(!t.league) return;
  t.league.teams.forEach(x=>delete x.lost);
  t.league.teams.forEach(tm=>Object.assign(tm,{pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0}));
  t.league.rounds.flatMap(r=>r.matches).filter(m=>m.played).forEach(m=>applyStats(t.league.teams,m));
  losePoints(t,t.league.teams);
  sortLeague(t);
}

function groupClassificationInfo(t){
  const directIds = new Set();
  const extraIds = new Set();
  const relegatedIds = new Set();
  const per=clamp(Number(t.cfg.qualifiersPerGroup)||2,0,99);
  const extra=Number(t.cfg.bestExtraQualifiers)||0;
  const releg=Number(t.cfg.groupRelegatedCount)||0;
  const extras=[];
  t.groups.forEach(g=>{
    const table=g.table?.length?g.table:g.teams;
    table.slice(0,per).forEach(tm=>directIds.add(tm.id));
    if(extra>0 && table[per]) extras.push({...table[per], group:g.name, pos:per+1});
    if(releg>0) table.slice(Math.max(0,table.length-releg)).forEach(tm=>relegatedIds.add(tm.id));
  });
  extras.sort((a,b)=>compareRows(a,b,t.cfg));
  extras.slice(0,extra).forEach(x=>extraIds.add(x.id));
  return {directIds, extraIds, relegatedIds, per, extra, relegated:releg, isCopa48:Number(t.cfg.teamCount)===48 && Number(t.cfg.groupSize)===4 && t.groups.length===12};
}
// Situação do time na liga: "champion", "promoted", "relegated", "playoff" (vai ao mata-mata) ou "".
function leagueRowTag(t,x,i){
  const cfg=t.cfg||{};
  const n=(t.league?.table||[]).length;
  const tier=cfg.divisionTier||"top";
  const promoted=Number(cfg.promotedCount)||0;
  const relegated=Number(cfg.relegatedCount)||0;
  if(cfg.leagueQualifiers){
    if(promotedIds(t).includes(x.id)) return "promoted";
    if(t.status==="finished" && x.name===t.champion) return "champion";
    if(tier!=="bottom" && relegated>0 && i>=n-relegated) return "relegated";
    return i<cfg.leagueQualifiers ? "playoff" : "";
  }
  // Em divisão com acesso, o campeão conta como promovido.
  if(t.status==="finished" && i===0 && (tier==="top" || !promoted)) return "champion";
  if(tier!=="top" && promoted>0 && i<promoted) return "promoted";
  if(tier!=="bottom" && relegated>0 && i>=n-relegated) return "relegated";
  return "";
}
function normalizeRoundLabel(stage){
  return (stage?.match(/Rodada \d+/)||[stage||"Rodada"])[0];
}

// Quantidade de grupos: cabe todo mundo e nenhum grupo fica vazio ou com um time só.
function groupCountFor(teamCount,groupSize,selected){
  const min=Math.ceil(teamCount/groupSize);
  return Math.max(min, Math.min(Number(selected)||min, Math.floor(teamCount/3)));
}
// Divide uma lista em grupos de tamanhos iguais (diferença máxima de um time).
function splitIntoGroups(teams,count){
  const base=Math.floor(teams.length/count), rest=teams.length%count, groups=[];
  let pos=0;
  for(let i=0;i<count;i++){ const size=base+(i<rest?1:0); groups.push(teams.slice(pos,pos+size)); pos+=size; }
  return groups;
}
// Melhores campanhas contra as piores, evitando times do mesmo grupo quando der.
// A ordem dos confrontos deixa as duas melhores campanhas em lados opostos da chave.
function seededPairs(teams){
  const half=teams.length/2, top=teams.slice(0,half), bottom=teams.slice(half).reverse();
  const clash=(a,b)=>!!a.group && a.group===b.group;
  for(let i=half-1;i>=0;i--){
    if(!clash(top[i],bottom[i])) continue;
    const options=top.map((_,j)=>j).filter(j=>j!==i && !clash(top[i],bottom[j]) && !clash(top[j],bottom[i]));
    if(!options.length) continue;
    const j=options.sort((a,b)=>Math.abs(a-i)-Math.abs(b-i))[0];
    [bottom[i],bottom[j]]=[bottom[j],bottom[i]];
  }
  let order=[0];
  while(order.length<half){ const n=order.length*2; order=order.flatMap(x=>[x,n-1-x]); }
  return order.filter(i=>i<half).map(i=>[top[i],bottom[i]]);
}
function sequentialPairs(teams){
  const pairs=[];
  for(let i=0;i<teams.length;i+=2) pairs.push([teams[i],teams[i+1]]);
  return pairs;
}
function roundNumber(stage){ return Number(stage?.match(/Rodada (\d+)/)?.[1]) || 1; }
// Joga uma partida: em ida e volta, primeiro a ida e, na chamada seguinte, a volta. Quem chama decide quando avançar de fase, salvar e desenhar.
function playMatch(t,m,form){
  if(!m || m.played || t.status==="finished") return;
  if(isTwoLegged(t,m) && !hasScore(m)){
    const g=playSingle(m.home,m.away,t.cfg,{form});
    m.legs=[legDetail(m.home,m.away,g.homeGoals,g.awayGoals)];
    return;
  }
  const result=m.allowDraw ? playGroupOrLeague(m.home,m.away,t.cfg,form) : playKnockout(m.home,m.away,isAccessStage(m.stage)?{...t.cfg,legs:"single"}:t.cfg,isFinalStage(m.stage),form,m.legs?.[0]);
  Object.assign(m,result,{played:true});
  if(t.currentStage==="league") updateLeagueTable(t,m);
  if(t.currentStage==="groups") updateGroupTable(t,m);
}
function playMatches(t,matches){
  const before=snapshotPositions(t), seen=new Set();
  let form=matchBoosts(t);
  matches.forEach(m=>{
    // "Simular grupo" joga várias rodadas de uma vez: a fase é refeita quando um time joga de novo.
    if(seen.has(m.home.id) || seen.has(m.away.id)){ form=matchBoosts(t); seen.clear(); }
    seen.add(m.home.id).add(m.away.id);
    playMatch(t,m,form);
  });
  judgeClubs(t);
  advanceIfNeeded(t);
  applyPositionDeltas(t,before);
}
function playAll(t){
  let guard=0;
  while(t.status!=="finished" && guard++<2000){
    const matches=currentRoundMatches(t);
    if(!matches.length) break;
    playMatches(t,matches);
  }
}
function isTwoLegged(t,m){
  if(m.allowDraw || isAccessStage(m.stage)) return false;
  if(m.played) return m.legs?.length===2;
  return t.cfg.legs==="two" && !(m.stage==="Final" && t.cfg.finalRule==="single");
}
const MAX_MANUAL_GOALS=30;
// Lê o resultado digitado e devolve o placar, o vencedor e a decisão, ou { error }.
// input: { homeGoals, awayGoals, legs, decision, winnerId, homePens, awayPens }
// legs: [ida, volta], cada uma com os gols de quem jogou em casa e fora naquela partida.
function readManualResult(t,m,input){
  const n=v=>Math.max(0,Math.floor(Number(v)||0));
  let hg=n(input.homeGoals), ag=n(input.awayGoals), legs;
  if(input.legs){
    const [first,second]=input.legs.map(l=>({homeGoals:n(l.homeGoals),awayGoals:n(l.awayGoals)}));
    hg=first.homeGoals+second.awayGoals; ag=first.awayGoals+second.homeGoals;
    legs=[legDetail(m.home,m.away,first.homeGoals,first.awayGoals),legDetail(m.away,m.home,second.homeGoals,second.awayGoals)];
  }
  const result={homeGoals:hg,awayGoals:ag,winner:null,loser:null,meta:"",pens:null,legs};
  const win=home=>Object.assign(result,{winner:home?m.home:m.away,loser:home?m.away:m.home});
  if(m.allowDraw) return hg===ag ? result : win(hg>ag);
  const extra=input.decision==="ap" || input.decision==="ap_pens";
  const byPens=input.decision==="pens" || input.decision==="ap_pens";
  // Com vencedor no placar não houve pênaltis: "Prorrogação e pênaltis" sobrou do resultado anterior.
  if(extra && (hg===ag || !byPens)) result.meta="A.P.";
  if(hg!==ag) return win(hg>ag);
  if(legs && t.cfg.awayGoals && input.decision==="normal" && legs[0].awayGoals!==legs[1].awayGoals){
    result.meta="gol fora";
    return win(legs[1].awayGoals>legs[0].awayGoals);
  }
  if(byPens){
    const a=n(input.homePens), b=n(input.awayPens);
    if(a===b) return {error:"Informe um placar de pênaltis com vencedor."};
    result.meta=extra?"A.P. • pênaltis":"pênaltis";
    result.pens={a,b};
    return win(a>b);
  }
  return win(input.winnerId===m.home.id);
}
// Grava um resultado manual e refaz só as fases seguintes que dependem dele.
// Devolve { error } ou { discarded }: quantas partidas já jogadas foram desfeitas.
function applyManualResult(t,id,input){
  const m=allTournamentMatches(t).find(x=>x.id===id);
  if(!m) return {error:"Partida não encontrada."};
  if((input.legs||[input]).some(l=>Math.max(Number(l.homeGoals)||0,Number(l.awayGoals)||0)>MAX_MANUAL_GOALS)) return {error:`Confira o placar: o máximo é ${MAX_MANUAL_GOALS} gols por time em cada jogo.`};
  const result=readManualResult(t,m,input);
  if(result.error) return result;
  const before=snapshotPositions(t);
  const playedLater=rounds=>rounds.flatMap(r=>r.matches).filter(hasScore).length;
  const oldWinnerId=m.winner?.id;
  let discarded=0;

  const dropAccess=()=>{ discarded+=playedLater(t.access||[]); delete t.access; };
  if(t.league?.rounds.some(r=>r.matches.includes(m))){
    const qualified=()=>t.knockout.length ? leagueQualified(t).map(x=>x.id).join() : "", old=qualified();
    Object.assign(m,result,{played:true});
    reviewPenalties(t,m);
    recalcLeague(t);
    judgeClubs(t);
    if(qualified()!==old){
      discarded=playedLater(t.knockout);
      dropAccess();
      reopenTournament(t);
      setupKnockout(t,leagueQualified(t));
    }
  }else if(t.access?.some(r=>r.matches.includes(m))){
    Object.assign(m,result,{played:true});
    if(oldWinnerId && m.winner.id!==oldWinnerId){
      const idx=t.access.findIndex(r=>r.matches.includes(m));
      discarded=playedLater(t.access.slice(idx+1));
      t.access.length=idx+1;
      reopenTournament(t); t.currentStage="access";
    }
  }else if(t.groups.some(g=>g.matches.includes(m))){
    const g=t.groups.find(x=>x.matches.includes(m));
    const adjustment=t.autoAdjustment;
    const signature=()=>rankedQualifiedFromGroups(t).map(x=>`${x.group}${x.pos}:${x.id}`).sort().join();
    const oldSignature=t.knockout.length ? signature() : "";
    Object.assign(m,result,{played:true});
    recalcGroup(t,g);
    if(t.knockout.length){
      if(signature()!==oldSignature){
        discarded=playedLater(t.knockout);
        reopenTournament(t);
        setupKnockout(t,rankedQualifiedFromGroups(t));
      }else t.autoAdjustment=adjustment;
    }
  }else{
    Object.assign(m,result,{played:true});
    const idx=t.knockout.findIndex(r=>r.matches.includes(m));
    const next=t.knockout[idx+1]?.matches.find(x=>x.home.id===oldWinnerId || x.away.id===oldWinnerId);
    if(next && m.winner.id!==oldWinnerId){
      discarded=playedLater(t.knockout.slice(idx+2))+(hasScore(next)?1:0);
      const side=next.home.id===oldWinnerId ? "home" : "away";
      const home=side==="home"?m.winner:next.home, away=side==="away"?m.winner:next.away;
      const rounds=t.knockout[idx+1].matches;
      rounds[rounds.indexOf(next)]=knockoutMatch(t,home,away,next.stage);
      t.knockout.length=idx+2;
      reopenTournament(t);
    }
    if(t.access && m.winner.id!==oldWinnerId){ dropAccess(); reopenTournament(t); }
  }
  advanceIfNeeded(t);
  applyPositionDeltas(t,before);
  return {discarded};
}
function reopenTournament(t){
  t.status="running"; t.champion=null; t.runnerUp=null; delete t.finishedAt;
  t.currentStage="knockout";
}
function recalcGroup(t,g){
  g.teams.forEach(tm=>Object.assign(tm,{pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0}));
  g.matches.filter(m=>m.played).forEach(m=>applyStats(g.teams,m));
  sortGroup(g,t.cfg);
}
