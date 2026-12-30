// Galeria de troféus, página de cada taça e sala de troféus do time.

let trophyKey="", trophyBack="trophies", trophiesBack="home", winnersAll=false;
const WINNERS_LIMIT=20;

function openTrophies(){ trophiesBack=document.body.dataset.screen==="season"?"season":"home"; go("trophies"); }
function openTrophy(key){
  const from=document.body.dataset.screen;
  // Vindo da galeria por uma taça e um time, voltar leva à galeria, e não fica dando voltas entre os dois.
  trophyBack=from==="teamPage" && teamPageBack!=="trophy" ? "teamPage" : "trophies";
  trophyKey=key; winnersAll=false; go("trophy");
}
// Prateleiras de três. label recebe o item e devolve o que vai na plaquinha.
function shelvesMarkup(items,label){
  let out="";
  for(let i=0;i<items.length;i+=3) out+=`<div class="shelf">${items.slice(i,i+3).map(x=>`<button class="${x.winners&&!x.winners.length?"waiting":""}" data-trophy="${escapeAttr(x.key)}" aria-label="${escapeAttr(x.name)}">${TROPHY.svg(x.trophy,{w:104})}<span class="shelf-label"><b>${escapeHtml(x.name)}</b>${label(x)}</span></button>`).join("")}</div>`;
  return `<div class="shelves">${out}</div>`;
}
function renderTrophies(){
  const list=trophyShelves();
  $("#trophies").innerHTML=list.length ? `<div class="groups">${list.map(g=>`<section class="group"><h3>${escapeHtml(g.name)}</h3>${shelvesMarkup(g.items,x=>{ const w=x.winners.at(-1); return w?`<span class="team">${teamCrest(knownTeam(w.champion),17)}<span class="team-name">${escapeHtml(w.champion)}</span></span>`:"<small>Sem campeão</small>"; })}</section>`).join("")}</div>`
    : `<div class="empty-card"><strong>Nenhum troféu ainda</strong><small>Crie um campeonato: a taça dele aparece aqui.</small></div><button class="big-action" data-go="newGame">Criar campeonato</button>`;
}
function renderTrophy(){
  const x=trophyShelves().flatMap(g=>g.items).find(i=>i.key===trophyKey);
  if(!x){ $("#trophy").innerHTML=`<div class="empty-card"><strong>Este campeonato foi apagado</strong><small>As outras taças continuam na galeria.</small></div>`; return; }
  const times={}, rows=x.winners.map(w=>({...w,times:times[w.champion]=(times[w.champion]||0)+1})).reverse(), now=rows[0], shown=winnersAll?rows:rows.slice(0,WINNERS_LIMIT);
  setHeader(x.name,"");
  $("#trophy").innerHTML=`<div class="trophy-case"><div class="trophy-stage ${now?"":"waiting"}">${TROPHY.svg(x.trophy,{w:232})}</div><div class="trophy-holder">${now?`${teamCrest(knownTeam(now.champion),46)}<div><small>Com a taça agora</small><strong>${escapeHtml(now.champion)}</strong></div>`:`<div><small>Com a taça agora</small><strong>Ninguém ainda</strong></div>`}</div></div>
  ${now?`<section class="group"><h3>Gravados na taça</h3>${shown.map(w=>`<div class="engraved"><b>${escapeHtml(w.label)}</b>${teamLink(knownTeam(w.champion),24)}<small>${w.times}º título</small></div>`).join("")}</section>${shown.length<rows.length?`<button class="secondary wide" data-winners-all>Ver os ${rows.length} campeões</button>`:""}`:`<p class="lead">O primeiro campeão aparece aqui quando a competição terminar.</p>`}`;
}
// A sala do time: as competições que ele ganhou, com quantas vezes e em que anos. wins: { nome da competição: [anos] }.
function teamTrophies(wins){
  const keys=new Map(trophyShelves().flatMap(g=>g.items).map(x=>[x.key,x]));
  const items=Object.entries(wins).sort((a,b)=>b[1].length-a[1].length).map(([name,years])=>{
    const c=data.competitions.find(x=>x.name===name), s=c && leagueOf(c);
    const part=s ? [...s.divisions,...s.cups].findIndex(d=>d.competitionId===c.id) : -1, key=s?`s:${s.id}:${part}`:c?`c:${c.id}`:"";
    return {key,name:keys.has(key)&&!sameShelfName(wins,keys.get(key).name)?keys.get(key).name:name,years,trophy:c?competitionTrophy(c):trophyFor(name)};
  });
  return `<section class="group"><h3>Sala de troféus</h3>${shelvesMarkup(items,x=>`<span class="won">${plural(x.years.length,"título","títulos")}</span><small>${escapeHtml(x.years.join(", "))}</small>`)}</section>`;
}
// Duas ligas podem ter uma "Supercopa" cada: aí a plaquinha fica com o nome completo.
function sameShelfName(wins,short){
  return Object.keys(wins).filter(name=>{ const c=data.competitions.find(x=>x.name===name), s=c && leagueOf(c); return (s?[...s.divisions,...s.cups].find(d=>d.competitionId===c.id).name:name)===short; }).length>1;
}

document.addEventListener("click",e=>{
  if(e.target.closest("[data-open-trophies]")){ openTrophies(); return; }
  if(e.target.closest("[data-winners-all]")){ winnersAll=true; renderTrophy(); return; }
  const cup=e.target.closest("[data-trophy]"); if(cup) openTrophy(cup.dataset.trophy);
});
