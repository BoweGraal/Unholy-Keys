/* ============================================================
   THE STORY & REWARDS DESK (a tab in the art studio): Brian's page for the words and the numbers.
   Reads them live from the game's own files (story-opening.js, hub.js, perf.js), lets him edit any line, level, unlock or
   XP value, and sends Claude a revision: a numbered list of WAS / NOW changes plus notes, copied to the clipboard and saved
   as a file, to paste into the chat.
   Progress: every edit stays on this device (uk_desk) until the game's text matches it, then it's ticked off as
   "in the game". Sent revisions are kept in a log (uk_desk_revs); desk-log.json in the repo (Claude updates it) says
   which revision went into which game version.
   ============================================================ */
var DESK=(function(){
  var KEY="uk_desk",RK="uk_desk_revs",tab="story",LOG=null;
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||"null")||{e:{},notes:{}};}catch(e){return{e:{},notes:{}};}}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  function revs(){try{return JSON.parse(localStorage.getItem(RK)||"[]")||[];}catch(e){return[];}}
  var D=load();D.e=D.e||{};D.notes=D.notes||{};

  /* ---- everything editable, read from the game: [{k, sec, grp, label, val, who, kind:"text"|"num"}] ---- */
  function fields(){var F=[];
    function add(sec,grp,k,label,val,o){F.push(Object.assign({sec:sec,grp:grp,k:k,label:label,val:val==null?"":String(val),kind:"text"},o||{}));}
    /* the storyline: every spoken line and title card, scene by scene */
    if(window.UKSTORY){var S=[["opening","1 · The subway and the event center",UKSTORY.opening()],["gigOffer","2 · The gig offer (every zone done)",UKSTORY.gigOffer()],
        ["gigDeclined","2b · Turning the gig down",UKSTORY.gigDeclined()],["lounge","3 · The lounge",UKSTORY.lounge()],
        ["cabinPlayed","4 · The cabin talk (after playing)",UKSTORY.cabinTrip(true)],["cabinSkipped","4b · The cabin talk (gig skipped)",UKSTORY.cabinTrip(false)]];
      S.forEach(function(sc){var n=0,part="";sc[2].forEach(function(st,i){
        if(st.scene)part=typeof st.scene==="string"?st.scene.replace(/^bg_/,"").replace(/_/g," "):(st.scene.name||st.scene.id||"map");
        if(st.say){n++;add("story",sc[1],"story:"+sc[0]+":"+i,"Line "+n+" · "+st.say+(part?" · "+part:""),st.text,{who:st.say});}
        if(st.title){add("story",sc[1],"story:"+sc[0]+":"+i+":t","Title card",st.title,{who:"title"});if(st.sub)add("story",sc[1],"story:"+sc[0]+":"+i+":s","Title card, small line",st.sub,{who:"title"});}});});}
    /* the event center: the partner's and hosts' lines, each zone's welcome, section intros, game how-tos */
    if(window.HUB&&HUB.LINES){var LN={lobby1:"Partner, first time in the lobby",lobby2:"Partner, then",tourDone:"Host, tour already done",follow1:"Host, starting the tour",followN:"Host, the next section",letsGo:"Partner, before a game",lastGo:"Partner, before the last game",backMore:"Host, back from a game ({left} = games left)",backWelcome:"Host, back with nothing left",byeLeft:"Host, zone done ({zone}, {left} = zones left)",byeAll:"Host, all zones done ({partner})",partnerAsk:"Partner, all done: the show",hostHi:"Lobby host, first talk",hostYou:"You, answering the host",hostPartner:"Partner, then",hostAgain:"Lobby host, talking again",hostDone:"Lobby host, all three beaten",reward:"The prize message (shirt + token)",prizeHi:"Prize counter, hello",prizeGot:"Prize counter, after you buy",prizeBroke:"Prize counter, not enough tokens"};
      for(var ci=1;ci<=30;ci++)LN["chat"+ci]="Arcade-goer chat "+ci+" (walking about; leave empty to drop it)";
      Object.keys(HUB.LINES).forEach(function(k){add("hub","Lines",'hub:line:'+k,LN[k]||k,HUB.LINES[k]);});
      (HUB.ZONES||[]).forEach(function(z){add("hub",z.l,"hub:hi:"+z.id,z.host+": welcome",z.hi);
        z.cards.forEach(function(c){if(HUB.INTRO&&HUB.INTRO[c.id]!==undefined)add("hub",z.l,"hub:intro:"+c.id,c.l+": the host's intro",HUB.INTRO[c.id]);
          c.games.forEach(function(g){var on=(HUB.RUNS[z.id]||[]).indexOf(g.m)>=0;add("hub",z.l,"hub:how:"+g.m,c.l+" · "+g.l+(on?" ★ on the tour":"")+": how to play",g.how);});});});}
    /* the rewards track: XP for each level, what it unlocks, the applause payouts, tour XP */
    if(window.UKPERF){var P=UKPERF;P.TRACK.forEach(function(r,i){var g="Level "+(i+1)+" · "+r[1];add("perf",g,"perf:xp:"+i,"XP to reach it",P.XPT[i],{kind:"num"});add("perf",g,"perf:lab:"+i,"Unlock",r[0]);add("perf",g,"perf:kind:"+i,"Kind",r[1]);});
      P.CLAP.forEach(function(c,i){add("perf","Applause-o-meter (XP per song)","perf:clap:"+i,c.n,c.xp,{kind:"num"});});
      add("perf","General XP","perf:tourxp","XP per new game on the tour (doubled on opening weekend)",150,{kind:"num"});}
    if(window.HUB&&HUB.PRIZES)HUB.PRIZES.forEach(function(q){add("inv","Prize counter (token prices)","inv:cost:"+q.id,q.id+" · costs (tokens)",q.cost,{kind:"num"});add("inv","Prize counter (token prices)","inv:lv:"+q.id,q.id+" · in stock at level",q.lv|0,{kind:"num"});});
    /* the bag: every item's name and description */
    if(window.UKINV){var CN={};UKINV.CATS.forEach(function(c){CN[c[0]]=c[1];});Object.keys(UKINV.ITEMS).forEach(function(id){var it=UKINV.ITEMS[id];add("inv",CN[it.cat]||it.cat,"inv:l:"+id,id+" · name",it.l);add("inv",CN[it.cat]||it.cat,"inv:d:"+id,id+" · description",it.desc);});}
    return F;}

  function cur(f){var e=D.e[f.k];return e&&!e.inGame&&e.v!==undefined?e.v:f.val;}
  /* an edit the game now matches: it's in, tick it off */
  /* ticked off when the game's text matches, or when desk-log.json says that revision was built (lines Claude moved or split
     won't match word for word) */
  function sweep(F){var done=0,built={};(LOG||[]).forEach(function(x){if(x.status==="built")built[x.rev]=1;});
    F.forEach(function(f){var e=D.e[f.k];if(e&&!e.inGame&&e.v===f.val&&e.was!==f.val){e.inGame=Date.now();done++;}});
    Object.keys(D.e).forEach(function(k){var e=D.e[k];if(e&&!e.inGame&&e.rev&&built[e.rev]){e.inGame=Date.now();done++;}});save(D);return done;}
  function pending(F){return F.filter(function(f){var e=D.e[f.k];return e&&!e.inGame&&e.v!==f.val;});}
  function cntTxt(P){var nw=P.filter(function(f){return !D.e[f.k].rev;}).length,sent=P.length-nw;return(nw?nw+" new change"+(nw===1?"":"s"):"No new changes")+(sent?" · "+sent+" sent, not in the game yet":"");}
  function notesOf(){return Object.keys(D.notes).filter(function(k){return String(D.notes[k]||"").trim();});}

  function revText(F,n){var P=pending(F),out=["UNHOLY KEYS · STORY & REWARDS DESK · REVISION "+n,"Game version "+(window.PAGE_VERSION||document.title.match(/\d+\.\d+\.\d+/)||"")+" · "+new Date().toLocaleString(),""];
    var bySec={story:"STORYLINE",hub:"EVENT CENTER",perf:"REWARDS TRACK",inv:"ITEMS"};
    ["story","hub","perf","inv"].forEach(function(sec){var L=P.filter(function(f){return f.sec===sec;});var nt=String(D.notes[sec]||"").trim();if(!L.length&&!nt)return;out.push("## "+bySec[sec]);
      L.forEach(function(f){out.push("• "+f.grp+" › "+f.label+"  ["+f.k+"]");out.push("  WAS: "+f.val);out.push("  NOW: "+D.e[f.k].v);});
      if(nt){out.push("  Notes: "+nt.replace(/\n/g,"\n  "));}out.push("");});
    var g=String(D.notes.general||"").trim();if(g){out.push("## GENERAL NOTES");out.push(g);out.push("");}
    out.push("("+P.length+" change"+(P.length===1?"":"s")+")");return out.join("\n");}

  function send(F){var P=pending(F);if(!P.length&&!notesOf().length){alert("Nothing to send yet: edit a line or write a note first.");return;}
    var R=revs(),n=(R.length?R[0].n:0)+1,txt=revText(F,n);R.unshift({n:n,t:Date.now(),count:P.length,text:txt,keys:P.map(function(f){return f.k;})});try{localStorage.setItem(RK,JSON.stringify(R.slice(0,50)));}catch(e){}
    P.forEach(function(f){D.e[f.k].rev=n;});save(D);
    var done=function(ok){var b=new Blob([txt],{type:"text/markdown"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="unholy-keys-desk-rev-"+n+".md";document.body.appendChild(a);a.click();a.remove();
      msg(ok?"Revision "+n+" copied. Paste it into the chat with Claude (a copy was saved as a file too).":"Revision "+n+" saved as a file: attach or paste it into the chat with Claude.");render();};
    try{navigator.clipboard.writeText(txt).then(function(){done(true);},function(){done(false);});}catch(e){done(false);}}

  var host=null;function msg(t){var m=host&&host.querySelector(".dk-msg");if(m){m.textContent=t;m.style.display="block";}}
  function fetchLog(){if(LOG)return;LOG=[];fetch("desk-log.json?t="+Date.now()).then(function(r){return r.ok?r.json():[];}).then(function(j){LOG=Array.isArray(j)?j:[];render();}).catch(function(){});}

  function render(el){if(el)host=el;if(!host)return;fetchLog();var F=fields(),swept=sweep(F),P=pending(F),R=revs();
    var TABS=[["story","Storyline"],["hub","Event center"],["perf","Rewards track"],["inv","Items"],["revs","Revisions"]];
    var h='<div class="dk"><div class="dk-top"><div><h2>Story &amp; rewards desk</h2><div class="dk-sub">Edit any line, level or unlock. Your changes stay on this device until they’re in the game.</div></div>'+
      '<div class="dk-send"><span class="dk-cnt">'+cntTxt(P)+'</span><button class="ok" data-a="send">&#128228; Send revision '+((R.length?R[0].n:0)+1)+' to Claude</button></div></div>'+
      '<div class="dk-msg"'+(swept?'':' style="display:none"')+'>'+(swept?swept+' of your changes are in the game now: ticked off.':'')+'</div>'+
      '<div class="dk-tabs">'+TABS.map(function(t){var c=t[0]==="revs"?R.length:P.filter(function(f){return f.sec===t[0];}).length;return'<button data-t="'+t[0]+'" class="'+(t[0]===tab?'on':'')+'">'+t[1]+(c?' <b>'+c+'</b>':'')+'</button>';}).join("")+'</div>';
    if(tab==="revs"){h+=revsHtml(R,F);}
    else{var L=F.filter(function(f){return f.sec===tab;}),groups=[];L.forEach(function(f){var g=groups.find(function(x){return x.n===f.grp;});if(!g)groups.push(g={n:f.grp,l:[]});g.l.push(f);});
      h+='<label class="dk-note">Notes for Claude on this part (new scenes, ideas, what to change)<textarea data-n="'+tab+'" rows="2" placeholder="e.g. add a scene where the Marshal challenges you to a race">'+esc(D.notes[tab]||"")+'</textarea></label>';
      if(!L.length)h+='<p class="dk-sub">Nothing to show here (the game files didn’t load).</p>';
      groups.forEach(function(g){h+='<section class="dk-g"><h3>'+esc(g.n)+'</h3>';g.l.forEach(function(f){var e=D.e[f.k],ch=e&&!e.inGame&&e.v!==f.val,ing=e&&e.inGame;
        h+='<div class="dk-f'+(ch?' ch':'')+'"><div class="dk-l">'+esc(f.label)+(ch?' <span class="dk-tag">'+(e.rev?'sent in rev '+e.rev:'edited')+'</span>':'')+(ing&&!ch?' <span class="dk-tag ok">&#10003; in the game</span>':'')+'</div>'+
          (f.kind==="num"?'<input type="number" data-k="'+esc(f.k)+'" value="'+esc(cur(f))+'">':'<textarea data-k="'+esc(f.k)+'" rows="1">'+esc(cur(f))+'</textarea>')+
          (ch?'<div class="dk-was">was: '+esc(f.val)+' <button class="dk-undo" data-u="'+esc(f.k)+'">undo</button></div>':'')+'</div>';});h+='</section>';});}
    h+='<label class="dk-note">General notes for Claude<textarea data-n="general" rows="3">'+esc(D.notes.general||"")+'</textarea></label></div>';
    host.innerHTML=h;host.querySelectorAll("textarea").forEach(fit);}

  function revsHtml(R,F){if(!R.length)return'<p class="dk-sub">No revisions sent yet. Edit some lines, then “Send revision 1 to Claude”.</p>';
    var byN={};(LOG||[]).forEach(function(x){byN[x.rev]=x;});
    return R.map(function(r){var lg=byN[r.n],inN=F.filter(function(f){var e=D.e[f.k];return e&&e.rev===r.n&&e.inGame;}).length,st=lg?(lg.status==="built"?"&#10003; Built into v"+esc(lg.version):esc(lg.status)):inN>=r.count&&r.count?"&#10003; All in the game":inN?inN+" of "+r.count+" in the game":"Sent, waiting";
      return'<section class="dk-g"><h3>Revision '+r.n+' <span class="dk-tag'+(lg&&lg.status==="built"||inN>=r.count&&r.count?' ok':'')+'">'+st+'</span></h3><div class="dk-sub">'+new Date(r.t).toLocaleString()+' · '+r.count+' change'+(r.count===1?'':'s')+(lg&&lg.note?' · '+esc(lg.note):'')+'</div>'+
        '<details><summary>What was sent</summary><pre>'+esc(r.text)+'</pre></details><button data-cp="'+r.n+'">Copy again</button></section>';}).join("");}

  function fit(t){t.style.height="auto";t.style.height=Math.min(300,t.scrollHeight+2)+"px";}
  document.addEventListener("input",function(e){if(!host||!host.contains(e.target))return;var t=e.target,k=t.getAttribute("data-k"),n=t.getAttribute("data-n");
    if(t.tagName==="TEXTAREA")fit(t);
    if(n){D.notes[n]=t.value;save(D);return;}
    if(k){var f=fields().find(function(x){return x.k===k;});if(!f)return;var v=t.value;if(v===f.val)delete D.e[k];else D.e[k]={v:v,was:f.val,t:Date.now()};save(D);
      var cnt=host.querySelector(".dk-cnt");if(cnt){cnt.textContent=cntTxt(pending(fields()));}t.closest(".dk-f").classList.toggle("ch",v!==f.val);}});
  document.addEventListener("click",function(e){if(!host||!host.contains(e.target))return;var b=e.target.closest("button");if(!b)return;
    if(b.dataset.t){tab=b.dataset.t;render();}
    else if(b.dataset.a==="send")send(fields());
    else if(b.dataset.u){delete D.e[b.dataset.u];save(D);render();}
    else if(b.dataset.cp){var r=revs().find(function(x){return String(x.n)===b.dataset.cp;});if(r)try{navigator.clipboard.writeText(r.text);msg("Revision "+r.n+" copied again.");}catch(x){}}});
  return{render:render,fields:fields,revText:function(){return revText(fields(),0);}};
})();
