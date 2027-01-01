// Carreira com o time da pessoa em uma liga com temporadas: meta, dinheiro, plano de 5 anos, confiança da diretoria, demissão, convites e conquistas. Sem tela aqui.
//
//   s.career   {since, trust, id, goal, years}; só existe com a carreira ligada
//     since    primeira temporada da carreira
//     trust    confiança da diretoria, de 0 a 100, no começo do ano
//     id       o clube, o mesmo de s.myTeam; não existe enquanto a pessoa está sem clube
//     goal     a meta deste ano: {kind, limit, division}, como em seasonGoal
//     from     o clube que demitiu a pessoa; só existe enquanto ela está sem clube
//     plan     o plano de 5 anos: {kind, from, until}, com kind em PLAN_KINDS; só existe com um plano em andamento
//     years    [{number, id, goal, place, met, won, move, was, trust, cash, fired, marks}], um por ano encerrado;
//              marks são os feitos do ano que não dá para tirar do resto: "rout", "unbeaten", "derby", "zebra", "last", "plan", "stadium"
//   s.careers  carreiras encerradas, da mais antiga para a mais nova, só com since e years
// As escolhas do dinheiro ficam no clube, em s.money.clubs[id], e continuam dele se a pessoa sair:
//     choice   o que o clube faz neste ano: "save", "shop" ou "stadium"; sem ela, é um ano normal
//     shops, stadiums  lojas abertas e ampliações prontas
//     paying   quantos anos faltam pagar da ampliação, sem contar o ano em que ela foi escolhida
//     bonus    o prêmio do plano de 5 anos, pago no ano seguinte
// Os convites e as conquistas não são salvos: os convites saem da liga, do ano e do clube anterior, e as conquistas, dos anos.

const FIRST_TRUST=50, HAPPY_TRUST=70, LOW_TRUST=20;
// Confiança por meta: [cumpriu, não cumpriu]. A meta mais difícil vale mais e custa menos se falhar.
const GOAL_TRUST={safe:[8,-27],half:[11,-15],playoff:[12,-14],berth:[16,-11],up:[20,-9],title:[24,-9]};
const SURPRISE_TRUST=10, FALL_TRUST=-15; // taça ou acesso sem ser a meta; cair de divisão
const SPONSOR_SHARE=.05;                 // o que os patrocinadores põem ou tiram, em partes do orçamento
const SAVE_SHARE=.08, SAVE_TRUST=-4, BUILD_COST=.1, BUILD_LIMIT=3, STADIUM_YEARS=3, SHOP_INCOME=.02, STADIUM_INCOME=.05; // em partes do orçamento
const PLAN_YEARS=5, PLAN_TRUST=15, PLAN_MISS=-10, PLAN_BONUS=.15;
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
  if(s.money?.clubs[id].choice==="save") parts.push(["Gastos segurados",SAVE_TRUST]);
  const plan=planResult(s,won,step);
  if(plan) parts.push(plan==="ok" ? ["Plano de 5 anos cumprido",PLAN_TRUST] : ["Plano de 5 anos perdido",PLAN_MISS]);
  const trust=clamp(c.trust+parts.reduce((n,x)=>n+x[1],0),0,100);
  return {met,won,move,place,was:c.trust,trust,fired:trust===0,parts,plan};
}
// O plano de 5 anos com os resultados de agora: "ok", "missed" ou "" enquanto continua.
function planResult(s,won,step){
  const {plan,id}=s.career; if(!plan) return "";
  const last=s.number>=plan.until;
  if(plan.kind==="clean"){ const hit=clubPunished(s,id,step); return hit ? "missed" : last ? "ok" : ""; }
  const ok=plan.kind==="top" ? step?.to===0 : plan.kind==="crown" ? won.includes(0) : won.length>0;
  return ok ? "ok" : last ? "missed" : "";
}
// O clube perdeu pontos neste ano ou fecha com transfer ban. Quem cai renegocia e não é punido.
function clubPunished(s,id,step){
  if(leagueTournaments(s).some(t=>t.penalties?.some(p=>p.id===id))) return true;
  return !!s.money && !(step && step.to>step.from) && !!debtPenalty(s.money.clubs[id],moneyBooks(s).get(id).end).ban;
}
// Os feitos do ano que só os jogos contam.
function careerMarks(s,y){
  const id=s.career.id, i=s.career.goal.division, d=s.divisions[i], games=s.tournaments.map(t=>teamGames(t,id).filter(g=>!g.sum)), all=games.flat(), derbies=all.filter(g=>isDerby(s.teams[id],g.rival));
  let run=0, best=0; games[i].forEach(g=>{ run=g.result==="l" ? 0 : run+1; best=Math.max(best,run); });
  const rank=[...d.ids].sort((a,b)=>s.teams[b].power-s.teams[a].power).indexOf(id)+1, club=s.money?.clubs[id];
  return [all.some(g=>g.own-g.other>=5)&&"rout",best>=10&&"unbeaten",derbies.length>1&&derbies.every(g=>g.result==="w")&&"derby",y.won.includes(i)&&rank>d.ids.length/2&&"zebra",
    i>0&&i===s.divisions.length-1&&"last",y.plan==="ok"&&"plan",club?.paying===1&&"stadium"].filter(Boolean);
}
// Este ano como ele entra na lista de anos.
function careerRecord(s,moves=seasonOutcome(s).moves){
  const {parts,plan,...y}=careerYear(s,moves), c=s.career, marks=careerMarks(s,{...y,plan});
  return {number:s.number,id:c.id,goal:c.goal,...y,...(s.money?{cash:moneyBooks(s).get(c.id).end}:{}),...(marks.length?{marks}:{})};
}
// Fecha o ano. Vem antes de os times trocarem de divisão.
function closeCareer(s,moves){
  const c=s.career; if(!careerClub(s)) return;
  const {plan}=careerYear(s,moves), y=careerRecord(s,moves);
  c.years.push(y); c.trust=y.trust;
  if(plan) delete c.plan;
  if(y.fired){ delete c.plan; c.from=c.id; delete c.id; delete c.goal; delete s.myTeam; }
}
// Abre o ano novo com a meta da diretoria; a pessoa pode trocar até o primeiro jogo.
function openCareerYear(s){
  if(!s.career) return;
  if(careerClub(s)) s.career.goal=boardChoice(s,s.career.id);
  careerMoney(s);
  const club=s.money?.clubs[s.career.id];
  if(club && s.career.years.at(-1)?.marks?.includes("plan")) club.bonus=Math.round(club.budget*PLAN_BONUS);
}
// ---------- Dinheiro do clube ----------
// O que dá para fazer neste ano com o dinheiro: [{ kind, cost, income }]; kind vazio é o ano normal, e cost negativo é dinheiro que sobra.
function moneyChoices(s){
  const c=s.money?.clubs[s.career?.id]; if(!c) return [];
  const part=x=>Math.round(c.budget*x);
  return [{kind:""},{kind:"save",cost:-part(SAVE_SHARE)},(c.shops||0)<BUILD_LIMIT && {kind:"shop",cost:part(BUILD_COST),income:part(SHOP_INCOME)},
    !c.paying && (c.stadiums||0)<BUILD_LIMIT && {kind:"stadium",cost:part(BUILD_COST),income:part(STADIUM_INCOME)}].filter(Boolean);
}
function chooseMoney(s,kind){
  if(!canPlanCareer(s) || !moneyChoices(s).some(x=>x.kind===kind)) return false;
  const c=s.money.clubs[s.career.id];
  if(kind) c.choice=kind; else delete c.choice;
  return true;
}
// O que entra e sai além do orçamento neste ano: [{ name, value }].
function clubExtras(c){
  const part=x=>Math.round(c.budget*x), list=[];
  const add=(name,value)=>{ if(value) list.push({name,value}); };
  add(c.extra>0?"Patrocinador animado":"Patrocinador saiu",c.extra||0);
  add("Prêmio do plano",c.bonus||0);
  add(c.shops>1?"Lojas":"Loja",part(SHOP_INCOME)*(c.shops||0));
  add("Estádio maior",part(STADIUM_INCOME)*(c.stadiums||0));
  if(c.choice==="save") add("Gastos segurados",part(SAVE_SHARE));
  if(c.choice==="shop") add("Abrir a loja",-part(BUILD_COST));
  if(c.choice==="stadium" || c.paying) add("Obra do estádio",-part(BUILD_COST));
  return list;
}
// Na virada: a loja abre, e a ampliação fica pronta depois do último pagamento.
function closeBuilds(c){
  if(c.choice==="shop") c.shops=(c.shops||0)+1;
  if(c.paying){ c.paying--; if(!c.paying){ delete c.paying; c.stadiums=(c.stadiums||0)+1; } }
  if(c.choice==="stadium") c.paying=STADIUM_YEARS-1;
  delete c.choice; delete c.bonus;
}
// ---------- Plano de 5 anos ----------
// Quem começa o ano punido não pode prometer 5 anos sem punição.
function planChoices(s){ const g=s.career?.goal; return g ? [g.division?"top":"crown","cup",...(s.money && !s.money.clubs[s.career.id].ban?["clean"]:[])] : []; }
function canPickPlan(s){ return canPlanCareer(s) && (!s.career.plan || s.career.plan.from===s.number); }
// Tocar no plano já escolhido tira a escolha.
function choosePlan(s,kind){
  if(!canPickPlan(s) || !planChoices(s).includes(kind)) return false;
  if(s.career.plan?.kind===kind) delete s.career.plan; else s.career.plan={kind,from:s.number,until:s.number+PLAN_YEARS-1};
  return true;
}
// ---------- Conquistas ----------
// Cada uma olha os anos até aquele, o último da lista: y é ele, p é o anterior no mesmo clube.
const FEATS=[
  ["cup","Primeira taça","Ganhar qualquer competição",({y})=>y.won.length],
  ["crown","No topo","Ser campeão da primeira divisão",({y})=>y.won.includes(0)],
  ["double","Dobradinha","Ganhar duas taças no mesmo ano",({y})=>y.won.length>1],
  ["repeat","Bicampeão","Ganhar a mesma taça em dois anos seguidos",({y,p})=>p?.won.some(i=>y.won.includes(i))],
  ["five","Sala cheia","Somar cinco taças na carreira",({list})=>list.reduce((n,x)=>n+x.won.length,0)>=5],
  ["up","Acesso","Subir de divisão",({y})=>y.move==="up"],
  ["rocket","Foguete","Subir em dois anos seguidos",({y,p})=>y.move==="up" && p?.move==="up"],
  ["bounce","Ida e volta","Cair e subir no ano seguinte",({y,p})=>y.move==="up" && p?.move==="down"],
  ["climb","Da última à primeira","Sair da última divisão e ganhar a primeira",({y,list})=>y.won.includes(0) && list.some(x=>x.id===y.id && x.marks?.includes("last"))],
  ["word","Palavra cumprida","Cumprir a meta em três anos seguidos",({list})=>lastYears(list,3,x=>x.met)],
  ["plan","Visão de longe","Cumprir um plano de 5 anos",({y})=>y.marks?.includes("plan")],
  ["ten","Dez anos de casa","Completar dez anos de carreira",({list})=>list.length>9],
  ["first","Melhor campanha","Terminar a tabela em primeiro lugar",({y})=>y.place===1],
  ["unbeaten","Invencível","Ficar 10 jogos seguidos sem perder na divisão",({y})=>y.marks?.includes("unbeaten")],
  ["rout","Goleada","Vencer um jogo por 5 gols ou mais",({y})=>y.marks?.includes("rout")],
  ["derby","Dono do clássico","Vencer todos os clássicos do ano, dois ou mais",({y})=>y.marks?.includes("derby")],
  ["zebra","Zebra","Ganhar a divisão estando na metade mais fraca",({y})=>y.marks?.includes("zebra")],
  ["blue","Contas em dia","Fechar três anos seguidos no azul",({list})=>lastYears(list,3,x=>x.cash>=0),true],
  ["back","De volta ao azul","Fechar um ano no azul depois de fechar devendo",({y,p})=>y.cash>=0 && p?.cash<0,true],
  ["stadium","Casa maior","Terminar a ampliação do estádio",({y})=>y.marks?.includes("stadium"),true]
].map(([key,name,text,test,money])=>({key,name,text,test,money:!!money}));
const lastYears=(list,n,ok)=>list.length>=n && list.slice(-n).every((x,i,a)=>ok(x) && (!i || (x.number===a[i-1].number+1 && x.id===a[i-1].id)));
// { conquista: o ano em que ela saiu }.
function careerFeats(years){
  const out={};
  years.forEach((y,i)=>{
    const before=years[i-1], p=before?.id===y.id && before.number===y.number-1 ? before : null, list=years.slice(0,i+1);
    FEATS.forEach(f=>{ if(!(f.key in out) && f.test({y,p,list})) out[f.key]=y.number; });
  });
  return out;
}
// As conquistas que valem na liga: sem finanças, as de dinheiro só aparecem se já saíram.
function shownFeats(s,years){ const got=careerFeats(years); return FEATS.filter(f=>!f.money || s.money || f.key in got).map(f=>({...f,year:got[f.key]})); }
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
