/* The event center (story mode): the walkable hub after the subway ride, and the tutorial.
   The raceway (the kart games) is on the right, the arcade (the mini games) straight ahead, Beat Battle VR on the left.
   Talk to each zone's host to see its games and how they play; "Try it" opens that game in practice and comes back here.
   When every zone is done, onDone runs (the talk about the cabin). Progress: localStorage uk_story_hub.
   HUB.start({looks:{you,partner},names:{you,partner},onDone}) */
var HUB=(function(){
  var VW=320,VH=180,PX=2,WW=640,WH=400;
  /* ---- the games in each zone ---- */
  function G(m,l,how){return{m:m,l:l,how:how};}
  var ZONES=[
    {id:"race",l:"Raceway",c:"#F5C518",host:"Marshal",hx:486,hy:248,box:[456,112,184,256],
     hi:"Welcome to the raceway! Every kart game lives out here. Here's how they work.",
     cards:[{id:"rally",l:"Mars Rally",games:[G("kart","Mars Rally","Race round the track. Hold to go, steer into the corners, drift for a boost and grab the boxes.")]},
            {id:"kflag",l:"Kart flag",games:[G("kflag","Kart flag","Capture the flag in karts: grab their flag, drive it home. Your pulse knocks nearby karts away.")]},
            {id:"ksoc",l:"Kart soccer",games:[G("ksoc","Kart soccer","Push the disco ball into the other team's goal. Bump it with your kart; it rides on your hood if you drive straight.")]}]},
    {id:"arcade",l:"Arcade",c:"#FF3DA8",host:"Attendant",hx:320,hy:128,box:[192,16,256,128],
     hi:"The arcade! Every machine is a different mini game, played to the music. Let me walk you through them.",
     cards:[{id:"rhythm",l:"Rhythm",games:[G("step","Step dance","Hit the arrows as they reach the line, in time with the music."),G("aim","Target dance","Aim at the targets and hit them on the beat."),G("keys","Note highway","Play the notes as they come down the highway."),G("keys4","Highway, 4 keys","The highway with four lanes.")]},
            {id:"dance",l:"Dance",games:[G("free","Free dance","Move your character's arms and legs yourself."),G("mosh","Mosh pit","Jump, bump and pose in the pit."),G("keepy","Keepy uppy","Keep the balloons up."),G("walk","Dance walk race","Race to the end, stepping on the beat.")]},
            {id:"ride",l:"Ride",games:[G("skate","Roller rink","Skate round the rink and do tricks."),G("ice","Ice rink","Glide, then spin your stick the way the arrow shows."),G("pipe","Half pipe","Ride the pipe and do tricks in the air."),G("ski","Ski","Carve down the mountain."),G("run","Music run","Run, jump and slide to the music.")]},
            {id:"water",l:"Water",games:[G("fish","Fishing","Cast, wait for a bite, reel it in."),G("pond","Pool fishing","Fish the pool."),G("swim","Coin dive","Dive and collect the coins."),G("boats","Bumper boats","Bump the others out.")]},
            {id:"party",l:"Party",games:[G("sweep","The Big Sweep","Grab as much as you can before the time's up."),G("ball","Ball run","Steer the ball down the course."),G("dragon","Dragon riders","Fly your dragon.")]},
            {id:"team",l:"Team",games:[G("dungeon","Dungeon","Pick a class and fight through the dungeon together."),G("ctf","Capture the flag","Grab their flag and bring it home.")]}]},
    {id:"vr",l:"Beat Battle VR",c:"#B98CFF",host:"VR guide",hx:166,hy:252,box:[0,128,184,224],
     hi:"Step into a pod for Beat Battle: two teams of heroes battle to push the amp across the middle. This is how it plays.",
     cards:[{id:"push",l:"Beat Battle",games:[G("push","Beat Battle","Pick a hero, use your skills and push the amp into their side. Hold the middle to win."),G("train","Training","Learn the heroes against practice bots.")]}]}];
  var PLAZA=[184,136,272,264];
  var ST={done:{},seen:{},cards:{}};
  function load(){try{var d=JSON.parse(localStorage.getItem("uk_story_hub")||"null");if(d){ST.done=d.done||{};ST.seen=d.seen||{};ST.cards=d.cards||{};}}catch(e){}}
  function save(){try{localStorage.setItem("uk_story_hub",JSON.stringify(ST));}catch(e){}}
  function allDone(){return ZONES.every(function(z){return ST.done[z.id];});}
  function inBox(b,x,y){return x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3];}
  function zoneAt(x,y){for(var i=0;i<ZONES.length;i++)if(inBox(ZONES[i].box,x,y))return ZONES[i];return null;}
  /* what blocks you: anywhere outside the zones and the plaza, the fountain, the machines, the pods, the track's infield */
  var SOLID=[[208,40,224,26],[300,234,40,30],[20,160,40,40],[100,160,40,40],[20,250,40,40],[100,250,40,40],[524,180,64,128],[584,128,48,40]];
  function free(x,y){y+=10;if(!inBox(PLAZA,x,y)&&!zoneAt(x,y))return false;if(y>WH-6||x<6||x>WW-6||y<24)return false;for(var i=0;i<SOLID.length;i++)if(inBox(SOLID[i],x,y))return false;return true;}

  function start(o){o=o||{};load();
    var looks=o.looks||{},names=o.names||{you:"You",partner:"Riley"};
    var cv=document.createElement("canvas"),g=cv.getContext("2d");
    cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:8000;background:#0b0814;touch-action:none";
    /* like the venue: the canvas is the screen's own pixels, the world drawn in whole-pixel blocks; the short side shows about 210 world pixels */
    function fit(){var d=Math.min(3,window.devicePixelRatio||1),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);cv.width=w;cv.height=h;PX=Math.max(2,Math.round(Math.min(w,h)/210));VW=w/PX;VH=h/PX;}
    fit();window.addEventListener("resize",fit);
    var css=document.createElement("style");css.textContent=
      "#hubJoy{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));z-index:8001;width:124px;height:124px;border-radius:50%;border:2px solid rgba(127,119,221,.5);background:radial-gradient(circle,rgba(30,26,48,.55) 0 30%,rgba(20,18,32,.82) 70%);touch-action:none;display:none}#hubJoy.held{border-color:#D354A0}"+
      "#hubJoy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#D354A0 72%);box-shadow:0 0 14px rgba(211,84,160,.7);pointer-events:none}"+
      "#hubAct{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(30px,env(safe-area-inset-bottom));z-index:8001;font:700 15px/1 Silkscreen,monospace;color:#fff;background:rgba(20,18,32,.78);border:1px solid rgba(127,119,221,.45);border-radius:12px;padding:16px 18px;min-width:120px;touch-action:none;opacity:.45}#hubAct.on{opacity:1;border-color:#F5C518;color:#F5C518;box-shadow:0 0 12px rgba(245,197,24,.45)}"+
      "body.touch #hubJoy{display:block}body.touch #hubSay{bottom:170px}"+
      "#hubHud{position:fixed;left:8px;top:max(8px,env(safe-area-inset-top));z-index:8001;font:12px Silkscreen,monospace;color:#fff;background:rgba(11,8,20,.82);border:2px solid #2a2244;padding:6px 8px;pointer-events:none;max-width:70vw}#hubHud b{color:#F5C518}#hubHud span{display:inline-block;margin-right:8px}#hubHud span.ok{color:#4CC38A}"+
      "#hubSay{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:8001;font:13px Tiny5,monospace;color:#fff;background:#17122a;border:3px solid #FF3DA8;padding:8px 12px;max-width:min(560px,90vw);display:none}#hubSay b{color:#FF3DA8;font-family:Silkscreen,monospace;display:block;font-size:11px}"+
      "#hubPanel{position:fixed;inset:0;z-index:8002;background:rgba(6,4,12,.86);display:none;overflow:auto;font:13px Tiny5,monospace;color:#e8e4ff}#hubPanel.on{display:block}"+
      "#hubPanel .in{max-width:760px;margin:24px auto;padding:14px;background:#17122a;border:3px solid #2a2244}#hubPanel h2{font:16px Silkscreen,monospace;margin:0 0 4px}#hubPanel .hi{margin:0 0 12px;color:#cfc8ee}"+
      "#hubPanel .card{border:2px solid #2a2244;padding:10px;margin:0 0 10px;background:#110c20}#hubPanel .card.ok{border-color:#4CC38A}#hubPanel .card h3{font:13px Silkscreen,monospace;margin:0 0 6px}"+
      "#hubPanel .g{display:flex;gap:8px;align-items:center;margin:4px 0}#hubPanel .g div{flex:1}#hubPanel .g b{color:#fff}#hubPanel a,#hubPanel button{font:11px Silkscreen,monospace;padding:6px 9px;border:2px solid #000;box-shadow:2px 2px 0 #000;cursor:pointer;text-decoration:none;color:#000;background:#3DF2FF}"+
      "#hubPanel button.got{background:#F5C518}#hubPanel button.x{background:#E8505B;color:#fff;float:right}#hubPanel .card.ok button.got{background:#4CC38A}";
    document.head.appendChild(css);
    var hud=document.createElement("div");hud.id="hubHud";var say=document.createElement("div");say.id="hubSay";var pan=document.createElement("div");pan.id="hubPanel";
    var joyEl=document.createElement("div");joyEl.id="hubJoy";joyEl.innerHTML="<i></i>";var actB=document.createElement("button");actB.id="hubAct";actB.innerHTML="&#128172; Talk";
    [cv,hud,say,pan,joyEl,actB].forEach(function(e){document.body.appendChild(e);});
    if((window.matchMedia&&matchMedia("(pointer:coarse)").matches)||navigator.maxTouchPoints>0||"ontouchstart" in window)document.body.classList.add("touch");
    /* the stick, the same as the venue's: drag from the middle */
    var joy={id:null,x:0,y:0};function joyAt(e){var r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,R=r.width/2-10,d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}joy.x=dx/R;joy.y=dy/R;joyEl.firstChild.style.transform="translate("+dx+"px,"+dy+"px)";}
    joyEl.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();joy.id=e.pointerId;try{joyEl.setPointerCapture(e.pointerId);}catch(x){}joyEl.classList.add("held");tgt=null;joyAt(e);});
    joyEl.addEventListener("pointermove",function(e){if(e.pointerId===joy.id)joyAt(e);});
    function joyEnd(e){if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;joyEl.classList.remove("held");joyEl.firstChild.style.transform="";}
    joyEl.addEventListener("pointerup",joyEnd);joyEl.addEventListener("pointercancel",joyEnd);
    actB.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();act();});
    var me={x:320,y:384,w:{},dir:2},pal={x:340,y:396,w:{},dir:2},trail=[],keys={},tgt=null,talkTo=null,lastZone=null,sayT=0,ended=false,raf=0,t0=performance.now();
    var hostLook={};ZONES.forEach(function(z,i){try{hostLook[z.id]=ART.looks.random(i*13+5);}catch(e){}});
    function lk(k){return looks[k]||(ART.looks?ART.looks.random(k==="you"?3:9):null);}
    function line(who,text,ms){say.innerHTML="<b>"+(who==="partner"?names.partner:who)+"</b>"+text;say.style.display="block";sayT=performance.now()+(ms||3600);}
    function hudPaint(){hud.innerHTML="<b>Visit every zone</b><br>"+ZONES.map(function(z){return '<span class="'+(ST.done[z.id]?"ok":"")+'">'+(ST.done[z.id]?"&#10003; ":"&#9744; ")+z.l+"</span>";}).join("");}
    hudPaint();
    /* ---- the zone panel: the games and how to play them ---- */
    function openZone(z){talkTo=z;keys={};tgt=null;
      var h='<div class="in"><button class="x" data-a="close">Close</button><h2 style="color:'+z.c+'">'+z.l+'</h2><p class="hi"><b>'+z.host+':</b> '+z.hi+(z.cards.length>1?' Play one game from each group to finish here. Each one is a quick 60 seconds.':' Give it a quick 60-second try.')+'</p>';
      z.cards.forEach(function(cd){var ok=ST.cards[z.id+":"+cd.id];h+='<div class="card'+(ok?" ok":"")+'"><h3>'+cd.l+(ok?' <span style="color:#4CC38A">&#10003; played</span>':' <span style="color:#F5C518;font-size:10px">play one</span>')+'</h3>'+cd.games.map(function(gm){return '<div class="g"><div><b>'+gm.l+'</b><br>'+gm.how+'</div><a href="venue.html?v=1.82.672&practice&try='+gm.m+'&zone='+z.id+'&card='+cd.id+'">Try it &#9654;</a></div>';}).join("")+'</div>';});
      pan.innerHTML=h+'</div>';pan.classList.add("on");}
    function closeZone(){var z=talkTo;pan.classList.remove("on");talkTo=null;if(!z)return;
      var all=z.cards.every(function(cd){return ST.cards[z.id+":"+cd.id];});
      if(all&&!ST.done[z.id]){ST.done[z.id]=1;save();hudPaint();var left=ZONES.filter(function(q){return !ST.done[q.id];});
        line("partner",left.length?(left.length===2?"One down! ":"Two down! ")+"Next up: the "+left.map(function(q){return q.l;}).join(" and ")+".":"That's all of them. Come here a sec, I want to ask you something.",4200);
        if(!left.length)setTimeout(finish,4300);}
      else if(!all)line(z.host,"Play one from each group, then come back.",2600);}
    pan.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-a],[data-c]");if(!b)return;if(b.getAttribute("data-a")==="close"){closeZone();return;}
      var z=talkTo;if(!z)return;ST.cards[z.id+":"+b.getAttribute("data-c")]=1;save();openZone(z);});
    function finish(){if(ended)return;ended=true;cancelAnimationFrame(raf);window.removeEventListener("resize",fit);[cv,hud,say,pan,css,joyEl,actB].forEach(function(e){try{e.remove();}catch(x){}});
      window.removeEventListener("keydown",kd,true);window.removeEventListener("keyup",ku,true);if(o.onDone)o.onDone();}
    /* ---- input ---- */
    var KM={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
    function act(){if(talkTo)return;var z=near();if(z)openZone(z);}
    function kd(e){if(pan.classList.contains("on")){if(e.code==="Escape"){closeZone();e.preventDefault();}return;}if(KM[e.code]){keys[KM[e.code]]=1;tgt=null;e.preventDefault();}if(e.code==="KeyE"||e.code==="Enter"||e.code==="Space"){act();e.preventDefault();}}
    function ku(e){if(KM[e.code])keys[KM[e.code]]=0;}
    window.addEventListener("keydown",kd,true);window.addEventListener("keyup",ku,true);
    function toWorld(cx,cy){var r=cv.getBoundingClientRect(),cam=camXY();return{x:(cx-r.left)/r.width*VW+cam.x-VW/2,y:(cy-r.top)/r.height*VH+cam.y-VH/2};}   /* VW/VH: world pixels across the screen */
    var drag=false;
    cv.addEventListener("pointerdown",function(e){var p=toWorld(e.clientX,e.clientY);drag=true;
      for(var i=0;i<ZONES.length;i++){var z=ZONES[i];if(Math.hypot(p.x-z.hx,p.y-z.hy)<18){tgt={x:z.hx,y:z.hy+16,talk:z};return;}}tgt={x:p.x,y:p.y};});
    cv.addEventListener("pointermove",function(e){if(drag&&tgt&&!tgt.talk){var p=toWorld(e.clientX,e.clientY);tgt.x=p.x;tgt.y=p.y;}});
    window.addEventListener("pointerup",function(){drag=false;});
    var padA=false;
    function pad(){var ps=navigator.getGamepads?navigator.getGamepads():[],p=null;for(var i=0;ps&&i<ps.length;i++)if(ps[i]){p=ps[i];break;}if(!p)return{x:0,y:0};
      var a=p.buttons[0]&&p.buttons[0].pressed;if(a&&!padA){if(pan.classList.contains("on"))closeZone();else act();}padA=a;
      var x=p.axes[0]||0,y=p.axes[1]||0;if(p.buttons[14]&&p.buttons[14].pressed)x=-1;if(p.buttons[15]&&p.buttons[15].pressed)x=1;if(p.buttons[12]&&p.buttons[12].pressed)y=-1;if(p.buttons[13]&&p.buttons[13].pressed)y=1;
      if(Math.hypot(x,y)<0.25)return{x:0,y:0};return{x:x,y:y};}
    function near(){for(var i=0;i<ZONES.length;i++){var z=ZONES[i];if(Math.hypot(me.x-z.hx,me.y-z.hy)<30)return z;}return null;}
    /* ---- update and draw ---- */
    function camXY(){function cl(v,view,world){return view>=world?world/2:Math.max(view/2,Math.min(world-view/2,v));}return{x:cl(me.x,VW,WW),y:cl(me.y-10,VH,WH)};}
    var last=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);var dt=Math.min(0.05,(now-last)/1000);last=now;
      var p=pad(),mx=(keys.r?1:0)-(keys.l?1:0)+p.x+joy.x,my=(keys.d?1:0)-(keys.u?1:0)+p.y+joy.y;if(mx||my)tgt=null;
      if(tgt&&!talkTo){var dx=tgt.x-me.x,dy=tgt.y-me.y,d=Math.hypot(dx,dy);if(d<3){if(tgt.talk){var tz=tgt.talk;tgt=null;openZone(tz);}else tgt=null;}else{mx=dx/d;my=dy/d;}}
      if(talkTo){mx=my=0;}
      var m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;}var sp=78*dt,nx=me.x+mx*sp,ny=me.y+my*sp;
      if(free(nx,ny)){me.x=nx;me.y=ny;}else if(free(nx,me.y))me.x=nx;else if(free(me.x,ny))me.y=ny;else if(tgt)tgt=null;
      if(m>0.1){trail.push({x:me.x,y:me.y});if(trail.length>400)trail.shift();}
      /* the partner follows a few steps behind */
      var back=trail.length>14?trail[trail.length-14]:null;if(back){var fx=back.x-pal.x,fy=back.y-pal.y,fd=Math.hypot(fx,fy);if(fd>1){var s2=Math.min(fd,Math.max(78,fd*4)*dt);pal.x+=fx/fd*s2;pal.y+=fy/fd*s2;}}
      /* the partner's lines: entering a zone for the first time */
      var z=zoneAt(me.x,me.y);if(z&&z!==lastZone&&!ST.seen[z.id]){ST.seen[z.id]=1;save();line("partner",{race:"Look at those karts go! Let's find the marshal.",arcade:"So many machines. The attendant can show us round.",vr:"VR pods! The guide's by the door."}[z.id],3400);}lastZone=z;
      if(sayT&&now>sayT){say.style.display="none";sayT=0;}
      draw(now);}
    function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function draw(now){var cam=camXY(),ox=Math.round(VW/2-cam.x),oy=Math.round(VH/2-cam.y);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle="#0b0814";g.fillRect(0,0,cv.width,cv.height);g.setTransform(PX,0,0,PX,ox*PX,oy*PX);
      /* floors */
      var P=PLAZA;for(var y=P[1];y<P[1]+P[3];y+=16)for(var x=P[0];x<P[0]+P[2];x+=16)R(x,y,16,16,((x+y)/16)%2?"#2a2440":"#322a4c");
      R(296,WH-14,48,14,"#4a4658");for(var st=0;st<3;st++)R(296,WH-14+st*4,48,1,"#6a6680");   /* the stairs from the subway */
      var A=ZONES[1].box;for(y=A[1];y<A[1]+A[3];y+=16)for(x=A[0];x<A[0]+A[2];x+=16)R(x,y,16,16,((x+y)/16)%2?"#1c1232":"#241640");
      var V=ZONES[2].box;R(V[0],V[1],V[2],V[3],"#140e26");for(y=V[1];y<V[1]+V[3];y+=12)R(V[0],y,V[2],1,"#2a1a50");for(x=V[0];x<V[0]+V[2];x+=12)R(x,V[1],1,V[3],"#2a1a50");
      var Q=ZONES[0].box;R(Q[0],Q[1],Q[2],Q[3],"#3a3a3a");R(Q[0]+4,Q[1]+4,Q[2]-8,Q[3]-8,"#454545");
      /* the raceway: a track loop round the infield, karts lapping it */
      R(524,180,64,128,"#3a7a3a");R(522,178,68,2,"#ffffff");R(522,308,68,2,"#ffffff");for(var k=0;k<8;k++){R(522,180+k*16,2,8,k%2?"#E8505B":"#ffffff");R(588,180+k*16,2,8,k%2?"#ffffff":"#E8505B");}
      for(var c=0;c<6;c++)R(468+c*6,160+(c%2)*3,6,3,c%2?"#14102a":"#ffffff");
      [["#E8505B",0],["#3DB2FF",0.33],["#4CC38A",0.66]].forEach(function(kt){var u=((now/9000+kt[1])%1),L=2*(96+176),d=u*L,kx,ky;   /* round the loop */
        if(d<96){kx=500+(d/96)*112;ky=164;}else if(d<272){kx=612;ky=164+(d-96);}else if(d<368){kx=612-(d-272)/96*112;ky=340;}else{kx=500;ky=340-(d-368);}
        R(kx-5,ky-3,10,6,kt[0]);R(kx-3,ky-5,6,2,"#ffffff");R(kx-6,ky-4,2,2,"#14102a");R(kx+4,ky-4,2,2,"#14102a");R(kx-6,ky+2,2,2,"#14102a");R(kx+4,ky+2,2,2,"#14102a");});
      R(584,128,48,40,"#2a2440");R(584,128,48,6,"#F5C518");R(592,142,32,26,"#14102a");   /* the garage */
      /* the arcade machines, one per kind of game */
      var cols=["#3DF2FF","#FF3DA8","#B6FF3D","#FFE83D","#FF8A3D","#B98CFF"];for(var i=0;i<6;i++){var x0=212+i*37;R(x0,40,28,26,"#2a2440");R(x0+3,43,22,12,cols[i]);R(x0+4,44,20,10,"#0b0814");for(var q=0;q<5;q++)R(x0+6+q*3,51-((q*3+i+Math.floor(now/250))%5),2,3,cols[i]);R(x0,38,28,3,cols[i]);R(x0+6,58,16,3,"#3a3458");}
      /* the VR pods */
      [[40,180],[120,180],[40,270],[120,270]].forEach(function(pp,i){var glow=0.5+0.5*Math.sin(now/400+i);for(var yy=0;yy<20;yy++){var hw=Math.round(Math.sqrt(Math.max(0,400-(20-yy)*(20-yy))));R(pp[0]-hw,pp[1]-20+yy,hw*2,1,yy%4===0?"#8E5CF0":"#5a2ab0");}R(pp[0]-20,pp[1],40,8,"#3a1a7a");R(pp[0]-6,pp[1]-10,12,10,glow>0.5?"#B98CFF":"#6a3ad0");});
      /* the fountain */
      R(300,234,40,30,"#3a3458");R(304,238,32,22,"#2a6a9a");for(var w=0;w<4;w++)R(306+((w*9+Math.floor(now/180))%28),240+w*5,4,1,"#7ab8e0");R(318,226,4,14,"#9ad0f0");
      /* the zone signs */
      ZONES.forEach(function(z){var sx=z.id==="race"?548:z.id==="arcade"?320:92,sy=z.id==="race"?120:z.id==="arcade"?20:136,w=ART.pixText?z.l.length*6+8:60;R(sx-w/2,sy-2,w,12,"#0b0814");R(sx-w/2,sy-2,w,1,z.c);if(ART.pixText)ART.pixText(g,z.l,sx,sy,1,z.c,"center");
        if(ST.done[z.id]){R(sx+w/2+2,sy-2,10,10,"#4CC38A");R(sx+w/2+4,sy+3,2,2,"#fff");R(sx+w/2+6,sy+1,2,4,"#fff");}});
      /* people, sorted by feet */
      var L=[{x:me.x,y:me.y,o:me,L:lk("you")},{x:pal.x,y:pal.y,o:pal,L:lk("partner")}];ZONES.forEach(function(z){L.push({x:z.hx,y:z.hy,L:hostLook[z.id],host:z});});
      L.sort(function(a,b){return a.y-b.y;});
      L.forEach(function(e){if(!e.L)return;var st={dir:0};if(e.o){var wk=ART.walkStep(e.o.w,e.x,e.y,now,1);if(wk){var wp=ART.walkPose(wk);st={dir:wk.face|0,legL:wp.legL,legR:wp.legR,legLenL:wp.legLenL,legLenR:wp.legLenR,armL:wp.armL,armR:wp.armR,lenL:wp.lenL,lenR:wp.lenR,bob:wp.bob};e.o.dir=wk.face|0;}else st={dir:e.o.dir|0};}
        if(ART.footShadow)ART.footShadow(g,e.x,e.y,1,0);ART.drawChar(g,e.x,e.y-2,1,e.L,st);
        if(e.host&&!ST.done[e.host.id]){var by=e.y-34+Math.round(Math.sin(now/250)*2);R(e.x-4,by,8,9,"#F5C518");R(e.x-1,by+1,2,4,"#14102a");R(e.x-1,by+6,2,2,"#14102a");}});   /* a ! over hosts you haven't finished */
      var nz=near();actB.classList.toggle("on",!!nz&&!talkTo);if(nz&&!talkTo){var bx=nz.hx,by2=nz.hy-46;R(bx-22,by2,44,12,"#0b0814");R(bx-22,by2,44,1,"#F5C518");if(ART.pixText)ART.pixText(g,"TALK E",bx,by2+3,1,"#fff","center");}
      g.setTransform(1,0,0,1,0,0);}
    if(!ST.seen.start){ST.seen.start=1;save();setTimeout(function(){line("partner",document.body.classList.contains("touch")?"Talk to the host in each zone. Use the stick to walk, Talk when you're next to them.":"Talk to the host in each zone. Arrows or WASD to walk, E to talk.",5200);},500);}
    raf=requestAnimationFrame(frame);
    /* back from a game: stand by that zone's host; finish the zone if every group's been played */
    var at=(new URLSearchParams(location.search)).get("at");ZONES.forEach(function(z){if(z.id!==at)return;me.x=pal.x=z.hx;me.y=z.hy+26;pal.x+=18;
      var all=z.cards.every(function(cd){return ST.cards[z.id+":"+cd.id];});if(all&&!ST.done[z.id]){talkTo=z;closeZone();}
      else{var left=z.cards.filter(function(cd){return !ST.cards[z.id+":"+cd.id];}).length;setTimeout(function(){line(z.host,left?"Nice! "+left+" more group"+(left===1?"":"s")+" to go here.":"Welcome back!",3200);},400);}});
    try{if(at)history.replaceState(null,"",location.pathname+"?hub");}catch(e){}
    if(allDone())setTimeout(finish,400);
    window.ukHub={me:me,pal:pal,go:function(x,y){me.x=x;me.y=y;},near:function(){var z=near();return z&&z.id;},open:function(id){ZONES.forEach(function(z){if(z.id===id)openZone(z);});},close:closeZone,state:function(){return JSON.parse(JSON.stringify(ST));},finish:finish};
  }
  function reset(){try{localStorage.removeItem("uk_story_hub");}catch(e){}ST={done:{},seen:{},cards:{}};}
  return{start:start,reset:reset,ZONES:ZONES};
})();
