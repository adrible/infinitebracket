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
// Como os dois times chegam: { last: [últimos resultados do mandante, do visitante], pair: o que já houve entre eles }.
// É lido antes de a rodada ser jogada, para nada do que vem depois escapar.
function liveBefore(t,list){
  return new Map(list.map(m=>{ const pair=[m.home,m.away], flip=m.legs?.length===1; if(flip) pair.reverse(); return [m.id,{last:pair.map(x=>teamGames(t,x.id).filter(g=>!g.sum).slice(-LAST_GAMES).map(g=>g.result)),pair:headToHead(pair[0].name,pair[1].name)}]; }));
}
// Fotografa os torneios antes da rodada. Chamada depois de jogar, a função que ela devolve lista o que foi jogado:
// uma parte por divisão, copa ou grupo, com os jogos e, se houver tabela, as linhas de antes: { t, name, group, games, rows, start, fresh }
// only: os jogos que vão ser jogados agora, quando não é a rodada inteira.
function watchRound(tournaments,names,only=null){
  const state=m=>`${m.played}:${m.legs?.length||0}`, copy=list=>list.map(x=>({...x}));
  const before=tournaments.map(t=>t.status==="finished" ? null : {boosts:matchBoosts(t),past:liveBefore(t,currentRoundMatches(t).filter(m=>!only || only.has(m))),fined:t.penalties?.length||0,matches:currentRoundMatches(t).map(m=>({m,state:state(m)})),
    league:t.currentStage==="league" ? copy(t.league.table?.length?t.league.table:t.league.teams) : null, groups:t.currentStage==="groups" ? t.groups.map(g=>({g,rows:copy(g.table?.length?g.table:g.teams)})) : null});
  return ()=>{
    const comps=[], add=(t,name,matches,rows,{boosts,past,fined},group=null)=>{
      if(!matches.length) return;
      const c={t,name,group,rows,fines:(t.penalties||[]).slice(fined),done:false,games:matches.map(m=>{ const g=liveGame(m,comps.length); g.odds=liveOdds(t,m,g,boosts); g.past=past.get(m.id); return g; })};
      // Na estreia não há posição anterior: as setas contam a partir da tabela com tudo em 0 a 0.
      c.fresh=!!rows && rows.every(x=>!(x.w+x.d+x.l)); c.start=rows && new Map((c.fresh?liveRows(c):rows).map((x,i)=>[x.id,i]));
      comps.push(c);
    };
    before.forEach((x,i)=>{
      if(!x) return;
      const t=tournaments[i], played=x.matches.filter(y=>state(y.m)!==y.state).map(y=>y.m);
      if(x.groups) x.groups.forEach(({g,rows})=>add(t,`Grupo ${g.name}`,played.filter(m=>g.matches.includes(m)),rows,x,g.name));
      else add(t,names[i],played,x.league,x);
    });
    return comps;
  };
}
// A tabela com os placares deste minuto. As punições decididas depois dos jogos só entram no fim.
function liveRows(c){
  const rows=c.rows.map(x=>({...x}));
  c.games.forEach(g=>applyStats(rows,{home:g.home,away:g.away,homeGoals:g.now[0],awayGoals:g.now[1]}));
  rows.forEach(x=>{ x.gd=x.gf-x.ga; });
  if(c.done) c.fines.forEach(p=>{ const x=rows.find(r=>r.id===p.id); if(x) x.pts-=p.points; });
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

// ---------- Os lances ----------
// Cada jogo ganha finalizações, escanteios, posse e um jeito para cada gol, sempre do time e nunca de um jogador.
// Tudo é inventado em volta do placar salvo, sai do número do jogo e também não é gravado.
const LIVE_GOALS=[[.40,"em jogada trabalhada"],[.56,"em contra-ataque"],[.71,"de cabeça, depois do escanteio"],[.82,"em chute de fora da área"],[.90,"no rebote"],[.95,"de pênalti"],[1,"em cobrança de falta"]];
const LIVE_CHANCES={
  saved:["Boa defesa: {x} quase marca","{x} chuta, e a defesa segura","{x} cabeceia, e a bola é defendida","{x} arrisca de longe, defendido","{x} sai na cara do gol, e a defesa salva","{x} bate falta no canto, defendida"],
  wide:["{x} chuta para fora","{x} manda por cima","{x} cabeceia para fora no escanteio","{x} cobra falta para fora, por pouco","{x} finaliza, e a zaga desvia","{x} chuta de longe, sem perigo","{x} erra o alvo no contra-ataque","{x} chega bem, mas chuta em cima da marcação"],
  post:["Na trave! {x} quase marca","{x} acerta o travessão"],
  off:["Gol anulado: {x} estava em impedimento","O árbitro de vídeo anula o gol de {x}"],
  pen:["Pênalti para {x}, e a cobrança é defendida","{x} perde um pênalti"]
};
const LIVE_BIG=new Set(["post","off","pen"]); // os que param o relógio um instante
// { events: [{ kind, side, part, min, at, text }], possession: [até cada minuto, por parte] }. side: 0 é o mandante.
function liveStory(g){
  if(g.story) return g.story;
  const luck=liveLuck(`lances:${g.id}:${g.leg}`), said=new Set(), parts=g.et?3:2, events=[];
  const gap=clamp(((g.home.power||70)-(g.away.power||70))/10,-3,3)*.14+.08, spot=part=>{ const p=LIVE_PARTS[part], min=1+Math.floor(luck()*(p.cap-p.base+(part<2?1:0))); return {part,min,at:liveAt(part,min)}; };
  // Uma frase só se repete quando as outras do mesmo tipo já saíram.
  const pick=list=>{ if(list.every(x=>said.has(x))) list.forEach(x=>said.delete(x)); const left=list.filter(x=>!said.has(x)), text=left[Math.floor(luck()*left.length)]; said.add(text); return text; };
  const taken=new Set(g.list.map(x=>x.at));
  const add=(kind,side,part)=>{ let when=spot(part); for(let i=0;i<20 && taken.has(when.at);i++) when=spot(part); if(kind!=="corner") taken.add(when.at); events.push({kind,side,...when,text:kind==="corner"?"":pick(LIVE_CHANCES[kind]).replace("{x}",g[side?"away":"home"].name)}); };
  g.list.forEach(goal=>{ const how=()=>{ const r=luck(); return LIVE_GOALS.find(x=>r<x[0])[1]; }; let text=how(); for(let i=0;i<3 && said.has(text);i++) text=how(); said.add(text); events.push({kind:"goal",...goal,text}); });
  for(let part=0;part<parts;part++) [0,1].forEach(side=>{
    const force=Math.exp(side?-gap:gap)*(part===2?.33:1), many=mean=>Math.max(0,Math.round(mean*force*(.6+luck()*.8)));
    for(let n=many(4.6);n>0;n--){ const r=luck(); add(r<.34?"saved":r<.97?"wide":"post",side,part); }
    for(let n=many(2.4);n>0;n--) add("corner",side,part);
    if(luck()<.055) add("off",side,part);
    if(luck()<.018) add("pen",side,part);
  });
  events.sort((a,b)=>a.at-b.at);
  // A posse vai e volta em ondas em torno da diferença de força.
  const base=.5+gap*.3+(luck()-.5)*.14, wave=luck()*6, possession=[]; let total=0, count=0;
  for(let part=0;part<parts;part++){ const p=LIVE_PARTS[part], row=[]; for(let min=0;min<=p.cap-p.base+p.add;min++){ total+=clamp(base+Math.sin((p.base+min)/9+wave)*.13,.15,.85); row.push(total/++count); } possession.push(row); }
  return g.story={events,possession};
}
// Os números do jogo até um momento: [mandante, visitante] em cada linha.
function liveNumbers(g,at){
  const {events,possession}=liveStory(g), until=events.filter(e=>e.at<=at), count=(...kinds)=>[0,1].map(side=>until.filter(e=>e.side===side && kinds.includes(e.kind)).length);
  const part=Math.min(Math.floor(at/1000),possession.length-1), row=possession[part], ball=Math.round((row[Math.min(at-part*1000,row.length-1)])*100);
  return {possession:[ball,100-ball],shots:count("goal","saved","wide","post","pen"),target:count("goal","saved","pen"),corners:count("corner")};
}

// ---------- A chance de cada um ----------
// Sai dos mesmos gols esperados que o motor usou, do placar e do tempo que falta. Nada do que ainda vai acontecer entra na conta.
// Quanto dos gols de um jogo ainda está por vir em cada minuto: 45% saem no primeiro tempo, como em liveGame.
function goalsLeft(part,min){
  const p=LIVE_PARTS[part], long=p.cap-p.base, left=n=>Math.max(0,n-min)/n, here=(left(long)+left(long+p.add))/2;
  return part===0 ? .45*here+.55 : part===1 ? .55*here : here;
}
// O que a conta precisa saber do jogo, com a fase de cada time antes da rodada.
function liveOdds(t,m,g,form){
  const cfg=t.cfg, neutral=!m.allowDraw && !g.leg && isFinalStage(m.stage), x=expectedGoals(g.home,g.away,cfg,{neutral,form});
  return {means:[x.home,x.away],luck:upsetLevel(cfg).luck+scoreLevel(cfg).luck,decides:!m.allowDraw && g.leg!==1,et:!!cfg.extraTime,away:!!cfg.awayGoals,pens:clamp(.5+((g.home.power||70)-(g.away.power||70))/220,.05,.95)};
}
const poissonOdds=mean=>{ const out=[Math.exp(-mean)]; for(let k=1;k<=MAX_GOALS;k++) out.push(out[k-1]*mean/k); return out; };
// [ganha por saldo > 0, saldo 0, perde], com os gols que faltam e a diferença de agora. level: quem leva o empate, pelos gols a mais do visitante.
function gapOdds(means,luck,gap,level=()=>1){
  const out=[0,0,0], days=luck ? [[-1.732,1/6],[0,2/3],[1.732,1/6]] : [[0,1]];
  const sides=means.map(m=>days.map(([z,w])=>poissonOdds(m*Math.exp(z*luck)).map(p=>p*w)).reduce((a,b)=>a.map((p,i)=>p+b[i])));
  sides[0].forEach((p,i)=>sides[1].forEach((q,j)=>{ const d=gap+i-j; out[d>0?0:d?2:level(j)]+=p*q; }));
  const all=out[0]+out[1]+out[2]; return out.map(p=>p/all);
}
// Na disputa: a chance do mandante com as cobranças já batidas, três gols em cada quatro.
function kickOdds(done,first){
  const goals=[0,0], kicks=[0,0]; done.forEach(k=>{ kicks[k.side]++; if(k.ok) goals[k.side]++; });
  const go=(gap,a,b,side)=>{
    const left=[Math.max(0,5-a),Math.max(0,5-b)];
    if((gap>left[1] || -gap>left[0]) && (a<=5 && b<=5 || a===b)) return gap>0?1:0;
    if(a>=5 && b>=5 && a===b) return .5; // alternadas e empatadas
    const next=ok=>go(gap+(ok?(side?-1:1):0),a+(side?0:1),b+(side?1:0),1-side);
    return .75*next(true)+.25*next(false);
  };
  return go(goals[0]-goals[1],kicks[0],kicks[1],done.length%2?1-first:first);
}
// [mandante, empate, visitante], de 0 a 1. Quando o jogo decide a vaga, o empate é null e conta a chance de passar.
function liveChance(g,at,kick=0){
  const o=g.odds, part=Math.min(2,Math.floor(at/1000)), min=at%1000, score=[0,1].map(k=>g.list.filter(x=>x.side===k && x.at<=at).length);
  const gap=score[0]-score[1]+(g.first?g.first[0]-g.first[1]:0);
  if(kick && g.kicks.length){ const p=kickOdds(g.kicks.slice(0,kick),g.kicks[0].side); return [p,null,1-p]; }
  if(!o.decides) return gapOdds(part>1?[0,0]:o.means.map(m=>m*goalsLeft(part,min)),o.luck,gap);
  const pens=(w,d,l)=>[w+d*o.pens,null,l+d*(1-o.pens)], extra=share=>gapOdds(o.means.map(m=>m*.2*share),0,0);
  // Com a regra do gol fora, o empate na soma dos 90 minutos já pode ter dono.
  const away=j=>!o.away || !g.first ? 1 : g.first[0]>score[1]+j ? 0 : g.first[0]<score[1]+j ? 2 : 1;
  if(part>1) return g.et ? pens(...gapOdds(o.means.map(m=>m*.2*goalsLeft(2,min)),0,gap)) : gapOdds([0,0],0,gap,away);
  const [w,d,l]=gapOdds(o.means.map(m=>m*goalsLeft(part,min)),o.luck,gap,away); if(!o.et) return pens(w,d,l);
  const x=extra(1); return pens(w+d*x[0],d*x[1],l+d*x[2]);
}

// ---------- O resumo da rodada ----------
// O que mais chamou a atenção: [{ kind, label, g, text }] ou, para quem mudou de lugar, { kind, label, team, comp, from, to }. Só entra o que aconteceu. Punição: { kind, label, team, comp, points, why }.
function liveRecap(comps){
  const games=comps.flatMap(c=>c.games), out=[], top=(list,value)=>list.length ? list.reduce((a,b)=>value(b)>value(a)?b:a) : null;
  const seen=games.map(g=>{
    // Em jogo que decide a vaga, conta a soma com a ida e quem passou. Nos outros, só este jogo.
    const sum=g.odds.decides && g.first ? g.first : [0,0], score=[...sum], won=g.odds.decides ? (g.winner===g.home.name?0:1) : g.goals[0]===g.goals[1] ? -1 : g.goals[0]>g.goals[1] ? 0 : 1;
    const x={g,won,odds:won<0?1:liveChance(g,0)[won?2:0],behind:0,at:null,late:null,margin:Math.abs(g.goals[0]-g.goals[1])};
    const lag=()=>{ const n=won<0?0:score[1-won]-score[won]; if(n>x.behind){ x.behind=n; x.at=[...score]; } }; lag();
    g.list.forEach(goal=>{ const before=Math.sign(score[0]-score[1]); score[goal.side]++; lag(); const now=Math.sign(score[0]-score[1]); if(now!==before && goal.at>=1040) x.late={...goal,draw:!now}; });
    // O gol no fim só conta se o jogo acabou do jeito que ele deixou.
    if(x.late && x.late.draw!==(score[0]===score[1])) x.late=null;
    return x;
  });
  const upset=top(seen.filter(x=>x.odds<.3),x=>-x.odds), turn=top(seen.filter(x=>x.behind),x=>x.behind*10+x.g.goals[x.won]), rout=top(seen.filter(x=>x.margin>2),x=>x.margin*20+x.g.goals[0]+x.g.goals[1]), late=top(seen.filter(x=>x.late),x=>x.late.at);
  if(upset) out.push({kind:"upset",label:"Zebra",g:upset.g,text:`${upset.g[upset.won?"away":"home"].name} tinha ${livePercent(upset.odds)}% de chance antes do jogo`});
  if(turn) out.push({kind:"turn",label:"Virada",g:turn.g,text:`${turn.g[turn.won?"away":"home"].name} ${turn.g.first && turn.g.odds.decides?"perdia na soma por":"perdia por"} ${Math.max(...turn.at)} a ${Math.min(...turn.at)}`});
  if(rout) out.push({kind:"rout",label:"Goleada",g:rout.g,text:`${rout.margin} gols de diferença`});
  if(late) out.push({kind:"late",label:"No fim",g:late.g,text:`O ${late.late.draw?"empate":"gol que decidiu"} saiu aos ${liveLabel(late.late.part,late.late.min)}'`});
  const pens=top(seen.filter(x=>x.g.pens),x=>x.g.pens[0]+x.g.pens[1]);
  if(pens) out.push({kind:"pens",label:"Nos pênaltis",g:pens.g,text:`${pens.g.winner} vence por ${Math.max(...pens.g.pens)} a ${Math.min(...pens.g.pens)}`});
  if(!out.length){ const most=top(games,g=>g.goals[0]+g.goals[1]); if(games.length>1 && most.goals[0]+most.goals[1]>2) out.push({kind:"goals",label:"Mais gols",g:most,text:`${most.goals[0]+most.goals[1]} gols`}); }
  comps.forEach(c=>c.fines.forEach(p=>out.push({kind:"fine",label:"Punição",team:c.t.teams.find(x=>x.id===p.id),comp:c,points:p.points,why:p.kind})));
  const moves=comps.filter(c=>c.rows && !c.fresh).flatMap(c=>liveRows(c).map((x,i)=>({team:x,comp:c,from:c.start.get(x.id)+1,to:i+1})));
  const up=top(moves.filter(x=>x.from-x.to>1),x=>x.from-x.to), down=top(moves.filter(x=>x.to-x.from>1),x=>x.to-x.from);
  if(up) out.push({kind:"up",label:"Mais subiu",...up});
  if(down) out.push({kind:"down",label:"Mais caiu",...down});
  return out;
}
// Enquanto o jogo corre, ninguém tem 0% nem 100%.
const livePercent=p=>p<=0?0:p>=1?100:clamp(Math.round(p*100),1,99);
