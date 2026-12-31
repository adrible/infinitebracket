// Finanças dos clubes de uma liga com temporadas. Valores em milhões. Sem tela aqui.
//
//   s.money  {sign: "€" ou "R$", clubs: {id: {size, cash, fixed, cost, budget, last}}}; só existe com as finanças ligadas
//     size    tamanho do clube, sorteado sem olhar a força: 1 é o médio
//     cash    caixa no começo do ano; negativo é dívida
//     fixed   televisão, sócios e patrocínio do ano
//     cost    gastos do ano
//     budget  o que o clube espera receber no ano; as dívidas são medidas contra ele
//     last    prêmios do ano anterior; não existe no primeiro ano
// Os prêmios e o caixa previsto saem dos resultados: não são salvos.

const MONEY_BASES={"€":[400,150,60,25],"R$":[400,80,20,8]}; // um clube médio, da primeira divisão para a última
const PRIZE_TOP=.5, PRIZE_LOW=.1;       // prêmio da tabela, do campeão ao último, em partes da base da divisão
const TV_SHARE=.55, FIXED_SHARE=.7;     // a televisão na renda fixa, e a renda fixa na base
// Prêmio por fase das copas, em partes da base da primeira divisão: as fases, a final e o título. Eles se somam.
const CUP_PRIZES={national:[.01,.02,.03,.05,.07,.15],continental:[.05,.05,.06,.08,.1,.2],super:[.005,.01,.015,.02,.03,.04,.08]};
const CUPS_PLAN=.05;                    // quanto um clube da primeira divisão conta ganhar nas copas
const COST_RANGE=[.9,1.08], OVERSPEND_CHANCE=.05, OVERSPEND=1.25, FALL_COST=1.1;
const BIG_DEBT=.15, FALL_DEBT=.12, MAX_CASH=.6;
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
    const care=-c.cash/c.budget>BIG_DEBT ? .88 : c.cash<0 ? .96 : 1;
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
// { open, tv, sponsors, prize, place, cups, cost, works, end }. place começa em 1; é null antes da primeira rodada, e o prêmio é a média.
// works: o que passa do limite do caixa vira obra no clube.
function moneyBooks(s){
  const cups=cupPrizes(s), out=new Map();
  s.divisions.forEach((d,i)=>{
    const t=s.tournaments[i], started=tournamentStarted(t);
    prizeOrder(t).forEach((id,k)=>{
      const c=s.money.clubs[id], tv=Math.round(c.fixed*TV_SHARE), own=cups[id]||[];
      const prize=started ? tablePrize(s,i,k) : Math.round(moneyBase(s,i)*(PRIZE_TOP+PRIZE_LOW)/2);
      const sum=c.cash+c.fixed+prize+own.reduce((n,x)=>n+x.value,0)-c.cost, works=Math.max(0,sum-Math.round(c.budget*MAX_CASH));
      out.set(id,{open:c.cash,tv,sponsors:c.fixed-tv,prize,place:started?k+1:null,cups:own,cost:c.cost,works,end:sum-works});
    });
  });
  return out;
}
// Fecha o ano com as tabelas finais. Vem antes de os times trocarem de divisão. Devolve a divisão de cada clube, para o próximo orçamento.
function closeMoney(s){
  const before={};
  moneyBooks(s).forEach((x,id)=>{ const c=s.money.clubs[id]; c.cash=x.end; c.last=x.prize+x.cups.reduce((n,y)=>n+y.value,0); before[id]=clubDivision(s,id); });
  return before;
}
// Sorteia as finanças entre os clubes: cada um recebe as contas de outro, no tamanho da divisão em que está.
function shuffleMoney(s){
  const ids=Object.keys(s.money.clubs), from=shuffle(ids), old=structuredClone(s.money.clubs);
  ids.forEach((id,k)=>{
    const scale=moneyBase(s,clubDivision(s,id))/moneyBase(s,clubDivision(s,from[k])), c={...old[from[k]]};
    ["cash","fixed","cost","budget","last"].forEach(key=>{ if(c[key]!==undefined) c[key]=Math.round(c[key]*scale); });
    s.money.clubs[id]=c;
  });
}
function moneyText(s,n){ return `${n<0?"−":""}${s.money.sign} ${Math.abs(n).toLocaleString("pt-BR")} mi`; }
