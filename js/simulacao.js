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
function orderForGroups(teams,c){
  const gs=Math.max(1,Number(c.groupCount)||Math.ceil(teams.length/(Number(c.groupSize)||4)));
  const size=Math.max(1,Number(c.groupSize)||Math.ceil(teams.length/gs));
  const sorted=[...teams].sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));

  if(c.groupShuffle==="pots"){
    // Sorteio por potes: divide por power e sorteia um time de cada pote nos grupos.
    // Ex.: 32 times / 8 grupos => 4 potes de 8.
    const groups=Array.from({length:gs},()=>[]);
    const pots=[];
    for(let i=0;i<sorted.length;i+=gs) pots.push(shuffle(sorted.slice(i,i+gs)));
    pots.forEach(pot=>{
      const order=shuffle(Array.from({length:gs},(_,i)=>i));
      pot.forEach((team,idx)=>{
        let target=order[idx%order.length];
        if(groups[target].length>=size){
          target=groups.reduce((best,g,i)=>g.length<groups[best].length ? i : best,0);
        }
        groups[target].push(team);
      });
    });
    return groups.flat();
  }

  if(c.groupShuffle==="balanced"){
    const groups=Array.from({length:gs},()=>[]);
    sorted.forEach((t,i)=>groups[i%gs].push(t));
    return shuffle(groups.map(g=>shuffle(g))).flat();
  }

  return shuffle(teams);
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
function roundRobinSchedule(rows, groupName, double=false){ return roundRobinScheduleDetailed(rows, groupName, double).matches; }

function completeManualGroups(ordered,c){
  const groupCount=Number(c.groupCount)||Math.ceil(c.teamCount/c.groupSize);
  const groups=Array.from({length:groupCount},()=>[]);
  const allowed=new Set(ordered.map(t=>t.id));
  const used=new Set();
  if(Array.isArray(manualGroups)){
    manualGroups.slice(0,groupCount).forEach((group,idx)=>{
      (group||[]).forEach(t=>{
        if(!t || !allowed.has(t.id) || used.has(t.id) || groups[idx].length>=Number(c.groupSize)) return;
        const original=ordered.find(x=>x.id===t.id) || t;
        groups[idx].push(original);
        used.add(t.id);
      });
    });
  }
  const free=ordered.filter(t=>!used.has(t.id));
  groups.forEach(g=>{
    while(g.length<Number(c.groupSize) && free.length) g.push(free.shift());
  });
  return groups;
}

function setupGroups(t){
  const c=t.cfg, ordered=[...t.teams];
  const groupsSource=completeManualGroups(ordered,c);
  groupsSource.forEach((source,idx)=>{
    const g={ name:String.fromCharCode(65+idx), teams:source.map((team,seed)=>({...blankStats(team),sortSeed:idx*100+seed})), matches:[], table:[] };
    const sched=roundRobinScheduleDetailed(g.teams,g.name,c.groupTurns==="double");
    g.matches=sched.matches; g.byes=sched.byes;
    g.table=[...g.teams]; t.groups.push(g);
  });
  t.currentStage="groups";
}
function setupKnockout(t, orderedTeams, title="Mata-mata"){
  const teams=orderedTeams.filter(Boolean);
  if(teams.length<2) return;
  if(isPowerOfTwo(teams.length)){
    const r={ name:roundName(teams.length), matches:[] };
    for(let i=0;i<teams.length;i+=2) r.matches.push(newMatch(teams[i],teams[i+1],r.name,false));
    t.knockout=[r]; t.currentStage="knockout"; t.autoAdjustment=null; return;
  }
  const target=prevPowerOfTwo(teams.length), prelimMatches=teams.length-target, prelimTeamsCount=prelimMatches*2;
  const byes=teams.slice(0,teams.length-prelimTeamsCount), prelimTeams=shuffle(teams.slice(teams.length-prelimTeamsCount));
  const r={ name:"Rodada preliminar", matches:[], byes };
  for(let i=0;i<prelimTeams.length;i+=2) r.matches.push(newMatch(prelimTeams[i],prelimTeams[i+1],"Rodada preliminar",false));
  t.knockout=[r]; t.currentStage="knockout"; t.autoAdjustment={classified:teams.length,target,byes:byes.length,prelimTeams:prelimTeams.length,prelimWinners:prelimMatches};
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
  if(t.currentStage==="league"){
    const r=(t.league?.rounds||[]).find(r=>r.matches.some(m=>!m.played));
    return r ? r.matches.filter(m=>!m.played) : [];
  }
  if(t.currentStage==="groups"){
    const all=t.groups.flatMap(g=>g.matches.filter(m=>!m.played));
    if(!all.length) return [];
    const rodada=(all[0].stage.match(/Rodada \d+/)||["Rodada 1"])[0];
    return all.filter(m=>m.stage.includes(rodada));
  }
  if(t.currentStage==="knockout"){
    const r=(t.knockout||[]).find(r=>r.matches.some(m=>!m.played));
    return r ? r.matches.filter(m=>!m.played) : [];
  }
  return [];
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
    setupKnockout(t, rankedQualifiedFromGroups(t), "Mata-mata");
  }
  if(t.currentStage==="knockout"){
    const last=t.knockout.at(-1); if(last && last.matches.every(m=>m.played)){
      if(last.matches.length===1 && !last.byes?.length){ finishTournament(t,last.matches[0]); return; }
      let winners=last.matches.map(m=>m.winner).filter(Boolean);
      if(last.byes?.length) winners=shuffle([...last.byes,...winners]);
      const r={ name:roundName(winners.length), matches:[] };
      for(let i=0;i<winners.length;i+=2) r.matches.push(newMatch(winners[i],winners[i+1],r.name,false));
      t.knockout.push(r);
    }
  }
  if(t.currentStage==="league" && t.league.rounds.every(r=>r.matches.every(m=>m.played))){
    sortLeague(t); const champ=t.league.table[0], vice=t.league.table[1]; finishTournament(t,{winner:champ, loser:vice, home:champ, away:vice, homeGoals:0, awayGoals:0, meta:"pontos corridos"});
  }
}
function finishTournament(t, finalMatch){
  t.status="finished"; t.champion=finalMatch.winner.name; t.runnerUp=finalMatch.loser?.name || "—"; t.finishedAt=new Date().toISOString();
  if(!t.saved){ saveEdition(t); t.saved=true; }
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
function sortGroup(g,cfg=data.activeTournament?.cfg){ g.teams.forEach(x=>x.gd=x.gf-x.ga); g.table=[...g.teams].sort((a,b)=>compareRows(a,b,cfg)); }
function tableSort(a,b){ return compareRows(a,b,data.activeTournament?.cfg); }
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
function leagueRowTag(t,x,i,mode="screen"){
  const cfg=t.cfg||{};
  const n=(t.league?.table||[]).length;
  const tier=cfg.divisionTier||"top";
  const promoted=Number(cfg.promotedCount)||0;
  const relegated=Number(cfg.relegatedCount)||0;
  if(t.status==="finished" && i===0 && tier==="top"){ if(mode==="class") return "champion"; return mode==="export" ? statusMarker("champion","Campeão") : ""; }
  if(tier!=="top" && promoted>0 && i<promoted){ if(mode==="class") return "promoted"; return mode==="export" ? statusMarker("promoted","Promovido") : ""; }
  if(tier!=="bottom" && relegated>0 && i>=n-relegated){ if(mode==="class") return "relegated"; return mode==="export" ? statusMarker("relegated","Rebaixado") : ""; }
  return "";
}
function normalizeRoundLabel(stage){
  return (stage?.match(/Rodada \d+/)||[stage||"Rodada"])[0];
}
