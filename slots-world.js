/* Story-mode starter slots: placeholder art drawn in code for the arcade-to-cabin opening.
   Each one is replaced by dropping Assets/slots/<id>.png in (see assets.js and assets.html). */
(function(){if(typeof UKA==="undefined")return;
  function P(g){return function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w||1,h||1);};}
  function hash(x,y,s){var n=Math.sin(x*127.1+y*311.7+(s||0)*74.7)*43758.5453;return n-Math.floor(n);}
  /* a picture from rows of characters and a palette; "." is see-through */
  function map(g,rows,pal,ox,oy){for(var y=0;y<rows.length;y++)for(var x=0;x<rows[y].length;x++){var c=pal[rows[y][x]];if(c){g.fillStyle=c;g.fillRect((ox||0)+x,(oy||0)+y,1,1);}}}
  var OUT="#120d1e";
  function slot(id,o){UKA.slot(id,o);}

  /* ---------- ground tiles, 16 x 16, must tile seamlessly ---------- */
  var T="Story: ground tiles";
  slot("tile_grass",{w:16,h:16,group:T,note:"Tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#3f8a3a");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,1);if(h>0.86)R(x,y,1,1,"#5aa84a");else if(h<0.08)R(x,y,1,1,"#2f6e30");}
    [[3,4],[11,9],[6,13]].forEach(function(p){R(p[0],p[1],1,2,"#6cc055");R(p[0]+1,p[1]+1,1,1,"#6cc055");});}});
  slot("tile_dirt",{w:16,h:16,group:T,note:"Path; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#8a6a44");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,2);if(h>0.88)R(x,y,1,1,"#a8865a");else if(h<0.1)R(x,y,1,1,"#6e5236");}R(4,6,2,1,"#b8b0a0");R(12,12,1,1,"#b8b0a0");}});
  slot("tile_sand",{w:16,h:16,group:T,note:"Shore; tiles seamlessly",draw:function(g){var R=P(g);R(0,0,16,16,"#e0c98a");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,3);if(h>0.9)R(x,y,1,1,"#f2e0a8");else if(h<0.07)R(x,y,1,1,"#c4a868");}}});
  slot("tile_water",{w:16,h:16,frames:4,fps:3,group:T,note:"Lake; 4 frames, loops; tiles seamlessly",draw:function(g,f){var R=P(g);R(0,0,16,16,"#2a6a9a");for(var y=0;y<16;y++)for(var x=0;x<16;x++){var h=hash(x,y,4);if(h>0.93)R(x,y,1,1,"#3a82b4");}
    for(var k=0;k<3;k++){var yy=(k*5+f*2)%16,xx=(k*7+f)%16;R(xx,yy,4,1,"#7ab8e0");R((xx+4)%16,yy,1,1,"#4a96c8");}}});
  slot("tile_dock",{w:16,h:16,group:T,note:"Dock planks running left-right",draw:function(g){var R=P(g);for(var r=0;r<4;r++){R(0,r*4,16,4,r%2?"#9a6e3e":"#a8784a");R(0,r*4+3,16,1,"#5a3a1e");R((r*5+3)%16,r*4,1,3,"#5a3a1e");R((r*5+9)%16,r*4+1,1,1,"#2a1a10");}}});
  slot("tile_floor",{w:16,h:16,group:T,note:"Cabin floorboards, repaired",draw:function(g){var R=P(g);for(var c=0;c<4;c++){R(c*4,0,4,16,c%2?"#b08458":"#a07448");R(c*4+3,0,1,16,"#6a4628");R(c*4,(c*7+4)%16,3,1,"#6a4628");}}});
  slot("tile_floor_broken",{w:16,h:16,group:T,note:"Cabin floorboards before repair: gaps, rot",draw:function(g){var R=P(g);for(var c=0;c<4;c++){R(c*4,0,4,16,c%2?"#7a6448":"#6e5a40");R(c*4+3,0,1,16,"#3a2a1a");}R(5,4,6,5,"#1a120c");R(6,5,4,3,"#0e0a08");R(1,12,3,3,"#1a120c");R(9,13,1,1,"#4a8a3a");R(10,12,1,2,"#4a8a3a");}});

  /* ---------- nature and camp props ---------- */
  var N="Story: props";
  slot("prop_pine",{w:16,h:32,group:N,note:"Base of the trunk at the bottom middle",draw:function(g){var R=P(g);R(7,26,3,6,"#5a3a1e");R(7,26,1,6,"#3a2412");
    for(var t=0;t<4;t++){var y0=2+t*6,hw=2+t*2;for(var y=0;y<8;y++){var w=Math.round(hw*(y+1)/8)+1;R(8-w,y0+y,w*2,1,"#1f5a34");R(8-w,y0+y,1,1,OUT);R(8+w-1,y0+y,1,1,OUT);if(y%3===1)R(9,y0+y,w-2,1,"#2f7a46");}}R(7,1,2,1,OUT);}});
  slot("prop_rock",{w:16,h:16,group:N,draw:function(g){map(g,["................","................","................","................","................","......OOOO......",".....OlllgO.....","....OlllgggO....","...OllggggggO...","...OlgggggggdO..","..OggggggggdddO.","..OgggggggddddO.","..OggggddddddO..","...OOdddddddOO..",".....OOOOOOO....","................"],{O:OUT,l:"#b8b4c0",g:"#8a8698",d:"#5e5a6c"});}});
  slot("prop_log",{w:16,h:8,group:N,note:"A cut log you carry",draw:function(g){var R=P(g);R(1,1,13,6,"#7a4e2a");R(1,1,13,1,"#9a6a3a");R(1,6,13,1,"#4a2e16");R(12,1,3,6,"#c9a46a");R(13,3,1,2,"#9a7a4a");R(0,1,1,6,OUT);R(15,1,1,6,OUT);R(1,0,14,1,OUT);R(1,7,14,1,OUT);}});
  slot("prop_tent",{w:32,h:24,group:N,note:"Where you sleep until the bedroom is fixed",draw:function(g){var R=P(g);for(var y=0;y<20;y++){var hw=Math.round(y*0.8)+1;R(16-hw,3+y,hw*2,1,y%5===0?"#c8682a":"#e07e3a");R(16-hw,3+y,1,1,OUT);R(16+hw-1,3+y,1,1,OUT);}
    for(var y2=8;y2<20;y2++){var w2=Math.round((y2-8)*0.45);R(16-w2,3+y2,w2*2+1,1,"#2a1a12");}R(15,1,2,3,"#6a4628");R(2,23,28,1,"rgba(0,0,0,.3)");}});
  slot("prop_campfire",{w:16,h:16,frames:3,fps:8,group:N,note:"3 frames, loops",draw:function(g,f){var R=P(g);R(2,12,12,2,"#5a3a1e");R(3,11,10,1,"#7a4e2a");R(4,13,8,2,"#3a2412");[[3,14],[11,14],[7,15]].forEach(function(p){R(p[0],p[1],2,1,"#8a8698");});
    var fl=[[6,2,4],[5,4,6],[4,6,8],[4,8,8],[5,10,6]],sh=[0,1,-1][f];fl.forEach(function(r,i){R(r[0]+(i<2?sh:0),r[1]+1,r[2],2,i<2?"#ffd86a":"#ff8a3a");});R(6+sh,4,4,5,"#fff3b0");R(7,8,2,3,"#ffd86a");}});
  /* the train out of the city: drawn in two layers so the two of you sit INSIDE it, heads in the windows.
     prop_train_in goes behind the riders (the dark carriage inside), prop_train in front of them (the body with see-through windows).
     Locomotive on the right, moving right. 200 x 48, wheels on the bottom row; 2 frames for the wheels and the smoke */
  function trainShape(R,f,front){var bodyC="#2D4E9B",bodyD="#1f3a78",bodyL="#5a7ad8",trim="#F5C518";
    if(!front){R(6,10,118,14,"#1a1424");for(var sx=10;sx<120;sx+=14){R(sx,17,10,7,"#5a2a3a");R(sx,16,10,1,"#7a3a4a");}return;}   /* inside: dark carriage, seat backs */
    /* passenger car x 2..126: roof, body, window holes left empty */
    R(4,4,120,4,"#3a3458");R(2,7,124,2,"#26222F");
    for(var y=9;y<40;y++){if(y>=11&&y<23){R(2,y,4,1,bodyC);for(var wx=6;wx<124;wx+=20){R(wx+16,y,4,1,bodyC);}R(122,y,4,1,bodyC);}else R(2,y,124,1,y<24?bodyC:y<26?trim:y<38?bodyD:"#14102a");}
    for(var w2=6;w2<124;w2+=20){R(w2,10,16,1,bodyL);R(w2-1,11,1,12,"#14102a");R(w2+16,11,1,12,"#14102a");R(w2,23,16,1,"#14102a");}   /* window frames */
    R(2,9,1,30,OUT);R(125,9,1,30,OUT);
    /* coupling */R(126,32,8,2,"#3a3458");
    /* locomotive x 134..198: cab, long boiler, chimney, cowcatcher */
    R(134,8,26,32,"#7a1f2a");R(134,8,26,2,"#a83a4a");R(138,12,14,10,"#1a1424");R(139,13,12,8,"rgba(255,226,140,.35)");R(132,6,30,3,"#26222F");
    R(160,18,32,22,"#26222F");R(160,18,32,2,"#4a4458");for(var b=164;b<192;b+=7)R(b,18,2,22,"#3a3458");R(186,10,6,8,"#26222F");R(185,9,8,2,"#4a4458");R(178,14,5,4,trim);
    R(192,26,4,4,"#ffe28a");R(196,27,2,2,"#fff6c8");for(var c=0;c<6;c++)R(192+c,36+Math.floor(c/2),2,4-Math.floor(c/2),"#8a8698");
    R(134,24,58,2,trim);R(134,38,64,2,"#14102a");
    /* smoke from the chimney */var sm=f?[[188,4,4],[194,1,5],[201,0,4]]:[[187,5,4],[192,2,5],[198,0,5]];sm.forEach(function(q){R(q[0],q[1],q[2],3,"rgba(220,220,235,.75)");});
    /* wheels, turning */[14,34,94,114,142,158,174,190].forEach(function(x){R(x-4,39,9,8,"#14102a");R(x-3,40,7,6,"#4a4458");R(x-1,42,3,2,"#c9ced8");R(x+(f?2:-3),42,2,2,"#8a8698");});
    R(146,43,44,2,"#8a8698");}
  slot("prop_train_in",{w:200,h:48,group:N,note:"The train, inside layer: the dark carriage behind the riders' heads (pairs with prop_train)",draw:function(g){trainShape(P(g),0,false);}});
  slot("prop_train",{w:200,h:48,frames:2,fps:6,group:N,note:"The train out of the city, side view, engine on the right; the windows are see-through so the riders show inside. 2 frames: wheels and smoke",draw:function(g,f){trainShape(P(g),f||0,true);}});
  slot("prop_boat",{w:40,h:20,group:N,note:"Grandpa's boat, side view, bow to the right",draw:function(g){var R=P(g);for(var x=2;x<38;x++){var d=x<32?0:Math.round((x-32)*0.9);R(x,9+d,1,7-d,"#a8784a");R(x,9+d,1,1,"#e8d2a0");R(x,15,1,1,"#5a3a1e");}
    R(2,9,1,7,OUT);R(4,11,30,1,"#7a4e2a");R(14,4,2,6,"#5a3a1e");R(16,5,6,1,"#8a8698");R(30,7,4,2,"#2a2440");R(31,6,2,1,"#c9ced8");R(0,16,40,2,"rgba(42,106,154,.55)");}});

  /* ---------- tools and story items ---------- */
  var I="Story: items";
  slot("item_plans",{w:16,h:12,group:I,note:"Grandpa's building plans, rolled",draw:function(g){var R=P(g);R(1,3,14,6,"#e8dcb8");R(1,3,14,1,"#f5ecd0");R(1,8,14,1,"#c4b48a");R(0,2,2,8,"#d8c89a");R(14,2,2,8,"#d8c89a");R(6,4,4,4,"#3a5aa8");R(7,5,2,2,"#e8dcb8");R(4,5,1,2,"#8a3a2a");R(11,5,1,2,"#8a3a2a");}});
  slot("item_toolbox",{w:16,h:12,group:I,note:"Grandpa's old toolbox",draw:function(g){var R=P(g);R(5,0,6,1,OUT);R(5,1,1,3,OUT);R(10,1,1,3,OUT);R(1,3,14,8,"#a83a2a");R(1,3,14,1,"#d85a3a");R(1,7,14,1,"#6a2a1a");R(7,6,2,3,"#c9ced8");R(0,3,1,8,OUT);R(15,3,1,8,OUT);R(1,11,14,1,OUT);R(3,9,1,1,"#5a1a12");R(12,4,2,1,"#7a6a5a");}});
  slot("item_axe",{w:12,h:16,group:I,note:"Handle points down",draw:function(g){var R=P(g);R(5,3,2,13,"#9a6a3a");R(5,3,1,13,"#c9a46a");R(2,1,8,5,"#8a8fa0");R(1,2,1,3,"#c9ced8");R(2,1,8,1,"#c9ced8");R(7,2,3,3,"#5e6274");}});
  slot("item_rod",{w:16,h:16,group:I,note:"Fishing rod, diagonal",draw:function(g){var R=P(g);for(var i=0;i<13;i++)R(1+i,14-i,1,1,i<4?"#2a2440":"#c9a46a");R(3,11,2,2,"#8a8fa0");R(14,1,1,6,"#e8eef8");R(13,7,3,2,"#E8505B");}});
  slot("item_fish",{w:16,h:8,group:I,note:"A lake fish, head to the right",draw:function(g){map(g,["....OOOOOO......","O..OssssssOO....","OO.OsbsbsssssOO.","OsOsssssssssswO.","OsOsssssssssssO.","OO.OlllllllllO..","O...OOOOOOOOO...","................"],{O:OUT,s:"#6a9a6a",b:"#4a7a4a",l:"#d8e8c8",w:"#ffffff"});}});

  /* ---------- buildings ---------- */
  var B="Story: buildings";
  function cabin(g,broken){var R=P(g);
    R(4,24,56,32,broken?"#6e5236":"#8a5a32");for(var y=26;y<56;y+=4)R(4,y,56,1,broken?"#4a3622":"#5e3a1e");
    for(var y2=0;y2<22;y2++){var hw=Math.round(y2*1.45)+2;R(32-hw,2+y2,hw*2,1,broken?(y2%3?"#4a4450":"#3a3440"):(y2%3?"#5a3a4a":"#4a2a3a"));}
    R(42,4,6,12,"#7a6a6a");R(41,3,8,2,"#5a4a4a");
    R(26,38,12,18,"#3a2412");R(27,39,10,17,broken?"#2a1a10":"#6a4026");R(35,47,1,2,"#c9a46a");
    [[9,32],[45,32]].forEach(function(w){R(w[0],w[1],10,9,OUT);R(w[0]+1,w[1]+1,8,7,broken?"#1a1a24":"#ffd86a");R(w[0]+4,w[1]+1,1,7,OUT);R(w[0]+1,w[1]+4,8,1,OUT);});
    if(broken){R(18,8,10,6,"#0e0a10");R(20,9,3,3,"#2a2440");R(44,0,4,4,"rgba(0,0,0,0)");R(9,32,10,9,OUT);R(10,33,3,3,"#1a1a24");R(14,36,4,4,"#1a1a24");R(47,33,6,1,"#9a6a3a");R(46,36,8,1,"#9a6a3a");
      R(2,52,8,4,"#4a8a3a");R(54,50,8,6,"#4a8a3a");R(56,48,3,2,"#5aa84a");R(5,50,2,2,"#5aa84a");R(60,30,3,26,"#6e5236");}
    else{R(43,0,2,3,"#d8d8e0");R(46,-1,2,2,"#c8c8d0");R(24,56,16,1,"#5a3a1e");}
    R(0,23,64,1,OUT);}
  slot("bld_cabin_ruined",{w:64,h:56,group:B,note:"Grandpa's cabin on arrival: storm damage, holes, overgrown",draw:function(g){cabin(g,true);}});
  slot("bld_cabin_fixed",{w:64,h:56,group:B,note:"The same cabin, restored; same footprint as the ruined one",draw:function(g){cabin(g,false);}});

  /* ---------- dialogue portraits, 32 x 32 ---------- */
  var F="Story: portraits";
  function face(g,o){var R=P(g);R(0,0,32,32,o.bg);R(6,26,20,6,o.top);R(4,28,24,4,o.top);R(13,22,6,5,o.skin);
    R(9,8,14,16,o.skin);R(8,10,1,10,OUT);R(23,10,1,10,OUT);R(9,24,14,1,OUT);
    R(12,15,2,2,OUT);R(18,15,2,2,OUT);R(12,15,1,1,"#ffffff");R(18,15,1,1,"#ffffff");R(14,20,4,1,o.mouth||"#8a3a3a");R(15,17,2,2,o.shade);
    o.hair(R);}
  slot("portrait_player",{w:32,h:32,tint:1,group:F,note:"Dialogue face; magenta = the player's chosen hair colour",draw:function(g){face(g,{bg:"#1e1830",top:"#3a6ac8",skin:"#e8b48a",shade:"#c8946a",hair:function(R){R(8,5,16,6,"#ff00ff");R(8,5,2,10,"#ff00ff");R(22,5,2,8,"#ff00ff");R(10,4,12,1,"#cc00cc");R(12,6,6,1,"#ff66ff");}});}});
  slot("portrait_partner",{w:32,h:32,tint:1,group:F,note:"Dialogue face for your partner; magenta = their hair colour",draw:function(g){face(g,{bg:"#1e1830",top:"#c84a6a",skin:"#c88a5a",shade:"#a86a3a",mouth:"#a83a4a",hair:function(R){R(7,5,18,6,"#ff00ff");R(6,8,3,18,"#ff00ff");R(23,8,3,18,"#ff00ff");R(9,4,14,1,"#cc00cc");R(14,6,5,1,"#ff66ff");}});}});
  slot("portrait_grandpa",{w:32,h:32,group:F,note:"Grandpa: grey beard, old work cap (seen in photos and flashbacks)",draw:function(g){face(g,{bg:"#2a2018",top:"#6a5a3a",skin:"#d8a07a",shade:"#b8805a",mouth:"#d8d8e0",hair:function(R){R(7,4,18,5,"#3a5a3a");R(5,8,22,2,"#2a4a2a");R(9,18,14,6,"#d8d8e0");R(8,20,16,4,"#c0c0cc");R(13,19,6,1,"#a8a8b4");R(11,13,4,1,"#e8e8f0");R(17,13,4,1,"#e8e8f0");}});}});

  /* ---------- cutscene backdrops, 160 x 90 ---------- */
  var C="Story: cutscene backdrops";
  slot("bg_lake_dusk",{w:160,h:90,group:C,note:"Opening boat ride: sunset over the lake, mountains behind",draw:function(g){var R=P(g),sky=["#2a1a4a","#4a2a6a","#7a3a7a","#b8506a","#e8785a","#f5a85a"];
    for(var i=0;i<6;i++)R(0,i*8,160,8,sky[i]);R(110,30,18,18,"#ffd86a");R(112,28,14,22,"#ffd86a");R(108,32,22,14,"#ffd86a");
    for(var x=0;x<160;x++){var h=Math.round(18+Math.sin(x*0.06)*7+Math.sin(x*0.17)*3);R(x,52-h,1,h,"#3a2a5a");var h2=Math.round(9+Math.sin(x*0.09+2)*4);R(x,52-h2,1,h2,"#2a1e40");}
    R(0,52,160,38,"#2a3a6a");for(var y=52;y<90;y+=3)for(var k=0;k<6;k++){var xx=Math.floor(hash(k,y,9)*150);R(xx,y,6+k,1,y<70?"#e8785a":"#4a5a8a");}R(112,54,14,1,"#ffd86a");R(114,58,10,1,"#ffd86a");R(116,62,6,1,"#ffd86a");}});
  slot("bg_countryside",{w:160,h:90,group:C,note:"Opening train ride: morning, the city skyline falling behind on the left, fields and hills, the railway along the bottom",draw:function(g){var R=P(g),sky=["#3a5a9a","#5a7ab8","#7a9ac8","#a8b8d8","#d8c8c8","#f0d0a8"];
    for(var i=0;i<6;i++)R(0,i*7,160,i===5?17:7,sky[i]);R(130,22,10,10,"#fff0b8");R(129,23,12,8,"#fff0b8");
    for(var b=0;b<9;b++){var bx=2+b*7,bh=10+Math.floor(hash(b,1,3)*16);R(bx,46-bh,6,bh,"#5a5a7a");for(var wy=46-bh+2;wy<44;wy+=3)if(hash(b,wy,5)>0.4)R(bx+1+Math.floor(hash(wy,b,2)*3),wy,1,1,"#c8c8e0");}   /* the city behind */
    for(var x=0;x<160;x++){var h=Math.round(10+Math.sin(x*0.05+1)*5+Math.sin(x*0.13)*2);R(x,52-h,1,h,x<64?"#5a7a6a":"#4a7a5a");}
    R(0,50,160,22,"#5a9a4a");for(var f=0;f<40;f++){var fx=Math.floor(hash(f,2,7)*156),fy=52+Math.floor(hash(f,3,7)*18);R(fx,fy,3,1,"#6aaa5a");}
    for(var t=0;t<8;t++){var tx=70+t*12+Math.floor(hash(t,4,1)*6);R(tx+2,44,2,6,"#5a3a1e");R(tx,38,6,7,"#2f6a3a");R(tx+1,37,4,1,"#3f7a4a");}
    for(var p=4;p<160;p+=22){R(p,52,1,14,"#5a3a1e");R(p-2,53,5,1,"#5a3a1e");}R(0,54,160,1,"rgba(40,30,20,.5)");   /* telegraph poles and wire */
    R(0,72,160,18,"#6a5a48");for(var s2=0;s2<160;s2+=5)R(s2,76,3,3,"#4a3a2a");R(0,75,160,1,"#c9ced8");R(0,79,160,1,"#c9ced8");R(0,82,160,8,"#5a4a38");}});
  slot("bg_arcade",{w:160,h:90,group:C,note:"Opening scene: the arcade/event center, the music show cabinet",draw:function(g){var R=P(g);R(0,0,160,90,"#120e1e");R(0,62,160,28,"#1e1830");for(var x=0;x<160;x+=10)for(var y=64;y<90;y+=10)R(x+((y/10)%2)*5,y,5,5,"#2a2244");
    var cols=["#3DF2FF","#FF3DA8","#B6FF3D","#FFE83D"];for(var i=0;i<4;i++){var x0=12+i*38;R(x0,22,26,42,"#2a2440");R(x0+3,26,20,14,cols[i]);R(x0+4,27,18,12,"#0b0814");for(var k=0;k<5;k++)R(x0+5+k*3,34-((k*3+i)%5),2,4,cols[i]);R(x0,20,26,3,cols[i]);R(x0+5,46,16,3,"#3a3458");R(x0+7,45,3,2,"#E8505B");R(x0+15,45,3,2,"#4CC38A");}
    R(40,4,80,10,"#2a2440");R(42,6,76,6,"#FF3DA8");R(44,7,72,4,"#ff8ad0");}});

  /* ---------- the new opening: the subway, the platform, the event center ---------- */
  /* a 3 x 5 pixel font for signs drawn in the placeholder art */
  var F3={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",K:"101110100110101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111"," ":"000000000000000"};
  function txt3(R,s,x,y,c){for(var i=0;i<s.length;i++){var m=F3[s[i]]||F3[" "];for(var k=0;k<15;k++)if(m[k]==="1")R(x+i*4+k%3,y+Math.floor(k/3),1,1,c);}}
  slot("bg_subway",{w:160,h:90,frames:4,fps:10,group:C,note:"Opening: inside the subway car at night, a long bench along the back wall, the tunnel lights streaking past the windows (4 frames, loops)",draw:function(g,f){var R=P(g);
    R(0,0,160,90,"#1c2434");R(0,0,160,6,"#2a3448");for(var lx=10;lx<160;lx+=36){R(lx,2,20,2,"#e8f0ff");R(lx-1,4,22,1,"#8a9ab8");}   /* ceiling and its lights */
    R(0,10,160,24,"#0b0e16");for(var wx=4;wx<160;wx+=40){R(wx,12,32,20,"#06070c");for(var k=0;k<3;k++){var sx=(wx+((f*11+k*13)%32));R(Math.min(wx+30,sx),14+k*6,Math.min(6,wx+32-sx),1,k===1?"#ffd86a":"#5a6a8a");}R(wx-1,11,34,1,"#3a4458");R(wx-1,32,34,1,"#3a4458");R(wx-1,11,1,22,"#3a4458");R(wx+32,11,1,22,"#3a4458");}
    R(0,34,160,2,"#3a4458");R(0,36,160,8,"#26303f");for(var ax=6;ax<84;ax+=28)R(ax,38,16,4,"#e85a8a");   /* ad strip */
    R(0,44,160,6,"#3a5aa8");R(0,44,160,1,"#5a7ad8");R(0,50,160,8,"#2a4688");R(0,57,160,1,"#14203c");   /* the bench */
    R(0,58,160,32,"#3a3e4a");for(var fy=60;fy<90;fy+=6)R(0,fy,160,1,"#34383f");R(0,58,160,1,"#5a5e6a");
    [30,130].forEach(function(px){R(px,6,2,52,"#c9ced8");R(px,6,1,52,"#ffffff");});R(0,7,160,1,"#8a9ab8");   /* poles and the grab rail */
    var map=["CRESCENDO","NEXT EVENT CENTER"];txt3(R,map[1],92,39,"#fff3b0");}});
  slot("prop_subway_seat",{w:60,h:12,group:N,note:"The front edge of the subway bench, drawn over the riders' legs so they look seated",draw:function(g){var R=P(g);R(0,0,60,9,"#2a4688");R(0,0,60,1,"#5a7ad8");R(0,9,60,3,"#14203c");for(var x=4;x<60;x+=12)R(x,10,2,2,"#0b0e16");}});
  slot("fx_notes",{w:24,h:16,frames:3,fps:4,group:N,note:"Music notes floating up from shared earbuds (3 frames, loops)",draw:function(g,f){var R=P(g);[[3,10,"#3DF2FF"],[11,6,"#FF3DA8"],[18,11,"#FFE83D"]].forEach(function(n,i){var y=n[1]-((f+i)%3)*2;R(n[0],y,2,2,n[2]);R(n[0]+2,y-4,1,5,n[2]);R(n[0]+3,y-4,2,1,n[2]);});}});
  slot("prop_earbuds",{w:24,h:14,group:N,note:"One pair of earbuds shared between two heads: a white cable from each ear down to the phone",draw:function(g){var R=P(g);for(var i=0;i<10;i++){R(1+i,1+i,1,1,"#f4f4f4");R(22-i,1+i,1,1,"#f4f4f4");}R(0,0,2,2,"#ffffff");R(22,0,2,2,"#ffffff");R(11,10,2,3,"#f4f4f4");R(9,12,6,2,"#2a2440");R(10,12,4,1,"#3DF2FF");}});
  slot("bg_subway_platform",{w:160,h:90,group:C,note:"The subway platform: the train on the left, tiles, the yellow edge line, stairs going up on the right under an EVENT CENTER exit sign",draw:function(g){var R=P(g);
    R(0,0,160,90,"#1a1828");for(var ty=0;ty<44;ty+=6)for(var tx=0;tx<160;tx+=8)R(tx+(ty/6%2)*4,ty,7,5,"#232134");   /* tiled wall */
    R(0,10,58,40,"#2D4E9B");R(0,10,58,3,"#5a7ad8");for(var w=4;w<54;w+=14)R(w,16,10,12,"#0b0e16");R(20,28,14,22,"#1f3a78");R(26,28,1,22,"#0b0e16");   /* the train, doors open */
    R(0,50,160,40,"#4a4658");for(var y=52;y<90;y+=8)for(var x=0;x<160;x+=16)R(x+(y/8%2)*8,y,15,7,"#545066");R(0,50,160,2,"#F5C518");
    for(var st=0;st<8;st++){R(112+st*4,50-st*6,48-st*4,6,st%2?"#6a6680":"#7a7690");R(112+st*4,50-st*6,48-st*4,1,"#9a96b0");}R(110,2,2,48,"#c9ced8");   /* stairs up, rail */
    R(112,2,46,10,"#1D9E75");R(112,2,46,1,"#4CC38A");txt3(R,"EXIT",116,4,"#ffffff");txt3(R,"EVENT",134,4,"#ffffff");R(152,4,3,5,"#ffffff");R(151,5,5,1,"#ffffff");}});
  slot("bg_event_plaza",{w:160,h:90,group:C,note:"The event center at night from the plaza: Beat Battle VR's purple dome on the left, the ARCADE marquee straight ahead, the RACEWAY with its checkered arch on the right",draw:function(g){var R=P(g);
    for(var i=0;i<6;i++)R(0,i*6,160,6,["#0b0814","#130d24","#1c1232","#261640","#30184a","#3a1a50"][i]);for(var s2=0;s2<30;s2++)R(Math.floor(hash(s2,1,9)*160),Math.floor(hash(s2,2,9)*30),1,1,"#ffffff");
    for(var b=0;b<14;b++){var bh=14+Math.floor(hash(b,3,4)*20);R(b*12,40-bh,11,bh,"#1a1428");for(var wy=42-bh;wy<38;wy+=4)if(hash(b,wy,6)>0.5)R(b*12+3,wy,2,2,"#ffd86a");}   /* skyline */
    R(0,40,160,50,"#2a2440");for(var py=44;py<90;py+=8)for(var px=0;px<160;px+=16)R(px+(py/8%2)*8,py,15,7,"#322a4c");
    /* left: the VR dome */for(var y=0;y<22;y++){var hw=Math.round(Math.sqrt(Math.max(0,22*22-(22-y)*(22-y))));R(26-hw,20+y,hw*2,1,y%4===0?"#8E5CF0":"#6a3ad0");}R(4,42,44,6,"#4a2a9a");R(18,32,16,16,"#0b0814");txt3(R,"BEAT BATTLE",4,50,"#B98CFF");txt3(R,"VR",20,57,"#FF3DA8");
    /* ahead: the arcade */R(56,14,48,34,"#2a2244");R(54,10,52,8,"#FF3DA8");R(56,11,48,6,"#ff8ad0");txt3(R,"ARCADE",68,12,"#2a0a20");for(var c=0;c<4;c++){R(60+c*11,24,8,12,["#3DF2FF","#B6FF3D","#FFE83D","#FF8A3D"][c]);R(61+c*11,25,6,7,"#0b0814");}R(72,38,16,10,"#0b0814");
    /* right: the raceway */R(116,18,40,4,"#ffffff");for(var k=0;k<10;k++)R(116+k*4,18+(k%2)*2,2,2,"#14102a");R(116,22,3,26,"#c9ced8");R(153,22,3,26,"#c9ced8");txt3(R,"RACEWAY",122,25,"#F5C518");R(119,40,34,8,"#3a3a3a");R(119,43,34,1,"#ffffff");
    R(126,34,8,5,"#E8505B");R(127,33,4,2,"#ffd0d0");R(125,38,2,2,"#14102a");R(132,38,2,2,"#14102a");   /* a kart */
    R(78,60,4,30,"#F5C518");R(76,58,8,3,"#fff3b0");}});
  slot("bg_lounge",{w:160,h:90,group:C,note:"The music lounge: a small stage with a spotlight and an amp on the right, warm lamps, tables and a little crowd facing the stage",draw:function(g){var R=P(g);
    R(0,0,160,90,"#1e1220");for(var x=0;x<160;x+=8)R(x,0,4,44,"#24162a");R(0,44,160,2,"#5a3a2a");R(0,46,160,44,"#3a2418");for(var fy=50;fy<90;fy+=6)R(0,fy,160,1,"#2e1c12");   /* wall, wood floor */
    R(96,30,64,18,"#4a2e1e");R(96,30,64,2,"#7a4e2e");R(96,48,64,3,"#2a1a10");   /* the stage */
    for(var y=0;y<30;y++){var hw=Math.round(4+y*0.7);R(128-hw,y,hw*2,1,"rgba(255,230,160,"+(0.05+y*0.004).toFixed(3)+")");}R(124,0,8,3,"#c9ced8");   /* spotlight */
    R(146,20,10,12,"#14102a");R(147,21,8,8,"#2a2440");R(150,24,2,2,"#5a5470");txt3(R,"LIVE",104,6,"#FF3DA8");R(102,4,20,9,"rgba(255,61,168,.18)");
    [[14,20],[40,24],[66,20]].forEach(function(l){R(l[0],l[1],6,4,"#ffd86a");R(l[0]+2,l[1]-8,2,8,"#5a3a2a");R(l[0]-2,l[1]+4,10,1,"rgba(255,216,106,.35)");});
    [[18,60],[54,66],[84,58]].forEach(function(t){R(t[0],t[1],18,4,"#6a4228");R(t[0]+8,t[1]+4,2,8,"#3a2418");R(t[0]+5,t[1]-3,3,3,"#c9ced8");});
    for(var c=0;c<9;c++){var cx=8+c*10,cy=74+(c%2)*6;R(cx,cy,6,10,["#E8505B","#3DB2FF","#4CC38A","#F5C518","#B98CFF"][c%5]);R(cx+1,cy-5,4,5,["#c68e5a","#8e5b32","#e0b48a","#6a4021"][c%4]);}}});   /* the crowd, from behind */
})();
