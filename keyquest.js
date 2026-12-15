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
  /* every minigame runs 60 s of its song (Mario Party's run 30 to 60 s); games with their own timing (The Big Sweep, Free dance)
     take the whole song instead. The song part is cut to fit, round its big moment */
  var GAME_S=60,LEN={};POOL.forEach(function(m){if(!FULL[m])LEN[m]=GAME_S;});
  var NAMES={step:"Step dance",aim:"Target dance",keys:"Note highway",keys4:"Highway · 4 keys",mosh:"Mosh pit",skate:"Roller rink",ice:"Ice rink",keepy:"Keepy uppy",kart:"Mars Rally",walk:"Dance walk race",pipe:"Half pipe",ski:"Ski",fish:"Fishing",pond:"Pool fishing",boats:"Bumper boats",ball:"Ball run",sweep:"The Big Sweep",free:"Free dance"};
  var S={on:false,gen:0,mode:"prac",me:"me"},root=null,cv=null,g=null,raf=0;
  /* who's who: in practice you're "me"; in a live room you're your room id. The host's phone runs the game ("host"),
     everyone else's phone shows what it sends ("guest") */
  function isMe(p){return p&&p.id===S.me;}
  /* names in messages: the host writes ⟨id|n⟩ / ⟨id|s⟩ and each phone shows "You" / "Your" for itself, the name for others */
  function who(p){return "\u27E8"+p.id+"|n\u27E9";}function whose(p){return "\u27E8"+p.id+"|s\u27E9";}
  function fmt(t){return String(t||"").replace(/\u27E8([^|\u27E9]+)\|([ns])\u27E9/g,function(_,id,f){var p=(S.players||[]).filter(function(q){return q.id===id;})[0],nm=p?esc(p.name):"Someone";if(id===S.me)return f==="s"?"Your":"You";return f==="s"?nm+"'s":nm;});}
  function host(){return window.ukKQHost;}
  function B(){return window.ukKQBridge;}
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
  function say(t){S.msg=t;var m=$("kqMsg");if(m)m.innerHTML=fmt(t);}
  function toast(p,t,col){S.fx.push({p:p,t:t,col:col||"#fff",at:performance.now()});}
  /* a choice for player p: your own buttons, a bot's quick pick, or (on the host) waiting for that player's phone (20 s, then the first choice) */
  function decide(p,a,btns,msg,bot,ms){
    if(isMe(p))return ask(btns,msg);
    if(S.mode==="host"&&p.human&&B()&&B().viewers()[p.id])return remote(p,a,btns,msg);
    return wait(ms||500).then(bot);}
  function remote(p,a,btns,msg){var gen=S.gen;S.needT=(S.needT||0)+1;var t=S.needT;
    S.need={id:p.id,a:a,t:t,msg:msg||"",b:btns.map(function(b){return{l:b.label,alt:b.alt?1:0};})};push(true);
    return new Promise(function(res,rej){var done=false,tm=null;
      S.needRes=function(v){if(done)return;done=true;clearTimeout(tm);S.need=null;S.needRes=null;push(true);res(btns[Math.max(0,Math.min(btns.length-1,v|0))].v);};
      tm=setTimeout(function(){if(gen!==S.gen||!S.on){done=true;rej("kq-stop");return;}if(S.needRes)S.needRes(0);},20000);});}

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
    if(S.bonus){var bp=S.players.filter(function(p){return p.id===S.bonus;})[0];S.bonus=null;if(bp)await turn(gen,bp,"\u2B50 "+who(bp)+" won the minigame: BONUS ROLL!");}
    for(var t=0;t<TURNS;t++)for(var i=0;i<order.length;i++){alive(gen);await turn(gen,order[i],null,t);}
    S.cur=null;hud();
  }
  async function turn(gen,p,label,t){
    S.cur=p;hud();
    var final=S.si>=S.segs.length;
    say(label||(whose(p)+" turn \u00b7 "+(t+1)+" of "+TURNS+(final?" \u00b7 last turns!":"")));
    var r;
    await decide(p,"roll",[{label:"\uD83C\uDFB2 ROLL",v:1}],null,function(){return 1;},650);
    /* the die tumbles, then lands */
    var t0=performance.now();while(performance.now()-t0<700){S.dice={v:1+Math.floor(Math.random()*6),roll:true};await wait(70);}
    r=1+Math.floor(Math.random()*6);S.dice={v:r,roll:false};await wait(450);
    for(var s=r;s>0;s--){
      alive(gen);S.dice={v:s,roll:false};
      var nx=S.sp[p.pos].next,to=nx[0];
      if(nx.length>1){
        var a0=nx[0],a1=nx[1];to=await decide(p,"path",[{label:"\u2192 Main road",v:a0},{label:"\u2197 Short cut",v:a1}],"Which way?",function(){return Math.random()<0.55?a1:a0;},300);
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
    if(p.notes<COST){toast(p,"need "+COST+"♪","#ff8a8a");say(who(p)+" can't afford the key yet ("+COST+"\u266A).");await wait(700);return;}
    var buy=true;
    buy=await decide(p,"buy",[{label:"\uD83D\uDDDD BUY \u00b7 "+COST+"\u266A",v:true},{label:"Skip",v:false,alt:true}],"An Unholy Key! Buy it for "+COST+"\u266A?",function(){return true;},500);
    if(!buy)return;
    p.notes-=COST;p.keys++;toast(p,"+1 🗝","#3DF2FF");S.flash=performance.now();
    say(who(p)+" got an Unholy Key! It jumps somewhere new\u2026");hud();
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
    root.className="kq on away";push(true);
    var ranking=await new Promise(function(res){
      if(S.mode==="host"){var e=window.PARTYHOST&&PARTYHOST.eng();S.resWait=res;var tm=setTimeout(function(){if(S.resWait===res){S.resWait=null;res([]);}},7*60000);   /* the minigame runs on the host engine; its result comes back with the round */
        if(!e||!e.kqRound(seg.song,seg.mode,seg.part||0,seg.lens||null)){clearTimeout(tm);S.resWait=null;res([]);}return;}
      if(window.__kqFake){setTimeout(function(){res(S.players.slice().sort(function(){return Math.random()-0.5;}).map(function(p,i){return{id:p.id,name:p.name,place:i+1,score:100-i};}));},window.__kqFake);return;}   /* tests: a pretend minigame */
      host().play({mode:seg.mode,song:seg.song,part:seg.part,lens:seg.lens},res);});
    alive(gen);
    root.className="kq on board";push(true);
    /* notes by place; anyone who didn't score is last */
    var placed=(ranking||[]).slice(),ids=placed.map(function(r){return r.id;}),last=placed.length?Math.max.apply(null,placed.map(function(r){return r.place||1;}))+1:1;
    S.players.forEach(function(p){if(ids.indexOf(p.id)<0)placed.push({id:p.id,place:last});});
    var lines=[];
    placed.forEach(function(r){var p=S.players.filter(function(q){return q.id===r.id;})[0];if(!p)return;var pay=PAY[Math.min(PAY.length-1,(r.place||last)-1)];p.notes+=pay;toast(p,"+"+pay+"♪","#7CF29A");lines.push((r.place===1?"\uD83E\uDD47 ":"")+who(p)+" +"+pay+"\u266A");});
    var win=placed.filter(function(r){return r.place===1;})[0];S.bonus=win&&ranking&&ranking.length?win.id:null;
    hud();say(lines.slice(0,4).join(" · "));
    await wait(2600);
  }
  function standingsList(){return S.players.slice().sort(function(a,b){return b.keys-a.keys||b.notes-a.notes;});}
  function finish(){
    var L=standingsList(),w=L[0];S.cur=null;S.end={at:performance.now(),w:w};
    root.className="kq on end";push(true);endScreen(L);
  }
  /* prize tokens for the board game (the event center prize counter): live games pay by place (3 / 2 / 1, everyone else
     1); a practice game against bots pays 1 for a win */
  function payTokens(L){if(!window.UKINV||!S.end||S.end.paid)return null;S.end.paid=1;var i=L.findIndex(function(p){return isMe(p);});if(i<0)return null;
    var n=S.mode==="prac"?(i===0?1:0):(L.length<2?0:[3,2,1][i]||1);if(n>0)UKINV.add("token",n,"key quest");return n;}
  function endScreen(L){var w=L[0],tk=payTokens(L);

    $("kqEnd").innerHTML='<div class="kq-title">'+(isMe(w)?"YOU WIN!":esc(w.name).toUpperCase()+" WINS!")+'</div>'+
      '<div class="kq-tbl">'+L.map(function(p,i){return '<div class="kq-tr'+(i===0?" win":"")+'"><b>'+(i+1)+'</b><span>'+esc(p.name)+'</span><em>🗝 '+p.keys+'</em><i>'+p.notes+'♪</i></div>';}).join("")+'</div>'+
      (tk?'<div class="kq-tk" style="text-align:center;color:#F5C518;margin:8px 0;font-weight:700">+'+tk+' prize token'+(tk===1?'':'s')+' 🎟</div>':'')+'<div class="kq-row"><button class="kq-b" id="kqAgain">🎲 PLAY AGAIN</button><button class="kq-b alt" id="kqDone">EXIT</button></div>';
    $("kqAgain").onclick=S.mode==="host"?lobbyBack:S.mode==="guest"?function(){root.className="kq on lobby";}:open;$("kqDone").onclick=close;
    if(S.mode==="guest"){$("kqAgain").textContent="LOBBY";}
  }
  function close(){if(S.mode!=="prac"&&root&&!/setup/.test(root.className)){root.className="kq";return;}S.on=false;S.gen++;if(pend){try{pend.rej("kq-stop");}catch(e){}pend=null;}try{host().stop();}catch(e){}if(root)root.className="kq";cancelAnimationFrame(raf);raf=0;}

  /* ==================== LIVE ROOMS ====================
     The host's phone runs the board (S.mode "host") and sends it to everyone ~8 times a second when it changes; players'
     phones show it (S.mode "guest") and send back their roll / path / buy. The minigames run on the host engine (index.html,
     hidden on the host's phone) on each player's song, cut to its best minute. 8 players at most. */
  var lastSent="",pushT=0,LIVE={code:"",pub:false,full:false,bots:0,picks:[]};
  function packLook(p){try{return ART.looks.pack(p.look);}catch(e){return "";}}
  function snap(){
    var ph=root?(/lobby/.test(root.className)?"lobby":/away/.test(root.className)?"away":/end/.test(root.className)?"end":"board"):"lobby",now=performance.now();
    var o={ph:ph,code:LIVE.code,pub:LIVE.pub?1:0,full:LIVE.full?1:0,bots:LIVE.bots,picks:LIVE.picks};
    if(ph!=="lobby"&&S.players){
      o.key=S.key;o.si=S.si;o.of=S.segs?S.segs.length:0;o.cur=S.cur?S.cur.id:null;o.dice=S.dice||null;o.msg=S.msg||"";o.need=S.need||null;
      o.roul=S.roul?{n:S.roul.name,d:S.roul.done?1:0}:null;o.flash=S.flash&&now-S.flash<600?1:0;
      o.pl=S.players.map(function(p){return{id:p.id,n:p.name,c:p.color,lk:p.lk||(p.lk=packLook(p)),pos:p.pos,k:p.keys,no:p.notes,o:p.ord,h:p.human?1:0};});
      o.fx=S.fx.filter(function(f){return now-f.at<1400;}).map(function(f){return{id:f.p.id,t:f.t,c:f.col,a:Math.round(now-f.at)};});
      if(ph==="end")o.end=standingsList().map(function(p){return p.id;});
    }
    return o;}
  function push(force){if(S.mode!=="host")return;var now=performance.now();if(!force&&now-pushT<110)return;pushT=now;
    var o=snap(),fxs=o.fx;delete o.fx;var js=JSON.stringify(o);o.fx=fxs;   /* only when something changed (the toasts' ages don't count) */
    if(js===lastSent&&!(fxs&&fxs.length&&force))return;lastSent=js;try{B().send({type:"kq",s:o});}catch(e){}}
  setInterval(function(){if(S.mode==="host"&&root&&/on/.test(root.className))push(false);},150);
  /* a guest: show what the host sent */
  var lastNeed=0;
  function apply(o){
    if(!o||typeof o!=="object")return;ensureUI();
    LIVE.code=o.code||LIVE.code;LIVE.pub=!!o.pub;LIVE.full=!!o.full;LIVE.bots=o.bots|0;LIVE.picks=Array.isArray(o.picks)?o.picks:[];
    if(o.ph==="lobby"){if(!/lobby/.test(root.className)||!/on/.test(root.className))root.className="kq on lobby";lobbyDraw();loop();return;}
    var now=performance.now();if(!S.fx)S.fx=[];
    if(!S.sp||S.sp.length<24)S.sp=build();
    var old={};(S.players||[]).forEach(function(p){old[p.id]=p;});
    S.players=(o.pl||[]).map(function(q){var p=old[q.id]||{};var np={id:q.id,name:String(q.n||"").slice(0,24),color:q.c||"#888",lk:q.lk,look:p.look||(q.lk&&ART.looks.unpack(q.lk))||ART.looks.fromColor(q.c||"#888",(q.o|0)+1),pos:q.pos|0,keys:q.k|0,notes:q.no|0,ord:q.o|0,human:!!q.h};
      if(p.pos!==undefined&&p.pos!==np.pos){np.from=p.pos;np.hopT=now;}else{np.from=p.from;np.hopT=p.hopT;}return np;});
    S.key=o.key;S.si=o.si|0;S.segs={length:o.of|0};S.cur=S.players.filter(function(p){return p.id===o.cur;})[0]||null;S.dice=o.dice||null;
    S.roul=o.roul?{name:o.roul.n,done:!!o.roul.d}:null;if(o.flash&&!(S.flash&&now-S.flash<700))S.flash=now;
    (o.fx||[]).forEach(function(f){var p=S.players.filter(function(q){return q.id===f.id;})[0];if(!p)return;var at=now-(f.a|0);if(!S.fx.some(function(x){return x.p.id===f.id&&x.t===f.t&&Math.abs(x.at-at)<400;}))S.fx.push({p:p,t:f.t,col:f.c,at:at});});
    say(o.msg||"");hud();
    var cls="kq on "+(o.ph==="away"?"away":o.ph==="end"?"end":"board");if(root.className!==cls)root.className=cls;
    if(o.ph==="end"&&Array.isArray(o.end)&&!S.end){var L=o.end.map(function(id){return S.players.filter(function(p){return p.id===id;})[0];}).filter(Boolean);if(L.length){S.end={at:now,w:L[0]};endScreen(L);}}
    if(o.ph!=="end")S.end=null;
    /* my move: my buttons; someone else's: their name */
    var nd=o.need;
    if(nd&&nd.id===S.me){if(nd.t!==lastNeed){lastNeed=nd.t;var c=$("kqCtl");c.innerHTML="";if(nd.msg){var m=document.createElement("div");m.className="kq-ask";m.textContent=nd.msg;c.appendChild(m);}
        (nd.b||[]).forEach(function(b,i){var e=document.createElement("button");e.className="kq-b"+(b.alt?" alt":"");e.innerHTML=esc(b.l);e.onclick=function(){c.innerHTML="";try{B().send({type:"kq-act",a:nd.a,v:i,t:nd.t});}catch(x){}};c.appendChild(e);});}}
    else{if(lastNeed){lastNeed=0;$("kqCtl").innerHTML="";}}
    loop();}
  /* ---- the lobby: who's in, everyone's song, and (host) the settings and START ---- */
  function lobbyPlayers(){var L=[],viewers=B()?B().viewers():null;if(!viewers)return L;Object.keys(viewers).forEach(function(id){var v=viewers[id];if(!v)return;L.push({id:id,name:v.name||"?",color:v.color||"#888",look:v.look,bot:!!v.bot});});
    L.sort(function(a,b){return (a.id===S.me?-1:0)-(b.id===S.me?-1:0);});return L;}
  function myPick(){var me=S.me;return LIVE.picks.filter(function(x){return x.from===me;})[0];}
  function lobbyDraw(){
    var el=$("kqLobby");if(!el)return;var host=S.mode==="host",pl=lobbyPlayers(),humans=pl.filter(function(p){return !p.bot;}),mp=myPick();
    var picks=LIVE.picks,nSongs=picks.length,games=LIVE.full?nSongs:nSongs*2;
    el.innerHTML='<div class="kq-title">KEY QUEST</div>'+
      '<div class="kq-code">ROOM <b>'+esc(LIVE.code||(B()?B().room():""))+'</b> · '+(LIVE.pub?"PUBLIC":"PRIVATE")+' · '+humans.length+'/8</div>'+
      '<div class="kq-h">PLAYERS</div><div class="kq-pl">'+pl.map(function(p){var pk=picks.filter(function(x){return x.from===p.id;})[0];
        return '<div class="kq-pr"><i style="background:'+esc(p.color)+'"></i><b>'+esc(p.id===S.me?"You":p.name)+(p.bot?" 🤖":"")+'</b><span>'+(p.bot?"plays along":pk?"♫ "+esc(pk.t):"picking a song…")+'</span></div>';}).join("")+'</div>'+
      '<div class="kq-row"><button class="kq-b'+(mp?" alt":"")+'" id="kqPick">'+(mp?"🎵 Change your song":"🎵 Pick your song")+'</button></div>'+
      '<div class="kq-sub">'+(mp?"Your song: "+esc(mp.t):"Pick one song: from your phone, YouTube or the game's songs. Each song plays 2 minigames (its best minute each).")+'</div>'+
      (host?'<div class="kq-h">SETTINGS</div><div class="kq-row"><button class="kq-opt'+(LIVE.full?"":" on")+'" data-full="0">2 per song<small>the best minute each</small></button><button class="kq-opt'+(LIVE.full?" on":"")+'" data-full="1">Full songs<small>1 per song</small></button></div>'+
        '<div class="kq-row"><button class="kq-opt'+(LIVE.bots?" on":"")+'" id="kqBots">🤖 Fill to 4 with bots: '+(LIVE.bots?"ON":"OFF")+'</button></div>'+
        '<div class="kq-sub">'+nSongs+' song'+(nSongs===1?"":"s")+' · '+games+' minigame'+(games===1?"":"s")+'</div>'+
        '<div class="kq-row"><button class="kq-b" id="kqLGo"'+(nSongs&&pl.length>=2?"":" disabled")+'>🎲 START</button></div>'+(pl.length<2?'<div class="kq-sub">Waiting for players (or turn on bots).</div>':'')
      :'<div class="kq-sub">The host starts the game when everyone\'s ready.</div>')+
      '<div class="kq-row"><button class="kq-b alt" id="kqLeave">Leave</button></div>';
    $("kqPick").onclick=function(){var sr=document.getElementById("songReq");if(sr){sr.classList.add("on");sr.style.zIndex="9700";}};
    $("kqLeave").onclick=function(){UKDLG.ask("Leave this Key Quest?",function(){location.href=location.pathname;});};
    if(host){Array.prototype.forEach.call(el.querySelectorAll(".kq-opt[data-full]"),function(b){b.onclick=function(){LIVE.full=b.getAttribute("data-full")==="1";lobbyDraw();push(true);};});
      $("kqBots").onclick=function(){LIVE.bots=LIVE.bots?0:4;var e=PARTYHOST.eng();if(e)e.bots(LIVE.bots);lobbyDraw();push(true);};
      var go=$("kqLGo");if(go)go.onclick=function(){try{PARTYHOST.unlock();}catch(e){}liveBegin();};}
  }
  /* host: keep the lobby fresh (songs arrive, people join) */
  setInterval(function(){if(S.mode!=="host"||!root||!/lobby/.test(root.className))return;var e=window.PARTYHOST&&PARTYHOST.eng();if(!e||!e.kqSongs)return;
    LIVE.picks=e.kqSongs().map(function(x){return{key:x.key,t:x.t,by:x.by,from:x.from};});LIVE.code=e.code();lobbyDraw();push(false);},1000);
  setInterval(function(){if(S.mode==="guest"&&root&&/lobby/.test(root.className))lobbyDraw();},2000);   /* people come and go */
  function liveBegin(){
    var e=PARTYHOST.eng(),pl=lobbyPlayers(),songs=e.kqSongs();if(!songs.length||pl.length<2)return;
    e.kqOpen(false);
    S.gen++;S.on=true;S.sp=build();S.fx=[];S.dice=null;S.bonus=null;S.cur=null;S.end=null;S.need=null;
    S.players=pl.map(function(p,i){return{id:p.id,name:p.name,color:p.color,look:p.look,pos:0,keys:0,notes:START_NOTES,ord:i,human:!p.bot};});
    /* the songs in the order people joined (the host's first) */
    var ord={};pl.forEach(function(p,i){ord[p.id]=i;});songs.sort(function(a,b){return (ord[a.from]===undefined?99:ord[a.from])-(ord[b.from]===undefined?99:ord[b.from]);});
    S.segs=[];songs.forEach(function(sg){
      if(LIVE.full||sg.yt)S.segs.push({song:sg.key,seg:null,mode:pickGame(true)});   /* a YouTube song can't be cut yet: one game, the whole song */
      else{var m1=pickGame(false),m2=pickGame(false),lens=[LEN[m1]*1000,LEN[m2]*1000];S.segs.push({song:sg.key,part:0,lens:lens,mode:m1});S.segs.push({song:sg.key,part:1,lens:lens,mode:m2});}});
    S.si=0;S.key=-1;moveKey();
    root.className="kq on board";loop();push(true);
    run(S.gen).catch(function(x){if(x!=="kq-stop")console.error(x);});}
  function lobbyBack(){S.on=false;S.gen++;S.end=null;var e=PARTYHOST.eng();if(e)e.kqOpen(true);root.className="kq on lobby";lobbyDraw();push(true);}
  var live={
    /* we're in a Key Quest room (from the room's first message) */
    enter:function(k){ensureUI();S.me=(B()&&B().me())||"me";S.mode=window.__kqHost?"host":"guest";LIVE.pub=!!(k&&k.pub);
      if(S.mode==="guest"&&k&&k.state){apply(k.state);return;}
      root.className="kq on lobby";lobbyDraw();loop();
      if(S.mode==="host"){LIVE.bots=0;var e=window.PARTYHOST&&PARTYHOST.eng();try{if(e)e.bots(0);}catch(x){}push(true);}},   /* no bots unless the host turns them on */
    state:function(o){if(S.mode==="guest")apply(o);},
    act:function(m){if(S.mode!=="host"||!S.need||!S.needRes)return;if(m.from===S.need.id&&(m.t|0)===S.need.t)S.needRes(m.v|0);},
    result:function(rk){if(S.mode==="host"&&S.resWait){var r=S.resWait;S.resWait=null;setTimeout(function(){r(rk);},3500);}}
  };
  /* ---- the main menu's Key Quest: host (public / private), find a game, join with a code, or practice ---- */
  function menu(){
    ensureUI();S.mode="prac";root.className="kq on setup";loop();
    function nameOk(){var n=document.getElementById("inName");if(n&&n.value.trim())return true;close();try{B().menu("menu");}catch(e){}if(n){n.placeholder="Type your name first";n.focus();}return false;}
    $("kqSetup").innerHTML='<div class="kq-title">KEY QUEST</div><div class="kq-sub">The party board game: roll round the board, win minigames on everyone\'s songs, and buy the neon Unholy Keys. Up to 8 players.</div>'+
      '<div class="kq-col"><button class="kq-b" data-m="pub">🌍 Host a public game<small>anyone can find it</small></button><button class="kq-b" data-m="priv">🔒 Host a private game<small>friends join with the code</small></button>'+
      '<button class="kq-b alt" data-m="find">🔎 Find a game</button><button class="kq-b alt" data-m="code">🔢 Join with a code</button><button class="kq-b alt" data-m="prac">🤖 Practice with bots</button><button class="kq-b alt" data-m="x">Back</button></div><div id="kqFind"></div>';
    Array.prototype.forEach.call($("kqSetup").querySelectorAll("[data-m]"),function(b){b.onclick=function(){var m=b.getAttribute("data-m");
      if(m==="x"){close();return;}
      if(m==="prac"){close();try{B().practice();document.body.classList.remove("pr-open");}catch(e){}setTimeout(open,150);return;}
      if(!nameOk())return;
      if(m==="pub"||m==="priv"){close();PARTYHOST.start({tv:false,kq:true,pub:m==="pub"});return;}
      if(m==="code"){UKDLG.prompt("Room code","",function(c){c=(c||"").trim().toUpperCase();if(c){close();joinRoom(c);}});return;}
      if(m==="find")find();};});}
  function joinRoom(c){var r=document.getElementById("inRoom");if(r)r.value=c;var b=document.getElementById("enterBtn");if(b)b.click();}
  function find(){var box=$("kqFind");box.innerHTML='<div class="kq-sub">Looking for games…</div>';var sk;
    try{sk=new WebSocket(B().url());}catch(e){box.innerHTML='<div class="kq-sub">Couldn\'t reach the server.</div>';return;}
    sk.onopen=function(){sk.send(JSON.stringify({type:"kq-list"}));};
    sk.onerror=function(){box.innerHTML='<div class="kq-sub">Couldn\'t reach the server.</div>';};
    sk.onmessage=function(ev){var m;try{m=JSON.parse(ev.data);}catch(x){return;}if(m.type!=="kq-list")return;try{sk.close();}catch(x){}
      var L=Array.isArray(m.rooms)?m.rooms:[];
      box.innerHTML='<div class="kq-h">OPEN GAMES</div>'+(L.length?L.map(function(r){return '<button class="kq-song kq-room" data-c="'+esc(r.room)+'">'+esc(r.name)+'\'s game · '+(r.n|0)+'/'+(r.max|0)+' players <b>JOIN</b></button>';}).join(""):'<div class="kq-sub">No public games waiting right now. Host one!</div>')+'<div class="kq-row"><button class="kq-b alt" id="kqRef">↻ Refresh</button></div>';
      Array.prototype.forEach.call(box.querySelectorAll(".kq-room"),function(b){b.onclick=function(){close();joinRoom(b.getAttribute("data-c"));};});
      $("kqRef").onclick=find;};}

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
      ".kq.setup #kqSetup,.kq.end #kqEnd,.kq.lobby #kqLobby{display:block}#kqSetup,#kqEnd,#kqLobby{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:88vh;overflow:auto;background:rgba(18,12,38,.94);border:2px solid #7f77dd;box-shadow:0 0 30px rgba(61,242,255,.25);padding:16px;text-align:center}"+
      ".kq.setup #kqBot,.kq.end #kqBot,.kq.setup #kqHud,.kq.lobby #kqBot,.kq.lobby #kqHud{display:none}"+
      ".kq-code{font-size:13px;color:#FFE83D;margin:4px 0 6px}.kq-code b{font-size:20px;color:#fff;letter-spacing:3px}.kq-pl{text-align:left}.kq-pr{display:flex;align-items:center;gap:8px;padding:6px 4px;border-bottom:1px solid #2c2352;font-size:13px}.kq-pr i{width:10px;height:10px;flex:none}.kq-pr span{margin-left:auto;font:12px system-ui;color:#cfc6f2;text-align:right;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
      ".kq-col{display:flex;flex-direction:column;gap:8px;margin-top:12px}.kq-col .kq-b{width:100%}.kq-b small{display:block;font:11px system-ui;opacity:.85;margin-top:2px}.kq-room{width:100%;display:flex;justify-content:space-between}.kq-room b{color:#3DF2FF}"+
      ".kq-title{font:800 30px 'Silkscreen',monospace;color:#3DF2FF;text-shadow:0 0 12px #3DF2FF,0 0 2px #fff;margin:4px 0 8px;letter-spacing:2px}"+
      ".kq-sub{font:12px/1.45 system-ui,sans-serif;color:#cfc6f2;margin:6px 0}.kq-h{font-size:11px;color:#FF3DA8;margin:12px 0 6px;text-align:left}"+
      ".kq-songs{display:flex;flex-wrap:wrap;gap:5px;max-height:30vh;overflow:auto}.kq-song{font:12px system-ui;padding:7px 9px;background:#1d1538;color:#e8e2ff;border:2px solid #3a2f66;text-align:left}.kq-song.on{background:#3b2370;border-color:#FF3DA8}"+
      ".kq-row{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}.kq-opt{flex:1;font:800 13px 'Silkscreen',monospace;padding:9px;background:#1d1538;color:#fff;border:2px solid #3a2f66}.kq-opt small{display:block;font:11px system-ui;color:#b9b0e0;margin-top:3px}.kq-opt.on{border-color:#3DF2FF;box-shadow:0 0 10px rgba(61,242,255,.5)}"+
      ".kq-tbl{margin:10px auto;max-width:380px}.kq-tr{display:flex;gap:10px;align-items:center;padding:7px 10px;border-bottom:1px solid #3a2f66;font-size:14px}.kq-tr span{flex:1;text-align:left}.kq-tr em{font-style:normal;color:#3DF2FF}.kq-tr i{font-style:normal;color:#FFE83D;width:52px;text-align:right}.kq-tr.win{background:rgba(255,232,61,.12);border:2px solid #FFE83D}";
    document.head.appendChild(st);
    root=document.createElement("div");root.id="kq";root.className="kq";
    root.innerHTML='<canvas id="kqCv"></canvas><div id="kqHud"></div><button id="kqX" title="Leave Key Quest">X</button><div id="kqBot"><div id="kqMsg"></div><div id="kqCtl"></div></div><div id="kqSetup"></div><div id="kqEnd"></div><div id="kqLobby"></div>';
    document.body.appendChild(root);
    cv=$("kqCv");g=cv.getContext("2d");
    $("kqX").onclick=close;
  }
  function hud(){
    var h=$("kqHud");if(!h||!S.players)return;
    h.innerHTML=standingsList().map(function(p){return '<div class="kq-chip'+(S.cur===p?" cur":"")+'"><i style="background:'+p.color+'"></i>'+esc(isMe(p)?"YOU":p.name)+' <em>🗝'+p.keys+'</em> <u>'+p.notes+'♪</u></div>';}).join("")+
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
    if(root.classList.contains("setup")||root.classList.contains("lobby")||!S.sp){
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
      ART.neonKey(g,kp[0],kp[1]-R*2.1+Math.sin(now/400)*3,Math.max(2,Math.round(R/4.5)),ART.NEON_KEYS[Math.floor(now/600)%6],(now/2200)%1,1.2);}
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
  return{open:open,menu:menu,close:close,begin:begin,live:live,COST:COST};
})();
