// Testa a simulação sem navegador: node --test
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");

const code=["dados.js","simulacao.js","temporadas.js"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n");
function brocket(stored={}){
  const store=new Map(Object.entries(stored));
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
  const names=["groupCountFor","splitIntoGroups","orderForGroups","setupGroups","setupKnockout","setupLeague","playAll","playMatches","currentRoundMatches","allTournamentMatches","applyManualResult","resolveCompetitionTemplate","COMPETITION_TEMPLATES","readBackup","backupText","saveEdition","save","packs","packTournament","unpackTournament","editionMatches","flattenMatches","statsFor","createSeasons","simulateSeason","seasonOutcome","advanceSeason","seasonFinished","setSeasonPower","SEASON_PRESET","currentTournament","addCups","teamHistory","seasonChronicle","powerByYear","seasonBerths","nationalChampionId","sanitizeLoadedData"];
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
  const kept=t.knockout[0], top=g.matches.find(m=>m.home.id===last||m.away.id===last);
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
    if(i<3) assert.equal(x.statsFor(x.data.competitions[i]).matches.length,380);
  });
});
test("acesso e rebaixamento trocam os times certos, por 30 temporadas",()=>{
  const {x,s}=newBrasil(), all=Object.keys(s.teams).sort();
  assert.equal(all.length,60);
  assert.equal(x.advanceSeason(s),false);
  for(let year=1;year<=30;year++){
    x.simulateSeason(s);
    const tables=s.tournaments.slice(0,3).map(t=>Array.from(t.league.table,r=>r.id)), before=Object.fromEntries(all.map(id=>[id,s.teams[id].power]));
    const preview=plain(x.seasonOutcome(s));
    assert.ok(x.advanceSeason(s));
    const now=s.divisions.map(d=>new Set(d.ids));
    assert.deepEqual(now.map(d=>d.size),[20,20,20]);
    assert.deepEqual([...now].flatMap(d=>[...d]).sort(),all);
    tables[0].forEach((id,i)=>assert.ok(now[i<16?0:1].has(id)));
    tables[1].forEach((id,i)=>assert.ok(now[i<4?0:i<16?1:2].has(id)));
    tables[2].forEach((id,i)=>assert.ok(now[i<4?1:2].has(id)));
    all.forEach(id=>{ const p=s.teams[id].power; assert.equal(p,preview.powers[id]); assert.ok(Math.abs(p-before[id])<=3 && p>=1 && p<=100); });
  }
  assert.equal(s.number,31); assert.equal(s.history.length,30);
  assert.ok(all.some(id=>s.teams[id].power!==s.teams[id].base));
  assert.ok(all.every(id=>Math.abs(s.teams[id].power-s.teams[id].base)<=20));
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
