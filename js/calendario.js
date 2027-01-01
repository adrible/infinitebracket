// Calendário das ligas com temporadas: o dia e a hora de cada jogo e os jogos adiados. Sem tela aqui.
// As datas são calculadas pela temporada, pela rodada e pelos times, e não são gravadas.
// Só o adiamento fica no jogo: m.late = {to, why}, a rodada em que ele cai agora e a posição do motivo em LATE_REASONS.
const LATE_CHANCE=.015, LATE_WAITS=[2,3,4,5,1,6]; // quantas rodadas depois, na ordem de preferência
const COLD_MONTHS=[10,11,0,1];
// A posição de cada motivo está nos dados salvos: motivo novo entra no fim.
const LATE_REASONS=["Chuva forte alagou o gramado","Faltou luz no estádio","O estádio já estava alugado para um show","O voo do visitante atrasou","A polícia pediu outra data por segurança","O gramado não passou na vistoria","Vento forte soltou parte da cobertura","A neve cobriu o campo"];
const SNOW=LATE_REASONS.length-1;
const seasonOf=t=>t?.cfg.season && !t.archived ? data.seasons.find(s=>s.id===t.cfg.season.id && s.tournaments?.some(x=>x.id===t.id)) || null : null;
const dayDraw=(s,text)=>crestHash(`${s.id}:${s.number}:${text}`);
const gameKey=(t,m)=>`${t.cfg.season.division}:${m.stage}:${m.home.id}:${m.away.id}`;

// No Brasil e na América do Sul o ano vai de março a dezembro. Nas outras ligas, de agosto a maio.
let southTeams=null;
function southSeason(s){
  southTeams ||= new Set(["brasileiros","brasilB","brasilC","sulamericanos"].flatMap(k=>(packs[k]?.teams||[]).map(([name])=>teamId(name))));
  const ids=s.divisions[0].ids; return ids.filter(id=>southTeams.has(id)).length*2>ids.length;
}
// O sábado de uma rodada da temporada, começando em 1, mais uma quantidade de dias. As rodadas se espalham pelo ano todo.
// Fora daqui o ano começa em agosto. No Brasil ele acaba no começo de dezembro e, com muitas rodadas, começa antes de março.
function roundDay(s,round,add=0){
  const south=southSeason(s), year=s.number>=1000 ? s.number : 2026+s.number, total=seasonRounds(s), weeks=Math.max(south?39:38,total);
  const at=r=>7*Math.floor((r-1)*weeks/total), first=south ? new Date(year,11,1) : new Date(year,7,10), saturday=first.getDate()+6-first.getDay();
  return new Date(year,first.getMonth(),saturday+at(round)-(south?at(total):0)+add);
}
const MIDWEEK=-3; // a quarta antes do sábado
// O dia da semana de uma copa: quarta ou, quando a semana tem mais de uma, terça e quinta (com três, também a quarta).
function cupDay(s,cup,round){
  const same=s.tournaments.slice(s.divisions.length).filter(t=>t.id===cup.id || cupSlots(s,t).includes(round)), i=same.findIndex(t=>t.id===cup.id);
  return same.length<2 ? MIDWEEK : same.length===2 ? MIDWEEK-1+2*i : MIDWEEK-1+i;
}
// Quantas rodadas de mata-mata vêm antes de uma fase.
const stepsBefore=(t,k)=>t.knockout.slice(0,k).reduce((n,r)=>n+phaseSteps(t,r.name),0);
// Em que rodada da temporada um jogo cai. leg: 0 na ida ou em jogo único, 1 na volta.
function gameSeasonRound(s,t,m,leg=0){
  if(/^Rodada \d/.test(m.stage)) return gameRound(m);
  const k=t.knockout.findIndex(r=>r.matches.includes(m)), a=t.access?.findIndex(r=>r.matches.includes(m)) ?? -1;
  if(t.league) return t.league.rounds.length+(a>=0 ? stepsBefore(t)+a : stepsBefore(t,k)+leg)+1;
  const groupRounds=Math.max(0,...t.groups.flatMap(g=>g.matches.map(x=>roundNumber(x.stage))));
  return cupSlots(s,t)[k<0 ? roundNumber(m.stage)-1 : groupRounds+stepsBefore(t,k)+leg] ?? seasonRounds(s);
}
const SATURDAY=["16h","18h30","21h"], SUNDAY=["16h","18h30","11h"];
// O dia e a hora de um jogo: { day, time }. Divisões de sexta a segunda, copas e jogos adiados na quarta.
// A última rodada é toda no domingo, na mesma hora, e a final também é no domingo.
function gameSlot(s,t,m,leg=m.legs?.length===2 || (m.legs?.length===1 && !m.played) ? 1 : 0){
  const round=gameSeasonRound(s,t,m,leg);
  if(!t.league || m.late) return {day:roundDay(s,round,t.league ? MIDWEEK : cupDay(s,t,round)),time:"21h30"};
  const phase=[...t.league.rounds,...t.knockout,...(t.access||[])].find(r=>r.matches.includes(m)), n=phase.matches.length;
  if(n===1 || phase===t.league.rounds.at(-1)) return {day:roundDay(s,round,1),time:"16h"};
  const draw=new Map(phase.matches.map(x=>[x,dayDraw(s,`dia:${leg}:${gameKey(t,x)}`)])), i=[...phase.matches].sort((a,b)=>draw.get(a)-draw.get(b)).indexOf(m);
  if(n>=8 && i>=n-2) return {day:roundDay(s,round,i===n-1?2:-1),time:"21h"};
  return i%2 ? {day:roundDay(s,round,1),time:SUNDAY[(i>>1)%3]} : {day:roundDay(s,round),time:SATURDAY[(i>>1)%3]};
}

// ---------- Jogos adiados ----------
const lateReason=m=>LATE_REASONS[m.late?.why] || LATE_REASONS[0];
// Os jogos adiados que ainda não foram jogados.
function lateGames(t){ return t.league ? t.league.rounds.flatMap(r=>r.matches).filter(m=>m.late && !m.played) : []; }
// Quem já devia ter jogado e ainda não jogou: ids dos times com um jogo a menos.
function teamsBehind(t){
  if(!seasonOf(t) || t.currentStage!=="league") return new Set();
  const round=currentLeagueRoundIndex(t)+1;
  return new Set(lateGames(t).filter(m=>roundNumber(m.stage)<round).flatMap(m=>[m.home.id,m.away.id]));
}
// Quando uma rodada chega, no máximo um jogo de cada divisão é adiado. Chamar de novo não muda nada.
// Nunca nas duas últimas rodadas. A data nova é uma quarta sem copa, e cada time só pode dever um jogo por vez.
function postponeGames(s){
  let busy=null;
  leagueTournaments(s).forEach(t=>{
    if(t.currentStage!=="league" || t.status==="finished") return;
    const round=currentLeagueRoundIndex(t)+1, total=t.league.rounds.length, games=t.league.rounds[round-1].matches;
    if(round<2 || round>total-2 || games.some(m=>m.played || m.late)) return;
    const owing=new Set(lateGames(t).flatMap(m=>[m.home.id,m.away.id])), free=m=>!owing.has(m.home.id) && !owing.has(m.away.id);
    const m=games.find(m=>free(m) && (dayDraw(s,`adiado:${gameKey(t,m)}`)%10007)/10007<LATE_CHANCE); if(!m) return;
    busy ||= new Set(s.tournaments.slice(s.divisions.length).flatMap(c=>cupSlots(s,c)));
    const to=LATE_WAITS.map(n=>round+n).find(n=>n<total && !busy.has(n)); if(!to) return;
    const snow=!southSeason(s) && COLD_MONTHS.includes(roundDay(s,round).getMonth());
    m.late={to,why:dayDraw(s,`motivo:${gameKey(t,m)}`)%(snow?LATE_REASONS.length:SNOW)};
  });
}

// ---------- Um dia por vez ----------
// Os jogos que faltam na rodada da temporada, com dia e hora: [{ t, m, day, time }], do primeiro para o último.
function roundGamesLeft(s){
  return dueTournaments(s).flatMap(t=>currentRoundMatches(t).map(m=>({t,m,...gameSlot(s,t,m)}))).sort((a,b)=>a.day-b.day || parseFloat(a.time)-parseFloat(b.time));
}
function nextDay(s){ const list=roundGamesLeft(s); return list.filter(x=>+x.day===+list[0].day); }
function playSeasonDay(s){
  const list=nextDay(s);
  new Set(list.map(x=>x.t)).forEach(t=>{ playMatches(t,list.filter(x=>x.t===t).map(x=>x.m)); saveEdition(t); });
  postponeGames(s);
}
