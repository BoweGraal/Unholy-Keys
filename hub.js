/* The event center (story mode), built on world.js. You arrive in the lobby: doors to Beat Battle VR on the left,
   the Arcade straight ahead, the Raceway on the right. Each is its own room with a host. Talking to a host shows its
   games; "Play" starts one straight away (60 s) and brings you back to that host after. A zone is done once you've
   played a game from each of its groups; when all three are, onDone runs (the gig, then the cabin).
   Progress: localStorage uk_story_hub {done,seen,cards}.  HUB.start({looks:{you,partner},names:{you,partner},onDone}) */
var HUB=(function(){
  function G(m,l,how){return{m:m,l:l,how:how};}
  var ZONES=[
    {id:"race",l:"Raceway",c:"#F5C518",host:"Marshal",
     hi:"Welcome to the raceway! Every kart game lives out here.",
     cards:[{id:"rally",l:"Mars Rally",games:[G("kart","Mars Rally","Race round the track. Hold to go, steer into the corners, drift for a boost and grab the boxes.")]},
            {id:"kflag",l:"Kart flag",games:[G("kflag","Kart flag","Capture the flag in karts: grab their flag, drive it home. Your pulse knocks nearby karts away.")]},
            {id:"ksoc",l:"Kart soccer",games:[G("ksoc","Kart soccer","Push the disco ball into the other team's goal. Bump it with your kart; it rides on your hood if you drive straight.")]}]},
    {id:"arcade",l:"Arcade",c:"#FF3DA8",host:"Attendant",
     hi:"The arcade! Every machine is a different mini game, played to the music.",
     cards:[{id:"rhythm",l:"Rhythm",games:[G("step","Step dance","Hit the arrows as they reach the line, in time with the music."),G("aim","Target dance","Aim at the targets and hit them on the beat."),G("keys","Note highway","Play the notes as they come down the highway."),G("keys4","Highway, 4 keys","The highway with four lanes.")]},
            {id:"dance",l:"Dance",games:[G("free","Free dance","Move your character's arms and legs yourself."),G("mosh","Mosh pit","Jump, bump and pose in the pit."),G("keepy","Keepy uppy","Keep the balloons up."),G("walk","Dance walk race","Race to the end, stepping on the beat.")]},
            {id:"ride",l:"Ride",games:[G("skate","Roller rink","Skate round the rink and do tricks."),G("ice","Ice rink","Glide, then spin your stick the way the arrow shows."),G("pipe","Half pipe","Ride the pipe and do tricks in the air."),G("ski","Ski","Carve down the mountain."),G("run","Music run","Run, jump and slide to the music.")]},
            {id:"water",l:"Water",games:[G("fish","Fishing","Cast, wait for a bite, reel it in."),G("pond","Pool fishing","Fish the pool."),G("swim","Coin dive","Dive and collect the coins."),G("boats","Bumper boats","Bump the others out.")]},
            {id:"party",l:"Party",games:[G("sweep","The Big Sweep","Grab as much as you can before the time's up."),G("ball","Ball run","Steer the ball down the course."),G("dragon","Dragon riders","Fly your dragon.")]},
            {id:"team",l:"Team",games:[G("dungeon","Dungeon","Pick a class and fight through the dungeon together."),G("ctf","Capture the flag","Grab their flag and bring it home.")]}]},
    {id:"vr",l:"Beat Battle VR",c:"#B98CFF",host:"VR guide",
     hi:"Step into a pod for Beat Battle: two teams of heroes battle to push the amp across the middle.",
     cards:[{id:"push",l:"Beat Battle",games:[G("bbtut","Tutorial","Start as the Fairy: walk, heal your tank, hit the enemy. Swap into the tank for a 30-second 2 v 2, then it fills out to a 90-second 5 v 5."),G("push","Beat Battle","Pick a hero, use your skills and push the amp into their side. Hold the middle to win."),G("train","Training","Try every hero against practice dummies.")]}]}];
  var ZB={};ZONES.forEach(function(z){ZB[z.id]=z;});
  /* each zone's tutorial run: start it once at the host and it plays through these on autopilot (a 30 s how-to page, then
     a 60 s game, then the next) and brings you back when it's done. Arcade: one game from five of its groups. */
  var RUNS={arcade:["step","free","skate","swim","sweep","ctf"],race:["kart","kflag","ksoc"],vr:["bbtut"]};   /* the arcade: one game per section, Brian's picks */
  /* the event center's spoken lines (edited from the art studio's Story & rewards desk). {left} = how many games are left */
  var LINES={lobby1:"This is that new arcade I told you about! They're giving double experience during opening weekend, let's go check it out!",
    lobby2:"That's the host in the middle. Let's go say hi!",
    /* the lobby host, the first time you talk to them (then you and your partner), and after */
    hostHi:"The raceway's on the right, the arcade's straight ahead, and Beat Battle VR is on the left. If you beat all three you get this cool shirt and a prize token! Have fun!",
    hostYou:"Alright, where to first?",hostPartner:"Whatever you think.",
    hostAgain:"Raceway on the right, arcade ahead, Beat Battle VR on the left. Beat all three for the shirt and a prize token!",
    hostDone:"You beat all three! Enjoy the shirt, and spend that token wisely.",
    reward:"You got the Event Center shirt and 1 prize token!",
    /* the prize counter in the lobby */
    prizeHi:"Prize counter! Trade your tokens for something fun.",prizeGot:"Enjoy! Find it in your bag.",prizeBroke:"You'll need more tokens for that one.",
    /* the other arcade-goers walking about: talk to one and they say one of these */
    chat1:"Have you tried the roller rink? I fell on my face four times. Worth it.",
    chat2:"The kart soccer ball is a disco ball. A DISCO BALL.",
    chat3:"I heard there's a lounge downstairs where people play live.",
    chat4:"Every game here moves to the music. Bring a good song!",
    chat5:"Double XP all weekend. I'm not leaving until Sunday.",
    chat6:"Beat Battle VR is wild. Pick the tank, trust me.",
    chat7:"My high score on step dance is going on the big screen someday.",
    chat8:"The Big Sweep is just shopping, but chaos. I love it.",
    tourDone:"You've done the tour! Every machine here is free to play any time.",
    follow1:"Come on, I'll show you round. This way!",followN:"Right, next one. Follow me!",
    letsGo:"Let's go!",lastGo:"Last one, let's go!",
    backMore:"Nice! {left} more on the tour: talk to me to carry on.",backWelcome:"Welcome back!",
    byeLeft:"Nice job, you've finished the {zone} tour! Go check out {left} next!",byeAll:"Nice job, you've finished the tour! That's the whole event center. I think {partner} wants a word.",
    partnerAsk:"Hey, come here a sec. That was so much fun... I've got something to ask you about the music show."};
  function TL(k,o){var t=LINES[k]||"";if(o)for(var q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
  /* what the host says about each section when they walk you over to it */
  var INTRO={rhythm:"Rhythm is all about timing: hit every arrow right on the beat.",dance:"Dance is all about moving and grooving: your arms and legs, your way.",
    ride:"Ride is wheels, blades and boards: skate, glide and pull tricks to the music.",water:"Water's all splashing about: fishing, diving and bumper boats, all moving with the song.",
    party:"Party games are chaos for everyone at once: grab, race and fly.",team:"Team games: pick a side and win it together.",
    rally:"Racing! Round the track, drift the corners, grab the boxes.",kflag:"Capture the flag, but in karts.",ksoc:"Soccer with karts and a giant disco ball.",push:"This is Beat Battle: heroes, skills and an amp to push."};
  function gameOf(m){for(var i=0;i<ZONES.length;i++)for(var j=0;j<ZONES[i].cards.length;j++){var cd=ZONES[i].cards[j];for(var k=0;k<cd.games.length;k++)if(cd.games[k].m===m)return{z:ZONES[i],cd:cd,gm:cd.games[k]};}return null;}
  function runOf(z){return (RUNS[z.id]||[]).map(function(m){var f=gameOf(m);return{m:m,l:f.gm.l,card:f.cd.id,cardL:f.cd.l};});}
  function runLeft(z){return runOf(z).filter(function(r){return !ST.games[r.m];});}
  var ST={done:{},seen:{},cards:{},games:{}};
  function load(){try{var d=JSON.parse(localStorage.getItem("uk_story_hub")||"null");if(d){ST.done=d.done||{};ST.seen=d.seen||{};ST.cards=d.cards||{};ST.games=d.games||{};}}catch(e){}}
  function save(){try{localStorage.setItem("uk_story_hub",JSON.stringify(ST));}catch(e){}}
  function zoneDone(z){return runLeft(z).length===0;}
  function allDone(){return ZONES.every(function(z){return ST.done[z.id];});}
  function B(x,y,w,h){return[x,y,w,h];}function inB(b,x,y){return x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3];}

  /* ---- the rooms ---- */
  function chk(R,x0,y0,w,h,a,b,t){t=t||16;for(var y=y0;y<y0+h;y+=t)for(var x=x0;x<x0+w;x+=t)R(x,y,Math.min(t,x0+w-x),Math.min(t,y0+h-y),(((x-x0)/t+(y-y0)/t)|0)%2?a:b);}
  function wallTop(R,w,c1,c2){R(0,0,w,40,c1);for(var x=0;x<w;x+=12)R(x,0,1,40,c2);R(0,38,w,2,"#000");}
  function label(g,R,t,x,y,c){try{var lw=t.length*6+8;R(x-lw/2,y,lw,12,"#0b0814");R(x-lw/2,y,lw,1,c);ART.pixText(g,t,x,y+3,1,c,"center");}catch(e){}}
  /* the gold star on anything you've played */
  function star(R,x,y,now){var b=Math.round(Math.sin(now/300)),c="#FFE83D";y+=b;R(x-1,y-4,2,2,c);R(x-4,y-2,8,2,c);R(x-3,y,6,2,c);R(x-3,y+2,2,2,c);R(x+1,y+2,2,2,c);R(x-1,y-2,2,2,"#fff");}
  function drawMachine(g,R,mc,now,hot){var played=ST.games&&ST.games[mc.game.m],c=mc.col,x=mc.x,y=mc.y;
    if(mc.kind==="cab"){R(x-13,y-34,26,36,"#000");R(x-12,y-33,24,34,"#2a2440");R(x-12,y-33,24,3,c);R(x-9,y-28,18,13,hot?c:"#0b0814");R(x-8,y-27,16,11,"#0b0814");
      for(var q=0;q<4;q++)R(x-6+q*4,y-19-((q*3+Math.floor(now/250)+x)%5),2,2,c);R(x-8,y-11,16,4,"#3a3458");R(x-5,y-10,2,2,"#E8505B");R(x+2,y-10,2,2,"#3DF2FF");R(x-9,y-4,18,3,"#1a1430");
      R(x+8,y-31,3,3,played?"#4CC38A":"#3a3458");}
    else if(mc.kind==="kart"){R(x-10,y-5,20,10,c);R(x-6,y-9,12,4,"#ffffff");R(x-12,y-7,4,4,"#14102a");R(x+8,y-7,4,4,"#14102a");R(x-12,y+3,4,4,"#14102a");R(x+8,y+3,4,4,"#14102a");if(hot){R(x-14,y+9,28,1,"#F5C518");}
}
    else if(mc.kind==="pod"){var glow=hot||Math.sin(now/400+x)>0;R(mc.x-6,mc.y-16,12,10,glow?"#B98CFF":"#6a3ad0");
      var lt=mc.game.m==="train"?"TRAINING":mc.game.m==="bbtut"?"TUTORIAL":"BEAT BATTLE";label(g,R,lt,x,y+8,played?"#4CC38A":"#B98CFF");}
    if(played)star(R,mc.kind==="pod"?x:x+10,mc.kind==="cab"?y-42:mc.kind==="pod"?y-32:y-20,now);
    if(hot&&mc.kind!=="pod"){g.globalAlpha=0.25+0.15*Math.sin(now/150);R(x-15,y-36,30,40,"#F5C518");g.globalAlpha=1;}}
  var ROOMS={
    lobby:{w:340,h:250,title:"The Event Center",
      start:{x:170,y:212,dir:2},
      solids:[B(0,0,340,44),B(40,170,40,30),B(260,170,40,30),B(244,46,72,20)],   /* the prize counter top right */
      doors:[{x:146,y:36,w:48,h:14,to:"arcade"},{x:0,y:40,w:12,h:210,to:"vr"},{x:328,y:40,w:12,h:210,to:"race"}],   /* walk off the left / right edge anywhere */
      floor:function(g,now,R){chk(R,0,40,340,210,"#2a2440","#322a4c");wallTop(R,340,"#1a1430","#221a3c");
        R(144,6,52,36,"#000");R(146,8,48,34,"#05030a");R(146,8,48,2,"#FF3DA8");R(146,8,2,34,"#FF3DA8");R(192,8,2,34,"#FF3DA8");label(g,R,"ARCADE",170,-8+20,"#FF3DA8");
        R(0,108,8,48,"#05030a");R(6,108,2,48,"#B98CFF");R(332,108,8,48,"#05030a");R(332,108,2,48,"#F5C518");
        label(g,R,"< BEAT BATTLE VR",58,90,"#B98CFF");label(g,R,"RACEWAY >",296,90,"#F5C518");
        [40,260].forEach(function(fx){R(fx,170,40,30,"#3a3458");R(fx+4,174,32,22,"#2a6a9a");for(var w=0;w<4;w++)R(fx+6+((w*9+Math.floor(now/180))%28),176+w*5,4,1,"#7ab8e0");R(fx+18,162,4,14,"#9ad0f0");});R(150,60,40,176,"rgba(255,61,168,.08)");
        R(146,236,48,14,"#4a4658");for(var s=0;s<3;s++)R(146,238+s*4,48,1,"#6a6680");
        /* the prize counter: shelves of prizes on the wall behind, the counter in front */
        R(246,8,68,32,"#14102a");R(246,8,68,2,"#F5C518");R(248,20,64,2,"#3a3458");R(248,32,64,2,"#3a3458");
        [["#B98CFF",254,13],["#3DF2FF",268,13],["#E8505B",284,13],["#F5C518",300,13],["#FF3DA8",256,25],["#4CC38A",272,25],["#3DB2FF",290,25],["#FF8A3D",304,25]].forEach(function(q){R(q[1],q[2],8,7,q[0]);R(q[1]+1,q[2]+1,3,2,"#fff");});
        R(244,50,72,16,"#3a2a5a");R(244,50,72,3,"#F5C518");R(244,63,72,3,"#1a1430");label(g,R,"PRIZES",280,68,"#F5C518");}},
    arcade:{w:380,h:360,title:"The Arcade",zone:"arcade",
      start:{x:190,y:330,dir:2},host:{x:52,y:316},solids:[B(0,0,380,44)],
      doors:[{x:0,y:346,w:380,h:14,to:"lobby"}],   /* walk off the bottom edge */
      floor:function(g,now,R){chk(R,0,40,380,320,"#1c1232","#241640");wallTop(R,380,"#160e2a","#20163a");
        R(166,352,48,8,"#05030a");R(166,352,48,2,"#FF3DA8");label(g,R,"LOBBY",190,336,"#bdb3e6");}},
    race:{w:380,h:260,title:"The Raceway",zone:"race",
      start:{x:28,y:124,dir:1},host:{x:70,y:100},
      solids:[B(150,70,170,110),B(326,20,50,30)],
      doors:[{x:0,y:0,w:12,h:260,to:"lobby"}],   /* walk off the left edge, anywhere along it */
      floor:function(g,now,R){R(0,0,380,260,"#3a3a3a");for(var y=0;y<260;y+=20)for(var x=0;x<380;x+=40)R(x+((y/20)%2?20:0),y,2,2,"#454545");
        R(150,70,170,110,"#3a7a3a");R(148,68,174,2,"#fff");R(148,180,174,2,"#fff");for(var k=0;k<10;k++){R(148,70+k*11,2,6,k%2?"#E8505B":"#fff");R(320,70+k*11,2,6,k%2?"#fff":"#E8505B");}
        for(var c=0;c<8;c++)R(200+c*5,50+(c%2)*3,5,3,c%2?"#14102a":"#fff");R(170,212,150,30,"#2e2e2e");for(var sl=0;sl<4;sl++)R(170+sl*50,212,2,30,"#fff");label(g,R,"PICK A KART",245,246,"#F5C518");
        [["#E8505B",0],["#3DB2FF",0.33],["#4CC38A",0.66]].forEach(function(kt){var u=(now/9000+kt[1])%1,L=2*(210+150),d=u*L,kx,ky;
          if(d<210){kx=130+d;ky=55;}else if(d<360){kx=340;ky=55+(d-210);}else if(d<570){kx=340-(d-360);ky=205;}else{kx=130;ky=205-(d-570);}
          R(kx-5,ky-3,10,6,kt[0]);R(kx-3,ky-5,6,2,"#fff");R(kx-6,ky-4,2,2,"#14102a");R(kx+4,ky-4,2,2,"#14102a");R(kx-6,ky+2,2,2,"#14102a");R(kx+4,ky+2,2,2,"#14102a");});
        R(326,20,50,30,"#2a2440");R(326,20,50,5,"#F5C518");R(334,30,34,20,"#14102a");label(g,R,"GARAGE",351,6,"#F5C518");
        R(0,0,4,260,"#05030a");R(4,0,2,260,"#F5C518");label(g,R,"< LOBBY",30,60,"#bdb3e6");}},
    vr:{w:280,h:220,title:"Beat Battle VR",zone:"vr",
      start:{x:250,y:124,dir:3},host:{x:232,y:100},
      solids:[B(28,44,44,30),B(128,44,44,30),B(28,144,44,30),B(128,144,44,30)],
      doors:[{x:268,y:0,w:12,h:220,to:"lobby"}],
      floor:function(g,now,R){R(0,0,280,220,"#140e26");for(var y=0;y<220;y+=12)R(0,y,280,1,"#2a1a50");for(var x=0;x<280;x+=12)R(x,0,1,220,"#2a1a50");
        [[50,70],[150,70],[50,170],[150,170]].forEach(function(pp,i){var glow=Math.sin(now/400+i)>0;for(var yy=0;yy<22;yy++){var hw=Math.round(Math.sqrt(Math.max(0,484-(22-yy)*(22-yy))));R(pp[0]-hw,pp[1]-26+yy,hw*2,1,yy%4===0?"#8E5CF0":"#5a2ab0");}R(pp[0]-22,pp[1]-4,44,8,"#3a1a7a");R(pp[0]-6,pp[1]-16,12,10,glow?"#B98CFF":"#6a3ad0");});
        R(272,108,8,48,"#05030a");R(272,108,2,48,"#B98CFF");label(g,R,"LOBBY >",250,158,"#bdb3e6");}}};

  /* the prize counter: what's on the shelf and what it costs in prize tokens (edited from the desk) */
  var PRIZES=[{id:"vr_headset",cost:1,lv:0},{id:"trampoline",cost:1,lv:0},{id:"boombox",cost:1,lv:3},{id:"toy_car",cost:1,lv:2},{id:"couch",cost:1,lv:4},{id:"jump_rope",cost:1,lv:5},{id:"toy_heli",cost:1,lv:6},{id:"glow_sticks",cost:1,lv:8},{id:"lighter",cost:1,lv:0},{id:"fedora",cost:1,lv:4},{id:"zombie_mask",cost:1,lv:7},{id:"light_shoes",cost:1,lv:10}];   /* lv: the performer level it comes into stock at (the free dance ones come in over time) */
  /* the other arcade-goers: where each one paces back and forth in each room */
  var CROWD={lobby:[[[60,96],[128,96]],[[212,96],[290,96]],[[110,150],[236,150]],[[118,226],[226,226]]],
    arcade:[[[70,60],[330,60]],[[90,142],[320,142]],[[120,310],[330,310]]],
    race:[[[40,204],[130,204]],[[196,196],[306,196]]],vr:[[[96,112],[196,112]]]};
  var CNAMES=["Jess","Marco","Tam","Dee","Kofi","Lin","Rosa","Max","Ivy","Sol"];
  function chatKeys(){return Object.keys(LINES).filter(function(k){return /^chat\d+$/.test(k)&&LINES[k];});}
  /* the prize for beating all three zones */
  function giveReward(){if(!window.UKINV||UKINV.has("shirt_ec"))return false;UKINV.add("shirt_ec",1,"event center");UKINV.add("token",1,"event center");return true;}
  function start(o){o=o||{};load();
    var names=o.names||{you:"You",partner:"Riley"},looks=o.looks||{},W=null,cur=null,ended=false;
    var hostLook={};ZONES.forEach(function(z,i){try{hostLook[z.id]=ART.looks.random(i*13+5);}catch(e){}});try{hostLook.lobby=ART.looks.random(77);hostLook.prize=ART.looks.random(91);}catch(e){}var chatN=0;
    /* the objective box: in the lobby every zone with its count; in a zone its groups as chips that fill in as you play them */
    function cnt(z){var r=runOf(z);return r.length-runLeft(z).length;}
    /* the tracker kept small (Brian, Dec 19): thin chips, one line of text above them */
    function chipH(t,col,ok){return '<span style="display:inline-block;margin:2px 3px 0 0;padding:0 4px;font-size:9px;border:1px solid '+(ok?"#4CC38A":col)+';background:'+(ok?"#4CC38A":"transparent")+';color:'+(ok?"#0b0814":col)+'">'+(ok?"&#10003; ":"")+t+'</span>';}
    function hudPaint(){if(!W)return;var z=ROOMS[cur]&&ROOMS[cur].zone?ZB[ROOMS[cur].zone]:null;
      var xpH="";try{if(window.UKPERF){var ps=UKPERF.state();xpH=' <span style="font-size:9px;color:#cfc8f0">&middot; Lv '+ps.level+' &middot; '+ps.xp+(ps.next?'/'+ps.next:'')+' XP'+(UKPERF.double&&UKPERF.double()?' <b style="color:#F5C518">&middot; 2&times; XP</b>':'')+'</span>';}}catch(e){}
      if(!z){W.hud("<b>Tutorial: try every zone</b>"+xpH+"<div>"+ZONES.map(function(q){var n=cnt(q);return chipH(q.l+" "+n+"/"+runOf(q).length,q.c,ST.done[q.id]);}).join("")+"</div>");return;}
      var n=cnt(z),COL={rhythm:"#3DF2FF",dance:"#FF3DA8",ride:"#B6FF3D",water:"#3DB2FF",party:"#FF8A3D",team:"#B98CFF"};
      var R=runOf(z);W.hud("<b>"+z.l+": "+n+"/"+R.length+(ST.done[z.id]?" &#10003; done":"")+'</b>'+xpH+'<div style="height:3px;background:#2a2244;margin:3px 0 1px"><div style="height:3px;width:'+Math.round(n/R.length*100)+'%;background:#4CC38A"></div></div>'+
        R.map(function(r){return chipH(r.l,COL[r.card]||z.c,ST.games[r.m]);}).join(""));}
    function p(text,ms){if(W)W.line(names.partner,text,ms);}
    /* the host: where you're at in this zone (playing happens at the machines) */
    function openZone(z){var R=runOf(z),left=runLeft(z);
      var h='<h2 style="color:'+z.c+'">'+z.l+'</h2><p class="sub"><b style="color:#fff">'+z.host+':</b> '+z.hi+(left.length&&z.id==="vr"?" Step into the tutorial: you'll learn the Fairy, swap into the tank for a 2 v 2, then it fills out into a full 5 v 5 battle.":left.length?" Start the tour and I'll take you through "+(R.length>1?"these "+R.length+" games":"it")+": a 30-second how-to, then 60 seconds of play"+(R.length>1?", then the next":"")+".":" You've done the tour! Every machine here is free to play any time.")+'</p>';
      R.forEach(function(r,i){var ok=ST.games[r.m];h+='<div style="display:flex;gap:10px;align-items:baseline;padding:8px 10px;margin:0 0 6px;background:#110c20;border:2px solid '+(ok?"#4CC38A":"#2a2244")+'"><b style="font:13px Silkscreen,monospace;color:'+(ok?"#4CC38A":"#fff")+'">'+(ok?"&#10003; ":(i+1)+". ")+r.l+'</b><span style="color:#bdb3e6">'+r.cardL+'</span></div>';});
      if(left.length)h+='<button data-a="run" style="background:#F5C518;font-size:14px;padding:14px 18px;margin-top:6px">&#9654; '+(left.length<R.length?"Continue ("+left.length+" left)":z.id==="vr"?"Start the tutorial":"Start the tour")+'</button>';
      W.panel(h,{onClick:function(a){if(a!=="run")return;hide();window.ukTryGame({zone:z.id,run:left.map(function(r){return{game:r.m,card:r.card};})});},onClose:function(){checkZone(z);}});}
    /* talking to the host: a little cutscene. They walk you over to the next section, tell you what it's about, and launch
       its game. One section per talk; come back and talk again for the next */
    var guiding=false,chain=null;
    function guide(z,npc){var left=runLeft(z);if(guiding)return;
      if(!left.length){W.line(z.host,TL("tourDone"),3200,z.c);return;}
      try{if(window.ukUnlockAudio)window.ukUnlockAudio();}catch(e){}   /* inside the tap: the game a few seconds from now gets its sound */
      var r=left[0],f=gameOf(r.m),MCs=machines(cur),mc=MCs.filter(function(m){return m.kind==="sign"&&m.card===r.card;})[0]||MCs.filter(function(m){return m.game&&m.game.m===r.m;})[0];
      var tx=mc?mc.x:npc.x,ty=mc?(mc.kind==="sign"?mc.y+86:mc.kind==="kart"?mc.y-22:mc.y+30):npc.y;   /* stand in front of that section's machines */
      if(mc&&mc.kind==="sign"){var gm0=MCs.filter(function(m){return m.game&&m.game.m===r.m;})[0];if(gm0)tx=gm0.x;}
      ty=Math.min(ty,(ROOMS[cur].h||300)-30);
      guiding=true;W.lock(true);var n0=left.length===runOf(z).length;
      W.line(z.host,TL(n0?"follow1":"followN"),2400,z.c);
      var arrived=0;function both(){if(++arrived<2)return;npc.dir=1;
        var cardL=f?f.cd.l:r.cardL,how=f?f.gm.how:"";
        W.line(z.host,(INTRO[r.card]||cardL+"!"),3400,z.c);
        setTimeout(function(){if(!W)return;W.line(z.host,"Try "+r.l+": "+how,4200,z.c);},3500);
        setTimeout(function(){if(!W)return;p(TL(left.length>1?"letsGo":"lastGo"),1400);},7800);
        setTimeout(function(){guiding=false;if(!W)return;W.lock(false);hide();chain=z.id;try{sessionStorage.setItem("uk_hub_chain",z.id);}catch(e){}window.ukTryGame({zone:z.id,run:[{game:r.m,card:r.card}]});},9200);}
      W.npcTo(npc,tx-16,ty,both);setTimeout(function(){if(W)W.walk(tx+12,ty+4,both);},350);}
    window.ukHubGuide=function(){var rm=ROOMS[cur],z=rm&&rm.zone?ZB[rm.zone]:null;if(z&&W&&W.__host)guide(z,W.__host);};
    /* a machine (or kart, or pod): one game, how it plays, and Play */
    function openGame(mc){var z=ZB[mc.zone],gm=mc.game,done=ST.games&&ST.games[gm.m];
      W.panel('<h2 style="color:'+mc.col+'">'+gm.l+'</h2><p class="sub">'+mc.cardL+(done?' · <span style="color:#4CC38A">&#10003; played</span>':'')+'</p><p style="margin:0 0 14px">'+gm.how+'</p>'+
        (window.ukTryGame?'<button data-a="play" style="background:#F5C518;font-size:14px;padding:14px 18px">&#9654; Play (60 s)</button>':'<a class="btn" style="background:#F5C518;font-size:14px;padding:14px 18px" href="venue.html?v=1.82.861&practice&hub=1&at='+z.id+'">&#9654; Play (60 s)</a>'),
        {onClick:function(a){if(a!=="play")return;hide();window.ukTryGame({zone:z.id,run:[{game:gm.m,card:mc.card}]});}});}   /* the game starts on this page, inside the tap, so its music plays straight away */
    /* the event center steps aside while a game plays, and comes back at that room after */
    function hide(){if(W){W.destroy();W=null;}}
    window.ukHubShow=function(zone){load();enter(ROOMS[zone]?zone:"lobby",null,true);var z=ZB[zone];
      var xr=window.__hubXp;window.__hubXp=null;if(xr&&W){W.toast("+"+xr.gained+" XP"+(xr.double?" (2× opening weekend)":""));
        (xr.ups||[]).forEach(function(l,k){var u=window.UKPERF&&UKPERF.unlocksAt(l);setTimeout(function(){if(W)W.toast("LEVEL "+l+"! +"+(u&&u.keys.length?"2 golden notes":"1 golden note")+" for the instrument and stage shops");},1600+k*2600);});}
      /* back from a guided game: straight on to the next explainer (no need to talk again), until the zone's done */
      var ch=null;try{ch=sessionStorage.getItem("uk_hub_chain");}catch(e){}
      if(z&&ch===z.id){if(runLeft(z).length){setTimeout(function(){if(W&&W.__host)guide(z,W.__host);},700);return;}try{sessionStorage.removeItem("uk_hub_chain");}catch(e){}}
      if(z&&!checkZone(z)){var left=runLeft(z).length;setTimeout(function(){if(W)W.line(z.host,left?TL("backMore",{left:left}):TL("backWelcome"),3400,z.c);},400);}};
    function checkZone(z){if(!zoneDone(z)||ST.done[z.id])return false;ST.done[z.id]=1;save();hudPaint();
      var left=ZONES.filter(function(q){return !ST.done[q.id];}),nm=function(q){return q.id==="vr"?"Beat Battle VR":"the "+q.l.toLowerCase();};
      /* the host signs off, and points you at what's left; with everything done, your partner wants a word in the lobby */
      var bye=left.length?TL("byeLeft",{zone:z.l.toLowerCase(),left:left.map(nm).join(" or ")}):TL("byeAll",{partner:names.partner});
      setTimeout(function(){if(W)W.line(z.host,bye,4600,z.c);},500);
      if(!left.length&&giveReward())setTimeout(function(){if(W)W.toast(TL("reward"),4200);},300);
      if(!left.length)setTimeout(function(){if(!W||ended)return;W.fade(function(){enter("lobby");W.lock(true);W.go(170,150);
        setTimeout(function(){p(TL("partnerAsk"),4200);},500);
        setTimeout(finish,4900);});},5400);
      return true;}
    function finish(){if(ended)return;ended=true;if(W)W.destroy();W=null;if(o.onDone)o.onDone();}
    /* the machines in each room: one per game */
    function machines(id){var out=[],z=ZB[id];if(!z)return out;
      if(id==="arcade"){var COL={rhythm:"#3DF2FF",dance:"#FF3DA8",ride:"#B6FF3D",water:"#3DB2FF",party:"#FF8A3D",team:"#B98CFF"},rows=[["rhythm","dance"],["ride","water"],["party","team"]];
        rows.forEach(function(rw,ri){var x=24,y=114+ri*84;rw.forEach(function(cid){var cd=z.cards.filter(function(c){return c.id===cid;})[0];cd.games.forEach(function(gm){out.push({kind:"cab",x:x+13,y:y,zone:id,card:cid,cardL:cd.l,game:gm,col:COL[cid],sign:null});x+=32;});
          out.push({kind:"sign",x:x-cd.games.length*32/2-3,y:y-50,text:cd.l.toUpperCase(),col:COL[cid],card:cid});x+=22;});});}
      else if(id==="race"){z.cards.forEach(function(cd,i){out.push({kind:"kart",x:190+i*60,y:226,zone:id,card:cd.id,cardL:cd.l,game:cd.games[0],col:["#E8505B","#3DB2FF","#4CC38A"][i]});});}
      else if(id==="vr"){var P=[[50,70],[150,70],[50,170],[150,170]];P.forEach(function(pp,i){var cd=z.cards[0],gm=cd.games[i===0?0:i===1?1:2];out.push({kind:"pod",x:pp[0],y:pp[1],zone:id,card:cd.id,cardL:["Tutorial pod","Battle pod","Training pod","Training pod"][i],game:gm,col:"#B98CFF"});});}
      return out;}
    var LOBBY_AT={arcade:{x:170,y:58,dir:2},vr:{x:24,y:120,dir:1},race:{x:316,y:120,dir:3}};
    function enter(id,from,byHost){var rm=ROOMS[id];cur=id;if(W)W.destroy();
      var st=rm.start;if(id==="lobby"&&from&&LOBBY_AT[from])st=LOBBY_AT[from];if(byHost&&rm.host)st={x:rm.host.x,y:rm.host.y+26,dir:2};
      var z=rm.zone?ZB[rm.zone]:null,npcs=[],spots=[];
      if(z){npcs.push({x:rm.host.x,y:rm.host.y,look:hostLook[z.id],dir:0,mark:function(){return !ST.done[z.id]&&!ST.seen["host_"+z.id];}});spots.push({x:rm.host.x,y:rm.host.y,r:26,label:"Talk",zone:z});}
      if(id==="lobby"){var lh={x:170,y:124,look:hostLook.lobby,dir:2,mark:function(){return !ST.seen.lobbyHost;}};npcs.push(lh);spots.push({x:170,y:124,r:26,label:"Talk",lobbyHost:lh});}
      if(id==="lobby"){var pc={x:280,y:46,look:hostLook.prize,dir:0};npcs.push(pc);spots.push({x:280,y:70,r:22,dy:12,py:40,label:"Prizes",prizes:pc});}
      var crowd=(CROWD[id]||[]).map(function(path,i){var sd=(id.length*31+i*17)|0,n={x:path[0][0]+(path[1][0]-path[0][0])*((sd%10)/10),y:path[0][1],look:null,dir:2,spd:0.38,path:path,leg:sd%2,crowd:true,name:CNAMES[(sd+i)%CNAMES.length]};
        try{n.look=ART.looks.random(sd+101);}catch(e){}n.resume=function(){pace(n);};npcs.push(n);spots.push({x:n.x,y:n.y,r:22,label:"Talk",npc:n,crowd:n});return n;});
      function pace(n){if(!W||n.busy)return;var t=n.path[n.leg];n.leg=1-n.leg;W.npcTo(n,t[0],t[1],function(){n.dir=2;n.wt=setTimeout(function(){pace(n);},1200+Math.random()*2800);});}
      function chat(n){var K=chatKeys();if(!K.length)return;n.busy=true;clearTimeout(n.wt);n.tx=null;n.moving=false;var me=W.me;n.dir=Math.abs(me.x-n.x)>Math.abs(me.y-n.y)?(me.x<n.x?3:1):(me.y<n.y?0:2);
        W.line(n.name,LINES[K[chatN++%K.length]],3600,"#3DF2FF");clearTimeout(n.bt);n.bt=setTimeout(function(){n.busy=false;pace(n);},3800);}
      function prizeCounter(msg){if(!window.UKINV){W.line("Prizes","The counter's closed right now.",2400,"#F5C518");return;}var tk=UKINV.count("token");
        W.panel('<h2 style="color:#F5C518">Prize counter</h2><p class="sub">'+(msg||TL("prizeHi"))+'</p><p style="margin:0 0 10px;color:#FFE83D">You have '+tk+' prize token'+(tk===1?'':'s')+'</p>'+
          PRIZES.filter(function(q){return UKINV.ITEMS[q.id];}).slice().sort(function(a,b){return (a.lv|0)-(b.lv|0);}).map(function(q){var it=UKINV.ITEMS[q.id],n=UKINV.count(q.id),lv=0;try{lv=UKPERF.state().level;}catch(e){}
            var pv=UKINV.hasPreview&&UKINV.hasPreview(q.id);
            if((q.lv|0)>lv)return '<div style="display:flex;gap:10px;align-items:center;margin:0 0 10px;padding:8px;border:2px dashed #2a2244;flex-wrap:wrap"><canvas data-pi="'+q.id+'" style="position:static;inset:auto;width:'+(pv?'144px;height:108px':'48px;height:48px')+';image-rendering:pixelated;background:#0b0814;flex:none;opacity:.55"></canvas><div style="flex:1;min-width:150px;opacity:.75"><b style="font:12px Silkscreen,monospace;color:#bdb3e6">&#128274; '+it.l+'</b><div>'+it.desc+'</div><div style="color:#F5C518;margin-top:4px">In stock at performer level '+q.lv+'.</div></div></div>';
            return '<div style="display:flex;gap:10px;align-items:center;margin:0 0 10px;padding:8px;border:2px solid #2a2244;flex-wrap:wrap"><canvas data-pi="'+q.id+'" style="position:static;inset:auto;width:'+(UKINV.hasPreview&&UKINV.hasPreview(q.id)?'144px;height:108px':'48px;height:48px')+';image-rendering:pixelated;background:#0b0814;flex:none;border:2px solid #2a2244"></canvas><div style="flex:1;min-width:150px"><b style="font:12px Silkscreen,monospace;color:#fff">'+it.l+'</b>'+(n?' <span style="color:#4CC38A;font:10px Silkscreen,monospace">have '+n+'</span>':'')+'<div>'+it.desc+'</div></div>'+
              '<button data-a="buy:'+q.id+'"'+(tk<q.cost?' disabled':'')+' style="background:#F5C518;flex:none">'+q.cost+' token'+(q.cost===1?'':'s')+'</button></div>';}).join("")+
          '<p class="sub">Win tokens in Minigame Music Shows and Key Quest: 1 for getting to the end, 1 more for winning.</p>',
          {onClick:function(a){if(!/^buy:/.test(a))return;var id=a.slice(4),q=PRIZES.filter(function(x){return x.id===id;})[0];if(!q)return;
            if(UKINV.count("token")<q.cost){prizeCounter(TL("prizeBroke"));return;}UKINV.take("token",q.cost);UKINV.add(id,1,"prize counter");W.toast("Got: "+UKINV.ITEMS[id].l+"!",2200);prizeCounter(TL("prizeGot"));}});
        W.root.querySelectorAll("canvas[data-pi]").forEach(function(c){var pid=c.getAttribute("data-pi");if(UKINV.hasPreview&&UKINV.hasPreview(pid))UKINV.preview(c,pid);else UKINV.icon(c,UKINV.ITEMS[pid].icon,4);});}
      function lobbyHost(){var first=!ST.seen.lobbyHost;ST.seen.lobbyHost=1;save();
        if(allDone()){W.line("Host",TL("hostDone"),3600,"#F5C518");return;}
        if(!first){W.line("Host",TL("hostAgain"),4000,"#F5C518");return;}
        W.lock(true);W.line("Host",TL("hostHi"),5600,"#F5C518");
        setTimeout(function(){if(W)W.line(names.you,TL("hostYou"),2600,"#3DF2FF");},5800);
        setTimeout(function(){if(W){p(TL("hostPartner"),2800);W.lock(false);}},8600);}
      var MC=machines(id),solids=rm.solids.slice();MC.forEach(function(mc){if(mc.kind==="sign")return;if(mc.kind==="cab")solids.push(B(mc.x-13,mc.y-34,26,36));if(mc.kind==="kart")solids.push(B(mc.x-10,mc.y-6,20,10));spots.push({x:mc.x,y:mc.y,r:mc.kind==="pod"?30:20,dy:mc.kind==="pod"?14:12,py:mc.kind==="cab"?50:30,label:mc.game.l,mc:mc});});
      W=WORLD.create({title:rm.title,actIdle:"Talk",w:rm.w,h:rm.h,start:st,look:looks.you,partner:{look:looks.partner,name:names.partner},npcs:npcs,spots:spots,doors:rm.doors,
        solid:function(x,y){for(var i=0;i<solids.length;i++)if(inB(solids[i],x,y))return true;return false;},
        floor:function(g,now,api){rm.floor(g,now,api.R);MC.forEach(function(mc){if(mc.kind!=="sign")return;var ok=ST.cards[id+":"+mc.card],R=api.R;label(g,R,mc.text,mc.x,mc.y,ok?"#4CC38A":mc.col);
          var bx=mc.x+mc.text.length*3+8;R(bx,mc.y+1,10,10,"#000");R(bx+1,mc.y+2,8,8,ok?"#4CC38A":"#2a2244");if(ok){R(bx+2,mc.y+6,2,2,"#fff");R(bx+4,mc.y+7,2,2,"#fff");R(bx+6,mc.y+3,2,4,"#fff");}});},
        things:function(now,api){var R=api.R,nr=api.near();return MC.filter(function(mc){return mc.kind!=="sign";}).map(function(mc){return{y:mc.y,draw:function(g){drawMachine(g,R,mc,now,nr&&nr.mc===mc);}};});},
        back:id==="lobby"?{label:"Menu",go:function(){location.href="venue.html";}}:null,   /* in a zone you walk back out (off the edge with the arrow); no Lobby button */
        onAct:function(s){if(s.lobbyHost){lobbyHost();return;}if(s.prizes){prizeCounter();return;}if(s.crowd){chat(s.crowd);return;}if(s.zone){ST.seen["host_"+s.zone.id]=1;save();guide(s.zone,npcs[0]);}else if(s.mc)openGame(s.mc);},
        onDoor:function(d){W.fade(function(){enter(d.to,id);});}});
      W.__host=z?npcs[0]:null;hudPaint();crowd.forEach(function(n){n.wt=setTimeout(function(){pace(n);},400+Math.random()*1500);});
      if(z&&!ST.seen[z.id]){ST.seen[z.id]=1;save();p({race:"Look at those karts go! Let's find the marshal.",arcade:"So many machines. The attendant can show us round.",vr:"VR pods! The guide's right there."}[z.id],3400);}
      if(id==="lobby"&&!ST.seen.start){ST.seen.start=1;save();setTimeout(function(){p(TL("lobby1"),5200);},500);
        setTimeout(function(){p(TL("lobby2"),5200);},6000);}
      window.ukHub={room:function(){return cur;},me:W.me,go:W.go,near:function(){var s=W.near();return s&&s.zone&&s.zone.id;},open:function(zid){openZone(ZB[zid]);},close:W.closePanel,state:function(){return JSON.parse(JSON.stringify(ST));},enter:function(r){enter(r,cur);},finish:finish};}
    /* back from a game: in that zone's room, by its host */
    var at=o.at||(new URLSearchParams(location.search)).get("at");
    if(at&&ROOMS[at]&&ZB[at]){enter(at,null,true);var z=ZB[at];if(!checkZone(z)){var left=runLeft(z).length;setTimeout(function(){if(W)W.line(z.host,left?TL("backMore",{left:left}):TL("backWelcome"),3400,z.c);},400);}}
    else enter("lobby");
    if(allDone())setTimeout(finish,400);
  }
  function reset(){try{localStorage.removeItem("uk_story_hub");}catch(e){}ST={done:{},seen:{},cards:{},games:{}};}
  return{start:start,reset:reset,ZONES:ZONES,INTRO:INTRO,LINES:LINES,RUNS:RUNS,PRIZES:PRIZES};
})();
