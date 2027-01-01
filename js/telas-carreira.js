// Telas da carreira: a linha no cartão do time, a página, o começo do ano, as conquistas e o fim do ano.

function careerMood(n){ return n>=HAPPY_TRUST ? "Empolgada" : n>=40 ? "Tranquila" : n>=LOW_TRUST ? "Preocupada" : "No limite"; }
const capital=text=>text[0].toUpperCase()+text.slice(1);
const careerAge=(c,number)=>`${number-c.since+1}º ano`;
function trustMarkup(n,note){
  return `<div class="trust"><div><span>Confiança da diretoria</span><b>${n}</b></div><i class="track"><i class="${n<LOW_TRUST?"low":""}" style="width:${n}%"></i></i><small>${note}</small></div>`;
}
function careerRow(s){
  const c=s.career, row=(title,text,go,side="")=>`<button class="comp career-row" ${go}><span class="comp-name"><strong>${title}</strong><small>${escapeHtml(text)}</small></span><span class="comp-side">${side}</span>${CHEVRON}</button>`;
  if(!c) return row("Começar carreira","Metas, confiança da diretoria e convites","data-career-start")+(s.careers?`<button class="link" data-go="career">Ver carreiras anteriores</button>`:"");
  if(c.from) return seasonFinished(s) ? row("Você está sem clube","Os próximos convites chegam na temporada que vem",'data-go="career"') : row("Você está sem clube","Escolha um dos 3 convites",'data-go="careerPlan"');
  return row(`Carreira, ${careerAge(c,s.number)}`,`Confiança ${c.trust}, ${careerMood(c.trust).toLowerCase()}`,'data-go="career"',`<i class="track mini"><i class="${c.trust<LOW_TRUST?"low":""}" style="width:${c.trust}%"></i></i>`);
}
function confirmEndCareer(s,verb){
  const years=s.career.years.length;
  return confirm(`${verb} e encerrar a carreira?\n\n${years?`${years===1?"O ano já encerrado fica guardado":`Os ${years} anos já encerrados ficam guardados`} para você rever.`:"Ela ainda não tem nenhum ano encerrado, então nada fica guardado."} Não dá para continuar essa carreira depois.`);
}
function planText(s,kind){ return {top:`Chegar à ${s.divisions[0].name}`,crown:`Ser campeão da ${s.divisions[0].name}`,cup:"Ganhar uma taça",clean:"Passar 5 anos sem punição"}[kind]; }
// O plano em andamento, com um traço por ano.
function planProgress(s){
  const p=s.career.plan; if(!p) return "";
  const at=s.number-p.from, bonus=s.money&&careerClub(s) ? `o clube ganha ${moneyText(s,Math.round(s.money.clubs[s.career.id].budget*PLAN_BONUS))} e ` : "";
  return `<section class="group"><h3>Plano de 5 anos</h3><div class="rank-row"><span>${escapeHtml(planText(s,p.kind))}</span><b class="delta move-to">até ${p.until}</b></div><div class="plan-years" aria-hidden="true">${Array.from({length:PLAN_YEARS},(_,i)=>`<i class="${i<at?"done":i===at?"now":""}"></i>`).join("")}</div><small>${Math.min(at+1,PLAN_YEARS)}º ano do plano. Cumprindo, ${bonus}a confiança sobe ${PLAN_TRUST}. Se o prazo acabar, ela cai ${-PLAN_MISS}.</small></section>`;
}
const pickRow=(on,attribute,title,text,side="",role="radio")=>`<button class="career-pick ${on?"on":""}" role="${role}" aria-checked="${on}" ${attribute}><i class="dot"></i><span class="grow"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(text)}</small></span>${side}</button>`;
function moneyPicks(s){
  const c=s.money?.clubs[s.career.id]; if(!c) return "";
  const text=x=>({"":["Ano normal","Nada muda nas contas"],save:["Segurar os gastos",`A diretoria não gosta: ${signed(SAVE_TRUST)} de confiança`],
    shop:[c.shops?"Abrir mais uma loja":"Abrir uma loja",`Rende ${moneyText(s,x.income)} por ano, para sempre`],stadium:[c.stadiums?"Ampliar mais o estádio":"Ampliar o estádio",`Paga isso por ${STADIUM_YEARS} anos. Depois rende ${moneyText(s,x.income)} por ano`]})[x.kind];
  return `<section class="group picks" role="radiogroup" aria-label="Dinheiro de ${s.number}"><h3>O dinheiro de ${s.number}</h3><p class="lead">Orçamento de ${moneyText(s,c.budget)}, transfer ban com dívida acima de ${moneyText(s,Math.round(c.budget*BAN_DEBT))}.${c.paying?` A obra do estádio ainda custa ${moneyText(s,Math.round(c.budget*BUILD_COST))} por ano, por ${plural(c.paying,"ano","anos")}.`:""}</p>
  ${moneyChoices(s).map(x=>pickRow((c.choice||"")===x.kind,`data-career-money="${x.kind}"`,...text(x),x.cost?`<b class="delta ${x.cost<0?"up":"down"}">${x.cost<0?"+":"−"}${moneyText(s,Math.abs(x.cost))}</b>`:"")).join("")}</section>`;
}
function planPicks(s){
  if(!canPickPlan(s)) return planProgress(s);
  const bonus=s.money ? ` e ${moneyText(s,Math.round(s.money.clubs[s.career.id].budget*PLAN_BONUS))} no ano seguinte` : "";
  return `<section class="group picks" aria-label="Plano de 5 anos"><h3>Plano até ${s.number+PLAN_YEARS-1}</h3><p class="lead">Opcional. Cumprir dá ${signed(PLAN_TRUST)} de confiança${bonus}. Perder o prazo tira ${-PLAN_MISS}.</p>${planChoices(s).map(kind=>pickRow(s.career.plan?.kind===kind,`data-career-plan="${kind}"`,planText(s,kind),kind==="clean"?"Sem perder pontos nem entrar em transfer ban":kind==="cup"?"Qualquer divisão ou copa da liga":"Em até 5 temporadas","","checkbox")).join("")}</section>`;
}
function featRows(list){
  return list.map(f=>`<div class="feat ${f.year?"got":""}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${f.year?"M5 12.5l5 5L19.5 7":"M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z"}"/></svg><div><strong>${f.name}</strong><small>${f.text}</small></div><b>${f.year||""}</b></div>`).join("");
}
function featsRow(s,years){
  const list=shownFeats(s,years), got=list.filter(f=>f.year).sort((a,b)=>b.year-a.year);
  return `<button class="comp" data-go="careerFeats"><span class="comp-name"><strong>Conquistas</strong><small>${got.length?`A última: ${got[0].name}`:"Nenhuma ainda"}</small></span><span class="comp-side"><b class="money">${got.length} de ${list.length}</b></span>${CHEVRON}</button>`;
}
function renderCareerFeats(){
  const s=currentSeason(), c=s?.career; if(!c){ go(s?"season":"home"); return; }
  setHeader(s.name,"Conquistas");
  const list=shownFeats(s,c.years), got=list.filter(f=>f.year).sort((a,b)=>a.year-b.year);
  $("#careerFeats").innerHTML=`<h2 class="headline">${got.length} de ${plural(list.length,"conquista","conquistas")}</h2><section class="group">${featRows([...got,...list.filter(f=>!f.year)])}</section><p class="lead">Elas saem quando a temporada acaba e a próxima começa.</p>`;
}
const divisionName=(s,g)=>s.divisions[g.division]?.name||"";
// O que aconteceu em um ano encerrado: as taças, ou a colocação e se subiu ou caiu.
function careerYearText(s,y){
  const names=[...s.divisions,...s.cups].map(x=>x.name), cups=y.won.map(i=>names[i]).filter(Boolean), move={up:", subiu",down:", caiu"}[y.move]||"";
  return y.won.includes(y.goal.division) ? `Campeão da ${divisionName(s,y.goal)}${move}` : `${y.place}º na ${divisionName(s,y.goal)}${move}${cups.length?`. Campeão da ${cups.join(" e da ")}`:""}`;
}
function careerYearsMarkup(s,years,clubs){
  const cash=y=>Number.isFinite(y.cash) && s.money ? `<small>${moneyText(s,y.cash)}</small>` : "";
  return [...years].reverse().map(y=>`<div class="career-year"><b>${y.number}</b><div>${clubs?`<small class="club">${escapeHtml(s.teams[y.id].name)}</small>`:""}<strong>${escapeHtml(careerYearText(s,y))}</strong><small>Meta: ${escapeHtml(goalText(s,y.goal))}. <span class="delta ${y.met?"up":"down"}">${y.met?"Cumprida":"Não cumprida"}</span>${y.fired?`. <span class="delta down">Demissão</span>`:""}</small></div><span><b>${y.trust}</b>${cash(y)}</span></div>`).join("");
}
function renderCareer(){
  const s=currentSeason(), c=s?.career; if(!s || (!c && !s.careers)){ go(s?"season":"home"); return; }
  setHeader(s.name,"Carreira");
  const club=careerClub(s), clubs=c && new Set([...c.years.map(y=>y.id),c.id||c.from]).size>1, note=c && `${careerMood(c.trust)}. Se chegar a zero, a diretoria demite você.`;
  const wins=c ? c.years.reduce((n,y)=>n+y.won.length,0) : 0, done=c ? c.years.filter(y=>y.met).length : 0;
  const legend=s.money ? "À direita, a confiança e o caixa no fim de cada ano." : "À direita, a confiança no fim de cada ano.";
  const now=!c ? "" : club ? `<section class="group my-team"><div class="my-head">${teamCrest(club,56)}<div class="grow" data-team="${escapeAttr(club.name)}" tabindex="0" role="link"><strong>${escapeHtml(club.name)}</strong><small>${careerAge(c,s.number)} de carreira, desde ${c.since}</small></div></div>${trustMarkup(c.trust,note)}${goalMarkup(s,club.id)}${canPlanCareer(s)?`<button class="secondary wide" data-go="careerPlan">Planejar ${s.number}</button>`:""}</section>`
    : `<h2 class="headline">Você está sem clube</h2><p class="lead">${escapeHtml(s.teams[c.from].name)} demitiu você. ${seasonFinished(s)?"Os próximos convites chegam na temporada que vem.":"Três clubes querem conversar."}</p>${seasonFinished(s)?"":`<button class="big-action" data-go="careerPlan">Ver os convites</button>`}`;
  const past=(s.careers||[]).map((x,i)=>`<section class="group"><h3>Carreira de ${x.since}${x.years.at(-1).number>x.since?` a ${x.years.at(-1).number}`:""}</h3>${careerYearsMarkup(s,x.years,true)}</section>`).reverse().join("");
  const plan=c ? planProgress(s) : "", feats=c ? featsRow(s,c.years) : "";
  $("#career").innerHTML=`${now}${plan}${feats}${c?.years.length ? `<div class="figures"><div><strong>${c.years.length}</strong><span>${c.years.length===1?"ano encerrado":"anos encerrados"}</span></div><div><strong>${done}</strong><span>${done===1?"meta cumprida":"metas cumpridas"}</span></div><div><strong>${wins}</strong><span>${wins===1?"taça":"taças"}</span></div></div><section class="group"><h3>Ano a ano</h3>${careerYearsMarkup(s,c.years,clubs)}<p class="lead">${legend}</p></section>`
    : c ? `<p class="lead">O ano a ano aparece aqui quando a temporada ${s.number} acabar.</p>` : ""}${past}${c?`<button class="link" data-career-end>Encerrar a carreira</button>`:""}`;
}
// Começo do ano: a escolha da meta ou, para quem foi demitido, a do novo clube.
function renderCareerPlan(){
  const s=currentSeason(), c=s?.career; if(!s || !c || (c.from ? seasonFinished(s) : !canPlanCareer(s))){ go(!s?"home":c?"career":"season"); return; }
  setHeader(s.name,`Carreira em ${s.number}`);
  if(c.from){
    const books=s.money && moneyBooks(s);
    $("#careerPlan").innerHTML=`<h2 class="headline">${escapeHtml(s.teams[c.from].name)} demitiu você</h2><p class="lead">A confiança da diretoria acabou. Escolha o seu novo clube: a carreira continua nele, com a confiança em ${FIRST_TRUST}.</p>
    <section class="group picks"><h3>Convites</h3>${careerOffers(s).map(t=>{ const g=boardChoice(s,t.id); return `<button class="career-pick" data-career-offer="${escapeAttr(t.id)}">${teamCrest(t,40)}<span class="grow"><strong>${escapeHtml(t.name)}</strong><small>${escapeHtml(divisionName(s,g))}, força ${t.power}${books?`, caixa de ${moneyText(s,books.get(t.id).open)}`:""}</small><small>Meta: ${escapeHtml(goalText(s,g))}</small></span>${CHEVRON}</button>`; }).join("")}</section>
    <button class="link" data-career-end>Encerrar a carreira</button>`;
    return;
  }
  const club=careerClub(s), levels={safe:"Mais segura",board:"A da diretoria",bold:"Ousada"}, cash=s.money && moneyBooks(s).get(club.id), extra=s.money?.clubs[club.id].extra||0;
  const near=goalChoices(s,club.id).some(x=>["up","title"].includes(x.goal.kind)) && s.divisions[c.goal.division].qualifiers;
  $("#careerPlan").innerHTML=`<section class="group my-team"><div class="my-head">${teamCrest(club,44)}<div class="grow"><strong>${escapeHtml(club.name)}</strong><small>${escapeHtml(divisionName(s,c.goal))}, força ${club.power}${cash?`, caixa de ${moneyText(s,cash.open)}`:""}</small></div></div>${trustMarkup(c.trust,`${careerMood(c.trust)}${extra?`. Patrocinadores ${extra>0?"põem":"tiram"} ${moneyText(s,Math.abs(extra))} neste ano`:""}`)}</section>
  <section class="group picks" role="radiogroup" aria-label="Meta de ${s.number}"><h3>A meta de ${s.number}</h3><p class="lead">Os números são a confiança que você ganha ou perde.</p>${goalChoices(s,club.id).map(({level,goal})=>{ const [a,b]=GOAL_TRUST[goal.kind], on=goal.kind===c.goal.kind; return pickRow(on,`data-career-goal="${goal.kind}"`,capital(goalText(s,goal)),levels[level],`<b class="delta up">${signed(a)}</b><b class="delta down">${signed(b)}</b>`); }).join("")}
  <p class="lead">${near?"Quem mira a taça ou o acesso e para no mata-mata não perde confiança. ":""}Taça ou acesso além da meta: ${signed(SURPRISE_TRUST)}. Queda de divisão: ${signed(FALL_TRUST)}.</p></section>
  ${moneyPicks(s)}${planPicks(s)}<p class="lead">Dá para mudar as escolhas até o primeiro jogo.</p>
  <div class="dock"><button class="primary" data-go="season">Ir para a temporada ${s.number}</button></div>`;
}
// Na virada: a meta, o que mudou na confiança e, se for o caso, a demissão.
function careerEndMarkup(s,moves){
  const club=careerClub(s), y=careerYear(s,moves), had=careerFeats(s.career.years), now=shownFeats(s,[...s.career.years,careerRecord(s,moves)]).filter(f=>f.year && !(f.key in had));
  return `<section class="group my-team"><h3>A sua carreira em ${s.number}</h3><div class="my-head">${teamCrest(club,44)}<div class="grow"><strong>${escapeHtml(club.name)}</strong><small>${escapeHtml(careerYearText(s,{...y,goal:s.career.goal}))}</small></div></div>${goalMarkup(s,club.id)}
  ${y.parts.map(([text,n])=>`<div class="rank-row"><span>${text}</span><b class="delta ${n<0?"down":n?"up":""} move-to">${signed(n)}</b></div>`).join("")}${trustMarkup(y.trust,`Era ${y.was} no começo do ano`)}${y.fired?`<p class="fired"><strong>A diretoria demitiu você.</strong> Ao começar a temporada ${s.number+1}, três clubes mandam convites.</p>`:""}</section>${now.length?`<section class="group"><h3>${now.length>1?"Conquistas novas":"Conquista nova"}</h3>${featRows(now)}</section>`:""}`;
}
document.addEventListener("click",e=>{
  const hit=q=>e.target.closest(q), s=currentSeason();
  if(hit("[data-career-start]")){
    if(seasonFinished(s)){ toast(`A temporada ${s.number} já acabou. A carreira começa na próxima.`); return; }
    if(!startCareer(s)) return;
    save(); go(canPlanCareer(s)?"careerPlan":"career"); toast("Carreira começada."); return;
  }
  const goal=hit("[data-career-goal]"); if(goal){ if(chooseGoal(s,goal.dataset.careerGoal)){ save(); renderCareerPlan(); $(`[data-career-goal="${goal.dataset.careerGoal}"]`).focus({preventScroll:true}); } return; }
  const money=hit("[data-career-money]"); if(money){ const kind=money.dataset.careerMoney; if(chooseMoney(s,kind)){ save(); renderCareerPlan(); $(`[data-career-money="${kind}"]`).focus({preventScroll:true}); } return; }
  const plan=hit("[data-career-plan]"); if(plan){ const kind=plan.dataset.careerPlan; if(choosePlan(s,kind)){ save(); renderCareerPlan(); $(`[data-career-plan="${kind}"]`).focus({preventScroll:true}); } return; }
  const offer=hit("[data-career-offer]"); if(offer){ if(acceptOffer(s,offer.dataset.careerOffer)){ save(); go(canPlanCareer(s)?"careerPlan":"career"); toast(`Novo clube: ${careerClub(s).name}.`); } return; }
  if(hit("[data-career-end]") && confirmEndCareer(s,"Parar aqui")){ endCareer(s); save(); go("season"); toast("Carreira encerrada."); }
});
