(function(){
"use strict";
var d=document,R=d.documentElement;R.classList.add("js");
var reduce=false;
try{reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
var hasIO=typeof IntersectionObserver==="function";

function $(id){return d.getElementById(id)}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function on(n,ev,fn,o){if(n&&n.addEventListener)n.addEventListener(ev,fn,o)}
function num(n){try{return n.toLocaleString("de-DE")}catch(e){return String(n)}}
function sleep(ms){
  return new Promise(function(res){
    setTimeout(function(){
      if(!d.hidden)return res();
      var h=function(){if(!d.hidden){d.removeEventListener("visibilitychange",h);res()}};
      d.addEventListener("visibilitychange",h);
    },reduce?Math.min(ms,80):ms);
  });
}
function gate(f){
  if(f.on&&!d.hidden)return Promise.resolve();
  return new Promise(function(res){var t=setInterval(function(){if(f.on&&!d.hidden){clearInterval(t);res()}},300)});
}
function watch(node,f){
  if(!node)return;
  if(!hasIO){f.on=true;return}
  new IntersectionObserver(function(es){f.on=es[0].isIntersecting},{threshold:.05}).observe(node);
}
try{$("yr").textContent=new Date().getFullYear()}catch(e){}

/* Überschrift wortweise aufdecken */
(function(){
  var h=d.querySelector("[data-split]");
  if(!h)return;
  var parts=[];
  [].forEach.call(h.childNodes,function(n){
    if(n.nodeType===3)n.textContent.split(/(\s+)/).forEach(function(t){if(t.trim())parts.push([t,null]);});
    else if(n.nodeType===1)n.textContent.split(/(\s+)/).forEach(function(t){if(t.trim())parts.push([t,n.className||"x"]);});
  });
  if(!parts.length)return;
  while(h.firstChild)h.removeChild(h.firstChild);
  var items=[];
  parts.forEach(function(p,i){
    var w=el("span","w"),inner=el("i","",p[0]);
    if(p[1]){w.className="w "+p[1];inner.style.fontStyle="italic"}
    w.append(inner);h.append(w);
    if(i<parts.length-1)h.append(d.createTextNode(" "));
    items.push(inner);
  });
  if(reduce){items.forEach(function(i){i.classList.add("up")});return}
  items.forEach(function(i,k){i.style.transitionDelay=(k*55)+"ms"});
  requestAnimationFrame(function(){requestAnimationFrame(function(){items.forEach(function(i){i.classList.add("up")})})});
})();

/* Einblenden beim Scrollen */
(function(){
  var nodes=d.querySelectorAll("[data-rv],#steps,.ln-grow");
  if(!hasIO){[].forEach.call(nodes,function(n){n.classList.add("in")});return}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})
  },{threshold:.12,rootMargin:"0px 0px -40px 0px"});
  [].forEach.call(nodes,function(n){io.observe(n)});
})();

/* Kopfzeile, Fortschritt, Button auf dem Handy */
(function(){
  var nav=$("nav"),prog=$("prog"),mcta=$("mcta"),kontakt=$("kontakt"),ticking=false;
  var links=[].slice.call(d.querySelectorAll('.nav ul a[href^="#"]'));
  var targets=links.map(function(a){return $(a.getAttribute("href").slice(1))});
  function paint(){
    ticking=false;
    var y=window.pageYOffset||R.scrollTop||0,max=R.scrollHeight-window.innerHeight;
    if(prog)prog.style.transform="scaleX("+(max>0?Math.min(1,Math.max(0,y/max)):0)+")";
    if(nav)nav.classList.toggle("on",y>40);
    if(mcta&&kontakt)mcta.classList.toggle("show",y>700&&kontakt.getBoundingClientRect().top>window.innerHeight);
    var act=-1;
    targets.forEach(function(t,i){if(t&&t.getBoundingClientRect().top<=160)act=i});
    links.forEach(function(a,i){if(i===act)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(paint)}}
  on(window,"scroll",req,{passive:true});on(window,"resize",req,{passive:true});paint();
})();

/* Agentenfluss */
(function(){
  var inbox=$("inbox"),done=$("done"),core=$("core"),cs=$("coreStatus"),cnt=$("flowCount");
  if(!inbox||!done)return;
  var T=[
   {i:["Rechnung","Baustoffhandel · 412,80 €"],s:["liest PDF …","erkennt Rechnung","legt ab"],o:["Abgelegt","Buchhaltung / Dezember"],ok:1},
   {i:["Anfrage","„Dachrinne erneuern – Preis?“"],s:["liest Anfrage …","prüft Leistungen","schreibt Entwurf"],o:["Antwort vorbereitet","Freigabe nötig"],ok:0},
   {i:["Terminwunsch","Frau Köhler · Do vormittags"],s:["prüft Kalender …","Do 10:00 frei","trägt ein"],o:["Termin eingetragen","Do 10:00"],ok:1},
   {i:["Angebot #1042","7 Tage ohne Antwort"],s:["prüft Verlauf …","formuliert","bereitet vor"],o:["Nachfassen vorbereitet","Freigabe nötig"],ok:0},
   {i:["Google-Bewertung","5 Sterne · neu"],s:["liest Bewertung …","schreibt Dank","bereitet vor"],o:["Antwort vorbereitet","Freigabe nötig"],ok:0},
   {i:["Freitag, 16:00","Wochenbericht fällig"],s:["sammelt Zahlen …","fasst zusammen","erstellt PDF"],o:["Wochenbericht erstellt","liegt im Postfach"],ok:1}
  ];
  function inC(t){var c=el("div","fcard");c.append(el("b","",t.i[0]),el("span","",t.i[1]));return c}
  function outC(t){
    var c=el("div","fcard enter");
    c.append(el("b","",t.o[0]),el("span","",t.o[1]),d.createElement("br"));
    c.append(el("span","bdg"+(t.ok?" ok":""),t.ok?"erledigt":"wartet auf Sie"));
    return c;
  }
  for(var k=0;k<3;k++)inbox.append(inC(T[k]));
  [5,4].forEach(function(j){var c=outC(T[j]);c.classList.remove("enter");done.append(c)});
  if(reduce)return;
  var f={on:true},qi=0,count=11;
  watch(inbox.closest(".flow"),f);
  (async function(){
    try{
      while(true){
        await gate(f);
        var t=T[qi%T.length],first=inbox.firstElementChild;
        if(!first){inbox.append(inC(t));first=inbox.firstElementChild}
        await sleep(950);first.classList.add("active");await sleep(700);
        first.classList.add("leave");core.classList.add("busy");
        for(var s=0;s<t.s.length;s++){cs.textContent=t.s[s];await sleep(880)}
        first.remove();inbox.append(inC(T[(qi+3)%T.length]));
        core.classList.remove("busy");cs.textContent="bereit";
        done.prepend(outC(t));
        while(done.children.length>4)done.lastElementChild.remove();
        cnt.textContent=++count;qi++;
        await sleep(1300);
      }
    }catch(e){if(cs)cs.textContent="bereit"}
  })();
})();

/* Tools */
(function(){
  var g=$("toolGrid");if(!g)return;
  var T=[
   ["Angebot und Rechnung",[["Angebotsrechner","Stunden, Material und Zuschläge, daraus das fertige Angebot"],["Rechnungs-Check","Rechnung, Angebot und Lieferschein im Abgleich"],["Mahn-Vorlagen","Zahlungserinnerung mit Fristen, freundlich und korrekt"],["Kalkulation","Wareneinsatz und Aufwand je Auftrag oder Gericht"]]],
   ["Zeit und Baustelle",[["Stundenzettel","Start und Stopp je Baustelle, Wochensumme"],["Materialliste","Je Projekt abhaken, Bestellliste daraus"],["Tagesbericht","Was wurde gemacht, wer war da, was fehlt"],["Abnahmeprotokoll","Mängel und Fotos festhalten, vom Kunden bestätigt"],["Dienst- und Urlaubsplan","Wer ist wann da, ohne Zettelwirtschaft"],["Fahrtenbuch","Fahrten je Kunde und Fahrzeug"]]],
   ["Kunden und Büro",[["Kundenkartei","Kontakte, Notizen und Wiedervorlagen"],["Textbausteine","Die wiederkehrenden Mails, fertig formuliert"],["Reservierungs- und Terminliste","Alle Termine des Tages auf einen Blick"],["Reklamations-Tracker","Jede Beschwerde mit Stand und nächstem Schritt"],["Bewertungs-QR","Direkt zur Google-Bewertung, für Aufsteller und Kassenbon"]]],
   ["Ordnung und Sicherheit",[["Checklisten","Hygiene, Arbeitssicherheit, Übergabe: abhaken und speichern"],["Lagerbestand","Mindestmengen, Warnung bei knappen Artikeln"],["Datenanonymisierer","Kundendaten für Auswertungen pseudonymisieren, DSGVO-gerecht"],["Dokumentensuche","Verträge, Zertifikate und Fristen schnell wiederfinden"]]]
  ];
  T.forEach(function(grp,i){
    var s=el("div","tg tg"+i);s.append(el("h3","",grp[0]));
    var u=el("ul");grp[1].forEach(function(t){var li=el("li");li.append(el("b","",t[0]),el("span","",t[1]));u.append(li)});
    s.append(u);g.append(s);
  });
})();

/* Vorher / Nachher */
(function(){
  var list=$("vnList");if(!list)return;
  /* Zeit, Agent-Minuten, Ihre Minuten */
  var SL=[
   ["08:00","Posteingang sortieren","23 neue Mails",40,2,5],
   ["09:15","Drei Kundenanfragen beantworten","Preis, Termin, Rückfrage",35,3,10],
   ["11:00","Rechnungen ablegen","8 PDFs von Lieferanten",25,2,0],
   ["13:30","Angebote nachfassen","4 Angebote ohne Antwort",30,2,5],
   ["15:00","Termine abstimmen","Hin und her per Mail",30,1,3],
   ["16:30","Wochenplanung schreiben","Baustellen, Material, Team",25,3,10]
  ];
  var MAX=40,offT=0,onT=0,agT=0;
  function fmt(m){var h=Math.floor(m/60),r=m%60;return h+":"+(r<10?"0":"")+r}
  SL.forEach(function(s,j){
    offT+=s[3];agT+=s[4];onT+=s[5];
    var r=el("div","vrow"),b=el("div");
    b.append(el("h3","",s[1]),el("div","sub",s[2]));
    var o=el("div","vb"),ob=el("div","vbar");ob.append(el("span","s0"));
    o.append(el("span","","Ohne Agent"),el("div","vbt"),el("span","vl","Sie: "+s[3]+" Min"));
    o.children[1].append(ob);
    var a=el("div","vb"),ab=el("div","vbar");
    var s1=el("span","s1");s1.style.flex=String(s[4]);ab.append(s1);
    if(s[5]>0){var s2=el("span","s2");s2.style.flex=String(s[5]);ab.append(s2)}
    var lab=s[5]>0?"Agent "+s[4]+" Min · Sie "+s[5]+" Min":"Agent "+s[4]+" Min · Sie 0 Min, nur bei Rückfragen";
    a.append(el("span","","Mit Agent"),el("div","vbt"),el("span","vl",lab));
    a.children[1].append(ab);
    b.append(o,a);r.append(el("span","tm",s[0]),b);list.append(r);
    ob.dataset.w=(s[3]/MAX*100);ab.dataset.w=((s[4]+s[5])/MAX*100);
    ob.style.transitionDelay=(j*.12)+"s";ab.style.transitionDelay=(j*.12+.5)+"s";
  });
  $("sumOff").textContent=fmt(offT);$("sumOn").textContent=fmt(onT);
  var ag=$("sumAg");if(ag)ag.textContent=agT;
  var bars=[].slice.call(list.querySelectorAll(".vbar"));
  function go(){bars.forEach(function(b){b.style.width=b.dataset.w+"%"})}
  if(!hasIO||reduce)go();
  else new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();go()}},{threshold:.2}).observe(list);
})();

/* Launchpad */
(function(){
  var side=$("lpSide"),prev=$("lpPrev"),wrap=$("lpWrap"),groups=$("lpGroups");
  if(!side||!prev||!wrap||!groups)return;
  var NS="http://www.w3.org/2000/svg";
  var PATH={
   calc:"M6 3h12v18H6zM9 7h6M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01",
   clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
   box:"M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
   users:"M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 2.7-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M18 15c2 .6 3 2.2 3 5",
   check:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6",
   star:"M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
   folder:"M3 7h6l2 2h10v10H3z",
   mail:"M3 6h18v12H3zM3 7l9 7 9-7",
   cal:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
   chat:"M4 5h16v11H9l-5 4z",
   doc:"M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6",
   cloud:"M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 18z",
   plus:"M12 5v14M5 12h14",
   bolt:"M13 3L5 13h6l-1 8 8-10h-6z"
  };
  function icon(n,s){
    var v=d.createElementNS(NS,"svg");
    v.setAttribute("viewBox","0 0 24 24");v.setAttribute("width",s||26);v.setAttribute("height",s||26);
    v.setAttribute("aria-hidden","true");v.setAttribute("focusable","false");
    var p=d.createElementNS(NS,"path");p.setAttribute("d",PATH[n]||PATH.bolt);p.setAttribute("fill","none");
    p.setAttribute("stroke","currentColor");p.setAttribute("stroke-width","1.6");
    p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");
    v.appendChild(p);return v;
  }
  function pad(n){return n<10?"0"+n:String(n)}
  function eur(n){try{return n.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €"}catch(e){return n.toFixed(2)+" €"}}
  var G=[
   {t:"Meine Tools",items:[
    {id:"angebot",n:"Angebotsrechner",ic:"calc",k:"Eigenes Tool",d:"Stunden, Material und Zuschläge einmal hinterlegen. Das Angebot entsteht in Sekunden und sieht immer gleich aus.",pts:["Ihre Sätze und Zuschläge fest hinterlegt","Gleicher Aufbau bei jedem Angebot","Als Vorlage zum Versenden"]},
    {id:"zeit",n:"Stundenzettel",ic:"clock",k:"Eigenes Tool",d:"Zeit je Baustelle erfassen, getrennt nach Projekten. Am Ende liegt die Wochensumme für die Abrechnung bereit.",pts:["Ein Klick für Start und Stopp","Zeiten je Projekt getrennt","Wochensumme für die Abrechnung"]},
    {id:"material",n:"Materialliste",ic:"box",k:"Eigenes Tool",d:"Material je Baustelle abhaken. Was fehlt, steht sofort auf der Bestellliste. Probieren Sie es unten aus.",pts:["Listen je Projekt","Häufige Artikel als Schnellauswahl","Bestellliste als Text zum Kopieren"]},
    {id:"kunden",n:"Kundenkartei",ic:"users",k:"Eigenes Tool",d:"Kunden, Ansprechpartner und Notizen an einer Stelle, durchsuchbar und ohne Abo. Probieren Sie es unten aus.",pts:["Suche nach Name oder Ort","Notizen und Wiedervorlage","Daten bleiben auf Ihrem Rechner"]},
    {id:"check",n:"Rechnungs-Check",ic:"check",k:"Eigenes Tool",d:"Rechnung, Angebot und Lieferschein im Abgleich. Abweichungen werden markiert, bevor Sie zahlen. Probieren Sie es unten aus.",pts:["Betrag, Menge und Datum im Abgleich","Auffälligkeiten markiert","Freigabe durch Sie"]},
    {id:"bericht",n:"Tagesbericht",ic:"doc",k:"Eigenes Tool",d:"Was wurde heute gemacht, wer war da, was fehlt noch? Ausfüllen, speichern, an den Kunden schicken.",pts:["Feste Vorlage, nichts wird vergessen","Fotos direkt dazu","Als Datei zum Versenden"]},
    {id:"qr",n:"Bewertungs-QR",ic:"star",k:"Eigenes Tool",d:"Erzeugt den QR-Code zu Ihrer Google-Bewertung, bereit für Aufsteller, Sticker und Kassenbon.",pts:["Direkter Link zur Bewertungsseite","Druckfertig in mehreren Größen","Passend zum Look Ihres Betriebs"]}
   ]},
   {t:"Projekte",items:[
    {id:"p1",n:"Baustelle Becker",ic:"folder",k:"Beispiel-Projekt",d:"Alles zu einem Auftrag hinter einer Kachel: Angebot, Fotos, Zeiten, Material und Nachrichten.",pts:["Ein Klick öffnet den Projektordner","Verknüpft mit Stundenzettel und Materialliste","Status auf einen Blick"]},
    {id:"p2",n:"Neubau Kraus",ic:"folder",k:"Beispiel-Projekt",d:"Größere Vorhaben bekommen eigene Kacheln, mit Fortschritt und nächsten Schritten.",pts:["Meilensteine und Termine","Beteiligte und Ansprechpartner","Dokumente an einem Ort"]}
   ]},
   {t:"Apps",items:[
    {id:"a1",n:"Postfach",ic:"mail",k:"App",d:"Ihr E-Mail-Programm, direkt aus dem Launchpad geöffnet.",pts:["Öffnet das Programm, das Sie ohnehin nutzen"]},
    {id:"a2",n:"Kalender",ic:"cal",k:"App",d:"Ihr Kalender mit einem Klick, ohne Tab-Suche.",pts:["Öffnet Ihren bestehenden Kalender"]},
    {id:"a3",n:"WhatsApp",ic:"chat",k:"App",d:"Kundennachrichten direkt erreichbar.",pts:["Öffnet Ihr bestehendes Konto"]},
    {id:"a4",n:"Cloud",ic:"cloud",k:"App",d:"Ihre Dateiablage, ein Klick entfernt.",pts:["Öffnet Ihre bestehende Ablage"]}
   ]}
  ];
  var timer=0;
  function clearTimer(){if(timer){clearInterval(timer);timer=0}}
  function slider(id,label,min,max,step,val,fmt){
    var w=el("div","lpfld"),top=el("div","lpft"),l=el("label","",label),o=el("output","",fmt(val));
    l.htmlFor=id;o.htmlFor=id;top.appendChild(l);top.appendChild(o);
    var i=d.createElement("input");i.type="range";i.id=id;i.name=id;i.min=min;i.max=max;i.step=step;i.value=val;
    var s=el("div","slide");s.appendChild(i);w.appendChild(top);w.appendChild(s);
    return {w:w,i:i,o:o,fmt:fmt};
  }
  function mkMaterial(box){
    var items=["Dachlatten 4 m · 24 Stück","Schrauben 5×60 · 2 Pakete","Unterspannbahn · 1 Rolle","Firstklammern · 1 Karton","Dichtband · 3 Rollen"];
    var st=items.map(function(){return false}),list=el("div","lpck"),cnt=el("p","lpnote"),out=el("div","lpout");
    items.forEach(function(t,i){
      var b=el("button","lpci");b.type="button";b.setAttribute("role","checkbox");b.setAttribute("aria-checked","false");
      b.append(el("span","bx"),el("span","tx",t));list.append(b);
      on(b,"click",function(){st[i]=!st[i];b.setAttribute("aria-checked",st[i]?"true":"false");upd()});
    });
    function upd(){
      var open=items.filter(function(_,i){return !st[i]});
      cnt.textContent=(items.length-open.length)+" von "+items.length+" abgehakt";
      out.textContent=open.length?"Bestellliste:\n"+open.join("\n"):"Alles da. Nichts zu bestellen.";
    }
    box.append(list,cnt,out);upd();
  }
  function mkKunden(box){
    var C=[["Familie Becker","Ludwigshafen","Flachdach, Angebot offen"],["Autohaus Kraus","Mannheim","Hallendach, Besichtigung Dienstag"],["Praxis Dr. Wagner","Heidelberg","Wartung, Wiedervorlage in 3 Tagen"],["Familie Schmitt","Frankenthal","Neubau, Rechnung bezahlt"],["Bäckerei Hoffmann","Speyer","Dachrinne, Rückruf offen"]];
    var w=el("div","lpfld"),l=el("label","","Kunden suchen");l.htmlFor="lpKs";
    var i=d.createElement("input");i.type="search";i.id="lpKs";i.className="lpn";i.placeholder="Name oder Ort …";i.autocomplete="off";
    w.append(l,i);var list=el("div","lpcl");box.append(w,list);
    function draw(){
      var s=i.value.trim().toLowerCase(),n=0;
      while(list.firstChild)list.removeChild(list.firstChild);
      C.forEach(function(c){
        if(s&&(c[0]+" "+c[1]+" "+c[2]).toLowerCase().indexOf(s)<0)return;n++;
        var r=el("div","lpcr"),a=el("div");a.append(el("b","",c[0]),el("span","",c[1]));r.append(a,el("em","",c[2]));list.append(r);
      });
      if(!n)list.append(el("p","lpnote","Kein Treffer."));
    }
    on(i,"input",draw);draw();
    box.append(el("p","lpnote","Beispieldaten."));
  }
  function mkCheck(box){
    var q=14,row=el("div","lpcmp"),res=el("div","lpres"),ctl=el("div","lprow"),minus=el("button","lpb","− 1"),plus=el("button","lpb","+ 1");
    minus.type="button";plus.type="button";
    var cells=[["Angebot","12 Kartons Kopierpapier"],["Lieferschein","12 Kartons Kopierpapier"]],rc=el("div","lpcc"),rv=el("b");
    cells.forEach(function(c){var x=el("div","lpcc");x.append(el("span","",c[0]),el("b","",c[1]));row.append(x)});
    rc.append(el("span","","Rechnung"),rv);row.append(rc);
    function upd(){
      rv.textContent=q+" Kartons Kopierpapier";
      var diff=q-12;res.classList.toggle("bad",diff!==0);
      res.textContent=diff===0?"Alles stimmt. Bereit zur Freigabe.":"Abweichung: "+(diff>0?"+":"")+diff+" Kartons. Bitte beim Lieferanten klären, bevor Sie zahlen.";
      rc.classList.toggle("bad",diff!==0);
    }
    on(minus,"click",function(){if(q>0){q--;upd()}});on(plus,"click",function(){if(q<30){q++;upd()}});
    ctl.append(minus,plus);box.append(row,el("p","lpnote","Menge auf der Rechnung ändern:"),ctl,res);upd();
  }
  function mkZeit(box){
    var sw=el("div","lpfld"),sl=el("label","","Projekt");sl.htmlFor="lpSel";
    var sel=d.createElement("select");sel.id="lpSel";
    ["Baustelle Becker","Neubau Kraus","Wartung"].forEach(function(n){var o=d.createElement("option");o.value=n;o.textContent=n;sel.appendChild(o)});
    sw.appendChild(sl);sw.appendChild(sel);
    var disp=el("div","lpclock","00:00:00"),row=el("div","lprow"),go=el("button","lpb pri","Start"),rs=el("button","lpb","Zurücksetzen"),log=el("div","lplog");
    go.type="button";rs.type="button";row.appendChild(go);row.appendChild(rs);
    var run=false,t0=0,acc=0;
    function ms(){return acc+(run?Date.now()-t0:0)}
    function fmt(m){var s=Math.floor(m/1000);return pad(Math.floor(s/3600))+":"+pad(Math.floor(s%3600/60))+":"+pad(s%60)}
    function paint(){disp.textContent=fmt(ms())}
    on(go,"click",function(){
      if(!run){run=true;t0=Date.now();go.textContent="Stopp";clearTimer();timer=setInterval(paint,250)}
      else{
        acc+=Date.now()-t0;run=false;clearTimer();go.textContent="Weiter";paint();
        log.insertBefore(el("div","",sel.value+" · "+fmt(acc)),log.firstChild);
        while(log.children.length>3)log.removeChild(log.lastChild);
      }
    });
    on(rs,"click",function(){run=false;acc=0;clearTimer();go.textContent="Start";paint()});
    box.appendChild(sw);box.appendChild(disp);box.appendChild(row);box.appendChild(log);
    box.appendChild(el("p","lpnote","Beispiel. Im echten Tool hängen die Zeiten an Ihren Projekten."));
  }
  function show(item){
    clearTimer();
    while(prev.firstChild)prev.removeChild(prev.firstChild);
    var head=el("div","lpph"),ic=el("span","lpi"),tx=el("div");
    ic.appendChild(icon(item.ic,26));tx.appendChild(el("span","mono lpk",item.k));tx.appendChild(el("div","lppt",item.n));head.appendChild(ic);head.appendChild(tx);
    prev.appendChild(head);prev.appendChild(el("p","lppd",item.d));
    var DM={material:mkMaterial,kunden:mkKunden,check:mkCheck};if(DM[item.id]){var box=el("div","lpx");prev.appendChild(box);DM[item.id](box)}
    var ul=el("ul","lppl");item.pts.forEach(function(p){ul.appendChild(el("li","",p))});prev.appendChild(ul);
    prev.classList.remove("swap");void prev.offsetWidth;prev.classList.add("swap");
  }
  var tiles=[],added=0,tn=0;
  function pick(item,b){tiles.forEach(function(t){t.b.setAttribute("aria-pressed",t.b===b?"true":"false")});show(item)}
  function tilt(b){
    if(reduce)return;
    on(b,"pointermove",function(e){
      if(e.pointerType!=="mouse")return;
      var r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      b.style.transform="perspective(520px) rotateX("+(-y*10).toFixed(1)+"deg) rotateY("+(x*12).toFixed(1)+"deg) translateY(-2px)";
    });
    on(b,"pointerleave",function(){b.style.transform=""});
  }
  function mkTile(item,delay){
    var b=el("button","lpt");b.type="button";b.setAttribute("aria-pressed","false");
    var ic=el("span","lpi");ic.appendChild(icon(item.ic,26));
    b.appendChild(ic);b.appendChild(el("span","lpn2",item.n));
    if(delay!=null)b.style.animationDelay=delay+"s";
    on(b,"click",function(){pick(item,b)});tilt(b);
    tiles.push({b:b,item:item});return b;
  }
  var secs=[];
  G.forEach(function(g,gi){
    var sec=el("div","lpg"),hb=el("button","lpgh");hb.type="button";hb.setAttribute("aria-expanded","true");
    var grid=el("div","lpgrid");grid.id="lpgrid"+gi;hb.setAttribute("aria-controls",grid.id);
    hb.appendChild(el("span","lpar","▾"));hb.appendChild(el("span","",g.t));
    on(hb,"click",function(){var o=hb.getAttribute("aria-expanded")==="true";hb.setAttribute("aria-expanded",o?"false":"true");grid.hidden=o});
    g.items.forEach(function(it,j){grid.appendChild(mkTile(it,j*.06+gi*.1))});
    if(gi===0){
      var add=el("button","lpt lpadd");add.type="button";
      var ai=el("span","lpi");ai.appendChild(icon("plus",26));var al=el("span","lpn2","Tool hinzufügen");add.appendChild(ai);add.appendChild(al);
      on(add,"click",function(){
        if(added>=3)return;added++;tn++;
        var it={id:"neu"+tn,n:"Neues Tool "+tn,ic:"bolt",k:"Neues Tool",d:"Hier landet Ihr nächstes Werkzeug. Wir bauen es nach Ihren Vorgaben und es erscheint im Launchpad.",pts:["Gebaut für Ihren Ablauf","Gleicher Look wie Ihr Launchpad","Später jederzeit erweiterbar"]};
        var tb=mkTile(it,0);grid.insertBefore(tb,add);pick(it,tb);
        if(added>=3){add.disabled=true;al.textContent="Mehr im Gespräch"}
      });
      grid.appendChild(add);
    }
    sec.appendChild(hb);sec.appendChild(grid);groups.appendChild(sec);secs.push({sec:sec,grid:grid});
  });
  var q=$("lpQ"),none=$("lpNone");
  on(q,"input",function(){
    var s=q.value.trim().toLowerCase(),any=false;
    tiles.forEach(function(t){var m=!s||t.item.n.toLowerCase().indexOf(s)>-1;t.b.hidden=!m;if(m)any=true});
    secs.forEach(function(x){var v=[].some.call(x.grid.children,function(c){return !c.hidden&&!c.classList.contains("lpadd")});x.sec.hidden=!!s&&!v;x.grid.querySelector(".lpadd")&&(x.grid.querySelector(".lpadd").hidden=!!s)});
    none.hidden=any||!s;
  });
  var nin=$("lpNameIn"),nm=$("lpName");
  on(nin,"input",function(){var v=nin.value.trim();nm.textContent=v||"Ihr Betrieb"});
  var SW=[["Elfenbein","#F4F1EC"],["Bernstein","#E3A857"],["Salbei","#93C4A3"],["Himmel","#8DB6E3"]],swBox=$("lpSw"),swb=[];
  SW.forEach(function(s,j){
    var b=el("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label",s[0]);b.setAttribute("aria-checked",j===0?"true":"false");b.style.setProperty("--c",s[1]);
    on(b,"click",function(){wrap.style.setProperty("--lpa",s[1]);swb.forEach(function(x){x.setAttribute("aria-checked",x===b?"true":"false")})});
    swb.push(b);swBox.appendChild(b);
  });
  var tog=$("lpToggle"),bodyEl=$("lpBody");
  function toggle(){var o=tog.getAttribute("aria-expanded")==="true";tog.setAttribute("aria-expanded",o?"false":"true");bodyEl.hidden=o}
  on(tog,"click",toggle);
  on(d,"keydown",function(e){
    if(e.altKey&&e.shiftKey&&e.code==="KeyL"){
      var r=side.getBoundingClientRect();
      if(r.bottom>0&&r.top<window.innerHeight){e.preventDefault();toggle()}
    }
  });
  pick(G[0].items[2],tiles[2].b);
})();

})();

/* Wissens-Karussell, Wahrscheinlichkeits-Beispiel und Token-Beispiel */
(function(){
  var reduce=false;try{reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
  var track=document.getElementById("carTrack"),prev=document.getElementById("carPrev"),next=document.getElementById("carNext"),cnt=document.getElementById("carCount");
  if(track&&prev&&next){
    var cards=track.querySelectorAll("article");
    var step=function(){var a=cards[0],b=cards[1];return b?b.offsetLeft-a.offsetLeft:a.offsetWidth};
    var upd=function(){
      var s=step(),i=Math.round(track.scrollLeft/s),vis=Math.max(1,Math.round(track.clientWidth/s));
      var from=Math.min(cards.length,i+1),to=Math.min(cards.length,i+vis);
      cnt.textContent=(from===to?from:from+" bis "+to)+" von "+cards.length;
      prev.disabled=track.scrollLeft<=2;
      next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
    };
    var go=function(d){track.scrollBy({left:d*step(),behavior:reduce?"auto":"smooth"})};
    prev.addEventListener("click",function(){go(-1)});
    next.addEventListener("click",function(){go(1)});
    track.addEventListener("scroll",function(){window.requestAnimationFrame(upd)},{passive:true});
    track.addEventListener("keydown",function(e){
      if(e.target!==track)return;
      if(e.key==="ArrowRight"){e.preventDefault();go(1)}else if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}
    });
    window.addEventListener("resize",upd);upd();
  }
  var G={
    "":[["fragt",.38],["möchte",.27],["bestellt",.17],["beschwert sich",.10],["legt auf",.08]],
    "fragt":[["nach",.50],["ob",.25],["wann",.15],["wie",.10]],
    "möchte":[["einen",.40],["ein",.25],["den",.20],["wissen",.15]],
    "bestellt":[["einen",.35],["zwei",.25],["das",.22],["nichts",.18]],
    "beschwert sich":[["über",.60],["bei",.25],["laut",.15]],
    "legt auf":[[".",.70],["sofort",.20],["wieder",.10]]
  };
  var simText=document.getElementById("simText"),bars=document.getElementById("simBars"),temp=document.getElementById("simTemp"),tl=document.getElementById("simTLabel");
  if(simText&&bars&&temp){
    var START="Der Kunde ruft an und",words=[],depth=0;
    var tval=function(){return parseInt(temp.value,10)/10};
    var ex=document.getElementById("simExpl");
    var label=function(){var t=tval();
      tl.textContent="Zufälligkeit (Temperatur): "+(t<.7?"niedrig":t<1.6?"mittel":"hoch");
      if(ex)ex.textContent=t<.7?"Niedrig: Das wahrscheinlichste Wort gewinnt fast immer. Die Balken werden sehr ungleich, die Antworten sind vorhersehbar und fast immer gleich. Gut für Fakten, Zahlen und feste Abläufe.":t<1.6?"Mittel: Die Balken zeigen die Grundwahrscheinlichkeiten, wie sie im Beispiel angelegt sind. Meist gewinnt das häufigste Wort, manchmal ein anderes. Ein Mittelweg aus Verlässlichkeit und Abwechslung.":"Hoch: Die Balken werden fast gleich lang, auch unwahrscheinliche Wörter kommen oft dran. Die Antworten sind abwechslungsreicher, aber auch eher unpassend oder falsch. Gut für Ideen und Namen, schlecht für Fakten."};
    var probs=function(list){
      var t=tval(),w=list.map(function(x){return Math.pow(x[1],1/t)}),s=w.reduce(function(a,b){return a+b},0);
      return list.map(function(x,i){return [x[0],w[i]/s]});
    };
    var render=function(){
      simText.textContent="";
      simText.appendChild(document.createTextNode(START+(words.length?" ":"")));
      words.forEach(function(w,i){var b=document.createElement("b");b.textContent=w;simText.appendChild(b);if(i<words.length-1&&words[i+1]!==".")simText.appendChild(document.createTextNode(" "))});
      while(bars.firstChild)bars.removeChild(bars.firstChild);
      var last=words[words.length-1],list=null;
      if(words.length===0)list=G[""];else if(words.length===1&&G[last])list=G[last];
      if(!list||last==="."){
        var d=document.createElement("p");d.className="sim-note";d.textContent="Ende des Beispiels. Mit „Neu starten“ beginnen Sie von vorn.";bars.appendChild(d);return;
      }
      probs(list).forEach(function(x){
        var b=document.createElement("button");b.type="button";
        var l=document.createElement("span");l.className="l";l.textContent=x[0];
        var tr=document.createElement("span");tr.className="tr";
        var fi=document.createElement("span");fi.className="fi";tr.appendChild(fi);
        var v=document.createElement("span");v.className="v";v.textContent=Math.round(x[1]*100)+" %";
        b.appendChild(l);b.appendChild(tr);b.appendChild(v);
        b.addEventListener("click",function(){pick(x[0])});
        bars.appendChild(b);
        window.requestAnimationFrame(function(){fi.style.width=(x[1]*100)+"%"});
      });
    };
    var pick=function(w){words.push(w);depth++;render()};
    document.getElementById("simDraw").addEventListener("click",function(){
      var last=words[words.length-1],list=words.length===0?G[""]:(words.length===1?G[last]:null);
      if(!list||last===".")return;
      var p=probs(list),r=Math.random(),acc=0;
      for(var i=0;i<p.length;i++){acc+=p[i][1];if(r<=acc){pick(p[i][0]);return}}
      pick(p[p.length-1][0]);
    });
    document.getElementById("simReset").addEventListener("click",function(){words=[];depth=0;render()});
    temp.addEventListener("input",function(){label();render()});
    label();render();
  }
  var tIn=document.getElementById("tokIn"),tOut=document.getElementById("tokOut"),tC=document.getElementById("tokCount");
  if(tIn&&tOut&&tC){
    var run=function(){
      while(tOut.firstChild)tOut.removeChild(tOut.firstChild);
      var n=0;
      tIn.value.split(/(\s+)/).forEach(function(part){
        if(!part)return;
        if(/^\s+$/.test(part)){var sp=document.createElement("span");sp.className="sp";sp.textContent="·";tOut.appendChild(sp);return}
        for(var i=0;i<part.length;i+=4){var s=document.createElement("span");s.textContent=part.slice(i,i+4);tOut.appendChild(s);n++}
      });
      tC.textContent=n+(n===1?" Stück":" Stücke")+" bei "+tIn.value.length+" Zeichen";
    };
    tIn.addEventListener("input",run);run();
  }
})();

/* Einwilligung und Reichweitenmessung (Google Tag Manager erst nach Zustimmung, wie auf der bisherigen Seite) */
(function(){
  var SPEICHER="lv-consent",banner=document.getElementById("cookieBanner"),settingsBtn=document.getElementById("cookieSettingsBtn");
  var lies=function(){try{return window.localStorage.getItem(SPEICHER)}catch(e){return null}};
  var schreibe=function(w){try{window.localStorage.setItem(SPEICHER,w)}catch(e){}};
  var GTM_ID="GTM-KZLCPBR3";
  var ereignis=function(name,p){
    if(!window.dataLayer||!window.lvMessungGeladen)return;
    var e={event:name};Object.keys(p||{}).forEach(function(k){e[k]=p[k]});window.dataLayer.push(e);
  };
  var messeKlicks=function(){
    document.addEventListener("click",function(ev){
      var a=ev.target.closest&&ev.target.closest("a");if(!a)return;
      var href=a.getAttribute("href")||"";
      if(href.indexOf("wa.me/")>-1)ereignis("whatsapp_click",{bereich:a.closest("section")?a.closest("section").id:"header"});
      else if(href.indexOf("tel:")===0)ereignis("phone_click");
      else if(href.indexOf("mailto:")===0)ereignis("email_click");
      else if(href.indexOf("instagram.com")>-1)ereignis("instagram_click");
      else if(href.indexOf("/immo/")===0)ereignis("immo_click");
      else if(href.indexOf("/gastro/")===0)ereignis("gastro_click");
    });
  };
  var messeScroll=function(){
    var g={};
    window.addEventListener("scroll",function(){
      var h=document.documentElement.scrollHeight-window.innerHeight;if(h<=0)return;
      var a=window.scrollY/h;
      [50,90].forEach(function(s){if(!g[s]&&a*100>=s){g[s]=true;ereignis("scroll_depth",{prozent:s})}});
    },{passive:true});
  };
  var ladeMessung=function(){
    if(window.lvMessungGeladen)return;
    window.lvMessungGeladen=true;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});
    var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+GTM_ID;
    document.head.appendChild(s);
    messeKlicks();messeScroll();
  };
  var zeige=function(){if(!banner)return;banner.hidden=false;window.requestAnimationFrame(function(){banner.classList.add("is-visible")})};
  var verstecke=function(){if(!banner)return;banner.classList.remove("is-visible");window.setTimeout(function(){banner.hidden=true},450)};
  if(banner){
    var z=lies();
    if(z==="accept")ladeMessung();else if(z!=="decline")window.setTimeout(zeige,900);
    [].forEach.call(banner.querySelectorAll("[data-consent]"),function(b){
      b.addEventListener("click",function(){var w=b.getAttribute("data-consent");schreibe(w);if(w==="accept")ladeMessung();verstecke()});
    });
  }
  if(settingsBtn)settingsBtn.addEventListener("click",function(){try{window.localStorage.removeItem(SPEICHER)}catch(e){}zeige()});
})();
