// ---------- Rodada ao vivo: a conta ----------
// O placar sai do motor e é salvo antes de o relógio andar. Aqui a rodada só é contada de novo, minuto a minuto.
// Os minutos saem do número do jogo: não são gravados e, para o mesmo jogo, são sempre os mesmos.
// Cada parte do jogo: minuto em que começa, minuto em que acaba e quantos de acréscimo.
const LIVE_PARTS=[{base:0,cap:45,add:2},{base:45,cap:90,add:4},{base:90,cap:120,add:1}];
function liveLuck(key){ let n=crestHash(key); return ()=>{ n=(n+0x6D2B79F5)|0; let x=Math.imul(n^n>>>15,1|n); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; }; }
const liveLabel=(part,min)=>{ const {base,cap}=LIVE_PARTS[part], now=base+min; return now>cap ? `${cap}+${now-cap}` : `${now}`; };
const liveAt=(part,min)=>part*1000+min;
// O que foi jogado agora: em ida e volta, só o jogo desta rodada, com o mando dele.
function liveGame(m,part=0){
  const leg=m.legs?.at(-1), g=leg||m, second=m.legs?.length===2, first=second?m.legs[0]:null, et=m.played&&(m.meta||"").includes("A.P.");
  const flip=g.home.id!==m.home.id, pens=m.played&&m.pens ? flip ? [m.pens.b,m.pens.a] : [m.pens.a,m.pens.b] : null;
  const x={id:m.id,comp:part,home:g.home,away:g.away,goals:[g.homeGoals,g.awayGoals],et,pens,first:first?[first.awayGoals,first.homeGoals]:null,stage:m.stage,leg:m.legs?.length||0,winner:m.winner?.name,now:[0,0],list:[],kicks:[]};
  const luck=liveLuck(`ao vivo:${m.id}:${x.leg}`), total=k=>x.goals[k]+(first?x.first[k]:0), gap=et?Math.abs(total(0)-total(1)):0, ahead=total(0)>total(1)?0:1;
  [0,1].forEach(k=>{ for(let n=0;n<x.goals[k];n++){
    // Com prorrogação, os 90 minutos acabaram empatados: a diferença só pode ter saído depois.
    const part=k===ahead&&n<gap ? 2 : luck()<.45 ? 0 : 1, p=LIVE_PARTS[part], min=1+Math.floor(luck()*(p.cap-p.base+(luck()<.5?p.add:0)));
    x.list.push({side:k,part,min,at:liveAt(part,min)});
  } });
  x.list.sort((a,b)=>a.at-b.at);
  if(pens) x.kicks=liveKicks(pens,luck);
  return x;
}
// Uma sequência de cobranças que termina no placar salvo.
function liveKicks([a,b],luck){
  for(let n=0;n<20000;n++){
    const first=n<10000?0:1; // alguns placares só existem se o outro time começou batendo
    const goals=[0,0], kicks=[0,0], out=[], left=i=>Math.max(0,5-kicks[i]);
    for(let i=first;!((goals[0]>goals[1]+left(1)||goals[1]>goals[0]+left(0))&&(kicks[0]<=5&&kicks[1]<=5||kicks[0]===kicks[1]));i=1-i){ kicks[i]++; const ok=luck()<.75; if(ok) goals[i]++; out.push({side:i,ok}); }
    if(goals[0]===a&&goals[1]===b) return out;
  }
  return [];
}
// Fotografa os torneios antes da rodada. Chamada depois de jogar, a função que ela devolve lista o que foi jogado:
// uma parte por divisão, copa ou grupo, com os jogos e, se houver tabela, as linhas de antes: { t, name, group, games, rows, start, fresh }
function watchRound(tournaments,names){
  const state=m=>`${m.played}:${m.legs?.length||0}`, copy=list=>list.map(x=>({...x}));
  const before=tournaments.map(t=>t.status==="finished" ? null : {matches:currentRoundMatches(t).map(m=>({m,state:state(m)})),
    league:t.currentStage==="league" ? copy(t.league.table?.length?t.league.table:t.league.teams) : null, groups:t.currentStage==="groups" ? t.groups.map(g=>({g,rows:copy(g.table?.length?g.table:g.teams)})) : null});
  return ()=>{
    const comps=[], add=(t,name,matches,rows,group=null)=>{
      if(!matches.length) return;
      const c={t,name,group,rows,games:matches.map(m=>liveGame(m,comps.length))};
      // Na estreia não há posição anterior: as setas contam a partir da tabela com tudo em 0 a 0.
      c.fresh=!!rows && rows.every(x=>!(x.w+x.d+x.l)); c.start=rows && new Map((c.fresh?liveRows(c):rows).map((x,i)=>[x.id,i]));
      comps.push(c);
    };
    before.forEach((x,i)=>{
      if(!x) return;
      const t=tournaments[i], played=x.matches.filter(y=>state(y.m)!==y.state).map(y=>y.m);
      if(x.groups) x.groups.forEach(({g,rows})=>add(t,`Grupo ${g.name}`,played.filter(m=>g.matches.includes(m)),rows,g.name));
      else add(t,names[i],played,x.league);
    });
    return comps;
  };
}
// A tabela com os placares deste minuto.
function liveRows(c){
  const rows=c.rows.map(x=>({...x}));
  c.games.forEach(g=>applyStats(rows,{home:g.home,away:g.away,homeGoals:g.now[0],awayGoals:g.now[1]}));
  rows.forEach(x=>{ x.gd=x.gf-x.ga; });
  return rows.sort((a,b)=>compareRows(a,b,c.t.cfg));
}
// A cor de cada linha, pela tabela deste minuto. Nada conta o que só se sabe no fim: campeão e acesso garantido esperam o apito.
function liveTags(comps,c,rows,over){
  const t=c.t;
  if(c.group!==null){
    const now=new Map(comps.filter(x=>x.t===t).map(x=>[x.group,x===c?rows:liveRows(x)])), info=groupClassificationInfo({cfg:t.cfg,groups:t.groups.map(g=>({name:g.name,teams:g.teams,table:now.get(g.name)||g.table}))});
    return rows.map(x=>info.directIds.has(x.id)||info.extraIds.has(x.id) ? "qualified" : info.relegatedIds.has(x.id) ? "relegated" : "");
  }
  const view=over ? t : {cfg:t.cfg,teams:t.teams,status:"running",currentStage:"league",knockout:[],league:{...t.league,table:rows}};
  return rows.map((x,i)=>leagueRowTag(view,x,i));
}
