/* ============================================================
   KEY QUEST: a party board game between the minigames.
   Pick a playlist; everyone takes two turns round the board between minigames, rolling a die to move.
   One space holds an Unholy Key (a neon key): reach it (land on it or pass it) with enough notes (♪) and you buy it,
   then it jumps somewhere else. Minigames pay notes by place, and the winner gets a bonus roll.
   Each song is split into two minigames (half the song each) unless the game is set to full songs, or the
   minigame needs the whole song. Most keys at the end wins (notes break a tie).
   Practice first: you against practice dancers. Runs its minigames through practice (window.ukKQHost in venue.html).
   ============================================================ */
var KQ=(function(){
  var COST=20,START_NOTES=10,PAY=[10,6,4,2],TURNS=2;
  var POOL=["step","aim","keys","keys4","mosh","skate","ice","keepy","kart","walk","pipe","ski","fish","pond","boats","ball","sweep","free"];
  var FULL={sweep:1,free:1};   /* these need the whole song */
  /* about how long each game should run (s): Mario Party's minigames mostly run 30 to 60 s; ours lean a little longer
     since they're played to the music. The song part is cut to fit, round its big moment */
  var LEN={step:45,aim:45,keys:45,keys4:45,mosh:50,skate:50,ice:55,keepy:45,kart:75,walk:60,pipe:55,ski:60,fish:70,pond:60,boats:50,ball:60};
  var NAMES={step:"Step dance",aim:"Target dance",keys:"Note highway",keys4:"Highway · 4 keys",mosh:"Mosh pit",skate:"Roller rink",ice:"Ice rink",keepy:"Keepy uppy",kart:"Mars Rally",walk:"Dance walk race",pipe:"Half pipe",ski:"Ski",fish:"Fishing",pond:"Pool fishing",boats:"Bumper boats",ball:"Ball run",sweep:"The Big Sweep",free:"Free dance"};
  var S={on:false,gen:0},root=null,cv=null,g=null,raf=0;
  function host(){return window.ukKQHost;}
  function $(id){return document.getElementById(id);}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

  /* ---------- the board: a loop of 24 spaces round the edge, two short cuts across the corners ---------- */
  var N=24;   /* spaces round the loop */
  function build(){
    var sp=[],i,k;
    function add(x,y){sp.push({x:x,y:y,next:[],t:"blue"});}
    for(i=0;i<7;i++)add(0.08+i*0.84/6,0.92);            /* bottom, left to right */
    for(k=0;k<5;k++)add(0.92,0.92-(k+1)*0.84/6);         /* right side, going up */
    for(k=0;k<7;k++)add(0.92-k*0.84/6,0.08);            /* top, right to left */
    for(k=0;k<5;k++)add(0.08,0.08+(k+1)*0.84/6);         /* left side, going down */
    for(i=0;i<N;i++)sp[i].next=[(i+1)%N];
    /* short cuts: across the bottom-right and top-left corners, two lucky spaces each */
    function cut(a,b){var A=sp[a],B=sp[b],n0=sp.length;
      [1/3,2/3].forEach(function(f){var x=A.x+(B.x-A.x)*f,y=A.y+(B.y-A.y)*f;x+=(0.5-x)*0.18;y+=(0.5-y)*0.18;add(x,y);sp[sp.length-1].t="lucky";sp[sp.length-1].cut=1;});
      sp[a].next.push(n0);sp[n0].next=[n0+1];sp[n0+1].next=[b];}
    cut(4,9);cut(16,21);
    sp[0].t="start";
    for(i=1;i<N;i++){if(i%5===2)sp[i].t="red";if(i===8||i===20)sp[i].t="star";}
    return sp;
  }
  function moveKey(){var c=[],i;for(i=1;i<N;i++){if(i===S.key)continue;var far=S.players.every(function(p){return dist(p.pos,i)>=4;});if(far&&S.sp[i].t!=="star")c.push(i);}
    if(!c.length)for(i=1;i<N;i++)if(i!==S.key)c.push(i);S.key=c[Math.floor(Math.random()*c.length)];}
  function dist(a,b){var n=0,p=a;while(p!==b&&n<40){p=S.sp[p].next[0];n++;}return n;}

  /* ---------- a tiny cancellable async engine (leaving the game cancels whatever's waiting) ---------- */
  function alive(gen){if(gen!==S.gen||!S.on)throw "kq-stop";}
  function wait(ms){var gen=S.gen;return new Promise(function(res,rej){setTimeout(function(){if(gen!==S.gen||!S.on)rej("kq-stop");else res();},ms);});}
  var pend=null;
  function ask(btns,msg){   /* buttons for you: resolves with the chosen value */
    var gen=S.gen;return new Promise(function(res,rej){pend={rej:rej};
      var c=$("kqCtl");c.innerHTML="";if(msg){var m=document.createElement("div");m.className="kq-ask";m.textContent=msg;c.appendChild(m);}
      btns.forEach(function(b){var e=document.createElement("button");e.className="kq-b"+(b.alt?" alt":"");e.innerHTML=b.label;e.onclick=function(){if(gen!==S.gen)return;c.innerHTML="";pend=null;res(b.v);};c.appendChild(e);});});}
  function say(t){var m=$("kqMsg");if(m)m.innerHTML=t;}
  function toast(p,t,col){S.fx.push({p:p,t:t,col:col||"#fff",at:performance.now()});}

  /* ---------- setup ---------- */
  function open(){
    var H=host();if(!H){alert("Key Quest runs in practice.");return;}
    ensureUI();S.on=false;S.gen++;root.className="kq on setup";
    var songs=H.songs();
    var pick={},keep=[];try{keep=JSON.parse(localStorage.getItem("uk_kq_songs")||"[]");}catch(e){}
    songs.forEach(function(s){if(keep.indexOf(s.name)>=0)pick[s.i]=1;});
    if(!Object.keys(pick).length){var sh=songs.slice().sort(function(){return Math.random()-0.5;}).slice(0,3);sh.forEach(function(s){pick[s.i]=1;});}
    var full=false;try{full=localStorage.getItem("uk_kq_full")==="1";}catch(e){}
    function draw(){
      var n=Object.keys(pick).length,games=full?n:n*2;
      $("kqSetup").innerHTML='<div class="kq-title">KEY QUEST</div><div class="kq-sub">Roll round the board and buy the neon Unholy Keys with notes ♪. Win minigames for notes and a bonus roll. Most keys wins.</div>'+
        '<div class="kq-h">PLAYLIST · '+n+' song'+(n===1?"":"s")+'</div><div class="kq-songs">'+(songs.length?songs.map(function(s){return '<button class="kq-song'+(pick[s.i]?" on":"")+'" data-i="'+s.i+'">'+(pick[s.i]?"✔ ":"")+esc(s.name)+'</button>';}).join(""):'<div class="kq-sub">Loading the songs…</div>')+'</div>'+
        '<div class="kq-h">MINIGAMES</div><div class="kq-row"><button class="kq-opt'+(full?"":" on")+'" data-full="0">2 per song<small>the best part of the song, sized to each game</small></button><button class="kq-opt'+(full?" on":"")+'" data-full="1">Full songs<small>1 per song</small></button></div>'+
        '<div class="kq-sub">'+games+' minigame'+(games===1?"":"s")+' · '+TURNS+' turns each between them · keys cost '+COST+'♪ · you + 3 practice dancers</div>'+
        '<div class="kq-row"><button class="kq-b" id="kqGo"'+(n?"":" disabled")+'>🎲 START</button></div>';
      Array.prototype.forEach.call(root.querySelectorAll(".kq-song"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(pick[i])delete pick[i];else pick[i]=1;draw();};});
      Array.prototype.forEach.call(root.querySelectorAll(".kq-opt"),function(b){b.onclick=function(){full=b.getAttribute("data-full")==="1";draw();};});
      var go=$("kqGo");if(go)go.onclick=function(){
        var list=songs.filter(function(s){return pick[s.i];});
        try{localStorage.setItem("uk_kq_songs",JSON.stringify(list.map(function(s){return s.name;})));localStorage.setItem("uk_kq_full",full?"1":"0");}catch(e){}
        begin(list.map(function(s){return s.i;}),full);};
    }
    draw();loop();
    if(!songs.length){var tries=0,iv=setInterval(function(){if(++tries>40||!root.classList.contains("setup")){clearInterval(iv);return;}if(H.songs().length){clearInterval(iv);open();}},500);}
  }

  /* ---------- the game ---------- */
  function begin(songIdx,full){
    var H=host();S.gen++;S.on=true;S.sp=build();S.fx=[];S.dice=null;S.bonus=null;S.cur=null;
    S.players=H.players(3).map(function(p,i){return{id:p.id,name:p.name,color:p.color,look:p.look,pos:0,keys:0,notes:START_NOTES,ord:i,ax:null,ay:null,hop:0};});
    S.segs=[];songIdx.forEach(function(si){
      if(full)S.segs.push({song:si,seg:null,mode:pickGame(true)});
      else{var m1=pickGame(false),m2=pickGame(false),lens=[LEN[m1]*1000,LEN[m2]*1000];
        S.segs.push({song:si,part:0,lens:lens,mode:m1});S.segs.push({song:si,part:1,lens:lens,mode:m2});}});
    S.si=0;S.key=-1;moveKey();
    root.className="kq on board";loop();
    run(S.gen).catch(function(e){if(e!=="kq-stop")console.error(e);});
  }
  var lastGame=null;
  function pickGame(full){var opts=POOL.filter(function(m){return (full||!FULL[m])&&m!==lastGame;});var m=opts[Math.floor(Math.random()*opts.length)];lastGame=m;return m;}
  async function run(gen){
    hud();say("Everyone starts on GO with "+START_NOTES+"♪. Buy a key for "+COST+"♪ when you reach it.");
    await wait(1800);
    while(true){
      alive(gen);
      await boardPhase(gen);
      if(S.si>=S.segs.length)break;
      await minigame(gen,S.segs[S.si]);
      S.si++;
    }
    finish();
  }
  async function boardPhase(gen){
    var order=S.players.slice().sort(function(a,b){return a.ord-b.ord;});
    if(S.bonus){var bp=S.players.filter(function(p){return p.id===S.bonus;})[0];S.bonus=null;if(bp)await turn(gen,bp,"⭐ "+esc(bp.name)+" won the minigame: BONUS ROLL!");}
    for(var t=0;t<TURNS;t++)for(var i=0;i<order.length;i++){alive(gen);await turn(gen,order[i],null,t);}
    S.cur=null;hud();
  }
  async function turn(gen,p,label,t){
    S.cur=p;hud();
    var final=S.si>=S.segs.length;
    say(label||((p.id==="me"?"Your":esc(p.name)+"'s")+" turn · "+(t+1)+" of "+TURNS+(final?" · last turns!":"")));
    var r;
    if(p.id==="me"){await ask([{label:"🎲 ROLL",v:1}]);}else await wait(650);
    /* the die tumbles, then lands */
    var t0=performance.now();while(performance.now()-t0<700){S.dice={v:1+Math.floor(Math.random()*6),roll:true};await wait(70);}
    r=1+Math.floor(Math.random()*6);S.dice={v:r,roll:false};await wait(450);
    for(var s=r;s>0;s--){
      alive(gen);S.dice={v:s,roll:false};
      var nx=S.sp[p.pos].next,to=nx[0];
      if(nx.length>1){
        if(p.id==="me")to=await ask([{label:"→ Main road",v:nx[0]},{label:"↗ Short cut",v:nx[1]}],"Which way?");
        else{await wait(300);to=Math.random()<0.55?nx[1]:nx[0];}
      }
      await hop(p,to);
      if(to===S.key)await keySpot(gen,p);
    }
    S.dice=null;
    await land(gen,p);
    await wait(350);
  }
  function hop(p,to){p.from=p.pos;p.pos=to;p.hopT=performance.now();return wait(230);}
  async function keySpot(gen,p){
    if(p.notes<COST){toast(p,"need "+COST+"♪","#ff8a8a");say((p.id==="me"?"You need ":esc(p.name)+" needs ")+COST+"♪ for the key.");await wait(700);return;}
    var buy=true;
    if(p.id==="me")buy=await ask([{label:"🗝 BUY · "+COST+"♪",v:true},{label:"Skip",v:false,alt:true}],"An Unholy Key! Buy it for "+COST+"♪?");
    else await wait(500);
    if(!buy)return;
    p.notes-=COST;p.keys++;toast(p,"+1 🗝","#3DF2FF");S.flash=performance.now();
    say((p.id==="me"?"You got":esc(p.name)+" got")+" an Unholy Key! It jumps somewhere new…");hud();
    await wait(900);moveKey();await wait(500);
  }
  async function land(gen,p){
    var sp=S.sp[p.pos],d=0;
    if(sp.t==="blue")d=3;else if(sp.t==="red")d=-3;else if(sp.t==="star")d=6;else if(sp.t==="lucky")d=[-4,2,4,6,8][Math.floor(Math.random()*5)];
    if(!d||p.pos===S.key)return;
    var was=p.notes;p.notes=Math.max(0,p.notes+d);var got=p.notes-was;
    toast(p,(got>=0?"+":"")+got+"♪",got>=0?"#7CF29A":"#FF6B7A");hud();await wait(500);
  }
  async function minigame(gen,seg){
    S.cur=null;hud();
    var left=S.segs.length-S.si;
    say("🎵 MINIGAME "+(S.si+1)+" of "+S.segs.length+(seg.lens?" · about "+Math.round(seg.lens[seg.part]/1000)+" s":" · full song"));
    /* the roulette: names flick past and slow down onto the game */
    S.roul={name:"",at:performance.now()};
    var spins=14;for(var i=0;i<spins;i++){S.roul.name=NAMES[POOL[Math.floor(Math.random()*POOL.length)]];await wait(60+i*i*3);}
    S.roul.name=NAMES[seg.mode]||seg.mode;S.roul.done=true;await wait(1800);S.roul=null;
    root.className="kq on away";
    var ranking=await new Promise(function(res){
      if(window.__kqFake){setTimeout(function(){res(S.players.slice().sort(function(){return Math.random()-0.5;}).map(function(p,i){return{id:p.id,name:p.name,place:i+1,score:100-i};}));},window.__kqFake);return;}   /* tests: a pretend minigame */
      host().play({mode:seg.mode,song:seg.song,part:seg.part,lens:seg.lens},res);});
    alive(gen);
    root.className="kq on board";
    /* notes by place; anyone who didn't score is last */
    var placed=(ranking||[]).slice(),ids=placed.map(function(r){return r.id;}),last=placed.length?Math.max.apply(null,placed.map(function(r){return r.place||1;}))+1:1;
    S.players.forEach(function(p){if(ids.indexOf(p.id)<0)placed.push({id:p.id,place:last});});
    var lines=[];
    placed.forEach(function(r){var p=S.players.filter(function(q){return q.id===r.id;})[0];if(!p)return;var pay=PAY[Math.min(PAY.length-1,(r.place||last)-1)];p.notes+=pay;toast(p,"+"+pay+"♪","#7CF29A");lines.push((r.place===1?"🥇 ":"")+esc(p.name)+" +"+pay+"♪");});
    var win=placed.filter(function(r){return r.place===1;})[0];S.bonus=win&&ranking&&ranking.length?win.id:null;
    hud();say(lines.slice(0,4).join(" · "));
    await wait(2600);
  }
  function standingsList(){return S.players.slice().sort(function(a,b){return b.keys-a.keys||b.notes-a.notes;});}
  function finish(){
    var L=standingsList(),w=L[0];S.cur=null;S.end={at:performance.now(),w:w};
    root.className="kq on end";
    $("kqEnd").innerHTML='<div class="kq-title">'+(w.id==="me"?"YOU WIN!":esc(w.name).toUpperCase()+" WINS!")+'</div>'+
      '<div class="kq-tbl">'+L.map(function(p,i){return '<div class="kq-tr'+(i===0?" win":"")+'"><b>'+(i+1)+'</b><span>'+esc(p.name)+'</span><em>🗝 '+p.keys+'</em><i>'+p.notes+'♪</i></div>';}).join("")+'</div>'+
      '<div class="kq-row"><button class="kq-b" id="kqAgain">🎲 PLAY AGAIN</button><button class="kq-b alt" id="kqDone">EXIT</button></div>';
    $("kqAgain").onclick=open;$("kqDone").onclick=close;
  }
  function close(){S.on=false;S.gen++;if(pend){try{pend.rej("kq-stop");}catch(e){}pend=null;}try{host().stop();}catch(e){}if(root)root.className="kq";cancelAnimationFrame(raf);raf=0;}

  /* ---------- the screen ---------- */
  function ensureUI(){
    if(root)return;
    var st=document.createElement("style");st.textContent=
      ".kq{display:none;position:fixed;inset:0;z-index:9500;background:#0b0718;color:#f2ecff;font-family:'Silkscreen',ui-monospace,monospace;touch-action:manipulation}"+
      ".kq.on{display:block}.kq.away{display:none}"+
      "#kqCv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}"+
      "#kqHud{position:absolute;left:6px;right:52px;top:calc(6px + env(safe-area-inset-top));display:flex;flex-wrap:wrap;gap:4px;pointer-events:none}"+
      ".kq-chip{display:flex;align-items:center;gap:5px;background:rgba(20,14,40,.88);border:2px solid #3a2f66;padding:3px 7px;font-size:11px;line-height:1.2}.kq-chip.cur{border-color:#3DF2FF;box-shadow:0 0 10px #3DF2FF}"+
      ".kq-chip i{width:9px;height:9px;display:inline-block}.kq-chip em{font-style:normal;color:#3DF2FF}.kq-chip u{text-decoration:none;color:#FFE83D}"+
      "#kqX{position:absolute;right:6px;top:calc(6px + env(safe-area-inset-top));width:40px;height:36px;background:rgba(224,80,80,.55);color:#fff;border:2px solid #ff9a9a;font:800 16px 'Silkscreen',monospace;z-index:2}"+
      "#kqBot{position:absolute;left:0;right:0;bottom:0;padding:8px 10px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(11,7,24,.95) 30%);text-align:center}"+
      "#kqMsg{font-size:12px;line-height:1.4;min-height:34px;margin-bottom:6px;text-shadow:0 2px 0 #000}"+
      "#kqCtl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;min-height:54px;align-items:center}.kq-ask{width:100%;font-size:12px;color:#FFE83D}"+
      ".kq-b{font:800 17px 'Silkscreen',monospace;padding:12px 22px;min-width:150px;background:linear-gradient(135deg,#d3549f,#7f77dd);color:#fff;border:2px solid #ffb3e0;box-shadow:0 0 14px rgba(255,61,168,.5)}.kq-b.alt{background:#241a44;border-color:#5a4c9a;box-shadow:none;min-width:100px}.kq-b:disabled{opacity:.4}"+
      ".kq.setup #kqSetup,.kq.end #kqEnd{display:block}#kqSetup,#kqEnd{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:88vh;overflow:auto;background:rgba(18,12,38,.94);border:2px solid #7f77dd;box-shadow:0 0 30px rgba(61,242,255,.25);padding:16px;text-align:center}"+
      ".kq.setup #kqBot,.kq.end #kqBot,.kq.setup #kqHud{display:none}"+
      ".kq-title{font:800 30px 'Silkscreen',monospace;color:#3DF2FF;text-shadow:0 0 12px #3DF2FF,0 0 2px #fff;margin:4px 0 8px;letter-spacing:2px}"+
      ".kq-sub{font:12px/1.45 system-ui,sans-serif;color:#cfc6f2;margin:6px 0}.kq-h{font-size:11px;color:#FF3DA8;margin:12px 0 6px;text-align:left}"+
      ".kq-songs{display:flex;flex-wrap:wrap;gap:5px;max-height:30vh;overflow:auto}.kq-song{font:12px system-ui;padding:7px 9px;background:#1d1538;color:#e8e2ff;border:2px solid #3a2f66;text-align:left}.kq-song.on{background:#3b2370;border-color:#FF3DA8}"+
      ".kq-row{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}.kq-opt{flex:1;font:800 13px 'Silkscreen',monospace;padding:9px;background:#1d1538;color:#fff;border:2px solid #3a2f66}.kq-opt small{display:block;font:11px system-ui;color:#b9b0e0;margin-top:3px}.kq-opt.on{border-color:#3DF2FF;box-shadow:0 0 10px rgba(61,242,255,.5)}"+
      ".kq-tbl{margin:10px auto;max-width:380px}.kq-tr{display:flex;gap:10px;align-items:center;padding:7px 10px;border-bottom:1px solid #3a2f66;font-size:14px}.kq-tr span{flex:1;text-align:left}.kq-tr em{font-style:normal;color:#3DF2FF}.kq-tr i{font-style:normal;color:#FFE83D;width:52px;text-align:right}.kq-tr.win{background:rgba(255,232,61,.12);border:2px solid #FFE83D}";
    document.head.appendChild(st);
    root=document.createElement("div");root.id="kq";root.className="kq";
    root.innerHTML='<canvas id="kqCv"></canvas><div id="kqHud"></div><button id="kqX" title="Leave Key Quest">X</button><div id="kqBot"><div id="kqMsg"></div><div id="kqCtl"></div></div><div id="kqSetup"></div><div id="kqEnd"></div>';
    document.body.appendChild(root);
    cv=$("kqCv");g=cv.getContext("2d");
    $("kqX").onclick=close;
  }
  function hud(){
    var h=$("kqHud");if(!h||!S.players)return;
    h.innerHTML=standingsList().map(function(p){return '<div class="kq-chip'+(S.cur===p?" cur":"")+'"><i style="background:'+p.color+'"></i>'+esc(p.id==="me"?"YOU":p.name)+' <em>🗝'+p.keys+'</em> <u>'+p.notes+'♪</u></div>';}).join("")+
      '<div class="kq-chip">'+(S.si<S.segs.length?"GAME "+(S.si+1)+"/"+S.segs.length:"LAST TURNS")+'</div>';
  }
  /* board area in screen pixels */
  function area(W,H){var top=Math.max(64,H*0.1),bot=Math.max(130,H*0.2),side=Math.max(18,W*0.05);var aw=W-side*2,ah=H-top-bot;
    /* keep it from getting too stretched */
    if(aw>ah*1.6){var nw=ah*1.6;side+=(aw-nw)/2;aw=nw;}if(ah>aw*1.5){var nh=aw*1.5;top+=(ah-nh)/2;ah=nh;}
    return{x:side,y:top,w:aw,h:ah};}
  function loop(){if(!raf)raf=requestAnimationFrame(frame);}
  function frame(){
    raf=0;if(!root||!root.classList.contains("on"))return;
    var dpr=Math.min(2,window.devicePixelRatio||1),W=window.innerWidth,H=window.innerHeight;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
    g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;
    var now=performance.now();
    /* the backdrop: a dark club floor with a faint neon grid */
    var bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#140a2a");bg.addColorStop(1,"#07040f");g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle="rgba(127,119,221,.08)";g.lineWidth=1;for(var gx=0;gx<W;gx+=28){g.beginPath();g.moveTo(gx,0);g.lineTo(gx,H);g.stroke();}for(var gy=0;gy<H;gy+=28){g.beginPath();g.moveTo(0,gy);g.lineTo(W,gy);g.stroke();}
    if(root.classList.contains("setup")||!S.sp){
      /* the setup screen: keys drifting about behind the panel */
      for(var k=0;k<9;k++){var a=now/2600+k*0.7;ART.neonKey(g,W*(0.1+0.8*((k*0.37+now/90000)%1)),H*(0.5+0.42*Math.sin(a+k)),3,ART.NEON_KEYS[k%6],(now/2000+k*0.13)%1,0.8);}
      raf=requestAnimationFrame(frame);return;}
    var A=area(W,H),R=Math.max(9,Math.min(A.w,A.h)*0.042);
    function P(i){var s=S.sp[i];return[A.x+s.x*A.w,A.y+s.y*A.h];}
    /* the paths */
    g.lineWidth=Math.max(3,R*0.35);g.lineCap="round";
    S.sp.forEach(function(s,i){s.next.forEach(function(j){var a2=P(i),b2=P(j);g.strokeStyle=s.cut||S.sp[j].cut?"rgba(185,140,255,.45)":"rgba(127,119,221,.4)";g.beginPath();g.moveTo(a2[0],a2[1]);g.lineTo(b2[0],b2[1]);g.stroke();});});
    /* the spaces */
    var COL={blue:"#3d7bff",red:"#ff3d5a",star:"#FFE83D",lucky:"#B98CFF",start:"#f2ecff"};
    S.sp.forEach(function(s,i){var p=P(i),c=COL[s.t]||"#888";
      g.fillStyle="#05030b";g.fillRect(p[0]-R-2,p[1]-R*0.7-2,R*2+4,R*1.4+6);
      g.fillStyle=c;g.fillRect(p[0]-R,p[1]-R*0.7,R*2,R*1.4);g.fillStyle="rgba(0,0,0,.28)";g.fillRect(p[0]-R,p[1]+R*0.45,R*2,R*0.25);
      g.fillStyle="rgba(255,255,255,.35)";g.fillRect(p[0]-R,p[1]-R*0.7,R*2,Math.max(1,R*0.18));
      var lab=s.t==="start"?"GO":s.t==="star"?"★":s.t==="lucky"?"?":s.t==="red"?"-":"+";g.fillStyle=s.t==="start"||s.t==="star"?"#140a2a":"#fff";g.font="700 "+Math.round(R*0.9)+"px 'Silkscreen',monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(lab,p[0],p[1]+1);});
    /* the key: a big neon key floating over its space, glowing and turning */
    if(S.key>=0){var kp=P(S.key),pul=0.5+0.5*Math.sin(now/300);
      g.strokeStyle="rgba(61,242,255,"+(0.35+pul*0.4)+")";g.lineWidth=3;g.strokeRect(kp[0]-R-5-pul*3,kp[1]-R*0.7-5-pul*3,R*2+10+pul*6,R*1.4+10+pul*6);
      ART.neonKey(g,kp[0],kp[1]-R*2.1+Math.sin(now/400)*3,Math.max(2,Math.round(R/4.5)),ART.NEON_KEYS[Math.floor(now/600)%6],Math.sin(now/700)*0.12,1.2);}
    /* the players: their own characters, standing on their spaces (sharing a space, side by side) */
    var ps=S.players.slice().sort(function(a,b){return P(a.pos)[1]-P(b.pos)[1];}),sc=Math.max(1,Math.floor(R/11));
    ps.forEach(function(p){
      var same=S.players.filter(function(q){return q.pos===p.pos;}),k2=same.indexOf(p),off=(k2-(same.length-1)/2)*R*0.9;
      var to=P(p.pos),x=to[0]+off,y=to[1],hop=0;
      if(p.hopT&&now-p.hopT<230&&p.from!==undefined){var f=(now-p.hopT)/230,fr=P(p.from);x=fr[0]+(to[0]-fr[0])*f+off;y=fr[1]+(to[1]-fr[1])*f;hop=Math.sin(f*Math.PI)*R*1.2;}
      var cur=S.cur===p;
      if(cur){g.fillStyle="rgba(61,242,255,.35)";g.beginPath();g.ellipse(x,y+R*0.2,R*1.1,R*0.45,0,0,Math.PI*2);g.fill();}
      var bob=cur?Math.abs(Math.sin(now/180))*2:0;
      ART.drawChar(g,x,y-sc*7-hop-bob,sc,p.look||ART.looks.fromColor(p.color,p.ord+1),{dir:0,armL:cur?1.6:0.2,armR:cur?-1.6:-0.2,bob:0});
      if(p.keys){var nk2=Math.min(p.keys,5);for(var kk=0;kk<nk2;kk++)ART.neonKey(g,x-(nk2-1)*4+kk*8,y-sc*30-hop-6,1,ART.NEON_KEYS[kk%6],0,0.8);}   /* their keys, little neon ones over their head */
    });
    /* the die */
    if(S.dice&&S.cur){var cp=P(S.cur.pos),ds=R*2.2,dx=cp[0],dy=cp[1]-R*5.2-(S.dice.roll?Math.abs(Math.sin(now/60))*6:0);
      g.fillStyle="#05030b";g.fillRect(dx-ds/2-3,dy-ds/2-3,ds+6,ds+6);g.fillStyle="#fff";g.fillRect(dx-ds/2,dy-ds/2,ds,ds);g.fillStyle="#140a2a";g.font="800 "+Math.round(ds*0.7)+"px 'Silkscreen',monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(String(S.dice.v),dx,dy+1);}
    /* floating +/- toasts */
    S.fx=S.fx.filter(function(f){return now-f.at<1400;});
    S.fx.forEach(function(f){var pp=P(f.p.pos),k3=(now-f.at)/1400;g.globalAlpha=1-k3;g.fillStyle=f.col;g.font="800 "+Math.round(R*0.95)+"px 'Silkscreen',monospace";g.textAlign="center";g.fillText(f.t,pp[0],pp[1]-R*3.6-k3*R*2.5);g.globalAlpha=1;});
    /* a key bought: a flash of neon */
    if(S.flash&&now-S.flash<600){g.fillStyle="rgba(61,242,255,"+(0.25*(1-(now-S.flash)/600))+")";g.fillRect(0,0,W,H);}
    /* the minigame roulette */
    if(S.roul){g.fillStyle="rgba(5,3,11,.75)";g.fillRect(0,H*0.36,W,H*0.22);g.fillStyle="#FF3DA8";g.font="800 "+Math.round(Math.min(W/18,22))+"px 'Silkscreen',monospace";g.textAlign="center";g.textBaseline="middle";g.fillText("MINIGAME!",W/2,H*0.41);
      g.fillStyle=S.roul.done?"#3DF2FF":"#fff";g.font="800 "+Math.round(Math.min(W/13,34))+"px 'Silkscreen',monospace";g.fillText(S.roul.name.toUpperCase(),W/2,H*0.5);}
    /* the end: the winner's keys circle them */
    if(S.end){var wn=S.end.w;for(var q=0;q<Math.max(3,wn.keys);q++){var an=now/900+q*Math.PI*2/Math.max(3,wn.keys);ART.neonKey(g,W/2+Math.cos(an)*Math.min(W*0.42,240),H*0.12+Math.sin(an)*20,3,ART.NEON_KEYS[q%6],(now/1500+q*0.2)%1,1);}}
    raf=requestAnimationFrame(frame);
  }
  window.addEventListener("resize",function(){if(S.on)loop();});
  /* tests */
  window.ukKQ=function(){return S.on?{seg:S.si,of:S.segs.length,key:S.key,players:S.players.map(function(p){return{id:p.id,pos:p.pos,keys:p.keys,notes:p.notes};}),modes:S.segs.map(function(x){return x.mode;})}:null;};
  return{open:open,close:close,begin:begin,COST:COST};
})();
