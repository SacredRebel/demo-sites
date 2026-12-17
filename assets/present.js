/* Presentation Mode — 7 beats, demo talks, Paul barely talks.
   Open: ?present=1, Owner View button, or press P. Tap/swipe/arrows. Esc exits. */
(function(){
"use strict";
var slug=(document.currentScript&&document.currentScript.dataset.present)||location.pathname.replace(/\//g,"");
var CLOSE={h:"Want me to put this live for you, or not really?",price:"$850 total · $425 to start · $425 when live"};
var DATA={
"boulevard-coffee":{name:"Boulevard Coffee",bg:"#2b1a12",accent:"#f2c879",beats:[
{k:"Their world today",h:"Your Instagram is doing the heavy lifting.",ev:["@boulevard.venice · ~10K followers","Official site: priced menu + hours daily 6:30am–4pm","Not found: order-ahead · public phone · events form"],cue:"Your menu and hours are already up — this is the layer on top."},
{k:"What neighbors already have",h:"People can order before they arrive.",li:["Intelligentsia Venice — Toast order-ahead pickup","Alfred Coffee — own app: order + pay ahead","Menotti’s — online shop, bean subscription, gift cards"],cue:"Same street, same coffee run — they just let people tap first."},
{k:"What I built you",h:"A front door for the patio, not a new café.",li:["Order-ahead request — pickup name, drink, time","Events / pop-up form instead of “just email us”","Patio · wifi · laptop · dogs answers up front"],demo:1,cue:"Tap order-ahead — that’s what a regular would see."},
{k:"Workflow fixed",h:"Skip the line, keep the hangout.",before:"See it on Instagram → drive over → line → order → wait.",after:"See it → order ahead → walk in → pickup → patio.",cue:"Nothing changes behind the counter until you say how orders land."},
{k:"Deeper system next",h:"Now the front door. Next, regulars.",li:["Now: order-ahead + events form + patio/wifi answers","Next: loyalty list, review asks, Saturday pop-up texts","Patio Pass if you want it"],cue:"Now is the front door. Next is bringing regulars back."},
{k:"Become the competitor",h:"Chains have apps. You have regulars.",li:["Today rivals win on: Intelligentsia Toast order-ahead · Alfred app order+pay","With Patio Pass you win on: the ritual — stamps, your usual, Saturday list","New standard: the patio regulars’ pass, not another chain app"],demo:1,cue:"Tap the stamp card. That is the whole idea."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Live on your domain · requests to your phone · Google link fixed","Yes? Mobile → deposit → confirm POS/phone/wifi → photos → live in days"],qr:1,cue:"Ask it once. Then stop talking."}]},
"william-leaf":{name:"William Leaf Automotive",bg:"#10151c",accent:"#d8a84e",beats:[
{k:"Their world today",h:"Since ’84. Your Google link says “Coming Soon.”",ev:["Website tap → “Coming Soon / under construction”","Google 4.8/71 · Yelp claimed 4.4/125 · CARFAX 4.8/22","Not found: callback form · appointment request · symptom intake"],cue:"You’ve got the reviews — the link just doesn’t match the shop."},
{k:"What neighbors already have",h:"Other shops let people ask online.",li:["A&G Auto Repair, Venice — text/WhatsApp, free estimates, 4.9/449 Google","Joy Automotive — online appointment request, digital inspection","The HAUS — online appointment form, photo inspection"],cue:"71 Google reviews vs 449+ nearby — that’s an ask-every-customer gap."},
{k:"What I built you",h:"A callback page you control.",li:["Since 1984, same building, tap-to-call","Form: car, what’s wrong, best callback number","Request only — no promised slot, you call back"],demo:1,cue:"This doesn’t book anyone. It just catches the request."},
{k:"Workflow fixed",h:"Friday night stops being silence.",before:"Car trouble Friday night → “Coming Soon” → call Monday → hope.",after:"Car trouble → leave car + symptom → request on your phone → you call back.",cue:"Friday 5pm to Monday morning stops being silence."},
{k:"Deeper system next",h:"Now callbacks. Next, reviews.",li:["Now: callback page + Google link fixed","Next: missed-call text-back I can set up","Review asks after pickup · service reminders · estimate approval by text"],cue:"Next is reviews and reminders — only if you want them."},
{k:"Become the competitor",h:"Friday night, you answer first.",li:["Today rivals win on: A&G text/WhatsApp 4.9/449 · Joy online request ~531 reviews","With Weekend Rescue you win on: symptom captured Friday night, callback Monday","New standard: since-’84 shop, first to respond"],demo:1,cue:"Play the phone. Let it talk."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Live on your domain · callback requests to your phone · Google link fixed","Yes? Who decides → mobile → deposit → where requests land → live in days"],qr:1,cue:"Ask once. If Alex can’t decide, ask who can and when they’re in."}]},
"groomickey":{name:"Groomickey",bg:"#0d2b2e",accent:"#ff8a70",beats:[
{k:"Their world today",h:"Your reservation link is selling your domain.",ev:["groomickey.com → “Premium domain · For sale · Asking $195”","Instagram @groomickeylosangeles · 298 followers · dormant since Mar 2025","Yelp claimed 4.5/16 · Google 4.8/61 · cats welcome"],cue:"I’m not here to scare you about the domain — I built the replacement."},
{k:"What neighbors already have",h:"Every nearby groomer books online.",li:["Balanced Dog Grooming — no-cage, book online, ~176 Google reviews","The Doggie Spaw, same street — Vagaro booking, haircut from $95","Moon Doggy’s, Lincoln — online booking, 137 Google reviews"],cue:"Phone booking works for callers. This catches people who don’t call."},
{k:"What I built you",h:"One pet. No cages. Dogs & cats.",li:["Booking request with breed / coat / temperament screening","From-prices visible before they ask","Regular rhythm: every 4 / 6 / 8 weeks"],demo:1,cue:"Request, not instant booking — you still approve every pet."},
{k:"Workflow fixed",h:"Screening first, surprises last.",before:"Tap “website” → $195 for-sale page → call or give up.",after:"Tap → prices + screening → request to your phone → you confirm.",cue:"Screening first means fewer surprises at drop-off."},
{k:"Deeper system next",h:"Now requests. Next, protection.",li:["Now: replacement page + screened requests + links fixed","Next: rebook reminders, deposits for no-shows","Report-card photos · review asks"],cue:"One pet at a time means one no-show burns the slot."},
{k:"Become the competitor",h:"They book pets. You remember them.",li:["Today rivals win on: every nearby groomer books online · Balanced Dog ~176 reviews","With Pet Passport you win on: coat notes, rhythm, report-card photos","New standard: one pet, remembered between visits"],demo:1,cue:"Slide the freshness meter."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Live page · requests to your phone · domain secured together, your call","Yes? Name/mobile → deposit → confirm phone, hours, prices → live in days"],qr:1,cue:"Ask once. Do not offer to buy the domain for them."}]},
"bombshell-salon":{name:"Bombshell Salon",bg:"#17130f",accent:"#d9b877",beats:[
{k:"Their world today",h:"Your site looks great. Consults still start with a call.",ev:["Real polished website · hours on site · 9 stylists","Your services copy: “To schedule a consultation, please call”","Instagram @bombshellsm · 5.3K · active Dec 10, “call to book”"],cue:"This sits in front of your site — it doesn’t replace anything."},
{k:"What neighbors already have",h:"Main St books online, prices up front.",li:["Hair Color Collective, same block — Vagaro, prices on homepage","Allen Pacheco Salon, Main St — Vagaro, prices visible","Eco Color Lab, Main St — Vagaro, prices visible"],cue:"Only name neighbors if Eric asks."},
{k:"What I built you",h:"Photo-first consults for new color clients.",li:["Current hair photos + inspiration photos","History: bleach, box dye, keratin, last color","Routed to the right stylist before the call"],demo:1,cue:"Tap the photo upload — that’s the whole idea."},
{k:"Workflow fixed",h:"Consult starts informed, not cold.",before:"New color client → calls → front desk guesses → consult starts cold.",after:"Photos + history first → right stylist → consult starts informed.",cue:"Fewer wrong-slot bookings, fewer surprise corrections."},
{k:"Deeper system next",h:"Now intake. Next, fill the gaps.",li:["Now: photo-first consult layer in front of site/booking","Next: deposit/cancel policy page","Cancellation-fill text list · rebook reminders · review asks"],cue:"Next only if the intake layer earns it."},
{k:"Become the competitor",h:"They book chairs. You own the journey.",li:["Today rivals win on: three Main St neighbors on Vagaro, prices up front","With Hair Journey you win on: photos, history, formula remembered","New standard: premium consults that start informed"],demo:1,cue:"Tap the match quiz."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Intake layer live · consult cards to front desk/stylist · site stays yours","Yes? Mobile → deposit → confirm Book Now system → live in days"],qr:1,cue:"Book Now verified dead anchor Thu morning — site real, button broken, tel only."}]},
"gv-tailoring":{name:"G&V Tailoring",bg:"#101a2e",accent:"#e3c878",beats:[
{k:"Their world today",h:"360 Yelp reviews. Your website link isn’t loading.",ev:["Yelp 4.6/362 · Google ~4.5/83–90","Instagram @gandvtailoring · 124 followers, sparse","No photo, no deadline, no complete first message"],cue:"Varsik bridal, Gary suits, Santa Monica since 2011."},
{k:"What neighbors already have",h:"Prices and booking, before the first call.",li:["Santa Monica Tailor by Bello — prices published, book appointment, text-a-photo estimate","Fazio Cleaners — schedule pickup online","Sterling Fine Cleaning — schedule pickup online, no minimum"],cue:"Bello is the direct comparison."},
{k:"What I built you",h:"Send the dress. Send the date.",li:["Photo-quote: garment front / detail / damage","Deadline first — rush flagged automatically","Bridal lane for Varsik, suits lane for Gary"],demo:1,cue:"Hand her the phone. Let her tap the photo form."},
{k:"Workflow fixed",h:"One complete first text.",before:"“Hi, how much?” → back-and-forth → photo later → date later.",after:"Photo + work + deadline in one go → you reply with next step.",cue:"Texting still works. This makes the first text complete."},
{k:"Deeper system next",h:"Now quotes. Next, follow-up.",li:["Now: photo-quote page + Google/Yelp links fixed","Next: quote follow-up texts, pickup-ready texts","Review asks · bridal timeline tracking"],cue:"Next is follow-up, so quotes don’t die in the thread."},
{k:"Become the competitor",h:"They quote hems. You rescue dates.",li:["Today rivals win on: Bello prices + booking + text-a-photo estimate","With Fit Passport you win on: measurements remembered, deadline flagged","New standard: send the dress, send the date, breathe"],demo:1,cue:"Pick a wedding date. Watch the rush flag."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Live on your domain · quote requests to your phone · links fixed","Yes? Mobile → deposit → confirm from-prices, hours, payment → live in days"],qr:1,cue:"If Varsik/Gary absent, do not demo to staff."}]},
"merrihews":{name:"Merrihew’s Sunset Gardens",bg:"#12261a",accent:"#e8b06a",beats:[
{k:"Their world today",h:"You built the shop. The homepage hides it.",ev:["Real Shopify store behind a thin homepage","Events + Eventbrite · Instagram @merrihewsnursery ~3.5K","Gift cards via Clover — no scheduled send, note not shown"],cue:"All of it exists, Frank. The homepage just doesn’t show it."},
{k:"What neighbors already have",h:"Order, delivery, events — visible up front.",li:["Armstrong Garden Centers — shop online, curbside/local delivery","Flora Grubb Gardens — hundreds of plants buyable online, pickup/delivery","Monarch Nursery — new 2026, hours + events page up front"],cue:"They’re not better nurseries. Their front doors show more."},
{k:"What I built you",h:"A front door that shows what you already built.",li:["Shop / events / gift cards surfaced on page one","Plant-hold form: plant, quantity, pickup day","Gift send-date + note, on your Shopify"],demo:1,cue:"Tap plant-hold — that request lands on your phone."},
{k:"Workflow fixed",h:"Hold it before they drive over.",before:"Finds Instagram → calls → asks if in stock → drives over hoping.",after:"Sees shop/events/gift → holds the plant → request to you → confirmed pickup.",cue:"Holiday week, that hold form is the whole pitch."},
{k:"Deeper system next",h:"Now the front door. Next, seasons.",li:["Now: front door on Shopify + hold form + scheduled gift fix","Next: delivery-quote routing, events RSVP/waitlist","Seasonal reserve-ahead list"],cue:"Bundle is Next, quoted after scope check. Thursday stays $850."},
{k:"Become the competitor",h:"They sell plants. You remember gardens.",li:["Today rivals win on: Armstrong delivery · Flora Grubb 700+ plants online","With Garden Passport you win on: care calendar, hold, seasonal reserve","New standard: since ’47, and your garden has a memory"],demo:1,cue:"Tap a plant. Show the care calendar."},
{k:"Close",h:CLOSE.h,li:[CLOSE.price+" · B Grow · C Own It — A/B/C in Owner View","Front door on your Shopify · hold requests to your phone · shop/events/gift surfaced","Yes? Mobile → deposit → who updates Shopify → confirm rules/hours → live in days"],qr:1,cue:"Frank slammed = 30 seconds + link."}]}
};
var cfg=DATA[slug]; if(!cfg) return;
var i=0,cues=false,ov,stage,dots,cueBox,prev,next,lastFocus=null;
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt)e.textContent=txt;return e;}
function build(){
 ov=el("div","present-overlay");ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label",cfg.name+" presentation");
 ov.style.setProperty("--p-bg",cfg.bg);ov.style.setProperty("--p-accent",cfg.accent);
 var top=el("div","present-top");top.appendChild(el("span","present-brand",cfg.name+" · Presentation"));
 dots=el("div","present-dots");dots.setAttribute("role","img");dots.setAttribute("aria-label","Beat 1 of "+cfg.beats.length);cfg.beats.forEach(function(b,j){var d=el("i");d.setAttribute("aria-hidden","true");dots.appendChild(d);});top.appendChild(dots);
 var x=el("button","present-x","×");x.type="button";x.setAttribute("aria-label","Exit presentation");x.onclick=close;top.appendChild(x);ov.appendChild(top);
 var ct=el("button","present-cue-toggle","Presenter cues");ct.type="button";ct.setAttribute("aria-pressed","false");ct.onclick=function(){cues=!cues;ct.setAttribute("aria-pressed",cues?"true":"false");render();};ov.appendChild(ct);
 stage=el("div","present-stage");stage.setAttribute("aria-live","polite");ov.appendChild(stage);
 cueBox=el("div","present-cue");cueBox.hidden=true;ov.appendChild(cueBox);
 var nav=el("div","present-nav");
 prev=el("button","","← Back");prev.type="button";prev.onclick=function(){go(i-1);};
 next=el("button","next","Next →");next.type="button";next.onclick=function(){if(i>=cfg.beats.length-1)close();else go(i+1);};
 nav.appendChild(prev);nav.appendChild(next);ov.appendChild(nav);
 var tx=null;
 ov.addEventListener("touchstart",function(e){tx=e.touches[0].clientX;},{passive:true});
 ov.addEventListener("touchend",function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>55)go(i+(d<0?1:-1));},{passive:true});
 document.body.appendChild(ov);
}
function render(){
 var b=cfg.beats[i];stage.innerHTML="";
 var s=el("section","present-beat");
 s.appendChild(el("p","present-kicker","Beat "+(i+1)+" of "+cfg.beats.length+" · "+b.k));
 s.appendChild(el("h2","",b.h));
 if(b.ev){var ev=el("div","present-evidence");ev.appendChild(el("span","big",b.ev[0]));b.ev.slice(1).forEach(function(t){ev.appendChild(el("span","small",t));});ev.appendChild(el("span","small","Evidence card · checked Dec 16 · typographic, not a screenshot"));s.appendChild(ev);}
 if(b.li){var ul=el("ul");b.li.forEach(function(t){ul.appendChild(el("li","",t));});s.appendChild(ul);}
 if(b.before){var f=el("div","present-flow");
   var r1=el("div","row before");r1.appendChild(el("span","tag","Before"));r1.appendChild(document.createTextNode(b.before));f.appendChild(r1);
   var r2=el("div","row after");r2.appendChild(el("span","tag","After"));r2.appendChild(document.createTextNode(b.after));f.appendChild(r2);s.appendChild(f);}
 if(b.demo){var db=el("button","present-open-btn","Tap the live demo ↓");db.type="button";db.onclick=function(){close();window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});};s.appendChild(db);}
 if(b.qr){var q=el("div","present-qr");var img=document.createElement("img");img.src="/qr/"+slug+".svg";img.alt="QR code to this demo";q.appendChild(img);
   q.appendChild(el("span","scan","Scan it — the demo lives on your phone, not just mine. Then tell me yes or not really."));s.appendChild(q);}
 stage.appendChild(s);
 Array.prototype.forEach.call(dots.children,function(d,j){d.className=j<=i?"on":"";});dots.setAttribute("aria-label","Beat "+(i+1)+" of "+cfg.beats.length+": "+b.k);
 prev.disabled=i===0;next.textContent=i>=cfg.beats.length-1?"Done ✓":"Next →";
 cueBox.hidden=!cues;
 if(cues){cueBox.innerHTML="";cueBox.appendChild(el("b","","Paul — say only this"));cueBox.appendChild(document.createTextNode(b.cue||""));}
}
function go(n){i=Math.max(0,Math.min(cfg.beats.length-1,n));render();}
function open(){if(!ov)build();lastFocus=document.activeElement;ov.hidden=false;document.body.style.overflow="hidden";i=0;render();if(next)next.focus();}
function close(){if(!ov||ov.hidden)return;ov.hidden=true;document.body.style.overflow=document.querySelector(".owner-overlay.open")?"hidden":"";if(lastFocus&&lastFocus.focus)lastFocus.focus();}
window.__presentOpen=open;
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&ov&&!ov.hidden)close();
 if(ov&&!ov.hidden){if(e.key==="ArrowRight"||(e.key===" "&&!/BUTTON|A/.test(document.activeElement.tagName))){e.preventDefault();go(i+1);}if(e.key==="ArrowLeft")go(i-1);}
 else if((e.key==="p"||e.key==="P")&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!document.querySelector(".owner-overlay.open,.owner-backdrop.open"))open();
 if(ov&&!ov.hidden&&e.key==="Tab"){var f=Array.prototype.filter.call(ov.querySelectorAll("button:not([disabled])"),function(x){return x.offsetParent!==null;});if(f.length){var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
});
function injectOwnerButton(){
 var panel=document.querySelector(".owner-panel,.owner-sheet,.owner-card");
 var lock=document.querySelector(".wf-lockdown");
 if(panel&&lock&&!panel.contains(lock))panel.appendChild(lock);
 if(!panel||panel.querySelector(".present-open-btn"))return;
 var b=el("button","present-open-btn","▶ Presentation Mode — demo talks");
 b.type="button";b.onclick=open;panel.insertBefore(b,panel.children[1]||null);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",injectOwnerButton);else injectOwnerButton();
new MutationObserver(injectOwnerButton).observe(document.body,{childList:true,subtree:true});
if(new URLSearchParams(location.search).get("present")==="1")open();
})();
