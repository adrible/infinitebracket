// Testa a simulação sem navegador: node --test
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");

const code=["dados.js","simulacao.js"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n");
function brocket(stored={}){
  const store=new Map(Object.entries(stored));
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
  const names=["groupCountFor","splitIntoGroups","orderForGroups","setupGroups","setupKnockout","setupLeague","playAll","playMatches","currentRoundMatches","allTournamentMatches","applyManualResult","resolveCompetitionTemplate","COMPETITION_TEMPLATES","readBackup","backupText","saveEdition","save"];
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
