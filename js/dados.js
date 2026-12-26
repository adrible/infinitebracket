const STORAGE = "brocket-0-7";
const LEGACY_KEYS = ["brocket-0-7-6-1","brocket-v7","brocket-v6-polida","brocket-v5","brocket-v4","brocket-v3"];

const packs = {
  brasileiros:{ name:"Clubes brasileiros", icon:"🇧🇷", teams:[["Flamengo",86],["Palmeiras",86],["Botafogo",84],["Atlético-MG",82],["São Paulo",82],["Fluminense",81],["Corinthians",80],["Grêmio",80],["Internacional",80],["Athletico-PR",79],["Bahia",78],["Fortaleza",78],["Cruzeiro",78],["Vasco",77],["Santos",77],["Ceará",74],["Sport",73],["Vitória",73],["Bragantino",78],["Cuiabá",72]]},
  europeus:{ name:"Clubes europeus", icon:"🇪🇺", teams:[["Real Madrid",94],["Manchester City",93],["Bayern München",91],["PSG",90],["Liverpool",90],["Barcelona",89],["Arsenal",88],["Inter de Milão",88],["Bayer Leverkusen",87],["Atlético de Madrid",87],["Borussia Dortmund",86],["Milan",85],["Juventus",84],["Napoli",84],["Chelsea",84],["RB Leipzig",83],["Benfica",83],["Sporting",82],["Porto",82],["Tottenham",82],["Manchester United",82],["Roma",82],["Ajax",79],["Sevilla",79]]},
  sulamericanos:{ name:"Sul-americanos", icon:"🌎", teams:[["River Plate",84],["Boca Juniors",82],["Independiente del Valle",78],["Racing",78],["Estudiantes",77],["LDU",76],["Peñarol",76],["Nacional-URU",76],["Atlético Nacional",76],["Olimpia",75],["Colo-Colo",75],["San Lorenzo",75],["Cerro Porteño",74],["Barcelona SC",74],["Millonarios",74],["Universidad de Chile",73],["Deportivo Cali",72],["Independiente",76],["Lanús",78],["Rosario Central",77],["Universitario",75],["Libertad",75],["Junior",75],["Bolívar",74],["Sporting Cristal",73]]},
  globais:{ name:"Clubes globais", icon:"🌍", teams:[["Al Hilal",82],["Al Nassr",81],["Al Ahly",79],["Al Ittihad",79],["Monterrey",78],["América-MEX",78],["Tigres",77],["Mamelodi Sundowns",76],["Wydad Casablanca",76],["Inter Miami",76],["LAFC",75],["Urawa Red Diamonds",75],["Kawasaki Frontale",75],["Zamalek",75],["Yokohama F. Marinos",74],["Ulsan HD",74],["Seattle Sounders",74],["Jeonbuk Hyundai",73]]},
  selecoes:{ name:"Seleções mundiais", icon:"🏳️", teams:[
["França",93],["Argentina",92],["Brasil",91],["Inglaterra",90],["Espanha",89],["Portugal",89],["Alemanha",88],["Holanda",87],["Itália",86],["Bélgica",85],["Uruguai",84],["Croácia",84],
["Colômbia",82],["Marrocos",82],["Suíça",82],["Senegal",81],["Dinamarca",81],["Japão",80],["México",79],["Estados Unidos",79],["Coreia do Sul",79],["Egito",79],["Chile",78],["Austrália",77],
["Equador",80],["Nigéria",79],["Irã",78],["Costa do Marfim",78],["Argélia",78],["Turquia",80],["Sérvia",79],["Noruega",78],["Polônia",78],["Ucrânia",78],["Áustria",80],["Canadá",77],
["Arábia Saudita",76],["Qatar",75],["Gana",76],["Camarões",77],["Tunísia",77],["África do Sul",75],["Paraguai",75],["Peru",76],["Panamá",73],["Jamaica",73],["Nova Zelândia",72],["Uzbequistão",74]
]},
  brasilB:{ name:"Brasil Série B", icon:"🇧🇷", teams:[["Goiás",75],["Coritiba",74],["Avaí",72],["Chapecoense",71],["Guarani",70],["Ponte Preta",70],["Vila Nova",70],["Novorizontino",71],["CRB",70],["Operário-PR",69],["Paysandu",69],["Remo",69],["Amazonas",68],["Botafogo-SP",68],["Criciúma",73],["Juventude",73],["Mirassol",75],["Atlético-GO",73],["América-MG",72],["Náutico",70]]},
  brasilC:{ name:"Brasil Série C", icon:"🇧🇷", teams:[["Londrina",69],["Athletic-MG",69],["Santa Cruz",68],["Figueirense",68],["Ituano",68],["Volta Redonda",68],["São Bernardo",68],["Brusque",67],["CSA",67],["ABC",67],["Botafogo-PB",67],["Caxias",67],["Ypiranga-RS",67],["Portuguesa",67],["Confiança",66],["América-RN",66],["Tombense",66],["Joinville",65],["Itabaiana",65],["Anápolis",65]]},
  europaElite:{ name:"Europa elite", icon:"⭐", teams:[["Real Madrid",94],["Manchester City",93],["Bayern München",91],["PSG",90],["Liverpool",90],["Barcelona",89],["Arsenal",88],["Inter de Milão",88],["Atlético de Madrid",87],["Bayer Leverkusen",87],["Borussia Dortmund",86],["Juventus",84]]},
  europaAlternativos:{ name:"Europa alternativos", icon:"🇪🇺", teams:[["Aston Villa",83],["Newcastle",82],["Brighton",80],["Lille",79],["Lyon",79],["Marseille",80],["Atalanta",83],["Fiorentina",81],["Lazio",81],["Real Sociedad",81],["Villarreal",80],["Athletic Bilbao",81],["Braga",78],["PSV",82],["Feyenoord",81],["Celtic",78],["Rangers",77],["Galatasaray",81],["Fenerbahçe",80],["Shakhtar Donetsk",78]]},
  inglaterra:{ name:"Liga da Inglaterra", icon:"🏴󠁧󠁢󠁥󠁮󠁧󠁿", teams:[["Manchester City",93],["Liverpool",90],["Arsenal",88],["Chelsea",84],["Aston Villa",83],["Newcastle",82],["Tottenham",82],["Manchester United",82],["Brighton",80],["Nottingham Forest",80],["Crystal Palace",80],["Bournemouth",79],["Fulham",79],["Everton",79],["Brentford",78],["Leeds United",77],["Sunderland",77],["Ipswich Town",75],["Coventry City",74],["Hull City",73]]},
  espanha:{ name:"Liga da Espanha", icon:"🇪🇸", teams:[["Real Madrid",94],["Barcelona",89],["Atlético de Madrid",87],["Real Sociedad",81],["Athletic Bilbao",81],["Villarreal",80],["Betis",80],["Sevilla",79],["Celta de Vigo",78],["Valencia",78],["Osasuna",77],["Rayo Vallecano",77],["Espanyol",77],["Getafe",76],["Alavés",76],["Levante",75],["Elche",75],["Deportivo La Coruña",74],["Málaga",73],["Racing Santander",73]]},
  italia:{ name:"Liga da Itália", icon:"🇮🇹", teams:[["Inter de Milão",88],["Milan",85],["Juventus",84],["Napoli",84],["Atalanta",83],["Roma",82],["Fiorentina",81],["Lazio",81],["Bologna",81],["Como",80],["Torino",78],["Udinese",77],["Genoa",77],["Sassuolo",76],["Parma",76],["Cagliari",76],["Lecce",75],["Monza",74],["Venezia",74],["Frosinone",73]]},
  alemanha:{ name:"Liga da Alemanha", icon:"🇩🇪", teams:[["Bayern München",91],["Bayer Leverkusen",87],["Borussia Dortmund",86],["RB Leipzig",83],["Stuttgart",82],["Eintracht Frankfurt",82],["Freiburg",80],["Hoffenheim",79],["Borussia Mönchengladbach",78],["Mainz",78],["Werder Bremen",78],["Union Berlin",77],["Augsburg",77],["Hamburgo",76],["Colônia",76],["Schalke 04",75],["Elversberg",73],["Paderborn",73]]},
  franca:{ name:"Liga da França", icon:"🇫🇷", teams:[["PSG",90],["Monaco",82],["Marseille",80],["Lille",79],["Lyon",79],["Nice",79],["Lens",79],["Rennes",79],["Strasbourg",79],["Toulouse",76],["Brest",76],["Paris FC",76],["Lorient",74],["Auxerre",74],["Angers",73],["Le Havre",73],["Troyes",72],["Le Mans",71]]},
  championsLeague:{ name:"Champions League", icon:"⭐", teams:[["Real Madrid",94],["Manchester City",93],["Bayern München",91],["PSG",90],["Liverpool",90],["Barcelona",89],["Arsenal",88],["Inter de Milão",88],["Bayer Leverkusen",87],["Atlético de Madrid",87],["Borussia Dortmund",86],["Milan",85],["Juventus",84],["Napoli",84],["Chelsea",84],["RB Leipzig",83],["Benfica",83],["Aston Villa",83],["Atalanta",83],["Sporting",82],["Porto",82],["Tottenham",82],["Manchester United",82],["Roma",82],["Newcastle",82],["PSV",82],["Fiorentina",81],["Lazio",81],["Real Sociedad",81],["Athletic Bilbao",81],["Feyenoord",81],["Galatasaray",81],["Brighton",80],["Marseille",80],["Villarreal",80],["Fenerbahçe",80],["Ajax",79],["Sevilla",79],["Lille",79],["Lyon",79],["Braga",78],["Celtic",78],["Shakhtar Donetsk",78],["Rangers",77]]},
  africa:{ name:"Clubes africanos", icon:"🌍", teams:[["Al Ahly",79],["Zamalek",75],["Pyramids",74],["Mamelodi Sundowns",76],["Orlando Pirates",72],["Wydad Casablanca",76],["Raja Casablanca",75],["Esperance",74],["Étoile du Sahel",72],["TP Mazembe",73],["Simba SC",71],["Young Africans",71]]},
  asia:{ name:"Clubes asiáticos", icon:"🌏", teams:[["Al Hilal",82],["Al Nassr",81],["Al Ittihad",79],["Al Ahli",78],["Urawa Red Diamonds",75],["Kawasaki Frontale",75],["Yokohama F. Marinos",74],["Vissel Kobe",74],["Ulsan HD",74],["Jeonbuk Hyundai",73],["Pohang Steelers",72],["Shanghai Port",72],["Al Sadd",73],["Persepolis",72]]},
  concacaf:{ name:"Clubes CONCACAF", icon:"🌎", teams:[["América-MEX",78],["Monterrey",78],["Tigres",77],["Cruz Azul",76],["Chivas",75],["Pachuca",76],["Inter Miami",76],["LAFC",75],["Seattle Sounders",74],["Columbus Crew",74],["NYCFC",72],["Philadelphia Union",72],["Toronto FC",70],["Saprissa",69],["Alajuelense",68]]},
  selecoesEuropa:{ name:"Seleções Europa", icon:"🇪🇺", teams:[["França",93],["Inglaterra",90],["Espanha",89],["Portugal",89],["Alemanha",88],["Holanda",87],["Itália",86],["Bélgica",85],["Croácia",84],["Suíça",82],["Dinamarca",81],["Áustria",80],["Turquia",80],["Sérvia",79],["Escócia",77],["Noruega",78],["Polônia",78],["Ucrânia",78]]},
  selecoesAmerica:{ name:"Seleções América do Sul", icon:"🌎", teams:[["Argentina",92],["Brasil",91],["Uruguai",84],["Colômbia",82],["Equador",80],["Chile",78],["Peru",76],["Paraguai",75],["Venezuela",75],["Bolívia",72]]},
  selecoesAfrica:{ name:"Seleções África", icon:"🌍", teams:[["Marrocos",82],["Senegal",81],["Egito",79],["Nigéria",79],["Costa do Marfim",78],["Argélia",78],["Tunísia",77],["Camarões",77],["Gana",76],["África do Sul",75],["Mali",75],["Congo DR",74]]},
  selecoesAsia:{ name:"Seleções Ásia", icon:"🌏", teams:[["Japão",80],["Coreia do Sul",79],["Irã",78],["Austrália",77],["Arábia Saudita",76],["Qatar",75],["Iraque",74],["Uzbequistão",74],["Emirados Árabes",73],["China",70]]},
  selecoesConcacaf:{ name:"Seleções CONCACAF", icon:"🌎", teams:[["México",79],["Estados Unidos",79],["Canadá",77],["Costa Rica",74],["Panamá",73],["Jamaica",73],["Honduras",71],["El Salvador",69],["Haiti",69],["Trinidad e Tobago",68]]},
  classicos:{ name:"Times clássicos", icon:"📜", teams:[["Santos 1962",94],["Brasil 1970",98],["Milan 1989",95],["Barcelona 2011",97],["Real Madrid 2017",95],["Manchester United 1999",93],["Ajax 1995",92],["Boca Juniors 2003",90],["São Paulo 2005",89],["Flamengo 1981",91],["Palmeiras 1999",88],["Inter 2010",90]]},
    bluelock: {
    name: "Blue Lock",
    icon: "🔒",
    teams: [
      ["Japão",86],
      ["França",96],
      ["Espanha",94],
      ["Brasil",91],
      ["Argentina",88],
      ["Itália",87],
      ["Suíça",84],
      ["Holanda",92],
      ["Austrália",85],
      ["Portugal",86],
      ["Canadá",82],
      ["Arábia Saudita",82],
      ["Marrocos",85],
      ["Uruguai",84],
      ["Turquia",82],
      ["Noruega",84],
      ["Estados Unidos",83],
      ["Polônia",84],
      ["México",80],
      ["Alemanha",91],
      ["Sérvia",82],
      ["Camarões",81],
      ["China",85],
      ["Colômbia",83],
      ["Argélia",80],
      ["Senegal",83],
      ["Tunísia",83],
      ["Suécia",83],
      ["Áustria",82],
      ["Peru",81],
      ["Croácia",81],
      ["Venezuela",80]
    ]
  }
};

const KNOWN_SHORTS = {
  "Flamengo":"FLA", "Palmeiras":"PAL", "Botafogo":"BOT", "Atlético-MG":"CAM", "São Paulo":"SAO", "Fluminense":"FLU", "Corinthians":"COR", "Grêmio":"GRE", "Internacional":"INT", "Athletico-PR":"CAP", "Bahia":"BAH", "Fortaleza":"FOR", "Cruzeiro":"CRU", "Vasco":"VAS", "Santos":"SAN", "Ceará":"CEA", "Sport":"SPT", "Vitória":"VIT", "Bragantino":"RBB", "Cuiabá":"CUI",
  "Goiás":"GOI", "Coritiba":"CFC", "Avaí":"AVA", "Chapecoense":"CHA", "Guarani":"GUA", "Ponte Preta":"PON", "Vila Nova":"VIL", "Novorizontino":"NOV", "CRB":"CRB", "Operário-PR":"OPE", "Paysandu":"PAY", "Remo":"REM", "Amazonas":"AMA", "Botafogo-SP":"BSP", "Criciúma":"CRI", "Juventude":"JUV", "Mirassol":"MIR", "Atlético-GO":"ACG", "América-MG":"AMG", "Náutico":"NAU",
  "Londrina":"LON", "Athletic-MG":"ATC", "Santa Cruz":"STA", "Figueirense":"FIG", "Ituano":"ITU", "Volta Redonda":"VOL", "São Bernardo":"SBE", "Brusque":"BRU", "CSA":"CSA", "ABC":"ABC", "Botafogo-PB":"BPB", "Caxias":"CAX", "Ypiranga-RS":"YPI", "Portuguesa":"POR", "Confiança":"CON", "América-RN":"ARN", "Tombense":"TOM", "Joinville":"JEC", "Itabaiana":"ITA", "Anápolis":"ANA",
  "Real Madrid":"RMA", "Manchester City":"MCI", "Bayern München":"BAY", "PSG":"PSG", "Liverpool":"LIV", "Barcelona":"BAR", "Arsenal":"ARS", "Inter de Milão":"INT", "Bayer Leverkusen":"B04", "Atlético de Madrid":"ATM", "Borussia Dortmund":"BVB", "Milan":"MIL", "Juventus":"JUV", "Napoli":"NAP", "Chelsea":"CHE", "RB Leipzig":"RBL", "Benfica":"BEN", "Sporting":"SCP", "Porto":"POR", "Tottenham":"TOT", "Manchester United":"MUN", "Roma":"ROM", "Ajax":"AJA", "Sevilla":"SEV",
  "Aston Villa":"AVL", "Newcastle":"NEW", "Brighton":"BHA", "Lille":"LIL", "Lyon":"LYO", "Marseille":"OM", "Atalanta":"ATA", "Fiorentina":"FIO", "Lazio":"LAZ", "Real Sociedad":"RSO", "Villarreal":"VIL", "Athletic Bilbao":"ATH", "Braga":"BRA", "PSV":"PSV", "Feyenoord":"FEY", "Celtic":"CEL", "Rangers":"RAN", "Galatasaray":"GAL", "Fenerbahçe":"FEN", "Shakhtar Donetsk":"SHK",
  "Nottingham Forest":"NFO", "Crystal Palace":"CRY", "Bournemouth":"BOU", "Fulham":"FUL", "Everton":"EVE", "Brentford":"BRE", "Leeds United":"LEE", "Sunderland":"SUN", "Ipswich Town":"IPS", "Coventry City":"COV", "Hull City":"HUL",
  "Betis":"BET", "Celta de Vigo":"CEL", "Valencia":"VAL", "Osasuna":"OSA", "Rayo Vallecano":"RAY", "Espanyol":"ESP", "Getafe":"GET", "Alavés":"ALA", "Levante":"LEV", "Elche":"ELC", "Deportivo La Coruña":"DEP", "Málaga":"MLG", "Racing Santander":"RSA",
  "Bologna":"BOL", "Como":"COM", "Torino":"TOR", "Udinese":"UDI", "Genoa":"GEN", "Sassuolo":"SAS", "Parma":"PAR", "Cagliari":"CAG", "Lecce":"LEC", "Monza":"MON", "Venezia":"VEN", "Frosinone":"FRO",
  "Stuttgart":"VFB", "Eintracht Frankfurt":"SGE", "Freiburg":"SCF", "Hoffenheim":"TSG", "Borussia Mönchengladbach":"BMG", "Mainz":"M05", "Werder Bremen":"SVW", "Union Berlin":"FCU", "Augsburg":"FCA", "Hamburgo":"HSV", "Colônia":"KOE", "Schalke 04":"S04", "Elversberg":"ELV", "Paderborn":"SCP",
  "Monaco":"ASM", "Nice":"NIC", "Lens":"LEN", "Rennes":"REN", "Strasbourg":"STR", "Toulouse":"TOU", "Brest":"BRS", "Paris FC":"PFC", "Lorient":"LOR", "Auxerre":"AUX", "Angers":"ANG", "Le Havre":"HAC", "Troyes":"TRO", "Le Mans":"LMA",
  "River Plate":"RIV", "Boca Juniors":"BOC", "Independiente del Valle":"IDV", "Racing":"RAC", "Estudiantes":"EST", "LDU":"LDU", "Peñarol":"PEN", "Nacional-URU":"NAC", "Atlético Nacional":"NAL", "Olimpia":"OLI", "Colo-Colo":"COL", "San Lorenzo":"SLO", "Cerro Porteño":"CER", "Barcelona SC":"BSC", "Millonarios":"MIL", "Universidad de Chile":"UCH", "Deportivo Cali":"CAL", "Independiente":"IND", "Lanús":"LAN", "Rosario Central":"ROS", "Universitario":"UNI", "Libertad":"LIB", "Junior":"JUN", "Bolívar":"BOL", "Sporting Cristal":"CRI",
  "Al Hilal":"HIL", "Al Nassr":"NAS", "Al Ahly":"AHL", "Al Ittihad":"ITT", "Monterrey":"MTY", "América-MEX":"AME", "Tigres":"TIG", "Mamelodi Sundowns":"SUN", "Wydad Casablanca":"WYD", "Inter Miami":"MIA", "LAFC":"LAFC", "Urawa Red Diamonds":"URA", "Kawasaki Frontale":"KAW", "Zamalek":"ZAM", "Yokohama F. Marinos":"YFM", "Ulsan HD":"ULS", "Seattle Sounders":"SEA", "Jeonbuk Hyundai":"JEO",
  "Al Ahli":"AHL", "Vissel Kobe":"VIS", "Pohang Steelers":"POH", "Shanghai Port":"SIP", "Al Sadd":"SAD", "Persepolis":"PER", "Orlando Pirates":"PIR", "Raja Casablanca":"RCA", "Esperance":"EST", "Étoile du Sahel":"ESS", "TP Mazembe":"TPM", "Simba SC":"SIM", "Young Africans":"YNG",
  "Cruz Azul":"CAZ", "Chivas":"CHI", "Pachuca":"PAC", "Columbus Crew":"CLB", "NYCFC":"NYC", "Philadelphia Union":"PHI", "Toronto FC":"TOR", "Saprissa":"SAP", "Alajuelense":"ALA",
  "França":"FRA", "Argentina":"ARG", "Brasil":"BRA", "Inglaterra":"ENG", "Espanha":"ESP", "Portugal":"POR", "Alemanha":"GER", "Holanda":"NED", "Itália":"ITA", "Bélgica":"BEL", "Uruguai":"URU", "Croácia":"CRO", "Colômbia":"COL", "Marrocos":"MAR", "Suíça":"SUI", "Senegal":"SEN", "Dinamarca":"DEN", "Japão":"JPN", "México":"MEX", "Estados Unidos":"USA", "Coreia do Sul":"KOR", "Egito":"EGY", "Chile":"CHI", "Austrália":"AUS", "Equador":"ECU", "Nigéria":"NGA", "Irã":"IRN", "Costa do Marfim":"CIV", "Argélia":"ALG", "Turquia":"TUR", "Sérvia":"SRB", "Noruega":"NOR", "Polônia":"POL", "Ucrânia":"UKR", "Áustria":"AUT", "Canadá":"CAN", "Arábia Saudita":"KSA", "Qatar":"QAT", "Gana":"GHA", "Camarões":"CMR", "Tunísia":"TUN", "África do Sul":"RSA", "Paraguai":"PAR", "Peru":"PER", "Panamá":"PAN", "Jamaica":"JAM", "Nova Zelândia":"NZL", "Uzbequistão":"UZB", "Escócia":"SCO", "Iraque":"IRQ", "Emirados Árabes":"UAE", "China":"CHN", "Venezuela":"VEN", "Bolívia":"BOL", "Mali":"MLI", "Congo DR":"COD", "Costa Rica":"CRC", "Honduras":"HON", "El Salvador":"SLV", "Haiti":"HAI", "Trinidad e Tobago":"TRI",
  "Santos 1962":"SAN", "Brasil 1970":"BRA", "Milan 1989":"MIL", "Barcelona 2011":"BAR", "Real Madrid 2017":"RMA", "Manchester United 1999":"MUN", "Ajax 1995":"AJA", "Boca Juniors 2003":"BOC", "São Paulo 2005":"SAO", "Flamengo 1981":"FLA", "Palmeiras 1999":"PAL", "Inter 2010":"INT"
};
function cleanShort(v){ return `${v||""}`.trim().toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5); }
function fallbackShort(name){ const letters=`${name||""}`.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]/g,"").toUpperCase(); return (letters||"---").slice(0,3); }
function teamShort(t){ return cleanShort(t?.short) || cleanShort(KNOWN_SHORTS[t?.name]) || fallbackShort(t?.name); }

function crestHash(str){
  let h=2166136261;
  for(let i=0;i<`${str||""}`.length;i++){ h^=`${str||""}`.charCodeAt(i); h=Math.imul(h,16777619)>>>0; }
  return h>>>0;
}
const CREST_PALETTE=[
  ["#e11d48","#7f1d1d"],["#f59e0b","#78350f"],["#10b981","#064e3b"],["#3b82f6","#1e3a8a"],
  ["#8b5cf6","#4c1d95"],["#ec4899","#831843"],["#14b8a6","#134e4a"],["#f97316","#7c2d12"],
  ["#0ea5e9","#0c4a6e"],["#a3a3a3","#3f3f46"],["#eab308","#713f12"],["#22c55e","#14532d"]
];
function crestInitials(name){
  const clean=`${name||""}`.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s-]/gu,"").trim();
  const parts=clean.split(/\s+/).filter(Boolean);
  if(!parts.length) return "?";
  if(parts.length===1) return (parts[0][0]+(parts[0][1]||"")).toUpperCase();
  return (parts[0][0]+parts.at(-1)[0]).toUpperCase();
}
function builtinPackCrest(name,source=""){
  const h=crestHash(`${source}:${name}`);
  const [a,b]=CREST_PALETTE[h%CREST_PALETTE.length];
  const initials=crestInitials(name).replace(/[^A-Z0-9]/g,"").slice(0,3) || "?";
  const shape=["shield","round","diamond"][h%3];
  const band=(h>>3)%4;
  const stripe = band===0
    ? `<path d="M0 36h96v24H0z" fill="rgba(255,255,255,.22)"/>`
    : band===1
      ? `<path d="M22 0h18v96H22zM56 0h18v96H56z" fill="rgba(255,255,255,.18)"/>`
      : band===2
        ? `<path d="M-8 75L74-7l16 16L8 91z" fill="rgba(255,255,255,.18)"/>`
        : `<circle cx="48" cy="48" r="22" fill="rgba(255,255,255,.13)"/>`;
  const mask = shape==="round"
    ? `<circle cx="48" cy="48" r="44"/>`
    : shape==="diamond"
      ? `<path d="M48 4 92 48 48 92 4 48z"/>`
      : `<path d="M48 4 86 14 82 58 48 92 14 58 10 14z"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="c">${mask}</clipPath></defs><g clip-path="url(#c)"><rect width="96" height="96" fill="url(#g)"/>${stripe}<path d="M8 8h80v80H8z" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4"/></g><text x="48" y="57" text-anchor="middle" font-family="Arial, sans-serif" font-size="${initials.length>2?24:30}" font-weight="900" fill="white" style="paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:3">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function ensureTeamCrest(name,source=""){
  const n=`${name||""}`.trim();
  if(!n) return "";
  data.crests ||= {};
  if(!data.crests[n]) data.crests[n]=builtinPackCrest(n,source);
  return data.crests[n];
}

function teamCrestUrl(t){
  const name=typeof t==="string"?t:t?.name;
  return (typeof t==="object" && t?.crest) || data.crests?.[name] || data.crests?.[`${name||""}`.trim()] || "";
}
function escapeHtml(v){ return `${v??""}`.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }
function escapeAttr(v){ return escapeHtml(v).replace(/`/g,"&#96;"); }

const starter = { competitions:[], customTeams:[], customPacks:[], crests:{}, footballDataToken:"", activeTournament:null, seasons:[], openSeason:null };

const RECOVERY = "brocket-0-7-recuperacao";
let loadProblem=false;   // os dados salvos estavam ilegíveis ao abrir
let saveBlocked=false;   // não gravar: perderia dados ilegíveis que não couberam na cópia
let saveFailed=false;
let onSaveFailed=null;   // telas.js define como avisar
let data = load();
// Completa os campos que faltam. Vale para dados do navegador e para backups importados.
function sanitizeLoadedData(d){
  const isObject=x=>!!x && typeof x==="object" && !Array.isArray(x);
  const objects=v=>Array.isArray(v) ? v.filter(isObject) : [];
  d={...structuredClone(starter),...(isObject(d)?d:{})};
  d.competitions=objects(d.competitions);
  d.competitions.forEach(c=>{ c.id ||= uid(); c.name=`${c.name||"Campeonato"}`; c.editions=objects(c.editions); c.editions.forEach(e=>{ e.id ||= uid(); }); });
  d.customTeams=objects(d.customTeams).filter(t=>t.name);
  d.customTeams.forEach(t=>{ t.id ||= teamId(t.name); });
  d.customPacks=objects(d.customPacks);
  d.customPacks.forEach(p=>{ p.id ||= `pack_${uid()}`; p.teams=objects(p.teams); });
  d.crests=isObject(d.crests) ? d.crests : {};
  d.footballDataToken=`${d.footballDataToken || localStorage.getItem("brocket-football-data-token") || ""}`;
  // Temporadas: os torneios do ano são guardados em formato curto e abertos aqui.
  d.seasons=objects(d.seasons).filter(s=>isObject(s.teams) && Array.isArray(s.divisions) && s.divisions.length && s.divisions.every(x=>isObject(x) && Array.isArray(x.ids) && x.ids.length>1 && x.ids.every(id=>isObject(s.teams[id]) && s.teams[id].name)));
  d.seasons.forEach(s=>{
    s.id ||= uid(); s.name=`${s.name||"Temporadas"}`; s.number=Number(s.number)||1; s.history=objects(s.history).filter(h=>objects(h.divisions).length && h.divisions.every(x=>isObject(x) && Array.isArray(x.rows)));
    Object.entries(s.teams).forEach(([id,x])=>{ x.id=id; x.power=Number(x.power)||70; x.base=Number(x.base)||x.power; });
    // As copas dependem das listas de classificados: sem elas, a liga continua sem copas.
    s.guests=isObject(s.guests) ? s.guests : {};
    Object.entries(s.guests).forEach(([id,x])=>{ x.id=id; x.power=Number(x.power)||70; x.base=Number(x.base)||x.power; });
    s.cups=objects(s.cups).filter(c=>["national","continental"].includes(c.kind) && c.name && Array.isArray(c.ids) && c.ids.length>3 && c.ids.every(id=>s.teams[id]?.name || s.guests[id]?.name));
    // Torneio do ano ilegível: a temporada atual recomeça, com os mesmos times e o histórico intacto.
    try{ s.tournaments=[...s.divisions,...s.cups].map((_,i)=>unpackTournament(s.tournaments[i])); }catch{ s.tournaments=null; }
  });
  const open=isObject(d.openSeason) && d.seasons.find(s=>s.id===d.openSeason.id);
  if(!open || !(d.openSeason.division<open.divisions.length+open.cups.length)) d.openSeason=null;
  const t=d.activeTournament;
  if(!isObject(t) || !isObject(t.cfg) || !Array.isArray(t.teams) || (t.cfg.format==="league" && Number(t.cfg.teamCount)>24)) d.activeTournament=null;
  else{
    compactCrests(t,d.crests);
    if(t.saved && !t.editionId){
      // Torneios encerrados até a 0.8.4 não guardavam qual edição criaram.
      const editions=d.competitions.find(c=>c.id===t.cfg.competitionId)?.editions||[];
      t.editionId=editions.filter(e=>e.name===t.cfg.name && e.champion===t.champion).at(-1)?.id;
    }
  }
  return d;
}
data=sanitizeLoadedData(data);
if(data.competitions?.length===1 && data.competitions[0]?.name==="Copa da Galera" && data.competitions[0]?.editions?.some(e=>e.name==="2024") && data.competitions[0]?.editions?.some(e=>e.name==="2025")){
  data.competitions=[];
  save();
}
if(!data.crests || !Object.keys(data.crests).length){
  Object.values(packs).forEach(p=>p.teams.forEach(([name])=>{ data.crests[name]=builtinPackCrest(name,p.name); }));
  save();
}

function uid(){ return crypto?.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)+Date.now(); }
// Lê o que está salvo. Se estiver ilegível, guarda uma cópia antes que algo grave por cima.
function load(){
  const raw = localStorage.getItem(STORAGE) || LEGACY_KEYS.map(k=>localStorage.getItem(k)).find(Boolean);
  if(!raw) return structuredClone(starter);
  try{
    const parsed=JSON.parse(raw);
    if(!parsed || typeof parsed!=="object" || Array.isArray(parsed)) throw new Error("formato inesperado");
    return parsed;
  }catch{
    loadProblem=true;
    // Só libera a gravação se a cópia couber; sem ela, salvar perderia os dados.
    try{ localStorage.setItem(RECOVERY,raw); }catch{ saveBlocked=true; }
    return structuredClone(starter);
  }
}
// Devolve false quando o navegador não aceita gravar (por exemplo, sem espaço).
function save(){
  let ok=!saveBlocked;
  if(ok) try{ localStorage.setItem(STORAGE, JSON.stringify(storedData())); }catch{ ok=false; }
  if(!ok && !saveFailed) onSaveFailed?.();
  saveFailed=!ok;
  return ok;
}
function slug(s){ return `${s}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
// Nomes só com emojis ou letras não latinas ficam sem slug: usam um código do próprio nome.
function teamId(name){ return slug(name) || `time-${crestHash(name).toString(36)}`; }
function team(name,power,source="",short="",crest=""){
  const manualShort=cleanShort(short);
  return { id:teamId(name), name, power, source, short: manualShort || cleanShort(KNOWN_SHORTS[name]) || "", crest: `${crest||""}`.trim() };
}
function shuffle(a){ return a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); }
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
function formatLabel(f){ return {playoffs:"Mata-mata direto",groups:"Grupos + mata-mata",clubWorldCup:"Grupos + mata-mata",league:"Pontos corridos"}[f] || f; }
function competitionNameFromCfg(c){ return (c?.championshipName || c?.competitionName || c?.name || "Campeonato").trim(); }
function divisionLabel(c){ return (c?.divisionName || "").trim(); }
function autoEditionName(c){
  const comp=competitionNameFromCfg(c);
  const div=divisionLabel(c);
  const season=c?.seasonName || c?.customEditionName || "Temporada 1";
  return [comp, div, season].filter(Boolean).join(" — ");
}
function allPacks(){
  const custom = {};
  (data.customPacks||[]).forEach(p=>custom[p.id]={name:p.name, icon:"🧩", teams:p.teams.map(t=>[t.name,t.power,t.short||"",t.crest||data.crests?.[t.name]||""])});
  return {...packs, ...custom};
}
function rankEntries(obj,asc=false){ return Object.entries(obj).sort((a,b)=>asc ? (a[1]-b[1] || a[0].localeCompare(b[0])) : (b[1]-a[1] || a[0].localeCompare(b[0]))); }

function isFinalStage(stage){ return String(stage||"").trim().toLowerCase()==="final"; }

function normalizeCompetitionName(name){
  return `${name||""}`.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
const COMPETITION_TEMPLATES=[
  {key:"champions", title:"Champions League", aliases:["champions league","champions","ucl","uefa champions league"], format:"groups", packs:["europeus","europaAlternativos"], teamCount:32, groupCount:8, groupSize:4, qualifiersPerGroup:2, bestExtraQualifiers:0, groupTurns:"double", legs:"two", finalRule:"single", extraTime:true, penalties:true, awayGoals:false, tiePreset:"grupos", footballDataCode:"CL", hint:"Clubes europeus, fase de grupos e mata-mata."},
  {key:"libertadores", title:"Copa Libertadores", aliases:["libertadores","copa libertadores","conmebol libertadores"], format:"groups", packs:["sulamericanos","brasileiros"], teamCount:32, groupCount:8, groupSize:4, qualifiersPerGroup:2, bestExtraQualifiers:0, groupTurns:"double", legs:"two", finalRule:"single", extraTime:false, penalties:true, awayGoals:false, tiePreset:"grupos", footballDataCode:"CLI", hint:"Clubes sul-americanos, sem prorrogação no modelo Libertadores."},
  {key:"world-cup", title:"Copa do Mundo", aliases:["copa do mundo","world cup","mundial de selecoes","mundial de seleções","fifa world cup","copa do mundo fifa"], format:"groups", packs:["selecoes"], teamCount:48, groupCount:12, groupSize:4, qualifiersPerGroup:2, bestExtraQualifiers:8, groupTurns:"single", legs:"single", finalRule:"single", extraTime:true, penalties:true, awayGoals:false, tiePreset:"grupos", footballDataCode:"WC", hint:"Seleções, 12 grupos de 4 e melhores terceiros."},
  {key:"club-world-cup", title:"Mundial de Clubes", aliases:["mundial de clubes","club world cup","fifa club world cup","super mundial","mundial de clubes fifa","copa do mundo de clubes"], format:"groups", packs:["globais","europeus","brasileiros","sulamericanos"], teamCount:32, groupCount:8, groupSize:4, qualifiersPerGroup:2, bestExtraQualifiers:0, groupTurns:"single", legs:"single", finalRule:"single", extraTime:true, penalties:true, awayGoals:false, tiePreset:"grupos", footballDataCode:"", hint:"Clubes globais com grupos e mata-mata."},
  {key:"brasileirao", title:"Brasileirão Série A", aliases:["brasileirao","brasileirão","serie a brasil","série a brasil","campeonato brasileiro","brasileirao serie a","campeonato brasileiro serie a","brasileiro serie a","brasileiro série a"], format:"league", packs:["brasileiros"], teamCount:20, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:4, tiePreset:"brasileirao", footballDataCode:"BSA", hint:"Pontos corridos, clubes brasileiros e rebaixamento."},
  {key:"premier-league", title:"Premier League", aliases:["premier league","epl","inglaterra premier"], format:"league", packs:["inglaterra"], teamCount:20, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:3, tiePreset:"brasileirao", footballDataCode:"PL", hint:"Liga nacional em pontos corridos."},
  {key:"la-liga", title:"La Liga", aliases:["la liga","laliga","primera division","primera división","liga espanhola"], format:"league", packs:["espanha"], teamCount:20, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:3, tiePreset:"brasileirao", footballDataCode:"PD", hint:"Liga nacional em pontos corridos."},
  {key:"serie-a-italia", title:"Serie A Italiana", aliases:["serie a italiana","serie a italia","série a italiana","calcio","liga italiana"], format:"league", packs:["italia"], teamCount:20, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:3, tiePreset:"brasileirao", footballDataCode:"SA", hint:"Liga nacional em pontos corridos."},
  {key:"bundesliga", title:"Bundesliga", aliases:["bundesliga","liga alema","liga alemã"], format:"league", packs:["alemanha"], teamCount:18, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:2, tiePreset:"brasileirao", footballDataCode:"BL1", hint:"Liga nacional alemã em pontos corridos."},
  {key:"ligue-1", title:"Ligue 1", aliases:["ligue 1","liga francesa","francesao","francesão"], format:"league", packs:["franca"], teamCount:18, leagueTurns:"double", divisionTier:"top", promotedCount:0, relegatedCount:2, tiePreset:"brasileirao", footballDataCode:"FL1", hint:"Liga nacional francesa em pontos corridos."}
];
// Reconhece o campeonato pelo nome exato, ignorando ano e temporada.
function resolveCompetitionTemplate(name){
  const n=normalizeCompetitionName(name);
  const base=n.replace(/\b(temporada|edicao)( \d+)?\b/g," ").replace(/\b\d{2,4}\b/g," ").replace(/\s+/g," ").trim();
  if(!base) return null;
  return COMPETITION_TEMPLATES.find(t=>[t.title,...t.aliases].map(normalizeCompetitionName).some(x=>x===n || x===base)) || null;
}
const footballOrgConfig={
  baseUrl:"https://api.football-data.org/v4",
  codes:{champions:"CL", premier:"PL", laliga:"PD", serieA:"SA", bundesliga:"BL1", ligue1:"FL1", worldCup:"WC", brasileirao:"BSA"}
};
async function footballDataRequest(path){
  const token=(data.footballDataToken || localStorage.getItem("brocket-football-data-token") || "").trim();
  if(!token) throw new Error("Cole e salve o token do football-data.org em Configurações antes de buscar escudos oficiais.");
  const res=await fetch(`${footballOrgConfig.baseUrl}${path}`,{headers:{"X-Auth-Token":token}});
  if(!res.ok){
    let msg=`Erro ${res.status}`;
    try{ const body=await res.json(); msg=body.message || body.error || msg; }catch(e){}
    throw new Error(msg);
  }
  return res.json();
}
async function fetchFootballOrgCompetition(code){
  return footballDataRequest(`/competitions/${encodeURIComponent(code)}`);
}
async function fetchFootballOrgTeams(competitionCode){
  const fd=await footballDataRequest(`/competitions/${encodeURIComponent(competitionCode)}/teams`);
  return fd.teams || [];
}
function mapFootballOrgTeamToBrocketTeam(t,source="Football-data.org"){
  const name=t.shortName || t.name || t.tla;
  if(!name) return null;
  const short=cleanShort(t.tla || t.shortName || t.name);
  const crest=t.crest || t.crestUrl || t.crestURI || t.logo || t.logoUrl || "";
  if(crest) data.crests[name]=crest;
  return team(name,70,source,short,crest);
}
// Para cada time oficial, o time do Brocket com a mesma sigla ou o mesmo nome (ou undefined).
function crestMatches(official,known){
  const key=normalizeCompetitionName;
  return official.map(t=>known.find(k=>key(k.name)===key(t.name)) || known.find(k=>teamShort(k)===cleanShort(t.short)));
}
function applyOfficialCrestsToPack(packName, teams, known=[]){
  data.customPacks ||= [];
  const mapped=(teams||[]).map(t=>mapFootballOrgTeamToBrocketTeam(t,packName)).filter(Boolean);
  if(!mapped.length) return null;
  // Quem o Brocket já conhece mantém o nome e a força, e ganha o escudo oficial.
  crestMatches(mapped,known).forEach((k,i)=>{
    if(!k) return;
    const {crest,short}=mapped[i];
    if(crest) data.crests[k.name]=crest;
    mapped[i]=team(k.name,k.power,packName,k.short||short,crest);
  });
  const id=`pack_fd_${slug(packName)}_${Date.now()}`;
  data.customPacks.push({id, name:`${packName} — oficial`, teams:mapped});
  return {id,name:`${packName} — oficial`,teams:mapped};
}

function applyImportedCrests(input){
  if(!input || typeof input!=="object") return 0;
  data.crests ||= {};
  let count=0;
  const add=(name,url)=>{
    if(!name || !url) return;
    data.crests[String(name).trim()] = String(url).trim();
    count++;
  };
  Object.entries(input.crests||input.crestMap||input.logos||{}).forEach(([name,url])=>add(name,url));
  const scanTeams=(teams=[])=>teams.forEach(t=>{
    if(typeof t==="string") return;
    const name=t.name||t.team||t.title;
    const url=t.crest||t.crestUrl||t.logo||t.logoUrl||t.badge||t.badgeUrl;
    add(name,url);
  });
  scanTeams(input.teams||[]);
  (input.customTeams||[]).forEach(t=>scanTeams([t]));
  (input.packs||input.customPacks||[]).forEach(p=>scanTeams(p.teams||[]));
  (input.competitions||[]).forEach(c=>{
    scanTeams(c.teams||[]);
    (c.editions||[]).forEach(e=>scanTeams((e.teams||[]).map(x=>typeof x==="string"?{name:x}:x)));
  });
  return count;
}
function normalizeImportedTeam(t,source="Importado"){
  if(typeof t==="string") return team(t,70,source);
  const name=t.name||t.team||t.title;
  if(!name) return null;
  const power=clamp(Number(t.power||t.rating||t.strength)||70,1,100);
  const short=cleanShort(t.short||t.shortName||t.abbr||t.code);
  const crest=t.crest||t.crestUrl||t.logo||t.logoUrl||t.badge||t.badgeUrl||"";
  if(crest) data.crests[name]=crest;
  return team(name,power,source,short,crest);
}
// Lê o texto e junta aos dados. Se algo estiver fora do formato, nada muda.
// Devolve { competitions, packs, teams, crests }, com as quantidades, ou { error }.
function importChampionships(raw){
  let input;
  try{ input=JSON.parse(raw); }catch{ return {error:"O texto não está completo ou não é JSON. Nada foi importado."}; }
  if(Array.isArray(input)) input={competitions:input};
  if(!input || typeof input!=="object") return {error:"O texto não está no formato esperado. Nada foi importado."};
  const before=structuredClone(data);
  try{
    const count=addImported(input);
    if(!Object.values(count).some(Boolean)) return {error:"Não encontrei campeonatos, pacotes, times nem escudos neste texto. Nada foi importado."};
    data=sanitizeLoadedData(data);
    return count;
  }catch{
    data=before;
    return {error:"O texto não está no formato esperado. Nada foi importado. Toque em Exemplo para ver como ele deve ser."};
  }
}
function addImported(input){
  data.competitions ||= []; data.customPacks ||= []; data.customTeams ||= []; data.crests ||= {};
  const crestCount=applyImportedCrests(input);
  let compCount=0, packCount=0, teamCount=0;

  if(Array.isArray(input.customTeams)){
    input.customTeams.map(t=>normalizeImportedTeam(t,"Importado")).filter(Boolean).forEach(t=>{
      if(!data.customTeams.some(x=>x.id===t.id)) { data.customTeams.push(t); teamCount++; }
    });
  }
  const packs=[...(input.packs||[]), ...(input.customPacks||[])];
  packs.forEach(p=>{
    const name=p.name||p.title||"Pacote importado";
    const teams=(p.teams||[]).map(t=>normalizeImportedTeam(t,name)).filter(Boolean);
    if(teams.length){
      data.customPacks.push({id:"pack_"+slug(name)+"_"+Date.now()+"_"+packCount, name, teams});
      packCount++;
    }
  });
  (input.competitions||[]).forEach(c=>{
    const name=c.name||c.championshipName||c.title||"Campeonato importado";
    const comp={id:uid(), name, editions:Array.isArray(c.editions)?c.editions:[]};
    data.competitions.push(comp);
    compCount++;
    const teams=(c.teams||[]).map(t=>normalizeImportedTeam(t,name)).filter(Boolean);
    if(teams.length){
      data.customPacks.push({id:"pack_"+slug(name)+"_"+Date.now()+"_"+packCount, name:`${name} — importado`, teams});
      packCount++;
    }
  });
  if(input.name && input.teams && !input.competitions){
    const name=input.name||"Campeonato importado";
    const teams=(input.teams||[]).map(t=>normalizeImportedTeam(t,name)).filter(Boolean);
    data.competitions.push({id:uid(), name, editions:[]});
    compCount++;
    if(teams.length){
      data.customPacks.push({id:"pack_"+slug(name)+"_"+Date.now(), name:`${name} — importado`, teams});
      packCount++;
    }
  }
  return {competitions:compCount,packs:packCount,teams:teamCount,crests:crestCount};
}
function exampleChampionshipImport(){
  return JSON.stringify({
    competitions:[{name:"Champions Brocket", editions:[]}],
    packs:[{name:"Champions Brocket", teams:[
      {name:"Liverpool",power:88,short:"LIV"},
      {name:"PSG",power:88,short:"PSG"},
      {name:"Bayern München",power:89,short:"BAY"},
      {name:"Barcelona",power:87,short:"BAR"}
    ]}],
    crests:{
      "Liverpool":"",
      "PSG":"",
      "Bayern München":"",
      "Barcelona":""
    }
  },null,2);
}

function refreshBuiltinPackCrests(){
  data.crests ||= {};
  let count=0;
  Object.values(packs).forEach(p=>p.teams.forEach(([name])=>{
    if(name && !data.crests[name]){ data.crests[name]=builtinPackCrest(name,p.name); count++; }
  }));
  (data.customPacks||[]).forEach(p=>(p.teams||[]).forEach(t=>{
    if(t?.name && !t.crest && !data.crests[t.name]){ const u=builtinPackCrest(t.name,p.name); data.crests[t.name]=u; t.crest=u; count++; }
  }));
  save(); renderAll();
  return count;
}

function flattenMatches(t){ return allTournamentMatches(t).filter(m=>m.played).map(m=>({home:m.home.name,away:m.away.name,homeGoals:m.homeGoals,awayGoals:m.awayGoals,winner:m.winner?.name || (m.homeGoals===m.awayGoals?null:(m.homeGoals>m.awayGoals?m.home.name:m.away.name)),loser:m.loser?.name || null,stage:m.stage,meta:m.meta,pens:m.pens,played:true,...(m.legs?.length===2?{legs:m.legs.map(l=>[l.homeGoals,l.awayGoals])}:{})})); }
// O campeonato foi apagado com o torneio em andamento: volta, para a edição não se perder.
function restoreCompetition(t){
  const s=t.cfg.season && data.seasons.find(x=>x.id===t.cfg.season.id);
  if(t.cfg.season && !s) return null;
  const c=s ? seasonCompetition([...s.divisions,...s.cups][t.cfg.season.division],t.cfg.championshipName,s) : {id:uid(),name:competitionNameFromCfg(t.cfg),editions:[]};
  if(!s) data.competitions.push(c);
  t.cfg.competitionId=c.id;
  return c;
}
// Torneios ainda não encerrados que vão salvar uma edição neste campeonato.
function runningTournamentsOf(c){ return [data.activeTournament,...data.seasons.flatMap(s=>s.tournaments||[])].filter(t=>t && t.cfg.saveMode!=="single" && t.cfg.competitionId===c.id && t.status!=="finished"); }
// O nome aparece também nas edições salvas e nos torneios abertos.
function renameCompetition(c,name){
  const old=c.name, swap=text=>`${text||""}`.startsWith(`${old} — `) ? name+text.slice(old.length) : text;
  c.name=name;
  c.editions.forEach(e=>{ e.name=swap(e.name); if(e.championshipName===old) e.championshipName=name; });
  [data.activeTournament,...data.seasons.flatMap(s=>s.tournaments||[])].filter(t=>t && t.cfg.saveMode!=="single" && t.cfg.competitionId===c.id).forEach(t=>{ t.cfg.name=swap(t.cfg.name); if(t.cfg.championshipName===old) t.cfg.championshipName=name; });
}
// Cria a edição quando o torneio termina; se ele for editado depois, atualiza a mesma edição.
function saveEdition(t){
  if(t.status!=="finished" || t.cfg.saveMode==="single") return;
  if(t.saved){
    const edition=savedEdition(t);
    if(edition) Object.assign(edition,buildEdition(t));
    return;
  }
  const c=data.competitions.find(x=>x.id===t.cfg.competitionId) || restoreCompetition(t); if(!c) return;
  t.editionId=uid(); t.saved=true;
  c.editions.push({id:t.editionId, ...buildEdition(t), date:new Date().getFullYear().toString()});
}

function statsFor(c){
  const editions=c.editions||[], games=new Map(editions.map(e=>[e,editionMatches(e)])), matches=[...games.values()].flat(), teams=[...new Set(editions.flatMap(e=>e.teams||[]))];
  const titles={}, vices={}, finals={}, parts={}, pensTitles={}, teamStats={};
  const ensure=n=> n ? (teamStats[n] ||= {team:n,titles:0,vices:0,finals:0,parts:0,played:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,points:0}) : null;
  editions.forEach(e=>{ if(e.champion){titles[e.champion]=(titles[e.champion]||0)+1; ensure(e.champion).titles++;} if(e.runnerUp){vices[e.runnerUp]=(vices[e.runnerUp]||0)+1; ensure(e.runnerUp).vices++;} [e.champion,e.runnerUp].filter(Boolean).forEach(n=>{finals[n]=(finals[n]||0)+1; ensure(n).finals++;}); (e.teams||[]).forEach(n=>{parts[n]=(parts[n]||0)+1; ensure(n).parts++;}); const fm=games.get(e).find(m=>isFinalStage(m.stage)); if(fm?.pens && e.champion) pensTitles[e.champion]=(pensTitles[e.champion]||0)+1; });
  matches.forEach(m=>{ const h=ensure(m.home), a=ensure(m.away); if(!h||!a) return; const hg=Number(m.homeGoals||0), ag=Number(m.awayGoals||0); h.gf+=hg;h.ga+=ag;h.played++;a.gf+=ag;a.ga+=hg;a.played++; if(hg>ag){h.w++;a.l++;h.points+=3;} else if(hg<ag){a.w++;h.l++;a.points+=3;} else {h.d++;a.d++;h.points++;a.points++;} });
  Object.values(teamStats).forEach(t=>t.gd=t.gf-t.ga);
  const leaguePoints={}, leagueWins={}, leagueGF={}, leagueDefense={};
  editions.forEach(e=>(e.leagueTable||[]).forEach(r=>{ leaguePoints[r.team]=(leaguePoints[r.team]||0)+(r.pts||0); leagueWins[r.team]=(leagueWins[r.team]||0)+(r.w||0); leagueGF[r.team]=(leagueGF[r.team]||0)+(r.gf||0); leagueDefense[r.team]=(leagueDefense[r.team]===undefined?(r.ga||0):Math.min(leagueDefense[r.team],r.ga||0)); }));
  const biggestWin=matches.map(m=>({m,diff:Math.abs((m.homeGoals||0)-(m.awayGoals||0)),total:(m.homeGoals||0)+(m.awayGoals||0)})).sort((a,b)=>b.diff-a.diff||b.total-a.total)[0]?.m;
  const finalGoals=matches.filter(m=>isFinalStage(m.stage)).map(m=>({m,total:(m.homeGoals||0)+(m.awayGoals||0)})).sort((a,b)=>b.total-a.total)[0]?.m;
  const undefeated=editions.filter(e=>e.champion && !games.get(e).some(m=> (m.home===e.champion && m.homeGoals<m.awayGoals) || (m.away===e.champion && m.awayGoals<m.homeGoals))).map(e=>e.champion);
  const topChampion=rankEntries(titles)[0]?.[0] || "—";
  return {editions,matches,teams,titles,vices,finals,parts,pensTitles,teamStats,leaguePoints,leagueWins,leagueGF,leagueDefense,biggestWin,finalGoals,undefeated,topChampion};
}

// Só o maior campeão, para as listas: não precisa abrir os jogos de todas as edições.
function topChampionOf(c){
  const titles={};
  (c.editions||[]).forEach(e=>{ if(e.champion) titles[e.champion]=(titles[e.champion]||0)+1; });
  return rankEntries(titles)[0]?.[0] || "—";
}

// Tudo o que um time fez nas edições salvas, de qualquer campeonato. O histórico guarda só nomes.
// { campaigns: [{competition, label, season, champion, runnerUp, position, stage}], w, d, l, gf, ga, bestWin, worstLoss, rival }
function teamHistory(name){
  const out={campaigns:[],w:0,d:0,l:0,gf:0,ga:0,bestWin:null,worstLoss:null,rival:null}, rivals={};
  data.competitions.forEach(c=>(c.editions||[]).forEach(e=>{
    if(!(e.teams||[]).includes(name) && e.champion!==name && e.runnerUp!==name) return;
    const place=(e.leagueTable||[]).findIndex(r=>r.team===name);
    const campaign={competition:c.name,label:e.season?`Temporada ${e.season.number}`:`${e.name||""}`.split(" — ").at(-1),season:e.season||null,champion:e.champion===name,runnerUp:e.runnerUp===name,position:place<0?null:place+1,stage:""};
    editionMatches(e).forEach(m=>{
      const home=m.home===name; if(!home && m.away!==name) return;
      const own=Number(home?m.homeGoals:m.awayGoals)||0, other=Number(home?m.awayGoals:m.homeGoals)||0, rival=home?m.away:m.home;
      const winner=m.winner || (own===other?null:own>other?name:rival);
      out.gf+=own; out.ga+=other; out[!winner?"d":winner===name?"w":"l"]++;
      rivals[rival]=(rivals[rival]||0)+1;
      campaign.stage=/^Grupo /.test(m.stage||"")?"Grupos":m.stage||"";
      // Em ida e volta o placar salvo é a soma dos dois jogos: não serve de maior goleada.
      if(e.legs==="two" && !isFinalStage(m.stage) && campaign.stage!=="Grupos") return;
      const game={own,other,rival}, gap=own-other, better=x=>!x || Math.abs(gap)>Math.abs(x.own-x.other) || Math.abs(gap)===Math.abs(x.own-x.other) && own+other>x.own+x.other;
      if(gap>0 && better(out.bestWin)) out.bestWin=game;
      if(gap<0 && better(out.worstLoss)) out.worstLoss=game;
    });
    out.campaigns.push(campaign);
  }));
  const top=rankEntries(rivals)[0];
  if(top) out.rival={name:top[0],times:top[1]};
  return out;
}

// ---------- Formato curto ----------
// Uma liga de 20 times tem 380 jogos. Nas temporadas, cada jogo vira uma lista de números:
// [mandante, visitante, gols, gols, vencedor, decisão, pênaltis, ida e volta]. Os times são posições na lista da edição.
function trimEnd(a){ while(a.length && (a.at(-1)===null || a.at(-1)===undefined || a.at(-1)==="")) a.pop(); return a; }
function packEditionMatches(names,matches){
  const at=new Map(names.map((n,i)=>[n,i])), stages=[...new Set(matches.map(m=>m.stage))];
  return {stages,games:matches.map(m=>trimEnd([stages.indexOf(m.stage),at.get(m.home),at.get(m.away),m.homeGoals,m.awayGoals,
    m.homeGoals===m.awayGoals && m.winner ? (m.winner===m.home?0:1) : null, m.meta||null, m.pens?[m.pens.a,m.pens.b]:null, m.legs||null]))};
}
function editionMatches(e){
  if(!Array.isArray(e.games)) return e.matches||[];
  return e.games.map(([stage,h,a,homeGoals,awayGoals,tied,meta,pens,legs])=>{
    const home=e.teams[h], away=e.teams[a], homeWon=homeGoals===awayGoals ? tied===0 : homeGoals>awayGoals;
    const draw=homeGoals===awayGoals && (tied===null || tied===undefined);
    return {home,away,homeGoals,awayGoals,winner:draw?null:homeWon?home:away,loser:draw?null:homeWon?away:home,stage:e.stages[stage],meta:meta||"",pens:pens?{a:pens[0],b:pens[1]}:null,played:true,...(legs?{legs}:{})};
  });
}
// Torneio em andamento de uma temporada. Os times aparecem uma vez só; as partidas apontam para eles.
function packTournament(t){
  const at=new Map(t.teams.map((x,i)=>[x.id,i])), i=x=>at.get(x.id);
  const game=m=>trimEnd([i(m.home),i(m.away),...(m.played?[m.homeGoals,m.awayGoals,m.winner?(m.winner.id===m.home.id?0:1):null,m.meta||null,m.pens?[m.pens.a,m.pens.b]:null,m.legs?.length===2?m.legs.map(l=>[l.homeGoals,l.awayGoals]):null]:[])]);
  const byes=list=>list?.map(b=>[b.stage,i(b.team)]);
  return {...t,packed:1,
    league:t.league && {teams:t.league.teams,table:t.league.table.map(i),rounds:t.league.rounds.map(r=>[r.name,r.matches.map(game)])},
    groups:t.groups.map(g=>({name:g.name,teams:g.teams,table:g.table.map(i),byes:byes(g.byes),matches:g.matches.map(m=>[m.stage,game(m)])})),
    knockout:t.knockout.map(r=>({name:r.name,byes:r.byes?.map(i),matches:r.matches.map(game)}))};
}
function unpackTournament(t){
  if(!t.packed) return t;
  const {packed,...out}=t, team=i=>{ const x=t.teams[i]; if(!x) throw new Error("time ausente"); return x; };
  // No mata-mata, o time carrega o grupo de onde veio.
  const origin=new Map(t.groups.flatMap(g=>g.table.map((i,pos)=>[i,{group:g.name,pos:pos+1}])));
  const seeded=i=>origin.has(i) ? {...team(i),...origin.get(i)} : team(i);
  const game=(stage,allowDraw,find)=>([h,a,homeGoals=null,awayGoals=null,won,meta,pens,legs])=>{
    const home=find(h), away=find(a), played=homeGoals!==null, decided=played && (won===0 || won===1);
    const m={id:uid(),home,away,stage,allowDraw,played,homeGoals,awayGoals,winner:decided?(won?away:home):null,loser:decided?(won?home:away):null,meta:meta||""};
    if(pens) m.pens={a:pens[0],b:pens[1]};
    if(legs) m.legs=legs.map(([hg,ag],k)=>({home:k?away:home,away:k?home:away,homeGoals:hg,awayGoals:ag}));
    return m;
  };
  const rows=(g)=>{ const byId=new Map(g.teams.map(x=>[x.id,x])); return g.table.map(i=>byId.get(team(i).id)); };
  out.league=t.league && {teams:t.league.teams,table:rows(t.league),rounds:t.league.rounds.map(([name,matches])=>({name,matches:matches.map(game(name,true,team))}))};
  out.groups=t.groups.map(g=>({name:g.name,teams:g.teams,table:rows(g),byes:g.byes?.map(([stage,i])=>({stage,team:team(i)})),matches:g.matches.map(([stage,m])=>game(stage,true,team)(m))}));
  out.knockout=t.knockout.map(r=>{ const x={name:r.name,matches:r.matches.map(game(r.name,false,seeded))}; if(r.byes) x.byes=r.byes.map(seeded); return x; });
  return out;
}
function storedData(){ return {...data,seasons:data.seasons.map(s=>({...s,tournaments:s.tournaments?.map(packTournament)}))}; }

// ---------- Torneio na tela ----------
// Pode ser o torneio único ou uma divisão de uma temporada: abrir um não apaga o outro.
function openSeasonData(){ return data.seasons.find(s=>s.id===data.openSeason?.id) || null; }
function currentTournament(){ const s=openSeasonData(); return s ? s.tournaments[data.openSeason.division] : data.activeTournament; }
function setCurrentTournament(t){ const s=openSeasonData(); if(s) s.tournaments[data.openSeason.division]=t; else data.activeTournament=t; }

// Tira dos times do torneio os escudos que já estão em data.crests: cada partida repetia os dois.
function compactCrests(node,crests){
  if(!node || typeof node!=="object") return node;
  if(node.crest && node.crest===crests[node.name]) delete node.crest;
  Object.values(node).forEach(v=>compactCrests(v,crests));
  return node;
}
// O backup não leva a chave de acesso do football-data.org.
function backupText(){
  const {footballDataToken,...rest}=storedData();
  return JSON.stringify(rest,null,2);
}
// Confere um backup antes de trocar os dados. Devolve { data } ou { error }.
function readBackup(text){
  let input;
  try{ input=JSON.parse(text); }catch{ return {error:"Backup inválido: o texto não está completo."}; }
  const lists=["competitions","customTeams","customPacks","seasons"];
  if(!input || typeof input!=="object" || !lists.some(k=>Array.isArray(input[k]))) return {error:"Este texto não parece um backup do Brocket. Nada foi alterado."};
  return {data:sanitizeLoadedData({...input,footballDataToken:data.footballDataToken || input.footballDataToken})};
}
function buildEdition(t){
  const table=t.league?.table;
  const tagged=tag=>table?.filter((x,i)=>leagueRowTag(t,x,i)===tag).map(x=>x.name)||[];
  const names=t.teams.map(x=>x.name), matches=flattenMatches(t), season=t.cfg.season;
  return {name:t.cfg.name, championshipName:t.cfg.championshipName, divisionName:t.cfg.divisionName, format:formatLabel(t.cfg.format), ...(t.league?{}:{legs:t.cfg.legs}), ...(t.groups.length?{groupOrder:t.groups.map(g=>g.table.map(x=>x.name))}:{}), tiePreset:t.cfg.tiePreset, champion:t.champion, runnerUp:t.runnerUp, teams:names, ...(season ? {season,...packEditionMatches(names,matches)} : {matches}), promoted:tagged("promoted"), relegated:tagged("relegated"), leagueTable:table?.map(x=>({team:x.name,pts:x.pts,w:x.w,d:x.d,l:x.l,gf:x.gf,ga:x.ga,gd:x.gd}))||null};
}
function savedEdition(t){
  if(t.cfg.saveMode==="single" || !t.editionId) return null;
  return data.competitions.find(c=>c.id===t.cfg.competitionId)?.editions.find(e=>e.id===t.editionId) || null;
}
