// Telas do calendário: os dias de uma rodada, os jogos adiados e a semana no Resumo. As contas ficam em calendario.js.
const WEEKDAYS=["domingo","segunda","terça","quarta","quinta","sexta","sábado"], MONTHS=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const dayText=d=>`${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
const up1=text=>text.charAt(0).toUpperCase()+text.slice(1);
function slotText(s,t,m,leg){ const {day,time}=gameSlot(s,t,m,leg); return `${dayText(day)}, ${time}`; }
const PLAY_DAY=`<button class="link" data-season-action="day">Jogar o dia</button>`;

// Uma linha de jogo com mais uma informação embaixo do placar. mark: o que aparece no lugar de "Jogar".
function datedRow(m,text,mark=""){
  let html=gameRow(m);
  if(mark) html=html.replace(/<button class="game-play.*?<\/button>/,mark);
  if(!text) return html;
  return html.includes(`class="game-tag"`) ? html.replace(/(class="game-tag">)(?:&nbsp;)?([^<]*)/,(_,open,old)=>`${open}${old?`${old}, `:""}${text}`) : html.replace(/<\/div>$/,`<small class="game-tag">${text}</small></div>`);
}
// Os jogos de uma rodada ou fase separados por dia. Fora das temporadas, a lista de sempre.
function calendarList(t,step){
  const s=seasonOf(t); if(!s) return phaseList(step);
  const n=t.league?.rounds.findIndex(r=>r.matches===step.matches)+1, own=step.matches.filter(m=>!m.late), late=step.matches.filter(m=>m.late);
  const back=n>0 ? leagueGames(t).filter(m=>m.late?.to===n) : [];
  const list=[...own,...back].map(m=>({m,...gameSlot(s,t,m)})).sort((a,b)=>a.day-b.day || parseFloat(a.time)-parseFloat(b.time));
  const left=new Set(seasonFinished(s) ? [] : nextDay(s).map(x=>x.m));
  const days=[...new Set(list.map(x=>+x.day))].map(day=>{
    const games=list.filter(x=>+x.day===day);
    return `<section class="day"><div class="day-head"><h3>${up1(dayText(games[0].day))}</h3>${games.some(x=>left.has(x.m))?PLAY_DAY:""}</div><div class="games columns">${games.map(({m,time})=>datedRow(m,m.late?`${time}, atrasado da rodada ${roundNumber(m.stage)}`:time)).join("")}</div></section>`;
  }).join("");
  // O próximo dia pode ser só de outra competição: ele vem antes, com o nome dela.
  const next=left.size && step.matches.some(m=>!m.played) && !list.some(x=>left.has(x.m)) && t.status!=="finished" && step.name===gameSteps(t)[currentStep(t)].name ? nextDay(s) : null;
  const parts=next ? [...new Set(next.map(x=>s.tournaments.indexOf(x.t)))] : [];
  const before=next ? `<div class="week-row before"><b>Antes</b><span>${escapeHtml(`${up1(dayText(next[0].day))}, ${parts.length>2?`${parts.length} competições`:parts.map(i=>seasonParts(s,s.number)[i]).join(" e ")}`)}</span>${PLAY_DAY}</div>` : "";
  const byes=step.byes?.length ? phaseList({...step,matches:[]}) : "";
  return before+byes+days+late.map(m=>`<section class="day"><div class="day-head"><h3 class="late">Adiado</h3></div><div class="games">${datedRow(m,"",`<span class="late-mark">Adiado</span>`)}</div><p class="late-why">${lateReason(m)}. ${m.played?"Remarcado para":"Novo dia:"} ${slotText(s,t,m)}.</p></section>`).join("");
}
// A data de uma rodada de grupos: todos jogam no mesmo dia.
function stepDate(t,step){
  const s=seasonOf(t), m=step.matches[0]; if(!s || !m) return "";
  return `<p class="game-date">${up1(slotText(s,t,m))}</p>`;
}
// No Resumo: os dias da próxima rodada e os jogos adiados que faltam.
function calendarMarkup(s){
  if(seasonFinished(s)) return "";
  const names=seasonParts(s,s.number), list=roundGamesLeft(s), days=[...new Set(list.map(x=>+x.day))];
  const rows=days.map((day,i)=>{
    const games=list.filter(x=>+x.day===day), late=games.filter(x=>x.m.late), league=games.filter(x=>x.t.league && !x.m.late), date=games[0].day;
    const cups=s.tournaments.map((t,k)=>[names[k],games.filter(x=>x.t===t && !t.league).length]).filter(x=>x[1]);
    const text=[league.length&&plural(league.length,"jogo","jogos"),...cups.map(([name,n])=>`${name}, ${plural(n,"jogo","jogos")}`),...late.map(x=>`${x.m.home.name} e ${x.m.away.name}, atrasado`)].filter(Boolean).join("; ");
    return `<div class="week-row"><b>${up1(WEEKDAYS[date.getDay()])}<small>${date.getDate()}/${date.getMonth()+1}</small></b><span>${escapeHtml(text)}</span>${i?"":PLAY_DAY}</div>`;
  }).join("");
  const late=leagueTournaments(s).flatMap((t,i)=>lateGames(t).map(m=>({t,m,name:names[i]})));
  return `<section class="group"><h3>Calendário</h3>${rows}</section>${late.length?`<section class="group"><h3>Jogos adiados</h3>${late.map(({t,m,name})=>`<div class="late-row"><strong>${escapeHtml(m.home.name)} e ${escapeHtml(m.away.name)}</strong><small>${escapeHtml(name)}, rodada ${roundNumber(m.stage)}. ${lateReason(m)}.</small><small class="late">Novo dia: ${dayText(gameSlot(s,t,m).day)}</small></div>`).join("")}</section>`:""}`;
}
