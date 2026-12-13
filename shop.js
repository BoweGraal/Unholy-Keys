/* ============================================================
   THE INSTRUMENT SHOP (index.html?shop): a music store you walk around. Every instrument in the game stands on a display
   stand in its section's aisle (Brass, Strings, Keys, Guitars, Synths...), a dummy playing it. Walk up to one: hear it,
   and buy it for one golden note (perf.js: every performer level gives one). Owned ones you can pick to play.
   Arrows / WASD or drag on the screen to walk; E or Enter: hear it; B: buy; Esc or the door: back to the venue.
   Runs inside index.html, so the taste is the real instrument with the real sound engine.
   ============================================================ */
(function(){
  if(!/[?&]shop\b/.test(location.search))return;
  document.documentElement.classList.add("shopmode");
  var cv,g,W=0,H=0,q=3,TILE=16,secs=[],stands=[],me={x:0,y:0,f:0,walk:0},cam={x:0,y:0},keys={},joy={id:null,x:0,y:0},near=null,ui,touch=null,last=0,worldW=0,worldH=0,look=null,toastT=0,toastTxt="";
  var COLS=6,SW=58,SH=58,AISLE=34;   /* stands per row, a stand's cell (world px), the gap above each section for its sign */
  function css(){var st=document.createElement("style");st.textContent=
    "html.shopmode body>*:not(#shopUI){visibility:hidden!important}"+
    "#shopUI{position:fixed;inset:0;z-index:99999;background:#0b0814;visibility:visible!important;font-family:'Silkscreen',ui-monospace,monospace;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}"+
    "#shopUI canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}"+
    "#shopUI .sh-top{position:absolute;left:8px;right:8px;top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;pointer-events:none}"+
    "#shopUI .sh-top>*{pointer-events:auto}#shopUI .sh-t{font:900 16px 'Silkscreen',ui-monospace,monospace;color:#F5C518;text-shadow:2px 2px 0 #000}"+
    "#shopUI .sh-n{padding:5px 9px;background:#2a1f0a;border:2px solid #F5C518;font:700 13px 'Silkscreen',ui-monospace,monospace;color:#FFE83D}"+
    "#shopUI .sh-x{margin-left:auto;padding:6px 10px;background:#E8505B;color:#fff;border:3px solid #000;font:900 11px 'Silkscreen',ui-monospace,monospace;box-shadow:2px 2px 0 #000}"+
    "#shopUI .sh-p{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(520px,94vw);padding:10px 12px;background:rgba(20,15,38,.95);border:3px solid #F5C518;box-shadow:4px 4px 0 #000;display:none}#shopUI .sh-p.on{display:block}"+
    "#shopUI .sh-p b{display:block;font:900 15px 'Silkscreen',ui-monospace,monospace}#shopUI .sh-p small{display:block;font:700 10px 'Silkscreen',ui-monospace,monospace;color:#bdb3e6;margin:2px 0 8px}"+
    "#shopUI .sh-p .row{display:flex;gap:8px}#shopUI .sh-p button{flex:1;padding:10px 6px;font:900 12px 'Silkscreen',ui-monospace,monospace;border:3px solid #000;box-shadow:3px 3px 0 #000;color:#000;background:#3DF2FF}#shopUI .sh-p button.buy{background:#F5C518}#shopUI .sh-p button.own{background:#9cff4a}#shopUI .sh-p button:disabled{opacity:.45}"+
    "#shopUI .sh-joy{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;border:2px solid rgba(127,119,221,.5);background:radial-gradient(circle,rgba(30,26,48,.55) 0 30%,rgba(20,18,32,.82) 70%);touch-action:none;display:none;z-index:3}#shopUI.touch .sh-joy{display:block}#shopUI .sh-joy.held{border-color:#D354A0}"+
    "#shopUI .sh-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#D354A0 72%);box-shadow:0 0 14px rgba(211,84,160,.7);pointer-events:none}#shopUI.touch .sh-h{display:none}#shopUI.touch .sh-p{bottom:156px}"+
    "#shopUI .sh-h{position:absolute;left:8px;bottom:8px;font:700 9px 'Silkscreen',ui-monospace,monospace;color:#7d74a8;pointer-events:none}"+
    "#shopUI .sh-toast{position:absolute;left:50%;top:56px;transform:translateX(-50%);padding:6px 12px;background:#000;border:2px solid #F5C518;font:700 12px 'Silkscreen',ui-monospace,monospace;color:#FFE83D;display:none}#shopUI .sh-toast.on{display:block}"+
    "@media (max-width:700px){#shopUI .sh-h{display:none}}";document.head.appendChild(st);}
  /* the shop's sections and what stands in each: one stand per instrument (its base), which buys all its variations */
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
        stands.push({id:rep.id,rl:rep.l,l:title(it.base),n:it.vars.length,sec:sc,x:cx,y:cy,kind:kind});});
      sc.h=rows*SH;y+=sc.h+AISLE;});worldH=y;me.x=worldW/2;me.y=worldH-8;me.f=2;}
  function resize(){W=cv.width=Math.floor(innerWidth);H=cv.height=Math.floor(innerHeight);q=Math.max(2,Math.min(4,Math.floor(Math.min(W/(worldW+8),H/150))));if(W<700)q=2;g.imageSmoothingEnabled=false;}
  function owned(id,l){return window.UKPERF?UKPERF.owned(id,l)||UKPERF.state().free:true;}
  function toast(t){toastTxt=t;toastT=performance.now()+2200;var e=ui.querySelector(".sh-toast");e.textContent=t;e.classList.add("on");}
  var A=function(){return window.ukShopAPI;};
  /* plays a short phrase on it, then switches back to your own instrument (a sampled one may take a moment to load) */
  function hear(s){if(!s||!A())return;A().init();if(!A().find(s.id))return;var was=hear.was||A().eng();hear.was=was;A().sel(s.id,1);s.playT=performance.now();toast("♫ "+s.l);
    clearTimeout(hear.t);var n=(hear.n=(hear.n|0)+1);function back(ok){if(n!==hear.n)return;if(ok===false)toast("Couldn't load "+s.l+": check your connection");if(hear.was){A().sel(hear.was,1);hear.was=null;}}
    A().demo(back);hear.t=setTimeout(function(){A().stop();back();},12000);}
  function buy(s){if(!s||!window.UKPERF)return;var r=UKPERF.buy(s.id,s.rl);if(r.ok){toast("♪ "+s.l+" is yours!");s.got=performance.now();hear(s);}else if(r.why==="notes")toast("No golden notes left: perform to level up");panel(true);}
  function use(s){if(!s||!A())return;clearTimeout(hear.t);hear.was=null;A().sel(s.id);A().save();toast("🎸 Now playing: "+s.l);}
  function panel(force){var p=ui.querySelector(".sh-p");if(!near){p.classList.remove("on");panel.id="";return;}var key=near.id+"|"+owned(near.id,near.rl)+"|"+(window.UKPERF?UKPERF.notes():0);if(!force&&panel.id===key&&p.classList.contains("on"))return;panel.id=key;
    var o=owned(near.id,near.rl),n=window.UKPERF?UKPERF.notes():0,cur=!!A()&&(hear.was||A().eng())===near.id;
    p.innerHTML="<b>"+near.l+"</b><small>"+near.sec.l+" \u00B7 "+near.n+(near.n===1?" sound":" sounds")+(o?" \u00B7 yours":" \u00B7 1 golden note buys them all")+"</small><div class='row'><button class='hear'>♫ Hear it</button>"+(o?"<button class='own'"+(cur?" disabled":"")+">"+(cur?"✓ Playing it":"Play it")+"</button>":"<button class='buy'"+(n<1?" disabled":"")+">Buy · 1 ♪</button>")+"</div>";
    p.classList.add("on");p.querySelector(".hear").onclick=function(){hear(near);};var bb=p.querySelector(".buy");if(bb)bb.onclick=function(){buy(near);};var ob=p.querySelector(".own");if(ob)ob.onclick=function(){use(near);panel(true);};}
  function hud(){ui.querySelector(".sh-n").textContent="♪ "+(window.UKPERF?(UKPERF.state().free?"all open":UKPERF.notes()+" golden note"+(UKPERF.notes()===1?"":"s")):"0");}
  function step(dt){var ix=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),iy=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
    if(touch&&touch.on){var dx=touch.x-touch.x0,dy=touch.y-touch.y0,d=Math.hypot(dx,dy);if(d>12){ix=dx/d;iy=dy/d;}}
    if(joy.id!==null&&Math.hypot(joy.x,joy.y)>0.15){ix=joy.x;iy=joy.y;}
    var m=Math.hypot(ix,iy);if(m>0){ix/=m;iy/=m;var sp=70*dt;me.x=Math.max(8,Math.min(worldW-8,me.x+ix*sp));me.y=Math.max(AISLE-10,Math.min(worldH-4,me.y+iy*sp));me.walk+=dt*8;
      me.f=Math.abs(ix)>Math.abs(iy)?(ix>0?1:3):(iy>0?0:2);}else me.walk=0;
    var best=null,bd=1e9;stands.forEach(function(s){var d=Math.hypot(s.x-me.x,(s.y+6-me.y)*1.3);if(d<bd){bd=d;best=s;}});var nn=bd<22?best:null;if(nn!==near){near=nn;panel(true);}else panel(false);
    cam.x=Math.max(0,Math.min(Math.max(0,worldW-W/q),me.x-W/q/2));cam.y=Math.max(0,Math.min(Math.max(0,worldH-H/q+20),me.y-H/q*0.55));if(worldW<W/q)cam.x=-(W/q-worldW)/2;}
  function draw(now){g.fillStyle="#120d1e";g.fillRect(0,0,W,H);g.save();g.scale(q,q);g.translate(-Math.round(cam.x),-Math.round(cam.y));
    /* the floor: wood boards, a carpet down each aisle in the section's colour */
    for(var yy=0;yy<worldH;yy+=8)for(var xx=0;xx<worldW;xx+=24){g.fillStyle=((xx/24+yy/8)|0)%2?"#3a2a1c":"#35261a";g.fillRect(xx+((yy/8)%2?12:0),yy,24,8);}
    secs.forEach(function(sc){g.fillStyle=sc.c;g.globalAlpha=0.16;g.fillRect(4,sc.y-6,worldW-8,sc.h+12);g.globalAlpha=1;
      /* the section sign */
      g.fillStyle="#000";g.fillRect(worldW/2-62,sc.y-AISLE+6,124,16);g.fillStyle=sc.c;g.fillRect(worldW/2-61,sc.y-AISLE+7,122,14);g.fillStyle="#140f26";g.fillRect(worldW/2-59,sc.y-AISLE+9,118,10);
      try{ART.pixText(g,sc.l.toUpperCase(),worldW/2,sc.y-AISLE+11,1,"#fff","center","#000");}catch(e){}});
    /* the stands, back to front */
    var list=stands.concat([{me:1,y:me.y}]).sort(function(a,b){return a.y-b.y;});
    list.forEach(function(s){if(s.me){var sw=me.walk?Math.sin(me.walk)*0.6:0;try{ART.drawChar(g,me.x,me.y-12,1,look,{dir:me.f,armL:0.15+sw*0.7,armR:-0.15+sw*0.7,legL:sw*0.35,legR:-sw*0.35,bob:Math.abs(sw)*1.2});}catch(e){}return;}
      if(s.y<cam.y-60||s.y>cam.y+H/q+60)return;var o=owned(s.id,s.rl),isN=near===s;
      g.fillStyle="#000";g.fillRect(s.x-13,s.y-2,26,7);g.fillStyle=isN?"#F5C518":o?"#4a8a3a":"#5a4a7a";g.fillRect(s.x-12,s.y-1,24,5);g.fillStyle="rgba(255,255,255,.15)";g.fillRect(s.x-12,s.y-1,24,1);
      var playing=s.playT&&now-s.playT<3500;try{ART.INST.draw(g,s.x,s.y-12,1,o?look:DUMMY,s.kind,{midi:60+((now/250)|0)%5*2,on:playing&&((now/250)|0)%2===0,t0:s.playT||0,off:0,now:now,n:playing?((now/250)|0):0});}catch(e){}
      var nm=SHORT[s.l.toLowerCase()]||s.l;nm=nm.length>11?nm.slice(0,10)+".":nm;try{ART.pixText(g,nm,s.x,s.y+6,1,isN?"#FFE83D":"#d8d0f0","center","#000");}catch(e){}
      if(!o){g.fillStyle="#000";g.fillRect(s.x+7,s.y-30,9,8);g.fillStyle="#F5C518";g.fillRect(s.x+8,s.y-29,7,6);try{ART.pixText(g,"1",s.x+11,s.y-28,1,"#000","center",null);}catch(e){}}
      if(s.got&&now-s.got<1500){var k=(now-s.got)/1500;g.globalAlpha=1-k;g.fillStyle="#FFE83D";for(var i=0;i<8;i++){var a=i/8*Math.PI*2;g.fillRect(s.x+Math.cos(a)*(4+k*18),s.y-14+Math.sin(a)*(4+k*14),2,2);}g.globalAlpha=1;}});
    /* the door back to the venue, at the bottom */
    g.fillStyle="#000";g.fillRect(worldW/2-14,worldH-6,28,6);g.fillStyle="#7F77DD";g.fillRect(worldW/2-12,worldH-5,24,5);
    g.restore();if(toastT&&now>toastT){toastT=0;ui.querySelector(".sh-toast").classList.remove("on");}}
  var DUMMY=null;
  function loop(now){var dt=Math.min(0.05,(now-(last||now))/1000);last=now;step(dt);draw(now);requestAnimationFrame(loop);}
  function start(){css();ui=document.createElement("div");ui.id="shopUI";ui.innerHTML='<canvas></canvas><div class="sh-top"><span class="sh-t">🎸 INSTRUMENT SHOP</span><span class="sh-n"></span><button class="sh-x">← Back to the venue</button></div><div class="sh-toast"></div><div class="sh-p"></div><div class="sh-h">Walk: arrows / WASD or drag · E: hear it · B: buy · Esc: leave</div><div class="sh-joy"><i></i></div>';
    document.body.appendChild(ui);cv=ui.querySelector("canvas");g=cv.getContext("2d");
    try{look=ART.looks.unpack(localStorage.getItem("uk_look"));}catch(e){}if(!look)try{look=ART.looks.random();}catch(e){}
    try{DUMMY=ART.looks.fromColor("#8a8aa0",1);}catch(e){DUMMY=look;}
    build();resize();addEventListener("resize",resize);hud();window.addEventListener("ukperf",function(){hud();panel(true);});
    ui.querySelector(".sh-x").onclick=function(){location.href="venue.html";};
    /* the venue's stick, bottom left, on phones and tablets */
    if((window.matchMedia&&matchMedia("(pointer:coarse)").matches)||navigator.maxTouchPoints>0||"ontouchstart" in window)ui.classList.add("touch");
    var je=ui.querySelector(".sh-joy");function joyAt(e){var r=je.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,R=r.width/2-10,d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}joy.x=dx/R;joy.y=dy/R;je.firstChild.style.transform="translate("+dx+"px,"+dy+"px)";}
    je.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();if(A())A().init();joy.id=e.pointerId;try{je.setPointerCapture(e.pointerId);}catch(x){}je.classList.add("held");joyAt(e);});
    je.addEventListener("pointermove",function(e){if(e.pointerId===joy.id)joyAt(e);});
    function joyEnd(e){if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;je.classList.remove("held");je.firstChild.style.transform="";}
    je.addEventListener("pointerup",joyEnd);je.addEventListener("pointercancel",joyEnd);
    addEventListener("keydown",function(e){if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;keys[e.code]=1;if(e.code==="Escape")location.href="venue.html";if(!e.repeat&&(e.code==="KeyE"||e.code==="Enter"))hear(near);if(!e.repeat&&e.code==="KeyB"&&near&&!owned(near.id,near.rl))buy(near);e.stopImmediatePropagation();e.preventDefault();},true);
    addEventListener("keyup",function(e){keys[e.code]=0;e.stopImmediatePropagation();},true);
    cv.addEventListener("pointerdown",function(e){if(A())A().init();touch={on:1,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(x){}});
    cv.addEventListener("pointermove",function(e){if(touch&&touch.id===e.pointerId){touch.x=e.clientX;touch.y=e.clientY;}});
    ["pointerup","pointercancel"].forEach(function(t){cv.addEventListener(t,function(){touch=null;});});
    window.ukShop=function(){return{near:near?near.id:null,me:{x:Math.round(me.x),y:Math.round(me.y)},stands:stands.length,secs:secs.length,notes:window.UKPERF?UKPERF.notes():0};};
    window.ukShopGo=function(id){var s=stands.filter(function(z){return z.id===id;})[0];if(s){me.x=s.x;me.y=s.y+10;}return !!s;};   /* tests */
    requestAnimationFrame(loop);}
  if(document.readyState==="complete")setTimeout(start,300);else addEventListener("load",function(){setTimeout(start,300);});
})();
