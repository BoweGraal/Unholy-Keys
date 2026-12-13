/* ============================================================
   THE INSTRUMENT SHOP (index.html?shop), built on world.js like every walkable place: a music store you walk round.
   Each instrument stands on a display in its section (Brass, Strings, Keys...), a dummy playing it. Walk up to one and
   Look: hear it, play it yourself right there on the real phone instrument, buy it for one golden note (every
   performer level gives one; one note buys every version of it), or make it the one you play.
   ============================================================ */
(function(){
  if(!/[?&]shop\b/.test(location.search))return;
  document.documentElement.classList.add("shopmode");
  var st=document.createElement("style");st.textContent="html.shopmode body>*:not(#uw):not(#mobileMode){visibility:hidden!important}html.shopmode #uw{visibility:visible!important}html.shopmode #mobileMode{z-index:9500!important}";document.head.appendChild(st);
  var TILE=16,secs=[],stands=[],worldW=0,worldH=0,look=null,DUMMY=null,W=null;
  var COLS=6,SW=58,SH=58,AISLE=34;
  var SECS=[["Woodwinds","#4CC38A",["flute","recorder","ocarina","clarinet","oboe","bassoon","sax","harmonica","accordion","bagpipe"]],["Brass","#F5C518",["trumpet","trombone","french horn","tuba","brass section"]],
    ["Strings","#E8505B",["violin","viola","cello","contrabass","harp","string ensemble"]],["Keys","#7F77DD",["piano","electric piano","organ","harmonium","harpsichord","clavinet","celesta","casio"]],
    ["Guitars & Bass","#FF8A3D",["acoustic guitar","electric guitar","bass","dulcimer"]],["Mallets & Bells","#3DF2FF",["glockenspiel","vibraphone","marimba","xylophone","music box","bells","kalimba","steel drums"]],
    ["Synths","#FF4FD8",["synth lead","synth pad","chiptune","orchestra hit"]],["Voices & Percussion","#9cff4a",["choir","timpani","percussion"]]];
  var SHORT={"string ensemble":"Strings","electric guitar":"Elec Gtr","acoustic guitar":"Acou Gtr","electric piano":"E-Piano","brass section":"Brass Sec","orchestra hit":"Orch Hit","steel drums":"Steel Drum","glockenspiel":"Glock","harpsichord":"Harpsichd","vibraphone":"Vibes"};
  function title(b){return b.replace(/(^| )\w/g,function(c){return c.toUpperCase();});}
  function build(){var by={};(window.ukShopAPI?ukShopAPI.cats():[]).forEach(function(c){(c.items||[]).forEach(function(it){if(!it||!it.id)return;var b=UKPERF.baseOf(it.id,it.l);(by[b]=by[b]||[]).push(it);});});
    var placed={},L=SECS.map(function(sc){return{l:sc[0],c:sc[1],items:sc[2].filter(function(b){return by[b];}).map(function(b){placed[b]=1;return{base:b,vars:by[b]};})};});
    var rest=Object.keys(by).filter(function(b){return !placed[b];});if(rest.length)L.push({l:"More",c:"#bdb3e6",items:rest.map(function(b){return{base:b,vars:by[b]};})});
    secs=L.filter(function(sc){return sc.items.length;});stands=[];var y=AISLE;worldW=COLS*SW+TILE*2;
    secs.forEach(function(sc){sc.y=y;var rows=Math.ceil(sc.items.length/COLS);sc.items.forEach(function(it,i){var cx=TILE+(i%COLS)*SW+SW/2,cy=y+Math.floor(i/COLS)*SH+SH-10;
        var rep=it.vars.filter(function(v){return !/^(gm|mk|fb|vc|mel|cham|chip8)-/.test(v.id);})[0]||it.vars[0],kind="keys";try{kind=ART.INST.kindOf(rep.id,rep.l)||"keys";}catch(e){}
        stands.push({id:rep.id,rl:rep.l,l:title(it.base),n:it.vars.length,sec:sc,x:cx,y:cy,kind:kind,r:22,dy:12,py:40,label:"Look"});});
      sc.h=rows*SH;y+=sc.h+AISLE;});worldH=y+30;}
  function owned(id,l){return window.UKPERF?UKPERF.owned(id,l)||UKPERF.state().free:true;}
  var A=function(){return window.ukShopAPI;};
  function notesTxt(){return "♪ "+(window.UKPERF?(UKPERF.state().free?"all open":UKPERF.notes()+" golden note"+(UKPERF.notes()===1?"":"s")):"0");}
  function mine(){return A()?A().eng():"";}
  /* hear: a short phrase on it, then back to your own instrument (a sampled one may take a moment to load) */
  function hear(s){if(!s||!A())return;A().init();if(!A().find(s.id))return;var was=hear.was||A().eng();hear.was=was;A().sel(s.id,1);s.playT=performance.now();W.toast("♫ "+s.l);
    clearTimeout(hear.t);var n=(hear.n=(hear.n|0)+1);function back(ok){if(n!==hear.n)return;if(ok===false)W.toast("Couldn't load "+s.l+": check your connection");if(hear.was){A().sel(hear.was,1);hear.was=null;}}
    A().demo(back);hear.t=setTimeout(function(){A().stop();back();},12000);}
  /* play it yourself: the real phone instrument opens over the shop with this one loaded; closing it brings you back */
  function tryPlay(s){if(!A())return;clearTimeout(hear.t);var was=hear.was||mine();hear.was=null;A().sel(s.id,1);W.closePanel();W.lock(true);A().play();
    var iv=setInterval(function(){if(A().playing())return;clearInterval(iv);W.lock(false);if(!s.keep)A().sel(was,1);s.keep=false;open(s);},300);tryPlay.s=s;}
  function buy(s){if(!s||!window.UKPERF)return;var r=UKPERF.buy(s.id,s.rl);if(r.ok){W.toast("♪ "+s.l+" is yours! Every version of it.");s.got=performance.now();hear(s);}else if(r.why==="notes")W.toast("No golden notes left: perform to level up");W.chip();open(s);}
  function use(s){if(!s||!A())return;clearTimeout(hear.t);hear.was=null;A().sel(s.id);A().save();W.toast("🎸 "+s.l+" is now your instrument");open(s);}
  function open(s){var o=owned(s.id,s.rl),n=window.UKPERF?UKPERF.notes():0,cur=mine()===s.id;
    var h='<h2 style="color:'+s.sec.c+'">'+s.l+'</h2><p class="sub">'+s.sec.l+' · '+s.n+(s.n===1?" sound":" sounds")+(o?" · yours":" · 1 golden note buys every version")+'</p>'+
      '<button data-a="hear">♫ Hear it</button><button data-a="try" style="background:#FF8AD8">🎹 Play it here</button>'+
      (o?(cur?'<button disabled style="background:#4CC38A">✓ Your instrument</button>':'<button data-a="use" style="background:#B6FF3D">Make it my instrument</button>'):'<button data-a="buy" style="background:#F5C518"'+(n<1?" disabled":"")+'>Buy · 1 ♪</button>')+
      '<p class="sub" style="margin-top:10px">'+(o?"Your instrument is the one you play in jam sessions and on stage.":n<1?"You need a golden note: you get one every performer level.":"Try it first: Play it here lets you play it yourself.")+'</p>';
    W.panel(h,{onClick:function(a){if(a==="hear")hear(s);else if(a==="try")tryPlay(s);else if(a==="buy")buy(s);else if(a==="use")use(s);}});}
  function start(){
    try{look=ART.looks.unpack(localStorage.getItem("uk_look"));}catch(e){}if(!look)try{look=ART.looks.random();}catch(e){}
    try{DUMMY=ART.looks.fromColor("#8a8aa0",1);}catch(e){DUMMY=look;}
    build();
    W=WORLD.create({title:"🎸 Instrument shop",actIdle:"Look",chip:notesTxt,back:{label:"Venue",go:function(){location.href="venue.html";}},w:worldW,h:worldH,bg:"#120d1e",view:230,
      start:{x:worldW/2,y:worldH-24,dir:2},look:look,spots:stands,
      solid:function(x,y){if(y<AISLE-6)return true;for(var i=0;i<stands.length;i++){var s=stands[i];if(Math.abs(x-s.x)<12&&y>s.y-4&&y<s.y+6)return true;}return false;},
      onTouch:function(){if(A())A().init();},onAct:function(s){open(s);},
      floor:function(g,now,api){var R=api.R;
        for(var yy=0;yy<worldH;yy+=8)for(var xx=0;xx<worldW;xx+=24)R(xx+((yy/8)%2?12:0),yy,24,8,((xx/24+yy/8)|0)%2?"#3a2a1c":"#35261a");
        secs.forEach(function(sc){g.globalAlpha=0.16;R(4,sc.y-6,worldW-8,sc.h+12,sc.c);g.globalAlpha=1;
          R(worldW/2-62,sc.y-AISLE+6,124,16,"#000");R(worldW/2-61,sc.y-AISLE+7,122,14,sc.c);R(worldW/2-59,sc.y-AISLE+9,118,10,"#140f26");try{ART.pixText(g,sc.l.toUpperCase(),worldW/2,sc.y-AISLE+11,1,"#fff","center","#000");}catch(e){}});
        R(worldW/2-14,worldH-6,28,6,"#000");R(worldW/2-12,worldH-5,24,5,"#7F77DD");},
      things:function(now,api){var R=api.R,nr=api.near();return stands.map(function(s){return{y:s.y,draw:function(g){var o=owned(s.id,s.rl),isN=nr===s;
        R(s.x-13,s.y-2,26,7,"#000");R(s.x-12,s.y-1,24,5,isN?"#F5C518":o?"#4a8a3a":"#5a4a7a");
        var playing=s.playT&&now-s.playT<3500;try{ART.INST.draw(g,s.x,s.y-12,1,o?look:DUMMY,s.kind,{midi:60+((now/250)|0)%5*2,on:playing&&((now/250)|0)%2===0,t0:s.playT||0,off:0,now:now,n:playing?((now/250)|0):0});}catch(e){}
        var nm=SHORT[s.l.toLowerCase()]||s.l;nm=nm.length>11?nm.slice(0,10)+".":nm;try{ART.pixText(g,nm,s.x,s.y+6,1,isN?"#FFE83D":"#d8d0f0","center","#000");}catch(e){}
        if(!o){R(s.x+7,s.y-30,9,8,"#000");R(s.x+8,s.y-29,7,6,"#F5C518");try{ART.pixText(g,"1",s.x+11,s.y-28,1,"#000","center",null);}catch(e){}}
        if(s.got&&now-s.got<1500){var k=(now-s.got)/1500;g.globalAlpha=1-k;for(var i=0;i<8;i++){var a=i/8*Math.PI*2;R(s.x+Math.cos(a)*(4+k*18),s.y-14+Math.sin(a)*(4+k*14),2,2,"#FFE83D");}g.globalAlpha=1;}}};});}});
    window.addEventListener("ukperf",function(){W.chip();});
    window.ukShop=function(){var n=W.near();return{near:n?n.id:null,me:{x:Math.round(W.me.x),y:Math.round(W.me.y)},stands:stands.length,secs:secs.length,notes:window.UKPERF?UKPERF.notes():0};};
    window.ukShopGo=function(id){var s=stands.filter(function(z){return z.id===id;})[0];if(s)W.go(s.x,s.y+12);return !!s;};   /* tests */
    window.ukShopW=W;}
  if(document.readyState==="complete")setTimeout(start,300);else addEventListener("load",function(){setTimeout(start,300);});
})();
