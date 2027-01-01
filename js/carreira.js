// Carreira com o time da pessoa em uma liga com temporadas: meta escolhida, confiança da diretoria, demissão e convites. Sem tela aqui.
//
//   s.career   {since, trust, id, goal, years}; só existe com a carreira ligada
//     since    primeira temporada da carreira
//     trust    confiança da diretoria, de 0 a 100, no começo do ano
//     id       o clube, o mesmo de s.myTeam; não existe enquanto a pessoa está sem clube
//     goal     a meta deste ano: {kind, limit, division}, como em seasonGoal
//     from     o clube que demitiu a pessoa; só existe enquanto ela está sem clube
//     years    [{number, id, goal, place, met, won, move, was, trust, cash, fired}], um por ano encerrado
//   s.careers  carreiras encerradas, da mais antiga para a mais nova, só com since e years
// Os convites não são salvos: saem da liga, do ano e do clube anterior.

const FIRST_TRUST=50, HAPPY_TRUST=70, LOW_TRUST=20;
// Confiança por meta: [cumpriu, não cumpriu]. A meta mais difícil vale mais e custa menos se falhar.
const GOAL_TRUST={safe:[8,-27],half:[11,-15],playoff:[12,-14],berth:[16,-11],up:[20,-9],title:[24,-9]};
const SURPRISE_TRUST=10, FALL_TRUST=-15; // taça ou acesso sem ser a meta; cair de divisão
const SPONSOR_SHARE=.05;                 // o que os patrocinadores põem ou tiram, em partes do orçamento
const OFFER_GAPS=[3,7,12];               // quanto os clubes dos convites são mais fracos que o anterior

// As metas possíveis na divisão do time, da mais fácil para a mais difícil, e a posição da que a diretoria pede.
function goalLadder(s,id){
  const own=boardGoal(s,id), i=own.division, d=s.divisions[i], n=d.ids.length, down=s.divisions[i+1]?.up||0, spots=i?0:s.cups.find(c=>c.kind==="continental")?.spots||0;
  const list=[];
  if(down) list.push(["safe",n-down]);
  if(!d.qualifiers || d.qualifiers<n/2-1) list.push(["half",Math.ceil(n/2)]);
  if(d.qualifiers) list.push(["playoff",d.qualifiers]);
  else if(spots && spots<n) list.push(["berth",spots]);
  if(i && d.up) list.push(["up",d.qualifiers||d.up]); else list.push(["title",d.qualifiers||1]);
  const top=k=>k==="up"||k==="title", goals=list.filter(([k,limit],j)=>top(k) || k===own.kind || !list.some((x,q)=>q!==j && x[0]!==k && x[1]===limit && !top(x[0])))
    .sort((a,b)=>top(a[0])-top(b[0]) || b[1]-a[1]).map(([kind,limit])=>({kind,limit,division:i}));
  let at=goals.findIndex(g=>g.kind===own.kind);
  if(at<0){ goals.unshift({kind:own.kind,limit:own.limit,division:i}); at=0; }
  return {goals,at};
}
// As metas oferecidas neste ano: [{ level, goal }], com level "safe", "board" ou "bold".
function goalChoices(s,id){
  const {goals,at}=goalLadder(s,id);
  return [["safe",at-1],["board",at],["bold",at+1]].filter(([,k])=>goals[k]).map(([level,k])=>({level,goal:goals[k]}));
}
const boardChoice=(s,id)=>goalChoices(s,id).find(x=>x.level==="board").goal;
function careerClub(s){ return s.teams[s.career?.id] || null; }
function canPlanCareer(s){ return !!careerClub(s) && !seasonStarted(s); }
// A carreira começa neste ano, com a meta da diretoria. Com a temporada encerrada não há mais o que jogar.
function startCareer(s){
  if(s.career || !s.teams[s.myTeam] || seasonFinished(s)) return false;
  s.career={since:s.number,trust:FIRST_TRUST,id:s.myTeam,goal:boardChoice(s,s.myTeam),years:[]};
  return true;
}
function endCareer(s){
  const c=s.career; if(!c) return;
  if(c.years.length) (s.careers||=[]).push({since:c.since,years:c.years});
  delete s.career; careerMoney(s);
}
function chooseGoal(s,kind){
  const x=canPlanCareer(s) && goalChoices(s,s.career.id).find(x=>x.goal.kind===kind);
  if(x) s.career.goal=x.goal;
  return !!x;
}
// O que este ano faz com a confiança, com os resultados de agora: { met, won, move, was, trust, fired, parts: [[motivo, pontos]] }.
// won é a posição da divisão ou copa em que o time foi campeão, na lista de competições da liga.
function careerYear(s,moves=seasonOutcome(s).moves){
  const c=s.career, id=c.id, g=c.goal, t=s.tournaments[g.division], name=s.teams[id].name, place=leaguePlace(t,id)+1, met=goalState(s,id)==="met";
  const won=s.tournaments.map((x,i)=>x.champion===name?i:-1).filter(i=>i>=0), step=moves.find(m=>m.id===id), move=step ? step.to<step.from?"up":"down" : "";
  const near=!met && ["up","title"].includes(g.kind) && !!t.cfg.leagueQualifiers && place<=g.limit; // chegou ao mata-mata: a confiança não cai
  const parts=[[near?"Parou no mata-mata":"Pela meta",met?GOAL_TRUST[g.kind][0]:near?0:GOAL_TRUST[g.kind][1]]];
  const cup=won.some(i=>!(g.kind==="title" && i===g.division)), rise=move==="up" && g.kind!=="up";
  if(cup || rise) parts.push([cup?"Taça além da meta":"Acesso além da meta",SURPRISE_TRUST]);
  if(move==="down") parts.push(["Queda de divisão",FALL_TRUST]);
  const trust=clamp(c.trust+parts.reduce((n,x)=>n+x[1],0),0,100);
  return {met,won,move,place,was:c.trust,trust,fired:trust===0,parts};
}
// Fecha o ano. Vem antes de os times trocarem de divisão.
function closeCareer(s,moves){
  const c=s.career; if(!careerClub(s)) return;
  const {parts,...y}=careerYear(s,moves), cash=s.money && moneyBooks(s).get(c.id).end;
  c.years.push({number:s.number,id:c.id,goal:c.goal,...y,...(s.money?{cash}:{})});
  c.trust=y.trust;
  if(y.fired){ c.from=c.id; delete c.id; delete c.goal; delete s.myTeam; }
}
// Abre o ano novo com a meta da diretoria; a pessoa pode trocar até o primeiro jogo.
function openCareerYear(s){
  if(!s.career) return;
  if(careerClub(s)) s.career.goal=boardChoice(s,s.career.id);
  careerMoney(s);
}
// Patrocinadores animados põem dinheiro, e com a diretoria no limite eles tiram.
function careerMoney(s){
  if(!s.money) return;
  Object.values(s.money.clubs).forEach(c=>{ delete c.extra; });
  const club=s.money.clubs[s.career?.id]; if(!club || !s.career.years.length) return;
  const sign=s.career.trust>=HAPPY_TRUST ? 1 : s.career.trust<LOW_TRUST ? -1 : 0;
  if(sign) club.extra=sign*Math.round(club.budget*SPONSOR_SHARE);
}
// Os 3 clubes que convidam quem foi demitido, do mais forte para o mais fraco.
function careerOffers(s){
  const old=s.teams[s.career?.from]; if(!old) return [];
  const used=new Set([old.id]);
  return OFFER_GAPS.map(gap=>{
    const far=t=>Math.abs(old.power-gap-t.power)+(crestHash(`convite:${s.id}:${s.number}:${t.id}`)%1000)/400;
    const pick=Object.values(s.teams).filter(t=>!used.has(t.id)).sort((a,b)=>far(a)-far(b))[0];
    if(pick) used.add(pick.id);
    return pick;
  }).filter(Boolean).sort((a,b)=>b.power-a.power);
}
function acceptOffer(s,id){
  const c=s.career; if(!c?.from || seasonFinished(s) || !careerOffers(s).some(t=>t.id===id)) return false;
  delete c.from; c.id=id; c.trust=FIRST_TRUST; c.goal=boardChoice(s,id); s.myTeam=id;
  // Clube novo, confiança nova: os patrocinadores esperam o primeiro ano.
  if(s.money) Object.values(s.money.clubs).forEach(x=>{ delete x.extra; });
  return true;
}
