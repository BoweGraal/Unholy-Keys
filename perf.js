/* ============================================================
   THE PERFORMER REWARDS TRACK (shared by index.html and venue.html; design: the "Performer rewards track" doc)
   Performer XP comes from the crowd: the Applause-o-meter at the end of each song you perform (100 to 1,000 XP by its
   level), plus what your playing does in the games (performer powers, added game by game). 30 levels unlock instrument
   packs, stage effects and performer powers (the Solo button at level 4). You start with Bassoon, Trumpet and a clean
   electric guitar, and Auto / Warm / Cool lights and Confetti.
   Saved on this device (uk_perf): {xp, songs, best, hist, stats, grand, test}. grand: a player who was here before the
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
    ["Woodwinds pack (Flute, Clarinet, Sax)","Instruments",["i:woodwind"]],
    ["Neon checker dance floor","Dance floor",["soon:floor-neon"]],
    ["Solo button","Power",["p:solo"]],
    ["Brass pack (French horn, Trombone, Tuba)","Instruments",["i:brass"]],
    ["Fog, Rain, Snow","Weather",["fx:fog","fx:weather:rain","fx:weather:snow"]],
    ["Lighters up","Crowd effect",["soon:crowd-lighters"]],
    ["Guitar & Bass pack","Instruments",["i:rock"]],
    ["Disco ball, Sparkle","Scene",["fx:disco","fx:c:sparkle"]],
    ["Lights follow my playing","Lighting",["fx:follow"]],
    ["Strings pack (Violin, Cello, Contrabass, Harp)","Instruments",["i:strings"]],
    ["Wooden club dance floor","Dance floor",["soon:floor-wood"]],
    ["Phone lights, Crowd wave","Crowd effect",["soon:crowd-phones","soon:crowd-wave"]],
    ["Keys pack and the HQ pianos","Instruments",["i:keys","i:hq-piano"]],
    ["EDM and Strobe lights, Lasers, Hand lasers","Lighting",["fx:lights:edm","fx:lights:strobe","fx:lasers","fx:c:lasers"]],
    ["Lo-fi pack","Instruments",["i:lofi"]],
    ["Balloon drop, Banner","Scene",["fx:m:balloonT","fx:banner"]],
    ["Glass light-up dance floor","Dance floor",["soon:floor-glass"]],
    ["Chiptune and Basic synths packs","Instruments",["i:chip","i:basic"]],
    ["Crowd call","Power",["soon:crowd-call"]],
    ["Storm, Neon night, Sunset","Scene",["fx:weather:storm","fx:neon","fx:sunset"]],
    ["EDM / Electronic pack","Instruments",["i:edm"]],
    ["Crowd surf","Crowd effect",["soon:crowd-surf"]],
    ["HQ and Warm guitar packs","Instruments",["i:mk-guitar","i:fb-guitar"]],
    ["On fire, Fireworks","Scene",["fx:c:fire","fx:fireworks","fx:launch"]],
    ["Mirror dance floor","Dance floor",["soon:floor-mirror"]],
    ["Vintage (Mellotron, Chamberlin, Casio) and General MIDI","Instruments",["i:hq-casio","i:gm-keys","i:gm-guitar","i:gm-strings","i:gm-brass","i:gm-perc","i:gm-synth"]],
    ["Floating in space, Fill with water, Float","Scene",["fx:space","fx:water","fx:c:float"]],
    ["Lava dance floor, Burning building","Dance floor, Scene",["soon:floor-lava","fx:fire"]],
    ["Rage Bassoon and the gold stage","Instruments, Stage",["i:graal","soon:gold-stage"]]];
  var START_INST={bassoon:1,trumpet:1,"guitar-electric":1};
  var LV={};TRACK.forEach(function(r,i){r[2].forEach(function(k){LV[k]=i+1;});});
  /* the Applause-o-meter: the fill each level starts at, its name and the performer XP it pays */
  var CLAP=[{at:0,n:"Polite",xp:100},{at:0.2,n:"Warm",xp:200},{at:0.4,n:"Loud",xp:350},{at:0.6,n:"Roaring",xp:500},{at:0.8,n:"Standing ovation",xp:700},{at:0.95,n:"ENCORE!",xp:1000}];
  function clapLv(f){var k=0;for(var i=0;i<CLAP.length;i++)if(f>=CLAP[i].at)k=i;return k;}
  function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
    if(!d||typeof d!=="object"){var old=false;try{old=!!(localStorage.getItem("uk_session")||localStorage.getItem("uk_hero_xp"));}catch(e){}d={xp:0,songs:0,best:null,hist:[],stats:{},grand:old?1:0,test:0};save(d);}   /* here before the track: everything stays unlocked */
    d.xp=Math.max(0,+d.xp||0);d.hist=Array.isArray(d.hist)?d.hist:[];d.stats=d.stats&&typeof d.stats==="object"?d.stats:{};return d;}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  function level(xp){var l=0;while(l<XPT.length&&xp>=XPT[l])l++;return l;}
  function freeAll(d){return d.grand&&!d.test;}
  function lvOfKey(k){return LV[k]||0;}
  function fxKey(k){return "fx:"+k;}
  function instLv(id,cat){if(START_INST[id])return 0;if(!cat)return 0;return LV["i:"+cat]||0;}   /* an instrument with no pack (a new one) is open */
  function open(lv){var d=load();return freeAll(d)||level(d.xp)>=lv;}
  var api={
    XPT:XPT,TRACK:TRACK,CLAP:CLAP,clapLv:clapLv,START_INST:START_INST,
    state:function(){var d=load(),l=level(d.xp);return{xp:d.xp,level:l,next:l<XPT.length?XPT[l]:null,prev:l?XPT[l-1]:0,songs:d.songs||0,best:d.best,hist:d.hist,stats:d.stats,grand:!!d.grand,test:!!d.test,free:freeAll(d)};},
    level:function(){return level(load().xp);},
    instLevel:instLv,
    instOpen:function(id,cat){return open(instLv(id,cat));},
    fxLevel:function(k){return lvOfKey(fxKey(k));},
    fxOpen:function(k){return open(lvOfKey(fxKey(k)));},
    powerLevel:function(p){return lvOfKey("p:"+p);},
    powerOpen:function(p){return open(lvOfKey("p:"+p));},
    /* switch the locks on (try the track as a new performer) or off again; only matters for a grandfathered player */
    setTest:function(on){var d=load();d.test=on?1:0;save(d);fire();},
    /* bank a song: {clap: applause level 0-5, powers: XP from game powers, reacts, notes, title, inst} -> {gained, before, after, ups:[levels]} */
    addSong:function(o){var d=load(),before=level(d.xp),cl=Math.max(0,Math.min(5,o.clap|0)),pw=Math.min(300,Math.max(0,Math.round(+o.powers||0))),rx=Math.min(100,Math.max(0,Math.round(+o.reacts||0)*2));
      var gained=CLAP[cl].xp+pw+rx;d.xp+=gained;d.songs=(d.songs||0)+1;
      var S=d.stats;S.notes=(S.notes||0)+(o.notes|0);S.reacts=(S.reacts||0)+(o.reacts|0);S.ovations=(S.ovations||0)+(cl>=4?1:0);S.encores=(S.encores||0)+(cl===5?1:0);S.fx=(S.fx||0)+(o.fx|0);S.solos=(S.solos||0)+(o.solos|0);S.powers=(S.powers||0)+(o.moments|0);
      if(o.inst){S.inst=S.inst||{};S.inst[o.inst]=(S.inst[o.inst]||0)+1;}
      var rec={t:Date.now(),title:String(o.title||"").slice(0,60),clap:cl,xp:gained,inst:o.inst||""};d.hist.unshift(rec);d.hist=d.hist.slice(0,20);if(!d.best||gained>d.best.xp)d.best=rec;
      save(d);var after=level(d.xp),ups=[];for(var l=before+1;l<=after;l++)ups.push(l);fire();return{gained:gained,clapXp:CLAP[cl].xp,powers:pw,reacts:rx,before:before,after:after,ups:ups,xp:d.xp};},
    /* tests and the owner: set the XP outright */
    setXp:function(x){var d=load();d.xp=Math.max(0,+x||0);save(d);fire();},
    reset:function(){try{localStorage.removeItem(KEY);}catch(e){}fire();},
    unlocksAt:function(l){var r=TRACK[l-1];return r?{label:r[0],kind:r[1],keys:r[2],soon:r[2].every(function(k){return k.indexOf("soon:")===0;})}:null;}
  };
  function fire(){try{window.dispatchEvent(new CustomEvent("ukperf"));}catch(e){}}
  window.addEventListener("storage",function(e){if(e.key===KEY)fire();});   /* another page (the stage frame, the engine) changed it */
  return api;
})();
