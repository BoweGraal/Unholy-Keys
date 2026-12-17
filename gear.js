/* ============================================================
   GEAR: fun things you wear or hold while you hang out in the jam room or free dance (Brian, Dec 16). One at a time; everyone
   sees it (it rides on the "kit" message as kit.g). Each piece is a bag item: you get it from the Arcade (capsule machine or
   prize counter) and put it on from the bag or the Gear button in the menu. Nothing here changes any game; it only shows
   between games (in a minigame it's put away).
     UKGEAR.LIST                 [{id, l, item, desc}]
     UKGEAR.mine() / set(id)     what you've got on (saved as uk_gear), "" for nothing; set("") takes it off
     UKGEAR.clean(id)            a known id or ""
     UKGEAR.pose(id)             how it changes the body: {hands, skates, lift, arms}
     UKGEAR.under(g,x,y,s,id,key,now,moving)   drawn before the character (the skateboard, the back of the ring)
     UKGEAR.over(g,x,y,s,id,key,now,hands,moving)   drawn after (lasers, glow sticks, boombox, sparks, notes, the front of the ring)
   x,y: where the character is drawn (ART.drawChar's x,y), s: its scale. hands: [[lx,ly],[rx,ry]] from art.js, or null.
   ============================================================ */
var UKGEAR=(function(){
  var KEY="uk_gear";
  var LIST=[
    {id:"laser",l:"Laser hands",item:"laser_hands",desc:"Lasers shoot out of both hands wherever you point them."},
    {id:"glow",l:"Glow sticks",item:"glow_sticks",desc:"One in each hand, leaving light trails as you dance."},
    {id:"blades",l:"Roller blades",item:"roller_blades",desc:"Skate round the jam room, sparks off the wheels."},
    {id:"board",l:"Skateboard",item:"skateboard",desc:"Ride round the jam room on a board."},
    {id:"ring",l:"Disco ring",item:"disco_ring",desc:"A neon disco ring spinning round your waist."},
    {id:"boom",l:"Boombox",item:"boombox",desc:"Held up over your head, thumping to the beat."},
    {id:"sparks",l:"Spark trail",item:"spark_trail",desc:"Sparks fly off your feet everywhere you go."},
    {id:"notes",l:"Note halo",item:"note_halo",desc:"Music notes circling your head."}];
  var BY={};LIST.forEach(function(q){BY[q.id]=q;});
  function clean(id){return typeof id==="string"&&BY[id]?id:"";}
  function owns(id){var q=BY[id];return !!(q&&window.UKINV&&UKINV.has(q.item));}
  function mine(){var id="";try{id=clean(localStorage.getItem(KEY)||"");}catch(e){}return id&&owns(id)?id:"";}
  function set(id){id=clean(id);try{if(id)localStorage.setItem(KEY,id);else localStorage.removeItem(KEY);}catch(e){}try{window.dispatchEvent(new CustomEvent("ukgear",{detail:id}));}catch(e){}return id;}
  function pose(id){return id==="laser"?{hands:1,arms:[2.3,-2.3],armsIdle:1}:id==="glow"?{hands:1}:id==="blades"?{skates:1}:id==="board"?{lift:3}:id==="boom"?{arms:[2.75,-2.75]}:{};}

  /* trails, per person (key) */
  var TR={};function tr(key){return TR[key]||(TR[key]={h:[],p:[],last:null,t:0});}
  function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
  function beat(now){return (now%500)/500;}   /* 120 bpm, like the room */

  /* the disco ring: rainbow segments chasing round the waist; the back half goes under the body, the front over it */
  function ring(g,x,y,s,now,front){var gX=x,gY=y+1.5*s,rx=11*s,ry=3.6*s,N=30,sp=now/260,P=Math.max(2,Math.round(s));g.save();g.shadowBlur=s*2;
    for(var i=0;i<N;i++){var a=i/N*Math.PI*2+sp,sn=Math.sin(a),back=sn<0;if(back===front)continue;var hue=(i/N*360+now/6)%360,col="hsl("+Math.round(hue)+",100%,"+(back?52:62)+"%)";g.shadowColor=col;g.globalAlpha=back?0.4:1;var sz=P*(back?2:3);R(g,gX+Math.cos(a)*rx-sz/2,gY+sn*ry-sz/2,sz,sz,col);
      if(!back&&i%7===(Math.floor(now/120)%7)){g.globalAlpha=0.9;R(g,gX+Math.cos(a)*rx-P,gY+sn*ry-P,P*2,P*2,"#fff");}}
    if(front){g.shadowBlur=0;for(var k=0;k<3;k++){var u=((now/500+k/3)%1),sa=k*2.1+sp*0.7;g.globalAlpha=(1-u)*0.8;R(g,gX+Math.cos(sa)*(rx+u*4*s),gY+Math.sin(sa)*(ry+u*2*s)-u*3*s,P*2,P*2,["#FF3DA8","#3DF2FF","#F5F23D"][k]);}}
    g.restore();g.globalAlpha=1;}
  /* the skateboard under the feet: deck, grip tape, trucks, wheels; rocks a little while rolling */
  function board(g,x,y,s,now,moving){var fy=y+12.5*s,w=12*s,t=moving?Math.sin(now/140)*0.06:0;g.save();g.translate(x,fy);g.rotate(t);
    R(g,-w-s,-s*1.5,w*2+s*2,s*2.5,"#0b0814");R(g,-w,-s,w*2,s*1.5,"#E8505B");R(g,-w+s,-s,w*2-s*2,s*0.6,"#26222F");R(g,-w-s,-s*2.2,s*2,s,"#E8505B");R(g,w-s,-s*2.2,s*2,s,"#E8505B");   /* kicked-up nose and tail */
    var spin=Math.floor(now/80)%2;[-w+s*2.5,w-s*4.5].forEach(function(wx){R(g,wx,s*0.5,s*2,s*2,"#0b0814");R(g,wx+s*0.5,s,s,s,spin?"#F5C518":"#fff");});g.restore();}
  /* roller blade wheel sparks while moving */
  function bladeSparks(g,x,y,s,now,key,moving){var T=tr(key);if(moving&&now-T.t>45){T.t=now;for(var i=0;i<2;i++)T.p.push({x:x+(i?3:-3)*s,y:y+12*s,vx:(Math.random()-0.5)*30*s,vy:-Math.random()*25*s,t0:now,c:["#F5C518","#FF8A3D","#fff"][Math.floor(Math.random()*3)]});}
    drawParts(g,T,now,500,s);}
  function drawParts(g,T,now,life,s){var P=Math.max(1,Math.round(s));T.p=T.p.filter(function(q){var u=(now-q.t0)/life;if(u>=1)return false;g.globalAlpha=1-u;var tt=(now-q.t0)/1000;R(g,q.x+q.vx*tt,q.y+q.vy*tt+(q.g||0)*tt*tt,P*(q.sz||1),P*(q.sz||1),q.c);return true;});if(T.p.length>160)T.p.splice(0,T.p.length-160);g.globalAlpha=1;}
  /* spark trail: a sparkle left on the floor at your feet as you move, twinkling out */
  function sparks(g,x,y,s,now,key,moving){var T=tr(key),L=T.last;if(!L||Math.hypot(x-L.x,y-L.y)>3*s||(moving&&now-T.t>70)){T.last={x:x,y:y};T.t=now;for(var i=0;i<2;i++)T.p.push({x:x+(Math.random()-0.5)*8*s,y:y+11*s+(Math.random()-0.5)*3*s,vx:0,vy:-6*s,t0:now,sz:1+Math.round(Math.random()),c:["#FF3DA8","#3DF2FF","#F5F23D","#9cff4a","#fff"][Math.floor(Math.random()*5)]});}
    if(Math.random()<0.15)T.p.push({x:x+(Math.random()-0.5)*10*s,y:y+11*s,vx:0,vy:-10*s,t0:now,c:"#fff"});drawParts(g,T,now,900,s);}
  /* note halo: three notes going round the head, bouncing on the beat */
  function notes(g,x,y,s,now){var hy=y-22*s,b=beat(now),bump=b<0.15?(1-b/0.15)*1.5*s:0,P=Math.max(1,Math.round(s)),C=["#F5C518","#FF3DA8","#3DF2FF"];
    for(var i=0;i<3;i++){var a=now/700+i*Math.PI*2/3,nx=x+Math.cos(a)*10*s,ny=hy+Math.sin(a)*2.6*s-bump,c=C[i];g.globalAlpha=Math.sin(a)<0?0.55:1;
      R(g,nx,ny-P*3,P,P*4,c);R(g,nx-P*2,ny,P*3,P*2,c);if(i!==1)R(g,nx+P,ny-P*3,P*2,P,c);}g.globalAlpha=1;}
  /* the boombox held up over the head (arms up via pose()), speakers thumping, notes flying out */
  function boom(g,x,y,s,now){var t=now,hit=beat(now)<0.18,sw=Math.sin(t/1000*Math.PI*2)*1.5,bx=x+sw*s/2-12*s*0.6,by=y-24*s-(hit?s:0),k=s*0.6;   /* half the world.js size: the character here is drawn at s */
    g.save();g.translate(Math.round(bx),Math.round(by));g.scale(k,k);
    R(g,-1,-1,26,14,"#0b0814");R(g,0,0,24,12,"#8a8a96");R(g,0,0,24,2,"#bdb3e6");R(g,6,-4,12,2,"#0b0814");R(g,6,-4,2,4,"#0b0814");R(g,16,-4,2,4,"#0b0814");
    [[5,6],[19,6]].forEach(function(c){var r=hit?4:3;R(g,c[0]-r,c[1]-r,r*2,r*2,"#0b0814");R(g,c[0]-1,c[1]-1,2,2,hit?"#FF3DA8":"#3a3458");});
    R(g,10,3,4,3,"#3DF2FF");R(g,10,8,4,1,(Math.floor(t/250)%2)?"#F5C518":"#E8505B");
    for(var n=0;n<3;n++){var u=((t/1500)+n/3)%1,nx=12+Math.sin(u*7+n)*14,ny=-4-u*22;g.globalAlpha=1-u;R(g,nx,ny,2,4,"#F5C518");R(g,nx-2,ny+3,3,2,"#F5C518");R(g,nx+2,ny,2,1,"#F5C518");g.globalAlpha=1;}
    g.restore();}
  /* where the hands are (art.js tells us; failing that, just above the shoulders) and which way the arm points */
  function handInfo(x,y,s,hands){var sh=[[x-6.5*s,y-4.5*s],[x+6.5*s,y-4.5*s]],H=hands||[[x-8*s,y-12*s],[x+8*s,y-12*s]];
    return [0,1].map(function(i){var dx=H[i][0]-sh[i][0],dy=H[i][1]-sh[i][1],d=Math.hypot(dx,dy);if(d<2*s){dx=i?0.3:-0.3;dy=-1;d=Math.hypot(dx,dy);}return{x:H[i][0],y:H[i][1],ux:dx/d,uy:dy/d};});}
  /* laser hands: a red beam from the left hand, a green one from the right, out along the arms, flaring on the beat */
  function lasers(g,x,y,s,now,hands){var hi=handInfo(x,y,s,hands).map(function(h){if(h.uy>-0.25){h.uy=-Math.max(0.25,Math.abs(h.uy));var d=Math.hypot(h.ux,h.uy);h.ux/=d;h.uy/=d;}return h;}),b=beat(now),fl=b<0.2?1:0.7,C=["#ff2a4a","#3dff6a"],len=150*s;
    g.save();g.globalCompositeOperation="lighter";
    hi.forEach(function(h,i){var ex=h.x+h.ux*len,ey=h.y+h.uy*len;
      g.globalAlpha=0.22*fl;g.strokeStyle=C[i];g.lineWidth=4*s;g.beginPath();g.moveTo(h.x,h.y);g.lineTo(ex,ey);g.stroke();
      g.globalAlpha=0.95;g.lineWidth=Math.max(1,s*0.9);g.strokeStyle=i?"#c8ffd6":"#ffd0d8";g.beginPath();g.moveTo(h.x,h.y);g.lineTo(ex,ey);g.stroke();
      g.globalAlpha=0.8*fl;var r=(b<0.2?3.2:2.4)*s;g.fillStyle=C[i];g.beginPath();g.arc(h.x,h.y,r,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(h.x,h.y,r*0.45,0,7);g.fill();});
    g.restore();g.globalAlpha=1;}
  /* glow sticks: a stick in each hand, a trail of light behind each as they move */
  function glow(g,x,y,s,now,key,hands){var T=tr(key),hi=handInfo(x,y,s,hands),C=["#9cff4a","#FF3DA8"];T.h.push({t:now,p:hi.map(function(h){return[h.x+h.ux*3*s,h.y+h.uy*3*s];})});while(T.h.length&&now-T.h[0].t>260)T.h.shift();
    var P=Math.max(1,Math.round(s*0.8));g.save();g.globalCompositeOperation="lighter";
    for(var i=0;i<2;i++){for(var k=0;k<T.h.length;k++){var q=T.h[k],u=(now-q.t)/260;g.globalAlpha=(1-u)*0.6;R(g,q.p[i][0]-P,q.p[i][1]-P,P*2,P*2,C[i]);}
      var h=hi[i];g.globalAlpha=1;g.strokeStyle=C[i];g.lineWidth=Math.max(2,s*1.6);g.beginPath();g.moveTo(h.x-h.ux*3*s,h.y-h.uy*3*s);g.lineTo(h.x+h.ux*7*s,h.y+h.uy*7*s);g.stroke();
      g.globalAlpha=0.25;g.fillStyle=C[i];g.beginPath();g.arc(h.x+h.ux*2*s,h.y+h.uy*2*s,6*s,0,7);g.fill();}
    g.restore();g.globalAlpha=1;}

  function under(g,x,y,s,id,key,now,moving){if(!id)return;now=now||performance.now();try{if(id==="ring")ring(g,x,y,s,now,false);else if(id==="board")board(g,x,y,s,now,moving);}catch(e){}}
  function over(g,x,y,s,id,key,now,hands,moving){if(!id)return;now=now||performance.now();key=key||"me";try{
    if(id==="ring")ring(g,x,y,s,now,true);else if(id==="laser")lasers(g,x,y,s,now,hands);else if(id==="glow")glow(g,x,y,s,now,key,hands);
    else if(id==="boom")boom(g,x,y,s,now);else if(id==="sparks")sparks(g,x,y,s,now,key,moving);else if(id==="notes")notes(g,x,y,s,now);else if(id==="blades")bladeSparks(g,x,y,s,now,key,moving);}catch(e){}}
  return{KEY:KEY,LIST:LIST,get:function(id){return BY[id]||null;},clean:clean,owns:owns,mine:mine,set:set,pose:pose,under:under,over:over};
})();
