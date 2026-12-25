function currentLeagueRoundIndex(t){
  const rounds=t?.league?.rounds||[];
  const i=rounds.findIndex(r=>r.matches.some(m=>!m.played));
  return i>=0 ? i : Math.max(0,rounds.length-1);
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
function orderForBracket(teams,c){
  if(c.bracketShuffle==="strength"){
    const s=[...teams].sort((a,b)=>b.power-a.power), out=[]; while(s.length){ out.push(s.shift()); if(s.length) out.push(s.pop()); } return out;
  }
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
function blankStats(t){ return {...t, pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,sortSeed:Math.random()}; }
function roundRobinScheduleDetailed(rows, groupName, double=false){
  const arr=[...rows];
  const hasBye=arr.length%2===1;
  if(hasBye) arr.push(null);
  const n=arr.length, rounds=[], byes=[];
  for(let r=0;r<n-1;r++){
    const matches=[];
    for(let i=0;i<n/2;i++){
      const a=arr[i], b=arr[n-1-i];
      if(a&&b) matches.push(newMatch(a,b,`Grupo ${groupName} - Rodada ${r+1}`,true));
      else if(a||b) byes.push({stage:`Grupo ${groupName} - Rodada ${r+1}`, team:a||b});
    }
    rounds.push(shuffle(matches)); arr.splice(1,0,arr.pop());
  }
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
  const round=(name,pairs)=>({name, matches:pairs.map(([a,b])=>newMatch(a,b,name,false))});
  t.currentStage="knockout";
  if(isPowerOfTwo(teams.length)){
    t.knockout=[round(roundName(teams.length), seeded?seededPairs(teams):sequentialPairs(teams))];
    t.autoAdjustment=null;
    return;
  }
  const target=prevPowerOfTwo(teams.length), prelimMatches=teams.length-target, prelimTeamsCount=prelimMatches*2;
  const byes=teams.slice(0,teams.length-prelimTeamsCount), prelimTeams=teams.slice(teams.length-prelimTeamsCount);
  t.knockout=[{...round("Rodada preliminar", seeded?seededPairs(prelimTeams):sequentialPairs(shuffle(prelimTeams))), byes}];
  t.autoAdjustment={classified:teams.length,target,byes:byes.length,prelimTeams:prelimTeams.length,prelimWinners:prelimMatches};
}
function setupLeague(t){
  const teams=t.teams.map(blankStats), rounds=[], base=[...teams];
  if(base.length%2) base.push(null);
  const n=base.length;
  for(let r=0;r<n-1;r++){
    const matches=[];
    for(let i=0;i<n/2;i++){ const a=base[i], b=base[n-1-i]; if(a&&b) matches.push(newMatch(a,b,`Rodada ${r+1}`,true)); }
    rounds.push({name:`Rodada ${r+1}`,matches:shuffle(matches)});
    base.splice(1,0,base.pop());
  }
  if(t.cfg.leagueTurns==="double"){
    const second=rounds.map((r,i)=>({name:`Rodada ${rounds.length+i+1}`,matches:r.matches.map(m=>newMatch(m.away,m.home,`Rodada ${rounds.length+i+1}`,true))}));
    rounds.push(...second);
  }
  t.league={teams,table:[...teams],rounds}; t.currentStage="league";
}
function newMatch(home,away,stage,allowDraw){ return { id:uid(), home, away, stage, allowDraw, played:false, homeGoals:null, awayGoals:null, winner:null, loser:null, meta:"" }; }
function roundName(size){ return size===2?"Final":size===4?"Semifinal":size===8?"Quartas":size===16?"Oitavas":`Fase ${size}`; }

function allTournamentMatches(t){ return [...(t.league?.rounds||[]).flatMap(r=>r.matches), ...(t.groups||[]).flatMap(g=>g.matches), ...(t.knockout||[]).flatMap(r=>r.matches)]; }
function nextPlayable(t){ return allTournamentMatches(t).find(m=>!m.played); }
function currentRoundMatches(t){
  if(!t) return [];
  if(t.currentStage==="groups"){
    const open=t.groups.flatMap(g=>g.matches.filter(m=>!m.played));
    const current=Math.min(...open.map(m=>roundNumber(m.stage)));
    return open.filter(m=>roundNumber(m.stage)===current);
  }
  const rounds=t.currentStage==="league" ? t.league?.rounds : t.currentStage==="knockout" ? t.knockout : [];
  return (rounds||[]).find(r=>r.matches.some(m=>!m.played))?.matches.filter(m=>!m.played) || [];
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
      if(last.matches.length===1 && !last.byes?.length){ finishTournament(t,last.matches[0]); return; }
      const winners=last.matches.map(m=>m.winner).filter(Boolean);
      const teams=[...(last.byes||[]),...winners], name=roundName(teams.length);
      const pairs=!last.byes?.length ? sequentialPairs(teams) : t.cfg.format!=="playoffs" ? seededPairs(teams) : sequentialPairs(shuffle(teams));
      t.knockout.push({name, matches:pairs.map(([a,b])=>newMatch(a,b,name,false))});
    }
  }
  if(t.currentStage==="league" && t.league.rounds.every(r=>r.matches.every(m=>m.played))){
    sortLeague(t);
    finishTournament(t,{winner:t.league.table[0], loser:t.league.table[1]});
  }
}
function finishTournament(t, finalMatch){
  t.status="finished"; t.champion=finalMatch.winner.name; t.runnerUp=finalMatch.loser?.name || "—"; t.finishedAt=new Date().toISOString();
}
function playGroupOrLeague(a,b,c){ const r=playSingle(a,b,c,true); return {...r,winner:r.homeGoals===r.awayGoals?null:(r.homeGoals>r.awayGoals?a:b),loser:r.homeGoals===r.awayGoals?null:(r.homeGoals>r.awayGoals?b:a),meta:""}; }
function twoLegMeta(a,b,l1,l2Home,l2Away,notes=[]){
  return notes.join(" • ");
}
function legDetail(home,away,hg,ag){
  return {home, away, homeGoals:hg, awayGoals:ag};
}

function playKnockout(a,b,c,isFinal){
  const two = c.legs==="two" && !(isFinal && c.finalRule==="single");
  if(!two){
    let r=playSingle(a,b,c,true), hg=r.homeGoals, ag=r.awayGoals;
    let meta="Jogo único";
    let usedET=false;
    if(hg===ag && c.extraTime){
      const et=extraGoals(a,b,c);
      hg+=et.a; ag+=et.b;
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

  const l1=playSingle(a,b,c,true), l2=playSingle(b,a,c,true);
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
    const et=extraGoals(a,b,c);
    l2Away+=et.a;
    l2Home+=et.b;
    ga+=et.a;
    gb+=et.b;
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
function playSingle(a,b,c,allowDraw){
  const diff=(a.power||70)-(b.power||70);

  // 0.8.4.2: motor universal de placares.
  // A mesma lógica vale para liga, grupos, mata-mata e ida/volta.
  // A diferença de força altera a chance antes do placar sair; o placar final não é reduzido depois.
  const realism=c.realism||"realistic";
  const upset=c.upset||"medium";
  const base={realistic:1.16,normal:1.28,chaotic:1.48}[realism] ?? 1.16;
  const strength={low:1.95,medium:1.62,high:1.22,chaos:.82}[upset] ?? 1.62;
  const volatility={low:.10,medium:.16,high:.26,chaos:.42}[upset] ?? .16;

  const homeAdv=.12;
  const form=(Math.random()*2-1)*volatility;
  const split=(diff/100)*strength;
  let homeXg=base + homeAdv + split + form;
  let awayXg=base - homeAdv - split - form;

  // Azarão ainda pode ganhar, mas a explosão ofensiva contra favorito grande fica rara.
  const gap=Math.abs(diff);
  if(gap>=10){
    const damp=clamp((gap-10)/42,0,.42);
    if(diff>0 && awayXg>base*.95) awayXg*=1-damp;
    if(diff<0 && homeXg>base*.95) homeXg*=1-damp;
  }

  // Empates e placares comuns precisam aparecer bastante no futebol real.
  homeXg=clamp(homeXg,0.28,2.85);
  awayXg=clamp(awayXg,0.28,2.85);
  let hg=sampleGoals(homeXg,realism), ag=sampleGoals(awayXg,realism);

  if(!allowDraw && hg===ag){
    const winHome=Math.random()+diff/170>.5;
    if(winHome) hg++; else ag++;
  }

  return {homeGoals:clamp(hg,0,9),awayGoals:clamp(ag,0,9)};
}
function sampleGoals(lambda,realism){
  const raw=poisson(lambda);
  const chaos=realism==="chaotic";
  const normal=realism==="normal";
  if(!chaos && raw>=5 && Math.random()<.72) return 4;
  if(!chaos && raw===4 && Math.random()<.18) return 3;
  if(normal && raw>=6 && Math.random()<.45) return 5;
  return clamp(raw,0,chaos?9:7);
}
function poisson(lambda){
  const L=Math.exp(-Math.max(.05,lambda));
  let k=0, p=1;
  do{ k++; p*=Math.random(); }while(p>L && k<12);
  return k-1;
}
function extraGoals(a,b,c){
  const diff=(a.power||70)-(b.power||70);
  const base=.24;
  const strength={low:.38,medium:.30,high:.22,chaos:.16}[c.upset||"medium"] ?? .30;
  const hx=clamp(base + (diff/100)*strength, .06, .62);
  const ax=clamp(base - (diff/100)*strength, .06, .62);
  return {a:clamp(poisson(hx),0,3),b:clamp(poisson(ax),0,3)};
}
function pens(a,b){ const bias=((a.power||70)-(b.power||70))/220, winA=Math.random()+bias>.5, base=4+Math.floor(Math.random()*2); return winA?{a:base+1,b:base,winA:true}:{a:base,b:base+1,winA:false}; }
function updateLeagueTable(t,m){ applyStats(t.league.teams,m); sortLeague(t); }
function sortLeague(t){ t.league.teams.forEach(x=>x.gd=x.gf-x.ga); t.league.table=[...t.league.teams].sort((a,b)=>compareRows(a,b,t.cfg)); }
function updateGroupTable(t,m){ const g=t.groups.find(x=>x.matches.some(mm=>mm.id===m.id)); if(!g) return; applyStats(g.teams,m); sortGroup(g,t.cfg); }
function sortGroup(g,cfg){ g.teams.forEach(x=>x.gd=x.gf-x.ga); g.table=[...g.teams].sort((a,b)=>compareRows(a,b,cfg)); }
function applyStats(rows,m){ const h=rows.find(x=>x.id===m.home.id), a=rows.find(x=>x.id===m.away.id); h.gf+=m.homeGoals; h.ga+=m.awayGoals; a.gf+=m.awayGoals; a.ga+=m.homeGoals; if(m.homeGoals>m.awayGoals){h.pts+=3;h.w++;a.l++;} else if(m.homeGoals<m.awayGoals){a.pts+=3;a.w++;h.l++;} else {h.pts++;a.pts++;h.d++;a.d++;} }

function recalcLeague(t){
  if(!t.league) return;
  t.league.teams.forEach(tm=>Object.assign(tm,{pts:0,w:0,d:0,l:0,gf:0,ga:0,gd:0}));
  t.league.rounds.flatMap(r=>r.matches).filter(m=>m.played).forEach(m=>applyStats(t.league.teams,m));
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
// Situação do time na liga: "champion", "promoted", "relegated" ou "".
function leagueRowTag(t,x,i){
  const cfg=t.cfg||{};
  const n=(t.league?.table||[]).length;
  const tier=cfg.divisionTier||"top";
  const promoted=Number(cfg.promotedCount)||0;
  const relegated=Number(cfg.relegatedCount)||0;
  if(t.status==="finished" && i===0 && tier==="top") return "champion";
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
// Joga uma partida. Quem chama decide quando avançar de fase, salvar e desenhar.
function playMatch(t,m){
  if(!m || m.played || t.status==="finished") return;
  const result=m.allowDraw ? playGroupOrLeague(m.home,m.away,t.cfg) : playKnockout(m.home,m.away,t.cfg, m.stage==="Final");
  Object.assign(m,result,{played:true});
  if(t.currentStage==="league") updateLeagueTable(t,m);
  if(t.currentStage==="groups") updateGroupTable(t,m);
}
function playMatches(t,matches){
  const before=snapshotPositions(t);
  matches.forEach(m=>playMatch(t,m));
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
  if(m.allowDraw) return false;
  if(m.played) return m.legs?.length===2;
  return t.cfg.legs==="two" && !(m.stage==="Final" && t.cfg.finalRule==="single");
}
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
  if(extra) result.meta="A.P.";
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
  const result=readManualResult(t,m,input);
  if(result.error) return result;
  const before=snapshotPositions(t);
  const playedLater=rounds=>rounds.flatMap(r=>r.matches).filter(x=>x.played).length;
  const oldWinnerId=m.winner?.id;
  let discarded=0;

  if(t.league){
    Object.assign(m,result,{played:true});
    recalcLeague(t);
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
      discarded=playedLater(t.knockout.slice(idx+2))+(next.played?1:0);
      const side=next.home.id===oldWinnerId ? "home" : "away";
      const home=side==="home"?m.winner:next.home, away=side==="away"?m.winner:next.away;
      const rounds=t.knockout[idx+1].matches;
      rounds[rounds.indexOf(next)]=newMatch(home,away,next.stage,false);
      t.knockout.length=idx+2;
      reopenTournament(t);
    }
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
