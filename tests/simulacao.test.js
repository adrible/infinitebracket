// Testa a simulação sem navegador: node --test
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");

const code=["dados.js","simulacao.js","ao-vivo.js","temporadas.js","financas.js","carreira.js","calendario.js","edicoes.js","retrospectiva.js","trofeus.js"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n");
function brocket(stored={}){
  const store=new Map(Object.entries(stored));
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
  const names=["retrospective","startCareer","endCareer","chooseGoal","goalChoices","careerYear","careerOffers","acceptOffer","GOAL_TRUST","moneyChoices","chooseMoney","planChoices","choosePlan","careerFeats","careerRecord","shownFeats","FEATS","seasonStarted","seasonPenalties","irregularCase","roundsDone","debtPenalty","recalcLeague","CLAUSES","startMoney","stopMoney","moneyBooks","shuffleMoney","closeMoney","gameSlot","nextDay","playSeasonDay","postponeGames","lateGames","teamsBehind","cupSlots","roundDay","gameRound","LATE_REASONS","watchRound","liveRows","liveTags","liveGame","liveStory","liveNumbers","liveChance","liveRecap","kickOdds","livePercent","playMatch","teamGames","pointsByPlace","scopedTable","teamLadder","isDerby","DERBIES","expectedGoals","powerSwing","rankAccess","knockoutPlace","clinchedIds","leagueClinches","compareRows","groupCountFor","leagueOf","removeCompetition","removeEdition","removeSeason","freeCompetitions","pauseSeasons","resumeSeasons","editionRules","editionLabels","nextEditionName","rulesOf","splitIntoGroups","orderForGroups","orderForBracket","setupGroups","setupKnockout","setupLeague","playAll","playMatches","currentRoundMatches","allTournamentMatches","applyManualResult","resolveCompetitionTemplate","COMPETITION_TEMPLATES","readBackup","backupText","saveEdition","save","packs","packTournament","unpackTournament","editionMatches","flattenMatches","statsFor","createSeasons","simulateSeason","seasonOutcome","advanceSeason","seasonFinished","setSeasonPower","SEASON_PRESET","currentTournament","addCups","teamHistory","SEASON_PRESETS","KNOWN_SHORTS","seasonChronicle","titleTables","seasonWinners","bestCampaign","seasonCampaigns","bestCampaignTable","trophyShelves","trophyFor","TROPHY","titleNumber","competitionRecords","yearNumbers","bigGame","playedGames","recordOf","powerByYear","seasonBerths","nationalChampionId","sanitizeLoadedData","playSingle","playKnockout","teamForms","teamAttack","teamDefense","styleFor","setSeasonStyle","yearBoost","team","teamId","qualifiedCount","importChampionships","renameCompetition","crestMatches","leagueRowTag","editionTournament","seasonEdition","seasonParts","playSeasonRound","seasonRound","cupNextRound","leagueTournaments","isAutoCrest","shufflePowers","restorePowers","powersShuffled","promotedIds","accessEntrants","seasonRounds","playDivisionRound","canAddSuper","nextPlayable","leaguePlace","divisionStep","outdatedPowers","usePackPowers","backupDue","headToHead","rivalsOf","positionsByRound","openTournaments","setMyTeam","myTeamOf","seasonGoal","goalState","nextGameOf","markBackup","snoozeBackup"];
  const api=vm.runInNewContext(`${code}\n;({${names.join()},get data(){return data}})`,{localStorage,structuredClone,crypto,console});
  return {...api,get data(){return api.data},store};
}
const b=brocket();
const teams=n=>Array.from({length:n},(_,i)=>({id:`t${i}`,name:`Time ${i}`,power:95-i%40}));
function create(format,n,extra={}){
  const c={format,teamCount:n,legs:"single",finalRule:"single",extraTime:true,penalties:true,leagueTurns:"single",groupTurns:"single",groupSize:4,qualifiersPerGroup:2,bestExtraQualifiers:0,groupShuffle:"pots",saveMode:"single",...extra};
  if(format==="groups") c.groupCount=b.groupCountFor(n,c.groupSize,extra.groupCount??4);
  const t={cfg:c,teams:format==="groups"?b.orderForGroups(teams(n),c):teams(n),status:"running",groups:[],knockout:[],league:null};
  if(format==="league") b.setupLeague(t); else if(format==="groups") b.setupGroups(t); else b.setupKnockout(t,t.teams);
  return t;
}
const groupStage=t=>{ while(t.currentStage==="groups") b.playMatches(t,b.currentRoundMatches(t)); };

test("turno e returno: cada dupla joga uma vez em cada casa",()=>{
  for(const n of [18,19,20]){
    const t=create("league",n,{leagueTurns:"double"});
    const pairs=b.allTournamentMatches(t).map(m=>`${m.home.id}-${m.away.id}`);
    assert.equal(pairs.length,n*(n-1));
    assert.equal(new Set(pairs).size,n*(n-1));
  }
});
test("modelos usam valores que a simulação reconhece",()=>{
  for(const t of b.COMPETITION_TEMPLATES) for(const v of [t.leagueTurns,t.groupTurns]) assert.ok([undefined,"single","double"].includes(v),t.key);
  assert.equal(b.COMPETITION_TEMPLATES.filter(t=>t.leagueTurns==="double").length,6);
});
test("todo tamanho de torneio termina, sem grupo vazio ou de um time",()=>{
  for(const format of ["playoffs","groups","league"]) for(let n=format==="league"?4:2;n<=(format==="league"?24:64);n++){
    const t=create(format,n);
    if(format==="groups"){
      const sizes=Array.from(t.groups,g=>g.teams.length);
      assert.ok(Math.min(...sizes)>=2 && Math.max(...sizes)-Math.min(...sizes)<=1 && Math.max(...sizes)<=4,`${n}: ${sizes}`);
      assert.equal(sizes.reduce((x,y)=>x+y),n);
    }
    b.playAll(t);
    assert.equal(t.status,"finished",`${format} ${n}`);
    assert.ok(t.champion);
  }
});
test("cabeças de chave por força: só os mais fortes pulam a preliminar, e a prévia vale",()=>{
  for(let n=3;n<=64;n++){
    const c={format:"playoffs",bracketShuffle:"strength"}, list=Array.from({length:n},(_,i)=>({id:`t${i}`,name:`Time ${i}`,power:100-i})).sort(()=>Math.random()-.5);
    const t={cfg:c,teams:b.orderForBracket(list,c),groups:[],knockout:[]};
    b.setupKnockout(t,t.teams);
    const r=t.knockout[0], byes=r.byes||[], power=x=>x.power, games=r.matches.map(m=>[m.home.id,m.away.id]);
    assert.equal(new Set([...byes.map(x=>x.id),...games.flat()]).size,n);
    assert.deepEqual(plain([...byes.map(x=>x.id),...games.flat()]),plain(t.teams.map(x=>x.id)));
    assert.deepEqual(plain(byes.map(power)),Array.from({length:byes.length},(_,i)=>100-i));
    // Em cada jogo, o mais forte que resta pega o mais fraco que resta.
    r.matches.forEach((m,i)=>assert.deepEqual([m.home.power,m.away.power],[100-byes.length-i,100-(n-1)+i]));
  }
});
test("primeiro colocado não pega outro primeiro nem time do próprio grupo",()=>{
  for(const n of [8,12,16,24,32,48,64]) for(let k=0;k<20;k++){
    const t=create("groups",n,{groupCount:n/4});
    groupStage(t);
    const r=t.knockout[0];
    if(r.byes) assert.ok(r.byes.every(x=>x.pos===1));
    for(const m of r.matches){
      if(!r.byes) assert.notEqual(m.home.pos,m.away.pos);
      assert.notEqual(m.home.group,m.away.group);
    }
  }
});
test("simular a rodada 1 não simula as rodadas 10 em diante",()=>{
  const t=create("groups",16,{groupSize:8,groupCount:2,groupTurns:"double"});
  b.playMatches(t,b.currentRoundMatches(t));
  assert.deepEqual([...new Set(b.allTournamentMatches(t).filter(m=>m.played).map(m=>m.stage))],["Grupo A - Rodada 1","Grupo B - Rodada 1"]);
});
test("resultado manual: o placar define quem avança",()=>{
  const t=create("playoffs",4), m=t.knockout[0].matches[0];
  b.applyManualResult(t,m.id,{homeGoals:0,awayGoals:3,decision:"normal",winnerId:m.home.id});
  assert.equal(m.winner.id,m.away.id);
  const p=t.knockout[0].matches[1];
  assert.ok(b.applyManualResult(t,p.id,{homeGoals:1,awayGoals:1,decision:"pens",homePens:4,awayPens:4}).error);
  assert.equal(p.played,false);
  b.applyManualResult(t,p.id,{homeGoals:1,awayGoals:1,decision:"pens",homePens:3,awayPens:4,winnerId:p.home.id});
  assert.equal(p.winner.id,p.away.id);
});
test("ida e volta manual soma os dois jogos",()=>{
  const t=create("playoffs",4,{legs:"two"}), m=t.knockout[0].matches[0];
  b.applyManualResult(t,m.id,{legs:[{homeGoals:2,awayGoals:0},{homeGoals:3,awayGoals:0}],decision:"normal"});
  assert.deepEqual([m.homeGoals,m.awayGoals,m.winner.id],[2,3,m.away.id]);
  assert.deepEqual(Array.from(m.legs,l=>`${l.home.id} ${l.homeGoals}-${l.awayGoals}`),[`${m.home.id} 2-0`,`${m.away.id} 3-0`]);
});
test("editar uma quartas refaz só o caminho daquele confronto",()=>{
  const t=create("playoffs",8); b.playAll(t);
  const m=t.knockout[0].matches[0], other=t.knockout[1].matches[1], homeWon=m.winner.id===m.home.id;
  const out=b.applyManualResult(t,m.id,{homeGoals:homeWon?0:5,awayGoals:homeWon?5:0,decision:"normal"});
  assert.equal(out.discarded,2);
  assert.equal(t.status,"running");
  assert.equal(t.knockout.length,2);
  assert.equal(t.knockout[1].matches[0].home.id,m.winner.id);
  assert.equal(t.knockout[1].matches[1],other);
  assert.ok(other.played);
  b.playAll(t); assert.equal(t.status,"finished");
});
test("editar grupo encerrado refaz o mata-mata só se os classificados mudarem",()=>{
  const t=create("groups",16); b.playAll(t);
  const g=t.groups[0], last=g.table.at(-1).id, first=t.knockout[0];
  const games=g.matches.filter(m=>[m.home.id,m.away.id].includes(last));
  let lost=0;
  games.forEach(m=>{ lost+=b.applyManualResult(t,m.id,{homeGoals:m.home.id===last?9:0,awayGoals:m.away.id===last?9:0}).discarded; });
  assert.equal(g.table[0].id,last);
  assert.ok(lost>=7);
  assert.notEqual(t.knockout[0],first);
  const kept=t.knockout[0], bottom=g.table.at(-1).id;
  // Contra o último colocado: um gol a mais não pode trocar o segundo com o terceiro pelo saldo.
  const top=g.matches.find(m=>[m.home.id,m.away.id].includes(last) && [m.home.id,m.away.id].includes(bottom));
  b.applyManualResult(t,top.id,{homeGoals:top.home.id===last?10:0,awayGoals:top.away.id===last?10:0});
  assert.equal(t.knockout[0],kept);
});
test("a edição salva acompanha uma liga editada depois do fim",()=>{
  const t=create("league",4,{saveMode:"history",competitionId:"c",name:"X"});
  b.data.competitions.push({id:"c",name:"X",editions:[]});
  b.playAll(t); b.saveEdition(t);
  const last=t.league.table.at(-1).id;
  b.allTournamentMatches(t).filter(m=>[m.home.id,m.away.id].includes(last)).forEach(m=>{ b.applyManualResult(t,m.id,{homeGoals:m.home.id===last?9:0,awayGoals:m.away.id===last?9:0}); b.saveEdition(t); });
  const {editions}=b.data.competitions[0];
  assert.equal(editions.length,1);
  assert.equal(editions[0].champion,t.teams.find(x=>x.id===last).name);
});
test("nomes de campeonato: só reconhece o que é mesmo o modelo",()=>{
  const key=n=>b.resolveCompetitionTemplate(n)?.key;
  for(const n of ["Liga","Copa","a","Brasileirão Série B","Champions da Rua","Liga Mundial",""]) assert.equal(key(n),undefined,n);
  assert.equal(key("Brasileirão 2026"),"brasileirao");
  assert.equal(key("Ligue 1 2026/27"),"ligue-1");
  for(const t of b.COMPETITION_TEMPLATES) assert.equal(key(t.title),t.key);
});
test("backup: recusa texto errado e não leva a chave de acesso",()=>{
  for(const s of ["{}","[]","null","5","{\"a\":","{\"competitions\":3}"]) assert.ok(b.readBackup(s).error,s);
  b.data.footballDataToken="SEGREDO";
  assert.ok(!b.backupText().includes("SEGREDO"));
  assert.equal(b.readBackup(b.backupText()).data.footballDataToken,"SEGREDO");
});
test("dados ilegíveis ganham uma cópia antes de o site gravar",()=>{
  const x=brocket({"brocket-0-7":"{\"competitions\":[tru"});
  x.save();
  assert.equal(x.store.get("brocket-0-7-recuperacao"),"{\"competitions\":[tru");
});

// ---------- Temporadas ----------
const plain=x=>JSON.parse(JSON.stringify(x));
const newBrasil=(x=brocket(),extra={})=>({x,s:x.createSeasons({...plain(x.SEASON_PRESET),number:1,...extra}).season});

test("formato curto: abrir de volta dá o mesmo torneio, em qualquer formato e fase",()=>{
  const clean=v=>JSON.parse(JSON.stringify(v,(k,x)=>["id","crest","sortSeed","extraQualified"].includes(k)&&typeof x!=="object"&&k!=="id"?undefined:x));
  const view=t=>clean({s:t.status,c:t.champion,league:t.league?.rounds.map(r=>r.matches.map(game)),table:t.league?.table.map(x=>[x.id,x.pts,x.gd]),groups:t.groups.map(g=>[g.table.map(x=>x.id),g.matches.map(game),(g.byes||[]).map(b=>b.team.id)]),ko:t.knockout.map(r=>[r.name,(r.byes||[]).map(x=>[x.id,x.group||null]),r.matches.map(game)])});
  const game=m=>[m.home.id,m.away.id,m.home.group||null,m.stage,m.allowDraw,m.played,m.homeGoals,m.awayGoals,m.winner?.id||null,m.loser?.id||null,m.meta||"",m.pens?[m.pens.a,m.pens.b]:null,m.legs?.map(l=>[l.home.id,l.homeGoals,l.awayGoals])||null];
  for(const [f,n,extra] of [["league",9,{leagueTurns:"double"}],["groups",26,{groupCount:7,legs:"two"}],["groups",32,{groupCount:8}],["playoffs",13,{legs:"two",awayGoals:true}],["playoffs",16,{extraTime:false}]]){
    const t=create(f,n,extra);
    for(let i=0;i<60;i++){
      const back=b.unpackTournament(JSON.parse(JSON.stringify(b.packTournament(t))));
      assert.deepEqual(view(back),view(t));
      if(t.status==="finished") break;
      b.playMatches(t,b.currentRoundMatches(t));
    }
    assert.equal(t.status,"finished");
    const half=create(f,n,extra); b.playMatches(half,b.currentRoundMatches(half));
    const back=b.unpackTournament(JSON.parse(JSON.stringify(b.packTournament(half)))); b.playAll(back);
    assert.equal(back.status,"finished");
  }
});
test("formato curto da edição guarda todos os placares",()=>{
  const {x,s}=newBrasil(); x.simulateSeason(s);
  s.tournaments.forEach((t,i)=>{
    const e=x.data.competitions[i].editions[0];
    assert.equal(e.matches,undefined);
    assert.deepEqual(plain(x.editionMatches(e)).map(({pens,...m})=>m),plain(x.flattenMatches(t)).map(({pens,...m})=>m));
    assert.ok(JSON.stringify(e).length<12000);
    if(i<3) assert.equal(x.statsFor(x.data.competitions[i]).matches.length,[380,380,552][i]);
  });
});
test("acesso e rebaixamento trocam os times certos, por 30 temporadas",()=>{
  const {x,s}=newBrasil(), all=Object.keys(s.teams).sort();
  assert.equal(all.length,64);
  assert.equal(x.advanceSeason(s),false); const year0=s.number;
  for(let year=1;year<=30;year++){
    x.simulateSeason(s);
    const tables=s.tournaments.slice(0,3).map(t=>Array.from(t.league.table,r=>r.id)), before=Object.fromEntries(all.map(id=>[id,s.teams[id].power]));
    const preview=plain(x.seasonOutcome(s));
    assert.ok(x.advanceSeason(s));
    const now=s.divisions.map(d=>new Set(d.ids));
    assert.deepEqual(now.map(d=>d.size),[20,20,24]);
    assert.deepEqual([...now].flatMap(d=>[...d]).sort(),all);
    tables[0].forEach((id,i)=>assert.ok(now[i<16?0:1].has(id)));
    tables[1].forEach((id,i)=>assert.ok(now[i<4?0:i<16?1:2].has(id)));
    tables[2].forEach((id,i)=>assert.ok(now[i<4?1:2].has(id)));
    all.forEach(id=>{ const p=s.teams[id].power; assert.equal(p,preview.powers[id]); const change=Math.abs(p-before[id]); assert.ok((change<=3 || x.powerSwing(s,id,year0+year-1)) && change<=6 && p>=1 && p<=100); });
  }
  assert.equal(s.number,31); assert.equal(s.history.length,30);
  assert.ok(all.some(id=>s.teams[id].power!==s.teams[id].base));
  x.save(); assert.ok(x.store.get("brocket-0-7").length<1500000);
});
test("temporada salva, recarregada e em backup continua de onde parou",()=>{
  const {x,s}=newBrasil(); x.simulateSeason(s); x.advanceSeason(s);
  x.playMatches(s.tournaments[1],x.currentRoundMatches(s.tournaments[1]));
  x.data.openSeason={id:s.id,division:1}; x.save();
  const y=brocket({"brocket-0-7":x.store.get("brocket-0-7")}), r=y.data.seasons[0];
  assert.equal(r.number,2);
  assert.deepEqual(plain(y.currentTournament().league.table.map(t=>[t.id,t.pts])),plain(s.tournaments[1].league.table.map(t=>[t.id,t.pts])));
  y.simulateSeason(r); assert.ok(y.advanceSeason(r));
  assert.equal(y.data.competitions[1].editions.length,2);
  const z=x.readBackup(x.backupText()).data;
  assert.equal(z.seasons[0].tournaments[1].league.rounds.length,38);
  assert.equal(z.competitions[0].editions.length,1);
});
test("dados antigos continuam iguais e um campeonato pode virar a primeira divisão",()=>{
  const old={competitions:[{id:"c",name:"Brasileirão",editions:[{id:"e",name:"2025",champion:"Goiás",runnerUp:"Flamengo",teams:["Goiás"],matches:[{home:"Goiás",away:"Flamengo",homeGoals:2,awayGoals:1,stage:"Rodada 1"}],leagueTable:["Goiás","Flamengo","Time Meu","Santos"].map((team,i)=>({team,pts:9-i}))}]}],customTeams:[{id:"time-meu",name:"Time Meu",power:88}],customPacks:[],crests:{x:"y"},activeTournament:null};
  const x=brocket({"brocket-0-7":JSON.stringify(old)});
  x.save();
  const saved=JSON.parse(x.store.get("brocket-0-7"));
  assert.deepEqual(saved.competitions,old.competitions); assert.deepEqual(saved.customTeams,old.customTeams);
  assert.equal(x.statsFor(x.data.competitions[0]).matches.length,1);
  const {season:s}=x.createSeasons({name:"L",number:2,divisions:[{name:"A",source:"comp:c",count:4,up:0},{name:"B",source:"brasilB",count:20,up:1}]});
  assert.deepEqual([...s.divisions[0].ids].sort(),["flamengo","goias","santos","time-meu"]);
  assert.equal(s.teams["time-meu"].power,88);
  assert.ok(!s.divisions[1].ids.includes("goias") && s.divisions[1].ids.length===20);
  x.simulateSeason(s);
  assert.equal(x.data.competitions[0].editions.length,2);
});
test("criar temporadas recusa o que não fecha e nada fica pela metade",()=>{
  const x=brocket(), row=(name,count,up,source="brasilB")=>({name,source,count,up});
  for(const divisions of [[row("",10,0)],[row("A",10,0),row("a",10,2,"brasilC")],[row("A",4,0),row("B",4,4,"brasilC")],[row("A",24,0,"selecoesAsia")]]) assert.ok(x.createSeasons({name:"L",number:1,divisions}).error);
  assert.equal(x.data.seasons.length,0); assert.equal(x.data.competitions.length,0);
});
test("força corrigida à mão vale para os jogos que faltam; temporada estragada recomeça o ano",()=>{
  const {x,s}=newBrasil(brocket(),{fixedPower:true}), id=s.divisions[0].ids[5];
  x.setSeasonPower(s,id,40);
  assert.ok(x.allTournamentMatches(s.tournaments[0]).flatMap(m=>[m.home,m.away]).filter(t=>t.id===id).every(t=>t.power===40));
  x.simulateSeason(s); x.advanceSeason(s); assert.equal(s.teams[id].power,40);
  x.save(); const raw=JSON.parse(x.store.get("brocket-0-7")); raw.seasons[0].tournaments[0].teams.length=3;
  const d=x.sanitizeLoadedData(raw); assert.equal(d.seasons[0].tournaments,null); assert.equal(d.seasons[0].history.length,1);
});

test("copas: as vagas saem da classificação e do campeão da Copa do Brasil, por 40 temporadas",()=>{
  const {x,s}=newBrasil(); let byCup=0, passed=0;
  assert.deepEqual(s.cups.map(c=>c.ids.length).join(),"32,32");
  const sorted=ids=>[...ids].sort().join();
  for(let year=0;year<40;year++){
    const cup=s.tournaments[3], lib=s.tournaments[4];
    assert.equal(cup.knockout[0].matches.length,16); assert.equal(lib.groups.length,8);
    assert.ok(lib.groups.every(g=>g.teams.length===4));
    assert.equal(new Set(lib.teams.map(t=>t.id)).size,32);
    x.simulateSeason(s);
    const [a,b]=s.tournaments.map(t=>t.league && Array.from(t.league.table,r=>r.id)), champion=x.nationalChampionId(s);
    const six=a.slice(0,6), expected=six.includes(champion) ? a.slice(0,7) : [...six,champion];
    six.includes(champion)?passed++:byCup++;
    assert.equal(sorted(x.seasonOutcome(s).berths),sorted(expected));
    assert.equal(sorted(x.seasonBerths(s.tournaments[0]).ids),sorted(expected));
    assert.ok(x.advanceSeason(s));
    assert.equal(sorted(s.cups[0].ids),sorted([...a,...b.slice(0,12)]));
    assert.equal(sorted(s.cups[1].ids.filter(id=>s.teams[id])),sorted(expected));
    assert.equal(s.history.at(-1).cups[0].champion,champion);
  }
  assert.ok(byCup && passed);
  assert.ok(Object.values(s.guests).every(t=>Math.abs(t.power-t.base)<=5));
  assert.equal(x.data.competitions[4].editions.length,40);
  x.save(); assert.ok(x.store.get("brocket-0-7").length<2000000,String(x.store.get("brocket-0-7").length));
});
test("liga criada antes das copas abre igual e pode ganhar copas no meio do ano",()=>{
  const {x,s}=newBrasil(brocket(),{national:null,continental:null});
  x.simulateSeason(s); const a=Array.from(s.tournaments[0].league.table,r=>r.id); x.advanceSeason(s);
  x.playMatches(s.tournaments[0],x.currentRoundMatches(s.tournaments[0]));
  x.save(); const raw=JSON.parse(x.store.get("brocket-0-7")); delete raw.seasons[0].cups; delete raw.seasons[0].guests;
  const y=brocket({"brocket-0-7":JSON.stringify(raw)}), r=y.data.seasons[0];
  assert.equal(r.tournaments.length,3); assert.equal(y.allTournamentMatches(r.tournaments[0]).filter(m=>m.played).length,10);
  const P=plain(y.SEASON_PRESET);
  assert.ok(y.addCups(r,{national:{...P.national,on:false},continental:{...P.continental,on:false}}).error);
  assert.ok(y.addCups(r,{national:P.national,continental:{...P.continental,source:"selecoesAmerica",spots:20}}).error);
  assert.equal(r.tournaments.length,3);
  assert.ok(!y.addCups(r,P).error);
  assert.equal(r.tournaments.length,5);
  assert.deepEqual([...r.cups[1].ids.slice(0,7)],a.slice(0,7));
  y.data.openSeason={id:r.id,division:4}; y.playMatches(r.tournaments[4],y.currentRoundMatches(r.tournaments[4])); y.save();
  const z=brocket({"brocket-0-7":y.store.get("brocket-0-7")});
  assert.equal(z.currentTournament().groups.length,8);
  z.simulateSeason(z.data.seasons[0]); assert.ok(z.advanceSeason(z.data.seasons[0]));
});
test("copas em ligas pequenas ajustam o tamanho ou explicam o problema",()=>{
  const x=brocket(), divisions=[{name:"A",source:"europaElite",count:8,up:0},{name:"B",source:"africa",count:6,up:1}];
  const make=(national,continental)=>x.createSeasons({name:"L",number:1,divisions,national,continental});
  const s=make({on:true,name:"Copa"},{on:true,name:"Mundo",source:"globais",spots:3}).season;
  assert.deepEqual([...s.cups.map(c=>c.ids.length)],[8,16]);
  x.simulateSeason(s); assert.ok(x.advanceSeason(s));
  assert.ok(make({on:false,name:""},{on:true,name:"M",source:"europaElite",spots:2}).error);
  assert.ok(make({on:true,name:" "},{on:false}).error);
  assert.equal(x.data.seasons.length,1);
});

test("campeões por temporada batem com as edições e com quem mudou de divisão",()=>{
  const {x,s}=newBrasil(), seen=[];
  for(let y=0;y<6;y++){ x.simulateSeason(s); seen.unshift({champions:s.tournaments.map(t=>t.champion),moves:plain(x.seasonOutcome(s).moves).map(m=>`${m.id}${m.from}${m.to}`).sort()}); if(y<5) x.advanceSeason(s); }
  const years=x.seasonChronicle(s), who=id=>(s.teams[id]||s.guests[id]).name;
  assert.deepEqual([...years.map(y=>y.number)],[6,5,4,3,2,1]);
  years.forEach((y,i)=>{
    assert.deepEqual([...y.titles.map(t=>who(t.champion))],[...seen[i].champions]);
    assert.deepEqual([...y.moves.map(m=>`${m.id}${m.from}${m.to}`)].sort(),seen[i].moves);
  });
  // A página do time soma o mesmo que as edições, em todos os times.
  const all=[...Object.values(s.teams),...Object.values(s.guests)].map(t=>[t,x.teamHistory(t.name)]);
  assert.equal(all.reduce((n,[,h])=>n+h.campaigns.filter(c=>c.champion).length,0),30);
  assert.equal(all.reduce((n,[,h])=>n+h.w-h.l,0),0);
  assert.equal(all.reduce((n,[,h])=>n+h.gf-h.ga,0),0);
  for(const [t,h] of all.filter(([t])=>s.teams[t.id])){
    assert.equal(h.campaigns.filter(c=>c.position).length,6);
    assert.equal(Object.keys(x.powerByYear(s,t.id)).length,6);
    assert.ok(!h.bestWin || h.bestWin.own>h.bestWin.other);
  }
});
test("página do time conta edições antigas",()=>{
  const x=brocket({"brocket-0-7":JSON.stringify({competitions:[{id:"c",name:"Copa",editions:[{id:"e",name:"Copa — 2025",champion:"A",runnerUp:"B",teams:["A","B"],matches:[{home:"B",away:"A",homeGoals:1,awayGoals:1,winner:"A",stage:"Final",pens:{a:3,b:4}},{home:"A",away:"B",homeGoals:4,awayGoals:0,stage:"Grupo A - Rodada 1"}]}]}]})});
  const h=x.teamHistory("A");
  assert.deepEqual([h.w,h.d,h.l,h.gf,h.ga,h.campaigns[0].label,h.campaigns[0].champion,h.bestWin.own,h.rival.times],[2,0,0,5,1,"2025",true,4,2]);
  assert.equal(x.teamHistory("C").campaigns.length,0);
});

// ---------- Motor de partidas ----------
const club=(name,power=80,style=0)=>({id:name,name,power,style});
const rates=(home,away,cfg={},context={},n=40000)=>{
  const r={home:0,draw:0,away:0,goals:0,rout:0};
  for(let i=0;i<n;i++){ const g=b.playSingle(home,away,cfg,context), d=g.homeGoals-g.awayGoals; r[d>0?"home":d?"away":"draw"]++; r.goals+=g.homeGoals+g.awayGoals; if(Math.max(g.homeGoals,g.awayGoals)>4) r.rout++; }
  return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v/n]));
};
const near=(x,target,tolerance,what)=>assert.ok(Math.abs(x-target)<=tolerance,`${what}: ${x}, esperado ${target}`);
test("motor: resultados perto dos do Brasileirão real",()=>{
  const even=rates(club("a"),club("b"));
  near(even.home,.476,.015,"mandante"); near(even.draw,.265,.015,"empate"); near(even.goals,2.4,.08,"gols"); near(even.rout,.02,.006,"goleadas");
  near(rates(club("a",90),club("b")).home,.719,.015,"favorito em casa");
});
test("motor: as opções de zebra e de realismo mudam o jogo na ordem certa",()=>{
  const wins=["low","medium","high","chaos"].map(upset=>rates(club("a",90),club("b"),{upset}).home);
  assert.ok(wins.every((x,i)=>!i || x<wins[i-1]-.02),wins.join());
  const goals=["realistic","normal","chaotic"].map(realism=>rates(club("a"),club("b"),{realism}).goals);
  assert.ok(goals.every((x,i)=>!i || x>goals[i-1]+.1),goals.join());
});
test("motor: a final em jogo único é neutra; as outras fases e a final em ida e volta não",()=>{
  const share=(cfg,final)=>{ let n=0; for(let i=0;i<30000;i++) if(b.playKnockout(club("a"),club("b"),cfg,final).winner.id==="a") n++; return n/30000; };
  const single={legs:"single",finalRule:"single",extraTime:true,penalties:true};
  near(share(single,true),.5,.015,"final");
  assert.ok(share(single,false)>.57);
  assert.equal(b.playKnockout(club("a"),club("b"),{...single,legs:"two",finalRule:"same"},true).legs.length,2);
  assert.equal(b.playKnockout(club("a"),club("b"),{...single,legs:"two"},true).legs,undefined);
});
test("motor: ataque e defesa mudam os gols, e a média é sempre a força",()=>{
  const open=rates(club("a",80,10),club("b",80,10)), closed=rates(club("a",80,-10),club("b",80,-10));
  assert.ok(open.goals>closed.goals+.8,`${open.goals} ${closed.goals}`);
  for(const t of b.packs.brasileiros.teams.map(([name,power])=>({name,power}))){
    assert.equal(b.teamAttack(t)+b.teamDefense(t),t.power*2);
    assert.ok(Math.abs(b.teamAttack(t)-t.power)<=4);
  }
  const t=club("a",80,2);
  assert.equal(b.styleFor(t,"attack","86"),6); assert.equal(b.styleFor(t,"defense","86"),-6);
  assert.equal(b.styleFor(t,"attack",""),2); assert.equal(b.styleFor(t,"attack","999"),15);
});
test("fase: sai dos últimos 5 jogos, conta resultado digitado e nunca passa de 3",()=>{
  const t=create("league",6,{leagueTurns:"double"});
  t.teams.concat(t.league.teams).forEach(x=>{ x.power=80; });
  assert.equal(b.teamForms(t).size,0);
  const id=t.league.teams[0].id, games=b.allTournamentMatches(t).filter(m=>m.home.id===id || m.away.id===id);
  const result=(m,win)=>b.applyManualResult(t,m.id,(m.home.id===id)===win?{homeGoals:3,awayGoals:0}:{homeGoals:0,awayGoals:3});
  games.slice(0,5).forEach(m=>result(m,true));
  const good=b.teamForms(t).get(id); assert.ok(good>2.5 && good<=3,String(good));
  games.slice(5).forEach(m=>result(m,false));
  const bad=b.teamForms(t).get(id); assert.ok(bad<-2.5 && bad>=-3,String(bad));
  const up=rates(club("a"),club("b"),{},{form:new Map([["a",3]])}).home, down=rates(club("a"),club("b"),{},{form:new Map([["a",-3]])}).home;
  assert.ok(up>down+.05);
});
test("ataque corrigido na temporada vale nos jogos que faltam, é salvo e segue no ano seguinte",()=>{
  const x=brocket(), {season:s}=x.createSeasons({...x.SEASON_PRESET,number:1}), id=s.divisions[0].ids[0], power=s.teams[id].power;
  x.setSeasonStyle(s,id,"attack",String(power+9));
  assert.equal(s.teams[id].power,power);
  assert.ok(s.tournaments.flatMap(t=>b.allTournamentMatches(t)).flatMap(m=>[m.home,m.away]).filter(y=>y.id===id).every(y=>y.style===9));
  x.save();
  const again=brocket(Object.fromEntries(x.store)), s2=again.data.seasons[0];
  assert.equal(s2.teams[id].style,9);
  again.simulateSeason(s2); again.advanceSeason(s2);
  assert.equal(s2.teams[id].style,9);
  assert.equal(again.teamAttack(s2.tournaments.flatMap(t=>t.teams).find(y=>y.id===id)),s2.teams[id].power+9);
});
test("ano do time: espalha a tabela da liga, repete nas copas da temporada e não entra em torneio avulso",()=>{
  const names=b.packs.brasileiros.teams.map(([name,power])=>({...club(name,power),style:undefined}));
  let first=0, last=0; const n=60;
  for(let i=0;i<n;i++){
    const t={id:`liga${i}`,cfg:{format:"league",leagueTurns:"double"},teams:names.map(x=>({...x})),status:"running",groups:[],knockout:[]};
    b.setupLeague(t); b.playAll(t);
    first+=t.league.table[0].pts/n; last+=t.league.table.at(-1).pts/n;
  }
  near(first,83,4,"campeão"); near(last,24,4,"último");
  const team=names[0], season=number=>({id:"s",number});
  const inLeague=b.yearBoost({cfg:{format:"league",season:season(1)}},team);
  assert.equal(b.yearBoost({cfg:{format:"groups",season:season(1)}},team),inLeague);
  assert.notEqual(b.yearBoost({cfg:{format:"league",season:season(2)}},team),inLeague);
  assert.equal(b.yearBoost({id:"x",cfg:{format:"playoffs"}},team),0);
});

test("ligas da Europa: times próprios, sem rebaixamento, quatro vagas na Champions",()=>{
  const x=brocket(), screen=fs.readFileSync(path.join(__dirname,"../js/torneio.js"),"utf8").split(/[|\n]/);
  const drawn=new Set(screen.filter(l=>/:[a-z]{2}[-hvtmd]$/.test(l)).map(l=>l.split(":")[0])), real=new Set(screen.filter(l=>/:\d+\*?$/.test(l)).map(l=>l.split(":")[0]));
  for(const key of ["inglaterra","espanha","italia","alemanha","franca"]){
    const spec=plain(x.SEASON_PRESETS[key]), size=["alemanha","franca"].includes(key)?18:20;
    assert.equal(x.packs[key].teams.length,size);
    x.packs[key].teams.forEach(([name])=>assert.ok(real.has(name) && drawn.has(name) && x.KNOWN_SHORTS[name],name));
    assert.equal(new Set(x.packs[key].teams.map(([n])=>x.KNOWN_SHORTS[n])).size,size,`${key}: siglas repetidas`);
    const {season:s,error}=x.createSeasons({...spec,number:1});
    assert.equal(error,undefined);
    const own=[...s.divisions[0].ids].sort();
    for(let y=0;y<5;y++){
      assert.equal(s.tournaments[1].teams.length,32);
      x.simulateSeason(s);
      const top=s.tournaments[0].league.table.slice(0,4).map(t=>t.id);
      assert.equal(x.seasonOutcome(s).moves.length,0);
      x.advanceSeason(s);
      assert.deepEqual([...s.cups[0].ids].slice(0,4),[...top]);
      assert.equal(new Set(s.cups[0].ids).size,32);
      assert.equal(s.cups[0].ids.filter(id=>s.teams[id]).length,4);
      assert.deepEqual([...s.divisions[0].ids].sort(),own);
    }
  }
  const names=x.data.competitions.map(c=>c.name);
  assert.equal(new Set(names).size,10);
  assert.ok(names.includes("Champions League") && names.includes("Champions League (Liga espanhola)"));
});

// ---------- Revisão da 0.14.1 ----------
test("mando: ninguém joga mais em casa do que fora, nem muitas vezes seguidas",()=>{
  const check=(rounds,label)=>{
    const where=new Map();
    rounds.forEach(matches=>matches.forEach(m=>[[m.home,"C"],[m.away,"F"]].forEach(([t,x])=>where.set(t.id,(where.get(t.id)||"")+x))));
    for(const x of where.values()){
      const home=x.split("C").length-1;
      assert.ok(Math.abs(home-(x.length-home))<=1,`${label}: ${x}`);
      assert.ok(!/CCCC|FFFF/.test(x),`${label}: ${x}`);
    }
  };
  for(let n=4;n<=24;n++) for(const leagueTurns of ["single","double"]) check(create("league",n,{leagueTurns}).league.rounds.map(r=>r.matches),`liga ${n} ${leagueTurns}`);
  for(const n of [3,4,5,6,7,8]) for(const groupTurns of ["single","double"]){
    const g=create("groups",n,{groupSize:n,groupCount:1,groupTurns}).groups[0], rounds=new Map();
    g.matches.forEach(m=>rounds.set(m.stage,[...(rounds.get(m.stage)||[]),m]));
    check([...rounds.values()],`grupo ${n} ${groupTurns}`);
    assert.equal(g.matches.length,n*(n-1)/(groupTurns==="double"?1:2));
  }
});
test("a prévia conta os classificados como o torneio de verdade",()=>{
  for(const [n,groupCount,per,extra] of [[16,4,2,8],[16,4,1,12],[12,4,2,6],[48,12,2,8],[10,3,2,2],[9,3,3,4]]){
    const t=create("groups",n,{groupCount,qualifiersPerGroup:per,bestExtraQualifiers:extra});
    const expected=b.qualifiedCount(t.groups.map(g=>g.teams.length),t.cfg);
    groupStage(t);
    const first=t.knockout[0];
    assert.equal(expected,first.matches.length*2+(first.byes?.length||0),`${n} times, ${per}+${extra}`);
  }
});
test("placar digitado tem limite, e vitória no placar não guarda pênaltis nem prorrogação de antes",()=>{
  const t=create("playoffs",4), m=t.knockout[0].matches[0];
  assert.ok(b.applyManualResult(t,m.id,{homeGoals:999,awayGoals:0,decision:"normal"}).error);
  assert.equal(m.played,false);
  b.applyManualResult(t,m.id,{homeGoals:1,awayGoals:1,decision:"ap_pens",homePens:4,awayPens:3});
  assert.equal(m.meta,"A.P. • pênaltis");
  b.applyManualResult(t,m.id,{homeGoals:5,awayGoals:0,decision:"ap_pens",homePens:4,awayPens:3});
  assert.deepEqual([m.meta,m.pens],["",null]);
  b.applyManualResult(t,m.id,{homeGoals:2,awayGoals:1,decision:"ap"});
  assert.equal(m.meta,"A.P.");
});
test("campeão aparece em qualquer divisão, sem sair da lista de quem subiu",()=>{
  const t=(divisionTier,promotedCount)=>({status:"finished",cfg:{divisionTier,promotedCount},league:{table:[1,2,3,4]}});
  for(const tier of ["top","middle","bottom","none"]) assert.equal(b.leagueRowTag(t(tier,0),{},0),"champion",tier);
  assert.equal(b.leagueRowTag(t("bottom",2),{},0),"promoted");
});
test("edição da temporada é salva mesmo se o campeonato foi apagado no meio do ano",()=>{
  const x=brocket(), {season:s}=x.createSeasons({...x.SEASON_PRESET,number:1});
  x.data.competitions=x.data.competitions.filter(c=>!/Série A/.test(c.name));
  x.simulateSeason(s);
  const c=x.data.competitions.filter(y=>/Série A/.test(y.name));
  assert.equal(c.length,1);
  assert.equal(c[0].editions.length,1);
  x.advanceSeason(s); x.simulateSeason(s);
  assert.equal(c[0].editions.length,2);
});
test("times só com emojis ou letras não latinas têm identidade própria",()=>{
  const ids=["日本","🔥🔥","中国","Santos"].map(n=>b.team(n,70).id);
  assert.equal(new Set(ids).size,4);
  assert.ok(ids.every(Boolean));
  assert.equal(ids[3],"santos");
  const old=brocket({"brocket-0-7":JSON.stringify({customTeams:[{id:"",name:"日本",power:70}]})});
  assert.equal(old.data.customTeams[0].id,ids[0]);
});
test("importar campeonatos: texto errado não muda nada; edições importadas já têm identidade",()=>{
  const x=brocket();
  const before=JSON.stringify(x.data);
  for(const text of ["{",'"x"',"{}",'{"competitions":"x"}','{"packs":[{"name":"P","teams":{"a":1}}]}','{"teams":[null]}','{"competitions":[{"name":"I","editions":[null]}]}']){
    assert.ok(x.importChampionships(text).error,text);
    assert.equal(JSON.stringify(x.data),before,text);
  }
  const out=x.importChampionships('{"competitions":[{"name":"Imp","editions":[{"name":"2020","champion":"Santos","teams":["Santos"]},{"name":"2021","champion":"Santos","teams":["Santos"]}]}]}');
  assert.equal(out.competitions,1);
  assert.equal(new Set(x.data.competitions[0].editions.map(e=>e.id)).size,2);
  assert.ok(x.data.competitions[0].editions[0].id);
});
test("renomear um campeonato muda também as edições salvas e o torneio em andamento",()=>{
  const x=brocket(), {season:s}=x.createSeasons({...x.SEASON_PRESET,number:1});
  x.simulateSeason(s); x.advanceSeason(s);
  const c=x.data.competitions[0], old=c.name;
  x.renameCompetition(c,"Liga Nova");
  assert.equal(c.editions[0].name,"Liga Nova — Temporada 1");
  assert.equal(c.editions[0].championshipName,"Liga Nova");
  assert.equal(s.tournaments[0].cfg.championshipName,"Liga Nova");
  assert.equal(s.tournaments[0].cfg.name,"Liga Nova — Temporada 2");
  assert.ok(s.tournaments[1].cfg.championshipName!=="Liga Nova" && old!=="Liga Nova");
});
test("escudos oficiais: acha o time pela sigla ou pelo nome e não confunde os outros",()=>{
  const known=[{name:"Manchester City",power:93},{name:"Arsenal",power:88},{name:"Fulham",power:79}];
  const found=b.crestMatches([{name:"Man City",short:"MCI",crest:"a"},{name:"Arsenal",short:"XXX",crest:"b"},{name:"Outro",short:"OUT",crest:"c"}],known);
  assert.deepEqual(plain(found.map(t=>t?.name||null)),["Manchester City","Arsenal",null]);
});

// ---------- Reabrir edições encerradas ----------
const names=list=>Array.from(list,x=>x.name);
const scores=t=>JSON.stringify(b.allTournamentMatches(t).map(m=>[m.stage,m.home.name,m.away.name,m.homeGoals,m.awayGoals,m.winner?.name||null,m.pens?[m.pens.a,m.pens.b]:null,m.legs?.map(l=>[l.home.name,l.homeGoals,l.awayGoals])]));
test("temporada encerrada reabre com os mesmos jogos, tabelas, grupos e fases",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.simulateSeason(s);
  const before=structuredClone(JSON.parse(JSON.stringify(s.tournaments)));
  x.advanceSeason(s); x.save();
  const again=brocket(Object.fromEntries(x.store)), s2=again.data.seasons[0];
  before.forEach((t,i)=>{
    const {c,e}=again.seasonEdition(s2,1,i), back=again.editionTournament(c,e);
    assert.equal(scores(back),scores(t));
    assert.equal(back.champion,t.champion);
    if(t.league) assert.deepEqual(Array.from(back.league.table,r=>[r.name,r.pts,r.gf]),t.league.table.map(r=>[r.name,r.pts,r.gf]));
    assert.deepEqual(Array.from(back.groups,g=>names(g.table)),t.groups.map(g=>names(g.table)));
    assert.deepEqual(Array.from(back.knockout,r=>[r.name,r.matches.length]),t.knockout.map(r=>[r.name,r.matches.length]));
  });
  assert.deepEqual(Array.from(again.seasonParts(s2,1)),["Série A","Série B","Série C","Copa do Brasil","Libertadores"]);
});
test("edições antigas, sem ida e volta nem ordem dos grupos, também reabrem",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.simulateSeason(s);
  s.tournaments.forEach((t,i)=>{
    const {c,e}=x.seasonEdition(s,1,i);
    delete e.groupOrder; delete e.tiePreset; e.games.forEach(g=>{ g.length=Math.min(g.length,8); });
    const back=x.editionTournament(c,e);
    assert.equal(x.allTournamentMatches(back).length,x.allTournamentMatches(t).length);
    // Os dois primeiros de cada grupo são os que jogaram o mata-mata.
    back.groups.forEach((g,k)=>assert.deepEqual(names(g.table.slice(0,2)).sort(),names(t.groups[k].table.slice(0,2)).sort()));
  });
});
test("edições normais e importadas reabrem, mesmo incompletas",()=>{
  const x=brocket();
  x.data.competitions.push({id:"c",name:"Copa",editions:[]});
  for(const [format,n,extra] of [["playoffs",11,{legs:"two"}],["groups",12,{groupCount:3,bestExtraQualifiers:2}],["league",7,{leagueTurns:"double"}]]){
    const t=create(format,n,{...extra,saveMode:"history",competitionId:"c",name:`Copa — ${format}`,championshipName:"Copa"});
    x.playAll(t); x.saveEdition(t);
    const e=x.data.competitions[0].editions.at(-1), back=x.editionTournament(x.data.competitions[0],JSON.parse(JSON.stringify(e)));
    assert.equal(scores(back),scores(t));
    if(format==="playoffs") assert.deepEqual(names(back.knockout[0].byes).sort(),names(t.knockout[0].byes).sort());
  }
  const only=x.editionTournament({id:"i",name:"Importado"},{id:"1",champion:"Santos"});
  assert.equal(only.champion,"Santos"); assert.equal(only.league,null);
  assert.equal(x.editionTournament({id:"i",name:"Importado"},{id:"2"}).teams.length,0);
});
test("rodada da temporada: todas as divisões andam juntas e as copas terminam na última rodada",()=>{
  for(const preset of Object.values(b.SEASON_PRESETS).filter(p=>!p.divisions[0].qualifiers)){
    const x=brocket(), s=x.createSeasons({...preset,number:1}).season, total=Math.max(...x.leagueTournaments(s).map(t=>t.league.rounds.length));
    for(let r=1;r<=total;r++){
      assert.equal(x.seasonRound(s),r);
      // Com mais de uma copa, as finais ficam em semanas diferentes: a última da lista fecha o ano.
      s.tournaments.forEach((t,i)=>{ if(!t.league && r<=total-(s.tournaments.length-1-i)) assert.notEqual(t.status,"finished",`${preset.name} copa ${i} acabou antes da rodada ${r}`); });
      x.playSeasonRound(s);
    }
    assert.ok(x.seasonFinished(s),preset.name);
    assert.ok(x.data.competitions.every(c=>c.editions.length===1));
  }
});
test("rodada da temporada: se as divisões acabaram antes, o botão termina as copas",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.leagueTournaments(s).forEach(t=>{ x.playAll(t); x.saveEdition(t); });
  let taps=0;
  while(!x.seasonFinished(s) && taps<30){ assert.equal(x.seasonRound(s),null); x.playSeasonRound(s); taps++; }
  assert.equal(taps,13); // 6 rodadas de grupos, 3 idas, 3 voltas e a final
});

const oldCrest=n=>`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"></linearGradient></defs><text>${n}</text></svg>`)}`;
test("escudos desenhados por versões antigas saem, e os importados ficam",()=>{
  const mine="https://exemplo.com/x.png", svg="data:image/svg+xml;charset=UTF-8,%3Csvg%3E%3C/svg%3E";
  const old={crests:{Santos:oldCrest("SA"),Goiás:mine,crest:svg},customTeams:[{id:"a",name:"A",crest:oldCrest("A")},{id:"b",name:"B",crest:mine}],customPacks:[{id:"p",name:"P",teams:[{name:"C",crest:oldCrest("C")},{name:"D",crest:svg}]}]};
  const x=brocket({"brocket-0-7":JSON.stringify(old)});
  for(const d of [x.data,x.readBackup(JSON.stringify(old)).data]){
    assert.deepEqual({...d.crests},{Goiás:mine,crest:svg});
    assert.deepEqual(Array.from(d.customTeams,t=>t.crest),[undefined,mine]);
    assert.deepEqual(Array.from(d.customPacks[0].teams,t=>t.crest),[undefined,svg]);
  }
});
test("começar do zero não grava escudos",()=>{ const x=brocket(); x.save(); assert.ok(x.store.get("brocket-0-7").length<400); });
test("lembrete de backup: só com algo a perder, uma vez por semana e se mudou",()=>{
  const day=864e5, now=1e12, x=brocket();
  assert.equal(x.backupDue(now),false);
  x.data.competitions.push({id:"c",name:"Copa",editions:[{id:"e",name:"1"}]});
  assert.equal(x.backupDue(now),true);
  x.snoozeBackup(now);
  assert.equal(x.backupDue(now+6*day),false);
  assert.equal(x.backupDue(now+7*day),true);
  x.markBackup(x.backupText(),now);
  assert.equal(x.backupDue(now+30*day),false,"nada mudou");
  x.data.competitions[0].editions.push({id:"f",name:"2"});
  assert.equal(x.backupDue(now+6*day),false);
  assert.equal(x.backupDue(now+8*day),true);
  assert.ok(!x.backupText().includes("snoozed"));
});
test("backup antigo, em texto com espaços, continua aceito",()=>{
  const x=brocket(), text=JSON.stringify({competitions:[{id:"c",name:"Copa",editions:[]}]},null,2);
  assert.equal(x.readBackup("\uFEFF"+text).data.competitions[0].name,"Copa");
});
test("ligar e desligar temporadas: edições, forças e histórico ficam",()=>{
  const x=brocket();
  const s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.simulateSeason(s); x.advanceSeason(s);
  const editions=()=>JSON.stringify(x.data.competitions.map(c=>[c.name,c.editions]));
  assert.equal(x.freeCompetitions().length,0);
  const before=editions(), powers=JSON.stringify(s.teams), ids=JSON.stringify(s.divisions.map(d=>d.ids));
  x.playMatches(s.tournaments[0],x.currentRoundMatches(s.tournaments[0]));
  const c=x.pauseSeasons(s);
  assert.equal(x.data.seasons.length,0);
  assert.equal(x.freeCompetitions().length,x.data.competitions.length);
  assert.equal(editions(),before);
  x.save();
  const y=brocket({"brocket-0-7":x.store.get("brocket-0-7")}), again=y.data.competitions.find(z=>z.id===c.id), r=y.resumeSeasons(again);
  assert.equal(again.paused,undefined);
  assert.equal(y.leagueOf(again),r);
  assert.equal(r.number,2); assert.equal(r.history.length,1);
  assert.equal(JSON.stringify(r.teams),powers); assert.equal(JSON.stringify(r.divisions.map(d=>d.ids)),ids);
  assert.equal(JSON.stringify(y.data.competitions.map(z=>[z.name,z.editions])),before);
  y.simulateSeason(r);
  assert.equal(again.editions.length,2);
});
test("desligar com a temporada terminada não joga o ano de novo, e uma copa já terminada não repete o número",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.simulateSeason(s);
  const c=x.pauseSeasons(s);
  assert.equal(c.paused.number,2); assert.equal(c.paused.history.length,1);
  const r=x.resumeSeasons(c), cup=r.tournaments.at(-1);
  x.playAll(cup); x.saveEdition(cup);
  const n=x.resumeSeasons(x.pauseSeasons(r)).number;
  assert.equal(n,3);
});
test("temporada desligada ilegível é descartada, e o campeonato fica",()=>{
  const x=brocket({"brocket-0-7":JSON.stringify({competitions:[{id:"c",name:"Liga",paused:{teams:{}},editions:[{id:"e",name:"1"}]}]})});
  assert.equal(x.data.competitions[0].paused,undefined);
  assert.equal(x.data.competitions[0].editions.length,1);
});
test("ligar em um campeonato normal continua a numeração e guarda as edições",()=>{
  const x=brocket(), c={id:"liga",name:"Liga",editions:[]};
  x.data.competitions.push(c);
  const t=create("league",8,{saveMode:"history",competitionId:"liga",seasonName:"Edição 1",name:"Liga — Edição 1"});
  x.playAll(t); x.saveEdition(t);
  const first=JSON.stringify(c.editions[0]);
  const s=x.createSeasons({name:"Liga",number:2,divisions:[{name:"1ª",source:"comp:liga",count:8}]}).season;
  assert.equal(x.leagueOf(c),s); assert.equal(s.number,2);
  x.simulateSeason(s);
  assert.equal(c.editions.length,2); assert.equal(JSON.stringify(c.editions[0]),first);
  assert.deepEqual([...c.editions[1].teams].sort(),[...c.editions[0].teams].sort());
});
test("regras da próxima edição: guardadas ou tiradas dos jogos de edições antigas",()=>{
  for(const [format,n,extra] of [["league",10,{leagueTurns:"double"}],["league",9,{}],["groups",16,{groupCount:4}],["groups",24,{groupCount:6,bestExtraQualifiers:4,groupTurns:"double"}],["playoffs",12,{legs:"two"}],["playoffs",8,{}]]){
    const x=brocket(), c={id:"c",name:"Copa",editions:[]};
    x.data.competitions.push(c);
    const t=create(format,n,{saveMode:"history",competitionId:"c",seasonName:"Edição 1",name:"Copa — Edição 1",...extra});
    x.playAll(t); x.saveEdition(t);
    const e=c.editions[0], kept=x.editionRules(c,e);
    delete e.rules;
    const read=x.editionRules(c,e), keys=["format","teamCount","legs",...(format==="league"?["leagueTurns"]:format==="groups"?["groupTurns","groupCount","groupSize","qualifiersPerGroup","bestExtraQualifiers"]:[])];
    for(const k of keys){ assert.equal(kept[k],t.cfg[k],`${format} ${n} ${k}`); assert.equal(read[k],t.cfg[k],`antiga: ${format} ${n} ${k}`); }
  }
});
test("nome da próxima edição",()=>{
  const x=brocket(), next=names=>x.nextEditionName({name:"Copa",editions:names.map((n,i)=>({id:`${i}`,name:`Copa — ${n}`}))});
  assert.equal(next([]),"Edição 1");
  assert.equal(next(["Edição 1"]),"Edição 2");
  assert.equal(next(["2025","2026"]),"2027");
  assert.equal(next(["Temporada 1","Temporada 1"]),"Edição 3");
  assert.equal(next(["Verão"]),"Edição 2");
});

// ---------- Liga com mata-mata e disputa de acesso (0.19.0) ----------
// Até a 0.30.0 a liga tinha 2 divisões e 40 times. As ligas criadas assim continuam valendo.
const europa2=()=>{ const spec=structuredClone(plain(b.SEASON_PRESETS.europa)); spec.divisions.length=2; spec.divisions.forEach(d=>{ d.source="championsLeague"; }); return spec; };
const newEuropa=(spec=europa2())=>{ const x=brocket(), out=x.createSeasons(spec); assert.equal(out.error,undefined); return {x,s:out.season}; };
const until=(x,t,stage)=>{ while(t.status!=="finished" && t.currentStage!==stage) x.playMatches(t,x.currentRoundMatches(t)); };
const ids=list=>Array.from(list,x=>x.id);

test("liga europeia: 40 times, turno único, 8 no mata-mata, final única, por 25 temporadas",()=>{
  const {x,s}=newEuropa(), all=Object.keys(s.teams).sort();
  assert.equal(all.length,40); assert.equal(s.number,2027);
  for(let year=0;year<25;year++){
    assert.equal(s.number,2027+year);
    x.simulateSeason(s);
    const before=s.divisions.map(d=>[...d.ids]);
    x.leagueTournaments(s).forEach((t,i)=>{
      const table=ids(t.league.table), top=table.slice(0,8), place=id=>table.indexOf(id);
      assert.equal(t.league.rounds.length,19);
      assert.deepEqual(Array.from(t.knockout,r=>[r.name,r.matches.length]),[["Quartas",4],["Semifinal",2],["Final",1]]);
      const pairs=t.knockout[0].matches.map(m=>[place(m.home.id),place(m.away.id)].sort((a,b)=>a-b).join());
      assert.deepEqual([...pairs].sort(),["0,7","1,6","2,5","3,4"]);
      t.knockout.slice(0,2).flatMap(r=>[...r.matches]).forEach(m=>{ assert.equal(m.legs.length,2); assert.ok(place(m.legs[1].home.id)<place(m.legs[1].away.id),"a volta é na casa da melhor campanha"); assert.ok(!(m.meta||"").includes("A.P.")); });
      const final=t.knockout[2].matches[0]; assert.equal(final.legs,undefined); assert.equal(t.champion,final.winner.name); assert.ok(top.includes(final.winner.id));
      if(!i){ assert.equal(t.access,undefined); return; }
      const up=[...x.promotedIds(t)], direct=new Set([table[0],final.winner.id]), semis=t.knockout[1].matches.map(m=>m.loser.id);
      const pool=new Set([...table.slice(1,4),final.loser.id,...semis].filter(id=>!direct.has(id)));
      assert.equal(new Set(up).size,3); direct.forEach(id=>assert.ok(up.includes(id)));
      up.filter(id=>!direct.has(id)).forEach(id=>assert.ok(pool.has(id)));
      assert.deepEqual([...x.accessEntrants(t)].sort(),[...pool].sort());
      assert.ok(pool.size>3-direct.size && pool.size<=6);
      t.access.flatMap(r=>[...r.matches]).forEach(m=>{ assert.ok(!m.legs?.length); });
      // Quem joga em casa, e quem espera, tem a melhor média das colocações nas duas fases (0.42.0).
      const fall=id=>final.loser.id===id ? 2 : semis.includes(id) ? 3 : 5, average=id=>(place(id)+1+fall(id))/2;
      const better=(p,q)=>average(p)<average(q) || average(p)===average(q) && place(p)<place(q);
      t.access.forEach(r=>{
        r.matches.forEach(m=>assert.ok(better(m.home.id,m.away.id),"joga em casa quem tem a melhor média"));
        (r.byes||[]).forEach(z=>r.matches.forEach(m=>assert.ok(better(z.id,m.home.id),"espera quem tem a melhor média")));
      });
    });
    const up=[...x.promotedIds(s.tournaments[1])], down=ids(s.tournaments[0].league.table.slice(-3));
    x.advanceSeason(s);
    assert.deepEqual([...s.divisions[0].ids].sort(),[...before[0].filter(id=>!down.includes(id)),...up].sort());
    assert.deepEqual([...s.divisions.flatMap(d=>[...d.ids])].sort(),all);
  }
});
test("liga europeia: líder que também é campeão sobe uma vez, e a disputa vale duas vagas",()=>{
  for(let n=0;n<400;n++){
    const {x,s}=newEuropa(), t=s.tournaments[1]; x.playAll(t);
    if(t.league.table[0].name!==t.champion) continue;
    assert.equal(new Set(x.promotedIds(t)).size,3);
    const last=t.access.at(-1); assert.equal(last.matches.length+(last.byes?.length||0),2);
    return;
  }
  assert.fail("não aconteceu em 400 temporadas");
});
test("liga europeia: histórico, edições e tela de consulta contam o campeão da final e os três que subiram",()=>{
  const {x,s}=newEuropa(), kept=[];
  for(let y=0;y<12;y++){ x.simulateSeason(s); kept.push(s.tournaments.map(t=>({champion:t.champion,runnerUp:t.runnerUp,up:t.teams.filter(z=>[...x.promotedIds(t)].includes(z.id)).map(z=>z.name).sort(),access:(t.access||[]).map(r=>[r.name,r.matches.length,(r.byes||[]).map(z=>z.name).sort().join()].join("|")).join()}))); x.advanceSeason(s); }
  const years=[...x.seasonChronicle(s)].reverse();
  kept.forEach((k,y)=>{
    assert.equal(s.teams[years[y].titles[0].champion].name,k[0].champion); assert.equal(s.teams[years[y].titles[1].runnerUp].name,k[1].runnerUp);
    assert.deepEqual(Array.from(years[y].moves.filter(m=>m.to===0),m=>s.teams[m.id].name).sort(),[...k[1].up]);
    [0,1].forEach(i=>{
      const {c,e}=x.seasonEdition(s,2027+y,i), t=x.editionTournament(c,e);
      assert.equal(e.champion,k[i].champion); assert.deepEqual([...e.promoted].sort(),[...k[i].up]); assert.equal(e.relegated.length,i?0:3);
      assert.deepEqual(Array.from(t.knockout,r=>r.name),["Quartas","Semifinal","Final"]);
      const tags=t.league.table.map((z,n)=>x.leagueRowTag(t,z,n));
      assert.equal(tags.filter(g=>g==="promoted").length,i?3:0); assert.equal(tags.filter(g=>g==="champion").length,i?0:1);
      assert.equal((t.access||[]).map(r=>[r.name,r.matches.length,(r.byes||[]).map(z=>z.name).sort().join()].join("|")).join(),k[i].access);
    });
    const champ=x.teamHistory(k[0].champion).campaigns.find(c=>c.season.number===2027+y);
    assert.ok(champ.champion && champ.position===null && champ.stage==="Final");
  });
});
test("liga europeia: salva e recarrega em qualquer fase",()=>{
  for(const stage of ["league","knockout","access"]){
    const {x,s}=newEuropa(), t=s.tournaments[1];
    until(x,t,stage); x.playMatches(t,[x.currentRoundMatches(t)[0]]); x.save();
    const y=brocket(Object.fromEntries(x.store)), again=y.data.seasons[0].tournaments[1];
    assert.equal(JSON.stringify(y.packTournament(again)),JSON.stringify(x.packTournament(t)),stage);
    const back=y.readBackup(y.backupText()).data.seasons[0];
    assert.equal(back.divisions[0].qualifiers,8); assert.equal(back.divisions[1].turns,"single");
    y.simulateSeason(y.data.seasons[0]); assert.equal([...y.promotedIds(y.data.seasons[0].tournaments[1])].length,3);
  }
});
test("liga europeia: placar corrigido refaz só o que depende dele",()=>{
  for(let n=0;n<8;n++){
    const {x,s}=newEuropa(), t=s.tournaments[1]; x.playAll(t); x.saveEdition(t);
    const flip=(m,home)=>x.applyManualResult(t,m.id,m.legs?.length===2 ? {legs:[{homeGoals:home?5:0,awayGoals:home?0:5},{homeGoals:0,awayGoals:0}],decision:"normal"} : {homeGoals:home?5:0,awayGoals:home?0:5,decision:"normal"});
    const table=()=>ids(t.league.table).slice(0,8).join();
    // Mesmo resultado: nada é refeito.
    const final=t.knockout[2].matches[0]; assert.equal(flip(final,final.winner.id===final.home.id).discarded,0); assert.equal(t.status,"finished");
    // Outro campeão: a disputa de acesso recomeça.
    const games=t.access.flatMap(r=>[...r.matches]).length; assert.equal(flip(final,final.winner.id!==final.home.id).discarded,games);
    assert.equal(t.currentStage,"access"); assert.equal(t.status,"running"); x.playAll(t); assert.equal([...x.promotedIds(t)].length,3);
    // Na disputa: só as fases seguintes dela.
    const a=t.access[0].matches[0], later=t.access.slice(1).flatMap(r=>[...r.matches]).length;
    assert.equal(flip(a,a.winner.id!==a.home.id).discarded,later); assert.equal(t.knockout.length,3); x.playAll(t); assert.equal([...x.promotedIds(t)].length,3);
    // Nas quartas: semifinal, final e disputa.
    const q=t.knockout[0].matches[0]; flip(q,q.winner.id!==q.home.id); assert.equal(t.access,undefined); assert.equal(t.status,"running"); x.playAll(t);
    t.knockout[1].matches.forEach(m=>assert.ok(x.leaguePlace(t,m.away.id)<x.leaguePlace(t,m.home.id)));
    // Na tabela: refaz o mata-mata só se os oito mudarem de time ou de ordem.
    const old=table(), m=t.league.rounds[0].matches.find(m=>m.home.id===t.league.table[7].id||m.away.id===t.league.table[7].id), before=t.knockout[0].matches[0].id;
    flip(m,m.home.id!==t.league.table[7].id);
    assert.equal(t.knockout[0].matches[0].id===before,table()===old);
    if(table()!==old){ assert.equal(t.status,"running"); assert.equal(t.knockout.length,1); }
    x.playAll(t); x.saveEdition(t); const e=x.seasonEdition(s,2027,1).e; assert.equal(e.champion,t.champion); assert.equal(e.promoted.length,3);
  }
});
test("liga europeia: as duas divisões andam juntas, fase a fase",()=>{
  const {x,s}=newEuropa(); let steps=0;
  while(!x.seasonFinished(s)){ const n=x.seasonRound(s); x.leagueTournaments(s).filter(t=>t.status!=="finished").forEach(t=>assert.equal(x.divisionStep(t)+1,n)); assert.equal(n,++steps); x.playSeasonRound(s); assert.ok(steps<30); }
  assert.ok(steps>=25 && steps<=27); assert.equal(x.seasonRounds(s),24);
});
test("liga própria com mata-mata: recusa o que não fecha e aceita 1, 2 ou 3 vagas, com 4 ou 8 no mata-mata",()=>{
  const spec=(up,qualifiers,count=12)=>({name:"Teste",number:1,divisions:[{name:"A",source:"europeus",count,up:0},{name:"B",source:"europaAlternativos",count,up,qualifiers}],national:{on:false},continental:{on:false}});
  assert.match(brocket().createSeasons(spec(4,8)).error,/no máximo 3/);
  assert.match(brocket().createSeasons(spec(2,8,6)).error,/mata-mata/);
  for(const up of [1,2,3]) for(const q of [4,8]){
    const x=brocket(), {season:s}=x.createSeasons({...spec(up,q),national:{on:true,name:"Copa"}});
    for(let y=0;y<15;y++){ x.simulateSeason(s); const won=[...x.promotedIds(s.tournaments[1])]; assert.equal(won.length,up); assert.ok(won.includes(s.tournaments[1].teams.find(t=>t.name===s.tournaments[1].champion).id)); x.advanceSeason(s); assert.deepEqual(s.divisions.map(d=>d.ids.length),[12,12]); }
  }
});

test("forças das listas: o mesmo time tem a mesma força em todas; o que está salvo não muda",()=>{
  const x=brocket(), known={};
  Object.entries(x.packs).filter(([k])=>!["classicos","bluelock"].includes(k)).forEach(([k,p])=>p.teams.forEach(([name,power])=>{
    assert.ok(Number.isInteger(power) && power>=60 && power<=95,name);
    assert.equal(known[name]??=power,power,`${name} em ${k}`);
  }));
  const s=x.createSeasons(x.SEASON_PRESET).season, id=x.teamId("Botafogo");
  assert.equal(s.teams[id].power,known.Botafogo);
  Object.assign(s.teams[id],{power:84,base:84}); x.save();
  const again=brocket(Object.fromEntries(x.store)).data.seasons[0].teams[id];
  assert.deepEqual([again.power,again.base],[84,84]);
});

test("listas do Brasil: 20, 20 e 24 times, ninguém em duas divisões, siglas próprias",()=>{
  const lists=["brasileiros","brasilB","brasilC"].map(k=>b.packs[k].teams.map(t=>t[0]));
  assert.deepEqual(plain(lists.map(l=>l.length)),[20,20,24]);
  const all=[...lists.flat(),...b.packs.brasilOutros.teams.map(t=>t[0])];
  assert.equal(new Set(all).size,all.length);
  lists.forEach(l=>{ assert.ok(l.every(n=>b.KNOWN_SHORTS[n])); assert.equal(new Set(l.map(n=>b.KNOWN_SHORTS[n])).size,l.length); });
});
test("botão das forças novas: troca as forças da liga salva e mantém resultados, estilo e times criados",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season, ids=[...s.divisions[0].ids], known=s.teams[ids[0]].power, guest=Object.values(s.guests)[0], guestPower=guest.power;
  assert.equal(x.outdatedPowers(s).length,0);
  x.simulateSeason(s); x.advanceSeason(s); x.playSeasonRound(s);
  x.setSeasonPower(s,ids[0],40); x.setSeasonPower(s,ids[1],41); s.teams[ids[0]].style=7; s.teams[ids[0]].original=50; guest.power=guest.base=30;
  x.data.customTeams.push({id:ids[1],name:s.teams[ids[1]].name,power:41});
  const results=()=>JSON.stringify([s.history,s.divisions,s.tournaments.flatMap(t=>x.allTournamentMatches(t).map(m=>[m.home.id,m.away.id,m.homeGoals,m.awayGoals]))]), before=results();
  x.usePackPowers(s);
  assert.equal(results(),before);
  assert.deepEqual([s.teams[ids[0]].power,s.teams[ids[0]].base,s.teams[ids[0]].style,s.teams[ids[0]].original],[known,known,7,undefined]);
  assert.equal(s.teams[ids[1]].power,41); assert.equal(guest.power,guestPower);
  assert.ok(s.tournaments.flatMap(t=>x.allTournamentMatches(t)).flatMap(m=>[m.home,m.away]).filter(t=>t.id===ids[0]).every(t=>t.power===known));
  assert.equal(x.outdatedPowers(s).length,0);
  x.simulateSeason(s); assert.ok(x.advanceSeason(s));
});

// ---------- Embaralhar as forças (0.20.0) ----------
const sorted=list=>[...list].sort((a,b)=>a-b).join();
test("embaralhar: as mesmas forças trocam de dono, e voltar desfaz depois de vários sorteios e temporadas",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.inglaterra,number:1}).season, all=Object.values(s.teams), start=Object.fromEntries(all.map(t=>[t.id,t.base])), guests=JSON.stringify(s.guests);
  x.simulateSeason(s); x.advanceSeason(s); x.playSeasonRound(s); x.setSeasonStyle(s,all[0].id,"attack",all[0].power+4);
  const before=sorted(all.map(t=>t.power)), style=all[0].style, drift=JSON.stringify(s.guests), rest=()=>JSON.stringify([s.history,s.divisions,s.tournaments.flatMap(t=>[...x.allTournamentMatches(t)].map(m=>[m.home.id,m.homeGoals,m.awayGoals]))]), old=rest();
  assert.equal(x.powersShuffled(s),false);
  x.shufflePowers(s); x.shufflePowers(s);
  assert.equal(sorted(all.map(t=>t.power)),before); assert.ok(all.some(t=>t.power!==start[t.id])); assert.ok(all.every(t=>t.base===t.power && t.original===start[t.id]));
  assert.equal(rest(),old); assert.equal(all[0].style,style); assert.equal(JSON.stringify(s.guests),drift);
  const same=()=>s.tournaments.flatMap(t=>[...x.allTournamentMatches(t)]).flatMap(m=>[m.home,m.away]).every(t=>!s.teams[t.id] || t.power===s.teams[t.id].power);
  assert.ok(same()); assert.ok(s.tournaments.flatMap(t=>[...t.teams]).every(t=>!("original" in t)));
  x.simulateSeason(s); x.advanceSeason(s); x.save();
  assert.ok(s.tournaments.flatMap(t=>[...t.teams]).every(t=>!("original" in t)));
  const y=brocket(Object.fromEntries(x.store)), again=y.data.seasons[0];
  assert.ok(y.powersShuffled(again)); y.restorePowers(again);
  assert.equal(y.powersShuffled(again),false); Object.values(again.teams).forEach(t=>assert.deepEqual([t.power,t.base],[start[t.id],start[t.id]]));
});
test("embaralhar ao criar: divisões pelas forças de verdade, forças sorteadas entre as duas",()=>{
  const x=brocket(), spec=europa2(), normal=brocket().createSeasons(structuredClone(spec)).season, s=x.createSeasons({...spec,shuffle:true}).season;
  s.divisions.forEach((d,i)=>assert.deepEqual([...d.ids],[...normal.divisions[i].ids]));
  assert.equal(sorted(Object.values(s.teams).map(t=>t.power)),sorted(Object.values(normal.teams).map(t=>t.power)));
  assert.ok(Object.values(s.teams).some(t=>t.power!==normal.teams[t.id].power)); assert.ok(s.tournaments.every(t=>t.teams.every(z=>z.power===s.teams[z.id].power)));
  const c=x.pauseSeasons(s), back=x.resumeSeasons(c); assert.ok(x.powersShuffled(back)); x.restorePowers(back);
  Object.values(back.teams).forEach(t=>assert.equal(t.power,normal.teams[t.id].power));
  for(let y=0;y<5;y++){ x.simulateSeason(back); assert.ok(x.advanceSeason(back)); }
});

test("mata-mata em ida e volta: primeiro todas as idas, depois todas as voltas",()=>{
  for(const [format,n,extra] of [["playoffs",8,{legs:"two"}],["playoffs",13,{legs:"two",finalRule:"same"}],["groups",16,{legs:"two",groupCount:4}]]){
    const t=create(format,n,extra); groupStage(t);
    while(t.status!=="finished"){
      const round=t.knockout.at(-1), two=round.name!=="Final" || t.cfg.finalRule==="same", size=t.knockout.length;
      if(two){
        // Um jogo por vez também segue a ordem: nenhuma volta antes da última ida.
        if(round.matches.length>1) b.playMatches(t,[b.nextPlayable(t)]);
        b.playMatches(t,b.currentRoundMatches(t));
        assert.ok(round.matches.every(m=>!m.played && !m.winner && m.legs.length===1)); assert.equal(t.knockout.length,size); assert.equal(t.status,"running");
      }
      const first=round.matches.map(m=>two ? [m.legs[0].homeGoals,m.legs[0].awayGoals] : null);
      b.playMatches(t,b.currentRoundMatches(t));
      round.matches.forEach((m,i)=>{
        assert.ok(m.played && m.winner); if(!two) return assert.equal(m.legs,undefined);
        assert.deepEqual([m.legs[0].homeGoals,m.legs[0].awayGoals],first[i]);
        assert.equal(m.homeGoals,m.legs[0].homeGoals+m.legs[1].awayGoals); assert.equal(m.legs[1].home.id,m.away.id);
      });
    }
  }
});
test("ida sem a volta: guarda ao salvar, não entra no histórico e aceita placar digitado",()=>{
  const {x,s}=newEuropa(), t=s.tournaments[0];
  until(x,t,"knockout"); x.playMatches(t,x.currentRoundMatches(t)); x.save();
  const legs=y=>JSON.stringify(y.knockout[0].matches.map(m=>[m.home.id,m.away.id,m.played,m.homeGoals,m.legs.map(l=>[l.home.id,l.homeGoals,l.awayGoals])]));
  const y=brocket(Object.fromEntries(x.store)), u=y.data.seasons[0].tournaments[0];
  assert.equal(legs(u),legs(t)); assert.equal(y.flattenMatches(u).length,190);
  const m=u.knockout[0].matches[0], g=u.knockout[0].matches[1], ida=g.legs[0].homeGoals;
  y.applyManualResult(u,m.id,{legs:[{homeGoals:4,awayGoals:0},{homeGoals:0,awayGoals:0}],decision:"normal"});
  assert.equal(m.winner.id,m.home.id); y.playMatches(u,y.currentRoundMatches(u));
  assert.equal(g.legs[0].homeGoals,ida); assert.equal(u.knockout.length,2);
  // Corrigir a tabela com as idas jogadas avisa que elas se perdem.
  const last=t.league.table[7].id, r=t.league.rounds.flatMap(r=>r.matches).find(m=>m.home.id===last||m.away.id===last), old=t.league.table.slice(0,8).map(x=>x.id).join(), home=r.home.id!==last;
  const out=x.applyManualResult(t,r.id,{homeGoals:home?20:0,awayGoals:home?0:20,decision:"normal"});
  assert.equal(out.discarded,t.league.table.slice(0,8).map(x=>x.id).join()===old?0:4);
});
test("simular a rodada em uma divisão joga as outras: quem está atrás alcança, quem está na frente espera",()=>{
  const {x,s}=newEuropa(), [a,c]=s.tournaments, played=t=>x.allTournamentMatches(t).filter(m=>m.played).length+x.teamsBehind(t).size/2; // um adiado conta na rodada de onde saiu
  x.playDivisionRound(s,c); assert.deepEqual([played(a),played(c)],[10,10]);
  x.playMatches(a,x.currentRoundMatches(a)); x.playMatches(a,x.currentRoundMatches(a));
  x.playDivisionRound(s,c); assert.deepEqual([played(a),played(c)],[30,20]);
  x.playDivisionRound(s,a); assert.deepEqual([played(a),played(c)],[40,40]);
  while(a.status!=="finished"){ x.playDivisionRound(s,a); if(a.status!=="finished") assert.equal(x.divisionStep(a),x.divisionStep(c)); }
  assert.equal(c.currentStage,"access");
  while(c.status!=="finished") x.playDivisionRound(s,c);
  assert.ok(x.seasonFinished(s));
});

// ---------- Supercopa (0.23.0) ----------
test("supercopa: os 40 times, preliminar com os 16 piores, ida e volta e final única na última rodada",()=>{
  const {x,s}=newEuropa(); let last=Object.values(s.teams).sort((a,b)=>b.power-a.power).map(t=>t.id);
  const power=id=>s.teams[id].power;
  for(let year=0;year<6;year++){
    const t=s.tournaments[2], [pre]=t.knockout, prelim=pre.matches.flatMap(m=>[m.home.id,m.away.id]);
    assert.equal(s.cups[0].kind,"super"); assert.equal(t.teams.length,40); assert.equal(pre.byes.length,24); assert.equal(prelim.length,16);
    if(year) assert.deepEqual([...prelim].sort(),[...last.slice(24)].sort()); else assert.ok(Math.max(...prelim.map(power))<=Math.min(...pre.byes.map(b=>power(b.id))));
    for(let k=0;k<x.seasonRounds(s);k++){ assert.notEqual(t.status,"finished"); x.playSeasonRound(s); }
    assert.equal(t.status,"finished");
    assert.deepEqual(Array.from(t.knockout,r=>[r.name,r.matches.length]),[["Rodada preliminar",8],["Fase 32",16],["Oitavas",8],["Quartas",4],["Semifinal",2],["Final",1]]);
    t.knockout.forEach((r,i)=>{
      r.matches.forEach(m=>assert.equal(m.legs?.length,r.name==="Final"?undefined:2));
      const next=t.knockout[i+1]; if(next) assert.deepEqual([...next.matches].flatMap(m=>[m.home.id,m.away.id]).sort(),[...[...(r.byes||[])].map(b=>b.id),...r.matches.map(m=>m.winner.id)].sort());
    });
    x.simulateSeason(s); last=x.leagueTournaments(s).flatMap(t=>ids(t.league.table));
    const up=[...x.promotedIds(s.tournaments[1])];
    x.advanceSeason(s);
    assert.ok(up.every(id=>s.divisions[0].ids.includes(id)));
    const h=s.history.at(-1).cups[0], e=x.seasonEdition(s,h.name && s.number-1,2).e;
    assert.equal(s.teams[h.champion].name,e.champion); assert.equal(x.editionTournament({id:"c",name:"Supercopa"},e).knockout[0].byes.length,24);
  }
});
test("supercopa: entra em uma liga que já existe sem mudar resultados, e uma vez só",()=>{
  const spec=europa2(); spec.super.on=false;
  const x=brocket(), s=x.createSeasons(spec).season;
  x.simulateSeason(s); x.advanceSeason(s); for(let i=0;i<8;i++) x.playSeasonRound(s);
  const old=JSON.stringify(s.tournaments), table=s.history[0].divisions.flatMap(d=>d.rows.map(r=>r[0]));
  assert.ok(x.canAddSuper(s)); assert.equal(x.addCups(s,{super:{on:true,name:"Supercopa"}}).error,undefined);
  assert.equal(JSON.stringify(s.tournaments.slice(0,2)),old.replace(/^\[|\]$/g,"").replace(/^/,"[")+"]");
  assert.deepEqual([...s.tournaments[2].knockout[0].matches].flatMap(m=>[m.home.id,m.away.id]).sort(),[...table].slice(24).sort());
  assert.ok(x.addCups(s,{super:{on:true,name:"Outra"}}).error);
  x.save(); const y=brocket(Object.fromEntries(x.store)), r=y.data.seasons[0]; assert.equal(r.cups[0].kind,"super"); assert.equal(r.tournaments[2].knockout[0].byes.length,24);
  let taps=0; while(!y.seasonFinished(r) && taps++<30) y.playSeasonRound(r); assert.ok(y.seasonFinished(r)); assert.ok(y.advanceSeason(r)); assert.equal(r.tournaments.length,3);
  // No Brasil, as copas que já existiam ficam onde estavam.
  const z=brocket(), q=z.createSeasons({...z.SEASON_PRESET,number:1}).season, ids3=JSON.stringify(q.cups);
  assert.ok(z.addCups(q,{super:{on:true,name:"Libertadores"}}).error); assert.equal(q.tournaments.length,5);
  assert.equal(z.addCups(q,{super:{on:true,name:"Supercopa"}}).error,undefined);
  assert.equal(JSON.stringify(q.cups.slice(0,2)),ids3); assert.equal(q.cups[2].ids.length,64); assert.equal(q.tournaments[5].knockout[0].name,"Fase 64");
  z.simulateSeason(q); assert.ok(z.advanceSeason(q)); assert.equal(q.history[0].cups.length,3);
});

// ---------- Apagar (0.24.0) ----------
function withEdition(finished=true){
  const x=brocket(), c={id:"c1",name:"Copa Teste",editions:[]}, t=create("playoffs",4,{saveMode:"history",competitionId:"c1",championshipName:"Copa Teste",name:"Copa Teste"});
  x.data.competitions.push(c,{id:"c2",name:"Outra",editions:[{id:"e2",name:"Outra",teams:[]}]}); x.data.activeTournament=t;
  if(finished){ x.playAll(t); x.saveEdition(t); }
  return {x,c,t};
}
test("apagar um campeonato leva junto o torneio aberto dele",()=>{
  for(const finished of [true,false]){
    const {x,c}=withEdition(finished);
    x.removeCompetition(c);
    assert.equal(x.data.activeTournament,null);
    assert.deepEqual([...x.data.competitions.map(k=>k.id)],["c2"]);
  }
});
test("apagar um campeonato não mexe em um torneio de fora dele",()=>{
  const {x,t}=withEdition();
  x.removeCompetition(x.data.competitions[1]);
  assert.equal(x.data.activeTournament,t);
  t.cfg.saveMode="single";
  x.removeCompetition(x.data.competitions[0]);
  assert.equal(x.data.activeTournament,t);
});
test("apagar uma edição leva junto só o torneio que a criou",()=>{
  const {x,c,t}=withEdition();
  c.editions.push({id:"velha",name:"Velha",teams:[]});
  x.removeEdition(c,"velha");
  assert.equal(x.data.activeTournament,t);
  x.removeEdition(c,t.editionId);
  assert.equal(x.data.activeTournament,null);
  assert.equal(c.editions.length,0);
});
test("apagar as edições de uma divisão mantém a liga, e apagar a liga leva tudo dela",()=>{
  const {x}=withEdition(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  x.simulateSeason(s);
  const c=x.data.competitions.find(k=>k.id===s.divisions[0].competitionId);
  assert.equal(c.editions.length,1);
  x.removeCompetition(c);
  assert.equal(c.editions.length,0);
  assert.equal(x.leagueOf(c),s);
  x.data.openSeason={id:s.id,division:0};
  x.removeSeason(s);
  assert.equal(x.data.seasons.length,0);
  assert.equal(x.data.openSeason,null);
  assert.deepEqual([...x.data.competitions.map(k=>k.id)],["c1","c2"]);
  assert.ok(x.data.activeTournament);
});

// ---------- Chave parada (0.24.1) ----------
test("chave: cada confronto fica no mesmo lugar e do mesmo lado até o fim",()=>{
  const source=fs.readFileSync(path.join(__dirname,"../js/torneio.js"),"utf8"), from=source.indexOf("const TREE_SIZE"), to=source.indexOf("function treeSide(");
  const knockoutTree=vm.runInNewContext(`${source.slice(from,to)}\n;knockoutTree`);
  const cases=[["playoffs",8,{}],["playoffs",12,{legs:"two"}],["groups",16,{}],["league",20,{legs:"two",leagueQualifiers:8}],["playoffs",16,{legs:"two",redraw:true}],["playoffs",40,{redraw:true}]];
  for(const [format,n,extra] of cases) for(let rep=0;rep<15;rep++){
    const t=create(format,n,extra), seen=new Map(), slots=new Map();
    while(t.status!=="finished"){
      b.playMatches(t,[b.currentRoundMatches(t)[0]]);
      const tree=t.knockout.length && knockoutTree(t); if(!tree) continue;
      tree.forEach((level,i)=>level.forEach((node,k)=>{
        if(!node.m){ node.sides.forEach((s,j)=>{ if(s.team) slots.set(`${i}.${k}.${j}`,s.team.id); }); return; }
        const place=`${i}.${k} ${node.sides.map(s=>s.team.id)}`;
        if(!seen.has(node.m.id)) seen.set(node.m.id,place);
        assert.equal(seen.get(node.m.id),place,format);
        node.sides.forEach((s,j)=>{
          assert.equal(node.m[s.key].id,s.team.id);
          if(slots.has(`${i}.${k}.${j}`)) assert.equal(slots.get(`${i}.${k}.${j}`),s.team.id);
          if(i && !extra.redraw) assert.equal(tree[i-1][2*k+j].m.winner.id,s.team.id);
        });
      }));
    }
    assert.ok(seen.size);
  }
  // Uma chave salva fora de ordem ainda é arrumada: quem alimenta cada confronto fica atrás dele.
  const t=create("playoffs",8); b.playAll(t); t.knockout[0].matches.reverse(); [t.knockout[0].matches[0],t.knockout[0].matches[2]]=[t.knockout[0].matches[2],t.knockout[0].matches[0]];
  knockoutTree(t).forEach((level,i,all)=>{ if(i) level.forEach((node,k)=>node.sides.forEach((s,j)=>assert.equal(all[i-1][2*k+j].m.winner.id,s.team.id))); });
});

// ---------- Tabela de títulos (0.25.0) ----------
test("títulos: divisões, supercopa e somas batem com os campeões de cada ano",()=>{
  const x=brocket(), s=x.createSeasons(europa2()).season, won=[{},{},{}];
  const total=o=>Object.values(o).reduce((a,b)=>a+b,0), table=(name)=>x.titleTables(s).find(t=>t.name===name);
  assert.ok(x.titleTables(s).every(t=>!t.rows.length));
  for(let y=0;y<5;y++){
    x.simulateSeason(s);
    s.tournaments.forEach((t,i)=>{ won[i][t.champion]=(won[i][t.champion]||0)+1; });
    // O ano que acabou conta uma vez só, antes e depois da virada.
    for(let k=0;k<2;k++){
      const tables=x.titleTables(s);
      assert.deepEqual([...tables.map(t=>t.name)],["Primeira divisão","Segunda divisão","Supercopa","Primeira divisão + Supercopa","Tudo"]);
      [[0],[1],[2],[0,2],[0,1,2]].forEach((parts,i)=>{
        const rows=tables[i].rows;
        assert.equal(rows.reduce((n,r)=>n+r.total,0),parts.reduce((n,p)=>n+total(won[p]),0));
        rows.forEach((r,j)=>{
          assert.deepEqual([...r.counts],parts.map(p=>won[p][r.name]||0));
          if(j){ assert.ok(rows[j-1].total>=r.total); assert.equal(r.place===rows[j-1].place,r.total===rows[j-1].total); }
        });
      });
      if(!k) x.advanceSeason(s);
    }
  }
  // Uma edição de fora das temporadas entra, e apagar a edição de um ano encerrado não tira o título do histórico.
  const c=x.data.competitions.find(k=>k.id===s.divisions[0].competitionId);
  c.editions.unshift({id:"antes",name:"Antes",champion:"Time Antigo",teams:["Time Antigo"]});
  assert.equal(table("Primeira divisão").rows.find(r=>r.name==="Time Antigo").total,1);
  c.editions.splice(1,1);
  assert.equal(table("Primeira divisão").rows.reduce((n,r)=>n+r.total,0),6);
});
test("títulos: sem supercopa não há soma com ela",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season;
  assert.ok(!x.titleTables(s).some(t=>t.name.includes(" + ")));
});

// ---------- Pênaltis variados (0.24.2) ----------
test("pênaltis: placares variados, possíveis e com a mesma vantagem do mais forte",()=>{
  const cfg={legs:"single",finalRule:"single",extraTime:false,penalties:true,upset:"medium",realism:"realistic"}, seen={}, possible=/^(1-0|2-[01]|3-[012]|4-[123]|5-[34])$/;
  const play=(a,b2)=>{ const r=b.playKnockout({id:"a",name:"A",power:a},{id:"b",name:"B",power:b2},cfg,"Final"); return r.pens && r; };
  let total=0;
  while(total<3000){
    const r=play(80,80); if(!r) continue; total++;
    const hi=Math.max(r.pens.a,r.pens.b), lo=Math.min(r.pens.a,r.pens.b), key=`${hi}-${lo}`;
    assert.equal(r.winner.id,r.pens.a>r.pens.b?"a":"b");
    assert.ok(possible.test(key) || (hi>5 && hi-lo===1),key);
    seen[key]=(seen[key]||0)+1;
  }
  for(const key of ["3-1","3-2","4-2","4-3","5-3","5-4"]) assert.ok(seen[key]>total*.03,`${key}: ${seen[key]||0}`);
  assert.ok(Math.max(...Object.values(seen))<total*.35);
  let wins=0, games=0; while(games<3000){ const r=play(90,70); if(r){ games++; wins+=r.winner.id==="a"; } }
  assert.ok(Math.abs(wins/games-.591)<.05,String(wins/games));
});

// ---------- Pela enésima vez (0.26.0) ----------
test("campeão pela enésima vez: conta até aquela edição, em ligas e campeonatos comuns",()=>{
  const x=brocket(), s=x.createSeasons(europa2()).season, won=[{},{},{}], seen=[];
  for(let y=0;y<6;y++){
    x.simulateSeason(s);
    s.tournaments.forEach((t,i)=>{ const n=won[i][t.champion]=(won[i][t.champion]||0)+1; assert.equal(x.titleNumber(t),n); seen.push([s.number,i,n]); });
    x.advanceSeason(s);
  }
  assert.equal(x.titleNumber(s.tournaments[0]),0);
  for(const [number,i,n] of seen){ const {c,e}=x.seasonEdition(s,number,i); assert.equal(x.titleNumber(x.editionTournament(c,e)),n); }
  // Uma edição jogada antes das temporadas conta em todos os anos.
  const {c,e}=x.seasonEdition(s,2027,0);
  c.editions.unshift({id:"antes",name:"Antes",champion:e.champion,teams:[e.champion]});
  assert.equal(x.titleNumber(x.editionTournament(c,e)),2);
  const k={id:"k",name:"Copa",editions:["A","B","A"].map((champion,i)=>({id:`k${i}`,name:`${i}`,champion,teams:["A","B"]}))};
  x.data.competitions.push(k);
  assert.deepEqual(k.editions.map(e=>x.titleNumber(x.editionTournament(k,e))),[1,1,2]);
  assert.equal(x.titleNumber({champion:"A",cfg:{saveMode:"single"}}),0);
});

// ---------- Detalhes na tela Geral (0.27.0) ----------
test("números do ano: iguais com a temporada aberta e depois de encerrada",()=>{
  for(const preset of ["europa","brasil","inglaterra"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[preset],number:2027}).season;
    const plain=y=>JSON.parse(JSON.stringify(y,(k,v)=>k==="team"||k==="home"||k==="away"?v.name:v));
    for(let year=0;year<2;year++){
      const empty=x.yearNumbers(s,s.tournaments);
      assert.equal(empty.games+empty.goals,0); assert.equal(empty.attack,null);
      x.simulateSeason(s);
      const now=x.yearNumbers(s,s.tournaments), games=s.tournaments.flatMap(t=>x.playedGames(t));
      assert.equal(now.games,games.length);
      assert.equal(now.goals,games.reduce((n,g)=>n+g.homeGoals+g.awayGoals,0));
      const champion=s.tournaments[0].teams.find(t=>t.name===s.tournaments[0].champion), record=x.recordOf(s.tournaments[0],champion.id);
      assert.equal(record.w+record.d+record.l,x.playedGames(s.tournaments[0]).filter(g=>[g.home.id,g.away.id].includes(champion.id)).length);
      const ids=new Set(s.divisions.flatMap(d=>d.ids));
      for(const k of ["attack","defense","unbeaten","surprise","letdown"]) assert.ok(ids.has(now[k].team.id),k);
      assert.ok(now.surprise.rank>now.surprise.place && now.letdown.rank<now.letdown.place);
      assert.ok(games.every(g=>Math.abs(g.homeGoals-g.awayGoals)<=Math.abs(now.rout.game.homeGoals-now.rout.game.awayGoals)));
      const number=s.number; x.advanceSeason(s);
      const list=[...s.divisions,...s.cups].map((_,i)=>{ const e=x.seasonEdition(s,number,i); return x.editionTournament(e.c,e.e); });
      assert.deepEqual(plain(x.yearNumbers(s,list,number)),plain(now));
      // Uma edição apagada some da conta sem quebrar a tela.
      assert.ok(x.yearNumbers(s,[null,...list.slice(1)],number).games<now.games);
      assert.equal(x.yearNumbers(s,list.map(()=>null),number).attack,null);
    }
  }
});
test("números do ano: o placar somado conta como dois jogos e não vira campanha nem goleada",()=>{
  const x=brocket(), s=x.createSeasons(europa2()).season;
  x.simulateSeason(s); x.advanceSeason(s);
  const {c,e}=x.seasonEdition(s,2027,0), t=x.editionTournament(c,e), whole=x.yearNumbers(s,[t],2027);
  t.knockout.forEach(r=>r.matches.forEach(m=>{ if(m.legs?.length===2){ delete m.legs; m.homeGoals=30; m.awayGoals=0; } }));
  const y=x.yearNumbers(s,[t],2027), champion=t.teams.find(k=>k.name===t.champion);
  assert.equal(y.games,whole.games);
  assert.ok(Math.abs(y.rout.game.homeGoals-y.rout.game.awayGoals)<30);
  assert.equal(x.recordOf(t,champion.id),null);
});
test("jogo da próxima rodada: existe em todo o ano e faz parte da rodada que vem",()=>{
  for(const preset of ["europa","brasil","inglaterra"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[preset]}).season;
    for(let i=0;i<80 && !x.seasonFinished(s);i++){
      const {m,t}=x.bigGame(s); assert.ok(m && !m.played);
      const due=x.playSeasonRound(s); assert.ok(due.includes(t)); assert.ok(m.played || m.legs?.length);
    }
    assert.ok(x.seasonFinished(s)); assert.equal(x.bigGame(s),null);
  }
});

// ---------- Recordes da liga (0.28.0) ----------
test("recordes: batem com uma conta feita direto nos jogos de todas as temporadas",()=>{
  for(const preset of ["europa","brasil"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[preset],number:2027}).season, years=4, all=[...s.divisions,...s.cups].map(()=>[]);
    assert.equal(x.competitionRecords(s,0).length,0);
    for(let y=0;y<years;y++){
      x.simulateSeason(s);
      s.tournaments.forEach((t,i)=>all[i].push({games:x.playedGames(t),table:t.league?.table.map(r=>({...r})),champion:t.champion}));
      if(y<years-1) x.advanceSeason(s);
    }
    all.forEach((list,part)=>{
      const got=Object.fromEntries(x.competitionRecords(s,part).map(r=>[r.id,r.rows])), games=list.flatMap(y=>y.games);
      const rows=list.flatMap(y=>y.table||[]);
      if(rows.length){
        assert.equal(got.points[0].value,Math.max(...rows.map(r=>r.pts)));
        assert.equal(got.attack[0].value,Math.max(...rows.map(r=>r.gf)));
        assert.equal(got.defense[0].value,Math.min(...rows.map(r=>r.ga)));
        assert.equal(got.wins[0].value,Math.max(...rows.map(r=>r.w)));
      }else assert.ok(!got.points && !got.defense && got.attack);
      const longest=ok=>Math.max(...[...new Set(games.flatMap(g=>[g.home.id,g.away.id]))].map(id=>{
        let n=0, best=0; games.filter(g=>g.home.id===id||g.away.id===id).forEach(g=>{ n=ok((g.homeGoals-g.awayGoals)*(g.home.id===id?1:-1))?n+1:0; best=Math.max(best,n); }); return best;
      }));
      assert.equal(got.unbeaten[0].value,longest(d=>d>=0));
      assert.equal(got.winning[0].value,longest(d=>d>0));
      assert.equal(got.rout[0].value,Math.max(...games.map(g=>Math.abs(g.homeGoals-g.awayGoals))));
      assert.equal(got.goals[0].value,Math.max(...games.map(g=>g.homeGoals+g.awayGoals)));
      let run=0, titles=0; list.forEach((y,i)=>{ run=i&&list[i-1].champion===y.champion?run+1:1; titles=Math.max(titles,run); });
      assert.equal(got.titles?.[0].value||1,titles);
      for(const r of Object.values(got)) assert.ok(r.length<=5 && r[0].place===1);
    });
  }
});
test("recordes: o ano em andamento só entra em pontos depois da fase, e um ano apagado corta a sequência",()=>{
  const x=brocket(), s=x.createSeasons(europa2()).season;
  const ids=()=>x.competitionRecords(s,0).map(r=>r.id);
  x.playSeasonRound(s); assert.ok(ids().includes("goals") && !ids().includes("points"));
  while(s.tournaments[0].currentStage==="league") x.playSeasonRound(s);
  assert.ok(ids().includes("points"));
  for(let y=0;y<3;y++){ x.simulateSeason(s); x.advanceSeason(s); }
  const c=x.data.competitions.find(k=>k.id===s.divisions[0].competitionId);
  c.editions.forEach(e=>{ e.champion=c.editions[0].champion; });
  const titles=()=>x.competitionRecords(s,0).find(r=>r.id==="titles")?.rows[0];
  assert.equal(titles().value,3); assert.equal(titles().when,"2027 a 2029");
  c.editions.splice(1,1);
  assert.equal(titles(),undefined);
  assert.ok(x.competitionRecords(s,0).find(r=>r.id==="unbeaten").rows.every(r=>!/2027 a 2029/.test(r.when)));
});

// ---------- Vaga garantida antes do fim (0.29.0) ----------
test("vaga garantida: igual a testar todos os resultados possíveis",()=>{
  let sure=0;
  for(let k=0;k<250;k++){
    const n=4+k%3, t=create("league",n,{leagueTurns:n===4?"double":"single"}), all=t.league.rounds.flatMap(r=>r.matches), left=1+k%6;
    while(t.status!=="finished" && all.filter(m=>!m.played).length>left) b.playMatches(t,[all.find(m=>!m.played)]);
    const open=all.filter(m=>!m.played), rows=t.league.teams;
    for(const spots of [1,2,3]){
      const safe=new Set(rows.map(x=>x.id));
      const pending=new Set(open.flatMap(m=>[m.home.id,m.away.id]));
      for(let code=0;code<3**open.length;code++){
        const end=new Map(rows.map(x=>[x.id,{...x}]));
        open.forEach((m,i)=>{ const r=Math.floor(code/3**i)%3, h=end.get(m.home.id), a=end.get(m.away.id); if(r===0){h.pts+=3;h.w++;} else if(r===1){a.pts+=3;a.w++;} else {h.pts++;a.pts++;} });
        // Empate em pontos e vitórias: o saldo decide, e ele ainda pode mudar para quem joga.
        for(const x of end.values()) if([...end.values()].filter(y=>y.id!==x.id && (y.pts-x.pts || y.w-x.w || (pending.has(x.id)||pending.has(y.id) ? 1 : b.compareRows(x,y,t.cfg)))>0).length>=spots) safe.delete(x.id);
      }
      const got=plain(b.clinchedIds(rows,open,spots,t.cfg)).sort();
      assert.deepEqual(got,[...safe].sort());
      sure+=got.length;
    }
  }
  assert.ok(sure>50,`${sure}`);
});
test("vaga garantida: quem garantiu não perde mais, e a rodada anunciada não muda",()=>{
  let leaders=0, promoted=0, most=0;
  for(const cfg of [{},{leagueQualifiers:8},{divisionTier:"bottom",promotedCount:4}]) for(let k=0;k<8;k++){
    const t=create("league",20,{leagueTurns:"double",...cfg}), access=new Set();
    let leader=null;
    while(t.currentStage==="league" && t.status!=="finished"){
      b.playMatches(t,b.currentRoundMatches(t));
      const start=Date.now(), x=b.leagueClinches(t);
      most=Math.max(most,Date.now()-start);
      if(!x) break;
      if(leader) assert.deepEqual(plain(x.leader),leader);
      else if(x.leader){ leader=plain(x.leader); assert.equal(leader.round,x.round); leaders++; }
      x.access.forEach(id=>{ assert.ok(!access.has(id)); access.add(id); });
    }
    if(leader) assert.equal(t.league.table[0].id,leader.id);
    if(cfg.promotedCount) access.forEach(id=>{ assert.ok(t.league.table.slice(0,4).some(x=>x.id===id)); promoted++; }); else assert.equal(access.size,0);
  }
  assert.ok(leaders && promoted);
  assert.ok(most<2000,`${most} ms`);
});
test("temporadas: um time forte continua forte, e campeão raramente despenca",()=>{
  let top=0, fell=0, n=0, swing=0, teams=0;
  for(let k=0;k<6;k++){
    const x=brocket(), {season:s}=x.createSeasons({...x.SEASON_PRESET,number:1,national:{on:false},continental:{on:false}});
    let before=null;
    for(let y=0;y<10;y++){
      x.simulateSeason(s);
      const table=Array.from(s.tournaments[0].league.table,r=>r.id);
      before?.slice(0,16).forEach((id,i)=>{ const now=table.indexOf(id); swing+=Math.abs(now-i); teams++; if(i<2){ n++; if(now<4) top++; if(now>=17) fell++; } });
      before=table; x.advanceSeason(s);
    }
  }
  // Medido: 4,3 posições, 60% entre os quatro e 1% entre os três últimos. Com o ano sorteado do zero: 5,5, 37% e 8%.
  assert.ok(swing/teams<4.9,`mudança média ${swing/teams}`);
  assert.ok(top/n>.45,`entre os quatro ${top/n}`);
  assert.ok(fell/n<.06,`entre os três últimos ${fell/n}`);
});

// ---------- Liga europeia com 3 divisões (0.31.0) ----------
test("liga europeia de 60: três divisões de 20, 3 sobem e 3 caem em cada troca, supercopa com todos",()=>{
  const {x,s}=newEuropa(structuredClone(plain(b.SEASON_PRESETS.europa))), all=Object.keys(s.teams).sort();
  assert.equal(all.length,60); assert.deepEqual(plain(s.divisions.map(d=>[d.ids.length,d.up])),[[20,0],[20,3],[20,3]]);
  const weakest=k=>Math.min(...s.divisions[k].ids.map(id=>s.teams[id].power)), best=k=>Math.max(...s.divisions[k].ids.map(id=>s.teams[id].power));
  assert.ok(weakest(0)>=best(1) && weakest(1)>=best(2));
  for(let year=0;year<8;year++){
    const pre=s.tournaments[3].knockout[0], before=s.divisions.map(d=>new Set(d.ids));
    assert.equal(pre.byes.length,4); assert.equal(pre.matches.length,28);
    let rounds=0; while(!x.seasonFinished(s)){ x.playSeasonRound(s); assert.ok(++rounds<40); }
    assert.equal(s.tournaments[3].status,"finished");
    const up=[1,2].map(i=>[...x.promotedIds(s.tournaments[i])]), down=[0,1].map(i=>ids(s.tournaments[i].league.table.slice(-3)));
    up.forEach(u=>assert.equal(new Set(u).size,3));
    assert.equal(x.seasonOutcome(s).moves.length,12);
    x.advanceSeason(s);
    [0,1].forEach(k=>{ up[k].forEach(id=>assert.ok(before[k+1].has(id) && s.divisions[k].ids.includes(id))); down[k].forEach(id=>assert.ok(before[k].has(id) && s.divisions[k+1].ids.includes(id))); });
    assert.deepEqual([...s.divisions.flatMap(d=>[...d.ids])].sort(),all);
  }
  assert.equal(x.outdatedPowers({...s,teams:Object.fromEntries(Object.entries(s.teams).map(([id,t])=>[id,{...t,power:t.base}]))}).length,0);
});

// ---------- Confronto e posições (0.32.0) ----------
test("confronto: bate com os jogos contados um a um, dos dois lados, com o ano em andamento",()=>{
  const {x,s}=newEuropa(), log=[];
  const note=()=>s.tournaments.forEach(t=>x.playedGames(t).forEach(g=>log.push([g.home.name,g.away.name,g.homeGoals,g.awayGoals])));
  for(let y=0;y<4;y++){ x.simulateSeason(s); note(); x.advanceSeason(s); }
  for(let i=0;i<21;i++) x.playSeasonRound(s); note();
  // O último ano ainda tem um confronto só com a ida jogada.
  assert.ok(s.tournaments.some(t=>x.allTournamentMatches(t).some(m=>!m.played && m.legs?.length===1)));
  const [a,...others]=[...s.divisions[0].ids,...s.divisions[1].ids].map(id=>s.teams[id].name);
  let all=0;
  for(const b of others){
    const h=x.headToHead(a,b), r=x.headToHead(b,a), own=log.filter(g=>(g[0]===a&&g[1]===b)||(g[0]===b&&g[1]===a)), diff=g=>(g[2]-g[3])*(g[0]===a?1:-1);
    assert.equal(h.count,own.length); assert.equal(h.games.length,own.length); all+=own.length;
    assert.deepEqual(plain([h.wins,h.draws]),[[own.filter(g=>diff(g)>0).length,own.filter(g=>diff(g)<0).length],own.filter(g=>!diff(g)).length]);
    assert.equal(h.goals[0],own.reduce((n,g)=>n+(g[0]===a?g[2]:g[3]),0));
    assert.deepEqual(plain([r.wins,r.goals,r.finals]),plain([[...h.wins].reverse(),[...h.goals].reverse(),[...h.finals].reverse()]));
    assert.equal(h.parts.reduce((n,p)=>n+p[1],0),h.count);
    const years=h.games.map(g=>Number(g.year)); assert.deepEqual([...years],[...years].sort((p,q)=>q-p));
    assert.equal(!!x.rivalsOf(a)[b],own.length>0);
  }
  assert.equal(all,log.filter(g=>g[0]===a||g[1]===a).length);
});
test("confronto: finais contam para quem levantou a taça, e o time que nunca jogou não quebra",()=>{
  const {x,s}=newEuropa(); x.simulateSeason(s);
  s.tournaments.forEach(t=>{ const h=x.headToHead(t.champion,t.runnerUp); assert.ok(h.finals[0]>=1); assert.ok(h.games.some(g=>g.stage==="Final" && g.match.winner.name===t.champion)); });
  assert.equal(x.headToHead("Real Madrid","Time que não existe").games.length,0);
});
test("posições por rodada: a última é a da tabela, cada rodada tem todas as posições e a edição salva dá o mesmo fim",()=>{
  const {x,s}=newEuropa(), t=s.tournaments[0];
  x.playMatches(t,[x.currentRoundMatches(t)[0]]); assert.ok(Object.values(x.positionsByRound(t)).every(p=>!p.length));
  for(let i=0;i<7;i++) x.playSeasonRound(s);
  const check=(t,n)=>{ const p=x.positionsByRound(t); t.league.table.forEach((r,i)=>{ assert.equal(p[r.id].length,n); assert.equal(p[r.id].at(-1),i+1); }); for(let k=0;k<n;k++) assert.deepEqual(Object.values(p).map(v=>v[k]).sort((a,b)=>a-b),Array.from(t.league.table,(_,i)=>i+1)); return p; };
  check(t,x.currentRoundMatches(t).length?t.league.rounds.filter(r=>r.matches.every(m=>m.played || m.late)).length:0);
  x.simulateSeason(s); const end=check(t,19); x.advanceSeason(s);
  const {c,e}=x.seasonEdition(s,2027,0), old=check(x.editionTournament(c,e),19);
  Object.keys(end).forEach(id=>assert.equal(old[id].at(-1),end[id].at(-1)));
});

// ---------- O seu time (0.33.0) ----------
test("meta do ano: todo time tem uma, e o fim da temporada bate com tabela, campeão e acesso",()=>{
  for(const preset of ["europa","brasil","espanha"]){
    const x=brocket(), s=x.createSeasons({...plain(x.SEASON_PRESETS[preset]),number:1}).season, kinds=new Set();
    for(let y=0;y<4;y++){
      const all=s.divisions.flatMap((d,i)=>[...d.ids].map(id=>({id,i,g:x.seasonGoal(s,id)})));
      all.forEach(a=>{ kinds.add(a.g.kind); assert.equal(a.g.division,a.i); assert.equal(x.goalState(s,a.id),"waiting"); });
      x.playSeasonRound(s); all.forEach(a=>assert.ok(["on","off"].includes(x.goalState(s,a.id))));
      // Depois de "cumprida" ou "não cumprida", a resposta não muda mais.
      const sure=new Map(); while(!x.seasonFinished(s)){ x.playSeasonRound(s); all.forEach(a=>{ const now=x.goalState(s,a.id); if(sure.has(a.id)) assert.equal(now,sure.get(a.id)); else if(["met","missed"].includes(now)) sure.set(a.id,now); }); }
      const moves=x.seasonOutcome(s).moves;
      all.forEach(({id,i,g})=>{
        const t=s.tournaments[i], place=t.league.table.findIndex(r=>r.id===id)+1, move=moves.find(m=>m.id===id);
        const met={title:t.champion===s.teams[id].name,up:move?.to<i,safe:!(move?.to>i),playoff:t.knockout[0]?.matches.some(m=>m.home.id===id||m.away.id===id),berth:place<=g.limit,half:place<=g.limit}[g.kind];
        assert.equal(x.goalState(s,id),met?"met":"missed",`${preset} ${g.kind}`);
      });
      x.advanceSeason(s);
    }
    assert.ok(kinds.has("title")); if(s.divisions.length>1) assert.ok(kinds.has("up") && kinds.has("safe"));
  }
});
test("próximo jogo: é mesmo o próximo do time, em todas as competições, até o ano dele acabar",()=>{
  const x=brocket(), s=x.createSeasons({...plain(x.SEASON_PRESETS.brasil),number:1}).season, count=id=>s.tournaments.reduce((n,t)=>n+x.playedGames(t).filter(g=>g.home.id===id||g.away.id===id).length,0);
  const id=s.divisions[0].ids[0]; let seen=0;
  while(!x.seasonFinished(s)){
    const next=x.nextGameOf(s,id), before=count(id);
    if(next){ assert.ok(!next.m.played && [next.m.home.id,next.m.away.id].includes(id) && x.allTournamentMatches(s.tournaments[next.part]).includes(next.m)); seen++; }
    x.playSeasonRound(s);
    if(count(id)>before) assert.ok(next && (next.m.played || next.m.legs?.length===1),"o jogo mostrado foi jogado nesta rodada");
  }
  assert.ok(seen>=38); assert.equal(x.nextGameOf(s,id),null);
});
test("o seu time: fica salvo, passa de ano e de desligar e ligar, e sai se for desmarcado",()=>{
  const {x,s}=newEuropa(), id=s.divisions[1].ids[3];
  assert.equal(x.myTeamOf(s.tournaments[0]),null); x.setMyTeam(s,id); assert.equal(x.myTeamOf(s.tournaments[0]),id);
  x.simulateSeason(s); x.advanceSeason(s); x.save();
  const y=brocket(Object.fromEntries(x.store)); assert.equal(y.data.seasons[0].myTeam,id);
  const {c,e}=x.seasonEdition(s,2027,1); assert.equal(x.myTeamOf(x.editionTournament(c,e)),id);
  const back=x.resumeSeasons(x.pauseSeasons(s)); assert.equal(back.myTeam,id);
  x.setMyTeam(back,"nao-existe"); assert.ok(!("myTeam" in back));
});

// ---------- Melhor campanha na disputa de acesso (0.34.0) ----------
test("disputa de acesso: vale a colocação, e mudar um placar sem mudar o vencedor não mexe nela",()=>{
  for(let n=0;n<12;n++){
    const {x,s}=newEuropa(), t=s.tournaments[1]; until(x,t,"access");
    const shown=()=>JSON.stringify([x.rankAccess(t,[...x.accessEntrants(t)]),t.access[0].matches.map(m=>[m.id,m.home.id,m.away.id])]), final=t.knockout[2].matches[0], old=shown();
    const r=x.applyManualResult(t,final.id,final.winner.id===final.home.id ? {homeGoals:9,awayGoals:0,decision:"normal"} : {homeGoals:0,awayGoals:9,decision:"normal"});
    assert.equal(r.discarded,0); assert.equal(shown(),old);
    assert.equal(x.knockoutPlace(t,final.winner.id),1); assert.equal(x.knockoutPlace(t,final.loser.id),2);
    t.knockout[1].matches.forEach(m=>assert.equal(x.knockoutPlace(t,m.loser.id),3)); t.knockout[0].matches.forEach(m=>assert.equal(x.knockoutPlace(t,m.loser.id),5));
    assert.equal(x.knockoutPlace(t,t.league.table[8].id),null);
    x.playAll(t); assert.equal([...x.promotedIds(t)].length,3);
  }
});

// ---------- Guinada de força (0.39.0) ----------
test("guinada: rara, de 6 pontos, para os dois lados, igual na prévia e na virada",()=>{
  const {x,s}=newBrasil(), ids=Object.keys(s.teams), all=[];
  for(let y=1;y<=1000;y++) ids.forEach(id=>all.push(x.powerSwing(s,id,y)));
  const up=all.filter(v=>v===6).length/all.length, down=all.filter(v=>v===-6).length/all.length;
  assert.ok(all.every(v=>v===0||Math.abs(v)===6)); assert.ok(Math.abs(up-.015)<.004,`${up}`); assert.ok(Math.abs(down-.015)<.004,`${down}`);
  // Um ano em que alguém tem guinada: a força anda exatamente 6, para o lado sorteado, seja qual for a campanha.
  while(!ids.some(id=>x.powerSwing(s,id))) s.number++;
  x.simulateSeason(s);
  const hit=ids.filter(id=>x.powerSwing(s,id)), swing=Object.fromEntries(hit.map(id=>[id,x.powerSwing(s,id)])), before=Object.fromEntries(ids.map(id=>[id,s.teams[id].power])), out=plain(x.seasonOutcome(s).powers);
  hit.forEach(id=>assert.equal(out[id],Math.min(100,before[id]+swing[id])));
  ids.filter(id=>!hit.includes(id)).forEach(id=>assert.ok(Math.abs(out[id]-before[id])<=3));
  x.advanceSeason(s); ids.forEach(id=>assert.equal(s.teams[id].power,out[id]));
});
test("a força não volta sozinha para a original",()=>{
  const {x,s}=newBrasil(), ids=Object.keys(s.teams); x.simulateSeason(s);
  const powers=()=>plain(x.seasonOutcome(s).powers), before=powers();
  ids.forEach((id,i)=>{ s.teams[id].base=i%2?1:100; });
  assert.deepEqual(powers(),before);
});
test("guinada: não existe quando a força é fixa",()=>{
  const {x,s}=newBrasil(brocket(),{fixedPower:true}), ids=Object.keys(s.teams); while(!ids.some(id=>x.powerSwing(s,id))) s.number++;
  x.simulateSeason(s); const out=x.seasonOutcome(s).powers; ids.forEach(id=>assert.equal(out[id],s.teams[id].power));
});

// ---------- Clássicos (0.41.0) ----------
test("clássicos: todos os nomes da lista existem nos times do Brocket, e a rivalidade vale nos dois sentidos",()=>{
  const x=brocket(), known=new Set(Object.values(x.packs).flatMap(p=>p.teams.map(t=>t[0]))), t=name=>({name});
  assert.deepEqual(plain(x.DERBIES).flat().filter(n=>!known.has(n)),[]);
  for(const [a,b,yes] of [["Flamengo","Vasco",true],["Grêmio","Internacional",true],["Flamengo","Palmeiras",false],["Manchester City","Liverpool",false],["Flamengo","Flamengo",false],["Time criado","Flamengo",false]]){
    assert.equal(x.isDerby(t(a),t(b)),yes); assert.equal(x.isDerby(t(b),t(a)),yes);
  }
});
test("clássicos: a casa ajuda um terço a menos e saem 6% menos gols, com o mesmo peso do favorito",()=>{
  const x=brocket(), t=(name,power=80)=>({id:name,name,power,style:0}), c={upset:"medium",realism:"realistic"}, near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ${b}`);
  const edge=g=>Math.log(g.home/g.away)/2, mean=g=>Math.sqrt(g.home*g.away), run=(a,b,ctx)=>x.expectedGoals(a,b,c,ctx);
  const derby=run(t("Flamengo"),t("Vasco")), other=run(t("Flamengo"),t("Bahia"));
  near(edge(derby),edge(other)*2/3); near(mean(derby),mean(other)*.94);
  // Em campo neutro ninguém joga em casa: só os gols mudam.
  const final=run(t("Flamengo"),t("Vasco"),{neutral:true}); near(edge(final),0); near(final.home,mean(derby));
  near(edge(run(t("Flamengo",90),t("Vasco")))-edge(derby),edge(run(t("Flamengo",90),t("Bahia")))-edge(other));
});

// ---------- Fichas, recortes da tabela e ano a ano (0.43.0) ----------
test("tabela por recorte: casa e fora somam a tabela inteira, e os últimos 5 não passam de 5 jogos",()=>{
  const t=create("league",20,{leagueTurns:"double"}); for(let i=0;i<9;i++) b.playMatches(t,b.currentRoundMatches(t));
  const by=scope=>new Map(b.scopedTable(t,scope).map(x=>[x.id,x])), home=by("home"), away=by("away"), last=by("last"), before=plain(t.league.table);
  t.league.table.forEach(x=>{
    for(const k of ["pts","w","d","l","gf","ga","gd"]) assert.equal(home.get(x.id)[k]+away.get(x.id)[k],x[k],k);
    const y=last.get(x.id); assert.equal(y.w+y.d+y.l,5);
    const games=b.teamGames(t,x.id); assert.equal(games.length,9); assert.equal(games.slice(-5).filter(g=>g.result==="w").length,y.w);
    assert.deepEqual(plain(b.pointsByPlace(t,x.id)),[home.get(x.id).pts,away.get(x.id).pts]);
  });
  const order=b.scopedTable(t,"home").map(x=>x.pts); assert.deepEqual(plain(order),plain([...order].sort((x,y)=>y-x)));
  assert.deepEqual(plain(t.league.table),before);
});
test("ano a ano: a posição e o título batem com as edições salvas",()=>{
  const {x,s}=newEuropa(); for(let i=0;i<3;i++){ x.simulateSeason(s); x.advanceSeason(s); }
  Object.values(s.teams).forEach(team=>{
    const {sizes,years}=x.teamLadder(s,team.name); assert.equal(years.length,3); assert.equal(sizes.length,s.divisions.length);
    years.forEach(y=>{
      const e=x.data.competitions.find(c=>c.id===s.divisions[y.division].competitionId).editions.find(e=>e.season.number===y.year);
      assert.equal(e.leagueTable[y.place-1].team,team.name); assert.equal(y.champion,e.champion===team.name); assert.ok(y.power>0);
    });
  });
});

test("galeria: cada competição tem a sua taça, e os campeões batem com a tabela de títulos",()=>{
  const g=brocket(), {season:s}=g.createSeasons({...structuredClone(g.SEASON_PRESETS.brasil)});
  assert.deepEqual([...g.trophyShelves()[0].items].map(x=>x.winners.length),[0,0,0,0,0]);
  for(let i=0;i<3;i++){ g.simulateSeason(s); if(i<2) g.advanceSeason(s); }
  const items=[...g.trophyShelves()[0].items];
  assert.deepEqual(items.map(x=>x.trophy.id),["serie-a","serie-b","serie-c","copa-brasil","libertadores"]);
  const tables=g.titleTables(s);
  items.forEach((x,i)=>{
    const counts={}; x.winners.forEach(w=>{ counts[w.champion]=(counts[w.champion]||0)+1; });
    assert.equal(x.winners.length,3);
    assert.equal(x.winners.at(-1).champion,s.tournaments[i].champion);
    assert.deepEqual(counts,Object.fromEntries([...tables[i].rows].map(r=>[r.name,r.total])));
  });
});
test("galeria: nome conhecido, supercopa e competição inventada",()=>{
  const id=(...a)=>b.trophyFor(...a).id;
  for(const t of b.COMPETITION_TEMPLATES) assert.ok(!["liga","copa"].includes(id(t.title)),t.title);
  for(const p of Object.values(b.SEASON_PRESETS)) for(const d of [...p.divisions,p.national,p.continental]) assert.ok(!["liga","copa"].includes(id(d.name)),d.name);
  assert.equal(id("Copa do Mundo 2030"),"copa-mundo");
  assert.equal(id("Qualquer nome","super"),"supercopa");
  assert.equal(id("Copa dos Amigos","national"),"copa");
  assert.deepEqual({...b.trophyFor("Minha liga")},{...b.trophyFor("Minha liga")});
  for(const k of b.TROPHY.ids) assert.match(b.TROPHY.svg({id:k}),/^<svg class="cup".*<\/svg>$/s);
});

// Joga as rodadas de um torneio contadas ao vivo e confere com o que ficou salvo.
function checkLive(x,tournaments,play,seen){
  const read=x.watchRound(tournaments,tournaments.map((_,i)=>`T${i}`)); play();
  const comps=read(); assert.ok(comps.length);
  comps.forEach(c=>c.games.forEach(g=>{
    assert.deepEqual([0,1].map(k=>g.list.filter(o=>o.side===k).length),[...g.goals]);
    if(g.first) seen.second=true;
    if(g.et){ seen.extra=true; const at90=[0,1].map(k=>g.list.filter(o=>o.side===k&&o.part<2).length+(g.first?g.first[k]:0)); assert.equal(at90[0],at90[1]); }
    else assert.ok(g.list.every(o=>o.part<2));
    if(g.pens){ seen.pens=true; assert.deepEqual([0,1].map(k=>g.kicks.filter(o=>o.side===k&&o.ok).length),[...g.pens]); }
    g.now=[...g.goals];
    const {events}=x.liveStory(g), end=x.liveNumbers(g,g.et?2999:1999), goals=events.filter(e=>e.kind==="goal");
    assert.deepEqual(plain(goals.map(e=>[e.side,e.at])),plain(g.list.map(o=>[o.side,o.at])));
    assert.ok(events.every((e,i)=>!i || events[i-1].at<=e.at) && events.every(e=>e.part<(g.et?3:2)));
    assert.ok(events.every(e=>e.kind==="corner" ? !e.text : e.text && !/[{}]|undefined/.test(e.text)));
    assert.equal(end.possession[0]+end.possession[1],100);
    [0,1].forEach(k=>assert.ok(g.goals[k]<=end.target[k] && end.target[k]<=end.shots[k]));
    // A chance soma 1, só conhece o que já aconteceu e, no fim, dá certeza para quem levou.
    const sure=p=>Math.abs(p[0]+(p[1]||0)+p[2]-1)<1e-9 && p.every(v=>v===null || v>=0 && v<=1);
    [0,1000,1040,...(g.et?[2010]:[])].forEach(at=>{ const p=x.liveChance(g,at), past={...g,list:g.list.filter(o=>o.at<=at),goals:null,winner:null,pens:null,kicks:[]}; assert.ok(sure(p)); assert.equal(p[1]===null,g.odds.decides); assert.deepEqual([...x.liveChance(past,at)],[...p]); });
    const last=x.liveChance(g,g.et?2999:1999,g.pens?99:0), who=g.odds.decides ? g.winner===g.home.name?0:2 : g.goals[0]===g.goals[1]?1:g.goals[0]>g.goals[1]?0:2;
    assert.ok(last[who]>.999);
    assert.equal(g.past.last.length,2); assert.ok(g.past.last.every(l=>l.length<=5));
  }));
  comps.filter(c=>c.rows).forEach(c=>{
    const table=c.group===null?c.t.league.table:c.t.groups.find(g=>g.name===c.group).table, rows=(c.done=true,x.liveRows(c));
    assert.deepEqual(plain(rows.map(r=>[r.id,r.pts,r.gd])),plain(table.map(r=>[r.id,r.pts,r.gd])));
    assert.equal(x.liveTags(comps,c,rows,false).length,rows.length);
    assert.ok(!x.liveTags(comps,c,rows,false).includes("champion"));
    if(c.group===null) assert.deepEqual([...x.liveTags(comps,c,rows,true)],[...table].map((r,i)=>x.leagueRowTag(c.t,r,i)));
  });
  return comps;
}
test("ao vivo: gols, prorrogação, pênaltis e tabela terminam como o placar salvo",()=>{
  const seen={};
  for(const [format,n,extra] of [["league",20,{}],["league",7,{}],["league",12,{leagueQualifiers:8,legs:"two",extraTime:false}],["groups",32,{groupCount:8}],["groups",24,{groupCount:6,bestExtraQualifiers:4,legs:"two"}],...Array(12).fill(["playoffs",32,{}]),...Array(12).fill(["playoffs",16,{legs:"two"}]),["playoffs",32,{extraTime:false,penalties:false}]]){
    const t=create(format,n,extra); let guard=0;
    while(t.status!=="finished" && guard++<100) checkLive(b,[t],()=>b.playMatches(t,b.currentRoundMatches(t)),seen);
    assert.equal(t.status,"finished");
  }
  assert.deepEqual(seen,{extra:true,pens:true,second:true});
});
test("ao vivo: numa liga com copas, conta só o que foi jogado e não muda o que é salvo",()=>{
  for(const key of ["brasil","europa"]){
    const g=brocket(), {season:s}=g.createSeasons(structuredClone(g.SEASON_PRESETS[key])), seen={};
    const played=t=>t.league ? t.league.rounds.flatMap(r=>r.matches).filter(m=>m.played).length : 0;
    while(!g.seasonFinished(s)){
      const before=new Map(s.tournaments.map(t=>[t.id,played(t)]));
      let saved, comps=checkLive(g,s.tournaments,()=>{ g.playSeasonRound(s); saved=JSON.stringify(s); },seen);
      assert.equal(JSON.stringify(s),saved);
      assert.ok(comps.every(c=>c.group!==null || !c.rows || c.games.length===played(c.t)-before.get(c.t.id)));
    }
  }
});

// ---------- Melhor campanha da primeira fase (0.47.0) ----------
test("melhor campanha: é o líder da tabela, separada do título, e bate em todos os anos",()=>{
  const x=brocket(), s=x.createSeasons(europa2()).season, leaders=[[],[]];
  assert.equal(x.bestCampaign(s.tournaments[0]),null);
  assert.equal(x.seasonCampaigns(s,0).length,0);
  while(s.tournaments[0].currentStage==="league"){ assert.equal(x.bestCampaign(s.tournaments[0]),null); x.playSeasonRound(s); }
  // Vale desde o fim da primeira fase, antes de sair o campeão.
  assert.ok(!s.tournaments[0].champion);
  assert.equal(x.seasonCampaigns(s,0).length,1);
  for(let y=0;y<4;y++){
    x.simulateSeason(s);
    s.divisions.forEach((d,i)=>leaders[i].push(s.tournaments[i].league.table[0].name));
    for(let k=0;k<2;k++){
      const year=x.seasonChronicle(s)[0], name=id=>(s.teams[id]||s.guests[id]).name;
      s.divisions.forEach((d,i)=>{
        assert.deepEqual([...x.seasonCampaigns(s,i)].map(r=>r.team),leaders[i]);
        assert.equal(name(year.titles[i].best),leaders[i].at(-1));
        assert.equal([...x.bestCampaignTable(s,i)].reduce((n,r)=>n+r.years.length,0),leaders[i].length);
        assert.equal([...x.titleTables(s)[i].rows].reduce((n,r)=>n+r.total,0),leaders[i].length);
      });
      assert.equal(year.titles.at(-1).best,undefined);
      if(!k) x.advanceSeason(s);
    }
  }
  const c=x.data.competitions.find(k=>k.id===s.divisions[0].competitionId);
  c.editions.forEach((e,i)=>assert.equal(x.bestCampaign(x.editionTournament(c,e)).name,leaders[0][i]));
  assert.equal([...x.teamHistory(leaders[0][0]).campaigns].filter(k=>k.best && k.competition===c.name).length,leaders[0].filter(n=>n===leaders[0][0]).length);
});
test("melhor campanha: sem mata-mata o líder já é o campeão e nada a mais aparece",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESET,number:1}).season; x.simulateSeason(s);
  s.tournaments.forEach(t=>assert.equal(x.bestCampaign(t),null));
  assert.equal(x.seasonCampaigns(s,0).length,0);
  assert.ok(x.seasonChronicle(s)[0].titles.every(t=>!("best" in t)));
  assert.ok([...x.teamHistory(s.tournaments[0].champion).campaigns].every(c=>!c.best));
});

// ---------- Finanças ----------
const total=x=>x.tv+x.sponsors+x.prize+x.cups.reduce((n,c)=>n+c.value,0);
test("finanças: as contas fecham, o caixa vira o ano e todo clube tem orçamento",()=>{
  for(const key of ["brasil","europa","inglaterra"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[key],number:1,money:true}).season;
    assert.equal(s.money.sign,key==="brasil"?"R$":"€");
    for(let y=0;y<4;y++){
      assert.equal(x.moneyBooks(s).size,Object.keys(s.teams).length);
      x.simulateSeason(s);
      const books=x.moneyBooks(s), first=s.tournaments[0];
      books.forEach(b=>assert.equal(b.end,b.open+total(b)+b.forgiven-b.cost-b.works));
      const top=books.get(first.teams.find(t=>t.name===first.champion).id), prizes=s.divisions[0].ids.map(id=>books.get(id).prize);
      assert.equal(top.place,1); assert.equal(top.prize,Math.max(...prizes)); assert.equal(top.prize,5*Math.min(...prizes));
      const fell=x.seasonOutcome(s).moves.filter(m=>m.to>m.from).map(m=>m.id);
      x.advanceSeason(s);
      books.forEach((b,id)=>{ const c=s.money.clubs[id]; if(!fell.includes(id)) assert.equal(c.cash,b.end); else assert.ok(c.cash>=b.end); assert.ok(c.budget>0 && c.cost>0 && c.cash<=c.budget*5); });
    }
  }
});
test("finanças: não mudam a força, embaralham sozinhas e sobrevivem ao salvar",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season; x.playSeasonRound(s);
  const powers=JSON.stringify(Object.values(s.teams).map(t=>t.power)), before=JSON.stringify(s.money), sizes=()=>Object.values(s.money.clubs).map(c=>c.size).sort().join();
  const old=sizes(), games=JSON.stringify(s.tournaments[0].league.table);
  x.shuffleMoney(s);
  assert.notEqual(JSON.stringify(s.money),before); assert.equal(sizes(),old);
  assert.equal(JSON.stringify(Object.values(s.teams).map(t=>t.power)),powers); assert.equal(JSON.stringify(s.tournaments[0].league.table),games);
  x.save(); const again=brocket(Object.fromEntries(x.store));
  assert.deepEqual(JSON.parse(JSON.stringify(again.data.seasons[0].money)),JSON.parse(JSON.stringify(s.money)));
  const broken=JSON.parse(x.store.get("brocket-0-7")); delete broken.seasons[0].money.clubs[Object.keys(s.teams)[0]].cash;
  const fixed=brocket({"brocket-0-7":JSON.stringify(broken)}).data.seasons[0];
  assert.equal(fixed.money,undefined); assert.equal(Object.keys(fixed.teams).length,60);
});
test("finanças: uma liga sem elas continua igual",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1}).season; x.simulateSeason(s); x.advanceSeason(s);
  assert.ok(!("money" in s)); x.startMoney(s); assert.ok(s.money); x.stopMoney(s); assert.ok(!("money" in s));
});
test("ao vivo: os lances do mesmo jogo são sempre os mesmos e começam do zero",()=>{
  const t=create("league",20); const read=b.watchRound([t],["T"]); b.playMatches(t,b.currentRoundMatches(t));
  const [c]=read(), [again]=read();
  c.games.forEach((g,i)=>{
    assert.deepEqual(plain(b.liveStory(g)),plain(b.liveStory(again.games[i])));
    const start=b.liveNumbers(g,0); assert.deepEqual(plain([start.shots,start.target,start.corners]),[[0,0],[0,0],[0,0]]);
  });
});

// ---------- Calendário (0.51.0) ----------
const DAY=864e5, calendarYear=(x,s,each=()=>{})=>{
  // Joga um ano dia por dia e devolve o que aconteceu, com a data de cada jogo.
  const log=[]; let taps=0;
  while(!x.seasonFinished(s)){ const list=x.nextDay(s); assert.ok(list.length); list.forEach(g=>log.push({...g,round:x.seasonRound(s)})); x.playSeasonDay(s); each(); assert.ok(++taps<400); }
  return log;
};
test("calendário: jogando dia por dia, as datas andam para a frente e ninguém joga em dois dias seguidos",()=>{
  for(const key of ["brasil","europa","inglaterra"]){
    const x=brocket(), s=x.createSeasons(structuredClone(x.SEASON_PRESETS[key])).season, log=calendarYear(x,s), last=new Map();
    log.forEach((g,i)=>{
      if(i) assert.ok(g.day>=log[i-1].day,`${key}: a data voltou`);
      [g.m.home.id,g.m.away.id].forEach(id=>{ if(last.has(id)) assert.ok(Math.round((g.day-last.get(id))/DAY)>=2,`${key} ${id}`); });
      [g.m.home.id,g.m.away.id].forEach(id=>last.set(id,g.day));
      assert.ok([0,1,3,5,6].includes(g.day.getDay()));
    });
    s.tournaments.slice(0,s.divisions.length).forEach(t=>{
      assert.equal(new Set(t.league.table.map(r=>r.w+r.d+r.l)).size,1);
      const end=log.filter(g=>g.t===t && t.league.rounds.at(-1).matches.includes(g.m)); assert.equal(new Set(end.map(g=>`${+g.day} ${g.time}`)).size,1);
      const first=log.filter(g=>g.t===t && t.league.rounds[0].matches.includes(g.m)); assert.ok(new Set(first.map(g=>+g.day)).size>1);
    });
  }
});
test("jogos adiados: no máximo um por rodada e por time, em semana sem copa, e nunca no fim",()=>{
  let count=0, games=0;
  for(let n=0;n<4;n++){
    const x=brocket(), s=x.createSeasons(structuredClone(x.SEASON_PRESETS[n%2?"europa":"brasil"])).season, league=x.leagueTournaments(s);
    const busy=new Set(s.tournaments.slice(league.length).flatMap(t=>[...x.cupSlots(s,t)])); assert.equal(busy.size,s.tournaments.slice(league.length).reduce((k,t)=>k+x.cupSlots(s,t).length,0));
    while(league.some(t=>t.currentStage==="league" && t.status!=="finished")){
      x.playSeasonRound(s);
      league.forEach(t=>{ const own=x.lateGames(t).flatMap(m=>[m.home.id,m.away.id]); assert.equal(new Set(own).size,own.length); });
      const before=JSON.stringify(league.map(t=>x.lateGames(t).map(m=>m.id))); x.postponeGames(s); assert.equal(JSON.stringify(league.map(t=>x.lateGames(t).map(m=>m.id))),before);
    }
    league.forEach(t=>t.league.rounds.forEach((r,i)=>{
      const late=r.matches.filter(m=>m.late), total=t.league.rounds.length; count+=late.length; games+=r.matches.length;
      assert.ok(late.length<=1); late.forEach(m=>{ assert.ok(m.played && i>0 && i<total-2 && m.late.to>i+1 && m.late.to<total && !busy.has(m.late.to) && x.LATE_REASONS[m.late.why]); });
    }));
  }
  assert.ok(count/games>.004 && count/games<.03,`${count} de ${games}`);
});
// Adia um jogo da próxima rodada, sem depender da sorte.
const delay=(x,s,to=3)=>{ const t=s.tournaments[0], round=x.divisionStep(t)+1, m=t.league.rounds[round-1].matches[0]; t.league.rounds[round-1].matches.forEach(g=>{ delete g.late; }); m.late={to:round+to,why:2}; return {t,m,round}; };
test("jogo adiado: fica salvo, não para a liga e entra na ordem em que foi jogado",()=>{
  const {x,s}=newEuropa(); for(let i=0;i<3;i++) x.playSeasonRound(s);
  const {t,m,round}=delay(x,s), id=m.home.id;
  assert.equal(x.nextGameOf(s,id).round,round+1);
  x.playSeasonRound(s); assert.ok(!m.played); assert.equal(x.seasonRound(s),round+1);
  assert.ok(x.teamsBehind(t).has(id)); assert.equal(x.positionsByRound(t)[id].length,round);
  x.save(); const y=brocket(Object.fromEntries(x.store)), u=y.data.seasons[0].tournaments[0], saved=y.lateGames(u).find(g=>g.home.id===id);
  assert.deepEqual(plain(saved.late),{to:round+3,why:2}); assert.ok(!saved.played);
  for(let i=0;i<2;i++) x.playSeasonRound(s); assert.ok(!m.played);
  x.playSeasonDay(s); assert.ok(m.played); assert.equal(x.seasonRound(s),round+3); assert.ok(!x.teamsBehind(t).has(id));
  assert.equal(x.teamGames(t,id).at(-1).stage,m.stage);
  x.save(); const z=brocket(Object.fromEntries(x.store)).data.seasons[0].tournaments[0].league.rounds[round-1].matches.find(g=>g.home.id===id);
  assert.deepEqual([z.homeGoals,z.awayGoals,z.late.to],[m.homeGoals,m.awayGoals,round+3]);
  x.simulateSeason(s); assert.ok(x.advanceSeason(s));
  assert.equal(x.editionMatches(x.seasonEdition(s,2027,0).e).filter(g=>g.stage===m.stage).length,10);
});
test("jogo adiado: digitar o placar antes da data nova conta na tabela e não quebra a rodada",()=>{
  const {x,s}=newEuropa(); x.playSeasonRound(s);
  const {t,m,round}=delay(x,s); x.playSeasonRound(s);
  assert.equal(x.applyManualResult(t,m.id,{homeGoals:2,awayGoals:0,decision:"normal"}).error,undefined);
  assert.equal(x.teamsBehind(t).size,0); assert.equal(x.seasonRound(s),round+1); x.simulateSeason(s); assert.ok(x.seasonFinished(s));
});
test("datas: não mudam ao salvar e abrir, e o ano fica entre março e dezembro no Brasil com 38 rodadas",()=>{
  const x=brocket(), s=x.createSeasons({...structuredClone(x.SEASON_PRESETS.brasil),divisions:[{name:"Série A",source:"brasileiros",count:20,up:0}]}).season, t=s.tournaments[0];
  assert.equal(x.roundDay(s,1).getMonth(),2); assert.equal(x.roundDay(s,38).getMonth(),11);
  const dates=(x,s)=>s.tournaments[0].league.rounds.flatMap(r=>r.matches.map(m=>{ const {day,time}=x.gameSlot(s,s.tournaments[0],m); return `${+day} ${time}`; })).join();
  x.save(); const y=brocket(Object.fromEntries(x.store)); assert.equal(dates(y,y.data.seasons[0]),dates(x,s));
});

// ---------- Punições ----------
const rightPoints=t=>t.league.table.forEach(r=>{ const lost=(t.penalties||[]).filter(p=>p.id===r.id).reduce((n,p)=>n+p.points,0); assert.equal(r.pts,r.w*3+r.d-lost); assert.equal(r.lost||0,lost); });
test("punições: dívida tira pontos no meio do ano, uma vez só, e fica na edição",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season, t=s.tournaments[0], [a,b2,c]=s.divisions[0].ids;
  Object.values(s.money.clubs).forEach(k=>{ delete k.ban; delete k.points; });
  Object.assign(s.money.clubs[a],{ban:true,points:3,debt:120}); Object.assign(s.money.clubs[b2],{ban:true,points:6,debt:200}); Object.assign(s.money.clubs[c],{ban:true,debt:70});
  assert.deepEqual([...x.seasonPenalties(s)].map(p=>p.kind).sort(),["ban","due","due"]);
  while(x.roundsDone(t)<10){ assert.ok(!(t.penalties||[]).some(p=>p.kind==="debt")); x.playSeasonRound(s); }
  const debts=()=>t.penalties.filter(p=>p.kind==="debt").map(p=>[p.id,p.points]).sort();
  assert.deepEqual(plain(debts()),[[a,3],[b2,6]].sort()); rightPoints(t);
  x.recalcLeague(t); rightPoints(t);
  x.save(); const again=brocket(Object.fromEntries(x.store)).data.seasons[0].tournaments[0]; assert.deepEqual(plain(again.penalties),plain(t.penalties));
  x.simulateSeason(s); assert.equal(debts().length,2); rightPoints(t);
  const old=x.seasonEdition(s,1,0), past=x.editionTournament(old.c,old.e);
  assert.deepEqual(plain(past.penalties.map(p=>[p.id,p.points])),plain(t.penalties.map(p=>[p.id,p.points]))); assert.equal(past.league.table.find(r=>r.id===b2).lost>=6,true);
  const places=x.positionsByRound(t); t.league.table.forEach((r,i)=>assert.equal(places[r.id].at(-1),i+1));
  // Com transfer ban, ninguém ganha força.
  const powers=x.seasonOutcome(s).powers; [a,b2,c].forEach(id=>assert.ok(powers[id]<=s.teams[id].power));
});
test("punições: a dívida do fim do ano decide, e quem caiu não é punido",()=>{
  const x=brocket(), club={budget:100};
  assert.deepEqual([10,-15,-16,-26,-41].map(n=>{ const p=x.debtPenalty(club,n); return [!!p.ban,p.points||0]; }),[[false,0],[false,0],[true,0],[true,3],[true,6]]);
  const s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season;
  for(let y=0;y<6;y++){
    x.simulateSeason(s); const books=x.moneyBooks(s), budgets=Object.fromEntries(Object.entries(s.money.clubs).map(([id,c])=>[id,c.budget])), fell=x.seasonOutcome(s).moves.filter(m=>m.to>m.from).map(m=>m.id);
    s.tournaments.slice(0,3).forEach(rightPoints); x.advanceSeason(s);
    books.forEach((k,id)=>assert.equal(!!s.money.clubs[id].ban,!fell.includes(id) && -k.end/budgets[id]>.15));
  }
});
test("punições: escalação irregular é rara, sai duas rodadas depois e nunca sem finanças",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season; let cases=0;
  for(let y=1;y<=900;y++){ s.number=y; if(x.irregularCase(s)) cases++; } assert.ok(cases>220 && cases<380,`${cases}`);
  s.number=1; while(!x.irregularCase(s)) s.number++;
  const {division,id,game}=x.irregularCase(s), t=s.tournaments[division]; s.tournaments.forEach(k=>{ k.cfg.season.number=s.number; }); Object.values(s.money.clubs).forEach(c=>{ delete c.points; });
  while(x.roundsDone(t)<game+2){ assert.ok(!t.penalties); x.playSeasonRound(s); }
  const [p]=t.penalties; assert.equal(p.id,id); assert.ok([3,4,6].includes(p.points) && p.points===3+p.won); assert.ok(p.clause>=0 && p.clause<x.CLAUSES.length); rightPoints(t);
  const z=brocket(), w=z.createSeasons({...z.SEASON_PRESETS.europa,number:1}).season;
  for(let y=0;y<5;y++){ z.simulateSeason(w); assert.ok(w.tournaments.every(k=>!k.penalties)); z.advanceSeason(w); }
});
// ---------- Chance ao vivo, antes do jogo e resumo (0.54.0) ----------
test("chance ao vivo: quando diz uma porcentagem, é perto dela que acontece",()=>{
  const {x,s}=newEuropa(), bins=Array.from({length:5},()=>[0,0,0]);
  for(let y=0;y<4;y++){
    while(!x.seasonFinished(s)){
      const read=x.watchRound(s.tournaments,s.tournaments.map((_,i)=>`T${i}`)); x.playSeasonRound(s);
      read().filter(c=>c.rows).forEach(c=>c.games.forEach(g=>[0,1000].forEach(at=>{ const p=x.liveChance(g,at)[0], b=bins[Math.min(4,Math.floor(p*5))]; b[0]++; b[1]+=p; b[2]+=g.goals[0]>g.goals[1]; })));
    }
    x.advanceSeason(s);
  }
  bins.filter(b=>b[0]>300).forEach(([n,p,won])=>assert.ok(Math.abs(p-won)/n<5*Math.sqrt(.25/n),`${n}: ${p/n} e ${won/n}`));
});
test("chance ao vivo: nos pênaltis, vale o que já foi cobrado",()=>{
  const k=(side,ok)=>({side,ok});
  assert.ok(Math.abs(b.kickOdds([],0)-.5)<.02);
  assert.ok(b.kickOdds([k(0,true),k(1,false)],0)>.7); assert.ok(b.kickOdds([k(0,false),k(1,true)],0)<.3);
  assert.equal(b.kickOdds([k(0,true),k(1,false),k(0,true),k(1,false),k(0,true),k(1,false)],0),1);
  assert.deepEqual([0,.001,.5,.999,1].map(b.livePercent),[0,1,50,99,100]);
});
test("resumo da rodada: zebra, virada, goleada e gol no fim batem com os jogos",()=>{
  const {x,s}=newEuropa(), kinds=new Set();
  for(let y=0;y<2;y++){
    while(!x.seasonFinished(s)){
      const read=x.watchRound(s.tournaments,s.tournaments.map((_,i)=>`T${i}`)); x.playSeasonDay(s); const comps=read(); comps.forEach(c=>{ c.done=true; c.games.forEach(g=>{ g.now=[...g.goals]; }); });
      const list=x.liveRecap(comps); assert.ok(list.every(r=>r.team || !/undefined|NaN|null/.test(r.text)));
      list.forEach(r=>{ kinds.add(r.kind);
        if(r.kind==="rout") assert.ok(Math.abs(r.g.goals[0]-r.g.goals[1])>2);
        if(r.kind==="late") assert.ok(r.g.list.some(o=>o.at>=1040));
        if(r.kind==="pens") assert.ok(r.g.pens && r.g.winner);
        if(["upset","turn"].includes(r.kind)) assert.ok(r.g.odds.decides || r.g.goals[0]!==r.g.goals[1]);
        if(r.kind==="up") assert.ok(r.to<r.from); if(r.kind==="down") assert.ok(r.to>r.from);
      });
    }
    x.advanceSeason(s);
  }
  assert.ok(["upset","turn","rout","late","up","down"].every(k=>kinds.has(k)),[...kinds].join());
});

// ---------- Carreira (0.56.0) ----------
test("carreira: a meta escolhida vale o ano todo, e a confiança fecha com o resultado",()=>{
  for(const key of ["europa","brasil","inglaterra"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[key],number:1,money:true}).season; x.setMyTeam(s,s.divisions.at(-1).ids[3]);
    assert.ok(x.startCareer(s)); assert.ok(!x.startCareer(s));
    for(let y=0;y<14;y++){
      const c=s.career;
      if(c.from){ const list=x.careerOffers(s); assert.equal(new Set(list.map(t=>t.id)).size,3); assert.ok(!list.some(t=>t.id===c.from)); assert.ok(!("myTeam" in s)); assert.ok(x.acceptOffer(s,list[y%3].id)); assert.equal(c.trust,50); }
      const options=x.goalChoices(s,c.id); assert.ok(options.length && options.some(o=>o.level==="board")); assert.equal(new Set(options.map(o=>o.goal.kind)).size,options.length);
      options.forEach(o=>assert.ok(s.divisions[o.goal.division].ids.includes(c.id) && x.GOAL_TRUST[o.goal.kind]));
      const pick=options[y%options.length].goal; assert.ok(x.chooseGoal(s,pick.kind)); assert.equal(x.seasonGoal(s,c.id).kind,pick.kind);
      x.playSeasonRound(s); assert.ok(options.every(o=>!x.chooseGoal(s,o.goal.kind)));
      x.simulateSeason(s); const seen=x.careerYear(s), id=c.id, end=x.moneyBooks(s).get(id).end, budget=()=>s.money.clubs[s.career.id];
      assert.equal(seen.trust,Math.max(0,Math.min(100,seen.was+seen.parts.reduce((n,p)=>n+p[1],0))));
      assert.equal(seen.met,x.goalState(s,id)==="met");
      x.advanceSeason(s); const last=c.years.at(-1);
      assert.equal(c.years.length,y+1); assert.equal(last.cash,end); assert.equal(last.trust,seen.trust); assert.equal(c.trust,seen.trust); assert.equal(!!c.from,seen.trust===0);
      const extras=Object.values(s.money.clubs).filter(m=>m.extra); assert.ok(extras.length<=1);
      if(c.id) assert.equal(Math.sign(budget().extra||0),c.trust>=70?1:c.trust<20?-1:0);
    }
  }
});
test("carreira: salva, volta, sobrevive a desligar e aceita backup quebrado",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:2027,money:true}).season, id=s.divisions[0].ids[0], other=s.divisions[0].ids[1];
  assert.ok(!("career" in s)); assert.ok(!x.startCareer(s)); x.setMyTeam(s,id); x.startCareer(s); x.simulateSeason(s); x.advanceSeason(s); x.save();
  const plainOf=v=>JSON.parse(JSON.stringify(v)), y=brocket(Object.fromEntries(x.store)); assert.deepEqual(plainOf(y.data.seasons[0].career),plainOf(s.career));
  const load=change=>{ const d=JSON.parse(x.store.get("brocket-0-7")); change(d.seasons[0]); return brocket({"brocket-0-7":JSON.stringify(d)}).data.seasons[0]; };
  for(const bad of [null,{},{trust:50,since:1},{trust:"x"},{trust:50,since:1,id:"nada",goal:{}}]){ const z=load(q=>{ q.career=bad; }); assert.ok(!("career" in z)); assert.equal(z.history.length,1); }
  const z=load(q=>{ q.career.years.push({number:3}); q.careers="x"; }); assert.equal(z.career.years.length,1); assert.ok(!("careers" in z));
  const fired=load(q=>{ q.career.from=q.career.id; delete q.career.id; delete q.career.goal; delete q.myTeam; }); assert.equal(fired.career.from,id);
  x.simulateSeason(s); const c=x.pauseSeasons(s), back=x.resumeSeasons(c); assert.equal(back.career.years.length,2);
  if(back.career.from) x.acceptOffer(back,x.careerOffers(back)[0].id);
  x.setMyTeam(back,back.career.id); assert.ok(back.career);
  x.setMyTeam(back,back.career.id===other?id:other); assert.ok(!("career" in back)); assert.equal(back.careers[0].years.length,2); assert.ok(!Object.values(back.money.clubs).some(m=>"extra" in m));
});
test("carreira: demissão com a confiança em zero, e sem clube o ano passa sem contar",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1}).season; x.setMyTeam(s,s.divisions[2].ids[19]); x.startCareer(s);
  for(let y=0;y<200 && !s.career.from;y++){ s.career.trust=1; x.simulateSeason(s); x.advanceSeason(s); }
  assert.ok(s.career.from); const n=s.career.years.length; assert.equal(x.retrospective(s,s.number-1).mine.team.id,s.career.from); assert.ok(s.career.years.at(-1).fired); assert.ok(!("cash" in s.career.years[0]));
  const offers=x.careerOffers(s).map(t=>t.id); x.playSeasonRound(s); assert.deepEqual(x.careerOffers(s).map(t=>t.id).join(),offers.join());
  x.simulateSeason(s); assert.ok(!x.acceptOffer(s,offers[0])); x.advanceSeason(s);
  assert.equal(s.career.years.length,n); assert.ok(x.careerOffers(s).length===3); x.playSeasonRound(s); assert.ok(x.acceptOffer(s,x.careerOffers(s)[1].id)); assert.equal(s.myTeam,s.career.id);
});
// ---------- Retrospectiva (0.55.0) ----------
test("retrospectiva: só lê os dados e conta o mesmo ano antes e depois da virada",()=>{
  for(const key of ["brasil","europa","inglaterra"]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS[key],number:1,money:true}).season; x.setMyTeam(s,s.divisions[0].ids[0]);
    assert.equal(x.retrospective(s),null);
    for(let y=1;y<4;y++){
      x.simulateSeason(s);
      const saved=JSON.stringify(x.data), now=x.retrospective(s,y); assert.equal(JSON.stringify(x.data),saved);
      const game=g=>g && [g.game.home.id,g.game.away.id,g.game.homeGoals,g.game.awayGoals,g.part].join();
      const read=r=>JSON.stringify({t:r.titles.map(t=>[t.part,t.name,t.champion.id,t.runnerUp?.id]),m:r.moves.map(m=>[m.id,m.from,m.to]).sort(),u:game(r.upset),p:r.upset?.powers,r:game(r.rout),o:game(r.most),f:r.fines.map(p=>[p.id,p.points,p.kind]),me:[r.mine.place,r.mine.w,r.mine.d,r.mine.l,r.mine.champion],g:[r.numbers.games,r.numbers.goals]});
      assert.equal(now.titles.length,s.divisions.length+s.cups.length); assert.ok(now.mine.goal);
      if(now.upset){ const {game:g,winner,powers:[a,b]}=now.upset; assert.ok(b-a>=4); assert.equal(winner.id,(g.homeGoals>g.awayGoals?g.home:g.away).id); }
      if(now.rout) assert.ok(Math.abs(now.rout.game.homeGoals-now.rout.game.awayGoals)>=3);
      const before=read(now); x.advanceSeason(s);
      const past=x.retrospective(s,y); assert.equal(read(past),before); assert.equal(past.mine.goal,undefined);
    }
  }
});
test("retrospectiva: aguenta edições apagadas",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1}).season; x.setMyTeam(s,s.divisions[0].ids[0]); x.simulateSeason(s); x.advanceSeason(s);
  const c=x.data.competitions.find(c=>c.id===s.divisions[0].competitionId); x.removeEdition(c,c.editions[0].id);
  const r=x.retrospective(s,1); assert.equal(r.list[0],null); assert.equal(r.mine,null); assert.equal(r.titles.length,4);
  x.data.competitions.forEach(c=>{ c.editions=[]; });
  const none=x.retrospective(s,1); assert.equal(none.numbers.games,0); assert.equal(none.upset,null); assert.equal(none.most,null); assert.ok(none.moves.length);
});

// ---------- Carreira: dinheiro, plano e conquistas (0.57.0) ----------
test("carreira: loja, estádio e gastos segurados entram nas contas e ficam prontos no prazo",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season, id=s.divisions[1].ids[0]; x.setMyTeam(s,id); x.startCareer(s);
  const club=()=>s.money.clubs[id], extras=()=>Object.fromEntries(x.moneyBooks(s).get(id).extras.map(e=>[e.name,e.value])), part=p=>Math.round(club().budget*p);
  const next=kind=>{ s.career.trust=60; if(kind!==undefined) assert.ok(x.chooseMoney(s,kind)); const seen=extras(), end=x.moneyBooks(s).get(id).end; if(kind==="shop"){ x.chooseMoney(s,""); assert.ok(x.moneyBooks(s).get(id).end>=end); x.chooseMoney(s,kind); }
    x.playSeasonRound(s); assert.ok(!x.chooseMoney(s,"")); x.simulateSeason(s); assert.equal(x.careerYear(s).parts.some(p=>p[0]==="Gastos segurados"),kind==="save"); const shown=x.moneyBooks(s).get(id).end; x.advanceSeason(s); if(s.divisions[1].ids.includes(id)) assert.ok(club().cash>=shown); return seen; };
  assert.equal(next("stadium")["Obra do estádio"]<0,true); assert.equal(club().paying,2); assert.ok(!("choice" in club())); assert.ok(!x.moneyChoices(s).some(c=>c.kind==="stadium"));
  const both=next("shop"); assert.ok(both["Obra do estádio"]<0 && both["Abrir a loja"]<0); assert.equal(club().shops,1); assert.equal(club().paying,1);
  assert.ok(next("save")["Gastos segurados"]>0); assert.equal(club().stadiums,1); assert.ok(!("paying" in club())); assert.ok(s.career.years.at(-1).marks.includes("stadium"));
  assert.equal(extras()["Estádio maior"],part(.05)); assert.equal(extras().Loja,part(.02)); assert.ok(x.careerFeats(s.career.years).stadium===3);
  const own=()=>JSON.stringify([club().shops,club().stadiums]), was=own(); x.shuffleMoney(s); assert.equal(own(),was); assert.equal(Object.values(s.money.clubs).filter(c=>c.shops).length,1);
  x.endCareer(s); assert.ok(extras().Loja>0); assert.ok(!x.chooseMoney(s,"shop"));
});
test("carreira: o plano de 5 anos termina no prazo, paga o prêmio e some com a demissão",()=>{
  const ends={ok:0,missed:0};
  for(let k=0;k<5;k++){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season; x.setMyTeam(s,s.divisions[k%3].ids[2+k]); x.startCareer(s);
    for(let y=0;y<9;y++){
      const c=s.career; c.trust=60; const kinds=x.planChoices(s);
      if(!c.plan){ const kind=kinds[y%kinds.length]; assert.ok(x.choosePlan(s,kind)); assert.ok(x.choosePlan(s,kind)); assert.ok(!c.plan); x.choosePlan(s,kind); }
      else if(c.plan.from<s.number) assert.ok(!x.choosePlan(s,kinds[0]));
      x.simulateSeason(s); const plan={...c.plan}, r=x.careerYear(s), n=s.number; x.advanceSeason(s); const last=c.years.at(-1);
      if(r.plan){ ends[r.plan]++; assert.ok(!c.plan); } else assert.ok(c.plan && n<plan.until);
      if(r.plan==="ok"){ assert.ok(last.marks.includes("plan")); assert.equal(s.money.clubs[c.id].bonus,Math.round(s.money.clubs[c.id].budget*.15)); if(plan.kind==="cup") assert.ok(last.won.length); if(plan.kind==="top") assert.ok(s.divisions[0].ids.includes(c.id)); if(plan.kind==="clean") assert.equal(n,plan.until); }
      else assert.ok(!Object.values(s.money.clubs).some(m=>m.bonus));
    }
  }
  assert.ok(ends.ok && ends.missed,JSON.stringify(ends));
});
test("carreira: as 20 conquistas saem dos anos, cada uma na primeira vez",()=>{
  const g={kind:"half",limit:10,division:1}, y=(number,more={})=>({number,id:"a",goal:g,place:9,met:false,won:[],move:"",was:50,trust:50,cash:5,...more}), f=list=>JSON.parse(JSON.stringify(b.careerFeats(list)));
  assert.equal(b.FEATS.length,20); assert.equal(new Set(b.FEATS.map(x=>x.key)).size,20); assert.deepEqual(f([]),{});
  assert.deepEqual(f([y(1)]),{}); assert.deepEqual(f([y(1),y(2),y(3)]),{blue:3}); assert.deepEqual(f([y(1),y(2),y(3,{id:"b"})]),{});
  assert.deepEqual(f([y(1,{move:"down",cash:-3,won:[2]}),y(2,{move:"up",won:[2]}),y(3,{move:"up"})]),{cup:1,repeat:2,up:2,bounce:2,back:2,rocket:3});
  assert.deepEqual(f([y(1,{marks:["last","rout","unbeaten","derby","zebra"],cash:-1}),y(2,{place:1,won:[0,3],cash:-1})]),{rout:1,unbeaten:1,derby:1,zebra:1,cup:2,crown:2,double:2,climb:2,first:2});
  assert.equal(f([y(1,{met:true}),y(2,{met:true}),y(3,{met:true})]).word,3); assert.equal(f([y(1,{met:true}),y(2,{met:true}),y(4,{met:true})]).word,undefined);
  const noCash=Array.from({length:10},(_,i)=>{ const z=y(i+1,{won:i%2?[2]:[]}); delete z.cash; return z; }); assert.deepEqual(f(noCash),{cup:2,ten:10,five:10});
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1}).season; assert.equal(x.shownFeats(s,[]).length,17); x.startMoney(s); assert.equal(x.shownFeats(s,[]).length,20);
});
test("carreira: uma carreira da 0.56.0 continua, e o plano e as obras voltam do backup",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1,money:true}).season; x.setMyTeam(s,s.divisions[0].ids[0]); x.startCareer(s); x.choosePlan(s,"cup"); x.chooseMoney(s,"stadium"); x.save();
  const load=change=>{ const d=JSON.parse(x.store.get("brocket-0-7")); change(d.seasons[0]); const z=brocket({"brocket-0-7":JSON.stringify(d)}); return {z,q:z.data.seasons[0]}; };
  const same=load(()=>{}).q; assert.equal(JSON.stringify(same.career),JSON.stringify(s.career)); assert.equal(same.money.clubs[s.myTeam].choice,"stadium");
  const broken=load(q=>{ q.career.plan={kind:"lua",from:1,until:5}; Object.assign(q.money.clubs[q.career.id],{choice:"x",shops:"2",paying:null}); }).q, c=broken.money.clubs[broken.career.id]; assert.ok(broken.career && !broken.career.plan && !("choice" in c) && !("shops" in c) && !("paying" in c));
  const {z,q}=load(q=>{ delete q.career.plan; delete q.money.clubs[q.career.id].choice; q.career.years=[{number:0.5,id:q.career.id,goal:q.career.goal,place:3,met:true,won:[0],move:"",was:50,trust:60,fired:false}]; });
  z.simulateSeason(q); z.advanceSeason(q); assert.equal(q.career.years.length,2); assert.ok(z.careerFeats(q.career.years).crown);
});

// ---------- Revisão da 0.54.0 (0.57.1) ----------
const ownTeams=list=>list.flatMap(g=>[g.m.home.id,g.m.away.id]);
test("copa adicionada no meio do ano só tem datas que ainda não passaram, e não cabe no fim",()=>{
  for(const rounds of [5,18]){
    const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.brasil,number:2027}).season; for(let i=0;i<rounds;i++) x.playSeasonRound(s);
    const before=plain(s.tournaments.slice(3).map(t=>x.cupSlots(s,t)));
    x.playSeasonDay(s); let last=x.nextDay(s)[0].day;
    assert.equal(x.addCups(s,{super:{on:true,name:"Supercopa"}}).error,undefined);
    assert.deepEqual(plain(s.tournaments.slice(3,5).map(t=>x.cupSlots(s,t))),before); // as outras copas ficam onde estavam
    x.save(); const y=brocket(Object.fromEntries(x.store)), r=y.data.seasons[0]; assert.deepEqual(plain(y.cupSlots(r,r.tournaments[5])),plain(x.cupSlots(s,s.tournaments[5])));
    while(!y.seasonFinished(r)){ const today=y.nextDay(r); assert.ok(today[0].day>=last); last=today[0].day; const ids=ownTeams(today); assert.equal(new Set(ids).size,ids.length); y.playSeasonDay(r); }
  }
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.brasil,number:2027}).season; for(let i=0;i<44;i++) x.playSeasonRound(s);
  const comps=x.data.competitions.length, all=JSON.stringify(s);
  assert.match(x.addCups(s,{super:{on:true,name:"Supercopa"}}).error,/temporada 2028/);
  assert.equal(x.data.competitions.length,comps); assert.equal(JSON.stringify(s),all);
});
test("três copas na Liga Europeia: ninguém joga duas vezes no mesmo dia",()=>{
  const x=brocket(), P=x.SEASON_PRESETS.europa, s=x.createSeasons({...P,national:{...P.national,on:true},continental:{...P.continental,on:true}}).season; let last=0;
  while(!x.seasonFinished(s)){ const today=x.nextDay(s), ids=ownTeams(today); assert.equal(new Set(ids).size,ids.length); assert.ok(+today[0].day>=last); last=+today[0].day; x.playSeasonDay(s); }
});
test("punições saem com os resultados digitados à mão, também na cópia que a tela usa",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.inglaterra,number:1,money:true}).season; while(x.irregularCase(s)) s.number++;
  const id=s.divisions[0].ids[0]; Object.assign(s.money.clubs[id],{ban:true,points:6,debt:200});
  const draft=structuredClone(s.tournaments[0]); let n=0;
  while(x.divisionStep(draft)<19 && !draft.penalties) x.currentRoundMatches(draft).forEach(m=>{ n++; x.applyManualResult(draft,m.id,{homeGoals:n%3,awayGoals:n%2}); });
  assert.deepEqual(plain(draft.penalties.map(p=>[p.id,p.points,p.round])),[[id,6,19]]); rightPoints(draft);
});
test("corrigir o jogo da escalação irregular muda os pontos perdidos",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.inglaterra,number:1,money:true}).season; while(!x.irregularCase(s)) s.number++;
  s.tournaments.forEach(k=>{ k.cfg.season.number=s.number; }); const t=s.tournaments[0]; while(!t.penalties) x.playSeasonRound(s);
  const p=t.penalties[0], m=t.league.rounds[p.game-1].matches.find(m=>[m.home.id,m.away.id].includes(p.id)), home=m.home.id===p.id;
  for(const [own,other,points] of [[2,0,6],[1,1,4],[0,1,3]]){ x.applyManualResult(t,m.id,{homeGoals:home?own:other,awayGoals:home?other:own}); assert.equal(t.penalties[0].points,points); rightPoints(t); }
});
test("temporada encerrada: gráfico e destaques iguais aos do ano, com jogo adiado e empate no sorteio",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.inglaterra,number:1,money:true}).season, t=s.tournaments[0];
  for(let i=0;i<4;i++) x.playSeasonRound(s); delay(x,s); while(!x.seasonFinished(s)) x.playSeasonRound(s);
  const now=plain(x.positionsByRound(t)), year=plain(x.yearNumbers(s,s.tournaments).unbeaten.games);
  x.save(); const y=brocket(Object.fromEntries(x.store)), r=y.data.seasons[0], list=[0,1].slice(0,r.tournaments.length).map(i=>{ const {c,e}=y.seasonEdition(r,1,i); return y.editionTournament(c,e); });
  assert.deepEqual(plain(y.positionsByRound(list[0])),now); assert.equal(y.yearNumbers(r,list).unbeaten.games,year);
  const {c,e}=y.seasonEdition(r,1,0), {draw,...old}=e; old.games=old.games.map(g=>g.slice(0,9)); // edição de antes da 0.57.1
  assert.deepEqual(plain(y.positionsByRound(y.editionTournament(c,old))),plain(y.positionsByRound(y.editionTournament(c,old))));
});
test("ao vivo de um dia prepara só os jogos do dia",()=>{
  const x=brocket(), s=x.createSeasons({...x.SEASON_PRESETS.europa,number:1}).season; for(let k=0;k<2;k++){ x.simulateSeason(s); x.advanceSeason(s); }
  const today=x.nextDay(s).map(g=>g.m), read=x.watchRound(s.tournaments,s.tournaments.map(()=>""),new Set(today)); x.playSeasonDay(s);
  const games=read().flatMap(c=>c.games); assert.equal(games.length,today.length); assert.ok(games.every(g=>g.past.pair && g.past.last));
});
