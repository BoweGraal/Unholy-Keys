/* Unholy Keys cutscene player (global UKCS).
   A cutscene is a list of steps run in order. The world is drawn at 320 x 180 and scaled up in whole pixels;
   dialogue is drawn on top at screen resolution. Art comes from the asset slots (assets.js), so real art
   replaces the placeholders without touching the scripts. Characters are drawn with the game's own avatars.

   Steps (one key names the step; most finish at once, the ones marked "waits" hold the script until done):
     {scene:"bg_arcade"}                        backdrop slot, 320 x 180 scaled to fill (clears props and actors)
     {scene:{rows:[...],key:{g:"tile_grass"},tile:16}}   a tile map instead; rows are strings, one letter per tile
     {prop:"boat",slot:"prop_boat",x,y,ax,ay,fps,z,flip,s}  place or update a prop (ax/ay anchor 0..1, default bottom middle; s = scale)
     {actor:"you",look:"you",x,y,dir,on:"boat"}  place a character ("you"/"partner" use the looks given to play())
     {walk:"you",to:[x,y],speed:40}             walk there (pixels a second); waits
     {move:"boat",to:[x,y],ms:3000,ease:"inout"} slide a prop (and anyone standing on it); waits
     {face:"you",dir:1}                          0 front, 1 right, 2 back, 3 left
     {cam:[x,y],zoom:1,ms:0}                     camera centre; waits if ms. {follow:"you"} tracks someone
     {say:"you",text:"..."}                      dialogue box with the speaker's portrait; waits for a tap
     {emote:"partner",icon:"exclaim",ms:1200}    a bubble over someone (the game's emote icons)
     {title:"Day 1",sub:"...",ms:2200}           a title card; waits
     {fade:"out"|"in",ms:600,color}              waits
     {wait:ms}                                   waits
     {shake:ms,amt:3}  {weather:"rain"|"storm"|null}  {bars:true|false} (letterbox)
     {all:[step,step]}                           run several at once; waits for all of them
     {call:function(api){}}                      run code (start music, set a flag)
   Text can use {you} and {partner} for the names given to play(). */
var UKCS=(function(){
  var VW=320,VH=180;
  function canv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
  function ease(u,k){u=Math.max(0,Math.min(1,u));if(k==="linear")return u;if(k==="in")return u*u;if(k==="out")return 1-(1-u)*(1-u);return u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;}
  var PORT={you:"portrait_player",partner:"portrait_partner",grandpa:"portrait_grandpa"};

  function play(script,o){o=o||{};
    var host=o.host||document.body,cv=canv(10,10),g=cv.getContext("2d"),W=canv(VW,VH),wg=W.getContext("2d");
    cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:"+(o.z||9000)+";background:#000;touch-action:none;cursor:pointer";
    host.appendChild(cv);
    var names={you:o.names&&o.names.you||"You",partner:o.names&&o.names.partner||"Riley"},looks=o.looks||{};
    var S={bg:null,map:null,props:{},actors:{},cam:{x:VW/2,y:VH/2,z:1},follow:null,fade:0,fadeCol:"#000",shake:0,shakeAmt:0,weather:null,bars:0,barsT:0,title:null,say:null,emotes:[]};
    var tasks=[],idx=0,done=false,start=performance.now(),now=start,adv=false,raf=0,rain=[],flash=0;
    function txt(s){return String(s||"").replace(/\{you\}/g,names.you).replace(/\{partner\}/g,names.partner);}
    function lookOf(k){if(k&&typeof k==="object")return k;if(looks[k])return looks[k];if(typeof ART!=="undefined"&&ART.looks)return ART.looks.random(String(k).length*7+3);return null;}
    /* ---- input: tap, click, Enter/Space/Z, pad A advance; Esc or pad Start skips ---- */
    function press(){adv=true;}
    function key(e){if(e.code==="Escape"){finish();e.preventDefault();return;}if(e.code==="Enter"||e.code==="Space"||e.code==="KeyZ"||e.code==="KeyE"){press();e.preventDefault();}}
    cv.addEventListener("pointerdown",function(){if(!upright())press();});
    /* a real, thumb-sized Skip button (below the notch), not tiny text on the canvas */
    var skipB=document.createElement("button");skipB.type="button";skipB.className="csSkip";skipB.textContent=(typeof UKPAD!=="undefined"&&UKPAD.on)?"Skip \u203A (Start)":"Skip \u203A";
    skipB.style.cssText="position:fixed;z-index:"+((o.z||9000)+1)+";right:max(14px,env(safe-area-inset-right));top:max(14px,calc(env(safe-area-inset-top) + 10px));font:16px Silkscreen,Tiny5,monospace;color:#fff;background:rgba(20,15,40,.82);border:2px solid #e8e4ff;border-radius:10px;padding:12px 20px;min-width:96px;min-height:48px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent";
    skipB.addEventListener("pointerdown",function(e){e.stopPropagation();e.preventDefault();finish();});window.__csOn=true;document.body.appendChild(skipB);setTimeout(function(){document.documentElement.classList.remove("uk-cover");},60);   /* the page was held black for us: the scene's up now */
    /* landscape only on a phone: held upright, the scene pauses behind a "turn your phone" card (Android also tries to lock it) */
    var rotD=document.createElement("div");rotD.className="csRot";rotD.style.cssText="position:fixed;inset:0;z-index:"+((o.z||9000)+2)+";display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:rgba(0,0,0,.94);color:#fff;font:16px Silkscreen,Tiny5,monospace;text-align:center;padding:24px";
    rotD.innerHTML='<div style="width:38px;height:64px;border:5px solid #fff;border-radius:7px;box-shadow:0 0 0 3px #FF3DA8;animation:csRotA 1.6s ease-in-out infinite"></div><div>Turn your phone sideways</div><div style="font-size:12px;color:#a6a0c4">The story plays in landscape</div><style>@keyframes csRotA{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}</style>';
    document.body.appendChild(rotD);
    function upright(){var c=window.matchMedia&&matchMedia("(pointer:coarse)").matches;return c&&innerHeight>innerWidth&&!window.__csAllowPortrait;}
    try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock("landscape").catch(function(){});}catch(e){}
    window.addEventListener("keydown",key,true);
    var padPrev=[];function pad(){var gp=navigator.getGamepads?navigator.getGamepads():[];for(var i=0;i<gp.length;i++){var p=gp[i];if(!p)continue;var a=p.buttons[0]&&p.buttons[0].pressed,st=p.buttons[9]&&p.buttons[9].pressed;
      if(a&&!padPrev[i*2])press();if(st&&!padPrev[i*2+1])finish();padPrev[i*2]=a;padPrev[i*2+1]=st;}}
    /* ---- steps ---- */
    function begin(st){var t={st:st,t0:now,done:false};
      if(st.scene!==undefined){if(typeof st.scene==="string"){S.bg=st.scene;S.map=null;}else{S.map=st.scene;S.bg=st.scene.bg||null;}if(!st.keep){S.props={};S.actors={};}S.cam={x:st.cx||VW/2,y:st.cy||VH/2,z:1};S.follow=null;t.done=true;}
      else if(st.prop){var p=S.props[st.prop]||(S.props[st.prop]={});["slot","x","y","ax","ay","fps","z","flip","frame","s"].forEach(function(k){if(st[k]!==undefined)p[k]=st[k];});if(st.hide)delete S.props[st.prop];t.done=true;}
      else if(st.actor){var a=S.actors[st.actor]||(S.actors[st.actor]={w:{},dir:0});if(st.look!==undefined)a.L=lookOf(st.look);if(st.slot)a.slot=st.slot;if(st.x!==undefined){a.x=st.x;a.y=st.y;}if(st.dir!==undefined)a.dir=st.dir;
        a.on=st.on||null;if(a.on&&S.props[a.on]){a.ox=a.x-S.props[a.on].x;a.oy=a.y-S.props[a.on].y;}if(st.hide)delete S.actors[st.actor];a.w={};t.done=true;}
      else if(st.walk){var w=S.actors[st.walk];if(!w){t.done=true;}else{t.a=w;t.fx=w.x;t.fy=w.y;t.tx=st.to[0];t.ty=st.to[1];t.ms=Math.max(1,Math.hypot(t.tx-t.fx,t.ty-t.fy)/(st.speed||38)*1000);}}
      else if(st.move){var m=S.props[st.move];if(!m){t.done=true;}else{t.p=m;t.fx=m.x;t.fy=m.y;t.tx=st.to[0];t.ty=st.to[1];t.ms=st.ms||2000;}}
      else if(st.face){if(S.actors[st.face])S.actors[st.face].dir=st.dir;t.done=true;}
      else if(st.follow!==undefined){S.follow=st.follow;t.done=true;}
      else if(st.cam){S.follow=null;t.fc={x:S.cam.x,y:S.cam.y,z:S.cam.z};t.tc={x:st.cam[0],y:st.cam[1],z:st.zoom||S.cam.z};t.ms=st.ms||0;if(!t.ms){S.cam=t.tc;t.done=true;}}
      else if(st.say){S.say={who:st.say,name:st.name||names[st.say]||st.say,text:txt(st.text),port:st.portrait!==undefined?st.portrait:PORT[st.say],t0:now};adv=false;}
      else if(st.emote){S.emotes.push({a:st.emote,icon:st.icon||"exclaim",until:now+(st.ms||1200)});t.done=true;}
      else if(st.title!==undefined){S.title={t:txt(st.title),sub:txt(st.sub||""),t0:now,ms:st.ms||2200};t.ms=st.ms||2200;}
      else if(st.fade){t.from=S.fade;t.to=st.fade==="out"?1:0;t.ms=st.ms||600;if(st.color)S.fadeCol=st.color;}
      else if(st.wait!==undefined){t.ms=st.wait;}
      else if(st.shake){S.shake=now+st.shake;S.shakeAmt=st.amt||3;t.done=true;}
      else if(st.weather!==undefined){S.weather=st.weather;t.done=true;}
      else if(st.bars!==undefined){S.barsFrom=S.bars;S.barsTo=st.bars?1:0;S.barsT=now;t.done=true;}
      else if(st.all){t.kids=st.all.map(begin);}
      else if(st.call){try{st.call(api);}catch(e){}t.done=true;}
      else t.done=true;
      return t;}
    function step(t){if(t.done)return true;var st=t.st,u=t.ms?Math.min(1,(now-t.t0)/t.ms):1;
      if(st.walk){t.a.x=t.fx+(t.tx-t.fx)*u;t.a.y=t.fy+(t.ty-t.fy)*u;if(u>=1)t.done=true;}
      else if(st.move){var e=ease(u,st.ease),nx=t.fx+(t.tx-t.fx)*e,ny=t.fy+(t.ty-t.fy)*e;t.p.x=nx;t.p.y=ny;if(u>=1)t.done=true;}
      else if(st.cam){var e2=ease(u,st.ease);S.cam={x:t.fc.x+(t.tc.x-t.fc.x)*e2,y:t.fc.y+(t.tc.y-t.fc.y)*e2,z:t.fc.z+(t.tc.z-t.fc.z)*e2};if(u>=1)t.done=true;}
      else if(st.say){var full=S.say&&(now-S.say.t0)/28>=S.say.text.length;if(adv){adv=false;if(!full&&S.say)S.say.t0=-1e9;else{S.say=null;t.done=true;}}}
      else if(st.title!==undefined){if(u>=1||adv&&now-t.t0>400){adv=false;S.title=null;t.done=true;}}
      else if(st.fade){S.fade=t.from+(t.to-t.from)*u;if(u>=1)t.done=true;}
      else if(st.wait!==undefined){if(u>=1)t.done=true;}
      else if(st.all){t.done=t.kids.every(step);}
      return t.done;}
    /* ---- drawing ---- */
    function camXY(){var c=S.cam;if(S.follow&&S.actors[S.follow]){var a=S.actors[S.follow];c.x+=(a.x-c.x)*0.08;c.y+=(a.y-20-c.y)*0.08;}
      var mw=S.map?S.map.rows[0].length*(S.map.tile||16):VW,mh=S.map?S.map.rows.length*(S.map.tile||16):VH,hw=VW/2/c.z,hh=VH/2/c.z;
      return{x:Math.round(Math.max(hw,Math.min(mw-hw,c.x))),y:Math.round(Math.max(hh,Math.min(mh-hh,c.y))),z:c.z};}
    function drawWorld(){var c=camXY(),sx=0,sy=0;if(now<S.shake){sx=Math.round((Math.random()-0.5)*S.shakeAmt*2);sy=Math.round((Math.random()-0.5)*S.shakeAmt*2);}
      wg.setTransform(1,0,0,1,0,0);wg.fillStyle="#0b0814";wg.fillRect(0,0,VW,VH);wg.imageSmoothingEnabled=false;
      wg.setTransform(c.z,0,0,c.z,Math.round(VW/2-c.x*c.z+sx),Math.round(VH/2-c.y*c.z+sy));
      if(S.bg&&!S.map){wg.save();wg.setTransform(1,0,0,1,0,0);var bg=UKA.get(S.bg,UKA.frameAt(S.bg,now));if(bg)wg.drawImage(bg,0,0,VW,VH);wg.restore();}
      if(S.map){var T=S.map.tile||16,R=S.map.rows;for(var y=0;y<R.length;y++)for(var x=0;x<R[y].length;x++){var id=S.map.key[R[y][x]];if(id)UKA.draw(wg,id,x*T,y*T,T/(UKA.meta(id)?UKA.meta(id).w:T),{frame:UKA.frameAt(id,now+x*137+y*71)});}}
      /* props and actors sorted by their feet */
      var list=[];for(var pk in S.props){var p=S.props[pk];list.push({y:p.y+(p.z||0),p:p});}
      for(var ak in S.actors){var a=S.actors[ak];if(a.on&&S.props[a.on]){a.x=S.props[a.on].x+a.ox;a.y=S.props[a.on].y+a.oy;}list.push({y:a.y+(a.on?(S.props[a.on]?(S.props[a.on].z||0)+0.5:0):0),a:a,k:ak});}
      list.sort(function(A,B){return A.y-B.y;});
      list.forEach(function(e){if(e.p){var p=e.p;if(!p.slot)return;UKA.draw(wg,p.slot,p.x,p.y,p.s||1,{ax:p.ax!==undefined?p.ax:0.5,ay:p.ay!==undefined?p.ay:1,flip:p.flip,frame:p.frame!==undefined?p.frame:UKA.frameAt(p.slot,now,p.fps)});return;}
        var a=e.a;if(a.slot){UKA.draw(wg,a.slot,a.x,a.y,1,{ax:0.5,ay:1,flip:a.dir===3});return;}if(!a.L||typeof ART==="undefined")return;
        var w=ART.walkStep(a.w,a.x,a.y,now,1),st={dir:a.dir};if(w&&!a.on){var wp=ART.walkPose(w);st={dir:w.face|0,legL:wp.legL,legR:wp.legR,legLenL:wp.legLenL,legLenR:wp.legLenR,armL:wp.armL,armR:wp.armR,lenL:wp.lenL,lenR:wp.lenR,bob:wp.bob};a.dir=w.face|0;}
        if(!a.on)ART.footShadow&&ART.footShadow(wg,a.x,a.y,1,0);ART.drawChar(wg,a.x,a.y-2,1,a.L,st);});
      S.emotes=S.emotes.filter(function(m){var a=S.actors[m.a];if(!a||now>m.until)return false;var bx=Math.round(a.x),by=Math.round(a.y-40);wg.fillStyle="#f5f5f5";wg.fillRect(bx-7,by-7,14,13);wg.fillStyle="#120d1e";wg.fillRect(bx-8,by-6,1,11);wg.fillRect(bx+7,by-6,1,11);wg.fillRect(bx-7,by-8,14,1);wg.fillRect(bx-7,by+6,14,1);wg.fillStyle="#f5f5f5";wg.fillRect(bx-1,by+6,3,2);
        if(ART.emoteIcon)ART.emoteIcon(wg,m.icon,bx,by,1);return true;});
      wg.setTransform(1,0,0,1,0,0);
      if(S.weather){var n=S.weather==="storm"?140:70;while(rain.length<n)rain.push({x:Math.random()*VW,y:Math.random()*VH,v:180+Math.random()*120});wg.fillStyle="rgba(170,200,255,.55)";
        rain.forEach(function(r){r.y+=r.v/60;r.x-=r.v/240;if(r.y>VH){r.y=-6;r.x=Math.random()*(VW+40);}wg.fillRect(Math.round(r.x),Math.round(r.y),1,4);});
        wg.fillStyle="rgba(10,14,40,.25)";wg.fillRect(0,0,VW,VH);
        if(S.weather==="storm"){if(flash<=0&&Math.random()<0.006)flash=1;if(flash>0){wg.fillStyle="rgba(230,240,255,"+(flash*0.7)+")";wg.fillRect(0,0,VW,VH);flash-=0.08;}}}else rain.length=0;}
    function drawUI(){var Wd=cv.width,Hd=cv.height,q=Math.max(1,Math.floor(Math.min(Wd/VW,Hd/VH))),ox=Math.round((Wd-VW*q)/2),oy=Math.round((Hd-VH*q)/2);
      g.setTransform(1,0,0,1,0,0);g.fillStyle="#000";g.fillRect(0,0,Wd,Hd);g.imageSmoothingEnabled=false;
      /* fill the screen when it's close to 16:9, else whole-pixel letterboxed */
      var fs=Math.min(Wd/VW,Hd/VH),useQ=fs-q<0.35?q:fs,dw=Math.round(VW*useQ),dh=Math.round(VH*useQ);ox=Math.round((Wd-dw)/2);oy=Math.round((Hd-dh)/2);
      g.drawImage(W,ox,oy,dw,dh);var U=useQ;
      var bt=S.barsTo!==undefined?S.barsFrom+(S.barsTo-S.barsFrom)*ease((now-S.barsT)/500):0,bh=Math.round(18*U*bt);if(bh>0){g.fillStyle="#000";g.fillRect(ox,oy,dw,bh);g.fillRect(ox,oy+dh-bh,dw,bh);}
      if(S.fade>0){g.globalAlpha=Math.min(1,S.fade);g.fillStyle=S.fadeCol;g.fillRect(0,0,Wd,Hd);g.globalAlpha=1;}
      var fz=Math.max(12,Math.round(U*7));
      if(S.title){var tu=(now-S.title.t0)/S.title.ms,al=Math.min(1,tu*5,(1-tu)*5);g.globalAlpha=Math.max(0,al);g.textAlign="center";g.fillStyle="#fff";g.font=Math.round(fz*2.1)+"px Silkscreen,Tiny5,monospace";
        g.fillText(S.title.t,Wd/2,Hd/2);if(S.title.sub){g.font=Math.round(fz*1.1)+"px Tiny5,monospace";g.fillStyle="#c9c2ea";g.fillText(S.title.sub,Wd/2,Hd/2+fz*1.9);}g.globalAlpha=1;g.textAlign="left";}
      if(S.say){var bw=Math.min(dw-16*U/2,Math.round(300*U)),bhh=Math.round(48*U),bx=Math.round(Wd/2-bw/2),by=Math.round(oy+dh-bhh-8*U/2);
        /* the box moves to the top when it would cover whoever's speaking (or anyone low on screen) */
        var cc=camXY(),low=false;for(var ak2 in S.actors){var a2=S.actors[ak2];if((a2.y-cc.y)*cc.z+VH/2>VH-62){low=true;break;}}if(low)by=Math.round(oy+8*U/2+(bh||0));
        g.fillStyle="rgba(11,8,20,.92)";g.fillRect(bx,by,bw,bhh);g.fillStyle="#e8e4ff";var lw=Math.max(2,Math.round(U/2));g.fillRect(bx,by,bw,lw);g.fillRect(bx,by+bhh-lw,bw,lw);g.fillRect(bx,by,lw,bhh);g.fillRect(bx+bw-lw,by,lw,bhh);
        var px0=bx+Math.round(6*U/2),ps=bhh-Math.round(12*U/2),tx=px0;
        if(S.say.port&&UKA.meta(S.say.port)){var pc=UKA.get(S.say.port,0,S.say.who==="you"?(looks.youHair||null):S.say.who==="partner"?(looks.partnerHair||null):null);if(pc){g.drawImage(pc,px0,by+Math.round(6*U/2),ps,ps);tx=px0+ps+Math.round(6*U/2);}}
        g.font=fz+"px Silkscreen,Tiny5,monospace";g.fillStyle="#FF3DA8";g.fillText(S.say.name,tx,by+fz+Math.round(4*U/2));
        g.font=fz+"px Tiny5,monospace";g.fillStyle="#fff";var shown=S.say.text.slice(0,Math.max(0,Math.floor((now-S.say.t0)/28))),maxw=bx+bw-tx-Math.round(8*U/2),words=shown.split(" "),line="",ly=by+fz*2+Math.round(8*U/2);
        words.forEach(function(wd){var tl=line?line+" "+wd:wd;if(g.measureText(tl).width>maxw&&line){g.fillText(line,tx,ly);line=wd;ly+=Math.round(fz*1.2);}else line=tl;});if(line)g.fillText(line,tx,ly);
        if(shown.length>=S.say.text.length&&Math.floor(now/400)%2){g.fillStyle="#F5C518";g.fillRect(bx+bw-Math.round(12*U/2),by+bhh-Math.round(10*U/2),Math.round(4*U/2),Math.round(4*U/2));}}
    }
    var cur=null;
    var pausedMs=0,lastT=0;
    function frame(t){if(done)return;var up=upright();rotD.style.display=up?"flex":"none";skipB.style.zIndex=up?(o.z||9000)+3:(o.z||9000)+1;if(up&&lastT)pausedMs+=t-lastT;lastT=t;if(up){raf=requestAnimationFrame(frame);return;}now=t-pausedMs;pad();var dpr=Math.min(2,window.devicePixelRatio||1),Wd=Math.round(innerWidth*dpr),Hd=Math.round(innerHeight*dpr);if(cv.width!==Wd||cv.height!==Hd){cv.width=Wd;cv.height=Hd;}
      while(!done){if(!cur){if(idx>=script.length){finish();return;}cur=begin(script[idx++]);}if(step(cur)){cur=null;continue;}break;}
      adv=false;drawWorld();drawUI();raf=requestAnimationFrame(frame);}
    function finish(){if(done)return;done=true;cancelAnimationFrame(raf);window.removeEventListener("keydown",key,true);cv.remove();if(skipB.parentNode)skipB.remove();window.__csOn=false;if(rotD.parentNode)rotD.remove();if(o.onDone)o.onDone();}
    var api={stop:finish,state:S,names:names,get index(){return idx;}};
    raf=requestAnimationFrame(frame);return api;}
  return{play:play,VW:VW,VH:VH};
})();
