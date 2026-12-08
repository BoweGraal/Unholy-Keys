/* World mockup slots: the lake cabin, Game Central (the city) and the arcade inside it.
   Placeholder art drawn in code. Each one is replaced by a PNG of the same name: drop it on town.html to try it,
   or save it as Assets/slots/<id>.png and add the id to Assets/slots/manifest.json to keep it (see assets.js). */
(function(){if(typeof UKA==="undefined")return;
  function P(g){return function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};}
  function hash(x,y,s){var n=Math.sin(x*127.1+y*311.7+(s||0)*74.7)*43758.5453;return n-Math.floor(n);}
  function txt(g,s,x,y,col,sh){if(typeof ART!=="undefined"&&ART.pixText)ART.pixText(g,s,x,y,1,col,"center",sh||null);}
  function slot(id,o){UKA.slot(id,o);}
  var OUT="#120d1e";

  /* ================= THE LAKE: grandpa's cabin ================= */
  var L="World: the lake";
  slot("tile_water_deep",{w:16,h:16,frames:4,fps:3,group:L,note:"Deep lake; 4 frames, loops; tiles seamlessly",draw:function(g,f){var R=P(g);R(0,0,16,16,"#1d4f7a");for(var y=0;y<16;y++)for(var x=0;x<16;x++){if(hash(x,y,9)>0.94)R(x,y,1,1,"#28628f");}
    for(var k=0;k<2;k++){var yy=(k*8+f*2+3)%16,xx=(k*9+f*2)%16;R(xx,yy,3,1,"#4f8cba");}}});
  slot("tile_shore",{w:16,h:16,frames:4,fps:3,group:L,note:"Shallow water over sand at the edge; 4 frames",draw:function(g,f){var R=P(g);R(0,0,16,16,"#4f9ab8");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,11);if(h>0.85)R(x,y,1,1,"#c8b880");else if(h>0.7)R(x,y,1,1,"#62aac4");}
    var yy=(f*3+5)%16;R(0,yy,16,1,"#a8dcec");R((f*4)%16,(yy+7)%16,5,1,"#8ccbe0");}});
  slot("tile_dock_broken",{w:16,h:16,group:L,note:"Storm-wrecked dock planks; leave the gaps see-through (water shows)",draw:function(g){var R=P(g);var miss=[false,true,false,false];for(var r=0;r<4;r++){if(miss[r]){R(2,r*4+1,3,2,"#5a3a1e");R(12,r*4,4,1,"#7a5432");continue;}
      var c=r%2?"#86603a":"#94683e",x0=r===2?3:0,x1=r===3?11:16;R(x0,r*4,x1-x0,4,c);R(x0,r*4+3,x1-x0,1,"#4a2e18");R((r*5+3)%14+1,r*4,1,3,"#4a2e18");}
    R(0,0,1,16,"#3a2414");R(15,0,1,16,"#3a2414");R(15,4,1,4,"rgba(0,0,0,0)");g.clearRect(15,5,1,3);g.clearRect(0,9,1,3);}});
  slot("prop_dock_post",{w:6,h:12,group:L,note:"A dock post sticking out of the water",draw:function(g){var R=P(g);R(1,0,4,12,"#5a3a1e");R(1,0,4,1,"#7a5432");R(4,1,1,10,"#3a2414");R(0,10,6,2,"rgba(160,210,230,0.55)");}});
  slot("bld_shed_ruined",{w:40,h:40,group:L,note:"Grandpa's tool shed after the storm: door hanging off, roof caved in",draw:function(g){var R=P(g);
    R(4,16,32,22,"#6e5034");for(var x=4;x<36;x+=4){R(x,16,1,22,"#4e3620");}R(4,36,32,2,"#3a2614");
    for(var i=0;i<20;i++){var y=6+Math.round(i*0.5);R(2+i,y,1,12-Math.round(i*0.5),"#5a4a40");}for(var j=0;j<18;j++){var y2=16-Math.round(j*0.55);if(j>6&&j<11)continue;R(20+j,Math.max(6,y2),1,4,"#4a3c34");}
    R(2,15,36,2,"#3a2e28");R(24,8,6,3,"#2a1e18");R(25,7,4,1,OUT);
    R(15,24,9,14,"#1a120c");R(23,23,8,12,"#86603a");R(24,24,1,10,"#5a3a1e");R(29,24,1,10,"#5a3a1e");R(23,28,8,1,"#5a3a1e");
    R(6,22,6,5,"#2a2238");R(7,23,4,3,"#3a4a60");R(8,24,1,1,"#9ab0c8");R(30,36,6,2,"#4a8a3a");R(4,37,4,1,"#4a8a3a");R(33,34,1,2,"#5aa84a");
    R(2,38,5,2,"#8a6a44");R(34,38,4,2,"#7a5a3a");}});
  slot("prop_motorboat",{w:40,h:24,group:L,note:"Your little motor boat, moored, bow to the right, outboard motor at the back",draw:function(g){var R=P(g);
    for(var x=4;x<34;x++){var t=x<10?(10-x)*0.2:x>26?(x-26)*0.55:0,top=6+Math.round(t*0.5),bot=19-Math.round(t);R(x,top,1,bot-top,"#e8e4dc");R(x,bot-2,1,2,"#2d6fa8");R(x,top,1,1,"#b8b0a0");}
    for(var x2=8;x2<28;x2++){R(x2,9,1,6,"#9a6e3e");}R(8,9,20,1,"#6a4628");R(8,14,20,1,"#6a4628");R(14,9,2,6,"#7a5432");R(21,9,2,6,"#7a5432");
    R(0,8,5,8,"#2a2a34");R(1,7,3,1,"#3a3a48");R(1,9,2,2,"#e8505b");R(-1,15,3,5,"#3a3a48");R(0,19,1,3,"#2a2a34");
    R(30,11,4,2,"#c8c0b0");R(33,12,4,1,"#7a5432");R(36,12,4,1,"#7a5432");
    for(var w=0;w<40;w+=3)R(w,21+(w%2),2,1,"rgba(160,210,230,0.6)");}});
  slot("prop_reeds",{w:16,h:16,group:L,note:"Reeds at the water's edge",draw:function(g){var R=P(g);[[2,4],[5,1],[8,3],[11,2],[13,5]].forEach(function(p,i){var h=15-p[1];R(p[0],p[1],1,h,i%2?"#4a8a3a":"#5aa84a");if(i%2===0){R(p[0],p[1]-2,1,3,"#7a4e2a");}});R(0,14,16,2,"rgba(60,110,60,0.6)");}});
  slot("prop_lily",{w:16,h:16,group:L,note:"Lily pads floating on the lake",draw:function(g){var R=P(g);function pad(x,y,r){for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(dx*dx+dy*dy*1.6<=r*r&&!(dx>0&&Math.abs(dy)<=0&&dx<r))R(x+dx,y+dy,1,1,"#4a9a4a");}R(x-r+1,y,1,1,"#2f6e30");}
    pad(5,6,3);pad(11,11,2);R(5,5,2,1,"#f2a6c8");R(6,4,1,1,"#ffd0e4");}});
  slot("prop_stump",{w:16,h:16,group:L,note:"A tree stump the storm left",draw:function(g){var R=P(g);R(3,8,10,6,"#6a4628");R(3,7,10,2,"#b08458");R(5,8,6,1,"#8a6440");R(7,8,2,1,"#6a4628");R(2,13,12,2,"#4e3620");R(1,14,3,1,"#4e3620");R(12,14,3,1,"#4e3620");R(4,9,1,4,"#4e3620");}});
  slot("prop_debris",{w:24,h:16,group:L,note:"Storm debris: broken planks and shingles",draw:function(g){var R=P(g);R(2,9,16,3,"#86603a");R(2,11,16,1,"#4a2e18");R(6,5,3,10,"#94683e");R(6,5,1,10,"#5a3a1e");R(12,6,10,3,"#7a5432");R(14,12,8,2,"#5a4a40");R(15,12,6,1,"#6a5a50");R(1,13,4,2,"#4a3c34");R(19,9,1,1,"#c8c8d0");}});
  slot("prop_fence_broken",{w:16,h:16,group:L,note:"A stretch of broken fence",draw:function(g){var R=P(g);R(1,4,3,11,"#86603a");R(1,4,1,11,"#5a3a1e");R(12,7,3,8,"#86603a");R(12,7,1,8,"#5a3a1e");R(3,6,9,2,"#94683e");R(3,7,9,1,"#5a3a1e");R(4,11,5,2,"#94683e");R(8,13,6,2,"#7a5432");}});
  slot("prop_sign_trail",{w:16,h:24,group:L,note:"Trail sign pointing to the city",draw:function(g){var R=P(g);R(7,8,2,16,"#6a4628");R(1,2,13,7,"#a8784a");R(14,4,2,3,"#a8784a");R(1,8,13,1,"#5a3a1e");R(3,4,8,1,"#3a2414");R(3,6,6,1,"#3a2414");R(11,5,2,1,"#3a2414");}});
  slot("prop_bush",{w:16,h:16,group:L,note:"A bush",draw:function(g){var R=P(g);for(var y=0;y<16;y++)for(var x=0;x<16;x++){var dx=x-8,dy=y-9.5;if(dx*dx/49+dy*dy/30<1){var h=hash(x,y,21);R(x,y,1,1,h>0.75?"#5aa84a":h<0.2?"#2f6e30":"#3f8a3a");}}R(5,6,1,1,"#e8505b");R(10,8,1,1,"#e8505b");R(3,14,10,2,"rgba(0,0,0,0.25)");}});
  slot("prop_tree_fallen",{w:48,h:20,group:L,note:"A pine the storm knocked over",draw:function(g){var R=P(g);R(4,10,30,5,"#6a4628");R(4,10,30,1,"#8a6440");R(4,14,30,1,"#4e3620");R(0,8,6,9,"#7a5432");R(1,9,2,7,"#4e3620");
    for(var i=0;i<14;i++){var x=30+i,s=7-Math.floor(i/2);R(x,12-s,1,s*2+1,i%2?"#2f6e30":"#3f8a3a");}R(44,11,4,3,"#2f6e30");}});

  /* ================= GAME CENTRAL: the city ================= */
  var C="World: Game Central (city)";
  slot("tile_asphalt",{w:16,h:16,group:C,note:"Road; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#2c2838");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,31);if(h>0.9)R(x,y,1,1,"#3a3548");else if(h<0.06)R(x,y,1,1,"#221e2c");}}});
  slot("tile_road_line",{w:16,h:16,group:C,note:"Road with the dashed centre line, running left-right",draw:function(g){var R=P(g);R(0,0,16,16,"#2c2838");for(var y=0;y<16;y++)for(var x=0;x<16;x++){if(hash(x,y,32)>0.9)R(x,y,1,1,"#3a3548");}R(2,7,8,2,"#F5C518");}});
  slot("tile_road_line_v",{w:16,h:16,group:C,note:"Road with the dashed centre line, running up-down",draw:function(g){var R=P(g);R(0,0,16,16,"#2c2838");for(var y=0;y<16;y++)for(var x=0;x<16;x++){if(hash(x,y,33)>0.9)R(x,y,1,1,"#3a3548");}R(7,2,2,8,"#F5C518");}});
  slot("tile_sidewalk",{w:16,h:16,group:C,note:"Sidewalk slabs; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#6a6478");R(0,0,16,1,"#4e485c");R(0,0,1,16,"#4e485c");R(0,8,16,1,"#58526a");R(8,8,1,8,"#58526a");R(3,3,1,1,"#7a748a");R(11,12,1,1,"#7a748a");}});
  slot("tile_plaza",{w:16,h:16,group:C,note:"Plaza pavers (purple and teal, the venue's colours); tiles seamlessly",draw:function(g){var R=P(g);for(var y=0;y<2;y++)for(var x=0;x<2;x++){var c=(x+y)%2?"#3a2a5a":"#2a3a52";R(x*8,y*8,8,8,c);R(x*8,y*8,8,1,"#4a3a6e");R(x*8,y*8,1,8,"#4a3a6e");R(x*8+7,y*8,1,8,"#1e1630");R(x*8,y*8+7,8,1,"#1e1630");}}});
  slot("tile_track",{w:16,h:16,group:C,note:"Race track tarmac; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#3a3644");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,34);if(h>0.88)R(x,y,1,1,"#46424f");else if(h<0.05)R(x,y,1,1,"#2a2634");}R(3,9,5,1,"#2a2634");}});
  slot("tile_curb",{w:16,h:16,group:C,note:"Red and white curb (track edge)",draw:function(g){var R=P(g);for(var i=0;i<4;i++){R(i*4,0,4,16,i%2?"#f0ecf4":"#e8505b");}R(0,0,16,1,"rgba(0,0,0,0.3)");R(0,15,16,1,"rgba(0,0,0,0.3)");}});
  slot("tile_track_start",{w:16,h:16,group:C,note:"Chequered start / finish line",draw:function(g){var R=P(g);for(var y=0;y<4;y++)for(var x=0;x<4;x++)R(x*4,y*4,4,4,(x+y)%2?"#f0ecf4":"#16121e");}});
  slot("bld_arcade",{w:112,h:80,group:C,note:"The arcade: the big building in Game Central. Door at the bottom middle",draw:function(g,f){var R=P(g);
    R(0,18,112,62,"#241a3a");R(0,18,112,2,"#3a2a5a");for(var x=0;x<112;x+=8)R(x,20,1,60,"#1c142e");R(0,76,112,4,"#16101f");
    R(6,4,100,18,"#16101f");R(8,6,96,14,"#2a1e44");R(6,4,100,1,"#FF3DA8");R(6,21,100,1,"#FF3DA8");R(6,4,1,18,"#FF3DA8");R(105,4,1,18,"#FF3DA8");
    txt(g,"ARCADE",56,10,"#3DF2FF","#0a3a44");
    [[8,30],[28,30],[70,30],[90,30]].forEach(function(p,i){R(p[0],p[1],14,18,"#0e0a18");R(p[0]+1,p[1]+1,12,16,["#3DF2FF","#FF3DA8","#B6FF3D","#FFE83D"][i]);R(p[0]+2,p[1]+2,10,14,"#1a1430");R(p[0]+4,p[1]+6,6,8,["#3DF2FF","#FF3DA8","#B6FF3D","#FFE83D"][i]);R(p[0]+5,p[1]+4,4,2,"#e8e4ff");});
    R(44,40,24,40,"#0e0a18");R(46,42,20,36,"#3a2a5a");R(55,42,2,36,"#16101f");R(48,44,6,30,"#5a8ab0");R(58,44,6,30,"#5a8ab0");R(49,45,2,10,"#a8d0ec");R(59,45,2,10,"#a8d0ec");
    R(40,34,32,4,"#FFE83D");txt(g,"OPEN",56,35,"#1a1430");R(40,38,32,1,"#b8a020");
    for(var b=0;b<14;b++)R(4+b*8,62,4,2,b%2?"#FF3DA8":"#3DF2FF");R(36,78,40,2,"#FF3DA8");}});
  slot("prop_gc_arch",{w:112,h:48,group:C,note:"The GAME CENTRAL neon arch over the plaza entrance (walk under the middle)",draw:function(g){var R=P(g);R(4,10,8,38,"#2a1e44");R(100,10,8,38,"#2a1e44");R(4,10,1,38,"#3DF2FF");R(107,10,1,38,"#3DF2FF");R(5,46,6,2,"#16101f");R(101,46,6,2,"#16101f");
    R(0,0,112,16,"#16101f");R(2,2,108,12,"#2a1e44");R(0,0,112,1,"#3DF2FF");R(0,15,112,1,"#3DF2FF");txt(g,"GAME CENTRAL",56,5,"#FF3DA8","#4a0a2a");
    for(var i=0;i<6;i++){R(14+i*16,16,2,4,"#3a2a5a");R(13+i*16,20,4,2,i%2?"#FFE83D":"#B6FF3D");}}});
  slot("bld_event_center",{w:96,h:64,group:C,note:"The event center (live shows), across the avenue",draw:function(g){var R=P(g);R(0,14,96,50,"#1e2a40");R(0,14,96,2,"#2e3e5a");for(var x=0;x<96;x+=12)R(x,16,1,48,"#162034");R(0,60,96,4,"#121a2a");
    R(10,2,76,16,"#16101f");R(12,4,72,12,"#2a1e44");R(10,2,76,1,"#FFE83D");R(10,17,76,1,"#FFE83D");txt(g,"LIVE",48,7,"#FFE83D","#4a3a00");
    R(34,30,28,34,"#0e0a18");R(36,32,24,32,"#5a2a5a");R(47,32,2,32,"#16101f");for(var s=0;s<5;s++)R(6+s*4,24,2,2,"#FFE83D");for(var s2=0;s2<5;s2++)R(70+s2*4,24,2,2,"#FFE83D");
    R(6,34,20,14,"#0e0a18");R(7,35,18,12,"#3DF2FF");R(8,36,16,10,"#1a1430");txt(g,"♪",16,37,"#3DF2FF");R(70,34,20,14,"#0e0a18");R(71,35,18,12,"#FF3DA8");R(72,36,16,10,"#1a1430");}});
  slot("prop_lamp",{w:8,h:32,group:C,note:"Street lamp, base at the bottom middle",draw:function(g){var R=P(g);R(3,6,2,25,"#3a3548");R(2,30,4,2,"#2a2634");R(1,2,6,5,"#2a2634");R(2,3,4,3,"#FFE83D");R(3,4,2,1,"#fff8c8");}});
  slot("prop_tree_round",{w:24,h:32,group:C,note:"A park tree, trunk at the bottom middle",draw:function(g){var R=P(g);R(10,20,4,12,"#5a3a1e");R(13,20,1,12,"#3a2414");for(var y=0;y<24;y++)for(var x=0;x<24;x++){var dx=x-12,dy=y-11;if(dx*dx+dy*dy*1.2<110){var h=hash(x,y,41);R(x,y,1,1,dy<-4&&h>0.5?"#5aa84a":h<0.2?"#2a5a3a":"#3a7a4a");}}R(7,30,10,2,"rgba(0,0,0,0.25)");}});
  slot("prop_bench",{w:24,h:14,group:C,note:"A park bench",draw:function(g){var R=P(g);R(1,3,22,3,"#7a5432");R(1,3,22,1,"#9a6e3e");R(1,8,22,3,"#86603a");R(2,11,2,3,"#2a2634");R(20,11,2,3,"#2a2634");R(1,6,1,3,"#2a2634");R(22,6,1,3,"#2a2634");}});
  slot("prop_fountain",{w:32,h:32,frames:2,fps:4,group:C,note:"Plaza fountain; 2 frames",draw:function(g,f){var R=P(g);for(var y=10;y<30;y++)for(var x=0;x<32;x++){var dx=x-16,dy=(y-21)*1.5;var d=dx*dx+dy*dy;if(d<230)R(x,y,1,1,d>170?"#6a6478":"#3a82b4");}R(14,6,4,16,"#6a6478");R(13,6,6,2,"#8a849a");
    for(var k=0;k<5;k++){var yy=(k*3+f*2)%10;R(12-k%3+(f?1:0),6+yy,1,2,"#a8dcec");R(19+k%3-(f?1:0),6+yy,1,2,"#a8dcec");}R(15,2+f,2,4,"#cfeefa");}});
  slot("prop_tires",{w:16,h:16,group:C,note:"Stacked tyres (track barrier)",draw:function(g){var R=P(g);for(var i=0;i<3;i++){var y=11-i*4;R(2,y,12,4,"#1a1820");R(2,y,12,1,"#3a3644");R(5,y+1,6,2,i===1?"#e8505b":"#2a2634");}}});
  slot("prop_grandstand",{w:80,h:36,group:C,note:"Grandstand by the track",draw:function(g){var R=P(g);for(var r=0;r<5;r++){var y=6+r*6;R(0,y,80,6,r%2?"#4a4458":"#3a3548");R(0,y+5,80,1,"#2a2634");for(var s=2;s<80;s+=5){if(hash(s,r,51)>0.45)R(s,y+1,3,4,["#E8505B","#3DF2FF","#F5C518","#B6FF3D","#FF3DA8"][Math.floor(hash(s,r,52)*5)]);}}
    R(0,0,80,6,"#16101f");R(0,0,80,1,"#E8505B");txt(g,"RACE ZONE",40,0,"#F5C518");R(0,34,80,2,"#1a1820");}});
  slot("prop_gantry",{w:64,h:40,group:C,note:"The start gantry over the track",draw:function(g){var R=P(g);R(2,8,5,32,"#3a3548");R(57,8,5,32,"#3a3548");R(0,0,64,12,"#16101f");R(1,1,62,10,"#2a2634");R(0,0,64,1,"#F5C518");txt(g,"START",32,3,"#f0ecf4");
    for(var i=0;i<5;i++){R(8+i*11,13,6,6,"#16101f");R(9+i*11,14,4,4,i<3?"#E8505B":"#3a1a1a");}}});
  slot("prop_kart",{w:16,h:12,tint:true,group:C,note:"A go-kart parked on the track (magenta = player colour)",draw:function(g){var R=P(g);R(1,1,4,3,"#1a1820");R(11,1,4,3,"#1a1820");R(1,8,4,3,"#1a1820");R(11,8,4,3,"#1a1820");R(3,3,10,6,"#ff00ff");R(3,3,10,1,"#ff66ff");R(6,4,4,4,"#2a2634");R(7,5,2,2,"#c8c0d0");R(13,5,2,2,"#aa00aa");}});

  /* ================= THE ARCADE (inside) ================= */
  var A="World: the arcade";
  slot("tile_arcade_floor",{w:16,h:16,group:A,note:"Arcade carpet with neon shapes; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#1a1230");R(3,3,1,1,"#2a7a88");R(2,4,3,1,"#2a7a88");R(3,5,1,1,"#2a7a88");R(11,11,2,1,"#7a2a5a");R(12,10,1,3,"#7a2a5a");R(13,4,1,1,"#5a7a2a");R(6,13,1,1,"#7a6a2a");
    for(var y=0;y<16;y++)for(var x=0;x<16;x++)if(hash(x,y,61)>0.93)R(x,y,1,1,"#241a40");}});
  slot("tile_arcade_wall",{w:16,h:16,group:A,note:"Arcade back wall with a neon strip",draw:function(g){var R=P(g);R(0,0,16,16,"#241a3a");R(0,0,16,2,"#16101f");R(0,10,16,1,"#FF3DA8");R(0,11,16,1,"#7a1a4e");R(0,14,16,2,"#16101f");R(4,4,1,4,"#1c142e");R(12,4,1,4,"#1c142e");}});
  slot("prop_arcade_cab",{w:16,h:32,frames:2,fps:3,tint:true,group:A,note:"An arcade cabinet; magenta = the game's marquee colour; 2 frames (screen flicker)",draw:function(g,f){var R=P(g);
    R(1,4,14,28,"#2a2238");R(1,4,1,28,"#3a3048");R(14,4,1,28,"#1a1626");R(0,0,16,6,"#ff00ff");R(1,1,14,4,"#ff66ff");R(2,2,12,2,"#aa00aa");R(3,7,10,9,OUT);R(4,8,8,7,f?"#2a4a6a":"#3a5a7a");R(5,9,3,2,"#ff66ff");R(8,12,3,2,"#e8e4ff");
    R(2,17,12,4,"#3a3048");R(4,18,1,2,"#16101f");R(4,17,1,1,"#e8505b");R(8,19,2,1,"#3DF2FF");R(11,19,2,1,"#F5C518");R(2,22,12,10,"#ff00ff");R(3,23,10,8,"#aa00aa");R(6,26,4,2,"#16101f");R(1,31,14,1,"#0e0a18");}});
  slot("prop_vr_pod",{w:24,h:32,frames:2,fps:2,tint:true,group:A,note:"A VR pod for Beat Battle; magenta glows in the pod's colour; 2 frames",draw:function(g,f){var R=P(g);
    for(var y=2;y<30;y++){var w=Math.round(10-Math.abs(y-14)*0.28);R(12-w,y,w*2,1,y<6?"#3a3048":"#2a2238");}R(5,6,14,20,"#16101f");R(6,7,12,18,f?"#aa00aa":"#ff00ff");R(7,8,10,16,"#1a1230");
    R(9,10,6,3,"#e8e4ff");R(8,11,8,1,"#ff66ff");R(10,15,4,7,"#3a3048");R(4,28,16,3,"#3a3048");R(4,28,16,1,"#ff66ff");R(2,30,20,2,"#16101f");}});
  slot("prop_kq_table",{w:40,h:28,group:A,note:"The Key Quest board-game table",draw:function(g){var R=P(g);R(2,6,36,16,"#5a3a1e");R(2,6,36,1,"#7a5432");R(4,8,32,12,"#2a5a3a");for(var i=0;i<7;i++){R(6+i*4,10,3,3,["#FFE83D","#3DF2FF","#FF3DA8","#B6FF3D"][i%4]);R(6+i*4,15,3,3,["#B98CFF","#FF8A3D","#3DF2FF","#FFE83D"][i%4]);}
    R(18,12,4,4,"#F5C518");R(19,11,2,1,"#F5C518");R(4,22,3,6,"#3a2414");R(33,22,3,6,"#3a2414");}});
  slot("prop_prize_counter",{w:64,h:28,group:A,note:"The prize counter",draw:function(g){var R=P(g);R(0,0,64,10,"#241a3a");for(var i=0;i<8;i++){R(3+i*8,2,5,6,["#E8505B","#3DF2FF","#F5C518","#B6FF3D","#FF3DA8","#B98CFF","#FF8A3D","#4CC38A"][i]);R(4+i*8,3,1,1,"#ffffff");}
    R(0,10,64,18,"#3a2a5a");R(0,10,64,2,"#FF3DA8");R(2,14,60,10,"#2a1e44");txt(g,"PRIZES",32,15,"#FFE83D");R(0,26,64,2,"#16101f");}});
  slot("prop_neon_vr",{w:80,h:16,group:A,note:"Neon sign over the VR pods",draw:function(g){var R=P(g);R(0,0,80,16,"#16101f");R(0,0,80,1,"#3DF2FF");R(0,15,80,1,"#3DF2FF");txt(g,"BEAT BATTLE VR",40,4,"#3DF2FF","#0a3a44");}});
  slot("prop_door",{w:16,h:24,group:A,note:"A door (exits)",draw:function(g){var R=P(g);R(0,0,16,24,"#16101f");R(1,1,14,23,"#3a2a5a");R(2,2,12,10,"#5a8ab0");R(3,3,4,4,"#a8d0ec");R(11,14,2,2,"#F5C518");R(0,0,16,1,"#FF3DA8");}});
})();
