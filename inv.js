/* ============================================================
   UKINV: the inventory. One bag for everything you own, on every page:
   - instruments: read from UKPERF (the shop's golden-note purchases stay there; the bag just shows them)
   - everything else lives here: clothes, prize tokens, and (as those parts of the game get built) fishing, lumber,
     mining, tools and things to use
   Saved on this device as uk_inv {v, items:{id:{n, first}}, wear:{slot:id}} and synced to your account (accounts.js).
   API:
     UKINV.ITEMS            the catalog: id -> {l, cat, desc, stack, icon, wear}
     UKINV.CATS             the bag's tabs, in order
     UKINV.add(id,n,why)    -> {ok, n, isNew}    UKINV.take(id,n) -> bool
     UKINV.count(id) / has(id)                    UKINV.list(cat) -> [{id, item, n}]
     UKINV.wear(id) / unwear(slot) / worn(slot)   UKINV.open(opt) the bag screen (opt.cat: a tab to start on)
     UKINV.use(id) / onUse(fn(id) -> message | false)   using a thing; the page that can (world.js) handles it
     UKINV.quick() / setQuick(id|null)   the quick slot: one usable thing with its own button on the jam floor
     UKINV.on(fn)           called after any change (also fires the window event "ukinv")
   ============================================================ */
window.UKINV=(function(){
  var KEY="uk_inv";
  /* the tabs */
  var CATS=[["inst","Instruments"],["dance","Dances"],["wear","Clothes"],["fish","Fishing"],["wood","Lumber"],["mine","Mining"],["tool","Tools"],["use","Items"],["gear","Gear"],["key","Tokens & keys"]];
  /* the catalog. icon: one of the pixel icons below, with colours. wear: the slot it goes on.
     Most of the fishing / lumber / mining things can't be got yet: they're here so those parts slot straight in. */
  var ITEMS={
    shirt_ec:{l:"Event Center shirt",cat:"wear",wear:"top",icon:["shirt","#FF3DA8","#F5C518"],desc:"For beating all three zones at the event center on opening weekend."},
    vr_headset:{l:"VR headset",cat:"use",icon:["vr","#26222F","#B98CFF"],use:"Put on",desc:"From the prize counter. Put it on and you turn into a random Beat Battle hero for 10 seconds."},
    trampoline:{l:"Trampoline",cat:"use",stack:9,icon:["tramp","#3DF2FF","#FF3DA8"],use:"Throw down",used:1,desc:"From the prize counter. Throw it down and everyone can bounce on it for 20 seconds. Used up when thrown."},
    jump_rope:{l:"Jump rope",cat:"use",icon:["rope","#E8505B","#F5C518"],use:"Skip / put away",desc:"From the prize counter. Skip rope anywhere you can walk: it runs through its own routine of tricks. Use it again to put it away."},
    glow_sticks:{l:"Glow sticks",cat:"use",icon:["glow","#9cff4a","#FF3DA8"],use:"Rave / put away",desc:"Crack them and rave: windmills, butterflies, figure eights, tracers (in the jam room: one in each hand, with light trails). Use them again to put them away."},
    boombox:{l:"Boombox",cat:"use",icon:["boom","#8a8a96","#FF3DA8"],use:"Rock out / put down",desc:"Hold it up over your head and rock out to the beat (works in the jam room too). Use it again to put it down."},
    toy_car:{l:"Toy car",cat:"use",icon:["car","#E8505B","#3DF2FF"],use:"Drive / pick up",desc:"From the prize counter. A remote control car: drive it round the floor while you stand with the remote."},
    toy_heli:{l:"Toy helicopter",cat:"use",icon:["heli","#F5C518","#3DF2FF"],use:"Fly / land",desc:"From the prize counter. A remote control helicopter: fly it over everything while you stand with the remote."},
    couch:{l:"Portable couch",cat:"use",icon:["couch","#a84080","#c05090"],use:"Put down / pack up",desc:"From the prize counter. Put it down anywhere and take a seat: room for you, your partner and one more."},
    /* jam room gear (gear.js): put one on and everyone sees it while you hang out or free dance between games. Glow sticks and the boombox (above) work as gear too */
    laser_hands:{l:"Laser hands",cat:"gear",icon:["laser","#ff2a4a","#3dff6a"],use:"Put on / take off",desc:"Jam room gear: lasers shoot out of both hands wherever you point them."},
    roller_blades:{l:"Roller blades",cat:"gear",icon:["blades","#FF3DA8","#F5C518"],use:"Put on / take off",desc:"Jam room gear: skate round the jam room, sparks off the wheels."},
    skateboard:{l:"Skateboard",cat:"gear",icon:["board","#E8505B","#F5C518"],use:"Put on / take off",desc:"Jam room gear: ride round the jam room on a board."},
    disco_ring:{l:"Disco ring",cat:"gear",icon:["ring","#FF3DA8","#3DF2FF"],use:"Put on / take off",desc:"Jam room gear: a neon disco ring spinning round your waist."},
    spark_trail:{l:"Spark trail",cat:"gear",icon:["spark","#F5F23D","#3DF2FF"],use:"Put on / take off",desc:"Jam room gear: sparks fly off your feet everywhere you go."},
    note_halo:{l:"Note halo",cat:"gear",icon:["halo","#F5C518","#FF3DA8"],use:"Put on / take off",desc:"Jam room gear: music notes circling your head."},
    /* free dance unlocks: owning one opens that free dance (venue.html UK_DANCE_ITEM) */
    lighter:{l:"Lighter",cat:"dance",icon:["lighter","#E8505B","#F5C518"],desc:"Unlocks the Lighters up free dance: sway it, phone light, wave it, both hands."},
    fedora:{l:"Fedora",cat:"dance",icon:["hat","#26222F","#fff"],desc:"Unlocks the MJ free dance: moonwalk, toe stand, lean, spin kick."},
    zombie_mask:{l:"Zombie mask",cat:"dance",icon:["mask","#7ab870","#E8505B"],desc:"Unlocks the Thriller free dance: zombie arms, claw walk, shoulder pop."},
    light_shoes:{l:"Light-up shoes",cat:"dance",icon:["shoes","#3DF2FF","#FF3DA8"],desc:"Unlocks the Shuffle free dance: running man, T-step, spin."},
    token:{l:"Prize token",cat:"key",stack:999,icon:["coin","#F5C518","#FFE83D"],desc:"Won in Minigame Music Shows and Key Quest (1 for getting to the end, 1 more for winning). Spend them at the event center prize counter."},
    /* fishing */
    rod_basic:{l:"Basic rod",cat:"tool",icon:["rod","#8a5a2a","#bdb3e6"],desc:"A starter fishing rod."},
    bait_worm:{l:"Worm",cat:"fish",stack:99,icon:["worm","#E88AA0","#b85a70"],desc:"Bait. Fish love it."},
    fish_minnow:{l:"Minnow",cat:"fish",stack:99,icon:["fish","#bdb3e6","#7d74a8"],desc:"Tiny. Good bait for bigger fish."},
    fish_sunfish:{l:"Sunfish",cat:"fish",stack:99,icon:["fish","#F5C518","#3DB2FF"],desc:"A bright little lake fish."},
    fish_perch:{l:"Perch",cat:"fish",stack:99,icon:["fish","#9cff4a","#3a7a3a"],desc:"Striped and common in the lake."},
    fish_trout:{l:"Trout",cat:"fish",stack:99,icon:["fish","#E8505B","#7ab8e0"],desc:"Likes cold, fast water."},
    fish_bass:{l:"Bass",cat:"fish",stack:99,icon:["fish","#4CC38A","#2a6a3a"],desc:"A fighter. Lives near weeds and logs."},
    fish_catfish:{l:"Catfish",cat:"fish",stack:99,icon:["fish","#8a7a6a","#4a3a2a"],desc:"Bottom feeder. Bites at night."},
    junk_boot:{l:"Old boot",cat:"fish",stack:99,icon:["boot","#6a5040","#3a2a20"],desc:"Not a fish."},
    /* lumber */
    axe:{l:"Axe",cat:"tool",icon:["axe","#bdb3e6","#8a5a2a"],desc:"For chopping trees."},
    log_pine:{l:"Pine log",cat:"wood",stack:99,icon:["log","#8a5a2a","#d8b080"],desc:"Soft and quick to cut."},
    log_oak:{l:"Oak log",cat:"wood",stack:99,icon:["log","#6a4020","#c89a60"],desc:"Hard, strong wood."},
    log_birch:{l:"Birch log",cat:"wood",stack:99,icon:["log","#e8e4d8","#c8b890"],desc:"Pale bark, light wood."},
    plank:{l:"Plank",cat:"wood",stack:99,icon:["plank","#c89a60","#8a5a2a"],desc:"Cut from logs. For building and fixing."},
    /* mining */
    pickaxe:{l:"Pickaxe",cat:"tool",icon:["pick","#bdb3e6","#8a5a2a"],desc:"For breaking rock."},
    stone:{l:"Stone",cat:"mine",stack:99,icon:["rock","#8a8a96","#5a5a66"],desc:"Plain rock."},
    ore_copper:{l:"Copper ore",cat:"mine",stack:99,icon:["ore","#8a8a96","#E8803D"],desc:"Melts down into copper."},
    ore_iron:{l:"Iron ore",cat:"mine",stack:99,icon:["ore","#8a8a96","#c8b0a0"],desc:"Melts down into iron."},
    ore_gold:{l:"Gold ore",cat:"mine",stack:99,icon:["ore","#8a8a96","#F5C518"],desc:"Shiny and rare."},
    gem_amethyst:{l:"Amethyst",cat:"mine",stack:99,icon:["gem","#B98CFF","#e8d8ff"],desc:"A purple gem."}
  };
  var STACK=1;   /* things without a stack size: you keep one */
  function blank(){return{v:1,items:{},wear:{}};}
  function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}d=d&&d.items?d:blank();d.wear=d.wear||{};
    /* the event center prize was first kept in uk_items (v1.82.858): move it in once */
    try{var old=JSON.parse(localStorage.getItem("uk_items")||"null");if(old){if(old.shirt_ec&&!d.items.shirt_ec)d.items.shirt_ec={n:1,first:Date.now()};if(old.tokens)d.items.token={n:((d.items.token&&d.items.token.n)|0)+(old.tokens|0),first:Date.now()};localStorage.removeItem("uk_items");save(d);}}catch(e){}
    return d;}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  /* using a thing (Put on...): the page that can do it registers a handler, fn(id) -> a message, or false if it can't here */
  var users=[];function useIt(id){if(!count(id))return{ok:false,msg:"You don't have that."};for(var i=users.length-1;i>=0;i--){var r=users[i](id);if(r){if(ITEMS[id]&&ITEMS[id].used)take(id,1);return{ok:true,msg:r===true?"":r};}}
    return{ok:false,msg:"You can use that when you're walking about: the event center, the instrument shop..."};}
  var fns=[];function fire(){fns.forEach(function(f){try{f();}catch(e){}});try{window.dispatchEvent(new CustomEvent("ukinv"));}catch(e){}}
  window.addEventListener("storage",function(e){if(e.key===KEY)fire();});
  function cap(id){var it=ITEMS[id];return it&&it.stack?it.stack:STACK;}
  function isOwner(){return typeof window!=="undefined"&&window.UKOWNER&&window.UKOWNER();}
  /* instruments are bag items too (Brian, Dec 17): "inst:<instrument>" (one per instrument, every version of it) and "inst:all" (opens the picker of every instrument) */
  function cap1(w){return w.replace(/(^| )\w/g,function(c){return c.toUpperCase();});}
  function instItem(id){if(id==="inst:all")return{l:"All",cat:"inst",icon:["note","#F5C518","#FFE83D"],use:"Open the picker",desc:"Every instrument in the game: pick one to play."};var b=id.slice(5);return{l:cap1(b),cat:"inst",icon:["note","#3DF2FF","#FF3DA8"],use:"Play it on stage",desc:"Every version of it is yours. Play it on stage, or keep it in your quick slot."};}
  function itemOf(id){return id&&id.indexOf("inst:")===0?instItem(id):ITEMS[id];}
  function count(id){if(id&&id.indexOf("inst:")===0){if(id==="inst:all")return 1;if(isOwner())return 1;var st=window.UKPERF&&UKPERF.state&&UKPERF.state();return st&&(st.free||(st.own||[]).indexOf(id.slice(5))>=0)?1:0;}
    var d=load(),n=d.items[id]?d.items[id].n|0:0;if(isOwner()&&ITEMS[id])return Math.max(n,(ITEMS[id].stack|0)>1?9:1);return n;}   /* the owner: one of everything (a stack of 9) */
  function add(id,n,why){if(!ITEMS[id])return{ok:false,why:"unknown"};n=Math.max(1,n|0||1);var d=load(),r=d.items[id],had=r?r.n|0:0,to=Math.min(cap(id),had+n);
    if(to===had)return{ok:false,why:"full",n:had};d.items[id]={n:to,first:r?r.first:Date.now()};save(d);fire();return{ok:true,n:to,isNew:!had,why:why||""};}
  function take(id,n){n=Math.max(1,n|0||1);var d=load(),r=d.items[id];if(!r||(r.n|0)<n)return false;r.n-=n;if(r.n<=0){delete d.items[id];for(var s in d.wear)if(d.wear[s]===id)delete d.wear[s];}save(d);fire();return true;}
  /* instruments: what the shop says you own, one entry per instrument (every version of it comes with it) */
  function instList(){if(!window.UKPERF||!UKPERF.state)return[];var st=UKPERF.state(),seen={},out=[{id:"inst:all",item:instItem("inst:all"),n:1}];
    var mine=st.free||isOwner()?(UKPERF.bases?UKPERF.bases():[]):(st.own||[]);   /* everything unlocked: every instrument listed */
    mine.forEach(function(b){if(seen[b])return;seen[b]=1;out.push({id:"inst:"+b,item:instItem("inst:"+b),n:1});});return out;}
  function list(cat){if(cat==="inst")return instList();var d=load(),own=isOwner();return (own?Object.keys(ITEMS):Object.keys(d.items)).filter(function(id){return ITEMS[id]&&(!cat||ITEMS[id].cat===cat)&&count(id)>0;})
    .sort(function(a,b){return Object.keys(ITEMS).indexOf(a)-Object.keys(ITEMS).indexOf(b);}).map(function(id){return{id:id,item:ITEMS[id],n:count(id)};});}
  /* the quick slot (Brian, Dec 15): one usable thing you carry ready, with its own button on the jam floor */
  function quick(){var d=load();return d.quick&&count(d.quick)?d.quick:null;}
  function setQuick(id){var d=load(),it=itemOf(id);if(id&&(!it||!it.use||!count(id)||id==="inst:all"))return false;if(id)d.quick=id;else delete d.quick;save(d);fire();return true;}
  function wear(id){var it=ITEMS[id];if(!it||!it.wear||!count(id))return false;var d=load();d.wear[it.wear]=id;save(d);fire();return true;}
  function unwear(slot){var d=load();delete d.wear[slot];save(d);fire();}
  function worn(slot){var d=load();return d.wear[slot]||null;}

  /* ---- pixel icons, 12 x 12, drawn from little maps: a = colour 1, b = colour 2, k = outline, w = white ---- */
  /* gear (gear.js): the button says whether it's on, the Gear tab is where you put it on (Inventory = bag + gear) */
  function gearUse(id,dflt){var G=typeof window!=="undefined"&&window.UKGEAR;if(!G)return dflt;var q=G.LIST.filter(function(x){return x.item===id;})[0];if(!q)return dflt;return G.mine()===q.id?"&#10003; On: take it off":"Put it on";}
  var ICONS={
    laser:["..........a.",".........a..","........a...",".......a....","..b...a.....","..bb.a......","kkkkk.......","kwwwk.......","kwwwk.......","kkkkk......."],
    blades:["...kkkk.....","...kaak.....","...kaak.....","...kaaakkk..","...kaaaaaak.","...kkkkkkkk.","...kbk.kbk..","....k...k..."],
    board:["k..........k","ka........ak",".kaaaaaaaak.","..kkkkkkkk..","...kbk.kbk..","....k...k..."],
    ring:["...aaaaaa...",".bb......bb.","a..........a","a..........a",".bb......bb.","...aaaaaa..."],
    spark:[".....a......",".....a......","...aaaaa....",".....a....b.",".....a...bbb","..........b.",".b..........","bbb.....a...",".b.....aaa..","........a..."],
    halo:["....aaaa....","....a..a....","....a..a....","..aaa.aaa...","..aaa.aaa...","............","bbbbbbbbbbbb"],
    shirt:["..kk....kk..",".kaakkkkaak.","kaaaabbaaaak","kaaaaaaaaaak",".kkaaaaaakk.","..kaaaaaak..","..kaabbaak..","..kaaaaaak..","..kaaaaaak..","..kkkkkkkk.."],
    coin:["...kkkkkk...","..kbbbbbbk..",".kbaaaaaabk.",".kbaawwaabk.",".kbaawaaabk.",".kbaawwaabk.",".kbaaawaabk.",".kbaawwaabk.",".kbaaaaaabk.","..kbbbbbbk..","...kkkkkk..."],
    fish:["............","........kk..","...kkkkkabk.","..kaaaaaabbk",".kawaaaaaabk","kaaaaabaakbk",".kaaaaaaakk.","..kbbbbbbk..","...kkkkkk...","............"],
    worm:["............","....kkk.....","...kaaak....","..kak.kak...","..kak..kak..","..kak...kak.","...k....kaak",".........kk."],
    boot:["..kkkkk.....","..kaaak.....","..kaaak.....","..kaaak.....","..kaaakkkk..","..kaaaaaaak.","..kaaaaaaaak","..kbbbbbbbbk","..kkkkkkkkkk"],
    log:["............","..kkkkkkkkk.",".kaaaaaaaakbk","kaaaaaaaakbbk","kaaaaaaaakbwk","kaaaaaaaakbbk",".kaaaaaaaakbk","..kkkkkkkkk."],
    plank:["............","kkkkkkkkkkkk","kaaaaaaaaaak","kabaaaaabaak","kaaaaaaaaaak","kkkkkkkkkkkk"],
    rock:["............","....kkkk....","..kkaaaakk..",".kaaaaawaak.",".kaaaaaaaak.","kaabaaaaaaak","kaaaaaabaaak",".kkkkkkkkkk."],
    ore:["............","....kkkk....","..kkaaaakk..",".kabbaaaaak.",".kaaaaabbak.","kaaaaaabbaak","kabbaaaaaaak",".kkkkkkkkkk."],
    gem:["............","...kkkkkk...","..kbbaaaak..",".kbbaaaaaak.","kkkkkkkkkkkk",".kaaaaaaaak.","..kaaaaaak..","...kaaaak...","....kaak....",".....kk....."],
    rod:["..........kk",".........kbk","........kbk.",".......kbk..","......kak...",".....kak....","...kkak.....","..kwkak.....","..kkak......",".kaak.......","kaak........","kkk........."],
    axe:["...kkkk.....","..kaaaakk...","..kaaaaabk..","..kaaaakk...","...kkkbk....",".....kbk....",".....kbk....",".....kbk....",".....kbk....",".....kbk....",".....kkk...."],
    pick:[".kkkkkkkkk..","kaaaaaaaaak.","kakkkbkkkak.","kk..kbk..kk.","....kbk.....","....kbk.....","....kbk.....","....kbk.....","....kbk.....","....kkk....."],
    vr:["............","............","..kkkkkkkk..",".kaaaaaaaak.","kabbbaabbbak","kabwbaabwbak","kabbbaabbbak",".kaaakkaaak.","..kkk..kkk..","............"],
    tramp:["............","............","...kkkkkk...",".kkbbbbbbkk.","kbaaaaaaaabk","kbaaaaaaaabk",".kkbbbbbbkk.",".k.kkkkkk.k.",".k........k.",".k........k."],
    rope:["..kk....kk..",".kbbk..kbbk.",".kbbk..kbbk.","..ka....ak..","..ka....ak..","...a....a...","...a....a...","....a..a....",".....aa.....","............"],
    glow:["..a.......b.","..a......b..","..a.....b...","..a....b....","..a...b.....","..a..b......","..kk.kk.....","..kk.kk.....","............"],
    boom:["....kkkk....","....k..k....",".kkkkkkkkkk.","kaaaaaaaaaak","kakkkaakkkak","kakbkawkbkak","kakkkaakkkak","kaaaaaaaaaak",".kkkkkkkkkk."],
    car:["............","........k...","........k...","..kkkkkkkk..",".kaaaaaaaak.","kaabbbbbbaak","kaaaaaaaaaak",".kkkaaaakkk.",".kwk....kwk.","..k......k.."],
    heli:["kkkkkkkkkkkk","....kk......","..kkkkkk....",".kaaabbak...","kaaaabbakkkk","kaaaaaaakaak",".kaaaaak..k.","..kkkkk.....","..k...k.....",".kkkkkkk...."],
    couch:["............","..kkkkkkkk..",".kbaaaaaabk.",".kbaaaaaabk.","kkkkkkkkkkkk","kbkaaaaaakbk","kbkbbbbbbkbk","kkkkkkkkkkkk",".k........k."],
    lighter:[".....b......","....bab.....","....bab.....",".....b......","...kkkkk....","...kaaak....","...kaaak....","...kakak....","...kaaak....","...kaaak....","...kkkkk...."],
    hat:["............","....kkkk....","...kaaaak...","...kaaaak...","...kbbbbk...","kkkkkkkkkkkk",".kaaaaaaaak.","..kkkkkkkk.."],
    mask:["..kkkkkkkk..",".kaaaaaaaak.","kaakkaakkaak","kaakbaakbaak","kaaaaaaaaaak","kaaaakkaaaak",".kaaaaaaaak.",".kakbkbkbak.","..kaaaaaak..","...kkkkkk..."],
    shoes:["............","............","kkkk..kkkk..","kaak..kaak..","kaakkkkaakkk","kaaaaakaaaak","kbbbbbkbbbbk","kkkkkkkkkkkk"],
    note:["......kkkk..","......kaak..","......kakk..","......kak...","......kak...","......kak...","...kkkkak...","..kaaaaak...","..kaaaaak...","...kkkkk...."]};
  function icon(cv,ic,px){var g=cv.getContext("2d"),m=ICONS[ic[0]]||ICONS.coin,P=px||3,h=m.length,w=12;cv.width=w*P;cv.height=12*P;g.clearRect(0,0,cv.width,cv.height);var oy=Math.floor((12-h)/2);
    m.forEach(function(row,y){for(var x=0;x<row.length;x++){var c=row[x],col=c==="a"?ic[1]:c==="b"?ic[2]:c==="k"?"#0b0814":c==="w"?"#fff":null;if(col){g.fillStyle=col;g.fillRect(x*P,(y+oy)*P,P,P);}}});}

  /* ---- previews: a little looping scene of you using it, on any canvas (the prize counter, the bag). Stops by itself
     once the canvas leaves the page. Dance unlocks play the real dance (ART.dance), the rest copy what world.js draws ---- */
  var DANCE_OF={lighter:"Lighters up",fedora:"MJ",zombie_mask:"Thriller",light_shoes:"Shuffle"};
  function myLook(){var L=null;try{L=ART.looks.unpack(localStorage.getItem("uk_look"));}catch(e){}if(!L)try{L=ART.looks.random(3);}catch(e){}return L;}
  function preview(cv,id){if(!cv||!window.ART)return false;var VW=72,VH=54,P=2;cv.width=VW*P;cv.height=VH*P;var g=cv.getContext("2d"),t0=performance.now(),me=myLook(),pal=null,npc=null;
    try{pal=ART.looks.random(41);npc=ART.looks.random(17);}catch(e){}
    var heroes=[];try{heroes=Object.keys(UKHERO.CAST);}catch(e){}
    var dIdx=-1;if(DANCE_OF[id]&&ART.DANCES)ART.DANCES.forEach(function(d,i){if(d.name===DANCE_OF[id])dIdx=i;});
    function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function who(L,x,y,st,hp){try{if(ART.footShadow)ART.footShadow(g,x,y,1,0);ART.drawChar(g,x,y-2-(hp||0),1,L,st||{dir:0});}catch(e){}}
    function poof(x,y,u){for(var i=0;i<12;i++){var a=i/12*Math.PI*2;R(x+Math.cos(a)*u*20,y-14+Math.sin(a)*u*20,2,2,i%2?"#B98CFF":"#3DF2FF");}}
    var gy=46;
    function frame(now){if(!cv.isConnected)return;requestAnimationFrame(frame);var t=now-t0;
      g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle="#120c24";g.fillRect(0,0,cv.width,cv.height);g.setTransform(P,0,0,P,0,0);
      R(0,gy-8,VW,VH,"#1c1632");for(var x=0;x<VW;x+=12)R(x,gy-8,1,VH,"#241c40");R(0,gy-8,VW,1,"#2a2244");R(0,gy+2,VW,1,"#241c40");
      var cx=36;
      if(dIdx>=0){var bp=t/500,sub=Math.floor(t/3000)%Math.max(1,(ART.DANCES[dIdx].subs||[]).length||1),ps={dir:0};try{ps=Object.assign({dir:0},ART.dance(dIdx,sub,[0,-0.6,0,-0.6],bp));}catch(e){}
        who(me,cx+(ps.dx||0)*0.3,gy,ps,0);var nm=(ART.DANCES[dIdx].subs||[])[sub];if(nm)label(nm);return;}
      if(id==="vr_headset"){var u=(t%3600)/3600,k=Math.floor(t/3600);if(u<0.35||u>0.92)who(me,cx,gy);else{var hk=heroes.length?heroes[k%heroes.length]:null;who(hk?{hero:hk,team:"#3DF2FF"}:me,cx,gy);}
        var pu=u<0.35?-1:(u-0.35)/0.06;if(pu>=0&&pu<1)poof(cx,gy,pu);var pv=(u-0.92)/0.06;if(pv>=0&&pv<1)poof(cx,gy,pv);return;}
      if(id==="trampoline"){var tx=cx,ty=gy;for(var r=0;r<7;r++){var w=Math.round(20*Math.sqrt(1-Math.pow((r-3)/3.5,2)));R(tx-w,ty-3+r,w*2,1,r===0||r===6?"#FF3DA8":"#26222F");}R(tx-13,ty,26,2,"#3DF2FF");
        who(npc,tx+9,gy-2,{dir:0},Math.round(Math.abs(Math.sin(t/230+1.3))*14));who(me,tx-8,gy-2,{dir:0},Math.round(Math.abs(Math.sin(t/230))*14));return;}
      if(id==="boombox"){var b=(t%500)/500,hit=b<0.18,hp=b<0.2?3:b<0.4?1:0;who(me,cx,gy,{dir:0,armL:2.9,armR:-2.9},hp);var bx=cx-12+Math.round(Math.sin(t/1000*Math.PI*2)*3),by=gy-36-hp-(hit?2:0);
        R(bx-1,by-1,26,14,"#0b0814");R(bx,by,24,12,"#8a8a96");R(bx,by,24,2,"#bdb3e6");[[bx+5,by+6],[bx+19,by+6]].forEach(function(c){var rr=hit?4:3;R(c[0]-rr,c[1]-rr,rr*2,rr*2,"#0b0814");R(c[0]-1,c[1]-1,2,2,hit?"#FF3DA8":"#3a3458");});
        for(var n=0;n<3;n++){var q=((t/1500)+n/3)%1;g.globalAlpha=1-q;R(bx+12+Math.sin(q*7+n)*14,by-4-q*14,2,4,"#F5C518");g.globalAlpha=1;}return;}
      if(id==="jump_rope"){var per=560,uu=(t%per)/per,trick=Math.floor(t/(per*6))%3,turns=trick===1?2:1,pp=uu*Math.PI*2*turns,jh=Math.round(Math.max(0,Math.sin(uu*Math.PI))*(turns>1?12:8));
        var hy=gy-16-jh,cp=Math.cos(pp),front=Math.sin(pp)<0,dep=cp>0?hy-26*cp:hy-17*cp,c=trick===2?"#F5C518":"#E8505B";
        function rope(){for(var i=0;i<=16;i++){var v=i/16;R(cx-8+16*v,hy+(dep-hy)*Math.sin(v*Math.PI),1,1,c);}}
        if(!front)rope();who(me,cx,gy,{dir:0,armL:0.6,armR:-0.6},jh);if(front)rope();R(cx-9,hy-1,3,4,"#F5C518");R(cx+7,hy-1,3,4,"#F5C518");label(["Skip","Double under","Criss-cross"][trick]);return;}
      if(id==="glow_sticks"){var i2=Math.floor(t/3000)%3;who(me,cx,gy,{dir:0,armL:2,armR:-2},Math.round(Math.abs(Math.sin(t/350*Math.PI))*2));var C=["#9cff4a","#FF3DA8"],cy=gy-20;
        function at(tt,sd){var a=tt/700*Math.PI*2,sg=sd?1:-1,r=14;if(i2===0){var bb=a+(sd?Math.PI:0);return[Math.cos(bb)*r,Math.sin(bb)*r];}if(i2===1){var cc=sd?Math.PI-a:a;return[sg*5+Math.cos(cc)*r*0.8,Math.sin(cc)*r*0.8];}return[sg*Math.sin(a)*r,Math.sin(2*a)*6];}
        for(var sd=0;sd<2;sd++){for(var qq=10;qq>=0;qq--){var PP=at(t-qq*22,sd);g.globalAlpha=qq?0.55*(1-qq/11):1;R(cx+PP[0]-1,cy+PP[1]-1,qq?2:3,qq?2:3,qq?C[sd]:"#fff");}g.globalAlpha=1;}label(["Windmill","Butterfly","Figure eight"][i2]);return;}
      if(id==="toy_car"||id==="toy_heli"){who(me,14,gy-4,{dir:1,armL:0.8,armR:-0.8});R(17,gy-20,3,4,"#26222F");R(18,gy-24,1,4,"#bdb3e6");var a3=t/1600*Math.PI*2,rx=44+Math.cos(a3)*18,ry=gy-4+Math.sin(a3)*5,dx=-Math.sin(a3);
        if(id==="toy_car"){R(rx-6,ry-3,12,7,"#0b0814");R(rx-5,ry-2,10,5,"#E8505B");R(rx-3,ry-1,6,3,"#3DF2FF");R(rx-6,ry-4,3,2,"#14102a");R(rx+3,ry-4,3,2,"#14102a");R(rx-6,ry+3,3,2,"#14102a");R(rx+3,ry+3,3,2,"#14102a");}
        else{var al=16+Math.sin(t/180)*1.5,yy=ry-al;R(rx-5,ry-1,10,3,"rgba(0,0,0,.35)");R(rx-5,yy-3,10,6,"#0b0814");R(rx-4,yy-2,8,4,"#F5C518");R(rx+(dx>0?2:-4),yy-2,3,2,"#3DF2FF");R(rx-(dx>0?9:-7),yy-1,4,2,"#0b0814");
          var rw=[16,10,4][Math.floor(t/40)%3];R(rx-rw/2,yy-6,rw,1,"#bdb3e6");}return;}
      if(id==="couch"){var x=cx,y=gy-2;R(x-27,y-24,54,14,"#7a2a5a");R(x-26,y-23,52,2,"#a84080");who(pal,x-16,y,{dir:0},5);who(me,x,y,{dir:0},5);who(npc,x+16,y,{dir:0},5);
        R(x-30,y-12,6,16,"#0b0814");R(x+24,y-12,6,16,"#0b0814");R(x-29,y-11,4,14,"#a84080");R(x+25,y-11,4,14,"#a84080");R(x-25,y-6,50,10,"#0b0814");R(x-24,y-5,48,8,"#8a3068");R(x-24,y-5,48,2,"#c05090");return;}
      who(me,cx,gy);}
    function label(t){try{ART.pixText(g,t.toUpperCase(),36,2,1,"#F5C518","center");}catch(e){}}
    requestAnimationFrame(frame);return true;}
  function hasPreview(id){return !!DANCE_OF[id]||["vr_headset","trampoline","boombox","jump_rope","glow_sticks","toy_car","toy_heli","couch"].indexOf(id)>=0;}

  /* ---- the bag screen ---- */
  var CSS="#ukinv{position:fixed;inset:0;z-index:9600;background:rgba(6,4,12,.9);font-family:Silkscreen,ui-monospace,monospace;color:#e8e4ff;display:flex;align-items:center;justify-content:center;touch-action:pan-y}"+
    "#ukinv .bx{width:min(720px,calc(100% - 20px));max-height:calc(100% - 24px);display:flex;flex-direction:column;background:#17122a;border:3px solid #F5C518;box-shadow:4px 4px 0 #000}"+
    "#ukinv .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:2px solid #2a2244}#ukinv .hd h2{margin:0;font-size:16px;color:#F5C518;flex:1}"+
    "#ukinv button{font:900 11px Silkscreen,monospace;border:3px solid #000;box-shadow:2px 2px 0 #000;cursor:pointer;padding:8px 10px;background:#3DF2FF;color:#000}#ukinv .x{background:#E8505B;color:#fff}"+
    "#ukinv .tb{display:flex;gap:4px;overflow-x:auto;padding:8px 10px;border-bottom:2px solid #2a2244;flex:none}#ukinv .tb button{background:#2a2244;color:#bdb3e6;box-shadow:none;border-width:2px;white-space:nowrap;padding:6px 8px}#ukinv .tb button.on{background:#F5C518;color:#000}#ukinv .tb b{color:#4CC38A}"+
    "#ukinv .bd{display:flex;gap:10px;padding:10px;overflow:auto;min-height:0;flex:1}#ukinv .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;flex:1;align-content:start}"+
    "#ukinv .sl{position:relative;aspect-ratio:1;background:#0b0814;border:2px solid #2a2244;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:none}#ukinv .sl.on{border-color:#F5C518}#ukinv .sl.worn{border-color:#4CC38A}"+
    "#ukinv .sl .inm{position:absolute;left:1px;right:1px;bottom:2px;font:8px/1.05 Silkscreen,monospace;font-style:normal;color:#d8d0f0;text-align:center;overflow:hidden;max-height:18px;pointer-events:none}#ukinv .sl:has(.inm) canvas{margin-bottom:14px}#ukinv .sl canvas{width:36px;height:36px;image-rendering:pixelated}#ukinv .sl i{position:absolute;right:3px;bottom:2px;font:700 10px Silkscreen,monospace;font-style:normal;color:#fff;text-shadow:1px 1px 0 #000}"+
    "#ukinv .sl.empty{cursor:default;opacity:.45}#ukinv .dt{width:200px;flex:none;font:13px Tiny5,monospace}#ukinv .dt h3{font:13px Silkscreen,monospace;color:#fff;margin:6px 0}#ukinv .dt canvas{width:72px;height:72px;image-rendering:pixelated;background:#0b0814;border:2px solid #2a2244}"+
    "#ukinv .me{display:flex;gap:12px;align-items:center;padding:10px 12px;border-bottom:2px solid #2a2244;flex:none}#ukinv .mecv{width:80px;height:100px;image-rendering:pixelated;background:#0b0814;border:2px solid #2a2244;flex:none}#ukinv .mei{display:flex;flex-direction:column;gap:8px;flex:1;min-width:0}"+
    "#ukinv .qs{border:2px dashed #F5C518;padding:6px 8px}#ukinv .qsl{font:10px Silkscreen,monospace;color:#F5C518;margin-bottom:4px}#ukinv .qsb{display:flex;align-items:center;gap:8px;font:13px Tiny5,monospace;min-height:28px}#ukinv .qsb canvas{width:24px;height:24px;image-rendering:pixelated}#ukinv .qse{color:#7d74a8}#ukinv button.sm{padding:5px 8px;font-size:10px;background:#2a2244;color:#F5C518}"+
    "#ukinv .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;padding:14px;overflow:auto}#ukinv .ct{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;background:#1b1430;border:2px solid #2a2244;color:#fff;font:12px Silkscreen,monospace;min-height:120px;justify-content:center}"+
    "#ukinv .ct canvas{width:48px;height:48px;image-rendering:pixelated}#ukinv .ct b{color:#4CC38A;font:11px Silkscreen,monospace}#ukinv .ct.mt{opacity:.5}#ukinv .ct.mt b{color:#7d74a8}#ukinv .ct:hover{border-color:#F5C518}"+
    "#ukinv .tbk{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:2px solid #2a2244;flex:none}#ukinv .tbk h3{margin:0;font:13px Silkscreen,monospace;color:#F5C518}#ukinv .tbk button{padding:6px 10px;font-size:11px;background:#2a2244;color:#fff}"+
    "#ukinv .dt .c{color:#bdb3e6;font:10px Silkscreen,monospace}#ukinv .none{color:#7d74a8;font:13px Tiny5,monospace;padding:20px 4px}"+
    "@media (max-width:560px){#ukinv .bd{flex-direction:column}#ukinv .dt{width:auto;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:start}#ukinv .dt canvas{grid-row:span 4}#ukinv .dt canvas.big[style*=\"144px\"]{grid-column:1/-1;grid-row:auto;justify-self:center}}";
  var el=null,tab=null,pick=null;   /* tab null = the category grid (Brian, Dec 17: the bag opens on its categories, laid out to tap) */
  var CATIC={inst:"inst:all",dance:"lighter",wear:"shirt_ec",fish:"fish_sunfish",use:"boombox",gear:"laser_hands",key:"token",tool:"rod_basic"};
  function catIcon(c){var id=CATIC[c],it=id&&itemOf(id);if(!it)for(var k in ITEMS)if(ITEMS[k].cat===c){it=ITEMS[k];break;}return it&&it.icon;}
  function catOf(c){return CATS.filter(function(x){return x[0]===c;})[0];}
  function open(opt){opt=opt||{};if(!document.getElementById("ukinvcss")){var s=document.createElement("style");s.id="ukinvcss";s.textContent=CSS;document.head.appendChild(s);}
    if(el)el.remove();el=document.createElement("div");el.id="ukinv";document.body.appendChild(el);tab=opt.cat||null;pick=null;
    el.addEventListener("click",function(e){var b=e.target.closest("button");if(e.target===el){close();return;}if(!b)return;
      if(b.dataset.t){tab=b.dataset.t;pick=null;paint();}else if(b.dataset.a==="home"){tab=null;pick=null;paint();}else if(b.dataset.i){pick=b.dataset.i;paint();}else if(b.dataset.a==="x")close();
      else if(b.dataset.a==="wear"){wear(pick);paint();}else if(b.dataset.a==="off"){unwear(ITEMS[pick].wear);paint();}else if(b.dataset.a==="q"){setQuick(pick);paint();}else if(b.dataset.a==="unq"){setQuick(null);paint();}else if(b.dataset.a==="look"){close();if(window.ukEditLook)ukEditLook();}else if(b.dataset.a==="use"){var r=useIt(pick);if(r.ok)close();else{paint.um=r.msg;paint();paint.um="";}}});
    el.addEventListener("keydown",function(e){e.stopPropagation();if(e.key==="Escape")close();},true);
    kd=function(e){if(e.key==="Escape"||e.key==="i"||e.key==="I"){e.stopImmediatePropagation();e.preventDefault();close();}};addEventListener("keydown",kd,true);
    open.cb=opt.onClose||null;paint();}
  var kd=null;
  function close(){if(!el)return;el.remove();el=null;if(kd)removeEventListener("keydown",kd,true);kd=null;var cb=open.cb;open.cb=null;if(cb)cb();}
  function paint(){if(!el)return;if(!tab){paintHome();return;}var L=list(tab);if(pick&&!L.some(function(x){return x.id===pick;}))pick=null;if(!pick&&L.length)pick=L[0].id;
    var cur=L.filter(function(x){return x.id===pick;})[0],slots=Math.max(L.length,tab==="inst"?0:12);
    var qk=quick(),qi=qk&&itemOf(qk);
    var h='<div class="bx"><div class="hd"><h2>&#127890; Bag</h2><button class="x" data-a="x">Close</button></div>'+
      '<div class="me"><canvas class="mecv"></canvas><div class="mei">'+(window.ukEditLook?'<button data-a="look">&#9999;&#65039; Edit character</button>':'')+
      '<div class="qs"><div class="qsl">QUICK SLOT</div><div class="qsb">'+(qi?'<canvas class="qic"></canvas><span>'+qi.l+'</span><button data-a="unq" class="sm">Take out</button>':'<span class="qse">Empty · pick something usable below and tap <b>Quick slot</b></span>')+'</div></div></div></div><div class="tbk"><button data-a="home">&larr; Bag</button><h3>'+((catOf(tab)||["",""])[1])+'</h3></div><div class="bd"><div class="gr">';
    if(!L.length&&tab==="inst")h+='<div class="none">No instruments bought yet. Level up for golden notes and spend them at the instrument shop.</div>';
    for(var i=0;i<slots;i++){var x=L[i];h+=x?'<button class="sl'+(x.id===pick?' on':'')+(x.item.wear&&worn(x.item.wear)===x.id?' worn':'')+'" data-i="'+x.id+'" title="'+x.item.l+'"><canvas data-ic="'+i+'"></canvas>'+(tab==="inst"?'<em class="inm">'+x.item.l+'</em>':'')+(x.n>1?'<i>'+x.n+'</i>':'')+'</button>':'<div class="sl empty"></div>';}
    h+='</div>';
    if(cur){var it=cur.item,w=it.wear&&worn(it.wear)===cur.id;h+='<div class="dt"><canvas class="big"></canvas><h3>'+it.l+(cur.n>1?' &times;'+cur.n:'')+'</h3><div class="c">'+(catOf(it.cat)||["",""])[1]+(w?' · worn (shows on your character soon)':'')+'</div><div>'+(it.desc||"")+'</div>'+
      (it.use?'<div><button data-a="use">'+(it.cat==="gear"||cur.id==="glow_sticks"||cur.id==="boombox"?gearUse(cur.id,it.use):it.use)+'</button> '+(cur.id==="inst:all"?'':quick()===cur.id?'<button data-a="unq" class="sm">In quick slot ✓</button>':'<button data-a="q" class="sm">Quick slot</button>')+'</div><div class="um" style="color:#F5C518;font:11px Silkscreen,monospace;margin-top:6px">'+(paint.um||"")+'</div>':'')+
      (it.wear?'<div>'+(w?'<button data-a="off">Take off</button>':'<button data-a="wear">Wear</button>')+'</div>':'')+'</div>';}
    else if(tab!=="inst")h+='<div class="dt"><div class="none">Nothing here yet.</div></div>';
    el.innerHTML=h+'</div></div>';
    el.querySelectorAll("canvas[data-ic]").forEach(function(c){icon(c,L[+c.dataset.ic].item.icon,3);});var mc=el.querySelector("canvas.mecv");if(mc){var ml=myLook();mc.width=40;mc.height=50;var mg=mc.getContext("2d");mg.imageSmoothingEnabled=false;try{if(ART.footShadow)ART.footShadow(mg,20,47,1,0);ART.drawChar(mg,20,35,1,ml,{dir:0});}catch(e){}   /* drawn from the hips: the feet sit ~12 px lower (Brian, Dec 17: they were cut off) */}var qc=el.querySelector("canvas.qic");if(qc&&qi)icon(qc,qi.icon,2);var bg=el.querySelector("canvas.big");if(bg&&cur){if(hasPreview(cur.id)){bg.style.width="144px";bg.style.height="108px";preview(bg,cur.id);}else icon(bg,cur.item.icon,6);}}
  /* the bag's front page: you, the quick slot, and a tile per category (picture, name, how many) */
  function paintHome(){var qk=quick(),qi=qk&&itemOf(qk);
    var h='<div class="bx"><div class="hd"><h2>&#127890; Bag</h2><button class="x" data-a="x">Close</button></div>'+
      '<div class="me"><canvas class="mecv"></canvas><div class="mei">'+(window.ukEditLook?'<button data-a="look">&#9999;&#65039; Edit character</button>':'')+
      '<div class="qs"><div class="qsl">QUICK SLOT</div><div class="qsb">'+(qi?'<canvas class="qic"></canvas><span>'+qi.l+'</span><button data-a="unq" class="sm">Take out</button>':'<span class="qse">Empty · open a category, pick something usable and tap <b>Quick slot</b></span>')+'</div></div></div></div>'+
      '<div class="cg">'+CATS.map(function(c,i){var n=list(c[0]).length;return'<button class="ct'+(n?'':' mt')+'" data-t="'+c[0]+'"><canvas data-ci="'+i+'"></canvas><span>'+c[1]+'</span><b>'+(n?n+(n===1?' item':' items'):'empty')+'</b></button>';}).join("")+'</div></div>';
    el.innerHTML=h;
    el.querySelectorAll("canvas[data-ci]").forEach(function(c){var ic=catIcon(CATS[+c.dataset.ci][0]);if(ic)icon(c,ic,4);});
    var mc=el.querySelector("canvas.mecv");if(mc){var ml=myLook();mc.width=40;mc.height=50;var mg=mc.getContext("2d");mg.imageSmoothingEnabled=false;try{if(ART.footShadow)ART.footShadow(mg,20,47,1,0);ART.drawChar(mg,20,35,1,ml,{dir:0});}catch(e){}}
    var qc=el.querySelector("canvas.qic");if(qc&&qi)icon(qc,qi.icon,2);}
  window.addEventListener("ukinv",function(){if(el)paint();});
  /* I opens the bag anywhere it's loaded, unless you're typing or something else has the keys */
  addEventListener("keydown",function(e){if(el||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code!=="KeyI")return;var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t&&t.isContentEditable)return;if(!document.getElementById("uw"))return;e.preventDefault();open();});

  load();
  return{KEY:KEY,ITEMS:ITEMS,CATS:CATS,item:itemOf,add:add,take:take,count:count,has:function(id){return count(id)>0;},list:list,wear:wear,unwear:unwear,worn:worn,open:open,close:close,quick:quick,setQuick:setQuick,preview:preview,hasPreview:hasPreview,use:useIt,onUse:function(f){users.push(f);return function(){var i=users.indexOf(f);if(i>=0)users.splice(i,1);};},isOpen:function(){return !!el;},icon:icon,on:function(f){fns.push(f);},
    /* tests and the owner */
    reset:function(){try{localStorage.removeItem(KEY);}catch(e){}fire();}};
})();
