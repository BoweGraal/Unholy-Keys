/* The story opening (draft): the subway, the event center (hub.js), the lounge gig, the train, the storm last spring, the boat ride, arriving at the cabin.
   Plain data for the cutscene player (cutscene.js): edit the lines and positions freely. Dialogue is placeholder. */
var UKSTORY=(function(){
  /* the trail out of the city: grass, a dirt path, trees along both sides (40 x 12 tiles) */
  var TRAIL=[];for(var y=0;y<12;y++){var r="";for(var x=0;x<40;x++){var path=y===7||y===8||(y===6&&x%9>2&&x%9<6)||(y===9&&x%11>6);r+=path?"d":"g";}TRAIL.push(r);}
  /* the shore by the cabin: lake on the left, sand, a dock, grass up to the cabin (26 x 12 tiles) */
  var SHORE=[];for(var y2=0;y2<12;y2++){var r2="";for(var x2=0;x2<26;x2++){var c="g";if(x2<6)c="w";else if(x2<8)c="s";if(y2===8&&x2>=2&&x2<8)c="k";if(y2===8&&x2>=8&&x2<19)c="d";r2+=c;}SHORE.push(r2);}
  var KEY={g:"tile_grass",d:"tile_dirt",s:"tile_sand",w:"tile_water",k:"tile_dock"};
  function trees(list,id){return list.map(function(p,i){return{prop:(id||"pine")+i,slot:p[2]||"prop_pine",x:p[0],y:p[1]};});}

  /* part 1: the subway ride to the event center (then the event center itself is played: hub.js) */
  function opening(){return[
    /* ---- 1. the subway ---- */
    {scene:"bg_subway"},{fade:"out",ms:1},
    {title:"Crescendo City",sub:"Friday night",ms:2000},
    {actor:"you",look:"you",x:150,y:112,dir:0},{actor:"partner",look:"partner",x:172,y:112,dir:0},
    {prop:"seat",slot:"prop_subway_seat",x:161,y:128,z:4},{prop:"buds",slot:"prop_earbuds",x:161,y:112,z:6},{prop:"notes",slot:"fx_notes",x:161,y:84,z:8},
    {bars:true},{fade:"in",ms:1200},
    {wait:2600},
    {emote:"partner",icon:"happy",ms:1400},{wait:1200},
    {prop:"notes",hide:true},{shake:700,amt:2},{wait:500},   /* the song cuts out as the train brakes */
    {emote:"partner",icon:"exclaim",ms:1000},
    {face:"partner",dir:3},
    {say:"partner",text:"{you}! I'm so excited! This is our stop!"},
    {prop:"buds",hide:true},
    {all:[{walk:"partner",to:[163,118],speed:60},{wait:300}]},   /* grabs you */
    {face:"you",dir:1},
    {say:"you",text:"Already? The song isn't even over!"},
    {say:"partner",text:"Then let's finish it in the arcade. This new place is so cool, every game syncs to the music!"},
    {say:"you",text:"Really? What do you mean?"},
    {say:"partner",text:"Just bring those songs with you, we can add them to the playlist and I'll show you."},
    {say:"you",text:"Really? I've been looking for a way to play some of my music, alright let's do it."},
    {say:"partner",text:"We'll do much more than that, let's go!"},
    {prop:"seat",hide:true},
    {all:[{walk:"partner",to:[-20,150],speed:70},{walk:"you",to:[-10,146],speed:66},{fade:"out",ms:1600}]},

    /* ---- 2. the platform and up the stairs ---- */
    {scene:"bg_subway_platform"},
    {actor:"partner",look:"partner",x:56,y:140,dir:1},{actor:"you",look:"you",x:40,y:144,dir:1},
    {fade:"in",ms:600},
    {all:[{walk:"partner",to:[222,104],speed:72},{walk:"you",to:[206,110],speed:68}]},
    {all:[{walk:"partner",to:[290,24],speed:60},{walk:"you",to:[276,30],speed:58},{fade:"out",ms:1500}]},

    /* ---- 3. the event center: up to the doors, they open, and you walk in yourself (the event center, hub.js, takes over) ---- */
    {scene:"bg_event_plaza"},
    {actor:"you",look:"you",x:150,y:176,dir:2},{actor:"partner",look:"partner",x:172,y:176,dir:2},
    {fade:"in",ms:900},
    {all:[{walk:"you",to:[150,150],speed:40},{walk:"partner",to:[172,150],speed:40}]},
    {title:"The Event Center",ms:2000},
    {shake:300,amt:1},{wait:300},   /* the doors slide open */
    {all:[{walk:"you",to:[150,120],speed:36},{walk:"partner",to:[172,120],speed:36},{fade:"out",ms:900}]}
  ];}

  /* after every zone: the partner got you a two-minute spot at the lounge (the choice comes after this) */
  function gigOffer(){return[
    {scene:"bg_event_plaza"},{fade:"out",ms:1},
    {actor:"you",look:"you",x:118,y:138,dir:1},{actor:"partner",look:"partner",x:140,y:138,dir:3},
    {bars:true},{fade:"in",ms:800},
    {emote:"partner",icon:"excited",ms:1300},{wait:400},
    {say:"partner",text:"That's every zone. Okay, I've been sitting on this all night..."},
    {say:"partner",text:"I got you a spot at the lounge downstairs, one song, two minutes. You should play your new song!"}
  ];}
  function gigDeclined(){return[
    {scene:"bg_event_plaza"},{fade:"out",ms:1},
    {actor:"you",look:"you",x:118,y:138,dir:1},{actor:"partner",look:"partner",x:140,y:138,dir:3},{bars:true},{fade:"in",ms:500},
    {emote:"partner",icon:"confused",ms:1100},
    {say:"partner",text:"Okay. But they said any time you want to jump in and play a set, just let me know."},
    {fade:"out",ms:700}
  ];}
  /* the lounge: in, backstage to pick the instrument (the picker comes after this) */
  function lounge(){return[
    {scene:"bg_lounge"},{fade:"out",ms:1},
    {actor:"you",look:"you",x:30,y:150,dir:1},{actor:"partner",look:"partner",x:12,y:154,dir:1},
    {bars:true},{fade:"in",ms:800},
    {all:[{walk:"you",to:[170,128],speed:46},{walk:"partner",to:[150,136],speed:46}]},
    {face:"you",dir:3},{face:"partner",dir:1},
    {say:"partner",text:"This is it. Pick your instrument, then go show them that song."},
    {say:"you",text:"Two minutes. I can do two minutes."},
    {fade:"out",ms:600}
  ];}

  /* part 2: after you've been round every zone: the talk about the cabin, then the trip out */
  function cabinTrip(played){return[
    {scene:"bg_event_plaza"},{fade:"out",ms:1},
    {actor:"you",look:"you",x:118,y:138,dir:1},{actor:"partner",look:"partner",x:140,y:138,dir:3},
    {bars:true},{fade:"in",ms:900},
    {emote:"partner",icon:"excited",ms:1400},{wait:500},
    {say:"partner",text:played?"You were amazing up there. Best night in ages.":"Best night in ages."},
    {say:"partner",text:"Did you ever open that letter from your mom?"},
    {say:"you",text:"Grandpa's cabin got wrecked in the spring storm. She wants us out there all summer fixing it up."},
    {emote:"partner",icon:"wow",ms:1200},
    {say:"partner",text:"A whole summer at a lake? I'm in. When do we leave?"},
    {say:"you",text:"Train out of the city, first thing in the morning."},
    {all:[{walk:"you",to:[150,190],speed:42},{walk:"partner",to:[172,190],speed:42},{fade:"out",ms:1800}]},

    /* ---- 2. the train ---- */
    {scene:"bg_countryside"},
    {prop:"trainin",slot:"prop_train_in",x:-110,y:154},{prop:"train",slot:"prop_train",x:-110,y:154,z:30},
    {actor:"you",look:"you",x:-116,y:132,dir:1,on:"train"},{actor:"partner",look:"partner",x:-136,y:132,dir:1,on:"train"},   /* each in a window */
    {fade:"in",ms:800},
    {title:"The train",sub:"to Lakeside",ms:1800},
    {all:[{move:"train",to:[150,154],ms:4200,ease:"out"},{move:"trainin",to:[150,154],ms:4200,ease:"out"}]},
    {all:[{shake:1400,amt:1},{wait:900}]},
    {say:"partner",text:"How far is this place?"},
    {say:"you",text:"Lakeside, then Grandpa's old boat across the lake. He used to say the cabin was the quietest place on earth."},
    {all:[{move:"train",to:[470,154],ms:4200,ease:"in"},{move:"trainin",to:[470,154],ms:4200,ease:"in"},{wait:3000}]},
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
  ];}
  return{opening:opening,gigOffer:gigOffer,gigDeclined:gigDeclined,lounge:lounge,cabinTrip:cabinTrip};
})();
