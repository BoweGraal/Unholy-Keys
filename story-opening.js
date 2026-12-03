/* The story opening (draft): the arcade, the trail, the storm last spring, the boat ride, arriving at the cabin.
   Plain data for the cutscene player (cutscene.js): edit the lines and positions freely. Dialogue is placeholder. */
var UKSTORY=(function(){
  /* the trail out of the city: grass, a dirt path, trees along both sides (40 x 12 tiles) */
  var TRAIL=[];for(var y=0;y<12;y++){var r="";for(var x=0;x<40;x++){var path=y===7||y===8||(y===6&&x%9>2&&x%9<6)||(y===9&&x%11>6);r+=path?"d":"g";}TRAIL.push(r);}
  /* the shore by the cabin: lake on the left, sand, a dock, grass up to the cabin (26 x 12 tiles) */
  var SHORE=[];for(var y2=0;y2<12;y2++){var r2="";for(var x2=0;x2<26;x2++){var c="g";if(x2<6)c="w";else if(x2<8)c="s";if(y2===8&&x2>=2&&x2<8)c="k";if(y2===8&&x2>=8&&x2<19)c="d";r2+=c;}SHORE.push(r2);}
  var KEY={g:"tile_grass",d:"tile_dirt",s:"tile_sand",w:"tile_water",k:"tile_dock"};
  function trees(list,id){return list.map(function(p,i){return{prop:(id||"pine")+i,slot:p[2]||"prop_pine",x:p[0],y:p[1]};});}

  function opening(){return[
    /* ---- 1. the arcade ---- */
    {scene:"bg_arcade"},{fade:"out",ms:1},
    {actor:"you",look:"you",x:138,y:150,dir:2},{actor:"partner",look:"partner",x:182,y:150,dir:2},
    {bars:true},{fade:"in",ms:900},
    {title:"Crescendo City",sub:"the arcade",ms:2000},
    {emote:"partner",icon:"excited",ms:1400},{wait:600},
    {face:"partner",dir:3},
    {say:"partner",text:"New high score. Again."},
    {face:"you",dir:1},
    {say:"you",text:"Six nights in a row. They're going to name the machine after you."},
    {say:"partner",text:"Did you ever open that letter from your mom?"},
    {say:"you",text:"Grandpa's cabin got wrecked in the spring storm. She wants us out there all summer fixing it up."},
    {emote:"partner",icon:"wow",ms:1200},
    {say:"partner",text:"A whole summer at a lake? I'm in. When do we leave?"},
    {say:"you",text:"Trail out of the city, first thing in the morning."},
    {all:[{walk:"you",to:[340,160],speed:42},{walk:"partner",to:[360,152],speed:42},{fade:"out",ms:1800}]},
    {title:"Tutorial goes here",sub:"the music show game teaches the controls",ms:2400},

    /* ---- 2. the trail ---- */
    {scene:{rows:TRAIL,key:KEY,tile:16},cx:160,cy:96}].concat(
      trees([[30,70],[70,60],[118,74],[190,58],[240,72],[300,62],[365,70],[420,60],[470,74],[540,64],[600,70],
             [40,190],[100,182],[160,192],[230,186],[290,190],[350,182],[410,190],[480,186],[560,192],[620,184]]),
      trees([[150,100,"prop_rock"],[330,168,"prop_rock"],[520,104,"prop_rock"]],"rock")).concat([
    {actor:"you",look:"you",x:16,y:124,dir:1},{actor:"partner",look:"partner",x:0,y:136,dir:1},
    {cam:[160,100]},{follow:"you"},{fade:"in",ms:700},
    {title:"The trail",sub:"to Lakeside",ms:1800},
    {all:[{walk:"you",to:[300,124]},{walk:"partner",to:[284,136]}]},
    {say:"partner",text:"How far is this place?"},
    {say:"you",text:"Lakeside, then Grandpa's old boat across the lake. He used to say the cabin was the quietest place on earth."},
    {all:[{walk:"you",to:[650,124]},{walk:"partner",to:[634,136]},{wait:2600}]},
    {fade:"out",ms:900},

    /* ---- 3. last spring: the storm ---- */
    {scene:{rows:SHORE,key:KEY,tile:16},cx:290,cy:100},
    {prop:"cabin",slot:"bld_cabin_fixed",x:300,y:128,s:2},
    {prop:"p0",slot:"prop_pine",x:200,y:100},{prop:"p1",slot:"prop_pine",x:386,y:104},{prop:"p2",slot:"prop_pine",x:392,y:170},
    {cam:[290,96]},{weather:"storm"},{fade:"in",ms:700},
    {title:"Last spring",ms:1600},
    {wait:1200},{shake:900,amt:4},{wait:500},
    {all:[{fade:"out",ms:120,color:"#ffffff"}]},
    {prop:"cabin",slot:"bld_cabin_ruined"},{prop:"p1",hide:true},{prop:"log0",slot:"prop_log",x:376,y:122},{prop:"log1",slot:"prop_log",x:396,y:128},
    {shake:600,amt:6},{fade:"in",ms:500},{wait:1400},{fade:"out",ms:900,color:"#000000"},{weather:null},

    /* ---- 4. the boat ride ---- */
    {scene:"bg_lake_dusk"},
    {prop:"boat",slot:"prop_boat",x:-60,y:162,s:2},
    {actor:"you",look:"you",x:-52,y:142,dir:1,on:"boat"},{actor:"partner",look:"partner",x:-78,y:142,dir:1,on:"boat"},
    {fade:"in",ms:800},
    {move:"boat",to:[120,162],ms:4200,ease:"out"},
    {say:"partner",text:"Okay. This is pretty great."},
    {say:"you",text:"Wait till you see the cabin."},
    {all:[{move:"boat",to:[400,162],ms:4200,ease:"in"},{wait:2400}]},
    {fade:"out",ms:900},

    /* ---- 5. arriving ---- */
    {scene:{rows:SHORE,key:KEY,tile:16},cx:120,cy:110},
    {prop:"cabin",slot:"bld_cabin_ruined",x:300,y:128,s:2},
    {prop:"p0",slot:"prop_pine",x:200,y:100},{prop:"p2",slot:"prop_pine",x:392,y:170},{prop:"log0",slot:"prop_log",x:376,y:122},{prop:"log1",slot:"prop_log",x:396,y:128},
    {prop:"rock0",slot:"prop_rock",x:150,y:170},{prop:"boat",slot:"prop_boat",x:56,y:150,s:2},
    {actor:"you",look:"you",x:100,y:138,dir:1},{actor:"partner",look:"partner",x:84,y:139,dir:1},
    {cam:[120,110]},{fade:"in",ms:800},
    {all:[{walk:"you",to:[236,140],speed:34},{walk:"partner",to:[220,146],speed:34},{cam:[256,100],ms:3600}]},
    {emote:"partner",icon:"surprised",ms:1300},{wait:700},
    {say:"partner",text:"This is it?"},
    {face:"you",dir:3},
    {say:"you",text:"Grandpa built it with his own hands. The storm did the rest."},
    {face:"you",dir:1},
    {say:"you",text:"Roof's half gone. Looks like we're camping tonight."},
    {say:"partner",text:"Then we'd better catch dinner. Race you to the dock."},
    {cam:[300,90],zoom:1.25,ms:2000},
    {title:"Day 1",sub:"the summer begins",ms:2400},
    {fade:"out",ms:1200},
    {title:"To be continued",sub:"story preview: placeholder art and dialogue",ms:2600}
  ]);}
  return{opening:opening};
})();
