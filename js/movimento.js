// ---------- Movimento ----------
// Só mostra o que mudou depois de um toque: os times andam até o lugar novo na tabela e o placar vira.
// A tela já está pronta por baixo, então nada muda de tamanho nem espera o movimento acabar.
// Com "Reduzir movimento" ligado no aparelho, nada se mexe. A chave do mata-mata também fica parada.
const calmScreen=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const SLIDE={duration:480,easing:"cubic-bezier(.3,.7,.2,1)"}, FLIP=[{transform:"rotateX(-90deg)",opacity:0},{transform:"rotateX(20deg)",opacity:1,offset:.7},{transform:"none"}];
const onScreen=el=>{ const r=el.getBoundingClientRect(); return r.height>0 && r.bottom>0 && r.top<innerHeight; };
const liveTables=()=>$$(".screen.active .standings tbody").filter(body=>body.offsetParent);
// A altura conta a partir da própria tabela: se a tabela inteira desceu, os times não andaram.
function rowPlaces(body){ const top=body.getBoundingClientRect().top; return new Map([...body.rows].map(row=>[row.dataset.sheetTeam,row.cells[0].getBoundingClientRect().top-top])); }
const shownScores=()=>new Set($$(".screen.active [data-sheet-game]").filter(x=>x.querySelector(".game-score")).map(x=>x.dataset.sheetGame));
const sheetScore=()=>$$("#matchSheet:not([hidden]) .tile.big").map(x=>x.textContent);
function flipTiles(tiles,wait,gap){ tiles.forEach((tile,i)=>tile.animate(FLIP,{duration:320,delay:wait+i*gap,fill:"backwards",easing:"ease-out"})); }
function slideRows(before){
  const tables=liveTables();
  if(tables.length!==before.length) return;
  tables.forEach((body,i)=>{
    const now=rowPlaces(body);
    [...body.rows].filter(onScreen).forEach(row=>{
      const id=row.dataset.sheetTeam, d=before[i].get(id)-now.get(id);
      if(!(Math.abs(d)>=1)) return;
      row.classList.add("moving"); row.classList.toggle("rising",d>0);
      // As células andam, e não a linha: nem todo navegador move uma linha de tabela.
      const moves=[...row.cells].map(cell=>cell.animate([{transform:`translateY(${d}px)`},{transform:"none"}],SLIDE));
      moves[0].onfinish=()=>row.classList.remove("moving","rising");
    });
  });
}
function withMotion(draw,{scores=true}={}){
  if(calmScreen()) return draw();
  const places=liveTables().map(rowPlaces), games=shownScores(), sheet=sheetScore(), out=draw();
  slideRows(places);
  if(!scores) return out;
  $$(".screen.active [data-sheet-game]").filter(x=>!games.has(x.dataset.sheetGame) && x.querySelector(".game-score") && onScreen(x))
    .forEach((x,i)=>flipTiles([...x.querySelectorAll(".tile")],Math.min(i,9)*45,60));
  if(sheetScore().join()!==sheet.join()) flipTiles($$("#matchSheet .tile.big"),0,160);
  return out;
}
