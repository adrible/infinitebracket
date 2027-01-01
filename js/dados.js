const STORAGE = "brocket-0-7";
const LEGACY_KEYS = ["brocket-0-7-6-1","brocket-v7","brocket-v6-polida","brocket-v5","brocket-v4","brocket-v3"];

const packs = {
  brasileiros:{ name:"Clubes brasileiros", icon:"🇧🇷", teams:[["Flamengo",86],["Palmeiras",83],["Cruzeiro",81],["Fluminense",80],["Bahia",78],["Santos",78],["Vasco",78],["Atlético-MG",78],["São Paulo",78],["Corinthians",78],["Athletico-PR",77],["Bragantino",77],["Mirassol",77],["Grêmio",77],["Fortaleza",76],["Coritiba",75],["Novorizontino",75],["Juventude",75],["Vitória",74],["Vila Nova",74]]},
  europeus:{ name:"Clubes europeus", icon:"🇪🇺", teams:[["Real Madrid",92],["Manchester City",89],["Bayern München",89],["PSG",92],["Liverpool",86],["Barcelona",91],["Arsenal",90],["Inter de Milão",87],["Bayer Leverkusen",85],["Atlético de Madrid",86],["Borussia Dortmund",86],["Milan",84],["Juventus",84],["Napoli",82],["Chelsea",83],["RB Leipzig",82],["Benfica",85],["Sporting",84],["Porto",84],["Tottenham",81],["Manchester United",81],["Roma",84],["Ajax",79],["Sevilla",79]]},
  sulamericanos:{ name:"Sul-americanos", icon:"🌎", teams:[["River Plate",81],["Boca Juniors",82],["Independiente del Valle",79],["Racing",76],["Estudiantes",77],["LDU",78],["Peñarol",76],["Nacional-URU",75],["Atlético Nacional",77],["Olimpia",76],["Colo-Colo",76],["San Lorenzo",74],["Cerro Porteño",74],["Barcelona SC",74],["Millonarios",75],["Universidad de Chile",75],["Deportivo Cali",72],["Independiente",77],["Lanús",77],["Rosario Central",79],["Universitario",75],["Libertad",73],["Junior",74],["Bolívar",76],["Sporting Cristal",73]]},
  globais:{ name:"Clubes globais", icon:"🌍", teams:[["Al Hilal",82],["Al Nassr",81],["Al Ahly",77],["Al Ittihad",76],["Monterrey",76],["América-MEX",77],["Tigres",76],["Mamelodi Sundowns",77],["Wydad Casablanca",73],["Inter Miami",74],["LAFC",73],["Urawa Red Diamonds",72],["Kawasaki Frontale",75],["Zamalek",75],["Yokohama F. Marinos",74],["Ulsan HD",72],["Seattle Sounders",72],["Jeonbuk Hyundai",74]]},
  selecoes:{ name:"Seleções mundiais", icon:"🏳️", teams:[
["França",91],["Argentina",92],["Brasil",87],["Inglaterra",90],["Espanha",92],["Portugal",87],["Alemanha",85],["Holanda",86],["Itália",84],["Bélgica",86],["Uruguai",82],["Croácia",84],
["Colômbia",84],["Marrocos",85],["Suíça",83],["Senegal",82],["Dinamarca",81],["Japão",82],["México",83],["Estados Unidos",82],["Coreia do Sul",79],["Egito",79],["Chile",76],["Austrália",79],
["Equador",80],["Nigéria",79],["Irã",79],["Costa do Marfim",79],["Argélia",78],["Turquia",79],["Sérvia",77],["Noruega",81],["Polônia",77],["Ucrânia",78],["Áustria",80],["Canadá",79],
["Arábia Saudita",75],["Qatar",74],["Gana",73],["Camarões",77],["Tunísia",74],["África do Sul",76],["Paraguai",78],["Peru",75],["Panamá",75],["Jamaica",73],["Nova Zelândia",70],["Uzbequistão",74]
]},
  brasilB:{ name:"Brasil Série B", icon:"🇧🇷", teams:[["Botafogo",77],["Internacional",76],["Criciúma",74],["Atlético-GO",74],["Goiás",74],["CRB",73],["Sport",73],["Remo",72],["Chapecoense",71],["Operário-PR",71],["São Bernardo",71],["Botafogo-SP",71],["Cuiabá",71],["Ceará",71],["Athletic-MG",70],["Náutico",70],["Maringá",70],["Ferroviária",70],["Santa Cruz",70],["Inter de Limeira",70]]},
  brasilC:{ name:"Brasil Série C", icon:"🇧🇷", teams:[["Avaí",70],["América-MG",69],["Botafogo-PB",69],["Brusque",69],["Floresta",69],["Londrina",69],["Ponte Preta",69],["Guarani",68],["Paysandu",68],["Amazonas",67],["Figueirense",67],["Maranhão",67],["Ypiranga-RS",67],["ABC",66],["Caxias",66],["Ituano",66],["Volta Redonda",66],["Anápolis",65],["ASA",65],["Barra-SC",65],["Gama",65],["Goiatuba",65],["Nacional-AM",65],["Uberlândia",65]]},
  brasilOutros:{ name:"Brasil, outros clubes", icon:"🇧🇷", teams:[["Confiança",65],["CSA",65],["Portuguesa",65],["América-RN",65],["Tombense",65],["Itabaiana",64],["Joinville",64]]},
  europaElite:{ name:"Europa elite", icon:"⭐", teams:[["Real Madrid",92],["Manchester City",89],["Bayern München",89],["PSG",92],["Liverpool",86],["Barcelona",91],["Arsenal",90],["Inter de Milão",87],["Atlético de Madrid",86],["Bayer Leverkusen",85],["Borussia Dortmund",86],["Juventus",84]]},
  europaAlternativos:{ name:"Europa alternativos", icon:"🇪🇺", teams:[["Aston Villa",85],["Newcastle",83],["Brighton",84],["Lille",80],["Lyon",79],["Marseille",80],["Atalanta",82],["Fiorentina",77],["Lazio",84],["Real Sociedad",78],["Villarreal",82],["Athletic Bilbao",80],["Braga",78],["PSV",83],["Feyenoord",77],["Celtic",78],["Rangers",78],["Galatasaray",82],["Fenerbahçe",81],["Shakhtar Donetsk",79]]},
  inglaterra:{ name:"Liga da Inglaterra", icon:"🏴󠁧󠁢󠁥󠁮󠁧󠁿", teams:[["Manchester City",89],["Liverpool",86],["Arsenal",90],["Chelsea",83],["Aston Villa",85],["Newcastle",83],["Tottenham",81],["Manchester United",81],["Brighton",84],["Nottingham Forest",81],["Crystal Palace",78],["Bournemouth",82],["Fulham",79],["Everton",80],["Brentford",82],["Leeds United",82],["Sunderland",78],["Ipswich Town",73],["Coventry City",75],["Hull City",77]]},
  espanha:{ name:"Liga da Espanha", icon:"🇪🇸", teams:[["Real Madrid",92],["Barcelona",91],["Atlético de Madrid",86],["Real Sociedad",78],["Athletic Bilbao",80],["Villarreal",82],["Betis",83],["Sevilla",79],["Celta de Vigo",77],["Valencia",78],["Osasuna",76],["Rayo Vallecano",78],["Espanyol",78],["Getafe",76],["Alavés",78],["Levante",75],["Elche",76],["Deportivo La Coruña",75],["Málaga",71],["Racing Santander",73]]},
  italia:{ name:"Liga da Itália", icon:"🇮🇹", teams:[["Inter de Milão",87],["Milan",84],["Juventus",84],["Napoli",82],["Atalanta",82],["Roma",84],["Fiorentina",77],["Lazio",84],["Bologna",81],["Como",84],["Torino",78],["Udinese",76],["Genoa",76],["Sassuolo",75],["Parma",75],["Cagliari",75],["Lecce",74],["Monza",75],["Venezia",73],["Frosinone",77]]},
  alemanha:{ name:"Liga da Alemanha", icon:"🇩🇪", teams:[["Bayern München",89],["Bayer Leverkusen",85],["Borussia Dortmund",86],["RB Leipzig",82],["Stuttgart",80],["Eintracht Frankfurt",79],["Freiburg",83],["Hoffenheim",80],["Borussia Mönchengladbach",75],["Mainz",78],["Werder Bremen",77],["Union Berlin",74],["Augsburg",79],["Hamburgo",76],["Colônia",76],["Schalke 04",75],["Elversberg",76],["Paderborn",73]]},
  franca:{ name:"Liga da França", icon:"🇫🇷", teams:[["PSG",92],["Monaco",81],["Marseille",80],["Lille",80],["Lyon",79],["Nice",77],["Lens",79],["Rennes",79],["Strasbourg",77],["Toulouse",77],["Brest",77],["Paris FC",78],["Lorient",77],["Auxerre",74],["Angers",72],["Le Havre",72],["Troyes",71],["Le Mans",72]]},
  championsLeague:{ name:"Champions League", icon:"⭐", teams:[["Real Madrid",92],["Manchester City",89],["Bayern München",89],["PSG",92],["Liverpool",86],["Barcelona",91],["Arsenal",90],["Inter de Milão",87],["Bayer Leverkusen",85],["Atlético de Madrid",86],["Borussia Dortmund",86],["Milan",84],["Juventus",84],["Napoli",82],["Chelsea",83],["RB Leipzig",82],["Benfica",85],["Aston Villa",85],["Atalanta",82],["Sporting",84],["Porto",84],["Tottenham",81],["Manchester United",81],["Roma",84],["Newcastle",83],["PSV",83],["Fiorentina",77],["Lazio",84],["Real Sociedad",78],["Athletic Bilbao",80],["Feyenoord",77],["Galatasaray",82],["Brighton",84],["Marseille",80],["Villarreal",82],["Fenerbahçe",81],["Ajax",79],["Sevilla",79],["Lille",80],["Lyon",79],["Braga",78],["Celtic",78],["Shakhtar Donetsk",79],["Rangers",78]]},
  ligaEuropeia:{ name:"Liga Europeia", icon:"🇪🇺", teams:[["Real Madrid",92],["Manchester City",89],["Bayern München",89],["PSG",92],["Liverpool",86],["Barcelona",91],["Arsenal",90],["Inter de Milão",87],["Bayer Leverkusen",85],["Atlético de Madrid",86],["Borussia Dortmund",86],["Milan",84],["Juventus",84],["Napoli",82],["Chelsea",83],["RB Leipzig",82],["Benfica",85],["Aston Villa",85],["Atalanta",82],["Sporting",84],["Porto",84],["Tottenham",81],["Manchester United",81],["Roma",84],["Newcastle",83],["PSV",83],["Fiorentina",77],["Lazio",84],["Real Sociedad",78],["Athletic Bilbao",80],["Feyenoord",77],["Galatasaray",82],["Brighton",84],["Marseille",80],["Villarreal",82],["Fenerbahçe",81],["Ajax",79],["Sevilla",79],["Lille",80],["Lyon",79],["Braga",78],["Celtic",78],["Shakhtar Donetsk",79],["Rangers",78],["Como",84],["Betis",83],["Freiburg",83],["Bournemouth",82],["Brentford",82],["Leeds United",82],["Nottingham Forest",81],["Bologna",81],["Monaco",81],["Everton",80],["Hoffenheim",80],["Stuttgart",80],["Fulham",79],["Eintracht Frankfurt",79],["Lens",79],["Rennes",79]]},
  africa:{ name:"Clubes africanos", icon:"🌍", teams:[["Al Ahly",77],["Zamalek",75],["Pyramids",76],["Mamelodi Sundowns",77],["Orlando Pirates",74],["Wydad Casablanca",73],["Raja Casablanca",74],["Esperance",75],["Étoile du Sahel",72],["TP Mazembe",74],["Simba SC",71],["Young Africans",71]]},
  asia:{ name:"Clubes asiáticos", icon:"🌏", teams:[["Al Hilal",82],["Al Nassr",81],["Al Ittihad",76],["Al Ahli",79],["Urawa Red Diamonds",72],["Kawasaki Frontale",75],["Yokohama F. Marinos",74],["Vissel Kobe",75],["Ulsan HD",72],["Jeonbuk Hyundai",74],["Pohang Steelers",71],["Shanghai Port",74],["Al Sadd",75],["Persepolis",75]]},
  concacaf:{ name:"Clubes CONCACAF", icon:"🌎", teams:[["América-MEX",77],["Monterrey",76],["Tigres",76],["Cruz Azul",79],["Chivas",77],["Pachuca",77],["Inter Miami",74],["LAFC",73],["Seattle Sounders",72],["Columbus Crew",72],["NYCFC",70],["Philadelphia Union",72],["Toronto FC",70],["Saprissa",73],["Alajuelense",72]]},
  selecoesEuropa:{ name:"Seleções Europa", icon:"🇪🇺", teams:[["França",91],["Inglaterra",90],["Espanha",92],["Portugal",87],["Alemanha",85],["Holanda",86],["Itália",84],["Bélgica",86],["Croácia",84],["Suíça",83],["Dinamarca",81],["Áustria",80],["Turquia",79],["Sérvia",77],["Escócia",76],["Noruega",81],["Polônia",77],["Ucrânia",78]]},
  selecoesAmerica:{ name:"Seleções América do Sul", icon:"🌎", teams:[["Argentina",92],["Brasil",87],["Uruguai",82],["Colômbia",84],["Equador",80],["Chile",76],["Peru",75],["Paraguai",78],["Venezuela",75],["Bolívia",71]]},
  selecoesAfrica:{ name:"Seleções África", icon:"🌍", teams:[["Marrocos",85],["Senegal",82],["Egito",79],["Nigéria",79],["Costa do Marfim",79],["Argélia",78],["Tunísia",74],["Camarões",77],["Gana",73],["África do Sul",76],["Mali",76],["Congo DR",76]]},
  selecoesAsia:{ name:"Seleções Ásia", icon:"🌏", teams:[["Japão",82],["Coreia do Sul",79],["Irã",79],["Austrália",79],["Arábia Saudita",75],["Qatar",74],["Iraque",74],["Uzbequistão",74],["Emirados Árabes",73],["China",69]]},
  selecoesConcacaf:{ name:"Seleções CONCACAF", icon:"🌎", teams:[["México",83],["Estados Unidos",82],["Canadá",79],["Costa Rica",75],["Panamá",75],["Jamaica",73],["Honduras",72],["El Salvador",68],["Haiti",69],["Trinidad e Tobago",67]]},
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
  "Londrina":"LON", "Athletic-MG":"ATC", "Santa Cruz":"STA", "Figueirense":"FIG", "Ituano":"ITU", "Volta Redonda":"VOL", "São Bernardo":"SBE", "Brusque":"BRU", "CSA":"CSA", "ABC":"ABC", "Botafogo-PB":"BPB", "Caxias":"CAX", "Ypiranga-RS":"YPI", "Portuguesa":"POR", "Confiança":"CON", "América-RN":"ARN", "Tombense":"TOM", "Joinville":"JEC", "Maringá":"MGA", "Ferroviária":"AFE", "Inter de Limeira":"ILI", "Floresta":"FLO", "Maranhão":"MAC", "Barra-SC":"BAR", "ASA":"ASA", "Gama":"GAM", "Goiatuba":"GTB", "Nacional-AM":"NAM", "Uberlândia":"UEC", "Itabaiana":"ITA", "Anápolis":"ANA",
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
// Escudo que o próprio Brocket desenhou e gravou em versões antigas. Hoje o desenho é feito na hora, então não precisa ser guardado.
function isAutoCrest(url){ return typeof url==="string" && url.startsWith("data:image/svg+xml;charset=UTF-8,%3Csvg") && url.includes("id%3D%22g%22"); }
// Tira só esses desenhos antigos. Escudos que a pessoa colou ou importou ficam.
function dropAutoCrests(node){
  if(!node || typeof node!=="object") return node;
  if(isAutoCrest(node.crest)) delete node.crest;
  Object.values(node).forEach(dropAutoCrests);
  return node;
}

function teamCrestUrl(t){
  const name=typeof t==="string"?t:t?.name;
  return (typeof t==="object" && t?.crest) || data.crests?.[name] || data.crests?.[`${name||""}`.trim()] || "";
}
function escapeHtml(v){ return `${v??""}`.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }
function escapeAttr(v){ return escapeHtml(v).replace(/`/g,"&#96;"); }

const MONEY_SIGNS=["€","R$"]; // moedas das finanças dos clubes (js/financas.js)
const starter = { competitions:[], customTeams:[], customPacks:[], crests:{}, footballDataToken:"", activeTournament:null, seasons:[], openSeason:null };

const RECOVERY = "brocket-0-7-recuperacao";
let loadProblem=false;   // os dados salvos estavam ilegíveis ao abrir
let saveBlocked=false;   // não gravar: perderia dados ilegíveis que não couberam na cópia
let saveFailed=false;
let onSaveFailed=null;   // telas.js define como avisar
const GOAL_KINDS=["safe","half","playoff","berth","up","title"], PLAN_KINDS=["top","crown","cup","clean"];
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
  d.crests=isObject(d.crests) ? Object.fromEntries(Object.entries(d.crests).filter(([,url])=>!isAutoCrest(url))) : {};
  d.footballDataToken=`${d.footballDataToken || localStorage.getItem("brocket-football-data-token") || ""}`;
  // Temporadas: os torneios do ano são guardados em formato curto e abertos aqui.
  const validSeason=s=>isObject(s) && isObject(s.teams) && Array.isArray(s.divisions) && s.divisions.length && s.divisions.every(x=>isObject(x) && Array.isArray(x.ids) && x.ids.length>1 && x.ids.every(id=>isObject(s.teams[id]) && s.teams[id].name));
  const repairSeason=s=>{
    s.id ||= uid(); s.name=`${s.name||"Temporadas"}`; s.number=Number(s.number)||1; s.history=objects(s.history).filter(h=>objects(h.divisions).length && h.divisions.every(x=>isObject(x) && Array.isArray(x.rows)));
    Object.entries(s.teams).forEach(([id,x])=>{ x.id=id; x.power=Number(x.power)||70; x.base=Number(x.base)||x.power; if("original" in x) x.original=Number(x.original)||x.base; });
    // As copas dependem das listas de classificados: sem elas, a liga continua sem copas.
    s.divisions.forEach(x=>{ if(![4,8].includes(x.qualifiers) || x.qualifiers>x.ids.length) delete x.qualifiers; });
    s.guests=isObject(s.guests) ? s.guests : {};
    Object.entries(s.guests).forEach(([id,x])=>{ x.id=id; x.power=Number(x.power)||70; x.base=Number(x.base)||x.power; });
    s.cups=objects(s.cups).filter(c=>["national","continental","super"].includes(c.kind) && c.name && Array.isArray(c.ids) && c.ids.length>3 && c.ids.every(id=>s.teams[id]?.name || s.guests[id]?.name));
    // Finanças incompletas: a liga continua sem elas, e a pessoa pode ligar de novo.
    if("money" in s && !(isObject(s.money) && MONEY_SIGNS.includes(s.money.sign) && isObject(s.money.clubs) && Object.keys(s.teams).every(id=>isObject(s.money.clubs[id]) && ["size","cash","fixed","cost","budget"].every(k=>Number.isFinite(s.money.clubs[id][k]))))) delete s.money;
    if(s.money) Object.values(s.money.clubs).forEach(c=>{ if(![3,6].includes(c.points)) delete c.points; c.debt=Number(c.debt)||0; if(!c.debt) delete c.debt; ["extra","bonus","shops","stadiums","paying"].forEach(k=>{ if(k in c && !Number.isFinite(c[k])) delete c[k]; }); if("choice" in c && !["save","shop","stadium"].includes(c.choice)) delete c.choice; });
    repairCareer(s);
    // Torneio do ano ilegível: a temporada atual recomeça, com os mesmos times e o histórico intacto.
    try{ s.tournaments=[...s.divisions,...s.cups].map((_,i)=>unpackTournament(s.tournaments[i])); s.tournaments.forEach(t=>{ if("penalties" in t) t.penalties=objects(t.penalties).filter(p=>p.id && Number(p.points)>0 && Number(p.round)>0); }); }catch{ s.tournaments=null; }
  };
  d.seasons=objects(d.seasons).filter(validSeason);
  d.seasons.forEach(repairSeason);
  // Ligas desligadas ficam guardadas no campeonato, sem os torneios do ano.
  d.competitions.filter(c=>c.paused).forEach(c=>{ if(validSeason(c.paused)) repairSeason(c.paused); else delete c.paused; });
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
  ["customTeams","customPacks","seasons","activeTournament"].forEach(k=>dropAutoCrests(d[k]));
  return d;
}
data=sanitizeLoadedData(data);
if(data.competitions?.length===1 && data.competitions[0]?.name==="Copa da Galera" && data.competitions[0]?.editions?.some(e=>e.name==="2024") && data.competitions[0]?.editions?.some(e=>e.name==="2025")){
  data.competitions=[];
  save();
}

// Conserta o que veio de um backup. Uma carreira ilegível sai, e a liga continua sem ela.
function repairCareer(s){
  const goal=g=>g && GOAL_KINDS.includes(g.kind) && Number(g.limit)>0 && s.divisions[g.division];
  const years=list=>(Array.isArray(list)?list:[]).filter(y=>y && s.teams[y.id] && Number(y.number)>0 && goal(y.goal) && Number.isFinite(y.trust) && Array.isArray(y.won));
  if("careers" in s){ s.careers=(Array.isArray(s.careers)?s.careers:[]).filter(c=>c && years(c.years).length).map(c=>({since:Number(c.since)||years(c.years)[0].number,years:years(c.years)})); if(!s.careers.length) delete s.careers; }
  if(!("career" in s)) return;
  const c=s.career;
  if(!c || !Number.isFinite(c.trust) || !Number(c.since) || !(s.teams[c.from] || (s.teams[c.id] && goal(c.goal) && s.divisions[c.goal.division].ids.includes(c.id)))){ delete s.career; return; }
  c.years=years(c.years); c.trust=Math.min(100,Math.max(0,c.trust));
  if("plan" in c && !(c.plan && PLAN_KINDS.includes(c.plan.kind) && Number(c.plan.from)>0 && Number(c.plan.until)>=s.number)) delete c.plan;
  c.years.forEach(y=>{ if("marks" in y && !Array.isArray(y.marks)) delete y.marks; });
  if(c.from){ delete c.id; delete c.goal; delete c.plan; } else s.myTeam=c.id;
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

function flattenMatches(t){ return allTournamentMatches(t).filter(m=>m.played).map(m=>({home:m.home.name,away:m.away.name,homeGoals:m.homeGoals,awayGoals:m.awayGoals,winner:m.winner?.name || (m.homeGoals===m.awayGoals?null:(m.homeGoals>m.awayGoals?m.home.name:m.away.name)),loser:m.loser?.name || null,stage:m.stage,meta:m.meta,pens:m.pens,played:true,...(m.legs?.length===2?{legs:m.legs.map(l=>[l.homeGoals,l.awayGoals])}:{}),...(m.late?{late:[m.late.to,m.late.why]}:{})})); }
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
// best: fez a melhor campanha da primeira fase, antes do mata-mata.
// { campaigns: [{competition, label, season, champion, runnerUp, best, position, stage}], w, d, l, gf, ga, bestWin, worstLoss, rival }
function teamHistory(name){
  const out={campaigns:[],w:0,d:0,l:0,gf:0,ga:0,bestWin:null,worstLoss:null,rival:null}, rivals={};
  data.competitions.forEach(c=>(c.editions||[]).forEach(e=>{
    if(!(e.teams||[]).includes(name) && e.champion!==name && e.runnerUp!==name) return;
    const place=(e.leagueTable||[]).findIndex(r=>r.team===name);
    const campaign={competition:c.name,label:e.season?`Temporada ${e.season.number}`:`${e.name||""}`.split(" — ").at(-1),season:e.season||null,champion:e.champion===name,runnerUp:e.runnerUp===name,best:!!e.leagueQualifiers && place===0,position:place<0?null:place+1,stage:""};
    editionMatches(e).forEach(m=>{
      const home=m.home===name; if(!home && m.away!==name) return;
      const own=Number(home?m.homeGoals:m.awayGoals)||0, other=Number(home?m.awayGoals:m.homeGoals)||0, rival=home?m.away:m.home;
      const winner=m.winner || (own===other?null:own>other?name:rival);
      out.gf+=own; out.ga+=other; out[!winner?"d":winner===name?"w":"l"]++;
      rivals[rival]=(rivals[rival]||0)+1;
      if(!isAccessStage(m.stage)) campaign.stage=/^Grupo /.test(m.stage||"")?"Grupos":m.stage||"";
      // Em ida e volta o placar salvo é a soma dos dois jogos: não serve de maior goleada.
      if(e.legs==="two" && !isFinalStage(m.stage) && campaign.stage!=="Grupos" && !/^Rodada \d/.test(m.stage) && !isAccessStage(m.stage)) return;
      const game={own,other,rival}, gap=own-other, better=x=>!x || Math.abs(gap)>Math.abs(x.own-x.other) || Math.abs(gap)===Math.abs(x.own-x.other) && own+other>x.own+x.other;
      if(gap>0 && better(out.bestWin)) out.bestWin=game;
      if(gap<0 && better(out.worstLoss)) out.worstLoss=game;
    });
    // Quem passou da tabela para o mata-mata fica com a fase a que chegou.
    if(e.leagueQualifiers && !/^Rodada \d/.test(campaign.stage)) campaign.position=null;
    out.campaigns.push(campaign);
  }));
  const top=rankEntries(rivals)[0];
  if(top) out.rival={name:top[0],times:top[1]};
  return out;
}

// ---------- Formato curto ----------
// Uma liga de 20 times tem 380 jogos. Nas temporadas, cada jogo vira uma lista de números:
// [mandante, visitante, gols, gols, vencedor, decisão, pênaltis, ida e volta, adiamento]. Os times são posições na lista da edição.
// Nas edições, a posição da fase vem antes do mandante.
function trimEnd(a){ while(a.length && (a.at(-1)===null || a.at(-1)===undefined || a.at(-1)==="")) a.pop(); return a; }
function packEditionMatches(names,matches){
  const at=new Map(names.map((n,i)=>[n,i])), stages=[...new Set(matches.map(m=>m.stage))];
  return {stages,games:matches.map(m=>trimEnd([stages.indexOf(m.stage),at.get(m.home),at.get(m.away),m.homeGoals,m.awayGoals,
    m.homeGoals===m.awayGoals && m.winner ? (m.winner===m.home?0:1) : null, m.meta||null, m.pens?[m.pens.a,m.pens.b]:null, m.legs||null, m.late||null]))};
}
function editionMatches(e){
  if(!Array.isArray(e.games)) return e.matches||[];
  return e.games.map(([stage,h,a,homeGoals,awayGoals,tied,meta,pens,legs,late])=>{
    const home=e.teams[h], away=e.teams[a], homeWon=homeGoals===awayGoals ? tied===0 : homeGoals>awayGoals;
    const draw=homeGoals===awayGoals && (tied===null || tied===undefined);
    return {home,away,homeGoals,awayGoals,winner:draw?null:homeWon?home:away,loser:draw?null:homeWon?away:home,stage:e.stages[stage],meta:meta||"",pens:pens?{a:pens[0],b:pens[1]}:null,played:true,...(legs?{legs}:{}),...(late?{late}:{})};
  });
}
// Torneio em andamento de uma temporada. Os times aparecem uma vez só; as partidas apontam para eles.
function packTournament(t){
  const at=new Map(t.teams.map((x,i)=>[x.id,i])), i=x=>at.get(x.id);
  const game=m=>{ const out=[i(m.home),i(m.away),...(m.played?[m.homeGoals,m.awayGoals,m.winner?(m.winner.id===m.home.id?0:1):null,m.meta||null,m.pens?[m.pens.a,m.pens.b]:null,m.legs?.length===2?m.legs.map(l=>[l.homeGoals,l.awayGoals]):null]:m.legs?.length?[null,null,null,null,null,m.legs.map(l=>[l.homeGoals,l.awayGoals])]:[])]; if(m.late){ out[8]=[m.late.to,m.late.why]; for(let k=2;k<8;k++) out[k]??=null; } return trimEnd(out); };
  const byes=list=>list?.map(b=>[b.stage,i(b.team)]), phase=r=>({name:r.name,byes:r.byes?.map(i),matches:r.matches.map(game)});
  return {...t,packed:1,
    league:t.league && {teams:t.league.teams,table:t.league.table.map(i),rounds:t.league.rounds.map(r=>[r.name,r.matches.map(game)])},
    groups:t.groups.map(g=>({name:g.name,teams:g.teams,table:g.table.map(i),byes:byes(g.byes),matches:g.matches.map(m=>[m.stage,game(m)])})),
    knockout:t.knockout.map(phase),...(t.access?{access:t.access.map(phase)}:{})};
}
function unpackTournament(t){
  if(!t.packed) return t;
  const {packed,...out}=t, team=i=>{ const x=t.teams[i]; if(!x) throw new Error("time ausente"); return x; };
  // No mata-mata, o time carrega o grupo de onde veio.
  const origin=new Map(t.groups.flatMap(g=>g.table.map((i,pos)=>[i,{group:g.name,pos:pos+1}])));
  const seeded=i=>origin.has(i) ? {...team(i),...origin.get(i)} : team(i);
  const game=(stage,allowDraw,find)=>([h,a,homeGoals=null,awayGoals=null,won,meta,pens,legs,late])=>{
    const home=find(h), away=find(a), played=homeGoals!==null, decided=played && (won===0 || won===1);
    const m={id:uid(),home,away,stage,allowDraw,played,homeGoals,awayGoals,winner:decided?(won?away:home):null,loser:decided?(won?home:away):null,meta:meta||""};
    if(pens) m.pens={a:pens[0],b:pens[1]};
    if(legs) m.legs=legs.map(([hg,ag],k)=>({home:k?away:home,away:k?home:away,homeGoals:hg,awayGoals:ag}));
    if(late) m.late={to:late[0],why:late[1]};
    return m;
  };
  const rows=(g)=>{ const byId=new Map(g.teams.map(x=>[x.id,x])); return g.table.map(i=>byId.get(team(i).id)); };
  out.league=t.league && {teams:t.league.teams,table:rows(t.league),rounds:t.league.rounds.map(([name,matches])=>({name,matches:matches.map(game(name,true,team))}))};
  out.groups=t.groups.map(g=>({name:g.name,teams:g.teams,table:rows(g),byes:g.byes?.map(([stage,i])=>({stage,team:team(i)})),matches:g.matches.map(([stage,m])=>game(stage,true,team)(m))}));
  const phase=r=>{ const x={name:r.name,matches:r.matches.map(game(r.name,false,seeded))}; if(r.byes) x.byes=r.byes.map(seeded); return x; };
  out.knockout=t.knockout.map(phase);
  if(t.access) out.access=t.access.map(phase);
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
  return JSON.stringify(rest);
}
// Quando foi o último backup e de quais dados. Fica fora do backup, porque vale só para este navegador.
const BACKUP_INFO="brocket-backup", REMIND_AFTER=7*24*60*60*1000;
function backupInfo(){
  try{ const x=JSON.parse(localStorage.getItem(BACKUP_INFO)); return x && typeof x==="object" ? x : {}; }catch{ return {}; }
}
function setBackupInfo(info){ try{ localStorage.setItem(BACKUP_INFO,JSON.stringify(info)); }catch{} }
function markBackup(text,now=Date.now()){ setBackupInfo({at:now,hash:crestHash(text)}); }
function snoozeBackup(now=Date.now()){ setBackupInfo({...backupInfo(),snoozed:now}); }
// Lembra uma vez por semana, só quando há o que perder e algo mudou desde o último backup.
function backupDue(now=Date.now()){
  if(!data.seasons.length && !data.competitions.some(c=>c.editions.length)) return false;
  const {at=0,snoozed=0,hash}=backupInfo();
  return now-Math.max(at,snoozed)>=REMIND_AFTER && hash!==crestHash(backupText());
}
// Confere um backup antes de trocar os dados. Devolve { data } ou { error }.
function readBackup(text){
  let input;
  try{ input=JSON.parse(`${text}`.replace(/^\uFEFF/,"")); }catch{ return {error:"Backup inválido: o texto não está completo."}; }
  const lists=["competitions","customTeams","customPacks","seasons"];
  if(!input || typeof input!=="object" || !lists.some(k=>Array.isArray(input[k]))) return {error:"Este texto não parece um backup do Brocket. Nada foi alterado."};
  return {data:sanitizeLoadedData({...input,footballDataToken:data.footballDataToken || input.footballDataToken})};
}
// O sorteio que desempata a tabela: a colocação de cada time nele, na ordem da lista de times.
function drawOrder(t){
  const seeds=new Map(t.league.teams.map(x=>[x.id,x.sortSeed||0])), order=[...seeds.keys()].sort((a,b)=>seeds.get(a)-seeds.get(b));
  return t.teams.map(x=>order.indexOf(x.id));
}
function buildEdition(t){
  const table=t.league?.table, playoff=t.cfg.leagueQualifiers;
  const tagged=tag=>table?.filter((x,i)=>leagueRowTag(t,x,i)===tag).map(x=>x.name)||[];
  const names=t.teams.map(x=>x.name), matches=flattenMatches(t), season=t.cfg.season;
  return {name:t.cfg.name, championshipName:t.cfg.championshipName, divisionName:t.cfg.divisionName, format:formatLabel(t.cfg.format)+(playoff?" e mata-mata":""), ...(playoff?{leagueQualifiers:playoff}:{}), ...(t.league&&!playoff?{}:{legs:t.cfg.legs}), ...(t.groups.length?{groupOrder:t.groups.map(g=>g.table.map(x=>x.name))}:{}), tiePreset:t.cfg.tiePreset, champion:t.champion, runnerUp:t.runnerUp, teams:names, ...(season ? {season,...packEditionMatches(names,matches)} : {rules:rulesOf(t.cfg),matches}), promoted:tagged("promoted"), relegated:tagged("relegated"), leagueTable:table?.map(x=>({team:x.name,pts:x.pts,w:x.w,d:x.d,l:x.l,gf:x.gf,ga:x.ga,gd:x.gd}))||null, ...(table?{draw:drawOrder(t)}:{}), ...(t.penalties?.length?{penalties:t.penalties.map(({id,...p})=>({...p,team:t.teams.find(x=>x.id===id)?.name}))}:{})};
}
function savedEdition(t){
  if(t.cfg.saveMode==="single" || !t.editionId) return null;
  return data.competitions.find(c=>c.id===t.cfg.competitionId)?.editions.find(e=>e.id===t.editionId) || null;
}
