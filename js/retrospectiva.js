// Retrospectiva: o que aconteceu em uma temporada encerrada, montado com o que a liga já guarda. Não grava nada. Sem tela aqui.

const UPSET_GAP=4; // diferença de força para uma vitória ser zebra
const ROUT_GAP=3;  // diferença de gols para um placar ser goleada
const sameGame=(a,b)=>a.home.id===b.home.id && a.away.id===b.away.id && a.stage===b.stage && a.leg===b.leg;
// { number, names, titles: [{part, name, champion, runnerUp}], moves, list: [torneios], numbers, upset, rout, most, fines, mine }
//   list     um torneio por divisão e copa; null onde a edição foi apagada
//   upset    { game, part, winner, loser, powers: [de quem venceu, de quem perdeu] }, a vitória com a maior diferença de força
//   rout     { game, part }, a maior goleada; most: { game, part }, o jogo com mais gols, só quando é outro
//   fines    as perdas de pontos do ano, com o time e a divisão
//   mine     o ano do time da pessoa: { team, part, place, champion, w, d, l, best, goal, met }; goal e met só antes da virada, porque a meta não é salva
function retrospective(s,number=s.number){
  const now=number===s.number, names=seasonParts(s,number), year=seasonChronicle(s).find(y=>y.number===number);
  if(!year) return null;
  const list=now ? s.tournaments : names.map((_,i)=>{ const x=seasonEdition(s,number,i); return x ? editionTournament(x.c,x.e) : null; });
  const who=id=>s.teams[id] || s.guests[id], numbers=yearNumbers(s,list,number);
  const powers=new Map(now ? Object.values(s.teams).map(t=>[t.id,t.power]) : s.history.find(h=>h.number===number).divisions.flatMap(d=>d.rows));
  let upset=null, most=null, goals=0;
  list.forEach((t,part)=>t && playedGames(t).forEach(game=>{
    if(game.sum) return;
    const gap=game.homeGoals-game.awayGoals, total=game.homeGoals+game.awayGoals;
    if(total>goals){ goals=total; most={game,part}; }
    if(!gap) return;
    const [winner,loser]=gap>0 ? [game.home,game.away] : [game.away,game.home], a=powers.get(winner.id), b=powers.get(loser.id);
    if(a && b && b-a>=UPSET_GAP && (!upset || b-a>upset.powers[1]-upset.powers[0])) upset={game,part,winner,loser,powers:[a,b]};
  }));
  const rout=numbers.rout && Math.abs(numbers.rout.game.homeGoals-numbers.rout.game.awayGoals)>=ROUT_GAP ? numbers.rout : null;
  if(rout && most && sameGame(rout.game,most.game)) most=null;
  return {number,names,list,numbers,upset,rout,most,moves:year.moves.filter(m=>who(m.id)),
    titles:year.titles.map((t,part)=>({part,name:t.name,champion:who(t.champion),runnerUp:who(t.runnerUp)})).filter(t=>t.champion),
    fines:list.flatMap((t,part)=>(t?.penalties||[]).map(p=>({...p,part,team:t.teams.find(x=>x.id===p.id)}))).filter(p=>p.team),
    mine:retroMine(s,number,list)};
}
function retroMine(s,number,list){
  // Na carreira, vale o clube que a pessoa tinha naquele ano.
  const club=s.career?.years.find(y=>y.number===number)?.id || s.myTeam, team=s.teams[club], part=team ? list.findIndex((t,i)=>i<s.divisions.length && t?.league?.table.some(x=>x.id===team.id)) : -1;
  if(part<0) return null;
  const t=list[part], games=list.filter(Boolean).flatMap(x=>teamGames(x,team.id)), single=games.filter(g=>!g.sum), count=r=>single.filter(g=>g.result===r).length;
  const best=single.filter(g=>g.result==="w").sort((a,b)=>(b.own-b.other)-(a.own-a.other) || b.own-a.own)[0]||null;
  return {team,part,place:t.league.table.findIndex(x=>x.id===team.id)+1,champion:t.champion===team.name,w:count("w"),d:count("d"),l:count("l"),best,
    ...(number===s.number ? {goal:seasonGoal(s,team.id),met:goalState(s,team.id)==="met"} : {})};
}
