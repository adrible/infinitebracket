// Finanças dos clubes de uma liga com temporadas. Valores em milhões. Sem tela aqui.
//
//   s.money  {sign: "€" ou "R$", clubs: {id: {size, cash, fixed, cost, budget, last}}}; só existe com as finanças ligadas
//     size    tamanho do clube, sorteado sem olhar a força: 1 é o médio
//     cash    caixa no começo do ano; negativo é dívida
//     fixed   televisão, sócios e patrocínio do ano
//     cost    gastos do ano
//     budget  o que o clube espera receber no ano; as dívidas são medidas contra ele
//     ban     transfer ban neste ano: o clube não ganha força na virada
//     points  pontos que ele perde neste ano por dívida, 3 ou 6
//     debt    a dívida que causou a punição
//     extra   o que os patrocinadores põem ou tiram neste ano pela carreira da pessoa, em js/carreira.js
//     last    prêmios do ano anterior; não existe no primeiro ano
// Os prêmios e o caixa previsto saem dos resultados: não são salvos.
// As punições já dadas ficam no torneio da divisão:
//   t.penalties  [{id, points, round, kind: "debt" ou "irregular", debt} ou {..., game, rival, won, clause}], round é a rodada em que saiu a decisão

const MONEY_BASES={"€":[400,150,60,25],"R$":[400,80,20,8]}; // um clube médio, da primeira divisão para a última
const PRIZE_TOP=.5, PRIZE_LOW=.1;       // prêmio da tabela, do campeão ao último, em partes da base da divisão
const TV_SHARE=.55, FIXED_SHARE=.7;     // a televisão na renda fixa, e a renda fixa na base
// Prêmio por fase das copas, em partes da base da primeira divisão: as fases, a final e o título. Eles se somam.
const CUP_PRIZES={national:[.01,.02,.03,.05,.07,.15],continental:[.05,.05,.06,.08,.1,.2],super:[.005,.01,.015,.02,.03,.04,.08]};
const CUPS_PLAN=.05;                    // quanto um clube da primeira divisão conta ganhar nas copas
const COST_RANGE=[.9,1.06], OVERSPEND_CHANCE=.05, OVERSPEND=1.25, FALL_COST=1.1;
const FALL_DEBT=.12, MAX_CASH=.6;
// Dívida no fim do ano, em partes do orçamento: com transfer ban, com 3 e com 6 pontos a menos.
const BAN_DEBT=.15, THREE_DEBT=.25, SIX_DEBT=.4;
const BRAZIL_PACKS=["brasileiros","brasilB","brasilC"];

const between=(a,b)=>a+Math.random()*(b-a);
function moneySign(s){
  const names=new Set(BRAZIL_PACKS.map(k=>packs[k]?.name)), list=Object.values(s.teams);
  return list.filter(t=>names.has(t.source)).length>list.length/2 ? "R$" : "€";
}
function moneyBase(s,i){ const list=MONEY_BASES[s.money.sign]; return list[Math.min(i,list.length-1)]; }
function clubDivision(s,id){ return s.divisions.findIndex(d=>d.ids.includes(id)); }
// Ligar: o dinheiro de cada clube é sorteado na hora. Desligar apaga.
function startMoney(s){
  s.money={sign:moneySign(s),clubs:{}};
  s.divisions.forEach((d,i)=>d.ids.forEach(id=>{ const size=between(.6,1.4); s.money.clubs[id]={size:Math.round(size*100)/100,cash:Math.round(between(-.1,.35)*moneyBase(s,i)*size)}; }));
  planMoney(s);
}
function stopMoney(s){ delete s.money; }
// O orçamento do ano. before: a divisão de cada clube no ano anterior, na virada.
// O clube conta com um prêmio parecido com o do ano anterior; quem mudou de divisão conta com a média da nova.
function planMoney(s,before={}){
  s.divisions.forEach((d,i)=>d.ids.forEach(id=>{
    const c=s.money.clubs[id], base=moneyBase(s,i), fell=before[id]<i, moved=id in before && before[id]!==i;
    const mean=base*(PRIZE_TOP+PRIZE_LOW)/2+(!i && s.cups.length ? base*CUPS_PLAN : 0);
    c.fixed=Math.round(base*c.size*FIXED_SHARE);
    c.budget=Math.round(c.fixed+(moved || c.last===undefined ? mean : mean*.35+c.last*.65));
    if(fell) c.cash=Math.max(c.cash,-Math.round(c.budget*FALL_DEBT)); // quem cai renegocia a dívida
    const care=c.ban ? .88 : c.cash<0 ? .96 : 1;
    c.cost=Math.round(c.budget*between(...COST_RANGE)*(Math.random()<OVERSPEND_CHANCE?OVERSPEND:1)*(fell?FALL_COST:1)*care);
  }));
}
// O que cada clube da liga já garantiu nas copas do ano: { id: [{ name, value }] }.
function cupPrizes(s){
  const out={}, base=moneyBase(s,0);
  s.cups.forEach((cup,k)=>{
    const t=s.tournaments[s.divisions.length+k], list=CUP_PRIZES[cup.kind], sums={}, n=list.length;
    const pay=(id,part)=>{ if(s.teams[id]) sums[id]=(sums[id]||0)+base*part; };
    const first=t.groups.length ? 1 : 0;
    if(first) t.teams.forEach(x=>pay(x.id,list[0]));
    t.knockout.forEach((r,q)=>r.matches.forEach(m=>[m.home,m.away].forEach(x=>pay(x.id,isFinalStage(r.name) ? list[n-2] : list[Math.min(first+q,n-3)]))));
    if(t.status==="finished") pay(t.teams.find(x=>x.name===t.champion)?.id,list[n-1]);
    Object.entries(sums).forEach(([id,value])=>(out[id]||=[]).push({name:cup.name,value:Math.round(value)}));
  });
  return out;
}
// A colocação que vale para o prêmio: o campeão do mata-mata vem primeiro, e os outros seguem a tabela.
function prizeOrder(t){
  const ids=t.league.table.map(x=>x.id), champion=t.status==="finished" && t.teams.find(x=>x.name===t.champion)?.id;
  return champion ? [champion,...ids.filter(id=>id!==champion)] : ids;
}
function tablePrize(s,i,place){ const n=s.divisions[i].ids.length; return Math.round(moneyBase(s,i)*(PRIZE_LOW+(PRIZE_TOP-PRIZE_LOW)*(1-place/Math.max(1,n-1)))); }
// As contas do ano de todos os clubes, se a temporada acabasse hoje: Map de id para
// { open, tv, sponsors, extras, prize, place, cups, cost, forgiven, works, end }. place começa em 1; é null antes da primeira rodada, e o prêmio é a média.
// extras: o que a carreira põe e tira, em js/carreira.js: [{name, value}]. works: o que passa do limite do caixa vira obra no clube. forgiven: metade da dívida de quem perde pontos por ela.
function moneyBooks(s){
  const cups=cupPrizes(s), out=new Map();
  s.divisions.forEach((d,i)=>{
    const t=s.tournaments[i], started=tournamentStarted(t);
    prizeOrder(t).forEach((id,k)=>{
      const c=s.money.clubs[id], tv=Math.round(c.fixed*TV_SHARE), own=cups[id]||[];
      const prize=started ? tablePrize(s,i,k) : Math.round(moneyBase(s,i)*(PRIZE_TOP+PRIZE_LOW)/2);
      const extras=clubExtras(c), got=c.cash+c.fixed+extras.reduce((n,x)=>n+x.value,0)+prize+own.reduce((n,x)=>n+x.value,0)-c.cost, forgiven=c.points ? Math.round(Math.max(0,-c.cash)/2) : 0, sum=got+forgiven, works=Math.max(0,sum-Math.round(c.budget*MAX_CASH));
      out.set(id,{open:c.cash,tv,sponsors:c.fixed-tv,extras,prize,place:started?k+1:null,cups:own,cost:c.cost,forgiven,works,end:sum-works});
    });
  });
  return out;
}
// Fecha o ano com as tabelas finais. Vem antes de os times trocarem de divisão. Devolve a divisão de cada clube, para o próximo orçamento.
// moves: quem sobe e quem cai. Quem cai renegocia a dívida e não é punido.
function closeMoney(s,moves=[]){
  const before={}, fell=new Set(moves.filter(m=>m.to>m.from).map(m=>m.id));
  moneyBooks(s).forEach((x,id)=>{ const c=s.money.clubs[id]; Object.assign(c,{ban:undefined,points:undefined,debt:undefined},fell.has(id)?{}:debtPenalty(c,x.end)); ["ban","points","debt"].forEach(k=>{ if(!c[k]) delete c[k]; }); c.cash=x.end; closeBuilds(c); c.last=x.prize+x.cups.reduce((n,y)=>n+y.value,0); before[id]=clubDivision(s,id); });
  return before;
}
// A punição de quem fecha o ano com este caixa: { ban, points, debt }, ou {} para quem não deve tanto.
function debtPenalty(c,cash){
  const part=-cash/c.budget; if(part<=BAN_DEBT) return {};
  return {ban:true,points:part>SIX_DEBT ? 6 : part>THREE_DEBT ? 3 : 0,debt:-cash};
}
// O que não muda de dono no sorteio: as punições do ano e o que veio da carreira da pessoa.
const OWN_MONEY=["ban","points","debt","extra","bonus","choice","shops","stadiums","paying"];
// Sorteia as finanças entre os clubes: cada um recebe as contas de outro, no tamanho da divisão em que está.
function shuffleMoney(s){
  const ids=Object.keys(s.money.clubs), from=shuffle(ids), old=structuredClone(s.money.clubs);
  ids.forEach((id,k)=>{
    const scale=moneyBase(s,clubDivision(s,id))/moneyBase(s,clubDivision(s,from[k])), c=Object.fromEntries(Object.entries(old[from[k]]).filter(([key])=>!OWN_MONEY.includes(key)));
    ["cash","fixed","cost","budget","last"].forEach(key=>{ if(c[key]!==undefined) c[key]=Math.round(c[key]*scale); });
    OWN_MONEY.forEach(key=>{ if(old[id][key]) c[key]=old[id][key]; });
    s.money.clubs[id]=c;
  });
}

// ---------- Punições ----------
const IRREGULAR_CHANCE=1/3;             // um caso a cada 3 temporadas, na liga inteira
const IRREGULAR_WAIT=2;                 // a decisão sai 2 rodadas depois do jogo
// A posição de cada cláusula está nos dados salvos: cláusula nova entra no fim. Nenhuma fala de jogador.
const CLAUSES=["Artigo 47, parágrafo 3: lista de relacionados entregue em papel sem timbre","Artigo 112: súmula assinada com caneta verde","Cláusula 9-B: escalação enviada às 23h61","Artigo 8, inciso 14: camisa 10 inscrita com numeral romano",
  "Cláusula 31: documento enviado por fax para um número desativado","Artigo 66: carimbo do clube colado de cabeça para baixo","Artigo 19, parágrafo único: relação de reservas fora da ordem alfabética","Cláusula 4-C: formulário azul preenchido no lugar do formulário azul-claro",
  "Artigo 203: escalação anunciada antes do hino do mascote","Cláusula 77: inscrição paga em moedas de cinco centavos","Artigo 51, inciso 2: assinatura do presidente feita pelo papagaio do clube","Cláusula 12-A: lista entregue no guichê ao lado do guichê certo"];
const clauseText=p=>CLAUSES[p.clause] || CLAUSES[0];
// Quantas rodadas seguidas já foram jogadas por inteiro, desde a primeira.
function roundsDone(t){ const open=leagueGames(t).filter(m=>!m.played); return open.length ? Math.min(...open.map(gameRound))-1 : t.league.rounds.length; }
const debtRound=t=>Math.ceil(t.league.rounds.length/2);
// O caso de escalação irregular do ano: { division, id, game }, ou null. Sai da liga e do ano, como a guinada de força.
function irregularCase(s){
  const draw=text=>crestHash(`irregular:${text}:${s.id}:${s.number}`)%10007;
  if(draw("chance")/10007>=IRREGULAR_CHANCE) return null;
  const list=s.divisions.flatMap((d,division)=>s.tournaments[division].league.rounds.length<8 ? [] : [...d.ids].sort().map(id=>({division,id}))); if(!list.length) return null;
  const x=list[draw("clube")%list.length], total=s.tournaments[x.division].league.rounds.length;
  return {...x,game:1+draw("rodada")%(total-IRREGULAR_WAIT-2),clause:draw("clausula")%CLAUSES.length};
}
// Quem já garantiu a primeira posição ou o acesso não perde mais pontos.
function safeFromLoss(t,id){
  const open=leagueGames(t).filter(m=>!m.played), up=t.cfg.leagueQualifiers || (t.cfg.divisionTier||"top")==="top" ? 0 : Number(t.cfg.promotedCount)||0;
  return [1,up].some(n=>n && clinchedIds(t.league.teams,open,n,t.cfg).includes(id));
}
const wonPoints=(m,id)=>m.winner ? m.winner.id===id ? 3 : 0 : 1;
// O placar do jogo da escalação irregular foi corrigido: os pontos dele que o clube perde mudam junto.
function reviewPenalties(t,m){
  t.penalties?.forEach(p=>{ if(p.kind==="irregular" && p.game===roundNumber(m.stage) && [m.home.id,m.away.id].includes(p.id)){ p.won=wonPoints(m,p.id); p.points=3+p.won; } });
}
// Dá as punições que vencem agora. É chamada depois de cada rodada de pontos corridos e de cada resultado à mão.
function judgeClubs(t){
  const s=t.currentStage==="league" && seasonOf(t); if(!s?.money) return;
  const done=roundsDone(t), total=t.league.rounds.length, given=kind=>(t.penalties||[]).some(p=>p.kind===kind), list=[];
  if(done>=total) return;
  if(done>=debtRound(t) && !given("debt")) t.league.teams.forEach(({id})=>{ const c=s.money.clubs[id]; if(c?.points) list.push({id,points:c.points,round:done,kind:"debt",debt:c.debt}); });
  const x=irregularCase(s);
  if(x && t.cfg.season.division===x.division && done>=x.game+IRREGULAR_WAIT && done<total-1 && !given("irregular") && !s.money.clubs[x.id].points){
    const m=leagueGames(t).filter(m=>m.played && roundNumber(m.stage)<=x.game && (m.home.id===x.id || m.away.id===x.id)).sort((a,b)=>roundNumber(b.stage)-roundNumber(a.stage))[0];
    if(m){ const won=wonPoints(m,x.id); list.push({id:x.id,points:3+won,round:done,kind:"irregular",game:roundNumber(m.stage),rival:(m.home.id===x.id ? m.away : m.home).name,won,clause:x.clause}); }
  }
  const due=list.filter(p=>!safeFromLoss(t,p.id)); if(!due.length) return;
  t.penalties=[...(t.penalties||[]),...due]; recalcLeague(t);
}
// Tudo o que a liga puniu ou vai punir neste ano: [{ id, division, kind, ...punição }].
// "irregular" e "debt" já saíram, "due" é a perda de pontos que ainda vem, "ban" é o transfer ban de quem não perde pontos.
function seasonPenalties(s){
  const given=leagueTournaments(s).flatMap((t,division)=>(t.penalties||[]).map(p=>({...p,division}))), out=[...given].sort((a,b)=>b.round-a.round);
  if(!s.money) return out;
  const clubs=s.divisions.flatMap((d,division)=>d.ids.map(id=>({id,division,c:s.money.clubs[id]}))), open=x=>x.c.points && s.tournaments[x.division].currentStage==="league" && !s.tournaments[x.division].penalties?.some(p=>p.kind==="debt");
  clubs.filter(open).forEach(({id,division,c})=>out.push({id,division,kind:"due",points:c.points,debt:c.debt,round:debtRound(s.tournaments[division])}));
  clubs.filter(x=>x.c.ban && !out.some(p=>p.id===x.id && p.kind!=="irregular")).forEach(({id,division,c})=>out.push({id,division,kind:"ban",debt:c.debt}));
  return out;
}
function moneyText(s,n){ return `${n<0?"−":""}${s.money?.sign||moneySign(s)} ${Math.abs(n).toLocaleString("pt-BR")} mi`; }
