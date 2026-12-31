// Tela do torneio: manchete, abas, tabela, jogos, mata-mata, campeão e imagens exportadas.

// ---------- Escudos ----------
// Cores de cada time: fundo, segunda cor e desenho.
// Cores: r vermelho, k preto, w branco, g verde, b azul, n azul-marinho, y amarelo, s azul-claro, o laranja, m vinho, p roxo, c cinza.
// Desenhos: - liso, h faixas, v listras, t topo, m metade, d diagonal.
const TEAM_COLORS=Object.fromEntries(`
Flamengo:rkh|Palmeiras:gw-|Botafogo:kw-|Atlético-MG:kcv|São Paulo:wrt|Fluminense:mgm|Corinthians:wk-|Grêmio:skv|Internacional:rw-|Athletico-PR:rkd|Bahia:brt|Fortaleza:brm|Cruzeiro:bw-|Vasco:kcd|Santos:wk-|Ceará:kcv|Sport:rkh|Vitória:rkm|Bragantino:wr-|Cuiabá:gyt
Goiás:gw-|Coritiba:wgh|Avaí:bwv|Chapecoense:gw-|Guarani:gw-|Ponte Preta:kcd|Vila Nova:rw-|Novorizontino:ykv|CRB:rw-|Operário-PR:kcv|Paysandu:sbv|Remo:nw-|Amazonas:kyt|Botafogo-SP:rkt|Criciúma:ykh|Juventude:gw-|Mirassol:yg-|Atlético-GO:rkv|América-MG:gwt|Náutico:rwv
Londrina:swv|Athletic-MG:kwh|Santa Cruz:rkh|Figueirense:kwv|Ituano:rkv|Volta Redonda:ykt|São Bernardo:ykt|Brusque:rgv|CSA:bwh|ABC:kwd|Botafogo-PB:kwv|Caxias:mbt|Ypiranga-RS:gyv|Portuguesa:rgv|Confiança:bwt|América-RN:rw-|Tombense:rwt|Joinville:rkv|Itabaiana:brt|Anápolis:rwv|Maringá:bwv|Ferroviária:mw-|Inter de Limeira:wkd|Floresta:gwd|Maranhão:kbm|Barra-SC:bw-|ASA:kwv|Gama:gwt|Goiatuba:bwt|Nacional-AM:bwt|Uberlândia:gwv
Real Madrid:wp-|Manchester City:sw-|Bayern München:rw-|PSG:nrv|Liverpool:rw-|Barcelona:bmv|Arsenal:rwt|Inter de Milão:bkv|Bayer Leverkusen:krt|Atlético de Madrid:rwv|Borussia Dortmund:yk-|Milan:rkv|Juventus:wkv|Napoli:sw-|Chelsea:bw-|RB Leipzig:wr-|Benfica:rw-|Sporting:gwh|Porto:bwv|Tottenham:wn-|Manchester United:rkt|Roma:myt|Ajax:wrv|Sevilla:wr-
Aston Villa:mst|Newcastle:kcv|Brighton:bwv|Lille:rnt|Lyon:wbt|Marseille:ws-|Atalanta:bkv|Fiorentina:pw-|Lazio:sw-|Real Sociedad:bwv|Villarreal:yb-|Athletic Bilbao:rwv|Braga:rwt|PSV:rwv|Feyenoord:rwm|Celtic:gwh|Rangers:bw-|Galatasaray:rym|Fenerbahçe:nyv|Shakhtar Donetsk:okh
Nottingham Forest:rw-|Crystal Palace:brv|Bournemouth:rkv|Fulham:wk-|Everton:bw-|Brentford:rwv|Leeds United:wbt|Sunderland:rwv|Ipswich Town:bw-|Coventry City:sw-|Hull City:okv
Betis:gwv|Celta de Vigo:sw-|Valencia:wk-|Osasuna:rnt|Rayo Vallecano:wrd|Espanyol:bwv|Getafe:bw-|Alavés:bwv|Levante:brv|Elche:wgh|Deportivo La Coruña:bwv|Málaga:swv|Racing Santander:wgt
Bologna:rbv|Como:bw-|Torino:mw-|Udinese:wkv|Genoa:rnm|Sassuolo:gkv|Parma:ybt|Cagliari:rnm|Lecce:yrv|Monza:rwt|Venezia:kot|Frosinone:yb-
Stuttgart:wrh|Eintracht Frankfurt:kwt|Freiburg:rk-|Hoffenheim:bw-|Borussia Mönchengladbach:wkt|Mainz:rw-|Werder Bremen:gw-|Union Berlin:rwt|Augsburg:wgt|Hamburgo:bwt|Colônia:wr-|Schalke 04:bw-|Elversberg:kwv|Paderborn:bkv
Monaco:rwd|Nice:rkv|Lens:yrv|Rennes:rkt|Strasbourg:bw-|Toulouse:pw-|Brest:rw-|Paris FC:nw-|Lorient:okt|Auxerre:wbt|Angers:kwv|Le Havre:snm|Troyes:bw-|Le Mans:ryt
River Plate:wrd|Boca Juniors:nyh|Independiente del Valle:nk-|Racing:swv|Estudiantes:rwv|LDU:wr-|Peñarol:kyv|Nacional-URU:wbt|Atlético Nacional:gwv|Olimpia:wkh|Colo-Colo:wk-|San Lorenzo:nrv|Cerro Porteño:rbv|Barcelona SC:yk-|Millonarios:bw-|Universidad de Chile:bw-|Deportivo Cali:gw-|Independiente:rw-|Lanús:mw-|Rosario Central:byv|Universitario:wmt|Libertad:kwv|Junior:rwv|Bolívar:sbd|Sporting Cristal:swt
Al Hilal:bw-|Al Nassr:ybt|Al Ahly:rw-|Al Ittihad:ykv|Monterrey:nwv|América-MEX:ybt|Tigres:ybt|Mamelodi Sundowns:ybt|Wydad Casablanca:rw-|Inter Miami:kc-|LAFC:ky-|Seattle Sounders:gbt|Zamalek:wrh|Urawa Red Diamonds:rkt|Kawasaki Frontale:skt|Yokohama F. Marinos:brt|Ulsan HD:byt|Jeonbuk Hyundai:gyt|Al Ahli:gw-
França:nrt|Argentina:swv|Brasil:ygt|Inglaterra:wr-|Espanha:ryt|Portugal:rgm|Alemanha:kyt|Holanda:ow-|Itália:bw-|Bélgica:rkt|Uruguai:sk-|Croácia:rwv|Colômbia:ybt|Marrocos:rgt|Suíça:rw-|Senegal:gyt|Dinamarca:rw-|Japão:nr-|México:grt|Estados Unidos:nrt|Coreia do Sul:rnt|Egito:rkt|Chile:rbt|Austrália:ygt|Equador:ybt|Nigéria:gw-|Irã:wgt|Costa do Marfim:ogt|Argélia:wgm|Turquia:rw-|Sérvia:rbt|Noruega:rnt|Polônia:wrt|Ucrânia:ybt|Áustria:rw-|Canadá:rw-|Arábia Saudita:gw-|Qatar:mw-|Gana:wkt|Camarões:grt|Tunísia:rw-|África do Sul:ygt|Paraguai:rwv|Peru:wrd|Panamá:rnt|Jamaica:ykt|Nova Zelândia:kw-|Uzbequistão:bw-|Escócia:nw-|Venezuela:myt|Bolívia:gyt|Costa Rica:rnt|China:ryt|Suécia:ybt|Inter:bkv
`.trim().split(/[|\n]/).map(x=>{ const i=x.lastIndexOf(":"); return [x.slice(0,i),x.slice(i+1)]; }));
const CREST_HEX={r:"#C4161C",k:"#161616",w:"#FFFFFF",g:"#0B7A3E",b:"#123FA6",n:"#14234F",y:"#FFD12E",s:"#2E8FD0",o:"#E8640C",m:"#7A1532",p:"#5B3A9B",c:"#7D8580"};
const crestCache=new Map();
function drawnCrest(name,short){
  const key=`${name}|${short}`;
  if(crestCache.has(key)) return crestCache.get(key);
  const known=TEAM_COLORS[name] || TEAM_COLORS[withoutYear(name)];
  const h=crestHash(name), plain="rgbnsompk";
  const code=known || plain[h%plain.length]+"wkyc"[(h>>4)%4]+"-hvtmd"[(h>>7)%6];
  const a=CREST_HEX[code[0]], b=CREST_HEX[code[1]], light="wy".includes(code[0]);
  const art={"-":"",
    h:`<path d="M0 10h40v6H0zM0 30h40v6H0z" fill="${b}"/>`,
    v:`<path d="M7 0h6v44H7zM27 0h6v44h-6z" fill="${b}"/>`,
    t:`<path d="M0 0h40v12H0z" fill="${b}"/>`,
    m:`<path d="M20 0h20v44H20z" fill="${b}"/>`,
    d:`<path d="M-2 6 6-2l36 36-8 8z" fill="${b}"/>`}[code[2]];
  const shape="M4 5Q20 1 36 5V22Q36 36 20 43 4 36 4 22Z";
  const text=light?"#161616":"#FFFFFF", halo=light?"#FFFFFF":a;
  const size=short.length>4?9:short.length>3?10.5:12.5;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 44" width="80" height="88"><clipPath id="c"><path d="${shape}"/></clipPath><g clip-path="url(#c)"><path d="M0 0h40v44H0z" fill="${a}"/>${art}</g><path d="${shape}" fill="none" stroke="${code[0]==="w"?b:"#FFFFFF"}" stroke-width="2.4"/><text x="20" y="27" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${size}" fill="${text}" stroke="${light&&code[0]==="y"?a:halo}" stroke-width="2.5" paint-order="stroke">${escapeHtml(short)}</text></svg>`;
  const url=`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  crestCache.set(key,url);
  return url;
}
// Escudos reais: número do clube ou sigla do país no serviço público de imagens da ESPN.
// Quem não está aqui (ou não carrega) fica com o escudo desenhado. O "*" marca escudos escuros, que têm uma versão clara.
const REAL_CRESTS=Object.fromEntries(`
Flamengo:819|Palmeiras:2029|Botafogo:6086|Atlético-MG:7632|São Paulo:2026|Fluminense:3445|Corinthians:874|Grêmio:6273|Internacional:1936|Athletico-PR:3458|Bahia:9967|Fortaleza:6272|Cruzeiro:2022|Vasco:3454|Santos:2674|Ceará:9969|Sport:7635|Vitória:3457|Bragantino:6079|Cuiabá:17313
Goiás:3395|Coritiba:3456|Avaí:9966|Chapecoense:9318|Guarani:3448|Ponte Preta:3459|Vila Nova:9973|Novorizontino:18127|CRB:9970|Operário-PR:18187|Paysandu:15424|Remo:4936|Amazonas:21888|Botafogo-SP:10281|Criciúma:9971|Juventude:6270|Mirassol:9169|Atlético-GO:10357|América-MG:6154|Náutico:7633
Londrina:17333|Athletic-MG:20851|Santa Cruz:4929|Figueirense:3461|Ituano:4774|Volta Redonda:4806|São Bernardo:11268|Brusque:18428|CSA:7531|ABC:9965|Botafogo-PB:17317|Caxias:17131|Ypiranga-RS:4935|Portuguesa:4773|Confiança:4875|América-RN:7634|Tombense:17339|Joinville:13143|Itabaiana:6214|Anápolis:18424|Inter de Limeira:18963|Floresta:18958|ASA:6196|Nacional-AM:17325|Uberlândia:9460
Real Madrid:86|Manchester City:382|Bayern München:132|PSG:160|Liverpool:364*|Barcelona:83|Arsenal:359|Inter de Milão:110|Inter:110|Bayer Leverkusen:131|Atlético de Madrid:1068|Borussia Dortmund:124|Milan:103|Juventus:111*|Napoli:114|Chelsea:363|RB Leipzig:11420|Benfica:1929|Sporting:2250|Porto:437|Tottenham:367*|Manchester United:360|Roma:104|Ajax:139|Sevilla:243
Aston Villa:362|Newcastle:361|Brighton:331|Lille:166|Lyon:167|Marseille:176|Atalanta:105|Fiorentina:109|Lazio:112|Real Sociedad:89|Villarreal:102|Athletic Bilbao:93|Braga:2994|PSV:148|Feyenoord:142|Celtic:256|Rangers:257|Galatasaray:432|Fenerbahçe:436|Shakhtar Donetsk:493
Nottingham Forest:393|Crystal Palace:384|Bournemouth:349|Fulham:370|Everton:368|Brentford:337|Leeds United:357|Sunderland:366|Ipswich Town:373|Coventry City:388|Hull City:306
Betis:244|Celta de Vigo:85|Valencia:94|Osasuna:97|Rayo Vallecano:101|Espanyol:88|Getafe:2922|Alavés:96|Levante:1538|Elche:3751|Deportivo La Coruña:90|Málaga:99|Racing Santander:87
Bologna:107|Como:2572|Torino:239|Udinese:118|Genoa:3263|Sassuolo:3997|Parma:115|Cagliari:2925|Lecce:113|Monza:4007|Venezia:17530|Frosinone:4057
Stuttgart:134|Eintracht Frankfurt:125|Freiburg:126|Hoffenheim:7911|Borussia Mönchengladbach:268|Mainz:2950|Werder Bremen:137|Union Berlin:598|Augsburg:3841|Hamburgo:127|Colônia:122|Schalke 04:133|Elversberg:10388|Paderborn:3307
Monaco:174|Nice:2502|Lens:175|Rennes:169|Strasbourg:180|Toulouse:179|Brest:6997|Paris FC:6851|Lorient:273|Auxerre:172|Angers:7868|Le Havre:3236|Troyes:170|Le Mans:2697
River Plate:16|Boca Juniors:5|Independiente del Valle:17086*|Racing:15|Estudiantes:8|LDU:4816|Peñarol:2683|Nacional-URU:2684|Atlético Nacional:5264|Olimpia:2675|Colo-Colo:2688|San Lorenzo:18|Cerro Porteño:2671|Barcelona SC:2686|Millonarios:5484|Universidad de Chile:4139|Deportivo Cali:2672|Independiente:11|Lanús:12|Rosario Central:17|Universitario:2685|Libertad:2670|Junior:4815|Bolívar:2681|Sporting Cristal:2673
Al Hilal:929|Al Nassr:817|Al Ahly:10207|Al Ittihad:2276|Al Ahli:8346|Mamelodi Sundowns:7084|Wydad Casablanca:8625|Orlando Pirates:7085|Esperance:8377|Urawa Red Diamonds:3385|Kawasaki Frontale:7112|Yokohama F. Marinos:7116|Vissel Kobe:7477|Ulsan HD:7120|Pohang Steelers:9693|Shanghai Port:15515|Al Sadd:7135*
América-MEX:227|Monterrey:220|Tigres:232|Cruz Azul:218|Chivas:219|Pachuca:234|Inter Miami:20232|LAFC:18966|Seattle Sounders:9726|Columbus Crew:183*|NYCFC:17606|Philadelphia Union:10739|Toronto FC:7318|Saprissa:858|Alajuelense:2057
França:fra|Argentina:arg|Brasil:bra|Inglaterra:eng|Espanha:esp|Portugal:por|Alemanha:ger|Holanda:ned|Itália:ita|Bélgica:bel|Uruguai:uru|Croácia:cro|Colômbia:col|Marrocos:mar|Suíça:sui|Senegal:sen|Dinamarca:den|Japão:jpn|México:mex|Estados Unidos:usa|Coreia do Sul:kors|Egito:egy|Chile:chi|Austrália:aus|Equador:ecu|Nigéria:nga|Irã:irn|Costa do Marfim:civ|Argélia:alg|Turquia:tur|Sérvia:sba|Noruega:nor|Polônia:pol|Ucrânia:ukr|Áustria:aut|Canadá:can|Arábia Saudita:ksa|Qatar:qat|Gana:gha|Camarões:crm|Tunísia:tun|África do Sul:rsa|Paraguai:par|Peru:per|Panamá:pan|Jamaica:jam|Nova Zelândia:nzl|Uzbequistão:uzb|Escócia:sco|Venezuela:ven|Bolívia:bol|Mali:mli|Congo DR:rdc|Iraque:irq|Emirados Árabes:uae|China:chn|Costa Rica:crc|Honduras:hon|El Salvador:slv|Haiti:hai|Trinidad e Tobago:tri|Suécia:swe
`.trim().split(/[|\n]/).map(x=>{ const i=x.lastIndexOf(":"); return [x.slice(0,i),x.slice(i+1)]; }));
const withoutYear=name=>name.replace(/ (19|20)\d\d$/,""); // "Santos 1962" usa o escudo do Santos
function realCrest(name,onLight){
  const code=REAL_CRESTS[name] || REAL_CRESTS[withoutYear(name)];
  if(!code) return "";
  return `https://a.espncdn.com/combiner/i?img=/i/teamlogos/${/^\d/.test(code)?"soccer":"countries"}/500${code.endsWith("*")&&!onLight?"-dark":""}/${code.replace("*","")}.png&w=200&h=200`;
}
// O escudo desenhado aparece na hora; o real entra no lugar quando termina de carregar.
// Assim nenhum time fica sem escudo, nem sem internet nem com endereço quebrado.
const crestState=new Map(); // endereço: "loading", "failed", "shown" ou "copyable" (pode ir para a imagem baixada)
function teamCrest(t,size=22,onLight=false){
  const who=typeof t==="string"?{name:t}:t||{}, name=`${who.name||""}`.trim();
  const saved=`${teamCrestUrl(who)}`.trim(), url=saved || realCrest(name,onLight);
  const ready=["shown","copyable"].includes(crestState.get(url));
  if(url && !crestState.has(url)) loadCrest(url);
  const attrs=!url ? "" : ready ? crestState.get(url)==="copyable" ? ` crossorigin="anonymous"` : ` data-drawn="${escapeAttr(drawnCrest(name,teamShort(who)))}"` : ` data-crest="${escapeAttr(url)}"`;
  return `<img class="crest" src="${escapeAttr(ready?url:drawnCrest(name,teamShort(who)))}"${attrs} alt="" style="width:${size}px;height:${Math.round(size*1.1)}px" />`;
}
function loadCrest(url){
  crestState.set(url,"loading");
  const attempt=(copyable)=>{
    const img=new Image();
    if(copyable) img.crossOrigin="anonymous";
    img.onload=()=>{
      crestState.set(url,copyable?"copyable":"shown");
      document.querySelectorAll("img[data-crest]").forEach(x=>{
        if(x.dataset.crest!==url) return;
        if(copyable) x.crossOrigin="anonymous"; else x.dataset.drawn=x.src;
        delete x.dataset.crest;
        x.src=url;
      });
    };
    // Alguns sites deixam mostrar o escudo, mas não copiar: tenta de novo só para mostrar.
    img.onerror=()=>copyable ? attempt(false) : crestState.set(url,"failed");
    img.src=url;
  };
  attempt(true);
}
// A conexão pode ter sido o motivo da falha: tenta de novo quando ela volta.
window.addEventListener("online",()=>{
  crestState.forEach((state,url)=>{ if(state==="failed") crestState.delete(url); });
  renderAll();
});

// ---------- Estado da tela ----------
let tournamentTab=null;      // null: a aba combina com a fase atual
let selectedRound=null;      // rodada mostrada em Jogos
let selectedPhase=null;      // fase mostrada no mata-mata quando ele não cabe na chave
let openMatchId=null;
let justPlayed=false;         // a última coisa que a pessoa fez foi jogar

// Edição encerrada aberta para consulta: {competitionId, editionId}. Sem editionId, o campeonato está vazio ou a edição foi apagada.
// part: posição na temporada; before: id da liga, quando a edição é de antes das temporadas.
let viewedEdition=null;
let historyTab="overview";   // parte aberta da aba Histórico
let rebuilt={edition:null,tournament:null};

let tableSort="pts";          // coluna que ordena a tabela da liga
let tableScope="all";         // jogos que a tabela conta: todos, em casa, fora ou os últimos 5
function resetTournamentView(){ tableSort="pts"; tableScope="all"; tournamentTab=null; selectedRound=null; selectedPhase=null; viewedEdition=null; }
// O torneio na tela: uma edição encerrada ou o que está em andamento. Só o segundo pode ser mudado.
function shownTournament(){
  if(!viewedEdition) return currentTournament();
  const c=data.competitions.find(x=>x.id===viewedEdition.competitionId), e=c?.editions.find(x=>x.id===viewedEdition.editionId);
  if(!e) return null;
  if(rebuilt.edition!==e || rebuilt.tournament.cfg.championshipName!==c.name) rebuilt={edition:e,tournament:editionTournament(c,e)};
  return rebuilt.tournament;
}
function plural(n,one,many){ return `${n} ${n===1?one:many}`; }
function signed(n){ return n>0?`+${n}`:n<0?`−${-n}`:"0"; }
const PHASES={"Rodada preliminar":["preliminar","na preliminar","A preliminar vai começar"],Oitavas:["oitavas","nas oitavas","As oitavas vão começar"],Quartas:["quartas","nas quartas","As quartas vão começar"],Semifinal:["semifinais","na semifinal","As semifinais vão começar"],Final:["final","na final","Chegou a hora da final"]};
function phaseLabel(name){ return isAccessStage(name) ? `Disputa de acesso, fase ${`${name}`.match(/\d+/)[0]}` : name==="Rodada preliminar" ? "Preliminar" : `${name}`.replace(/^Fase (\d+)$/,"Fase de $1"); }
function phaseText(name,i){ const low=phaseLabel(name).toLowerCase(); return PHASES[name]?.[i] ?? [low,`na ${low}`,`A ${low} vai começar`][i]; }
// ", ida" ou ", volta" na fase de agora do mata-mata em dois jogos.
function legSuffix(t){
  const m=t.currentStage==="knockout" && currentRoundMatches(t)[0];
  return m && isTwoLegged(t,m) ? hasScore(m) ? ", volta" : ", ida" : "";
}
// Os gols de um lado: a soma dos dois jogos ou, antes da volta, os da ida.
function shownGoals(m,side){ return m.played ? m[side+"Goals"] : m.legs?.length ? m.legs[0][side+"Goals"] : ""; }

function roundTotal(t){ return t.league ? t.league.rounds.length : Math.max(1,...t.groups.flatMap(g=>g.matches.map(m=>roundNumber(m.stage)))); }
function currentRoundIndex(t){
  if(t.league) return currentLeagueRoundIndex(t);
  const open=t.groups.flatMap(g=>g.matches.filter(m=>!m.played)).map(m=>roundNumber(m.stage));
  return open.length ? Math.min(...open)-1 : roundTotal(t)-1;
}
function statusLine(t){
  if(t.status==="finished") return [t.cfg.divisionName,t.cfg.seasonName].filter(Boolean).join(", ") || "Encerrado";
  if(t.currentStage==="access") return "Disputa de acesso";
  if(t.currentStage==="knockout") return phaseLabel(t.knockout.at(-1).name)+legSuffix(t);
  return `Rodada ${currentRoundIndex(t)+1} de ${roundTotal(t)}`;
}
// Título, liderança ou acesso garantido antes do fim. A liderança fica na manchete até a última rodada; o acesso, só na rodada em que saiu.
// names: {own, up}, a divisão e a de cima, para a tela Geral. onlyNew: só o que saiu na última rodada jogada.
function clinchHeadline(t,{names,onlyNew=false}={}){
  const x=leagueClinches(t); if(!x) return "";
  const early=round=>x.total>round ? `com ${plural(x.total-round,"rodada","rodadas")} de antecedência` : "na última rodada";
  const name=id=>t.teams.find(y=>y.id===id).name, access=`o acesso${names?.up?` à ${names.up}`:""}`, fresh=x.leader?.round===x.round;
  if(x.access.length && !fresh){
    const who=x.access.length>2 ? `${x.access.length} times` : x.access.map(name).join(" e ");
    return `${who} ${x.access.length>1?"garantem":"garante"} ${access} ${early(x.round)}`;
  }
  if(!x.leader || onlyNew && !fresh) return "";
  const own=names ? ` da ${names.own}` : "", direct=t.cfg.leagueQualifiers && Number(t.cfg.promotedCount)>1;
  const what=!t.cfg.leagueQualifiers ? `é campeão${own}` : direct ? names ? `garante ${access}` : "garante a liderança e o acesso" : `garante a liderança${own}`;
  return `${name(x.leader.id)} ${what} ${early(x.leader.round)}`;
}
function headline(t){
  if(t.status==="finished") return `${t.champion} é campeão ${timesText(titleNumber(t))}`.trim();
  if(t.currentStage==="access") return `${playedFinal(t).winner.name} é campeão e ${accessSpots(t)===1?"falta uma vaga":`faltam ${accessSpots(t)} vagas`}`;
  if(t.league && t.currentStage!=="knockout"){
    const [a,b]=t.league.table;
    if(!t.league.rounds.some(r=>r.matches.some(m=>m.played))) return "Tudo pronto para a rodada 1";
    const sure=clinchHeadline(t);
    if(sure) return sure;
    const gap=a.pts-b.pts;
    return gap ? `${a.name} abre ${plural(gap,"ponto","pontos")} na liderança` : `${a.name} lidera no desempate`;
  }
  if(t.currentStage==="groups"){
    if(!t.groups.some(g=>g.matches.some(m=>m.played))) return "Os grupos estão formados";
    const best=t.groups.map(g=>g.table[0]).sort((a,b)=>compareRows(a,b,t.cfg))[0];
    return `${best.name} faz a melhor campanha dos grupos`;
  }
  const round=t.knockout.at(-1), last=round.matches.filter(m=>m.played).at(-1);
  if(!last && round.matches.every(hasScore)) return round.matches.length===1 ? "Ida jogada, falta a volta" : "Idas jogadas, faltam as voltas";
  if(!last && round.matches.some(hasScore)) return "Os jogos de ida já começaram";
  if(!last) return phaseText(round.name,2);
  return `${last.winner.name} elimina ${last.loser.name}${round.name==="Semifinal"?" e vai à final":""}`;
}

// ---------- Tela ----------
// O campeonato em que o torneio guarda as edições; um torneio avulso não tem.
function historyOf(t){ return t.cfg.saveMode==="single" ? null : data.competitions.find(c=>c.id===t.cfg.competitionId) || null; }
function tournamentTabs(t){
  return [t.status==="finished"&&["champion","Campeão"],t.league&&["table","Tabela"],t.groups.length&&["table","Grupos"],(t.league?.rounds.length||t.groups.length)&&["games","Jogos"],t.knockout.length&&["bracket","Mata-mata"],t.access?.length&&["access","Acesso"],(!t.archived||allTournamentMatches(t).length)&&["numbers","Números"],historyOf(t)&&["history","História"]].filter(Boolean);
}
function currentTab(t){
  const tabs=tournamentTabs(t).map(x=>x[0]);
  if(tabs.includes(tournamentTab)) return tournamentTab;
  return t.status==="finished" ? "champion" : t.currentStage==="access" ? "access" : t.currentStage==="knockout" ? "bracket" : "table";
}
// Com o torneio em andamento, a manchete guarda sempre duas linhas no celular, para a tela não mexer a cada jogo.
function fitHeadline(h,steady){
  h.classList.toggle("steady",steady);
  h.style.fontSize="";
  if(steady) for(let size=34;size>=22 && h.firstChild.offsetHeight>69;size--) h.style.fontSize=`${size}px`;
}
function renderTournament(){
  const t=shownTournament(), active=$("#tournament").classList.contains("active");
  if(active && leagueMode()){ renderLeaguePart(t); return; }
  if(document.body.dataset.screen!=="season") $("#menuButton").hidden=!active || !t;
  const context=active && showYears(contextYears());
  if(active) showContext($("#tournamentContext"),"");
  if(!t && viewedEdition){
    const c=viewedCompetition();
    $("#tournamentHeadline").hidden=true;
    $("#tournamentTabs").innerHTML="";
    $("#tournamentBody").innerHTML=c ? `<div class="empty-card"><strong>Nenhuma edição encerrada</strong><small>Tabela, jogos e estatísticas aparecem aqui.</small></div>${historyMarkup(c,"settings")}`
      : `<div class="empty-card"><strong>Esta edição foi apagada</strong><small>As outras competições e temporadas continuam aqui.</small></div>`;
    $("#tournamentDock").innerHTML=contextDock();
    $("#menuButton").hidden=true;
    if(active) setHeader(c?.name||currentSeason()?.name||"Campeonato","");
    return;
  }
  if(!t){
    $("#tournamentHeadline").hidden=false;
    $("#tournamentHeadline").className="headline";
    $("#tournamentHeadline").textContent="Nenhum torneio em andamento";
    $("#tournamentTabs").innerHTML="";
    $("#tournamentBody").innerHTML=`<p class="lead">Crie um torneio para jogar partida por partida, rodada por rodada ou tudo de uma vez.</p>`;
    $("#tournamentDock").innerHTML=`<button class="primary" data-go="newGame">Criar torneio</button>`;
    if(active) setHeader("Torneio","");
    return;
  }
  if(active) setHeader(t.cfg.championshipName||t.cfg.name,context || t.archived ? "" : statusLine(t));
  const tab=currentTab(t), tabs=tournamentTabs(t);
  $("#tournamentHeadline").innerHTML=`<span>${escapeHtml(headline(t))}</span>`;
  $("#tournamentHeadline").hidden=tab==="champion";
  fitHeadline($("#tournamentHeadline"),t.status!=="finished");
  $("#tournamentTabs").innerHTML=tabs.map(([id,name])=>`<button class="tab ${id===tab?"active":""}" data-tournament-tab="${id}" aria-pressed="${id===tab}">${name}</button>`).join("");
  $("#tournamentBody").innerHTML={champion:championMarkup,table:t.league?leagueMarkup:groupsMarkup,games:gamesMarkup,bracket:bracketMarkup,access:accessMarkup,numbers:numbersMarkup,history:x=>historyMarkup(historyOf(x))}[tab](t);
  const open=$("#tournamentTabs .active"), row=$("#tournamentTabs");
  if(open) row.scrollLeft=open.offsetLeft-row.offsetLeft-(row.clientWidth-open.offsetWidth)/2;
  $("#tournamentDock").innerHTML=dockMarkup(t,tab);
  if(active) $("#tournamentMenu").innerHTML=menuMarkup(t);
  if(tab==="champion") fitChampionName($("#tournamentBody"));
  if(openMatchId) renderMatchSheet();
}
function simulateLabel(t){ return t.currentStage==="access" ? "Jogar disputa de acesso" : t.currentStage==="knockout" ? `Jogar ${phaseText(t.knockout.at(-1).name,0)}${legSuffix(t)}` : `Jogar rodada ${currentRoundIndex(t)+1}`; }
function dockMarkup(t,tab){
  if(t.status!=="finished") return `<button class="primary" data-action="simulate-round">${simulateLabel(t)}</button><button class="secondary" data-action="live" data-live-open>Ao vivo</button>`;
  const image=tab==="bracket"?"bracket":tab==="table"?"table":"champion";
  const c=historyOf(t), save=`<button class="secondary" data-export="${image}">Baixar imagem</button>`;
  if(c && !t.cfg.season && !leagueOf(c)) return competitionDock(c,save);
  if(t.archived) return contextDock(save);
  return `<button class="primary" data-go="create">Jogar outra edição</button><button class="secondary" data-export="${image}">Baixar imagem</button>`;
}
function imageButtons(t){
  return [(t.league||t.groups.length)&&`<button data-export="table">Baixar imagem da tabela</button>`,t.knockout.length&&`<button data-export="bracket">Baixar imagem do mata-mata</button>`,t.status==="finished"&&`<button data-export="champion">Baixar imagem do campeão</button>`].filter(Boolean).join("");
}
function menuMarkup(t){
  const running=t.status!=="finished", c=!t.cfg.season && historyOf(t), own=c && !leagueOf(c);
  return [
    running&&`<button data-action="simulate-next">Jogar só um jogo</button>`,
    running&&`<button data-action="simulate-all">Jogar tudo até o fim</button>`,
    imageButtons(t),
    !running&&historyOf(t)&&!t.cfg.season&&!leagueOf(historyOf(t))&&`<button data-change-edition="${escapeAttr(historyOf(t).id)}">Nova edição com outros times ou regras</button>`,
    !t.archived&&`<button data-go="newGame">Criar outro torneio</button>`,
    !t.archived&&!t.cfg.season&&`<button class="menu-danger" data-action="delete-tournament">${c?"Apagar esta edição":"Apagar este torneio"}</button>`,
    t.archived&&own&&`<button class="menu-danger" data-delete-edition="${escapeAttr(viewedEdition.editionId)}" data-of="${escapeAttr(c.id)}">Apagar esta edição</button>`,
    own&&`<button class="menu-danger" data-delete-competition="${escapeAttr(c.id)}">Apagar campeonato</button>`
  ].filter(Boolean).join("");
}
function toggleMenu(open){
  $("#tournamentMenu").hidden=!open;
  $("#menuButton").setAttribute("aria-expanded",String(open));
}
// ---------- Tabela ----------
const TABLE_NOTE="P pontos, J jogos, V vitórias, E empates, D derrotas, SG saldo de gols";
function deltaBadge(v){ return v ? `<span class="delta ${v>0?"up":"down"}" aria-label="${v>0?"subiu":"caiu"} ${Math.abs(v)}">${v>0?"↑":"↓"}${Math.abs(v)}</span>` : ""; }
// Fase boa ou má, só enquanto o campeonato está em andamento.
function formBadge(value){
  const mark=formMark(value||0);
  return mark ? `<span class="phase ${mark}">${mark==="good"?"boa":"má"}<span class="sr"> fase</span></span>` : "";
}
function openForms(t){ return t.status==="finished" ? null : teamForms(t); }
// A última rodada dos pontos corridos com algum jogo jogado, contando um adiado na data nova. 0: nenhuma.
function lastLeagueRound(t){ return Math.max(0,...leagueGames(t).filter(m=>m.played).map(gameRound)); }
const COLUMNS=[["pts","P","pontos",x=>x.pts||0],["j","J","jogos",x=>(x.w||0)+(x.d||0)+(x.l||0)],["w","V","vitórias",x=>x.w||0],["d","E","empates",x=>x.d||0],["l","D","derrotas",x=>x.l||0],["gf","GP","gols marcados",x=>x.gf||0],["gd","SG","saldo de gols",x=>(x.gf||0)-(x.ga||0)]];
// live: as colunas viram botões que ordenam, e o nome da coluna dos times pode ser o seletor de jogos.
function standings(rows,tagOf,{delta=true,forms=null,mine=null,places=null,live=null,behind=null}={}){
  const extra=k=>k==="gf"?"extra":"", sorted=k=>live&&live.sort===k?"sorted":"", cls=(...names)=>{ const c=names.filter(Boolean).join(" "); return c?` class="${c}"`:""; };
  const head=([k,short,name])=>live ? `<th scope="col"${cls(extra(k))}><button data-table-sort="${k}" aria-pressed="${live.sort===k}" aria-label="Ordenar por ${name}">${short}</button></th>` : `<th scope="col"${cls(extra(k))}>${short}</th>`;
  return `<table class="standings${live?" live":""}"><thead><tr><th scope="col"><span class="sr">Posição</span></th><th scope="col">${live?.scope||"Time"}</th>${COLUMNS.map(head).join("")}</tr></thead><tbody>${rows.map((x,i)=>{
    const tag=tagOf(x,i);
    return `<tr class="${tag?`is-${tag}`:""}${x.id===mine?" is-mine":""}" data-sheet-team="${escapeAttr(x.id)}"><td><span class="pos">${(places?places[i]:i)+1}</span></td><th scope="row"><span class="team" tabindex="0" role="button">${teamCrest(x,19)}<span class="team-name">${escapeHtml(x.name)}</span>${x.id===mine?`<span class="sr">, o seu time</span>`:""}${delta?deltaBadge(x.posDelta):""}${x.lost?`<span class="delta down">−${x.lost} pts</span>`:""}${forms?formBadge(forms.get(x.id)):""}</span></th>${COLUMNS.map(([k,,,value])=>`<td${cls(k==="j"&&behind?.has(x.id)&&"behind",k==="pts"&&"pts",extra(k),sorted(k))}>${k==="gd"?signed(value(x)):value(x)}</td>`).join("")}</tr>`;
  }).join("")}</tbody></table>`;
}
const TAG_NAMES={champion:"Campeão",cup:"Vaga na copa",promoted:"Acesso",qualified:"Classificado",playoff:"Mata-mata",relegated:"Rebaixamento"};
function legend(tags,names={},forms=null,behind=0){
  const used=[...new Set(tags)].filter(Boolean);
  return `<div class="legend">${used.length?`<p>${used.map(x=>`<span class="is-${x}"><i class="pos"></i>${escapeHtml(names[x]||TAG_NAMES[x])}</span>`).join("")}</p>`:""}<small>${TABLE_NOTE}</small>${forms?`<br><small>Boa ou má: fase nos últimos ${FORM_GAMES} jogos, que muda um pouco a força</small>`:""}${behind?`<br><small><b class="late">J em amarelo</b>: tem um jogo adiado para jogar</small>`:""}</div>`;
}
function leagueRows(t){ return t.league.table?.length ? t.league.table : t.league.teams; }
// Nas temporadas, a tabela também marca quem está ficando com vaga na copa continental.
function leagueTags(t){
  const berths=t.cfg.season && seasonBerths(t);
  return {names:berths?{cup:berths.name}:{},tag:(x,i)=>leagueRowTag(t,x,i) || (berths?.ids.has(x.id)?"cup":"")};
}
const TABLE_SCOPES=[["all","Todos os jogos"],["home","Em casa","os jogos em casa"],["away","Fora de casa","os jogos fora de casa"],["last","Últimos 5",`os últimos ${LAST_GAMES} jogos de cada time`]];
function leagueMarkup(t){
  const played=t.league.rounds.some(r=>r.matches.some(m=>m.played)), all=!played || tableScope==="all";
  const rows=all ? leagueRows(t) : scopedTable(t,tableScope), {tag,names}=leagueTags(t), forms=all ? openForms(t) : null, tags=rows.map((x,i)=>all?tag(x,i):"");
  // A posição, a cor e o time andam juntos quando a tabela é ordenada por outra coluna.
  const value=COLUMNS.find(c=>c[0]===tableSort)[3], order=[...rows.keys()]; if(tableSort!=="pts") order.sort((a,b)=>value(rows[b])-value(rows[a]) || a-b);
  const behind=all ? teamsBehind(t) : new Set();
  const scope=played ? `<select data-table-scope aria-label="Jogos que a tabela conta">${options(TABLE_SCOPES.map(x=>x.slice(0,2)),tableScope)}</select>` : "";
  return `<div class="with-side"><div>${standings(order.map(i=>rows[i]),(x,i)=>tags[order[i]],{delta:all,forms,mine:myTeamOf(t),places:order,behind,live:{sort:tableSort,scope}})}${all ? legend(tags,names,forms,behind.size).replace(/<\/div>$/,`${lostNote(t)}</div>`) : `<div class="legend"><small>Posição contando só ${TABLE_SCOPES.find(x=>x[0]===tableScope)[2]}</small><br><small>${TABLE_NOTE}</small></div>`}</div><aside>${t.league.rounds.length?gamesMarkup(t,true):""}</aside></div>`;
}
function groupTag(info){ return x=>info.directIds.has(x.id)||info.extraIds.has(x.id) ? "qualified" : info.relegatedIds.has(x.id) ? "relegated" : ""; }
function groupRules(t,info){
  const extra=info.extra ? ` e ${plural(info.extra,"melhor campanha adicional","melhores campanhas adicionais")}` : "";
  const adj=t.autoAdjustment?.target ? ` ${t.autoAdjustment.classified} classificados não fecham a chave: ${t.autoAdjustment.byes} entram direto e ${t.autoAdjustment.prelimTeams} jogam a preliminar.` : "";
  return `Classificam ${info.per} por grupo${extra}.${info.relegated?` Rebaixamento: ${info.relegated} por grupo.`:""}${adj}`;
}
function groupsMarkup(t){
  if(t.archived){
    const tag=x=>t.advanced.has(x.id) ? "qualified" : "";
    return `<div class="groups">${t.groups.map(g=>`<section class="group"><div class="group-head"><h3>Grupo ${escapeHtml(g.name)}</h3></div>${standings(g.table,tag,{delta:false,mine:myTeamOf(t)})}</section>`).join("")}</div>${legend(t.groups.flatMap(g=>g.table.map(tag)))}`;
  }
  t.groups.forEach(g=>sortGroup(g,t.cfg));
  const info=groupClassificationInfo(t), tag=groupTag(info), forms=t.currentStage==="groups" ? openForms(t) : null;
  return `<p class="lead">${groupRules(t,info)}</p><div class="groups">${t.groups.map(g=>{
    const open=g.matches.some(m=>!m.played);
    return `<section class="group"><div class="group-head"><h3>Grupo ${g.name}</h3>${open&&t.currentStage==="groups"?`<button class="link" data-sim-group="${g.name}">Jogar grupo</button>`:`<small>Encerrado</small>`}</div>${standings(g.table,tag,{forms})}</section>`;
  }).join("")}</div>${legend(t.groups.flatMap(g=>g.table.map(tag)),{},forms)}`;
}

// ---------- Jogos ----------
function matchTag(m){
  if(!m.played) return "";
  const extra=(m.meta||"").includes("A.P.");
  return [extra&&"prorrogação",m.pens&&`pênaltis ${m.pens.a} a ${m.pens.b}`,(m.meta||"").includes("gol fora")&&"gol fora"].filter(Boolean).join(", ");
}
function sideState(m,side){ return !m.played ? "" : m.winner ? (m.winner.id===m[side].id?"won":"lost") : "drew"; }
function gameRow(m){
  const side=(s)=>`<span class="game-team ${s} ${sideState(m,s)}">${teamCrest(m[s],22)}<span>${escapeHtml(m[s].name)}</span></span>`;
  // "Clássico" vai dentro do botão ou embaixo do placar: assim a linha tem sempre a mesma altura e a tela não pula entre rodadas.
  const derby=isDerby(m.home,m.away), tag=m.played ? matchTag(m) : hasScore(m) ? `ida: ${m.legs[0].homeGoals} a ${m.legs[0].awayGoals}` : "";
  return `<div class="game ${m.archived?"closed":""}${derby?" is-derby":""}"${m.id?` data-sheet-game="${m.id}"`:""}>${side("home")}${m.played
    ? `<span class="game-score"><b class="tile">${m.homeGoals}</b><b class="tile">${m.awayGoals}</b></span>`
    : `<button class="game-play" data-sim="${m.id}">Jogar${derby?`<small>Clássico</small>`:""}</button>`}${side("away")}${derby&&m.played?`<span class="sr">Clássico</span>`:""}${m.archived?"":`<button class="icon-btn game-edit" data-edit-match="${m.id}" aria-label="${m.played?"Editar":"Digitar"} placar de ${escapeAttr(m.home.name)} e ${escapeAttr(m.away.name)}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/></svg></button>`}${tag||(!m.allowDraw&&!m.archived)?`<small class="game-tag">${tag||"&nbsp;"}</small>`:""}${m.id?`<button class="sr" data-open-match="${m.id}">Ver a partida de ${escapeHtml(m.home.name)} e ${escapeHtml(m.away.name)}</button>`:""}</div>`;
}
// Tudo o que se joga, na ordem: as rodadas, as fases do mata-mata e a disputa de acesso.
function gameSteps(t){
  const rounds=t.league ? t.league.rounds.map((r,i)=>({name:`Rodada ${i+1}`,matches:r.matches}))
    : t.groups.length ? Array.from({length:roundTotal(t)},(_,i)=>({name:`Rodada ${i+1}`,group:i+1,matches:t.groups.flatMap(g=>g.matches.filter(m=>roundNumber(m.stage)===i+1))})) : [];
  return [...rounds,...[...t.knockout,...(t.access||[])].map(r=>({name:phaseLabel(r.name),byes:r.byes,matches:r.matches}))];
}
function currentStep(t){
  if(t.currentStage==="league" && t.status!=="finished") return currentLeagueRoundIndex(t);
  const steps=gameSteps(t), open=steps.findIndex(x=>x.matches.some(m=>!m.played));
  if(open>=0) return open;
  return Math.max(0,steps.length-1-(t.access?.length||0));
}
// Depois de jogar, a aba Jogos abre nos resultados que acabaram de sair, e não na rodada seguinte.
function lastPlayedStep(t){ if(t.currentStage==="league" && tournamentStarted(t)) return lastLeagueRound(t)-1; const i=gameSteps(t).findLastIndex(x=>x.matches.some(hasScore)); return i<0 ? currentStep(t) : i; }
function stepArrow(to,total,label,d){ return `<button class="icon-btn" data-round="${to}" aria-label="${label}" ${to<0||to>=total?"disabled":""}><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`; }
function gamesMarkup(t,onlyRounds=false){
  const steps=onlyRounds ? gameSteps(t).slice(0,roundTotal(t)) : gameSteps(t), total=steps.length;
  if(!total) return `<p class="lead">Os jogos desta edição não foram guardados.</p>`;
  if(selectedRound===null) selectedRound=justPlayed ? lastPlayedStep(t) : currentStep(t);
  const idx=clamp(Number(selectedRound)||0,0,total-1), step=steps[idx];
  const nav=`<div class="round-nav">${stepArrow(idx-1,total,"Rodada anterior","M15 5l-7 7 7 7")}<select data-round-select aria-label="Rodada ou fase">${steps.map((x,i)=>`<option value="${i}" ${i===idx?"selected":""}>${escapeHtml(x.name)}</option>`).join("")}</select>${stepArrow(idx+1,total,"Próxima rodada","M9 5l7 7-7 7")}</div>`;
  if(!step.group) return nav+calendarList(t,step);
  return `${nav}${stepDate(t,step)}<div class="groups">${t.groups.map(g=>{
    const here=x=>roundNumber(x.stage)===step.group, rest=(g.byes||[]).filter(here);
    return `<section class="group"><div class="group-head"><h3>Grupo ${g.name}</h3></div><div class="games">${g.matches.filter(here).map(gameRow).join("")}${rest.map(b=>`<p class="game-rest">${escapeHtml(b.team.name)} descansa</p>`).join("")}</div></section>`;
  }).join("")}</div>`;
}

// ---------- Mata-mata ----------
const TREE_SIZE=8; // confrontos da primeira fase que ainda cabem na chave
// Monta a chave da primeira fase que cabe até a final. Fases que ainda não existem viram vagas.
function knockoutTree(t){
  const start=t.knockout.findIndex(r=>r.name!=="Rodada preliminar" && r.matches.length<=TREE_SIZE);
  if(start<0) return null;
  // Edições importadas podem ter fases que não fecham uma chave: aí cada fase aparece como lista.
  if(t.archived && !t.knockout.slice(start).every((r,i,all)=>r.matches.length===2**(all.length-1-i))) return null;
  const rounds=t.knockout.slice(start), levels=rounds.map(r=>[...r.matches]);
  // Cada confronto fica no mesmo lugar do começo ao fim: a ordem dos jogos já é a da chave.
  // Só as chaves salvas em outra ordem são arrumadas, com quem alimenta cada confronto logo atrás dele.
  const from=(i,k,side)=>levels[i-1]?.slice(2*k,2*k+2).findIndex(m=>m.winner?.id===levels[i][k][side].id);
  const inOrder=levels.every((l,i)=>!i || l.every((m,k)=>from(i,k,"home")>=0 && from(i,k,"away")>=0));
  if(!inOrder && !t.cfg.redraw) for(let i=levels.length-2;i>=0;i--){
    const left=[...levels[i]];
    const take=id=>{ const k=left.findIndex(m=>m.winner?.id===id); return left.splice(k<0?0:k,1)[0]; };
    levels[i]=levels[i+1].flatMap(m=>[take(m.home.id),take(m.away.id)]).filter(Boolean);
  }
  // Os lados também seguem a chave, e não o mando: quem vem do confronto da esquerda fica em cima.
  const keys=(i,k)=>i && !t.cfg.redraw && from(i,k,"home")===1 ? ["away","home"] : ["home","away"];
  const tree=levels.map((l,i)=>l.map((m,k)=>({m,sides:keys(i,k).map(key=>({key,team:m[key]}))})));
  while(tree.at(-1).length>1){
    const prev=tree.at(-1), next=[];
    const slot=n=>!n.m || t.cfg.redraw ? {} : n.m.winner ? {team:n.m.winner} : {either:n.sides.map(s=>s.team)};
    for(let i=0;i<prev.length;i+=2) next.push({m:null,sides:[slot(prev[i]),slot(prev[i+1])]});
    tree.push(next);
  }
  return tree;
}
// Nomes compridos ficam menores, e a vaga usa as siglas quando os dois não cabem, para a caixa não crescer.
function longName(x){ return x.name.length>16 ? "small-name" : ""; }
function eitherLabel([a,b]){ return a.name.length+b.name.length>30 ? `${teamShort(a)} ou ${teamShort(b)}` : `${a.name} ou ${b.name}`; }
function treeSide(node,i){
  const {m,sides}=node, s=sides[i], key=s.key;
  const names=x=>`<span class="long">${escapeHtml(x.name)}</span><span class="short">${escapeHtml(teamShort(x))}</span>`;
  if(!s.team) return `<span class="tree-side open"><i class="slot"></i><span class="tree-name">${s.either?`<span class="long">${escapeHtml(eitherLabel(s.either))}</span><span class="short">a definir</span>`:"a definir"}</span></span>`;
  return `<span class="tree-side ${m?sideState(m,key):""}">${teamCrest(s.team,18)}<span class="tree-name ${longName(s.team)}">${names(s.team)}</span>${m?`<b class="tile">${shownGoals(m,key)}</b>`:""}</span>`;
}
function shortTag({m,sides}){ return m && !m.played && hasScore(m) ? "ida" : m?.played ? [m.pens?`pên. ${(sides[0].key==="away"?[m.pens.b,m.pens.a]:[m.pens.a,m.pens.b]).join(" a ")}`:(m.meta||"").includes("A.P.")?"prorrogação":(m.meta||"").includes("gol fora")?"gol fora":""].join("") : ""; }
function treeBox(node,cls,interactive){
  const {m}=node, tag=shortTag(node), inner=`${treeSide(node,0)}${treeSide(node,1)}${tag||interactive?`<small>${tag||"&nbsp;"}</small>`:""}`; // a linha vazia guarda o lugar da decisão, para a chave não mexer
  return m&&interactive ? `<button class="${cls} ${m.played?"":"ready"}" data-open-match="${m.id}">${inner}</button>` : `<div class="${cls} ${m&&!m.played?"ready":""}">${inner}</div>`;
}
function treeHalf(levels,interactive,mirror){
  const parts=[];
  levels.forEach((nodes,i)=>{
    const semi=i===levels.length-1;
    parts.push(semi
      ? `<div class="tree-semi">${treeBox(nodes[0],"tree-box wide",interactive)}${interactive&&nodes[0].m&&!nodes[0].m.played?`<button class="tree-play" data-sim="${nodes[0].m.id}">Jogar</button>`:""}</div>`
      : `<div class="tree-row" style="--n:${nodes.length}">${nodes.map(n=>treeBox(n,"tree-box",interactive)).join("")}</div>`);
    if(!semi) parts.push(`<div class="tree-link" style="--n:${nodes.length/2}" aria-hidden="true">${"<span><i></i><i></i><b></b></span>".repeat(nodes.length/2)}</div>`);
  });
  return `<div class="tree-half ${mirror?"mirror":""}">${(mirror?parts.reverse():parts).join("")}</div>`;
}
function treeFinal(node,interactive){
  const {m,sides}=node;
  const side=(s,i)=>`<span class="final-side ${m?sideState(m,s.key):""}">${s.team?`${teamCrest(s.team,22,true)}<strong class="${longName(s.team)}">${escapeHtml(s.team.name)}</strong>`:s.either?`<span>${escapeHtml(eitherLabel(s.either))}</span>`:`<span>a definir</span>`}</span>`;
  const tag=shortTag(node);
  const inner=`${side(sides[0],0)}<span class="final-mid"><b>Final</b>${m&&hasScore(m)?`<span class="final-score"><b class="tile">${shownGoals(m,sides[0].key)}</b><b class="tile">${shownGoals(m,sides[1].key)}</b></span>${tag?`<small>${tag}</small>`:""}`:""}</span>${side(sides[1],1)}`;
  return m&&interactive ? `<button class="tree-final" data-open-match="${m.id}">${inner}</button>` : `<div class="tree-final">${inner}</div>`;
}
function treeMarkup(t,interactive=true){
  const tree=knockoutTree(t); if(!tree) return "";
  const final=tree.at(-1)[0], levels=tree.slice(0,-1);
  const half=i=>levels.map(l=>l.slice(i*l.length/2,(i+1)*l.length/2));
  return `<div class="tree-wrap ${t.cfg.redraw?"redraw":""} ${interactive&&t.cfg.legs==="two"&&t.cfg.finalRule!=="single"?"two-leg-final":""}"><div class="tree">${levels.length?treeHalf(half(0),interactive,false):""}${treeFinal(final,interactive)}${levels.length?treeHalf(half(1),interactive,true):""}</div></div>`;
}
function phaseList(round){
  const byes=round.byes?.length ? `<p class="lead">Entram direto na fase seguinte: ${round.byes.map(x=>escapeHtml(x.name)).join(", ")}.</p>` : "";
  return `${byes}<div class="games columns">${round.matches.map(gameRow).join("")}</div>`;
}
function earlyRounds(t){ return t.archived && !knockoutTree(t) ? t.knockout : t.knockout.filter(r=>r.name==="Rodada preliminar" || r.matches.length>TREE_SIZE); }
// Na liga, as fases vão em um seletor, para não virar mais uma faixa de botões.
function bracketMarkup(t,inLeague=false){
  const early=earlyRounds(t), tree=treeMarkup(t);
  const ids=[...early.map(r=>r.name),tree&&"tree"].filter(Boolean);
  const active=ids.includes(selectedPhase)?selectedPhase:ids.at(-1);
  const phaseName=id=>id==="tree"?"Chave":phaseLabel(id);
  const chips=ids.length<2 ? "" : inLeague ? `<select data-phase-select aria-label="Fase do mata-mata">${ids.map(id=>`<option value="${escapeAttr(id)}" ${id===active?"selected":""}>${phaseName(id)}</option>`).join("")}</select>` : `<div class="chips">${ids.map(id=>`<button class="chip ${id===active?"active":""}" data-phase="${escapeAttr(id)}" aria-pressed="${id===active}">${phaseName(id)}</button>`).join("")}</div>`;
  return chips+(active==="tree" ? tree : phaseList(early.find(r=>r.name===active)));
}

// ---------- Disputa de acesso ----------
const knockoutPlaceName=n=>n===1?"campeão":n===2?"vice":`${n}º`;
function accessCampaigns(t){
  const rows=rankAccess(t,accessEntrants(t)).map(c=>`<div class="rank-row"><span class="grow">${teamLink(t.teams.find(x=>x.id===c.id))}<small>${c.league}º na primeira fase${c.knockout===null?"":`, ${knockoutPlaceName(c.knockout)} no mata-mata`}</small></span><strong>${String(c.average).replace(".",",")}</strong></div>`).join("");
  return `<section class="group"><h3>Campanhas na disputa</h3>${rows}<p class="lead">Conta a média das colocações nas duas fases, e a menor é a melhor. Quem cai na semifinal conta como 3º, e nas quartas como 5º. Na média igual, vale a posição na tabela.</p></section>`;
}
function accessMarkup(t){
  const up=promotedIds(t), who=id=>t.teams.find(x=>x.id===id), leader=t.league.table[0].id, champion=championTeam({...t,champion:playedFinal(t)?.winner.name||t.champion}).id;
  const why=id=>id===champion && id===leader ? "Campeão e líder da primeira fase" : id===champion ? "Campeão" : id===leader ? "Líder da primeira fase" : "Venceu a disputa";
  const total=t.archived ? up.length : Number(t.cfg.promotedCount), left=total-up.length;
  return `<div class="groups"><section class="group"><h3>${t.status==="finished"?"Subiram":"Já garantidos"}</h3>${up.map(id=>`<div class="rank-row">${teamLink(who(id))}<small>${why(id)}</small></div>`).join("")}${left?`<p class="lead">${left===1?"Falta 1 vaga":`Faltam ${left} vagas`}: ${left===1?"sobe quem vencer":"sobem os dois últimos que restarem na"} ${left===1?"a disputa":"disputa"}.</p>`:""}</section>
  ${[...t.access].reverse().map(r=>`<section class="group"><h3>${phaseLabel(r.name)}</h3>${r.byes?.length?`<p class="lead">${r===t.access.at(-1)&&t.status==="finished"?"Subiu sem precisar jogar esta fase":"Esperam a próxima fase"}: ${r.byes.map(x=>escapeHtml(x.name)).join(", ")}.</p>`:""}<div class="games columns">${r.matches.map(gameRow).join("")}</div></section>`).join("")}${t.archived?"":accessCampaigns(t)}</div>
  <p class="lead">Jogam a disputa os times do 2º ao 4º lugar da primeira fase e do mata-mata, menos quem já subiu. Jogo único, na casa da melhor campanha.</p>`;
}

// ---------- Campeão ----------
// O líder da primeira fase, quando o campeão sai do mata-mata.
function bestCampaignMarkup(t){
  const x=bestCampaign(t); if(!x) return "";
  return `<div class="best-campaign"><small>Melhor campanha da primeira fase</small><div class="rank-row">${teamLink(x,28)}<strong>${plural(x.pts,"ponto","pontos")}</strong></div></div>`;
}
function championTeam(t){ return t.teams.find(x=>x.name===t.champion) || {name:t.champion}; }
function teamRecord(t,id){
  const r={played:0,lost:0};
  allTournamentMatches(t).filter(m=>m.played).flatMap(m=>m.legs?.length===2?m.legs:[m]).forEach(m=>{
    const home=m.home.id===id; if(!home && m.away.id!==id) return;
    r.played++; if(home?m.homeGoals<m.awayGoals:m.awayGoals<m.homeGoals) r.lost++;
  });
  return r;
}
function championMarkup(t){
  const champ=championTeam(t), rec=teamRecord(t,champ.id);
  let path=[], text="";
  if(t.knockout.length){
    const own=t.knockout.flatMap(r=>r.matches.filter(m=>m.played&&(m.home.id===champ.id||m.away.id===champ.id)));
    const seen=m=>{ const home=m.home.id===champ.id; return {rival:home?m.away:m.home,score:home?`${m.homeGoals} a ${m.awayGoals}`:`${m.awayGoals} a ${m.homeGoals}`,pens:m.pens?(home?`${m.pens.a} a ${m.pens.b}`:`${m.pens.b} a ${m.pens.a}`):""}; };
    path=own.slice(-4).map(m=>{ const x=seen(m); return [phaseLabel(m.stage),x.score,x.rival.name+(x.pens?` (pên. ${x.pens})`:"")]; });
    const f=own.length?seen(own.at(-1)):null;
    text=f?(f.pens?`Bateu ${f.rival.name} nos pênaltis, por ${f.pens}, depois do ${f.score} na final.`:`Bateu ${f.rival.name} por ${f.score} na final.`):"";
  }else if(t.league || t.groups.length){
    const rows=t.league?leagueRows(t):t.groups[0].table, [a,b]=rows;
    const gap=a.pts-(b?.pts||0);
    path=[["Pontos",a.pts,`em ${plural(rec.played,"jogo","jogos")}`],["Vitórias",a.w,plural(a.d,"empate","empates")],["Gols",a.gf,`${a.ga} sofridos`],["Saldo",signed(a.gf-a.ga),"de gols"]];
    text=b?(gap?`Terminou ${plural(gap,"ponto","pontos")} à frente de ${b.name}.`:`Empatou em pontos com ${b.name} e levou no desempate.`):"";
  }
  if(rec.played && !allTournamentMatches(t).some(m=>onlyAggregate(t,m))) text+=rec.lost?` ${plural(rec.lost,"derrota","derrotas")} em ${plural(rec.played,"jogo","jogos")}.`:` Nenhuma derrota em ${plural(rec.played,"jogo","jogos")}.`;
  return `<div class="champion"><div class="champion-title"><h2 class="champion-name">${escapeHtml(t.champion)}</h2><div class="flaps" role="img" aria-label="Campeão">${[..."CAMPEÃO"].map(x=>`<b class="tile flap">${x}</b>`).join("")}</div>${titleNumber(t)?`<p class="champion-times">${timesText(titleNumber(t))}</p>`:""}</div><div class="champion-body"><div class="champion-cup">${TROPHY.svg(tournamentTrophy(t),{w:150})}</div><div class="champion-text">${teamCrest(champ,70)}<p>${escapeHtml(text)}</p></div></div>${path.length?`<div class="champion-path">${path.map(([a,b,c])=>`<div><small>${escapeHtml(a)}</small><strong>${escapeHtml(b)}</strong><span>${escapeHtml(c)}</span></div>`).join("")}</div>`:""}${bestCampaignMarkup(t)}</div>`;
}
// O nome ocupa a largura da tela, seja curto ou comprido.
function fitChampionName(root){
  const el=root.querySelector(".champion-name"); if(!el) return;
  el.style.fontSize="100px"; el.style.width="min-content"; el.style.maxWidth="none";
  const natural=el.offsetWidth, room=el.parentElement.clientWidth;
  el.style.width=el.style.maxWidth="";
  if(natural) el.style.fontSize=`${Math.floor(clamp(room/natural*98,30,150))}px`;
}

// ---------- Números ----------
function numbersMarkup(t){
  // Antes da volta, a ida conta como um jogo.
  const played=allTournamentMatches(t).filter(hasScore).map(m=>m.played ? m : {...m,...m.legs[0],played:true,archived:true});
  if(!played.length) return `<p class="lead">Os números aparecem depois da primeira partida.</p>`;
  const teams=new Map(), goals=m=>m.homeGoals+m.awayGoals;
  const add=(x,gf,ga)=>{ const s=teams.get(x.id)||{team:x,gf:0,ga:0,n:0}; s.gf+=gf; s.ga+=ga; s.n++; teams.set(x.id,s); };
  played.forEach(m=>{ add(m.home,m.homeGoals,m.awayGoals); add(m.away,m.awayGoals,m.homeGoals); });
  const total=played.reduce((n,m)=>n+goals(m),0), list=[...teams.values()];
  const games=played.reduce((n,m)=>n+(m.legs?.length===2||onlyAggregate(t,m)?2:1),0);
  const by=f=>[...played].sort((a,b)=>f(b)-f(a)||goals(b)-goals(a))[0];
  const rank=(title,rows,value)=>`<section class="group"><h3>${title}</h3><ol class="rank">${rows.slice(0,5).map(s=>`<li><span class="team">${teamCrest(s.team,18)}<span class="team-name">${escapeHtml(s.team.name)}</span></span><b>${value(s)}</b></li>`).join("")}</ol></section>`;
  const single=(title,m)=>`<section class="group"><h3>${title}</h3><div class="games">${gameRow(m)}</div></section>`;
  return `<div class="figures"><div><strong>${games}</strong><span>${games===1?"jogo":"jogos"}</span></div><div><strong>${total}</strong><span>${total===1?"gol":"gols"}</span></div><div><strong>${(total/games).toFixed(1).replace(".",",")}</strong><span>gols por jogo</span></div></div>${chartMarkup(t)}<div class="groups">${rank("Mais gols marcados",[...list].sort((a,b)=>b.gf-a.gf||a.n-b.n),s=>s.gf)}${rank("Menos gols sofridos por jogo",[...list].sort((a,b)=>a.ga/a.n-b.ga/b.n||b.n-a.n),s=>(s.ga/s.n).toFixed(1).replace(".",","))}${single("Maior goleada",by(m=>Math.abs(m.homeGoals-m.awayGoals)))}${single("Mais gols em uma partida",by(goals))}</div>`;
}

// ---------- Imagens ----------
const EXPORTS={
  table:{width:t=>t.league?640:1000,name:"tabela",body:t=>{
    if(t.league){ const {tag,names}=leagueTags(t), rows=leagueRows(t); return standings(rows,tag,{delta:false,mine:myTeamOf(t)})+legend(rows.map(tag),names).replace(/<\/div>$/,`${lostNote(t)}</div>`); }
    const tag=t.archived ? x=>t.advanced.has(x.id)?"qualified":"" : groupTag(groupClassificationInfo(t));
    return `<div class="groups">${t.groups.map(g=>`<section class="group"><div class="group-head"><h3>Grupo ${g.name}</h3></div>${standings(g.table,tag,{delta:false,mine:myTeamOf(t)})}</section>`).join("")}</div>${legend(t.groups.flatMap(g=>g.table.map(tag)))}`;
  }},
  bracket:{width:()=>1100,name:"mata-mata",body:t=>earlyRounds(t).map(r=>`<h3>${phaseLabel(r.name)}</h3>${phaseList(r)}`).join("")+treeMarkup(t,false)},
  champion:{width:()=>390,name:"campeao",body:championMarkup}
};
async function exportImage(kind){
  const t=shownTournament(); if(!t) return;
  if(typeof html2canvas!=="function"){ toast("Não consegui abrir o gerador de imagens. Feche e abra o Brocket."); return; }
  const spec=EXPORTS[kind], width=spec.width(t);
  const sheet=document.createElement("div");
  sheet.className=`export-sheet export-${kind}`;
  sheet.style.width=`${width}px`;
  sheet.innerHTML=`<header><strong>${escapeHtml(t.cfg.championshipName||t.cfg.name)}</strong><span>${escapeHtml([t.cfg.divisionName,t.cfg.seasonName].filter(Boolean).join(", "))}</span></header>${spec.body(t)}<footer>Brocket</footer>`;
  document.body.appendChild(sheet);
  try{
    await document.fonts.ready;
    if(kind==="champion") fitChampionName(sheet);
    sheet.querySelectorAll("img[data-drawn]").forEach(x=>{ x.src=x.dataset.drawn; });
    await embedCrests(sheet);
    await Promise.all([...sheet.querySelectorAll("img")].map(i=>i.decode().catch(()=>{})));
    const canvas=await html2canvas(sheet,{backgroundColor:"#0D4A33",scale:width<500?3:2,useCORS:true,logging:false,onclone:embedStyles,windowWidth:Math.max(width,window.innerWidth)});
    const a=document.createElement("a");
    a.href=canvas.toDataURL("image/png");
    a.download=`${slug([t.cfg.championshipName||t.cfg.name,t.cfg.divisionName,spec.name].filter(Boolean).join("-"))}.png`;
    a.click();
  }catch{ toast("Não consegui gerar a imagem."); }
  finally{ sheet.remove(); }
}

// Os botões do rodapé trocam de função no mesmo lugar (ex.: a última quarta de final vira a semifinal).
// Um toque logo depois de outro, em um botão que acabou de aparecer ali, era para o anterior: não vale.
let lastTap={key:"",at:0};
document.addEventListener("click",e=>{
  const button=e.target.closest("button"), dock=button?.closest(".dock"), now=performance.now();
  const key=dock ? button.textContent.replace(/\d+/g,"") : button;
  if(dock && key!==lastTap.key && now-lastTap.at<500){ e.stopImmediatePropagation(); e.preventDefault(); return; }
  lastTap={key,at:now};
},true);
document.addEventListener("click",e=>{
  const hit=s=>e.target.closest(s);
  const menuButton=hit("#menuButton");
  if(menuButton){ toggleMenu($("#tournamentMenu").hidden); return; }
  if(!$("#tournamentMenu").hidden) toggleMenu(false);
  const tab=hit("[data-tournament-tab]"); if(tab){ tournamentTab=tab.dataset.tournamentTab; renderTournament(); return; }
  const phase=hit("[data-phase]"); if(phase){ selectedPhase=phase.dataset.phase; renderTournament(); return; }
  const sort=hit("[data-table-sort]"); if(sort){ const key=sort.dataset.tableSort; tableSort=tableSort===key ? "pts" : key; withMotion(renderTournament,{scores:false}); $(`[data-table-sort="${key}"]`)?.focus({preventScroll:true}); return; }
  const round=hit("[data-round]"); if(round){ selectedRound=Number(round.dataset.round); renderTournament(); return; }
  const open=hit("[data-open-match]"); if(open){ openMatch(open.dataset.openMatch,sheetPartOf(open)); return; }
  if(hit("[data-close-match]") || e.target.id==="matchSheet"){ closeMatch(); return; }
  const image=hit("[data-export]"); if(image){ exportImage(image.dataset.export); return; }
  const action=hit("[data-action]")?.dataset.action;
  if(action) ({"simulate-round":simulateRound,live:liveRound,"simulate-next":simulateNext,"simulate-all":simulateAll,"delete-tournament":deleteActiveTournament})[action]();
});
document.addEventListener("change",e=>{
  if(e.target.matches("[data-round-select]")){ selectedRound=Number(e.target.value); renderTournament(); }
  if(e.target.matches("[data-table-scope]")){ tableScope=e.target.value; withMotion(renderTournament,{scores:false}); $("[data-table-scope]")?.focus({preventScroll:true}); }
  if(e.target.matches("[data-phase-select]")){ selectedPhase=e.target.value; renderTournament(); }
});
document.addEventListener("keydown",e=>{ if(e.key!=="Escape") return; toggleMenu(false); if(!$("#yearSheet").hidden){ closeYears(); return; } if(!$("#manualResultModal").hidden) closeManualResult(); else{ closeMatch(); closeTeamSheet(); } });
window.addEventListener("resize",()=>fitChampionName($("#tournamentBody")));
window.addEventListener("load",()=>document.fonts?.ready.then(()=>fitChampionName($("#tournamentBody"))));
