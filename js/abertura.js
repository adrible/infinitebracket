// ---------- Abertura ----------
// O placar do ícone: as placas giram, a de cima caindo sobre a de baixo, até formar BROCKET.
// O site abre por baixo enquanto isso. Um toque pula, e com "Reduzir movimento" ligado ela nem aparece.
(()=>{
  if(matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ", TURN=120, START=150, HOLD=350, LIMIT=5000;
  const el=(cls,...inside)=>{ const x=document.createElement("div"); x.className=cls; x.append(...inside); return x; };
  const half=(side,char,at,order)=>{ const x=el(`half ${side}`,el("char",char)); if(at!==null) x.style.animationDelay=`${at}ms`; x.style.zIndex=order; return x; };
  // Cada letra passa pelas anteriores do alfabeto. A primeira para logo, e cada uma das seguintes gira uma vez a mais.
  const plate=(letter,i)=>{
    const turns=3+i, end=ABC.indexOf(letter), chars=["",...Array.from({length:turns},(_,k)=>ABC[(end-turns+1+k+26)%26])];
    return el("plate",...chars.flatMap((char,k)=>[
      half(k<turns?"top falls":"top",char,k<turns?START+k*TURN:null,turns-k),
      half(k?"bottom lands":"bottom",char,k?START+(k-.5)*TURN:null,k)
    ]));
  };
  const opening=el("opening",el("plates",...[..."BROCKET"].map(plate)));
  opening.setAttribute("aria-hidden","true");
  opening.style.setProperty("--turn",`${TURN/2}ms`);
  document.body.prepend(opening);

  let leaving=false;
  const leave=()=>{
    if(leaving) return; leaving=true;
    opening.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"});
    setTimeout(()=>opening.remove(),200);
  };
  const siteReady=new Promise(ok=>document.addEventListener("DOMContentLoaded",ok,{once:true}));
  const formed=new Promise(ok=>opening.querySelector(".plate:last-child .lands:last-child").addEventListener("animationend",()=>setTimeout(ok,HOLD),{once:true}));
  Promise.all([siteReady,formed]).then(leave);
  siteReady.then(()=>setTimeout(leave,LIMIT)); // se o navegador não rodar a animação, a abertura não prende ninguém
  opening.addEventListener("click",()=>siteReady.then(leave));
})();
