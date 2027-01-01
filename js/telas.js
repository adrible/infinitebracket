const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
// Escudo de um time do histórico, onde só o nome ficou salvo.
function namedTeam(name){ return data.customTeams.find(t=>t.name===name) || {name}; }
function teamNameWithCrest(t,opts={}){ return `<span class="team">${teamCrest(t,opts.size||22)}<span class="team-name">${escapeHtml(t.name)}</span></span>`; }
let storageKept=false;  // o navegador aceitou manter os dados guardados
let currentCompetitionId = data.competitions[0]?.id || null;
let selectedPacks = new Set(["brasileiros","europeus"]);
let selectedTeams = [];
let teamSearch = "";
let powerFilter = "all";
let previewSeed = 0;
let previewOrder = null;
let previewRules = "";       // regras com que a prévia foi sorteada
let manualGroups = null;
let editingMatchId = null;

function getInputNumber(id,fallback=0){ const el=$("#"+id); return el ? (Number(el.value)||fallback) : fallback; }
function desiredTeamCount(){
  // 0.8.4 final: a quantidade escolhida pelo usuário manda.
  // O número de grupos se adapta para caber essa quantidade, mas nunca aumenta
  // a quantidade de times por causa de grupoCount x groupSize.
  return getInputNumber("teamCount",16);
}
function optionValue(id,fallback=""){ const el=$("#"+id); return el ? el.value : fallback; }

function pool(){
  const map = new Map();
  selectedPacks.forEach(k => {
    const p = allPacks()[k];
    if(p) p.teams.forEach(([name,power,short,crest]) => {
      map.set(teamId(name), team(name,power,p.name,short,crest));
    });
  });
  data.customTeams.forEach(t => map.set(t.id, t));
  return Array.from(map.values());
}
// Tira da seleção só os times que não estão mais em nenhum pacote marcado.
function dropMissingTeams(){ const ids=new Set(pool().map(t=>t.id)); selectedTeams=selectedTeams.filter(t=>ids.has(t.id)); }
const SCREENS={ // título, para onde volta, aba da navegação
  home:["Brocket",null,"home"], create:["Copa ou torneio","newGame","newGame"], teamPicker:["Selecionar times","create","newGame"], groupBuilder:["Montar grupos","create","newGame"],
  newGame:["Criar",null,"newGame"], tournament:["Torneio","home","home"], seasonPick:["Liga com temporadas","newGame","newGame"], seasonCreate:["Liga com temporadas","seasonPick","newGame"], seasonLink:["Temporadas","tournament","home"], season:["Temporadas","home","home"], seasonCups:["Adicionar copas","season","home"], seasonEnd:["Fim da temporada","season","home"], career:["Carreira","season","home"], careerPlan:["Carreira","season","home"], careerFeats:["Conquistas","career","home"], teamPage:["Time","home","home"], duel:["Confronto","teamPage","home"], trophies:["Galeria de troféus","home","home"], trophy:["Troféu","trophies","home"],
  teams:["Times",null,"teams"], settings:["Ajustes",null,"settings"]
};
function setHeader(title,subtitle){ $("#pageTitle").textContent=title; $("#pageSubtitle").textContent=subtitle; }
function go(screen){
  let [title,back,tab]=SCREENS[screen];
  if(screen==="tournament"){
    if(viewedEdition?.before) back="season";
    else if(!viewedEdition && openSeasonData()) currentSeasonId=data.openSeason.id;
  }
  if(screen==="seasonCreate" && seasonDraft?.linked) back="seasonLink";
  showCompetitionForm(false);
  if(screen!=="home") homeDeleting=false;
  $("#yearButton").hidden=true; closeYears(); closeMatch(); closeTeamSheet();
  if(screen==="teamPage"){ title=teamPageName; back=teamPageBack; tab=SCREENS[back][2]; }
  if(screen==="duel") tab=SCREENS[teamPageBack][2];
  if(screen==="trophies") back=trophiesBack;
  if(screen==="trophy") back=trophyBack;
  $$(".screen").forEach(s=>s.classList.toggle("active",s.id===screen));
  $$(".nav-btn").forEach(b=>{ const on=b.dataset.go===tab; b.classList.toggle("active",on); b.toggleAttribute("aria-current",on); });
  $("#backButton").hidden=!back; $("#backButton").dataset.go=back||"home";
  setHeader(title,"");
  document.body.dataset.screen=screen;
  rememberOpen(screen);
  freeScroll(); window.scrollTo(0,0);
  renderAll();
}

document.addEventListener("click", e=>{
  const simGroup=e.target.closest("[data-sim-group]"); if(simGroup){ simulateGroup(simGroup.dataset.simGroup); return; }
  const nav = e.target.closest("[data-go]"); if(nav){
    if(nav.dataset.go==="season") seasonYear=null;
    if(nav.id==="backButton" && document.body.dataset.screen==="create" && createStep>1){ showCreateStep(createStep===3 && createReady ? 1 : createStep-1); return; }
    go(nav.dataset.go); return;
  }
  const comp = e.target.closest("[data-comp]"); if(comp){ openCompetition(comp.dataset.comp); return; }
  if(e.target.closest("[data-new-single]")){ startCreate(); return; }
  const format=e.target.closest("[data-format]"); if(format){ chooseFormat(format.dataset.format); return; }
  const ready=e.target.closest("[data-ready]"); if(ready){ chooseReady(ready.dataset.ready); return; }
  const step=e.target.closest("[data-create-go]"); if(step){ showCreateStep(Number(step.dataset.createGo)); return; }
  const open=e.target.closest("[data-create-open]"); if(open){ toggleCreatePanel(open.dataset.createOpen); return; }
  const play=e.target.closest("[data-home-play]"); if(play){ playFromHome(play.dataset.homePlay); return; }
  if(e.target.closest("[data-home-delete]")){ homeDeleting=!homeDeleting; renderHome(); return; }
  const next=e.target.closest("[data-next-edition]"); if(next){ playNextEdition(data.competitions.find(c=>c.id===next.dataset.nextEdition)); return; }
  const change=e.target.closest("[data-change-edition]"); if(change){ createStep=fillCreateForm(data.competitions.find(c=>c.id===change.dataset.changeEdition)) || createReady ? 3 : 1; go("create"); return; }
  const rename=e.target.closest("[data-rename-competition]"); if(rename){ const c=data.competitions.find(x=>x.id===rename.dataset.renameCompetition); renameCompetition(c,$("#editCompetitionName").value.trim()||c.name); save(); renderAll(); toast("Nome salvo."); return; }
  const remGroup=e.target.closest("[data-remove-from-group]"); if(remGroup){ manualGroups?.forEach(g=>{ const idx=g.findIndex(x=>x.id===remGroup.dataset.removeFromGroup); if(idx>=0) g.splice(idx,1); }); renderManualGroups(); return; }
  const sim = e.target.closest("[data-sim]"); if(sim){ simulateMatch(sim.dataset.sim); return; }
  const editMatch=e.target.closest("[data-edit-match]"); if(editMatch){ openManualResult(editMatch.dataset.editMatch); return; }
  const delEdition = e.target.closest("[data-delete-edition]"); if(delEdition){ deleteEdition(delEdition.dataset.of,delEdition.dataset.deleteEdition); return; }
  const delCompetition = e.target.closest("[data-delete-competition]"); if(delCompetition){ deleteCompetition(delCompetition.dataset.deleteCompetition); return; }
  const delSeason = e.target.closest("[data-delete-season]"); if(delSeason){ deleteSeason(delSeason.dataset.deleteSeason); return; }
  const delCustom = e.target.closest("[data-delete-custom]"); if(delCustom){ deleteCustomTeam(Number(delCustom.dataset.deleteCustom)); return; }
  const delPack = e.target.closest("[data-delete-pack]"); if(delPack){ data.customPacks=(data.customPacks||[]).filter(p=>p.id!==delPack.dataset.deletePack); selectedPacks.delete(delPack.dataset.deletePack); dropMissingTeams(); save(); renderAll(); return; }
  const toggleTeam = e.target.closest("[data-toggle-team]"); if(toggleTeam){ const id=toggleTeam.dataset.toggleTeam; const t=pool().find(x=>x.id===id); if(!t) return; isSelected(id)?removeTeam(id):addTeam(t); renderSelected(); return; }
  const removeBtn = e.target.closest("[data-remove-team]"); if(removeBtn){ removeTeam(removeBtn.dataset.removeTeam); renderSelected(); return; }
});

function renderAll(){ renderBackup(); renderSeasons(); renderHome(); renderCompetitionSelect(); updateSaveModeUI(); renderPacks(); renderSelected(); renderCustomTeams(); renderCustomPacks(); renderManualGroups(); toggleRuleVisibility(); renderFootballDataSettings(); renderTournament(); }
// Edições avulsas só entram em campeonatos normais: os que têm temporadas criam as próprias.
function renderCompetitionSelect(){
  const select=$("#competitionSelect"), list=freeCompetitions();
  const value=[currentCompetitionId,select.value].find(id=>list.some(c=>c.id===id)) || list[0]?.id;
  select.innerHTML=list.length ? options(list.map(c=>[c.id,c.name]),value) : `<option value="">Nenhum campeonato criado</option>`;
  updateSaveModeUI();
}
function currentSaveMode(){ return document.querySelector('input[name="saveMode"]:checked')?.value || "single"; }
function updateSaveModeUI(){
  const mode=currentSaveMode();
  const isHistory=mode==="history";
  const singleNameField=$("#singleNameField");
  const choice=$("#competitionChoice");
  if(singleNameField) singleNameField.hidden=isHistory;
  if(choice) choice.hidden=!isHistory;
  const nameInput=$("#championshipName");
  if(nameInput && !isHistory && !nameInput.value.trim()) nameInput.value="Liga Mundial";
}
// ---------- Início ----------
// O que a pessoa abriu por último: "s:" e a liga, "c:" e o campeonato, ou "t", o torneio avulso. Fica fora dos dados salvos, porque só vale para este aparelho.
const LAST_OPEN="brocket-last";
let homeDeleting=false;
function rememberOpen(screen){
  const t=data.activeTournament;
  const key=screen==="season" || screen==="tournament" && (leagueMode() || viewedEdition?.before) ? currentSeasonId && `s:${currentSeasonId}`
    : screen!=="tournament" ? "" : viewedEdition ? `c:${viewedEdition.competitionId}` : t && (historyOf(t) ? `c:${t.cfg.competitionId}` : "t");
  if(key) try{ localStorage.setItem(LAST_OPEN,key); }catch{}
}
// Uma lista só: ligas, campeonatos e o torneio avulso, cada um com o que mostrar no Início.
function homeItems(){
  const t=data.activeTournament, trash=(attribute,name)=>`<button class="icon-btn trash" ${attribute} aria-label="Apagar ${escapeAttr(name)}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>`;
  const game=t=>t.status==="finished" ? {team:championTeam(t),note:"campeão"} : {m:nextPlayable(t),play:simulateLabel(t),team:t.currentStage==="league"&&tournamentStarted(t)?leagueRows(t)[0]:null,note:"líder"};
  return [
    ...data.seasons.map(s=>{
      const first=s.tournaments[0], done=seasonFinished(s), round=seasonRound(s), mine=s.teams[s.myTeam], next=mine ? nextGameOf(s,mine.id) : bigGame(s);
      const text=done ? "terminada" : !seasonStarted(s) ? "por começar" : round===null ? "faltam as copas" : round>leagueRounds(s) ? seasonStepName(s) : `rodada ${round} de ${leagueRounds(s)}`;
      return {key:`s:${s.id}`,open:`data-season="${escapeAttr(s.id)}"`,trash:trash(`data-delete-season="${escapeAttr(s.id)}"`,s.name),name:s.name,text:`Temporada ${s.number}, ${text}`,
        team:done||tournamentStarted(first)?done?championTeam(first):first.league.table[0]:null,note:done?"campeão":"líder",
        m:next?.m,about:next&&(mine?`O próximo jogo do ${mine.name}`:`Jogo da próxima rodada, ${seasonParts(s,s.number)[next.part]}`),play:seasonRoundLabel(s),running:!done};
    }),
    ...freeCompetitions().map(c=>{
      const live=liveEdition(c), last=c.editions.at(-1), x={key:`c:${c.id}`,open:`data-comp="${escapeAttr(c.id)}"`,trash:trash(`data-delete-competition="${escapeAttr(c.id)}"`,c.name),name:c.name,running:!!live};
      if(live) return {...x,text:`${live.cfg.seasonName||"Edição nova"}, ${statusLine(live).toLowerCase()}`,...game(live),about:"Próximo jogo"};
      if(!last) return {...x,text:"Nenhuma edição ainda",play:"Montar a primeira edição"};
      const next=nextEditionName(c);
      return {...x,text:plural(c.editions.length,"edição","edições"),team:namedTeam(last.champion),note:"último campeão",play:`Jogar ${next.charAt(0).toLowerCase()+next.slice(1)}`};
    }),
    ...(t&&!historyOf(t)?[{key:"t",open:"data-open-single",trash:trash(`data-action="delete-tournament"`,t.cfg.championshipName||t.cfg.name),name:t.cfg.championshipName||t.cfg.name,text:t.status==="finished"?"Torneio terminado":statusLine(t),about:"Próximo jogo",play:"Ver campeão",...game(t),running:t.status!=="finished"}]:[])
  ];
}
function renderHome(){
  const items=homeItems(), open=openSeasonData();
  let last=open ? `s:${open.id}` : ""; try{ last=localStorage.getItem(LAST_OPEN) || last; }catch{}
  const now=items.find(x=>x.key===last) || items.find(x=>x.running) || items[0], rest=items.filter(x=>x!==now);
  $("#homeCurrent").innerHTML=now ? continueCard(now) : `<h2 class="headline">Monte seu campeonato e veja quem leva a taça</h2>`;
  const row=x=>`<div class="list-row"><button class="comp" ${x.open}><span class="comp-name"><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.text)}</small></span><span class="comp-side">${x.team?`${teamNameWithCrest(x.team,{size:20})}<small>${x.note}</small>`:""}</span>${CHEVRON}</button>${homeDeleting?x.trash:""}</div>`;
  const list=homeDeleting ? items : rest;
  $("#homeCompetitions").innerHTML=`${items.length?`<div class="section-title"><h2>${homeDeleting?"Apagar qual?":rest.length?"Outros campeonatos":""}</h2><button class="link" data-home-delete aria-pressed="${homeDeleting}">${homeDeleting?"Pronto":"Apagar"}</button></div>`:""}${list.map(row).join("")}<button class="${items.length?"secondary wide":"big-action"}" data-go="newGame">Criar campeonato</button>${data.seasons.length||freeCompetitions().some(c=>c.editions.length)?`<button class="secondary wide" data-open-trophies>Galeria de troféus</button>`:""}`;
}
function continueCard(x){
  const side=(t,home)=>`<span class="game-team ${home?"home":""}">${teamCrest(t,30)}<span>${escapeHtml(t.name)}</span></span>`;
  const [home,away]=x.m ? hasScore(x.m) ? [x.m.away,x.m.home] : [x.m.home,x.m.away] : [];
  const body=x.m ? `<div class="continue-game"><small>${escapeHtml(x.about)}</small><div>${side(home,true)}<span class="muted">x</span>${side(away)}</div></div>`
    : x.team ? `<div class="continue-game"><small>${x.note.charAt(0).toUpperCase()+x.note.slice(1)}</small><div class="alone">${side(x.team)}</div></div>` : "";
  return `<h2>Continuar</h2><div class="continue"><button class="continue-top" ${x.open}><span class="comp-name"><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.text)}</small></span>${CHEVRON}</button>${body}<button class="primary" data-home-play="${escapeAttr(x.key)}">${escapeHtml(x.play)}</button></div>`;
}
// Um toque no Início: abre o campeonato e já joga a rodada.
function playFromHome(key){
  const id=key.slice(2);
  if(key.startsWith("s:")){
    openSeason(id); const s=currentSeason();
    SEASON_ACTIONS[seasonFinished(s)?"end":"round"](s); return;
  }
  const c=data.competitions.find(x=>x.id===id);
  if(key==="t") openSingle();
  else if(liveEdition(c)) openLiveEdition();
  else{ if(c.editions.length) playNextEdition(c); else{ fillCreateForm(c); go("create"); } return; }
  simulateRound();
}
function openSingle(){ data.openSeason=null; resetTournamentView(); seasonYear=null; save(); go("tournament"); }
function showCompetitionForm(open){ $("#competitionForm").hidden=!open; $("#toggleCompetitionForm").setAttribute("aria-expanded",String(open)); }

function renderPacks(){
  $("#packList").innerHTML = Object.entries(allPacks()).map(([key,p])=>{ const sample=p.teams.slice(0,3).map(([name,,short,crest])=>teamCrest({name,short,crest},20)).join(""); return `<label class="pack"><input type="checkbox" data-pack="${escapeAttr(key)}" ${selectedPacks.has(key)?"checked":""}/><div><strong>${escapeHtml(p.name)}</strong><small>${p.teams.length} times</small><div class="pack-crest-sample">${sample}</div></div></label>`; }).join("");
  const pc=$("#poolCount"); if(pc) pc.textContent = `${pool().length} disponíveis`;
  renderQuotas();
  renderAvailableTeams();
  renderDrawPreview();
}
function renderQuotas(){
  const keys=[...selectedPacks];
  if(!$("#quotaList")) return;
  $("#quotaList").innerHTML = keys.map(k=>`<label class="quota-box"><span>${escapeHtml(allPacks()[k]?.name||k)}</span><input type="number" min="0" max="${allPacks()[k]?.teams.length||99}" value="0" data-quota="${escapeAttr(k)}" /></label>`).join("") || `<div class="empty-inline">Marque pacotes para definir quantidades.</div>`;
}
function filteredPool(){
  const plain=x=>`${x||""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const q=plain(teamSearch.trim());
  return pool().filter(t=>{
    const okSearch=!q || plain(t.name).includes(q) || plain(t.source).includes(q);
    const p=t.power||70;
    const okPower=powerFilter==="all" || (powerFilter==="elite"&&p>=90) || (powerFilter==="strong"&&p>=80&&p<90) || (powerFilter==="medium"&&p>=70&&p<80) || (powerFilter==="low"&&p<70);
    return okSearch && okPower;
  }).sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name));
}
function isSelected(id){ return selectedTeams.some(t=>t.id===id); }
function addTeam(t){
  const need=desiredTeamCount();
  if(isSelected(t.id)) return;
  if(selectedTeams.length>=need){ toast(`Já são ${need} times. Tire um para trocar.`); return; }
  quickPick="";
  selectedTeams.push({...t});
  previewOrder=null;
}
function removeTeam(id){ quickPick=""; selectedTeams=selectedTeams.filter(t=>t.id!==id); previewOrder=null; }
function renderAvailableTeams(){
  const list=filteredPool(), need=desiredTeamCount();
  const ac=$("#availableCount"); if(ac) ac.textContent = `${list.length} filtrados`;
  if($("#availableTeams")) $("#availableTeams").innerHTML = list.map(t=>{
    const checked=isSelected(t.id);
    return `<button class="team-pick ${checked?"chosen":""}" data-toggle-team="${escapeAttr(t.id)}">
      <span class="pick-dot">${checked?"✓":"+"}</span>
      <div><strong>${teamNameWithCrest(t,{size:22})}</strong><small>${escapeHtml(t.source || "Meu time")}, força ${Number(t.power)||70}</small></div>
    </button>`;
  }).join("") || `<div class="team-row"><small>Nenhum time encontrado.</small></div>`;
}
// Ataque e defesa lado a lado. O atributo diz qual tela cuida da mudança.
function styleInputs(t,attribute){
  const field=(side,name,value)=>`<label class="power-edit">${name} <input type="number" min="1" max="100" inputmode="numeric" value="${value}" ${attribute}="${escapeAttr(t.id)}" data-side="${side}" /></label>`;
  return field("attack","Ataque",teamAttack(t))+field("defense","Defesa",teamDefense(t));
}
function renderSelected(){
  const need = desiredTeamCount();
  const countText = `${selectedTeams.length}/${need}`;
  const sc=$("#selectedCount"); if(sc) sc.textContent = `${selectedTeams.length} de ${need} times`;
  const mc=$("#manualSelectedCount"); if(mc) mc.textContent = countText;
  const full = selectedTeams.map(t=>`<div class="team-row selected-row style-row">
    <div><strong>${teamNameWithCrest(t,{size:22})}</strong><small>${escapeHtml(t.source || "personalizado")}</small></div>
    <button class="mini-danger" data-remove-team="${escapeAttr(t.id)}">Remover</button>
    <div class="style-fields"><label class="power-edit">Força <input type="number" min="1" max="100" inputmode="numeric" value="${Number(t.power)||70}" data-power-team="${escapeAttr(t.id)}" /></label>${styleInputs(t,"data-style-team")}</div>
  </div>`).join("") || `<div class="team-row"><small>Nenhum time selecionado.</small></div>`;
  $("#selectedTeams").innerHTML=selectedTeams.map(t=>`<span title="${escapeAttr(t.name)}">${teamCrest(t,30)}<span class="sr">${escapeHtml(t.name)}</span></span>`).join("") || `<small>Nenhum time escolhido.</small>`;
  const mst=$("#manualSelectedTeams"); if(mst) mst.innerHTML = full;
  renderAvailableTeams();
  renderDrawPreview();
  renderCreate();
}
// ---------- Criar copa ou torneio: formato, times e conferir ----------
let createStep=1;
let createReady=false;       // veio de um torneio pronto: voltar leva à primeira escolha
let quickPick="strongest";   // a montagem rápida em uso, refeita quando muda a quantidade ou a lista; "" quando a pessoa escolheu à mão
const QUICK_PICKS={strongest:()=>pickStrongest(),random:()=>pickRandom(),balanced:()=>pickBalanced()};
function useQuickPick(kind){ quickPick=kind; QUICK_PICKS[kind](); }
function repick(){ if(quickPick) QUICK_PICKS[quickPick](); }
function startCreate(){
  // Depois de uma edição, os times e o nome dela não passam para o torneio avulso.
  if(currentSaveMode()==="history"){ $('input[name="saveMode"][value="single"]').checked=true; selectedTeams=[]; manualGroups=null; quickPick="strongest"; $("#editionName").value=""; }
  createStep=1; createReady=false; closeCreatePanels(); go("create");
}
function showCreateStep(step){ createStep=step; closeCreatePanels(); renderCreate(); window.scrollTo(0,0); }
function chooseFormat(format){
  const select=$("#formatSelect"), changed=select.value!==format;
  select.value=format; if(changed) select.onchange();
  // O nome e as regras de um torneio pronto não passam para o que a pessoa vai montar.
  if(createReady && currentSaveMode()==="single"){ $("#championshipName").value="Liga Mundial"; $("#knockoutLegs").value="single"; $("#groupTurns").value="single"; $("#leagueTurns").value="single"; renderCompetitionTemplateSuggestion(); }
  createReady=false;
  if(quickPick && selectedTeams.length!==desiredTeamCount() || !selectedTeams.length){ quickPick ||= "strongest"; repick(); }
  showCreateStep(2);
}
function chooseReady(key){
  const template=COMPETITION_TEMPLATES.find(x=>x.key===key);
  if(currentSaveMode()==="single") $("#championshipName").value=template.title;
  applyCompetitionTemplate(template,{silent:true}); createReady=true;
  showCreateStep(3);
}
function closeCreatePanels(){ $$("[data-create-panel]").forEach(x=>{ x.hidden=true; }); }
function toggleCreatePanel(key){
  const panel=$(`[data-create-panel="${key}"]`), open=panel.hidden;
  closeCreatePanels(); panel.hidden=!open; renderCreate();
}
function rulesText(c){
  const legs=c.legs==="two"?"ida e volta":"jogo único";
  return c.format==="league" ? (c.leagueTurns==="double"?"Turno e returno":"Turno único") : c.format==="playoffs" ? legs[0].toUpperCase()+legs.slice(1) : `${plural(c.groupCount,"grupo","grupos")} de até ${c.groupSize}, ${c.qualifiersPerGroup===1?"passa 1":`passam ${c.qualifiersPerGroup}`}, ${legs}`;
}
function renderCreate(){
  $$("[data-create-step]").forEach(x=>{ x.hidden=Number(x.dataset.createStep)!==createStep; });
  $$("[data-create-open]").forEach(b=>{ const open=!$(`[data-create-panel="${b.dataset.createOpen}"]`).hidden; b.textContent=open?"Pronto":"Mudar"; b.setAttribute("aria-expanded",String(open)); });
  Object.entries({strongest:"#pickStrongest",random:"#pickRandom",balanced:"#pickBalanced"}).forEach(([k,sel])=>{ $(sel).classList.toggle("active",quickPick===k); $(sel).setAttribute("aria-pressed",String(quickPick===k)); });
  const c=cfg(), missing=c.teamCount-selectedTeams.length, next=$("#createNext");
  $("#createDock").hidden=createStep===1;
  next.textContent=missing>0 ? pool().some(t=>!isSelected(t.id)) ? `Completar com ${plural(missing,"time","times")}` : missing===1 ? "Falta 1 time" : `Faltam ${missing} times` : createStep===2 ? "Continuar" : "Começar";
  if(createStep===1 && !$("#readyList").children.length) $("#readyList").innerHTML=COMPETITION_TEMPLATES.map(t=>readyRow(`data-ready="${t.key}"`,t.title,`${formatLabel(t.format).replace(" + "," e ")}, ${t.teamCount} times`,packs[t.packs[0]].teams)).join("");
  if(createStep!==3) return;
  $("#createTitle").textContent=c.championshipName;
  $("#createCrests").innerHTML=[...selectedTeams].sort((a,b)=>b.power-a.power).slice(0,7).map(t=>teamCrest(t,30)).join("");
  const text={name:[c.championshipName,c.customEditionName || (c.saveMode==="history"?c.seasonName:"")].filter(Boolean).join(", "),format:formatLabel(c.format).replace(" + "," e "),teams:plural(c.teamCount,"time","times"),rules:rulesText(c)};
  Object.entries(text).forEach(([k,v])=>{ $(`#sum-${k}`).textContent=v; });
  $("#openGroupBuilder").hidden=c.format!=="groups";
}
// Uma liga ou um torneio pronto, com três escudos.
function readyRow(attribute,name,sub,teams){
  return `<button class="ready-row" ${attribute}><span class="ready-crests">${teams.slice(0,3).map(([x,,short,crest])=>teamCrest({name:x,short,crest},26)).join("")}</span><span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(sub)}</small></span>${CHEVRON}</button>`;
}
function createNext(){
  const missing=desiredTeamCount()-selectedTeams.length;
  if(missing>0){
    if(pool().some(t=>!isSelected(t.id))) fillMissing("strongest");
    else{ if(createStep===3) showCreateStep(2); toast("As listas marcadas não têm times suficientes. Marque outra lista."); }
    return;
  }
  if(createStep===2) showCreateStep(3); else generateTournament();
}
function renderCustomTeams(){
  $("#customTeamList").innerHTML = data.customTeams.map((t,i)=>`<div class="team-row"><div><strong>${teamNameWithCrest(t,{size:22})}</strong><small>Time criado, força ${Number(t.power)||70}${cleanShort(t.short)?`, sigla ${cleanShort(t.short)}`:""}${teamCrestUrl(t)?", escudo importado":""}</small></div><button class="danger mini-danger" data-delete-custom="${i}">Apagar</button></div>`).join("") || `<div class="team-row"><small>Nenhum time criado.</small></div>`;
}

function renderCustomPacks(){
  const box=$("#customPackList"); if(!box) return;
  box.innerHTML=(data.customPacks||[]).map(p=>`<div class="team-row"><div><strong>${escapeHtml(p.name)}</strong><small>${p.teams.length} times</small></div><button class="danger mini-danger" data-delete-pack="${escapeAttr(p.id)}">Apagar</button></div>`).join("") || `<div class="team-row"><small>Nenhum pacote criado.</small></div>`;
}
function addCustomPack(){
  const name=$("#customPackName")?.value.trim();
  const raw=$("#customPackTeams")?.value.trim();
  if(!name || !raw){ alert("Informe o nome do pacote e os times."); return; }
  const teams=raw.split(/\n+/).map(line=>{
    const [n,p,short,crest]=line.split(",").map(x=>x?.trim());
    if(n && crest) data.crests[n]=crest;
    return n ? {name:n, power:clamp(Number(p)||70,1,100), short:cleanShort(short), crest:crest||""} : null;
  }).filter(Boolean);
  if(!teams.length){ alert("Adicione pelo menos um time."); return; }
  data.customPacks ||= [];
  data.customPacks.push({id:"pack_"+slug(name)+"_"+Date.now(), name, teams});
  $("#customPackName").value=""; $("#customPackTeams").value="";
  save(); renderAll();
}

function teamCountOptionsForFormat(format){
  if(format==="league") return Array.from({length:21},(_,i)=>i+4); // 4 a 24
  return Array.from({length:63},(_,i)=>i+2); // mata-mata/grupos: 2 a 64, sem pular tamanhos
}
function refreshTeamCountOptions(){
  const sel=$("#teamCount"); if(!sel) return;
  const f=$("#formatSelect")?.value || "playoffs";
  const current=Number(sel.value)||16;
  const opts=teamCountOptionsForFormat(f);
  let next=opts.includes(current) ? current : opts.at(-1);
  if(f==="league" && next>24) next=24;
  sel.innerHTML=opts.map(n=>`<option value="${n}" ${n===next?"selected":""}>${n}</option>`).join("");
  sel.value=String(next);
  const selectionLimit = f==="groups" ? Math.max(next, getInputNumber("groupCount",4)*getInputNumber("groupSize",4)) : next;
  if(selectedTeams.length>selectionLimit) selectedTeams=selectedTeams.slice(0,selectionLimit);
  renderSelected();
}
function toggleRuleVisibility(){
  refreshTeamCountOptions();
  const f=$("#formatSelect").value;
  $$("[data-rule-for]").forEach(el=>{
    const applies=el.dataset.ruleFor.split(" ").includes("all") || el.dataset.ruleFor.split(" ").includes(f);
    el.hidden=!applies;
  });
  const hints={
    playoffs:"Modelo de eliminação direta. Ideal para copas rápidas.",
    groups:"Grupos primeiro, mata-mata depois. Ideal para Mundial, Champions clássica e torneios mistos.",
    clubWorldCup:"Modelo de clubes globais com grupos e mata-mata.",
    league:"Todos contra todos em pontos corridos."
  };
  const hint=$("#ruleHint"); if(hint) hint.textContent=hints[f]||"ajustadas pelo modelo";
  renderDrawPreview();
}
// Ao escolher 48 times em grupos, começa no formato da Copa; o tamanho pode ser mudado depois.
function suggestCup48(){ if($("#formatSelect").value==="groups" && desiredTeamCount()===48) $("#groupSize").value="4"; }

function pickStrongest(){ const need=desiredTeamCount(); selectedTeams = pool().sort((a,b)=>b.power-a.power).slice(0,need); previewOrder=null; renderSelected(); }
function pickRandom(){ const need=desiredTeamCount(); selectedTeams = shuffle(pool()).slice(0,need); previewOrder=null; renderSelected(); }
function pickBalanced(){
  const need=desiredTeamCount(), sorted=pool().sort((a,b)=>b.power-a.power);
  const tiers=[sorted.slice(0,Math.ceil(sorted.length*.25)),sorted.slice(Math.ceil(sorted.length*.25),Math.ceil(sorted.length*.55)),sorted.slice(Math.ceil(sorted.length*.55),Math.ceil(sorted.length*.8)),sorted.slice(Math.ceil(sorted.length*.8))].map(shuffle);
  const quota=[Math.ceil(need*.30),Math.ceil(need*.35),Math.ceil(need*.25),need];
  const out=[]; tiers.forEach((tier,i)=>out.push(...tier.slice(0,quota[i])));
  selectedTeams = shuffle([...new Map(out.map(t=>[t.id,t])).values()]).slice(0,need);
  while(selectedTeams.length<need && sorted.length>selectedTeams.length){ const next=shuffle(sorted).find(t=>!selectedTeams.some(x=>x.id===t.id)); if(!next) break; selectedTeams.push(next); }
  previewOrder=null; renderSelected();
}
function fillMissing(mode="random"){
  const need=desiredTeamCount();
  const candidates=(mode==="strongest"?pool().sort((a,b)=>b.power-a.power):shuffle(pool())).filter(t=>!isSelected(t.id));
  for(const t of candidates){ if(selectedTeams.length>=need) break; selectedTeams.push({...t}); }
  previewOrder=null; renderSelected();
}
function selectVisibleTeams(){
  const need=desiredTeamCount();
  for(const t of filteredPool()){ if(selectedTeams.length>=need) break; addTeam(t); }
  renderSelected();
}
function applyQuotas(){
  const need=desiredTeamCount();
  selectedTeams=[];
  $$("[data-quota]").forEach(inp=>{
    const key=inp.dataset.quota, count=Math.max(0,Number(inp.value)||0);
    const pack=allPacks()[key]; if(!pack) return; const chosen=shuffle(pack.teams.map(([name,power,short])=>team(name,power,pack.name,short))).slice(0,count);
    chosen.forEach(t=>{ if(selectedTeams.length<need && !isSelected(t.id)) selectedTeams.push(t); });
  });
  previewOrder=null; renderSelected();
}

function clearManualGroupsIfAny(){
  const hadTeams=manualGroups?.some(g=>g.length);
  manualGroups=null;
  if(hadTeams) toast("A montagem manual dos grupos foi limpa, porque o formato mudou.");
}
function templateSourceName(){
  const saveMode=currentSaveMode?.() || "single";
  if(saveMode==="history"){
    const id=$("#competitionSelect")?.value;
    const c=data.competitions.find(x=>x.id===id);
    return c?.name || $("#championshipName")?.value || "";
  }
  return $("#championshipName")?.value || "";
}
function renderCompetitionTemplateSuggestion(){
  const box=$("#templateSuggestion"); if(!box) return;
  const template=resolveCompetitionTemplate(templateSourceName());
  if(!template){ box.hidden=true; return; }
  box.hidden=false;
  const title=$("#templateSuggestionTitle"), text=$("#templateSuggestionText");
  if(title) title.textContent=template.title;
  if(text) text.textContent=`${template.hint} Código football-data.org: ${template.footballDataCode || "sem código oficial"}.`;
  const code=$("#footballDataCompetitionCode");
  if(code && template.footballDataCode && !code.value.trim()) code.value=template.footballDataCode;
}
function setIfExists(id,value){
  const el=$("#"+id);
  if(!el || value===undefined || value===null) return;
  el.value=String(value);
  el.dispatchEvent(new Event("input",{bubbles:true}));
}
function setCheckedIfExists(id,value){
  const el=$("#"+id);
  if(!el || value===undefined || value===null) return;
  el.checked=!!value;
}
function applyCompetitionTemplate(template, opts={}){
  if(!template) return false;
  setIfExists("formatSelect",template.format);
  refreshTeamCountOptions();
  setIfExists("teamCount",template.teamCount);
  refreshTeamCountOptions();
  if(template.groupCount) setIfExists("groupCount",template.groupCount);
  if(template.groupSize) setIfExists("groupSize",template.groupSize);
  if(template.qualifiersPerGroup!==undefined) setIfExists("qualifiersPerGroup",template.qualifiersPerGroup);
  if(template.bestExtraQualifiers!==undefined) setIfExists("bestExtraQualifiers",template.bestExtraQualifiers);
  if(template.groupTurns) setIfExists("groupTurns",template.groupTurns);
  if(template.legs) setIfExists("knockoutLegs",template.legs);
  if(template.finalRule) setIfExists("finalRule",template.finalRule);
  if(template.leagueTurns) setIfExists("leagueTurns",template.leagueTurns);
  if(template.divisionTier) setIfExists("divisionTier",template.divisionTier);
  if(template.promotedCount!==undefined) setIfExists("promotedCount",template.promotedCount);
  if(template.relegatedCount!==undefined) setIfExists("relegatedCount",template.relegatedCount);
  if(template.tiePreset) setIfExists("tiePreset",template.tiePreset);
  setCheckedIfExists("extraTime",template.extraTime);
  setCheckedIfExists("penalties",template.penalties);
  setCheckedIfExists("awayGoals",template.awayGoals);
  selectedPacks=new Set((template.packs||[]).filter(k=>packs[k] || data.customPacks?.some(p=>p.id===k)));
  selectedTeams=[];
  manualGroups=null;
  previewOrder=null;
  refreshTeamCountOptions();
  const need=desiredTeamCount();
  quickPick="strongest";
  selectedTeams=pool().sort((a,b)=>b.power-a.power || a.name.localeCompare(b.name)).slice(0,need).map(t=>({...t}));
  const code=$("#footballDataCompetitionCode");
  if(code && template.footballDataCode) code.value=template.footballDataCode;
  toggleRuleVisibility();
  renderAll();
  if(!opts.silent) toast(`Regras e times de ${template.title} em uso.`);
  return true;
}
function applyTemplateFromName(silent=false){
  const template=resolveCompetitionTemplate(templateSourceName());
  if(!template) return false;
  return applyCompetitionTemplate(template,{silent});
}
function renderFootballDataSettings(){
  const token=$("#footballDataToken");
  const status=$("#footballDataStatus");
  const code=$("#footballDataCompetitionCode");
  if(token && document.activeElement!==token) token.value=data.footballDataToken||"";
  if(status) status.textContent=data.footballDataToken ? "Token configurado. Use Buscar times/escudos para trazer os times de uma competição." : "Token não configurado. Os times dos pacotes já têm escudo sem ele.";
  const template=resolveCompetitionTemplate(templateSourceName());
  if(code && template?.footballDataCode && !code.value.trim()) code.value=template.footballDataCode;
  renderCompetitionTemplateSuggestion();
}
function saveFootballDataToken(){
  const token=($("#footballDataToken")?.value||"").trim();
  data.footballDataToken=token;
  if(token) localStorage.setItem("brocket-football-data-token",token);
  else localStorage.removeItem("brocket-football-data-token");
  save();
  renderFootballDataSettings();
}
function clearFootballDataToken(){
  data.footballDataToken="";
  localStorage.removeItem("brocket-football-data-token");
  const input=$("#footballDataToken"); if(input) input.value="";
  save();
  renderFootballDataSettings();
}
async function fetchFootballDataForCurrentTemplate(){
  const status=$("#footballDataStatus");
  try{
    const template=resolveCompetitionTemplate(templateSourceName());
    const code=($("#footballDataCompetitionCode")?.value||template?.footballDataCode||"").trim().toUpperCase();
    if(!code){ alert("Informe o código da competição, ex: CL, PL, PD, SA, BL1, FL1, WC."); return; }
    if(status) status.textContent=`Buscando ${code} no football-data.org...`;
    let compName=template?.title || code;
    try{ const comp=await fetchFootballOrgCompetition(code); compName=comp.name || compName; }catch(e){}
    const teams=await fetchFootballOrgTeams(code);
    // Procura os times só nas listas do modelo, porque siglas se repetem entre países.
    const known=(template?.packs||[]).flatMap(k=>packs[k].teams).map(([name,power,short])=>({name,power,short}));
    const pack=applyOfficialCrestsToPack(compName,teams,known);
    if(!pack) throw new Error("Nenhum time retornado pela API.");
    if(selectedTeams.length){
      // Já há times escolhidos: eles ficam, só ganham os escudos.
      selectedTeams.forEach(t=>{ if(data.crests[t.name]) t.crest=data.crests[t.name]; });
      previewOrder=null; save(); renderAll();
      if(status) status.textContent=`Escudos de ${compName} atualizados.`;
      alert(`Escudos de ${compName} atualizados. Os times escolhidos continuam os mesmos, e o pacote "${pack.name}" ficou na lista.`);
      return;
    }
    selectedPacks=new Set([pack.id]);
    const desired=Math.min(pack.teams.length, Number($("#teamCount")?.value)||pack.teams.length);
    if($("#teamCount")) $("#teamCount").value=String(desired);
    selectedTeams=pack.teams.slice(0,desired).map(t=>({...t}));
    previewOrder=null;
    manualGroups=null;
    save();
    renderAll();
    if(status) status.textContent=`Importado: ${pack.teams.length} times/escudos de ${compName}.`;
    alert(`Times/escudos importados de ${compName}.`);
  }catch(err){
    if(status) status.textContent=`Falha: ${err.message}`;
    alert(`Não consegui buscar no football-data.org: ${err.message}`);
  }
}

function cfg(){
  const format=$("#formatSelect").value;
  let teamCount=desiredTeamCount();
  if(format==="league" && teamCount>24) teamCount=24;
  const selectedGroupSize=getInputNumber("groupSize",4)||4;
  const selectedGroupCount=getInputNumber("groupCount",Math.ceil(teamCount/selectedGroupSize));
  // 0.8.4 final: em grupos, calcula grupos suficientes para comportar a quantidade exata escolhida.
  // Ex.: 31 times + 4 por grupo = 8 grupos, com folgas quando necessário.
  const groupCount = format==="groups" ? groupCountFor(teamCount,selectedGroupSize,selectedGroupCount) : 0;
  const copa48 = format==="groups" && teamCount===48 && groupCount===12 && selectedGroupSize===4;
  const saveMode=document.querySelector('input[name="saveMode"]:checked')?.value || "single";
  const competitionId=$("#competitionSelect")?.value || "";
  const selectedCompetition=data.competitions.find(x=>x.id===competitionId);
  const rawChampionshipName=optionValue("championshipName","").trim();
  const championshipName=(saveMode==="history" && selectedCompetition) ? selectedCompetition.name : (rawChampionshipName || "Liga Mundial");
  const customEditionName=optionValue("editionName","").trim();
  const divisionName=optionValue("divisionName","").trim();
  const seasonName=customEditionName || (saveMode==="history" && selectedCompetition ? nextEditionName(selectedCompetition) : "Temporada 1");
  const template=resolveCompetitionTemplate(championshipName);
  const temp={championshipName, divisionName, seasonName, customEditionName};
  return { id:uid(), name: autoEditionName(temp), championshipName, templateKey:template?.key||"", templateTitle:template?.title||"", customEditionName, seasonName, divisionName, divisionTier:optionValue("divisionTier","top"), promotedCount:getInputNumber("promotedCount",0), relegatedCount:getInputNumber("relegatedCount",0), saveMode, competitionId, format, teamCount, legs:$("#knockoutLegs").value, finalRule:$("#finalRule").value, upset:$("#upsetLevel").value, realism:$("#scoreRealism").value, extraTime:$("#extraTime").checked, penalties:$("#penalties").checked, awayGoals:$("#awayGoals").checked, leagueTurns:$("#leagueTurns").value, groupTurns:$("#groupTurns").value, groupCount, groupSize:copa48?4:selectedGroupSize, qualifiersPerGroup:getInputNumber("qualifiersPerGroup",2), bestExtraQualifiers:copa48?8:getInputNumber("bestExtraQualifiers",0), groupRelegatedCount:getInputNumber("groupRelegatedCount",0), bracketShuffle:$("#bracketShuffle").value, groupShuffle:$("#groupShuffle").value || "pots", tiePreset:$("#tiePreset")?.value || "brasileirao" };
}
function generateTournament(){
  const c=cfg();
  if(c.format==="league" && c.teamCount>24){ alert("Pontos corridos permite até 24 times."); refreshTeamCountOptions(); return; }
  if(c.saveMode==="history" && !c.competitionId){ alert("Crie ou selecione um campeonato para salvar no histórico."); return; }
  if(selectedTeams.length<c.teamCount){ alert(`Selecione ${c.teamCount} times.`); return; }
  const running=data.activeTournament;
  if(running && running.status!=="finished" && tournamentStarted(running) && !confirm(`"${running.cfg.championshipName||running.cfg.name}" ainda não terminou. Criar outro torneio apaga esse. Continuar?`)) return;
  // 0.8.4: montagem manual parcial é permitida; o Brocket completa as vagas restantes automaticamente.
  const teams=compactCrests(getPreviewOrder(c).slice(0,c.teamCount).map(t=>({...t})),data.crests);
  const t = { id:uid(), cfg:c, teams, status:"running", saved:false, champion:null, runnerUp:null, groups:[], knockout:[], league:null, currentStage:"", createdAt:new Date().toISOString() };
  if(c.format==="league") setupLeague(t);
  else if(c.format==="playoffs") setupKnockout(t, teams);
  else setupGroups(t,manualGroups);
  resetTournamentView();
  data.openSeason=null; data.activeTournament=t; seasonYear=null; justPlayed=false; save(); go("tournament");
}
function getPreviewOrder(c=cfg()){
  const need=c.teamCount;
  // Só sorteia de novo se mudarem os times ou uma regra que afeta o sorteio.
  const rules=[c.format,c.bracketShuffle,c.groupShuffle,c.groupCount,c.groupSize].join();
  if(previewOrder && previewRules===rules && previewOrder.length===need && previewOrder.every((t,i)=>selectedTeams.some(x=>x.id===t.id))) return previewOrder;
  let teams=selectedTeams.slice(0,need).map(t=>({...t}));
  if(c.format==="playoffs") teams=orderForBracket(teams,c);
  else if(c.format==="groups" || c.format==="clubWorldCup") teams=orderForGroups(teams,c);
  else teams=shuffle(teams);
  previewOrder=teams; previewRules=rules;
  return teams;
}
function reshufflePreview(){ previewSeed++; previewOrder=null; renderDrawPreview(); }
function previewAdjustmentText(c, ordered, groups){
  if(c.format!=="groups") return "";
  const classified=qualifiedCount(groups.map(g=>g.length),c), direct=qualifiedCount(groups.map(g=>g.length),{...c,bestExtraQualifiers:0});
  if(Number(c.teamCount)===48 && Number(c.groupSize)===4 && Number(c.groupCount)===12){
    return `<div class="preview-card auto-adjust"><strong>Formato Copa 48 aplicado</strong><small>12 grupos de 4.</small><small>Classificam ${c.qualifiersPerGroup} por grupo + ${classified-direct} melhores campanhas.</small><small>Mata-mata começa com ${classified} times.</small></div>`;
  }
  const rest=(Number(c.groupSize)||4)%2 ? `<small>Grupos ímpares: uma equipe descansa por rodada.</small>` : "";
  const potHint=c.groupShuffle==="pots" ? `<small>Sorteio por potes, conforme a força.</small>` : "";
  if(isPowerOfTwo(classified)) return (rest||potHint) ? `<div class="preview-card auto-adjust"><strong>${potHint?"Sorteio por potes":"Descanso automático"}</strong>${potHint}${rest}</div>` : "";
  const target=prevPowerOfTwo(classified), prelimMatches=classified-target, prelimTeams=prelimMatches*2, byes=classified-prelimTeams;
  return `<div class="preview-card auto-adjust"><strong>Ajuste automático do mata-mata</strong><small>${classified} classificados não fecham uma chave perfeita.</small><small>${byes} melhores campanhas entram direto.</small><small>${prelimTeams} piores campanhas jogam Rodada preliminar.</small>${rest}</div>`;
}
function renderDrawPreview(){
  const box=$("#drawPreview"); if(!box) return;
  const c=cfg(), need=c.teamCount;
  if(selectedTeams.length<need){ box.innerHTML=`<div class="empty-inline">Selecione ${need} times para ver a prévia.</div>`; return; }
  const ordered=getPreviewOrder(c);
  if(c.format==="groups" || c.format==="clubWorldCup"){
    const groups=completeManualGroups(ordered,c,manualGroups);
    box.innerHTML=`<div class="preview-grid">${groups.map((g,i)=>`<div class="preview-card"><strong>Grupo ${String.fromCharCode(65+i)}</strong>${g.map(t=>teamNameWithCrest(t,{size:18})).join("")}</div>`).join("")}${previewAdjustmentText(c,ordered,groups)}</div>`;
  }else if(c.format==="playoffs"){
    const {byes,prelim}=splitPreliminary(ordered), card=(title,list)=>`<div class="preview-card"><strong>${title}</strong>${list.map(t=>teamNameWithCrest(t,{size:18})).join("")}</div>`;
    const adj=byes.length?`<div class="preview-card auto-adjust"><strong>Rodada preliminar</strong><small>${ordered.length} times não fecham chave perfeita.</small><small>${byes.length===1?"1 time entra":`${byes.length} times entram`} direto na fase seguinte e ${prelim.length} jogam a preliminar.</small></div>`:"";
    box.innerHTML=`<div class="preview-grid">${adj}${byes.length?card(byes.length===1?"Entra direto":"Entram direto",byes):""}${sequentialPairs(prelim).map((p,i)=>card(byes.length?`Preliminar ${i+1}`:`Jogo ${i+1}`,p)).join("")}</div>`;
  }else{
    const rounds=(ordered.length%2?ordered.length:ordered.length-1)*(c.leagueTurns==="double"?2:1);
    box.innerHTML=`<div class="preview-grid"><div class="preview-card"><strong>Liga</strong><small>${ordered.length} times em tabela de pontos corridos</small><small>${c.leagueTurns==="double"?"Turno e returno":"Turno único"}: ${rounds} rodadas</small></div></div>`;
  }
}
function simulateNext(){ const t=currentTournament(); const m=t && nextPlayable(t); if(m) simulateMatches(t,[m]); }
function simulateRound(){
  const t=currentTournament(); if(!t) return;
  const s=openSeasonData();
  simulateMatches(t,currentRoundMatches(t),s && t.league ? ()=>playDivisionRound(s,t) : undefined);
}
function simulateAll(){
  const t=currentTournament(); if(!t || t.status==="finished") return;
  const left=allTournamentMatches(t).filter(m=>!m.played).length;
  if(!confirm(t.currentStage==="knockout"||t.groups.length||t.cfg.leagueQualifiers ? "Jogar todas as partidas até o campeão?" : `Jogar ${left===1?"o jogo que falta":`os ${left} jogos que faltam`} até o campeão?`)) return;
  playAll(t);
  resetTournamentView();
  commitTournament(t);
}
function simulateMatch(id){
  const t=currentTournament();
  simulateMatches(t,t ? allTournamentMatches(t).filter(m=>m.id===id && !m.played) : []);
}
function simulateGroup(groupName){
  const t=currentTournament();
  if(t?.currentStage!=="groups") return;
  simulateMatches(t,t.groups.find(g=>g.name===groupName)?.matches.filter(m=>!m.played)||[]);
}
function renderManualGroups(){
  const area=$("#manualGroupsArea"); if(!area) return;
  const c=cfg(); const teams=getPreviewOrder(c).slice(0,c.teamCount);
  const count=Number(c.groupCount)||Math.ceil(c.teamCount/c.groupSize);
  $("#groupBuilderCount").textContent=`${teams.length} times, ${count} grupos de ${c.groupSize}`;
  if(c.format!=="groups"){
    area.innerHTML=`<div class="empty-card"><strong>Montagem manual disponível apenas em grupos</strong><small>Volte e escolha Grupos + mata-mata.</small></div>`;
    return;
  }
  if(!manualGroups || manualGroups.length!==count){
    manualGroups=Array.from({length:count},()=>[]);
  }
  const allowedIds=new Set(teams.map(t=>t.id));
  manualGroups=manualGroups.map(g=>g.filter(t=>allowedIds.has(t.id)));
  const seen=new Set();
  manualGroups=manualGroups.map(g=>g.filter(t=>{ if(seen.has(t.id)) return false; seen.add(t.id); return true; }));
  const assigned=new Set(manualGroups.flat().map(t=>t.id));
  const free=teams.filter(t=>!assigned.has(t.id));
  const full=manualGroups.flat().length===teams.length;
  const hint=full ? `<div class="auto-adjust-note ok-note"><strong>Grupos completos.</strong> Você já pode gerar o torneio.</div>` : `<div class="auto-adjust-note"><strong>Montagem manual parcial</strong><br>Você pode travar alguns times nos grupos e gerar mesmo assim. O Brocket completa as vagas restantes automaticamente.</div>`;
  area.innerHTML=`${hint}<div class="manual-groups-grid">${manualGroups.map((g,i)=>`<div class="group-card manual-group-card ${g.length===Number(c.groupSize)?"complete":"incomplete"}"><h3>Grupo ${String.fromCharCode(65+i)} <small>${g.length}/${c.groupSize}</small></h3>${g.map(t=>`<div class="team-row">${teamNameWithCrest(t)}<button class="mini-danger" data-remove-from-group="${escapeAttr(t.id)}">Remover</button></div>`).join("") || `<small>Sem times.</small>`}${g.length<Number(c.groupSize) && free.length?`<select data-add-to-group="${i}"><option value="">Adicionar time...</option>${free.map(t=>`<option value="${escapeAttr(t.id)}">${escapeHtml(t.name)}</option>`).join("")}</select>`:""}</div>`).join("")}</div>`;
}
function autoFillManualGroups(){ const c=cfg(); manualGroups=splitIntoGroups(getPreviewOrder(c).slice(0,c.teamCount),c.groupCount||1); renderManualGroups(); }
function clearManualGroups(){ manualGroups=null; renderManualGroups(); }

// Apaga o torneio aberto fora das temporadas. Se ele já virou edição de um campeonato, a edição sai junto.
function deleteActiveTournament(){
  const t=data.activeTournament; if(!t) return;
  const c=historyOf(t), e=savedEdition(t), name=t.cfg.championshipName||t.cfg.name;
  const text=e ? `Apagar esta edição de "${c.name}"?\n\nOs resultados dela saem também das estatísticas. O campeonato continua na lista.`
    : c ? `Apagar a edição em andamento de "${c.name}"?\n\nO campeonato e as edições encerradas continuam.` : `Apagar o torneio "${name}"?`;
  if(!confirm(text)) return;
  if(e) removeEdition(c,e.id);
  data.activeTournament=null;
  resetTournamentView(); save(); go("home");
  toast(c ? "Edição apagada." : "Torneio apagado.");
}

function openManualResult(id){
  const t=currentTournament(); if(!t) return;
  const m=allTournamentMatches(t).find(x=>x.id===id); if(!m) return;
  editingMatchId=id;
  closeMatch();
  const twoLegs=isTwoLegged(t,m), home=m.home.name, away=m.away.name;
  $("#manualMatchTitle").textContent=`${home} x ${away}`;
  // Mandante e visitante trocam de lado na volta.
  [["manualHomeGoals",twoLegs?`Ida: ${home}`:"Gols mandante",twoLegs?m.legs?.[0].homeGoals:m.homeGoals],
   ["manualAwayGoals",twoLegs?`Ida: ${away}`:"Gols visitante",twoLegs?m.legs?.[0].awayGoals:m.awayGoals],
   ["manualLeg2Home",`Volta: ${away} (em casa)`,m.legs?.[1]?.homeGoals],
   ["manualLeg2Away",`Volta: ${home} (fora)`,m.legs?.[1]?.awayGoals]].forEach(([field,text,value])=>{
    $(`#${field}Label`).textContent=text;
    $(`#${field}`).value=value||0;
  });
  $("#manualHomePens").value=m.pens?.a||0;
  $("#manualAwayPens").value=m.pens?.b||0;
  $("#manualWinner").innerHTML=[m.home,m.away].map(x=>`<option value="${escapeAttr(x.id)}">${escapeHtml(x.name)}</option>`).join("");
  $("#manualWinner").value=m.winner?.id || m.home.id;
  $("#manualDecision").value=m.pens && (m.meta||"").includes("A.P.") ? "ap_pens" : m.pens ? "pens" : (m.meta||"").includes("A.P.") ? "ap" : "normal";
  syncManualForm();
  $("#manualResultModal").hidden=false;
}
function closeManualResult(){ $("#manualResultModal").hidden=true; editingMatchId=null; }
function saveManualResult(){
  const t=currentTournament(); if(!t || !editingMatchId) return;
  const m=allTournamentMatches(t).find(x=>x.id===editingMatchId); if(!m) return;
  // Trabalha em uma cópia: se a pessoa desistir, nada mudou.
  const draft=structuredClone(t);
  const out=applyManualResult(draft,m.id,manualInput(m));
  if(out.error){ alert(out.error); return; }
  if(out.discarded){
    const history=savedEdition(t) ? " A edição salva no histórico será atualizada quando o torneio terminar de novo." : "";
    const redo=out.discarded===1 ? "1 partida já jogada das fases seguintes será refeita." : `${out.discarded} partidas já jogadas das fases seguintes serão refeitas.`;
    if(!confirm(`Este resultado muda quem avança. ${redo}${history} Continuar?`)) return;
  }
  setCurrentTournament(draft);
  const round=draft.league?.rounds.findIndex(r=>r.matches.some(x=>x.id===m.id));
  if(round>=0) selectedRound=round;
  closeManualResult();
  commitTournament(draft);
}
function rankCard(title,obj,one,many,asc=false){ const rows=rankEntries(obj,asc).slice(0,6).map(([n,v],i)=>`<div class="rank-row"><span class="rank-team"><i>${i+1}</i>${teamLink(namedTeam(n),20)}</span><strong>${plural(v,one,many)}</strong></div>`).join("") || `<small class="muted">Sem dados ainda.</small>`; return `<div class="stat-card"><h3>${title}</h3>${rows}</div>`; }
function feature(title,value,sub=""){ return `<div class="stat-card featured"><small>${title}</small><strong>${escapeHtml(value||"—")}</strong><span>${sub}</span></div>`; }
function featureTeam(title,name){ return name==="—" ? feature(title,name) : `<div class="stat-card featured"><small>${title}</small><strong>${teamLink(namedTeam(name),26)}</strong></div>`; }
function matchText(m){ return m?`${m.home} ${m.homeGoals} x ${m.awayGoals} ${m.away}`:"—"; }
function deleteEdition(competitionId,id){
  const c=data.competitions.find(x=>x.id===competitionId); if(!c || !confirm("Apagar esta edição? Os resultados dela saem também das estatísticas.")) return;
  // Se era a edição na tela, mostra o que sobrou do campeonato.
  const shown=viewedEdition ? viewedEdition.editionId===id : !openSeasonData() && data.activeTournament?.editionId===id;
  removeEdition(c,id); save();
  if(shown && !leagueOf(c)){ const tab=tournamentTab; openCompetition(c.id); tournamentTab=tab; }
  renderAll(); toast("Edição apagada.");
}
function deleteCompetition(id){
  const c=data.competitions.find(x=>x.id===id); if(!c) return;
  const league=leagueOf(c);
  if(league){
    if(!confirm(`Apagar todas as edições encerradas de "${c.name}"?\n\nA competição continua em "${league.name}".`)) return;
    removeCompetition(c); save(); renderAll(); toast("Edições apagadas.");
    return;
  }
  const extra=[runningTournamentsOf(c).length&&"A edição em andamento também será apagada.",c.paused&&"As temporadas desligadas dele também, e não dará para ligar de novo."].filter(Boolean).join(" ");
  if(!confirm(`Apagar o campeonato "${c.name}" e todas as edições?${extra?`\n\n${extra}`:""}`)) return;
  removeCompetition(c);
  if(currentCompetitionId===c.id) currentCompetitionId=null;
  resetTournamentView(); save(); go("home"); toast("Campeonato apagado.");
}
function deleteSeason(id){
  const s=data.seasons.find(x=>x.id===id); if(!s) return;
  if(!confirm(`Apagar "${s.name}" inteiro? Todas as divisões, copas, edições e estatísticas dele serão perdidas.`)) return;
  removeSeason(s);
  leaveSeason(s); save(); go("home"); toast("Campeonato apagado.");
}

// ---------- Outra edição de um campeonato ----------
const RULE_FIELDS={format:"formatSelect",teamCount:"teamCount",legs:"knockoutLegs",upset:"upsetLevel",realism:"scoreRealism"};
const RULE_CHECKS=["extraTime","penalties","awayGoals"];
// Preenche a tela Criar com as regras e os times da última edição.
function fillCreateForm(c){
  const e=c.editions.at(-1);
  $('input[name="saveMode"][value="history"]').checked=true;
  currentCompetitionId=c.id; renderCompetitionSelect();
  createReady=false; quickPick=""; closeCreatePanels(); setIfExists("editionName","");
  if(!e || (e.teams||[]).length<2){
    // Campeonato novo: se o nome é de uma competição conhecida, já vem montado.
    quickPick="strongest"; createReady=applyTemplateFromName(true); return false;
  }
  const rules=editionRules(c,e), known=new Map([...Object.values(allPacks()).flatMap(p=>p.teams.map(([name,power,short,crest])=>team(name,power,p.name,short,crest))),...data.customTeams].map(t=>[t.name,t]));
  setIfExists("formatSelect",rules.format); refreshTeamCountOptions();
  Object.entries(rules).forEach(([k,v])=>RULE_CHECKS.includes(k) ? setCheckedIfExists(k,v) : setIfExists(RULE_FIELDS[k]||k,v));
  setIfExists("divisionName",rules.divisionName||"");
  setIfExists("editionName",nextEditionName(c));
  // Marca os pacotes de onde os times vieram, para dar para trocar um ou outro.
  const missing=new Set(e.teams);
  selectedPacks=new Set();
  Object.entries(allPacks()).forEach(([k,p])=>{ const own=p.teams.map(x=>x[0]).filter(x=>missing.has(x)); if(own.length){ selectedPacks.add(k); own.forEach(x=>missing.delete(x)); } });
  selectedTeams=e.teams.map(name=>({...(known.get(name)||team(name,70))}));
  manualGroups=null; previewOrder=null;
  toggleRuleVisibility();
  return true;
}
function playNextEdition(c){
  if(!fillCreateForm(c)){ createStep=createReady?3:1; go("create"); return; }
  seasonYear=null;
  generateTournament();
  $("#editionName").value="";
}

function deleteCustomTeam(index){ if(confirm("Apagar este time criado?")){ data.customTeams.splice(index,1); dropMissingTeams(); save(); renderAll(); } }

$("#toggleCompetitionForm").onclick=()=>{ showCompetitionForm($("#competitionForm").hidden); if(!$("#competitionForm").hidden) $("#newCompetitionName").focus(); };
$$("[data-crests]").forEach(x=>{ x.innerHTML=x.dataset.crests.split(",").map(name=>teamCrest({name},30)).join(""); });
$("#saveCompetition").onclick=()=>{
  const name=$("#newCompetitionName").value.trim(); if(!name){ alert("Dê um nome para o campeonato."); return; }
  const c={id:uid(),name,editions:[]};
  data.competitions.push(c); $("#newCompetitionName").value="";
  save(); openCompetition(c.id);
};
$("#addCustomTeam").onclick=addCustomTeam;
const bind=(sel,ev,fn)=>{ const el=$(sel); if(el) el[ev]=fn; };
bind("#pickStrongest","onclick",()=>useQuickPick("strongest")); bind("#pickRandom","onclick",()=>useQuickPick("random")); bind("#pickBalanced","onclick",()=>useQuickPick("balanced"));
bind("#clearTeams","onclick",()=>{quickPick=""; selectedTeams=[]; previewOrder=null; renderSelected();});
bind("#fillMissingRandom","onclick",()=>fillMissing("random")); bind("#fillMissingStrongest","onclick",()=>fillMissing("strongest")); bind("#selectVisible","onclick",selectVisibleTeams); bind("#applyQuotas","onclick",applyQuotas); bind("#reshufflePreview","onclick",reshufflePreview);
bind("#teamSearch","oninput",e=>{teamSearch=e.target.value; renderAvailableTeams();}); bind("#powerFilter","onchange",e=>{powerFilter=e.target.value; renderAvailableTeams();});
bind("#createNext","onclick",createNext);
bind("#championshipName","oninput",()=>{ renderCompetitionTemplateSuggestion(); renderCreate(); });
bind("#applyTemplateSuggestion","onclick",()=>applyTemplateFromName(false));
bind("#saveFootballDataToken","onclick",saveFootballDataToken);
bind("#clearFootballDataToken","onclick",clearFootballDataToken);
bind("#fetchFootballDataTeams","onclick",fetchFootballDataForCurrentTemplate);
bind("#fetchTemplateOfficialCrests","onclick",fetchFootballDataForCurrentTemplate);
bind("#formatSelect","onchange",()=>{ clearManualGroupsIfAny(); refreshTeamCountOptions(); suggestCup48(); toggleRuleVisibility(); }); bind("#teamCount","onchange",()=>{ clearManualGroupsIfAny(); suggestCup48(); selectedTeams=selectedTeams.slice(0,desiredTeamCount()); repick(); renderSelected(); });
bind("#competitionSelect","onchange",e=>{ currentCompetitionId=e.target.value; renderCompetitionTemplateSuggestion(); renderCreate(); });
document.addEventListener("change",e=>{
  const p=e.target.closest("[data-pack]"); if(p){ p.checked?selectedPacks.add(p.dataset.pack):selectedPacks.delete(p.dataset.pack); dropMissingTeams(); repick(); renderAll(); return; }
  const addGroup=e.target.closest("[data-add-to-group]"); if(addGroup && addGroup.value){ const t=getPreviewOrder(cfg()).find(x=>x.id===addGroup.value); if(t){ manualGroups.forEach(g=>{ const idx=g.findIndex(x=>x.id===t.id); if(idx>=0) g.splice(idx,1); }); manualGroups[Number(addGroup.dataset.addToGroup)].push(t); renderManualGroups(); } return; }
  const pow=e.target.closest("[data-power-team]"); if(pow){ const t=selectedTeams.find(x=>x.id===pow.dataset.powerTeam); if(t){ t.power=clamp(Number(pow.value)||70,1,100); previewOrder=null; renderSelected(); } return; }
  const style=e.target.closest("[data-style-team]"); if(style){ const t=selectedTeams.find(x=>x.id===style.dataset.styleTeam); if(t){ t.style=styleFor(t,style.dataset.side,style.value); const drawn=previewOrder?.find(x=>x.id===t.id); if(drawn) drawn.style=t.style; renderSelected(); } return; }
  if(["bracketShuffle","groupShuffle","groupTurns","groupSize","groupCount","qualifiersPerGroup","bestExtraQualifiers","groupRelegatedCount","leagueTurns","tiePreset","divisionTier","promotedCount","relegatedCount","divisionName","editionName","knockoutLegs"].includes(e.target.id)){ if(["groupSize","groupCount"].includes(e.target.id)) clearManualGroupsIfAny(); renderSelected(); }
  if(e.target.id==="championshipName"){ renderCompetitionTemplateSuggestion(); }
});
$$('input[name="saveMode"]').forEach(r=>r.onchange=()=>{ updateSaveModeUI(); renderCompetitionTemplateSuggestion(); renderSelected(); renderDrawPreview(); });

bind("#addCustomPack","onclick",addCustomPack);
bind("#autoFillGroups","onclick",autoFillManualGroups);
bind("#clearManualGroups","onclick",clearManualGroups);
bind("#closeManualResult","onclick",closeManualResult);
bind("#saveManualResult","onclick",saveManualResult);
bind("#clearLocalData","onclick",clearLocalData);
bind("#exportBackup","onclick",saveBackupFile);
bind("#openBackup","onclick",()=>$("#backupFile").click());
bind("#backupFile","onchange",openBackupFile);
bind("#showBackupText","onclick",()=>{ $("#backupBox").value=backupText(); });
bind("#importBackup","onclick",()=>importBackup($("#backupBox").value));
bind("#homeBackup","onclick",e=>{ if(e.target.closest("[data-save-backup]")) saveBackupFile(); else if(e.target.closest("[data-later-backup]")){ snoozeBackup(); renderBackup(); } });
bind("#showRecovery","onclick",showRecovery);
bind("#manualResultModal","oninput",syncManualForm);
bind("#showChampionshipImportExample","onclick",()=>{ const box=$("#championshipImportBox"); if(box) box.value=exampleChampionshipImport(); });
bind("#importChampionships","onclick",()=>{ const box=$("#championshipImportBox"); if(!box?.value.trim()){ alert("Cole o JSON de campeonato/pacote primeiro."); return; } const out=importChampionships(box.value); if(out.error){ alert(out.error); return; } currentCompetitionId=data.competitions[0]?.id||null; save(); renderAll(); alert(`Importado: ${out.competitions} campeonato(s), ${out.packs} pacote(s), ${out.teams} time(s), ${out.crests} escudo(s).`); });
onSaveFailed=()=>alert("Não consegui salvar: o navegador está sem espaço para o Brocket. Salve um backup em Ajustes e apague edições antigas.");
$("#showRecovery").hidden=!loadProblem && !localStorage.getItem(RECOVERY);
go("home");
keepStorage();
if(loadProblem) alert("Os dados salvos não puderam ser lidos. Guardei uma cópia deles: em Ajustes, toque em Ver dados recuperados.");

// Aviso curto no rodapé da tela.
function toast(text){
  $("#toast")?.remove();
  const el=document.createElement("div");
  el.id="toast"; el.setAttribute("role","status"); el.textContent=text;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),4000);
}
// Salva e redesenha depois de qualquer mudança no torneio atual.
function commitTournament(t){
  saveEdition(t);
  save();
  keepScroll(()=>{ if(document.body.dataset.screen==="season") renderSeason(); renderTournament(); });
}
// Redesenha depois de jogar sem a tela sair da altura em que a pessoa está.
// No Resumo, um bloco de cima pode crescer ou encolher: vale o título ou a competição que está sendo lida.
// Se o conteúdo novo é mais curto, sobra um espaço no fim da página até a próxima troca de tela.
function freeScroll(){ $(".content").style.minHeight=""; }
function keepScroll(draw){ withMotion(()=>drawInPlace(draw)); }
function drawInPlace(draw){
  const marks=()=>document.body.dataset.screen==="season" ? $$("#seasonBody .comp[data-season-part],#seasonBody h3,#seasonBody [data-moves]") : [];
  const key=el=>el.dataset.seasonPart ?? el.textContent, top=el=>el.getBoundingClientRect().top;
  const mark=window.scrollY>0 && marks().filter(el=>top(el)<window.innerHeight*.4).at(-1), before=mark && {key:key(mark),top:top(mark)};
  let y=window.scrollY;
  freeScroll(); draw();
  const same=before && marks().find(el=>key(el)===before.key);
  // Bloco novo inteiro em cima, como na primeira rodada: seguir o título levaria a tela para longe.
  const moved=same ? window.scrollY+top(same)-before.top-y : 0;
  if(Math.abs(moved)<window.innerHeight/2) y=Math.max(0,Math.round(y+moved));
  const missing=y+window.innerHeight-document.documentElement.scrollHeight;
  if(missing>0) $(".content").style.minHeight=`${$(".content").offsetHeight+missing}px`;
  window.scrollTo(0,y);
}
// Joga as partidas e deixa o seletor da liga na rodada que acabou de ser jogada.
function simulateMatches(t,matches,play=()=>playMatches(t,matches)){
  if(!t || t.status==="finished" || !matches.length) return;
  const phase=()=>[t.currentStage,t.status,t.knockout.length,t.access?.length].join(), before=phase();
  play(); justPlayed=true;
  // Quando a fase muda, a tela volta a acompanhar o torneio.
  if(before!==phase()) resetTournamentView();
  else if(t.currentStage==="league") selectedRound=gameRound(matches.at(-1))-1;
  else if(t.currentStage==="groups") selectedRound=roundNumber(matches.at(-1).stage)-1;
  commitTournament(t);
}
function manualInput(m){
  const v=id=>$(`#${id}`).value;
  const input={homeGoals:v("manualHomeGoals"),awayGoals:v("manualAwayGoals"),decision:v("manualDecision"),winnerId:v("manualWinner"),homePens:v("manualHomePens"),awayPens:v("manualAwayPens")};
  if(isTwoLegged(currentTournament(),m)) input.legs=[{homeGoals:input.homeGoals,awayGoals:input.awayGoals},{homeGoals:v("manualLeg2Home"),awayGoals:v("manualLeg2Away")}];
  return input;
}
// Mostra só os campos que valem para o placar digitado; o vencedor só é escolhido em empate.
function syncManualForm(){
  const t=currentTournament(), m=t && allTournamentMatches(t).find(x=>x.id===editingMatchId);
  if(!m) return;
  const input=manualInput(m), pens=["pens","ap_pens"].includes(input.decision);
  const result=readManualResult(t,m,{...input,homePens:1,awayPens:0});
  const tied=!m.allowDraw && result.homeGoals===result.awayGoals;
  const show=(id,on)=>{ $(`#${id}`).closest("label").style.display=on?"":"none"; };
  show("manualLeg2Home",!!input.legs); show("manualLeg2Away",!!input.legs);
  show("manualDecision",!m.allowDraw);
  show("manualHomePens",tied && pens); show("manualAwayPens",tied && pens);
  show("manualWinner",tied && !pens && result.meta!=="gol fora");
}
function addCustomTeam(){
  const name=$("#customTeamName").value.trim(); if(!name) return;
  const crest=$("#customTeamCrest").value.trim();
  if(crest && !/^(https?:\/\/|data:image\/)/i.test(crest)){ alert("O endereço do escudo precisa começar com https://"); return; }
  if(data.customTeams.some(t=>t.id===teamId(name))){ alert("Você já criou um time com esse nome. Apague o antigo ou use outro nome."); return; }
  const power=clamp(Number($("#customTeamPower").value)||70,1,100);
  data.customTeams.push(team(name,power,"Meu time",$("#customTeamShort").value,crest));
  ["#customTeamName","#customTeamShort","#customTeamCrest"].forEach(s=>{ $(s).value=""; });
  save(); renderAll();
}
// Pede ao navegador para não apagar os dados quando faltar espaço. Ele pode recusar; o resultado aparece em Ajustes.
async function keepStorage(){
  try{ storageKept=await navigator.storage.persisted() || await navigator.storage.persist(); }catch{ storageKept=false; }
  renderBackup();
}
function renderBackup(){
  const {at}=backupInfo(), last=at ? `Último backup: ${new Date(at).toLocaleDateString("pt-BR")}.` : "Nenhum backup salvo neste navegador.";
  $("#backupStatus").textContent=`${last} ${storageKept ? "O navegador aceitou manter os dados guardados." : "O navegador pode apagar os dados se você passar dias sem abrir o Brocket, então salve um backup de vez em quando."}`;
  const due=backupDue();
  $("#homeBackup").innerHTML=due ? `<strong>Salve um backup</strong><small>${last} O arquivo guarda campeonatos, temporadas e times.</small><div class="action-row"><button class="secondary" data-later-backup>Depois</button><button class="primary" data-save-backup>Salvar backup</button></div>` : "";
  $("#homeBackup").hidden=!due;
}
// No celular abre o menu de compartilhar (Salvar em Arquivos); nos outros, baixa o arquivo.
async function saveBackupFile(){
  const text=backupText(), now=new Date(), day=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
  const file=new File([text],`brocket-backup-${day}.json`,{type:"application/json"});
  let shared=false;
  if(matchMedia("(pointer:coarse)").matches && navigator.canShare?.({files:[file]})){
    try{ await navigator.share({files:[file]}); shared=true; }
    catch(e){ if(e.name==="AbortError") return; }
  }
  if(!shared){
    const a=document.createElement("a"), url=URL.createObjectURL(file);
    a.href=url; a.download=file.name; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  markBackup(text); renderBackup(); toast("Backup salvo.");
}
async function openBackupFile(){
  const input=$("#backupFile"), file=input.files[0]; if(!file) return;
  let text="";
  try{ text=await file.text(); }catch{ alert("Não consegui ler o arquivo."); return; }
  finally{ input.value=""; }
  importBackup(text);
}
function importBackup(raw){
  const text=raw.trim(); if(!text) return;
  const out=readBackup(text);
  if(out.error){ alert(out.error); return; }
  const count=d=>`${d.competitions.length} campeonato(s), ${d.seasons.length} liga(s) com temporadas, ${d.competitions.reduce((n,c)=>n+c.editions.length,0)} edição(ões), ${d.customTeams.length} time(s) e ${d.customPacks.length} pacote(s)`;
  if(!confirm(`Importar troca todos os dados deste navegador.\n\nAgora: ${count(data)}.\nNo backup: ${count(out.data)}.\n\nContinuar?`)) return;
  data=out.data;
  currentSeasonId=null;
  currentCompetitionId=data.competitions[0]?.id || null;
  resetTournamentView(); selectedTeams=[]; manualGroups=null;
  const saved=save();
  if(saved) markBackup(backupText());
  renderAll();
  if(saved) alert("Backup importado.");
}
function clearLocalData(){
  if(!confirm("Tem certeza que deseja apagar todos os dados locais? Essa ação não pode ser desfeita.")) return;
  localStorage.removeItem(STORAGE); localStorage.removeItem(RECOVERY); localStorage.removeItem(BACKUP_INFO);
  saveBlocked=false; loadProblem=false;
  data=structuredClone(starter); currentCompetitionId=null; currentSeasonId=null; selectedTeams=[]; manualGroups=null; resetTournamentView();
  save(); renderAll(); go("home");
}
function showRecovery(){ $("#backupBox").value=localStorage.getItem(RECOVERY) || (saveBlocked && localStorage.getItem(STORAGE)) || ""; $("#advanced").open=true; $("#backupBox").scrollIntoView({block:"center"}); }
