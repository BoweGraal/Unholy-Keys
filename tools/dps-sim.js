/* Beat Battle DPS / HPS sim: runs every hero through art.js (the same rules the server runs) against a training dummy
   and a hurt teammate, attacking at the game screen's real cadence. Usage (repo root): node tools/dps-sim.js > dps.json */
var fs=require('fs'),vm=require('vm');
var actx={window:{},document:{createElement:function(){return{getContext:function(){return null;}};}},localStorage:{getItem:function(){return null;},setItem:function(){}},Math:Math,Date:Date,Int32Array:Int32Array,console:console};
vm.createContext(actx);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','art.js'),'utf8'),actx);
var P=(actx.window.ART||actx.ART).PUSH;
var I=P.info(P.mapFor(0));
var STEP=50;
/* the game screen's attack cadence (venue.html): ms between attack sends, and the combo shape */
var COMBO_REST=380,SWDUR=[0,320,240,420];
var CAD={bass:{kind:"bass"},shred:{kind:"auto",cd:P.BOLT.cd},bard:{kind:"auto",cd:P.NOTE.cd},
  pit:{kind:"auto",cd:820},tech:{kind:"auto",cd:520},drum:{kind:"auto",cd:520},blade:{kind:"combo",cd:220},dj:{kind:"auto",cd:380},
  bnc:{kind:"combo",cd:280},cond:{kind:"auto",cd:300},key:{kind:"charge"},light:{kind:"auto",cd:380},lute:{kind:"combo",cd:320},
  pyro:{kind:"auto",cd:700},road:{kind:"auto",cd:480},sing:{kind:"auto",cd:650},
  rwar:{kind:"combo",cd:340},bline:{kind:"auto",cd:300},skald:{kind:"combo",cd:340},pulse:{kind:"auto",cd:420}};
/* an open stretch of floor: a spot where 9 tiles to the right are clear */
function clearRow(x,y,len){for(var d=-1.5;d<=len;d+=0.25)if(I.solid(x+d,y)||I.solid(x+d,y-1.2)||I.solid(x+d,y+1.2))return false;return true;}
var SPOT=null;for(var y=2;y<I.h-2&&!SPOT;y+=0.5)for(var x=2;x<I.w-12&&!SPOT;x+=0.5)if(clearRow(x,y,9.5))SPOT=[x,y];
if(!SPOT)throw new Error("no open floor");
function setup(cls,dist){var st=P.newState(I,["me","dum","ally"]);st.teams.me=0;st.teams.ally=0;st.teams.dum=1;
  P.pick(st,"me",cls);P.pick(st,"ally","bass");P.pick(st,"dum","bass");
  ["me","dum","ally"].forEach(function(id){st.hp[id]=P.maxHp(st,id);});st.win=-1;return st;}
var HEALRUN=false;function place(st,dist,now){st.pos.me=[SPOT[0],SPOT[1],now];st.pos.dum=[SPOT[0]+dist,SPOT[1],now];st.pos.ally=HEALRUN?[SPOT[0]+dist*0.85,SPOT[1]+0.6,now]:[SPOT[0]-1.2,SPOT[1],now];}
function count(evs,acc){evs.forEach(function(e){if(e.k==="hit"&&e.by==="me"&&e.id==="dum")acc.dmg+=e.d;else if(e.k==="heal"&&e.by==="me"&&e.id!=="me")acc.heal+=e.d;else if(e.k==="heal"&&e.by==="me"&&e.id==="me")acc.self+=e.d;});}
function keepAlive(st){st.hp.dum=P.maxHp(st,"dum");delete st.dead.dum;var am=P.maxHp(st,"ally");st.hp.ally=HEALRUN?Math.round(am*0.4):am;delete st.dead.ally;st.hp.me=Math.max(st.hp.me,P.maxHp(st,"me")*0.5);delete st.stun.me;}
/* weapon: ms of continuous attacking; heal = aim the heal side at the teammate */
function weapon(cls,dist,ms,healSide,maxRate){HEALRUN=!!healSide;var sent=0,took=0;var st=setup(cls,dist),t0=1e12,now=t0,acc={dmg:0,heal:0,self:0},c=CAD[cls]||{kind:"auto",cd:(P.CLASSES[cls]&&P.CLASSES[cls].cd)||450,guess:1},next=now,n=0,chStart=null;place(st,dist,now);
  var aim=healSide?Math.atan2(0.6,dist*0.85):0;
  if(cls==="bard"&&healSide)count(P.act(st,I,"me","heal",now,{a:aim})||[],{dmg:0,heal:0,self:0});   /* the Fairy's heal mode is a toggle */
  for(;now<t0+ms;now+=STEP){place(st,dist,now);keepAlive(st);
    var o={a:aim,crit:false,heal:healSide?1:0};function fire(o){sent++;var ev=P.act(st,I,"me","atk",now,o)||[];if(ev.length)took++;count(ev,acc);}
    if(maxRate&&P.cdLeft(st,"me","atk",now)<=0&&c.kind!=="charge"){n=n%3+1;o.n=(cls==="cond"||cls==="pyro")?o.n:n;fire(o);count(P.tick(st,I,now,STEP/1000)||[],acc);continue;}
    if(cls==="cond")o.n=Math.round(10+dist*10);if(cls==="pyro")o.n=Math.round(dist*10);
    if(c.kind==="charge"){if(chStart===null){if(P.cdLeft(st,"me","atk",now)<=0)chStart=now;}else if(now-chStart>=1200){o.n=100;fire(o);chStart=null;}}
    else if(now>=next){
      if(c.kind==="auto"){o.n=o.n||1;fire(o);next=now+c.cd;}
      else if(c.kind==="combo"){n=n%3+1;o.n=n;fire(o);next=now+(n===3?c.cd*1.6+COMBO_REST:c.cd);}
      else if(c.kind==="bass"){n=n%3+1;o.n=n;fire(o);next=now+SWDUR[n]+(n===3?COMBO_REST:0);}}
    count(P.tick(st,I,now,STEP/1000)||[],acc);}
  for(var k=0;k<40;k++){now+=STEP;place(st,dist,now);keepAlive(st);count(P.tick(st,I,now,STEP/1000)||[],acc);}   /* shots still in the air land */
  return {dmg:acc.dmg,heal:acc.heal,self:acc.self,dps:acc.dmg/(ms/1000),hps:acc.heal/(ms/1000),sent:sent,took:took};}
/* one skill: cast once with the teammate hurt and the dummy in reach, then watch for 9 s */
var ACT={bass:{sp1:"cab",sp2:"rock"},bard:{sp1:"heal",sp2:"tempo"},shred:{sp1:"slide",sp2:"b1"}};
function skill(cls,a,dist){HEALRUN=true;var st=setup(cls,dist),t0=1e12,now=t0,acc={dmg:0,heal:0,self:0};place(st,dist,now);keepAlive(st);
  if(a==="sup")st.sup.me=1;var o={a:0,n:Math.round(dist*10)};
  var an=(ACT[cls]&&ACT[cls][a])||a;count(P.act(st,I,"me",an,now,o)||[],acc);
  if(cls==="road"&&a==="sp2"){now+=300;place(st,dist,now);count(P.act(st,I,"me",a,now,{a:Math.PI/2,n:20})||[],acc);}   /* the cable: two taps */
  for(var k=0;k<180;k++){now+=STEP;place(st,dist,now);keepAlive(st);
    if(cls==="shred"&&a==="sp2"){if(k<60)count(P.act(st,I,"me","ba",now,{a:0})||[],acc);else if(k===60)count(P.act(st,I,"me","b0",now,{a:0})||[],acc);}   /* the Feedback beam is held */
    count(P.tick(st,I,now,STEP/1000)||[],acc);}
  var cd=a==="sup"?0:P.cdLeft(st,"me",an,t0+1)||P.cdLeft(st,"me",a,t0+1)||0;return {dmg:acc.dmg,heal:acc.heal,self:acc.self,cd:cd};}
var out={};Object.keys(P.CLASSES).forEach(function(cls){var C=P.CLASSES[cls],r={name:C.name,role:C.role,hp:C.hp,kit:{}};
  var best=null;[1.2,2,3.5,5.5].forEach(function(d){var w=weapon(cls,d,20000,false);if(!best||w.dps>best.dps){best=w;best.dist=d;}});r.weapon=best;r.weaponMax=weapon(cls,best.dist,20000,false,true);
  var bh=null;[1.2,2,3.5,5.5].forEach(function(d){var w=weapon(cls,d,20000,true);if(!bh||w.hps>bh.hps){bh=w;bh.dist=d;}});r.weaponHeal=bh;
  C.kit.forEach(function(m){if(m.k==="atk"||m.k==="pas")return;var bs=null;[1.5,3,5].forEach(function(d){var s=skill(cls,m.k,d);if(!bs||s.dmg+s.heal>bs.dmg+bs.heal){bs=s;bs.dist=d;}});r.kit[m.k]={n:m.n,d:m.d,res:bs};});
  r.guessCad=!CAD[cls];out[cls]=r;});   /* guessCad: no button cadence listed for this hero yet (a newer hero): 450 ms is assumed */
console.log(JSON.stringify(out,null,1));
