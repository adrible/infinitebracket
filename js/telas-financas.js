// Telas das finanças: a lista de todos os clubes, as contas de um clube e os blocos no Resumo e em Times e forças.

function moneySpan(s,n){ return `<b class="money ${n<0?"owes":""}">${moneyText(s,n)}</b>`; }
// A linha do Resumo tem sempre a mesma altura, com ou sem time escolhido.
function moneyRow(s){
  if(!s.money) return "";
  const mine=s.teams[s.myTeam] && moneyBooks(s).get(s.myTeam);
  return `<section class="group"><button class="comp" data-league-tab="money"><span class="comp-name"><strong>Finanças dos clubes</strong><small>Caixa e prêmios dos ${Object.keys(s.teams).length} times</small></span><span class="comp-side">${mine?`${moneySpan(s,mine.end)}<small>${seasonFinished(s)?"fecha o ano":"previsto para o seu time"}</small>`:""}</span>${CHEVRON}</button></section>`;
}
// O que chama atenção em um clube na lista: a punição deste ano ou a dívida.
function clubMark(s,id,x){
  const c=s.money.clubs[id], text=c.points ? `ban e −${c.points} pontos` : c.ban ? "transfer ban" : x.end<0 ? "no vermelho" : "";
  return text ? `, <span class="owes">${text}</span>` : "";
}
function moneyListMarkup(s){
  const i=clamp(seasonDivision,0,s.divisions.length-1), books=moneyBooks(s), done=seasonFinished(s);
  const ids=[...s.divisions[i].ids].sort((a,b)=>books.get(b).end-books.get(a).end || s.teams[a].name.localeCompare(s.teams[b].name));
  const chips=s.divisions.length>1?`<div class="chips">${s.divisions.map((d,k)=>`<button class="chip ${k===i?"active":""}" data-season-division="${k}" aria-pressed="${k===i}">${escapeHtml(d.name)}</button>`).join("")}</div>`:"";
  return `${chips}<p class="lead">${done?"Como cada clube fecha o ano":"Como cada clube fecharia o ano, se acabasse hoje"}. O dinheiro não muda a força.</p>
  <section class="group">${ids.map(id=>{ const x=books.get(id);
    return `<div class="rank-row ${id===s.myTeam?"is-mine":""}"><span class="grow">${crestName(s.teams[id])}<small>Orçamento ${moneyText(s,s.money.clubs[id].budget)}${clubMark(s,id,x)}</small></span>${moneySpan(s,x.end)}</div>`; }).join("")}</section>`;
}
// ---------- Punições ----------
const penaltyMark=p=>p.kind==="ban" ? "Transfer ban" : `−${plural(p.points,"ponto","pontos")}`;
function penaltyText(s,p){
  const debt=`Dívida de ${moneyText(s,p.debt||0)} no fim do ano passado`, ban=s.fixedPower ? "" : " Em transfer ban, não ganha força na virada.";
  if(p.kind==="irregular"){
    const won=p.won===3 ? " e mais 3, da vitória daquele jogo" : p.won===1 ? " e mais 1, do empate daquele jogo" : "";
    return `Escalação irregular contra ${p.rival}, na rodada ${p.game}. ${clauseText(p)}. Perde 3 pontos${won}.`;
  }
  if(p.kind==="debt") return `${debt}. Decisão na rodada ${p.round}.${ban}`;
  return p.kind==="due" ? `${debt}. Perde os pontos na rodada ${p.round}.${ban}` : `${debt}.${ban||" Só um aviso, porque as forças são sempre as mesmas."}`;
}
function penaltiesMarkup(s,list=seasonPenalties(s)){
  return list.length ? `<section class="group"><h3>Punições</h3>${list.map(p=>`<div class="penalty"><div>${crestName(s.teams[p.id])}<b>${penaltyMark(p)}</b></div><p>${escapeHtml(penaltyText(s,p))}</p></div>`).join("")}</section>` : "";
}
// As de uma temporada encerrada ficaram nas edições dela.
function pastPenalties(s,list){ return penaltiesMarkup(s,list.flatMap(t=>(t?.penalties||[]).filter(p=>s.teams[p.id]))); }
const penaltyWhy=p=>p.kind==="debt" ? "dívida" : "escalação irregular";
// Quem perdeu pontos na última rodada jogada, para a manchete.
function penaltyNews(s){
  const p=leagueTournaments(s).filter(t=>t.currentStage==="league").flatMap(t=>(t.penalties||[]).filter(p=>p.round===roundsDone(t)))[0];
  return p ? `${s.teams[p.id].name} perde ${plural(p.points,"ponto","pontos")} por ${penaltyWhy(p)}` : "";
}
// O que explica os pontos a menos, embaixo da tabela.
function lostNote(t){
  return (t.penalties||[]).map(p=>`<br><small class="owes">${escapeHtml(t.teams.find(x=>x.id===p.id)?.name||"")}: −${plural(p.points,"ponto","pontos")} por ${penaltyWhy(p)}</small>`).join("");
}
// As contas do ano de um clube, na página dele.
function clubMoneyMarkup(s,id){
  if(!s.money?.clubs[id]) return "";
  const x=moneyBooks(s).get(id), budget=s.money.clubs[id].budget, done=seasonFinished(s), rows=[["Televisão",x.tv],["Sócios e patrocínio",x.sponsors],...(x.extra?[[x.extra>0?"Patrocinador animado":"Patrocinador saiu",x.extra]]:[]),[x.place?`Prêmio, ${x.place}º lugar`:"Prêmio, na média",x.prize],...x.cups.map(c=>[c.name,c.value]),["Gastos do ano",-x.cost],...(x.forgiven?[["Dívida perdoada",x.forgiven]]:[]),...(x.works?[["Obras no clube",-x.works]]:[])];
  const top=Math.max(...rows.map(r=>Math.abs(r[1])),1);
  const line=(name,n)=>`<div class="rank-row"><span>${name}</span>${moneySpan(s,n)}</div>`;
  return `<section class="group club-money"><h3>Dinheiro em ${s.number}</h3><p class="lead">Em milhões (${s.money.sign})${done?"":", se a temporada acabasse hoje"}.</p>
  <div class="bars">${rows.map(([name,n])=>`<div class="${n<0?"out":""}"><span>${escapeHtml(name)}</span><i><i style="width:${(Math.abs(n)/top*100).toFixed(1)}%"></i></i><b>${n<0?"−":""}${Math.abs(n).toLocaleString("pt-BR")}</b></div>`).join("")}</div>
  ${line("Caixa no começo do ano",x.open)}${line(done?"Caixa no fim":"Caixa previsto no fim",x.end)}${line("Transfer ban com dívida acima de",Math.round(budget*BAN_DEBT))}${line("Perde pontos com dívida acima de",Math.round(budget*THREE_DEBT))}</section>${penaltiesMarkup(s,seasonPenalties(s).filter(p=>p.id===id))}`;
}
// Na virada: quem fecha o ano devendo e o que isso custa no próximo.
function moneyEndMarkup(s){
  if(!s.money) return "";
  const fell=new Set(seasonOutcome(s).moves.filter(m=>m.to>m.from).map(m=>m.id));
  const owing=[...moneyBooks(s)].filter(([,x])=>x.end<0).sort((a,b)=>a[1].end-b[1].end).map(([id,x])=>({id,end:x.end,p:fell.has(id) ? {} : debtPenalty(s.money.clubs[id],x.end)}));
  const punished=owing.filter(x=>x.p.ban).sort((a,b)=>b.p.points-a.p.points), others=owing.length-punished.length;
  const rest=others ? `<p class="lead">${punished.length?"Mais ":""}${plural(others,"clube fecha","clubes fecham")} no vermelho, só com aviso ou com a dívida renegociada.</p>` : "";
  return owing.length ? `<section class="group"><h3>${punished.length?"Punidos no próximo ano":"Dívidas"}</h3>${punished.map(({id,end,p})=>`<div class="rank-row"><span class="grow">${crestName(s.teams[id])}<small>Transfer ban${p.points?` e −${p.points} pontos`:""}</small></span>${moneySpan(s,end)}</div>`).join("")}${rest}</section>` : "";
}
// Embaralhar, em Times e forças.
function shufflePanel(s){
  const mixed=powersShuffled(s), all=Object.keys(s.teams).length;
  const back=mixed?`<button class="secondary" data-season-action="restore">Voltar às forças originais</button>`:"";
  if(!s.money) return `<div class="panel"><strong>Embaralhar as forças</strong><small>${mixed?"As forças estão embaralhadas. ":""}Sorteia as forças de agora entre os ${all} times da liga. Ninguém troca de divisão.</small><button class="secondary" data-season-action="shuffle">${mixed?"Embaralhar de novo":"Embaralhar forças"}</button>${back}</div>`;
  return `<div class="panel"><strong>Embaralhar</strong><small>${mixed?"As forças estão embaralhadas. ":""}Sorteia entre os ${all} times o que você escolher. Ninguém troca de divisão. Força e dinheiro são sorteios separados: um time forte pode acabar pobre.</small>
  <div class="three"><button class="secondary" data-season-action="shuffle">Só forças</button><button class="secondary" data-season-action="shuffleMoney">Só dinheiro</button><button class="secondary" data-season-action="shuffleAll">Os dois</button></div>${back}</div>`;
}
function moneySwitch(s){
  return `<div class="switches"><label><input type="checkbox" id="seasonMoney" ${s.money?"checked":""} /> Os clubes têm finanças e punições</label></div>`;
}
Object.assign(SEASON_ACTIONS,{
  shuffleMoney(s){
    if(!confirm(`Embaralhar o dinheiro de "${s.name}"?\n\nCada clube recebe as contas de outro, por sorteio, no tamanho da divisão dele. As forças e os resultados ficam como estão. Não dá para voltar ao dinheiro de antes.`)) return;
    shuffleMoney(s); save(); renderSeason(); toast("Dinheiro embaralhado.");
  },
  shuffleAll(s){
    if(!confirm(`Embaralhar as forças e o dinheiro de "${s.name}"?\n\nSão dois sorteios separados. Os resultados ficam como estão. Dá para voltar às forças originais, mas não ao dinheiro de antes.`)) return;
    shufflePowers(s); shuffleMoney(s); save(); renderSeason(); toast("Forças e dinheiro embaralhados.");
  }
});
document.addEventListener("change",e=>{
  if(e.target.id!=="seasonMoney") return;
  const s=currentSeason();
  if(e.target.checked) startMoney(s);
  else{
    if(!confirm(`Desligar as finanças de "${s.name}"?\n\nO dinheiro dos clubes é apagado. Os pontos já perdidos neste ano continuam perdidos. Se você ligar de novo, o dinheiro é sorteado outra vez. Resultados e histórico ficam como estão.`)){ e.target.checked=true; return; }
    stopMoney(s);
  }
  save(); renderSeason(); toast(s.money?"Finanças ligadas.":"Finanças desligadas.");
});
