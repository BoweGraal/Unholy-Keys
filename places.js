/* ============================================================
   THE ARCADE and THE GARAGE (places.html?p=arcade / ?p=garage), walkable rooms built on world.js like the instrument shop.
   Menu > Shop picks between the three.
   - Arcade: the CAPSULE MACHINE (1 prize token a go: a ball rolls out with a random prize item for your bag) and the
     PRIZE COUNTER (the free dance unlocks, bought outright with golden notes).
   - Stage shop (?p=stage): stage effects, performer powers and stage looks for golden notes (the performer track pays them).
   Notes come in colours (perf.js): the prize counter takes PINK (dancing), the garage BLUE (kart games).
   - Garage: looks for your kart, bought with blue notes and equipped here: paint, rims, trail. A kart up on the lift
     shows what you've got on. Looks only, nothing changes how it drives (kart.js KART.KIT).
   ============================================================ */
(function(){
  var P=(/[?&]p=(\w+)/.exec(location.search)||[])[1]||"arcade";
  var W=null,look=null,KEYKIT="uk_kit";
  function notes(c){return window.UKPERF?(UKPERF.notesOf?UKPERF.notesOf(c||"gold"):UKPERF.notes()):0;}
  var NCOL={gold:"#F5C518",pink:"#FF3DA8",blue:"#3DF2FF",purple:"#B98CFF"};
  function nb(c,n){return '<b style="color:'+NCOL[c]+'">'+n+' '+(c==="gold"?"golden":c)+' note'+(n===1?'':'s')+' ♪</b>';}
  function tokens(){return window.UKINV?UKINV.count("token"):0;}
  function lvl(){return window.UKPERF?UKPERF.level():0;}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

  /* ================= THE ARCADE ================= */
  /* the capsule machine's prizes: the bag toys, each with a weight (bigger = more common) and the performer level it comes in at */
  var CAPS=[{id:"trampoline",w:30,lv:0},{id:"vr_headset",w:14,lv:0},{id:"toy_car",w:14,lv:2},{id:"boombox",w:12,lv:3},{id:"couch",w:9,lv:4},{id:"jump_rope",w:10,lv:5},{id:"toy_heli",w:7,lv:6},{id:"glow_sticks",w:6,lv:8},{id:"disco_ring",w:7,lv:0},{id:"note_halo",w:7,lv:0},{id:"spark_trail",w:6,lv:2},{id:"laser_hands",w:4,lv:4}];   /* the last four: jam room gear (gear.js) */
  var COUNTER=[{id:"lighter",cost:1},{id:"roller_blades",cost:2},{id:"skateboard",cost:2},{id:"fedora",cost:3},{id:"zombie_mask",cost:3},{id:"light_shoes",cost:4}];   /* pink notes (from dancing) */
  var BALLC=["#FF3DA8","#3DF2FF","#F5C518","#9cff4a","#B98CFF","#FF8A3D"];
  function item(id){return window.UKINV&&UKINV.ITEMS[id]||{l:id};}
  function pool(){return CAPS.slice();}   /* every prize is in the machine (it used to fill up with your performer level; that track is music only now) */
  /* one go: a random prize by weight. Something you can only have one of and already have: it tries again (twice), then a trampoline */
  function pull(){var pl=pool(),tot=0;pl.forEach(function(c){tot+=c.w;});
    for(var tries=0;tries<3;tries++){var r=Math.random()*tot,pick=pl[0];for(var i=0;i<pl.length;i++){r-=pl[i].w;if(r<=0){pick=pl[i];break;}}var it=item(pick.id);if(!(it.stack>1)&&window.UKINV&&UKINV.has(pick.id)&&tries<2)continue;return pick.id;}return "trampoline";}
  var MACH={x:96,y:84},DESK={x:228,y:84};
  var anim=null;   /* the capsule coming out: {t0, id, col} */
  function capsulePanel(){var tk=tokens(),pl=pool();
    var h='<h2 style="color:#FF3DA8">🎰 Capsule machine</h2><p class="sub">1 prize token a go: turn the crank and a capsule rolls out with a random prize for your bag. You have <b style="color:#F5C518">'+tk+' token'+(tk===1?'':'s')+'</b>.</p>'+
      '<canvas id="capCv" width="240" height="200" style="position:static!important;height:auto!important;inset:auto!important;display:block;margin:0 auto 10px;image-rendering:pixelated;width:min(320px,80vw);background:#0b0814;border:3px solid #000"></canvas>'+
      '<div id="capOut" style="min-height:44px;text-align:center;font:13px Silkscreen,monospace"></div>'+
      '<div style="text-align:center"><button data-a="crank" style="background:#FF3DA8"'+(tk<1?" disabled":"")+'>Turn the crank · 1 token</button></div>'+
      '<p class="sub" style="margin-top:10px">In the machine: '+pl.map(function(c){return esc(item(c.id).l);}).join(", ")+'.'+' Win tokens in Minigame Music Shows and Key Quest.</p>';
    W.panel(h,{onClick:function(a){if(a==="crank")crank();}});setTimeout(drawCap,0);}
  function crank(){if(anim&&!anim.done)return;if(!window.UKINV||tokens()<1){W.toast("No prize tokens: win some in Minigame Music Shows or Key Quest");return;}
    UKINV.take("token",1);var id=pull();anim={t0:performance.now(),id:id,col:BALLC[Math.floor(Math.random()*BALLC.length)],done:false};W.chip();
    var b=document.querySelector('#uw [data-a="crank"]');if(b)b.disabled=true;var o=document.getElementById("capOut");if(o)o.textContent="";
    setTimeout(function(){var r=UKINV.add(id,1),it=item(id);anim.done=true;var o2=document.getElementById("capOut");
      if(o2)o2.innerHTML='<canvas id="capIc" style="position:static!important;inset:auto!important;width:48px;height:48px;image-rendering:pixelated;vertical-align:middle"></canvas> <b style="color:#FFE83D">'+esc(it.l)+'!</b>'+(r&&r.ok?(r.isNew?' <span style="color:#9cff4a">NEW</span>':' (you have '+r.n+')'):' <span style="color:#bdb3e6">(you already have one)</span>')+'<br><span style="font:11px Tiny5,monospace;color:#bdb3e6">'+esc(it.desc||"")+'</span>';
      try{var ic=document.getElementById("capIc");if(ic&&it.icon)UKINV.icon(ic,it.icon,4);}catch(e){}
      var b2=document.querySelector('#uw [data-a="crank"]');if(b2){b2.disabled=tokens()<1;b2.textContent=tokens()<1?"Out of tokens":"Again · 1 token";}W.toast("🎁 "+it.l);W.chip();},2600);}
  /* the machine, big, in the panel: a glass dome of capsules, the crank turning, a ball rolling down the chute and popping open */
  function drawCap(){var cv=document.getElementById("capCv");if(!cv)return;requestAnimationFrame(drawCap);var g=cv.getContext("2d"),now=performance.now(),R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    g.clearRect(0,0,240,200);R(0,170,240,30,"#1a1430");
    var k=anim?Math.min(1,(now-anim.t0)/2600):1,turning=anim&&!anim.done&&k<0.4;
    /* body */
    R(70,100,100,72,"#000");R(72,102,96,68,"#E8505B");R(72,102,96,6,"#ff8a8a");R(76,140,30,22,"#000");R(78,142,26,18,"#2a1f3a");   /* the chute */
    /* dome */
    g.fillStyle="#000";g.beginPath();g.arc(120,64,46,Math.PI,0);g.lineTo(166,100);g.lineTo(74,100);g.closePath();g.fill();g.fillStyle="#cfefff";g.globalAlpha=0.18;g.beginPath();g.arc(120,64,43,Math.PI,0);g.lineTo(163,98);g.lineTo(77,98);g.closePath();g.fill();g.globalAlpha=1;
    for(var i=0;i<22;i++){var bx=84+(i*37%72),by=96-((i*23)%34)-(i>14?12:0),jig=turning?Math.sin(now/40+i)*2:0;g.fillStyle=BALLC[i%6];g.beginPath();g.arc(bx+jig,by,6,0,7);g.fill();g.fillStyle="rgba(255,255,255,.5)";g.fillRect(bx+jig-3,by-4,2,2);}
    g.fillStyle="rgba(255,255,255,.35)";g.fillRect(92,34,4,30);   /* the glass shine */
    /* crank */
    var ca=anim&&!anim.done?Math.min(1,k/0.4)*Math.PI*2:0;R(128,128,24,24,"#000");R(130,130,20,20,"#F5C518");var cx=140,cy=140;g.strokeStyle="#000";g.lineWidth=5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ca-1.57)*14,cy+Math.sin(ca-1.57)*14);g.stroke();g.strokeStyle="#fff";g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ca-1.57)*14,cy+Math.sin(ca-1.57)*14);g.stroke();
    try{ART.pixText(g,"1 TOKEN",120,112,1,"#fff","center","#000");}catch(e){}
    /* the capsule: drops out of the chute, rolls across the floor, bounces, pops open */
    if(anim&&k>=0.4){var u=(k-0.4)/0.6,x=91+u*90,y=160+Math.abs(Math.sin(u*Math.PI*3))*-14*(1-u)+(u>0.05?10:0),open=anim.done||u>0.92;
      if(!open){g.fillStyle="#000";g.beginPath();g.arc(x,y,11,0,7);g.fill();g.fillStyle=anim.col;g.beginPath();g.arc(x,y,9,Math.PI,0);g.fill();g.fillStyle="#f2efe8";g.beginPath();g.arc(x,y,9,0,Math.PI);g.fill();R(x-9,y-1,18,2,"#000");}
      else{var t=Math.min(1,(now-anim.t0-2400)/400);g.fillStyle=anim.col;g.beginPath();g.arc(x-6-t*8,y-4-t*6,9,Math.PI,0);g.fill();g.fillStyle="#f2efe8";g.beginPath();g.arc(x+6+t*8,y+2,9,0,Math.PI);g.fill();
        for(var s=0;s<10;s++){var a=s/10*Math.PI*2;R(x+Math.cos(a)*(8+t*22),y-8+Math.sin(a)*(6+t*16),3,3,BALLC[s%6]);}}}}
  function counterPanel(){var n=notes("pink");
    var rows=COUNTER.map(function(c){var it=item(c.id),have=window.UKINV&&UKINV.has(c.id),lock=false;return'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #2a2244"><canvas data-ic="'+c.id+'" style="position:static!important;inset:auto!important;width:36px;height:36px;image-rendering:pixelated;flex:none"></canvas><div style="flex:1"><b>'+esc(it.l)+'</b><br><span style="font:11px Tiny5,monospace;color:#bdb3e6">'+esc(it.desc||"")+'</span></div>'+
      (have?'<button disabled style="background:#4CC38A">✓ Yours</button>':lock?'<button disabled>Level '+c.lv+'</button>':'<button data-a="buy:'+c.id+'" style="background:#FF3DA8"'+(n<c.cost?" disabled":"")+'>'+c.cost+' ♪</button>')+'</div>';}).join("");
    W.panel('<h2 style="color:#FF3DA8">🎟 Prize counter</h2><p class="sub">Free dance unlocks and jam room gear, bought with pink notes: win a rhythm or dance round for one, or play three. You have '+nb("pink",n)+'.</p>'+rows,{onClick:function(a){if(a.indexOf("buy:")===0)buyCounter(a.slice(4));}});
    setTimeout(function(){document.querySelectorAll('#uw canvas[data-ic]').forEach(function(cv){var it=item(cv.getAttribute("data-ic"));try{if(it.icon)UKINV.icon(cv,it.icon,3);}catch(e){}});},0);}
  function buyCounter(id){var c=COUNTER.filter(function(q){return q.id===id;})[0];if(!c||!window.UKPERF||!window.UKINV)return;if(UKINV.has(id)){counterPanel();return;}
    var r=UKPERF.spendC("arcade:"+id,c.cost,"pink");if(!r.ok){W.toast(r.why==="notes"?"Not enough pink notes: win or play rhythm and dance rounds":"Already yours");counterPanel();return;}UKINV.add(id,1);W.toast(item(id).cat==="gear"?"✨ "+item(id).l+": put it on with the Gear button in the jam room":"🕺 "+item(id).l+": a new free dance!");W.chip();counterPanel();}
  function arcade(){var w=320,h=220;
    var spots=[{x:MACH.x,y:MACH.y+20,r:26,label:"Play",k:"cap"},{x:DESK.x,y:DESK.y+20,r:30,label:"Shop",k:"desk"}];
    var cabs=[[24,150],[56,150],[264,150],[296,150]];
    return{title:"🕹 Arcade",chip:function(){return "🪙 "+tokens()+" · ♪ "+notes("pink")+" pink";},w:w,h:h,view:210,bg:"#0b0814",start:{x:w/2,y:h-20,dir:2},spots:spots,
      solid:function(x,y){if(y<52)return true;if(Math.abs(x-MACH.x)<22&&y>MACH.y-30&&y<MACH.y+12)return true;if(y>DESK.y-14&&y<DESK.y+10&&Math.abs(x-DESK.x)<42)return true;for(var i=0;i<cabs.length;i++)if(Math.abs(x-cabs[i][0])<11&&y>cabs[i][1]-14&&y<cabs[i][1]+4)return true;return false;},
      onAct:function(s){if(s.k==="cap")capsulePanel();else counterPanel();},
      floor:function(g,now,api){var R=api.R;R(0,0,w,h,"#140d24");for(var yy=52;yy<h;yy+=10)for(var xx=0;xx<w;xx+=10){var q=((xx+yy)/10|0)%7;if(q===0)R(xx+3,yy+3,2,2,"#FF3DA8");else if(q===3)R(xx+5,yy+6,2,2,"#3DF2FF");else if(q===5)R(xx+2,yy+7,2,1,"#F5C518");}   /* the arcade carpet: dark, with neon flecks */
        R(0,0,w,52,"#1d1433");for(var i=0;i<w;i+=16)R(i,46,8,6,(i/16)%2?"#FF3DA8":"#3DF2FF");try{ART.pixText(g,"ARCADE",w/2,16,2,"#FFE83D","center","#000");}catch(e){}
        R(w/2-14,h-5,28,5,"#7F77DD");},
      things:function(now,api){var R=api.R,nr=api.near();var out=[];
        out.push({y:MACH.y+10,draw:function(g){var n=nr&&nr.k==="cap";R(MACH.x-20,MACH.y-4,40,18,"#000");R(MACH.x-18,MACH.y-2,36,14,"#E8505B");R(MACH.x-12,MACH.y+4,8,7,"#2a1f3a");
          g.fillStyle="#000";g.beginPath();g.arc(MACH.x,MACH.y-12,18,Math.PI,0);g.lineTo(MACH.x+18,MACH.y-3);g.lineTo(MACH.x-18,MACH.y-3);g.closePath();g.fill();
          for(var i=0;i<9;i++){g.fillStyle=BALLC[i%6];g.fillRect(MACH.x-13+(i*7%26),MACH.y-8-((i*5)%14),5,5);}g.fillStyle="rgba(255,255,255,.4)";g.fillRect(MACH.x-10,MACH.y-24,2,10);R(MACH.x+6,MACH.y+3,6,6,"#F5C518");
          try{ART.pixText(g,"CAPSULES",MACH.x,MACH.y+16,1,n?"#FFE83D":"#fff","center","#000");}catch(e){}}});
        out.push({y:DESK.y+6,draw:function(g){var n=nr&&nr.k==="desk";R(DESK.x-44,DESK.y-30,88,22,"#2a2244");for(var s=0;s<4;s++){var cx=DESK.x-33+s*22;R(cx-6,DESK.y-27,12,12,"#000");try{var it=item(COUNTER[s].id);if(it.icon){var ic=document.createElement("canvas");}}catch(e){}R(cx-5,DESK.y-26,10,10,["#E8505B","#26222F","#7ab870","#3DF2FF"][s]);}
          R(DESK.x-44,DESK.y-8,88,14,"#000");R(DESK.x-42,DESK.y-6,84,10,"#7a4f2a");R(DESK.x-42,DESK.y-6,84,2,"#a86a3a");try{ART.pixText(g,"PRIZES",DESK.x,DESK.y+10,1,n?"#FFE83D":"#fff","center","#000");}catch(e){}}});
        cabs.forEach(function(c,ci){out.push({y:c[1],draw:function(g){R(c[0]-10,c[1]-30,20,32,"#000");R(c[0]-9,c[1]-29,18,30,["#3a2a6a","#5a1f3a","#1f4a5a","#4a3a1a"][ci]);var fl=Math.floor(now/(300+ci*70))%2;R(c[0]-7,c[1]-26,14,10,fl?"#3DF2FF":"#FF3DA8");R(c[0]-6,c[1]-12,12,3,"#26222F");R(c[0]-4,c[1]-13,2,2,"#E8505B");R(c[0]+2,c[1]-13,2,2,"#F5C518");}});});
        return out;}};}

  /* ================= THE GARAGE ================= */
  function kit(){try{var k=JSON.parse(localStorage.getItem(KEYKIT)||"null");return k&&typeof k==="object"?k:{};}catch(e){return{};}}
  function setKit(k){try{localStorage.setItem(KEYKIT,JSON.stringify(k));}catch(e){}}
  var STATIONS=[{k:"paint",l:"Paint booth",x:64,y:90,c:"#FF3DA8"},{k:"rim",l:"Rim rack",x:160,y:70,c:"#e8ecf4"},{k:"trail",l:"Exhaust bench",x:256,y:90,c:"#FF8A3D"}];
  var LIFT={x:160,y:150};
  function partKey(kind,id){return "garage:"+kind+":"+id;}
  function garagePanel(st){var KIT=window.KART&&KART.KIT;if(!KIT){W.toast("The garage is closed right now");return;}var L=KIT[st.k],cur=kit()[st.k==="paint"?"p":st.k==="rim"?"r":"t"]||"",n=notes("blue"),fk=st.k==="paint"?"p":st.k==="rim"?"r":"t";
    var rows='<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #2a2244"><div style="flex:1"><b>'+(st.k==="paint"?"Team colour / your colour":"None")+'</b></div>'+(cur?'<button data-a="eq:">Use</button>':'<button disabled style="background:#4CC38A">✓ On</button>')+'</div>'+
      L.map(function(p){var own=window.UKPERF&&UKPERF.has(partKey(st.k,p.id)),on=cur===p.id,sw=p.c?'<i style="display:inline-block;width:22px;height:22px;border:2px solid #000;background:'+p.c+';vertical-align:middle"></i> ':'';
        return'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #2a2244"><div style="flex:1">'+sw+'<b>'+esc(p.l)+'</b></div>'+(on?'<button disabled style="background:#4CC38A">✓ On</button>':own?'<button data-a="eq:'+p.id+'" style="background:#B6FF3D">Put it on</button>':'<button data-a="buy:'+p.id+'" style="background:#3DF2FF"'+(n<1?" disabled":"")+'>1 ♪</button>')+'</div>';}).join("");
    W.panel('<h2 style="color:'+st.c+'">'+esc(st.l)+'</h2><p class="sub">'+(st.k==="paint"?"Your kart's body colour in Mars Rally (team games keep the team's colour).":st.k==="rim"?"Wheels that shine (glowing ones pulse). Everyone sees them.":"What streams out behind your kart. Everyone sees it.")+' Looks only: nothing changes how it drives. Blue notes come from kart games (win a round for one, or play three). You have '+nb("blue",n)+'.</p><canvas id="gPrev" width="220" height="120" style="position:static!important;height:auto!important;inset:auto!important;display:block;margin:0 auto 8px;background:#2a2a30;border:3px solid #000;width:min(300px,80vw);image-rendering:pixelated"></canvas>'+rows,
      {onClick:function(a){var k2=kit();if(a.indexOf("eq:")===0){k2[fk]=a.slice(3);setKit(k2);W.toast(a.slice(3)?"On your kart":"Taken off");garagePanel(st);}
        else if(a.indexOf("buy:")===0){var id=a.slice(4),r=UKPERF.spendC(partKey(st.k,id),1,"blue");if(!r.ok){W.toast(r.why==="notes"?"Not enough blue notes: win or play kart rounds":"Already yours");}else{k2[fk]=id;setKit(k2);W.toast("Bought and put on!");}W.chip();garagePanel(st);}}});
    setTimeout(prevLoop,0);}
  var curG=null;function avatar(x,y,v,isMe,s,pose,noName,dir){if(!curG)return;try{ART.drawChar(curG,x,y,s,look,{dir:dir|0,armL:pose[0],armR:pose[1],legL:pose[2],legR:pose[3]});}catch(e){}}
  function kartDraw(g,x,y,a,z){if(!window.KART)return;curG=g;try{KART.preview(g,x,y,a,{color:"#7F77DD",look:look,name:"",kit:window.KART.kitClean(kit())},z,0,{avatar:avatar});}catch(e){}curG=null;}
  function prevLoop(){var cv=document.getElementById("gPrev");if(!cv)return;requestAnimationFrame(prevLoop);var g=cv.getContext("2d");g.imageSmoothingEnabled=false;g.fillStyle="#2a2a30";g.fillRect(0,0,220,120);g.fillStyle="#34343c";for(var i=0;i<220;i+=20)g.fillRect(i,96,10,24);
    var a=performance.now()/1400;kartDraw(g,110,70,a,2.4);}
  function garage(){var w=320,h=220;
    var spots=STATIONS.map(function(s){return{x:s.x,y:s.y+18,r:26,label:"Look",st:s};});
    return{title:"🔧 Garage",chip:function(){return "♪ "+notes("blue")+" blue";},w:w,h:h,view:210,bg:"#121216",start:{x:w/2,y:h-18,dir:2},spots:spots,
      solid:function(x,y){if(y<46)return true;for(var i=0;i<STATIONS.length;i++){var s=STATIONS[i];if(Math.abs(x-s.x)<20&&y>s.y-18&&y<s.y+8)return true;}if(Math.abs(x-LIFT.x)<26&&Math.abs(y-LIFT.y)<12)return true;return false;},
      onAct:function(s){garagePanel(s.st);},
      floor:function(g,now,api){var R=api.R;R(0,0,w,h,"#3a3a42");for(var yy=46;yy<h;yy+=24)for(var xx=0;xx<w;xx+=24)R(xx,yy,23,23,((xx+yy)/24|0)%2?"#404049":"#3c3c45");
        g.fillStyle="rgba(0,0,0,.25)";g.fillRect(40,140,30,12);g.fillRect(220,180,40,10);   /* oil stains */
        R(0,0,w,46,"#26262c");for(var i=6;i<w;i+=30){R(i,12,22,26,"#4a4a54");R(i+2,14,4,10,"#8a8a96");R(i+8,16,3,14,"#c9cfdc");R(i+14,13,5,6,"#E8505B");}   /* the tool wall */
        try{ART.pixText(g,"GARAGE",w/2,4,2,"#F5C518","center","#000");}catch(e){}
        R(LIFT.x-30,LIFT.y-2,60,10,"#000");R(LIFT.x-28,LIFT.y,56,6,"#F5C518");for(var s2=0;s2<56;s2+=8)R(LIFT.x-28+s2,LIFT.y,4,6,"#000");R(w/2-14,h-5,28,5,"#7F77DD");},
      things:function(now,api){var R=api.R,nr=api.near(),out=[];
        STATIONS.forEach(function(s){out.push({y:s.y+6,draw:function(g){var n=nr&&nr.st===s;R(s.x-20,s.y-18,40,26,"#000");R(s.x-19,s.y-17,38,24,"#2a2a34");
          if(s.k==="paint"){for(var i=0;i<6;i++)R(s.x-16+i*6,s.y-12,5,9,["#FF3DA8","#9cff4a","#F5C518","#c9cfdc","#8a4dff","#FF8A3D"][i]);}
          else if(s.k==="rim"){for(var j=0;j<4;j++){g.fillStyle="#000";g.beginPath();g.arc(s.x-12+j*8,s.y-7,4,0,7);g.fill();g.fillStyle=["#e8ecf4","#F5C518","#FF3DA8","#3DF2FF"][j];g.fillRect(s.x-13+j*8,s.y-8,2,2);}}
          else{R(s.x-14,s.y-10,22,6,"#8a8a96");R(s.x+8,s.y-12,6,10,"#5a5a64");var fl=Math.floor(now/120)%3;R(s.x+14,s.y-9,3+fl,3,"#FF8A3D");}
          try{ART.pixText(g,s.l.toUpperCase(),s.x,s.y+10,1,n?"#FFE83D":"#fff","center","#000");}catch(e){}}});});
        out.push({y:LIFT.y+4,draw:function(g){kartDraw(g,LIFT.x,LIFT.y-6,Math.PI*0.15+Math.sin(now/2400)*0.4,1);}});   /* your kart, on the lift, showing what's on it */
        return out;}};}

  /* ================= THE STAGE SHOP (Brian, Dec 17) =================
     everything the performer track used to unlock by level, bought here with golden notes: stage effects (lights, weather,
     scenes, crowd effects), performer powers, and stage looks (dance floors, stages). "Coming soon" ones are listed, not sold */
  var BOOTHS=[{k:"fx",l:"Effects",x:70,y:96,c:"#FF3DA8",kinds:/Lighting|Weather|Scene|Crowd/,d:"Lights, weather, scenes and crowd effects for your shows."},
    {k:"pw",l:"Powers",x:160,y:110,c:"#F5C518",kinds:/Power/,d:"Performer powers: buttons you press while you play."},
    {k:"lk",l:"Stage looks",x:250,y:96,c:"#3DF2FF",kinds:/Dance floor|Stage/,d:"Dance floors and stages."}];
  function boothItems(b){return window.UKPERF&&UKPERF.SHOP?UKPERF.SHOP.filter(function(it){var k=it.kind.split(",")[0].trim();return b.kinds.test(k);}):[];}
  function stagePanel(b){var n=notes("gold"),L=boothItems(b);
    var rows=L.map(function(it){var own=UKPERF.stageOwned(it.id);return'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #2a2244"><div style="flex:1"><b>'+esc(it.label)+'</b><br><span style="font:11px Tiny5,monospace;color:#bdb3e6">'+esc(it.kind)+(it.soon?' · coming soon':'')+'</span></div>'+
      (own&&!it.soon?'<button disabled style="background:#4CC38A">✓ Yours</button>':it.soon?'<button disabled>Soon</button>':'<button data-a="buy:'+it.id+'" style="background:#F5C518"'+(n<it.cost?" disabled":"")+'>'+it.cost+' ♪</button>')+'</div>';}).join("");
    W.panel('<h2 style="color:'+b.c+'">🎤 '+esc(b.l)+'</h2><p class="sub">'+esc(b.d)+' Bought with golden notes: one every performer level (two on the extra ones). You have '+nb("gold",n)+'.</p>'+rows,{onClick:function(a){if(a.indexOf("buy:")===0){var r=UKPERF.buyStage(a.slice(4));W.toast(r.ok?"🎤 Yours: use it on stage":r.why==="notes"?"Not enough golden notes: perform to level up":r.why==="soon"?"Coming soon":"Already yours");W.chip();stagePanel(b);}}});}
  function stageShop(){var w=320,h=220;
    var spots=BOOTHS.map(function(b){return{x:b.x,y:b.y+20,r:28,label:"Shop",b:b};});
    return{title:"🎤 Stage shop",chip:function(){return "♪ "+notes("gold")+" golden";},w:w,h:h,view:210,bg:"#100a1e",start:{x:w/2,y:h-18,dir:2},spots:spots,
      solid:function(x,y){if(y<58)return true;for(var i=0;i<BOOTHS.length;i++){var b=BOOTHS[i];if(Math.abs(x-b.x)<22&&y>b.y-20&&y<b.y+8)return true;}return false;},
      onAct:function(s){stagePanel(s.b);},
      floor:function(g,now,api){var R=api.R;R(0,0,w,h,"#1a1230");for(var yy=58;yy<h;yy+=16)for(var xx=0;xx<w;xx+=16)R(xx,yy,15,15,((xx+yy)/16|0)%2?"#221838":"#1e1533");
        R(0,0,w,58,"#2a1f4a");R(0,50,w,8,"#000");R(0,52,w,4,"#7F77DD");   /* the stage edge */
        for(var i=0;i<6;i++){var lx=26+i*54,on=Math.floor(now/400+i)%3===0;R(lx-5,2,10,6,"#000");R(lx-3,8,6,4,on?["#FF3DA8","#3DF2FF","#F5C518"][i%3]:"#555");if(on){g.fillStyle=["rgba(255,61,168,.12)","rgba(61,242,255,.12)","rgba(245,197,24,.12)"][i%3];g.beginPath();g.moveTo(lx-3,12);g.lineTo(lx+3,12);g.lineTo(lx+18,50);g.lineTo(lx-18,50);g.closePath();g.fill();}}
        try{ART.pixText(g,"STAGE SHOP",w/2,22,2,"#FFE83D","center","#000");}catch(e){}R(w/2-14,h-5,28,5,"#7F77DD");},
      things:function(now,api){var R=api.R,nr=api.near(),out=[];
        BOOTHS.forEach(function(b){out.push({y:b.y+6,draw:function(g){var n=nr&&nr.b===b;R(b.x-22,b.y-20,44,28,"#000");R(b.x-20,b.y-18,40,24,"#2a2244");R(b.x-20,b.y-18,40,4,b.c);
          if(b.k==="fx"){for(var i=0;i<5;i++)R(b.x-15+i*7,b.y-10+(i%2)*3,4,4,["#FF3DA8","#3DF2FF","#F5C518","#9cff4a","#B98CFF"][i]);}
          else if(b.k==="pw"){R(b.x-8,b.y-12,16,12,"#000");R(b.x-6,b.y-10,12,8,Math.floor(now/300)%2?"#E8505B":"#ff8a8a");}
          else{for(var j=0;j<4;j++)R(b.x-16+j*8,b.y-12,7,7,j%2?"#3DF2FF":"#7F77DD");}
          try{ART.pixText(g,b.l.toUpperCase(),b.x,b.y+10,1,n?"#FFE83D":"#fff","center","#000");}catch(e){}}});});
        return out;}};}

  /* ================= start ================= */
  function start(){try{look=ART.looks.unpack(localStorage.getItem("uk_look"));}catch(e){}if(!look)try{look=ART.looks.random();}catch(e){}
    var o=P==="garage"?garage():P==="stage"?stageShop():arcade();o.look=look;o.actIdle="Look";o.back={label:"Venue",go:function(){location.href="venue.html?jam=1";}};
    /* the mat you come in on is the way out (Brian, Dec 18): an EXIT sign over it; tap Look on it, or walk back onto it, to go back to the jam room */
    var goOut=function(){location.href="venue.html?jam=1";},ex={x:o.w/2,y:o.h-20,r:18,dy:8,label:"Exit",exit:true};o.spots=(o.spots||[]).concat([ex]);
    var oa=o.onAct;o.onAct=function(sp){if(sp&&sp.exit){goOut();return;}if(oa)oa(sp);};
    var of=o.floor;o.floor=function(g,now,api){if(of)of(g,now,api);var R=api.R;R(o.w/2-17,o.h-8,34,8,"#7F77DD");R(o.w/2-17,o.h-8,34,1,"#B9B2FF");try{ART.pixText(g,"EXIT",o.w/2,o.h-6,1,Math.floor(now/500)%2?"#FFE83D":"#fff","center","#2a1f4a");}catch(e){}};
    W=WORLD.create(o);if(o.chip)W.chip();
    /* walking back onto the mat (after you've stepped off it) leaves too */
    var exArm=false;setInterval(function(){if(!W||!W.me)return;var d=Math.hypot(W.me.x-o.w/2,W.me.y-(o.h-12));if(d>36)exArm=true;else if(exArm&&d<9)goOut();},120);window.addEventListener("ukperf",function(){W.chip();});window.ukPlace=function(){return{p:P,notes:notes(),pink:notes("pink"),blue:notes("blue"),tokens:tokens(),me:{x:Math.round(W.me.x),y:Math.round(W.me.y)},near:W.near()&&W.near().label};};window.ukPlaceW=W;
    window.ukPlaceOpen=function(k){if(P==="stage"){stagePanel(BOOTHS.filter(function(b){return b.k===k;})[0]||BOOTHS[0]);return;}if(P==="arcade"){if(k==="cap")capsulePanel();else counterPanel();}else garagePanel(STATIONS.filter(function(s){return s.k===k;})[0]||STATIONS[0]);};}   /* tests */
  if(document.readyState==="complete")setTimeout(start,200);else addEventListener("load",function(){setTimeout(start,200);});
})();
