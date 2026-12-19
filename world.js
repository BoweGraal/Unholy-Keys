/* ============================================================
   WORLD: the one foundation for every walkable place outside the mini games (the event center, the instrument shop,
   and later the city, the towns, the cabin). Every place made with it looks and handles the same:
   - the screen: the canvas is the screen's own pixels, the world drawn in whole-pixel blocks, about `view` world
     pixels across the short side, the camera following you and centring small maps
   - moving: arrows / WASD, a controller's left stick or D-pad, the venue's stick on touch screens, or tap / click
     where to go (tap something to walk up to it and use it)
   - using things: walk up to a spot and a prompt shows over it; E / Enter / Space, the controller's A, the big
     button bottom right on a touch screen (its label is the spot's, "Talk", "Look"...), or tapping it
   - back: the Back button top right, Esc, or the controller's B (B / Esc close an open panel first)
   - the bag (inv.js, if the page loads it): the Bag button top right or I; o.bag:false hides it
   - the same top bar (title, an info chip, Back), speech box, toasts, panels and objective box everywhere
   - your character walks with the real walk cycle; your partner (optional) follows a few steps behind
   WORLD.create(o) -> the place's api. o:
     title, chip() -> text for the info chip, back:{label,go()}, w,h: world size, view: short-side world px (210),
     bg, floor(g,now): the ground and anything always behind people, solid(x,y): true where feet can't go,
     start:{x,y,dir}, look: your look, partner:{look,name} (optional),
     things(now) -> [{y, draw(g,now)}]: sprites sorted in with the people by y,
     npcs: [{x,y,look,dir,mark,spd}] people about (mark: a "!" over them; spd: walk speed, 0.9 = yours), spots: [{x,y,r,label,npc,...}] (npc: the spot moves with them),
     onAct(spot), onNear(spot|null), over(g,now): drawn on top in world space
   ============================================================ */
var WORLD=(function(){
  var CSS="html.uw-on,html.uw-on body{overflow:hidden!important;overscroll-behavior:none;touch-action:none}#uw{position:fixed;inset:0;z-index:8000;background:#0b0814;font-family:Silkscreen,ui-monospace,monospace;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}"+
    "#uw canvas{position:absolute;inset:0;width:100%;height:100%}"+
    "#uw .uw-top{position:absolute;left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));display:flex;align-items:center;gap:8px;pointer-events:none;z-index:3}"+
    "#uw .uw-top>*{pointer-events:auto}#uw .uw-t{font:900 15px Silkscreen,ui-monospace,monospace;color:#F5C518;text-shadow:2px 2px 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
    "#uw .uw-chip{padding:4px 8px;background:#2a1f0a;border:2px solid #F5C518;font:700 12px Silkscreen,ui-monospace,monospace;color:#FFE83D;white-space:nowrap}#uw .uw-chip:empty{display:none}"+
    "#uw .uw-bag{margin-left:auto;padding:7px 10px;background:#2a2244;color:#F5C518;border:3px solid #000;font:900 11px Silkscreen,ui-monospace,monospace;box-shadow:2px 2px 0 #000;cursor:pointer;white-space:nowrap}#uw .uw-bag+.uw-back{margin-left:0}#uw .uw-back{margin-left:auto;padding:7px 11px;background:#E8505B;color:#fff;border:3px solid #000;font:900 11px Silkscreen,ui-monospace,monospace;box-shadow:2px 2px 0 #000;cursor:pointer;white-space:nowrap}"+
    "#uw .uw-hud{position:absolute;left:max(6px,calc(env(safe-area-inset-left) - 10px));top:calc(max(8px,env(safe-area-inset-top)) + 36px);z-index:2;font:10px Silkscreen,monospace;line-height:1.25;background:rgba(11,8,20,.72);border:1px solid #2a2244;padding:3px 6px 4px;pointer-events:none;max-width:min(52vw,420px)}#uw .uw-hud:empty{display:none}#uw .uw-hud b{color:#F5C518}#uw .uw-hud .ok{color:#4CC38A}"+
    "#uw .uw-say{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:4;font:13px Tiny5,monospace;color:#fff;background:#17122a;border:3px solid #FF3DA8;padding:8px 12px;width:max-content;max-width:min(560px,90vw);display:none}#uw .uw-say b{font:11px Silkscreen,monospace;display:block}"+
    "#uw .uw-toast{position:absolute;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 44px);transform:translateX(-50%);z-index:5;padding:6px 12px;background:#000;border:2px solid #F5C518;font:700 12px Silkscreen,monospace;color:#FFE83D;display:none;white-space:nowrap}"+
    "#uw .uw-joy{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;border:2px solid rgba(127,119,221,.5);background:radial-gradient(circle,rgba(30,26,48,.55) 0 30%,rgba(20,18,32,.82) 70%);touch-action:none;display:none;z-index:3}"+
    "#uw .uw-joy.held{border-color:#D354A0}#uw .uw-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#D354A0 72%);box-shadow:0 0 14px rgba(211,84,160,.7);pointer-events:none}"+
    "#uw .uw-act{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(34px,env(safe-area-inset-bottom));z-index:3;font:700 15px/1 Silkscreen,monospace;color:#fff;background:rgba(20,18,32,.78);border:2px solid rgba(127,119,221,.45);border-radius:12px;padding:18px 16px;min-width:116px;touch-action:none;opacity:.4;display:none}"+
    "#uw .uw-act.on{opacity:1;border-color:#F5C518;color:#F5C518;box-shadow:0 0 12px rgba(245,197,24,.45)}"+
    "#uw.touch .uw-joy,#uw.touch .uw-act{display:block}#uw.touch .uw-say{bottom:168px}#uw.touch .uw-help{display:none}"+
    "#uw .uw-help{position:absolute;left:8px;bottom:6px;font:700 9px Silkscreen,monospace;color:#7d74a8;pointer-events:none;z-index:2}"+
    "#uw .uw-pan{position:absolute;inset:0;z-index:6;background:rgba(6,4,12,.84);display:none;overflow:auto;font:13px Tiny5,monospace;color:#e8e4ff;touch-action:pan-y}#uw .uw-pan.on{display:block}"+
    "#uw .uw-pan .in{max-width:640px;margin:max(56px,env(safe-area-inset-top)) auto 24px;padding:14px;background:#17122a;border:3px solid #F5C518;box-shadow:4px 4px 0 #000;width:calc(100% - 24px);box-sizing:border-box}"+
    "#uw .uw-pan h2{font:16px Silkscreen,monospace;margin:0 0 6px}#uw .uw-pan .sub{color:#bdb3e6;font:11px Silkscreen,monospace;margin:0 0 10px}"+
    "#uw .uw-pan button,#uw .uw-pan a.btn{display:inline-block;font:900 12px Silkscreen,monospace;padding:11px 12px;border:3px solid #000;box-shadow:3px 3px 0 #000;cursor:pointer;text-decoration:none;color:#000;background:#3DF2FF;margin:4px 6px 4px 0}"+
    "#uw .uw-pan button:disabled{opacity:.45}#uw .uw-pan .x{float:right;background:#E8505B;color:#fff;margin:0}";
  function create(o){
    var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    var root=document.createElement("div");root.id="uw";
    root.innerHTML='<canvas></canvas><div class="uw-top"><span class="uw-t"></span><span class="uw-chip"></span><button class="uw-bag">&#127890; Bag</button><button class="uw-back"></button></div><div class="uw-hud"></div><div class="uw-toast"></div><div class="uw-say"></div>'+
      '<div class="uw-joy"><i></i></div><button class="uw-act"></button><div class="uw-help">Walk: arrows / WASD / stick / click · Use: E · Bag: I · Back: Esc</div><div class="uw-pan"></div>';
    document.body.appendChild(root);
    var Q=function(s){return root.querySelector(s);},cv=Q("canvas"),g=cv.getContext("2d"),pan=Q(".uw-pan"),actB=Q(".uw-act"),joyEl=Q(".uw-joy"),say=Q(".uw-say"),toastEl=Q(".uw-toast");
    Q(".uw-t").textContent=o.title||"";Q(".uw-back").innerHTML="&#9664; "+((o.back&&o.back.label)||"Back");if(o.back===null)Q(".uw-back").style.display="none";if(!window.UKINV||o.bag===false)Q(".uw-bag").style.display="none";Q(".uw-bag").onclick=function(e){e.preventDefault();bag();};
    if((window.matchMedia&&matchMedia("(pointer:coarse)").matches)||navigator.maxTouchPoints>0||"ontouchstart" in window)root.classList.add("touch");
    var VW=320,VH=180,PX=2,view=o.view||210,WW=o.w,WH=o.h;
    function fit(){var d=Math.min(3,window.devicePixelRatio||1),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);cv.width=w;cv.height=h;PX=Math.max(2,Math.round(Math.min(w,h)/view));VW=w/PX;VH=h/PX;}
    fit();addEventListener("resize",fit);
    /* a phone that got zoomed in or scrolled (a stray double tap, the page behind being long) would push the top bar with the way out off
       screen: the room always sits exactly on the part of the page you can see, and the page behind can't scroll (Brian, Dec 16) */
    document.documentElement.classList.add("uw-on");var VV=window.visualViewport;
    function vvFit(){try{if(window.scrollY||window.scrollX)scrollTo(0,0);if(!VV)return;var zoomed=VV.scale>1.01||VV.offsetTop>1||VV.offsetLeft>1;
      root.style.cssText=zoomed?"top:"+VV.offsetTop+"px;left:"+VV.offsetLeft+"px;width:"+VV.width+"px;height:"+VV.height+"px;right:auto;bottom:auto":"";}catch(e){}}
    vvFit();if(VV){VV.addEventListener("resize",vvFit);VV.addEventListener("scroll",vvFit);}addEventListener("scroll",vvFit);var vvT=setInterval(vvFit,1500);
    var s0=o.start||{x:WW/2,y:WH-20,dir:2};
    var auto=null,me={x:s0.x,y:s0.y,w:{},dir:s0.dir|0},pal=o.partner?{x:s0.x+16,y:s0.y+8,w:{},dir:s0.dir|0}:null,trail=[],keys={},tgt=null,near=null,locked=false,dead=false,raf=0,sayT=0,toastT=0,panCb=null,doorArm=false,panAt=0;
    function solid(x,y){if(x<4||y<4||x>WW-4||y>WH-2)return true;return o.solid?!!o.solid(x,y):false;}
    /* ---- ui helpers ---- */
    function line(who,text,ms,col){say.innerHTML="<b style='color:"+(col||"#FF3DA8")+"'>"+who+"</b>"+text;say.style.borderColor=col||"#FF3DA8";say.style.display="block";sayT=performance.now()+(ms||3600);}
    function toast(t,ms){toastEl.textContent=t;toastEl.style.display="block";toastT=performance.now()+(ms||2200);}
    function chip(){Q(".uw-chip").textContent=o.chip?o.chip():"";}
    function panel(html,opt){opt=opt||{};pan.innerHTML='<div class="in"><button class="x" data-uw="close">Close</button>'+html+'</div>';pan.classList.add("on");panCb=opt;keys={};tgt=null;panAt=performance.now();pan.style.pointerEvents="none";setTimeout(function(){pan.style.pointerEvents="";},380);}   /* the tap that opened it can't land on a button in it */
    function closePanel(){if(!pan.classList.contains("on"))return;pan.classList.remove("on");var cb=panCb;panCb=null;if(cb&&cb.onClose)cb.onClose();}
    pan.addEventListener("click",function(e){if(performance.now()-panAt<380){e.preventDefault();return;}var b=e.target.closest&&e.target.closest("[data-uw],[data-a]");if(!b)return;if(b.getAttribute("data-uw")==="close"){closePanel();return;}if(panCb&&panCb.onClick)panCb.onClick(b.getAttribute("data-a"),b,e);});
    function bagOpen(){return !!(window.UKINV&&UKINV.isOpen());}
    function bag(){if(!window.UKINV||o.bag===false)return;if(bagOpen()){UKINV.close();return;}keys={};tgt=null;UKINV.open();}
    function goBack(){if(bagOpen()){UKINV.close();return;}if(pan.classList.contains("on")){closePanel();return;}if(o.back&&o.back.go)o.back.go();}
    Q(".uw-back").onclick=function(e){e.preventDefault();goBack();};
    function act(){if(locked||bagOpen())return;if(couch&&!couch.me&&Math.hypot(me.x-couch.x,me.y-couch.y)<26&&!near){sitMe();return;}if(rc){toast(rc.kind==="heli"?"Landed: back in the bag":"Picked it up",1200);rc=null;return;}if(pan.classList.contains("on"))return;if(near&&o.onAct)o.onAct(near);}
    /* ---- input ---- */
    var KM={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
    function kd(e){if(dead)return;var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;e.stopImmediatePropagation();   /* the place has the keys: nothing underneath (the venue) acts on them */
      if(bagOpen()){if(e.code==="Escape"||e.code==="KeyI"){UKINV.close();e.preventDefault();}return;}
      if(e.code==="Escape"){goBack();e.preventDefault();return;}if(e.code==="KeyI"&&!e.repeat&&!pan.classList.contains("on")&&!locked){bag();e.preventDefault();return;}if(pan.classList.contains("on")||locked)return;
      if(KM[e.code]){keys[KM[e.code]]=1;tgt=null;e.preventDefault();}if(!e.repeat&&(e.code==="KeyE"||e.code==="Enter"||e.code==="Space")){act();e.preventDefault();}}
    function ku(e){if(dead)return;e.stopImmediatePropagation();if(KM[e.code])keys[KM[e.code]]=0;}
    addEventListener("keydown",kd,true);addEventListener("keyup",ku,true);
    var joy={id:null,x:0,y:0};
    function joyAt(e){var r=joyEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,R=r.width/2-10,d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}joy.x=dx/R;joy.y=dy/R;joyEl.firstChild.style.transform="translate("+dx+"px,"+dy+"px)";}
    joyEl.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();if(o.onTouch)o.onTouch();joy.id=e.pointerId;try{joyEl.setPointerCapture(e.pointerId);}catch(x){}joyEl.classList.add("held");tgt=null;joyAt(e);});
    joyEl.addEventListener("pointermove",function(e){if(e.pointerId===joy.id)joyAt(e);});
    function joyEnd(e){if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;joyEl.classList.remove("held");joyEl.firstChild.style.transform="";}
    joyEl.addEventListener("pointerup",joyEnd);joyEl.addEventListener("pointercancel",joyEnd);
    actB.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();if(o.onTouch)o.onTouch();act();});
    function toWorld(cx,cy){var r=cv.getBoundingClientRect(),c=cam();return{x:(cx-r.left)/r.width*VW+c.x-VW/2,y:(cy-r.top)/r.height*VH+c.y-VH/2};}
    var drag=false;
    cv.addEventListener("pointerdown",function(e){if(locked)return;if(o.onTouch)o.onTouch();var p=toWorld(e.clientX,e.clientY);drag=true;
      var sp=(o.spots||[]).filter(function(s){return Math.hypot(p.x-s.x,p.y-(s.y-10))<(s.tap||16);})[0];tgt=sp?{x:s2x(sp),y:sp.y+(sp.dy==null?14:sp.dy),use:sp}:{x:p.x,y:p.y};});
    function s2x(sp){return sp.x+(sp.dx||0);}
    cv.addEventListener("pointermove",function(e){if(drag&&tgt&&!tgt.use){var p=toWorld(e.clientX,e.clientY);tgt.x=p.x;tgt.y=p.y;}});
    addEventListener("pointerup",function(){drag=false;});
    var padA=false,padB=false;
    function pad(){var ps=navigator.getGamepads?navigator.getGamepads():[],p=null;for(var i=0;ps&&i<ps.length;i++)if(ps[i]&&ps[i].connected){p=ps[i];break;}if(!p)return{x:0,y:0};
      var bt=function(i){return !!(p.buttons[i]&&p.buttons[i].pressed);},a=bt(0),b=bt(1);if(a&&!padA){if(pan.classList.contains("on")){var f=pan.querySelector("button:not(.x):not(:disabled),a.btn");if(f)f.click();}else act();}if(b&&!padB)goBack();padA=a;padB=b;
      var x=p.axes[0]||0,y=p.axes[1]||0;if(bt(14))x=-1;if(bt(15))x=1;if(bt(12))y=-1;if(bt(13))y=1;return Math.hypot(x,y)<0.25?{x:0,y:0}:{x:x,y:y};}
    /* ---- the loop ---- */
    function cam(){function cl(v,vw,ww){return vw>=ww?ww/2:Math.max(vw/2,Math.min(ww-vw/2,v));}var fx=rc?rc.x:me.x,fy=rc?rc.y:me.y-10;return{x:cl(fx,VW,WW),y:cl(fy,VH,WH)};}
    function nearest(){var best=null,bd=1e9;(o.spots||[]).forEach(function(s){var d=Math.hypot(me.x-s2x(s),me.y-(s.y+(s.dy==null?14:s.dy)));if(d<(s.r||24)&&d<bd){bd=d;best=s;}});return best;}
    var last=performance.now();
    function frame(now){if(dead)return;raf=requestAnimationFrame(frame);var dt=Math.min(0.05,(now-last)/1000);last=now;
      var p=pad(),mx=(keys.r?1:0)-(keys.l?1:0)+p.x+joy.x,my=(keys.d?1:0)-(keys.u?1:0)+p.y+joy.y;if(mx||my)tgt=null;
      if(rc&&!locked&&!pan.classList.contains("on")&&!bagOpen()){driveRc(mx,my,dt,now);mx=my=0;tgt=null;}
      if(couch&&couch.me&&(Math.abs(mx)>0.2||Math.abs(my)>0.2||tgt)){couch.me=false;me.y=couch.y+8;}   /* walking off: you get up */   /* the remote has the controls: you stand still */
      if(auto){var adx=auto.x-me.x,ady=auto.y-me.y,ad=Math.hypot(adx,ady);if(ad<3||now-auto.t0>auto.ms){var ac=auto.cb;if(ad>=3){me.x=auto.x;me.y=auto.y;}auto=null;if(ac)setTimeout(ac,0);}else{mx=adx/ad;my=ady/ad;}}   /* a scripted walk (a cutscene): goes even while locked, and gets there even if something's in the way */
      (o.npcs||[]).forEach(function(n){if(n.tx==null)return;var ndx=n.tx-n.x,ndy=n.ty-n.y,nd=Math.hypot(ndx,ndy);if(nd<2){n.x=n.tx;n.y=n.ty;n.tx=null;n.moving=false;if(n.tcb){var c2=n.tcb;n.tcb=null;setTimeout(c2,0);}return;}var ns=Math.min(nd,(o.speed||78)*(n.spd||0.9)*dt);n.x+=ndx/nd*ns;n.y+=ndy/nd*ns;n.moving=true;n.w=n.w||{};});
      if(tgt&&!locked){var dx=tgt.x-me.x,dy=tgt.y-me.y,d=Math.hypot(dx,dy);if(d<3){var u=tgt.use;tgt=null;if(u&&o.onAct&&!pan.classList.contains("on"))o.onAct(u);}else{mx=dx/d;my=dy/d;}}
      if((locked&&!auto)||pan.classList.contains("on")||bagOpen())mx=my=0;
      var m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;}var sp=(o.speed||78)*dt*(auto?0.9:1),nx=me.x+mx*sp,ny=me.y+my*sp;
      if(auto){me.x=nx;me.y=ny;}else if(!solid(nx,ny+10)){me.x=nx;me.y=ny;}else if(!solid(nx,me.y+10))me.x=nx;else if(!solid(me.x,ny+10))me.y=ny;else if(tgt)tgt=null;
      if(m>0.1){trail.push({x:me.x,y:me.y});if(trail.length>300)trail.shift();}
      if(pal&&couch&&couch.me){pal.x=couch.x-16;pal.y=couch.y;pal.dir=0;}else if(pal){var bk=trail.length>14?trail[trail.length-14]:null;if(bk){var fx=bk.x-pal.x,fy=bk.y-pal.y,fd=Math.hypot(fx,fy);if(fd>1){var s2=Math.min(fd,Math.max(78,fd*4)*dt);pal.x+=fx/fd*s2;pal.y+=fy/fd*s2;}}}
      (o.spots||[]).forEach(function(sp){if(sp.npc){sp.x=sp.npc.x;sp.y=sp.npc.y;}});   /* a spot on someone walking about goes with them */
      var nn=nearest();if(nn!==near){near=nn;if(o.onNear)o.onNear(near);}
      /* doors: walking into one takes you through (only once you've stepped clear of the one you came in by) */
      var dr=(o.doors||[]).filter(function(d){return me.x>=d.x&&me.x<d.x+d.w&&me.y+10>=d.y&&me.y+10<d.y+d.h;})[0];if(!dr)doorArm=true;else if(doorArm&&!locked&&o.onDoor){doorArm=false;tgt=null;o.onDoor(dr);}
      actB.textContent=near?(near.label||"Use"):(o.actIdle||"Use");actB.classList.toggle("on",!!near&&!pan.classList.contains("on"));
      if(sayT&&now>sayT){say.style.display="none";sayT=0;}if(toastT&&now>toastT){toastEl.style.display="none";toastT=0;}
      draw(now);}
    function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function person(L,x,y,obj,dir,ph,extra){var hp=Math.max(hop(x,y,performance.now(),ph),extra||0);if(couch&&Math.abs(y-couch.y)<1&&Math.abs(x-couch.x)<20){hp+=5;obj=null;dir=0;}var stt={dir:dir|0};if(obj){var wk=ART.walkStep(obj.w,x,y,performance.now(),1);if(wk){var wp=ART.walkPose(wk);stt={dir:wk.face|0,legL:wp.legL,legR:wp.legR,legLenL:wp.legLenL,legLenR:wp.legLenR,armL:wp.armL,armR:wp.armR,lenL:wp.lenL,lenR:wp.lenR,bob:wp.bob};obj.dir=wk.face|0;}else stt={dir:obj.dir|0};}
      try{if(ART.footShadow)ART.footShadow(g,x,y,1,0);ART.drawChar(g,x,y-2-hp,1,L,stt);}catch(e){}}
    /* the VR headset (inv.js): you're a random Beat Battle hero for 10 seconds */
    var dis=null,poof=[];
    function heroKeys(){try{return Object.keys(UKHERO.CAST);}catch(e){return[];}}
    function burst(now){for(var i=0;i<14;i++){var a=i/14*Math.PI*2;poof.push({x:me.x,y:me.y-14,vx:Math.cos(a)*40,vy:Math.sin(a)*40-10,t0:now,c:i%2?"#B98CFF":"#3DF2FF"});}}
    function disguise(sec){var K=heroKeys();if(!K.length)return false;var k=K[Math.floor(Math.random()*K.length)];if(dis&&K.length>1)while(k===dis.k)k=K[Math.floor(Math.random()*K.length)];
      var now=performance.now();dis={k:k,L:{hero:k,team:"#3DF2FF"},end:now+(sec||10)*1000};burst(now);var nm=(UKHERO.CAST[k]&&UKHERO.CAST[k].name)||k;toast("🥽 You're "+nm+"! 10 seconds",2600);return nm;}
    /* the trampoline: thrown down under you, anyone standing on it bounces, gone after 20 seconds */
    var tramp=null;
    function throwTramp(sec){var now=performance.now();tramp={x:Math.round(me.x),y:Math.round(me.y+10),end:now+(sec||20)*1000,t0:now};
      /* anyone about who's free (people walking about: n.crowd) comes over for a go, then back to what they were doing (n.resume) */
      (o.npcs||[]).forEach(function(n,i){if(!n.crowd||n.busy||Math.hypot(n.x-me.x,n.y-me.y)>160)return;n.busy="tramp";clearTimeout(n.wt);var a=(i*2.4)%(Math.PI*2);n.tx=null;
        setTimeout(function(){if(dead||!tramp)return;api.npcTo(n,tramp.x+Math.cos(a)*12,tramp.y-10+Math.sin(a)*4);},200+i*250);});burst(now);toast("Boing! 20 seconds",2200);return true;}
    function onTramp(x,y){if(!tramp)return false;var dx=(x-tramp.x)/22,dy=(y+10-tramp.y)/9;return dx*dx+dy*dy<=1;}
    function hop(x,y,now,ph){if(!onTramp(x,y))return 0;return Math.round(Math.abs(Math.sin((now-tramp.t0)/230+(ph||0)))*16);}
    function drawTramp(now){if(!tramp)return;var x=tramp.x,y=tramp.y,left=tramp.end-now,blink=left<3000&&Math.floor(now/150)%2;if(blink)return;
      R(x-21,y+1,2,6,"#0b0814");R(x+19,y+1,2,6,"#0b0814");R(x-12,y+3,2,6,"#0b0814");R(x+10,y+3,2,6,"#0b0814");   /* legs */
      for(var r=0;r<9;r++){var w=Math.round(22*Math.sqrt(1-Math.pow((r-4)/4.5,2)));R(x-w,y-4+r,w*2,1,r===0||r===8?"#FF3DA8":"#26222F");R(x-w,y-4+r,2,1,"#FF3DA8");R(x+w-2,y-4+r,2,1,"#FF3DA8");}
      R(x-14,y-1,28,3,"#3DF2FF");}
    /* the jump rope: you skip while you walk about, through a little routine (plain skips, criss-cross, double unders, side
       swings), the rope going over your head and under your feet; use it again to put it away */
    var jr=null,JRSEQ=[["Skip",8,1],["Criss-cross",6,1],["Double under",4,2],["Side swing",4,0],["Run and skip",6,1]];
    function rope(on){if(on===undefined)on=!jr;if(!on){jr=null;toast("Rope away",1200);return true;}jr={t0:performance.now(),step:-1};toast("Skipping! Use it again to stop",2200);return true;}
    function jrState(now){if(!jr)return null;var per=560,t=now-jr.t0,n=Math.floor(t/per),tot=0,i=0;for(var k=0;k<JRSEQ.length;k++)tot+=JRSEQ[k][1];var m=n%tot,acc=0;for(i=0;i<JRSEQ.length;i++){if(m<acc+JRSEQ[i][1])break;acc+=JRSEQ[i][1];}
      var tr=JRSEQ[i];if(i!==jr.step){jr.step=i;if(n>0)toast("🪢 "+tr[0]+"!",1100);}var u=(t%per)/per,turns=tr[2]||1,p=u*Math.PI*2*turns;
      return{tr:tr,p:p,u:u,side:tr[2]===0,cross:tr[0]==="Criss-cross"&&(n%2===1),hop:tr[2]===0?2:Math.round(Math.max(0,Math.sin(u*Math.PI))*(turns>1?14:8))};}
    function drawRope(x,y,J,front){if(!J||J.none)return;var k=dis?1.6:1,hy=y-Math.round(14*k),hl=x-Math.round(8*k),hr=x+Math.round(8*k),c=J.cross?"#F5C518":"#E8505B";
      R(hl-1,hy-1,3,4,"#F5C518");R(hr-1,hy-1,3,4,"#F5C518");   /* handles */
      if(J.side){if(!front)return;var a=J.p;for(var i=0;i<=12;i++){var v=i/12,rx=x+(v-0.5)*16+Math.cos(a)*10*Math.sin(v*Math.PI),ry=hy+Math.sin(a)*8*Math.sin(v*Math.PI);R(rx,ry,1,1,c);}return;}
      var cp=Math.cos(J.p),inFront=Math.sin(J.p)<0;if(inFront!==front)return;var depth=cp>0?hy-26*k*cp:hy-(14*k+3)*cp;   /* over the head (cos 1) ... under the feet */
      if(J.cross){var mx=x;for(var i2=0;i2<=12;i2++){var v2=i2/12;R(hl+(hr-hl)*v2,hy+(depth-hy)*Math.sin(v2*Math.PI)-(v2<0.5?2:-2)*Math.sin(v2*Math.PI*2),1,1,c);}}
      for(var i3=0;i3<=16;i3++){var v3=i3/16;R(hl+(hr-hl)*v3,hy+(depth-hy)*Math.sin(v3*Math.PI),1,1,c);}}
    /* glow sticks: a rave routine, two sticks swinging round you leaving light trails */
    var gs=null,GSSEQ=["Windmill","Butterfly","Figure eight","Tracers","Fan"];
    function glow(on){if(on===undefined)on=!gs;if(!on){gs=null;toast("Glow sticks away",1200);return true;}jr=null;gs={t0:performance.now(),pat:-1};toast("Rave! Use them again to stop",2200);return true;}
    function gsAt(i,t,side,k){var a=t/700*Math.PI*2,sg=side?1:-1,r=14*k;
      if(i===0){var b=a+(side?Math.PI:0);return[Math.cos(b)*r,Math.sin(b)*r];}
      if(i===1){var c=side?Math.PI-a:a;return[sg*5*k+Math.cos(c)*r*0.8,Math.sin(c)*r*0.8];}
      if(i===2){return[sg*Math.sin(a)*r,Math.sin(2*a)*6*k];}
      if(i===3){return[sg*7*k,Math.sin(a*1.4+(side?Math.PI:0))*12*k];}
      var f=-Math.PI/2+sg*(0.5+0.5*Math.sin(a))*1.3;return[Math.cos(f)*r*1.3,Math.sin(f)*r*1.3];}
    function drawGlow(x,y,now){if(!gs)return;var t=now-gs.t0,i=Math.floor(t/4000)%GSSEQ.length;if(i!==gs.pat){gs.pat=i;if(t>100)toast("✨ "+GSSEQ[i]+"!",1100);}
      var k=dis?1.6:1,cx=x,cy=y-Math.round(18*k),C=["#9cff4a","#FF3DA8"];
      for(var sd=0;sd<2;sd++){for(var q=10;q>=0;q--){var P=gsAt(i,t-q*22,sd,k);g.globalAlpha=q?0.55*(1-q/11):1;R(cx+P[0]-1,cy+P[1]-1,q?2:3,q?2:3,q?C[sd]:"#fff");}
        var H=gsAt(i,t,sd,k);g.globalAlpha=0.22;R(cx+H[0]-4,cy+H[1]-4,8,8,C[sd]);g.globalAlpha=1;}}
    /* the boombox: held up over your head, you rock out to the beat (120 bpm), speakers thumping and notes flying out */
    var bb=null;
    function boom(on){if(on===undefined)on=!bb;if(!on){bb=null;toast("Boombox down",1200);return true;}jr=null;gs=null;rc=null;bb={t0:performance.now()};toast("Rock out! Use it again to put it down",2200);return true;}
    function drawBoom(x,y,now){if(!bb)return;var k=dis?1.6:1,t=now-bb.t0,beat=(t%500)/500,hit=beat<0.18,sw=Math.round(Math.sin(t/1000*Math.PI*2)*3),bx=Math.round(x+sw-12),by=Math.round(y-Math.round(34*k)-(hit?2:0));
      R(bx+3,by+12,2,Math.round(8*k),"#26222F");R(bx+19,by+12,2,Math.round(8*k),"#26222F");   /* arms up */
      R(bx-1,by-1,26,14,"#0b0814");R(bx,by,24,12,"#8a8a96");R(bx,by,24,2,"#bdb3e6");R(bx+6,by-4,12,2,"#0b0814");R(bx+6,by-4,2,4,"#0b0814");R(bx+16,by-4,2,4,"#0b0814");   /* body and handle */
      [[bx+5,by+6],[bx+19,by+6]].forEach(function(c){var r=hit?4:3;R(c[0]-r,c[1]-r,r*2,r*2,"#0b0814");R(c[0]-1,c[1]-1,2,2,hit?"#FF3DA8":"#3a3458");});
      R(bx+10,by+3,4,3,"#3DF2FF");R(bx+10,by+8,4,1,(Math.floor(t/250)%2)?"#F5C518":"#E8505B");
      for(var n=0;n<3;n++){var u=((t/1500)+n/3)%1,nx=bx+12+Math.sin(u*7+n)*14,ny=by-4-u*22;g.globalAlpha=1-u;R(nx,ny,2,4,"#F5C518");R(nx-2,ny+3,3,2,"#F5C518");R(nx+2,ny,2,1,"#F5C518");g.globalAlpha=1;}}
    /* remote control toys: the car drives round the floor (bumping into things), the helicopter flies over everything. The
       controls drive the toy while you stand with the remote; the camera follows it; it can't go further than 170 from you.
       Use it again (or E / the action button) to bring it back */
    var rc=null;
    function toy(kind){if(rc&&rc.kind===kind){rc=null;toast("Toy back in the bag",1200);return true;}jr=null;gs=null;bb=null;var now=performance.now();
      rc={kind:kind,x:me.x+12,y:me.y+(kind==="heli"?0:12),vx:0,vy:0,face:1,alt:kind==="heli"?0:0,t0:now};toast(kind==="heli"?"Lift off! E to land it":"Vroom! E to pick it up",2200);return true;}
    function driveRc(mx,my,dt,now){var m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;}var heli=rc.kind==="heli",acc=heli?5:9,top=heli?95:125;
      rc.vx+=(mx*top-rc.vx)*Math.min(1,acc*dt);rc.vy+=(my*top-rc.vy)*Math.min(1,acc*dt);var nx=rc.x+rc.vx*dt,ny=rc.y+rc.vy*dt;
      if(Math.hypot(nx-me.x,ny-me.y)>170){rc.vx*=-0.3;rc.vy*=-0.3;return;}
      if(heli){rc.x=Math.max(6,Math.min(WW-6,nx));rc.y=Math.max(8,Math.min(WH-4,ny));rc.alt=Math.min(18,rc.alt+30*dt);}
      else{if(!solid(nx,ny))rc.x=nx;else rc.vx*=-0.5;if(!solid(rc.x,ny))rc.y=ny;else rc.vy*=-0.5;}
      if(Math.abs(rc.vx)>8||Math.abs(rc.vy)>8)rc.face=Math.abs(rc.vx)>Math.abs(rc.vy)?(rc.vx>0?1:3):(rc.vy>0?2:0);}
    function drawRc(now){if(!rc)return;var x=Math.round(rc.x),y=Math.round(rc.y),f=rc.face;
      if(rc.kind==="car"){var side=f===1||f===3,w=side?12:8,h=side?7:10;R(x-w/2+1,y-h/2+2,w,h,"rgba(0,0,0,.35)");
        R(x-w/2-1,y-h/2-1,w+2,h+2,"#0b0814");R(x-w/2,y-h/2,w,h,"#E8505B");R(x-w/2+2,y-h/2+2,w-4,h-4,"#3DF2FF");
        (side?[[x-w/2,y-h/2-1],[x+w/2-3,y-h/2-1],[x-w/2,y+h/2-2],[x+w/2-3,y+h/2-2]]:[[x-w/2-1,y-h/2],[x+w/2-2,y-h/2],[x-w/2-1,y+h/2-3],[x+w/2-2,y+h/2-3]]).forEach(function(q){R(q[0],q[1],3,3,"#14102a");});
        R(x+(f===3?2:-3),y-h/2-5,1,5,"#bdb3e6");R(x+(f===3?2:-3),y-h/2-6,1,1,"#F5C518");}
      else{var a=rc.alt+Math.round(Math.sin(now/180)*1.5),yy=y-a;R(x-5,y-1,10,3,"rgba(0,0,0,.35)");
        var dx=f===3?-1:1;R(x-5,yy-3,10,6,"#0b0814");R(x-4,yy-2,8,4,"#F5C518");R(x+dx*2-1,yy-2,3,2,"#3DF2FF");R(x-dx*5-(dx<0?-1:3),yy-1,4,2,"#0b0814");R(x-dx*9-(dx<0?0:1),yy-3,2,4,"#F5C518");
        R(x-4,yy+3,1,2,"#0b0814");R(x+3,yy+3,1,2,"#0b0814");R(x-5,yy+5,10,1,"#0b0814");
        var sp=Math.floor(now/40)%3,rw=[16,10,4][sp];R(x-rw/2,yy-6,rw,1,"#bdb3e6");R(x,yy-5,1,2,"#0b0814");}}
    /* the portable couch: put down where you stand, three seats. You sit in the middle, your partner next to you, and
       someone walking about comes over for the last seat. Walk off to get up; E on it sits back down; use it again to pack it up */
    var couch=null;
    function couchOn(){if(couch){var c=couch;couch=null;(o.npcs||[]).forEach(function(n){if(n.busy==="couch"){n.busy=false;n.sit=false;n.tx=null;if(n.resume)n.resume();}});toast("Couch packed up",1200);return true;}
      jr=null;gs=null;bb=null;rc=null;couch={x:Math.round(me.x),y:Math.round(me.y+4),me:true};sitMe();
      var best=null,bd=170;(o.npcs||[]).forEach(function(n){if(!n.crowd||n.busy)return;var d=Math.hypot(n.x-me.x,n.y-me.y);if(d<bd){bd=d;best=n;}});
      if(best){best.busy="couch";clearTimeout(best.wt);best.tx=null;api.npcTo(best,couch.x+16,couch.y,function(){if(couch&&best.busy==="couch"){best.sit=true;best.dir=0;}});}
      toast("Have a seat! Walk off to get up",2200);return true;}
    function sitMe(){if(!couch)return;couch.me=true;me.x=couch.x;me.y=couch.y;me.dir=0;if(pal){pal.x=couch.x-16;pal.y=couch.y;pal.dir=0;}trail=[];}
    function drawCouch(front){if(!couch)return;var x=couch.x,y=couch.y;
      if(!front){R(x-27,y-24,54,4,"#0b0814");R(x-26,y-23,52,14,"#7a2a5a");R(x-26,y-23,52,2,"#a84080");for(var i=-1;i<=1;i++)R(x+i*16-1,y-20,2,10,"#5a1a42");return;}
      R(x-30,y-12,6,16,"#0b0814");R(x+24,y-12,6,16,"#0b0814");R(x-29,y-11,4,14,"#a84080");R(x+25,y-11,4,14,"#a84080");   /* arms */
      R(x-25,y-6,50,10,"#0b0814");R(x-24,y-5,48,8,"#8a3068");R(x-24,y-5,48,2,"#c05090");R(x-8,y-5,1,8,"#5a1a42");R(x+8,y-5,1,8,"#5a1a42");
      R(x-24,y+3,3,3,"#3a2a1a");R(x+21,y+3,3,3,"#3a2a1a");}
    var unUse=window.UKINV&&UKINV.onUse?UKINV.onUse(function(id){if(dead)return false;
      if(id==="vr_headset"){var nm=disguise(10);return nm?"You're "+nm+"!":false;}
      if(id==="trampoline")return throwTramp(20);if(id==="jump_rope"){gs=null;bb=null;rc=null;return rope();}if(id==="glow_sticks"){bb=null;rc=null;return glow();}if(id==="boombox")return boom();if(id==="couch")return couchOn();if(id==="toy_car")return toy("car");if(id==="toy_heli")return toy("heli");return false;}):null;
    function draw(now){var c=cam(),ox=Math.round(VW/2-c.x),oy=Math.round(VH/2-c.y);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle=o.bg||"#0b0814";g.fillRect(0,0,cv.width,cv.height);g.setTransform(PX,0,0,PX,ox*PX,oy*PX);
      if(o.floor)o.floor(g,now,api);
      if(tramp&&now>tramp.end){tramp=null;burst(now);(o.npcs||[]).forEach(function(n){if(n.busy==="tramp"){n.busy=false;n.tx=null;if(n.resume)n.resume();}});}drawTramp(now);
      var L=(o.things?o.things(now,api):[]).slice();
      if(dis&&now>dis.end){dis=null;burst(now);toast("Headset off",1400);}
      if(couch){L.push({y:couch.y-30,draw:function(){drawCouch(false);}});L.push({y:couch.y+1,draw:function(){drawCouch(true);}});}if(rc)L.push({y:rc.y+(rc.kind==="heli"?40:0),draw:function(){drawRc(now);}});var J=jrState(now);if(gs&&!J)J={hop:Math.round(Math.abs(Math.sin((now-gs.t0)/350*Math.PI))*2),p:0,none:1};if(bb&&!J){var bt=((now-bb.t0)%500)/500;J={hop:bt<0.2?3:bt<0.4?1:0,p:0,none:1};}L.push({y:me.y,draw:function(){var jh=J?J.hop:0;drawRope(me.x,me.y-2-jh,J,false);person(dis?dis.L:o.look,me.x,me.y,me,0,0,jh);drawRope(me.x,me.y-2-jh,J,true);drawGlow(me.x,me.y-2-jh,now);drawBoom(me.x,me.y-2-jh,now);}});if(pal)L.push({y:pal.y,draw:function(){person(o.partner.look,pal.x,pal.y,pal,0,1.3);}});
      (o.npcs||[]).forEach(function(n){L.push({y:n.y,draw:function(){person(n.look,n.x,n.y,n.moving?n:null,n.dir,n.x*0.07);if(n.mark&&n.mark()){var by=n.y-34+Math.round(Math.sin(now/250)*2);R(n.x-4,by,8,9,"#F5C518");R(n.x-1,by+1,2,4,"#14102a");R(n.x-1,by+6,2,2,"#14102a");}}});});
      L.sort(function(a,b){return a.y-b.y;}).forEach(function(t){t.draw(g,now);});
      if(near&&!pan.classList.contains("on")&&!root.classList.contains("touch")){var lab=(near.label||"Use").toUpperCase()+"  E",w=lab.length*6+10,bx=s2x(near),by=near.y-(near.py||46);R(bx-w/2,by,w,12,"#0b0814");R(bx-w/2,by,w,1,"#F5C518");try{ART.pixText(g,lab,bx,by+3,1,"#fff","center");}catch(e){}}
      poof=poof.filter(function(q){var t=(now-q.t0)/1000;if(t>0.5)return false;R(q.x+q.vx*t,q.y+q.vy*t,2,2,q.c);return true;});
      if(o.over)o.over(g,now,api);g.setTransform(1,0,0,1,0,0);}
    function destroy(){dead=true;clearInterval(vvT);if(VV){VV.removeEventListener("resize",vvFit);VV.removeEventListener("scroll",vvFit);}removeEventListener("scroll",vvFit);document.documentElement.classList.remove("uw-on");if(unUse)unUse();cancelAnimationFrame(raf);removeEventListener("resize",fit);removeEventListener("keydown",kd,true);removeEventListener("keyup",ku,true);try{root.remove();st.remove();}catch(e){}}
    var api={me:me,pal:pal,root:root,R:R,line:line,toast:toast,chip:chip,panel:panel,closePanel:closePanel,panelOpen:function(){return pan.classList.contains("on");},
      hud:function(h){Q(".uw-hud").innerHTML=h||"";},go:function(x,y){me.x=x;me.y=y;if(pal){pal.x=x+14;pal.y=y+6;}trail=[];},near:function(){return near;},
      lock:function(v){locked=!!v;keys={};tgt=null;},
      /* cutscene moves: walk yourself (your partner follows) or someone in the room to a spot, then cb */
      walk:function(x,y,cb){auto={x:x,y:y,cb:cb,t0:performance.now(),ms:9000};tgt=null;},
      npcTo:function(n,x,y,cb){n.tx=x;n.ty=y;n.tcb=cb||null;},
      /* a fade to black and back, for going through a door */
      fade:function(cb){var f=document.createElement("div");f.style.cssText="position:fixed;inset:0;z-index:9000;background:#000;opacity:0;transition:opacity .28s";document.body.appendChild(f);locked=true;
        requestAnimationFrame(function(){f.style.opacity="1";});setTimeout(function(){cb();setTimeout(function(){f.style.opacity="0";setTimeout(function(){f.remove();},320);},60);},300);},disguise:disguise,tramp:throwTramp,rope:rope,glow:glow,boom:boom,toy:toy,couch:couchOn,destroy:destroy,touch:function(){return root.classList.contains("touch");},act:act};
    chip();raf=requestAnimationFrame(frame);
    return api;}
  return{create:create};
})();
