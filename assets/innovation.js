/* Innovation layer v10 — generic, lazy, reduced-motion safe. No backend, no fake live data. */
(function(){"use strict";
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s,r){return (r||document).querySelector(s)} function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
/* chip groups: [data-inn-chips] buttons set [data-inn-out] text from data-msg, aria-pressed */
$$("[data-inn-chips]").forEach(function(g){
  var out=$(g.getAttribute("data-inn-chips"));
  $$(".inn-chip",g).forEach(function(b){b.addEventListener("click",function(){
    $$(".inn-chip",g).forEach(function(x){x.setAttribute("aria-pressed","false")});
    b.setAttribute("aria-pressed","true");
    if(out&&b.dataset.msg)out.innerHTML=b.dataset.msg;
    g.dispatchEvent(new CustomEvent("inn:chip",{bubbles:true,detail:{value:b.dataset.value||b.textContent.trim()}}));
  })});
});
/* freshness / generic meter: range [data-inn-meter] -> bar + label, max = rhythm */
$$("[data-inn-meter]").forEach(function(r){
  var bar=$(r.getAttribute("data-inn-meter")),lab=r.dataset.label?$(r.dataset.label):null;
  function upd(){var max=+r.max||42,v=+r.value,pct=Math.max(4,Math.round(100-(v/max)*100));
    if(bar)bar.style.width=pct+"%";
    if(lab)lab.innerHTML="<strong>"+v+" days since last visit.</strong> Freshness "+pct+"%"+(v>=max?" — due now, rebook takes two taps.":v>=max*.75?" — book this week to keep the rhythm.":" — still in the sweet spot.");}
  r.addEventListener("input",upd);upd();
});
/* stepper: button [data-inn-step] advances .inn-step in target */
$$("[data-inn-step]").forEach(function(btn){
  var steps=$$(".inn-step",$(btn.getAttribute("data-inn-step"))),i=0,out=btn.dataset.out?$(btn.dataset.out):null;
  btn.addEventListener("click",function(){
    if(i<steps.length){steps[i].classList.add("on");if(out&&steps[i].dataset.msg)out.innerHTML=steps[i].dataset.msg;i++;}
    if(i>=steps.length)btn.querySelector("span").textContent="Done — tap to reset",btn.dataset.done="1";
    else if(btn.dataset.done){steps.forEach(function(s){s.classList.remove("on")});i=0;delete btn.dataset.done;btn.querySelector("span").textContent=btn.dataset.label||"Next";}
  });
});
/* phone simulator: button [data-inn-play] reveals .inn-bubble sequentially */
$$("[data-inn-play]").forEach(function(btn){
  var bubbles=$$(".inn-bubble",$(btn.getAttribute("data-inn-play")));
  btn.addEventListener("click",function(){
    bubbles.forEach(function(b){b.classList.remove("show")});
    bubbles.forEach(function(b,idx){setTimeout(function(){b.classList.add("show")},reduced?0:idx*850)});
  });
});
/* countdown: date input [data-inn-count] -> out */
$$("[data-inn-count]").forEach(function(inp){
  var out=$(inp.getAttribute("data-inn-count"));
  inp.addEventListener("change",function(){
    if(!inp.value||!out)return;
    var d=Math.ceil((new Date(inp.value+"T12:00:00")-new Date())/864e5);
    out.innerHTML=d<0?"<strong>That date has passed.</strong> Pick the real deadline and we will flag it honestly.":
      d===0?"<strong>Today.</strong> Call the shop now so they can plan around it.":
      d<=14?"<strong>"+d+" days out — priority lane.</strong> Flagged automatically so it never sits in a thread.":
      "<strong>"+d+" days out.</strong> Comfortable runway — plenty of time to plan it properly.";
  });
});
/* stamp card: button [data-inn-stamp] fills next stamp */
$$("[data-inn-stamp]").forEach(function(btn){
  var stamps=$$(".inn-stamp",$(btn.getAttribute("data-inn-stamp"))),out=btn.dataset.out?$(btn.dataset.out):null;
  btn.addEventListener("click",function(){
    var next=stamps.filter(function(s){return !s.classList.contains("on")})[0];
    if(next){next.classList.add("on");var n=stamps.filter(function(s){return s.classList.contains("on")}).length;
      if(out)out.innerHTML=n>=stamps.length?"<strong>Pass complete.</strong> Next one is on the house — that is the ritual rivals cannot copy with an app.":"<strong>"+n+" of "+stamps.length+" stamps.</strong> "+(stamps.length-n)+" to go — saved to the pass, no paper card to lose.";}
  });
});
/* quiz: [data-inn-quiz] chip groups, button [data-inn-quiz-go] reads pressed values -> out via data-map JSON */
$$("[data-inn-quiz-go]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var root=$(btn.getAttribute("data-inn-quiz-go")),out=$(btn.dataset.out),picked=[];
    $$("[data-inn-chips]",root).forEach(function(g){var p=$('.inn-chip[aria-pressed="true"]',g);if(p)picked.push(p.dataset.value||p.textContent.trim())});
    if(out)out.innerHTML=picked.length?"<strong>Your route: "+picked.join(" · ")+".</strong> "+(btn.dataset.msg||"Send photos first and the right person replies with a ballpark before you commit."):"<strong>Tap an answer in each row</strong> and your route appears here.";
  });
});
})();
