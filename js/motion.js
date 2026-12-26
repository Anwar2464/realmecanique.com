/* RÉAL MÉCANIQUE — transitions entre sections + bouton d'activation des animations.
   window.rmCalm / window.rmPrefersCalm sont définis par le script #rm-motion-pref du <head>. */
(function(){
  "use strict";
  const d=document;

  // Shown only to visitors whose device asks for reduced motion.
  if(window.rmPrefersCalm){
    const b=d.createElement("button"), on=!window.rmCalm;
    b.type="button";
    b.className="rm-motion-btn"+(on?" on":"");
    b.textContent=on?"Désactiver les animations":"Activer les animations";
    b.addEventListener("click",()=>{
      try{localStorage.setItem("rmMotion",on?"off":"on");}catch(e){return;}
      location.reload();
    });
    d.body.append(b);
  }

  if(window.rmCalm || !Element.prototype.animate) return;

  const pts=[];
  for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?37:46;pts.push((50+Math.cos(a)*r).toFixed(1)+","+(50+Math.sin(a)*r).toFixed(1));}
  const wipe=d.createElement("div");
  wipe.className="rm-wipe";
  wipe.setAttribute("aria-hidden","true");
  wipe.innerHTML='<i></i><i></i><i></i><div class="rm-wipe-mark"><svg viewBox="0 0 100 100"><polygon points="'+pts.join(" ")+'"/><circle cx="50" cy="50" r="18"/><circle cx="50" cy="50" r="5"/></svg><b></b></div>';
  d.body.append(wipe);
  const panels=[...wipe.querySelectorAll("i")], mark=wipe.querySelector(".rm-wipe-mark"), title=mark.querySelector("b");
  const at=x=>"translate3d("+x+"%,0,0) skewX(-8deg)";
  const slide=(from,to,delays,easing)=>Promise.all(panels.map((p,i)=>
    p.animate([{transform:at(from)},{transform:at(to)}],{duration:420,delay:delays[i],easing:easing,fill:"both"}).finished));
  const jump=t=>t.scrollIntoView({behavior:"instant",block:"start"});
  let busy=false;

  async function go(target,label,hash){
    busy=true;
    title.textContent=label;
    wipe.classList.add("run");
    try{
      mark.animate([{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"none"}],{duration:220,delay:300,fill:"both"});
      await slide(-115,0,[0,70,140],"cubic-bezier(.7,0,.2,1)");
      history.pushState(null,"",hash);
      jump(target);
      await new Promise(r=>setTimeout(r,200));
      jump(target); // again, in case images loaded meanwhile moved the section
      mark.animate([{opacity:1},{opacity:0}],{duration:160,fill:"both"});
      await slide(0,115,[140,70,0],"cubic-bezier(.7,0,.2,1)");
    }finally{
      wipe.classList.remove("run");
      busy=false;
    }
    if(!target.hasAttribute("tabindex")) target.setAttribute("tabindex","-1");
    target.style.outline="none";
    target.focus({preventScroll:true});
  }

  d.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a || a.classList.contains("skip") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const hash=a.getAttribute("href"), target=hash.length>1 && d.getElementById(hash.slice(1));
    if(!target) return;
    e.preventDefault();
    if(busy) return;
    const nav=d.querySelector('#nav a[href="'+hash+'"]');
    go(target,hash==="#top"?"RÉAL MÉCANIQUE":(nav||a).textContent.trim(),hash);
  });
})();
