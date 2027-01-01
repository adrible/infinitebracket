// Tela da rodada ao vivo: o relógio, o placar grande e a tabela que se mexe a cada gol. A conta fica em ao-vivo.js.
// Milésimos de segundo por minuto de jogo: num dia de jogos, com as paradas, a normal dura uns 2 minutos, a lenta uns 4 e a rápida menos de 1.
const LIVE_PACES={slow:["Lenta",1800],normal:["Normal",940],fast:["Rápida",340]}, LIVE_PACE="brocket-live-pace", LIVE_BEAT=1100; // fora dos dados salvos
const PENS_PART=9; // depois das partes com relógio, a disputa de pênaltis
let live=null, livePace="normal", liveView="match"; // a aba escolhida vale para a próxima rodada
try{ const saved=localStorage.getItem(LIVE_PACE); if(LIVE_PACES[saved]) livePace=saved; }catch{}

// Joga e salva a rodada como o botão amarelo, e só então conta como ela foi.
// top: o jogo que começa no placar grande. O do time da pessoa vem antes dele.
function openLive({tournaments,names,title,play,back,day=false,mine=null,top=null,berths=null,only=null}){
  const read=watchRound(tournaments,names,only);
  play();
  const comps=read(); if(!comps.length) return;
  comps.forEach((c,i)=>{ c.i=i; if(berths && c.t===tournaments[0]) c.berths=berths; });
  const games=comps.flatMap(c=>c.games), first=games.find(g=>mine && (g.home.id===mine || g.away.id===mine)) || games.find(g=>g.id===top) || games[0], comp=comps[first.comp];
  live={title:title.charAt(0).toUpperCase()+title.slice(1),back,day,comps,games,mine,top:first,comp,part:0,min:0,kick:0,state:"before",wait:8,recap:false,text:"Antes do jogo",note:"",timer:0,endedAt:0};
  drawLive();
  $("#live").hidden=false; $(".app").inert=true;
  $("#liveNext").focus({preventScroll:true});
  live.timer=setTimeout(countLive,1000);
}
// Antes do jogo: uma contagem curta. Tocar na tela para ler com calma segura o começo.
function countLive(){ if(live?.state!=="before" || !live.wait) return; live.wait--; if(live.wait) live.timer=setTimeout(countLive,1000); else{ startLive(); return; } updateLive(); }
function holdLive(){ if(live.state!=="before" || !live.wait) return; clearTimeout(live.timer); live.wait=0; updateLive(); }
function startLive(){ clearTimeout(live.timer); live.state="play"; live.text="Bola rolando"; live.note=""; $("#livePause").hidden=false; if(shownLiveView()==="match") drawLiveList(); updateLive(); liveWait(900); }
function liveSeason(s){
  const cup=s.cups.find(c=>c.kind==="continental"), champion=cup && nationalChampionId(s), today=nextDay(s); // o campeão da copa nacional de antes da rodada
  openLive({tournaments:s.tournaments,names:seasonParts(s,s.number),title:dayText(today[0].day),only:new Set(today.map(x=>x.m)),play:()=>SEASON_ACTIONS.day(s),back:"Voltar à liga",day:true,
    mine:s.teams[s.myTeam]?.id,top:bigGame(s)?.m?.id,berths:cup && (ids=>continentalBerths(s,ids,champion))});
}
// Torneio avulso. No placar grande começa o jogo entre os mais bem colocados ou, sem tabela, entre os mais fortes.
function liveRound(){
  const t=currentTournament(); if(!t || t.status==="finished") return;
  const table=t.currentStage==="league" && tournamentStarted(t), value=x=>table ? leaguePlace(t,x.id) : -(x.power||70);
  const top=[...currentRoundMatches(t)].sort((a,b)=>value(a.home)+value(a.away)-value(b.home)-value(b.away))[0];
  openLive({tournaments:[t],names:[""],title:simulateLabel(t).replace("Jogar ",""),play:simulateRound,back:"Voltar ao torneio",top:top?.id});
}

// ---------- O relógio ----------
const liveRate=()=>LIVE_PACES[livePace][1]/LIVE_BEAT;
const liveParts=()=>live.games.some(g=>g.et)?3:2;
function liveWait(ms){ clearTimeout(live.timer); if(live.state==="play") live.timer=setTimeout(stepLive,ms*liveRate()); }
function stepLive(){
  if(live?.state!=="play") return;
  if(live.part===PENS_PART){ kickLive(); return; }
  const p=LIVE_PARTS[live.part], last=p.cap-p.base+p.add, next=(part,text,wait)=>{ live.part=part; live.min=0; live.text=text; live.note=""; updateLive(); liveWait(wait); };
  if(live.min>=last){
    if(live.part+1<liveParts()) next(live.part+1,live.part?"Prorrogação":"Começa o segundo tempo",1500);
    else if(live.games.some(g=>g.kicks.length)) next(PENS_PART,"Disputa de pênaltis",2000);
    else endLive();
    return;
  }
  live.min++;
  const goals=goalsNow(), rest=live.part===0 && live.min===last, big=liveStory(live.top).events.some(e=>LIVE_BIG.has(e.kind) && e.at===liveAt(live.part,live.min));
  if(rest){ live.text="Intervalo"; live.note=""; }
  updateLive(goals);
  liveWait(rest ? 4000 : goals.some(x=>x.g===live.top) ? 4000 : goals.length || big ? 2400 : LIVE_BEAT);
}
// Os gols deste minuto. O aviso é do jogo do placar grande, da competição na tela ou de outra, nesta ordem.
function goalsNow(){
  const at=liveAt(live.part,live.min), out=[], before=liveZones();
  live.games.forEach(g=>g.list.filter(x=>x.at===at).forEach(x=>{ g.now[x.side]++; out.push({g,x}); }));
  const said=out.find(o=>o.g===live.top) || out.find(o=>o.g.comp===live.comp.i) || out[0];
  const chance=liveStory(live.top).events.find(e=>e.at===at && e.kind!=="corner" && e.kind!=="goal");
  if(said){
    live.text=`${liveLabel(said.x.part,said.x.min)}' Gol: ${said.g.home.name} ${said.g.now[0]} a ${said.g.now[1]} ${said.g.away.name}`;
    live.note=zoneNews(before,liveZones());
  }else if(chance){ live.text=`${liveLabel(chance.part,chance.min)}' ${chance.text}`; live.note=""; }
  return out;
}
// Quem está em cada faixa da tabela do jogo do placar grande, para contar o que um gol mudou.
function liveZones(){
  const c=live.comps[live.top.comp]; if(!c.rows) return null;
  const rows=liveRows(c), tags=liveTags(live.comps,c,rows,false);
  return {rows,place:new Map(rows.map((x,i)=>[x.id,i+1])),tag:new Map(rows.map((x,i)=>[x.id,tags[i]]))};
}
const ZONE_WORDS={relegated:["entra na zona de rebaixamento","sai da zona de rebaixamento"],playoff:["entra na faixa do mata-mata","sai da faixa do mata-mata"],qualified:["está se classificando","está ficando fora"],promoted:["entra na faixa de acesso","sai da faixa de acesso"]};
function zoneNews(a,b){
  if(!a || !b) return "";
  if(a.rows[0].id!==b.rows[0].id) return `${b.rows[0].name} assume a liderança`;
  // O time da pessoa e os do placar grande vêm antes dos outros.
  const near=[live.mine,live.top.home.id,live.top.away.id], list=b.rows.filter(x=>a.tag.get(x.id)!==b.tag.get(x.id)).sort((x,y)=>near.includes(y.id)-near.includes(x.id));
  for(const zone of ["relegated","promoted","qualified","playoff"]){
    const x=list.find(y=>b.tag.get(y.id)===zone) || list.find(y=>a.tag.get(y.id)===zone);
    if(x) return `${x.name} ${ZONE_WORDS[zone][b.tag.get(x.id)===zone?0:1]}`;
  }
  return "";
}
// A segunda linha do aviso: o que o gol mudou ou, sem novidade, como os dois times estão agora.
function liveNote(){
  if(live.note) return live.note;
  const g=live.top, zones=liveZones();
  if(live.state==="before") return stakeText(live.comps[g.comp],g);
  const done=liveOver() && g.winner;
  if(g.first) return `No total: ${g.home.name} ${g.first[0]+g.now[0]} a ${g.first[1]+g.now[1]} ${g.away.name}${done?`. ${done} passa`:""}`;
  if(zones) return `${liveOver()?"":"Agora: "}${g.home.name} em ${zones.place.get(g.home.id)}º, ${g.away.name} em ${zones.place.get(g.away.id)}º`;
  if(done) return g.stage==="Final" ? `Final: ${g.home.name} e ${g.away.name}` : `${done} passa`;
  return g.stage==="Final" ? "Quem vencer é campeão" : g.leg===1 ? "Jogo de ida" : "Quem vencer passa";
}
function kickLive(){
  live.kick++; updateLive();
  if(live.games.every(g=>g.kicks.length<=live.kick)) live.timer=setTimeout(endLive,2000*liveRate()); else liveWait(1700);
}
// O fim, na hora dele ou pulando: todos vão para o placar que já estava salvo.
function endLive(){
  clearTimeout(live.timer);
  live.games.forEach(g=>{ g.now=[...g.goals]; }); live.comps.forEach(c=>{ c.done=true; });
  live.state="end"; live.recap=true; live.kick=Infinity; live.endedAt=performance.now(); live.text=liveEndText(); live.note="";
  drawLiveList(); $(".live-body").scrollTop=0; updateLive();
}
function liveEndText(){
  const {t,name,group,rows,start,fresh}=live.comp;
  if(live.top.stage==="Final" && live.top.winner) return `Fim. ${live.top.winner} é campeão`;
  if(!rows) return "Fim. Todos os jogos acabaram";
  const lead=liveRows(live.comp)[0];
  if(t.status==="finished" && t.champion===lead.name) return `Fim. ${lead.name} é campeão`;
  return `Fim. ${lead.name} ${fresh?"sai na":start.get(lead.id)?"assume a":"segue na"} ${fresh?"frente":"liderança"}${group===null?"":` do ${name}`}`;
}
function closeLive(){
  if(!live) return;
  clearTimeout(live.timer); live=null;
  $("#live").hidden=true; $(".app").inert=false;
  $(".screen.active [data-live-open]")?.focus({preventScroll:true});
}

// ---------- A tela ----------
// Desenhada uma vez. A cada minuto, updateLive só troca o que mudou.
const liveOver=()=>live.state==="end";
const inPens=g=>g.kicks.length>0 && (live.part===PENS_PART || liveOver());
function liveClock(g){
  if(live.state==="before") return live.wait ? `Em ${live.wait} s` : "Já vai";
  if(liveOver()) return g.pens ? `Pênaltis: ${g.pens[0]} a ${g.pens[1]}` : "Fim";
  if(live.part===PENS_PART) return g.kicks.length ? "Pênaltis" : "Encerrado";
  if(live.part===2 && !g.et) return "Encerrado";
  const p=LIVE_PARTS[0];
  return live.part===0 && live.min===p.cap+p.add ? "Intervalo" : `${liveLabel(live.part,live.min)}'`;
}
const GOAL_LINES=`<div class="live-goals"><small></small><small></small></div>`;
function drawLive(){
  $("#live").innerHTML=`<div class="live-board"><div class="live-head"><strong>${escapeHtml(live.title)}</strong><button class="live-speed" data-live="speed"></button></div><div id="liveTop"></div><div class="live-bar"><i></i></div></div>
  <p class="live-text" role="status"><b></b><small></small></p>
  <div class="tabs live-tabs">${[["recap","Resumo"],["match","Partida"],["table","Tabela"],["games","Jogos"]].map(([k,name])=>`<button class="tab" data-live-view="${k}">${name}</button>`).join("")}</div>
  <div class="live-body">${live.comps.length>1?`<div class="chips">${live.comps.map(c=>`<button class="chip" data-live-comp="${c.i}">${escapeHtml(c.name)}</button>`).join("")}</div>`:""}<div id="liveList"></div></div>
  <div class="dock live-dock"><button class="secondary" id="livePause" data-live="pause"></button><button class="primary" id="liveNext"></button></div>`;
  drawLiveTop(); drawLiveList(); updateLive();
}
function drawLiveTop(){
  const g=live.top, side=t=>`<div class="live-side">${teamCrest(t,44)}<span>${escapeHtml(t.name)}</span></div>`;
  $("#liveTop").innerHTML=`<div class="live-top">${side(g.home)}<div class="live-mid"><span class="live-clock"></span><p><b class="tile big">${g.now[0]}</b><b class="tile big">${g.now[1]}</b></p></div>${side(g.away)}</div>${GOAL_LINES}`;
}
function liveTableRow(c,x){
  const g=c.games.find(g=>g.home.id===x.id || g.away.id===x.id), away=g?.away.id===x.id, rival=g && (away ? g.home : g.away);
  return `<tr data-id="${escapeAttr(x.id)}"${g?` data-live-game="${g.id}"`:""}><td><span class="pos"></span></td><th scope="row"><span class="team"${g?` tabindex="0" role="button"`:""}>${teamCrest(x,19)}<span class="team-name">${escapeHtml(x.name)}</span>${x.id===live.mine?`<span class="sr">, o seu time</span>`:""}<span class="move"></span></span></th><td>${g?`<span class="live-now" data-side="${away?1:0}"><b></b><i>a</i><b></b>${teamCrest(rival,16)}<span class="sr">contra ${escapeHtml(rival.name)}</span></span>`:`<small>${live.day?"outro dia":"folga"}</small>`}</td><td class="pts"></td><td class="gd"></td></tr>`;
}
function liveGameRow(g){
  const side=(t,cls)=>`<span class="game-team ${cls}">${teamCrest(t,22)}<span>${escapeHtml(t.name)}</span></span>`;
  return `<div class="live-game" data-live-game="${g.id}" tabindex="0" role="button"><div class="game">${side(g.home,"home")}<span class="game-score"><b class="tile">${g.now[0]}</b><b class="tile">${g.now[1]}</b></span>${side(g.away,"away")}</div>${GOAL_LINES}</div>`;
}
// A partida do placar grande: a pressão de cada lado, os números e os lances, do mais novo para o mais antigo.
const LIVE_STATS=[["possession","Posse"],["shots","Finalizações"],["target","No alvo"],["corners","Escanteios"]];
const matchMarkup=()=>live.state==="before" ? `${oddsMarkup()}${beforeMarkup(live.top)}` : `${oddsMarkup()}<div class="live-press"><svg viewBox="0 0 360 56" preserveAspectRatio="none" aria-hidden="true"></svg><small>${escapeHtml(live.top.home.name)} pressiona para cima, ${escapeHtml(live.top.away.name)} para baixo</small></div>
  <div class="live-stats">${LIVE_STATS.map(([k,name])=>`<div data-stat="${k}"><b></b><span>${name}</span><b></b><i><u></u></i></div>`).join("")}</div><div class="live-feed"></div><section class="live-before"><h3>Como chegaram</h3>${beforeMarkup(live.top)}</section>`;
// A chance de cada lado: vitória, empate e derrota ou, quando o jogo decide a vaga, só quem passa.
const oddsMarkup=()=>{ const g=live.top, title=g.odds.decides ? g.stage==="Final" ? "Chance de título" : "Chance de passar" : "Chance de vitória"; return `<div class="live-odds"><p><b></b><span>${title}</span><b></b></p><i><u></u><u></u><u></u></i><small></small></div>`; };
function chanceNow(g){
  if(liveOver()){ const won=g.odds.decides ? g.winner===g.home.name?0:2 : g.goals[0]===g.goals[1]?1:g.goals[0]>g.goals[1]?0:2; return [0,1,2].map(i=>i===won?1:0); }
  return liveChance(g,live.part===PENS_PART ? (g.et?2999:1999) : liveAt(live.part,live.min),live.part===PENS_PART ? live.kick : 0);
}
function updateOdds(){
  const box=$("#liveList .live-odds"), g=live.top, now=chanceNow(g), [a,b]=box.querySelectorAll("b"), parts=box.querySelectorAll("u"), home=livePercent(now[0]), away=g.odds.decides ? 100-home : livePercent(now[2]); // a soma na tela é sempre 100
  setText(a,`${home}%`); setText(b,`${away}%`); const draw=box.querySelector("small"); draw.hidden=g.odds.decides; setText(draw,`Empate ${100-home-away}%`);
  parts.forEach((x,i)=>{ x.style.flexGrow=now[i]||0; });
}
// O que muda na tabela só com o resultado deste jogo, sem contar os outros: { place, tag } de um time.
function placeAfter(c,g,id,goals){
  const rows=c.rows.map(x=>({...x})); if(goals) applyStats(rows,{home:g.home,away:g.away,homeGoals:goals[0],awayGoals:goals[1]});
  rows.forEach(x=>{ x.gd=x.gf-x.ga; }); rows.sort((a,b)=>compareRows(a,b,c.t.cfg));
  const i=rows.findIndex(x=>x.id===id); return {place:i+1,tag:liveTags(live.comps,c,rows,false)[i]};
}
const stakes=(c,g)=>g.stakes ||= [0,1].map(k=>{ const id=(k?g.away:g.home).id, win=k?[0,1]:[1,0]; return {now:placeAfter(c,g,id),win:placeAfter(c,g,id,win),lose:placeAfter(c,g,id,[win[1],win[0]])}; });
// O que está em jogo, numa frase. O time da pessoa vem antes.
function stakeText(c,g){
  if(!c.rows) return g.first ? `Na ida: ${g.home.name} ${g.first[0]} a ${g.first[1]} ${g.away.name}` : g.stage==="Final" ? "Quem vencer é campeão" : g.leg===1 ? "Jogo de ida" : "Quem vencer passa";
  if(c.fresh) return "Primeira rodada";
  const list=[0,1].map(k=>({x:k?g.away:g.home,...stakes(c,g)[k]})).sort((a,b)=>(b.x.id===live.mine)-(a.x.id===live.mine));
  for(const {x,now,win} of list) if(now.place>1 && win.place===1) return `Se vencer, ${x.name} vai à liderança`;
  for(const {x,now,lose} of list) if(now.place===1 && lose.place>1) return `Se perder, ${x.name} deixa a liderança`;
  for(const zone of ["relegated","promoted","qualified","playoff"]) for(const {x,now,win,lose} of list){
    if(now.tag!==zone && win.tag===zone) return `Se vencer, ${x.name} ${ZONE_WORDS[zone][0]}`;
    if(zone==="relegated" ? now.tag===zone && win.tag!==zone : now.tag===zone && lose.tag!==zone) return `Se ${zone==="relegated"?"vencer":"perder"}, ${x.name} ${ZONE_WORDS[zone][1]}`;
    if(zone==="relegated" && now.tag!==zone && lose.tag===zone) return `Se perder, ${x.name} ${ZONE_WORDS[zone][0]}`;
  }
  const up=[...list].sort((a,b)=>(b.now.place-b.win.place)-(a.now.place-a.win.place))[0];
  return up.now.place>up.win.place ? `Se vencer, ${up.x.name} vai de ${up.now.place}º a ${up.win.place}º` : `${g.home.name} em ${stakes(c,g)[0].now.place}º, ${g.away.name} em ${stakes(c,g)[1].now.place}º`;
}
const RESULT_TILES={w:["V","vitória","won"],d:["E","empate","drew"],l:["D","derrota","lost"]};
function beforeMarkup(g){
  const c=live.comps[g.comp], row=(name,a,b)=>`<div><b>${a}</b><span>${name}</span><b>${b}</b></div>`, rows=[];
  const last=list=>list.length ? `<span class="live-last">${list.map(r=>`<i class="tile ${RESULT_TILES[r][2]}"><span aria-hidden="true">${RESULT_TILES[r][0]}</span><span class="sr">${RESULT_TILES[r][1]}</span></i>`).join("")}</span>` : `<small>nenhum</small>`;
  if(c.rows && !c.fresh){
    const s=stakes(c,g), to=(x,key)=>`${x[key].place}º`, pts=id=>c.rows.find(x=>x.id===id).pts;
    rows.push(row("Posição",to(s[0],"now"),to(s[1],"now")),row("Pontos",pts(g.home.id),pts(g.away.id)),row("Se vencer",to(s[0],"win"),to(s[1],"win")),row("Se perder",to(s[0],"lose"),to(s[1],"lose")));
  }
  rows.push(row("Força",g.home.power||70,g.away.power||70),row("Últimos jogos",last(g.past.last[0]),last(g.past.last[1])));
  const h=g.past.pair, old=h.games[0];
  if(h.count>1) rows.push(row(`Vitórias em ${h.count} encontros`,h.wins[0],h.wins[1]));
  const met=old ? `Último encontro: ${escapeHtml(old.home.name)} ${old.homeGoals} a ${old.awayGoals} ${escapeHtml(old.away.name)}${old.sum?" na soma":""}${old.year?`, em ${escapeHtml(old.year)}`:""}.` : "Os dois nunca se enfrentaram.";
  return `<div class="live-facts">${rows.join("")}</div><p class="live-met">${met}</p>${c.rows && !c.fresh?`<p class="live-met">As posições não contam os outros jogos do dia.</p>`:""}`;
}
// O fim da rodada: o time da pessoa, os números e o que chamou a atenção. Tocar abre a partida.
function recapMarkup(){
  const goals=live.games.reduce((n,g)=>n+g.goals[0]+g.goals[1],0), own=live.mine && live.games.find(g=>g.home.id===live.mine || g.away.id===live.mine);
  const score=g=>`<span class="recap-score">${teamCrest(g.home,22)}<b>${escapeHtml(g.home.name)} ${g.goals[0]} a ${g.goals[1]} ${escapeHtml(g.away.name)}</b>${teamCrest(g.away,22)}</span>`;
  const game=(label,g,text)=>`<button class="recap" data-live-game="${g.id}"><small>${label}</small>${score(g)}<span>${escapeHtml(text)}</span></button>`;
  const ownText=()=>{ const c=live.comps[own.comp]; if(!c.rows) return own.winner ? `${own.winner} passa` : "Falta o jogo de volta"; const to=liveRows(c).findIndex(x=>x.id===live.mine)+1, from=c.start.get(live.mine)+1; return `Está em ${to}º${c.fresh || from===to?"":from>to?`, subiu ${from-to}`:`, caiu ${to-from}`}`; };
  const move=x=>`<div class="recap"><small>${x.label}</small><span class="recap-score">${teamCrest(x.team,22)}<b>${escapeHtml(x.team.name)}${x.points?` perde ${plural(x.points,"ponto","pontos")}`:`, de ${x.from}º para ${x.to}º`}</b></span>${x.comp.name?`<span>${escapeHtml(x.comp.name)}${x.why?`, por ${penaltyWhy({kind:x.why})}`:""}</span>`:""}</div>`;
  // No mata-mata, quem seguiu em frente, por competição.
  const through=live.comps.filter(c=>c.games.some(g=>g.odds.decides && g.winner)).map(c=>{ const won=c.games.filter(g=>g.odds.decides && g.winner), final=won[0].stage==="Final"; return `<div class="recap"><small>${escapeHtml(`${final?"Campeão":"Quem passou"}${c.name?`, ${c.name}`:""}`)}</small><span class="recap-pass">${won.map(g=>{ const x=g.winner===g.home.name?g.home:g.away; return `<span>${teamCrest(x,22)}<b>${escapeHtml(x.name)}</b></span>`; }).join("")}</span></div>`; }).join("");
  return `<p class="recap-sum">${plural(live.games.length,"jogo","jogos")}, ${plural(goals,"gol","gols")}</p>${own?game("Seu time",own,ownText()):""}${through}${liveRecap(live.comps).map(x=>x.g?game(x.label,x.g,x.text):move(x)).join("")}`;
}
const PRESS_WEIGHT={goal:1.6,post:1.3,pen:1.4,off:1.2,saved:1,wide:.75,corner:.45};
function pressBars(g,at){
  const long=liveStory(g).possession.length===3?120:90, slots=long/3, sums=Array.from({length:slots},()=>[0,0]);
  const slot=e=>Math.min(slots-1,Math.floor((Math.min(LIVE_PARTS[e.part].cap,LIVE_PARTS[e.part].base+e.min)-1)/3));
  liveStory(g).events.filter(e=>e.at<=at).forEach(e=>{ const i=slot(e); sums[i][e.side]+=PRESS_WEIGHT[e.kind]; if(i+1<slots) sums[i+1][e.side]+=PRESS_WEIGHT[e.kind]*.35; });
  const width=360/slots, now=Math.floor(at/1000)>2?slots:slot({part:Math.min(2,Math.floor(at/1000)),min:Math.max(1,at%1000)})+1;
  return `<rect class="axis" x="0" y="27.5" width="360" height="1"/>${sums.slice(0,now).map(([a,b],i)=>{ const h=v=>Math.min(25,v*11), x=(i*width+1).toFixed(1), w=(width-2).toFixed(1); return `${a?`<rect class="up" x="${x}" y="${(27-h(a)).toFixed(1)}" width="${w}" height="${h(a).toFixed(1)}"/>`:""}${b?`<rect class="down" x="${x}" y="29" width="${w}" height="${h(b).toFixed(1)}"/>`:""}`; }).join("")}${long===90?`<rect class="axis" x="179.5" y="0" width="1" height="56"/>`:""}`;
}
// Quanto o gol mudou a chance de quem marcou.
function chanceMove(g,e){ const k=e.side?2:0, was=livePercent(liveChance(g,e.at-1)[k]), now=livePercent(liveChance(g,e.at)[k]); return `Chance: de ${was}% para ${now}%`; }
function updateMatch(){
  updateOdds(); if(live.state==="before") return;
  const g=live.top, box=$("#liveList"), at=liveOver() || live.part===PENS_PART ? (g.et?2999:1999) : Math.min(liveAt(live.part,live.min),g.et?2999:1999), numbers=liveNumbers(g,at);
  box.querySelector("svg").innerHTML=pressBars(g,at);
  LIVE_STATS.forEach(([k])=>{ const row=box.querySelector(`[data-stat="${k}"]`), [a,b]=numbers[k], cells=row.querySelectorAll("b"), end=k==="possession"?"%":""; setText(cells[0],a+end); setText(cells[1],b+end); row.querySelector("u").style.transform=`scaleX(${a+b?a/(a+b):.5})`; });
  const feed=box.querySelector(".live-feed"), score=[0,0];
  const list=liveStory(g).events.filter(e=>e.kind!=="corner" && e.at<=at).map(e=>{ if(e.kind==="goal") score[e.side]++; return {...e,score:[...score]}; }).reverse();
  if(feed.dataset.count===`${list.length}`) return;
  const fresh=feed.dataset.count!==undefined && !calmScreen(); feed.dataset.count=list.length;
  feed.innerHTML=list.map(e=>{ const t=e.side?g.away:g.home; return `<div class="${e.kind==="goal"?"goal":LIVE_BIG.has(e.kind)?"big":""}"><time>${liveLabel(e.part,e.min)}'</time>${teamCrest(t,22)}<span>${e.kind==="goal"?`<b>Gol! ${escapeHtml(g.home.name)} ${e.score[0]} a ${e.score[1]} ${escapeHtml(g.away.name)}</b><small>${escapeHtml(t.name)} marca ${e.text}. ${chanceMove(g,e)}</small>`:escapeHtml(e.text)}</span></div>`; }).join("") || `<p>Os lances aparecem aqui.</p>`;
  if(fresh) feed.firstElementChild.animate([{opacity:0,transform:"translateY(-14px)"},{opacity:1,transform:"none"}],{duration:300,easing:"ease-out"});
}
// Sem tabela, como no mata-mata, sobram as abas Partida e Jogos.
const shownLiveView=()=>live.recap ? "recap" : liveView==="table" && !live.comp.rows ? "games" : liveView;
function drawLiveList(){
  const c=live.comp, view=shownLiveView();
  $("#live .chips")?.toggleAttribute("hidden",view==="match" || view==="recap");
  $("#liveList").innerHTML=view==="recap" ? recapMarkup() : view==="match" ? matchMarkup() : view==="table" ? `<table class="standings live-table"><thead><tr><th scope="col"><span class="sr">Posição</span></th><th scope="col">Time</th><th scope="col">Agora</th><th scope="col">P</th><th scope="col">SG</th></tr></thead><tbody>${liveRows(c).map(x=>liveTableRow(c,x)).join("")}</tbody></table>`
    : `<div class="games">${c.games.map(liveGameRow).join("")}</div>`;
  $$("[data-live-view]").forEach(x=>{ const on=x.dataset.liveView===view; x.hidden=x.dataset.liveView==="recap" ? !liveOver() : x.dataset.liveView==="table" && !live.comps.some(y=>y.rows); x.classList.toggle("active",on); x.setAttribute("aria-pressed",on); });
  $$("[data-live-comp]").forEach(x=>{
    const on=Number(x.dataset.liveComp)===c.i; x.classList.toggle("active",on); x.setAttribute("aria-pressed",on);
    if(on){ x.classList.remove("goal"); const row=x.parentElement; row.scrollLeft=x.offsetLeft-row.offsetLeft-60; }
  });
}
const setText=(el,text)=>{ if(el.textContent===`${text}`) return false; el.textContent=text; return true; };
function setScore(tiles,g){ tiles.forEach((tile,k)=>{ if(setText(tile,g.now[k]) && !calmScreen()) flipTiles([tile],0,0); tile.classList.toggle("ahead",g.now[k]>g.now[1-k]); }); }
// Embaixo do placar: os minutos dos gols e, na disputa, uma bolinha por pênalti.
function setGoalLines(g,box){
  const at=liveOver() || live.part===PENS_PART ? Infinity : liveAt(live.part,live.min);
  [...box.children].forEach((el,k)=>{
    const html=inPens(g) ? g.kicks.slice(0,live.kick).filter(x=>x.side===k).map(x=>`<i class="${x.ok?"in":"out"}"><span class="sr">${x.ok?"gol":"perdeu"}</span></i>`).join("")
      : g.list.filter(x=>x.side===k && x.at<=at).map(x=>`<span>${liveLabel(x.part,x.min)}'</span>`).join("");
    if(el.dataset.html!==html){ el.dataset.html=html; el.innerHTML=html; }
  });
}
function updateLive(goals=[]){
  const g=live.top, over=liveOver(), next=$("#liveNext"), pause=$("#livePause"), speed=$(".live-speed");
  setText($(".live-clock"),liveClock(g));
  setScore($$("#liveTop .tile"),g); setGoalLines(g,$("#liveTop .live-goals"));
  if(goals.some(x=>x.g===g) && !calmScreen()) $(".live-board").animate([{backgroundColor:"#FFCB2E"},{backgroundColor:"#062117"}],{duration:900,easing:"ease-out"});
  const long=LIVE_PARTS.slice(0,liveParts()).map(p=>p.cap-p.base+p.add), sum=list=>list.reduce((a,b)=>a+b,0);
  $(".live-bar i").style.transform=`scaleX(${over || live.part===PENS_PART ? 1 : (sum(long.slice(0,live.part))+live.min)/sum(long)})`;
  setText($(".live-text b"),live.text); setText($(".live-text small"),liveNote());
  setText(speed,`Velocidade: ${LIVE_PACES[livePace][0].toLowerCase()}`); speed.hidden=over;
  const before=live.state==="before";
  setText(pause,before?"Esperar":live.state==="pause"?"Continuar":"Pausar"); pause.hidden=over || (before && !live.wait);
  setText(next,over?live.back:before?"Começar":"Pular para o fim"); next.dataset.live=over?"close":before?"start":"skip";
  goals.forEach(x=>{ if(x.g.comp!==live.comp.i) $(`[data-live-comp="${x.g.comp}"]`)?.classList.add("goal"); });
  if($("#liveList .live-odds")) updateMatch();
  else if($("#liveList tbody")) updateLiveTable(goals);
  else $$("#liveList .live-game").forEach(el=>{ const x=live.comp.games.find(y=>y.id===el.dataset.liveGame); setScore([...el.querySelectorAll(".tile")],x); setGoalLines(x,el.querySelector(".live-goals")); });
}
function updateLiveTable(goals){
  const c=live.comp, body=$("#liveList tbody"), rows=liveRows(c), tags=liveTags(live.comps,c,rows,liveOver()), berths=new Set(c.berths?.(rows.map(x=>x.id)));
  const lines=new Map([...body.rows].map(tr=>[tr.dataset.id,tr])), before=new Map([...lines].map(([id,tr])=>[id,tr.offsetTop]));
  const moved=rows.some((x,i)=>body.rows[i].dataset.id!==x.id);
  if(moved){ const focus=document.activeElement; body.append(...rows.map(x=>lines.get(x.id))); if(body.contains(focus)) focus.focus({preventScroll:true}); }
  rows.forEach((x,i)=>{
    const tr=lines.get(x.id), cell=q=>tr.querySelector(q), was=c.start.get(x.id)-i, now=cell(".live-now"), moving=[...tr.classList].filter(k=>k==="moving"||k==="rising");
    tr.className=[`is-${tags[i] || (berths.has(x.id)?"cup":"none")}`,x.id===live.mine&&"is-mine",...moving].filter(Boolean).join(" ");
    setText(cell(".pos"),i+1); setText(cell(".pts"),x.pts); setText(cell(".gd"),signed(x.gd));
    const move=cell(".move"); setText(move,was?`${was>0?"↑":"↓"}${Math.abs(was)}`:""); move.className=`move delta ${was>0?"up":"down"}`;
    if(!now) return;
    const g=c.games.find(g=>g.home.id===x.id || g.away.id===x.id), k=Number(now.dataset.side), own=g.now[k], other=g.now[1-k], [a,b]=now.querySelectorAll("b");
    setText(a,own); setText(b,other); now.classList.toggle("ahead",own>other); now.classList.toggle("behind",own<other);
  });
  if(calmScreen()) return;
  if(moved) lines.forEach((tr,id)=>{
    const d=before.get(id)-tr.offsetTop; if(!d) return;
    tr.classList.add("moving"); tr.classList.toggle("rising",d>0);
    const moves=[...tr.cells].map(cell=>cell.animate([{transform:`translateY(${d}px)`},{transform:"none"}],SLIDE));
    moves[0].onfinish=()=>tr.classList.remove("moving","rising");
  });
  goals.filter(o=>o.g.comp===c.i).forEach(({g,x})=>lines.get((x.side?g.away:g.home).id)?.querySelector(".live-now").animate([{backgroundColor:"#FFCB2E",color:"#062117"},{backgroundColor:"#FFCB2E",color:"#062117",offset:.5},{}],{duration:1500}));
}
const LIVE_ACTIONS={
  speed(){ const all=Object.keys(LIVE_PACES); livePace=all[(all.indexOf(livePace)+1)%all.length]; try{ localStorage.setItem(LIVE_PACE,livePace); }catch{} updateLive(); if(live.state==="play") liveWait(LIVE_BEAT); },
  start:startLive,
  pause(){ if(live.state==="before"){ holdLive(); return; } const paused=live.state==="pause"; live.state=paused?"play":"pause"; if(paused) liveWait(200); else clearTimeout(live.timer); updateLive(); },
  skip:endLive,
  // Se a rodada acabou neste instante, o toque era para "Pular", que virou este botão.
  close(){ if(performance.now()-live.endedAt>500) closeLive(); }
};
function showLiveGame(id){ holdLive(); if(live.recap){ live.recap=false; liveView="match"; } live.top=live.games.find(g=>g.id===id); live.note=""; drawLiveTop(); if(shownLiveView()==="match") drawLiveList(); updateLive(); }
$("#live").addEventListener("click",e=>{
  const hit=s=>e.target.closest(s); if(!live) return;
  const action=hit("[data-live]"); if(action){ LIVE_ACTIONS[action.dataset.live](); return; }
  const view=hit("[data-live-view]"); if(view){ holdLive(); live.recap=view.dataset.liveView==="recap"; if(!live.recap) liveView=view.dataset.liveView; drawLiveList(); updateLive(); return; }
  const comp=hit("[data-live-comp]"); if(comp){ live.comp=live.comps[comp.dataset.liveComp]; drawLiveList(); updateLive(); return; }
  const game=hit("[data-live-game]"); if(game) showLiveGame(game.dataset.liveGame);
});
$("#live").addEventListener("keydown",e=>{
  const game=e.target.matches("[role=button]") && (e.key==="Enter" || e.key===" ") && e.target.closest("[data-live-game]");
  if(game){ e.preventDefault(); showLiveGame(game.dataset.liveGame); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeLive(); }); // a rodada já está salva
