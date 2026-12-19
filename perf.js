/* ============================================================
   THE PERFORMER REWARDS TRACK (shared by index.html and venue.html; design: the "Performer rewards track" doc)
   Performer XP comes from the crowd: the Applause-o-meter at the end of each song you perform (100 to 1,000 XP by its
   level), plus what your playing does in the games (performer powers, added game by game). 30 levels unlock stage effects
   and performer powers (the Solo button at level 4), and every level gives a GOLDEN NOTE (two on the levels marked "extra"):
   one golden note buys any instrument in the instrument shop (shop.html). You start with Bassoon, Trumpet and a clean
   electric guitar, and Auto / Warm / Cool lights and Confetti.
   NOTES IN FOUR COLOURS (Brian, Dec 17: the performer track is only about playing music and the stage):
     golden = the performer track (one a level, two on "extra" levels): the instrument shop and the STAGE SHOP (places.html?p=stage:
              stage effects, performer powers and stage looks are bought there now, no longer unlocked by level)
     pink   = dancing (rhythm and dance games: 1 for winning a round, else 1 every 3 rounds): the arcade prize counter
     blue   = karts (Mars Rally, kart flag, kart soccer, same rule): the garage
     purple = heroes (one every Beat Battle main level): hero items (shop to come)
   Saved on this device (uk_perf): {xp, songs, best, hist, stats, grand, test, own: [bought instrument ids]}. grand: a player who was here before the
   track came in keeps everything unlocked; test: they've switched the locks on to try the track as a new performer.
   ============================================================ */
window.UKPERF=(function(){
  var KEY="uk_perf";
  /* the XP total to reach each level (index 0 = level 1) */
  var XPT=[300,700,1200,1800,2500,3300,4200,5200,6300,7500,8800,10200,11700,13300,15000,16800,18700,20700,22800,25000,27300,29700,32200,34800,37500,40300,43200,46200,49300,52500];
  /* what each level unlocks: [label, kind, keys]. Keys: "i:<category id>" an instrument pack, "fx:<key>" a stage effect,
     "p:<power>" a performer power, "soon:<thing>" designed but not built yet */
  var TRACK=[
    ["Spotlight and Party lights","Lighting",["fx:lights:spot","fx:lights:party"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Neon checker dance floor","Dance floor",["soon:floor-neon"]],
    ["Solo button","Power",["p:solo"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Fog, Rain, Snow","Weather",["fx:fog","fx:weather:rain","fx:weather:snow"]],
    ["Lighters up","Crowd effect",["soon:crowd-lighters"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Disco ball, Sparkle","Scene",["fx:disco","fx:c:sparkle"]],
    ["Lights follow my playing","Lighting",["fx:follow"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Wooden club dance floor","Dance floor",["soon:floor-wood"]],
    ["Phone lights, Crowd wave","Crowd effect",["soon:crowd-phones","soon:crowd-wave"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["EDM and Strobe lights, Lasers, Hand lasers","Lighting",["fx:lights:edm","fx:lights:strobe","fx:lasers","fx:c:lasers"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Balloon drop, Banner","Scene",["fx:m:balloonT","fx:banner"]],
    ["Glass light-up dance floor","Dance floor",["soon:floor-glass"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Crowd call","Power",["soon:crowd-call"]],
    ["Storm, Neon night, Sunset","Scene",["fx:weather:storm","fx:neon","fx:sunset"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Crowd surf","Crowd effect",["soon:crowd-surf"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["On fire, Fireworks","Scene",["fx:c:fire","fx:fireworks","fx:launch"]],
    ["Mirror dance floor","Dance floor",["soon:floor-mirror"]],
    ["Extra golden note","Golden note",["n:extra"]],
    ["Floating in space, Fill with water, Float","Scene",["fx:space","fx:water","fx:c:float"]],
    ["Lava dance floor, Burning building","Dance floor, Scene",["soon:floor-lava","fx:fire"]],
    ["The gold stage, extra golden note","Stage",["soon:gold-stage","n:extra"]]];
  var START_INST={bassoon:1,trumpet:1,"guitar-electric":1};
  /* the stage shop: everything the track used to unlock, bought with golden notes. Price by where it used to sit on the track */
  var SHOP=[];TRACK.forEach(function(r,i){var keys=r[2].filter(function(k){return k!=="n:extra";});if(!keys.length)return;var l=i+1;
    SHOP.push({id:"s"+l,label:r[0].replace(/, extra golden note$/,""),kind:r[1],keys:keys,cost:l<=8?1:l<=18?2:3,soon:keys.every(function(k){return k.indexOf("soon:")===0;})});});
  /* performer unlocks for the solo (Brian, Dec 18), sold after the track's own: ids past 30 so old saves don't get them free */
  SHOP.push({id:"s31",label:"Solo from under the floor",kind:"Power",keys:["p:solorise"],cost:3});
  SHOP.push({id:"s32",label:"Flaming instrument on solos",kind:"Power",keys:["p:solofire"],cost:3});
  SHOP.push({id:"s33",label:"Coloured fog machine",kind:"Scene",keys:["fx:fogCol:pink","fx:fogCol:cyan","fx:fogCol:purple","fx:fogCol:green","fx:fogCol:red","fx:fogCol:rainbow"],cost:2});
  SHOP.push({id:"s34",label:"Backup drummer",kind:"Power",keys:["p:band:drums"],cost:2});
  SHOP.push({id:"s35",label:"Backup guitarist",kind:"Power",keys:["p:band:guitar"],cost:2});
  SHOP.push({id:"s36",label:"Backup bassist",kind:"Power",keys:["p:band:bass"],cost:2});
  SHOP.push({id:"s37",label:"Neon glow on solos",kind:"Power",keys:["p:soloneon"],cost:3});
  SHOP.push({id:"s38",label:"Speed shoes on solos (Beat Battle and kart: everyone faster)",kind:"Power",keys:["p:solospeed"],cost:3});
  var SHOPK={};SHOP.forEach(function(it){it.keys.forEach(function(k){SHOPK[k]=it;});});
  /* the track itself now pays golden notes only */
  var LEVELS=TRACK.map(function(r){var x=r[2].indexOf("n:extra")>=0;return[x?"2 golden notes":"Golden note","Golden note",x?["n:extra"]:[]];});
  var COLORS={gold:{n:"golden",c:"#F5C518"},pink:{n:"pink",c:"#FF3DA8"},blue:{n:"blue",c:"#3DF2FF"},purple:{n:"purple",c:"#B98CFF"}};
  var LV={};TRACK.forEach(function(r,i){r[2].forEach(function(k){LV[k]=i+1;});});
  /* the Applause-o-meter: the fill each level starts at, its name and the performer XP it pays */
  var CLAP=[{at:0,n:"Polite",xp:100},{at:0.2,n:"Warm",xp:200},{at:0.4,n:"Loud",xp:350},{at:0.6,n:"Roaring",xp:500},{at:0.8,n:"Standing ovation",xp:700},{at:0.95,n:"ENCORE!",xp:1000}];
  function clapLv(f){var k=0;for(var i=0;i<CLAP.length;i++)if(f>=CLAP[i].at)k=i;return k;}
  function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
    if(!d||typeof d!=="object"){var old=false;try{old=!!(localStorage.getItem("uk_session")||localStorage.getItem("uk_hero_xp"));}catch(e){}d={xp:0,songs:0,best:null,hist:[],stats:{},grand:old?1:0,test:0};save(d);}   /* here before the track: everything stays unlocked */
    d.xp=Math.max(0,+d.xp||0);d.hist=Array.isArray(d.hist)?d.hist:[];d.stats=d.stats&&typeof d.stats==="object"?d.stats:{};return migrate(d);}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  function level(xp){if(owner())return XPT.length;var l=0;while(l<XPT.length&&xp>=XPT[l])l++;return l;}
  /* the owner (Brian, Dec 17): signed in to the account the art studio lists as its owner (supabase studio_members, checked by
     accounts.js), everything's unlocked for testing: every instrument, top level, free golden-note buys, every item. Nothing is
     written into the save for it, so it never spreads into the real progress */
  function owner(){try{return localStorage.getItem("uk_owner")==="1";}catch(e){return false;}}
  if(typeof window!=="undefined")window.UKOWNER=owner;
  function freeAll(d){return owner()||d.grand&&!d.test;}
  function lvOfKey(k){return LV[k]||0;}
  function fxKey(k){return "fx:"+k;}
  /* golden notes: one per level reached, one more on each "extra" level; each bought instrument spends one */
  function notesEarned(l){var n=l;for(var i=0;i<l;i++)if(TRACK[i][2].indexOf("n:extra")>=0)n++;return n;}
  function own(d){return Array.isArray(d.own)?d.own:[];}
  /* golden notes spent outside the instrument shop (the arcade counter, the garage): {key: notes} */
  function spent(d){var t=0,o=d.spent&&typeof d.spent==="object"?d.spent:{};for(var k in o)t+=Math.max(0,o[k]|0);return t;}
  /* the other colours: spentC {key: {c, n}}; earned pink / blue kept as a running total (fractions count toward the next one) */
  function spentC(d,c){var t=0,o=d.spentC&&typeof d.spentC==="object"?d.spentC:{};for(var k in o)if(o[k]&&o[k].c===c)t+=Math.max(0,+o[k].n||0);return t;}
  function heroLv(){try{var x=+localStorage.getItem("uk_push_pxp")||0,L=1;while(L<50&&x>=900+90*(L-1)){x-=900+90*(L-1);L++;}return L;}catch(e){return 1;}}
  function earnedC(d,c){if(c==="purple")return owner()?49:heroLv()-1;var e=d.earn&&typeof d.earn==="object"?d.earn:{};return Math.floor((+e[c]||0)+0.01);}
  function notesC(d,c){if(c==="gold"||!c)return notesEarned(level(d.xp))-own(d).length-spent(d)-spentC(d,"gold");return earnedC(d,c)-spentC(d,c);}
  /* golden notes spent on the prize counter / garage before the colours came in: those are yours, and the golden notes come back */
  function migrate(d){if(d.mig1)return d;d.spentC=d.spentC&&typeof d.spentC==="object"?d.spentC:{};var o=d.spent&&typeof d.spent==="object"?d.spent:{};
    Object.keys(o).forEach(function(k){if(/^arcade:/.test(k)){d.spentC[k]={c:"pink",n:0};delete o[k];}else if(/^garage:/.test(k)){d.spentC[k]={c:"blue",n:0};delete o[k];}});d.mig1=1;
    /* and the stage effects / powers you'd already reached on the track stay yours */
    var L=0;while(L<XPT.length&&d.xp>=XPT[L])L++;SHOP.forEach(function(it){if(+it.id.slice(1)<=L&&!it.soon)d.spentC["stage:"+it.id]={c:"gold",n:0};});save(d);return d;}
  /* one golden note buys an instrument and all its variations: the Bassoon buys every bassoon (GM, sampled, Rage Bassoon).
     An instrument's base is worked out from its name (and id): the first rule that matches */
  var BASES=[["chiptune",/chip8|chip-|\bnes |pulse 25|8-bit/],["orchestra hit",/orchestra hit/],["bassoon",/bassoon/],["clarinet",/clarinet/],["shanai",/shanai|shehnai/],["oboe",/oboe|english horn/],["sax",/sax/],["recorder",/recorder/],["ocarina",/ocarina/],["flute",/flute|piccolo|shakuhachi|whistle|bottle/],
    ["harmonica",/harmonica/],["accordion",/accordion|bandoneon/],["bagpipe",/bagpipe/],["french horn",/fr\. horn|french horn/],["trumpet",/trumpet/],["trombone",/trombone/],["tuba",/tuba/],["brass section",/brass/],
    ["violin",/violin|fiddle/],["viola",/viola/],["cello",/cello/],["contrabass",/contrabass|double bass/],["harp",/harp(?!sichord)/],["timpani",/timpani/],["acoustic guitar",/steel string/],["string ensemble",/string|tremolo|pizzicato|psaltery/],
    ["choir",/choir|voice|aahs|oohs|vox/],["harpsichord",/harpsichord/],["clavinet",/clavinet/],["celesta",/celesta/],["harmonium",/harmonium|reed organ/],["organ",/organ/],
    ["electric piano",/electric piano|e-piano|wurlitzer|cp80|\bep\b|-ep|lo-fi keys|lofi-keys|electric grand|rhodes/],["piano",/piano|grand|salamander|steinway|upright|honky/],["casio",/casio/],
    ["music box",/music box|tinkle|glass chime|lofi-bell/],["glockenspiel",/glockenspiel/],["vibraphone",/vibraphone|vibes/],["marimba",/marimba|balafon/],["xylophone",/xylophone/],["bells",/bell|wine glass/],
    ["kalimba",/kalimba|mbira/],["steel drums",/steel drum/],["sitar",/sitar/],["banjo",/banjo/],["shamisen",/shamisen/],["koto",/koto/],["dan tranh",/dan tranh/],["strumstick",/strumstick/],["dulcimer",/dulcimer|lute/],
    ["bass",/bass/],["acoustic guitar",/acoustic|steel string|steel guitar|nylon|classical|spanish|bossa|fingerpick/],["electric guitar",/guitar|elec|clean|jazz|muted|overdrive|distortion|crunch|metal|hard rock|pinch|harmonics/],
    ["chiptune",/^chip|nes |pulse|8-bit|handheld|sid |duty|blip|staccato blip|trill|arp/],["percussion",/drum|taiko|woodblock|agogo|tom|percussion|reverse cymbal|sfx|fx|gunshot|seashore|bird|helicopter|applause|breath|fret noise|telephone/],
    ["synth pad",/pad|haze|dream|warm/],["synth lead",/lead|saw|square|sine|triangle|fm|am synth|acid|trance|daft|deadmau5|strobe|pluck|calliope|chiff|charang|fifths|synth/]];
  function baseOf(id,label){var t=(String(label||"")+" "+String(id||"")).toLowerCase();for(var i=0;i<BASES.length;i++)if(BASES[i][1].test(t))return BASES[i][0];return String(label||id).toLowerCase();}
  var START_BASE={bassoon:1,trumpet:1,"electric guitar":1};
  function instOwned(d,id,label){if(owner())return true;var b=baseOf(id,label);if(b==="shanai"&&own(d).indexOf("oboe")>=0)return true;if(["sitar","banjo","shamisen","koto","dan tranh","strumstick"].indexOf(b)>=0&&own(d).indexOf("dulcimer")>=0)return true;   /* all part of the dulcimer before they were split */   /* bought as part of the oboe before it had its own entry */
    return !!START_INST[id]||!!START_BASE[b]||own(d).indexOf(b)>=0||own(d).indexOf(id)>=0;}
  function open(lv){var d=load();return freeAll(d)||level(d.xp)>=lv;}
  /* a stage effect / power: yours if it's a starter (not in the shop), bought in the stage shop, or everything's open */
  function keyOpen(k){var it=SHOPK[k];if(!it)return true;var d=load();return freeAll(d)||!!(d.spentC&&d.spentC["stage:"+it.id]);}
  var api={
    XPT:XPT,TRACK:LEVELS,SHOP:SHOP,COLORS:COLORS,CLAP:CLAP,clapLv:clapLv,START_INST:START_INST,
    state:function(){var d=load(),l=level(d.xp);return{notes:notesC(d,"gold"),pink:notesC(d,"pink"),blue:notesC(d,"blue"),purple:notesC(d,"purple"),own:own(d).slice(),xp:d.xp,level:l,next:l<XPT.length?XPT[l]:null,prev:l?XPT[l-1]:0,songs:d.songs||0,best:d.best,hist:d.hist,stats:d.stats,grand:!!d.grand,test:!!d.test,free:freeAll(d)};},
    level:function(){return level(load().xp);},
    baseOf:baseOf,
    instOpen:function(id,label){var d=load();return freeAll(d)||instOwned(d,id,label);},
    owned:function(id,label){return instOwned(load(),id,label);},
    notes:function(){var d=load();return notesC(d,"gold");},
    /* buy something else with golden notes (an arcade counter prize, a garage part): kept by key, so it's bought once */
    has:function(key){if(owner())return true;var d=load();return !!(d.spent&&d.spent[key])||!!(d.spentC&&d.spentC[key]);},
    /* notes of a colour (gold / pink / blue / purple) */
    notesOf:function(c){var d=load();return Math.max(0,notesC(d,c));},
    /* earn pink or blue: n can be a fraction (a round toward the next one) -> whole notes gained */
    earn:function(c,n){if(c!=="pink"&&c!=="blue")return 0;var d=load();d.earn=d.earn&&typeof d.earn==="object"?d.earn:{};var b=Math.floor((+d.earn[c]||0)+0.01);d.earn[c]=Math.round(((+d.earn[c]||0)+Math.max(0,+n||0))*1000)/1000;save(d);var g=Math.floor(d.earn[c]+0.01)-b;if(g)fire();return g;},
    earnProgress:function(c){var d=load(),e=d.earn&&+d.earn[c]||0;return Math.max(0,e-Math.floor(e+0.01));},
    /* buy with a colour: kept by key, bought once */
    spendC:function(key,cost,c){if(owner())return{ok:true};var d=load();key=String(key||"");cost=Math.max(1,cost|0);if(!key||!COLORS[c])return{ok:false,why:"key"};if(c==="gold")return api.spend(key,cost);d.spentC=d.spentC||{};if(d.spentC[key]||(d.spent&&d.spent[key]))return{ok:false,why:"owned"};
      if(!freeAll(d)&&notesC(d,c)<cost)return{ok:false,why:"notes"};d.spentC[key]={c:c,n:freeAll(d)?0:cost};save(d);fire();return{ok:true};},
    /* the stage shop */
    stageOwned:function(id){var d=load();return freeAll(d)||!!(d.spentC&&d.spentC["stage:"+id]);},
    buyStage:function(id){var it=SHOP.filter(function(q){return q.id===id;})[0];if(!it)return{ok:false,why:"key"};if(it.soon)return{ok:false,why:"soon"};if(owner())return{ok:true};var d=load();if(freeAll(d)||d.spentC&&d.spentC["stage:"+id])return{ok:false,why:"owned"};
      if(notesC(d,"gold")<it.cost)return{ok:false,why:"notes"};d.spentC=d.spentC||{};d.spentC["stage:"+id]={c:"gold",n:it.cost};save(d);fire();return{ok:true};},
    bases:function(){var seen={},o=[];BASES.forEach(function(b){if(!seen[b[0]]){seen[b[0]]=1;o.push(b[0]);}});return o;},owner:owner,
    spend:function(key,cost){if(owner())return{ok:true};var d=load();key=String(key||"");cost=Math.max(1,cost|0);if(!key)return{ok:false,why:"key"};d.spent=d.spent&&typeof d.spent==="object"?d.spent:{};if(d.spent[key])return{ok:false,why:"owned"};
      if(!freeAll(d)&&notesC(d,"gold")<cost)return{ok:false,why:"notes"};d.spent[key]=freeAll(d)?0.5:cost;save(d);fire();return{ok:true};},
    notesEarned:function(l){return notesEarned(l==null?level(load().xp):l);},
    /* the instrument shop: one golden note buys one instrument for good */
    buy:function(id,label){var d=load();id=String(id||"");if(!id||instOwned(d,id,label))return{ok:false,why:"owned"};if(notesC(d,"gold")<1)return{ok:false,why:"notes"};d.own=own(d).concat([baseOf(id,label)]);save(d);fire();return{ok:true,base:baseOf(id,label)};},
    fxLevel:function(k){return lvOfKey(fxKey(k));},
    fxOpen:function(k){return keyOpen(fxKey(k));},
    fxShop:function(k){return SHOPK[fxKey(k)]||null;},
    powerLevel:function(p){return lvOfKey("p:"+p);},
    powerOpen:function(p){return keyOpen("p:"+p);},
    powerShop:function(p){return SHOPK["p:"+p]||null;},
    /* switch the locks on (try the track as a new performer) or off again; only matters for a grandfathered player */
    setTest:function(on){var d=load();d.test=on?1:0;save(d);fire();},
    /* bank a song: {clap: applause level 0-5, powers: XP from game powers, reacts, notes, title, inst} -> {gained, before, after, ups:[levels]} */
    addSong:function(o){var d=load(),before=level(d.xp),cl=Math.max(0,Math.min(5,o.clap|0)),pw=Math.min(300,Math.max(0,Math.round(+o.powers||0))),rx=Math.min(100,Math.max(0,Math.round(+o.reacts||0)*2));
      var gained=CLAP[cl].xp+pw+rx;d.xp+=gained;d.songs=(d.songs||0)+1;
      var S=d.stats;S.notes=(S.notes||0)+(o.notes|0);S.reacts=(S.reacts||0)+(o.reacts|0);S.ovations=(S.ovations||0)+(cl>=4?1:0);S.encores=(S.encores||0)+(cl===5?1:0);S.fx=(S.fx||0)+(o.fx|0);S.solos=(S.solos||0)+(o.solos|0);S.powers=(S.powers||0)+(o.moments|0);
      if(o.inst){S.inst=S.inst||{};S.inst[o.inst]=(S.inst[o.inst]||0)+1;}
      var rec={t:Date.now(),title:String(o.title||"").slice(0,60),clap:cl,xp:gained,inst:o.inst||""};d.hist.unshift(rec);d.hist=d.hist.slice(0,20);if(!d.best||gained>d.best.xp)d.best=rec;
      save(d);var after=level(d.xp),ups=[];for(var l=before+1;l<=after;l++)ups.push(l);fire();return{gained:gained,clapXp:CLAP[cl].xp,powers:pw,reacts:rx,before:before,after:after,ups:ups,xp:d.xp};},
    /* general XP: playing anything (the event center tour's games, ...) also moves you up the same track. Opening weekend doubles it.
       -> {gained, before, after, ups:[levels], xp} */
    addXp:function(n,why){var d=load(),before=level(d.xp),g=Math.max(0,Math.round(+n||0))*(api.double()?2:1);d.xp+=g;d.gen=(d.gen||0)+g;save(d);var after=level(d.xp),ups=[];for(var l=before+1;l<=after;l++)ups.push(l);fire();return{gained:g,double:api.double(),before:before,after:after,ups:ups,xp:d.xp,why:why||""};},
    /* double XP: the event center's opening weekend (the story's first visit, until the tour's done) */
    double:function(){try{var h=JSON.parse(localStorage.getItem("uk_story_hub")||"{}")||{};var d=h.done||{};return !(d.arcade&&d.race&&d.vr);}catch(e){return false;}},
    /* tests and the owner: set the XP outright */
    setXp:function(x){var d=load();d.xp=Math.max(0,+x||0);save(d);fire();},
    reset:function(){var d=load();try{localStorage.setItem(KEY,JSON.stringify({xp:0,songs:0,hist:[],stats:{},grand:d.grand,test:d.test,own:[]}));}catch(e){}fire();},
    unlocksAt:function(l){var r=LEVELS[l-1];return r?{label:r[0],kind:r[1],keys:r[2],soon:r[2].every(function(k){return k.indexOf("soon:")===0;})}:null;}
  };
  function fire(){try{window.dispatchEvent(new CustomEvent("ukperf"));}catch(e){}}
  window.addEventListener("storage",function(e){if(e.key===KEY)fire();});   /* another page (the stage frame, the engine) changed it */
  return api;
})();
