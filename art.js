/* ============================================================
   UNHOLY KEYS: SHELL ART
   Placeholder pixel art drawn in code, used by both the venue (venue.html) and the performer page
   (index.html) until real art arrives. Everything is drawn on small low-resolution canvases and
   scaled up with no smoothing, so it stays crisp and blocky at any size.

   ART.drawChar   a character with a "look" (skin, hair, outfit, extra) and a pose
   ART.looks      the options for the character maker, and helpers to pack a look into 8 characters
   ART.scene      the stage (back wall, truss and lights, speaker stacks, amps, sign) and the dance floor
   ART.keyboard   the performer's keyboard on its stand, with keys that light up
   ART.micStand   a mic stand
   ART.pixText    blocky 5x7 lettering
   ============================================================ */
var PIXFONT={"+":[0,4,4,31,4,4,0],",":[0,0,0,0,12,4,8],":":[0,12,12,0,12,12,0],"/":[1,1,2,4,8,16,16],"(":[2,4,8,8,8,4,2],")":[8,4,2,2,2,4,8],"&":[12,18,20,8,21,18,13],"%":[24,25,2,4,8,19,3],"=":[0,0,31,0,31,0,0],"<":[2,4,8,16,8,4,2],">":[8,4,2,1,2,4,8],"_":[0,0,0,0,0,0,31],"\u00B7":[0,0,0,12,12,0,0],"\u2014":[0,0,0,31,0,0,0],"\u2013":[0,0,0,14,0,0,0],"\u2019":[4,4,8,0,0,0,0],"\"":[10,10,0,0,0,0,0],"0":[14,17,19,21,25,17,14],"1":[4,12,4,4,4,4,14],"2":[14,17,1,2,4,8,31],"3":[31,2,4,2,1,17,14],"4":[2,6,10,18,31,2,2],"5":[31,16,30,1,1,17,14],"6":[6,8,16,30,17,17,14],"7":[31,1,2,4,8,8,8],"8":[14,17,17,14,17,17,14],"9":[14,17,17,15,1,2,12],
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],
  N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31],
  "!":[4,4,4,4,4,0,4],".":[0,0,0,0,0,12,12],"-":[0,0,0,31,0,0,0]," ":[0,0,0,0,0,0,0],"'":[4,4,8,0,0,0,0],"?":[14,17,1,2,4,0,4],"*":[0,21,14,31,14,21,0],"#":[10,31,10,10,31,10,0]};
PIXFONT["+"]=[0,4,4,31,4,4,0];PIXFONT[":"]=[0,12,12,0,12,12,0];PIXFONT[","]=[0,0,0,0,12,4,8];PIXFONT["/"]=[1,1,2,4,8,16,16];PIXFONT["<"]=[2,4,8,16,8,4,2];PIXFONT[">"]=[8,4,2,1,2,4,8];


var ART=(function(){
  function G(k,d){return typeof GFX!=="undefined"?GFX.v(k):d;}   /* graphics lab values (gfx.js) */
  /* ---------------- the character maker's options ---------------- */
  var SKIN=["#F6D3B3","#E8B48A","#C98B5E","#A0663E","#7A4A2A","#4E2F1B"];
  var HAIRCOL=["#1E1A24","#5A3A22","#9A6034","#E0B850","#D8D8E0","#E8505B","#4A9BE8","#9B7FE0","#4CC38A","#F28AC0","#3FC8B8"];
  var CLOTH=["#E8505B","#F0A040","#F5D03C","#4CC38A","#2F8F6A","#4A9BE8","#2D4E9B","#9B7FE0","#D354A0","#EDEDF5","#5A5670","#26222F"];
  var OPTS={
    skin:{label:"Skin",n:SKIN.length,col:SKIN},
    hair:{label:"Hair",names:["Bald","Short","Spiky","Long","Mohawk","Afro","Ponytail","Beanie","Bob","Bangs","Bun","Pigtails","Braid","Curly","Side swoop","Long waves","Pixie","Buzz","Bowl cut","Quiff","Messy","Shoulder length","High ponytail","Flame spikes","Widow's peak","Long locks","Bob & headband","Side tail","Fluffy mop","Wild crop","Swept mop","Crew cut","Test hair 1","Test hair 2","Test hair 3","Test hair 8-way"]},
    hairCol:{label:"Hair colour",n:HAIRCOL.length,col:HAIRCOL},
    top:{label:"Top",names:["T-shirt","Tank top","Hoodie","Jacket","Striped tee","Suit","Waistcoat","Hi-vis vest","Jersey","Chef coat","Lab coat","Leather jacket","Tuxedo","Polo","Doublet","Robe","Turtleneck","Flannel","Band tee","Uniform","Crop top","Open coat"]},
    topCol:{label:"Top colour",n:CLOTH.length,col:CLOTH},
    bottom:{label:"Bottoms",names:["Jeans","Shorts","Skirt","Track pants","Overalls","Long dress","Hose","Cargo pants","Kilt","Bell-bottoms","Ripped jeans","Shorts & leggings","Mini skirt"]},
    botCol:{label:"Bottoms colour",n:CLOTH.length,col:CLOTH},
    extra:{label:"Extra",names:["Nothing","Shades","Headphones","Cap","Bandana","Mask"]},
    shoes:{label:"Shoes",names:["Sneakers","White sneakers","Red sneakers","Boots","High-tops","Dress shoes","Sandals","Pointy shoes","Rain boots","Platforms"]},
    hat:{label:"Hat",names:["No hat","Hard hat","Chef hat","Fire helmet","Police cap","Top hat","Cowboy hat","Wizard hat","Crown","Beret","Feathered cap","Hood","Racing helmet","Goggles","Witch hat","Abs","Cap","Beanie","Headphones","Bandana","Tiara","Visor","Horns","Flower crown"]},
    face:{label:"Face",names:["Plain","Moustache","Beard","Goatee","Glasses","Round glasses","Eye patch","Freckles","Blush","Stubble"]},
    held:{label:"Holding",names:["Nothing","Violin","Electric guitar"]}
  };
  /* which options the character maker's Male / Female / Both switch shows: one letter per option, m or f (u = anyone) */
  OPTS.hair.g="muufuufufffffuuffmmmuffumuffuu";   /* Bald, Buzz, Bowl cut, Quiff, Widow's peak: m. Long, Ponytail, Bob, Bangs, Bun, Pigtails, Braid, Long waves, Pixie, Shoulder length, High ponytail, Bob & headband, Side tail: f */
  OPTS.face.g="ummmuuuuum";                        /* moustache, beard, goatee, stubble */
  OPTS.bottom.g="uufuuuuuuuuuf";                   /* skirt, mini skirt */
  function gOk(key,i,gd){if(key==="hat"&&i>=16&&typeof window!=="undefined"&&window.ukHatOk&&!window.ukHatOk(i))return false;var t=OPTS[key].g;if(!t||!gd||gd==="b")return true;var c=t[i]||"u";return c==="u"||c===gd;}
  var KEYS=["skin","hair","hairCol","top","topCol","bottom","botCol","extra","shoes","hat","face","held"];
  function count(k){var o=OPTS[k];return o.names?o.names.length:o.n;}
  var B36="0123456789abcdefghijklmnopqrstuvwxyz";
  /* a look packs into one character per option (12 now; older 8-character looks still read, the newer options plain) */
  /* any colour: skin, hair, top or bottoms can be picked freely; those ride after a "~" as a letter and 6 hex digits each */
  var HEXK={s:"skinHex",h:"hairHex",t:"topHex",b:"botHex"};
  function hex6(v){return typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():"";}
  function pack(L){var base=KEYS.map(function(k){return B36.charAt(Math.max(0,Math.min(count(k)-1,L[k]|0)));}).join(""),ex="";
    for(var c in HEXK){var h=hex6(L[HEXK[c]]);if(h)ex+=c+h.slice(1);}return base+(ex?"~"+ex:"");}
  function unpack(s){
    if(typeof s!=="string"||!/^[0-9a-z]{8,12}(~([shtb][0-9a-f]{6}){1,4})?$/.test(s))return null;
    var parts=s.split("~"),b=parts[0],L={};KEYS.forEach(function(k,i){L[k]=i<b.length?Math.min(count(k)-1,B36.indexOf(b.charAt(i))):0;});
    if(parts[1])parts[1].replace(/([shtb])([0-9a-f]{6})/g,function(_,c,h){L[HEXK[c]]="#"+h;});return L;
  }
  function rnd(n,r){return Math.floor(r()*n);}
  function rng(seed){var a=(seed>>>0)||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  function random(seed){
    var r=seed===undefined?Math.random:rng(seed),L={};
    KEYS.forEach(function(k){L[k]=rnd(count(k),r);});
    if(r()<0.6)L.extra=0;if(r()<0.65)L.hat=0;if(r()<0.55)L.face=0;
    if(L.botCol===L.topCol)L.botCol=(L.botCol+5)%CLOTH.length;
    return L;
  }
  /* someone with no look yet (an older page, a practice dancer): dress them in their colour */
  function fromColor(hex,seed){
    var L=random(seed||1),best=0,bd=1e9,c=rgb(hex||"#888888");
    for(var i=0;i<CLOTH.length;i++){var d=rgb(CLOTH[i]),e=(d[0]-c[0])*(d[0]-c[0])+(d[1]-c[1])*(d[1]-c[1])+(d[2]-c[2])*(d[2]-c[2]);if(e<bd){bd=e;best=i;}}
    L.topCol=best;if(L.botCol===best)L.botCol=(best+5)%CLOTH.length;return L;
  }
  function topColor(L){return hex6(L.topHex)||CLOTH[L.topCol]||"#888888";}
  function colOf(L,part){return part==="skin"?hex6(L.skinHex)||SKIN[L.skin]||SKIN[1]:part==="hair"?hex6(L.hairHex)||HAIRCOL[L.hairCol]||HAIRCOL[0]:part==="top"?topColor(L):hex6(L.botHex)||CLOTH[L.botCol]||CLOTH[6];}
  function rgb(h){var v=parseInt(String(h).replace("#","").slice(0,6),16)||0;return [v>>16,(v>>8)&255,v&255];}
  function shade(h,k){var c=rgb(h);function f(x){return Math.max(0,Math.min(255,Math.round(k<0?x*(1+k):x+(255-x)*k)));}return "#"+((1<<24)+(f(c[0])<<16)+(f(c[1])<<8)+f(c[2])).toString(16).slice(1);}

  /* ---------------- drawing a character ----------------
     Drawn on a 38x40 canvas, one canvas pixel per art pixel, the body's centre at (19,23); then
     outlined and scaled up. Body (art pixels, from the centre): torso 10 wide by 10 tall; head above it;
     arms 3 wide, 9 long, from the shoulders at (-6.5,-4.5) and (6.5,-4.5); legs 3 wide, 7 long, from the
     hips at (-2.5,4) and (2.5,4). Limb angles are radians from hanging straight down, same as the dance
     games: [left arm, right arm, left leg, right leg]. */
  var CWD=38,CHT=40,OX=19,OY=23;
  var spr=null,sg=null,out=null,og=null;
  function canv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
  function init(){if(spr)return;spr=canv(CWD,CHT);sg=spr.getContext("2d");out=canv(CWD,CHT);og=out.getContext("2d");}
  /* painted pixels and erased pixels are kept on two masks, so the automatic outline leaves them alone */
  var pmk=null,pmg=null,hmk=null,hmg=null,tmk=null,tmg=null,MUSED=false;
  function masks(){if(!pmk){pmk=canv(CWD,CHT);pmg=pmk.getContext("2d");hmk=canv(CWD,CHT);hmg=hmk.getContext("2d");tmk=canv(CWD,CHT);tmg=tmk.getContext("2d");}}
  var SEC="",ISO=null,HIDECHAR=false;   /* ISO: draw only one part of a character (the pixel editor); SEC: the part being drawn */
  var TOFF=null;   /* three-quarter views: some parts (face, hair, hat) slide a pixel toward the way they're turned */
  var SHF=null;   /* per-part shifts made with Shift all in the pixel editor: {hair:[dx,dy],...} */
  var MIRHAT=false,TAILDX=0,FTD=0,TAILHIDE=false;   /* TAILDX: a tail's sideways shift in a three-quarter view; FTD: that view's real facing (+45 turned right, -45 turned left) */
  /* where a tail tied at the back of the head shows in a three-quarter view: it sits at angle phi round the head (0 = the face,
     +135 = the back on the character's left), the head turns by FTD, and its offset from the middle follows the turn */
  function tailDX(c,phi){if(!FTD)return 0;var R=Math.abs(c)/Math.abs(Math.sin(phi*Math.PI/180)||1),c2=R*Math.sin((FTD+phi)*Math.PI/180);return Math.round(c2-c);}   /* the witch hat's curl keeps its side when a turned-left view is the turned-right one mirrored */
  var HATCLIP=null;   /* a hat on: hair above its brim line is under the hat, so it isn't drawn (y is head-relative, like px) */
  function px(x,y,w,h,c){if(ISO&&SEC!==ISO)return;x+=TAILDX;
    if(TAILHIDE&&y<-5){var a0=Math.max(x,-5),a1=Math.min(x+w,5);if(a1>a0){if(x<-5&&x+w>5){pxT(x,y,-5-x,h,c);pxT(5,y,x+w-5,h,c);return;}if(x>=-5&&x+w<=5)return;if(x<-5)w=-5-x;else{w=x+w-5;x=5;}}}   /* a tail gone round behind the head: hidden where the head is */
    pxT(x,y,w,h,c);}
  function pxT(x,y,w,h,c){if(MIRHAT)x=-x-w;if(HATCLIP!==null&&SEC==="hair"){if(y+h<=HATCLIP)return;if(y<HATCLIP){h-=HATCLIP-y;y=HATCLIP;}}var sh=SHF&&SHF[SEC];sg.fillStyle=c;sg.fillRect(OX+x+(TOFF&&TOFF[SEC]||0)+(sh?sh[0]:0),OY+y+(sh?sh[1]:0),w,h);}
  /* a limb: a 3-pixel-wide strip from the joint along the angle, coloured in bands (cols = [[upTo, colour],...]) */
  /* the shoe: a little toe at the end of a leg, so feet aren't stick ends. dx: which way it points (-1/1), rows: how tall */
  function toe(jx,jy,a,len,col,dx,rows){if(ISO&&SEC!==ISO)return;
    var lx=-Math.sin(a),ly=Math.cos(a),ex=jx+lx*len,ey=jy+ly*len,qx=ly*dx,qy=-lx*dx;   /* down the leg, and across it toward the toe: the foot sits square on the leg at any angle */
    if(qy>0.5){qx=-qx;qy=-qy;}   /* never point the toe back up a leg kicked out sideways */
    sg.fillStyle=col;for(var r=0;r<rows;r++)for(var c=-1;c<=2;c++)sg.fillRect(Math.round(OX+ex-lx*(r+0.5)+qx*c-0.5),Math.round(OY+ey-ly*(r+0.5)+qy*c-0.5),1,1);}
  function limb(jx,jy,a,len,cols,stripes){
    if(ISO&&SEC!==ISO)return;
    var s=Math.sin(a),c=Math.cos(a),step=0.5;
    for(var t=0;t<len;t+=step){
      var col=cols[cols.length-1][1];for(var q=0;q<cols.length;q++)if(t<cols[q][0]){col=cols[q][1];break;}
      var cx=jx-s*(t+0.5),cy=jy+c*(t+0.5);
      sg.fillStyle=col;sg.fillRect(Math.round(OX+cx-1.5),Math.round(OY+cy-0.5),3,1);
      if(Math.abs(s)>0.5)sg.fillRect(Math.round(OX+cx-0.5),Math.round(OY+cy-1.5),1,3);   /* keep sideways limbs 3 thick */
      /* stripes down a leg: [colour, from, to, side (-1 left edge, 0 middle, 1 right edge, 2 both, 3 wider: a flare)] */
      if(stripes)for(var sp=0;sp<stripes.length;sp++){var S2=stripes[sp];if(t<S2[1]||t>=S2[2])continue;sg.fillStyle=S2[0];
        if(S2[3]===3){sg.fillRect(Math.round(OX+cx-2.5),Math.round(OY+cy-0.5),5,1);continue;}
        var sides=S2[3]===2?[-1,1]:[S2[3]];sides.forEach(function(sd){sg.fillRect(Math.round(OX+cx-0.5+sd),Math.round(OY+cy-0.5),1,1);});}
    }
  }
  /* an arm with a soft elbow: upper arm at a, forearm at a+bend (colours carried on past the elbow) */
  function armB(jx,jy,a,len,cols,bend){
    if(!bend||Math.abs(bend)<0.04){limb(jx,jy,a,len,cols);return;}
    var u=len*0.5,ex=jx-Math.sin(a)*u,ey=jy+Math.cos(a)*u;
    limb(jx,jy,a,u+0.5,cols);
    limb(ex,ey,a+bend,len-u,cols.map(function(c){return [c[0]-u,c[1]];}).filter(function(c){return c[0]>0;}));}
  /* an 80s quad roller skate on a foot: white high-top boot with a hot pink stripe, a stopper, neon wheels */
  function skate(jx,jy,a,len,ice){
    if(ISO&&SEC!==ISO)return;
    var fx=Math.round(OX+jx-Math.sin(a)*len),fy=Math.round(OY+jy+Math.cos(a)*len);
    if(ice){   /* figure skates: a white boot on a silver blade */
      sg.fillStyle="#F4F1FF";sg.fillRect(fx-2,fy-3,4,4);sg.fillStyle="#C9CEE0";sg.fillRect(fx-2,fy,4,1);
      sg.fillStyle="#9AA3B8";sg.fillRect(fx-1,fy+1,1,1);sg.fillRect(fx+1,fy+1,1,1);sg.fillStyle="#E8F6FF";sg.fillRect(fx-3,fy+2,7,1);sg.fillRect(fx+4,fy+1,1,1);return;}
    sg.fillStyle="#F4F1FF";sg.fillRect(fx-2,fy-2,5,3);sg.fillStyle="#FF3DA8";sg.fillRect(fx-2,fy-1,5,1);
    sg.fillStyle="#2a2440";sg.fillRect(fx-2,fy+1,6,1);sg.fillStyle="#FF3DA8";sg.fillRect(fx-3,fy,1,1);
    sg.fillStyle="#3DF2FF";sg.fillRect(fx-2,fy+2,2,1);sg.fillStyle="#F5F23D";sg.fillRect(fx+2,fy+2,2,1);
  }
  /* Spiky 2 (36): the original drawn spiky hair, kept when hair 2 got its new 8-way art. Drawn as hair 2 with the paint for hair 2 left out */
  var RAWHAIR=false;
  function drawSprite(L,st){if((L.hair|0)===36&&!RAWHAIR){RAWHAIR=true;try{return drawSprite(Object.assign({},L,{hair:2}),st);}finally{RAWHAIR=false;}}
    init();PLOOK=L;
    /* 8 ways to face: 0 front, 1 right side, 2 back, 4 front three-quarter (turned to the right), 5 back three-quarter (turned right).
       The left-hand ones are these mirrored (drawChar does that). FT / BT: drawing a front / back three-quarter view */
    SHF=null;if(!POFF)["hair","hat","face","extra","top","bottom"].forEach(function(p){var m0=PT[p+":"+(L[p]|0)];if(m0&&m0["@"]){var q0=m0["@"].split(","),d0=st.dir|0;if(!SHF)SHF={};SHF[p]=[(d0===0||d0===4)?+q0[0]||0:0,+q0[1]||0];}});
    PMIR=!!(st.mir&&((st.dir|0)===4||(st.dir|0)===5));PDMIR=!!st.mir;PDIR=st.mir?({1:3,5:6,4:7}[st.dir|0]||(st.dir|0)):(st.dir|0);   /* the real way they face (0-7), for paint drawn per turn (key|d0..d7) */   /* a three-quarter view drawn mirrored: painted hats keep their sides (a feather stays put) */
    var FT=(st.dir|0)===4?1:0,BT=(st.dir|0)===5?1:0;FTD=FT?(st.mir?-45:45):0;TAILDX=0;MIRHAT=false;TOFF=FT?{head:1,face:2,extra:(L.extra===1||L.extra===5)?2:1,hair:1,hat:1}:BT?{head:1}:null;   /* shades and the mask sit on the face (2); the cap, headphones and bandana sit on the head (1) */
    function dimF(cols){return cols.map(function(c){return [c[0],shade(c[1],-0.25)];});}
    sg.clearRect(0,0,CWD,CHT);if(MUSED){pmg.clearRect(0,0,CWD,CHT);hmg.clearRect(0,0,CWD,CHT);MUSED=false;}
    var skin=colOf(L,"skin"),hc=colOf(L,"hair"),tc=colOf(L,"top"),bc=colOf(L,"bot");
    var tcD=shade(tc,-0.25),tcL=shade(tc,0.25),bcD=shade(bc,-0.25),skD=shade(skin,-0.18),hcD=shade(hc,-0.3),shoe="#2A2238";
    var aL=st.armL,aR=st.armR,lL=st.legL,lR=st.legR,hd=st.head||0,hy=Math.round(Math.max(0,hd)*3);   /* head: bowed forward (1) or flung back (-1) */
    var HTc=L.hat|0;HATCLIP=HTc&&HTc!==8&&HTc!==13&&HTc<18?-14+hy:null;   /* every hat but the crown and goggles (they sit on top of the hair) */
    SEC="hair";MIRHAT=!!(st.mir&&FT);   /* turned left: hair isn't mirrored with the body, so a side parting or tail stays on its own side */
    /* behind the head: afro, long hair, the hood */
    if(L.hair===5){px(-7,-19,14,9,hc);px(-6,-20,12,1,hc);px(-8,-17,1,6,hc);px(7,-17,1,6,hc);}
    if(L.hair===3){px(-6,-14,2,11,hc);px(4,-14,2,11,hc);}
    var H=L.hair,hcL=shade(hc,0.25),hb=Math.round(Math.max(0,hd)*3);
    if(H===9){px(-6,-14+hb,2,11,hc);px(4,-14+hb,2,11,hc);px(-6,-4+hb,2,1,hcD);px(4,-4+hb,2,1,hcD);}              /* bangs: long and straight behind */
    if(H===13){px(-8,-17+hb,16,11,hc);px(-9,-15+hb,1,7,hc);px(8,-15+hb,1,7,hc);px(-7,-6+hb,14,2,hc);           /* curly: a big cloud of curls */
      for(var cu=-8;cu<8;cu+=3){px(cu,-5+hb,2,1,hcD);px(cu+1,-18+hb,2,1,hc);}px(-9,-9+hb,1,2,hcD);px(8,-11+hb,1,2,hcD);}
    if(H===14){px(-7,-13+hb,2,11,hc);px(-7,-3+hb,2,1,hcD);}                                                       /* side swoop: long on one side */
    if(H===15){for(var wv=0;wv<14;wv++){var wo=(wv>>1)%2;px(-7+wo,-13+wv+hb,2,1,hc);px(5-wo,-13+wv+hb,2,1,hc);}px(-6,-13+hb,1,12,hcD);px(5,-13+hb,1,12,hcD);}   /* long waves */
    if(H===21){px(-7,-12+hb,2,9,hc);px(5,-12+hb,2,9,hc);px(-7,-4+hb,2,1,hcD);px(5,-4+hb,2,1,hcD);}              /* shoulder length */
    if(H===22){TAILDX=tailDX(4,135);px(1,-19+hb,3,2,hc);px(3,-18+hb,3,3,hc);px(5,-16+hb,2,6,hc);px(5,-10+hb,2,3,hcD);px(6,-8+hb,1,2,hc);TAILDX=0;}   /* high ponytail, swinging out behind */
    if(H===25){px(-7,-13+hb,2,14,hc);px(5,-13+hb,2,14,hc);px(-7,1+hb,2,1,hcD);px(5,1+hb,2,1,hcD);}   /* long locks: long behind */
    if(H===28){px(-7,-14+hb,14,6,hc);}
    if(H===30){px(-7,-15+hb,14,7,hc);px(-6,-8+hb,12,1,hcD);}   /* swept mop: rounded volume behind the head */   /* fluffy mop: volume behind the head */
    if(H===11){px(-9,-13+hb,3,7,hc);px(6,-13+hb,3,7,hc);px(-9,-6+hb,2,2,hcD);px(7,-6+hb,2,2,hcD);}             /* pigtails */
    MIRHAT=false;
    if(L.top===2){px(-6,-14,12,2,tcD);px(-7,-12,2,7,tcD);px(5,-12,2,7,tcD);}
    /* legs */
    /* shoes: the colour, and how far up the leg they come (boots higher) */
    var SH=[["#2A2238",5],["#EDEDF5",5],["#E8505B",5],["#5A3A22",3.8],["#EDEDF5",4.2],["#111018",5.3],[skin,5.6],["#7A2A3A",5],["#F5D03C",3.8],["#111018",4.8]][L.shoes|0]||["#2A2238",5];
    shoe=SH[0];var sf=SH[1],B=L.bottom|0,bc2=CLOTH[((L.botCol|0)+4)%CLOTH.length],den=shade(bc,-0.35);
    function legsFor(side){   /* the colours down one leg, top to bottom */
      var top=side<0||B!==6?bc:bc2;
      if(B===1)return [[2.5,bc],[sf,skin],[7,shoe]];
      if(B===2||B===5||B===12)return [[sf,skin],[7,shoe]];
      if(B===8)return [[2.6,skin],[sf,"#EDEDF5"],[7,shoe]];
      if(B===10)return [[2,bc],[2.8,skin],[sf,bc],[7,shoe]];
      if(B===11)return [[2.5,bc],[sf,"#26222F"],[7,shoe]];
      return [[sf,top],[7,shoe]];
    }
    var legStripes={3:[["#EDEDF5",0,sf,1]],7:[[den,1.5,3,1]],9:[[bc,sf-1.2,sf,3]]}[B]||null;
    if(L.shoes===6)legStripes=(legStripes||[]).concat([["#8a5a2a",sf,sf+0.6,3]]);   /* sandal straps */
    if(L.shoes===4)legStripes=(legStripes||[]).concat([[CLOTH[L.topCol|0]||"#E8505B",sf,sf+0.6,3]]);   /* high-tops: a coloured band */
    var legColsL=legsFor(-1),legColsR=legsFor(1);
    /* a leg can be drawn shorter: the knee coming up, the foot lifting off the floor mid-step */
    function legC(cols,n){return cols.map(function(c){return [c[0]*n/7,c[1]];});}
    function strC(n){return legStripes?legStripes.map(function(q){return [q[0],q[1]*n/7,q[2]*n/7,q[3]];}):null;}
    var gL=Math.max(3,Math.min(7,st.legLenL||7)),gR=Math.max(3,Math.min(7,st.legLenR||7));
    /* a bent knee (st.knee, from behind): a shortened leg drawn as thigh + shin with the knee pushed out to the side,
       the foot landing where the straight leg's would. out = which side the knee goes (+1 right on screen, -1 left) */
    function legK(jx,jy,a,len,cols,str,out,kn){
      /* kn = [x,y]: the knee placed exactly (motion capture), the foot where a / len put it; thigh and shin drawn to fit */
      if(kn&&isFinite(kn[0])&&isFinite(kn[1])){var fx2=jx-Math.sin(a)*len,fy2=jy+Math.cos(a)*len,kx2=jx+kn[0],ky2=jy+kn[1],t1=Math.hypot(kx2-jx,ky2-jy),t2=Math.hypot(fx2-kx2,fy2-ky2);
        /* knees bending TOWARDS the camera (Brian, Dec 17: squats showed no bend): seen from the front the knee stays on the hip-foot line and
           the leg just looks shorter, so a shortened leg facing front / back bows its knee outwards, the way pixel art draws a squat */
        if(len<6.3&&(st.dir|0)!==1&&(st.dir|0)!==3){   /* any shortened leg facing front / back (Brian, Dec 18: a real squat also moves the knee out a little, which skipped this) */var hx=(jx+fx2)/2,hy=(jy+fy2)/2,hl2=len/2,th=4.6,   /* long enough that the knee shows past the shirt (Brian, Dec 18: at 3.6 it stayed hidden under the hem) */o=Math.sqrt(Math.max(0,th*th-hl2*hl2)),ux=fy2-jy,uy=-(fx2-jx),un=Math.hypot(ux,uy)||1;
          ux/=un;uy/=un;if(ux*out<0){ux=-ux;uy=-uy;}kx2=hx+ux*o;ky2=hy+uy*o;t1=Math.hypot(kx2-jx,ky2-jy);t2=Math.hypot(fx2-kx2,fy2-ky2);}
        if(t1>0.8&&t2>0.8&&t1+t2>len+0.4){var tot=t1+t2,fl=legC(cols.map(function(c){return [c[0]*7/len,c[1]];}),7).map(function(c){return [c[0]*tot/7,c[1]];}),
          sh2=function(q,o){return q.map(function(c){return [c[0]-o,c[1]];}).filter(function(c){return c[0]>0;});},
          st2=str?str.map(function(q){return [q[0],q[1]*tot/len,q[2]*tot/len,q[3]];}):null;
          limb(jx,jy,Math.atan2(-(kx2-jx),ky2-jy),t1+0.4,fl,st2);limb(kx2,ky2,Math.atan2(-(fx2-kx2),fy2-ky2),t2,sh2(fl,t1),st2?st2.map(function(q){return [q[0],q[1]-t1,q[2]-t1,q[3]];}):null);return;}}
      if(!st.knee||len>6.6){limb(jx,jy,a,len,cols,str);return;}
      var full=legC(cols.map(function(c){return [c[0]*7/len,c[1]];}),7),hl=3.5,dx=-Math.sin(a),dy=Math.cos(a),
          h=Math.sqrt(Math.max(0,hl*hl-len*len/4)),px0=Math.cos(a),py0=Math.sin(a);if(st.knee<0)out=-out;if(px0*out<0){px0=-px0;py0=-py0;}   /* knee < 0: the knee comes in across the body */
      var kx=jx+dx*len/2+px0*h,ky=jy+dy*len/2+py0*h,fx=jx+dx*len,fy=jy+dy*len,
          aT=Math.atan2(-(kx-jx),ky-jy),aS=Math.atan2(-(fx-kx),fy-ky),
          sh=function(q,o){return q.map(function(c){return [c[0]-o,c[1]];}).filter(function(c){return c[0]>0;});},
          sS=str?str.map(function(q){return [q[0],q[1]*7/len-hl,q[2]*7/len-hl,q[3]];}):null,sT=str?str.map(function(q){return [q[0],q[1]*7/len,q[2]*7/len,q[3]];}):null;
      limb(jx,jy,aT,hl,full,sT);limb(kx,ky,aS,hl,sh(full,hl),sS);}
    var D=st.dir|0;if(D===4)D=0;if(D===5)D=2;
    if(D===1||D===2){
    /* ======== turned round: the side view (facing right; facing left is this flipped) and the back view ========
       Same parts and colours as the front, drawn as they look from the side or from behind. Pixel-editor paint is front-only. */
    sg.clearRect(0,0,CWD,CHT);
    var T=L.top|0,WH="#EDEDF5",BLK="#15121F",GOLD="#E0B850",HR=L.hair|0,EX=L.extra|0,FC=L.face|0,HT=L.hat|0,RIB="#E8505B";
    var SHORT={0:1,4:1,7:1,8:1,13:1,18:1,20:1},sleeve=L.top===1?0:SHORT[T]?3:7.5,armTop=L.top===3?tcD:T===6||T===9||T===10?WH:T===7?"#5A5670":tc;
    function armC(n){return sleeve?[[Math.min(sleeve,n-2)*n/9+0.01,armTop],[n,skin]]:[[n,skin]];}
    function dim(cols){return cols.map(function(c){return [c[0],shade(c[1],-0.25)];});}
    var nL=Math.max(3,Math.min(9,st.lenL||9)),nR=Math.max(3,Math.min(9,st.lenR||9)),base=(T===6||T===9||T===10)?WH:tc;
    var hcL2=shade(hc,0.25);
    var dark=rgb(tc)[0]+rgb(tc)[1]+rgb(tc)[2]<250;
    /* side-view hair (facing right: the face is at +x, the back of the head at -x) */
    var capS=function(){px(-4,-15+hy,8,1,hcD);px(-4,-14+hy,8,1,hc);px(-5,-14+hy,2,6,hc);px(-3,-13+hy,2,3,hc);px(2,-13+hy,1,1,hc);};
    var longS=function(to){px(-6,-13+hb,3,to+13,hc);px(-6,to-1+hb,3,1,hcD);};
    var sideHair=function(){var H=HR;
      if(H===0)return;
      if(H===17){var bz=shade(hc,-0.1);px(-4,-15+hy,8,2,bz);px(-5,-14+hy,1,4,bz);px(-3,-14+hy,1,1,hcL2);px(0,-14+hy,1,1,hcL2);return;}
      if(H===4){px(-4,-15+hy,8,1,hcD);px(-4,-18+hy,7,3,hc);px(-3,-19+hy,5,1,hc);px(-2,-18+hy,4,1,hcL2);return;}
      if(H===5){px(-7,-20+hy,11,6,hc);px(-6,-21+hy,8,1,hc);px(-8,-18+hy,1,6,hc);px(-7,-14+hy,5,6,hc);px(-6,-9+hy,3,1,hcD);return;}
      if(H===8||H===26){px(-4,-17+hy,7,1,hc);px(-5,-16+hy,9,3,hc);px(-6,-14+hy,4,8,hc);px(-3,-13+hy,1,3,hc);px(2,-13+hy,2,1,hc);px(-6,-7+hy,4,1,hcD);px(-3,-16+hy,4,1,hcL2);
        if(H===26){px(-4,-15+hy,8,1,RIB);px(-5,-14+hy,1,1,RIB);}return;}
      if(H===13){px(-8,-18+hy,11,5,hc);px(-8,-13+hy,5,8,hc);px(-9,-16+hy,1,7,hc);px(1,-14+hy,2,1,hc);for(var c2=-8;c2<3;c2+=3)px(c2,-17+hy,1,1,hcD);px(-7,-6+hy,4,1,hcD);return;}
      if(H===18){px(-4,-17+hy,8,1,hc);px(-5,-16+hy,9,4,hc);px(-5,-12+hy,3,3,hc);px(1,-13+hy,3,1,hc);px(-5,-13+hy,9,1,hcD);px(-2,-16+hy,4,1,hcL2);return;}
      if(H===28){px(-6,-18+hy,10,5,hc);px(-5,-19+hy,6,1,hc);px(-7,-17+hy,1,3,hc);px(-6,-13+hy,3,5,hc);px(1,-13+hy,3,2,hc);px(2,-11+hy,1,1,hc);px(-3,-18+hy,1,3,hcD);px(0,-19+hy,2,1,hcL2);return;}
      if(H===30){px(-7,-20+hy,10,7,hc);px(-5,-21+hy,7,1,hc);px(-8,-18+hy,1,6,hc);px(-7,-13+hy,4,6,hc);px(-6,-7+hy,3,1,hcD);px(2,-19+hy,3,3,hc);px(3,-16+hy,2,2,hc);px(4,-14+hy,1,1,hc);px(-6,-17+hy,6,1,hcD);px(-4,-18+hy,1,1,hcD);px(-3,-21+hy,4,1,hcL2);px(0,-20+hy,3,1,hcL2);return;}   /* swept mop: big swoop up and back */
      if(H===31){px(-4,-18+hy,8,1,hc);px(-5,-17+hy,9,3,hc);px(-5,-14+hy,3,4,hc);px(3,-18+hy,2,1,hc);px(4,-17+hy,1,2,hc);px(2,-14+hy,2,1,hc);px(-5,-11+hy,3,1,hcD);px(-5,-15+hy,9,1,hcD);px(-2,-18+hy,4,1,hcL2);return;}   /* crew cut: short, a little lift at the front */
      if(H===16){px(-4,-15+hy,8,2,hc);px(-4,-15+hy,8,1,hcD);px(-5,-14+hy,2,4,hc);px(2,-13+hy,2,1,hc);px(0,-16+hy,3,1,hc);return;}
      if(H===22){px(-4,-15+hy,8,2,hc);px(-4,-15+hy,8,1,hcD);px(-5,-14+hy,2,5,hc);px(-3,-17+hy,2,2,hc);px(-3,-17+hy,2,1,RIB);px(-6,-18+hy,3,2,hc);px(-7,-16+hy,2,6,hc);px(-7,-10+hy,2,3,hcD);return;}
      if(H===23){capS();px(-5,-17+hy,2,3,hc);px(-4,-20+hy,2,4,hc);px(-3,-23+hy,2,8,hc);px(-1,-21+hy,2,6,hc);px(1,-18+hy,2,3,hc);px(-6,-16+hy,1,2,hc);px(-3,-22+hy,1,3,hcL2);px(-1,-20+hy,1,4,hcD);return;}
      if(H===24){capS();px(-4,-17+hy,7,2,hc);for(var w2=0;w2<4;w2++)px(-5+w2*2,-19+(w2%2)+hy,1,3,hc);px(-2,-17+hy,4,1,hcL2);return;}
      capS();
      if(H===2){for(var s2=-4;s2<4;s2+=2)px(s2,-17+hy,1,2,hc);px(-3,-16+hy,6,1,hc);}
      if(H===3)longS(-3);
      if(H===6){px(-6,-12+hy,2,6,hc);px(-6,-7+hy,2,1,hcD);}
      if(H===7){px(-5,-17+hy,9,3,hc);px(1,-18+hy,4,1,hcL2);px(-4,-14+hy,8,1,shade(hc,0.35));}
      if(H===9){px(1,-13+hy,3,2,hc);longS(-4);}
      if(H===10){px(-3,-19+hy,4,4,hc);px(-2,-19+hy,2,1,hcL2);px(-3,-16+hy,4,1,hcD);}
      if(H===11){px(-8,-13+hy,3,7,hc);px(-8,-6+hy,2,1,hcD);px(-6,-13+hy,1,1,RIB);}
      if(H===12){for(var k2=0;k2<6;k2++)px(-6+(k2%2),-10+k2*2+hb,2,2,k2%2?hcD:hc);px(-6,2+hb,2,1,RIB);}
      if(H===14){px(0,-14+hy,4,2,hc);px(1,-15+hy,3,1,hcL2);longS(-3);}
      if(H===15){for(var v2=0;v2<14;v2++)px(-6+((v2>>1)%2),-13+v2+hb,3,1,hc);px(-4,-13+hb,1,12,hcD);}
      if(H===19){px(-2,-17+hy,6,2,hc);px(0,-18+hy,5,1,hcL2);px(3,-17+hy,2,1,hcL2);}
      if(H===20){px(-4,-17+hy,1,2,hc);px(-2,-18+hy,2,3,hc);px(1,-17+hy,2,2,hc);px(-6,-13+hy,1,4,hc);px(2,-13+hy,2,2,hc);}
      if(H===21)longS(-5);
      if(H===25){px(1,-13+hy,3,2,hc);longS(1);}
      if(H===27){px(-8,-15+hy,4,4,hc);px(-9,-12+hy,2,5,hc);px(-9,-8+hy,1,2,hcD);px(-5,-14+hy,1,1,RIB);}
      if(H===29){px(-5,-17+hy,2,2,hc);px(-2,-18+hy,2,2,hc);px(1,-17+hy,2,2,hc);px(-6,-14+hy,1,3,hc);px(3,-14+hy,1,1,hc);}
    };
    /* back-view hair: the whole back of the head, longer styles hanging down over the shoulders */
    var coverB=function(){px(-5,-15+hy,10,8,hc);px(-5,-15+hy,10,1,hcD);px(-5,-8+hy,10,1,hcD);px(-2,-14+hy,4,1,hcL2);};
    var longB=function(to){px(-6,-14+hb,12,to+14,hc);px(-6,to-1+hb,12,1,hcD);px(-2,-14+hb,4,1,hcL2);};
    var backHair=function(){var H=HR;
      if(H===0)return;
      if(H===17){var bz=shade(hc,-0.1);px(-5,-15+hy,10,6,bz);for(var b3=-4;b3<5;b3+=2)px(b3,-14+hy,1,1,hcL2);return;}
      if(H===4){px(-1,-19+hy,2,10,hc);px(-1,-19+hy,1,10,hcD);return;}
      if(H===5){px(-7,-20+hy,14,13,hc);px(-6,-21+hy,12,1,hc);px(-8,-17+hy,1,8,hc);px(7,-17+hy,1,8,hc);px(-6,-8+hy,12,1,hcD);return;}
      if(H===8||H===26){px(-6,-16+hy,12,10,hc);px(-5,-17+hy,10,1,hc);px(-6,-7+hy,12,1,hcD);if(H===26)px(-6,-15+hy,12,1,RIB);return;}
      if(H===13){px(-8,-18+hy,16,13,hc);px(-9,-15+hy,1,7,hc);px(8,-15+hy,1,7,hc);for(var c3=-8;c3<8;c3+=3){px(c3,-6+hy,2,1,hcD);px(c3+1,-17+hy,1,1,hcD);}return;}
      if(H===18){px(-6,-17+hy,12,6,hc);px(-5,-18+hy,10,1,hc);px(-6,-12+hy,12,1,hcD);return;}
      if(H===28){px(-7,-18+hy,14,11,hc);px(-8,-16+hy,1,4,hc);px(7,-15+hy,1,4,hc);px(-5,-8+hy,10,1,hcD);return;}
      if(H===31){px(-6,-17+hy,12,6,hc);px(-5,-18+hy,10,1,hc);px(-6,-11+hy,12,1,hcD);px(-3,-17+hy,6,1,hcL2);return;}
      if(H===30){px(-7,-19+hy,14,11,hc);px(-6,-20+hy,12,1,hc);px(-8,-17+hy,1,6,hc);px(7,-17+hy,1,6,hc);px(-6,-9+hy,12,1,hcD);px(-4,-17+hy,3,1,hcD);px(1,-18+hy,3,1,hcD);return;}
      if(H===3)longB(-3);else if(H===9)longB(-4);else if(H===21)longB(-5);else if(H===25)longB(1);
      else if(H===15){longB(-1);for(var v3=0;v3<14;v3+=2){px(-7,-12+v3+hb,1,1,hc);px(6,-11+v3+hb,1,1,hc);}}
      else coverB();
      if(H===2){for(var s3=-5;s3<5;s3+=2)px(s3,-17+hy,1,2,hc);px(-4,-16+hy,8,1,hc);}
      if(H===6){px(-7,-13+hy,2,6,hc);px(-7,-7+hy,2,1,hcD);}
      if(H===7){px(-6,-17+hy,12,3,hc);px(-5,-18+hy,10,1,hc);}
      if(H===10){px(-3,-19+hy,6,4,hc);px(-2,-19+hy,4,1,hcL2);px(-3,-16+hy,6,1,hcD);}
      if(H===11){px(-9,-13+hy,3,7,hc);px(6,-13+hy,3,7,hc);px(-6,-13+hy,1,1,RIB);px(5,-13+hy,1,1,RIB);}
      if(H===12){for(var k3=0;k3<6;k3++)px(-1+(k3%2)-1,-8+k3*2+hb,2,2,k3%2?hcD:hc);px(-2,4+hb,2,1,RIB);}
      if(H===14){px(5,-13+hy,2,11,hc);px(5,-3+hy,2,1,hcD);}
      if(H===16){px(-5,-16+hy,4,1,hc);}
      if(H===19){px(-4,-17+hy,8,2,hc);px(-2,-18+hy,4,1,hcL2);}
      if(H===20){px(-5,-17+hy,1,2,hc);px(-3,-18+hy,2,3,hc);px(0,-17+hy,2,2,hc);px(3,-18+hy,1,3,hc);px(-6,-13+hy,1,4,hc);px(5,-13+hy,1,4,hc);}
      if(H===22){px(-1,-17+hy,2,1,RIB);px(-1,-16+hy,2,10,hc);px(-1,-7+hy,2,2,hcD);}
      if(H===23){px(-6,-18+hy,2,4,hc);px(-4,-21+hy,2,7,hc);px(-2,-23+hy,2,9,hc);px(0,-23+hy,2,9,hc);px(2,-21+hy,2,7,hc);px(4,-18+hy,2,4,hc);px(-1,-22+hy,1,3,hcL2);px(1,-22+hy,1,7,hcD);}
      if(H===24){for(var w3=-5;w3<5;w3+=2)px(w3,-19+hy+((w3+5)%4?1:0),1,2,hc);px(-5,-17+hy,10,2,hc);}
      if(H===27){px(5,-15+hy,4,4,hc);px(7,-12+hy,2,5,hc);px(8,-8+hy,1,2,hcD);px(5,-14+hy,1,1,RIB);}
      if(H===29){px(-6,-17+hy,2,2,hc);px(-3,-18+hy,2,2,hc);px(1,-18+hy,2,2,hc);px(4,-17+hy,2,2,hc);px(-6,-14+hy,1,3,hc);px(5,-14+hy,1,3,hc);}
    };
    var sideHat=function(){var ht=HT;
      if(ht===1){px(-5,-17+hy,9,3,"#F5D03C");px(-5,-14+hy,11,1,"#D8B020");px(-3,-17+hy,2,1,"#FFF2A0");}
      if(ht===2){px(-4,-15+hy,8,2,WH);px(-5,-21+hy,9,6,WH);px(-5,-21+hy,1,6,"#D8D8E4");px(-1,-20+hy,1,5,"#D8D8E4");}
      if(ht===3){px(-5,-18+hy,9,4,"#D8303A");px(-8,-14+hy,13,1,"#A0202A");px(-9,-13+hy,3,1,"#A0202A");px(3,-17+hy,1,2,GOLD);}
      if(ht===4){px(-5,-17+hy,9,3,"#22304A");px(-5,-15+hy,9,1,WH);px(2,-14+hy,4,1,BLK);px(3,-17+hy,1,1,GOLD);}
      if(ht===5){px(-3,-21+hy,6,7,BLK);px(-6,-14+hy,12,1,BLK);px(-3,-16+hy,6,1,"#8A2030");}
      if(ht===6){px(-4,-18+hy,8,4,"#8A5A2A");px(-9,-14+hy,18,1,"#6A4018");px(-9,-15+hy,1,1,"#6A4018");px(8,-15+hy,1,1,"#6A4018");px(-4,-15+hy,8,1,"#5A3A22");}
      if(ht===7){px(-6,-14+hy,12,1,"#5B3FA0");px(-4,-16+hy,8,2,"#6B4FB0");px(-4,-18+hy,6,2,"#6B4FB0");px(-4,-20+hy,4,2,"#6B4FB0");px(-5,-22+hy,2,2,"#6B4FB0");px(-1,-17+hy,1,1,GOLD);}
      if(ht===8){px(-4,-16+hy,8,2,GOLD);px(-4,-18+hy,1,2,GOLD);px(-1,-18+hy,1,2,GOLD);px(2,-18+hy,1,2,GOLD);px(0,-16+hy,1,1,"#E8505B");}
      if(ht===9){px(-5,-17+hy,9,3,"#C83040");px(-6,-16+hy,1,2,"#C83040");px(-3,-18+hy,5,1,"#C83040");px(-5,-15+hy,9,1,"#A02030");}
      if(ht===10){px(-5,-17+hy,9,3,"#3A7A3A");px(1,-14+hy,5,1,"#2A5A2A");px(-5,-21+hy,1,5,"#E8505B");px(-6,-22+hy,1,3,"#F08080");}
      if(ht===11){var hd3="#6A4A30";px(-5,-16+hy,9,2,hd3);px(-7,-14+hy,4,10,hd3);px(-5,-5+hy,7,1,hd3);px(3,-15+hy,1,2,hd3);}
      if(ht===12){px(-5,-17+hy,10,10,"#D8303A");px(1,-13+hy,4,3,"#3a3a5a");px(2,-13+hy,2,1,"#8AC8FF");px(-5,-17+hy,10,1,WH);px(-5,-12+hy,1,5,WH);}
      if(ht===13){px(-4,-15+hy,8,1,"#3a3650");px(1,-17+hy,3,3,"#C8C8D8");px(2,-16+hy,1,1,"#6FE0C0");}
      if(ht===16){px(-5,-17+hy,9,3,"#2D4E9B");px(-5,-14+hy,9,1,"#1E3570");px(3,-14+hy,5,1,"#1E3570");}
      if(ht===17){px(-5,-18+hy,10,5,"#B83A3A");px(-5,-14+hy,10,1,"#8A2828");px(-1,-19+hy,2,1,"#D85A5A");}
      if(ht===18){px(-5,-17+hy,9,1,"#26222F");px(-2,-13+hy,3,5,"#26222F");px(-1,-12+hy,1,3,"#3DF2FF");}
      if(ht===19){px(-5,-14+hy,10,2,"#E8505B");px(-7,-13+hy,2,1,"#E8505B");px(-8,-12+hy,1,2,"#E8505B");}
      if(ht===20){px(-4,-15+hy,8,1,"#C9CED8");px(2,-17+hy,2,2,"#F5C518");}
      if(ht===21){px(-4,-12+hy,10,3,"#26222F");px(1,-11+hy,5,1,"#3DF2FF");}
      if(ht===22){px(-2,-16+hy,2,2,"#EDEDF5");px(-3,-18+hy,2,2,"#EDEDF5");px(-3,-19+hy,1,1,"#EDEDF5");}
      if(ht===23){px(-5,-15+hy,10,1,"#4CC38A");px(-4,-16+hy,2,2,"#F28AC0");px(0,-17+hy,2,2,"#F5D03C");px(3,-16+hy,2,2,"#9B7FE0");}
      if(ht===14){var WH1="#4A4A5A",WH2="#666678",WH3="#2C2C38",WB="#F09A2E",WB2="#F5C518",WX="#F5E04A";px(-8,-13+hy,16,1,WH3);px(-6,-14+hy,13,1,WH1);px(-5,-16+hy,10,2,WB);px(-5,-16+hy,10,1,WB2);px(-5,-18+hy,9,2,WH1);px(-5,-20+hy,7,2,WH1);px(-6,-21+hy,5,1,WH1);px(-8,-22+hy,5,1,WH1);px(-10,-23+hy,3,1,WH1);px(-10,-22+hy,1,1,WH3);px(-1,-19+hy,1,1,WX);px(0,-18+hy,1,1,WX);px(1,-19+hy,1,1,WX);px(5,-14+hy,1,1,WX);}
    };
    var backHat=function(){var ht=HT;
      if(ht===1){px(-6,-17+hy,12,3,"#F5D03C");px(-7,-14+hy,14,1,"#D8B020");px(-4,-17+hy,2,1,"#FFF2A0");}
      if(ht===2){px(-5,-15+hy,10,2,WH);px(-6,-21+hy,12,6,WH);px(-6,-21+hy,1,6,"#D8D8E4");px(-3,-20+hy,1,5,"#D8D8E4");px(1,-20+hy,1,5,"#D8D8E4");}
      if(ht===3){px(-6,-18+hy,12,4,"#D8303A");px(-8,-14+hy,16,1,"#A0202A");px(-7,-13+hy,14,1,"#A0202A");}
      if(ht===4){px(-6,-17+hy,12,3,"#22304A");px(-6,-15+hy,12,1,WH);}
      if(ht===5){px(-4,-21+hy,8,7,BLK);px(-7,-14+hy,14,1,BLK);px(-4,-16+hy,8,1,"#8A2030");}
      if(ht===6){px(-4,-18+hy,8,4,"#8A5A2A");px(-9,-14+hy,18,1,"#6A4018");px(-8,-15+hy,2,1,"#6A4018");px(6,-15+hy,2,1,"#6A4018");px(-4,-15+hy,8,1,"#5A3A22");}
      if(ht===7){px(-7,-14+hy,14,1,"#5B3FA0");px(-5,-16+hy,10,2,"#6B4FB0");px(-4,-18+hy,7,2,"#6B4FB0");px(-2,-20+hy,4,2,"#6B4FB0");px(-1,-22+hy,2,2,"#6B4FB0");}
      if(ht===8){px(-5,-16+hy,10,2,GOLD);px(-5,-18+hy,1,2,GOLD);px(-2,-18+hy,1,2,GOLD);px(1,-18+hy,1,2,GOLD);px(4,-18+hy,1,2,GOLD);}
      if(ht===9){px(-5,-17+hy,11,3,"#C83040");px(-3,-18+hy,7,1,"#C83040");px(-5,-15+hy,11,1,"#A02030");}
      if(ht===10){px(-6,-17+hy,12,3,"#3A7A3A");px(-6,-14+hy,12,1,"#2A5A2A");px(-4,-21+hy,1,5,"#E8505B");px(-5,-22+hy,1,3,"#F08080");}
      if(ht===11){var hd4="#6A4A30";px(-6,-16+hy,12,12,hd4);px(-5,-17+hy,10,1,hd4);px(-1,-6+hy,2,2,shade(hd4,-0.2));}
      if(ht===12){px(-6,-17+hy,12,9,"#D8303A");px(-6,-17+hy,12,1,WH);px(-1,-17+hy,2,9,WH);}
      if(ht===14){MIRHAT=!!(st.mir&&BT);try{var WH1="#4A4A5A",WH2="#666678",WH3="#2C2C38",WB="#F09A2E",WB2="#F5C518",WX="#F5E04A";px(-9,-13+hy,18,1,WH3);px(-8,-14+hy,16,1,WH1);px(-6,-16+hy,12,2,WB);px(-5,-18+hy,10,2,WH1);px(-4,-20+hy,8,2,WH1);px(-3,-21+hy,5,1,WH1);px(-5,-22+hy,5,1,WH1);px(-7,-23+hy,3,1,WH1);px(-7,-22+hy,1,1,WH3);}finally{MIRHAT=false;}}
      if(ht===13){px(-6,-15+hy,12,1,"#3a3650");}
      if(ht===16){px(-6,-17+hy,12,3,"#2D4E9B");px(-6,-14+hy,12,1,"#1E3570");px(-2,-15+hy,4,1,"#5a7ac8");}
      if(ht===17){px(-6,-18+hy,12,5,"#B83A3A");px(-6,-14+hy,12,1,"#8A2828");px(-1,-19+hy,2,1,"#D85A5A");}
      if(ht===18){px(-6,-17+hy,12,1,"#26222F");px(-8,-12+hy,2,4,"#26222F");px(6,-12+hy,2,4,"#26222F");}
      if(ht===19){px(-6,-14+hy,12,2,"#E8505B");px(-1,-13+hy,2,3,"#E8505B");px(-2,-10+hy,1,2,"#B83A44");px(1,-10+hy,1,2,"#B83A44");}
      if(ht===20){px(-4,-15+hy,8,1,"#C9CED8");}
      if(ht===21){px(-7,-12+hy,14,2,"#26222F");}
      if(ht===22){px(-7,-16+hy,2,2,"#EDEDF5");px(-8,-18+hy,2,2,"#EDEDF5");px(5,-16+hy,2,2,"#EDEDF5");px(6,-18+hy,2,2,"#EDEDF5");}
      if(ht===23){px(-6,-15+hy,12,1,"#4CC38A");px(-5,-16+hy,2,2,"#9B7FE0");px(-1,-16+hy,2,2,"#F28AC0");px(3,-16+hy,2,2,"#F5D03C");}
    };
    if(D===1){
      /* ---- side: facing right, so the right arm and leg are nearest; the far ones are a shade darker, behind ---- */
      SEC="armL";armB(0,-4.5,aL,nL,dim(armC(nL)),st.bendL);
      var fjx=Math.abs(lL)<0.1&&Math.abs(lR)<0.1&&Math.abs(gL-gR)<0.6?0.5:-0.5;   /* standing still side-on: the far leg sits right behind the near one, so you see one shoe, not a heel poking out behind it */
      SEC="legL";limb(fjx,4,lL,gL,dim(legC(legColsL,gL)),null);if(!st.skates)toe(fjx,4,lL,gL+1,shade(shoe,-0.25),1,2);
      SEC="legR";limb(0.5,4,lR,gR,legC(legColsR,gR),strC(gR));if(!st.skates)toe(0.5,4,lR,gR+1,shoe,1,2);   /* side-on the shoe sits one pixel lower, on the leg's last row, so the toe is on the floor instead of sticking out above it */
      if(st.skates){var ic1=st.skates==="ice";SEC="legL";skate(-0.5,4,lL,gL,ic1);SEC="legR";skate(0.5,4,lR,gR,ic1);}
      SEC="top";
      px(-3,-5,6,10,base);px(-3,-5,1,10,shade(base,-0.25));px(-3,4,6,1,shade(base,-0.25));
      if(T===0||T===4)px(-2,-5,5,1,shade(base,0.25));
      if(T===1)px(-1,-5,3,1,skin);
      if(T===2){px(-5,-7,3,4,tcD);px(-4,-8,2,1,tcD);px(1,1,2,2,tcD);}                 /* hoodie: the hood hanging at the back, the pocket */
      if(T===3)px(2,-5,1,10,WH);
      if(T===4){for(var r4=-4;r4<5;r4+=3)px(-3,r4,6,1,tcL);}
      if(T===5){px(2,-5,1,6,WH);px(2,-4,1,4,dark?"#E8505B":BLK);}
      if(T===6){px(-2,-3,5,8,tc);px(2,-1,1,1,GOLD);px(2,1,1,1,GOLD);}
      if(T===7){px(-3,-1,6,1,"#E8E8F0");px(-3,2,6,1,"#E8E8F0");}
      if(T===8){px(-3,-5,6,1,WH);px(2,-3,1,1,WH);px(2,-1,1,1,WH);}
      if(T===9){px(1,-3,1,1,BLK);px(1,-1,1,1,BLK);px(1,1,1,1,BLK);}
      if(T===10){px(-4,4,4,4,WH);px(0,4,3,3,WH);px(-4,7,4,1,"#C8C8D8");}
      if(T===11){px(-2,-5,3,2,tcD);px(2,-4,1,8,"#C8C8D8");}
      if(T===12){px(2,-5,1,9,WH);px(3,-4,1,1,BLK);}
      if(T===13)px(0,-5,3,1,tcL);
      if(T===14){px(-3,3,6,1,"#5A3A22");px(2,-4,1,1,GOLD);px(2,-2,1,1,GOLD);px(2,0,1,1,GOLD);}
      if(T===15)px(-3,0,6,2,CLOTH[((L.topCol|0)+6)%CLOTH.length]);
      if(T===16)px(-1,-5,4,1,tcL);
      if(T===17){px(-1,-5,1,10,tcD);px(-3,-2,6,1,tcD);px(-3,1,6,1,tcD);px(2,-5,1,10,WH);}
      if(T===19){px(-3,3,6,1,BLK);px(-1,-5,2,1,tcL);px(2,-3,1,1,GOLD);}
      if(T===20)px(-3,1,6,4,skin);
      SEC="bottom";
      if(B===2){px(-4,4,8,3,bc);px(-4,6,8,1,bcD);}
      else if(B===5){px(-4,4,8,4,bc);px(-5,7,10,3,bc);px(-5,9,10,1,bcD);}
      else if(B===8){px(-4,4,8,3,bc);px(-3,4,1,3,bcD);px(0,4,1,3,bcD);px(-4,5,8,1,bcD);}
      else if(B===12){px(-4,4,8,2,bc);px(-4,5,8,1,bcD);}
      else px(-3,4,6,1,bcD);
      if(B===4){px(0,-2,3,6,bc);px(-2,-5,1,4,bc);px(-1,-5,2,1,bc);px(1,-1,1,1,GOLD);}
      SEC="armR";armB(0,-4.5,aR,nR,armC(nR),st.bendR);
      SEC="head";
      px(-4,-14+hy,8,9,skin);px(4,-11+hy,1,2,skin);px(-4,-6+hy,8,1,skD);px(-2,-11+hy,1,2,skD);
      px(2,-11+hy,1,2,"#15121F");
      if(st.mouth)px(3,-8+hy,1,2,"#5A2A2A");else px(3,-8+hy,1,1,skD);
      SEC="hair";if(!PAINT.replaced("hair:"+HR))sideHair();   /* hair redrawn from scratch in the lab (the test hairs): only the painting shows */
      SEC="extra";
      if(EX===1){px(2,-11+hy,3,2,"#111018");px(-1,-11+hy,3,1,"#111018");}
      if(EX===2){px(-4,-16+hy,8,1,"#2A2238");px(-2,-12+hy,3,4,"#2A2238");px(-1,-11+hy,1,2,"#E8505B");}
      if(EX===3&&!HT){px(-4,-17+hy,8,3,"#E8505B");px(-4,-14+hy,8,1,"#B83A44");px(-6,-14+hy,2,1,"#B83A44");px(-7,-13+hy,2,2,"#B83A44");}
      if(EX===4){px(-4,-14+hy,8,2,"#D354A0");}
      if(EX===5){px(-1,-9+hy,6,4,"#15121F");px(4,-9+hy,1,1,"#2E2A3C");px(-4,-10+hy,3,1,"#15121F");}   /* mask */
      SEC="face";
      var wk=HR===0?"#3a2a22":hcD;
      if(FC===1||FC===2||FC===3)px(3,-9+hy,2,1,wk);
      if(FC===2){px(-1,-10+hy,1,4,wk);px(0,-7+hy,5,2,wk);px(3,-8+hy,1,1,st.mouth?"#5A2A2A":skD);}
      if(FC===3)px(3,-7+hy,1,2,wk);
      if(FC===4||FC===5){var gc1=FC===5?GOLD:"#26222F";px(2,-11+hy,2,2,"rgba(190,230,255,.55)");px(1,-12+hy,4,1,gc1);px(-1,-11+hy,3,1,gc1);px(4,-11+hy,1,2,gc1);px(2,-11+hy,1,2,"#15121F");}
      if(FC===6)px(-4,-13+hy,8,1,"#111018");
      if(FC===7){px(2,-9+hy,1,1,"#B06A40");px(3,-8+hy,1,1,"#B06A40");}
      if(FC===8)px(1,-9+hy,2,1,"#F08AA0");
      if(FC===9){var sb3=shade(skin,-0.3);px(0,-7+hy,1,1,sb3);px(2,-7+hy,1,1,sb3);px(1,-6+hy,1,1,sb3);px(3,-6+hy,1,1,sb3);}
      SEC="hat";sideHat();
      PAINT.view("hair:"+HR,1,OX,OY+hy);if(HT===14){SEC="hat";sideHat();}PAINT.view("hat:"+HT,1,OX,OY+hy);PAINT.view("extra:"+EX,1,OX,OY+hy);if(st.snorkel){SEC="hat";px(0,-12+hy,6,4,"#1d2b3a");px(1,-11+hy,4,2,"#9fe4ff");px(3,-11+hy,1,1,"#15121F");px(-5,-12+hy,5,1,"#1d2b3a");px(-3,-20+hy,2,11,"#F5C518");px(-3,-21+hy,2,1,"#E8505B");px(-2,-18+hy,1,8,"#c99a10");px(-1,-9+hy,6,1,"#F5C518");}
    }else{
      /* ---- back: the arms and legs swap sides, no face, the hair covers the back of the head ---- */
      SEC="legL";legK(2.5,4,-lL,gL,legC(legColsL,gL),strC(gL),1);if(!st.skates)toe(2.5,4,-lL,gL,shoe,1,1);SEC="legR";legK(BT?-2:-2.5,4,-lR,gR,BT?dimF(legC(legColsR,gR)):legC(legColsR,gR),strC(gR),-1);if(!st.skates)toe(BT?-2:-2.5,4,-lR,gR,shoe,BT?1:-1,1);   /* turned three-quarters away: both toes point the way they're heading */
      if(st.skates){var ic2=st.skates==="ice";SEC="legL";skate(2.5,4,-lL,gL,ic2);SEC="legR";skate(-2.5,4,-lR,gR,ic2);}
      /* from behind, the arms are on the far side of the body: drawn first, so the back covers them where they cross it */
      SEC="armL";armB(6.5,-4.5,-aL,nL,armC(nL),-(st.bendL||0));SEC="armR";armB(BT?-5.5:-6.5,-4.5,-aR,nR,BT?dimF(armC(nR)):armC(nR),-(st.bendR||0));
      SEC="top";
      px(-5,-5,10,10,base);px(-5,-5,1,10,shade(base,-0.25));px(-5,4,10,1,shade(base,-0.25));
      if(T===0||T===4)px(-5,-5,10,1,shade(base,0.25));
      if(T===1){px(-5,-5,2,1,skin);px(3,-5,2,1,skin);px(-2,-5,4,1,skin);}
      if(T===2){px(-4,-6,8,4,tcD);px(-3,-2,6,1,shade(tc,-0.4));}                   /* the hood lying on the back */
      if(T===4){for(var r5=-4;r5<5;r5+=3)px(-5,r5,10,1,tcL);}
      if(T===6)px(-1,-1,2,4,shade(tc,-0.2));
      if(T===7){px(-5,-1,10,1,"#E8E8F0");px(-5,2,10,1,"#E8E8F0");px(-3,-5,1,4,"#E8E8F0");px(2,-5,1,4,"#E8E8F0");}
      if(T===8){px(-5,-5,10,1,WH);px(-3,-3,2,4,WH);px(1,-3,2,4,WH);}                /* the number on the back */
      if(T===10){px(-6,4,12,4,WH);px(-6,7,12,1,"#C8C8D8");px(0,4,1,4,"#C8C8D8");}
      if(T===11)px(-5,-5,10,2,tcD);
      if(T===13)px(-3,-5,6,1,tcL);
      if(T===14)px(-5,3,10,1,"#5A3A22");
      if(T===15){px(-5,0,10,2,CLOTH[((L.topCol|0)+6)%CLOTH.length]);px(-1,2,2,3,CLOTH[((L.topCol|0)+6)%CLOTH.length]);}
      if(T===16)px(-3,-5,6,1,tcL);
      if(T===17){for(var fl2=-5;fl2<5;fl2+=3)px(fl2,-5,1,10,tcD);for(var fr3=-4;fr3<5;fr3+=3)px(-5,fr3,10,1,tcD);}
      if(T===18){px(-3,-3,6,1,WH);px(-2,-1,4,1,WH);}                                /* tour dates */
      if(T===19){px(-5,3,10,1,BLK);px(-5,-5,2,1,tcL);px(3,-5,2,1,tcL);}
      if(T===20)px(-5,1,10,4,skin);
      SEC="bottom";
      if(B===2){px(-6,4,12,3,bc);px(-6,6,12,1,bcD);}
      else if(B===5){px(-6,4,12,4,bc);px(-7,7,14,3,bc);px(-7,9,14,1,bcD);}
      else if(B===8){px(-6,4,12,3,bc);for(var kt2=-5;kt2<6;kt2+=3)px(kt2,4,1,3,bcD);px(-6,5,12,1,bcD);}
      else if(B===12){px(-6,4,12,2,bc);px(-6,5,12,1,bcD);}
      else px(-5,4,10,1,bcD);
      if(B===4){px(-4,-5,1,2,bc);px(3,-5,1,2,bc);px(-3,-3,1,1,bc);px(2,-3,1,1,bc);px(-2,-2,4,2,bc);px(-3,0,6,4,bc);}   /* overall straps crossing */
      if(st.butt&&B!==5){   /* the butt stuck out (Shake it): two rounded cheeks in the trouser colour, wider than the hips, the bigger
                               the further out; bj bounces one cheek up a pixel. Drawn over the shirt hem so it reads from behind */
        var bw=6+(st.butt>0.95?1:0),bh=4+(st.butt>1.15?1:0),y0=2,bHi=shade(bc,0.22);
        var bsx=Math.max(-3,Math.min(3,Math.round(st.bsx||0))),bsy=Math.max(-2,Math.min(2,Math.round(st.bsy||0)));y0+=bsy;
        [-1,1].forEach(function(sd){var yo=y0-((st.bj||0)===sd?1:0),x0=(sd<0?-bw:0)+bsx;
          px(x0+(sd<0?1:0),yo,bw-1,1,bc);px(x0,yo+1,bw,bh-2,bc);px(x0+(sd<0?1:0),yo+bh-1,bw-1,1,bcD);   /* rounded corners on the outside */
          px(sd<0?x0+1:x0+bw-2,yo+1,1,1,bHi);px(sd<0?x0:x0+bw-1,yo+bh-2,1,1,bcD);});
        px(bsx,y0+1,1,bh-1,bcD);px(bsx-1,y0+2,1,bh-2,bcD);   /* the crease */
        px(-5,1,10,1,shade(base,-0.25));}   /* the shirt hem sitting on top */
      SEC="head";
      px(-5,-14+hy,10,9,skin);px(-5,-14+hy,1,9,skD);px(-5,-6+hy,10,1,skD);
      px(-6,-11+hy,1,2,skin);px(5,-11+hy,1,2,skin);                                 /* ears */
      SEC="hair";MIRHAT=!!(st.mir&&BT);if(!PAINT.replaced("hair:"+HR))backHair();MIRHAT=false;   /* back three-quarter turned left: the hair keeps its own sides (a side tail stays on its side) */if(BT){SEC="head";px(2,-12+hy,2,5,skin);px(4,-11+hy,1,3,skD);px(3,-11+hy,1,1,"#15121F");SEC="top";px(-5,-5,3,10,tcD);}
      SEC="extra";
      if(EX===1){px(-6,-11+hy,1,1,"#111018");px(5,-11+hy,1,1,"#111018");}
      if(EX===2){px(-6,-16+hy,12,1,"#2A2238");px(-7,-12+hy,2,4,"#2A2238");px(5,-12+hy,2,4,"#2A2238");}
      if(EX===3&&!HT){px(-5,-17+hy,10,3,"#E8505B");px(-5,-14+hy,10,1,"#B83A44");px(-1,-14+hy,2,2,"#B83A44");px(-2,-12+hy,1,2,"#B83A44");px(1,-12+hy,1,2,"#B83A44");}
      if(EX===4)px(-5,-14+hy,10,2,"#D354A0");
      if(EX===5){px(-6,-10+hy,12,1,"#15121F");px(-1,-10+hy,2,3,"#15121F");}   /* mask: the knot at the back */
      SEC="hat";backHat();
      PAINT.view("hair:"+HR,2,OX,OY+hy);if(HT===14){SEC="hat";backHat();}PAINT.view("hat:"+HT,2,OX,OY+hy);if(st.snorkel){SEC="hat";px(-6,-11+hy,12,1,"#1d2b3a");px(5,-20+hy,2,11,"#F5C518");px(5,-21+hy,2,1,"#E8505B");px(6,-18+hy,1,8,"#c99a10");}
    }
    /* seen side on, a bowed head (headbanging, nodding) pitches forward over the chest, the shoulders leaning in after it:
       the head shifts forward and the chest half as far, in whole pixels (from the front it just drops) */
    if(D===1&&hd){var hxs=Math.round(hd>0?hd*4:hd*2),lns=Math.round(hxs*0.5),hr=OY-5+Math.round(Math.max(0,hd)*3);
      if(hxs){var ia=sg.getImageData(0,0,CWD,hr);sg.clearRect(0,0,CWD,hr);sg.putImageData(ia,hxs,0);}
      if(lns){var ib=sg.getImageData(0,hr,CWD,8);sg.clearRect(0,hr,CWD,8);sg.putImageData(ib,lns,hr);}}
    }else{
    if(FT){SEC="legR";legK(1.5,4,lR,gR,dimF(legC(legColsR,gR)),strC(gR),1);if(!st.skates)toe(1.5,4,lR,gR,shade(shoe,-0.25),1,1);}   /* three-quarter: the far leg tucked in behind the near one */
    SEC="legL";legK(-2.5,4,lL,gL,legC(legColsL,gL),strC(gL),-1,FT?null:st.kneeL);if(!st.skates)toe(-2.5,4,lL,gL,shoe,FT?1:-1,1);if(!FT){SEC="legR";legK(2.5,4,lR,gR,legC(legColsR,gR),strC(gR),1,st.kneeR);if(!st.skates)toe(2.5,4,lR,gR,shoe,1,1);}
    if(st.skates){var ic=st.skates==="ice";SEC="legL";skate(-2.5,4,lL,gL,ic);SEC="legR";skate(2.5,4,lR,gR,ic);}
    var nL0=Math.max(3,Math.min(9,st.lenL||9)),nR0=Math.max(3,Math.min(9,st.lenR||9));
    if(FT){var SHORT0={0:1,4:1,7:1,8:1,13:1,18:1,20:1},T0=L.top|0,slv0=L.top===1?0:SHORT0[T0]?3:7.5,at0=L.top===3?tcD:T0===6||T0===9||T0===10?WH0:T0===7?"#5A5670":tc,WH0="#EDEDF5";
      at0=L.top===3?tcD:T0===6||T0===9||T0===10?WH0:T0===7?"#5A5670":tc;SEC="armR";armB(4.5,-4.5,aR,nR0,dimF(slv0?[[Math.min(slv0,nR0-2)*nR0/9+0.01,at0],[nR0,skin]]:[[nR0,skin]]),st.bendR);}   /* three-quarter: the far arm goes behind the body */
    SEC="top";
    /* torso */
    px(-5,-5,10,10,tc);
    if(L.top===4){for(var r=-4;r<5;r+=3)px(-5,r,10,1,tcL);}
    if(L.top===3){px(-1,-5,2,10,"#EDEDF5");px(-2,-5,1,10,tcD);px(1,-5,1,10,tcD);}
    if(L.top===21){px(-2,-5,4,10,"#9FD4F2");px(0,-4,1,8,"#3A62B8");px(-3,-5,1,10,tcD);px(2,-5,1,10,tcD);px(-4,-6,2,2,tcL);px(2,-6,2,2,tcL);px(-2,-5,4,1,"#C8E8FA");}   /* open coat over a light blue shirt */
    if(L.top===2){px(-3,1,6,2,tcD);}
    if(L.top===1){px(-5,-5,2,1,skin);px(3,-5,2,1,skin);px(-2,-5,4,1,skin);}
    px(4,-5,1,10,tcD);px(-5,4,10,1,tcD);                                   /* shading */
    if(L.top===0||L.top===4)px(-5,-5,10,1,tcL);
    var T=L.top|0,WH="#EDEDF5",BLK="#15121F",GOLD="#E0B850",dark=rgb(tc)[0]+rgb(tc)[1]+rgb(tc)[2]<250;
    if(T===5){px(-2,-5,4,6,WH);px(0,-4,1,5,dark?"#E8505B":BLK);px(-2,-5,1,5,tcD);px(1,-5,1,5,tcD);px(-1,2,1,1,tcD);px(-1,0,1,1,tcD);}   /* suit: shirt, tie, lapels */
    if(T===6){px(-5,-5,10,10,WH);px(-5,-3,4,8,tc);px(1,-3,4,8,tc);px(-1,-5,2,2,WH);px(-2,-1,1,1,GOLD);px(-2,1,1,1,GOLD);px(4,-3,1,8,tcD);}   /* waistcoat over a shirt */
    if(T===7){px(-5,-1,10,1,"#E8E8F0");px(-5,2,10,1,"#E8E8F0");px(-3,-5,1,4,"#E8E8F0");px(2,-5,1,4,"#E8E8F0");}   /* hi-vis: reflective stripes */
    if(T===8){px(0,-5,1,10,tcL);for(var jb=-4;jb<4;jb+=2)px(0,jb,1,1,WH);px(-5,-5,10,1,WH);px(-3,-2,2,3,WH);px(2,-2,2,3,WH);}   /* baseball jersey: buttons, number */
    if(T===9){px(-5,-5,10,10,WH);px(-3,-5,6,1,"#D8D8E4");for(var cb=-3;cb<3;cb+=2){px(-2,cb,1,1,BLK);px(1,cb,1,1,BLK);}px(4,-5,1,10,"#C8C8D8");}   /* chef coat */
    if(T===10){px(-5,-5,10,10,WH);px(-1,-5,2,10,tc);px(-2,-5,1,10,"#C8C8D8");px(1,-5,1,10,"#C8C8D8");px(-4,0,2,1,"#C8C8D8");px(-6,4,4,4,WH);px(2,4,4,4,WH);px(-6,7,4,1,"#C8C8D8");px(2,7,4,1,"#C8C8D8");}   /* lab coat, long */
    if(T===11){px(-5,-5,3,2,tcD);px(2,-5,3,2,tcD);for(var zz=0;zz<9;zz++)px(-1+Math.round(zz*0.25),-4+zz,1,1,"#C8C8D8");px(-4,1,2,1,tcL);}   /* leather jacket: collar, zip */
    if(T===12){px(-2,-5,4,9,WH);px(-2,-4,4,1,BLK);px(-1,-5,2,2,BLK);px(-3,-5,1,7,tcD);px(2,-5,1,7,tcD);px(-1,0,1,1,BLK);px(-1,2,1,1,BLK);}   /* tuxedo: bow tie */
    if(T===13){px(-3,-5,2,1,tcL);px(1,-5,2,1,tcL);px(0,-4,1,2,tcD);}   /* polo collar */
    if(T===14){px(-1,-5,2,9,tcD);for(var lc=-4;lc<4;lc+=2)px(-1,lc,2,1,GOLD);px(-5,3,10,1,"#5A3A22");px(-1,3,2,1,GOLD);}   /* doublet: laced, belted */
    if(T===15){for(var rw=0;rw<9;rw++)px(-5+Math.round(rw*0.6),-5+rw,2,1,tcL);px(-5,0,10,2,CLOTH[((L.topCol|0)+6)%CLOTH.length]);}   /* robe: wrapped, a sash */
    if(T===16){px(-3,-5,6,1,tcD);px(-3,-5,6,1,tcL);}   /* turtleneck */
    if(T===17){for(var fl=-5;fl<5;fl+=3)px(fl,-5,1,10,tcD);for(var fr2=-4;fr2<5;fr2+=3)px(-5,fr2,10,1,tcD);px(-1,-5,2,10,WH);}   /* flannel, open over a tee */
    if(T===18){px(-2,-3,4,3,WH);px(-1,0,2,1,WH);px(-2,-2,1,1,BLK);px(1,-2,1,1,BLK);}   /* band tee: a skull */
    if(T===19){px(-3,-3,2,2,GOLD);px(1,-3,3,1,tcD);px(-5,-5,2,1,tcL);px(3,-5,2,1,tcL);px(-5,3,10,1,BLK);px(-1,3,2,1,GOLD);}   /* uniform: badge, epaulettes, belt */
    if(T===20){px(-5,1,10,4,skin);px(4,1,1,4,skD);px(-1,2,1,1,skD);}   /* crop top: the midriff */
    SEC="bottom";
    /* bottoms: the waistband, or a skirt */
    if(L.bottom===2){px(-6,4,12,3,bc);px(-6,6,12,1,bcD);}
    else if(L.bottom===5){px(-6,4,12,4,bc);px(-7,7,14,3,bc);px(-7,9,14,1,bcD);px(4,4,2,6,bcD);}   /* long dress, down past the knees */
    else if(L.bottom===8){px(-6,4,12,3,bc);for(var kt=-5;kt<6;kt+=3)px(kt,4,1,3,bcD);px(-6,5,12,1,bcD);}   /* kilt: plaid */
    else if(L.bottom===12){px(-6,4,12,2,bc);px(-6,5,12,1,bcD);}   /* mini skirt */
    else px(-5,4,10,1,bcD);
    if(L.bottom===4){px(-3,-2,6,6,bc);px(-4,-5,1,4,bc);px(3,-5,1,4,bc);px(-3,-1,1,1,GOLD);px(2,-1,1,1,GOLD);px(-1,0,2,2,bcD);}   /* overalls: the bib and straps */
    /* arms */
    var SHORT={0:1,4:1,7:1,8:1,13:1,18:1,20:1};
    var sleeve=L.top===1?0:SHORT[T]?3:7.5,armTop=L.top===3?tcD:T===6||T===9||T===10?WH:T===7?"#5A5670":T===12?tc:tc;
    /* an arm can be drawn shorter: reaching toward you (holding an instrument up to the mouth) */
    function armC(n){return sleeve?[[Math.min(sleeve,n-2)*n/9+0.01,armTop],[n,skin]]:[[n,skin]];}
    var nL=Math.max(3,Math.min(9,st.lenL||9)),nR=Math.max(3,Math.min(9,st.lenR||9));
    if(FT){SEC="top";px(2,-5,3,10,tcD);px(4,-5,1,10,shade(tcD,-0.2));}   /* three-quarter: the far side of the body turned away, in shadow */
    SEC="armL";armB(-6.5,-4.5,aL,nL,armC(nL),st.bendL);if(!FT){SEC="armR";armB(6.5,-4.5,aR,nR,armC(nR),st.bendR);}
    SEC="head";
    /* head */
    px(-5,-14+hy,10,9,skin);px(4,-14+hy,1,9,skD);px(-5,-6+hy,10,1,skD);
    if(FT){px(-6,-11+hy,1,3,skD);px(-5,-14+hy,1,8,skD);}   /* turned: the ear, and the side of the head */
    /* face: eyes, and an open mouth when singing or hitting a step (turned: the face sits a pixel to the side, an ear shows) */
    px(-3+FT*2,-11+hy,1,2,"#15121F");px(2+FT,-11+hy,1,2,"#15121F");   /* three-quarter: the face turns two pixels toward where they look, the far eye close to the edge */
    if(st.mouth)px(-1+FT*2,-8+hy,2,2,"#5A2A2A");else px(-1+FT*2,-8+hy,2,1,skD);if(FT){px(-4,-14+hy,1,8,skD);}

    SEC="hair";MIRHAT=!!(st.mir&&FT);
    /* hair */
    var hair=L.hair;
    if(hair===1||hair===2||hair===3||hair===6){px(-5,-15+hy,10,3,hc);if(!(FT&&MIRHAT))px(-5,-12+hy,1,2,hc);if(!FT||MIRHAT)px(4,-12+hy,1,2,hc);px(-5,-15+hy,10,1,hcD);}   /* turned three-quarter: no tuft on the face side, by the eye */
    if(hair===2){for(var sx=-5;sx<5;sx+=2)px(sx,-17+hy,1,2,hc);px(-4,-16+hy,8,1,hc);}
    if(hair===4){px(-1,-19+hy,2,5,hc);px(-1,-19+hy,1,5,hcD);}
    if(hair===5){px(-6,-16+hy,12,3,hc);}
    if(hair===6){TAILDX=tailDX(6,135);TAILHIDE=FT;px(5,-13+hy,2,6,hc);px(5,-7+hy,2,1,hcD);TAILDX=0;TAILHIDE=false;}   /* the ponytail: it goes round behind the head as they turn */
    if(hair===7){px(-6,-17+hy,12,4,hc);px(-6,-14+hy,12,1,shade(hc,0.35));px(-5,-18+hy,10,1,hc);px(-1,-19+hy,2,1,shade(hc,0.35));}
    /* the newer styles: the top of the head (and anything over the face) */
    function cap(){px(-5,-15+hy,10,3,hc);if(!(FT&&MIRHAT))px(-5,-12+hy,1,2,hc);if(!FT||MIRHAT)px(4,-12+hy,1,2,hc);px(-5,-15+hy,10,1,hcD);}
    var RIB="#E8505B";
    if(hair===8){px(-4,-17+hy,8,1,hc);px(-5,-16+hy,10,3,hc);px(-6,-15+hy,2,9,hc);px(4,-15+hy,2,9,hc);px(-4,-13+hy,4,1,hc);px(-6,-7+hy,2,1,hcD);px(4,-7+hy,2,1,hcD);px(-3,-16+hy,4,1,hcL);}   /* bob */
    if(hair===9){cap();px(-5,-13+hy,10,2,hc);px(-6,-14+hy,1,9,hc);px(5,-14+hy,1,9,hc);px(-5,-12+hy,10,1,hcD);px(-3,-15+hy,3,1,hcL);}   /* bangs: a straight fringe */
    if(hair===10){px(-5,-15+hy,10,2,hc);px(-5,-15+hy,10,1,hcD);px(-5,-13+hy,1,1,hc);px(4,-13+hy,1,1,hc);px(-3,-18+hy,6,3,hc);px(-2,-19+hy,4,1,hc);px(-1,-19+hy,2,1,hcL);px(-3,-16+hy,6,1,hcD);}   /* bun on top */
    if(hair===11){cap();px(-4,-13+hy,8,1,hc);px(-7,-13+hy,1,1,RIB);px(6,-13+hy,1,1,RIB);}   /* pigtails: the ties */
    if(hair===12){cap();px(-5,-13+hy,5,1,hc);px(4,-13+hy,2,3,hc);for(var bk=0;bk<6;bk++)px(4+(bk%2),-10+bk*2+hy,2,2,bk%2?hcD:hc);px(4,2+hy,2,1,RIB);px(4,3+hy,2,1,hc);}   /* a braid over the shoulder */
    if(hair===13){px(-6,-17+hy,12,3,hc);px(-6,-14+hy,2,3,hc);px(4,-14+hy,2,3,hc);px(-4,-14+hy,2,1,hc);px(1,-14+hy,3,1,hc);for(var ck=-5;ck<6;ck+=3)px(ck,-16+hy,1,1,hcD);}   /* curly: curls over the forehead */
    if(hair===14){cap();px(-5,-14+hy,6,2,hc);px(-5,-12+hy,4,2,hc);px(-6,-14+hy,1,9,hc);px(1,-15+hy,3,1,hcL);px(-5,-11+hy,3,1,hcD);}   /* side swoop over one eye */
    if(hair===15){cap();px(-1,-15+hy,1,1,shade(hc,-0.45));px(-6,-13+hy,1,6,hc);px(5,-13+hy,1,6,hc);px(-4,-15+hy,2,1,hcL);}   /* long waves: parted */
    if(hair===16){px(-5,-15+hy,10,2,hc);px(-5,-15+hy,10,1,hcD);px(-5,-13+hy,6,1,hc);px(-5,-12+hy,3,1,hc);px(4,-13+hy,1,2,hc);px(1,-16+hy,3,1,hc);}   /* pixie */
    if(hair===17){var bz=shade(hc,-0.1);px(-5,-15+hy,10,2,bz);for(var bx2=-5;bx2<5;bx2+=2)px(bx2,-14+hy,1,1,hcL);px(-5,-13+hy,1,1,bz);px(4,-13+hy,1,1,bz);}   /* buzz cut */
    if(hair===18){px(-5,-17+hy,10,1,hc);px(-6,-16+hy,12,4,hc);px(-6,-12+hy,1,3,hc);px(5,-12+hy,1,3,hc);px(-6,-13+hy,12,1,hcD);px(-3,-16+hy,4,1,hcL);}   /* bowl cut */
    if(hair===19){cap();px(-4,-17+hy,7,2,hc);px(-2,-18+hy,5,1,hc);px(2,-17+hy,3,1,hcL);px(-1,-18+hy,2,1,hcL);}   /* quiff, swept up and back */
    if(hair===20){cap();px(-5,-17+hy,1,2,hc);px(-3,-18+hy,2,3,hc);px(0,-17+hy,2,2,hc);px(3,-18+hy,1,3,hc);px(-4,-13+hy,1,2,hc);px(-1,-13+hy,2,2,hc);px(2,-13+hy,1,1,hc);px(-6,-13+hy,1,4,hc);px(5,-13+hy,1,4,hc);}   /* messy */
    if(hair===21){cap();px(-1,-15+hy,1,2,shade(hc,-0.45));px(-6,-13+hy,2,8,hc);px(4,-13+hy,2,8,hc);}   /* shoulder length, centre part */
    if(hair===22){px(-5,-15+hy,10,2,hc);px(-5,-15+hy,10,1,hcD);px(-5,-13+hy,1,1,hc);px(4,-13+hy,1,1,hc);TAILDX=tailDX(2,135);px(1,-17+hy,2,2,hc);px(1,-17+hy,2,1,RIB);TAILDX=0;}   /* high ponytail: pulled back, tied at the crown */
    if(hair===23){   /* flame spikes: swept straight up in a tall flame, a sharp widow's peak */
      px(-5,-15+hy,10,2,hc);px(-5,-13+hy,1,2,hc);px(4,-13+hy,1,2,hc);px(-1,-13+hy,2,1,hc);px(-6,-18+hy,2,4,hc);px(-4,-21+hy,2,7,hc);px(-2,-23+hy,2,9,hc);px(0,-23+hy,2,9,hc);px(2,-21+hy,2,7,hc);px(4,-18+hy,2,4,hc);
      px(-7,-17+hy,1,2,hc);px(6,-17+hy,1,2,hc);px(-3,-20+hy,1,5,hcD);px(1,-22+hy,1,7,hcD);px(3,-19+hy,1,4,hcD);px(-1,-22+hy,1,3,hcL);px(-5,-15+hy,10,1,hcD);}
    if(hair===24){   /* widow's peak: shorter spikes swept back */
      px(-5,-17+hy,10,4,hc);px(-5,-13+hy,1,2,hc);px(4,-13+hy,1,2,hc);px(-1,-13+hy,2,1,hc);px(-2,-12+hy,1,0,hc);
      for(var wp=-5;wp<5;wp+=2)px(wp,-19+hy+((wp+5)%4?1:0),1,2,hc);px(-6,-16+hy,1,2,hc);px(5,-16+hy,1,2,hc);px(-3,-17+hy,6,1,hcL);px(-5,-14+hy,10,1,hcD);}
    if(hair===25){   /* long locks: a full fringe, locks down each side of the face, long behind */
      cap();px(-5,-13+hy,10,2,hc);px(-3,-12+hy,1,1,skin);px(1,-12+hy,1,1,skin);px(-6,-13+hy,1,11,hc);px(5,-13+hy,1,11,hc);px(-6,-3+hy,1,1,hcD);px(5,-3+hy,1,1,hcD);px(-2,-15+hy,3,1,hcL);}
    if(hair===26){px(-4,-17+hy,8,1,hc);px(-5,-16+hy,10,3,hc);px(-6,-15+hy,2,9,hc);px(4,-15+hy,2,9,hc);px(-5,-13+hy,10,1,hc);px(-6,-7+hy,2,1,hcD);px(4,-7+hy,2,1,hcD);px(-5,-15+hy,10,1,"#E8505B");px(-6,-14+hy,1,1,"#E8505B");px(5,-14+hy,1,1,"#E8505B");}   /* bob with a headband */
    if(hair===27){cap();px(-4,-17+hy,2,2,hc);px(0,-17+hy,2,2,hc);px(3,-16+hy,2,1,hc);px(-4,-13+hy,3,1,hc);px(1,-13+hy,2,1,hc);TAILDX=tailDX(-8,-110);TAILHIDE=FT;px(-9,-15+hy,4,4,hc);px(-10,-12+hy,2,5,hc);px(-9,-8+hy,1,2,hcD);px(-6,-14+hy,1,1,"#E8505B");TAILDX=0;TAILHIDE=false;}   /* messy side tail */
    if(hair===28){   /* fluffy mop: big messy volume, strands falling over the eyes */
      px(-7,-18+hy,14,5,hc);px(-6,-19+hy,4,1,hc);px(1,-19+hy,4,1,hc);px(-8,-17+hy,1,3,hc);px(7,-16+hy,1,3,hc);px(-9,-15+hy,1,1,hc);px(8,-14+hy,1,1,hc);
      px(-7,-13+hy,2,5,hc);px(5,-13+hy,2,5,hc);px(-4,-13+hy,2,2,hc);px(-4,-11+hy,1,1,hc);px(-1,-13+hy,2,2,hc);px(2,-13+hy,2,1,hc);px(3,-12+hy,1,2,hc);
      px(-5,-17+hy,1,2,hcD);px(0,-18+hy,1,3,hcD);px(4,-17+hy,1,2,hcD);px(-3,-18+hy,2,1,hcL);}
    if(hair===30){   /* swept mop: a big rounded mop, the fringe swept across the brow */
      px(-7,-19+hy,14,6,hc);px(-6,-20+hy,12,1,hc);px(-4,-21+hy,7,1,hc);px(-8,-17+hy,1,5,hc);px(7,-17+hy,1,5,hc);
      px(-7,-13+hy,2,5,hc);px(5,-13+hy,2,5,hc);px(-5,-13+hy,8,1,hc);px(-5,-12+hy,4,1,hc);px(3,-13+hy,2,2,hc);
      px(-7,-9+hy,2,1,hcD);px(5,-9+hy,2,1,hcD);px(-2,-17+hy,6,1,hcD);px(2,-16+hy,3,1,hcD);px(-4,-20+hy,5,1,hcL);px(-6,-18+hy,2,1,hcL);}
    if(hair===31){   /* crew cut: close to the head, a short fringe swept across */
      px(-5,-18+hy,10,1,hc);px(-6,-17+hy,12,3,hc);px(-6,-14+hy,1,3,hc);px(5,-14+hy,1,3,hc);px(-5,-14+hy,8,1,hc);px(-4,-13+hy,3,1,hc);
      px(-1,-16+hy,4,1,hcD);px(-6,-12+hy,1,1,hcD);px(5,-12+hy,1,1,hcD);px(-3,-18+hy,4,1,hcL);}
    if(hair===29){px(-5,-16+hy,10,3,hc);px(-6,-17+hy,2,2,hc);px(-3,-18+hy,2,2,hc);px(1,-18+hy,2,2,hc);px(4,-17+hy,2,2,hc);px(-6,-14+hy,1,3,hc);px(5,-14+hy,1,3,hc);px(-4,-13+hy,2,1,hc);px(1,-13+hy,1,1,hc);px(3,-13+hy,1,2,hc);px(-2,-16+hy,1,1,hcD);px(2,-16+hy,1,1,hcD);}   /* wild crop: short and sticking out every way */
    /* headbanging: bowed right down, the hair hangs over the face; flung back up, it flies */
    if(hd>0.55&&hair!==0&&hair!==4&&hair!==17){px(-5,-13+hy,10,6,hc);px(-6,-12+hy,1,6,hc);px(5,-12+hy,1,6,hc);px(-5,-7+hy,10,1,hcD);}
    if(hd<-0.3&&hair!==0){px(-5,-19,2,3,hc);px(-1,-20,2,4,hc);px(3,-19,2,3,hc);px(-7,-17,2,2,hc);px(5,-17,2,2,hc);}
    /* the hair windmill: a long sweep of hair whipping round the head in a circle (with a fainter trail behind it) */
    if(st.swing!==undefined&&st.swing!==null&&hair!==0&&D!==1){var sw0=st.swing,hcx=0,hcy=-12+hy;
      for(var tr=2;tr>=0;tr--){var a5=sw0-tr*0.45,cl5=tr===0?hc:tr===1?hcD:shade(hc,-0.35);for(var r5=4;r5<=(tr===0?12:9);r5+=2){var w5=tr===0?3:2;px(Math.round(hcx+Math.cos(a5)*r5)-1,Math.round(hcy+Math.sin(a5)*r5)-1,w5,w5,cl5);}}}
    MIRHAT=false;TAILDX=0;SEC="extra";
    /* extras */
    var ex=L.extra;
    if(ex===1){px(-4,-11+hy,8,2,"#111018");}
    if(ex===2){px(-6,-16+hy,12,1,"#2A2238");px(-7,-12+hy,2,4,"#2A2238");px(5,-12+hy,2,4,"#2A2238");px(-7,-11+hy,1,2,"#E8505B");px(6,-11+hy,1,2,"#E8505B");}
    if(ex===3&&!HT){px(-5,-17+hy,10,3,"#E8505B");px(-5,-14+hy,10,1,"#B83A44");px(-8,-14+hy,4,1,"#B83A44");}
    if(ex===4){px(-5,-14+hy,10,2,"#D354A0");px(-6,-13+hy,1,3,"#D354A0");}
    if(st.band){px(-6,-14+hy,12,2,"#3a62c9");px(-6,-13+hy,12,1,"#2a4a9a");px(5,-13+hy,2,3,"#3a62c9");}   /* a sweatband round the head (the Carlton's jump on it) */
    if(ex===5){px(-5,-9+hy,10,4,"#15121F");px(-5,-9+hy,10,1,"#2E2A3C");px(-6,-10+hy,1,2,"#15121F");px(5,-10+hy,1,2,"#15121F");}   /* mask over the nose and mouth */
    SEC="face";
    /* face */
    var fc=L.face|0,whisk=hair===0?"#3a2a22":hcD;
    if(fc===1||fc===2||fc===3)px(-2,-9+hy,4,1,whisk);                                           /* moustache */
    if(fc===2){px(-5,-10+hy,1,4,whisk);px(4,-10+hy,1,4,whisk);px(-4,-7+hy,8,2,whisk);px(-1,-8+hy,2,1,st.mouth?"#5A2A2A":skD);}   /* beard */
    if(fc===3)px(-1,-7+hy,2,2,whisk);                                                          /* goatee */
    if(fc===4||fc===5){var gc=fc===5?GOLD:"#26222F",lens="rgba(190,230,255,.55)";   /* glasses: two frames with the eyes showing through (round: the corners off) */
      [[-5,-3],[0,2]].forEach(function(gg){var gx=gg[0];px(gx+1,-11+hy,3,2,lens);px(gx,-12+hy,5,1,gc);px(gx,-9+hy,5,1,gc);px(gx,-12+hy,1,4,gc);px(gx+4,-12+hy,1,4,gc);px(gg[1],-11+hy,1,2,"#15121F");
        px(gx,-12+hy,1,1,skin);px(gx+4,-12+hy,1,1,skin);px(gx,-9+hy,1,1,skin);px(gx+4,-9+hy,1,1,skin);
        if(fc===4){px(gx+1,-9+hy,3,1,skin);px(gx,-11+hy,1,2,gc);px(gx+4,-11+hy,1,2,gc);}});}   /* plain glasses: the frame just round the top and sides */
    if(fc===6){px(1,-12+hy,3,3,"#111018");px(-5,-13+hy,10,1,"#111018");}                     /* eye patch */
    if(fc===7){px(-4,-9+hy,1,1,"#B06A40");px(-3,-8+hy,1,1,"#B06A40");px(2,-9+hy,1,1,"#B06A40");px(3,-8+hy,1,1,"#B06A40");}   /* freckles */
    if(fc===8){px(-4,-9+hy,2,1,"#F08AA0");px(2,-9+hy,2,1,"#F08AA0");}                         /* blush */
    if(fc===9){var sb2=shade(skin,-0.3);for(var sx2=-4;sx2<4;sx2+=2){px(sx2,-7+hy,1,1,sb2);px(sx2+1,-6+hy,1,1,sb2);}px(-5,-9+hy,1,1,sb2);px(4,-9+hy,1,1,sb2);}   /* stubble */
    SEC="hat";
    /* hats */
    var ht=L.hat|0;
    if(ht===1){px(-6,-17+hy,12,3,"#F5D03C");px(-7,-14+hy,14,1,"#D8B020");px(-1,-18+hy,2,1,"#F5D03C");px(-4,-17+hy,2,1,"#FFF2A0");}   /* hard hat */
    if(ht===2){px(-5,-15+hy,10,2,WH);px(-6,-21+hy,12,6,WH);px(-6,-21+hy,1,6,"#D8D8E4");px(-3,-20+hy,1,5,"#D8D8E4");px(1,-20+hy,1,5,"#D8D8E4");}   /* chef hat */
    if(ht===3){px(-6,-18+hy,12,4,"#D8303A");px(-8,-14+hy,16,1,"#A0202A");px(-2,-17+hy,4,2,GOLD);px(-1,-19+hy,2,1,"#D8303A");}   /* fire helmet */
    if(ht===4){px(-6,-17+hy,12,3,"#22304A");px(-6,-15+hy,12,1,WH);for(var ch2=-6;ch2<6;ch2+=2)px(ch2,-15+hy,1,1,BLK);px(-6,-14+hy,10,1,BLK);px(-1,-17+hy,2,1,GOLD);}   /* police cap */
    if(ht===5){px(-4,-21+hy,8,7,BLK);px(-7,-14+hy,14,1,BLK);px(-4,-16+hy,8,1,"#8A2030");px(-3,-21+hy,1,5,"#33303f");}   /* top hat */
    if(ht===6){px(-4,-18+hy,8,4,"#8A5A2A");px(-9,-14+hy,18,1,"#6A4018");px(-8,-15+hy,2,1,"#6A4018");px(6,-15+hy,2,1,"#6A4018");px(-4,-15+hy,8,1,"#5A3A22");px(-1,-18+hy,2,1,"#6A4018");}   /* cowboy hat */
    if(ht===7){px(-7,-14+hy,14,1,"#5B3FA0");px(-5,-16+hy,10,2,"#6B4FB0");px(-4,-18+hy,7,2,"#6B4FB0");px(-2,-20+hy,4,2,"#6B4FB0");px(0,-22+hy,2,2,"#6B4FB0");px(-3,-17+hy,1,1,GOLD);px(1,-19+hy,1,1,GOLD);}   /* wizard hat */
    if(ht===8){px(-5,-16+hy,10,2,GOLD);px(-5,-18+hy,1,2,GOLD);px(-2,-18+hy,1,2,GOLD);px(1,-18+hy,1,2,GOLD);px(4,-18+hy,1,2,GOLD);px(-1,-16+hy,2,1,"#E8505B");px(-4,-16+hy,1,1,"#4A9BE8");px(3,-16+hy,1,1,"#4CC38A");}   /* crown */
    if(ht===9){px(-6,-17+hy,11,3,"#C83040");px(-4,-18+hy,7,1,"#C83040");px(3,-18+hy,1,1,"#C83040");px(-6,-15+hy,11,1,"#A02030");}   /* beret */
    if(ht===10){px(-6,-17+hy,12,3,"#3A7A3A");px(-7,-14+hy,14,1,"#2A5A2A");px(3,-21+hy,1,5,"#E8505B");px(4,-22+hy,1,3,"#F08080");px(2,-20+hy,1,2,"#E8505B");}   /* feathered cap */
    if(ht===11){var hd2="#6A4A30";px(-6,-16+hy,12,2,hd2);px(-7,-14+hy,2,9,hd2);px(5,-14+hy,2,9,hd2);px(-6,-15+hy,12,1,shade(hd2,0.2));px(-5,-5+hy,10,1,hd2);}   /* hood */
    if(ht>=16)(function(){
      if(ht===16){px(-6,-17+hy,12,3,"#2D4E9B");px(-6,-14+hy,12,1,"#1E3570");px(-3,-14+hy,8,1,"#1E3570");px(-1,-18+hy,2,1,"#2D4E9B");}   /* cap */
      if(ht===17){px(-6,-18+hy,12,5,"#B83A3A");px(-6,-14+hy,12,1,"#8A2828");px(-1,-19+hy,2,1,"#D85A5A");for(var bx2=-5;bx2<6;bx2+=2)px(bx2,-17+hy,1,3,"#A03232");}   /* beanie */
      if(ht===18){px(-6,-17+hy,12,1,"#26222F");px(-7,-16+hy,1,4,"#26222F");px(6,-16+hy,1,4,"#26222F");px(-8,-12+hy,2,4,"#26222F");px(6,-12+hy,2,4,"#26222F");px(-8,-11+hy,1,2,"#3DF2FF");px(7,-11+hy,1,2,"#3DF2FF");}   /* headphones */
      if(ht===19){px(-6,-14+hy,12,2,"#E8505B");px(-6,-13+hy,12,1,"#B83A44");px(5,-13+hy,2,1,"#E8505B");px(6,-12+hy,1,2,"#E8505B");px(-3,-14+hy,1,1,"#fff");px(2,-14+hy,1,1,"#fff");}   /* bandana */
      if(ht===20){px(-4,-15+hy,8,1,"#C9CED8");px(-1,-17+hy,2,2,"#F5C518");px(-3,-16+hy,1,1,"#C9CED8");px(2,-16+hy,1,1,"#C9CED8");px(0,-17+hy,1,1,"#FFF6B0");}   /* tiara */
      if(ht===21){px(-7,-12+hy,14,3,"#26222F");px(-6,-11+hy,12,1,"#3DF2FF");}   /* visor */
      if(ht===22){px(-7,-16+hy,2,2,"#EDEDF5");px(-8,-18+hy,2,2,"#EDEDF5");px(-8,-19+hy,1,1,"#EDEDF5");px(5,-16+hy,2,2,"#EDEDF5");px(6,-18+hy,2,2,"#EDEDF5");px(7,-19+hy,1,1,"#EDEDF5");}   /* horns */
      if(ht===23){px(-6,-15+hy,12,1,"#4CC38A");px(-6,-16+hy,2,2,"#F28AC0");px(-2,-17+hy,2,2,"#F5D03C");px(2,-16+hy,2,2,"#9B7FE0");px(5,-16+hy,2,2,"#F28AC0");px(-5,-16+hy,1,1,"#F5D03C");}   /* flower crown */
    })();
    if(ht===13){px(-6,-15+hy,12,1,"#3a3650");px(-5,-17+hy,4,3,"#C8C8D8");px(1,-17+hy,4,3,"#C8C8D8");px(-4,-16+hy,2,1,"#6FE0C0");px(2,-16+hy,2,1,"#6FE0C0");px(-1,-16+hy,2,1,"#3a3650");}   /* goggles pushed up on the head */
    if(ht===12){px(-6,-17+hy,12,9,"#D8303A");px(-6,-12+hy,12,1,BLK);px(-5,-12+hy,10,3,"#3a3a5a");px(-4,-12+hy,3,1,"#8AC8FF");px(-6,-17+hy,12,1,WH);px(-1,-17+hy,2,5,WH);}   /* racing helmet: the visor down */
    var witchF=function(){MIRHAT=!!(st.mir&&FT);try{var WH1="#4A4A5A",WH2="#666678",WH3="#2C2C38",WB="#F09A2E",WB2="#F5C518",WX="#F5E04A";px(-9,-13+hy,18,1,WH3);px(-8,-14+hy,16,1,WH1);px(-6,-16+hy,12,2,WB);px(-6,-16+hy,12,1,WB2);px(-5,-18+hy,10,2,WH1);px(-4,-20+hy,8,2,WH1);px(-2,-21+hy,5,1,WH1);px(0,-22+hy,5,1,WH1);px(4,-23+hy,3,1,WH1);px(6,-22+hy,1,1,WH3);px(-5,-18+hy,1,2,WH2);px(-4,-20+hy,1,2,WH2);px(-7,-14+hy,3,1,WH2);px(-3,-20+hy,1,1,WX);px(-1,-20+hy,1,1,WX);px(-2,-19+hy,1,1,WX);px(-3,-18+hy,1,1,WX);px(-1,-18+hy,1,1,WX);px(-6,-14+hy,1,1,WX);px(5,-14+hy,1,1,WX);}finally{MIRHAT=false;}};   /* witch hat (Bowe's): floppy brim, orange band, a cone curling over, its sigils */
    if(ht===14)witchF();
    /* pixels painted in the Graphics lab, by part, before the outline goes round them */
    var TO=TOFF||{},TOP=function(k,part){return PT[k+"|d"+PDIR]?0:(TO[part]||0);};   /* art drawn for this exact turn is drawn against the turned head (the head guide in the file), so it gets none of the slide meant for the one-view drawings (that slide put the new hair a pixel off in the three-quarter views) */
    paintLayer("hair:"+(L.hair|0),OX+TOP("hair:"+(L.hair|0),"hair"),OY+hy);if(ht===14){SEC="hat";witchF();}paintLayer("hat:"+(L.hat|0),OX+TOP("hat:"+(L.hat|0),"hat"),OY+hy);   /* the witch hat sits over any painted hair */paintLayer("face:"+(L.face|0),OX+(TO.face||0),OY+hy);paintLayer("extra:"+(L.extra|0),OX+(TO.extra||0),OY+hy);
    paintLayer("top:"+(L.top|0),OX,OY);paintLayer("bottom:"+(L.bottom|0),OX,OY);
    paintLayer("armL",Math.round(OX-6.5),Math.round(OY-4.5),aL);paintLayer("armR",Math.round(OX+6.5),Math.round(OY-4.5),aR);
    paintLayer("legL",Math.round(OX-2.5),OY+4,lL);paintLayer("legR",Math.round(OX+2.5),OY+4,lR);
    if(ht===14){SEC="hat";witchF();}   /* the witch hat goes on last, over any hair */
    if(st.snorkel){SEC="hat";var SF="#1d2b3a",SL="#9fe4ff",SY="#F5C518";px(-5,-12+hy,10,4,SF);px(-4,-11+hy,3,2,SL);px(1,-11+hy,3,2,SL);px(-3+FT,-11+hy,1,1,"#15121F");px(2+FT,-11+hy,1,1,"#15121F");px(-6,-11+hy,1,1,SF);px(5,-11+hy,1,1,SF);px(6,-19+hy,2,11,SY);px(6,-20+hy,2,1,"#E8505B");px(7,-17+hy,1,8,"#c99a10");px(1,-8+hy,6,1,SY);}   /* swimming: a mask and a snorkel */
    }   /* end of the front view */
    /* outline: a dark silhouette one pixel out all round, under the colours */
    og.globalCompositeOperation="source-over";og.clearRect(0,0,CWD,CHT);
    var osrc=spr;if(MUSED){tmg.globalCompositeOperation="source-over";tmg.clearRect(0,0,CWD,CHT);tmg.drawImage(spr,0,0);tmg.globalCompositeOperation="destination-out";tmg.drawImage(pmk,0,0);tmg.globalCompositeOperation="source-over";osrc=tmk;}   /* painted pixels get no automatic outline */
    og.drawImage(osrc,-1,0);og.drawImage(osrc,1,0);og.drawImage(osrc,0,-1);og.drawImage(osrc,0,1);
    og.globalCompositeOperation="source-in";og.fillStyle="#120D1E";og.fillRect(0,0,CWD,CHT);
    if(MUSED){og.globalCompositeOperation="destination-out";og.drawImage(hmk,0,0);}   /* and erased pixels stay erased, even where the outline would go */
    og.globalCompositeOperation="source-over";og.drawImage(spr,0,0);
    if(NEON){   /* neon: just the edges, in a bright tube colour, the body a faint glow inside */
      og.clearRect(0,0,CWD,CHT);og.globalCompositeOperation="source-over";
      og.drawImage(spr,-1,0);og.drawImage(spr,1,0);og.drawImage(spr,0,-1);og.drawImage(spr,0,1);
      og.globalCompositeOperation="destination-out";og.drawImage(spr,0,0);
      og.globalCompositeOperation="source-in";og.fillStyle=neonCol(L);og.fillRect(0,0,CWD,CHT);
      og.globalCompositeOperation="destination-over";og.globalAlpha=0.16;og.drawImage(spr,0,0);og.globalAlpha=1;
      og.globalCompositeOperation="source-over";
      var nh=Math.round(Math.max(0,st.head||0)*3);og.fillStyle="#FFFFFF";og.fillRect(OX-3,OY-11+nh,1,2);og.fillRect(OX+2,OY-11+nh,1,2);   /* the eyes still show */
    }
    return out;
  }
  function neonCol(L){return shade(topColor(L),0.45);}
  /* draw a character with its body centre at (x,y), each art pixel p screen pixels big.
     st: {armL, armR, legL, legR, bob (screen px, negative is up), mouth} */
  function drawChar(g,x,y,p,L,st){
    if(HIDECHAR)return;st=st||{};if(!L)L=random(7);
    /* st.lean (art pixels, motion capture: Brian, Dec 17): the upper body shifted sideways over the hips, the legs staying planted, so
       hip sways and leans read. Drawn whole off screen, then the part above the hips placed shifted, the rest where it was */
    if(st.lean&&Math.abs(st.lean)>=0.5&&!st.rot&&typeof document!=="undefined"){var ln=Math.round(st.lean)*p,LW=Math.ceil(80*p),LH=Math.ceil(90*p),ox=Math.round(LW/2),oy=Math.round(LH*0.55);
      var lc=drawChar._lc||(drawChar._lc=document.createElement("canvas"));if(lc.width<LW)lc.width=LW;if(lc.height<LH)lc.height=LH;var lg=lc.getContext("2d");lg.clearRect(0,0,lc.width,lc.height);lg.imageSmoothingEnabled=false;
      var st2={};for(var k in st)st2[k]=st[k];st2.lean=0;var bob0=st.bob||0;window.__ukHands=null;drawChar(lg,ox,oy,p,L,st2);
      var cut=Math.round(oy+bob0+4*p),ddx=Math.round(x)-ox,ddy=Math.round(y)-oy;g.imageSmoothingEnabled=false;
      g.drawImage(lc,0,cut,lc.width,lc.height-cut,ddx,ddy+cut,lc.width,lc.height-cut);g.drawImage(lc,0,0,lc.width,cut,ddx+ln,ddy,lc.width,cut);
      var HH=window.__ukHands;if(HH)window.__ukHands=[[HH[0][0]+ddx+ln,HH[0][1]+ddy],[HH[1][0]+ddx+ln,HH[1][1]+ddy],HH[2]];return;}
    if(st.worm!==undefined&&st.worm!==null){drawWorm(g,x+(st.dx||0)*(st.wface<0?-1:1),y+(st.wlift||0),p,L,st.worm,st.wface||1,st.wcl||0,st.whl||0);return;}   /* the worm: its own jointed side-on body */
    var s={band:!!st.band,snorkel:!!st.snorkel,armL:st.armL!==undefined?st.armL:0.15,armR:st.armR!==undefined?st.armR:-0.15,legL:st.legL||0,legR:st.legR||0,mouth:!!st.mouth,lenL:st.lenL,lenR:st.lenR,bendL:st.bendL||0,bendR:st.bendR||0,legLenL:st.legLenL,legLenR:st.legLenR,knee:st.knee,kneeL:st.kneeL,kneeR:st.kneeR,butt:st.butt,bj:st.bj,bsx:st.bsx,bsy:st.bsy,head:st.head||0,swing:st.swing,skates:st.skates==="ice"?"ice":!!st.skates};
    /* which way they face: 0 front, 1 facing right, 2 back, 3 facing left (the right-facing side view, mirrored) */
    /* 0 front, 1 right, 2 back, 3 left, 4 front-right, 5 back-right, 6 back-left, 7 front-left; the left ones are the right ones mirrored */
    var DIR=(((st.dir|0)%8)+8)%8,SX=st.sx!==undefined?st.sx:1,MIR=DIR===3?1:DIR===6?5:DIR===7?4:0;
    if(MIR){var t1=s.armL;s.armL=-s.armR;s.armR=-t1;t1=s.legL;s.legL=-s.legR;s.legR=-t1;t1=s.lenL;s.lenL=s.lenR;s.lenR=t1;t1=s.bendL;s.bendL=-s.bendR;s.bendR=-t1;t1=s.legLenL;s.legLenL=s.legLenR;s.legLenR=t1;t1=s.kneeL;s.kneeL=s.kneeR?[-s.kneeR[0],s.kneeR[1]]:s.kneeR;s.kneeR=t1?[-t1[0],t1[1]]:t1;SX=-SX;s.dir=MIR;s.mir=1;}else s.dir=DIR;
    if(L.hero&&typeof UKHERO!=="undefined"&&UKHERO.CAST[String(L.hero).split("~")[0]]){drawHero(g,x,y,p,L,st,s,SX);return;}
    applyReach(s,st);var c=drawSprite(L,s);TOFF=null;var q=Math.max(1,p),bob=Math.round((st.bob||0)/q)*q,dx=Math.round((st.dx||0)/q)*q;noteHands(s,Math.round(x+dx),Math.round(y+bob),q,L.skinHex||SKIN[L.skin|0]||SKIN[1]);
    var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    if(NEON){g.save();g.shadowColor=neonCol(L);g.shadowBlur=6*q;}
    var swB=(st.prop==="sword"&&st.sword||st.prop==="gear"&&st.gear)&&([2,5,6].indexOf(s.dir)>=0||st.gearBack);if(swB)handProp(g,x,y,q,dx,bob,s,st);   /* gearBack: your hand is behind your body (motion capture), so the weapon is too */
    var shB=st.shield&&[2,5,6].indexOf(s.dir)>=0;if(shB)shieldProp(g,x,y,q,dx,bob,s,st);   /* facing away: the shield is beyond them too */   /* facing away: the blade is beyond them, behind the body */
    if(st.rot){
      /* the whole body turned (the worm: lying on the floor), resting on the floor rather than floating */
      g.save();g.translate(Math.round(x+dx),Math.round(y+8*q*Math.abs(Math.sin(st.rot))+bob));g.rotate(st.rot);if(SX!==1)g.scale(SX,1);   /* still facing left (or squeezed) while leaning */
      g.drawImage(c,-OX*q,-OY*q,CWD*q,CHT*q);g.restore();
    }else if(SX!==1){   /* turning round on the spot: squeezed sideways about the body centre (and -1: facing left) */
      g.save();g.translate(Math.round(x+dx),0);g.scale(SX,1);g.drawImage(c,Math.round(-OX*q),Math.round(y-OY*q+bob),CWD*q,CHT*q);g.restore();
    }else g.drawImage(c,Math.round(x+dx-OX*q),Math.round(y-OY*q+bob),CWD*q,CHT*q);
    if(NEON)g.restore();
    g.imageSmoothingEnabled=was;
    if(st.shield&&!shB)shieldProp(g,x,y,q,dx,bob,s,st);
    if(st.prop&&!swB)handProp(g,x,y,q,dx,bob,s,st);
    else if(!st.prop&&L.held&&!st.rot&&!st.skates)heldInst(g,x,y,q,dx,bob,L.held|0,s.dir,SX);
  }
  /* ---------------- the worm, drawn as a jointed body seen side on ----------------
     The standing sprite can't bend at the hips, and the worm is all hips, so this builds the figure from parts: a torso,
     thigh + shin, upper arm + forearm, and the side-view head (cut from the real sprite, so the hair, hat and face are
     theirs). Keyframes from three clips (a ballroom floor, a UFC celebration, a wrestling ring), one cycle per call of
     ph 0..1, facing right (the way it travels):
       0.00 chest down on the floor, hands planted by the chest with the elbows up, hips high, legs kicked up behind
       0.22 the wave runs back: hips coming down, legs lowering, chest still down
       0.45 hips on the floor, legs flat, chest pushed right up on straight arms, head up
       0.65 the hands leave the floor and fly forward, chest still up, knees bending so the feet lift
       0.82 the chest drops forward onto the hands as the hips start to flick up, knees still bent
     Angles in degrees, y up, 0 = forward. hy: hip height off the floor. hand: planted (dx from the shoulder) or free [upper, fore]. */
  var WORMK=[
    {t:0.00,hy:10, tA:-36,thA:128,shA:112,hand:{p:1.5},hdA:-30},
    {t:0.22,hy:5,  tA:-12,thA:166,shA:160,hand:{p:1.5},hdA:-5},
    {t:0.45,hy:2.5,tA:34, thA:180,shA:183,hand:{p:1},  hdA:60},
    {t:0.65,hy:2.5,tA:24, thA:178,shA:138,hand:{f:[-12,-2]},hdA:40},
    {t:0.82,hy:3.5,tA:-8, thA:172,shA:122,hand:{p:3.5},hdA:5},
    {t:1.00,hy:10, tA:-36,thA:128,shA:112,hand:{p:1.5},hdA:-30}];
  var WT=11,WTH=4.5,WSH=4.5,WUA=4,WFA=4.2,WHEAD={},wormCv=null;
  function wDir(a){a=a*Math.PI/180;return[Math.cos(a),Math.sin(a)];}
  /* where the elbow and hand go for one keyframe, relative to the shoulder */
  function wArm(k,S){var h=k.hand;if(h.f){var u=wDir(h.f[0]),f=wDir(h.f[1]),E=[u[0]*WUA,u[1]*WUA];return{E:E,P:[E[0]+f[0]*WFA,E[1]+f[1]*WFA]};}
    var P=[h.p,1-S[1]],d=Math.hypot(P[0],P[1]),L=WUA+WFA;if(d>L-0.05){P=[P[0]*(L-0.05)/d,P[1]*(L-0.05)/d];d=L-0.05;}
    var a=Math.atan2(P[1],P[0]),c=Math.acos(Math.max(-1,Math.min(1,(WUA*WUA+d*d-WFA*WFA)/(2*WUA*d)))),ea=a-c;   /* bend the elbow up and back */
    var E=[Math.cos(ea)*WUA,Math.sin(ea)*WUA];if(E[1]<P[1]){ea=a+c;E=[Math.cos(ea)*WUA,Math.sin(ea)*WUA];}return{E:E,P:P};}
  function wPose(ph,cl,hl){ph=((ph%1)+1)%1;var i=0;while(i<WORMK.length-2&&ph>=WORMK[i+1].t)i++;var A=WORMK[i],B=WORMK[i+1],u=(ph-A.t)/(B.t-A.t),NK=WORMK.length-1;
    var A0=WORMK[(i-1+NK)%NK],B1=WORMK[(i+2)%NK];   /* the keys either side, wrapping round: a smooth curve through every key, so the wave never stops at one */
    function cr(p0,p1,p2,p3){return 0.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);}
    function m(k){return cr(A0[k],A[k],B[k],B1[k]);}
    var hy=m("hy")+hl*4,tA=m("tA")+cl*25-hl*12,H=[0,hy],td=wDir(tA),S=[H[0]+td[0]*WT,H[1]+td[1]*WT];
    var aA=wArm(A,[0,A.hy+wDir(A.tA)[1]*WT]),aB=wArm(B,[0,B.hy+wDir(B.tA)[1]*WT]);
    var E=[S[0]+aA.E[0]+(aB.E[0]-aA.E[0])*u,S[1]+aA.E[1]+(aB.E[1]-aA.E[1])*u],P=[S[0]+aA.P[0]+(aB.P[0]-aA.P[0])*u,S[1]+aA.P[1]+(aB.P[1]-aA.P[1])*u];
    var thA=m("thA")-hl*25,shA=m("shA")-hl*20,kd=wDir(thA),K=[H[0]+kd[0]*WTH,H[1]+kd[1]*WTH],sd=wDir(shA),F=[K[0]+sd[0]*WSH,K[1]+sd[1]*WSH];
    var hd=wDir(m("hdA")),N=[S[0]+hd[0]*5+2,S[1]+hd[1]*5];   /* lying down the head sits ahead of the shoulders, not on top of them */
    return{H:H,S:S,E:E,P:P,K:K,F:F,N:N,sd:sd};}
  function wHead(L){var key=JSON.stringify(L);if(WHEAD[key])return WHEAD[key];
    var c=drawSprite(L,{dir:1,armL:0,armR:0,legL:0,legR:0}),h=canv(22,19),hg=h.getContext("2d");hg.drawImage(c,OX-11,OY-24,22,19,0,0,22,19);   /* the head down to the neck */
    var ks=Object.keys(WHEAD);if(ks.length>40)delete WHEAD[ks[0]];return(WHEAD[key]=h);}
  /* draw it: x,y the body centre as drawChar has it (the feet sit 11 art pixels below), p the pixel size, face -1 for left */
  function drawWorm(g,x,y,p,L,ph,face,cl,hl){
    if(!wormCv)wormCv=canv(60,40);var W0=60,FY=37,OXW=24,w=wormCv.getContext("2d");w.clearRect(0,0,W0,40);
    var Q=wPose(ph,cl||0,hl||0),skin=colOf(L,"skin"),tc=colOf(L,"top"),bc=colOf(L,"bot"),shoe=["#2A2238","#EDEDF5","#E8505B","#5A3A22","#EDEDF5","#111018",skin,"#7A2A3A","#F5D03C","#111018"][L.shoes|0]||"#2A2238",OL="#120D1E";
    function X(pt){return OXW+pt[0];}function Y(pt){return FY-Math.max(0.5,pt[1]);}
    function seg(a,b,wd,col){var n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2));w.fillStyle=col;for(var i=0;i<=n;i++){var px=X(a)+(X(b)-X(a))*i/n,py=Y(a)+(Y(b)-Y(a))*i/n;w.fillRect(Math.round(px-wd/2),Math.round(py-wd/2),wd,wd);}}
    function limb(a,b,c2,wd,col){seg(a,b,wd+2,OL);seg(b,c2,wd+2,OL);seg(a,b,wd,col);seg(b,c2,wd,col);}
    var off=[1.2,0.6],far=function(pt){return[pt[0]+off[0],pt[1]+off[1]];};
    /* far arm and leg, a shade darker, just behind */
    limb(far(Q.S),far(Q.E),far(Q.P),2,shade(skin,-0.25));limb(far(Q.H),far(Q.K),far(Q.F),3,shade(bc,-0.25));
    seg(far(Q.F),[far(Q.F)[0]+Q.sd[0]*1.5,far(Q.F)[1]+Q.sd[1]*1.5],3,shade(shoe,-0.2));
    /* torso: shirt to the shoulders, trousers at the hips */
    var mid=[Q.H[0]+(Q.S[0]-Q.H[0])*0.3,Q.H[1]+(Q.S[1]-Q.H[1])*0.3];seg(Q.H,Q.S,8,OL);seg(mid,Q.S,6,tc);seg(Q.H,mid,6,bc);
    /* the head, upright, its neck on the neck point; never through the floor */
    var hc=wHead(L),hx=Math.round(X(Q.N)-11),hyp=Math.round(Math.min(FY-18,Y(Q.N)-12));w.drawImage(hc,hx,hyp);
    /* near leg and arm on top */
    limb(Q.H,Q.K,Q.F,3,bc);seg(Q.F,[Q.F[0]+Q.sd[0]*1.5,Q.F[1]+Q.sd[1]*1.5],3,shoe);
    limb(Q.S,Q.E,Q.P,2,skin);w.fillStyle=skin;w.fillRect(Math.round(X(Q.P)-1),Math.round(Y(Q.P)-1),2,2);
    var q=Math.max(1,p),was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.save();g.translate(Math.round(x),Math.round(y+11*q));if(face<0)g.scale(-1,1);
    g.drawImage(wormCv,-OXW*q,-FY*q,W0*q,40*q);g.restore();g.imageSmoothingEnabled=was;}
  /* an instrument you carry (Holding in the character maker): a violin tucked under the chin with its bow, or a black
     sparkly electric guitar slung across the body. Drawn on the body, so it stays put while the arms dance. */
  function heldInst(g,x,y,q,dx,bob,k,dir,SX){
    var back=dir===2||dir===5;if(back&&k===1)return;
    g.save();g.translate(Math.round(x+dx),Math.round(y+bob));g.scale(SX<0?-1:1,1);
    function P(a,b,w,h,c){g.fillStyle=c;g.fillRect(Math.round(a*q),Math.round(b*q),Math.round(w*q),Math.round(h*q));}
    if(k===2){   /* electric guitar: black body with sparkles at the hip, the neck up across the chest to the left shoulder */
      P(0,0,7,5,"#0E0C16");P(1,-1,5,1,"#0E0C16");P(1,5,5,1,"#0E0C16");P(1,1,4,3,"#1C1A2A");
      P(2,1,1,1,"#E8E4FF");P(5,3,1,1,"#B8B0FF");P(1,4,1,1,"#E8E4FF");P(5,0,1,1,"#9A90E0");P(3,3,1,1,"#9A90E0");
      P(2,2,3,1,"#C9CEE0");   /* pickups */
      for(var i=0;i<8;i++)P(0-i,-1-i,2,1,"#5A3A22");P(-9,-11,3,3,"#0E0C16");P(-8,-10,1,1,"#C9CEE0");}
    else if(k===1){   /* violin: under the chin on the left shoulder, the bow across it */
      P(-8,-7,5,6,"#8B3A1A");P(-7,-8,3,1,"#8B3A1A");P(-7,-1,3,1,"#8B3A1A");P(-7,-6,3,4,"#B5562A");P(-6,-5,1,2,"#2A1408");
      P(-9,-9,1,1,"#2A1408");P(-10,-10,1,1,"#2A1408");P(-11,-11,2,1,"#4A2410");
      for(var j=0;j<12;j++)P(-9+j,0-Math.round(j*0.6),1,1,"#EDE6D0");P(3,-7,1,1,"#4A2410");}
    g.restore();
  }
  /* something held up in the right hand: a lit lighter or a phone torch, with a warm (or white) glow round it */
  /* the dungeon shield, strapped to the real LEFT hand (the sword's in the right): face on from the front, a three-quarter oval
     at the diagonals, edge on side on; from behind we see its back (planks and the strap) and it's drawn behind the body */
  /* which drawn arm (in the unmirrored drawing) is the character's real RIGHT hand: from the front and from behind it's the
     armL limb, side on the near limb is armR; a view facing left is the right-facing one flipped, where the right hand is
     the far limb (armL side on, armR at the diagonals) */
  /* a Push hero (hero.js): its own body from the front, side or back, with arms reaching to the same hand points the weapons use */
  function drawHero(g,x,y,p,L,st,s,SX){var D=s.dir|0,view=D===1?1:D===2?2:D===4?3:D===5?4:0,V=UKHERO.view(L.hero,view,s.legL,s.legR,L.team||"#E8505B",s.legLenL,s.legLenR,s.kneeL&&s.kneeR?[s.kneeL,s.kneeR]:null);if(!V)return;   /* 8 ways: front, side, back, and the two three-quarter turns (the left-hand ones mirrored) */
    s.hsh=V.hsh;s.hsy=V.hsy;s.hal=V.hal;applyReach(s,st);var q=Math.max(1,p),bob=Math.round((st.bob||0)/q)*q,dx=Math.round((st.dx||0)/q)*q,X=Math.round(x+dx),Y=Math.round(y+bob),was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    if(String(L.hero||"").split("~")[0]==="bard"){var flt=Math.round(3+Math.sin((typeof performance!=="undefined"?performance.now():0)/260)*1.2)*q;Y-=flt;}   /* the Fairy floats a little off the floor, bobbing */
    var near=rightArm(D,s.mir),far=near==="R"?"L":"R",bk=view===2||view===4,tq=view===3||view===4;
    function arm(which){var hp=handAt(s,which),shx=view===1?0:(which==="L"?-1:1)*(bk?-1:1)*V.hsh;if(s.mir&&view!==1)shx=-shx;if(tq&&which===far)shx-=(shx>0?1:-1)*1.5;   /* turned: the far shoulder tucks in a little (the body narrows a pixel that side), but stays clear of the body so the arm still shows */var x0=X+shx*q,y0=Y+V.hsy*q,x1=X+hp[0]*q,y1=Y+hp[1]*q,w=V.aw*q;
      /* a bent elbow (motion capture, some dances): upper arm to the elbow, then the forearm turned by the bend */
      var bnd=which==="L"?s.bendL:s.bendR,pts=[[x0,y0],[x1,y1]];if(bnd&&Math.abs(bnd)>0.05){var kL=which==="L"?"lenL":"lenR",nf=s[kL]||s.hal||9;s[kL]=nf/2;var he=handAt(s,which);s[kL]=nf;var aa=which==="L"?s.armL:s.armR,sxd=(view===1?-1:bk?1:-1)*(s.mir?-1:1),ex=X+he[0]*q,ey=Y+he[1]*q;
        pts=[[x0,y0],[ex,ey],[ex+sxd*Math.sin(aa+bnd)*nf/2*q,ey+Math.cos(aa+bnd)*nf/2*q]];}
      var tot=0,sgl=[];for(var si=1;si<pts.length;si++){var L1=Math.hypot(pts[si][0]-pts[si-1][0],pts[si][1]-pts[si-1][1]);sgl.push(L1);tot+=L1;}
      [["#120d1e",w+2*q],[null,w]].forEach(function(pass){var acc=0;for(var si2=1;si2<pts.length;si2++){var A0=pts[si2-1],A1=pts[si2],L2=sgl[si2-1],n=Math.max(1,Math.ceil(L2/q));for(var i=0;i<=n;i++){var uu=i/n,px=A0[0]+(A1[0]-A0[0])*uu,py=A0[1]+(A1[1]-A0[1])*uu,u=(acc+L2*uu)/(tot||1);g.fillStyle=pass[0]||(u<V.sleeve?V.top:u>0.86?V.glove:V.skin);g.fillRect(Math.round(px-pass[1]/2),Math.round(py-pass[1]/2),pass[1],pass[1]);}acc+=L2;}});}
    var swB=(st.prop==="sword"&&st.sword||st.prop==="gear"&&st.gear&&st.gear.cls!=="lute")&&([2,5,6].indexOf(D)>=0||st.gearBack);if(swB)handProp(g,x,y,q,dx,bob,s,st);   /* from behind the weapon is under the body (the Bard's lute stays on top: his cape hid it completely) */
    function overB(w){var hp=handAt(s,w);return Math.abs(hp[0])<V.hsh-1&&hp[1]>V.hsy+2;}   /* facing away but the hand is down across the body (reaching back toward us): that arm draws over the body, not hidden behind it */
    var aBk=!bk&&view!==1&&view!==3&&(st.armBack==="L"||st.armBack==="R")?st.armBack:null;   /* motion capture: that hand is behind your body, so the arm goes behind the body */
    if(bk){if(!overB("L"))arm("L");if(!overB("R"))arm("R");}else if(view===1||view===3)arm(far);else if(aBk)arm(aBk);   /* facing away: both arms are behind; side-on or turned: the far arm is behind the body */
    if(SX!==1){g.save();g.translate(X,0);g.scale(SX,1);g.drawImage(V.c,Math.round(-V.ox*q),Math.round(Y-V.oy*q),44*q,52*q);g.restore();}else g.drawImage(V.c,Math.round(X-V.ox*q),Math.round(Y-V.oy*q),44*q,52*q);
    if(view===1||view===3)arm(near);else if(!bk){if(far!==aBk)arm(far);if(near!==aBk)arm(near);}else{if(overB("L"))arm("L");if(overB("R"))arm("R");}
    noteHands(s,X,Y,q,V.glove);
    g.imageSmoothingEnabled=was;
    if(st.shield)shieldProp(g,x,y,q,dx,bob,s,st);if(st.prop&&!swB)handProp(g,x,y,q,dx,bob,s,st);}
  function rightArm(dir,mir){return mir?({1:"L",5:"R",4:"R"}[dir]||"L"):(dir===1?"R":"L");}
  /* where that arm's hand is (art pixels from the body centre, before any flip) */
  function handAt(s,arm){var D=s.dir|0,bk=D===2||D===5,side=D===1,a=arm==="L"?s.armL:s.armR,NM=s.hal||9,n=Math.max(3,Math.min(NM,(arm==="L"?s.lenL:s.lenR)||NM)),sh=s.hsh!==undefined?(arm==="R"&&(D===4||D===5)?s.hsh-1:s.hsh):arm==="R"&&(D===4||D===5)?5.5:6.5,hx;
    if(side)hx=-Math.sin(a)*n;else if(arm==="L")hx=bk?sh+Math.sin(a)*n:-sh-Math.sin(a)*n;else hx=bk?-sh+Math.sin(a)*n:sh-Math.sin(a)*n;
    return[s.mir?-hx:hx,(s.hsy!==undefined?s.hsy:-4.5)+Math.cos(a)*n];}
  /* the hand with the elbow bend counted: the upper arm to the elbow, then the forearm turned by bendL/bendR (as drawHero draws it) */
  function handAtB(s,arm){var b=arm==="L"?s.bendL:s.bendR;if(!b||Math.abs(b)<0.05)return handAt(s,arm);var kL=arm==="L"?"lenL":"lenR",nf=s[kL]||s.hal||9;s[kL]=nf/2;var he=handAt(s,arm);s[kL]=nf;
    var D=s.dir|0,sxd=(D===1?-1:(D===2||D===5)?1:-1)*(s.mir?-1:1),a=arm==="L"?s.armL:s.armR;return[he[0]+sxd*Math.sin(a+b)*nf/2,he[1]+Math.cos(a+b)*nf/2];}
  /* st.reach = [[x,y] left hand, [x,y] right hand] (art pixels from the body centre, on screen): works out each arm's angle and length so the hand lands there */
  function applyReach(s,st){var R=st.reach;if(!R)return;var D=s.dir|0,bk=D===2||D===5,side=D===1,NM=s.hal||9,sy=s.hsy!==undefined?s.hsy:-4.5;
    ["L","R"].forEach(function(arm,i){var t=R[i];if(!t)return;var sh=s.hsh!==undefined?(arm==="R"&&(D===4||D===5)?s.hsh-1:s.hsh):arm==="R"&&(D===4||D===5)?5.5:6.5,
      sx=side?0:(arm==="L"?(bk?sh:-sh):(bk?-sh:sh)),tx=s.mir?-t[0]:t[0],ex=bk?(tx-sx):-(tx-sx),ey=t[1]-sy,a=Math.atan2(ex,ey),n=Math.max(3,Math.min(NM+2,Math.hypot(ex,ey)));
      if(arm==="L"){s.armL=a;s.lenL=n;}else{s.armR=a;s.lenR=n;}});if(s.hal)s.hal=Math.max(s.hal,Math.max(s.lenL||0,s.lenR||0));}
  function noteHands(s,X,Y,q,skin){var hL=handAt(s,"L"),hR=handAt(s,"R");PUSH.lastArms=[[X+hL[0]*q,Y+hL[1]*q],[X+hR[0]*q,Y+hR[1]*q]];PUSH.lastSkin=skin;}   /* where the hands ended up (props laid over them can put the hands back on top) */
  function shieldProp(g,x,y,q,dx,bob,s,st){
    var D=s.dir|0,bk=[2,5,6].indexOf(D)>=0,side=D===1||D===3,ra=rightArm(D,s.mir),hp=handAtB(s,st.shieldHand==="L"||st.shieldHand==="R"?st.shieldHand:ra==="L"?"R":"L"),hx=hp[0],hy=hp[1];   /* the shield's on the LEFT hand */
    var rx=side?1.8:(D===4||D===5)?4.2:5.2,ry=6,X=hx*q,Y=hy*q;
    if(st.shield==="up"){   /* guarding: lifted up in front at shoulder height, a touch bigger, held square to the way they face */
      var fw=side?(s.mir?-1:1)*5:(D===4||D===7)?(s.mir?-2.5:2.5):(D===5||D===6)?(s.mir?2.5:-2.5):D===2?(s.mir?-3:3):0;rx=side?2.6:(D===0||D===2)?6.2:5.2;ry=7.2;X=fw*q;Y=(D===2?-7.5:-5.5)*q;}   /* shoulder height */   /* from behind: up and off to the shield side, so its rim shows past them */
    g.save();if(st.rot){g.translate(Math.round(x+dx),Math.round(y+8*q*Math.abs(Math.sin(st.rot))+bob));g.rotate(st.rot);}else g.translate(Math.round(x+dx),Math.round(y+bob));
    if(st.cab){   /* the Bassist: a speaker cabinet carried as the shield (grille, one big cone, a logo plate) */
      var cw=Math.round((side?rx*2.2:rx*2)*q),chh=Math.round(ry*2*q),cx2=Math.round(X-cw/2),cy2=Math.round(Y-chh/2);g.fillStyle="#050308";g.fillRect(cx2-q,cy2-q,cw+2*q,chh+2*q);g.fillStyle="#1d1828";g.fillRect(cx2,cy2,cw,chh);
      if(!bk&&!side){g.fillStyle="#3a3452";g.fillRect(cx2+q,cy2+q,cw-2*q,chh-2*q);g.fillStyle="#2a2440";for(var gy2=cy2+q*2;gy2<cy2+chh-q;gy2+=q*2)g.fillRect(cx2+q,gy2,cw-2*q,Math.max(1,Math.round(q*0.5)));
        var cr2=Math.min(cw,chh)*0.32;g.fillStyle="#050308";PX.disc(g,X,Y+q*0.5,cr2);g.fillStyle="#6a6290";PX.disc(g,X,Y+q*0.5,cr2*0.6);g.fillStyle="#120e1e";PX.disc(g,X,Y+q*0.5,cr2*0.25);g.fillStyle="#c9ced8";g.fillRect(Math.round(X-q*1.5),cy2+q,q*3,q);}
      else if(side){g.fillStyle="#3a3452";g.fillRect(cx2+q,cy2+q,cw-2*q,chh-2*q);}
      else{g.fillStyle="#2a2440";g.fillRect(cx2+q*2,cy2+q*2,cw-4*q,chh-4*q);g.fillStyle="#c9ced8";g.fillRect(Math.round(X-q*1.5),cy2-q*0.5,q*3,q);}   /* the back: the handle on top */
      g.restore();return;}
    g.fillStyle="#2a1a10";PX.oval(g,X,Y,(rx+1)*q,(ry+1)*q,0);g.fillStyle=bk?"#6c7488":"#9aa3b8";PX.oval(g,X,Y,rx*q,ry*q,0);g.fillStyle=bk?"#5e3a1c":"#7a4a22";PX.oval(g,X,Y,Math.max(0.6,rx-1.2)*q,(ry-1.2)*q,0);
    if(bk){g.fillStyle="#3a2414";g.fillRect(Math.round(X-rx*0.7*q),Math.round(Y-q*0.5),Math.round(rx*1.4*q),q);}   /* the back: the strap across */
    else if(!side){g.fillStyle="#5a3416";g.fillRect(Math.round(X-q*0.5),Math.round(Y-(ry-1.5)*q),q,Math.round((ry*2-3)*q));g.fillStyle="#e8c547";PX.oval(g,X,Y,Math.max(1,rx*0.32)*q,q*1.6,0);}   /* the front: a plank seam and the gold boss */
    else{g.fillStyle="#e8c547";g.fillRect(Math.round(X+(s.mir?-1:1)*q*0.8-q*0.5),Math.round(Y-q),q,q*2);}   /* edge on: just the boss poking out */
    g.restore();}
  function handProp(g,x,y,q,dx,bob,s,st){
    /* where both hands are on screen (elbows counted), for anything that needs them: gear.js lasers / glow sticks, motion capture's thrown records. [L, R, which one is the real right hand] */
    try{var hL0=handAtB(s,"L"),hR0=handAtB(s,"R"),bx1=Math.round(x+dx),by1=Math.round(y+bob);window.__ukHands=[[bx1+hL0[0]*q,by1+hL0[1]*q],[bx1+hR0[0]*q,by1+hR0[1]*q],rightArm(s.dir|0,s.mir)==="R"?1:0];}catch(e){}
    if(st.prop==="hands")return;   /* nothing to draw: just the hands */
    /* where the right hand really is, from the pose as given (before any mirroring: a mirrored view swaps which arm is which), for the way they face:
       front / three-quarter front: the right hand's shoulder is out to the right; from behind it's on the left; side on both shoulders are at the middle */
    var D8=((st.dir|0)%8+8)%8,aR0=st.armR!==undefined?st.armR:s.armR,nR=Math.max(3,Math.min(9,(st.lenR!==undefined?st.lenR:s.lenR)||9)),bk=[2,5,6].indexOf(D8)>=0,side=D8===1||D8===3,
        hx=side?-Math.sin(aR0)*nR:(bk?-1:1)*(6.5-Math.sin(aR0)*nR),hy=-4.5+Math.cos(aR0)*nR,t=(st.now||Date.now())/1000;
    g.save();
    if(st.rot){g.translate(Math.round(x+dx),Math.round(y+8*q*Math.abs(Math.sin(st.rot))+bob));g.rotate(st.rot);}else g.translate(Math.round(x+dx),Math.round(y+bob));
    var X=hx*q,Y=hy*q,fl=0.75+0.25*Math.sin(t*23+x)*Math.sin(t*9.7);if(st.sword){X+=(st.sword.ox||0)*q;Y+=(st.sword.oy||0)*q;}   /* a weapon nudged on its own (Animation lab) */
    if(st.prop==="glowstick"){
      var gc2=st.propCol||["#3DF2FF","#FF3DA8","#F5F23D","#4CFF8A"][Math.abs(Math.round(x))%4],ga=s.armR+Math.PI;
      g.save();g.translate(X,Y);g.rotate(-ga*0.2);g.fillStyle=gc2;g.fillRect(Math.round(-q),Math.round(-q*7),q*2,q*7);
      g.shadowBlur=0;g.fillStyle="rgba(255,255,255,.75)";g.fillRect(Math.round(-q*0.5),Math.round(-q*6.5),q,q*6);g.restore();
      g.globalCompositeOperation="lighter";var gg=PX.rg(g,X,Y-q*4,0,X,Y-q*4,q*12);gg.addColorStop(0,gc2+"55");gg.addColorStop(1,gc2+"00");g.fillStyle=gg;g.fillRect(X-q*12,Y-q*16,q*24,q*24);
    }else if(st.prop==="gear"&&st.gear){
      /* a Beat Battle weapon (keytar, amp, cymbal, wrench…), gripped in the real right hand and turned the way it's aimed */
      var rA=st.gear.hand==="L"||st.gear.hand==="R"?st.gear.hand:rightArm(s.dir|0,s.mir),ghp=handAtB(s,rA),GX=ghp[0]*q,GY=ghp[1]*q;   /* gear.hand: motion capture puts it in whichever hand holds your object */PUSH._galt=st.gear.alt?1:0;   /* the alt weapon (rewards track): drawn bigger, with a gold glint */
      /* foreshortening (Brian, Dec 18: attacks that feel 3D): gear.fs < 1 squashes the weapon along the way it points, so pointing it at
         or away from the camera makes it look shorter, like it's coming out of the screen */
      var gFS=st.gear.fs&&st.gear.fs<0.97&&st.gear.cls!=="tech"?Math.max(0.35,st.gear.fs):0;if(gFS){g.save();g.translate(GX,GY);g.rotate(st.gear.a);g.scale(gFS,1);g.rotate(-st.gear.a);g.translate(-GX,-GY);}
      if(st.gear.cls==="drum"){var lhp=handAt(s,rA==="R"?"L":"R"),LX=lhp[0]*q,LY=lhp[1]*q,ho=st.gear.hold||[1,1],bx0=Math.round(x+dx),by0=Math.round(y+bob);
        /* one stick in each hand (0 right, 1 left): a hand with its stick out in the air is empty */
        var la=st.gear.a2!==undefined?st.gear.a2:st.gear.a+(Math.cos(st.gear.a)>=0?-0.5:0.5);if(ho[1])PUSH.drawGear(g,st.gear.alt?"drummallet":"drumstick",LX,LY-q,q*16,la,st.gear.col,st.gear.glow);   /* tilted up a little, so two sticks read as two when the arms line up */
        if(ho[0])PUSH.drawGear(g,st.gear.alt?"drummallet":"drumstick",GX,GY,q*16,st.gear.a,st.gear.col,st.gear.glow);
        PUSH.lastHands=[[bx0+GX,by0+GY],[bx0+LX,by0+LY]];}
      /* the heroes whose weapon isn't a plain held item (Brian, Dec 17: motion capture showed an old cymbal for the Bass drummer):
         the same art Beat Battle uses. Bass drummer: the big drum carried at the waist; Bassist: the bass guitar; Fairy: the harp; Shane: the guitar */
      else if(st.gear.cls==="tech"){var fdA=[Math.PI/2,Math.PI,-Math.PI/2,0,Math.PI*0.75,-Math.PI*0.75,-Math.PI/4,Math.PI/4][s.dir|0];PUSH.drawDrumShield(g,0,11*q,16*q,fdA===undefined?Math.PI/2:fdA,st.gear.col||"#E8505B",1,0,null,null,0,1,9);}
      else if(st.gear.cls==="bass"){PUSH.drawBassProp(g,GX,GY,q,st.gear.a,st.gear.col||"#E8505B");}
      else if(st.gear.cls==="bard"){PUSH.drawHarp(g,GX+3*q,GY-2*q,12*q,Math.cos(st.gear.a)<0,!!st.gear.glow);}
      else if(st.gear.cls==="shred"){PUSH.drawGuitar(g,GX,GY,16*q,st.gear.a,st.gear.col||"#E8505B",false);}
      else if(st.gear.cls==="blade"){
        /* the Blade dancer's TWIN blades (Brian, Dec 17: only one was ever drawn): the second dagger in the other hand, pointing along
           that forearm (or st.gear.a2 when the game aims it) */
        var oS=rA==="R"?"L":"R",ohp=handAtB(s,oS),OX=ohp[0]*q,OY=ohp[1]*q,fa=oS==="L"?(s.armL||0)+(s.bendL||0):(s.armR||0)+(s.bendR||0),a2=st.gear.a2!==undefined?st.gear.a2:Math.atan2(Math.cos(fa),-Math.sin(fa));
        PUSH.drawGear(g,"blade",OX,OY,q*16,a2,st.gear.col,st.gear.glow);var gpb=(st.gear.push||0)*q;PUSH.drawGear(g,"blade",GX+Math.cos(st.gear.a)*gpb,GY+Math.sin(st.gear.a)*gpb,q*16,st.gear.a,st.gear.col,st.gear.glow);}
      else{var gpu=(st.gear.push||0)*q;
        /* dual (motion capture, a 2nd object tracked): the same weapon in the other hand too, at its own angle */
        if(st.gear.dual&&st.gear.a2!==undefined&&st.gear.cls!=="bass"&&st.gear.cls!=="bard"&&st.gear.cls!=="shred"&&st.gear.cls!=="tech"){var o2=handAtB(s,rA==="R"?"L":"R");PUSH.drawGear(g,st.gear.cls,o2[0]*q,o2[1]*q,q*16,st.gear.a2,st.gear.col,st.gear.glow);}
        PUSH.drawGear(g,st.gear.cls,GX+Math.cos(st.gear.a)*gpu,GY+Math.sin(st.gear.a)*gpu,q*16,st.gear.a,st.gear.col,st.gear.glow);}   /* push: a lance thrust shoves the weapon out along the aim */
      if(gFS)g.restore();
      PUSH.lastGear={x:Math.round(x+dx)+GX,y:Math.round(y+bob)+GY};PUSH._galt=0;
    }else if(st.prop==="sword"&&st.sword){
      /* the dungeon sword, gripped in the real right hand: a short tail of fading afterimages behind the blade as it swings */
      /* the hand from the drawn (possibly mirrored) right arm: a view facing left is drawn as the right-facing one flipped, so
         the hand's x flips too; the blade's angle is on screen already */
      var shp=handAt(s,rightArm(s.dir|0,s.mir));X=shp[0]*q+(st.sword.ox||0)*q;Y=shp[1]*q+(st.sword.oy||0)*q;   /* always the RIGHT hand (plus any nudge of the weapon on its own) */
      var sw=st.sword,L0=sw.len*q,ca=Math.cos(sw.a),sa=Math.sin(sw.a);
      for(var ti=sw.tail;ti>=1;ti--){var ta=sw.a-sw.dir*ti*0.17,tb=ta+sw.dir*0.17;g.globalAlpha=0.42*(1-ti/(sw.tail+1));g.fillStyle=sw.spin?"#9fdcff":"#d4efff";
        g.beginPath();g.moveTo(X+Math.cos(ta)*q*3,Y+Math.sin(ta)*q*3);g.lineTo(X+Math.cos(ta)*L0,Y+Math.sin(ta)*L0);g.lineTo(X+Math.cos(tb)*L0,Y+Math.sin(tb)*L0);g.lineTo(X+Math.cos(tb)*q*3,Y+Math.sin(tb)*q*3);g.closePath();g.fill();}
      /* the slash crescent: a moon shape over the arc the blade has swept, its outer edge just past the tip, fattest in the middle,
         pointed at both ends (a pale wide one under a bright thin edge), squashed a little onto the floor (fl) */
      if(sw.bass&&sw.cr&&Math.abs(sw.cr.a2-sw.cr.a1)>0.05){var C2=sw.cr,P2=Math.max(1,Math.round(q)),Ro2=L0*1.12,seen={},sp2=Math.abs(C2.a2-C2.a1),NN=Math.max(8,Math.round(sp2*Ro2/P2));   /* the Bassist's sound arc, in pixels */
        [[0.5,"#9682ff",0.5],[0.2,"#e6deff",0.9]].forEach(function(Ly){g.fillStyle=Ly[1];g.globalAlpha=Ly[2]*C2.al;seen={};
          for(var i3=0;i3<=NN;i3++){var t3=i3/NN,a3=C2.a1+(C2.a2-C2.a1)*t3,th=L0*Ly[0]*Math.sin(Math.PI*Math.pow(t3,0.8));for(var r3=Ro2-th;r3<=Ro2;r3+=P2*0.8){var gx3=Math.floor((X+Math.cos(a3)*r3)/P2),gy3=Math.floor((Y+Math.sin(a3)*r3*C2.fl)/P2),k3=gx3+","+gy3;if(seen[k3])continue;seen[k3]=1;g.fillRect(gx3*P2,gy3*P2,P2,P2);}}});g.globalAlpha=1;}
      else if(sw.cr&&Math.abs(sw.cr.a2-sw.cr.a1)>0.05){var C=sw.cr,Ro=L0*1.12,N=18;(sw.bass?[[0.5,"rgba(150,130,255,",0.5],[0.2,"rgba(230,222,255,",0.9]]:[[0.5,"rgba(190,235,255,",0.5],[0.2,"rgba(255,255,255,",0.92]]).forEach(function(Ly){
          g.globalAlpha=1;g.fillStyle=Ly[1]+(Ly[2]*C.al).toFixed(2)+")";g.beginPath();var i2,t2,a2,r2;
          for(i2=0;i2<=N;i2++){t2=i2/N;a2=C.a1+(C.a2-C.a1)*t2;g.lineTo(X+Math.cos(a2)*Ro,Y+Math.sin(a2)*Ro*C.fl);}
          for(i2=N;i2>=0;i2--){t2=i2/N;a2=C.a1+(C.a2-C.a1)*t2;r2=Ro-L0*Ly[0]*Math.sin(Math.PI*Math.pow(t2,0.8));g.lineTo(X+Math.cos(a2)*r2,Y+Math.sin(a2)*r2*C.fl);}
          g.closePath();g.fill();});}
      if(sw.wk==="lance"){g.globalAlpha=1;g.lineCap="square";   /* the dungeon lance: a long ash shaft, a steel point, a little pennant */
        var tx=X+ca*L0,ty=Y+sa*L0,bx0=X-ca*q*5,by0=Y-sa*q*5;g.strokeStyle="#3a2412";g.lineWidth=q*2.2;g.beginPath();g.moveTo(bx0,by0);g.lineTo(tx,ty);g.stroke();g.strokeStyle="#a8743f";g.lineWidth=q*1.1;g.beginPath();g.moveTo(bx0,by0);g.lineTo(tx,ty);g.stroke();
        g.fillStyle="#1d2638";g.beginPath();g.moveTo(tx+ca*q*6,ty+sa*q*6);g.lineTo(tx-sa*q*2.2,ty+ca*q*2.2);g.lineTo(tx+sa*q*2.2,ty-ca*q*2.2);g.closePath();g.fill();
        g.fillStyle="#e4ecf7";g.beginPath();g.moveTo(tx+ca*q*5,ty+sa*q*5);g.lineTo(tx-sa*q*1.2,ty+ca*q*1.2);g.lineTo(tx+sa*q*1.2,ty-ca*q*1.2);g.closePath();g.fill();
        var px1=X+ca*L0*0.72,py1=Y+sa*L0*0.72,wv=Math.sin((st.now||Date.now())/120)*q;g.fillStyle="#ff4d6d";g.beginPath();g.moveTo(px1,py1);g.lineTo(px1-ca*q*4-sa*q*4+wv,py1-sa*q*4+ca*q*4);g.lineTo(px1-ca*q*5,py1-sa*q*5);g.closePath();g.fill();
      }else if(sw.wk==="hammer"){g.globalAlpha=1;g.lineCap="square";   /* the war hammer: a stout handle and a big iron head across its end */
        for(var th2=sw.tail;th2>=1;th2--){var ta2=sw.a-th2*0.2;g.globalAlpha=0.35*(1-th2/(sw.tail+1));g.fillStyle="#ffd98a";g.fillRect(Math.round(X+Math.cos(ta2)*L0)-q*3,Math.round(Y+Math.sin(ta2)*L0)-q*3,q*6,q*6);}g.globalAlpha=1;
        var hx=X+ca*L0,hy=Y+sa*L0;g.strokeStyle="#3a2412";g.lineWidth=q*2.2;g.beginPath();g.moveTo(X-ca*q*2,Y-sa*q*2);g.lineTo(hx,hy);g.stroke();g.strokeStyle="#8a5a2c";g.lineWidth=q*1.1;g.beginPath();g.moveTo(X-ca*q*2,Y-sa*q*2);g.lineTo(hx,hy);g.stroke();
        g.save();g.translate(hx,hy);g.rotate(sw.a);g.fillStyle="#1d2638";g.fillRect(-q*3,-q*5,q*6,q*10);g.fillStyle=sw.glow?"#fff2a8":"#9aa7bd";g.fillRect(-q*2,-q*4,q*4,q*8);g.fillStyle=sw.glow?"#ffffff":"#cdd6e4";g.fillRect(-q*2,-q*4,q*4,q);g.fillStyle="#c9a227";g.fillRect(-q*3,-q,q*6,q*2);g.restore();
        if(sw.glow&&Math.floor((st.now||Date.now())/80)%2){g.fillStyle="#fff";g.fillRect(Math.round(hx-q*3),Math.round(hy-q*0.5),q*6,q);g.fillRect(Math.round(hx-q*0.5),Math.round(hy-q*3),q,q*6);}
      }else if(sw.wk==="bow"){g.globalAlpha=1;g.lineCap="round";   /* the bow: a curved stave across the aim, the string pulled back to the hand as it draws, an arrow nocked */
        var nx2=-sa,ny2=ca,R5=q*7,bow0=X+ca*q*2,boy0=Y+sa*q*2,t1x=bow0+nx2*R5-ca*q*2,t1y=boy0+ny2*R5-sa*q*2,t2x=bow0-nx2*R5-ca*q*2,t2y=boy0-ny2*R5-sa*q*2,mx2=bow0+ca*q*3,my2=boy0+sa*q*3,pl=sw.pull||0,sx=X-ca*q*(1+pl*5),sy=Y-sa*q*(1+pl*5);
        g.strokeStyle="#3a2412";g.lineWidth=q*2;g.beginPath();g.moveTo(t1x,t1y);g.quadraticCurveTo(mx2,my2,t2x,t2y);g.stroke();g.strokeStyle="#b07a3f";g.lineWidth=q;g.beginPath();g.moveTo(t1x,t1y);g.quadraticCurveTo(mx2,my2,t2x,t2y);g.stroke();
        g.strokeStyle="#e8e2d0";g.lineWidth=Math.max(1,q*0.5);g.beginPath();g.moveTo(t1x,t1y);g.lineTo(pl>0?sx:bow0-ca*q*2,pl>0?sy:boy0-sa*q*2);g.lineTo(t2x,t2y);g.stroke();
        if(pl>0){g.strokeStyle="#7a5230";g.lineWidth=Math.max(1,q*0.8);g.beginPath();g.moveTo(sx,sy);g.lineTo(X+ca*q*8,Y+sa*q*8);g.stroke();g.fillStyle="#dfe8f5";g.fillRect(Math.round(X+ca*q*8)-q,Math.round(Y+sa*q*8)-q,q*2,q*2);if(pl>=0.95&&Math.floor((st.now||Date.now())/90)%2){g.fillStyle="#fff";g.fillRect(Math.round(X+ca*q*9)-q,Math.round(Y+sa*q*9)-q,q*2,q*2);}}
      }else if(sw.wk==="mage"){g.globalAlpha=1;g.lineCap="square";   /* the mage's staff: a twisted wooden staff with a glowing orb on top */
        var ox2=X+ca*L0,oy2=Y+sa*L0;g.strokeStyle="#2a1a0e";g.lineWidth=q*2;g.beginPath();g.moveTo(X-ca*q*6,Y-sa*q*6);g.lineTo(ox2,oy2);g.stroke();g.strokeStyle="#6b4a2a";g.lineWidth=q;g.beginPath();g.moveTo(X-ca*q*6,Y-sa*q*6);g.lineTo(ox2,oy2);g.stroke();
        var gl2=sw.glow?1:0.55;g.globalCompositeOperation="lighter";[[5,0.15],[3.2,0.3]].forEach(function(r){g.fillStyle="rgba(185,140,255,"+(r[1]*gl2).toFixed(2)+")";g.beginPath();g.arc(ox2,oy2,q*r[0]*(sw.glow?1.4:1),0,Math.PI*2);g.fill();});g.globalCompositeOperation="source-over";
        g.fillStyle="#d9c4ff";g.fillRect(Math.round(ox2-q*1.5),Math.round(oy2-q*1.5),q*3,q*3);g.fillStyle="#fff";g.fillRect(Math.round(ox2-q*0.5),Math.round(oy2-q*1.5),q,q);
      }else if(sw.bass){g.globalAlpha=1;   /* the Bassist's weapon: a giant bass held by the neck with the heavy body as the hammer head (a pixel sprite, turned) */
        var bq=q*Math.max(0.6,sw.len/24),bc=sw.col||"#c0392b";pxBlit(g,"bass|"+bc+"|"+(sw.glow?1:0),30,9,bassArt(bc,sw.glow),4,4,sw.a,X,Y,bq);
      }else{
      g.globalAlpha=1;var bx=X+ca*q*2.5,by=Y+sa*q*2.5,ex=X+ca*L0,ey=Y+sa*L0,bw=(sw.cv||1)*L0*0.09,qx=(bx+ex)/2+sa*bw,qy=(by+ey)/2-ca*bw;g.lineCap="square";   /* a gently curved blade (qx,qy bows it) */
      g.strokeStyle="#5a3a1a";g.lineWidth=q*1.4;g.beginPath();g.moveTo(X-ca*q,Y-sa*q);g.lineTo(bx,by);g.stroke();   /* the grip, in the fist */
      g.strokeStyle="#1d2638";g.lineWidth=q*2.4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(qx,qy,ex,ey);g.stroke();
      g.strokeStyle=sw.glow?"#fff6a8":"#e4ecf7";g.lineWidth=q*1.3;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(qx,qy,ex,ey);g.stroke();
      g.strokeStyle="#c9a227";g.lineWidth=q*1.3;g.beginPath();g.moveTo(bx-sa*q*2.6,by+ca*q*2.6);g.lineTo(bx+sa*q*2.6,by-ca*q*2.6);g.stroke();   /* the crossguard */
      if(sw.glow&&Math.floor((st.now||Date.now())/80)%2){g.fillStyle="#fff";g.fillRect(Math.round(ex-q*2),Math.round(ey-q*0.5),q*4,q);g.fillRect(Math.round(ex-q*0.5),Math.round(ey-q*2),q,q*4);}   /* charged: it sparkles */
      }
    }else if(st.prop==="phone"){
      /* the torch's glow in stepped pixel rings; from behind (facing the stage) it shines away from us, so it's fainter and up */
      var gy0=Y-q*(bk?6:3),gk=bk?0.55:1;g.globalCompositeOperation="lighter";
      [[14,0.10],[10,0.14],[6,0.2]].forEach(function(r){g.fillStyle="rgba(230,240,255,"+(r[1]*gk).toFixed(3)+")";PX.disc(g,X,gy0,q*r[0]);});
      g.globalCompositeOperation="source-over";g.fillStyle="#15121F";g.fillRect(Math.round(X-q*1.5),Math.round(Y-q*5),q*3,q*5);
      if(bk){g.fillStyle="#3a3450";g.fillRect(Math.round(X-q),Math.round(Y-q*4.5),q*2,q*3.5);g.fillStyle="#EEF4FF";g.fillRect(Math.round(X-q*0.5),Math.round(Y-q*5),q,q);}   /* the back of the phone, the torch peeking over the top */
      else{g.fillStyle="#EEF4FF";g.fillRect(Math.round(X-q),Math.round(Y-q*4.5),q*2,q*3.5);}
    }else{
      g.fillStyle="#C9CEE0";g.fillRect(Math.round(X-q),Math.round(Y-q*2),q*2,q);g.fillStyle="#E8505B";g.fillRect(Math.round(X-q),Math.round(Y-q),q*2,q*2);
      var fh=Math.max(2,Math.round(3*fl));g.fillStyle="#FF8A1E";g.fillRect(Math.round(X-q),Math.round(Y-q*(2+fh)),q*2,q*fh);g.fillStyle="#FFE45C";g.fillRect(Math.round(X-q*0.5),Math.round(Y-q*(1.5+fh*0.6)),q,Math.max(q,q*fh*0.5));
      g.globalCompositeOperation="lighter";var gw=PX.rg(g,X,Y-q*4,0,X,Y-q*4,q*(10+fl*3));gw.addColorStop(0,"rgba(255,170,60,"+(0.45*fl)+")");gw.addColorStop(1,"rgba(255,140,40,0)");g.fillStyle=gw;g.fillRect(X-q*14,Y-q*18,q*28,q*28);
    }
    g.restore();
  }


  /* ---------------- the roller rink (the skate round) ----------------
     An 80s rink laid over the floor: a glossy maple oval with neon pink and cyan rails, a carpeted island in the
     middle where the performer plays, a mirror ball's spots sliding across it all.
     G = {cx, cy, rx, ry, ix, iy}: the oval's centre and radii and the island's radii, in screen pixels. */
  function rink(g,G,now,k,ice){
    if(!G)return;k=k===undefined?1:k;if(k<=0.01)return;
    if(ice)return iceRink(g,G,now,k);
    g.save();g.globalAlpha=k;
    /* carpet outside the rail: dark, with an 80s squiggle and triangle pattern */
    g.save();g.beginPath();g.rect(G.cx-G.rx-60,G.cy-G.ry-30,G.rx*2+120,G.ry*2+60);g.ellipse(G.cx,G.cy,G.rx,G.ry,0,0,6.2832,true);g.clip("evenodd");
    g.fillStyle="#140a28";g.fillRect(G.cx-G.rx-60,G.cy-G.ry-30,G.rx*2+120,G.ry*2+60);
    for(var i=0;i<46;i++){var px=G.cx-G.rx-50+((i*97)%Math.max(40,(G.rx*2+100))),py=G.cy-G.ry-20+((i*53)%Math.max(30,(G.ry*2+40)));
      g.strokeStyle=["#FF3DA8","#3DF2FF","#F5F23D","#8A5CFF"][i%4];g.globalAlpha=k*0.45;g.lineWidth=2;
      if(i%2){g.beginPath();g.moveTo(px,py);g.lineTo(px+8,py-6);g.lineTo(px+16,py);g.lineTo(px+24,py-6);g.stroke();}
      else{g.beginPath();g.moveTo(px,py);g.lineTo(px+7,py-10);g.lineTo(px+14,py);g.closePath();g.stroke();}}
    g.restore();g.globalAlpha=k;
    /* the maple track */
    g.save();g.beginPath();g.ellipse(G.cx,G.cy,G.rx,G.ry,0,0,6.2832);g.ellipse(G.cx,G.cy,G.ix,G.iy,0,0,6.2832,true);g.clip("evenodd");
    var wg=PX.lg(g,0,G.cy-G.ry,0,G.cy+G.ry);wg.addColorStop(0,"#b9773e");wg.addColorStop(0.5,"#d89a5a");wg.addColorStop(1,"#a8652f");
    g.fillStyle=wg;g.fillRect(G.cx-G.rx,G.cy-G.ry,G.rx*2,G.ry*2);
    g.strokeStyle="rgba(90,45,15,.35)";g.lineWidth=1;for(var py2=G.cy-G.ry;py2<G.cy+G.ry;py2+=Math.max(6,G.ry/9)){g.beginPath();g.moveTo(G.cx-G.rx,py2);g.lineTo(G.cx+G.rx,py2);g.stroke();}
    /* a shine across the polish, and the mirror ball's spots */
    var sh=PX.lg(g,G.cx-G.rx,0,G.cx+G.rx,0),so=((now/6000)%1);sh.addColorStop(Math.max(0,so-0.08),"rgba(255,255,255,0)");sh.addColorStop(so,"rgba(255,255,255,.18)");sh.addColorStop(Math.min(1,so+0.08),"rgba(255,255,255,0)");
    g.fillStyle=sh;g.fillRect(G.cx-G.rx,G.cy-G.ry,G.rx*2,G.ry*2);
    for(var d=0;d<26;d++){var an=d*0.9+now/2600,rr=0.25+((d*37)%70)/100,sx=G.cx+Math.cos(an)*G.rx*rr*0.95,sy=G.cy+Math.sin(an*1.3)*G.ry*rr*0.9;
      g.fillStyle=["rgba(255,255,255,.55)","rgba(255,61,168,.5)","rgba(61,242,255,.5)"][d%3];PX.oval(g,sx,sy,3,2,0);}
    g.restore();
    /* lane stripes (a dashed neon line round the middle of the track) */
    /* the dashed centre line, as moving pixel dashes */
    g.fillStyle="rgba(255,255,255,.35)";var dP=PX.unit(g),dRx=(G.rx+G.ix)/2,dRy=(G.ry+G.iy)/2,dOff=(now/4000)%1;
    for(var dk=0;dk<56;dk++){if(dk%2)continue;for(var dj=0;dj<3;dj++){var da=(dk+dj/3+dOff*2)/56*6.2832;g.fillRect(Math.round((G.cx+Math.cos(da)*dRx)/dP)*dP,Math.round((G.cy+Math.sin(da)*dRy)/dP)*dP,dP,dP);}}
    /* neon rails: outer and island, glowing */
    function rail(rx,ry,c1,c2){g.strokeStyle=c1;g.save();g.globalAlpha*=0.3;PX.ringO(g,G.cx,G.cy,rx,ry,0,12);g.restore();g.lineWidth=4;PX.ringO(g,G.cx,G.cy,rx,ry,0);g.shadowBlur=0;g.strokeStyle=c2;g.lineWidth=1.5;PX.ringO(g,G.cx,G.cy,rx,ry,0);}
    rail(G.rx,G.ry,"#FF3DA8","#ffd0ec");
    /* the island: purple carpet, a cyan rail, a little riser for the performer */
    g.fillStyle="#2a1650";PX.oval(g,G.cx,G.cy,G.ix,G.iy,0);
    g.strokeStyle="rgba(245,242,61,.35)";g.lineWidth=2;for(var z=0;z<5;z++){PX.ringO(g,G.cx,G.cy,G.ix*(0.25+z*0.15),G.iy*(0.25+z*0.15),0);}
    rail(G.ix,G.iy,"#3DF2FF","#d8fdff");
    g.restore();
  }
  /* the ice rink: the same oval, frozen. Snowbanks round the outside, scuffed blue-white ice, a frosty rail */
  function iceRink(g,G,now,k){
    g.save();g.globalAlpha=k;
    g.save();g.beginPath();g.rect(G.cx-G.rx-60,G.cy-G.ry-30,G.rx*2+120,G.ry*2+60);g.ellipse(G.cx,G.cy,G.rx,G.ry,0,0,6.2832,true);g.clip("evenodd");
    g.fillStyle="#1b2a48";g.fillRect(G.cx-G.rx-60,G.cy-G.ry-30,G.rx*2+120,G.ry*2+60);
    g.fillStyle="rgba(235,244,255,.85)";for(var i=0;i<60;i++){var a=i/60*6.2832,bx=G.cx+Math.cos(a)*(G.rx+10),by=G.cy+Math.sin(a)*(G.ry+6);PX.oval(g,bx,by,14+(i*7)%10,6+(i*3)%4,0);}
    g.restore();g.globalAlpha=k;
    g.save();g.beginPath();g.ellipse(G.cx,G.cy,G.rx,G.ry,0,0,6.2832);g.ellipse(G.cx,G.cy,G.ix,G.iy,0,0,6.2832,true);g.clip("evenodd");
    var ig=PX.lg(g,0,G.cy-G.ry,0,G.cy+G.ry);ig.addColorStop(0,"#bfe3f7");ig.addColorStop(0.5,"#e6f6ff");ig.addColorStop(1,"#a9d3ee");
    g.fillStyle=ig;g.fillRect(G.cx-G.rx,G.cy-G.ry,G.rx*2,G.ry*2);
    /* blade scuffs: long thin arcs round the oval */
    g.strokeStyle="rgba(120,160,200,.28)";g.lineWidth=1;
    for(var j=0;j<22;j++){var r=0.42+((j*37)%55)/100,a0=(j*1.7)%6.28;g.beginPath();g.ellipse(G.cx,G.cy,G.rx*r,G.ry*r,0,a0,a0+0.6+((j*13)%10)/10);g.stroke();}
    var sh=PX.lg(g,G.cx-G.rx,0,G.cx+G.rx,0),so=((now/5000)%1);sh.addColorStop(Math.max(0,so-0.1),"rgba(255,255,255,0)");sh.addColorStop(so,"rgba(255,255,255,.45)");sh.addColorStop(Math.min(1,so+0.1),"rgba(255,255,255,0)");
    g.fillStyle=sh;g.fillRect(G.cx-G.rx,G.cy-G.ry,G.rx*2,G.ry*2);
    for(var d=0;d<26;d++){var an=d*0.9+now/2600,rr=0.25+((d*37)%70)/100,sx=G.cx+Math.cos(an)*G.rx*rr*0.95,sy=G.cy+Math.sin(an*1.3)*G.ry*rr*0.9;
      g.fillStyle=["rgba(255,255,255,.8)","rgba(255,120,200,.45)","rgba(80,200,255,.5)"][d%3];PX.oval(g,sx,sy,3,2,0);}
    g.restore();
    function rail(rx,ry,c1,c2){g.strokeStyle=c1;g.save();g.globalAlpha*=0.3;PX.ringO(g,G.cx,G.cy,rx,ry,0,15);g.restore();g.lineWidth=5;PX.ringO(g,G.cx,G.cy,rx,ry,0);g.shadowBlur=0;g.strokeStyle=c2;g.lineWidth=1.5;PX.ringO(g,G.cx,G.cy,rx,ry,0);}
    rail(G.rx,G.ry,"#8fd8ff","#ffffff");
    g.fillStyle="#24365e";PX.oval(g,G.cx,G.cy,G.ix,G.iy,0);
    g.fillStyle="rgba(240,248,255,.9)";for(var z=0;z<14;z++){var za=z/14*6.2832;PX.oval(g,G.cx+Math.cos(za)*G.ix*0.82,G.cy+Math.sin(za)*G.iy*0.8,G.ix*0.14,G.iy*0.22,0);}
    rail(G.ix,G.iy,"#8fd8ff","#ffffff");
    g.restore();
  }
  /* where an oval rink sits on a floor running from y=top to y=bot (pixels), on a screen W wide */
  function rinkGeom(W,top,bot){
    var cy=(top+bot)/2,ry=Math.max(30,(bot-top)/2),rx=Math.min(W*0.47,Math.max(ry*1.8,W*0.4));
    return{cx:W/2,cy:cy,rx:rx,ry:ry,ix:Math.max(46,rx*0.26),iy:Math.max(18,ry*0.34)};
  }

  /* ---------------- ski (the ski round): the mountain, shared by the venue and the performer's follow view ----------------
     World units: x across (0 = the middle of the run), y down the mountain (0 = the start line). The course comes from a seed
     (the round number), so every screen builds the same gates, trees, rocks and ramps. */
  var SK={CH:320,GATE_DY:170,GATE_W:40};
  SK.seedFor=function(n){return 1+((n|0)*37)%997;};

  /* ---------- capture the flag: the arena, the rules and the bots' brains, shared by the venue, the performer's view, the
     server (which referees) and the Capture the flag designer (ctf.html) ----------
     A map is a grid of tiles {name, w, h, t}: t is w*h characters, row by row:
       .  floor      #  wall      > < ^ v  boost pad (shoves you that way)
       R  red base (red's flag sits in the middle of these)     B  blue base
       r  red spawn  b  blue spawn          s  sprint refill (fills your sprint meter; back after a while)
     Sprint: hold the sprint button to run faster. It drains a meter that charges back up slowly, and you need some
     charge to start. The refill pick-ups fill it at once.
     Positions are in tiles (x across, y down); on the wire they're fractions of the map (0..1). */
  var CTF={CH:".#><^vRBrbsp",TEAM:["#E8505B","#3B7BE8"],TNAME:["RED","BLUE"],SPEED:6.2,CARRY:0.85,PAD:2.4,TAG_R:1.0,TAKE_R:0.9,CAP_R:1.2,
    SPRINT:1.6,STAM:1.2,CHARGE:4.5,BODY_R:0.8,SPRINT_MIN:0.3,REFILL_MS:10000,REFILL_R:0.8,
    /* Kart Flag (st.kart): the same arenas, driven in karts. No tagging; the PULSE (a shockwave round you, with a cooldown)
       knocks your flag out of a carrier's hands and home, and spins other enemies out. Power-up boxes (map tile p) give one item. */
    K_SPEED:9.5,K_PULSE_R:3,K_PULSE_MS:8000,K_SPIN_MS:1300,K_BOX_MS:8000,K_BOX_R:0.85,K_OIL_R:0.75,K_OIL_MS:20000,K_SHIELD_MS:4000,K_NITRO_MS:2200,K_AIM_MS:700,K_LAUNCH_CD:4000,K_ITEMS:false,K_TAKE_R:1.25,K_TILE:44,K_Z:1.68,
    ITEMS:["nitro","oil","shield","mega"],ITEM_ICON:{nitro:"\u26A1",oil:"\uD83D\uDEE2",shield:"\uD83D\uDEE1",mega:"\uD83D\uDCA5"}};
  /* the built-in arena before sprint refills (a copy saved on this device that still matches is upgraded to the new one) */
  CTF.OLD_TWIN="#########################################......................................##............#............#............##.rr.........#.>>>....<<<.#.........bb.##.rr.........#.....##.....#.........bb.##.....>......#.....##.....#......<.....##......####..#.....##.....#..####......##............#...>....<...#............##......#........................#......##......#........................#......##.RRR............##..##............BBB.##.RRR............##..##............BBB.##.RRR.....>>>....##..##....<<<.....BBB.##.RRR............##..##............BBB.##......#........................#......##......#.........>....<.........#......##......#.....#............#.....#......##......####..#.....##.....#..####......##.....>......#.....##.....#......<.....##.rr.........#.....##.....#.........bb.##.rr.........#.>>>....<<<.#.........bb.##............#............#............##......................................#########################################";
  CTF.upgrade=function(m){if(m&&m.w===40&&m.h===24&&m.t===CTF.OLD_TWIN)return CTF.defaultMap();return m;};
  /* the built-in arena: Brian's Twin Forts, from the designer */
  CTF.defaultMap=function(){return{name:"Twin Forts",w:40,h:24,t:[
    "########################################",
    "#......................................#",
    "#............#............#............#",
    "#.rr.........#............#.........bb.#",
    "#.rr.........#.....##.....#.........bb.#",
    "#.....>......#.....##.....#......<.....#",
    "#......####..#.....##.....#..####......#",
    "#............#...>....<...#............#",
    "#......#.......s........s.......#......#",
    "#......#........................#......#",
    "#.RRR............##..##............BBB.#",
    "#.RRR............##..##.........s..BBB.#",
    "#.RRR..s..>>>....##..##....<<<.....BBB.#",
    "#.RRR............##..##............BBB.#",
    "#......#........................#......#",
    "#......#.........>....<.........#......#",
    "#......#.....#............#.....#......#",
    "#......####..#.....##.....#..####......#",
    "#.....>......#.....##.....#......<.....#",
    "#.rr.........#.....##.....#.........bb.#",
    "#.rr.........#............#.........bb.#",
    "#............#............#............#",
    "#......................................#",
    "########################################"].join("")};};
  /* the built-in Kart flag arena: wide and open (64 x 30), a few pillars to drift round, boost lanes down both sides and boxes at the crossings */
  CTF.kartDefault=function(){var w=64,h=30,G=[],x,y,mid=15;for(y=0;y<h;y++){G[y]=[];for(x=0;x<w;x++)G[y][x]=(x===0||y===0||x===w-1||y===h-1)?"#":".";}
    function set(x,y,c){if(x<=0||y<=0||x>=w-1||y>=h-1)return;G[y][x]=c;var mx=w-1-x,mc=c==="R"?"B":c==="r"?"b":c===">"?"<":c==="<"?">":c;G[y][mx]=mc;}
    function rect(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)set(xx,yy,c);}
    rect(3,mid-2,6,mid+1,"R");set(3,3,"r");set(3,h-4,"r");set(5,3,"r");set(5,h-4,"r");   /* base and spawns */
    rect(10,6,11,7,"#");rect(10,h-8,11,h-7,"#");rect(13,mid-1,13,mid,"#");   /* pillars near home */
    rect(20,3,21,5,"#");rect(20,h-6,21,h-4,"#");rect(19,mid-4,20,mid-4,"#");rect(19,mid+3,20,mid+3,"#");
    rect(27,9,28,10,"#");rect(27,h-11,28,h-10,"#");rect(30,mid-1,30,mid,"#");   /* the middle */
    for(x=9;x<=17;x+=4){set(x,2,">");set(x,h-3,">");}   /* boost lanes along the top and bottom, towards the middle */
    set(8,mid-2,">");set(8,mid+1,">");   /* out of each base along the open rows */
    set(22,mid-4,">");set(22,mid+3,">");   /* across the middle between the pillars, a clear run to the far side */
    set(16,mid-3,"p");set(16,mid+2,"p");set(25,mid,"p");set(28,4,"p");set(28,h-5,"p");   /* power-up boxes */
    return{name:"Open Circuit",w:w,h:h,t:G.map(function(r){return r.join("");}).join("")};};
  CTF.clean=function(m){
    if(!m||typeof m!=="object")return null;var w=m.w|0,h=m.h|0,t=String(m.t||"");
    if(w<16||w>80||h<10||h>50||t.length!==w*h)return null;var out="",i,hasR=false,hasB=false;
    for(i=0;i<t.length;i++){var c=t[i],x=i%w,y=(i/w)|0;if(CTF.CH.indexOf(c)<0)c=".";if(x===0||y===0||x===w-1||y===h-1)c="#";if(c==="R")hasR=true;if(c==="B")hasB=true;out+=c;}
    if(!hasR||!hasB)return null;return{name:String(m.name||"My arena").slice(0,40),w:w,h:h,t:out};};
  var CTFI=[];
  /* what a map works out to: where each flag sits, the spawn spots, and quick tile lookups (cached) */
  CTF.info=function(m){
    for(var k=0;k<CTFI.length;k++)if(CTFI[k].m===m)return CTFI[k].i;
    var w=m.w,h=m.h,base=[[0,0,0],[0,0,0]],sp=[[],[]],rf=[],bx=[],i;
    for(i=0;i<m.t.length;i++){var c=m.t[i],x=i%w+0.5,y=((i/w)|0)+0.5;if(c==="R"){base[0][0]+=x;base[0][1]+=y;base[0][2]++;}if(c==="B"){base[1][0]+=x;base[1][1]+=y;base[1][2]++;}if(c==="r")sp[0].push([x,y]);if(c==="b")sp[1].push([x,y]);if(c==="s")rf.push([x,y]);if(c==="p")bx.push([x,y]);}
    var bs=base.map(function(b){return b[2]?[b[0]/b[2],b[1]/b[2]]:[w/2,h/2];});
    [0,1].forEach(function(t){if(!sp[t].length)sp[t].push(bs[t].slice());});
    var I={w:w,h:h,base:bs,spawn:sp,refills:rf,boxes:bx,curve:m.curve||0,skin:m.skin||"",pit:m.pit||0,
      at:function(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=w||y>=h)return "#";return m.t[y*w+x];},
      solid:function(x,y){if(I.at(x,y)==="#")return true;var RP=I.ropes;if(RP&&I.mt!==undefined){var tr=Date.now();for(var rj=0;rj<RP.length;rj++){var rp=RP[rj];if(rp.team!==I.mt&&rp.until>tr&&PUSH.yseg(x,y,rp.x,rp.y,rp.x2,rp.y2)<0.22)return true;}}var R=(this&&this.rings)||I.rings;if(R){var tn=Date.now();for(var ri=0;ri<R.length;ri++){var rg=R[ri];if(rg.until>tn&&Math.abs(Math.hypot(x-rg.x,y-rg.y)-rg.r)<0.42)return true;}}return false;},   /* rings: the Conductor's orchestra, a wall while it lasts */
      pad:function(x,y){var c=I.at(x,y);return c===">"?[1,0]:c==="<"?[-1,0]:c==="^"?[0,-1]:c==="v"?[0,1]:null;},
      side:function(x,y){var d0=Math.hypot(x-bs[0][0],y-bs[0][1]),d1=Math.hypot(x-bs[1][0],y-bs[1][1]);return d0<=d1?0:1;}};
    CTFI.push({m:m,i:I});if(CTFI.length>6)CTFI.shift();return I;};
  /* moving a player (radius 0.32 tiles) by dx, dy with walls in the way: each axis on its own, so you slide along walls */
  CTF.move=function(I,p,dx,dy){var r=0.32;
    function hit(x,y){return I.solid(x-r,y-r)||I.solid(x+r,y-r)||I.solid(x-r,y+r)||I.solid(x+r,y+r);}
    if(I.rings&&hit(p.x,p.y)){var R0=I.rings;I.rings=null;if(!hit(p.x,p.y)){CTF.move(I,p,dx,dy);I.rings=R0;return p;}I.rings=R0;}   /* caught in a wall as it went up: walk free of it */
    if(hit(p.x,p.y)){for(var rr=0.1;rr<=2.01;rr+=0.1){var fr=null;for(var k=0;k<16&&!fr;k++){var ka=k*Math.PI/8,fx=p.x+Math.cos(ka)*rr,fy=p.y+Math.sin(ka)*rr;if(!hit(fx,fy))fr=[fx,fy];}if(fr){p.x=fr[0];p.y=fr[1];break;}}}   /* ended up inside a wall (a warp, a shove, lag): pop out to the nearest open spot instead of being stuck */
    var n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/0.25)||1;for(var s=0;s<n;s++){if(!hit(p.x+dx/n,p.y))p.x+=dx/n;if(!hit(p.x,p.y+dy/n))p.y+=dy/n;}return p;};
  /* ── Kart soccer (st.soc): the Kart flag karts on a dance-floor pitch, a disco ball for the ball, a goal at each end.
     The referee (the server, or this device in practice) runs the ball. Moves: HOP (a little jump; touch the ball in the
     air and it pops up), a second press in the air FLIPS (a dive that kicks the ball hard the way you point), hold after a hop
     to BOOST. Drive under a dropping ball and it settles on your hood: a DRIBBLE until you hop, flip, swerve hard or get hit.
     Red defends the left goal (its R tiles sit inside it), blue the right. Units: tiles and seconds. */
  CTF.SOC={BALLSPD:0.9,AIRHEAD:4,AIRFLIPZ:1,WALL:0.7,FLOORB:0.66,POP:1,BOOSTX:1.75,BR:0.42,KR:0.62,FRIC:0.5,AIRF:0.06,G:7.5,REST:0.75,KICK:2.6,FLIP_V:18,FLIP_MS:420,FLIP_WIN:1300,FLIP_DZ:0.3,HOP_MS:520,HOP_Z:0.95,KG:16,KJUMP:6.5,KTHRUST:17.5,LIFT_V:3.4,LIFT_MAX:3,AIR_TURN:11,PAD_MS:10000,PAD_R:1.1,KO_MS:2600,MAXV:22,DRIB_MAX:10.5,TURN_DROP:5.5,MOUTH:3,HOOD_Z:0.95,HOOD_GRIP:6,GOAL_H:2.6};   /* AIRHEAD/AIRFLIPZ: aerial touches and aerial flips drive the ball on a flat line where you hit it (sims: aerial goals 0% -> ~20% on a touch, 18% -> ~49% on a flip); WALL 0.7 and a taller goal (2.6) cut random board goals ~20% */
  /* the pitches: 0 Disco Pitch (square boards, the dance floor), 1 Reef Arena (big curved corners like a stadium's, an
     underwater skin). CTF.SOCV lists them; the referee picks one per match and tells everyone (round.ksoc = variant + 1). */
  CTF.SOCV=[{name:"Disco Pitch",skin:"disco",curve:0},{name:"Reef Arena",skin:"reef",curve:8},{name:"Sky Chasm",skin:"sky",curve:0,pit:1}];
  /* Sky Chasm: a bottomless pit across the middle with a ramp up to it on each side. Hit a ramp with speed and it throws you
     across; touch down in the pit and you fall (back to your spawn). The ball floats over the pit at kick-off until someone
     jumps up and hits it; if it drops into the pit it comes back floating. */
  CTF.PIT={HALF:3,RAMP:6,FLOATZ:2.3,MINV:3.5,LIP:1.1,RY:4};   /* LIP: the ramp's height at the drop; RY: the ramps stop this far from the top and bottom walls (go round them and you'll need to hop) */
  CTF.socRampH=function(I,x,y){if(!I.pit)return 0;var X=CTF.socPitX(I),P=CTF.PIT;if(y<P.RY||y>I.h-P.RY)return 0;if(x>X.r0&&x<=X.p0)return P.LIP*(x-X.r0)/P.RAMP;if(x>=X.p1&&x<X.r1)return P.LIP*(X.r1-x)/P.RAMP;return 0;};
  CTF.socPitX=function(I){var c=I.w/2,P=CTF.PIT;return{p0:c-P.HALF,p1:c+P.HALF,r0:c-P.HALF-P.RAMP,r1:c+P.HALF+P.RAMP};};
  /* one step for a kart on Sky Chasm: o {x,y,z,vz,kv,ma} -> "fall", "launch" (o.z/o.vz set), or null */
  CTF.socPitStep=function(I,o){if(!I.pit)return null;var X=CTF.socPitX(I),K=CTF.SOC;if(o.z>0.02||o.vz>0)return null;
    if(o.x>X.p0&&o.x<X.p1)return "fall";
    var c=Math.cos(o.ma),onR=CTF.socRampH(I,Math.min(Math.max(o.x,X.r0+0.01),X.r1-0.01),o.y)>0||o.y>=CTF.PIT.RY&&o.y<=I.h-CTF.PIT.RY,toward=onR&&((o.x<=X.p0&&o.x>X.r0&&c>0.3)||(o.x>=X.p1&&o.x<X.r1&&c<-0.3)),edge=o.x<=X.p0?X.p0-o.x:o.x-X.p1;
    if(toward&&edge<0.7&&o.kv>CTF.PIT.MINV){var v=Math.max(4,o.kv*Math.abs(c));o.z=CTF.PIT.LIP;o.vz=Math.max(K.KJUMP*0.8,Math.min(11,K.KG*(2*CTF.PIT.HALF+1)/(2*v)-1));return "launch";}   /* off the lip, from the ramp's height: thrown high enough to clear the gap at that speed */   /* off the lip: thrown high enough to clear the gap at that speed */
    return null;};
  CTF.socMap=function(v){var V=CTF.SOCV[v|0]||CTF.SOCV[0],w=52,h=30,G=[],x,y,cy=h/2;for(y=0;y<h;y++){G[y]=[];for(x=0;x<w;x++)G[y][x]=(x===0||y===0||x===w-1||y===h-1)?"#":".";}
    function both(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++){if(xx<=0||yy<=0||xx>=w-1||yy>=h-1)continue;G[yy][xx]=c;var mc=c==="R"?"B":c==="r"?"b":c;G[h-1-yy][w-1-xx]=mc;}}
    both(1,1,2,h-2,"#");both(1,cy-CTF.SOC.MOUTH,2,cy+CTF.SOC.MOUTH-1,"R");   /* the goals: a pocket in each end wall */
    both(3,1,3,1,"#");both(3,h-2,3,h-2,"#");both(4,1,4,1,"#");   /* rounded corners so nothing gets stuck in them */
    [[10,cy-6],[10,cy+5],[14,cy-2],[14,cy+1],[8,cy-1],[8,cy]].forEach(function(p){G[p[1]][p[0]]="r";G[h-1-p[1]][w-1-p[0]]="b";});
    if(V.pit){var X=CTF.socPitX({w:w});for(y=1;y<h-1;y++)for(x=Math.ceil(X.p0);x<Math.floor(X.p1);x++)G[y][x]="~";}   /* the chasm (floor to drive over, nothing to land on) */
    if(V.curve){var R=V.curve;for(y=1;y<h-1;y++)for(x=3;x<w-3;x++)if(CTF.socOut({w:w,h:h,curve:R},x+0.5,y+0.5,0))G[y][x]="#";}   /* the curved corners: the karts meet them as tiles, the ball as a true curve */
    return{name:V.name,w:w,h:h,curve:V.curve,skin:V.skin,pit:V.pit?1:0,t:G.map(function(r){return r.join("");}).join("")};};
  /* a curved corner: is (x,y) in one of the four corner squares and further than R-pad from its centre? -> [cx,cy,dist] or null */
  CTF.socCorner=function(I,x,y){var R=I.curve;if(!R)return null;var x0=3,x1=I.w-3,y0=1,y1=I.h-1,cx=x<x0+R?x0+R:x>x1-R?x1-R:null,cy=y<y0+R?y0+R:y>y1-R?y1-R:null;if(cx===null||cy===null)return null;return[cx,cy,Math.hypot(x-cx,y-cy)];};
  CTF.socOut=function(I,x,y,pad){var c=CTF.socCorner(I,x,y);return !!c&&c[2]>I.curve-(pad||0);};
  /* the boost pick-ups: one in each corner of the pitch. Drive over a lit one to fill your boost; it comes back 10 s later */
  CTF.socPads=function(I){return[[6,3.5],[I.w-6,3.5],[6,I.h-3.5],[I.w-6,I.h-3.5]];};
  CTF.socInit=function(st,I,now){var sy0=CTF.socSpotY(I);st.soc={sy:sy0,pads:[0,0,0,0],b:{x:I.w/2,y:sy0,z:I.pit?CTF.PIT.FLOATZ:0,vx:0,vy:0,vz:0},float:I.pit?1:0,score:[0,0],ko:(now||0)+1500,drib:null,last:null,hop:{},flip:{},vel:{},head:{},kz:{}};st.caps=st.soc.score;return st;};
  /* Sky Chasm: the ball's spot over the chasm changes every kick-off (one of five along the middle), so nobody can just wait at one */
  CTF.socSpotY=function(I){if(!I.pit)return I.h/2;var c=I.h/2,o=[-8,-4,0,4,8];return c+o[Math.floor(Math.random()*o.length)];};
  CTF.socKick=function(st,I,now){var S=st.soc,b=S.b;S.sy=CTF.socSpotY(I);b.x=I.w/2;b.y=S.sy;b.z=I.pit?CTF.PIT.FLOATZ:0;S.float=I.pit?1:0;b.vx=b.vy=b.vz=0;S.drib=null;S.ko=now+CTF.SOC.KO_MS;S.hop={};S.flip={};S.pads=[0,0,0,0];   /* after a goal the whole field resets: ball in the middle, every pick-up back, everyone on their kick-off spot */
    for(var id in st.pos){if(st.teams[id]===undefined)continue;var sp=CTF.spawnOf(I,st,id);st.pos[id]=[sp[0],sp[1],st.pos[id][2]];S.vel[id]=[0,0];}};
  /* a hop or a flip (o.a: the way you point) */
  CTF.socAct=function(st,id,a,o,now){var S=st.soc,ev=[];if(!S||st.teams[id]===undefined)return ev;o=o||{};
    if(a==="hop"){if((S.hop[id]||0)>now)return ev;S.hop[id]=now+CTF.SOC.HOP_MS;ev.push({k:"hop",id:id});
      if(S.drib===id){S.drib=null;S.b.vz=7.5;S.last=id;ev.push({k:"pop",id:id});}}
    else if(a==="flip"||a==="dhop"){var kzz=S.kz&&S.kz[id];if(!((S.hop[id]||0)>now||(kzz&&now-kzz[1]<400&&kzz[0]>0.1))||S.flip[id]&&S.flip[id].until>now)return ev;
      /* the second jump press, read against the way the car faces (o.k: the kind, from the stick): dhop a second hop (height only); f front flip, d diagonal flip, r barrel roll (these launch the car, o.a the launch way); b back flip, bd back diagonal (slow the car, no launch; a ball they hit pops up) */
      var fk=a==="dhop"?"h":["f","d","r","b","bd"].indexOf(o.k)>=0?o.k:"f";
      if(fk==="h"){S.hop[id]=now+CTF.SOC.HOP_MS;ev.push({k:"dhop",id:id});if(S.drib===id){S.drib=null;S.b.vz=7.5;S.last=id;ev.push({k:"pop",id:id});}return ev;}
      var fa=+o.a||0;S.flip[id]={until:now+CTF.SOC.FLIP_MS,dx:Math.cos(fa),dy:Math.sin(fa),k:fk,sd:o.sd>0?1:o.sd<0?-1:0};S.hop[id]=now+CTF.SOC.FLIP_MS;ev.push({k:"flip",id:id,a:+fa.toFixed(2),fk:fk,sd:o.sd|0});
      if(S.drib===id){var b=S.b;S.drib=null;S.last=id;delete S.flip[id];if(fk==="b"||fk==="bd"){b.vz=9*CTF.SOC.POP;b.vx*=0.3;b.vy*=0.3;ev.push({k:"pop",id:id});}else{b.vx=Math.cos(fa)*CTF.SOC.FLIP_V;b.vy=Math.sin(fa)*CTF.SOC.FLIP_V;b.vz=4;ev.push({k:"kick",id:id,v:CTF.SOC.FLIP_V});}}}
    return ev;};
  /* the ball, every frame: carried on a hood, or rolling, bouncing off the boards and the karts; goals */
  CTF.socTick=function(st,I,now,dt,pred){var S=st.soc,ev=[],K=CTF.SOC;if(!S||dt<=0)return ev;var b=S.b;dt=Math.min(dt,0.06);   /* pred: a player's own guess between the referee's updates (no goals, no dribbles) */
    if(S.ko>now){b.x=I.w/2;b.y=S.sy||I.h/2;b.z=I.pit?CTF.PIT.FLOATZ:0;b.vx=b.vy=b.vz=0;return ev;}
    var karts=[];for(var id in st.pos){if(st.teams[id]===undefined)continue;var q=st.pos[id];if(now-q[2]>600)continue;var v=S.vel[id]||[0,0],kr=S.kz&&S.kz[id],kh=kr&&now-kr[1]<400?kr[0]:((S.hop[id]||0)>now?K.HOP_Z:0);karts.push({id:id,x:q[0],y:q[1],vx:v[0],vy:v[1],kz:kh,air:kh>0.15,flip:S.flip[id]&&S.flip[id].until>now?S.flip[id]:null});}
    if(!pred){if(!S.pads)S.pads=[0,0,0,0];CTF.socPads(I).forEach(function(p,i){if(S.pads[i]>now)return;for(var j=0;j<karts.length;j++){var kk=karts[j];if(kk.kz<1.5&&Math.hypot(kk.x-p[0],kk.y-p[1])<K.PAD_R){S.pads[i]=now+K.PAD_MS;ev.push({k:"bpad",id:kk.id,i:i});return;}}});}   /* boost pick-ups */
    S.drib=null;   /* no sticky dribble any more: the ball just sits on the hood (see "on the hood" below) */
    if(false){var cr=null;karts.forEach(function(k){if(k.id===S.drib)cr=k;});
      if(!cr){S.drib=null;}else{var sp=Math.hypot(cr.vx,cr.vy),hd=sp>0.4?Math.atan2(cr.vy,cr.vx):(S.head[cr.id]||0),ph=S.head[cr.id];S.head[cr.id]=hd;
        var turn=ph===undefined?0:Math.abs(Math.atan2(Math.sin(hd-ph),Math.cos(hd-ph)))/dt;
        if(sp>K.DRIB_MAX||turn>K.TURN_DROP&&sp>3){S.drib=null;b.vx=cr.vx*0.8;b.vy=cr.vy*0.8;b.vz=1.5;ev.push({k:"drop",id:cr.id});}   /* too fast or too sharp a turn: it rolls off */
        else{b.x=cr.x+Math.cos(hd)*0.12;b.y=cr.y+Math.sin(hd)*0.12;b.z=1.0+Math.sin(now/180)*0.05;b.vx=cr.vx;b.vy=cr.vy;b.vz=0;
          karts.forEach(function(k){if(k.id===cr.id||st.teams[k.id]===st.teams[cr.id])return;if(Math.hypot(k.x-b.x,k.y-b.y)<K.KR+K.BR+0.1){var nx=b.x-k.x,ny=b.y-k.y,nd=Math.hypot(nx,ny)||1;S.drib=null;b.vx=nx/nd*8+k.vx*0.5;b.vy=ny/nd*8+k.vy*0.5;b.vz=3;S.last=k.id;ev.push({k:"steal",id:k.id,from:cr.id});}});   /* knocked off by an enemy */
          if(S.drib)return ev;}}}
    /* in the air: gravity; on the floor: rolling friction */
    if(S.float){if(Math.abs(b.vx)+Math.abs(b.vy)>0.05||b.vz>0.05)S.float=0;else{b.vz=0;b.z=CTF.PIT.FLOATZ+Math.sin(now/400)*0.12;}}   /* floating over the chasm until someone hits it */
    if(!S.float){b.vz-=K.G*dt;b.z+=b.vz*dt;}
    if(I.pit&&b.z<=0.05&&!S.float){var PX=CTF.socPitX(I);if(b.x>PX.p0&&b.x<PX.p1){S.sy=CTF.socSpotY(I);b.x=I.w/2;b.y=S.sy;b.z=CTF.PIT.FLOATZ;b.vx=b.vy=b.vz=0;S.float=1;S.drib=null;if(!pred)ev.push({k:"pitball"});}}   /* into the chasm: it comes back floating */
    if(b.z<=0){b.z=0;if(b.vz<-1.8){b.vz=-b.vz*K.FLOORB;}else b.vz=0;}
    var fr=Math.exp(-(b.z>0.05?K.AIRF:K.FRIC)*dt);b.vx*=fr;b.vy*=fr;
    /* move, bouncing off the boards (axis by axis, small steps) */
    /* the goals have a crossbar: a ball higher than it can't go in, it bounces off the top of the goal and back out */
    var gcy=I.h/2,inPk=function(x,y){return (x<3||x>I.w-3)&&Math.abs(y-gcy)<K.MOUTH;},high=b.z>K.GOAL_H-K.BR*0.3;
    if(inPk(b.x,b.y)&&b.z>K.GOAL_H-K.BR){b.z=K.GOAL_H-K.BR;if(b.vz>0)b.vz=-b.vz*0.3;}   /* inside the goal: the net's roof */
    var n=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*dt/0.2)),r=K.BR,solid=function(x,y){if(I.curve&&CTF.socCorner(I,x,y))return false;return I.at(x,y)==="#"||(high&&inPk(x,y));};   /* a curved corner is handled as a curve below */
    var bsp=K.BALLSPD||1;for(var s=0;s<n;s++){var nx=b.x+b.vx*bsp*dt/n,ny=b.y+b.vy*bsp*dt/n;   /* BALLSPD (tuning): how fast the ball travels across the pitch */
      if(solid(nx+(b.vx>0?r:-r),b.y-r*0.6)||solid(nx+(b.vx>0?r:-r),b.y+r*0.6)){if(Math.abs(b.vx)>4&&!pred)ev.push({k:"bank",x:+(b.x+(b.vx>0?r:-r)).toFixed(2),y:+b.y.toFixed(2)});b.vx=-b.vx*K.WALL;b.vz=Math.max(b.vz,Math.abs(b.vx)*0.12);}else b.x=nx;   /* off the boards like handball: bouncy, and it kicks up a little */
      if(solid(b.x-r*0.6,ny+(b.vy>0?r:-r))||solid(b.x+r*0.6,ny+(b.vy>0?r:-r))){if(Math.abs(b.vy)>4&&!pred)ev.push({k:"bank",x:+b.x.toFixed(2),y:+(b.y+(b.vy>0?r:-r)).toFixed(2)});b.vy=-b.vy*K.WALL;b.vz=Math.max(b.vz,Math.abs(b.vy)*0.12);}else b.y=ny;}
      if(I.curve){var cc=CTF.socCorner(I,b.x,b.y);if(cc&&cc[2]>I.curve-r){var nx2=(b.x-cc[0])/(cc[2]||1),ny2=(b.y-cc[1])/(cc[2]||1),vn=b.vx*nx2+b.vy*ny2;b.x=cc[0]+nx2*(I.curve-r);b.y=cc[1]+ny2*(I.curve-r);
        if(vn>0){b.vx-=(1+K.WALL)*vn*nx2;b.vy-=(1+K.WALL)*vn*ny2;b.vz=Math.max(b.vz,vn*0.3);if(vn>4&&!pred)ev.push({k:"bank",x:+b.x.toFixed(2),y:+b.y.toFixed(2)});}}}   /* off the curve: reflected round its normal, and it rides up the bank a little */
    /* karts */
    karts.forEach(function(k){var dx=b.x-k.x,dy=b.y-k.y,d=Math.hypot(dx,dy),kz=k.kz||0,fr=k.flip?0.3:0;
      /* on the hood: a ball sitting on top of a kart rides on it. Grip pulls the ball's speed toward the kart's, so drive
         straight and it travels with you; turn and the kart slides out from under it, and it rolls off the side naturally */
      var hz=kz+K.HOOD_Z;if(!k.flip&&d<K.KR*0.95&&b.z>hz-0.3&&b.z<hz+0.4&&b.vz<=0.6){b.z=hz;b.vz=0;var gk=1-Math.exp(-K.HOOD_GRIP*dt);b.vx+=(k.vx-b.vx)*gk;b.vy+=(k.vy-b.vy)*gk;
        if(Math.hypot(k.vx,k.vy)<2.5){var rx=d>0.05?dx/d:Math.cos(now/700),ry=d>0.05?dy/d:Math.sin(now/700);b.vx+=rx*3*dt;b.vy+=ry*3*dt;}   /* a slow or parked kart: the hood is curved, so the ball rolls off it */
        if(k.air&&!pred&&S.hoodHop!==k.id){S.hoodHop=k.id;b.vz=6.5*K.POP;S.last=k.id;ev.push({k:"pop",id:k.id});}else if(!k.air)S.hoodHop=null;   /* hop with it on the hood: pop it up */
        return;}
      if(d>=K.KR+K.BR+fr||d<1e-4)return;if(b.z>kz+1.4+fr*3||b.z+(k.flip?1.6:0.6)<kz)return;   /* passes over or under (a flipping kart reaches further, and down to the floor) */
      var nx=dx/d,ny=dy/d;S.last=k.id;
      if(k.flip&&(k.flip.k==="b"||k.flip.k==="bd")){var pv=Math.hypot(k.vx,k.vy)*0.3+2;b.vx=nx*pv+k.vx*0.2;b.vy=ny*pv+k.vy*0.2;b.vz=Math.max(b.vz,(b.z>kz+0.5?6:9)*K.POP);delete S.flip[k.id];if(!pred)ev.push({k:"kick",id:k.id,v:pv});}   /* a back flip: the ball pops UP, nudged away from where it touched the car */
      else if(k.flip){var f=k.flip;b.vx=f.dx*K.FLIP_V+k.vx*0.15;b.vy=f.dy*K.FLIP_V+k.vy*0.15;b.vz=k.air&&K.AIRFLIPZ!==undefined?Math.max(-2,Math.min(K.AIRFLIPZ,(b.z-(kz+0.75))*3+K.AIRFLIPZ)):Math.max(b.vz,6*K.POP);   /* AIRFLIPZ: an aerial flip drives it on a flatter line */delete S.flip[k.id];if(!pred)ev.push({k:"kick",id:k.id,v:K.FLIP_V});}   /* the flip kick: straight the way you flipped, popped up a little */
      else{var rv=(b.vx-k.vx)*nx+(b.vy-k.vy)*ny;if(rv<0){b.vx-=(1+K.REST)*rv*nx;b.vy-=(1+K.REST)*rv*ny;}
        var out=b.vx*nx+b.vy*ny,want=K.KICK+Math.hypot(k.vx,k.vy)*0.25;if(out<want){b.vx+=(want-out)*nx;b.vy+=(want-out)*ny;}
        var ks=Math.hypot(k.vx,k.vy);if(k.air&&K.AIRHEAD){b.vz=Math.max(-3,Math.min(K.AIRHEAD,(b.z-(kz+0.75))*4+1));var hw=K.KICK+ks*0.45,o2=b.vx*nx+b.vy*ny;if(o2<hw){b.vx+=(hw-o2)*nx;b.vy+=(hw-o2)*ny;}}   /* an aerial touch: the ball goes where you hit it, up a little if you catch it low, down if you catch it on top */
        else if(k.air)b.vz=Math.max(b.vz,(8.5+ks*0.25)*K.POP);else if(ks>3)b.vz=Math.max(b.vz,(3+(ks-3)*0.55)*K.POP);   /* a hop pops it right up; a fast hit lifts it */   /* a hop pops it up; a fast hit lifts it a little */
        ev.push({k:"touch",id:k.id});}
      b.x=k.x+nx*(K.KR+K.BR);b.y=k.y+ny*(K.KR+K.BR);});
    var spd=Math.hypot(b.vx,b.vy);if(spd>K.MAXV){b.vx*=K.MAXV/spd;b.vy*=K.MAXV/spd;}
    /* never stuck: if the ball hasn't really moved for 3 s (wedged against the boards, on a parked kart, between karts),
       it gets a little bounce out toward the middle of the pitch */
    var inW=function(x,y){var q=K.BR*0.6;return I.at(x,y)==="#"||I.at(x+q,y)==="#"||I.at(x-q,y)==="#"||I.at(x,y+q)==="#"||I.at(x,y-q)==="#";};
    if(inW(b.x,b.y)){var fr=null;for(var rr=0.15;rr<=3.01&&!fr;rr+=0.15)for(var ka2=0;ka2<16&&!fr;ka2++){var aa=ka2*Math.PI/8,fx=b.x+Math.cos(aa)*rr,fy=b.y+Math.sin(aa)*rr;if(!inW(fx,fy))fr=[fx,fy];}
      if(fr){var ex=fr[0]-b.x,ey=fr[1]-b.y,ed=Math.hypot(ex,ey)||1,vn=b.vx*ex/ed+b.vy*ey/ed;b.x=fr[0];b.y=fr[1];if(vn<0){b.vx-=vn*ex/ed*1.6;b.vy-=vn*ey/ed*1.6;}}}   /* a kart pinned the ball into the boards (or carried it over them on its hood): put it back on the nearest open spot, moving away from the wall */
    if(!pred){var sk=S.stk||(S.stk={x:b.x,y:b.y,t:now});if(Math.hypot(b.x-sk.x,b.y-sk.y)>0.35){sk.x=b.x;sk.y=b.y;sk.t=now;}
      else if(now-sk.t>3000&&(solid(b.x+1.2,b.y)||solid(b.x-1.2,b.y)||solid(b.x,b.y+1.2)||solid(b.x,b.y-1.2)||b.z>0.3||karts.some(function(k){return Math.hypot(k.x-b.x,k.y-b.y)<1.3;}))){var cx2=I.w/2-b.x,cy2=I.h/2-b.y,cd2=Math.hypot(cx2,cy2)||1;b.vx=cx2/cd2*7;b.vy=cy2/cd2*7;b.vz=5;b.z=Math.max(b.z,0.2);sk.t=now;ev.push({k:"unstick"});}}
    /* goals: over the line inside the pocket */
    var cy=I.h/2,inMouth=Math.abs(b.y-cy)<K.MOUTH-0.1;
    if(!pred&&inMouth&&(b.x<3-r*0.2||b.x>I.w-3+r*0.2)){var t=b.x<I.w/2?1:0;S.score[t]++;st.caps=S.score;var sc=S.last&&st.teams[S.last]===t?S.last:null;if(sc)st.score[sc]=(st.score[sc]||0)+100;
      ev.push({k:"goal",t:t,by:sc,own:S.last&&!sc?S.last:null,s:S.score.slice()});CTF.socKick(st,I,now);}
    return ev;};
  CTF.socPub=function(st,now){var S=st.soc;if(!S)return null;var b=S.b,f=function(v){return +v.toFixed(2);};
    var hop={},flip={};for(var h in S.hop)if(S.hop[h]>now)hop[h]=S.hop[h]-now;for(var fl in S.flip)if(S.flip[fl].until>now)flip[fl]=(S.flip[fl].k||"f")+(S.flip[fl].sd>0?"+":S.flip[fl].sd<0?"-":"");
    var kz={};for(var kk in S.kz||{})if(now-S.kz[kk][1]<400&&S.kz[kk][0]>0.05)kz[kk]=+S.kz[kk][0].toFixed(2);
    return{b:[f(b.x),f(b.y),f(b.z),f(b.vx),f(b.vy),f(b.vz)],sy:S.sy,fl:S.float?1:0,s:S.score,ko:Math.max(0,S.ko-now),d:S.drib,hop:hop,flip:flip,kz:kz,p:(S.pads||[0,0,0,0]).map(function(t){return Math.max(0,Math.round(t-now));})};};
  CTF.socMirror=function(st,m,now){if(!m)return;var S=st.soc||(st.soc={b:{x:0,y:0,z:0,vx:0,vy:0,vz:0},score:[0,0],ko:0,drib:null,hop:{},flip:{},vel:{},head:{}});
    var b=m.b||[];S.srv={x:b[0],y:b[1],z:b[2],vx:b[3],vy:b[4],vz:b[5],t:now};S.score=m.s||S.score;st.caps=S.score;if(m.sy!==undefined)S.sy=m.sy;S.float=m.fl?1:0;S.ko=now+(m.ko||0);S.drib=m.d||null;S.hopR={};for(var h in m.hop||{})S.hopR[h]=now+m.hop[h];S.flipR=m.flip||{};S.kzR=m.kz||{};if(m.p)S.pads=m.p.map(function(ms){return now+ms;});};
  /* the bot: get behind the ball (on the line from the goal it's attacking), then drive through it; hop and flip when lined up.
     One bot in three hangs back between the ball and its own goal when the ball is in its half */
  CTF.socBot=function(st,I,id,k,now,skill){var S=st.soc,t=st.teams[id];if(!S)return{x:0,y:0,act:null};var b=S.b,K=CTF.SOC,gx=t===0?I.w-2:2,gy=I.h/2,ox=t===0?2:I.w-2;
    if(S.ko>now){var sp=CTF.spawnOf(I,st,id);return{x:sp[0]-k.x,y:sp[1]-k.y,sp:0.5,act:null};}
    if(S.drib===id){var ax=gx-k.x,ay=gy-k.y,ad=Math.hypot(ax,ay);return{x:ax,y:ay,sp:0.55,act:ad<12&&Math.random()<0.04*skill?"hop":null,flipA:Math.atan2(ay,ax)};}   /* dribbling: walk it toward goal, then pop and flip */
    /* rotation: every bot ranks its whole team (people too) the same way, so they agree on jobs. The one best placed for the
       ball (closest to the spot behind it, and on the right side of it) attacks; the next supports, hanging back and wide
       for a pass or a rebound; the rest defend, sitting between the ball and their own goal and clearing it when it comes close */
    var mates=Object.keys(st.teams).filter(function(q){return st.teams[q]===t&&st.pos[q]&&now-st.pos[q][2]<1500;}),dgx0=gx-b.x,dgy0=gy-b.y,dg0=Math.hypot(dgx0,dgy0)||1,bsx=b.x-dgx0/dg0*1.2,bsy=b.y-dgy0/dg0*1.2;
    var cost=function(q){var p=q===id?[k.x,k.y]:st.pos[q],d=Math.hypot(p[0]-bsx,p[1]-bsy),wrong=(t===0?p[0]>b.x+0.5:p[0]<b.x-0.5)?4:0;return d+wrong+(q===id?0:0.01);};
    mates.sort(function(a,c){return cost(a)-cost(c)||(a<c?-1:1);});var role=mates.indexOf(id);if(role<0)role=0;var n=mates.length;
    var dOwn=Math.hypot(b.x-ox,b.y-gy),clamp=function(x,y){return[Math.max(3.5,Math.min(I.w-3.5,x)),Math.max(2,Math.min(I.h-2,y))];};
    if(role>0){var dB=Math.hypot(b.x-k.x,b.y-k.y);
      if(role>=2||(n===2&&role===1&&dOwn<I.w*0.45)){   /* the keeper: on the line from the ball to the middle of their goal, a few tiles out */
        var out=Math.min(4.5,Math.max(2.2,dOwn*0.4)),kx=ox+(b.x-ox)/(dOwn||1)*out,ky=gy+(b.y-gy)/(dOwn||1)*out;if(role>=3){ky+=(role%2?2.2:-2.2);}
        if(!(dB<3.2&&dOwn<11)){var kp=clamp(kx,ky),kd=Math.hypot(kp[0]-k.x,kp[1]-k.y);return{x:kp[0]-k.x,y:kp[1]-k.y,sp:kd>0.8?0.85:0,act:null,boost:kd>9};}}   /* ball close to the goal and to them: clear it (falls through to the attack below) */
      else{   /* support: back from the ball toward their own goal, out wide on the side with more room */
        var side=b.y<gy?1:-1,sx0=b.x+(ox-b.x)*0.38,sy0=b.y+side*Math.min(6,I.h*0.3),sp0=clamp(sx0,sy0);
        if(!(dB<2.2)){var sd0=Math.hypot(sp0[0]-k.x,sp0[1]-k.y);return{x:sp0[0]-k.x,y:sp0[1]-k.y,sp:sd0>1?0.8:0.1,act:null,boost:sd0>10};}}}
    var dgx=gx-b.x,dgy=gy-b.y,dg=Math.hypot(dgx,dgy)||1,ux=dgx/dg,uy=dgy/dg,px=b.x-ux*1.2,py=b.y-uy*1.2;   /* the spot behind the ball */
    var tox=b.x-k.x,toy=b.y-k.y,tod=Math.hypot(tox,toy)||1,align=(tox*ux+toy*uy)/tod;
    if(align<0.55&&tod<3){var sx=-uy,sy=ux;if((k.x-b.x)*sx+(k.y-b.y)*sy<0){sx=-sx;sy=-sy;}px+=sx*1.3;py+=sy*1.3;}   /* on the wrong side: swing round it */
    var go=align>0.75||Math.hypot(px-k.x,py-k.y)<0.7,tx=go?b.x+b.vx*0.15:px,ty=go?b.y+b.vy*0.15:py,act=null;
    var nose=k.ka||0,bAng=Math.atan2(toy,tox),off=Math.abs(Math.atan2(Math.sin(bAng-nose),Math.cos(bAng-nose))),fk="f",side=Math.sin(bAng-nose)>0?1:-1;
    if(go&&tod<2.2&&b.z<0.8&&Math.random()<0.07*skill){if(off<0.45&&align>0.8){act="hop";fk="f";}else if(off<1.1){act="hop";fk="d";}else if(off<2.1){act="hop";fk="r";}}   /* close to the ball: a front flip straight through it, a diagonal flip a bit off the nose, a barrel roll into it when it's beside the car */
    /* an aerial: the ball's up in the air ahead and coming within reach: jump, then boost up into it */
    var air=null,az=b.z+Math.max(0,b.vz)*0.25;if(!(k.z>0.05)&&az>1.05&&az<K.LIFT_MAX+0.9&&tod<3.2+az&&off<0.6&&(k.boost===undefined||k.boost>0.3)&&Math.random()<0.25*skill){act="air";air={dbl:az>2.2&&Math.random()<0.6};}
    var boost=(go&&tod>2.8&&off<0.35)||(!go&&Math.hypot(px-k.x,py-k.y)>8&&off<0.5);   /* boost: charging at a lined-up ball, or a long way off the spot behind it */
    return{x:tx-k.x,y:ty-k.y,sp:go?0.9:0.8,act:act,flipA:fk==="f"?Math.atan2(uy,ux):bAng,fk:fk,sd:side,air:air,boost:boost};};
  /* a soccer bot's car, the same for the server's bots and practice: steer to what socBot wants, BOOST (a meter like yours: drains
     0.5 a second, refills slowly and on the pads), jump for real (height, gravity), boost up into an aerial (LIFT, like you do),
     a second jump (double jump, or a flip / diagonal / barrel roll into the ball). b: the bot's own state (x, y, ka, kv...).
     Returns the hops and flips to send (socAct) and the car's height, which goes out with its position */
  CTF.socBotDrive=function(st,I,id,b,now,dt,skill,spd){var K=CTF.SOC,S=st.soc,acts=[];spd=spd||1;if(b.z===undefined){b.z=0;b.vz=0;b.boost=1;b.lift=0;b.flipEnd=0;b.hopAt=0;b.dhopAt=0;}
    var o=CTF.socBot(st,I,id,b,now,skill),md=Math.hypot(o.x,o.y),ta=Math.atan2(o.y,o.x),da=Math.atan2(Math.sin(ta-b.ka),Math.cos(ta-b.ka)),inA=b.z>0.02||b.vz>0,inF=now<b.flipEnd;
    if(md>0.05&&!inF)b.ka+=Math.max(-dt*(inA?K.AIR_TURN*0.6:6),Math.min(dt*(inA?K.AIR_TURN*0.6:6),da));
    var boosting=!inF&&b.boost>0.04&&(inA?b.lift>now:!!o.boost);
    var tv=CTF.K_SPEED*spd*(o.sp||0)*(0.85+0.15*skill)*(md>0.05?Math.max(0.3,Math.cos(Math.min(1.5,Math.abs(da)))):0);
    if(boosting){tv=CTF.K_SPEED*spd*K.BOOSTX;b.boost=Math.max(0,b.boost-dt*0.5);}else b.boost=Math.min(1,b.boost+dt*0.09);
    if(S&&S.pads&&!inA)CTF.socPads(I).forEach(function(p,i){if(Math.hypot(b.x-p[0],b.y-p[1])<K.PAD_R&&(S.pads[i]||0)<=now+50)b.boost=1;});   /* over a boost pad: full */
    var ma=b.ka;if(inF){ma=b.flipA;if(b.flipK!=="r")b.ka=b.flipA;tv=CTF.K_SPEED*spd*1.25;}
    if(inA&&!boosting&&!inF)tv=b.kv;   /* in the air: keeps its speed */
    b.kv+=(tv-b.kv)*Math.min(1,dt*(boosting?3:2.5));
    /* height: gravity, or LIFT while boosting after an aerial jump */
    if(inA){if(boosting&&!b.flipped){b.vz+=(K.LIFT_V-b.vz)*Math.min(1,dt*9);if(b.z>=K.LIFT_MAX-0.05)b.vz=Math.min(b.vz,0);}else b.vz-=K.KG*dt;b.z+=b.vz*dt;if(b.z>K.LIFT_MAX){b.z=K.LIFT_MAX;b.vz=Math.min(0,b.vz);}if(b.z<=0){b.z=0;b.vz=0;b.flipped=false;b.lift=0;}}
    var ox=b.x,oy=b.y;CTF.move(I,b,Math.cos(ma)*b.kv*dt,Math.sin(ma)*b.kv*dt);b.vx=dt>0?(b.x-ox)/dt:0;b.vy=dt>0?(b.y-oy)/dt:0;
    if(I.pit){var pq={x:b.x,y:b.y,z:b.z,vz:b.vz,kv:b.kv,ma:ma},pr=CTF.socPitStep(I,pq);if(pr==="launch"){b.z=pq.z;b.vz=pq.vz;acts.push(["hop",{}]);}
      else if(pr==="fall"){var sp=CTF.spawnOf(I,st,id);b.x=sp[0];b.y=sp[1];b.kv=0;b.z=0;b.vz=0;acts.push(["fell",{}]);}}   /* Sky Chasm: the ramps throw it over; down in the pit it's back to spawn */
    /* jumps */
    if(!inA&&now>b.hopAt+700){
      if(o.act==="hop"){b.hopAt=now;b.vz=K.KJUMP;b.z=0.03;acts.push(["hop",{}]);b.flipDue=now+140+Math.random()*110;b.flipA=o.flipA;b.flipK=o.fk||"f";b.flipSd=o.sd||0;}
      else if(o.act==="air"){b.hopAt=now;b.vz=K.KJUMP;b.z=0.03;acts.push(["hop",{}]);b.lift=now+1600;b.dhopAt=o.air&&o.air.dbl?now+260:0;}}
    if(b.dhopAt&&now>=b.dhopAt){b.dhopAt=0;b.vz=Math.max(b.vz,K.KJUMP*0.8);acts.push(["dhop",{}]);}   /* a high ball: the second jump too */
    if(b.flipDue&&now>=b.flipDue){b.flipDue=0;b.flipEnd=now+K.FLIP_MS;b.flipped=true;b.lift=0;acts.push(["flip",{a:b.flipA,k:b.flipK,sd:b.flipSd}]);}
    if(b.lift>now&&S&&S.b&&Math.hypot(S.b.x-b.x,S.b.y-b.y)<0.9&&Math.abs((S.b.z||0)-b.z)<1)b.lift=0;   /* touched it: stop boosting */
    return{acts:acts,z:b.z,boosting:boosting};};
  /* Kart soccer pictures: the pitch is a disco dance floor (panels that light up in patterns on the beat), white pitch
     lines, a net in each goal pocket with posts in the team colours; the ball is a mirror ball throwing light about */
  CTF.drawSoc=function(g,I,V,now,beat,st){var s=V.s,w=I.w,h=I.h,cy=h/2,K=CTF.SOC,P=Math.max(1,Math.round(s/16)),bt=Math.floor(beat||now/500),ph=(beat||now/500)%1;
    var reef=I.skin==="reef",sky=I.skin==="sky",PAL=sky?["#3a3f6e","#353a66","#40457a","#383c6c","#3d4272"]:reef?["#0b3a55","#0d4466","#0a3550","#0f4a5e","#0c3d5c"]:["#1e1238","#101d40","#331033","#0e2c34","#2a1f0c"],LIT=sky?["#ffd86a","#ff9bd2","#9ff5ff","#b6ff3d","#ffb02e"]:reef?["#3df2ff","#6fe3ff","#2fe0c0","#9ff5ff","#5fd0ff"]:["#b04dff","#3d8bff","#ff4fb0","#2fe0c0","#ffc23d"];
    var WC=reef?["#0a1a2a","#24405a","#356080","#0d2236","#19324c"]:["#0e0a1c","#2a2050","#3d3178","#17112e","#241c46"];   /* the boards: deep, top, padded top, face, face edge */
    var x0=Math.max(0,Math.floor((0-V.ox)/s)-1),x1=Math.min(w,Math.ceil((V.vw-V.ox)/s)+1),y0=Math.max(0,Math.floor((V.vt-V.oy)/s)-1),y1=Math.min(h,Math.ceil((V.vt+V.vh-V.oy)/s)+1);
    for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++){var c=I.at(x+0.5,y+0.5),X=Math.round(V.X(x)),Y=Math.round(V.Y(y)),S2=Math.round(V.X(x+1))-X;
      if(c==="~"){var dz=(Math.sin(x*1.7+y*0.9)+1)/2;g.fillStyle=dz>0.5?"#0b1236":"#0d1640";g.fillRect(X,Y,S2,S2);   /* the chasm: sky, far below */
        var cl=(Math.sin((x*0.8+now/2500)+y*0.35)+1)/2;if(cl>0.82){g.fillStyle="rgba(200,210,255,.16)";g.fillRect(X,Y+P,S2,S2-P*2);}if((x*31+y*17+Math.floor(now/700))%23===0){g.fillStyle="#fff";g.fillRect(X+S2/2,Y+S2/2,P,P);}continue;}
      if(I.curve&&x>=3&&x<w-3){var czn=CTF.socCorner(I,x+0.5,y+0.5);if(czn&&czn[2]>I.curve-0.2){g.fillStyle=WC[czn[2]>I.curve+1.2?0:1];g.fillRect(X,Y,S2,S2);continue;}}   /* behind a curved corner: wall (its edge is drawn as a smooth arc below) */
      if(c==="#"){var fl=function(dx,dy){var cc=I.at(x+0.5+dx,y+0.5+dy);return cc!=="#";},fD=fl(0,1),fU=fl(0,-1),fL=fl(-1,0),fR=fl(1,0),edge=fD||fU||fL||fR;
        if(!edge){g.fillStyle=WC[0];g.fillRect(X,Y,S2,S2);continue;}   /* deep in the wall: dark */
        g.fillStyle=WC[1];g.fillRect(X,Y,S2,S2);g.fillStyle=WC[2];g.fillRect(X+P,Y+P,S2-P*2,S2-P*4);   /* the board's padded top */
        if(reef&&(x*7+y*3)%5===0){g.fillStyle=["#ff7a5c","#ff4fd8","#ffb02e"][(x+y)%3];g.fillRect(X+P*2,Y+P*2,P*3,P*2);g.fillRect(X+P*3,Y,P,P*2);}   /* coral on the reef's walls */
        if(fD){g.fillStyle=WC[3];g.fillRect(X,Y+S2-P*5,S2,P*5);g.fillStyle=WC[4];g.fillRect(X,Y+S2-P*5,S2,P);}   /* the face you can see, toward the bottom of the screen */
        var ne=(Math.sin(now/300+x*0.4+y*0.4)+1)/2,nc=ne>0.5?"#3DF2FF":(reef?"#ff7a5c":"#ff4fb0"),T=Math.max(2,P*2);g.fillStyle=nc;g.globalAlpha=0.75+0.25*ne;   /* a neon strip along every edge that faces the pitch: you can see exactly where to bank it */
        if(fD)g.fillRect(X,Y+S2-T,S2,T);if(fU)g.fillRect(X,Y,S2,T);if(fL)g.fillRect(X,Y,T,S2);if(fR)g.fillRect(X+S2-T,Y,T,S2);g.globalAlpha=1;continue;}
      var inGoal=x<3||x>=w-3;if(inGoal){g.fillStyle=reef?((x+y)%2?"#08263a":"#0a2c44"):(x+y)%2?"#16122a":"#1b1632";g.fillRect(X,Y,S2,S2);continue;}
      var hsh=Math.sin(x*12.9898+y*78.233+bt*3.7)*43758.5453;hsh-=Math.floor(hsh);var pat=((x>>1)+(y>>1)+bt)%5,lit=hsh<0.1||(bt%4===0&&((x+y)%6===bt%6));   /* a pattern that changes every beat */
      var ci=(pat+((x+y)&1))%5;g.fillStyle=PAL[ci];g.fillRect(X,Y,S2,S2);
      if(lit){g.globalAlpha=0.55*(1-ph*0.7);g.fillStyle=LIT[ci];g.fillRect(X+P,Y+P,S2-P*2,S2-P*2);g.globalAlpha=1;}
      g.fillStyle="rgba(0,0,0,.35)";g.fillRect(X,Y+S2-P,S2,P);g.fillRect(X+S2-P,Y,P,S2);}   /* the seams between panels */
    /* the lines */
    var L=Math.max(2,P*2);g.fillStyle="rgba(255,255,255,.75)";var lx=function(xa,ya,xb,yb){g.fillRect(Math.round(V.X(xa))-L/2,Math.round(V.Y(ya))-L/2,Math.max(L,Math.round((xb-xa)*s)+L),Math.max(L,Math.round((yb-ya)*s)+L));};
    var CR=I.curve||0;if(!I.pit)lx(w/2,1,w/2,h-1);lx(3,1+CR,3,h-1-CR);lx(w-3,1+CR,w-3,h-1-CR);lx(3+CR,1,w-3-CR,1);lx(3+CR,h-1,w-3-CR,h-1);
    lx(3,cy-7,9,cy-7);lx(3,cy+7,9,cy+7);lx(9,cy-7,9,cy+7);lx(w-9,cy-7,w-3,cy-7);lx(w-9,cy+7,w-3,cy+7);lx(w-9,cy-7,w-9,cy+7);   /* the boxes */
    if(!I.pit){g.strokeStyle="rgba(255,255,255,.75)";g.lineWidth=L;g.beginPath();g.arc(V.X(w/2),V.Y(cy),4*s,0,Math.PI*2);g.stroke();g.beginPath();g.arc(V.X(w/2),V.Y(cy),0.25*s,0,Math.PI*2);g.fillStyle="#fff";g.fill();}
    if(I.pit){var PX=CTF.socPitX(I),PP=CTF.PIT,ky=s*0.85,ry0=PP.RY,ry1=h-PP.RY;   /* Sky Chasm in 3D: the pit's depth, then each ramp as a raised wedge */
      /* depth: the chasm darkens toward its middle, its lips cast a shadow down into it */
      var pg=g.createLinearGradient(V.X(PX.p0),0,V.X(PX.p1),0);pg.addColorStop(0,"rgba(0,0,0,.55)");pg.addColorStop(0.25,"rgba(0,0,0,0)");pg.addColorStop(0.75,"rgba(0,0,0,0)");pg.addColorStop(1,"rgba(0,0,0,.55)");g.fillStyle=pg;g.fillRect(V.X(PX.p0),V.Y(1),(PX.p1-PX.p0)*s,(h-2)*s);
      [[PX.r0,PX.p0,1],[PX.p1,PX.r1,-1]].forEach(function(rp){var n=Math.round((rp[1]-rp[0])*4);
        for(var i=0;i<n;i++){var xa=rp[0]+i/4,xb=xa+0.25,hm=CTF.socRampH(I,(xa+xb)/2,h/2),Xa=Math.round(V.X(xa)),Xb=Math.round(V.X(xb)),top=Math.round(V.Y(ry0)-hm*ky),bot=Math.round(V.Y(ry1)-hm*ky),k=hm/PP.LIP;
          var lt=Math.round(70+k*80),sc2="rgb("+(lt+20)+","+(lt+10)+","+(lt+60)+")";g.fillStyle=sc2;g.fillRect(Xa,top,Xb-Xa,bot-top);   /* the slope, lighter as it rises */
          if(i%4===0){g.fillStyle="rgba(0,0,0,.18)";g.fillRect(Xa,top,Math.max(1,P),bot-top);}   /* plank seams */
          g.fillStyle="rgb("+Math.round(30+k*20)+","+Math.round(24+k*16)+","+Math.round(60+k*30)+")";g.fillRect(Xa,bot,Xb-Xa,Math.round(V.Y(ry1))-bot);   /* the front face: the ramp's side, toward you */
          g.fillStyle="rgba(255,255,255,.25)";g.fillRect(Xa,top,Xb-Xa,Math.max(1,P));}   /* the far edge catching the light */
        var lipX=rp[2]>0?PX.p0:PX.p1,LX=Math.round(V.X(lipX)),lt2=Math.round(V.Y(ry0)-PP.LIP*ky),lb=Math.round(V.Y(ry1)-PP.LIP*ky);
        g.fillStyle="#120c26";g.fillRect(rp[2]>0?LX:LX-P*3,lt2,P*3,Math.round(V.Y(ry1))-lt2);   /* the drop at the lip */
        for(var yy=ry0;yy<ry1;yy+=0.5){g.fillStyle=Math.floor(yy*2)%2?"#F5C518":"#14102a";g.fillRect(rp[2]>0?LX-P*3:LX,Math.round(V.Y(yy)-PP.LIP*ky),P*3,Math.ceil(s/2));}   /* hazard stripes along the lip */
        for(var ay=ry0+2;ay<ry1-1;ay+=4){var ax=V.X((rp[0]+rp[1])/2),hmid=CTF.socRampH(I,(rp[0]+rp[1])/2,h/2),ayy=V.Y(ay)-hmid*ky,u=Math.max(2,P*3),dir=rp[2],off=((now/300)%1)*u*2*dir;g.fillStyle="rgba(255,216,106,.85)";
          for(var q=0;q<3;q++){var qx=ax+off+(q-1)*u*2.2*dir;g.beginPath();g.moveTo(qx,ayy-u);g.lineTo(qx+u*dir,ayy);g.lineTo(qx,ayy+u);g.lineTo(qx-u*0.6*dir,ayy+u);g.lineTo(qx+u*0.4*dir,ayy);g.lineTo(qx-u*0.6*dir,ayy-u);g.closePath();g.fill();}}});
      /* the lips beside the ramps (no ramp near the walls): hazard stripes at floor level */
      [PX.p0,PX.p1].forEach(function(ex,ei){[[1,ry0],[ry1,h-1]].forEach(function(seg){for(var yy=seg[0];yy<seg[1];yy+=0.5){g.fillStyle=Math.floor(yy*2)%2?"#F5C518":"#14102a";g.fillRect(Math.round(V.X(ex))-(ei?0:P*3),Math.round(V.Y(yy)),P*3,Math.ceil(s/2));}});});}
    if(reef){   /* underwater: light rippling across the floor, bubbles rising, kelp swaying by the boards */
      g.globalAlpha=0.12;g.fillStyle="#bff8ff";for(var ci2=0;ci2<14;ci2++){var cxw=(ci2*7.3+now/900*(ci2%2?1:-1))%(w-6),cyw=(ci2*4.1+Math.sin(now/1300+ci2)*2)%(h-2);if(cxw<0)cxw+=w-6;if(cyw<0)cyw+=h-2;g.beginPath();g.ellipse(V.X(3+cxw),V.Y(1+cyw),s*2.2,s*0.7,Math.sin(now/1500+ci2)*0.4,0,Math.PI*2);g.fill();}g.globalAlpha=1;
      for(var bb=0;bb<18;bb++){var bxp=3+((bb*11.7)%(w-6)),byp=(h-1)-(((now/1000*(0.8+bb%3*0.3))+bb*1.7)%(h-2)),br=Math.max(P,Math.round(s*(0.1+bb%3*0.05)));g.strokeStyle="rgba(200,245,255,.55)";g.lineWidth=Math.max(1,P);g.beginPath();g.arc(V.X(bxp+Math.sin(now/400+bb)*0.3),V.Y(byp),br,0,Math.PI*2);g.stroke();}
      [[4,3],[4,h-4],[w-5,3],[w-5,h-4],[w/2-8,1.6],[w/2+8,h-1.6]].forEach(function(k,i){var kx=V.X(k[0]),ky=V.Y(k[1]);for(var sg=0;sg<5;sg++){var sw=Math.sin(now/600+i+sg*0.6)*P*3*sg/4;g.fillStyle=sg%2?"#2fa36a":"#3fc47e";g.fillRect(Math.round(kx+sw),Math.round(ky-sg*P*4),P*3,P*4);}});}
    if(I.curve){var RR=I.curve,cn=[[3+RR,1+RR,Math.PI,1.5*Math.PI],[w-3-RR,1+RR,1.5*Math.PI,2*Math.PI],[w-3-RR,h-1-RR,0,0.5*Math.PI],[3+RR,h-1-RR,0.5*Math.PI,Math.PI]];   /* the curved corners: a smooth glowing edge */
      cn.forEach(function(q){var ne2=(Math.sin(now/300+q[0])+1)/2;g.strokeStyle=reef?(ne2>0.5?"#3DF2FF":"#ff7a5c"):(ne2>0.5?"#3DF2FF":"#ff4fb0");g.lineWidth=Math.max(3,P*3);g.beginPath();g.arc(V.X(q[0]),V.Y(q[1]),RR*s,q[2],q[3]);g.stroke();});}
    /* the boost pick-ups: a lit gold pad with a lightning bolt, bobbing; once taken, a dark pad with a ring that fills back up */
    var pads=st&&st.soc&&st.soc.pads||[0,0,0,0],dn=Date.now();CTF.socPads(I).forEach(function(p,i){var X=Math.round(V.X(p[0])),Y=Math.round(V.Y(p[1])),R=Math.round(K.PAD_R*s*0.8),left=(pads[i]||0)-dn,rdy=left<=0;
      g.fillStyle="rgba(0,0,0,.45)";g.beginPath();g.ellipse(X,Y+P*2,R,R*0.5,0,0,Math.PI*2);g.fill();
      if(!rdy){g.strokeStyle="#3a3260";g.lineWidth=Math.max(2,P*2);g.beginPath();g.ellipse(X,Y,R*0.8,R*0.4,0,0,Math.PI*2);g.stroke();
        g.strokeStyle="#F5C518";g.beginPath();g.ellipse(X,Y,R*0.8,R*0.4,0,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-left/K.PAD_MS));g.stroke();return;}
      var bob=Math.round(Math.sin(now/220+i)*P*2),pu=0.6+0.4*Math.sin(now/160+i);g.globalAlpha=0.35*pu;g.fillStyle="#F5C518";g.beginPath();g.ellipse(X,Y,R*1.15,R*0.6,0,0,Math.PI*2);g.fill();g.globalAlpha=1;
      g.fillStyle="#7a5a00";g.beginPath();g.ellipse(X,Y,R*0.8,R*0.4,0,0,Math.PI*2);g.fill();
      var u=Math.max(1,Math.round(R/5)),bx=X,by=Y-R*0.7+bob,bolt=[[0,-3],[-2,0],[0,0],[-1,3],[2,-1],[0,-1],[1,-3]];   /* the bolt, in pixel blocks */
      g.fillStyle="#000";g.beginPath();bolt.forEach(function(q,j){var qx=bx+q[0]*u*1.6,qy=by+q[1]*u*1.6;j?g.lineTo(qx,qy):g.moveTo(qx,qy);});g.closePath();g.lineWidth=u*1.5;g.strokeStyle="#000";g.stroke();
      g.fillStyle="#FFE14D";g.fill();});
  };
  /* the goals' nets and posts, drawn OVER the karts and the ball, so anything in the pocket is inside the net (seen through it), not on top of it */
  CTF.drawSocNet=function(g,I,V){var s=V.s,w=I.w,h=I.h,cy=h/2,K=CTF.SOC,P=Math.max(1,Math.round(s/16)),L=Math.max(3,P*3),H=K.GOAL_H*s*0.85;
    /* each goal is a box seen from the front and a little above: the top (roof and crossbar) sits up at crossbar height and set
       back a little toward the wall, so the sides show as slanted net panels with some depth. Team-coloured frame: posts leaning
       back up to the crossbar, top bars running back. Drawn over the karts and ball, see-through */
    [0,1].forEach(function(t){var ya=cy-K.MOUTH,yb=cy+K.MOUTH,px=t===0?3:w-3,bx=t===0?1:w-1,dir=t===0?-1:1,off=Math.round(s*0.28)*dir,col=CTF.TEAM[t];
      var XP=Math.round(V.X(px)),XB=Math.round(V.X(bx)),Ya=Math.round(V.Y(ya)),Yb=Math.round(V.Y(yb)),Ht=Math.round(H),TP=XP+off,TB=XB+off*0.4;   /* the top's front edge (crossbar) and back edge */
      var poly=function(pts,fill,stroke,a){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();if(fill){g.fillStyle=fill;g.fill();}};
      var grid=function(A,B,C,D,nu,nv,a){g.strokeStyle="rgba(230,230,250,"+a+")";g.lineWidth=Math.max(1,P);for(var u=0;u<=nu;u++){var f=u/nu;g.beginPath();g.moveTo(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f);g.lineTo(D[0]+(C[0]-D[0])*f,D[1]+(C[1]-D[1])*f);g.stroke();}
        for(var v=0;v<=nv;v++){var e=v/nv;g.beginPath();g.moveTo(A[0]+(D[0]-A[0])*e,A[1]+(D[1]-A[1])*e);g.lineTo(B[0]+(C[0]-B[0])*e,B[1]+(C[1]-B[1])*e);g.stroke();}};   /* a net over a four-cornered panel A B C D */
      var nv=Math.max(4,Math.round((yb-ya)*2));
      /* floor */poly([[XB,Ya],[XP,Ya],[XP,Yb],[XB,Yb]],"rgba(10,8,20,.18)");grid([XB,Ya],[XP,Ya],[XP,Yb],[XB,Yb],4,nv,0.3);
      /* back wall (from the floor's back edge up to the top's back edge) */poly([[XB,Ya],[XB,Yb],[TB,Yb-Ht],[TB,Ya-Ht]],"rgba(200,200,230,.06)");grid([XB,Ya],[TB,Ya-Ht],[TB,Yb-Ht],[XB,Yb],3,nv,0.25);
      /* far side panel (top edge of the goal) */poly([[XB,Ya],[XP,Ya],[TP,Ya-Ht],[TB,Ya-Ht]],"rgba(200,200,230,.08)");grid([XB,Ya],[XP,Ya],[TP,Ya-Ht],[TB,Ya-Ht],4,3,0.35);
      /* near side panel (bottom edge) */poly([[XB,Yb],[XP,Yb],[TP,Yb-Ht],[TB,Yb-Ht]],"rgba(200,200,230,.08)");grid([XB,Yb],[XP,Yb],[TP,Yb-Ht],[TB,Yb-Ht],4,3,0.35);
      /* roof */poly([[TB,Ya-Ht],[TP,Ya-Ht],[TP,Yb-Ht],[TB,Yb-Ht]],"rgba(200,200,230,.10)");grid([TB,Ya-Ht],[TP,Ya-Ht],[TP,Yb-Ht],[TB,Yb-Ht],4,nv,0.45);
      var line=function(x0,y0,x1,y1){var n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/P));g.fillStyle="#000";for(var i=0;i<=n;i++){var f=i/n;g.fillRect(Math.round(x0+(x1-x0)*f)-L/2-P,Math.round(y0+(y1-y0)*f)-L/2-P,L+P*2,L+P*2);}
        g.fillStyle=col;for(var i2=0;i2<=n;i2++){var f2=i2/n;g.fillRect(Math.round(x0+(x1-x0)*f2)-L/2,Math.round(y0+(y1-y0)*f2)-L/2,L,L);}};
      line(XB,Ya,TB,Ya-Ht);line(XB,Yb,TB,Yb-Ht);   /* back posts */
      line(TB,Ya-Ht,TP,Ya-Ht);line(TB,Yb-Ht,TP,Yb-Ht);   /* top bars running back */
      line(XP,Ya,TP,Ya-Ht);line(XP,Yb,TP,Yb-Ht);   /* front posts, leaning back */
      line(TP,Ya-Ht,TP,Yb-Ht);   /* the crossbar */
      g.fillStyle="rgba(255,255,255,.55)";g.fillRect(TP-L/2,Ya-Ht-L/2,Math.max(1,P),Yb-Ya);});
  };;;
  /* the mirror ball, z tiles up: its shadow stays on the floor and shrinks as it rises */
  CTF.drawDisco=function(g,V,x,y,z,now,glow){var s=V.s,R=CTF.SOC.BR*s*1.15,X=V.X(x),Y=V.Y(y),P=Math.max(1,Math.round(s/14)),zz=z*s*0.85,a=Math.max(0.15,0.55-z*0.15);
    /* where it is over the floor: a bright ring right under it (bigger the higher it is) and a dotted line up to the ball */
    var rr=R*(1.25+Math.min(2.2,z*0.55)),pul=0.75+0.25*Math.sin(now/120),lw=Math.max(3,P*3);g.globalAlpha=pul;g.strokeStyle="#000";g.lineWidth=lw+2;g.beginPath();g.ellipse(X,Y+R*0.35,rr,rr*0.5,0,0,Math.PI*2);g.stroke();g.strokeStyle="#F5C518";g.lineWidth=lw;g.beginPath();g.ellipse(X,Y+R*0.35,rr,rr*0.5,0,0,Math.PI*2);g.stroke();
    g.fillStyle="#F5C518";[0,1,2,3].forEach(function(i){var ta=i*Math.PI/2+now/700;g.fillRect(Math.round(X+Math.cos(ta)*rr)-lw,Math.round(Y+R*0.35+Math.sin(ta)*rr*0.5)-lw/2,lw*2,lw);});g.globalAlpha=1;   /* little ticks spinning round it */
    if(zz>R*0.6){g.fillStyle="#fff";g.globalAlpha=0.7;for(var dz=R*0.6;dz<zz-R*0.6;dz+=Math.max(5,P*4))g.fillRect(Math.round(X)-1,Math.round(Y-dz),Math.max(2,P),Math.max(2,P));g.globalAlpha=1;}
    g.globalAlpha=a;g.fillStyle="#000";g.beginPath();g.ellipse(X,Y+R*0.35,R*Math.max(0.5,1-z*0.15),R*0.45*Math.max(0.5,1-z*0.15),0,0,Math.PI*2);g.fill();g.globalAlpha=1;
    var by=Y-zz;   /* light flecks it throws on the floor round it */
    for(var i=0;i<10;i++){var fa=i*0.63+now/900,fr=R*(2.2+1.4*((i*37)%5)/5),fx=X+Math.cos(fa)*fr,fy=Y+Math.sin(fa)*fr*0.6;g.globalAlpha=0.35+0.25*Math.sin(now/150+i);g.fillStyle=["#fff","#ff9ae0","#9ad8ff","#fff3a0"][i%4];g.fillRect(Math.round(fx),Math.round(fy),P*2,P*2);}g.globalAlpha=1;
    g.fillStyle="#000";g.beginPath();g.arc(X,by,R+P,0,Math.PI*2);g.fill();g.fillStyle="#9aa3c0";g.beginPath();g.arc(X,by,R,0,Math.PI*2);g.fill();
    g.save();g.beginPath();g.arc(X,by,R,0,Math.PI*2);g.clip();var f=Math.max(2,Math.round(R/3.2)),off=(now/60)%(f*2);   /* the mirror tiles turning */
    for(var fy2=-R;fy2<R;fy2+=f)for(var fx2=-R-f*2;fx2<R;fx2+=f){var k=Math.floor((fx2+off)/f)+Math.floor(fy2/f);g.fillStyle=k%3===0?"#e8ecff":k%3===1?"#6c7494":"#c0c6e0";g.fillRect(Math.round(X+fx2+off%f),Math.round(by+fy2),f-1,f-1);}
    g.fillStyle="rgba(255,255,255,.8)";g.fillRect(Math.round(X-R*0.45),Math.round(by-R*0.55),Math.max(2,Math.round(R*0.35)),Math.max(2,Math.round(R*0.3)));g.restore();
    for(var sp=0;sp<3;sp++){var sa=now/400+sp*2.1,sx=X+Math.cos(sa)*R*1.25,sy=by+Math.sin(sa)*R*0.9,ss=P*(1+((now/120+sp)%2|0));g.globalAlpha=0.8;g.fillStyle="#fff";g.fillRect(Math.round(sx)-ss,Math.round(sy),ss*2+1,1+P-1||1);g.fillRect(Math.round(sx),Math.round(sy)-ss,1+P-1||1,ss*2+1);}g.globalAlpha=1;   /* twinkles */
    if(glow){g.globalAlpha=0.25;g.strokeStyle="#F5C518";g.lineWidth=P*2;g.beginPath();g.arc(X,by,R*1.5,0,Math.PI*2);g.stroke();g.globalAlpha=1;}};
  /* the game state; the server keeps the real one and everyone else mirrors it */
  CTF.newState=function(I,ids,kart){var st={kart:!!kart,held:{},cd:{},shield:{},mega:{},spin:{},oil:[],box:I.boxes.map(function(){return 0;}),teams:{},flags:[{t:0,x:I.base[0][0],y:I.base[0][1],at:null},{t:1,x:I.base[1][0],y:I.base[1][1],at:null}],caps:[0,0],score:{},pos:{},cool:{},tagged:{},refill:I.refills.map(function(){return 0;})};
    (ids||[]).slice().sort().forEach(function(id,k){st.teams[id]=k%2;});return st;};
  CTF.teamOf=function(st,id){if(st.teams[id]===undefined){var n=[0,0];for(var k in st.teams)n[st.teams[k]]++;st.teams[id]=n[0]<=n[1]?0:1;}return st.teams[id];};
  CTF.spawnOf=function(I,st,id){var t=CTF.teamOf(st,id),ids=Object.keys(st.teams).filter(function(k){return st.teams[k]===t;}).sort(),s=I.spawn[t];return s[Math.max(0,ids.indexOf(id))%s.length].slice();};
  CTF.carrying=function(st,id){for(var f=0;f<2;f++)if(st.flags[f].at===id)return f;return -1;};
  /* someone is at x, y (tiles): flags picked up, captures and tags. Returns what happened, for banners and points */
  CTF.step=function(st,I,id,x,y,now){
    var t=CTF.teamOf(st,id),ev=[],mine=st.flags[t],theirs=st.flags[1-t],add=function(n,who){st.score[who]=(st.score[who]||0)+n;};
    if(st.tagged[id]&&now-st.tagged[id]<1500)return ev;        /* just tagged: on the way back to spawn */
    var pp=st.pos[id],px=x,py=y;if(pp&&now-pp[2]<600&&Math.hypot(pp[0]-x,pp[1]-y)<4){px=pp[0];py=pp[1];}   /* where they were a moment ago, for the swept touch test below */
    st.pos[id]=[x,y,now,px,py];
    if(st.soc)return ev;   /* kart soccer: just where everyone is (the ball does the rest) */
    /* sprint refills: run over one that's there and it's yours (it comes back after REFILL_MS) */
    if(!st.refill)st.refill=I.refills.map(function(){return 0;});
    if(!st.kart)for(var ri=0;ri<I.refills.length;ri++){var rp=I.refills[ri];if(now-(st.refill[ri]||0)>=CTF.REFILL_MS&&Math.hypot(x-rp[0],y-rp[1])<CTF.REFILL_R){st.refill[ri]=now;ev.push({k:"refill",id:id,i:ri});}}
    if(st.kart&&CTF.K_ITEMS){
      if(!st.box)st.box=I.boxes.map(function(){return 0;});
      for(var bi=0;bi<I.boxes.length;bi++){var bp=I.boxes[bi];if(!st.held[id]&&now-(st.box[bi]||0)>=CTF.K_BOX_MS&&Math.hypot(x-bp[0],y-bp[1])<CTF.K_BOX_R){st.box[bi]=now;st.held[id]=CTF.ITEMS[Math.floor((st.rnd?st.rnd():Math.random())*CTF.ITEMS.length)];ev.push({k:"box",id:id,i:bi,it:st.held[id]});}}
      for(var oi=st.oil.length-1;oi>=0;oi--){var ol=st.oil[oi];if(now-ol.t>CTF.K_OIL_MS){st.oil.splice(oi,1);continue;}if(ol.team===t||(st.shield[id]||0)>now)continue;
        if(Math.hypot(x-ol.x,y-ol.y)<CTF.K_OIL_R){st.oil.splice(oi,1);st.spin[id]=now+CTF.K_SPIN_MS;add(80,ol.by);ev.push({k:"spin",id:id,by:ol.by,oil:1});}}
    }
    var cf=CTF.carrying(st,id);
    if(cf>=0){st.flags[cf].x=x;st.flags[cf].y=y;
      if(mine.at===null&&Math.hypot(x-I.base[t][0],y-I.base[t][1])<CTF.CAP_R){st.caps[t]++;add(500,id);var fl=st.flags[cf];fl.at=null;fl.x=I.base[fl.t][0];fl.y=I.base[fl.t][1];ev.push({k:"cap",id:id,t:t});}}
    else if(theirs.at===null&&(function(){var R=st.kart?CTF.K_TAKE_R:CTF.TAKE_R;for(var k5=0;k5<=4;k5++){var u5=k5/4;if(Math.hypot(px+(x-px)*u5-theirs.x,py+(y-py)*u5-theirs.y)<R)return true;}return false;})()){   /* tested along the path since the last update, so a fast kart can't skip over it; karts get a bigger reach */
theirs.at=id;add(100,id);ev.push({k:"take",id:id,t:t});}
    /* tags: two players from different teams meet; whoever is on the other team's half goes back to spawn (not in Kart Flag: there the pulse does it) */
    if(!st.kart)for(var o in st.pos){if(o===id||st.teams[o]===undefined||st.teams[o]===t)continue;var q=st.pos[o];if(now-q[2]>1500||(st.tagged[o]&&now-st.tagged[o]<1500))continue;
      var qx=q[3]===undefined?q[0]:q[3],qy=q[4]===undefined?q[1]:q[4],near=1e9;   /* fast players can pass through each other between two updates: test along both paths */
      for(var k4=0;k4<=4;k4++){var u=k4/4;near=Math.min(near,Math.hypot(qx+(q[0]-qx)*u-(px+(x-px)*u),qy+(q[1]-qy)*u-(py+(y-py)*u)));}
      if(near>CTF.TAG_R)continue;var key=id<o?id+"|"+o:o+"|"+id;if(st.cool[key]&&now-st.cool[key]<1200)continue;st.cool[key]=now;
      var cMe=CTF.carrying(st,id)>=0,cO=CTF.carrying(st,o)>=0;if(cMe===cO)continue;   /* only a flag carrier can be tagged; everyone else just bumps (CTF.bump) */
      var victim=cMe?id:o,tagger=victim===o?id:o,vf=CTF.carrying(st,victim);
      if(vf>=0){var f2=st.flags[vf];f2.at=null;f2.x=I.base[f2.t][0];f2.y=I.base[f2.t][1];}
      st.tagged[victim]=now;add(vf>=0?250:150,tagger);ev.push({k:"tag",id:victim,by:tagger,carrier:vf>=0});if(victim===id)break;}
    return ev;};
  /* Kart Flag: the pulse. Returns events (empty if it isn't ready). Enemies inside the ring: a carrier drops the flag and it
     flies home; anyone else spins out. A shield stops it. */
  CTF.pulse=function(st,I,id,now){var t=CTF.teamOf(st,id),ev=[],p=st.pos[id];if(!st.kart||!p)return ev;
    if(now-(st.cd[id]||-1e9)<CTF.K_PULSE_MS||(st.spin[id]||0)>now)return ev;st.cd[id]=now;
    var R=st.mega[id]?CTF.K_PULSE_R*2:CTF.K_PULSE_R;st.mega[id]=0;ev.push({k:"pulse",id:id,x:p[0],y:p[1],r:R,t:t});
    for(var o in st.pos){if(o===id||st.teams[o]===undefined||st.teams[o]===t)continue;var q=st.pos[o];if(now-q[2]>1500)continue;
      if(Math.hypot(q[0]-p[0],q[1]-p[1])>R)continue;if((st.shield[o]||0)>now){ev.push({k:"block",id:o,by:id});continue;}
      var vf=CTF.carrying(st,o);st.spin[o]=now+CTF.K_SPIN_MS;
      if(vf>=0){var f=st.flags[vf];f.at=null;f.x=I.base[f.t][0];f.y=I.base[f.t][1];st.score[id]=(st.score[id]||0)+250;ev.push({k:"save",id:o,by:id,t:t});}
      else{st.score[id]=(st.score[id]||0)+60;ev.push({k:"spin",id:o,by:id});}}
    return ev;};
  /* Kart Flag: use the item you hold */
  CTF.use=function(st,I,id,now){var it=st.kart&&st.held[id],p=st.pos[id],ev=[];if(!it||!p||(st.spin[id]||0)>now)return ev;st.held[id]=null;var t=CTF.teamOf(st,id);
    if(it==="oil"){var a=p[3]!==undefined?Math.atan2(p[1]-p[4],p[0]-p[3]):0,ox=p[0]-Math.cos(a)*0.9,oy=p[1]-Math.sin(a)*0.9;if(I.solid(ox,oy)){ox=p[0];oy=p[1];}st.oil.push({x:ox,y:oy,t:now,by:id,team:t});if(st.oil.length>12)st.oil.shift();}
    else if(it==="shield")st.shield[id]=now+CTF.K_SHIELD_MS;
    else if(it==="mega")st.mega[id]=1;
    ev.push({k:"use",id:id,it:it,x:p[0],y:p[1]});return ev;};
  /* Kart Flag on a map with no power-up boxes: the sprint refills become boxes */
  CTF.kartMap=function(m){if(!m||m.t.indexOf("p")>=0)return m;return{name:m.name,w:m.w,h:m.h,t:m.t.replace(/s/g,"p")};};
  /* ---------------- PAYLOAD (push the amp) ----------------
     Two teams, tug of war. The cart (an amp stack on a mine cart, the performer on top) starts in the middle of the track.
     It rolls toward BLUE's end while only RED stands by it, toward RED's end while only BLUE does, and stops when both or
     neither are there. Push it all the way into their end to win; when the song ends, whoever has it on the other side wins. Everyone picks a class (the first is the Bassist) and fights with its
     four moves: a weapon, two spells and a super. The server runs the real game; practice runs these same rules on the phone. */
  var PUSH={TEAM:["#E8505B","#3B7BE8"],TNAME:["RED","BLUE"],CART_R:5,CART_V:1.05,CART_BACK:0.4,BACK_MS:5000,RESPAWN_MS:4000,FRESH_MS:1500,
    CLASSES:{bass:{name:"Bassist",role:"Tank",hp:500,speed:4.4,
      kit:[{k:"atk",n:"Bass hammer",d:"3-hit combo · last hit knocks back · beat = CRIT"},
           {k:"sp1",n:"Cab slam",d:"Charge forward · shove enemies · wall slam = STUN"},
           {k:"sp2",n:"Sub drop",d:"Floor wave · hits the first enemy and SLOWS them 2 s"},
           {k:"sup",n:"The Drop",d:"Leap up, slam down · AOE damage + STUN"}]},
      bard:{name:"Fairy",role:"Support",hp:340,speed:5.0,
      kit:[{k:"atk",n:"Harp strum",d:"Homing notes at the enemy you aim at · beat = CRIT"},
           {k:"sp1",n:"Heal mode",d:"Toggle: notes heal the teammate you aim at"},
           {k:"sp2",n:"Tempo",d:"AOE speed boost for your team"},
           {k:"sup",n:"Dance party",d:"AOE: enemies forced to dance 3 s"}]},
      shred:{name:"Shane",role:"Damage",hp:280,speed:4.8,
      kit:[{k:"atk",n:"Note bolts",d:"Rapid bolts · beat = double speed + CRIT"},
           {k:"sp1",n:"Power slide",d:"Dash · hits anyone in the way"},
           {k:"sp2",n:"Feedback",d:"Hold: aimed beam, ramps up · you slow down"},
           {k:"sup",n:"Wall of sound",d:"6 s: bolts faster + pierce"}]}},   /* was "Guitar solo": the solo belongs to the lead guitarist (Thunderhorn) now (Brian, Dec 18) */
    SOON:[{name:"Blade dancer",role:"Damage"},{name:"Drummer",role:"Damage"}],
    BOLT:{dmg:22,v:13,range:200,r:0.45,cd:300,beat:150,solo:170},SLIDE:{len:4,dmg:35,r:0.8,cd:5000},BEAM:{range:7,w:0.55,d0:30,d1:130,ramp:2000,max:3000,cd:6000,slow:0.5,tickMs:250},SOLO:{ms:5000},
    MAUL:[{dmg:22,r:1.8,arc:1.2},{dmg:22,r:1.8,arc:1.2},{dmg:42,r:2.1,arc:1.4,kb:1.9}],ATK_MS:260,CRIT:1.5,
    SLAM:{dmg:45,r:2.3,arc:1.1,kb:2.2,cd:5000,min:450,max:2000},CHARGE:{len:5,r:0.9,dmg:30,wall:40,stun:1600,kb:2.8,probe:1.8,cd:6000},WALL:{cut:0.25,arc:1.15,slow:0.45},
    ROCK:{dmg:70,v:9,range:11,r:0.65,kb:0,slow:0.5,slowMs:2000,cd:7000},
    SUP:{dmg:90,r:3.4,stun:1300,per:1300,passive:0.006,leap:650},
    NOTE:{dmg:17,v:7.5,range:8,arc:0.9,life:2400,cd:340},HEAL:{amt:75,self:25,r:8,n:3,cd:6000,v:6.5,note:30},TEMPO:{r:5,ms:4000,mul:1.4,cd:10000},PARTY:{r:6.5,ms:2500}};
  /* the built-in map: Quarry Run (58 x 24). The track winds from the attackers' room on the left round two big blocks to the
     defenders' door on the right; cover along the way. Made here so the track always has a clear lane */
  PUSH.defaultMap=function(){var w=58,h=24,G=[],x,y;
    for(y=0;y<h;y++){G[y]=[];for(x=0;x<w;x++)G[y][x]=(x===0||y===0||x===w-1||y===h-1)?"#":".";}
    function rect(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)if(xx>0&&yy>0&&xx<w-1&&yy<h-1)G[yy][xx]=c;}
    /* point-symmetric (turned half round it's the same map for the other team): it used to lean BLUE's way, and blue won ~60% of even bot games */
    function both(x0,y0,x1,y1,c){rect(x0,y0,x1,y1,c);rect(w-1-x1,h-1-y1,w-1-x0,h-1-y0,c==="R"?"B":c);}
    var path=[[6.5,12],[17.5,12],[17.5,5],[29,5],[29,19],[40.5,19],[40.5,12],[51.5,12]];
    both(1,7,5,17,"R");both(5,1,5,9,"#");both(5,15,5,22,"#");   /* the rooms, each with a wide door */
    both(10,6,12,8,"#");both(10,16,12,18,"#");both(13,2,14,3,"#");
    both(20,8,25,15,"#");both(23,19,25,21,"#");both(19,18,20,19,"#");both(27,10,27,11,"#");
    /* clear the track's lane (about three tiles wide) */
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var px=x+0.5,py=y+0.5,dm=1e9;for(var i=0;i<path.length-1;i++){var a=path[i],b=path[i+1],vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy,u=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L2));dm=Math.min(dm,Math.hypot(px-a[0]-vx*u,py-a[1]-vy*u));}
      if(dm<1.7&&G[y][x]==="#")G[y][x]=".";}
    [[2,9],[2,12],[2,15],[3,10],[3,14],[4,12]].forEach(function(p){G[p[1]][p[0]]="r";G[h-1-p[1]][w-1-p[0]]="b";});
    return{name:"Quarry Run",w:w,h:h,t:G.map(function(r){return r.join("");}).join(""),path:path,packs:[[29.5,2.5],[28.5,21.5],[9.5,20.5],[48.5,3.5]],homes:[[0,0,5.6,24],[52.4,0,58,24]],pads:[[1.5,7.5],[56.5,16.5]]};};   /* homes: each team's room (red, blue): bots don't chase anyone in there */   /* health packs: two contested in the middle, one in each half */
  /* the second map: Deep Shaft (32 x 50), a mine dug straight down. RED's lift room is at the top, BLUE's at the bottom; the
     track switchbacks down the shaft past rock pillars, timber and lanterns. Point-symmetric (turned half round it's the same
     for the other team), so neither side has the easier push */
  PUSH.mineMap=function(){var w=32,h=50,G=[],x,y;
    for(y=0;y<h;y++){G[y]=[];for(x=0;x<w;x++)G[y][x]=(x===0||y===0||x===w-1||y===h-1)?"#":".";}
    function rect(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)if(xx>0&&yy>0&&xx<w-1&&yy<h-1)G[yy][xx]=c;}
    function both(x0,y0,x1,y1,c){rect(x0,y0,x1,y1,c);rect(w-1-x1,h-1-y1,w-1-x0,h-1-y0,c);}   /* a block and its twin turned half round */
    var path=[[16,6.5],[16,11],[25,11],[25,20],[16,20],[16,30],[7,30],[7,39],[16,39],[16,43.5]];
    both(1,1,7,5,"#");both(24,1,30,5,"#");both(8,1,23,4,"R");both(8,5,12,5,"#");both(19,5,23,5,"#");   /* the lift rooms, a wide door */
    rect(8,45,23,48,"B");
    both(18,13,22,18,"#");   /* the rock between the switchbacks */
    both(3,8,6,9,"#");both(9,14,11,16,"#");both(2,18,3,21,"#");both(28,7,30,8,"#");both(29,14,30,17,"#");   /* pillars and ledges off the track */
    both(10,23,12,24,"#");both(23,9,23,9,"#");both(13,8,13,8,"#");both(26,23,28,23,"#");both(5,12,7,13,"#");both(12,19,13,19,"#");both(1,15,2,15,"#");both(21,26,22,27,"#");both(8,6,8,7,"#");   /* old seams and timber stacks */
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var px=x+0.5,py=y+0.5,dm=1e9;for(var i=0;i<path.length-1;i++){var a=path[i],b=path[i+1],vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy,u=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L2));dm=Math.min(dm,Math.hypot(px-a[0]-vx*u,py-a[1]-vy*u));}
      if(dm<1.7&&G[y][x]==="#")G[y][x]=".";}
    [[10,2],[13,2],[18,2],[21,2],[11,3],[20,3]].forEach(function(p){G[p[1]][p[0]]="r";G[h-1-p[1]][w-1-p[0]]="b";});
    return{name:"Deep Shaft",theme:"mine",w:w,h:h,t:G.map(function(r){return r.join("");}).join(""),path:path,
      packs:[[4.5,14.5],[27.5,35.5],[8.5,26.5],[23.5,23.5]],homes:[[0,0,32,5.6],[0,44.4,32,50]],pads:[[8.5,1.5],[23.5,48.5]],
      lamps:[[7,7],[24,7],[17,12],[14,22],[2,25],[29,25],[24,8],[3,13],[17,37],[7,42],[24,42],[14,28]]};};
  /* the third map: Sunken Reef (60 x 44), underwater and on the diagonal. RED's dome is in the top-left corner, BLUE's in the
     bottom-right. Each base sits on a high terrace; the reef steps down two cliffs (the rock rims) to the deep trench in the middle,
     where the wreck lies, and the track winds down one side and up the other. Cliffs are solid: you go round by the ramps
     (the track's own lane, and four more ramps per side). Point-symmetric, so neither side has the easier push. */
  PUSH.seaMap=function(){var w=60,h=44,G=[],LV=[],x,y;
    for(y=0;y<h;y++){G[y]=[];LV[y]=[];for(x=0;x<w;x++){G[y][x]=(x===0||y===0||x===w-1||y===h-1)?"#":".";
      var d=Math.min(Math.hypot(x+0.5-1,y+0.5-1),Math.hypot(w-x-0.5-1,h-y-0.5-1));LV[y][x]=d<17?2:d<29?1:0;}}
    function rect(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)if(xx>0&&yy>0&&xx<w-1&&yy<h-1)G[yy][xx]=c;}
    function both(x0,y0,x1,y1,c){rect(x0,y0,x1,y1,c);rect(w-1-x1,h-1-y1,w-1-x0,h-1-y0,c==="R"?"B":c);}
    var path=[[7.5,7.5],[14,11],[20,11],[25,17],[30,22],[35,27],[40,33],[46,33],[52.5,36.5]];
    var ramps=[[19,3],[3,19],[11,16],[16,26],[27,9],[24,30],[33,14],[44,23]];
    var rampAt=function(x,y){for(var i=0;i<ramps.length;i++){var r=ramps[i];if(Math.hypot(x-r[0],y-r[1])<2.2||Math.hypot(x-(w-1-r[0]),y-(h-1-r[1]))<2.2)return true;}return false;};
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var l=LV[y][x];if(l>(LV[y+1][x]|0)||l>(LV[y-1][x]|0)||l>(LV[y][x+1]|0)||l>(LV[y][x-1]|0))if(!rampAt(x,y))G[y][x]="#";}   /* the rim of each terrace */
    both(1,1,6,6,"R");both(7,1,7,4,"#");both(1,7,4,7,"#");   /* the domes: the door faces the reef */
    both(9,13,10,14,"#");both(14,4,15,5,"#");both(18,15,19,16,"#");both(23,22,24,23,"#");both(5,24,7,25,"#");both(26,4,27,5,"#");   /* coral heads */
    both(34,15,39,16,"#");both(36,17,37,17,"#");   /* the wreck's hull, in the trench */
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var px=x+0.5,py=y+0.5,dm=1e9;for(var i=0;i<path.length-1;i++){var a=path[i],b=path[i+1],vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy,u=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L2));dm=Math.min(dm,Math.hypot(px-a[0]-vx*u,py-a[1]-vy*u));}
      if(dm<1.9&&G[y][x]==="#")G[y][x]=".";}
    [[2,2],[3,2],[2,3],[4,2],[2,4],[3,3]].forEach(function(p){G[p[1]][p[0]]="r";G[h-1-p[1]][w-1-p[0]]="b";});
    var tw=function(a){return a.concat(a.map(function(p){return [w-p[0],h-p[1]];}));};   /* a point and its twin */
    return{name:"Sunken Reef",theme:"sea",w:w,h:h,t:G.map(function(r){return r.join("");}).join(""),lv:LV.map(function(r){return r.join("");}).join(""),path:path,
      packs:[[16.5,4.5],[43.5,39.5],[6.5,18.5],[53.5,25.5]],homes:[[0,0,8.6,8.6],[51.4,35.4,60,44]],pads:[[6.5,1.5],[53.5,42.5]],
      kelp:tw([[10,3],[22,8],[3,12],[12,19],[29,4],[45,8],[50,13],[8,30],[4,37],[20,35],[31,30],[40,22]]),vents:tw([[44,5],[6,33],[27,26]])};};
  /* a map made in the map editor (bbmap.html), checked before anyone plays on it: sizes, tiles, the track inside the map, both
     bases and spawns there. Returns a clean copy or null. Same shape as the built-in maps (plus id / by) */
  PUSH.clean=function(m){try{if(!m||typeof m!=="object")return null;var w=m.w|0,h=m.h|0;if(w<16||h<12||w>90||h>70)return null;var t=String(m.t||"");if(t.length!==w*h||/[^#.RBrbs]/.test(t))return null;
    var lv=String(m.lv||"");if(lv&&(lv.length!==w*h||/[^012]/.test(lv)))lv="";
    var pt=function(a,n){return(Array.isArray(a)?a:[]).slice(0,n).filter(function(p){return Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])&&p[0]>=0&&p[1]>=0&&p[0]<=w&&p[1]<=h;}).map(function(p){return[+(+p[0]).toFixed(2),+(+p[1]).toFixed(2)];});};
    var path=pt(m.path,40);if(path.length<2)return null;var L=0;for(var i=1;i<path.length;i++)L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(L<12)return null;
    if(t.indexOf("r")<0||t.indexOf("b")<0||t.indexOf("R")<0||t.indexOf("B")<0)return null;
    var th=["","mine","sea"].indexOf(m.theme)>=0?m.theme:"",o={name:String(m.name||"Custom map").replace(/[<>]/g,"").slice(0,28),theme:th,w:w,h:h,t:t,path:path,packs:pt(m.packs,12),pads:null,lamps:pt(m.lamps,40),kelp:pt(m.kelp,60),vents:pt(m.vents,20),custom:1};
    if(lv)o.lv=lv;if(m.id)o.id=String(m.id).slice(0,40);if(m.by)o.by=String(m.by).replace(/[<>]/g,"").slice(0,24);
    /* each team's room: the box round its R tiles (bots don't chase anyone in there) */
    var bx=function(c){var x0=1e9,y0=1e9,x1=-1,y1=-1;for(var y=0;y<h;y++)for(var x=0;x<w;x++){var q=t.charAt(y*w+x);if(q===c||q===c.toLowerCase()){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}return[x0,y0,x1+1,y1+1];};
    o.homes=[bx("R"),bx("B")];var pd=pt(m.pads,2);if(pd.length===2)o.pads=pd;else delete o.pads;return o;}catch(e){return null;}};
  PUSH.MAPS=[PUSH.defaultMap,PUSH.mineMap,PUSH.seaMap];PUSH.MAPKEYS=["quarry","shaft","reef"];
  /* which map a game is on: by key ("quarry", "shaft"), or by number (they take turns) */
  PUSH.mapFor=function(k){var i=typeof k==="number"?((k%PUSH.MAPS.length)+PUSH.MAPS.length)%PUSH.MAPS.length:Math.max(0,PUSH.MAPKEYS.indexOf(k));return PUSH.MAPS[i]();};
  var PUSHI=[];
  /* the map's tiles (the arena engine's), plus the track: each leg's start, length and direction, the total, the checkpoints */
  PUSH.info=function(m){for(var k=0;k<PUSHI.length;k++)if(PUSHI[k].m===m)return PUSHI[k].i;
    var I=Object.assign({},CTF.info(m)),P=m.path,segs=[],L=0;
    for(var i=0;i<P.length-1;i++){var a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);segs.push({x:a[0],y:a[1],dx:(b[0]-a[0])/l,dy:(b[1]-a[1])/l,l:l,d0:L});L+=l;}
    I.path=P;I.segs=segs;I.len=L;I.cps=[L/3,L*2/3];I.packs=m.packs||[];I.homes=m.homes||[];if(m.pads)I._pads={0:m.pads[0],1:m.pads[1]};I.theme=m.theme||"";I.lamps=m.lamps||[];I.lv=m.lv||"";
    PUSHI.push({m:m,i:I});if(PUSHI.length>4)PUSHI.shift();return I;};
  /* where the cart is at distance d along the track: [x, y, angle] */
  PUSH.at=function(I,d){d=Math.max(0,Math.min(I.len,d));for(var i=0;i<I.segs.length;i++){var s=I.segs[i];if(d<=s.d0+s.l||i===I.segs.length-1){var u=d-s.d0;return[s.x+s.dx*u,s.y+s.dy*u,Math.atan2(s.dy,s.dx)];}}return[0,0,0];};
  PUSH.newState=function(I,ids,rnd){rnd=rnd||Math.random;var st={teams:{},cls:{},hp:{},dead:{},stun:{},guard:{},cd:{},sup:{},rocks:[],score:{},kos:{},pos:{},cart:{d:I.len/2,mid:I.len/2,cp:0,last:-1e9,s:"idle"},win:-1,rid:0};   /* tug of war: the amp starts in the middle */
    var a=(ids||[]).slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}   /* teams picked at random */
    a.forEach(function(id,k){st.teams[id]=k%2;});return st;};
  PUSH.teamOf=function(st,id){if(st.teams[id]===undefined){var n=[0,0];for(var k in st.teams)n[st.teams[k]]++;st.teams[id]=n[0]<=n[1]?0:1;}return st.teams[id];};
  PUSH.clsOf=function(st,id){return PUSH.CLASSES[st.cls[id]]||PUSH.CLASSES.bass;};
  PUSH.maxHp=function(st,id){return PUSH.clsOf(st,id).hp;};
  /* pick (or change) class: back to full health */
  /* ── Hero rewards tracks. Playing a hero earns it experience (XP is kept on the player's device); ten tiers each unlock
     something: skins, a title, an alternate weapon that shoots differently, upgrades to the spells and super, a trail, and
     for the DJ a support version that heals. The loadout (what you've switched on) travels with your pick: st.load[id] =
     {w: alt weapon on, v: variant on, sk: skin 0-4, tr: signature weapon skin on (was the signature trail, Dec 19), ti: title, up: {sp1, sp2, sup}} */
  /* total XP to reach each tier. A 5-minute game gives about 1,200 XP, so the steps are roughly 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6
     and 8 games: quick early unlocks, a real grind at the end (about 33 games for the whole track) */
  /* hero track XP (total for each tier). Brian, Dec 19: still ~33 games for the whole track, but the first tiers come quicker
     (tier 1 in a quarter game, tier 3 by ~1.5 games, tier 5 by ~4) and the last ones carry the grind */
  PUSH.XPT=[0,300,900,1800,3100,5100,8100,12600,19000,27800,40200];
  PUSH.XPAT=function(n){return PUSH.XPT[Math.max(0,Math.min(10,n|0))];};
  PUSH.tierOf=function(xp){var n=0;while(n<10&&xp>=PUSH.XPAT(n+1))n++;return n;};
  PUSH.ALTW={shred:{key:"BOLT",n:"Power chord",d:"3-bolt fan · slower",m:{n:3,spread:0.13,dmg:9,cd:430,beat:260}},
    key:{key:"KEYS",n:"Arpeggiator",d:"No charge · rapid light zaps",m:{d0:14,d1:14,full:1,cd:280}},
    drum:{key:"MALLET",n:"Big mallets",d:"Slower, harder swings · more reach",m:{dmg:34,cd:580,r:3.0}},
    bass:{key:"MAUL",n:"Slap bass",d:"Faster, lighter combo · more reach",arr:{mul:0.72,cdm:0.7,rAdd:0.3}},
    pit:{key:"AMP",n:"Feedback slug",d:"Single heavy long shot",m:{n:1,spread:0,dmg:36,v:24,range:8,cd:880,r:0.42}},
    blade:{key:"BLADE",n:"Ribbon whip",d:"Long reach · less damage",arr:{mul:0.8,rAdd:0.9}},
    bard:{key:"NOTE",n:"Lute volley",d:"3 homing notes · lighter",m:{n:3,spread:0.28,dmg:11,cd:520}},
    cond:{key:"BATON",n:"Snap baton",d:"Twice as fast · smaller hits and heals",m:{cd:190,dmg:9,heal:13}},
    dj:{key:"DISC",n:"Scratch",d:"Smaller, faster records",m:{dmg:14,cd:250,v:12.5,bounce:1}},
    road:{key:"WRENCH",n:"Sledgehammer",d:"Slow huge swing · big knockback",m:{dmg:50,cd:820,kb:2.4,r:2.6}},
    tech:{key:"CYM",n:"Marching sweep",d:"Wider drum swing · less damage",m:{arc:2.3,dmg:30,r:1.75}},
    sing:{key:"SONG",n:"Belt it out",d:"Narrow wave · much longer reach",m:{r:5.2,arc:0.32,dmg:27,heal:13,v:11}}};
  PUSH.VARIANT={dj:{n:"Support DJ",d:"Records heal teammates (18) · 60% damage · counts as healer"}};
  /* alternate skills (tier 6): replace spell 2 with something that plays differently. Kinds: pulse (knock everyone near you
     away), stun (a short cone that stuns), dash (a quick dash that clips anyone in the way), shield (a shield on yourself),
     heal (a burst that heals your team round you). All are a tap, aimed where you're pointing */
  PUSH.ALTS={shred:{n:"Amp burst",d:"AOE knockback (25)",kind:"pulse",r:2.3,dmg:25,kb:2.4,cd:8000},
    key:{n:"Sustain pedal",d:"Self shield (90) 3 s",kind:"shield",hp:90,ms:3000,cd:10000},
    drum:{n:"Crash!",d:"Cone STUN 1 s (15)",kind:"stun",r:2.3,arc:0.8,dmg:15,stun:1000,cd:8000},
    bass:{n:"Low-end rumble",d:"AOE knockback (30)",kind:"pulse",r:2.6,dmg:30,kb:2.6,cd:9000},
    pit:{n:"Mosh charge",d:"Charge 4 tiles (30)",kind:"dash",len:4,dmg:30,kb:1.6,cd:8000},
    blade:{n:"Shadow step",d:"Long dash · slices through (20)",kind:"dash",len:5,dmg:20,kb:0,cd:6000},
    bard:{n:"Lullaby",d:"Cone sleep 1.2 s",kind:"stun",r:3,arc:0.6,dmg:0,stun:1200,cd:10000},
    cond:{n:"Crescendo",d:"AOE team heal (40)",kind:"heal",r:3.8,amt:40,cd:11000},
    dj:{n:"Scratch slide",d:"Dash 4 tiles",kind:"dash",len:4,dmg:0,kb:0,cd:6000},
    road:{n:"Duct tape",d:"AOE heal, you + team (35)",kind:"heal",r:2.4,amt:35,cd:10000},
    tech:{n:"Cymbal crash",d:"Mallet on the cymbal · AOE knockback (28)",kind:"pulse",r:2.4,dmg:28,kb:2.8,cd:8000},
    sing:{n:"High note",d:"Cone STUN 0.9 s (18)",kind:"stun",r:3.2,arc:0.45,dmg:18,stun:900,cd:9000}};
  PUSH.UPS={sp1:0.85,sp2:0.85,sup:1.2};   /* spell upgrades: 15% shorter cooldowns; super upgrade: charges 20% faster */
  /* each hero's signature colour: their signature weapon skin (hero track tier 2) paints the weapon in it */
  PUSH.SIGC={shred:"#ff6fae",drum:"#F5C518",blade:"#9B7FE0",key:"#3DF2FF",bass:"#8a7dff",pit:"#E8505B",tech:"#ff8a1f",road:"#4CC38A",sing:"#ff8ad8",bard:"#4CC38A",cond:"#fff6d0",dj:"#3DF2FF",bnc:"#F5C518",lute:"#E8505B",pyro:"#ff8a1f",light:"#fff6a0",rwar:"#FF3DA8",bline:"#3DF2FF",pulse:"#B98CFF",skald:"#F5D03C"};
  PUSH.track=function(cls){var dj=!!PUSH.VARIANT[cls],T=[{t:1,k:"skin",v:1,n:"Encore skin"},{t:2,k:"wsig",n:"Signature weapon skin"},{t:3,k:"up",v:"sp2",n:"Spell 2 upgrade: -15% cooldown"},{t:4,k:"skin",v:2,n:"Midnight skin"},
      {t:5,k:"up",v:"sp1",n:"Spell 1 upgrade: -15% cooldown"},{t:6,k:"skill",n:"Alt skill: "+((PUSH.ALTS[cls]||{}).n||"")},{t:7,k:"weapon",n:(PUSH.ALTW[cls]||{}).n||"Alt weapon"},{t:8,k:"skin",v:3,n:"Gold record skin"},
      dj?{t:9,k:"variant",n:PUSH.VARIANT[cls].n}:{t:9,k:"skin",v:4,n:"Platinum skin"},{t:10,k:"up",v:"sup",n:"Super upgrade: charges 20% faster"+(dj?" + Platinum skin":"")}];return T;};
  /* what a loadout may hold at a tier (the referee trusts the tier the player's device reports, but nothing above it) */
  PUSH.skinMax=function(cls,tier){var dj=!!PUSH.VARIANT[cls];return tier>=(dj?10:9)?4:tier>=8?3:tier>=4?2:tier>=1?1:0;};
  /* hero hats: three per hero, unlocked by the hero's level (1, 4, 8). Once unlocked the hat is also yours for your own
     character (the main character's hat list: MAINHAT). Names are the heroes' hat drawings (hero.js) */
  PUSH.HHATS={bass:["horns","beanie","crown"],bard:["flower","crown","tiara"],shred:["cap","bandana","crown"],drum:["cap","phones","crown"],blade:["hood","bandana","visor"],dj:["phones","cap","crown"],key:["beret","phones","crown"],sing:["flower","beret","crown"],road:["cap","hood","crown"],pit:["horns","bandana","hood"],tech:["goggles","cap","crown"],cond:["beret","feather","crown"],bnc:["beanie","visor","crown"],lute:["beret","hood","crown"],pyro:["goggles","horns","crown"],light:["visor","phones","cap"]};
  PUSH.HHAT_T=[1,4,8];
  PUSH.MAINHAT={crown:8,beret:9,feather:10,hood:11,goggles:13,cap:16,beanie:17,phones:18,bandana:19,tiara:20,visor:21,horns:22,flower:23};
  PUSH.HHAT_N={horns:"Horns",beanie:"Beanie",crown:"Crown",flower:"Flower crown",tiara:"Tiara",cap:"Cap",bandana:"Bandana",phones:"Headphones",hood:"Hood",visor:"Visor",beret:"Beret",goggles:"Goggles",feather:"Feathered cap"};
  PUSH.loadClean=function(cls,L,tier){L=L||{};tier=Math.max(0,Math.min(10,tier|0));var sk=L.sk|0,skMax=PUSH.skinMax(cls,tier);
    return{tier:tier,w:L.w&&tier>=7&&PUSH.ALTW[cls]?1:0,a:L.a&&tier>=6&&PUSH.ALTS[cls]?1:0,v:L.v&&tier>=9&&PUSH.VARIANT[cls]?1:0,tr:L.tr&&tier>=2?1:0,sk:Math.max(0,Math.min(skMax,sk)),ws:Math.max(0,Math.min(5,L.ws|0)),ss:Math.max(0,Math.min(5,L.ss|0)),h:(function(){var h=L.h|0;return h>0&&h<=3&&PUSH.HHATS[cls]&&tier>=PUSH.HHAT_T[h-1]?h:0;})(),up:{sp1:tier>=5,sp2:tier>=3,sup:tier>=10}};};
  var WC={};
  PUSH.W=function(st,id,key){var base=PUSH[key],L=st.load&&st.load[id],cls=st.cls[id],A=PUSH.ALTW[cls];if(!L||!L.w||!A||A.key!==key)return base;var ck=cls+key;if(WC[ck])return WC[ck];var out;
    if(A.arr)out=base.map(function(M){var q={};for(var k in M)q[k]=M[k];q.dmg=Math.round(M.dmg*A.arr.mul);q.r=M.r+(A.arr.rAdd||0);q.cdm=A.arr.cdm||1;return q;});else{out={};for(var k2 in base)out[k2]=base[k2];for(var k3 in A.m)out[k3]=A.m[k3];}
    WC[ck]=out;return out;};
  PUSH.R2s=function(st,id){var c=st.cls[id];if(c==="dj"&&st.load&&st.load[id]&&st.load[id].v)return "heal";return c?PUSH.R2(c):"dps";};   /* the Support DJ counts as a healer */
  PUSH.setLoad=function(st,id,L){var c=st.cls[id];if(!c)return;(st.load=st.load||{})[id]=PUSH.loadClean(c,L,L&&L.tier);};
  PUSH.pick=function(st,id,c){if(!PUSH.CLASSES[c])c="bass";if(!PUSH.allowed(st,c))c="shred";if(st.cls[id]&&st.cls[id]!==c){delete st.guard[id];if(st.beam)delete st.beam[id];if(st.solo)delete st.solo[id];if(st.dsolo)delete st.dsolo[id];if(st.drop)delete st.drop[id];if(st.hide)delete st.hide[id];if(!(st.dead[id]>0))st.hp[id]=PUSH.CLASSES[c].hp;}st.cls[id]=c;PUSH.teamOf(st,id);if(!(st.dead[id]>0))st.hp[id]=PUSH.CLASSES[c].hp;if(!st.sup[id])st.sup[id]=0;};
  /* bots fill what the team is missing: a healer and a tank first (1 each per 4 players), the rest Shredders */
  /* team roles: Tank, Healer (Bard, Conductor, Singer: the ones who actually heal) and the rest */
  PUSH.HEALERS={bard:1,cond:1,sing:1,lute:1,pulse:1};
  PUSH.R2=function(c){return PUSH.ROLE[c]==="tank"?"tank":PUSH.HEALERS[c]?"heal":"dps";};
  PUSH.roleCap=function(n){var h=n>=4?2:1;return {tank:1,heal:h,dps:Math.max(1,n-1-h)};};   /* role lock (sims Dec 2026: tank stacks won 77%): 1 tank, 2 healers on a team of 4+, the rest DPS: 5v5 = 1-2-2, 4v4 = 1-1-2 */
  PUSH.tankMax=function(n){return PUSH.roleCap(n).tank;};
  PUSH.need=function(st,id){var t=PUSH.teamOf(st,id),n=0,have={tank:0,heal:0,dps:0},hc={};for(var k in st.teams){if(st.teams[k]!==t)continue;n++;if(k!==id&&st.cls[k]){var rl=PUSH.R2(st.cls[k]);have[rl]++;hc[st.cls[k]]=(hc[st.cls[k]]||0)+1;}}
    var want={heal:n>=4?2:n>=2?1:0,tank:1};want.dps=Math.max(0,n-want.heal-want.tank);
    var role="dps",bd=-1e9;["heal","tank","dps"].forEach(function(r){var d=want[r]-have[r];if(d>bd){bd=d;role=r;}});
    var opts=Object.keys(PUSH.CLASSES).filter(function(c){return PUSH.R2(c)===role&&PUSH.allowed(st,c);}),lo=1e9;opts.forEach(function(c){lo=Math.min(lo,hc[c]||0);});opts=opts.filter(function(c){return (hc[c]||0)===lo;});
    return {c:opts[Math.floor(Math.random()*opts.length)]||"bass",role:role,want:want,have:have};};
  /* picking with the team rules: at least one tank and one healer on every team (bots fill them), tanks capped at 1 (2 on a
     team of five or more). Leaving the only healer/tank spot: a bot on the team takes it over if there is one (a DPS bot
     first); if not, the request waits and goes through the moment a teammate picks that role. Taking a full tank spot from a
     bot tank: the bot moves to something else. Returns events: pickok / pickno (why, and whether it's waiting) */
  /* the Unholy heroes are hidden unless the game was started with them turned on (st.unholy) */
  PUSH.allowed=function(st,c){return !!PUSH.CLASSES[c]&&!PUSH.CLASSES[c].unholy;};   /* the Unholy heroes are elites now (PUSH.ELITES), never picked */
  PUSH.tryPick=function(st,id,c,isBot,now){var ev=[],t=PUSH.teamOf(st,id),cur=st.cls[id],n=0,mates=[];if(!PUSH.CLASSES[c]||!PUSH.allowed(st,c))c="shred";
    for(var k in st.teams)if(st.teams[k]===t){n++;if(k!==id)mates.push(k);}
    var r2=PUSH.R2(c),cr=cur?PUSH.R2s(st,id):"dps",cnt=function(role){return mates.filter(function(k){return st.cls[k]&&PUSH.R2s(st,k)===role;});},bot=function(k){return isBot&&isBot(k);};
    var botTo=function(b,role){var hc={};hc[c]=9;mates.forEach(function(k){if(st.cls[k]&&k!==b)hc[st.cls[k]]=(hc[st.cls[k]]||0)+1;});var o=Object.keys(PUSH.CLASSES).filter(function(x){return PUSH.R2(x)===role;});o.sort(function(a,b2){return (hc[a]||0)-(hc[b2]||0);});PUSH.pick(st,b,o[0]);ev.push({k:"botswap",id:b,c:o[0],for:id});};
    /* one of each hero per team: a teammate already playing it means no (a bot playing it moves to another hero of the same role nobody has) */
    var holder=mates.filter(function(k){return st.cls[k]===c;})[0];
    var swapB=null;
    if(holder){if(!bot(holder)){ev.push({k:"pickno",id:id,why:"taken",c:c,by2:holder});return ev;}   /* a bot has it: you SWAP, the bot takes the hero you had */
      var used={};used[c]=1;mates.forEach(function(k){if(st.cls[k]&&k!==holder)used[st.cls[k]]=1;});var alt=cur&&cur!==c?cur:(Object.keys(PUSH.CLASSES).filter(function(x){return !used[x]&&PUSH.R2(x)===PUSH.R2(c);})[0]||Object.keys(PUSH.CLASSES).filter(function(x){return !used[x];})[0]);
      if(alt){swapB={id:holder,was:c,to:alt};PUSH.pick(st,holder,alt);}}
    var undo=function(e2){if(swapB){PUSH.pick(st,swapB.id,swapB.was);swapB=null;}return e2;};   /* the pick didn't go through: the bot keeps its hero */
    if(n>=2){var cap=PUSH.roleCap(n),tk=cnt(r2).filter(function(k){return !(st.swapReq&&st.swapReq[k]&&st.swapReq[k].role===r2);});   /* the role lock: someone waiting to hand that job over doesn't count against the cap */
      if(tk.length>=cap[r2]){var bt=tk.filter(bot)[0];if(!bt){ev.push({k:"pickno",id:id,why:r2+"full",max:cap[r2]});return undo(ev);}
        var room=["heal","tank","dps"].filter(function(r){return r!==r2;}).sort(function(a,b2){return (cap[b2]-cnt(b2).length)-(cap[a]-cnt(a).length);})[0];botTo(bt,room);}}   /* a bot in that role moves to the role with the most room */
    if(n>=4&&cur&&cr!==r2&&(cr==="heal"||cr==="tank")&&!cnt(cr).length){   /* the only one doing that job (teams of 4+; small teams play whatever they like: a 2-player team used to be stuck as tank + healer) */
      var bs=mates.filter(function(k){return bot(k)&&PUSH.R2(st.cls[k]||"shred")==="dps";})[0]||mates.filter(function(k){return bot(k)&&PUSH.R2(st.cls[k]||"shred")!==cr&&!(PUSH.R2(st.cls[k])!=="dps"&&cnt(PUSH.R2(st.cls[k])).length<=1);})[0];
      if(bs)botTo(bs,cr);else{(st.swapReq=st.swapReq||{})[id]={c:c,role:cr,at:now||0};ev.push({k:"pickno",id:id,why:cr==="heal"?"lastheal":"lasttank",wait:1,c:c});return undo(ev);}}
    PUSH.pick(st,id,c);if(st.swapReq)delete st.swapReq[id];if(swapB)ev.push({k:"botswap",id:swapB.id,c:swapB.to,for:id,swap:1});ev.push({k:"pickok",id:id,c:c});
    /* a teammate just took the healer/tank job someone was waiting to hand over: their swap goes through */
    if(st.swapReq&&(r2==="heal"||r2==="tank"))for(var w in st.swapReq){var q=st.swapReq[w];if(w===id||st.teams[w]!==t||q.role!==r2||!st.cls[w]||PUSH.R2(st.cls[w])!==r2)continue;delete st.swapReq[w];
      var sub=PUSH.tryPick(st,w,q.c,isBot,now);sub.forEach(function(e){if(e.k==="pickok")e.auto=1;});ev=ev.concat(sub);break;}
    return ev;};
  /* picking for a bot on your team (same rules). Before the start, or while the bot is down or in its room, it happens now;
     mid-fight it's queued and the bot changes the next time it's down or home. A bot someone picked for stays as picked */
  PUSH.botPick=function(st,I,by,bid,c,isBot,now,free){var ev=[];if(!isBot||!isBot(bid)||st.teams[bid]===undefined||st.teams[bid]!==st.teams[by]||!PUSH.CLASSES[c])return ev;
    (st._lock=st._lock||{})[bid]=1;
    if(!free&&PUSH.alive(st,bid,now)){var q=st.pos[bid];if(!(q&&PUSH.inHome(I,st,bid,q[0],q[1]))){(st.botWant=st.botWant||{})[bid]={c:c,by:by};ev.push({k:"botq",id:bid,c:c,by:by});return ev;}}
    var r=PUSH.tryPick(st,bid,c,isBot,now);if(st.swapReq&&st.swapReq[bid]){delete st.swapReq[bid];}
    r.forEach(function(e){if(e.id===bid&&(e.k==="pickok"||e.k==="pickno"))e.by=by;if(e.k==="botswap"&&e.for===bid)e.for=by;});if(st.botWant)delete st.botWant[bid];return ev.concat(r);};
  /* run by whoever referees: a new bot takes what's needed; a dead bot swaps if its role has too many and another is short */
  PUSH.fill=function(st,now,isBot,I){var au=st._auto||(st._auto={});
    if(st.botWant)for(var bw in st.botWant){var W=st.botWant[bw],q0=st.pos[bw];if(st.teams[bw]===undefined){delete st.botWant[bw];continue;}if((st.dead[bw]||0)>now||(I&&q0&&PUSH.inHome(I,st,bw,q0[0],q0[1]))){delete st.botWant[bw];PUSH.tryPick(st,bw,W.c,isBot,now);if(st.swapReq)delete st.swapReq[bw];}}   /* a queued bot pick goes through once it's down or home */
    for(var id in st.teams){if(!isBot(id))continue;var nd=PUSH.need(st,id);
      if(!au[id]){au[id]=1;PUSH.pick(st,id,nd.c);continue;}
      if(st._lock&&st._lock[id])continue;var mr=PUSH.R2(st.cls[id]);if((st.dead[id]||0)>now&&nd.role!==mr&&nd.have[mr]+1>nd.want[mr]&&nd.have[nd.role]<nd.want[nd.role])PUSH.pick(st,id,nd.c);}};
  /* the swap pad in each team's room: the room tile farthest from where people spawn, so coming back in doesn't open the picker */
  PUSH.padOf=function(I,t){var C=I._pads||(I._pads={});if(C[t])return C[t];var up=t===0?"R":"B",lo=t===0?"r":"b",tiles=[],sp=[];
    for(var y=0;y<I.h;y++)for(var x=0;x<I.w;x++){var c=I.at(x+0.5,y+0.5);if(c===up)tiles.push([x+0.5,y+0.5]);else if(c===lo)sp.push([x+0.5,y+0.5]);}
    var best=null,bd=-1;tiles.forEach(function(q){var d=1e9;sp.forEach(function(s){d=Math.min(d,Math.hypot(q[0]-s[0],q[1]-s[1]));});if(!sp.length)d=0;if(d>bd){bd=d;best=q;}});return C[t]=best||(I.spawn[t]&&I.spawn[t][0])||[1.5,1.5];};
  PUSH.PAD_R=2.2;   /* the swap zone: this far (tiles) from the pad's middle, inside your base */
  PUSH.onPad=function(I,st,id,x,y){var t=st.teams[id];if(t===undefined)return false;if(st.xpads)for(var xi=0;xi<st.xpads.length;xi++)if(Math.hypot(x-st.xpads[xi][0],y-st.xpads[xi][1])<1.0)return true;var p=PUSH.padOf(I,t);if(Math.hypot(x-p[0],y-p[1])>=PUSH.PAD_R)return false;var c=I.at?I.at(x,y):null;return !c||(t===0?c==="R"||c==="r":c==="B"||c==="b");};   /* and only inside your own base */   /* training: extra swap stations round the map */
  /* switching fighter mid-round: only on your pad (or while knocked out) */
  PUSH.canSwap=function(I,st,id,now){if(!PUSH.alive(st,id,now))return true;var q=st.pos[id];return !!q&&PUSH.onPad(I,st,id,q[0],q[1]);};
  PUSH.drawPad=function(g,X,Y,s,col,now,mine,zone){var P=Math.max(1,Math.round(s/14)),w=Math.round(s*0.9),h=Math.round(s*0.55),pulse=Math.floor(now/300)%2;
    if(zone){var R=Math.round(PUSH.PAD_R*s);g.save();g.globalAlpha=mine?0.16+0.06*Math.sin(now/300):0.1;g.fillStyle=col;g.beginPath();g.arc(X,Y,R,0,Math.PI*2);g.fill();   /* the swap zone */
      g.globalAlpha=mine?0.75:0.4;g.strokeStyle=col;g.lineWidth=P;g.setLineDash([P*3,P*2]);g.lineDashOffset=-now/60;g.beginPath();g.arc(X,Y,R,0,Math.PI*2);g.stroke();g.restore();}
    g.fillStyle="#000";g.fillRect(Math.round(X-w/2)-P,Math.round(Y-h/2)-P,w+P*2,h+P*2);g.fillStyle=pulse&&mine?col:"#2a2440";g.fillRect(Math.round(X-w/2),Math.round(Y-h/2),w,h);
    g.fillStyle=pulse&&mine?"#120e1e":col;g.fillRect(Math.round(X-w/2)+P*2,Math.round(Y-h/2)+P*2,w-P*4,h-P*4);
    g.fillStyle="#fff";var ax=Math.round(X),ay=Math.round(Y);g.fillRect(ax-P*4,ay-P*2,P*6,P);g.fillRect(ax+P,ay-P*3,P,P*3);g.fillRect(ax-P*2,ay+P,P*6,P);g.fillRect(ax-P*2,ay,P,P*3);   /* two arrows: swap */
    if(mine)ART.pixText(g,"SWAP",X,Y+h/2+P*2,P,"#fff","center","#000");};
  /* ---- move animations: each class's four moves have a short body animation (arms, legs, bounce, shift, and the held gear's angle),
     played on top of the normal stance when the move is used. Base keyframes live here; edits from the Graphics lab (Game moves)
     are added on top, kept on this device, and shared like dance tweaks (MOVES-JSON). t runs 0..1 over the move's length. ---- */
  var MV_F=["armL","armR","legL","legR","bob","dx","rot","head","ga","wx","wy"];   /* wx / wy: move the weapon itself, apart from the hands */
  PUSH.MOVE_FIELDS=MV_F;PUSH.MOVE_DUR={atk:260,sp1:420,sp2:420,sup:800,punch:400,lsw1:300,lsw2:300,lsw3:720,ssw1:300,ssw2:300,ssw3:460};
  var MVT={   /* templates: [t, {offsets}] */
    swing:[[0,{armR:-1.6,armL:-0.4,ga:-1.1,bob:1}],[0.45,{armR:1.2,armL:0.3,ga:1.1,bob:-1}],[1,{}]],
    throw:[[0,{}],[0.3,{armR:-2.4,ga:-1.2,dx:-1}],[0.55,{armR:1.4,ga:0.6,dx:2,bob:-1}],[1,{}]],
    strum:[[0,{}],[0.35,{armR:0.5,ga:0.15,bob:1}],[1,{}]],
    cast:[[0,{}],[0.35,{armL:2.4,armR:-2.4,bob:-3}],[0.7,{armL:2.2,armR:-2.2,bob:-2}],[1,{}]],
    slam:[[0,{}],[0.35,{armL:2.8,armR:-2.8,bob:-5,ga:-1.4}],[0.6,{armL:0.4,armR:-0.4,bob:3,ga:1.2,legL:-0.5,legR:0.5}],[1,{}]],
    dash:[[0,{}],[0.2,{dx:3,legL:-0.7,legR:0.7,armL:-0.8,armR:0.8,bob:1}],[0.75,{dx:2,legL:-0.5,legR:0.5,bob:1}],[1,{}]],
    kick:[[0,{}],[0.3,{legR:-0.5,bob:-1}],[0.5,{legR:1.1,armL:0.8,armR:-0.8,dx:1}],[1,{}]],
    point:[[0,{}],[0.3,{armR:1.5,ga:0.4}],[0.75,{armR:1.4}],[1,{}]],
    big:[[0,{}],[0.25,{bob:4,armL:-0.5,armR:0.5,legL:-0.4,legR:0.4}],[0.5,{bob:-9,armL:2.9,armR:-2.9,legL:-0.3,legR:0.3}],[0.8,{bob:2,armL:1.2,armR:-1.2}],[1,{}]]};
  MVT.hit=[[0,{}],[0.4,{bob:1,dx:1}],[1,{}]];
  /* the Bard's axe-lute swings (Brian's ref: big sweeping swings, the last a full spin that ends with the weapon up on the shoulder):
     hit 1 sweeps across one way, hit 2 back the other way, hit 3 crouches, spins all the way round with a trail, and settles on the shoulder */
  MVT.sweepF=[[0,{ga:-1.5,armL:0.3,bob:1,dx:-1}],[0.2,{ga:-1.8,bob:2,dx:-1,legL:0.3,legR:-0.3}],[0.55,{ga:1.4,dx:2,legL:-0.5,legR:0.5}],[0.75,{ga:1.6,dx:2,legL:-0.4,legR:0.4}],[1,{}]];
  /* the Skald's axe-guitar (Brian, Dec 19): a clean overhand diagonal slash, then back the other way flatter (like the Bard's sweeps
     but more across than round), and the third hit a big overhead chop. ga: the axe's angle off the aim (minus = raised); wy: up/down */
  MVT.axeOver=[[0,{ga:-0.95,wx:-4,wy:-3,bob:-1,rot:-0.06}],[0.22,{ga:-1.1,wx:-5,wy:-4,bob:-2,rot:-0.1,legL:0.2,legR:-0.2}],[0.5,{ga:0.55,wx:4,wy:2,dx:2,rot:0.08,bob:1,legL:-0.4,legR:0.4}],[0.75,{ga:0.6,wx:4,wy:2,dx:2,rot:0.06}],[1,{}]];
  MVT.axeBack=[[0,{ga:0.45,wx:4,wy:1,dx:1}],[0.2,{ga:0.55,wx:5,wy:1,dx:1,legL:-0.2,legR:0.2}],[0.5,{ga:-0.45,wx:-4,wy:-1,dx:2,rot:-0.05,legL:0.4,legR:-0.4}],[0.75,{ga:-0.5,wx:-4,wy:-1,dx:2}],[1,{}]];
  MVT.axeChop=[[0,{ga:-1.4,wy:-3,bob:-1}],[0.3,{ga:-2.1,wy:-6,bob:-4,rot:-0.15,legL:0.3,legR:-0.3}],[0.55,{ga:1.0,wy:3,dx:3,bob:2,rot:0.15,legL:-0.5,legR:0.5}],[0.8,{ga:1.05,wy:3,dx:3,bob:1}],[1,{}]];
  MVT.sweepB=[[0,{ga:1.5,armL:-0.3,bob:1,dx:-1}],[0.2,{ga:1.8,bob:2,dx:-1,legL:-0.3,legR:0.3}],[0.55,{ga:-1.4,dx:2,legL:0.5,legR:-0.5}],[0.75,{ga:-1.6,dx:2,legL:0.4,legR:-0.4}],[1,{}]];
  MVT.spinSweep=[[0,{}],[0.2,{ga:-2.3,bob:3,dx:-2,legL:0.45,legR:-0.45,armL:0.4}],[0.48,{ga:2.4,bob:2,dx:3,legL:-0.8,legR:0.8,rot:0.08}],[0.62,{ga:3.6,bob:1,dx:3,legL:-0.7,legR:0.7,rot:0.05}],[0.84,{ga:4.15,bob:-1,dx:0,armL:-0.3}],[0.93,{ga:4.15,bob:-1}],[1,{ga:6.28}]];
  MVT.jab=[[0,{}],[0.15,{armR:0.9,armL:-0.3,dx:-1}],[0.4,{armR:-0.05,armL:0.7,dx:2}],[0.65,{armR:0,armL:0.5,dx:1}],[1,{}]];   /* the Bouncer's punch: pull in, snap out (arms aimed = fist out) */
  MVT.haymaker=[[0,{}],[0.3,{armR:-1.3,armL:0.6,dx:-2,bob:1,legL:0.35,legR:-0.35}],[0.48,{armR:0,armL:0.9,dx:4,bob:-1,legL:-0.7,legR:0.7}],[0.66,{armR:0,armL:0.8,dx:4,legL:-0.6,legR:0.6}],[0.85,{armR:0.7,dx:1}],[1,{}]];   /* wind up (lean back, fist cocked high), lunge in with the arm all the way out, pull back */
  var MVMAP={pit:{atk:"point",sp1:"point",sp2:"big",sup:"dash"},tech:{atk:"swing",sp1:"point",sp2:"dash",sup:"big"},bass:{atk:"hit",sp1:"dash",sp2:"throw",sup:"slam"},bard:{atk:"strum",sp1:"cast",sp2:"cast",sup:"big"},shred:{atk:"strum",sp1:"dash",sp2:"strum",sup:"big"},
    drum:{atk:"swing",sp1:"dash",sp2:"swing",sup:"big"},blade:{atk:"swing",sp1:"dash",sp2:"cast",sup:"dash"},dj:{atk:"throw",sp1:"throw",sp2:"cast",sup:"big"},
    key:{atk:"strum",sp1:"strum",sp2:"cast",sup:"big"},sing:{atk:"cast",sp1:"throw",sp2:"cast",sup:"big"},road:{atk:"swing",sp1:"point",sp2:"throw",sup:"slam"},cond:{atk:"point",sp1:"cast",sp2:"point",sup:"big"}};
  PUSH.MOVE_TEMPLATES=MVMAP;
  var MT={};try{var mtS=typeof localStorage!=="undefined"&&localStorage.getItem("uk_mtweak");if(mtS)MT=JSON.parse(mtS)||{};}catch(e){MT={};}
  function mtSave(){try{localStorage.setItem("uk_mtweak",JSON.stringify(MT));}catch(e){}}
  function mvKeys(list,t){var r={};if(!list||!list.length)return r;var a=null,b=null;for(var i=0;i<list.length;i++){var q=list[i][0]!==undefined?list[i][0]:list[i].q;if(q<=t)a=list[i];if(q>=t&&!b)b=list[i];}
    if(!a)a=b;if(!b)b=a;var qa=a[0]!==undefined?a[0]:a.q,qb=b[0]!==undefined?b[0]:b.q,va=a[1]||a,vb=b[1]||b,k=qb>qa?(t-qa)/(qb-qa):0;k=k*k*(3-2*k);
    MV_F.forEach(function(f){var x=(+va[f]||0)+((+vb[f]||0)-(+va[f]||0))*k;if(x)r[f]=x;});return r;}
  function mtList(key){return (MT[key]||[]).map(function(e){return [e.q,e];});}
  /* the base animation alone, and with this device's tweaks: offsets to add to the stance */
  PUSH.moveBase=function(cls,slot,t){var tp=MVMAP[cls]&&MVMAP[cls][slot];return tp?mvKeys(MVT[tp],t):{};};
  PUSH.movePose=function(cls,slot,t){var b=PUSH.movePose0(cls,slot,t),n=PUSH._nudge;if(n&&n.k===cls+"."+slot&&!PUSH._orig)MV_F.forEach(function(f){if(n.v[f])b[f]=(b[f]||0)+n.v[f];});return b;};   /* the Animation lab's live nudge */
  /* RESTING (Brian, Dec 18: "a more prominent resting position for each hero when they aren't moving": relaxed, or ready to strike).
     Eased in after half a second standing still, out the moment you move or attack. Offsets in the same terms as the moves:
     ga tilts the weapon (- = up and forward), legL / legR open the stance (legL +, legR - = feet apart), bob sinks the hips a little */
  PUSH.REST={
    bass:{ga:-0.55,legL:0.2,legR:-0.2,bob:0.5},    /* Bassist: the bass-maul cocked up, feet planted */
    tech:{legL:0.24,legR:-0.24,bob:0.6},           /* Bass drummer: drum braced, wide and low */
    pit:{ga:-0.45,legL:0.18,legR:-0.18},            /* Pit boss: amp-gun up */
    bnc:{legL:0.22,legR:-0.22,bob:0.6},             /* Bouncer: squared up */
    rwar:{ga:-0.3,legL:0.26,legR:-0.26,bob:0.5},    /* Punk: mic-stand lance levelled */
    blade:{ga:-0.85,legL:0.28,legR:-0.28,bob:0.8},  /* Blade dancer: daggers up, low and coiled */
    drum:{ga:-0.9,legL:0.12,legR:-0.12},            /* Drummer: sticks up, counting in */
    bline:{ga:-0.6,legL:0.2,legR:-0.2,bob:0.4},
    skald:{ga:-0.45,legL:0.28,legR:-0.28,bob:0.3},     /* Thunderhorn: wide stance, the axe-guitar across the body */     /* Resonator: the fork raised */
    shred:{legL:0.16,legR:-0.16},                   /* Shane: rock stance */
    key:{legL:0.12,legR:-0.12},                     /* Keytar */
    pyro:{ga:-0.45,legL:0.14,legR:-0.14},           /* Pyro tech: sparkler pointed */
    light:{ga:-0.3,legL:0.1,legR:-0.1},             /* Lighting tech */
    road:{ga:0.35,legL:0.16,legR:-0.16},            /* Roadie: wrench hanging easy */
    dj:{head:0.12},                                 /* DJ: nodding along */
    lute:{ga:0.3,legL:0.08,legR:-0.08},             /* Bard: axe-lute rested low, relaxed */
    bard:{head:0.1},                                /* Fairy */
    cond:{ga:-0.35},                                /* Conductor: baton poised */
    sing:{ga:0.2,legL:0.06},                        /* Singer: mic easy */
    pulse:{legL:0.12,legR:-0.12}};                  /* Raver */
  /* a fighter's stance: offsets always on (idle, walking, and under every move), one frame per class, edited in the Animation lab as "Stance" */
  PUSH.stancePose=function(cls){var e=(MT[cls+".idle"]||[])[0],n=PUSH._nudge,r={},any=false;MV_F.forEach(function(f){var v=(e&&!PUSH._orig?(+e[f]||0):0)+(n&&n.k===cls+".idle"&&!PUSH._orig?(+n.v[f]||0):0);if(v){r[f]=v;any=true;}});return any?r:null;};
  PUSH.movePose0=function(cls,slot,t){var b=PUSH.moveBase(cls,slot,t),tw=MT[cls+"."+slot];if(PUSH._orig||!tw||!tw.length)return b;
    var lst=mtList(cls+"."+slot);if(lst[0][0]>0)lst.unshift([0,{}]);if(lst[lst.length-1][0]<1)lst.push([1,{}]);var x=mvKeys(lst,t);MV_F.forEach(function(f){if(x[f])b[f]=(b[f]||0)+x[f];});return b;};
  PUSH.MTWEAK={all:function(){return JSON.parse(JSON.stringify(MT));},get:function(c,s2){return MT[c+"."+s2]||[];},
    set:function(c,s2,q,vals){var key=c+"."+s2,list=MT[key]||(MT[key]=[]),hit=null;q=Math.round(q*100)/100;list.forEach(function(e){if(Math.abs(e.q-q)<0.001)hit=e;});
      if(!hit){hit={q:q};list.push(hit);list.sort(function(a,b){return a.q-b.q;});}
      MV_F.forEach(function(f){var n=+vals[f];if(isFinite(n)&&Math.abs(n)>0.001)hit[f]=Math.round(n*100)/100;else delete hit[f];});
      if(!MV_F.some(function(f){return hit[f];})){list.splice(list.indexOf(hit),1);if(!list.length)delete MT[key];}mtSave();},
    clear:function(c,s2){if(c===undefined)MT={};else delete MT[c+"."+s2];mtSave();},
    load:function(o){MT={};if(o&&typeof o==="object")for(var k in o)if(/^[a-z]+\.(atk|sp1|sp2|sup|idle)$/.test(k)&&Array.isArray(o[k]))MT[k]=o[k].filter(function(e){return e&&isFinite(+e.q);}).map(function(e){var r={q:+e.q};MV_F.forEach(function(f){if(isFinite(+e[f])&&+e[f])r[f]=+e[f];});return r;});mtSave();},
    count:function(){var n=0;for(var k in MT)n+=MT[k].length;return n;},fields:MV_F};
  PUSH.HOME_HEAL=160;   /* health a second in your team's room */
  /* the start: 20 s to pick, then everyone stays in their own start room until 10 s into the game (30 s in all) */
  PUSH.PICK_MS=20000;PUSH.GATE_BEAT=20;   /* 120 bpm: beat 20 = 10 s after the game starts */
  /* a move while the gates are shut: keep the old spot (or slide along the gate) if it would take you out of your room */
  PUSH.keepHome=function(I,st,id,o,x0,y0){if(PUSH.inHome(I,st,id,o.x,o.y)||!PUSH.inHome(I,st,id,x0,y0))return;if(PUSH.inHome(I,st,id,o.x,y0)){o.y=y0;return;}if(PUSH.inHome(I,st,id,x0,o.y)){o.x=x0;return;}o.x=x0;o.y=y0;};
  /* where the gates stand: the open floor tiles right outside each room's doors */
  PUSH.gates=function(I,t){var G=I._gates||(I._gates={});if(G[t])return G[t];var up=t===0?"R":"B",lo=t===0?"r":"b",out=[],seen={};
    for(var y=0;y<I.h;y++)for(var x=0;x<I.w;x++){var c=I.at(x+0.5,y+0.5);if(c!==up&&c!==lo)continue;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nx=x+d[0],ny=y+d[1],k=nx+","+ny;if(seen[k]||nx<0||ny<0||nx>=I.w||ny>=I.h)return;var nc=I.at(nx+0.5,ny+0.5);if(nc===up||nc===lo||I.solid(nx+0.5,ny+0.5))return;seen[k]=1;out.push([nx,ny]);});}
    return G[t]=out;};
  PUSH.inHome=function(I,st,id,x,y){var c=I.at(x,y),t=st.teams[id];return t===0?(c==="R"||c==="r"):t===1?(c==="B"||c==="b"):false;};
  PUSH.spawnOf=function(I,st,id){var t=PUSH.teamOf(st,id),ids=Object.keys(st.teams).filter(function(k){return st.teams[k]===t;}).sort(),s=I.spawn[t];return s[Math.max(0,ids.indexOf(id))%s.length].slice();};
  PUSH.up=function(st,id,now){return !!(st.air&&st.air[id]>now)||st.cls[id]==="bard";};   /* off the floor: jumping, or the Fairy, who always floats (floor traps, slow zones and floor fire miss her) */
  PUSH.alive=function(st,id,now){if(st.hp[id]===undefined)PUSH.pick(st,id,st.cls[id]||"bass");return !(st.dead[id]>now)&&st.hp[id]>0;};
  PUSH.held=function(st,id,now){return (st.stun[id]||0)>now||(st.dance&&(st.dance[id]||0)>now);};   /* stunned, or made to dance: can't move or fight */
  /* standing on a live cable (one that's tripped someone): the other team is slowed, the Roadie's team gets a boost. Jumping over clears it */
  function cableMul(st,id,now){var q0=st.pos[id],P2=st.props;if(!q0||!P2||(PUSH.up(st,id,now)))return 1;var t=st.teams[id],m=1;
    for(var i=0;i<P2.length;i++){var q=P2[i];if(q.k!=="trap"||!q.live||q.until<=now||q.x2===undefined)continue;var sx=q.x2-q.x,sy=q.y2-q.y,sl=sx*sx+sy*sy,u=sl?Math.max(0,Math.min(1,((q0[0]-q.x)*sx+(q0[1]-q.y)*sy)/sl)):0;
      if(Math.hypot(q0[0]-(q.x+sx*u),q0[1]-(q.y+sy*u))>PUSH.TRAP.zone)continue;if(q.team===t)m=Math.max(m,PUSH.TRAP.fast);else m=Math.min(m,PUSH.TRAP.slow);}return m;}
  PUSH.cableMul=cableMul;
  /* bots getting unstuck (server and practice bots): knocked into a wall -> step back out; snagged on a corner (wanting to move but barely moving for most of a second) -> walk briefly the open way closest to where it wanted to go, then find a new path */
  PUSH.unstuck=function(I,b,mv,now){if(I.solid(b.x,b.y)){for(var er=0.2,ef=null;er<=3.01&&!ef;er+=0.2)for(var ek=0;ek<16&&!ef;ek++){var ex=b.x+Math.cos(ek*Math.PI/8)*er,ey=b.y+Math.sin(ek*Math.PI/8)*er;if(!I.solid(ex,ey))ef=[ex,ey];}if(ef){b.x=ef[0];b.y=ef[1];b.wp=null;}}
    return b.esc&&now<b.esc.until?[Math.cos(b.esc.a),Math.sin(b.esc.a)]:mv;};
  PUSH.stuckCheck=function(I,b,mv,spd,dt,gx0,gy0,now,gated){var want=Math.hypot(mv[0],mv[1])*spd*dt,got=Math.hypot(b.x-gx0,b.y-gy0);
    if(want>0.01&&got<want*0.3)b.stk=(b.stk||0)+dt;else b.stk=Math.max(0,(b.stk||0)-dt*2);if(b.stk<=0.8||gated)return;b.stk=0;
    var wa=Math.atan2(mv[1],mv[0]),bestA=wa+Math.PI,bestS=-1e9;for(var ai=0;ai<12;ai++){var ta=ai*Math.PI/6,tk={x:b.x,y:b.y};CTF.move(I,tk,Math.cos(ta)*0.6,Math.sin(ta)*0.6);var gone=Math.hypot(tk.x-b.x,tk.y-b.y);if(gone<0.25)continue;var sc=gone+Math.cos(ta-wa)*0.5+Math.random()*0.2;if(sc>bestS){bestS=sc;bestA=ta;}}
    b.esc={a:bestA,until:now+450+Math.random()*400};b.wp=null;b.pwp=null;b.wpAt=0;b.pwpAt=0;};
  PUSH.speed=function(st,id,now){if(!PUSH.alive(st,id,now)||PUSH.held(st,id,now))return 0;return cableMul(st,id,now)*PUSH.clsOf(st,id).speed*(st.guard[id]?PUSH.WALL.slow:1)*(st.beam&&st.beam[id]?PUSH.BEAM.slow:1)*((st.fast&&(st.fast[id]||0)>now)?PUSH.TEMPO.mul:1)*(st.slow&&st.slow[id]?st.slow[id]:1)*(st.dsh&&st.dsh[id]&&st.dsh[id].up?PUSH.DSH.slow:1)*(st.rdive&&st.rdive[id]>now?PUSH.RDIVE.mul:1);};
  PUSH.cdLeft=function(st,id,k,now){var c=st.cd[id];return c&&c[k]?Math.max(0,c[k]-now):0;};
  function altSkill(st,I,id,now,o){var ev=[],L=st.load&&st.load[id],A=PUSH.ALTS[st.cls[id]];if(!A||!L||!L.a||!PUSH.alive(st,id,now)||(st.stun[id]||0)>now||PUSH.cdLeft(st,id,"sp2",now)>0)return ev;
    var p=st.pos[id];if(!p)return ev;var ang=+o.a||0,t=st.teams[id];pcd(st,id,"sp2",now+A.cd);
    if(A.kind==="pulse"){ev.push({k:"apulse",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:A.r});enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=A.r)hurt(st,I,id,e,A.dmg,now,ev,A.kb,false);});}
    else if(A.kind==="stun"){ev.push({k:"astun",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),a:+ang.toFixed(2),r:A.r,arc:A.arc});enemies(st,id,now,function(e,q){if(!inArc(p,q,ang,A.r,A.arc))return;if(A.dmg)hurt(st,I,id,e,A.dmg,now,ev,0,false);if(PUSH.alive(st,e,now)){st.stun[e]=Math.max(st.stun[e]||0,now+A.stun);ev.push({k:"stun",id:e,ms:A.stun});}});}
    else if(A.kind==="dash"){var q2=xdash(st,I,id,p,ang,A.len,0.8,A.dmg,now,ev,A.kb);ev.push({k:"adash",id:id,x:+q2.x.toFixed(2),y:+q2.y.toFixed(2)});}
    else if(A.kind==="shield"){(st.shield=st.shield||{})[id]=[A.hp,now+A.ms];ev.push({k:"shield",id:id,ids:[id],x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:0.8});}
    else if(A.kind==="rope"){var RO=PUSH.ROPE,rc=Math.cos(ang),rs=Math.sin(ang),rq=xspot(I,p,ang,RO.far),RL=RO.len/2;(st.props=st.props||[]).push({i:++st.rid,k:"rope",x:rq[0]-rs*RL,y:rq[1]+rc*RL,x2:rq[0]+rs*RL,y2:rq[1]-rc*RL,team:t,by:id,until:now+RO.ms});ev.push({k:"rope",id:id});}   /* the Velvet rope: across your aim, a couple of tiles out */
    else if(A.kind==="smoke"){var SM=PUSH.SMOKE;(st.zones=st.zones||[]).push({i:++st.rid,k:"smoke",x:p[0],y:p[1],r:SM.r,team:t,by:id,until:now+SM.ms,slow:1,dps:0,last:now});ev.push({k:"zone",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),z:"smoke"});}
    else if(A.kind==="mark"){var mt=PUSH.aimTarget(st,id,p,ang,"light.alt",now,o.to);if(mt)yTimed(st,"mark",mt,now+PUSH.MARK.ms);ev.push({k:"mark",id:id,to:mt,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:A.r,arc:A.arc});}
    else if(A.kind==="heal"){ev.push({k:"aheal",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:A.r});for(var m in st.pos){if(st.teams[m]!==t||!PUSH.alive(st,m,now))continue;var mq=st.pos[m];if(now-mq[2]>PUSH.FRESH_MS||Math.hypot(mq[0]-p[0],mq[1]-p[1])>A.r)continue;heal(st,id,m,A.amt,now,ev);}}
    return ev;}
  function supMul(st,id){var L=st.load&&st.load[id];return L&&L.up&&L.up.sup?PUSH.UPS.sup:1;}
  function pcd(st,id,k,until){var L=st.load&&st.load[id];if(L&&L.up&&L.up[k]&&PUSH.UPS[k]&&st._now)until=st._now+(until-st._now)*PUSH.UPS[k];(st.cd[id]=st.cd[id]||{})[k]=until;}   /* spell upgrades: shorter cooldowns */
  /* someone is at x, y (tiles) */
  PUSH.step=function(st,I,id,x,y,now){PUSH.teamOf(st,id);if(!PUSH.alive(st,id,now))return[];st.pos[id]=[x,y,now];return[];};
  /* the enemies a bot goes after: not anyone sitting in their own team's room */
  function foes(st,I,id,now,fn,withT){var bl=st.blind&&st.blind[id]>now?st.pos[id]:null;enemies(st,id,now,function(e,q){if(bl&&Math.hypot(q[0]-bl[0],q[1]-bl[1])>PUSH.BLIND.see)return;if(st.carry&&PUSH.carrier(st,e,now))return;   /* someone being carried by a Bouncer isn't a target to walk at (the Bouncer bot froze: his nearest enemy was the one over his head) */var hm=I.homes&&I.homes[st.teams[e]];if(hm&&q[0]>=hm[0]&&q[0]<=hm[2]&&q[1]>=hm[1]&&q[1]<=hm[3])return;fn(e,q);});
    if(withT){var t=st.teams[id];(st.props||[]).forEach(function(q){if((q.k==="turret"||q.k==="tuba"||q.k==="bdance")&&q.team!==t&&q.until>now)fn("T:"+q.i,[q.x,q.y,now]);});}}   /* bots also go after enemy turrets */
  /* bots put the push first: they only chase someone who's close, or close to the amp; anyone else they shoot if in range but don't follow */
  function leash(I,st,b,q,bd){if(!q)return false;if(bd<3.5)return true;var cp=PUSH.at(I,st.cart.d);return Math.hypot(q[0]-cp[0],q[1]-cp[1])<7;}
  function enemies(st,id,now,fn){var t=st.teams[id];for(var o in st.pos){if(o===id||st.teams[o]===undefined||st.teams[o]===t||!PUSH.alive(st,o,now))continue;var q=st.pos[o];if(now-q[2]>PUSH.FRESH_MS)continue;fn(o,q);}}
  /* turrets can be destroyed: hits from the other team chip their health away */
  function turretDmg(st,q,dmg,now,ev){if(q.hp===undefined)q.hp=q.k==="tuba"?PUSH.TUBA.hp:q.k==="bdance"?PUSH.BACKUP.hp:PUSH.TURRET.hp;q.hp-=dmg;ev.push({k:"thit",i:q.i,x:+q.x.toFixed(2),y:+q.y.toFixed(2)});if(q.hp<=0){q.until=0;ev.push({k:"tdie",i:q.i,x:+q.x.toFixed(2),y:+q.y.toFixed(2)});}}
  function turretsArc(st,id,p,ang,r,arc,dmg,now,ev){var t=st.teams[id];(st.props||[]).forEach(function(q){if((q.k==="turret"||q.k==="tuba"||q.k==="bdance")&&q.team!==t&&q.until>now&&inArc(p,[q.x,q.y],ang,r+0.3,arc+0.15))turretDmg(st,q,dmg,now,ev);});}
  function inArc(p,q,a,r,arc){var dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(d>r)return false;if(d<0.45)return true;var da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<=arc;}
  /* damage: a raised rock wall facing the hit takes most of it; at 0 health you're out until the respawn */
  function hurt(st,I,by,id,dmg,now,ev,kb,crit){if(!PUSH.alive(st,id,now))return;var p=st.pos[by],q=st.pos[id];dmg=yPre(st,I,by,id,dmg,now,ev);
    var gd=st.guard[id];if(gd&&p&&q){var da=Math.atan2(p[1]-q[1],p[0]-q[0])-gd.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<=PUSH.WALL.arc){dmg=Math.round(dmg*PUSH.WALL.cut);ev.push({k:"block",id:id,by:by});}}
    if(st.cue&&(st.cue[by]||0)>now)dmg*=PUSH.CUE.mul;if(st.hype&&(st.hype[id]||0)>now)dmg*=PUSH.HYPE.cut;
    if(st.dome)for(var dk in st.dome){var dm=st.dome[dk];if(dm[2]>now&&dm[3]===st.teams[id]&&q&&Math.hypot(q[0]-dm[0],q[1]-dm[1])<=PUSH.DOME.r){ev.push({k:"block",id:id,dmg:Math.round(dmg)});return;}}   /* inside a Thunder roll dome: nothing gets through */
    var dsd=st.dsh&&st.dsh[id];if(dsd&&dsd.up&&p&&q){var dda=Math.atan2(p[1]-q[1],p[0]-q[0])-dsd.a;dda=Math.atan2(Math.sin(dda),Math.cos(dda));if(Math.abs(dda)<=PUSH.DSH.arc){dsd.hp-=dmg;dsd.last=now;ev.push({k:"dblock",id:id,x:+q[0].toFixed(2),y:+q[1].toFixed(2)});if(st.cls[id]==="rwar"&&by!==id&&!st._refl){st._refl=1;try{hurt(st,I,id,by,dmg*PUSH.SIGN.refl,now,ev,0.4,false);}finally{st._refl=0;}}   /* Road Warrior's stop sign sends half the hit back */if(dsd.hp<=0){dsd.hp=0;dsd.up=0;dsd.brk=now+PUSH.DSH.brk;ev.push({k:"dbreak",id:id});}return;}}   /* hits from the front land on the drum */
    var sh=st.shield&&st.shield[id];if(sh){if(sh[1]<=now)delete st.shield[id];else{var soak=Math.min(sh[0],dmg);sh[0]-=soak;dmg-=soak;if(sh[0]<=0.5){delete st.shield[id];ev.push({k:"shbreak",id:id});}if(dmg<=0.01){ev.push({k:"block",id:id,dmg:Math.round(soak)});return;}}}   /* the DJ's shield soaks hits first */
    dmg=Math.round(dmg);if(dmg>0&&by!==id){var hb=(st.hitBy=st.hitBy||{});(hb[id]=hb[id]||{})[by]=now;}st.hp[id]-=dmg;st.score[by]=(st.score[by]||0)+dmg;if(dmg>0&&by!==id&&st.teams[by]!==st.teams[id])statAdd(st,"dmg",by,dmg);st.sup[by]=Math.min(1,(st.sup[by]||0)+dmg/PUSH.SUP.per*supMul(st,by));
    ev.push({k:"hit",id:id,by:by,d:dmg,crit:crit?1:0,x:q?+q[0].toFixed(2):0,y:q?+q[1].toFixed(2):0});
    if(kb&&p&&q){var dx=q[0]-p[0],dy=q[1]-p[1],dd=Math.hypot(dx,dy)||1;ev.push({k:"kb",id:id,x:+(dx/dd*kb).toFixed(2),y:+(dy/dd*kb).toFixed(2)});(st.kbq=st.kbq||{})[id]=[dx/dd*kb,dy/dd*kb,now];}
    yPost(st,id,dmg,now,ev);
    if(st.hp[id]<=0){st.hp[id]=0;st.dead[id]=now+PUSH.RESPAWN_MS;delete st.guard[id];delete st.stun[id];st.kos[by]=(st.kos[by]||0)+1;st.score[by]=(st.score[by]||0)+100;PUSH.tally(st,id,by,now);ev.push({k:"ko",id:id,by:by});}}
  /* the Bard: notes float out of the harp. Red ones find an enemy and hurt; green ones find a hurt teammate and heal */
  function statAdd(st,k,id,n){var S=st.stat||(st.stat={dmg:{},heal:{},amp:{}});var m=S[k]||(S[k]={});m[id]=(m[id]||0)+n;}   /* end-screen awards: damage dealt, healing given, time on the amp */
  function heal(st,by,id,amt,now,ev){if(!PUSH.alive(st,id,now))return;if(st.hcut&&st.hcut[id]>now)amt*=PUSH.WOD.cut;var mx=PUSH.maxHp(st,id),got=Math.min(amt,mx-st.hp[id]);if(got<=0)return;if(by!==id){var hl=(st.healBy=st.healBy||{});(hl[id]=hl[id]||{})[by]=now;}st.hp[id]+=got;st.score[by]=(st.score[by]||0)+got;if(by!==id)statAdd(st,"heal",by,got);st.sup[by]=Math.min(1,(st.sup[by]||0)+got/PUSH.SUP.per*supMul(st,by));var q=st.pos[id];ev.push({k:"heal",id:id,by:by,d:Math.round(got),x:q?+q[0].toFixed(2):0,y:q?+q[1].toFixed(2):0});}
  function bardAct(st,I,id,a,now,o,p,ang,ev){var t=st.teams[id];
    if(a==="atk"&&o.heal){var N0=PUSH.NOTE;if(PUSH.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+N0.cd);var hg=null,hb=1e9;   /* heal mode: the note goes to the hurt teammate you aim at (or the most hurt one near) */
      for(var m0 in st.pos){if(m0===id||st.teams[m0]!==t||!PUSH.alive(st,m0,now))continue;var q0=st.pos[m0];if(now-q0[2]>PUSH.FRESH_MS)continue;var dx0=q0[0]-p[0],dy0=q0[1]-p[1],d0=Math.hypot(dx0,dy0);if(d0>PUSH.HEAL.r)continue;
        var miss=1-st.hp[m0]/PUSH.maxHp(st,m0);if(miss<=0.001)continue;var da0=Math.atan2(dy0,dx0)-ang;da0=Math.abs(Math.atan2(Math.sin(da0),Math.cos(da0)));var sc0=da0*2+d0*0.15-miss*2;if(sc0<hb){hb=sc0;hg=m0;}}
      var c0=Math.cos(ang),s0=Math.sin(ang);st.rocks.push({i:++st.rid,k:"heal",x:p[0]+c0*0.5,y:p[1]+s0*0.5-0.3,vx:c0*PUSH.HEAL.v,vy:s0*PUSH.HEAL.v,by:id,team:t,go:0,tgt:hg,amt:PUSH.HEAL.note*(o.crit?PUSH.CRIT:1),t0:now});
      ev.push({k:"pluck",id:id,a:+ang.toFixed(2),crit:o.crit?1:0,h:1});return ev;}
    if(a==="atk"){var N=PUSH.W(st,id,"NOTE");if(PUSH.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+N.cd);var tg=null,bd=1e9;
      enemies(st,id,now,function(e,q){var dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(d>N.range)return;var da=Math.atan2(dy,dx)-ang;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(da>N.arc&&d>1.2)return;var sc=d+da*3;if(sc<bd){bd=sc;tg=e;}});
      for(var ni=0;ni<(N.n||1);ni++){var na=ang+(ni-((N.n||1)-1)/2)*(N.spread||0),c=Math.cos(na),s2=Math.sin(na),nt={i:++st.rid,k:"note",x:p[0]+c*0.5,y:p[1]+s2*0.5-0.3,vx:c*N.v,vy:s2*N.v,by:id,team:t,go:0,tgt:tg,dmg:N.dmg*(o.crit?PUSH.CRIT:1),crit:o.crit?1:0,t0:now};st.rocks.push(nt);}
      ev.push({k:"pluck",id:id,a:+ang.toFixed(2),crit:o.crit?1:0});}
    else if(a==="heal"){var H=PUSH.HEAL;if(PUSH.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+H.cd);var mates=[];
      for(var m in st.pos){if(m===id||st.teams[m]!==t||!PUSH.alive(st,m,now))continue;var q=st.pos[m];if(now-q[2]>PUSH.FRESH_MS)continue;var d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>H.r)continue;var miss=PUSH.maxHp(st,m)-st.hp[m];if(miss>0)mates.push([miss,m]);}
      mates.sort(function(x,y){return y[0]-x[0];});mates.slice(0,H.n).forEach(function(mm,k){var a2=ang+(k-1)*0.7;st.rocks.push({i:++st.rid,k:"heal",x:p[0],y:p[1]-0.4,vx:Math.cos(a2)*3,vy:Math.sin(a2)*3-2,by:id,team:t,go:0,tgt:mm[1],amt:H.amt,t0:now});});
      heal(st,id,id,H.self,now,ev);ev.push({k:"chord",id:id,n:Math.min(H.n,mates.length)});}
    else if(a==="tempo"){var T=PUSH.TEMPO;if(PUSH.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+T.cd);st.fast=st.fast||{};var ids=[];
      for(var m2 in st.pos){if(st.teams[m2]!==t||!PUSH.alive(st,m2,now))continue;var q2=st.pos[m2];if(m2!==id&&(now-q2[2]>PUSH.FRESH_MS||Math.hypot(q2[0]-p[0],q2[1]-p[1])>T.r))continue;st.fast[m2]=now+T.ms;ids.push(m2);}
      ev.push({k:"tempo",id:id,ids:ids,ms:T.ms,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}
    else if(a==="sup"){if((st.sup[id]||0)<1)return ev;st.sup[id]=0;var D=PUSH.PARTY,got2=[];st.dance=st.dance||{};
      enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=D.r){st.dance[e]=now+D.ms;delete st.guard[e];got2.push(e);}});
      ev.push({k:"party",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:D.r,ids:got2,ms:D.ms});}
    return ev;}
  /* the Shredder: bolts of sound, a knee slide, a feedback beam, and the solo (every bolt pierces) */
  function shredAct(st,I,id,a,now,o,p,ang,ev){var t=st.teams[id],c=Math.cos(ang),s2=Math.sin(ang);
    if(a==="atk"){var B=PUSH.W(st,id,"BOLT"),solo=st.solo&&(st.solo[id]||0)>now;if(PUSH.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+(solo?B.solo:o.crit?B.beat:B.cd));
      for(var bi2=0;bi2<(B.n||1);bi2++){var ba2=ang+(bi2-((B.n||1)-1)/2)*(B.spread||0),bc=Math.cos(ba2),bs=Math.sin(ba2);st.rocks.push({i:++st.rid,k:"bolt",x:p[0]+bc*0.6,y:p[1]+bs*0.6,vx:bc*B.v*(solo?1.3:1),vy:bs*B.v*(solo?1.3:1),by:id,team:t,go:0,dmg:B.dmg*(o.crit?PUSH.CRIT:1),crit:o.crit?1:0,pierce:solo?1:0,hit:{},t0:now});}
      ev.push({k:"bolt",id:id,a:+ang.toFixed(2),crit:o.crit?1:0});}
    else if(a==="slide"){var S=PUSH.SLIDE;if(PUSH.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+S.cd);var q={x:p[0],y:p[1]};CTF.move(I,q,c*S.len,s2*S.len);
      var hitIds={};enemies(st,id,now,function(e,eq){for(var u=0;u<=1;u+=0.1){if(Math.hypot(p[0]+(q.x-p[0])*u-eq[0],p[1]+(q.y-p[1])*u-eq[1])<S.r){hitIds[e]=1;break;}}});
      var from=[p[0],p[1]];st.pos[id]=[q.x,q.y,now];(st.slid=st.slid||{})[id]=[q.x,q.y,now];
      for(var e in hitIds){var keep=st.pos[id];st.pos[id]=[from[0],from[1],now];hurt(st,I,id,e,S.dmg,now,ev,0.8,false);st.pos[id]=keep;}
      ev.push({k:"slide",id:id,x0:+from[0].toFixed(2),y0:+from[1].toFixed(2),x1:+q.x.toFixed(2),y1:+q.y.toFixed(2)});}
    else if(a==="b1"){if(PUSH.cdLeft(st,id,"sp2",now)>0||(st.beam&&st.beam[id]))return ev;(st.beam=st.beam||{})[id]={a:ang,at:now,last:now};ev.push({k:"beam",id:id});}
    else if(a==="ba"){if(st.beam&&st.beam[id])st.beam[id].a=ang;}
    else if(a==="b0"){if(!st.beam||!st.beam[id])return ev;delete st.beam[id];pcd(st,id,"sp2",now+PUSH.BEAM.cd);ev.push({k:"beam0",id:id});}
    else if(a==="sup"){if((st.sup[id]||0)<1)return ev;st.sup[id]=0;(st.solo=st.solo||{})[id]=now+PUSH.SOLO.ms;ev.push({k:"solo",id:id,ms:PUSH.SOLO.ms});}
    return ev;}
  /* how strong a feedback beam is after being held ms */
  PUSH.beamDps=function(ms){var B=PUSH.BEAM;return B.d0+(B.d1-B.d0)*Math.min(1,ms/B.ramp);};
  /* a move: a = atk (o.n = 1..3, o.crit) / g1 (raise the wall) / g0 (let go: the slam) / rock / sup; o.a = the angle you face */
  /* every move tells everyone which slot it was, so the body plays that move's animation (PUSH.movePose) */
  var SLOTOF={atk:"atk",sp1:"sp1",g1:"sp1",cab:"sp1",slide:"sp1",heal:"sp1",sp2:"sp2",rock:"sp2",tempo:"sp2",b1:"sp2",sup:"sup"};
  /* jump: anyone, any class. A short hop (JUMP.ms in the air): you clear traps and slow zones while you're up */
  PUSH.JUMP={ms:480,cd:850};
  PUSH.CD_GRACE=70;   /* a held attack arrives a little early now and then (network jitter, frame timing): up to 70 ms early still counts, instead of silently dropping it (a third of the Conductor's heals went missing online) */
  PUSH.act=function(st,I,id,a,now,o){st._now=now;o=o||{};if(a!=="sha"&&a!=="sh0"&&a!=="b0")PUSH.tauntAim(st,id,now,o);   /* taunted: every move goes at the Bard */
    if(a==="atk"){var cg=st.cd[id];if(cg&&cg.atk>now&&cg.atk-now<=PUSH.CD_GRACE)cg.atk=now;}if(a==="alt")return altSkill(st,I,id,now,o||{});if(a==="jump"){if(!PUSH.alive(st,id,now)||(st.stun[id]||0)>now||PUSH.cdLeft(st,id,"jump",now)>0)return[];pcd(st,id,"jump",now+PUSH.JUMP.cd);(st.air=st.air||{})[id]=now+PUSH.JUMP.ms;return[{k:"jump",id:id}];}
    var ev=PUSH.act0(st,I,id,a,now,o);if(ev.length&&SLOTOF[a]&&!ev.some(function(e){return e.k==="mv";}))ev.push({k:"mv",id:id,s:SLOTOF[a]});return ev;};
  PUSH.act0=function(st,I,id,a,now,o){o=o||{};var ev=[];if(!PUSH.alive(st,id,now)||PUSH.held(st,id,now)||st.win>=0)return ev;var p=st.pos[id];if(!p)return ev;
    var ang=isFinite(o.a)?+o.a:0;
    if(st.cls[id]==="bard")return bardAct(st,I,id,a,now,o,p,ang,ev);
    if(st.cls[id]==="shred")return shredAct(st,I,id,a,now,o,p,ang,ev);
    if(NEWC[st.cls[id]])return xAct(st,I,id,a,now,o,p,ang,ev);
    if(a==="atk"){if(PUSH.cdLeft(st,id,"atk",now)>0||st.guard[id])return ev;var n=Math.max(1,Math.min(3,o.n|0||1)),M=PUSH.W(st,id,"MAUL")[n-1],cr=!!o.crit;pcd(st,id,"atk",now+[0,260,180,320][n]*(M.cdm||1));   /* each hit's cooldown is shorter than its swing, so a fast combo never drops the 3rd */
      ev.push({k:"swing",id:id,n:n,a:+ang.toFixed(2),crit:cr?1:0});
      enemies(st,id,now,function(e,q){if(inArc(p,q,ang,M.r,M.arc))hurt(st,I,id,e,M.dmg*(cr?PUSH.CRIT:1),now,ev,M.kb,cr);});turretsArc(st,id,p,ang,M.r,M.arc,M.dmg*(cr?PUSH.CRIT:1),now,ev);}
    /* CAB charge: barrel forward behind the cab; anyone in the way is shoved on, and if there's a wall right behind them they're slammed into it and stunned */
    else if(a==="cab"){var CH=PUSH.CHARGE;if(PUSH.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+CH.cd);var cc=Math.cos(ang),cs=Math.sin(ang),q2={x:p[0],y:p[1]};CTF.move(I,q2,cc*CH.len,cs*CH.len);
      var hit2={};enemies(st,id,now,function(e,eq){for(var u=0;u<=1.2;u+=0.1){if(Math.hypot(p[0]+(q2.x-p[0])*u-eq[0],p[1]+(q2.y-p[1])*u-eq[1])<CH.r){hit2[e]=eq.slice();break;}}});
      var from2=[p[0],p[1]];st.pos[id]=[q2.x,q2.y,now];(st.slid=st.slid||{})[id]=[q2.x,q2.y,now];
      ev.push({k:"charge",id:id,a:+ang.toFixed(2),x0:+from2[0].toFixed(2),y0:+from2[1].toFixed(2),x1:+q2.x.toFixed(2),y1:+q2.y.toFixed(2)});
      for(var e2 in hit2){var eq2=hit2[e2],pin=false;for(var pu=0.3;pu<=CH.probe;pu+=0.3)if(I.solid(eq2[0]+cc*pu,eq2[1]+cs*pu)){pin=true;break;}
        var keep2=st.pos[id];st.pos[id]=[eq2[0]-cc,eq2[1]-cs,now];hurt(st,I,id,e2,CH.dmg+(pin?CH.wall:0),now,ev,pin?0.3:CH.kb,pin);st.pos[id]=keep2;
        if(pin&&PUSH.alive(st,e2,now)){st.stun[e2]=now+CH.stun;ev.push({k:"stun",id:e2,ms:CH.stun});ev.push({k:"pin",id:e2,x:+eq2[0].toFixed(2),y:+eq2[1].toFixed(2)});}}}
    else if(a==="g1"){if(PUSH.cdLeft(st,id,"sp1",now)>0||st.guard[id])return ev;st.guard[id]={a:ang,at:now};ev.push({k:"wall",id:id,a:+ang.toFixed(2)});}
    else if(a==="ga"){if(st.guard[id])st.guard[id].a=ang;}   /* turning with the wall up */
    else if(a==="g0"){var gd=st.guard[id];if(!gd)return ev;delete st.guard[id];var held=now-gd.at;
      if(held<PUSH.SLAM.min){pcd(st,id,"sp1",now+1200);ev.push({k:"wall0",id:id});return ev;}
      pcd(st,id,"sp1",now+PUSH.SLAM.cd);var S=PUSH.SLAM;ev.push({k:"slam",id:id,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2)});
      enemies(st,id,now,function(e,q){if(inArc(p,q,ang,S.r,S.arc))hurt(st,I,id,e,S.dmg,now,ev,S.kb,false);});turretsArc(st,id,p,ang,S.r,S.arc,S.dmg,now,ev);}
    else if(a==="rock"){if(PUSH.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+PUSH.ROCK.cd);var R=PUSH.ROCK,c=Math.cos(ang),s=Math.sin(ang);
      var rk={i:++st.rid,x:p[0]+c*0.7,y:p[1]+s*0.7,vx:c*R.v,vy:s*R.v,by:id,team:st.teams[id],go:0};st.rocks.push(rk);ev.push({k:"rock",id:id,i:rk.i,x:+rk.x.toFixed(2),y:+rk.y.toFixed(2),a:+ang.toFixed(2)});}
    else if(a==="sup"){if((st.sup[id]||0)<1)return ev;st.sup[id]=0;var U=PUSH.SUP,UR=U.r*(o.crit?1.4:1);   /* The Drop: leap high, then slam down where you land (the ring on the floor shows where it'll hit) */
      (st.bdrop=st.bdrop||{})[id]={at:now+U.leap,r:UR,big:o.crit?1:0};(st.air=st.air||{})[id]=now+U.leap;ev.push({k:"bleap",id:id,ms:U.leap,r:+UR.toFixed(2),big:o.crit?1:0});}
    return ev;};
  /* ---------------- the new seven: Drummer, Blade dancer, DJ, Keytar, Singer, Roadie, Conductor ----------------
     Their numbers, their moves (xAct), what the clock does for them (PUSH.xtick) and their bots (xBot). Shared bits:
     st.rocks gets new kinds (stick = a boomerang drumstick, disc = a bouncing record, mic = the singer's lasso, kbolt = a keytar shot),
     st.zones (DJ turntables, Conductor tempo zones), st.props (Roadie turrets and traps, Keytar synth pads and stage barricades),
     and some timed maps: hide (vanished), hype (takes less damage), cue (deals double), slow (in a slow zone), dsolo (drum solo), drop (bass drop building) */
  var NEWC={
    drum:{name:"Drummer",role:"Damage",hp:300,speed:4.8,kit:[
      {k:"atk",n:"Drumsticks",d:"Boomerang sticks, hit going and coming back · beat = CRIT (level 7 Big mallets: mid-range swings)"},
      {k:"sp1",n:"Fill",d:"Roll forward · land = AOE STUN"},
      {k:"sp2",n:"Drum roll",d:"8 fast hits in a cone · last knocks back · aim to sweep"},
      {k:"sup",n:"Drum solo",d:"5 s: sticks fly all round you on every beat"}]},
    blade:{name:"Blade dancer",role:"Damage",hp:350,speed:5.2,kit:[
      {k:"atk",n:"Twin blades",d:"Fast 3-hit combo · beat = CRIT"},
      {k:"sp1",n:"Pirouette",d:"Spin-dash · cuts anyone you pass"},
      {k:"sp2",n:"Vanish",d:"Invisible 3 s · next hit does double"},
      {k:"sup",n:"Last waltz",d:"Dash through a target 3 times · huge damage"}]},
    dj:{name:"DJ",role:"Control",hp:300,speed:4.6,kit:[
      {k:"atk",n:"Records",d:"Bouncing records (2 bounces) · beat = CRIT"},
      {k:"sp1",n:"Turntable",d:"Placed deck · AOE slow + damage"},
      {k:"sp2",n:"Sound shield",d:"AOE shield (100) for your team"},
      {k:"sup",n:"Bass drop",d:"AOE pull in · then pulse damage + STUN"}]},
    key:{name:"Keytar",role:"Sniper",hp:260,speed:4.6,kit:[
      {k:"atk",n:"Charged shot",d:"Hold to charge · long shot · full charge on beat = CRIT"},
      {k:"sp1",n:"Arpeggio",d:"3 quick shots"},
      {k:"sp2",n:"Synth pad",d:"Wall that blocks enemy shots"},
      {k:"sup",n:"Glissando",d:"Map-wide beam through walls"}]},
    sing:{name:"Singer",role:"Support",hp:340,speed:4.6,kit:[
      {k:"atk",n:"Song",d:"Cone wave · damages enemies, heals team · beat = CRIT"},
      {k:"sp1",n:"Backup dancers",d:"Two dancers join you for 6 s and fight: they rush the nearest enemy and kick (10 each, 40 HP)"},
      {k:"sp2",n:"Hype",d:"AOE: team takes 33% less damage, 4 s"},
      {k:"sup",n:"Encore",d:"Revive all knocked-out teammates beside you"}]},
    road:{name:"Roadie",role:"Builder",hp:360,speed:4.4,kit:[
      {k:"atk",n:"Wrench",d:"Heavy swing · hit your speaker = double fire rate · beat = CRIT"},
      {k:"sp1",n:"Speaker stack",d:"Turret, 12 s · 2 charges"},
      {k:"sp2",n:"Cable trap",d:"2 taps: lay a cable · trips (STUN), then slows enemies, speeds team"},
      {k:"sup",n:"Stage dive",d:"Leap + slam · builds a barricade"}]},
    pit:{name:"Pit boss",role:"Tank",hp:450,speed:4.5,kit:[
      {k:"atk",n:"Amp blast",d:"6-wave spread · strong up close · beat = CRIT"},
      {k:"sp1",n:"Get the hook",d:"Hook the first enemy · drag to you"},
      {k:"sp2",n:"Gong mallet",d:"Gong AOE: damage, knockback, FEEDBACK · +30 shield per hit"},
      {k:"sup",n:"Wall of death",d:"Charge · FEEDBACK + half healing · fire trail · shields team"},
      {k:"pas",n:"Crowd energy",d:"Your FEEDBACK heals you"}]},
    tech:{name:"Bass drummer",role:"Tank",hp:600,speed:4.3,kit:[
      {k:"atk",n:"Drum bash",d:"Swing the bass drum · wide, short · beat = CRIT"},
      {k:"sp1",n:"Drum shield",d:"Toggle: plant the drum, blocks shots from the front · slower"},
      {k:"sp2",n:"Drum charge",d:"Charge behind the drum · wall slam = STUN"},
      {k:"sup",n:"Thunder roll",d:"Dome: team inside is invulnerable 3.75 s"}]},
    cond:{name:"Conductor",role:"Support",hp:300,speed:4.8,kit:[
      {k:"atk",n:"Baton",d:"Heal a teammate or zap an enemy (aim)"},
      {k:"sp1",n:"Tuba player",d:"Turret 5 s · damages enemies, heals team"},
      {k:"sp2",n:"Cue",d:"Target teammate does double damage 4 s"},
      {k:"sup",n:"Orchestra",d:"Ring wall 4.4 s · nobody in or out, blocks shots"}]}};
  for(var nk in NEWC)PUSH.CLASSES[nk]=NEWC[nk];PUSH.SOON=[];
  PUSH.ROLE={pit:"tank",tech:"tank",bass:"tank",road:"heal",bard:"heal",cond:"heal",sing:"heal",dj:"heal",shred:"dps",drum:"dps",blade:"dps",key:"dps"};
  Object.assign(PUSH,{
    STICK:{dmg:19,v:11,out:6,r:0.5,cd:520,back:1.3,catchR:1.6},MALLET:{dmg:23,r:2.6,arc:1.1,kb:0.5,cd:400},FILL:{len:3.5,r:1.7,dmg:40,stun:700,cd:6000},KICK:{dmg:55,r:2.6,arc:0.8,kb:3.2,cd:6500},ROLL:{n:8,every:110,r:1.9,arc:1.05,dmg:10,kb:1.2,cd:4000},DSOLO:{ms:4000,every:450,n:8,dmg:10.4},
    BLADE:[{dmg:26,r:1.5,arc:1.1},{dmg:26,r:1.5,arc:1.1},{dmg:44,r:1.7,arc:1.3,kb:1.2}],BLADE_MS:200,PIRO:{len:4,r:0.9,dmg:50,cd:5000},HIDE:{ms:3000,cd:9000,mul:2},WALTZ:{r:7,arc:0.7,hits:3,dmg:55},
    DISC:{dmg:23,v:10,range:14,bounce:2,r:0.5,cd:380},TABLE:{r:2.2,ms:5000,dps:30,slow:0.5,cd:10000,far:6},SHIELD:{r:3,hp:100,ms:4000,cd:11000,far:6},DROP:{build:1500,r:5,dmg:85,kb:3.5,stun:700,near:0.9},
    KEYS:{d0:27,d1:112,full:100,v:22,range:16,r:0.4,cd:1000},ARP:{n:3,dmg:16,gap:0.12,cd:4000},PAD:{len:3,ms:4500,cd:10000,far:5},GLISS:{w:0.7,dmg:150},
    SHOUT:{dmg:32,r:2.4,arc:0.8,kb:1.6,cd:520},SONG:{dmg:27,heal:38,self:0,r:3.6,arc:0.64,v:8.5,cd:650},BACKUP:{n:2,ms:6000,hp:40,v:4.2,every:800,r:1.15,dmg:10,see:6,cd:16000},MIC:{dmg:30,v:15,range:7,r:0.55,pull:3.8,stun:400,cd:7000},HYPE:{r:5,ms:4000,cut:0.67,cd:11000},ENCORE:{heal:100},
    WRENCH:{dmg:31,r:2.3,arc:1.35,cd:480},TURRET:{ms:12000,r:7,every:700,fast:330,boost:4000,dmg:10,cd:12000,max:2,hp:160,far:5},TRAP:{ms:20000,r:0.45,dmg:30,stun:1500,max:2,cd:6000,far:4.5,len:5,hold:8000,slow:0.55,fast:1.3,zone:0.6},DIVE:{far:6,r:2.5,dmg:60,kb:2.4,len:3,ms:6000},
    BATON:{heal:26,dmg:14,r:7,arc:0.55,cd:300,snap:1.5,lane:0.85,pref:0.9},SHIFT:{r:2.5,ms:4000,slow:0.45,cd:9000,far:6},TUBA:{ms:5000,hp:110,every:650,r:6,dmg:16,heal:18,far:6,cd:10000},ORCH:{r:2.6,w:0.42,ms:3500,far:6,every:800,dmg:12,heal:12,out:2.4},CUE:{ms:4000,mul:2,cd:10000,r:8},FERMATA:{r:4.2,ms:2000},
    CYM:{dmg:30,r:1.9,arc:1.3,cd:520},DSH:{hp:600,regen:90,delay:1500,brk:5000,len:2.8,off:0.85,slow:0.55,arc:1.25},DCH:{len:5,r:0.95,dmg:36,wall:30,stun:1200,kb:2.6,probe:1.6,cd:7000},DOME:{r:3.2,ms:3000},PACK:{hp:120,r:0.85,ms:18000},
    AMP:{dmg:8,n:6,spread:0.22,v:18,range:5,r:0.32,cd:820},HOOK:{dmg:35,v:15,range:7.5,r:0.55,pull:5,cd:8000},GONG:{dmg:55,r:1.9,d:1.7,arc:1.6,kb:1.4,cd:6500,sh:22,shMax:4,shms:4000},FEED:{dps:12,ms:3000,every:500},WOD:{len:10,r:1.05,dmg:45,kb:1.6,cut:0.5,ms:4000,tms:3500,every:500,tdmg:11,tr:0.85,sh:90,shms:3500}});
  var XK=["rock","note","heal","bolt","stick","disc","mic","kbolt","amp","hook","lbolt","fball","ebolt","gtoss"];   /* projectile kinds as numbers on the wire */
  var YC={
    bnc:{name:"Bouncer",role:"Tank",hp:560,speed:4.5,kit:[
      {k:"atk",n:"Punch",d:"Jab, jab, then a wind-up haymaker that knocks them back · beat = CRIT"},
      {k:"sp1",n:"Pick up and throw",d:"Tap, then walk into an enemy to pick them up · aim and let go to throw · wall = STUN · into an enemy = both hurt"},
      {k:"sp2",n:"Bodyguard",d:"Link to a teammate 4 s: half their damage comes to you · dash to them"},
      {k:"sup",n:"Brawl",d:"3 s of wind-up haymakers, lunging in each time · the first STUNS · steer while you punch"}]},
    lute:{name:"Bard",role:"Support",hp:360,speed:4.6,kit:[
      {k:"atk",n:"Axe-lute",d:"3-hit combo · fire = axe (damage), alt fire = lute (heal) · the 3rd hit depends on the first two"},
      {k:"sp1",n:"Whirlwind",d:"Spin a whirlwind of axe and lute for 3 s that hits everyone round you (22 every 0.3 s) · enemies near you must come at you 2 s · you take less damage"},
      {k:"sp2",n:"Lullaby",d:"Cone: enemies fall asleep 2 s · damage wakes them"},
      {k:"sup",n:"Last verse",d:"5 s: your team can't drop below 1 HP · then a big heal"}]},
    pyro:{name:"Pyro tech",role:"Utility",hp:300,speed:4.7,kit:[
      {k:"atk",n:"Roman candle",d:"Lobs fireworks balls: they bounce, then burn on the ground 3 s · a dead-on hit stops on the player and burns there · beat = CRIT"},
      {k:"sp1",n:"Pyro cannon",d:"Turret, 10 s · a flame burst every 1.5 s · up to 2"},
      {k:"sp2",n:"Flame jet",d:"Mount a jet on a wall · fires across the lane when an enemy passes (36, knockback) · up to 2"},
      {k:"sup",n:"Finale",d:"Fireworks rain on an area for 3.75 s · the last shell STUNS"}]},
    light:{name:"Lighting tech",role:"Utility",hp:320,speed:4.7,kit:[
      {k:"atk",n:"Light bolt",d:"A fast bolt of light · beat = CRIT"},
      {k:"sp1",n:"Spotlight",d:"Cone: BLINDS enemies 2.5 s (they can barely see) + damage"},
      {k:"sp2",n:"Strobe",d:"Zone, 5 s: enemies inside are slowed 40%"},
      {k:"sup",n:"Blackout",d:"6 s: every enemy is BLIND · only your team can see"}]},
    /* the fifth of each (Brian, Dec 15 2026). Road Warrior: the Obsidian lancer's kit on a punk with a mic stand and a chrome stop sign */
    rwar:{name:"Punk",role:"Tank",hp:560,speed:4.2,kit:[
      {k:"atk",n:"Mic-stand thrust",d:"Long pokes: poke, poke, then a heavy lunge that knocks back · beat = CRIT"},
      {k:"sp1",n:"Stop sign",d:"Hold up the chrome stop sign: blocks shots and hits from the front, covers your team behind it · breaks if it takes too much"},
      {k:"sp2",n:"Stage dive",d:"Charge where you aim with the sign up: shoves the enemies you meet along in front"},
      {k:"sup",n:"Feedback",d:"Slam the mic stand down: a line of feedback blasts tears out (7 tiles, 90, launch) · the first one hit is STUNNED"}]},
    /* Bassline: the Synth Fork, a digital tuning fork swung like a greatsword */
    bline:{name:"Resonator",role:"Damage",hp:320,speed:4.5,kit:[
      {k:"atk",n:"Resonant swing",d:"Constant swipes: over one shoulder and down, back up and down the other side, for as long as you hold · each swipe rings · beat = CRIT"},
      {k:"sp1",n:"Tune up",d:"One huge swing in front (95, knockback) · on the beat = CRIT"},
      {k:"sp2",n:"Frequency dash",d:"Dash where you aim with the fork out: hits everyone you pass through (55)"},
      {k:"sup",n:"Resonance",d:"Plant the fork: 5 growing shockwaves ring out round you (45 each) · the last one STUNS"}]},
    /* Thunderhorn (Brian, Dec 18): the lead guitarist, Viking metal. The Shredder is the rhythm guitar; he plays lead. A hybrid: the axe-guitar up
       close on fire, lead lines (bolts) on alt fire. Landing swings fills the Riff meter, which makes the next bolts go through everyone */
    skald:{name:"Skald",role:"Utility",hp:330,speed:4.6,kit:[
      {k:"atk",n:"Axe-guitar / Lead lines",d:"Fire: swing the axe-guitar (28, 28, then a heavy 36 that knocks back) · alt fire: lead-line bolts at range (14) that chain to a 2nd enemy on the beat · 3 landed swings = your next 3 bolts go through everyone · beat = CRIT"},
      {k:"sp1",n:"Harmony",d:"Tether a teammate you aim at for 5 s: everything they hit takes an echo note on top (+30%)"},
      {k:"sp2",n:"Pick slide",d:"Slide 4 tiles where you aim: enemies you pass are hurt (20) and slowed · your next swing is a CRIT"},
      {k:"sup",n:"Storm solo",d:"4 s of shredding under a storm: lightning strikes an enemy round you on every beat, going round everyone in it (28, short stun) · every 4th forks to a 2nd enemy · the last beat is a huge strike (60, knockback) · you move at half speed"}]},
    /* Pulse: a rollerblade raver with glow sticks */
    pulse:{name:"Raver",role:"Support",hp:300,speed:5.4,kit:[
      {k:"atk",n:"Glow toss",d:"Throw a glow stick: heals the first teammate it hits (28), or hurts an enemy (18) · bounces off one wall · beat = CRIT"},
      {k:"sp1",n:"Light trail",d:"3 s: you skate faster and leave a glowing trail · teammates on it heal and speed up"},
      {k:"sp2",n:"Glow ring",d:"A ring of glow sticks on the teammate you aim at (or you): a slow, constant heal · breaks if you get more than 7 tiles apart · move it when it's ready again"},
      {k:"sup",n:"Rave",d:"6 s strobe zone round you: teammates heal and speed up, enemies are slowed"}]},
    tort:{name:"Cinder tortoise",role:"Tank",hp:620,speed:4.0,unholy:1,kit:[
      {k:"atk",n:"Magma fist",d:"Punch, punch, then a two-fisted slam that knocks back · beat = CRIT"},
      {k:"sp1",n:"Shell up",d:"Pull into the shell 2.5 s: take 75% less damage · slow, can't punch · tap again to come out"},
      {k:"sp2",n:"Fissure",d:"Stomp: a crack of lava runs 6 tiles where you aim (40, slows 40% for 2 s)"},
      {k:"sup",n:"Eruption",d:"The core erupts 3 times round you (45 each, knockback) · the first blast STUNS"}]},
    lanc:{name:"Obsidian lancer",role:"Tank",hp:560,speed:4.2,unholy:1,kit:[
      {k:"atk",n:"Lance thrust",d:"Long pokes: poke, poke, then a heavy lunge that knocks back · beat = CRIT"},
      {k:"sp1",n:"Rock shield",d:"Hold up the horned shield: blocks shots and hits from the front, covers your team behind it · breaks if it takes too much"},
      {k:"sp2",n:"Lance charge",d:"Charge where you aim with the shield up: shoves the enemies you meet along in front"},
      {k:"sup",n:"Impale",d:"Drive the lance down: lava spikes erupt in a line (7 tiles, 60, launch) · the first one hit is STUNNED"}]},
    ashc:{name:"Ashcaller",role:"Damage",hp:300,speed:4.7,unholy:1,kit:[
      {k:"atk",n:"Ember bolt",d:"Tap for quick ember bolts · hold to charge a Magma spear that goes through everyone · beat = CRIT"},
      {k:"sp1",n:"Blink",d:"Teleport where you aim (4.5 tiles): an ember burst hits enemies where you left AND where you land (30 each)"},
      {k:"sp2",n:"Flame wall",d:"A wall of fire across where you aim, 4 s: burns enemies who stand in or cross it"},
      {k:"sup",n:"Cataclysm",d:"A meteor falls where you aim after 1 s (warning circle): 110 and knockback"}]},
    amend:{name:"Ashmender",role:"Healer",hp:330,speed:4.6,unholy:1,kit:[
      {k:"atk",n:"Kindling tether",d:"A short beam that locks on: heals the teammate you point at, burns an enemy"},
      {k:"sp1",n:"Cauterize",d:"Lob lava where you aim: teammates heal 70 over 3 s and lose slows · enemies burn"},
      {k:"sp2",n:"Obsidian skin",d:"A rock shell on the teammate nearest your aim (or you): soaks 120, then bursts and knocks enemies back"},
      {k:"sup",n:"Blood of the mountain",d:"6 s: every hit your team lands heals them (35% of the damage)"}]},
    kiln:{name:"Kilncaller",role:"Utility",hp:320,speed:4.5,unholy:1,kit:[
      {k:"atk",n:"Soul spark",d:"A homing spark at the enemy nearest your aim · your companions go after whoever you hit"},
      {k:"sp1",n:"Slaglings",d:"Summon 2 lava blobs that run at enemies and nip them, then burst (up to 4, 8 s)"},
      {k:"sp2",n:"Lava hound",d:"Summon a hound for 10 s: it leaps at an enemy, PINS them 0.6 s, then keeps biting"},
      {k:"sup",n:"Call the behemoth",d:"The Obsidian behemoth climbs out for 8 s and slams whoever is nearest (40, knockback)"}]}};
  /* the Unholy five (Cinder tortoise, Obsidian lancer, Ashcaller, Ashmender, Kilncaller) aren't Beat Battle heroes any more
     (Dec 2026): they're kept, kits, sprites (unholy.js) and all, as PUSH.ELITES, the elites and enemies for single player.
     Nothing lists or picks them as heroes; NEWC still knows their kits so a single-player mode can run them as enemies */
  PUSH.ELITES={};
  for(var yk in YC){NEWC[yk]=YC[yk];if(YC[yk].unholy){YC[yk].elite=1;PUSH.ELITES[yk]=YC[yk];}else PUSH.CLASSES[yk]=YC[yk];}
  PUSH.ROLE.bnc="tank";PUSH.ROLE.tort="tank";PUSH.ROLE.lanc="tank";PUSH.ROLE.rwar="tank";PUSH.ROLE.bline="dps";PUSH.ROLE.skald="heal";PUSH.ROLE.pulse="heal";PUSH.ROLE.ashc="dps";PUSH.ROLE.amend="heal";PUSH.ROLE.kiln="heal";PUSH.ROLE.lute="heal";PUSH.ROLE.pyro="heal";PUSH.ROLE.light="heal";   /* utility counts as "heal" in ROLE but not in HEALERS, like the DJ and Roadie */
  /* Bassline (Dec 15 2026): RSW = Resonant swing (one swipe; they alternate sides), TUNE = Tune up, FDASH = Frequency dash, RESON = Resonance */
  /* Pulse (Dec 15 2026): GTOSS = Glow toss, LTRAIL = Light trail, GRING = Glow ring, RAVE = Rave */
  /* balance (Brian, Dec 17): the Raver healed the least of the supports from her weapon (54 a second, the Fairy and Conductor 87) and
     dealt the least damage in the game (32). Glow toss heal 24 -> 28, hit 14 -> 18; Glow ring 6 -> 9 a second; Rave 20 -> 24 a second */
  Object.assign(PUSH,{GTOSS:{v:9,heal:28,dmg:18,r:0.45,range:8,cd:420},LTRAIL:{ms:3000,every:140,life:3000,r:0.75,hps:22,cd:9000},GRING:{hps:9,r:7,cd:8000,every:500},RAVE:{ms:6000,r:3.6,hps:24,slow:0.6}});
  /* Road Warrior (Brian, Dec 15): SIGN = the stop sign, up at once for 3 s, a small shield, and it sends what hits it back; RDIVE = Stage dive, a long run with the lance out; DPOKE = the attack mid-dive */
  /* balance (Brian, Dec 17: check the new heroes): the Punk had the least damage of the tanks (53) and a 60-damage super. His own
     thrusts 26 / 26 / 42 (the Obsidian lancer keeps 24 / 24 / 38) -> about 58 a second; Feedback 90 and a 1.2 s stun (was 60, 1 s) */
  Object.assign(PUSH,{RTHR:[{dmg:26,r:2.7,arc:0.42,kb:0.3},{dmg:26,r:2.7,arc:0.42,kb:0.3},{dmg:42,r:3.0,arc:0.55,kb:1.5}],RIMP:{len:7,w:1.0,dmg:90,kb:2.0,stun:1200}});
  Object.assign(PUSH,{SIGN:{ms:3000,cd:8000,sh:60,refl:0.5},RDIVE:{ms:1500,mul:1.35,r:1.05,dmg:28,kb:0.9,cd:8000},DPOKE:{dmg:44,r:3.4,arc:0.5,kb:1.4}});
  /* balance (Brian, Dec 17: "DPS seems low"): he matched Shane's damage but from melee reach, and his spells and super were the weakest of
     the damage heroes. Swing 22 -> 26 (about 87 a second, a melee premium), reach 2.0 -> 2.2; Tune up 70 -> 95; dash 40 -> 55;
     Resonance waves 30 -> 45 (225 over the 5) */
  /* Thunderhorn (Skald): the numbers */
  Object.assign(PUSH,{SKSW:[{dmg:28,r:2.1,arc:1.3,kb:0.3},{dmg:36,r:2.25,arc:1.45,kb:1.4}],SKSW_MS:340,SKB:{dmg:14,v:18,range:7.5,r:0.35,cd:300,riff:3,pierce:3},
    HARM:{cd:12000,ms:5000,r:7,echo:0.3},PSLIDE:{len:4,r:0.85,dmg:20,kb:0.3,cd:7000,crit:2500},STORM:{ms:4000,every:450,r:3.2,dmg:28,stun:350,fin:60,finR:2.6,kb:2.2,fork:2.8,slow:0.5}});
  Object.assign(PUSH,{RSW:{dmg:26,r:2.2,arc:1.25,kb:0.25,ms:300},TUNE:{dmg:95,r:2.4,arc:1.4,kb:1.6,cd:7000},FDASH:{len:4,r:0.85,dmg:55,kb:0.6,cd:7000},RESON:{n:5,every:450,r0:2.0,dr:0.6,dmg:45,kb:0.5,stun:1000}});
  Object.assign(PUSH,{
    SHOVE:[{dmg:25,r:1.8,arc:1.0,kb:0.7},{dmg:25,r:1.8,arc:1.0,kb:0.7},{dmg:32,r:1.9,arc:1.1,kb:2.2}],SHOVE_MS:260,
    GRAB:{reach:1.0,len:4,dmg:44,wall:20,stun:1100,splash:0.95,sdmg:25,cd:7000,miss:1500,wait:3000,hold:2500,slow:0},
    GUARD:{r:7,ms:4000,share:0.5,dash:3,brk:9,cd:10000},
    BRAWL:{ms:2500,every:420,lunge:0.35,r:1.9,arc:0.95,dmg:37,kb:0.35,stun:800,slow:0.55},
    ROPE:{len:4,ms:4000,far:2.5},
    LUTE:{axe:{dmg:25,r:2.0,arc:1.1,kb:0.4},lute:{heal:33,r:3.0,arc:2.0,kb:0.6},cleave:{dmg:28,r:3.2,kb:1.2},chord:{heal:38,r:3.2,self:20},power:{dmg:24,heal:24,r:2.6},ms:300,slack:0.75,fin:2.6},
    TAVERN:{r:3.5,ms:2000,cut:0.7,cd:16000,spin:{ms:3000,every:300,r:2.2,dmg:22,kb:0.5,slow:0.85}},LULL:{r:3.5,arc:0.6,ms:2000,cd:11000},VERSE:{r:8,ms:4000,heal:120},
    SPARK:{dmg:7,r:2.2,arc:0.5,cd:180},CANDLE:{range:7,min:0.8,cd:700,hit:10,dps:10,burn:3000,r:1.1,bounce:0.9,v:9,direct:0.6},PCAN:{ms:10000,every:1800,r:6,dmg:20,max:2,cd:6000,far:4},
    FJET:{ms:20000,len:5,dmg:36,kb:1.8,r:0.55,rearm:1500,max:2,cd:7000,far:5},FIN:{far:7,r:2.4,ms:3000,n:6,dmg:30,sr:1.5,big:45,stun:900},
    LBOLT:{dmg:18,solo:22,v:20,range:11,r:0.4,cd:380,bounce:2,bR:5.5,bMul:0.8},SPOT:{r:6,arc:0.35,dmg:30,ms:2500,cd:8000},STROBE:{r:2.5,ms:5000,slow:0.55,dps:6,cd:10000,far:6},
    BLACK:{ms:5000},BLIND:{see:2.6},SMOKE:{r:2.6,ms:6000},MARK:{mul:1.25,ms:4000},
    TFIST:[{dmg:26,r:1.8,arc:1.0,kb:0.4},{dmg:26,r:1.8,arc:1.0,kb:0.4},{dmg:40,r:2.1,arc:1.4,kb:2.0}],TFIST_MS:300,   /* the Cinder tortoise (the Unholy, Dec 2026) */
    SHELL:{ms:2500,cut:0.25,slow:0.5,cd:9000},
    LTHR:[{dmg:24,r:2.7,arc:0.42,kb:0.3},{dmg:24,r:2.7,arc:0.42,kb:0.3},{dmg:38,r:3.0,arc:0.55,kb:1.5}],LTHR_MS:340,IMPALE:{len:7,w:1.0,dmg:60,kb:2.0,stun:1000},   /* the hooded Unholy (Dec 2026) */
    ASH:{cd:480,full:100,d0:16,d1:62,v:15,v1:21,range:11,r0:0.3,r1:0.5},BLINK:{len:4.5,r:1.5,dmg:30,cd:7000},FWALL:{len:5,w:0.6,ms:4000,dps:40,cd:9000,far:6},METEOR:{far:9,r:2.6,dmg:110,delay:1000,kb:1.6},
    TETHER:{r:4.5,arc:0.55,heal:9,dmg:6,cd:180},CAUT:{far:6,r:1.5,heal:70,ms:3000,dmg:36,cd:8000},OSKIN:{r:6,sh:120,ms:4000,cd:12000,br:1.9,bdmg:25,bkb:1.4},BLOODM:{ms:6000,ls:0.35},
    SPARK2:{r:7,arc:0.6,dmg:13,cd:450},SLAG:{n:2,max:4,ms:8000,v:5.2,dmg:8,every:500,r:0.9,bites:4,splash:1.3,sdmg:20,cd:7000},HOUND:{ms:10000,v:6.2,dmg:16,every:700,r:1.0,leap:4,pin:600,cd:11000},BEHE:{ms:8000,v:3.4,dmg:40,every:900,r:1.9,kb:1.2},FISS:{len:6,w:0.9,dmg:40,slow:0.6,sms:2000,cd:7000},ERUPT:{n:3,every:700,r:3.2,dmg:45,kb:1.6,stun:900}});
  Object.assign(PUSH.ALTW,{bnc:{key:"SHOVE",n:"Long arms",d:"More reach · a little less damage",arr:{mul:0.85,rAdd:0.4}},
    lute:{key:"LUTE",n:"Battle lute",d:"Axe hits harder · lute heals less",m:{axe:{dmg:34,r:2.0,arc:1.1,kb:0.5},lute:{heal:18,r:3.0,arc:2.0,kb:0.6}}},
    pyro:{key:"CANDLE",n:"Sparkler",d:"Short flame cone that keeps hitting (no range)",m:{spark:1,cd:180}},
    light:{key:"LBOLT",n:"Laser",d:"Slower · goes through everyone",m:{dmg:28,cd:700,v:28,range:14,pierce:1}}});
  Object.assign(PUSH.ALTS,{bnc:{n:"Velvet rope",d:"A rope enemies can't cross, 4 s",kind:"rope",len:2.5,cd:9000},
    lute:{n:"Charge in",d:"Dash 4 tiles · axe hit (20)",kind:"dash",len:4,dmg:20,kb:0.8,cd:7000},
    pyro:{n:"Smoke machine",d:"Smoke 6 s: your team inside is hidden",kind:"smoke",cd:12000},
    light:{n:"Follow spot",d:"Mark an enemy 4 s: they take 25% more damage",kind:"mark",r:7,arc:0.3,cd:9000}});
  Object.assign(MVMAP,{bnc:{atk:"jab",sp1:"throw",sp2:"dash",sup:"haymaker",punch:"haymaker"},lute:{atk:"sweepF",sp1:"big",sp2:"cast",sup:"big",lsw1:"sweepF",lsw2:"sweepB",lsw3:"spinSweep"},skald:{ssw1:"axeOver",ssw2:"axeBack",ssw3:"axeChop"},pyro:{atk:"point",sp1:"point",sp2:"throw",sup:"big"},light:{atk:"point",sp1:"point",sp2:"throw",sup:"big"}});
  var _ySpd0=PUSH.speed;PUSH.speed=function(st,id,now){var v=_ySpd0(st,id,now);if(v&&yOn(st,"stormOn",id,now))v*=PUSH.STORM.slow;return v;};   /* the Storm solo: half speed */
  var _sSpd=PUSH.speed;PUSH.speed=function(st,id,now){var v=_sSpd(st,id,now);return v&&st.soloFast?v*1.25:v;};   /* speed shoes: the performer's solo unlock, everyone 25% faster while it lasts */
  var _ySpd=PUSH.speed;PUSH.speed=function(st,id,now){var v=_ySpd(st,id,now);if(v&&yOn(st,"brawl",id,now))v*=PUSH.BRAWL.slow;if(v&&yOn(st,"whirl",id,now))v*=PUSH.TAVERN.spin.slow;if(v&&st.carry&&yCarrying(st,id,now))v*=PUSH.GRAB.slow;if(v&&yOn(st,"sslow",id,now))v*=PUSH.ROCK.slow;if(v&&yOn(st,"shell",id,now))v*=PUSH.SHELL.slow;if(v&&yOn(st,"tslow",id,now))v*=PUSH.FISS.slow;return v;};   /* hit by the Bassist's sub drop: slowed */   /* punching: slow */
  /* ---------------- the launch four (Dec 2026): Bouncer, Bard (axe-lute), Pyro tech, Lighting tech ----------------
     New timed maps: sleep (asleep: stunned until hit), blind (can barely see), lastv (Last verse: can't drop below 1),
     brawl (punching), brace (Tavern brawl: takes less), mark (Follow spot: takes more); pairs [by, until]: taunt (must go
     for by), link (Bodyguard: by takes half). Props: rope (Velvet rope), pcan (Pyro cannon), fjet (flame jet on a wall).
     Zones: strobe (slow), smoke (hides the team inside). st.fin: Finale shells waiting to land */
  var YM=["sleep","blind","lastv","brawl","brace","mark","grabw","whirl","sslow","shell","tslow","erupt","bloodm","pslide","stormOn"],YP=["taunt","link","carry","harm"];
  function yTimed(st,k,id,until){(st[k]=st[k]||{})[id]=until;}
  function yOn(st,k,id,now){var m=st[k];if(!m)return false;var v=m[id];return v&&(v.length?v[1]:v)>now;}
  PUSH.yOn=yOn;
  /* who a taunted fighter has to go for (an id), or null */
  PUSH.taunter=function(st,id,now){var tn=st.taunt&&st.taunt[id];if(!tn||tn[1]<=now||!PUSH.alive(st,tn[0],now)||!st.pos[tn[0]])return null;return tn[0];};
  PUSH.tauntAim=function(st,id,now,o){var by=PUSH.taunter(st,id,now),p=st.pos[id];if(!by||!p||!o)return;var q=st.pos[by];o.a=Math.atan2(q[1]-p[1],q[0]-p[0]);};
  /* the walk a taunt forces: straight at the Bard (null when not taunted) */
  PUSH.forceDir=function(st,id,now,x,y){if(st.rdiveA&&st.rdiveA[id]&&st.rdive&&st.rdive[id]>now){var da=st.rdiveA[id].a;return[Math.cos(da),Math.sin(da)];}var by=PUSH.taunter(st,id,now);if(!by)return null;var q=st.pos[by],dx=q[0]-x,dy=q[1]-y,d=Math.hypot(dx,dy);if(d<1.1)return[0,0];return[dx/d,dy/d];};
  /* moving with the Velvet rope in the way: a rope stops the other team (a wall only while I.mt names who's moving) */
  PUSH.moveAs=function(I,st,id,p,dx,dy){var R=(st.props||[]).filter(function(q){return q.k==="rope";});I.ropes=R.length?R:null;I.mt=st.teams[id];try{return CTF.move(I,p,dx,dy);}finally{I.mt=undefined;}};
  function yseg(px,py,x0,y0,x1,y1){var sx=x1-x0,sy=y1-y0,sl=sx*sx+sy*sy,u=sl?Math.max(0,Math.min(1,((px-x0)*sx+(py-y0)*sy)/sl)):0;return Math.hypot(px-(x0+sx*u),py-(y0+sy*u));}
  PUSH.yseg=yseg;
  function yAs(st,id,x,y,now,fn){var kp=st.pos[id];st.pos[id]=[x,y,now];try{fn();}finally{if(kp)st.pos[id]=kp;else delete st.pos[id];}}   /* hurt someone "from" a spot (knockback away from it) */
  /* lock-on skills: while you aim, the teammate (green) or enemy (red) it will land on is highlighted, the aim picks between them,
     and letting go sends who (o.to). The referee uses that pick if it's still fair (right team, alive, in reach), else picks the same way itself */
  PUSH.TGT={"bnc.sp2":{ally:1,r:function(){return PUSH.GUARD.r;}},
    "cond.sp2":{ally:1,self:1,r:function(){return PUSH.CUE.r;}},"light.alt":{enemy:1,r:function(){return PUSH.ALTS.light.r;},arc:function(){return PUSH.ALTS.light.arc+0.15;}}};
  PUSH.aimTarget=function(st,id,p,ang,key,now,to){var T=PUSH.TGT[key];if(!T||!p)return null;var r=T.r(),G=PUSH.GRAB;
    function sc(q,slack){var dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(d>r+slack)return null;var da=Math.atan2(dy,dx)-ang;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));
      if(T.grab){if(d>0.6&&da>G.arc+0.9+slack)return null;return d+(d>0.6&&da>G.arc?1.2:0);}if(T.arc){if(da>T.arc()+slack)return null;return d;}return da*2+d*0.2;}
    var each=T.ally?xmates:enemies,best=null,bs=1e9;
    if(to!=null&&to!==""&&to!==id&&st.teams[to]!==undefined&&(st.teams[to]===st.teams[id])===!!T.ally&&PUSH.alive(st,to,now)&&st.pos[to]&&(!T.enemy||!PUSH.hidden(st,to,now))&&sc(st.pos[to],T.grab?0.4:0.8)!==null)return to;
    each(st,id,now,function(m,q){if(m===id)return;var v=sc(q,0);if(v!==null&&v<bs){bs=v;best=m;}});if(!best&&T.self)best=id;return best;};
  /* the Bouncer's pick-up: carry[victim]=[bouncer, until] */
  function yCarrying(st,id,now){for(var v in st.carry||{}){var c=st.carry[v];if(c[0]===id&&c[1]>now)return v;}return null;}
  PUSH.carrier=function(st,id,now){var c=st.carry&&st.carry[id];return c&&c[1]>now&&st.pos[c[0]]?c[0]:null;};
  function yThrow(st,I,id,tg,ang,now,ev){var G=PUSH.GRAB,P_=PUSH,p=st.pos[id];delete st.carry[tg];pcd(st,id,"sp1",now+G.cd);if(!p||!P_.alive(st,tg,now))return;st.stun[tg]=0;
    var c=Math.cos(ang),s=Math.sin(ang),q0={x:p[0]+c*0.7,y:p[1]+s*0.7};if(I.solid(q0.x,q0.y))q0={x:p[0],y:p[1]};var q1={x:q0.x,y:q0.y};CTF.move(I,q1,c*G.len,s*G.len);
    var went=Math.hypot(q1.x-q0.x,q1.y-q0.y),wall=went<G.len-0.35,also=[];
    enemies(st,id,now,function(e,q){if(e===tg)return;if(yseg(q[0],q[1],q0.x,q0.y,q1.x,q1.y)<G.splash)also.push(e);});
    st.pos[tg]=[q1.x,q1.y,now];(st.slid=st.slid||{})[tg]=[q1.x,q1.y,now];ev.push({k:"shove",id:tg,x:+q1.x.toFixed(2),y:+q1.y.toFixed(2)});
    ev.push({k:"grab",id:id,to:tg,a:+ang.toFixed(2),x0:+q0.x.toFixed(2),y0:+q0.y.toFixed(2),x:+q1.x.toFixed(2),y:+q1.y.toFixed(2),wall:wall?1:0,n:also.length});ev.push({k:"mv",id:id,s:"sp1"});
    yAs(st,id,q1.x-c,q1.y-s,now,function(){hurt(st,I,id,tg,G.dmg+(wall?G.wall:0)+(also.length?G.sdmg:0),now,ev,wall?0:0.6,wall);});
    if(wall&&P_.alive(st,tg,now)){st.stun[tg]=Math.max(st.stun[tg]||0,now+G.stun);ev.push({k:"stun",id:tg,ms:G.stun});ev.push({k:"pin",id:tg,x:+q1.x.toFixed(2),y:+q1.y.toFixed(2)});}
    also.forEach(function(e){var eq=st.pos[e];yAs(st,id,eq[0]-c,eq[1]-s,now,function(){hurt(st,I,id,e,G.sdmg,now,ev,1.2,false);});});}   /* thrown into someone: they both go down hard */
  function yAct(st,I,id,a,now,o,p,ang,ev){var cls=st.cls[id],t=st.teams[id],cr=!!o.crit,P_=PUSH;
    if(cls==="bnc"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+P_.SHOVE_MS);var n=Math.max(1,Math.min(3,o.n|0||1)),M=P_.W(st,id,"SHOVE")[n-1];
        ev.push({k:"swing",id:id,n:n,a:+ang.toFixed(2),crit:cr?1:0});if(n===3)ev.push({k:"mv",id:id,s:"punch"});xmelee(st,I,id,p,ang,M,M.dmg*(cr?P_.CRIT:1),now,ev,cr);}
      else if(a==="sp1"){var G=P_.GRAB,cy=yCarrying(st,id,now);
        /* pick up and throw (Brian, Dec 5): the first tap gets ready to grab (a few seconds); the first enemy you walk into is picked up and held over your head; tap again (or let go of the aim) to throw them where you aim */
        if(cy){yThrow(st,I,id,cy,ang,now,ev);return ev;}
        if(P_.cdLeft(st,id,"sp1",now)>0||yOn(st,"grabw",id,now))return ev;yTimed(st,"grabw",id,now+G.wait);(st.grabA=st.grabA||{})[id]=ang;ev.push({k:"grabw",id:id,ms:G.wait});}
      else if(a==="sp2"){var GU=P_.GUARD;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;var cm=PUSH.aimTarget(st,id,p,ang,"bnc.sp2",now,o.to);
        if(!cm){pcd(st,id,"sp2",now+800);ev.push({k:"guard",id:id,miss:1});return ev;}
        pcd(st,id,"sp2",now+GU.cd);(st.link=st.link||{})[cm]=[id,now+GU.ms];var mq=st.pos[cm],ld=Math.hypot(mq[0]-p[0],mq[1]-p[1]);
        if(ld>1.3)xdash(st,I,id,p,Math.atan2(mq[1]-p[1],mq[0]-p[0]),Math.min(GU.dash,ld-1.1),0,0,now,ev);ev.push({k:"guard",id:id,to:cm,ms:GU.ms});}
      else if(a==="sha"){var bw=st.brawlA;if(bw&&bw[id])bw[id].a=ang;(st.grabA=st.grabA||{})[id]=ang;}
      else if(a==="sup"){if(!xsup(st,id))return ev;var B=P_.BRAWL;yTimed(st,"brawl",id,now+B.ms);(st.brawlA=st.brawlA||{})[id]={a:ang,next:now,n:0};ev.push({k:"brawl",id:id,ms:B.ms});}}
    else if(cls==="lute"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0||yOn(st,"whirl",id,now))return ev;pcd(st,id,"atk",now+P_.LUTE.ms*P_.LUTE.slack);var LU=P_.W(st,id,"LUTE"),n=Math.max(1,Math.min(3,o.n|0||1)),side=o.heal?1:0,hs=(st.lsides=st.lsides||{});   /* the swing cooldown has some slack so swings that arrive bunched up over the network aren't dropped */
        if(n===1||!hs[id])hs[id]=[];var sd=hs[id];sd[n-1]=side;   /* each swing's colour sits at its own place in the combo, so one that's lost can't shift the others */
        if(n<3){
          if(side){var hm=null,hd=1e9;xmates(st,id,now,function(m,q){var d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(m!==id&&d<hd&&inArc(p,q,ang,LU.lute.r,LU.lute.arc)){hd=d;hm=m;}});if(hm)heal(st,id,hm,LU.lute.heal*(cr?P_.CRIT:1),now,ev);   /* green heals the nearest teammate in a wide cone; the Bard only heals himself on the third hit */
            enemies(st,id,now,function(e,q){if(inArc(p,q,ang,LU.lute.r,LU.lute.arc))hurt(st,I,id,e,0,now,ev,LU.lute.kb,false);});}
          else xmelee(st,I,id,p,ang,LU.axe,LU.axe.dmg*(cr?P_.CRIT:1),now,ev,cr);
          ev.push({k:"lute",id:id,n:n,h:side,a:+ang.toFixed(2),crit:cr?1:0});ev.push({k:"mv",id:id,s:"lsw"+n});}
        else{var all=[0,1,2].map(function(k){return sd[k]===undefined?side:sd[k];}),ax=all.filter(function(v){return !v;}).length,kind=ax===3?"cleave":ax===0?"chord":"power";hs[id]=[];var fq0=[p[0]+Math.cos(ang)*P_.LUTE.fin,p[1]+Math.sin(ang)*P_.LUTE.fin];for(var fk=P_.LUTE.fin;fk>0&&I.solid&&I.solid(fq0[0],fq0[1]);fk-=0.4)fq0=[p[0]+Math.cos(ang)*Math.max(0,fk-0.4),p[1]+Math.sin(ang)*Math.max(0,fk-0.4)];var p0=p;p=fq0;   /* the song is centred halfway along the swing, out in front of the Bard (back on him if that's inside a wall) */   /* a missing swing counts as the same colour as the finisher */
          if(kind==="cleave"){var CV=LU.cleave;enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=CV.r)hurt(st,I,id,e,CV.dmg*(cr?P_.CRIT:1),now,ev,CV.kb,cr);});}   /* three reds: the damage song, every enemy in the same ring as the Chord */
          else if(kind==="chord"){var CH=LU.chord,chm=[];xmates(st,id,now,function(m,q){if(m!==id&&Math.hypot(q[0]-p[0],q[1]-p[1])<=CH.r)chm.push(m);});var chv=Math.min(CH.heal,CH.heal*2/Math.max(1,chm.length));   /* a shared pool (2 x the heal): one or two teammates get it all, a crowd shares it, so swinging through the whole team isn't a group heal on top of the Singer's */
            chm.forEach(function(m){heal(st,id,m,chv*(cr?P_.CRIT:1),now,ev);});heal(st,id,id,CH.self*(cr?P_.CRIT:1),now,ev);}
          else{var PW=LU.power,pwm=[];xmates(st,id,now,function(m,q){if(m!==id&&Math.hypot(q[0]-p[0],q[1]-p[1])<=PW.r)pwm.push(m);});var pwv=Math.min(PW.heal,PW.heal*2/Math.max(1,pwm.length));pwm.forEach(function(m){heal(st,id,m,pwv,now,ev);});heal(st,id,id,PW.heal*0.5,now,ev);   /* the same shared pool as the Chord */enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=PW.r)hurt(st,I,id,e,PW.dmg*(cr?P_.CRIT:1),now,ev,0.8,cr);});}
          ev.push({k:"mv",id:id,s:"lsw3"});ev.push({k:"lute",id:id,n:3,h:side,fin:kind,a:+ang.toFixed(2),crit:cr?1:0,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});p=p0;}}
      else if(a==="sp1"){var TV=P_.TAVERN;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+TV.cd);var got=[];
        enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=TV.r){(st.taunt=st.taunt||{})[e]=[id,now+TV.ms];got.push(e);}});yTimed(st,"brace",id,now+TV.ms);yTimed(st,"whirl",id,now+TV.spin.ms);(st.whirlA=st.whirlA||{})[id]={next:now,n:0};   /* and he spins: a whirlwind of axe and lute for 3 s, hitting everyone round him (the taunted come straight into it) */
        ev.push({k:"taunt",id:id,ids:got,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:TV.r});}
      else if(a==="sp2"){var LL=P_.LULL;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+LL.cd);var zz=[];
        enemies(st,id,now,function(e,q){if(!inArc(p,q,ang,LL.r,LL.arc))return;st.stun[e]=Math.max(st.stun[e]||0,now+LL.ms);yTimed(st,"sleep",e,now+LL.ms);zz.push(e);ev.push({k:"stun",id:e,ms:LL.ms,sl:1});});
        ev.push({k:"lull",id:id,ids:zz,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:LL.r,arc:LL.arc});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var VS=P_.VERSE,ids=[];xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=VS.r){yTimed(st,"lastv",m,now+VS.ms);ids.push(m);}},true);
        (st.verse=st.verse||{})[id]={at:now+VS.ms,ids:ids};ev.push({k:"verse",id:id,ids:ids,ms:VS.ms,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}}
    else if(cls==="pyro"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var CA=P_.W(st,id,"CANDLE");
        if(CA.spark){var SP=P_.SPARK;pcd(st,id,"atk",now+SP.cd);xmelee(st,I,id,p,ang,SP,SP.dmg*(cr?P_.CRIT:1),now,ev,cr);ev.push({k:"sprk",id:id,a:+ang.toFixed(2),r:SP.r,arc:SP.arc,crit:cr?1:0});}   /* the Sparkler (alt weapon) */
        else{pcd(st,id,"atk",now+CA.cd);st.fbn=(st.fbn||0)+1;var cc=Math.cos(ang),cs=Math.sin(ang),fd=o.n>=10?Math.max(CA.min,Math.min(CA.range,(o.n-10)/10)):CA.range*0.75,l1={x:p[0],y:p[1]};CTF.move(I,l1,cc*fd,cs*fd);var l2={x:l1.x,y:l1.y};CTF.move(I,l2,cc*CA.bounce,cs*CA.bounce);
          var fl=Math.max(250,Math.hypot(l1.x-p[0],l1.y-p[1])/CA.v*1000);(st.fbz=st.fbz||[]).push({i:++st.rid,by:id,team:t,col:st.fbn%4,crit:cr?1:0,x0:p[0],y0:p[1],x1:l1.x,y1:l1.y,x2:l2.x,y2:l2.y,t0:now,t1:now+fl,t2:now+fl+260,t3:now+fl+260+CA.burn,hitDone:0,next:0});ev.push({k:"candle",id:id,a:+ang.toFixed(2)});}}   /* the Roman candle (Brian, Dec 5): lobbed in an arc, bounces once, then burns on the ground for 3 s before it fizzles */
      else if(a==="sp1"){var PC=P_.PCAN;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+PC.cd);st.props=st.props||[];var mc=st.props.filter(function(q){return q.k==="pcan"&&q.by===id;});
        if(mc.length>=PC.max){var old=mc[0];st.props=st.props.filter(function(q){return q!==old;});}var cp=xspot(I,p,ang,o.n>0?Math.min(PC.far,o.n/10):1.4);
        st.props.push({i:++st.rid,k:"pcan",x:cp[0],y:cp[1],team:t,by:id,until:now+PC.ms,last:now-PC.every*0.5});ev.push({k:"pcan",id:id,x:+cp[0].toFixed(2),y:+cp[1].toFixed(2)});}
      else if(a==="sp2"){var FJ=P_.FJET;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;
        /* the flame jet goes on the wall you aim at (the first wall that way, in reach) and points back across the lane; no wall in reach: it stands on the floor there, pointing back at you */
        var c2=Math.cos(ang),s2=Math.sin(ang),far=o.n>0?Math.min(FJ.far,o.n/10+1.2):FJ.far,ax=null;for(var u=0.4;u<=far+0.01;u+=0.1){if(I.solid(p[0]+c2*u,p[1]+s2*u)){ax=[p[0]+c2*(u-0.2),p[1]+s2*(u-0.2)];break;}}
        var onWall=!!ax;if(!ax){ax=xspot(I,p,ang,far);}var ex=ax[0],ey=ax[1],L=0;for(var v=0.2;v<=FJ.len;v+=0.1){if(I.solid(ax[0]-c2*v,ax[1]-s2*v))break;L=v;ex=ax[0]-c2*v;ey=ax[1]-s2*v;}
        if(L<1){pcd(st,id,"sp2",now+600);return ev;}pcd(st,id,"sp2",now+FJ.cd);st.props=st.props||[];var mj=st.props.filter(function(q){return q.k==="fjet"&&q.by===id;});if(mj.length>=FJ.max){var oj=mj[0];st.props=st.props.filter(function(q){return q!==oj;});}
        st.props.push({i:++st.rid,k:"fjet",x:ax[0],y:ax[1],x2:ex,y2:ey,team:t,by:id,until:now+FJ.ms,boost:0,bar:onWall?1:0});ev.push({k:"fjset",id:id,x:+ax[0].toFixed(2),y:+ax[1].toFixed(2),wall:onWall?1:0});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var FN=P_.FIN,fc=xspot(I,p,ang,o.n>0?Math.min(FN.far,o.n/10):FN.far),sh=[];
        for(var k=0;k<FN.n;k++){var big=k===FN.n-1,ra=Math.random()*Math.PI*2,rd=big?0:Math.sqrt(Math.random())*FN.r*0.8;sh.push({x:fc[0]+Math.cos(ra)*rd,y:fc[1]+Math.sin(ra)*rd,at:now+600+(FN.ms-600)*(k+1)/FN.n,big:big});}
        (st.fin=st.fin||[]).push({by:id,team:t,sh:sh});ev.push({k:"finale",id:id,x:+fc[0].toFixed(2),y:+fc[1].toFixed(2),r:FN.r,ms:FN.ms});}}
    else if(cls==="light"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var LB=P_.W(st,id,"LBOLT");pcd(st,id,"atk",now+LB.cd);xproj(st,id,"lbolt",p,ang,LB.v,{dmg:LB.dmg*(cr?P_.CRIT:1),crit:cr?1:0,t0:now,lim:LB.range,rad:LB.r,pierce:LB.pierce?1:0,bmax:LB.pierce?0:(LB.bounce|0),bn:0});ev.push({k:"zap",id:id,a:+ang.toFixed(2)});}
      else if(a==="sp1"){var SO=P_.SPOT;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+SO.cd);var bl=[];
        enemies(st,id,now,function(e,q){if(!inArc(p,q,ang,SO.r,SO.arc))return;hurt(st,I,id,e,SO.dmg,now,ev,0,false);if(P_.alive(st,e,now)){yTimed(st,"blind",e,Math.max((st.blind||{})[e]||0,now+SO.ms));bl.push(e);}});
        ev.push({k:"spot",id:id,ids:bl,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:SO.r,arc:SO.arc});}
      else if(a==="sp2"){var SB=P_.STROBE;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+SB.cd);var zp=xspot(I,p,ang,o.n>0?Math.min(SB.far,o.n/10):3);
        (st.zones=st.zones||[]).push({i:++st.rid,k:"strobe",x:zp[0],y:zp[1],r:SB.r,team:t,by:id,until:now+SB.ms,slow:SB.slow,dps:SB.dps,last:now});ev.push({k:"zone",id:id,x:+zp[0].toFixed(2),y:+zp[1].toFixed(2),z:"strobe"});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var BK=P_.BLACK,bo=[];for(var e2 in st.teams){if(st.teams[e2]===t||!P_.alive(st,e2,now))continue;yTimed(st,"blind",e2,now+BK.ms);bo.push(e2);}ev.push({k:"blackout",id:id,ids:bo,ms:BK.ms,t:t});}}
    else if(cls==="tort"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0||yOn(st,"shell",id,now))return ev;pcd(st,id,"atk",now+P_.TFIST_MS);var tn=Math.max(1,Math.min(3,o.n|0||1)),TF=P_.TFIST[tn-1];
        ev.push({k:"swing",id:id,n:tn,a:+ang.toFixed(2),crit:cr?1:0});xmelee(st,I,id,p,ang,TF,TF.dmg*(cr?P_.CRIT:1),now,ev,cr);}
      else if(a==="sp1"){if(yOn(st,"shell",id,now)){st.shell[id]=now;pcd(st,id,"sp1",now+P_.SHELL.cd*0.6);ev.push({k:"shell",id:id,on:0});return ev;}   /* tap again: out early, a shorter wait */
        if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.SHELL.cd);yTimed(st,"shell",id,now+P_.SHELL.ms);ev.push({k:"shell",id:id,on:1,ms:P_.SHELL.ms});}
      else if(a==="sp2"){var FS=P_.FISS;if(P_.cdLeft(st,id,"sp2",now)>0||yOn(st,"shell",id,now))return ev;pcd(st,id,"sp2",now+FS.cd);var fq=xspot(I,p,ang,FS.len),fh=[];
        enemies(st,id,now,function(e,q){if(yseg(q[0],q[1],p[0],p[1],fq[0],fq[1])<FS.w)fh.push(e);});
        fh.forEach(function(e){hurt(st,I,id,e,FS.dmg,now,ev,0.5,false);if(P_.alive(st,e,now))yTimed(st,"tslow",e,now+FS.sms);});
        ev.push({k:"fiss",id:id,x0:+p[0].toFixed(2),y0:+p[1].toFixed(2),x1:+fq[0].toFixed(2),y1:+fq[1].toFixed(2),n:fh.length});ev.push({k:"mv",id:id,s:"sp2"});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var ER=P_.ERUPT;if(st.shell)delete st.shell[id];yTimed(st,"erupt",id,now+ER.every*ER.n);(st.eruptA=st.eruptA||{})[id]={next:now+250,n:0};ev.push({k:"erupt0",id:id,ms:ER.every*ER.n});}}
    else if(cls==="pulse"){
      if(a==="atk"){var GT=P_.GTOSS;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+GT.cd);xproj(st,id,"gtoss",p,ang,GT.v,{dmg:GT.dmg*(cr?P_.CRIT:1),hl:GT.heal*(cr?P_.CRIT:1),crit:cr?1:0,t0:now,lim:GT.range,rad:GT.r,bn:0,bmax:1,col:(st.rid%2)});ev.push({k:"mv",id:id,s:"atk"});}
      else if(a==="sp1"){var LT2=P_.LTRAIL;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+LT2.cd);(st.fast=st.fast||{})[id]=Math.max(st.fast[id]||0,now+LT2.ms);(st.ltrail=st.ltrail||{})[id]={until:now+LT2.ms,next:now};ev.push({k:"tempo",id:id,ids:[id],ms:LT2.ms,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}
      else if(a==="sp2"){var GR=P_.GRING;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;var aim3=xspot(I,p,ang,o.n>0?Math.min(GR.r,o.n/10):3),gm=null,gd=1e9;   /* aim length (n) counts: a teammate further off than 3 tiles used to get skipped and the ring went on her (Brian, Dec 18) */
        xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])>GR.r)return;var dd=Math.hypot(q[0]-aim3[0],q[1]-aim3[1]);if(dd<gd){gd=dd;gm=m;}});if(!gm||gd>2.5)gm=id;   /* the teammate nearest where you aim, in reach; nobody there: yourself */
        pcd(st,id,"sp2",now+GR.cd);(st.gring=st.gring||{})[id]={to:gm,next:now+GR.every};ev.push({k:"gring",id:id,to:gm});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var RV=P_.RAVE;(st.zones=st.zones||[]).push({i:++st.rid,k:"rave",x:p[0],y:p[1],r:RV.r,team:t,by:id,until:now+RV.ms,slow:RV.slow,dps:0,last:now,hl:now});ev.push({k:"zone",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),z:"rave"});ev.push({k:"mv",id:id,s:"sup"});}}
    else if(cls==="skald"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;
        if(o.heal){var SB=P_.SKB,rf=(st.riffP=st.riffP||{}),pr=(rf[id]|0)>0;pcd(st,id,"atk",now+SB.cd);if(pr)rf[id]--;   /* alt fire: a lead-line bolt; on the beat it chains on to a 2nd enemy; with the Riff meter full it goes through everyone */
          xproj(st,id,"lbolt",p,ang,SB.v,{dmg:SB.dmg*(cr?P_.CRIT:1),crit:cr?1:0,t0:now,lim:SB.range,rad:SB.r,pierce:pr?1:0,bmax:pr?0:(cr?1:0),bn:0});ev.push({k:"zap",id:id,a:+ang.toFixed(2),sk:1,pr:pr?1:0});}
        else{var heavy=(o.n|0)>=3,SW=P_.SKSW[heavy?1:0],ps=yOn(st,"pslide",id,now);if(ps){cr=true;delete st.pslide[id];}pcd(st,id,"atk",now+P_.SKSW_MS*0.9);   /* fire: the axe-guitar, a swipe then a heavy one */
          var nh=xmelee(st,I,id,p,ang,SW,SW.dmg*(cr?P_.CRIT:1),now,ev,cr);ev.push({k:"swing",id:id,n:heavy?3:(o.n|0)===2?2:1,a:+ang.toFixed(2),crit:cr?1:0});ev.push({k:"mv",id:id,s:"ssw"+(heavy?3:(o.n|0)===2?2:1)});
          if(nh>0){var rm=(st.riff=st.riff||{});rm[id]=(rm[id]|0)+1;if(rm[id]>=P_.SKB.riff){rm[id]=0;(st.riffP=st.riffP||{})[id]=P_.SKB.pierce;ev.push({k:"riff",id:id});}}}}
      else if(a==="sp1"){var HM=P_.HARM;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;var ad=o.n>0?Math.min(HM.r,o.n/10):3,aq=[p[0]+Math.cos(ang)*ad,p[1]+Math.sin(ang)*ad],hb=null,hd=1e9;
        xmates(st,id,now,function(m,q){if(m===id||Math.hypot(q[0]-p[0],q[1]-p[1])>HM.r)return;var d=Math.hypot(q[0]-aq[0],q[1]-aq[1]);if(d<hd){hd=d;hb=m;}});if(!hb)return ev;   /* Harmony: the teammate nearest where you aim */
        pcd(st,id,"sp1",now+HM.cd);(st.harm=st.harm||{})[id]=[hb,now+HM.ms];ev.push({k:"harm",id:id,to:hb,ms:HM.ms});ev.push({k:"mv",id:id,s:"sp1"});}
      else if(a==="sp2"){var PS=P_.PSLIDE;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+PS.cd);var dl3=o.n>0?Math.min(PS.len,o.n/10):PS.len,p0s=[p[0],p[1]];xdash(st,I,id,p,ang,dl3,PS.r,PS.dmg,now,ev,PS.kb);   /* Pick slide */
        var p1s=st.pos[id]||p0s;enemies(st,id,now,function(e,q){if(yseg(q[0],q[1],p0s[0],p0s[1],p1s[0],p1s[1])<PS.r+0.2&&P_.alive(st,e,now))yTimed(st,"tslow",e,now+1200);});yTimed(st,"pslide",id,now+PS.crit);}
      else if(a==="sup"){if(!xsup(st,id))return ev;var SM=P_.STORM;(st.storm=st.storm||{})[id]={next:now+250,n:0,until:now+SM.ms};yTimed(st,"stormOn",id,now+SM.ms);ev.push({k:"storm",id:id,ms:SM.ms});ev.push({k:"mv",id:id,s:"sup"});}}
    else if(cls==="bline"){
      if(a==="atk"){var RS=P_.RSW;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+RS.ms*0.9);var bs=(st.bsw=st.bsw||{}),side=bs[id]=bs[id]?0:1;   /* the two swipes take turns: over the shoulder and down, then back up and down the other side */
        xmelee(st,I,id,p,ang,RS,RS.dmg*(cr?P_.CRIT:1),now,ev,cr);ev.push({k:"swing",id:id,n:side+1,a:+ang.toFixed(2),crit:cr?1:0});ev.push({k:"bring",id:id,x:+(p[0]+Math.cos(ang)*1.2).toFixed(2),y:+(p[1]+Math.sin(ang)*1.2).toFixed(2),r:0.9,s:side});}
      else if(a==="sp1"){var TU=P_.TUNE;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+TU.cd);xmelee(st,I,id,p,ang,TU,TU.dmg*(cr?P_.CRIT:1),now,ev,cr);
        ev.push({k:"swing",id:id,n:3,a:+ang.toFixed(2),crit:cr?1:0});ev.push({k:"bring",id:id,x:+(p[0]+Math.cos(ang)*1.4).toFixed(2),y:+(p[1]+Math.sin(ang)*1.4).toFixed(2),r:1.8,big:1});ev.push({k:"mv",id:id,s:"sp1"});}
      else if(a==="sp2"){var FD=P_.FDASH;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+FD.cd);var dl2=o.n>0?Math.min(FD.len,o.n/10):FD.len;xdash(st,I,id,p,ang,dl2,FD.r,FD.dmg,now,ev,FD.kb);}
      else if(a==="sup"){if(!xsup(st,id))return ev;var RN=P_.RESON;(st.reson=st.reson||{})[id]={next:now+200,n:0,x:p[0],y:p[1]};yTimed(st,"resonOn",id,now+200+RN.every*RN.n);ev.push({k:"bring",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:0.8,big:1});ev.push({k:"mv",id:id,s:"sup"});}}
    else if(cls==="rwar"&&(a==="sp1"||a==="sp2"||a==="atk"&&yOn(st,"rdive",id,now))){
      if(a==="sp1"){var SG=P_.SIGN,DS3=P_.DSH,sg=(st.dsh=st.dsh||{})[id]||(st.dsh[id]={hp:DS3.hp,up:0,a:ang,brk:0,last:0});if(P_.cdLeft(st,id,"sp1",now)>0||sg.brk>now)return ev;pcd(st,id,"sp1",now+SG.cd);
        sg.up=1;sg.a=ang;sg.until=now+SG.ms;sg.hp=Math.max(sg.hp,DS3.hp*0.6);var cs3=(st.shield=st.shield||{})[id];st.shield[id]=[Math.max(SG.sh,cs3&&cs3[1]>now?cs3[0]:0),now+SG.ms];
        ev.push({k:"dsup",id:id,a:+ang.toFixed(2)});ev.push({k:"shield",id:id,ids:[id],x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:0.8});}   /* the stop sign: up at once for 3 s, no holding; a small shield too */
      else if(a==="sp2"){var RD=P_.RDIVE;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+RD.cd);yTimed(st,"rdive",id,now+RD.ms);(st.rdiveA=st.rdiveA||{})[id]={a:ang,hit:{}};ev.push({k:"rdive",id:id,a:+ang.toFixed(2),ms:RD.ms});}   /* Stage dive: a long run, lance out */
      else{var DP=P_.DPOKE;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+P_.LTHR_MS);var dva=(st.rdiveA&&st.rdiveA[id])?st.rdiveA[id].a:ang;   /* mid-dive: a big thrust, bonus damage */
        ev.push({k:"swing",id:id,n:3,a:+dva.toFixed(2),crit:cr?1:0,poke:1});xmelee(st,I,id,p,dva,DP,DP.dmg*(cr?P_.CRIT:1),now,ev,cr);}}
    else if(cls==="lanc"||cls==="rwar"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var dsl=st.dsh&&st.dsh[id];if(dsl&&dsl.up)return ev;pcd(st,id,"atk",now+P_.LTHR_MS);var ln=Math.max(1,Math.min(3,o.n|0||1)),LT=(cls==="rwar"?P_.RTHR:P_.LTHR)[ln-1];
        ev.push({k:"swing",id:id,n:ln,a:+ang.toFixed(2),crit:cr?1:0});xmelee(st,I,id,p,ang,LT,LT.dmg*(cr?P_.CRIT:1),now,ev,cr);}
      else if(a==="sup"){if(!xsup(st,id))return ev;var IM=cls==="rwar"?P_.RIMP:P_.IMPALE,iq=xspot(I,p,ang,IM.len),ih=[];enemies(st,id,now,function(e,q){if(yseg(q[0],q[1],p[0],p[1],iq[0],iq[1])<IM.w)ih.push([e,Math.hypot(q[0]-p[0],q[1]-p[1])]);});
        ih.sort(function(x,y){return x[1]-y[1];});ih.forEach(function(h,k){hurt(st,I,id,h[0],IM.dmg,now,ev,IM.kb,false);if(k===0&&P_.alive(st,h[0],now)){st.stun[h[0]]=Math.max(st.stun[h[0]]||0,now+IM.stun);ev.push({k:"stun",id:h[0],ms:IM.stun});}});
        ev.push({k:"impale",id:id,x0:+p[0].toFixed(2),y0:+p[1].toFixed(2),x1:+iq[0].toFixed(2),y1:+iq[1].toFixed(2)});ev.push({k:"mv",id:id,s:"sup"});}}
    else if(cls==="ashc"){
      if(a==="atk"){var AS=P_.ASH;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+AS.cd);var ach=Math.max(0,Math.min(1,(o.n|0)/AS.full)),afull=ach>=0.99,acr=afull&&cr;
        xproj(st,id,"ebolt",p,ang,afull?AS.v1:AS.v,{dmg:(AS.d0+(AS.d1-AS.d0)*ach)*(acr?P_.CRIT:1),crit:acr?1:0,pierce:afull?1:0,rad:afull?AS.r1:AS.r0,lim:AS.range,t0:now});ev.push({k:"zap",id:id,a:+ang.toFixed(2),full:afull?1:0});}
      else if(a==="sp1"){var BK=P_.BLINK;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+BK.cd);var bq=xspot(I,p,ang,o.n>0?Math.min(BK.len,o.n/10):BK.len),bhit={};
        [[p[0],p[1]],bq].forEach(function(c){enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-c[0],q[1]-c[1])<=BK.r){var kp=st.pos[id];st.pos[id]=[c[0],c[1],now];hurt(st,I,id,e,BK.dmg,now,ev,0.6,false);st.pos[id]=kp;}});ev.push({k:"eburst",id:id,x:+c[0].toFixed(2),y:+c[1].toFixed(2),r:BK.r});});
        var bfrom=[p[0],p[1]];st.pos[id]=[bq[0],bq[1],now];(st.slid=st.slid||{})[id]=[bq[0],bq[1],now];ev.push({k:"dash",id:id,blink:1,x0:+bfrom[0].toFixed(2),y0:+bfrom[1].toFixed(2),x1:+bq[0].toFixed(2),y1:+bq[1].toFixed(2),r:0.5});}
      else if(a==="sp2"){var FW=P_.FWALL;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+FW.cd);var fc=xspot(I,p,ang,o.n>0?Math.min(FW.far,o.n/10):3),pa=ang+Math.PI/2,hl=FW.len/2;
        st.props=st.props||[];st.props.push({i:++st.rid,k:"fwall",x:fc[0]-Math.cos(pa)*hl,y:fc[1]-Math.sin(pa)*hl,x2:fc[0]+Math.cos(pa)*hl,y2:fc[1]+Math.sin(pa)*hl,team:t,by:id,until:now+FW.ms,last:now});ev.push({k:"fwall",id:id});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var MT=P_.METEOR,mq=xspot(I,p,ang,o.n>0?Math.min(MT.far,o.n/10):5);(st.meteors=st.meteors||[]).push({by:id,team:t,x:mq[0],y:mq[1],at:now+MT.delay});ev.push({k:"meteor0",id:id,x:+mq[0].toFixed(2),y:+mq[1].toFixed(2),r:MT.r,ms:MT.delay});}}
    else if(cls==="amend"){
      if(a==="atk"){var TT=P_.TETHER;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+TT.cd);var best=null,bs=1e9;
        for(var to in st.pos){if(to===id||st.teams[to]===undefined||!P_.alive(st,to,now))continue;var tq=st.pos[to];if(now-tq[2]>P_.FRESH_MS)continue;var td=Math.hypot(tq[0]-p[0],tq[1]-p[1]);if(td>TT.r)continue;var tda=Math.atan2(tq[1]-p[1],tq[0]-p[0])-ang;tda=Math.abs(Math.atan2(Math.sin(tda),Math.cos(tda)));if(tda>TT.arc)continue;var sc2=tda*3+td*0.2;if(sc2<bs){bs=sc2;best=to;}}
        if(best){var mate=st.teams[best]===t;if(mate)heal(st,id,best,TT.heal*(cr?1.5:1),now,ev);else hurt(st,I,id,best,TT.dmg*(cr?P_.CRIT:1),now,ev,0,cr);ev.push({k:"teth",id:id,to:best,h:mate?1:0});}else ev.push({k:"teth",id:id,a:+ang.toFixed(2),h:0});}
      else if(a==="sp1"){var CU=P_.CAUT;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+CU.cd);var cq=xspot(I,p,ang,o.n>0?Math.min(CU.far,o.n/10):3);st.hots=st.hots||[];
        for(var cu in st.pos){if(st.teams[cu]===undefined||!P_.alive(st,cu,now))continue;var uq=st.pos[cu];if(now-uq[2]>P_.FRESH_MS||Math.hypot(uq[0]-cq[0],uq[1]-cq[1])>CU.r)continue;var cm=st.teams[cu]===t;
          if(cm){["tslow","sslow"].forEach(function(k){if(st[k])delete st[k][cu];});if(st.slow)delete st.slow[cu];}st.hots.push({to:cu,by:id,h:cm?1:0,per:(cm?CU.heal:CU.dmg)/12,n:12,next:now+250});}
        ev.push({k:"caut",id:id,x:+cq[0].toFixed(2),y:+cq[1].toFixed(2),r:CU.r});}
      else if(a==="sp2"){var OS=P_.OSKIN;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;var aim2=xspot(I,p,ang,3),om=null,od=1e9;xmates(st,id,now,function(m,q){var dd=Math.hypot(q[0]-aim2[0],q[1]-aim2[1]);if(Math.hypot(q[0]-p[0],q[1]-p[1])<=OS.r&&dd<od){od=dd;om=m;}},true);if(!om)om=id;
        pcd(st,id,"sp2",now+OS.cd);(st.shield=st.shield||{})[om]=[OS.sh,now+OS.ms];(st.oskin=st.oskin||{})[om]={by:id,until:now+OS.ms};var oq=st.pos[om]||p;ev.push({k:"shield",id:id,ids:[om],x:+oq[0].toFixed(2),y:+oq[1].toFixed(2),r:0.8});ev.push({k:"oskin",id:id,to:om});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var bm=[];xmates(st,id,now,function(m){yTimed(st,"bloodm",m,now+P_.BLOODM.ms);bm.push(m);},true);ev.push({k:"bloodm",id:id,ids:bm,ms:P_.BLOODM.ms});}}
    else if(cls==="kiln"){
      if(a==="atk"){var SK=P_.SPARK2;if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+SK.cd);var kb2=null,ks=1e9;enemies(st,id,now,function(e,q){var dd=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dd>SK.r)return;var da=Math.atan2(q[1]-p[1],q[0]-p[0])-ang;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(da>SK.arc)return;var sc3=da*3+dd*0.15;if(sc3<ks){ks=sc3;kb2=e;}});
        if(kb2){hurt(st,I,id,kb2,SK.dmg*(cr?P_.CRIT:1),now,ev,0,cr);(st.kmark=st.kmark||{})[id]=[kb2,now+4000];ev.push({k:"kspark",id:id,to:kb2});}else ev.push({k:"kspark",id:id,a:+ang.toFixed(2)});}
      else if(a==="sp1"){var SL=P_.SLAG;if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+SL.cd);st.mobs=st.mobs||[];var mine=st.mobs.filter(function(m){return m.by===id&&m.k==="slag";});while(mine.length+SL.n>SL.max){var old=mine.shift();st.mobs.splice(st.mobs.indexOf(old),1);}
        for(var si=0;si<SL.n;si++){var sq=xspot(I,p,ang+(si?0.6:-0.6),1.0);st.mobs.push({i:++st.rid,k:"slag",by:id,team:t,x:sq[0],y:sq[1],a:ang,until:now+SL.ms,next:now+400,bites:0});}ev.push({k:"summon",id:id,m:"slag"});}
      else if(a==="sp2"){var HD=P_.HOUND;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+HD.cd);st.mobs=(st.mobs||[]).filter(function(m){return !(m.by===id&&m.k==="hound");});var hq=xspot(I,p,ang,1.2);st.mobs.push({i:++st.rid,k:"hound",by:id,team:t,x:hq[0],y:hq[1],a:ang,until:now+HD.ms,next:now+300,leapt:0});ev.push({k:"summon",id:id,m:"hound"});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var bq2=xspot(I,p,ang,1.6);(st.mobs=st.mobs||[]).push({i:++st.rid,k:"behe",by:id,team:t,x:bq2[0],y:bq2[1],a:ang,until:now+P_.BEHE.ms,next:now+900});ev.push({k:"summon",id:id,m:"behe",x:+bq2[0].toFixed(2),y:+bq2[1].toFixed(2)});}}
    return ev;}
  /* the clock for the launch four */
  function ytick(st,I,now,dt,ev){var P_=PUSH;
    for(var gw in st.grabw||{}){if(st.grabw[gw]<=now){continue;}if(st.cls[gw]!=="bnc"||!P_.alive(st,gw,now)||P_.held(st,gw,now)||yCarrying(st,gw,now)){delete st.grabw[gw];continue;}var gp=st.pos[gw];if(!gp)continue;var gt=null,gd=P_.GRAB.reach;
      enemies(st,gw,now,function(e,q){if(P_.carrier(st,e,now))return;var d=Math.hypot(q[0]-gp[0],q[1]-gp[1]);if(d<gd){gd=d;gt=e;}});   /* walked into someone: up they go */
      if(gt){delete st.grabw[gw];(st.carry=st.carry||{})[gt]=[gw,now+P_.GRAB.hold];st.stun[gt]=Math.max(st.stun[gt]||0,now+250);ev.push({k:"pickup",id:gw,to:gt});}}
    for(var cv in st.carry||{}){var cc=st.carry[cv],cb=cc[0],cbp=st.pos[cb];if(!P_.alive(st,cv,now)||!P_.alive(st,cb,now)||!cbp||(st.stun[cb]||0)>now){delete st.carry[cv];ev.push({k:"drop",id:cb,to:cv});pcd(st,cb,"sp1",now+P_.GRAB.cd*0.5);continue;}
      if(cc[1]<=now){yThrow(st,I,cb,cv,(st.grabA||{})[cb]||0,now,ev);continue;}   /* held too long: thrown the way he's facing */
      st.pos[cv]=[cbp[0],cbp[1],now];st.stun[cv]=Math.max(st.stun[cv]||0,now+250);}
    for(var bi in st.brawlA||{}){var bw=st.brawlA[bi];if(!yOn(st,"brawl",bi,now)||!P_.alive(st,bi,now)||st.cls[bi]!=="bnc"){delete st.brawlA[bi];continue;}
      var B=P_.BRAWL;while(bw.next<=now){bw.next+=B.every;var bp=st.pos[bi];if(!bp)continue;if(bw.n>0&&B.lunge){var lg={x:bp[0],y:bp[1]};CTF.move(I,lg,Math.cos(bw.a)*B.lunge,Math.sin(bw.a)*B.lunge);bp=st.pos[bi]=[lg.x,lg.y,now];ev.push({k:"shove",id:bi,x:+lg.x.toFixed(2),y:+lg.y.toFixed(2),self:1});}   /* every haymaker lunges in a step */var first=bw.n===0;bw.n++;var hit=[];enemies(st,bi,now,function(e,q){if(inArc(bp,q,bw.a,B.r,B.arc))hit.push(e);});
        ev.push({k:"punch",id:bi,a:+bw.a.toFixed(2),n:bw.n,x:+bp[0].toFixed(2),y:+bp[1].toFixed(2)});turretsArc(st,bi,bp,bw.a,B.r,B.arc,B.dmg,now,ev);
        hit.forEach(function(e){var stn=!(st.brawlHit&&st.brawlHit[bi+"|"+e]);hurt(st,I,bi,e,B.dmg,now,ev,B.kb,first);if(stn&&P_.alive(st,e,now)){(st.brawlHit=st.brawlHit||{})[bi+"|"+e]=now+B.ms;st.stun[e]=Math.max(st.stun[e]||0,now+B.stun);ev.push({k:"stun",id:e,ms:B.stun});}});}}   /* the first punch to land on each enemy stuns them */
    if(st.meteors){st.meteors=st.meteors.filter(function(m){if(now<m.at)return true;var MT=P_.METEOR;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===m.team||!P_.alive(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-m.x,q[1]-m.y)>MT.r)continue;var kp=st.pos[m.by];st.pos[m.by]=[m.x,m.y,now];hurt(st,I,m.by,e,MT.dmg,now,ev,MT.kb,false);if(kp)st.pos[m.by]=kp;else delete st.pos[m.by];}ev.push({k:"meteor",id:m.by,x:+m.x.toFixed(2),y:+m.y.toFixed(2),r:MT.r});return false;});if(!st.meteors.length)delete st.meteors;}   /* the Ashcaller's meteor lands */
    (st.props||[]).forEach(function(q){if(q.k!=="fwall"||q.until<=now||now-q.last<250)return;var span=(now-q.last)/1000;q.last=now;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===q.team||!P_.alive(st,e,now))continue;var eq=st.pos[e];if(now-eq[2]>P_.FRESH_MS||yseg(eq[0],eq[1],q.x,q.y,q.x2,q.y2)>P_.FWALL.w)continue;var kp=st.pos[q.by];st.pos[q.by]=[eq[0],eq[1],now];hurt(st,I,q.by,e,P_.FWALL.dps*span,now,ev,0,false);if(kp)st.pos[q.by]=kp;else delete st.pos[q.by];}});   /* the flame wall burns */
    if(st.hots){st.hots=st.hots.filter(function(h){if(now<h.next)return true;h.next+=250;h.n--;if(!P_.alive(st,h.to,now))return false;if(h.h)heal(st,h.by,h.to,h.per,now,ev);else hurt(st,I,h.by,h.to,h.per,now,ev,0,false);return h.n>0;});if(!st.hots.length)delete st.hots;}   /* Cauterize: heal / burn over time */
    for(var ok in st.oskin||{}){var os=st.oskin[ok],osh=st.shield&&st.shield[ok];if(!osh||osh[0]<=0||osh[1]<=now||now>=os.until||!P_.alive(st,ok,now)){var oq=st.pos[ok];delete st.oskin[ok];if(osh)delete st.shield[ok];if(oq&&P_.alive(st,ok,now)){var OS=P_.OSKIN;   /* the obsidian shell bursts: enemies close by get knocked back */
        for(var oe in st.pos){if(st.teams[oe]===undefined||st.teams[oe]===st.teams[ok]||!P_.alive(st,oe,now))continue;var oeq=st.pos[oe];if(now-oeq[2]>P_.FRESH_MS||Math.hypot(oeq[0]-oq[0],oeq[1]-oq[1])>OS.br)continue;var kp2=st.pos[os.by];st.pos[os.by]=[oq[0],oq[1],now];hurt(st,I,os.by,oe,OS.bdmg,now,ev,OS.bkb,false);if(kp2)st.pos[os.by]=kp2;else delete st.pos[os.by];}
        ev.push({k:"oburst",id:ok,x:+oq[0].toFixed(2),y:+oq[1].toFixed(2),r:OS.br});}}}
    if(st.mobs){st.mobs=st.mobs.filter(function(m){var own=m.by,M=m.k==="slag"?P_.SLAG:m.k==="hound"?P_.HOUND:P_.BEHE;   /* the Kilncaller's companions: go after her marked target, else the nearest enemy, else stay by her */
      var pop=function(){if(m.k!=="slag")return;var SL=P_.SLAG;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===m.team||!P_.alive(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-m.x,q[1]-m.y)>SL.splash)continue;var kp=st.pos[own];st.pos[own]=[m.x,m.y,now];hurt(st,I,own,e,SL.sdmg,now,ev,0.4,false);if(kp)st.pos[own]=kp;else delete st.pos[own];}ev.push({k:"mpop",i:m.i,x:+m.x.toFixed(2),y:+m.y.toFixed(2)});};
      if(now>=m.until||!P_.alive(st,own,now)&&m.k!=="behe"){pop();return false;}
      var tg=null,mk=st.kmark&&st.kmark[own];if(mk&&mk[1]>now&&P_.alive(st,mk[0],now)&&st.pos[mk[0]]&&Math.hypot(st.pos[mk[0]][0]-m.x,st.pos[mk[0]][1]-m.y)<10)tg=mk[0];
      if(!tg){var bd=9;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===m.team||!P_.alive(st,e,now)||P_.hidden(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS)continue;var dd=Math.hypot(q[0]-m.x,q[1]-m.y);if(dd<bd){bd=dd;tg=e;}}}
      var goal=tg?st.pos[tg]:st.pos[own];if(!goal)return true;var gx=goal[0]-m.x,gy=goal[1]-m.y,gd=Math.hypot(gx,gy)||1;
      if(tg&&m.k==="hound"&&!m.leapt&&gd<=P_.HOUND.leap&&gd>1.2){m.leapt=1;var lq={x:m.x,y:m.y};CTF.move(I,lq,gx/gd*(gd-0.6),gy/gd*(gd-0.6));m.x=lq.x;m.y=lq.y;st.stun[tg]=Math.max(st.stun[tg]||0,now+P_.HOUND.pin);ev.push({k:"stun",id:tg,ms:P_.HOUND.pin});ev.push({k:"leap",i:m.i,id:tg});var kp3=st.pos[own];st.pos[own]=[m.x,m.y,now];hurt(st,I,own,tg,P_.HOUND.dmg,now,ev,0,false);if(kp3)st.pos[own]=kp3;else delete st.pos[own];m.next=now+M.every;return true;}
      var stop=tg?M.r*0.8:1.6;if(gd>stop){var mv={x:m.x,y:m.y},sp=M.v*dt;CTF.move(I,mv,gx/gd*Math.min(sp,gd-stop),gy/gd*Math.min(sp,gd-stop));m.x=mv.x;m.y=mv.y;}m.a=Math.atan2(gy,gx);
      if(tg&&gd<=M.r+0.2&&now>=m.next){m.next=now+M.every;var kp4=st.pos[own];st.pos[own]=[m.x,m.y,now];
        if(m.k==="behe"){for(var be in st.pos){if(st.teams[be]===undefined||st.teams[be]===m.team||!P_.alive(st,be,now))continue;var bq=st.pos[be];if(now-bq[2]>P_.FRESH_MS||Math.hypot(bq[0]-m.x,bq[1]-m.y)>M.r)continue;hurt(st,I,own,be,M.dmg,now,ev,M.kb,false);}ev.push({k:"bslam",i:m.i,x:+m.x.toFixed(2),y:+m.y.toFixed(2),r:M.r});}
        else{hurt(st,I,own,tg,M.dmg,now,ev,0,false);ev.push({k:"bite",i:m.i});if(m.k==="slag"&&++m.bites>=M.bites){if(kp4)st.pos[own]=kp4;else delete st.pos[own];pop();return false;}}
        if(kp4)st.pos[own]=kp4;else delete st.pos[own];}
      return true;});if(!st.mobs.length)delete st.mobs;}
    for(var li in st.ltrail||{}){var lt=st.ltrail[li],LT3=P_.LTRAIL;if(now>=lt.until||!P_.alive(st,li,now)){delete st.ltrail[li];continue;}   /* Pulse's light trail: a glowing spot dropped where she skates */
      if(now>=lt.next){lt.next=now+LT3.every;var lq=st.pos[li];if(lq)(st.zones=st.zones||[]).push({i:++st.rid,k:"ltrail",x:lq[0],y:lq[1],r:LT3.r,team:st.teams[li],by:li,until:now+LT3.life,slow:1,dps:0,last:now});}}
    if(st.zones&&!st._pzt)st._pzt=now;if(st.zones&&now-st._pzt>=250){var pspan=(now-st._pzt)/1000;st._pzt=now;var trailHit={};   /* the trail and the Rave: teammates inside heal and speed up (the trail heals once per tick, however many spots you stand on) */
      st.zones.forEach(function(z){if((z.k!=="ltrail"&&z.k!=="rave")||now>=z.until)return;var hps=z.k==="rave"?P_.RAVE.hps:P_.LTRAIL.hps;
        for(var m in st.pos){if(st.teams[m]!==z.team||!P_.alive(st,m,now))continue;var q=st.pos[m];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-z.x,q[1]-z.y)>z.r)continue;(st.fast=st.fast||{})[m]=Math.max(st.fast[m]||0,now+1000);
          if(z.k==="ltrail"){if(trailHit[m])continue;trailHit[m]=1;}heal(st,z.by,m,hps*pspan,now,ev);}});}
    for(var gi in st.gring||{}){var gr=st.gring[gi],GR2=P_.GRING,gt=gr.to,gp=st.pos[gi],gq=st.pos[gt];   /* Pulse's glow ring: heals while she stays within reach; too far apart (or either is down) and it breaks */
      if(!gp||!gq||!P_.alive(st,gi,now)||!P_.alive(st,gt,now)||st.cls[gi]!=="pulse"||Math.hypot(gq[0]-gp[0],gq[1]-gp[1])>GR2.r){delete st.gring[gi];ev.push({k:"gring",id:gi,to:null,brk:1});continue;}
      while(gr.next<=now){gr.next+=GR2.every;heal(st,gi,gt,GR2.hps*GR2.every/1000,now,ev);}}
    for(var sgi in st.dsh||{}){var sgd=st.dsh[sgi];if(st.cls[sgi]==="rwar"&&sgd.up&&sgd.until&&now>=sgd.until){sgd.up=0;sgd.until=0;sgd.last=now;ev.push({k:"dsdown",id:sgi});}}   /* Road Warrior's sign goes down by itself after 3 s */
    for(var dvi in st.rdiveA||{}){var dv=st.rdiveA[dvi],RD2=P_.RDIVE;if(!yOn(st,"rdive",dvi,now)||!P_.alive(st,dvi,now)){delete st.rdiveA[dvi];continue;}var dp=st.pos[dvi];if(!dp)continue;   /* Stage dive: everyone he runs into takes a hit (once each) */
      enemies(st,dvi,now,function(e,q){if(dv.hit[e]||Math.hypot(q[0]-dp[0],q[1]-dp[1])>RD2.r)return;dv.hit[e]=1;hurt(st,I,dvi,e,RD2.dmg,now,ev,RD2.kb,false);});}
    for(var si2 in st.storm||{}){var sq=st.storm[si2],SMx=P_.STORM;if(!P_.alive(st,si2,now)||st.cls[si2]!=="skald"){delete st.storm[si2];if(st.stormOn)delete st.stormOn[si2];continue;}if(now<sq.next)continue;   /* Storm solo: a lightning strike on the nearest enemy each beat, every 4th forks, then the finale */
      var sp=st.pos[si2];if(!sp)continue;sq.next+=SMx.every;sq.n++;
      if(now>=sq.until){enemies(st,si2,now,function(e,q){if(Math.hypot(q[0]-sp[0],q[1]-sp[1])<=SMx.finR)hurt(st,I,si2,e,SMx.fin,now,ev,SMx.kb,false);});ev.push({k:"thunder",by:si2,x:+sp[0].toFixed(2),y:+sp[1].toFixed(2),big:1,r:SMx.finR});delete st.storm[si2];continue;}
      var tg=null,tq=null,tdd=1e9,lh=(sq.last=sq.last||{});enemies(st,si2,now,function(e,q){var d=Math.hypot(q[0]-sp[0],q[1]-sp[1]);if(d>SMx.r||PUSH.hidden(st,e,now))return;var sc2=(lh[e]||0)*10+d;if(sc2<tdd){tdd=sc2;tg=e;tq=q;}});if(tg)lh[tg]=sq.n;   /* the strikes go round everyone in the storm: whoever was struck longest ago (then the nearest) */
      if(!tg){ev.push({k:"thunder",by:si2,x:+(sp[0]+Math.cos(sq.n*2.4)*SMx.r*0.6).toFixed(2),y:+(sp[1]+Math.sin(sq.n*2.4)*SMx.r*0.6).toFixed(2),miss:1});continue;}
      var strike=function(e,q){hurt(st,I,si2,e,SMx.dmg,now,ev,0,false);if(P_.alive(st,e,now)){st.stun[e]=Math.max(st.stun[e]||0,now+SMx.stun);}ev.push({k:"thunder",by:si2,x:+q[0].toFixed(2),y:+q[1].toFixed(2)});};
      strike(tg,tq);if(sq.n%4===0){var f2=null,fq2=null,fd=1e9;enemies(st,si2,now,function(e,q){if(e===tg)return;var d=Math.hypot(q[0]-tq[0],q[1]-tq[1]);if(d<=SMx.fork&&d<fd){fd=d;f2=e;fq2=q;}});if(f2)strike(f2,fq2);}}
    for(var ri2 in st.reson||{}){var rq=st.reson[ri2],RN=P_.RESON;if(rq.n>=RN.n||!P_.alive(st,ri2,now)||st.cls[ri2]!=="bline"){delete st.reson[ri2];continue;}   /* Bassline's Resonance: 5 shockwaves from where the fork was planted, each wider; the last stuns */
      while(rq.next<=now&&rq.n<RN.n){rq.next+=RN.every;rq.n++;var last=rq.n===RN.n,rr=RN.r0+RN.dr*(rq.n-1),kp=st.pos[ri2];st.pos[ri2]=[rq.x,rq.y,now];
        enemies(st,ri2,now,function(e,q){if(Math.hypot(q[0]-rq.x,q[1]-rq.y)>rr)return;hurt(st,I,ri2,e,RN.dmg,now,ev,RN.kb,false);if(last&&P_.alive(st,e,now)){st.stun[e]=Math.max(st.stun[e]||0,now+RN.stun);ev.push({k:"stun",id:e,ms:RN.stun});}});
        if(kp)st.pos[ri2]=kp;ev.push({k:"bring",id:ri2,x:+rq.x.toFixed(2),y:+rq.y.toFixed(2),r:rr,big:last?2:1});}}
    for(var ei in st.eruptA||{}){var eq=st.eruptA[ei];if(eq.n>=P_.ERUPT.n||!P_.alive(st,ei,now)||st.cls[ei]!=="tort"){delete st.eruptA[ei];continue;}   /* the Cinder tortoise's eruption: a blast round him every 0.7 s, the first one stuns */
      var ER=P_.ERUPT;while(eq.next<=now&&eq.n<ER.n){eq.next+=ER.every;var ep=st.pos[ei];if(!ep)continue;var first=eq.n===0;eq.n++;
        enemies(st,ei,now,function(e,q){if(Math.hypot(q[0]-ep[0],q[1]-ep[1])>ER.r)return;hurt(st,I,ei,e,ER.dmg,now,ev,ER.kb,first);if(first&&P_.alive(st,e,now)){st.stun[e]=Math.max(st.stun[e]||0,now+ER.stun);ev.push({k:"stun",id:e,ms:ER.stun});}});
        ev.push({k:"erupt",id:ei,n:eq.n,x:+ep[0].toFixed(2),y:+ep[1].toFixed(2),r:ER.r});}}
    for(var wi in st.whirlA||{}){var ww=st.whirlA[wi];if(!yOn(st,"whirl",wi,now)||!P_.alive(st,wi,now)||st.cls[wi]!=="lute"){delete st.whirlA[wi];continue;}   /* the Bard's whirlwind: a hit on everyone in reach every 0.3 s */
      var WS=P_.TAVERN.spin;while(ww.next<=now){ww.next+=WS.every;var wp=st.pos[wi];if(!wp)continue;ww.n++;
        enemies(st,wi,now,function(e,q){if(Math.hypot(q[0]-wp[0],q[1]-wp[1])<=WS.r)hurt(st,I,wi,e,WS.dmg,now,ev,WS.kb,false);});ev.push({k:"whirl",id:wi,n:ww.n,x:+wp[0].toFixed(2),y:+wp[1].toFixed(2)});}}
    if(st.brawlHit)for(var bh in st.brawlHit)if(st.brawlHit[bh]<=now)delete st.brawlHit[bh];
    for(var li in st.link||{}){var lk=st.link[li];if(lk[1]<=now||!P_.alive(st,lk[0],now)||!P_.alive(st,li,now)){delete st.link[li];ev.push({k:"unlink",id:li});continue;}var a1=st.pos[li],a2=st.pos[lk[0]];if(a1&&a2&&Math.hypot(a1[0]-a2[0],a1[1]-a2[1])>P_.GUARD.brk){delete st.link[li];ev.push({k:"unlink",id:li});}}
    for(var ti in st.taunt||{})if(st.taunt[ti][1]<=now)delete st.taunt[ti];
    YM.forEach(function(k){var m=st[k];if(!m)return;for(var q in m)if(m[q]<=now)delete m[q];});
    for(var vi in st.verse||{}){var vs=st.verse[vi];if(vs.at>now)continue;delete st.verse[vi];var vh=[];vs.ids.forEach(function(m){if(P_.alive(st,m,now)){heal(st,vi,m,P_.VERSE.heal,now,ev);vh.push(m);}});var vq=st.pos[vi];ev.push({k:"verse2",id:vi,ids:vh,x:vq?+vq[0].toFixed(2):0,y:vq?+vq[1].toFixed(2):0});}   /* the last verse ends in a big heal */
    if(st.fin){st.fin=st.fin.filter(function(f){var FN=P_.FIN;f.sh=f.sh.filter(function(s){if(s.at>now)return true;var r=s.big?FN.r:FN.sr;ev.push({k:"shell",id:f.by,x:+s.x.toFixed(2),y:+s.y.toFixed(2),r:r,big:s.big?1:0});
        for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===f.team||!P_.alive(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-s.x,q[1]-s.y)>r)continue;
          (function(e2){yAs(st,f.by,s.x,s.y,now,function(){hurt(st,I,f.by,e2,s.big?FN.big:FN.dmg,now,ev,s.big?1.2:0.5,!!s.big);});if(s.big&&P_.alive(st,e2,now)){st.stun[e2]=Math.max(st.stun[e2]||0,now+FN.stun);ev.push({k:"stun",id:e2,ms:FN.stun});}})(e);}
        return false;});return f.sh.length>0;});if(!st.fin.length)delete st.fin;}
    if(st.fbz){var CA=P_.CANDLE;st.fbz=st.fbz.filter(function(f){if(now>=f.t3)return false;
        var hitAt=function(x,y,r,d,kb){for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===f.team||!P_.alive(st,e,now)||P_.up(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-x,q[1]-y)>r)continue;(function(e2){yAs(st,f.by,x,y,now,function(){hurt(st,I,f.by,e2,d,now,ev,kb,!!f.crit);});})(e);}};
        if(!f.hitDone&&now<f.t1&&!f.direct){var fu=(now-f.t0)/Math.max(1,f.t1-f.t0);if(fu>0.15){var bx=f.x0+(f.x1-f.x0)*fu,by2=f.y0+(f.y1-f.y0)*fu;   /* a dead-on hit (Brian, Dec 10): the ball stops on the player it hits and burns there, no bounce */
          for(var de in st.pos){if(st.teams[de]===undefined||st.teams[de]===f.team||!P_.alive(st,de,now)||P_.up(st,de,now))continue;var dq=st.pos[de];if(now-dq[2]>P_.FRESH_MS||Math.hypot(dq[0]-bx,dq[1]-by2)>CA.direct)continue;
            f.direct=1;f.x1=f.x2=dq[0];f.y1=f.y2=dq[1];f.t1=now;f.t2=now+120;f.t3=f.t2+CA.burn;break;}}}
        if(!f.hitDone&&now>=f.t1){f.hitDone=1;hitAt(f.x1,f.y1,CA.r*0.9,CA.hit*(f.crit?P_.CRIT:1),0.4);ev.push({k:"fbland",i:f.i,x:+f.x1.toFixed(2),y:+f.y1.toFixed(2)});}
        if(now>=f.t2&&now>=f.next){f.next=now+250;hitAt(f.x2,f.y2,CA.r,CA.dps/4,0);}   /* burning on the ground: a little every quarter second (floaters are above it) */
        return true;});if(!st.fbz.length)delete st.fbz;}
    /* smoke: the Pyro tech's team inside is hidden (like a vanish; attacking shows you) */
    (st.zones||[]).forEach(function(z){if(z.k!=="smoke"||z.until<=now)return;for(var m in st.pos){if(st.teams[m]!==z.team||!P_.alive(st,m,now))continue;var q=st.pos[m];if(Math.hypot(q[0]-z.x,q[1]-z.y)>z.r)continue;var was=P_.hidden(st,m,now);(st.hide=st.hide||{})[m]=Math.max(st.hide[m]||0,now+260);if(!was)ev.push({k:"smokein",id:m});}});
    (st.props||[]).forEach(function(q){if(q.until<=now)return;
      if(q.k==="pcan"&&now-q.last>=P_.PCAN.every){var PC=P_.PCAN,tg=null,bd=PC.r;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===q.team||!P_.alive(st,e,now)||P_.hidden(st,e,now))continue;var eq=st.pos[e];if(now-eq[2]>P_.FRESH_MS)continue;var d=Math.hypot(eq[0]-q.x,eq[1]-q.y);if(d<bd){bd=d;tg=eq;}}
        if(tg){q.last=now;var a=Math.atan2(tg[1]-q.y,tg[0]-q.x);st.rocks.push({i:++st.rid,k:"bolt",x:q.x+Math.cos(a)*0.5,y:q.y+Math.sin(a)*0.5,vx:Math.cos(a)*PUSH.BOLT.v,vy:Math.sin(a)*PUSH.BOLT.v,by:q.by,team:q.team,go:0,dmg:PC.dmg,crit:0,pierce:0,hit:{},t0:now,fire:1});ev.push({k:"tshot",i:q.i,a:+a.toFixed(2),fire:1});}}
      if(q.k==="fjet"&&(q.boost||0)<=now){var FJ=P_.FJET,hit=[];for(var e3 in st.pos){if(st.teams[e3]===undefined||st.teams[e3]===q.team||!P_.alive(st,e3,now))continue;var w=st.pos[e3];if(now-w[2]>P_.FRESH_MS)continue;if(yseg(w[0],w[1],q.x,q.y,q.x2,q.y2)<FJ.r)hit.push(e3);}
        if(hit.length){q.boost=now+FJ.rearm;ev.push({k:"jet",i:q.i,x:+q.x.toFixed(2),y:+q.y.toFixed(2),x2:+q.x2.toFixed(2),y2:+q.y2.toFixed(2)});hit.forEach(function(e4){yAs(st,q.by,q.x,q.y,now,function(){hurt(st,I,q.by,e4,FJ.dmg,now,ev,FJ.kb,false);});});}}});   /* a jet fires across its lane, then needs a moment to re-arm */
  }
  /* the hurt hooks: Tavern brawl and Follow spot change what lands, Bodyguard passes half on, Last verse keeps you at 1, damage wakes the asleep */
  function yPre(st,I,by,id,dmg,now,ev){if(dmg<=0)return dmg;if(by&&st.harm&&st.teams[by]!==st.teams[id]){for(var hk in st.harm){var hv2=st.harm[hk];if(hv2&&hv2[0]===by&&hv2[1]>now&&hk!==by){dmg*=1+PUSH.HARM.echo;ev.push({k:"echo",id:id,by:hk});break;}}}   /* Harmony: the tethered teammate's hits get an echo note */if(by&&by!==id&&yOn(st,"bloodm",by,now)&&st.teams[by]!==st.teams[id])heal(st,by,by,dmg*PUSH.BLOODM.ls,now,ev);   /* Blood of the mountain: your hits heal you */
    if(yOn(st,"brace",id,now))dmg*=PUSH.TAVERN.cut;if(yOn(st,"shell",id,now))dmg*=PUSH.SHELL.cut;if(yOn(st,"mark",id,now))dmg*=PUSH.MARK.mul;
    var lk=st.link&&st.link[id];if(lk&&lk[1]>now&&lk[0]!==id&&PUSH.alive(st,lk[0],now)&&!(st.link[lk[0]])){var part=dmg*PUSH.GUARD.share;dmg-=part;var gq=st.pos[lk[0]];hurt(st,I,by,lk[0],part,now,ev,0,false);if(gq)ev.push({k:"guardhit",id:lk[0],to:id});}
    return dmg;}
  function yPost(st,id,dmg,now,ev){if(dmg>0&&yOn(st,"sleep",id,now)){delete st.sleep[id];st.stun[id]=0;delete st.stun[id];ev.push({k:"wake",id:id});}
    if(st.hp[id]<=0&&yOn(st,"lastv",id,now)){st.hp[id]=1;ev.push({k:"verse1",id:id});}}
  function xmates(st,id,now,fn,withMe){var t=st.teams[id];for(var o in st.pos){if((o===id&&!withMe)||st.teams[o]!==t||!PUSH.alive(st,o,now))continue;var q=st.pos[o];if(now-q[2]>PUSH.FRESH_MS)continue;fn(o,q);}}
  function xproj(st,id,k,p,ang,v,extra){var c=Math.cos(ang),s=Math.sin(ang),r={i:++st.rid,k:k,x:p[0]+c*0.6,y:p[1]+s*0.6,vx:c*v,vy:s*v,by:id,team:st.teams[id],go:0,hit:{},t0:0};for(var e in extra)r[e]=extra[e];st.rocks.push(r);return r;}
  function xdash(st,I,id,p,ang,len,r,dmg,now,ev,kb){var q={x:p[0],y:p[1]};CTF.move(I,q,Math.cos(ang)*len,Math.sin(ang)*len);var hit={};
    if(dmg)enemies(st,id,now,function(e,eq){for(var u=0;u<=1;u+=0.1){if(Math.hypot(p[0]+(q.x-p[0])*u-eq[0],p[1]+(q.y-p[1])*u-eq[1])<r){hit[e]=1;break;}}});
    var from=[p[0],p[1]];st.pos[id]=[q.x,q.y,now];(st.slid=st.slid||{})[id]=[q.x,q.y,now];
    for(var e in hit){var keep=st.pos[id];st.pos[id]=[from[0],from[1],now];hurt(st,I,id,e,dmg,now,ev,kb||0.8,false);st.pos[id]=keep;}
    ev.push({k:"dash",id:id,x0:+from[0].toFixed(2),y0:+from[1].toFixed(2),x1:+q.x.toFixed(2),y1:+q.y.toFixed(2),r:dmg?r:0});q.hit=hit;return q;}
  function xwarp(st,id,x,y,now,ev){st.pos[id]=[x,y,now];(st.slid=st.slid||{})[id]=[x,y,now];ev.push({k:"warp",id:id,x:+x.toFixed(2),y:+y.toFixed(2)});}
  /* the Conductor's baton target: whoever's closest to the crosshair (PC: the point under the cursor; stick: the aim line).
     Healing comes first: a hurt teammate near the crosshair is picked even if an enemy is a little closer */
  function batonPick(st,id,p,ang,d,healOnly,now){var B=PUSH.BATON,c=Math.cos(ang),s=Math.sin(ang),ax=d!=null?p[0]+c*Math.min(d,B.r):0,ay=d!=null?p[1]+s*Math.min(d,B.r):0,am=null,as=1e9,em=null,es=1e9;
    function score(q){var dx=q[0]-p[0],dy=q[1]-p[1],dd=Math.hypot(dx,dy);if(dd>B.r+0.3)return -1;var t=dx*c+dy*s,pp=Math.abs(-dx*s+dy*c);if(t<-0.4)return -1;
      if(d!=null){var k=Math.hypot(q[0]-ax,q[1]-ay);return k<B.snap?k:-1;}return pp<B.lane+t*0.06?pp+t*0.04:-1;}
    xmates(st,id,now,function(m,q){if(!healOnly&&st.hp[m]>=PUSH.maxHp(st,m))return;var k=score(q);if(k>=0&&k<as){as=k;am=m;}});
    if(!healOnly)enemies(st,id,now,function(e,q){if(PUSH.hidden(st,e,now))return;var k=score(q);if(k>=0&&k<es){es=k;em=e;}});
    /* healing comes first (Brian, Dec 5): a hurt teammate where you aim always gets the heal; a full-health one doesn't count, so the baton hits the enemy instead.
       Nobody hurt along the aim and no enemy there either: any hurt teammate in reach within a wide cone gets it */
    if(am)return{id:am,heal:true};if(em)return{id:em,heal:false};
    var wm=null,ws=1e9;xmates(st,id,now,function(m,q){if(st.hp[m]>=PUSH.maxHp(st,m))return;var dx=q[0]-p[0],dy=q[1]-p[1],dd=Math.hypot(dx,dy);if(dd>B.r+0.3)return;var da=Math.atan2(dy,dx)-ang;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(da>1.05)return;var k=da*2+dd*0.1-(1-st.hp[m]/PUSH.maxHp(st,m));if(k<ws){ws=k;wm=m;}});
    return wm?{id:wm,heal:true}:null;}
  PUSH.batonPick=batonPick;
  function xmelee(st,I,id,p,ang,M,dmg,now,ev,crit){var n=0;enemies(st,id,now,function(e,q){if(inArc(p,q,ang,M.r,M.arc)){hurt(st,I,id,e,dmg,now,ev,M.kb||0,crit);n++;}});turretsArc(st,id,p,ang,M.r,M.arc,dmg,now,ev);return n;}
  function xspot(I,p,ang,far){var q={x:p[0],y:p[1]};CTF.move(I,q,Math.cos(ang)*far,Math.sin(ang)*far);return[q.x,q.y];}
  /* FEEDBACK: damage over time from the Pit boss; it heals her (Crowd energy) */
  function xfeed(st,by,id,now){if(!PUSH.alive(st,id,now))return;(st.fb=st.fb||{})[id]={by:by,until:now+PUSH.FEED.ms,last:now};}
  function xbuff(st,key,id,until){(st[key]=st[key]||{})[id]=until;}
  function xsup(st,id){if((st.sup[id]||0)<1)return false;st.sup[id]=0;return true;}
  function xunhide(st,id,ev){if(st.hide&&st.hide[id]){delete st.hide[id];ev.push({k:"show",id:id});}}
  /* charge-based skills (the Roadie's speakers): {n, next}: n ready, the next one arrives at next */
  PUSH.charges=function(st,id,now){var C=st.chg||(st.chg={}),c=C[id];if(!c)c=C[id]={n:1,next:now+PUSH.TURRET.cd};while(c.next&&now>=c.next&&c.n<PUSH.TURRET.max){c.n++;c.next=c.n<PUSH.TURRET.max?c.next+PUSH.TURRET.cd:0;}if(c.n>=PUSH.TURRET.max)c.next=0;return c;};
  PUSH.hidden=function(st,id,now){return !!(st.hide&&(st.hide[id]||0)>now);};
  function xAct(st,I,id,a,now,o,p,ang,ev){var cls=st.cls[id],t=st.teams[id],cr=!!o.crit,P_=PUSH;
    if(YC[cls]&&!(cls==="lanc"&&(a==="sh1"||a==="sha"||a==="sh0"||a==="sp2"))&&!(cls==="rwar"&&(a==="sh1"||a==="sha"||a==="sh0"))){if(a==="atk"||a==="sup"||a==="sp1"||a==="sp2")xunhide(st,id,ev);return yAct(st,I,id,a,now,o,p,ang,ev);}   /* the Obsidian lancer borrows the Drum tech's shield and charge */
    if(a!=="sp2"||cls!=="blade")if(a==="atk"||a==="sup"||a==="sp1")xunhide(st,id,ev);   /* attacking shows you again */
    if(cls==="drum"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;
        var dh=st.dhand||(st.dhand={});
        if(!(st.load&&st.load[id]&&st.load[id].w)){   /* drumsticks (the base weapon): boomerang throws, the hands taking turns; a hand throws once its stick is back (one nearly home is caught as it's thrown again) */
          var out=[null,null];for(var si=0;si<st.rocks.length;si++){var sr=st.rocks[si];if(sr.k==="stick"&&sr.by===id&&sr.hand!==undefined)out[sr.hand]=sr;}
          var free=function(h){var o2=out[h];if(!o2)return true;if(o2.back&&Math.hypot(o2.x-p[0],o2.y-p[1])<P_.STICK.catchR){st.rocks.splice(st.rocks.indexOf(o2),1);out[h]=null;return true;}return false;};
          var th=dh[id]?1:0;if(!free(th)){th=1-th;if(!free(th))return ev;}dh[id]=1-th;
          var SK=P_.STICK;pcd(st,id,"atk",now+SK.cd);xproj(st,id,"stick",p,ang,SK.v,{dmg:SK.dmg*(cr?P_.CRIT:1),crit:cr?1:0,t0:now,back:0,hand:th,rad:SK.r});ev.push({k:"throw",id:id,a:+ang.toFixed(2),h:th});return ev;}
        /* the level 7 Big mallets: a mid-range swing, the hands taking turns (0 right, 1 left) */
        var hd=dh[id]?1:0;dh[id]=1-hd;var ML=P_.W(st,id,"MALLET");pcd(st,id,"atk",now+ML.cd);
        ev.push({k:"swing",id:id,n:1,h:hd,a:+ang.toFixed(2),crit:cr?1:0});xmelee(st,I,id,p,ang,ML,ML.dmg*(cr?P_.CRIT:1),now,ev,cr);}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.FILL.cd);var q=xdash(st,I,id,p,ang,P_.FILL.len,0.8,0,now,ev);
        ev.push({k:"crash",id:id,x:+q.x.toFixed(2),y:+q.y.toFixed(2),r:P_.FILL.r});var lp=[q.x,q.y];enemies(st,id,now,function(e,eq){if(Math.hypot(eq[0]-lp[0],eq[1]-lp[1])<=P_.FILL.r){hurt(st,I,id,e,P_.FILL.dmg,now,ev,0,false);if(P_.alive(st,e,now)){st.stun[e]=now+P_.FILL.stun;ev.push({k:"stun",id:e,ms:P_.FILL.stun});}}});}
      else if(a==="sha"){if(st.roll&&st.roll[id])st.roll[id].a=ang;}   /* steering the drum roll while it's going */
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+P_.ROLL.cd);(st.roll=st.roll||{})[id]={a:ang,n:1,next:now+P_.ROLL.every};ev.push({k:"roll",id:id,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2),i:0});xmelee(st,I,id,p,ang,{r:P_.ROLL.r,arc:P_.ROLL.arc},P_.ROLL.dmg,now,ev,false);}   /* drum roll: the first hit now, the rest from the clock */
      else if(a==="sup"){if(!xsup(st,id))return ev;xbuff(st,"dsolo",id,now+P_.DSOLO.ms);(st.dsoloAt=st.dsoloAt||{})[id]=0;ev.push({k:"dsolo",id:id,ms:P_.DSOLO.ms});}}
    else if(cls==="blade"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+P_.BLADE_MS);var n=Math.max(1,Math.min(3,o.n|0||1)),M=P_.W(st,id,"BLADE")[n-1],hid=st._wasHid&&st._wasHid[id]>now;
        ev.push({k:"slash",id:id,n:n,a:+ang.toFixed(2),crit:cr||hid?1:0});xmelee(st,I,id,p,ang,M,M.dmg*(cr?P_.CRIT:1)*(hid?P_.HIDE.mul:1),now,ev,cr||hid);if(hid)delete st._wasHid[id];}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.PIRO.cd);xdash(st,I,id,p,ang,P_.PIRO.len,P_.PIRO.r,P_.PIRO.dmg,now,ev,0.6);}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+P_.HIDE.cd);xbuff(st,"hide",id,now+P_.HIDE.ms);xbuff(st,"_wasHid",id,now+P_.HIDE.ms+1500);ev.push({k:"vanish",id:id,ms:P_.HIDE.ms,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}
      else if(a==="sup"){var tg=null,bd=1e9;enemies(st,id,now,function(e,q){var dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(d>P_.WALTZ.r)return;var da=Math.atan2(dy,dx)-ang;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(da>P_.WALTZ.arc&&d>1.5)return;var sc=d+da*4;if(sc<bd){bd=sc;tg=e;}});
        if(!tg)return ev;if(!xsup(st,id))return ev;var tq=st.pos[tg],ta=Math.atan2(tq[1]-p[1],tq[0]-p[0]),bh={x:tq[0],y:tq[1]};CTF.move(I,bh,Math.cos(ta)*1.2,Math.sin(ta)*1.2);
        ev.push({k:"waltz",id:id,to:tg,x0:+p[0].toFixed(2),y0:+p[1].toFixed(2),x:+tq[0].toFixed(2),y:+tq[1].toFixed(2)});for(var h=0;h<P_.WALTZ.hits;h++)hurt(st,I,id,tg,P_.WALTZ.dmg,now,ev,h===P_.WALTZ.hits-1?1.4:0,true);xwarp(st,id,bh.x,bh.y,now,ev);}}
    else if(cls==="dj"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var DS=P_.W(st,id,"DISC"),sup2=st.load&&st.load[id]&&st.load[id].v;pcd(st,id,"atk",now+DS.cd);xproj(st,id,"disc",p,ang,DS.v,{dmg:DS.dmg*(cr?P_.CRIT:1)*(sup2?0.6:1),crit:cr?1:0,t0:now,bn:0,bmax:DS.bounce,hl:sup2?18:0});ev.push({k:"throw",id:id,a:+ang.toFixed(2)});}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.TABLE.cd);var sp=xspot(I,p,ang,o.n>0?Math.min(P_.TABLE.far,o.n/10):P_.TABLE.far);(st.zones=st.zones||[]).push({i:++st.rid,k:"table",x:sp[0],y:sp[1],r:P_.TABLE.r,team:t,by:id,until:now+P_.TABLE.ms,slow:P_.TABLE.slow,dps:P_.TABLE.dps,last:now});ev.push({k:"zone",id:id,x:+sp[0].toFixed(2),y:+sp[1].toFixed(2)});}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+P_.SHIELD.cd);var got=[],sc=o.n>0?xspot(I,p,ang,Math.min(P_.SHIELD.far,o.n/10)):p;   /* sound shield: dropped where you aim (n = tenths of a tile; none = on you); your team in the circle gets a small temporary shield */
        xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-sc[0],q[1]-sc[1])<=P_.SHIELD.r){(st.shield=st.shield||{})[m]=[P_.SHIELD.hp,now+P_.SHIELD.ms];got.push(m);}},true);
        ev.push({k:"shield",id:id,ids:got,x:+sc[0].toFixed(2),y:+sc[1].toFixed(2),r:P_.SHIELD.r});}
      else if(a==="sup"){if(!xsup(st,id))return ev;(st.drop=st.drop||{})[id]=now+P_.DROP.build;ev.push({k:"build",id:id,ms:P_.DROP.build});
        /* the pull comes first: everyone close is yanked in to about a tile from the DJ and held (stunned) through the build; the boom lands after */
        enemies(st,id,now,function(e,q){var dd=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dd>P_.DROP.r||!P_.alive(st,e,now))return;st.stun[e]=Math.max(st.stun[e]||0,now+P_.DROP.build);
          var k=-Math.min(P_.DROP.kb,Math.max(0,dd-P_.DROP.near)/1.55);if(k){var dx=q[0]-p[0],dy=q[1]-p[1],dl=dd||1;ev.push({k:"kb",id:e,x:+(dx/dl*k).toFixed(2),y:+(dy/dl*k).toFixed(2)});(st.kbq=st.kbq||{})[e]=[dx/dl*k,dy/dl*k,now];}
          ev.push({k:"pull",id:e,by:id});ev.push({k:"stun",id:e,ms:P_.DROP.build});});}}
    else if(cls==="key"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var KY=P_.W(st,id,"KEYS");pcd(st,id,"atk",now+KY.cd);var ch=Math.max(0,Math.min(1,(o.n|0)/KY.full)),full=ch>=0.99&&KY.full>1,kc=(ch>=0.99)&&cr;
        xproj(st,id,"kbolt",p,ang,KY.v,{dmg:(KY.d0+(KY.d1-KY.d0)*ch)*(kc?P_.CRIT:1),crit:kc?1:0,big:full?1:0,t0:now});ev.push({k:"zap",id:id,a:+ang.toFixed(2),full:full?1:0});}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.ARP.cd);for(var ai=0;ai<P_.ARP.n;ai++){var r0=xproj(st,id,"kbolt",p,ang+(ai-1)*P_.ARP.gap,P_.KEYS.v*0.8,{dmg:P_.ARP.dmg,crit:0,t0:now});r0.x-=r0.vx*0.03*ai;r0.y-=r0.vy*0.03*ai;}ev.push({k:"arp",id:id,a:+ang.toFixed(2)});}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+P_.PAD.cd);var c=Math.cos(ang),s=Math.sin(ang),pdd=o.n>0?Math.min(P_.PAD.far,o.n/10):1.4,cx=p[0]+c*pdd,cy=p[1]+s*pdd,L=P_.PAD.len/2;   /* the wall goes up where you aim */
        (st.props=st.props||[]).push({i:++st.rid,k:"pad",x:cx-s*L,y:cy+c*L,x2:cx+s*L,y2:cy-c*L,team:t,by:id,until:now+P_.PAD.ms});ev.push({k:"pad",id:id});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var c2=Math.cos(ang),s3=Math.sin(ang);ev.push({k:"gliss",id:id,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2)});
        enemies(st,id,now,function(e,q){var dx=q[0]-p[0],dy=q[1]-p[1],al=dx*c2+dy*s3,off=Math.abs(-dx*s3+dy*c2);if(al>0&&off<P_.GLISS.w)hurt(st,I,id,e,P_.GLISS.dmg,now,ev,0.8,true);});}}
    else if(cls==="sing"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var SG=P_.W(st,id,"SONG");pcd(st,id,"atk",now+SG.cd);(st.waves=st.waves||[]).push({by:id,team:t,x:p[0],y:p[1],a:ang,t0:now,cr:cr?1:0,hit:{},S:SG});ev.push({k:"song",id:id,a:+ang.toFixed(2),x:+p[0].toFixed(2),y:+p[1].toFixed(2),crit:cr?1:0});turretsArc(st,id,p,ang,P_.SONG.r,P_.SONG.arc,P_.SONG.dmg,now,ev);}   /* the song: a wave that rolls out, see the clock */
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;var BK=P_.BACKUP;pcd(st,id,"sp1",now+BK.cd);st.props=(st.props||[]).filter(function(q){return !(q.k==="bdance"&&q.by===id);});   /* Backup dancers: two of them step out beside her and fight for her */
        for(var bi=0;bi<BK.n;bi++){var bo=ang+(bi?1.4:-1.4),bq={x:p[0],y:p[1]};CTF.move(I,bq,Math.cos(bo)*0.9,Math.sin(bo)*0.9);st.props.push({i:++st.rid,k:"bdance",x:bq.x,y:bq.y,team:t,by:id,until:now+BK.ms,last:now,hp:BK.hp,slot:bi,a:ang,hitAt:0});}
        ev.push({k:"backup",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+P_.HYPE.cd);var ids=[];xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=P_.HYPE.r){xbuff(st,"hype",m,now+P_.HYPE.ms);ids.push(m);}},true);ev.push({k:"hype",id:id,ids:ids,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:P_.HYPE.r});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var back=[],k2=0;for(var m2 in st.teams){if(st.teams[m2]!==t||m2===id)continue;if(st.dead[m2]>now){delete st.dead[m2];st.hp[m2]=P_.maxHp(st,m2);var ra=k2++*1.3,rx={x:p[0],y:p[1]};CTF.move(I,rx,Math.cos(ra)*1.1,Math.sin(ra)*1.1);xwarp(st,m2,rx.x,rx.y,now,ev);back.push(m2);}
          else if(P_.alive(st,m2,now))heal(st,id,m2,P_.ENCORE.heal,now,ev);}
        ev.push({k:"encore",id:id,ids:back,x:+p[0].toFixed(2),y:+p[1].toFixed(2)});}}
    else if(cls==="road"){
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var WR=P_.W(st,id,"WRENCH");pcd(st,id,"atk",now+WR.cd);ev.push({k:"swing",id:id,n:1,a:+ang.toFixed(2),crit:cr?1:0});xmelee(st,I,id,p,ang,WR,WR.dmg*(cr?P_.CRIT:1),now,ev,cr);
        (st.props||[]).forEach(function(q){if(q.k==="turret"&&q.team===t&&inArc(p,[q.x,q.y],ang,P_.WRENCH.r+0.4,P_.WRENCH.arc+0.3)){q.boost=now+P_.TURRET.boost;ev.push({k:"tboost",i:q.i,x:+q.x.toFixed(2),y:+q.y.toFixed(2)});}});}   /* smack your speaker with the wrench: it fires twice as fast for 4 s */
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;var ch=PUSH.charges(st,id,now);if(ch.n<1)return ev;ch.n--;if(!ch.next)ch.next=now+P_.TURRET.cd;pcd(st,id,"sp1",now+400);   /* speakers are charges: up to 2, one refills every 12 s */
        st.props=st.props||[];var mineT=st.props.filter(function(q){return q.k==="turret"&&q.by===id;});if(mineT.length>=P_.TURRET.max){var oldT=mineT[0];st.props=st.props.filter(function(q){return q!==oldT;});}var ts=xspot(I,p,ang,o.n>0?Math.min(P_.TURRET.far,o.n/10):1.2);   /* dropped where you aim */
        st.props.push({i:++st.rid,k:"turret",x:ts[0],y:ts[1],team:t,by:id,until:now+P_.TURRET.ms,last:now,hp:P_.TURRET.hp});ev.push({k:"turret",id:id,x:+ts[0].toFixed(2),y:+ts[1].toFixed(2)});}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;
        /* the cable trap goes down in two drops: the first plants one end (a jack on the floor), the second runs the cable from it to the
           second spot (up to TRAP.len). Left too long, the loose end is picked back up. The cooldown starts once the cable's laid */
        var tp=xspot(I,p,ang,o.n>0?Math.min(P_.TRAP.far,o.n/10):P_.TRAP.far);st.props=st.props||[];
        var end=null;for(var pi2=0;pi2<st.props.length;pi2++)if(st.props[pi2].k==="cab0"&&st.props[pi2].by===id)end=st.props[pi2];
        if(!end){st.props.push({i:++st.rid,k:"cab0",x:tp[0],y:tp[1],team:t,by:id,until:now+P_.TRAP.hold});ev.push({k:"cable1",id:id});}
        else{if(o.leg){var lg=Math.max(0.6,Math.min(P_.TRAP.len,o.n>0?o.n/10:P_.TRAP.len));tp=xspot(I,[end.x,end.y],ang,lg);}   /* the second drop: the cable runs from the end you put down, the way you aim (Brian) */
          var cdx=tp[0]-end.x,cdy=tp[1]-end.y,cl=Math.hypot(cdx,cdy);if(cl>P_.TRAP.len){tp=[end.x+cdx/cl*P_.TRAP.len,end.y+cdy/cl*P_.TRAP.len];}if(cl<0.6)tp=[end.x+0.6,end.y];
          st.props.splice(st.props.indexOf(end),1);pcd(st,id,"sp2",now+P_.TRAP.cd);
          var mine=st.props.filter(function(q){return q.k==="trap"&&q.by===id;});if(mine.length>=P_.TRAP.max){var drop=mine[0];st.props=st.props.filter(function(q){return q!==drop;});}
          st.props.push({i:++st.rid,k:"trap",x:end.x,y:end.y,x2:tp[0],y2:tp[1],team:t,by:id,until:now+P_.TRAP.ms});ev.push({k:"trapset",id:id});}}
      else if(a==="sup"){if(!xsup(st,id))return ev;var D=P_.DIVE,dp=xspot(I,p,ang,o.n>0?Math.min(D.far,o.n/10):D.far);ev.push({k:"dive",id:id,x0:+p[0].toFixed(2),y0:+p[1].toFixed(2),x:+dp[0].toFixed(2),y:+dp[1].toFixed(2),r:D.r});xwarp(st,id,dp[0],dp[1],now,ev);
        enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-dp[0],q[1]-dp[1])<=D.r)hurt(st,I,id,e,D.dmg,now,ev,D.kb,false);});
        var c3=Math.cos(ang),s4=Math.sin(ang),bx=dp[0]+c3*1.3,by=dp[1]+s4*1.3,L2=D.len/2;(st.props=st.props||[]).push({i:++st.rid,k:"pad",x:bx-s4*L2,y:by+c3*L2,x2:bx+s4*L2,y2:by-c3*L2,team:t,by:id,until:now+D.ms,bar:1});}}
    else if(cls==="pit"){
      if(a==="atk"){var AM=P_.W(st,id,"AMP");if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+AM.cd);for(var ai=0;ai<AM.n;ai++){var aa=AM.n>1?ang+(ai/(AM.n-1)-0.5)*AM.spread*2+(Math.random()-0.5)*0.08:ang;xproj(st,id,"amp",p,aa,AM.v*(AM.n>1?0.92+Math.random()*0.16:1),{dmg:AM.dmg*(cr?P_.CRIT:1),crit:cr?1:0,t0:now,lim:AM.range,rad:AM.r});}ev.push({k:"ampb",id:id,a:+ang.toFixed(2),crit:cr?1:0});}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.HOOK.cd);xproj(st,id,"hook",p,ang,P_.HOOK.v,{dmg:P_.HOOK.dmg,t0:now});ev.push({k:"throw",id:id,a:+ang.toFixed(2)});}
      else if(a==="sp2"){var GG=P_.GONG;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+GG.cd);
        /* the Gong mallet: a gong stands on the floor just in front of her, she brings the mallet down on it, and the BONNNG
           hits everyone round the gong (knocked away from it, FEEDBACK). Every enemy caught gives her shield: more hit, more shield */
        var gd=GG.d,gx=p[0]+Math.cos(ang)*gd,gy=p[1]+Math.sin(ang)*gd;while(gd>0.3&&I.solid(gx,gy)){gd-=0.2;gx=p[0]+Math.cos(ang)*gd;gy=p[1]+Math.sin(ang)*gd;}
        var gh=[];enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-gx,q[1]-gy)<=GG.r)gh.push(e);});turretsArc(st,id,[gx,gy],ang,GG.r,Math.PI,GG.dmg,now,ev);
        var gsh=Math.min(GG.shMax,gh.length)*GG.sh;ev.push({k:"gong",id:id,a:+ang.toFixed(2),n:gh.length,x:+gx.toFixed(2),y:+gy.toFixed(2),sh:gsh});
        var gkp=st.pos[id];st.pos[id]=[gx,gy,now];gh.forEach(function(e){hurt(st,I,id,e,GG.dmg*(cr?P_.CRIT:1),now,ev,GG.kb,cr);xfeed(st,id,e,now);});st.pos[id]=gkp;   /* knocked back away from the gong */
        if(gsh>0){var cs=(st.shield=st.shield||{})[id];(st.shield)[id]=[Math.max(gsh,cs&&cs[1]>now?cs[0]:0),now+GG.shms];ev.push({k:"shield",id:id,ids:[id],x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:0.8});}}
      else if(a==="sup"){if(!xsup(st,id))return ev;var W=P_.WOD,wq=xdash(st,I,id,p,ang,W.len,W.r,W.dmg,now,ev,W.kb);ev.push({k:"wod",id:id,a:+ang.toFixed(2)});for(var we in wq.hit){xfeed(st,id,we,now);(st.hcut=st.hcut||{})[we]=now+W.ms;}
        /* the stampede leaves a torn-up trail that keeps hurting enemies who stand in it, and shields her and every teammate she charged past */
        var wx0=p[0],wy0=p[1],wx1=wq.x,wy1=wq.y,segD=function(q){var sx=wx1-wx0,sy=wy1-wy0,sl=sx*sx+sy*sy,u=sl?Math.max(0,Math.min(1,((q[0]-wx0)*sx+(q[1]-wy0)*sy)/sl)):0;return Math.hypot(q[0]-(wx0+sx*u),q[1]-(wy0+sy*u));};
        st.props=st.props||[];st.props.push({i:++st.rid,k:"wtrail",x:wx0,y:wy0,x2:wx1,y2:wy1,team:t,by:id,until:now+W.tms,last:now});
        var wsh=[];xmates(st,id,now,function(m,q){if(m===id||segD(q)<=W.r+0.4){(st.shield=st.shield||{})[m]=[W.sh,now+W.shms];wsh.push(m);}},true);if(wsh.indexOf(id)<0){(st.shield=st.shield||{})[id]=[W.sh,now+W.shms];wsh.push(id);}
        ev.push({k:"shield",id:id,ids:wsh,x:+wx1.toFixed(2),y:+wy1.toFixed(2),r:0.8});}}
    else if(cls==="tech"||cls==="lanc"||cls==="rwar"){var DS=P_.DSH,sh2=(st.dsh=st.dsh||{})[id]||(st.dsh[id]={hp:DS.hp,up:0,a:ang,brk:0,last:0});
      if(a==="atk"){if(P_.cdLeft(st,id,"atk",now)>0)return ev;var CY=P_.W(st,id,"CYM");pcd(st,id,"atk",now+CY.cd);ev.push({k:"swing",id:id,n:1,a:+ang.toFixed(2),crit:cr?1:0});xmelee(st,I,id,p,ang,CY,CY.dmg*(cr?P_.CRIT:1),now,ev,cr);}
      else if(a==="sh1"){if(sh2.brk>now||sh2.hp<=1)return ev;sh2.up=1;sh2.a=ang;ev.push({k:"dsup",id:id,a:+ang.toFixed(2)});}   /* raise the drum */
      else if(a==="sha"){if(sh2.up)sh2.a=ang;}
      else if(a==="sh0"){if(sh2.up){sh2.up=0;sh2.last=now;ev.push({k:"dsdown",id:id});}}
      else if(a==="sp2"){var CH=P_.DCH;if(P_.cdLeft(st,id,"sp2",now)>0)return ev;pcd(st,id,"sp2",now+CH.cd);var cc=Math.cos(ang),cs=Math.sin(ang),q2={x:p[0],y:p[1]};CTF.move(I,q2,cc*CH.len,cs*CH.len);
        var hit2={};enemies(st,id,now,function(e,eq){for(var u=0;u<=1.2;u+=0.1){if(Math.hypot(p[0]+(q2.x-p[0])*u-eq[0],p[1]+(q2.y-p[1])*u-eq[1])<CH.r){hit2[e]=eq.slice();break;}}});
        var from2=[p[0],p[1]];st.pos[id]=[q2.x,q2.y,now];(st.slid=st.slid||{})[id]=[q2.x,q2.y,now];ev.push({k:"dash",id:id,x0:+from2[0].toFixed(2),y0:+from2[1].toFixed(2),x1:+q2.x.toFixed(2),y1:+q2.y.toFixed(2),r:CH.r});
        for(var e2 in hit2){var eq2=hit2[e2],along=(q2.x-eq2[0])*cc+(q2.y-eq2[1])*cs+0.95,want=Math.max(0.6,along),eq3={x:eq2[0],y:eq2[1]};CTF.move(I,eq3,cc*want,cs*want);   /* shoved along in front of the drum */
          var pin=Math.hypot(eq3.x-eq2[0],eq3.y-eq2[1])<want-0.25;if(!pin)for(var pu=0.3;pu<=0.9;pu+=0.3)if(I.solid(eq3.x+cc*pu,eq3.y+cs*pu)){pin=true;break;}
          st.pos[e2]=[eq3.x,eq3.y,now];(st.slid=st.slid||{})[e2]=[eq3.x,eq3.y,now];ev.push({k:"shove",id:e2,x:+eq3.x.toFixed(2),y:+eq3.y.toFixed(2)});eq2=[eq3.x,eq3.y];
          var keep2=st.pos[id];st.pos[id]=[eq2[0]-cc,eq2[1]-cs,now];hurt(st,I,id,e2,CH.dmg+(pin?CH.wall:0),now,ev,pin?0:CH.kb*0.5,pin);st.pos[id]=keep2;
          if(pin&&P_.alive(st,e2,now)){st.stun[e2]=now+CH.stun;ev.push({k:"stun",id:e2,ms:CH.stun});ev.push({k:"pin",id:e2,x:+eq2[0].toFixed(2),y:+eq2[1].toFixed(2)});}
          var back=(eq2[0]-from2[0])*cc+(eq2[1]-from2[1])*cs-0.9,mine=(st.pos[id][0]-from2[0])*cc+(st.pos[id][1]-from2[1])*cs;if(back<mine){var bx=from2[0]+cc*Math.max(0,back),by=from2[1]+cs*Math.max(0,back);st.pos[id]=[bx,by,now];st.slid[id]=[bx,by,now];ev.push({k:"warp",id:id,x:+bx.toFixed(2),y:+by.toFixed(2)});}}}   /* stop just behind whoever you're pinning */
      else if(a==="sup"){if(!xsup(st,id))return ev;(st.dome=st.dome||{})[id]=[p[0],p[1],now+P_.DOME.ms,t];ev.push({k:"dome",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:P_.DOME.r,ms:P_.DOME.ms});}}
    else if(cls==="cond"){
      if(a==="atk"){var B=P_.W(st,id,"BATON");if(P_.cdLeft(st,id,"atk",now)>0)return ev;pcd(st,id,"atk",now+B.cd);var hm=null,hs=1e9;
        /* a crosshair, not a cone: on PC n carries how far away the cursor is (n-10 tenths of a tile), on a stick it's the aim line. Right click (heal) only heals */
        var pk=batonPick(st,id,p,ang,o.n>=10?(o.n-10)/10:null,!!o.heal,now);
        if(pk&&pk.heal){heal(st,id,pk.id,B.heal*(cr?P_.CRIT:1),now,ev);ev.push({k:"baton",id:id,to:pk.id,h:1});}
        else if(pk){hurt(st,I,id,pk.id,B.dmg*(cr?P_.CRIT:1),now,ev,0,cr);ev.push({k:"baton",id:id,to:pk.id,h:0});}
        else ev.push({k:"baton",id:id,a:+ang.toFixed(2),h:o.heal?1:0});}
      else if(a==="sp1"){if(P_.cdLeft(st,id,"sp1",now)>0)return ev;pcd(st,id,"sp1",now+P_.TUBA.cd);var zs=xspot(I,p,ang,o.n>0?Math.min(P_.TUBA.far,o.n/10):2);   /* the tuba player: a little turret that pops up where you aim */
        st.props=st.props||[];st.props=st.props.filter(function(q){return !(q.k==="tuba"&&q.by===id);});st.props.push({i:++st.rid,k:"tuba",x:zs[0],y:zs[1],team:t,by:id,until:now+P_.TUBA.ms,last:now,hp:P_.TUBA.hp,n:0});ev.push({k:"tuba",id:id,x:+zs[0].toFixed(2),y:+zs[1].toFixed(2)});}
      else if(a==="sp2"){if(P_.cdLeft(st,id,"sp2",now)>0)return ev;var cm=PUSH.aimTarget(st,id,p,ang,"cond.sp2",now,o.to);if(!cm){ev.push({k:"cue",id:id,miss:1});return ev;}pcd(st,id,"sp2",now+P_.CUE.cd);xbuff(st,"cue",cm,now+P_.CUE.ms);ev.push({k:"cue",id:id,to:cm,ms:P_.CUE.ms});}
      else if(a==="sup"){if(!xsup(st,id))return ev;var oc=o.n>0?xspot(I,p,ang,Math.min(P_.ORCH.far,o.n/10)):xspot(I,p,ang,2.5);   /* the orchestra: a ring wall of musicians where you aim */
        (st.orch=st.orch||[]).push({i:++st.rid,x:oc[0],y:oc[1],r:P_.ORCH.r,until:now+P_.ORCH.ms,team:t,by:id});I.rings=st.orch;ev.push({k:"orch",id:id,x:+oc[0].toFixed(2),y:+oc[1].toFixed(2),r:P_.ORCH.r,ms:P_.ORCH.ms});}}
    return ev;}
  /* a raised drum shield: a wall across the front of the drum tech. Returns who's holding the one a shot crosses */
  PUSH.drumSeg=function(st,id){var d=st.dsh&&st.dsh[id],q=st.pos[id];if(!d||!d.up||!q)return null;var D=PUSH.DSH,c=Math.cos(d.a),s=Math.sin(d.a),cx=q[0]+c*D.off,cy=q[1]+s*D.off,L=D.len/2;return[cx-s*L,cy+c*L,cx+s*L,cy-c*L];};
  function xdrumHit(st,team,x0,y0,x1,y1,now){if(!st.dsh)return null;for(var id in st.dsh){if(st.teams[id]===team||!PUSH.alive(st,id,now))continue;var g2=PUSH.drumSeg(st,id);if(!g2)continue;
      var d1x=x1-x0,d1y=y1-y0,d2x=g2[2]-g2[0],d2y=g2[3]-g2[1],den=d1x*d2y-d1y*d2x;if(Math.abs(den)<1e-9)continue;var u=((g2[0]-x0)*d2y-(g2[1]-y0)*d2x)/den,v=((g2[0]-x0)*d1y-(g2[1]-y0)*d1x)/den;if(u>=0&&u<=1&&v>=-0.05&&v<=1.05)return id;}return null;}
  /* does a shot from (x0,y0) to (x1,y1) cross a pad belonging to the other team? */
  function xpadHit(st,team,x0,y0,x1,y1){var P2=st.props;if(!P2)return false;for(var i=0;i<P2.length;i++){var q=P2[i];if(q.k!=="pad"||q.team===team)continue;
      var d1x=x1-x0,d1y=y1-y0,d2x=q.x2-q.x,d2y=q.y2-q.y,den=d1x*d2y-d1y*d2x;if(Math.abs(den)<1e-9)continue;var u=((q.x-x0)*d2y-(q.y-y0)*d2x)/den,v=((q.x-x0)*d1y-(q.y-y0)*d1x)/den;if(u>=0&&u<=1&&v>=-0.05&&v<=1.05)return true;}return false;}
  /* the clock for the new classes: their projectiles, zones, props, solos, drops */
  PUSH.xtick=function(st,I,now,dt,ev){var P_=PUSH;
    /* shots stop at the other team's synth pads */
    for(var pi=st.rocks.length-1;pi>=0;pi--){var pr=st.rocks[pi];if(pr.k==="heal"||pr.team===undefined)continue;var dsb=xdrumHit(st,pr.team,pr.x-pr.vx*dt,pr.y-pr.vy*dt,pr.x,pr.y,now);if(dsb&&st.cls[dsb]==="rwar"&&!pr.refl){var dsr=st.dsh[dsb];dsr.hp-=(pr.dmg||20)*0.5;dsr.last=now;pr.vx=-pr.vx;pr.vy=-pr.vy;pr.team=st.teams[dsb];pr.by=dsb;pr.hit={};pr.refl=1;pr.x+=pr.vx*dt*2;pr.y+=pr.vy*dt*2;ev.push({k:"dblock",id:dsb,x:+pr.x.toFixed(2),y:+pr.y.toFixed(2)});if(dsr.hp<=0){dsr.hp=0;dsr.up=0;dsr.brk=now+P_.DSH.brk;ev.push({k:"dbreak",id:dsb});}continue;}   /* the stop sign bats shots straight back at whoever fired them */
      if(dsb){var dsv=st.dsh[dsb];dsv.hp-=(pr.dmg||20);dsv.last=now;ev.push({k:"dblock",id:dsb,x:+pr.x.toFixed(2),y:+pr.y.toFixed(2)});if(dsv.hp<=0){dsv.hp=0;dsv.up=0;dsv.brk=now+P_.DSH.brk;ev.push({k:"dbreak",id:dsb});}st.rocks.splice(pi,1);continue;}
      if(xpadHit(st,pr.team,pr.x-pr.vx*dt,pr.y-pr.vy*dt,pr.x,pr.y)){ev.push({k:"fizz",i:pr.i,x:+pr.x.toFixed(2),y:+pr.y.toFixed(2),h:2});st.rocks.splice(pi,1);continue;}
      if(pr.k==="heal"||pr.k==="hook")continue;var tq=null;(st.props||[]).forEach(function(q){if(!tq&&(q.k==="turret"||q.k==="tuba"||q.k==="bdance")&&q.team!==pr.team&&q.until>now&&Math.hypot(q.x-pr.x,q.y-(pr.y-0.15))<0.6)tq=q;});
      if(tq){turretDmg(st,tq,pr.dmg||({bolt:PUSH.BOLT.dmg,rock:PUSH.ROCK.dmg,note:PUSH.NOTE.dmg}[pr.k||"rock"])||15,now,ev);ev.push({k:"fizz",i:pr.i,x:+pr.x.toFixed(2),y:+pr.y.toFixed(2),h:2});st.rocks.splice(pi,1);}}   /* a shot that reaches an enemy turret hits it */
    for(var ri=st.rocks.length-1;ri>=0;ri--){var r=st.rocks[ri];if(r.k!=="stick"&&r.k!=="disc"&&r.k!=="mic"&&r.k!=="kbolt"&&r.k!=="amp"&&r.k!=="hook"&&r.k!=="lbolt"&&r.k!=="fball"&&r.k!=="ebolt"&&r.k!=="gtoss")continue;var gone=false,steps=4;
      for(var s=0;s<steps&&!gone;s++){var sx=r.vx*dt/steps,sy=r.vy*dt/steps;
        if(r.k==="stick"&&r.back){var op=st.pos[r.by];if(!op||!P_.alive(st,r.by,now)){gone=true;break;}var dx=op[0]-r.x,dy=op[1]-r.y,dd=Math.hypot(dx,dy)||1;r.vx=dx/dd*P_.STICK.v*P_.STICK.back;r.vy=dy/dd*P_.STICK.v*P_.STICK.back;sx=r.vx*dt/steps;sy=r.vy*dt/steps;if(dd<0.6){gone=true;break;}}
        var nx=r.x+sx,ny=r.y+sy;
        if(I.solid(nx,ny)){if((r.k==="disc"||r.k==="gtoss")&&r.bn<(r.bmax!==undefined?r.bmax:P_.DISC.bounce)){r.bn++;if(I.solid(nx,r.y))r.vx=-r.vx;if(I.solid(r.x,ny))r.vy=-r.vy;if(!I.solid(nx,r.y)&&!I.solid(r.x,ny)){r.vx=-r.vx;r.vy=-r.vy;}r.hit={};continue;}
          if(r.k==="stick"&&!r.back){r.back=1;r.hit={};continue;}if(r.k==="stick"){r.x=nx;r.y=ny;continue;}gone=true;break;}
        r.x=nx;r.y=ny;r.go+=Math.hypot(sx,sy);
        if(r.k==="stick"&&!r.back&&r.go>=P_.STICK.out){r.back=1;r.hit={};}
        var rad=r.rad?r.rad:r.k==="stick"?P_.STICK.r:r.k==="disc"?P_.DISC.r:r.k==="mic"?P_.MIC.r:r.k==="amp"?P_.AMP.r:r.k==="hook"?P_.HOOK.r:P_.KEYS.r;
        if(r.hl)for(var hm2 in st.pos){if(hm2===r.by||r.hit[hm2]||st.teams[hm2]!==r.team||!P_.alive(st,hm2,now))continue;var hq2=st.pos[hm2];if(now-hq2[2]>P_.FRESH_MS)continue;if(Math.hypot(hq2[0]-r.x,hq2[1]-r.y)<rad+0.35){r.hit[hm2]=1;heal(st,r.by,hm2,r.hl,now,ev);if(r.k==="gtoss"){gone=true;break;}}}if(gone)break;   /* the Support DJ's records heal teammates they fly through */
        enemies(st,r.by,now,function(e,q){if(gone||r.hit[e]||st.teams[e]===r.team)return;if(Math.hypot(q[0]-r.x,q[1]-r.y)<rad+0.3){r.hit[e]=1;var kp=st.pos[r.by];
            if(r.k==="hook"){if(kp){var hd=Math.hypot(q[0]-kp[0],q[1]-kp[1]);hurt(st,I,r.by,e,r.dmg,now,ev,0,false);if(P_.alive(st,e,now)&&hd>1.1){var ha=Math.atan2(kp[1]-q[1],kp[0]-q[0]),hq={x:q[0],y:q[1]};CTF.move(I,hq,Math.cos(ha)*(hd-1),Math.sin(ha)*(hd-1));st.pos[e]=[hq.x,hq.y,now];(st.slid=st.slid||{})[e]=[hq.x,hq.y,now];ev.push({k:"shove",id:e,x:+hq.x.toFixed(2),y:+hq.y.toFixed(2)});ev.push({k:"pull",id:e,by:r.by,hook:1});}}gone=true;return;}   /* dragged right up to her */
            if(r.k==="mic"){if(kp){hurt(st,I,r.by,e,r.dmg,now,ev,-P_.MIC.pull*Math.min(1,Math.hypot(q[0]-kp[0],q[1]-kp[1])/P_.MIC.range+0.25),false);if(P_.alive(st,e,now)){st.stun[e]=now+P_.MIC.stun;ev.push({k:"pull",id:e,by:r.by});}}gone=true;return;}
            st.pos[r.by]=[r.x-r.vx*0.05,r.y-r.vy*0.05,now];if(r.k==="lbolt"&&!r.pierce&&(r.bmax|0)>0){var solo=true;enemies(st,r.by,now,function(e3,q3){if(e3!==e&&!r.hit[e3]&&st.teams[e3]!==r.team&&Math.hypot(q3[0]-q[0],q3[1]-q[1])<=P_.LBOLT.bR)solo=false;});if(solo)r.dmg*=P_.LBOLT.solo/P_.LBOLT.dmg;}   /* nobody to jump to: the full single-target hit */hurt(st,I,r.by,e,r.dmg,now,ev,r.k==="kbolt"&&r.big?0.6:0,!!r.crit);if(kp)st.pos[r.by]=kp;else delete st.pos[r.by];if(r.k==="lbolt"&&!r.pierce&&(r.bmax|0)>0){var cf=q,cd2=r.dmg,cn=0;while(cn<(r.bmax|0)){var nb=null,ne=null,nd=1e9;enemies(st,r.by,now,function(e2,q2){if(r.hit[e2]||st.teams[e2]===r.team)return;var d2=Math.hypot(q2[0]-cf[0],q2[1]-cf[1]);if(d2<nd&&d2<=P_.LBOLT.bR){nd=d2;nb=q2;ne=e2;}});
                if(!ne)break;cn++;r.hit[ne]=1;cd2*=P_.LBOLT.bMul;ev.push({k:"chain",x:+cf[0].toFixed(2),y:+cf[1].toFixed(2),x2:+nb[0].toFixed(2),y2:+nb[1].toFixed(2),by:r.by});
                var kp3=st.pos[r.by];st.pos[r.by]=[cf[0],cf[1],now];hurt(st,I,r.by,ne,cd2,now,ev,0,!!r.crit);if(kp3)st.pos[r.by]=kp3;else delete st.pos[r.by];cf=nb;}}   /* chain lightning: the hit jumps straight on to the nearest enemy it hasn't hit, then the next (up to 2 more), each a little weaker; instant, so a moving target can't dodge the bounce */
            if(r.k==="kbolt"||r.k==="disc"||r.k==="amp"||((r.k==="lbolt"||r.k==="ebolt")&&!r.pierce)||r.k==="fball"||r.k==="gtoss")gone=true;}});}
      var lim=r.lim?r.lim:r.k==="disc"?P_.DISC.range:r.k==="mic"?P_.MIC.range:r.k==="kbolt"?P_.KEYS.range:r.k==="amp"?P_.AMP.range:r.k==="hook"?P_.HOOK.range:30;
      if(gone||r.go>lim||now-r.t0>6000){ev.push({k:"fizz",i:r.i,x:+r.x.toFixed(2),y:+r.y.toFixed(2),h:2});st.rocks.splice(ri,1);}}
    /* zones: slow (and hurt) the other team inside */
    st.slow={};st.zones=(st.zones||[]).filter(function(z){if(now>=z.until)return false;var tick=now-z.last>=250;var span=(now-z.last)/1000;if(tick)z.last=now;
      for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===z.team||!P_.alive(st,e,now))continue;var q=st.pos[e];if(now-q[2]>P_.FRESH_MS||Math.hypot(q[0]-z.x,q[1]-z.y)>z.r||(PUSH.up(st,e,now)))continue;st.slow[e]=Math.min(st.slow[e]||1,z.slow);if(tick&&z.dps){var kp=st.pos[z.by];st.pos[z.by]=[z.x,z.y,now];hurt(st,I,z.by,e,z.dps*span,now,ev,0,false);if(kp)st.pos[z.by]=kp;else delete st.pos[z.by];}}return true;});
    if(st.orch){st.orch=st.orch.filter(function(o2){return o2.until>now;});if(!st.orch.length)delete st.orch;}I.rings=st.orch||null;
    (st.orch||[]).forEach(function(o2){if(now<(o2.next||0))return;o2.next=now+P_.ORCH.every;var by=o2.by||null;   /* the orchestra plays: a wave of red notes in on whoever's boxed in (damage), green notes out to its own team just outside (heal) */
      for(var oe in st.pos){if(st.teams[oe]===undefined||!P_.alive(st,oe,now))continue;var oq=st.pos[oe];if(now-oq[2]>P_.FRESH_MS)continue;var od=Math.hypot(oq[0]-o2.x,oq[1]-o2.y);
        if(st.teams[oe]!==o2.team&&od<o2.r)hurt(st,I,by||oe,oe,P_.ORCH.dmg,now,ev,0,false);else if(st.teams[oe]===o2.team&&od>=o2.r-0.3&&od<=o2.r+P_.ORCH.out&&by)heal(st,by,oe,P_.ORCH.heal,now,ev);}
      ev.push({k:"owave",x:+o2.x.toFixed(2),y:+o2.y.toFixed(2),r:o2.r,out:P_.ORCH.out});});
    /* props: turrets shoot, traps trip, pads and barricades time out */
    st.props=(st.props||[]).filter(function(q){if(now>=q.until)return false;
      if(q.k==="wtrail"&&now-q.last>=P_.WOD.every){q.last=now;var W2=P_.WOD,sx=q.x2-q.x,sy=q.y2-q.y,sl=sx*sx+sy*sy;   /* the Wall of death's trail: a hit every half second on enemies standing in it (jump over it to dodge) */
        for(var e3 in st.pos){if(st.teams[e3]===undefined||st.teams[e3]===q.team||!P_.alive(st,e3,now))continue;var wq3=st.pos[e3];if(now-wq3[2]>P_.FRESH_MS||(PUSH.up(st,e3,now)))continue;var u3=sl?Math.max(0,Math.min(1,((wq3[0]-q.x)*sx+(wq3[1]-q.y)*sy)/sl)):0;if(Math.hypot(wq3[0]-(q.x+sx*u3),wq3[1]-(q.y+sy*u3))>W2.tr)continue;
          var kp3=st.pos[q.by];st.pos[q.by]=[wq3[0],wq3[1],now];hurt(st,I,q.by,e3,W2.tdmg,now,ev,0,false);if(kp3)st.pos[q.by]=kp3;else delete st.pos[q.by];}}
      if(q.k==="turret"&&now-q.last>=((q.boost||0)>now?P_.TURRET.fast:P_.TURRET.every)){var tg=null,bd=P_.TURRET.r;for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===q.team||!P_.alive(st,e,now)||P_.hidden(st,e,now))continue;var eq=st.pos[e];if(now-eq[2]>P_.FRESH_MS)continue;var d=Math.hypot(eq[0]-q.x,eq[1]-q.y);if(d<bd){bd=d;tg=eq;}}
        if(tg){q.last=now;var a=Math.atan2(tg[1]-q.y,tg[0]-q.x);st.rocks.push({i:++st.rid,k:"bolt",x:q.x+Math.cos(a)*0.5,y:q.y+Math.sin(a)*0.5,vx:Math.cos(a)*PUSH.BOLT.v,vy:Math.sin(a)*PUSH.BOLT.v,by:q.by,team:q.team,go:0,dmg:P_.TURRET.dmg,crit:0,pierce:0,hit:{},t0:now});ev.push({k:"tshot",i:q.i,a:+a.toFixed(2)});}}
      if(q.k==="tuba"&&now-q.last>=P_.TUBA.every){q.last=now;q.n++;var T=P_.TUBA,te=null,ted=T.r,tm=null,tmv=0;   /* alternate: a red note at the nearest enemy, a green note at the teammate who needs it most */
        for(var e3 in st.pos){if(st.teams[e3]===undefined||!P_.alive(st,e3,now))continue;var q3=st.pos[e3];if(now-q3[2]>P_.FRESH_MS)continue;var d3=Math.hypot(q3[0]-q.x,q3[1]-q.y);if(d3>T.r)continue;
          if(st.teams[e3]!==q.team){if(!P_.hidden(st,e3,now)&&d3<ted){ted=d3;te=e3;}}else{var miss=P_.maxHp(st,e3)-st.hp[e3];if(miss>tmv){tmv=miss;tm=e3;}}}
        var fire=function(kind,tg){var tq3=st.pos[tg],a3=Math.atan2(tq3[1]-q.y,tq3[0]-q.x),c3=Math.cos(a3),s3=Math.sin(a3),v3=kind==="heal"?PUSH.HEAL.v:PUSH.NOTE.v;
          var r3={i:++st.rid,k:kind,x:q.x+c3*0.4,y:q.y+s3*0.4-0.3,vx:c3*v3,vy:s3*v3,by:q.by,team:q.team,go:0,tgt:tg,t0:now};if(kind==="heal")r3.amt=T.heal;else{r3.dmg=T.dmg;r3.crit=0;}st.rocks.push(r3);ev.push({k:"tshot",i:q.i,a:+a3.toFixed(2)});};
        if(q.n%2&&te)fire("note",te);else if(tm)fire("heal",tm);else if(te)fire("note",te);}
      if(q.k==="trap"&&!q.live&&q.x2!==undefined){for(var e2 in st.pos){if(st.teams[e2]===undefined||st.teams[e2]===q.team||!P_.alive(st,e2,now))continue;var tq=st.pos[e2];if(PUSH.up(st,e2,now))continue;if(now-tq[2]>P_.FRESH_MS)continue;var tsx=(q.x2!==undefined?q.x2:q.x)-q.x,tsy=(q.y2!==undefined?q.y2:q.y)-q.y,tsl=tsx*tsx+tsy*tsy,tu=tsl?Math.max(0,Math.min(1,((tq[0]-q.x)*tsx+(tq[1]-q.y)*tsy)/tsl)):0;if(Math.hypot(tq[0]-(q.x+tsx*tu),tq[1]-(q.y+tsy*tu))>P_.TRAP.r)continue;   /* across the cable (it's a line) */
          var kp2=st.pos[q.by];st.pos[q.by]=[q.x,q.y,now];hurt(st,I,q.by,e2,P_.TRAP.dmg,now,ev,0,false);if(kp2)st.pos[q.by]=kp2;else delete st.pos[q.by];if(P_.alive(st,e2,now)){st.stun[e2]=now+P_.TRAP.stun;ev.push({k:"stun",id:e2,ms:P_.TRAP.stun});}ev.push({k:"trip",id:e2,x:+(q.x+tsx*tu).toFixed(2),y:+(q.y+tsy*tu).toFixed(2)});q.live=1;return true;}}   /* tripped: the cable goes live until it runs out */
      return true;});
    /* drum solos: a ring of sticks every so often */
    if(st.waves){st.waves=st.waves.filter(function(w){var S=w.S||P_.SONG,rad=Math.min(S.r,(now-w.t0)/1000*S.v);if(!P_.alive(st,w.by,now)&&!st.pos[w.by])return false;
      if(!w.hit[w.by]&&P_.alive(st,w.by,now)){w.hit[w.by]=1;heal(st,w.by,w.by,S.heal*(S.self||0)*(w.cr?P_.CRIT:1),now,ev);}   /* she gets a little of her own song */
      for(var wi in st.pos){if(w.hit[wi]||wi===w.by||st.teams[wi]===undefined||!P_.alive(st,wi,now))continue;var wq=st.pos[wi];if(now-wq[2]>P_.FRESH_MS)continue;var wd=Math.hypot(wq[0]-w.x,wq[1]-w.y);if(wd>rad||!inArc([w.x,w.y],wq,w.a,S.r,S.arc))continue;w.hit[wi]=1;
        if(st.teams[wi]===w.team)heal(st,w.by,wi,S.heal*(w.cr?P_.CRIT:1),now,ev);else if(!P_.hidden(st,wi,now)){var kp3=st.pos[w.by];st.pos[w.by]=[w.x,w.y,now];hurt(st,I,w.by,wi,S.dmg*(w.cr?P_.CRIT:1),now,ev,0,!!w.cr);if(kp3)st.pos[w.by]=kp3;}}
      return rad<S.r;});if(!st.waves.length)delete st.waves;}   /* the Singer's song: the wave reaches you as it rolls out, hurting enemies and healing her team, each once */
    /* the Singer's backup dancers: each rushes the nearest enemy it can see (from her or from itself), kicks every 0.6 s, and
       otherwise keeps to her side. They're props with health: enemy swings and shots knock them out */
    if(st.props)st.props.forEach(function(q){if(q.k!=="bdance"||q.until<=now)return;var BK=P_.BACKUP;if(!P_.alive(st,q.by,now)){q.until=now;return;}var sp=st.pos[q.by],tg=null,td=BK.see;
      for(var e in st.pos){if(st.teams[e]===undefined||st.teams[e]===q.team||!P_.alive(st,e,now)||P_.hidden(st,e,now))continue;var eq=st.pos[e];if(now-eq[2]>P_.FRESH_MS)continue;var d=Math.hypot(eq[0]-q.x,eq[1]-q.y);if(d<td){td=d;tg=e;}}
      var gx,gy;if(tg){var tq=st.pos[tg];gx=tq[0];gy=tq[1];q.a=Math.atan2(gy-q.y,gx-q.x);}else if(sp){gx=sp[0]+(q.slot?0.9:-0.9);gy=sp[1]+0.4;}q.x2=q.a;q.y2=q.slot;
      if(gx!==undefined){var dx=gx-q.x,dy=gy-q.y,dd=Math.hypot(dx,dy),stop=tg?BK.r*0.8:0.25;if(dd>stop){var stp=Math.min(dd-stop,BK.v*dt);var mv={x:q.x,y:q.y};CTF.move(I,mv,dx/dd*stp,dy/dd*stp);q.x=mv.x;q.y=mv.y;q.mv=now;}}
      if(tg&&td<=BK.r&&now-q.last>=BK.every){q.last=now;q.hitAt=now;var kp=st.pos[q.by];st.pos[q.by]=[q.x,q.y,now];hurt(st,I,q.by,tg,BK.dmg,now,ev,0.4,false);if(kp)st.pos[q.by]=kp;ev.push({k:"bkick",i:q.i,x:+q.x.toFixed(2),y:+q.y.toFixed(2),a:+q.a.toFixed(2)});}});
    for(var ri in st.roll||{}){var rl=st.roll[ri];if(!P_.alive(st,ri,now)||st.cls[ri]!=="drum"){delete st.roll[ri];continue;}while(rl.next<=now&&rl.n<P_.ROLL.n){var rp=st.pos[ri];rl.n++;rl.next+=P_.ROLL.every;if(!rp)continue;var last=rl.n>=P_.ROLL.n;
      ev.push({k:"roll",id:ri,a:+rl.a.toFixed(2),x:+rp[0].toFixed(2),y:+rp[1].toFixed(2),i:rl.n-1});xmelee(st,I,ri,rp,rl.a,{r:P_.ROLL.r,arc:P_.ROLL.arc,kb:last?P_.ROLL.kb:0},P_.ROLL.dmg,now,ev,false);}if(rl.n>=P_.ROLL.n)delete st.roll[ri];}   /* the drum roll's hits, 0.1 s apart */
    for(var di in st.dsolo||{}){if(st.dsolo[di]<=now||!P_.alive(st,di,now)){delete st.dsolo[di];continue;}if(now-(st.dsoloAt[di]||0)<P_.DSOLO.every)continue;st.dsoloAt[di]=now;var dp=st.pos[di];if(!dp)continue;var off=(now/300)%1;
      for(var k=0;k<P_.DSOLO.n;k++)xproj(st,di,"stick",dp,(k+off)/P_.DSOLO.n*Math.PI*2,P_.STICK.v,{dmg:P_.DSOLO.dmg,crit:0,t0:now,back:0});ev.push({k:"dbeat",id:di});}
    /* bass drops land after the build */
    for(var bi in st.drop||{}){if(st.drop[bi]>now)continue;delete st.drop[bi];if(!P_.alive(st,bi,now))continue;var bp=st.pos[bi];if(!bp)continue;ev.push({k:"bdrop",id:bi,x:+bp[0].toFixed(2),y:+bp[1].toFixed(2),r:P_.DROP.r});
      enemies(st,bi,now,function(e,q){var dd=Math.hypot(q[0]-bp[0],q[1]-bp[1]);if(dd<=P_.DROP.r){st.stun[e]=Math.max(st.stun[e]||0,now+P_.DROP.stun);hurt(st,I,bi,e,P_.DROP.dmg,now,ev,-Math.min(P_.DROP.kb,Math.max(0,dd-P_.DROP.near)/1.55),true);ev.push({k:"stun",id:e,ms:P_.DROP.stun});}});}   /* the boom: hurt and stunned; anyone still a way off (the DJ walked during the build, or they came in late) is tugged in too (a tug of k moves about 1.55k) */
    for(var hd in st.hide||{})if(st.hide[hd]<=now){delete st.hide[hd];ev.push({k:"show",id:hd});}
    for(var dsi in st.dsh||{}){var dv=st.dsh[dsi];if(!P_.alive(st,dsi,now)){dv.up=0;continue;}if(!dv.up&&dv.brk<=now&&now-dv.last>P_.DSH.delay&&dv.hp<P_.DSH.hp)dv.hp=Math.min(P_.DSH.hp,dv.hp+P_.DSH.regen*dt);}   /* the drum refills while it's down */
    for(var dmi in st.dome||{})if(st.dome[dmi][2]<=now)delete st.dome[dmi];
    st.packs=st.packs||[];(I.packs||[]).forEach(function(pk,pi){if((st.packs[pi]||0)>now)return;for(var pid in st.pos){if(st.teams[pid]===undefined||!P_.alive(st,pid,now))continue;var pq=st.pos[pid];if(now-pq[2]>P_.FRESH_MS||Math.hypot(pq[0]-pk[0],pq[1]-pk[1])>P_.PACK.r)continue;var mx=P_.maxHp(st,pid);if(st.hp[pid]>=mx)continue;
      var amt=P_.PACK.hp*(st.hcut&&st.hcut[pid]>now?P_.WOD.cut:1);st.hp[pid]=Math.min(mx,st.hp[pid]+amt);st.packs[pi]=now+P_.PACK.ms;ev.push({k:"pack",i:pi,id:pid,x:pk[0],y:pk[1]});return;}});   /* health packs: walk over one when hurt; it comes back after a while */
    for(var fbi in st.fb||{}){var fv=st.fb[fbi];if(fv.until<=now||!P_.alive(st,fbi,now)){delete st.fb[fbi];continue;}if(now-fv.last>=P_.FEED.every){var fd=P_.FEED.dps*(now-fv.last)/1000;fv.last=now;var hb0=st.hp[fbi];var kbp=st.pos[fv.by],tq=st.pos[fbi];if(tq){st.pos[fv.by]=[tq[0],tq[1],now];}hurt(st,I,fv.by,fbi,fd,now,ev,0,false);if(kbp)st.pos[fv.by]=kbp;else delete st.pos[fv.by];var dealt=hb0-(st.hp[fbi]||0);if(dealt>0&&P_.alive(st,fv.by,now))heal(st,fv.by,fv.by,dealt,now,ev);}}   /* FEEDBACK hurts over time and heals the Pit boss */
    ytick(st,I,now,dt,ev);
    return ev;};
  /* the extra state on the wire, and back */
  PUSH.xpub=function(st,now,o){if(st.pmode)o.pm=st.pmode;if(st.esc)o.esc={ph:st.esc.ph,att:st.esc.att,lead:st.esc.lead,res:st.esc.res,l:PUSH.escLeft(st,now),ot:st.esc.ot&&now-st.esc.ot<PUSH.ESC.grace?1:0,half:st.esc.half};var L=function(m){var r={};for(var k in m||{})if(m[k]>now)r[k]=m[k]-now;return r;};
    o.zones=(st.zones||[]).map(function(z){return[z.i,z.k,+z.x.toFixed(2),+z.y.toFixed(2),z.r,z.team,z.until-now];});
    o.props=(st.props||[]).map(function(q){return[q.i,q.k,+q.x.toFixed(2),+q.y.toFixed(2),q.team,q.until-now,q.x2!==undefined?+q.x2.toFixed(2):0,q.y2!==undefined?+q.y2.toFixed(2):0,q.by,q.bar?1:0,(q.boost||0)>now?q.boost-now:0,q.hp!==undefined?Math.max(0,Math.round(q.hp)):-1,q.live?1:0];});
    o.hide=L(st.hide);o.hype=L(st.hype);o.cue=L(st.cue);o.dsolo=L(st.dsolo);o.dsh={};for(var dq in st.dsh||{}){var dd=st.dsh[dq];o.dsh[dq]=[+dd.a.toFixed(2),Math.round(dd.hp),dd.up?1:0,dd.brk>now?dd.brk-now:0];}o.packs=(st.packs||[]).map(function(t){return t>now?t-now:0;});o.fb={};for(var fq in st.fb||{})o.fb[fq]=st.fb[fq].until-now;o.hcut={};for(var hq2 in st.hcut||{})if(st.hcut[hq2]>now)o.hcut[hq2]=st.hcut[hq2]-now;o.dome={};for(var dq2 in st.dome||{}){var dmm=st.dome[dq2];if(dmm[2]>now)o.dome[dq2]=[+dmm[0].toFixed(2),+dmm[1].toFixed(2),dmm[2]-now,dmm[3]];}o.chg={};for(var ck2 in st.chg||{}){var cv=PUSH.charges(st,ck2,now);o.chg[ck2]=[cv.n,cv.next?cv.next-now:0];}o.shield={};for(var shk in st.shield||{}){var sv=st.shield[shk];if(sv[1]>now)o.shield[shk]=[Math.round(sv[0]),sv[1]-now];}o.drop=L(st.drop);o.slow=st.slow||{};var YO={};YM.forEach(function(k){YO[k]=L(st[k]);});YP.forEach(function(k){var r={};for(var q in st[k]||{}){var v=st[k][q];if(v[1]>now)r[q]=[v[0],v[1]-now];}YO[k]=r;});YO.mb=(st.mobs||[]).map(function(m){return[m.i,m.k,m.team,+m.x.toFixed(2),+m.y.toFixed(2),+(m.a||0).toFixed(2),m.by,m.until-now];});YO.fb=(st.fbz||[]).map(function(f){return[f.i,f.col,f.crit,+f.x0.toFixed(2),+f.y0.toFixed(2),+f.x1.toFixed(2),+f.y1.toFixed(2),+f.x2.toFixed(2),+f.y2.toFixed(2),f.t0-now,f.t1-now,f.t2-now,f.t3-now];});o.y=YO;return o;};
  PUSH.xmirror=function(st,m,now){if(m.pm)st.pmode=m.pm;if(m.esc){st.esc={ph:m.esc.ph,att:m.esc.att,lead:m.esc.lead,res:m.esc.res,l:m.esc.l,lAt:now,ot:m.esc.ot,half:m.esc.half,t0:now-((m.esc.ph===3?PUSH.ESC.sd:m.esc.half)-m.esc.l)};}var B=function(x){var r={};for(var k in x||{})r[k]=now+x[k];return r;};
    if(m.zones)st.zones=m.zones.map(function(z){return{i:z[0],k:z[1],x:z[2],y:z[3],r:z[4],team:z[5],until:now+z[6]};});
    if(m.props)st.props=m.props.map(function(q){return{i:q[0],k:q[1],x:q[2],y:q[3],team:q[4],until:now+q[5],x2:q[6],y2:q[7],by:q[8],bar:q[9],boost:q[10]?now+q[10]:0,hp:q[11]>=0?q[11]:undefined,live:q[12]===1};});
    if(m.hide)st.hide=B(m.hide);if(m.hype)st.hype=B(m.hype);if(m.cue)st.cue=B(m.cue);if(m.dsolo)st.dsolo=B(m.dsolo);if(m.dsh){st.dsh={};for(var dq in m.dsh){var dd=m.dsh[dq];st.dsh[dq]={a:dd[0],hp:dd[1],up:dd[2],brk:dd[3]?now+dd[3]:0,last:0};}}if(m.packs)st.packs=m.packs.map(function(t){return t?now+t:0;});if(m.fb){st.fb={};for(var fq in m.fb)st.fb[fq]={until:now+m.fb[fq],last:now};}if(m.hcut){st.hcut={};for(var hq2 in m.hcut)st.hcut[hq2]=now+m.hcut[hq2];}if(m.dome){st.dome={};for(var dq2 in m.dome){var dmm=m.dome[dq2];st.dome[dq2]=[dmm[0],dmm[1],now+dmm[2],dmm[3]];}}if(m.chg){st.chg={};for(var ck3 in m.chg)st.chg[ck3]={n:m.chg[ck3][0],next:m.chg[ck3][1]?now+m.chg[ck3][1]:0};}if(m.shield){st.shield={};for(var shk in m.shield)st.shield[shk]=[m.shield[shk][0],now+m.shield[shk][1]];}if(m.drop)st.drop=B(m.drop);if(m.slow)st.slow=m.slow;if(m.y){YM.forEach(function(k){st[k]=B(m.y[k]);});YP.forEach(function(k){var r={};for(var q in m.y[k]||{}){var v=m.y[k][q];r[q]=[v[0],now+v[1]];}st[k]=r;});st.mobs=(m.y.mb||[]).map(function(a){return{i:a[0],k:a[1],team:a[2],x:a[3],y:a[4],a:a[5],by:a[6],until:now+a[7]};});if(!st.mobs.length)delete st.mobs;st.fbz=(m.y.fb||[]).map(function(a){return{i:a[0],col:a[1],crit:a[2],x0:a[3],y0:a[4],x1:a[5],y1:a[6],x2:a[7],y2:a[8],t0:now+a[9],t1:now+a[10],t2:now+a[11],t3:now+a[12]};});}};
  /* bots for the new seven: one brain with a few dials. Keeps a range from the nearest seen enemy, uses its moves when they make sense */
  var XBOT={pit:{range:2.4,keep:1},tech:{range:1.8,keep:0.8},drum:{range:2.6,keep:1.5},blade:{range:1.2,keep:0},dj:{range:6,keep:4},key:{range:11,keep:3.5},sing:{range:3.2,keep:2.2},road:{range:2.1,keep:1.2},cond:{range:5,keep:3.5},bnc:{range:1.7,keep:0.6},tort:{range:1.7,keep:0.5},lanc:{range:2.5,keep:0.8},rwar:{range:2.5,keep:0.8},bline:{range:2.2,keep:0.8},skald:{range:2.2,keep:1.5},pulse:{range:6.5,keep:4},ashc:{range:7,keep:5},amend:{range:3.5,keep:3},kiln:{range:6,keep:5},lute:{range:1.9,keep:0.8},pyro:{range:7,keep:3.5},light:{range:8,keep:3.5}};
  function xBot(st,I,id,b,now,acts,skill,t){var cls=st.cls[id],X=XBOT[cls],best=null,bid=null,bd=1e9,near=0;
    foes(st,I,id,now,function(e,q){if(PUSH.hidden(st,e,now))return;var d=Math.hypot(q[0]-b.x,q[1]-b.y)+(e.charAt(0)==="T"&&e.charAt(1)===":"?1.5:0);if(d<4)near++;if(d<bd){bd=d;best=q;bid=e;}},true);   /* turrets count, a bit less eagerly than people */
    var fa=best?Math.atan2(best[1]-b.y,best[0]-b.x):b.face,hp=st.hp[id]/PUSH.maxHp(st,id),cd1=PUSH.cdLeft(st,id,"sp1",now)<=0,cd2=PUSH.cdLeft(st,id,"sp2",now)<=0,sup=(st.sup[id]||0)>=1,R=Math.random,cr=R()<0.25*skill,go=now>(b.atkAt||0);
    var hurtM=null,hv=0.75;if(cls==="cond"||cls==="sing"||cls==="lute")xmates(st,id,now,function(m,q){var f=st.hp[m]/PUSH.maxHp(st,m),d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<(cls==="sing"?PUSH.SONG.r:cls==="lute"?PUSH.LUTE.lute.r+0.3:PUSH.BATON.r)&&f<hv){hv=f;hurtM=q;}});
    /* the Raver heals first, enemy near or not (Brian, Dec 18: she only did anything with an enemy close, and her ring missed you):
       the Glow ring onto the most hurt teammate in reach (aimed at them, at their distance), then glow sticks at whoever's hurt */
    if(cls==="pulse"){var hP=null,hPd=0,hPv=0.9,tkP=null,tkd=0;xmates(st,id,now,function(m,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y),f=st.hp[m]/PUSH.maxHp(st,m);if(d<PUSH.GRING.r-0.3){if(f<hPv){hPv=f;hP=q;hPd=d;}if(!tkP||m.indexOf("bot")!==0){tkP=q;tkd=d;}}});
      var rOn=st.gring&&st.gring[id],rTo=rOn&&rOn.to,rTq=rTo&&st.pos[rTo],rT=hP||tkP,rTd=hP?hPd:tkd;
      var rStale=!rOn||rTo===id||(hP&&rTq&&Math.hypot(rTq[0]-hP[0],rTq[1]-hP[1])>0.5&&hPv<0.6);   /* no ring, on herself, or someone's much worse off */
      if(cd2&&rT&&rStale){acts.push(["sp2",{a:Math.atan2(rT[1]-b.y,rT[0]-b.x),n:Math.round(rTd*10)}]);go=false;cd1=cd2=sup=false;}
      if(go&&hP&&hPd<PUSH.GTOSS.range){b.face=Math.atan2(hP[1]-b.y,hP[0]-b.x);acts.push(["atk",{a:b.face,crit:cr}]);b.atkAt=now+PUSH.GTOSS.cd/Math.max(0.5,skill);go=false;cd1=cd2=sup=false;}}   /* done for this tick: the rest of the choices below are off */
    if(best&&bd<X.range+6){b.face=fa;
      if(cls==="drum"){if(sup&&near>=1)acts.push(["sup",{a:fa}]);else if(cd2&&bd<2.4&&R()<0.3)acts.push(["sp2",{a:fa}]);else if(cd1&&bd<4.5&&bd>2&&R()<0.03*skill)acts.push(["sp1",{a:fa}]);else if(go&&bd<(st.load&&st.load[id]&&st.load[id].w?PUSH.MALLET.r+0.3:7)){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+500/Math.max(0.5,skill);}}
      else if(cls==="blade"){if(cd2&&bd>3&&bd<8&&!PUSH.hidden(st,id,now)&&R()<0.02*skill)acts.push(["sp2",{a:fa}]);else if(sup&&bd<6)acts.push(["sup",{a:fa}]);else if(cd1&&bd>2&&bd<5&&R()<0.05*skill)acts.push(["sp1",{a:fa}]);
        else if(go&&bd<1.6){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:fa,n:b.cmb,crit:cr}]);b.atkAt=now+(b.cmb===3?520:300)/Math.max(0.5,skill);}}
      else if(cls==="dj"){if(sup&&near>=2)acts.push(["sup",{a:fa}]);else if(cd1&&bd<6&&R()<0.03*skill)acts.push(["sp1",{a:fa}]);else if(cd2&&bd<7&&R()<0.05)acts.push(["sp2",{a:fa}]);else if(go&&bd<12){acts.push(["atk",{a:fa+(R()-0.5)*0.2,crit:cr}]);b.atkAt=now+480/Math.max(0.5,skill);}}
      else if(cls==="key"){if(sup&&R()<0.05)acts.push(["sup",{a:fa}]);else if(cd2&&bd<6&&R()<0.03)acts.push(["sp2",{a:fa}]);else if(cd1&&bd<10&&R()<0.03*skill)acts.push(["sp1",{a:fa}]);else if(go&&bd<20){acts.push(["atk",{a:fa+(R()-0.5)*0.08,n:Math.round(50+50*skill*R()),crit:cr}]);b.atkAt=now+1300/Math.max(0.5,skill);}}
      else if(cls==="sing"){var deadM=0;for(var m in st.teams)if(st.teams[m]===t&&st.dead[m]>now)deadM++;if(sup&&deadM>=2)acts.push(["sup",{a:fa}]);else if(cd2&&near>=1&&R()<0.05)acts.push(["sp2",{a:fa}]);else if(cd1&&bd<6&&R()<0.08*skill)acts.push(["sp1",{a:fa}]);else if(go&&hurtM){acts.push(["atk",{a:Math.atan2(hurtM[1]-b.y,hurtM[0]-b.x),crit:cr}]);b.atkAt=now+700/Math.max(0.5,skill);}else if(go&&bd<PUSH.SONG.r-0.2){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+700/Math.max(0.5,skill);}}   /* a hurt teammate in reach: sing at them first */
      else if(cls==="road"){if(sup&&near>=2)acts.push(["sup",{a:fa}]);else if(cd1&&PUSH.charges(st,id,now).n>0&&bd<8&&R()<0.05)acts.push(["sp1",{a:fa}]);else if(cd2&&R()<0.02)acts.push(["sp2",{a:fa}]);else if(go&&bd<2.5){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+560/Math.max(0.5,skill);}}
      else if(cls==="pit"){if(sup&&near>=2&&bd<5)acts.push(["sup",{a:fa}]);else if(cd1&&bd>3&&bd<7&&R()<0.05*skill)acts.push(["sp1",{a:fa}]);else if(cd2&&bd<2.4&&R()<0.12)acts.push(["sp2",{a:fa}]);else if(go&&bd<3.6){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+900/Math.max(0.5,skill);}}
      else if(cls==="tech"){var dv2=st.dsh&&st.dsh[id];var mates=0;xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-b.x,q[1]-b.y)<4)mates++;});
        if(sup&&mates>=2&&near>=2)acts.push(["sup",{a:fa}]);
        else if(bd>3&&bd<9&&(!dv2||(!dv2.up&&dv2.hp>250&&(dv2.brk||0)<now))&&R()<0.08)acts.push(["sh1",{a:fa}]);   /* shield up while closing in */
        else if(dv2&&dv2.up){acts.push(["sha",{a:fa}]);if(bd<2.2||dv2.hp<120||R()<0.01)acts.push(["sh0",{a:fa}]);}
        else if(cd2&&bd>1.8&&bd<5&&R()<0.04*skill)acts.push(["sp2",{a:fa}]);
        else if(go&&bd<2.1){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+600/Math.max(0.5,skill);}}
      else if(cls==="cond"){if(sup&&near>=2)acts.push(["sup",{a:fa}]);else if(cd1&&bd<6&&R()<0.03*skill)acts.push(["sp1",{a:fa}]);}
      else if(YC[cls])yBot(st,I,id,b,now,acts,skill,t,cls,best,bd,near,fa,hp,cd1,cd2,sup,cr,go,hurtM);}
    else if(cls==="lute"&&go&&hurtM){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:Math.atan2(hurtM[1]-b.y,hurtM[0]-b.x),n:b.cmb,heal:1,crit:cr}]);b.atkAt=now+(b.cmb===3?700:330)/Math.max(0.5,skill);}   /* no enemy about: the Bard still heals whoever's hurt next to him (he used to only swing when an enemy was near) */
    if(cls==="cond"&&go){var mx=0,cueT=null;xmates(st,id,now,function(m,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<PUSH.CUE.r&&st.cls[m]!=="cond"){mx++;cueT=q;}});
      if(hurtM){acts.push(["atk",{a:Math.atan2(hurtM[1]-b.y,hurtM[0]-b.x),crit:cr}]);b.atkAt=now+380/Math.max(0.5,skill);}
      else if(cd2&&cueT&&best&&bd<8&&R()<0.05)acts.push(["sp2",{a:Math.atan2(cueT[1]-b.y,cueT[0]-b.x)}]);
      else if(best&&bd<PUSH.BATON.r){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+420/Math.max(0.5,skill);}}
    /* the ranged ones (Keytar, DJ, Conductor) stand on the back edge of the amp, not miles behind it: they used to hang back and the team lost the push */
    var rng=cls==="key"||cls==="cond"||cls==="dj"||cls==="light"||cls==="pyro",off=(t===0?-1:1)*(cls==="cond"?1.6:rng?1.3:1.6),wob=rng?0.6:1.3;
    var ahead=PUSH.at(I,st.cart.d+off),goal=[ahead[0]+Math.sin(now/900+id.length)*wob,ahead[1]+Math.cos(now/1100+id.length)*wob],cpX=PUSH.at(I,st.cart.d),onCart=Math.hypot(b.x-cpX[0],b.y-cpX[1])<PUSH.CART_R-0.5;
    if(best&&bd<X.range+6&&leash(I,st,b,best,bd)){if(bd<X.keep)goal=[b.x-(best[0]-b.x),b.y-(best[1]-b.y)];else if(bd>X.range)goal=rng&&!onCart?ahead:best;else goal=rng&&!onCart?ahead:[b.x,b.y];}   /* in range: shoot from the amp if they can */
    if(cls==="lute"){var hf=null,hfv=0.7;xmates(st,id,now,function(m,q){var f=st.hp[m]/PUSH.maxHp(st,m),d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<9&&f<hfv){hfv=f;hf=q;}});if(hf&&!(best&&bd<1.4&&hp>0.4))goal=[hf[0],hf[1]];}   /* the Bard walks over to the most hurt teammate near him: his heals only reach a couple of tiles */
    goal=[Math.max(1.5,Math.min(I.w-1.5,goal[0])),Math.max(1.5,Math.min(I.h-1.5,goal[1]))];if(I.solid(goal[0],goal[1]))goal=[ahead[0],ahead[1]];
    if(Math.hypot(goal[0]-b.x,goal[1]-b.y)<0.6)return[0,0];
    if(!b.wp||now>(b.wpAt||0)){b.wp=CTF.path(I,b.x,b.y,goal[0],goal[1],false);b.wpAt=now+300;}
    var dx=b.wp[0]-b.x,dy=b.wp[1]-b.y,dd=Math.hypot(dx,dy)||1;if(!(best&&bd<X.range+6))b.face=Math.atan2(dy,dx);return[dx/dd,dy/dd];}
  /* bots for the launch four */
  function yBot(st,I,id,b,now,acts,skill,t,cls,best,bd,near,fa,hp,cd1,cd2,sup,cr,go,hurtM){var R=Math.random,sk=Math.max(0.5,skill);
    if(cls==="bnc"){if(yOn(st,"brawl",id,now)){acts.push(["sha",{a:fa}]);return;}
      if(sup&&bd<2&&near>=1)acts.push(["sup",{a:fa}]);
      else if(yCarrying(st,id,now)){var ta=b.face||fa,bw2=9;for(var k8=0;k8<8;k8++){var a8=k8*Math.PI/4;for(var u8=1;u8<=4;u8+=0.5)if(I.solid(b.x+Math.cos(a8)*u8,b.y+Math.sin(a8)*u8)){if(u8<bw2){bw2=u8;ta=a8;}break;}}if(R()<0.06*skill+0.02)acts.push(["sp1",{a:ta}]);}   /* carrying: throw them at the nearest wall */
      else if(cd1&&!yOn(st,"grabw",id,now)&&bd<3&&R()<0.12*skill)acts.push(["sp1",{a:fa}]);
      else if(cd2&&R()<0.04){var gm=null,gv=0.6;xmates(st,id,now,function(m,q){var f=st.hp[m]/PUSH.maxHp(st,m),d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<PUSH.GUARD.r&&f<gv){gv=f;gm=q;}});if(gm)acts.push(["sp2",{a:Math.atan2(gm[1]-b.y,gm[0]-b.x)}]);}
      else if(go&&bd<PUSH.SHOVE[0].r+0.2){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:fa,n:b.cmb,crit:cr}]);b.atkAt=now+(b.cmb===3?680:300)/sk;}}
    else if(cls==="lute"){var low=0;xmates(st,id,now,function(m,q){if(st.hp[m]/PUSH.maxHp(st,m)<0.45&&Math.hypot(q[0]-b.x,q[1]-b.y)<PUSH.VERSE.r)low++;},true);
      if(sup&&(low>=2||(low>=1&&near>=2)))acts.push(["sup",{a:fa}]);
      else if(cd1&&near>=2&&hp>0.45&&R()<0.06)acts.push(["sp1",{a:fa}]);
      else if(cd2&&bd<PUSH.LULL.r-0.3&&near>=1&&R()<0.05*skill)acts.push(["sp2",{a:fa}]);
      else if(go&&(hurtM||bd<PUSH.LUTE.axe.r+0.2)){b.cmb=(b.cmb||0)%3+1;var heal=hurtM&&(bd>PUSH.LUTE.axe.r||R()<0.65);acts.push(["atk",{a:heal?Math.atan2(hurtM[1]-b.y,hurtM[0]-b.x):fa,n:b.cmb,heal:heal?1:0,crit:cr}]);b.atkAt=now+(b.cmb===3?700:330)/sk;}}
    else if(cls==="pyro"){if(sup&&near>=2&&bd<PUSH.FIN.far)acts.push(["sup",{a:fa,n:Math.round(bd*10)}]);
      else if(cd1&&bd<8&&R()<0.05)acts.push(["sp1",{a:fa,n:Math.round(Math.min(PUSH.PCAN.far,Math.max(0.6,bd-2))*10)}]);
      else if(cd2&&bd<6&&R()<0.03)acts.push(["sp2",{a:fa}]);
      else if(go&&bd<PUSH.CANDLE.range+0.5){acts.push(["atk",{a:fa+(R()-0.5)*0.12,n:10+Math.round(Math.max(PUSH.CANDLE.min,Math.min(PUSH.CANDLE.range,bd-0.6))*10),crit:cr}]);b.atkAt=now+PUSH.CANDLE.cd/sk;}}
    else if(cls==="light"){if(sup&&(near>=2||bd<5)&&R()<0.05)acts.push(["sup",{a:fa}]);
      else if(cd1&&bd<PUSH.SPOT.r-0.3&&R()<0.05*skill)acts.push(["sp1",{a:fa}]);
      else if(cd2&&bd<PUSH.STROBE.far&&R()<0.03)acts.push(["sp2",{a:fa,n:Math.round(bd*10)}]);
      else if(go&&bd<PUSH.LBOLT.range){acts.push(["atk",{a:fa+(R()-0.5)*0.1,crit:cr}]);b.atkAt=now+PUSH.LBOLT.cd/sk;}}
    else if(cls==="skald"){   /* Thunderhorn: the axe-guitar up close, lead lines beyond reach, Harmony on the teammate doing the work, Pick slide in, the Storm solo when 2+ are near */
      if(sup&&near>=2&&bd<3.5)acts.push(["sup",{a:fa}]);
      else if(cd1&&R()<0.04*skill){var hbm=null,hbd=1e9;xmates(st,id,now,function(m,q){if(m===id)return;var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<PUSH.HARM.r&&d<hbd&&PUSH.ROLE[st.cls[m]]!=="heal"){hbd=d;hbm=q;}});if(hbm)acts.push(["sp1",{a:Math.atan2(hbm[1]-b.y,hbm[0]-b.x),n:Math.round(hbd*10)}]);}
      if(acts.length){}else if(cd2&&bd>2.8&&bd<5&&R()<0.04*skill)acts.push(["sp2",{a:fa,n:Math.round(Math.min(PUSH.PSLIDE.len,bd)*10)}]);
      else if(go&&bd<PUSH.SKSW[0].r+0.2){b.skN=(b.skN|0)%3+1;acts.push(["atk",{a:fa,n:b.skN,crit:cr}]);b.atkAt=now+PUSH.SKSW_MS*(b.skN===3?1.9:1)/sk;}
      else if(go&&bd<PUSH.SKB.range){acts.push(["atk",{a:fa+(R()-0.5)*0.1,heal:1,crit:cr}]);b.atkAt=now+PUSH.SKB.cd/sk;}}
    else if(cls==="bline"){   /* Resonator: in close with the 2-swipe loop, Tune up a big hit when someone's right there, Synth dash to close the gap */
      if(sup&&near>=2&&bd<3)acts.push(["sup",{a:fa}]);
      else if(cd2&&bd>2.6&&bd<5.5&&R()<0.05*skill)acts.push(["sp2",{a:fa,n:Math.round(Math.min(PUSH.FDASH.len,bd)*10)}]);
      else if(cd1&&bd<PUSH.TUNE.r&&R()<0.08*skill)acts.push(["sp1",{a:fa,crit:cr}]);
      else if(go&&bd<PUSH.RSW.r+0.2){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+PUSH.RSW.ms/sk;}}
    else if(cls==="pulse"){   /* Raver: keeps the Glow ring on the most hurt teammate in reach (or the tank), tosses glow sticks that heal the team and hurt the enemy, Light trail when the team's moving in, Rave when it's busy */
      var hurtP=null,hpv=0.85,tank=null;xmates(st,id,now,function(m,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y),f=st.hp[m]/PUSH.maxHp(st,m);if(d<PUSH.GRING.r&&f<hpv){hpv=f;hurtP=q;}if(d<PUSH.GRING.r&&PUSH.ROLE&&PUSH.ROLE[st.cls[m]]==="tank")tank=q;});
      var ringOn=st.gring&&st.gring[id],ringT=hurtP||tank,mates=0;xmates(st,id,now,function(m,q){if(Math.hypot(q[0]-b.x,q[1]-b.y)<5)mates++;});
      if(sup&&(near>=2||hpv<0.45))acts.push(["sup",{a:fa}]);
      else if(cd2&&ringT&&(!ringOn||hurtP&&R()<0.3))acts.push(["sp2",{a:Math.atan2(ringT[1]-b.y,ringT[0]-b.x)}]);
      else if(cd1&&mates>=1&&near>=1&&R()<0.03*skill)acts.push(["sp1",{a:fa}]);
      else if(go&&hurtP&&R()<0.6){acts.push(["atk",{a:Math.atan2(hurtP[1]-b.y,hurtP[0]-b.x),crit:cr}]);b.atkAt=now+PUSH.GTOSS.cd/sk;}
      else if(go&&bd<PUSH.GTOSS.range){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+PUSH.GTOSS.cd/sk;}}
    else if(cls==="lanc"||cls==="rwar"){var dl=st.dsh&&st.dsh[id];
      if(dl&&dl.up){acts.push(["sha",{a:fa}]);if(bd<2.6||dl.hp<100||R()<0.02)acts.push(["sh0",{a:fa}]);}
      else if(sup&&near>=2&&bd<PUSH.IMPALE.len-1)acts.push(["sup",{a:fa}]);
      else if(cd2&&bd>2.5&&bd<5&&R()<0.05*skill)acts.push(["sp2",{a:fa}]);
      else if(bd>3&&bd<9&&dl&&dl.hp>250&&(dl.brk||0)<now&&R()<0.06)acts.push(["sh1",{a:fa}]);
      else if(go&&bd<PUSH.LTHR[0].r+0.1){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:fa,n:b.cmb,crit:cr}]);b.atkAt=now+(b.cmb===3?700:360)/sk;}}
    else if(cls==="ashc"){
      if(sup&&near>=2&&bd<PUSH.METEOR.far)acts.push(["sup",{a:fa,n:Math.round(bd*10)}]);
      else if(cd1&&(bd<2.2||hp<0.4&&bd<5)&&R()<0.08*skill)acts.push(["sp1",{a:fa+Math.PI+(R()-0.5),n:45}]);
      else if(cd2&&bd<6&&R()<0.04*skill)acts.push(["sp2",{a:fa,n:Math.round(Math.min(5.5,bd)*10)}]);
      else if(go&&bd<PUSH.ASH.range-1){var big=R()<0.25;acts.push(["atk",{a:fa+(R()-0.5)*0.08,n:big?100:10,crit:cr}]);b.atkAt=now+(big?1400:PUSH.ASH.cd)/sk;}}
    else if(cls==="amend"){var low=null,lh=0.75;xmates(st,id,now,function(m,q){var f2=(st.hp[m]||0)/PUSH.maxHp(st,m);if(f2<lh&&Math.hypot(q[0]-b.x,q[1]-b.y)<PUSH.TETHER.r){lh=f2;low=m;}});
      var la=low&&st.pos[low]?Math.atan2(st.pos[low][1]-b.y,st.pos[low][0]-b.x):fa;
      if(sup&&near>=2)acts.push(["sup",{a:fa}]);
      else if(low&&cd2&&lh<0.4&&R()<0.1)acts.push(["sp2",{a:la}]);
      else if(low&&cd1&&lh<0.6&&R()<0.06)acts.push(["sp1",{a:la,n:Math.round(Math.min(5.5,Math.hypot(st.pos[low][0]-b.x,st.pos[low][1]-b.y))*10)}]);
      else if(go&&(low||bd<PUSH.TETHER.r)){acts.push(["atk",{a:low?la:fa,crit:cr}]);b.atkAt=now+PUSH.TETHER.cd/sk;}}
    else if(cls==="kiln"){
      if(sup&&bd<7)acts.push(["sup",{a:fa}]);
      else if(cd1&&bd<8&&R()<0.08)acts.push(["sp1",{a:fa}]);
      else if(cd2&&bd<8&&R()<0.06)acts.push(["sp2",{a:fa}]);
      else if(go&&bd<PUSH.SPARK2.r){acts.push(["atk",{a:fa,crit:cr}]);b.atkAt=now+PUSH.SPARK2.cd/sk;}}
    else if(cls==="tort"){var shl=yOn(st,"shell",id,now);
      if(sup&&near>=2&&bd<PUSH.ERUPT.r-0.4)acts.push(["sup",{a:fa}]);
      else if(!shl&&cd1&&hp<0.5&&bd<5&&R()<0.05*skill)acts.push(["sp1",{a:fa}]);
      else if(shl){if(hp>0.75&&R()<0.03)acts.push(["sp1",{a:fa}]);}
      else if(cd2&&bd<PUSH.FISS.len-0.5&&R()<0.05*skill)acts.push(["sp2",{a:fa}]);
      else if(go&&bd<PUSH.TFIST[0].r+0.2){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:fa,n:b.cmb,crit:cr}]);b.atkAt=now+(b.cmb===3?720:320)/sk;}}}
  /* taunted bots walk at the Bard and swing at him; blind bots only see what's close */
  PUSH.ybotWrap=function(){var _bat=PUSH.botAt;if(_bat)PUSH.botAt=function(st,I,id,b,now,acts,lv){var cr=PUSH.carrier(st,id,now);if(cr){var q=st.pos[cr];b.x=q[0];b.y=q[1];return[0,0];}return _bat(st,I,id,b,now,acts,lv);};   /* held over the Bouncer's head: you go where he goes */
    var _bot=PUSH.bot;PUSH.bot=function(st,I,id,b,now,acts,skill){var by=PUSH.taunter(st,id,now);
      if(by&&PUSH.alive(st,id,now)&&!PUSH.held(st,id,now)){var q=st.pos[by],dx=q[0]-b.x,dy=q[1]-b.y,d=Math.hypot(dx,dy)||1,fa=Math.atan2(dy,dx),a0=acts.length;_bot(st,I,id,b,now,acts,skill);
        for(var i=a0;i<acts.length;i++)if(acts[i][1])acts[i][1].a=fa;b.face=fa;if(acts.length===a0&&d<2.6&&PUSH.cdLeft(st,id,"atk",now)<=0)acts.push(["atk",{a:fa,n:1}]);return d<1.1?[0,0]:[dx/d,dy/d];}
      return _bot(st,I,id,b,now,acts,skill);};};
  /* the clock: boulders roll, a wall held too long slams by itself, the knocked out come back, the cart moves */
  /* the Bassist landing from The Drop: everyone in the ring round where they come down is hurt and stunned */
  function bassLand(st,I,id,D,now,ev){var U=PUSH.SUP,p=st.pos[id];if(!p||!PUSH.alive(st,id,now))return;ev.push({k:"quake",id:id,x:+p[0].toFixed(2),y:+p[1].toFixed(2),r:D.r,big:D.big});
    enemies(st,id,now,function(e,q){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=D.r){hurt(st,I,id,e,U.dmg,now,ev,1.2,false);if(PUSH.alive(st,e,now)){st.stun[e]=now+U.stun;ev.push({k:"stun",id:e,ms:U.stun});}}});}
  PUSH.tick=function(st,I,now,dt){var ev=[];if(st.win>=0)return ev;
    for(var bdi in st.bdrop||{}){var BD=st.bdrop[bdi];if(now>=BD.at){delete st.bdrop[bdi];bassLand(st,I,bdi,BD,now,ev);}}
    for(var gid in st.guard)if(now-st.guard[gid].at>=PUSH.SLAM.max)ev=ev.concat(PUSH.act(st,I,gid,"g0",now,{a:st.guard[gid].a}));
    for(var bi=st.rocks.length-1;bi>=0;bi--){var bo=st.rocks[bi];if(bo.k!=="bolt")continue;var bx=bo.vx*dt,by=bo.vy*dt,bgone=false;
      for(var bs=0;bs<3&&!bgone;bs++){bo.x+=bx/3;bo.y+=by/3;bo.go+=Math.hypot(bx,by)/3;
        enemies(st,bo.by,now,function(e,q){if(bgone||bo.hit[e]||st.teams[e]===bo.team)return;if(Math.hypot(q[0]-bo.x,q[1]-bo.y)<PUSH.BOLT.r+0.3){bo.hit[e]=1;var kp=st.pos[bo.by];st.pos[bo.by]=[bo.x-bo.vx*0.05,bo.y-bo.vy*0.05,now];hurt(st,I,bo.by,e,bo.dmg,now,ev,0,!!bo.crit);if(kp)st.pos[bo.by]=kp;else delete st.pos[bo.by];if(!bo.pierce)bgone=true;}});}
      if(bgone||I.solid(bo.x,bo.y)||bo.go>PUSH.BOLT.range){ev.push({k:"fizz",i:bo.i,x:+bo.x.toFixed(2),y:+bo.y.toFixed(2),h:2});st.rocks.splice(bi,1);}}
    for(var bid in st.beam||{}){var bm=st.beam[bid],bp=st.pos[bid];if(!bp||!PUSH.alive(st,bid,now)||now-bm.at>=PUSH.BEAM.max){ev=ev.concat(PUSH.act(st,I,bid,"b0",now,{a:bm.a}));if(st.beam[bid]){delete st.beam[bid];pcd(st,bid,"sp2",now+PUSH.BEAM.cd);}continue;}
      if(now-bm.last<PUSH.BEAM.tickMs)continue;var span=(now-bm.last)/1000;bm.last=now;var dps=PUSH.beamDps(now-bm.at),ca=Math.cos(bm.a),sa=Math.sin(bm.a),L=PUSH.BEAM.range;
      for(var u=0.5;u<L;u+=0.5)if(I.solid(bp[0]+ca*u,bp[1]+sa*u)){L=u;break;}bm.len=L;
      enemies(st,bid,now,function(e,q){var dx=q[0]-bp[0],dy=q[1]-bp[1],along=dx*ca+dy*sa,off=Math.abs(-dx*sa+dy*ca);if(along>0&&along<L&&off<PUSH.BEAM.w)hurt(st,I,bid,e,dps*span,now,ev,0,dps>=PUSH.BEAM.d1*0.95);});}
    for(var ni=st.rocks.length-1;ni>=0;ni--){var nr=st.rocks[ni];if(nr.k!=="note"&&nr.k!=="heal")continue;   /* the Bard's notes: they curve onto their target */
      var tq=nr.tgt&&st.pos[nr.tgt],ok=tq&&PUSH.alive(st,nr.tgt,now)&&now-tq[2]<PUSH.FRESH_MS,V2=nr.k==="heal"?PUSH.HEAL.v:PUSH.NOTE.v;
      if(ok){var dx=tq[0]-nr.x,dy=tq[1]-nr.y-0.2,dd=Math.hypot(dx,dy)||1,turn=Math.min(1,dt*(nr.k==="heal"?5:7));nr.vx+=(dx/dd*V2-nr.vx)*turn;nr.vy+=(dy/dd*V2-nr.vy)*turn;
        if(dd<0.55){if(nr.k==="heal")heal(st,nr.by,nr.tgt,nr.amt,now,ev);else{var kp=st.pos[nr.by];st.pos[nr.by]=[nr.x-nr.vx*0.05,nr.y-nr.vy*0.05,now];hurt(st,I,nr.by,nr.tgt,nr.dmg,now,ev,0,!!nr.crit);if(kp)st.pos[nr.by]=kp;else delete st.pos[nr.by];}st.rocks.splice(ni,1);continue;}}
      nr.x+=nr.vx*dt;nr.y+=nr.vy*dt;nr.go+=Math.hypot(nr.vx,nr.vy)*dt;
      if(now-nr.t0>PUSH.NOTE.life||(!ok&&nr.go>PUSH.NOTE.range)||I.solid(nr.x,nr.y+0.3)){ev.push({k:"fizz",i:nr.i,x:+nr.x.toFixed(2),y:+nr.y.toFixed(2),h:nr.k==="heal"?1:0});st.rocks.splice(ni,1);}}
    for(var ri=st.rocks.length-1;ri>=0;ri--){var r=st.rocks[ri];if(r.k&&r.k!=="rock")continue;var sx=r.vx*dt,sy=r.vy*dt,gone=false;r.x+=sx;r.y+=sy;r.go+=Math.hypot(sx,sy);
      if(I.solid(r.x,r.y)||r.go>PUSH.ROCK.range){ev.push({k:"crumble",i:r.i,x:+r.x.toFixed(2),y:+r.y.toFixed(2)});st.rocks.splice(ri,1);continue;}
      enemies(st,r.by,now,function(e,q){if(gone||st.teams[e]===r.team)return;if(Math.hypot(q[0]-r.x,q[1]-r.y)<PUSH.ROCK.r+0.35){gone=true;var keep=st.pos[r.by];st.pos[r.by]=[r.x-r.vx*0.05,r.y-r.vy*0.05,now];hurt(st,I,r.by,e,PUSH.ROCK.dmg,now,ev,0,false);st.pos[r.by]=keep;yTimed(st,"sslow",e,now+PUSH.ROCK.slowMs);ev.push({k:"sslow",id:e,ms:PUSH.ROCK.slowMs});}});
      if(gone){ev.push({k:"crumble",i:r.i,x:+r.x.toFixed(2),y:+r.y.toFixed(2)});st.rocks.splice(ri,1);}}
    for(var did in st.dead)if(st.dead[did]<=now){delete st.dead[did];st.hp[did]=PUSH.maxHp(st,did);delete st.pos[did];ev.push({k:"spawn",id:did});}
    for(var sid in st.teams)if(PUSH.alive(st,sid,now))st.sup[sid]=Math.min(1,(st.sup[sid]||0)+dt*PUSH.SUP.passive*supMul(st,sid));
    for(var hid in st.pos){if(!PUSH.alive(st,hid,now))continue;var hq=st.pos[hid];if(now-hq[2]>PUSH.FRESH_MS||!PUSH.inHome(I,st,hid,hq[0],hq[1]))continue;var hmx=PUSH.maxHp(st,hid);if(st.hp[hid]<hmx)st.hp[hid]=Math.min(hmx,st.hp[hid]+PUSH.HOME_HEAL*dt);}   /* your team's room heals you fast */
    ev=PUSH.xtick(st,I,now,dt,ev);
    /* the cart */
    var C=st.cart,cp=PUSH.at(I,C.d),na=0,nd=0,pushers=[];
    for(var id in st.pos){var q=st.pos[id];if(now-q[2]>PUSH.FRESH_MS||!PUSH.alive(st,id,now))continue;if(Math.hypot(q[0]-cp[0],q[1]-cp[1])>PUSH.CART_R)continue;statAdd(st,"amp",id,dt);if(st.teams[id]===0){na++;pushers.push(id);}else nd++;}
    /* tug of war: RED pushes it toward BLUE's end (up the track), BLUE pushes it back toward RED's end. Whoever is alone by it moves it */
    var was=C.s,np=na?na:nd,sp=PUSH.CART_V*Math.min(1.45,1+0.15*(np-1))*dt*(st.vibe&&st.vibe.k==="chorus"?PUSH.VIBE.chorus:1);   /* the chorus: the amp rolls faster */
    if(na&&nd)C.s="contest";
    else if(na){C.s="red";C.last=now;C.d=Math.min(I.len,C.d+sp);}
    else if(nd){C.s="blue";C.last=now;C.d=Math.max(0,C.d-sp);}
    else C.s="idle";
    /* the last stand (Brian, Dec 10): a team can't lose the push while one of them is alive in the amp's circle at their own end; it stops just short */
    if(C.d>I.len-PUSH.HOLD_D||C.d<PUSH.HOLD_D){var hT=C.d>I.len/2?1:0,ep=PUSH.at(I,hT?I.len:0),held=false;
      for(var hid2 in st.pos){if(st.teams[hid2]!==hT||!PUSH.alive(st,hid2,now))continue;var hq2=st.pos[hid2];if(now-hq2[2]>PUSH.FRESH_MS)continue;if(Math.hypot(hq2[0]-ep[0],hq2[1]-ep[1])<=PUSH.CART_R+0.3){held=true;break;}}
      if(held){var lim=PUSH.HOLD_D;if(hT&&C.d>I.len-lim){C.d=I.len-lim;C.s="contest";}else if(!hT&&C.d<lim){C.d=lim;C.s="contest";}if(!C.held){C.held=1;ev.push({k:"hold",t:hT});}}else C.held=0;}
    if(na&&!nd||nd&&!na)for(var pid2 in st.pos){var q2=st.pos[pid2];if(now-q2[2]>PUSH.FRESH_MS||!PUSH.alive(st,pid2,now)||Math.hypot(q2[0]-cp[0],q2[1]-cp[1])>PUSH.CART_R)continue;st.score[pid2]=(st.score[pid2]||0)+dt*12;}
    if(was!==C.s&&(C.s==="contest"||((C.s==="red"||C.s==="blue")&&was!=="idle")))ev.push({k:"cart",s:C.s});
    /* crossing the middle is news */
    var side=C.d>C.mid+0.5?0:C.d<C.mid-0.5?1:-1;if(side>=0&&side!==C.side){C.side=side;ev.push({k:"half",t:side});}
    if(C.d>=I.len-0.01){st.win=0;ev.push({k:"win",t:0});}else if(C.d<=0.01){st.win=1;ev.push({k:"win",t:1});}
    return ev;};
  /* the time ran out with the cart short of the end: the defenders win */
  /* overtime (Brian, Dec 10): when the time runs out, the team that's behind keeps the game going for as long as they're on the amp
     (a short grace if they step off, 45 s at most). Push it over the middle and they're ahead; then it's the other team that has to get on it.
     timeUp(st, I, now, dt, noTick): with I and dt it keeps the game running (it ticks it unless noTick: the caller ticks it itself) */
  PUSH.OT={grace:3000,max:120000};   /* overtime (Brian, Dec 13; 3 s since Dec 15): off the amp, the team behind has 3 s (a bar shows it) to get back on; on it, it runs till they die or push it over the middle, which wins it */PUSH.HOLD_D=0.6;
  PUSH.timeUp=function(st,I,now,dt,noTick){if(st.win>=0)return[];var C=st.cart,m=C.mid!==undefined?C.mid:36,lead=C.d>m+0.05?0:C.d<m-0.05?1:2;
    if(I&&dt!=null){now=now||Date.now();var trail=lead===2?(C.s==="red"||C.s==="blue"||C.s==="contest"):(C.s==="contest"||(lead===0?C.s==="blue":C.s==="red"));
      if(!st.ot){if(trail){st.ot={t0:now,last:now,tr:1,lead0:lead};var e0=[{k:"ot",t:lead}];return noTick?e0:e0.concat(PUSH.tick(st,I,now,dt));}}
      else{if(lead!==2&&st.ot.lead0!==2&&lead!==st.ot.lead0){delete st.ot;st.win=lead;return[{k:"win",t:lead,d:+(C.d-m).toFixed(1),ot:1}];}   /* the comeback: over the middle in overtime wins it */
        st.ot.tr=trail?1:0;if(trail)st.ot.last=now;if((trail||now-st.ot.last<PUSH.OT.grace)&&now-st.ot.t0<PUSH.OT.max){var ev=noTick?[]:PUSH.tick(st,I,now,dt);if(st.win>=0)delete st.ot;return ev;}}}
    delete st.ot;st.win=lead;return[{k:"win",t:st.win,d:+(C.d-m).toFixed(1)}];};   /* song over (and no overtime): whoever has it on the other team's side wins; dead centre is a draw */   /* song over: whoever has it on the other team's side wins; dead centre is a draw */
  /* what the server sends everyone (times as ms left, so clocks don't matter) */
  /* the scoreboard: a KO is a death for the one who went down and a kill for whoever landed it. An assist goes to everyone else
     on the killer's team who hurt the fallen player in the last 10 s, and to any healer who healed the killer in the last 10 s */
  PUSH.ASSIST_MS=10000;
  /* overtime's bar: ms left before the team ahead wins (null: no overtime; -1: the team behind is on the amp, it's held) */
  PUSH.otLeft=function(st,now){var o=st&&st.ot;if(!o)return null;if(o.l!==undefined)return o.l;return o.tr?-1:Math.max(0,PUSH.OT.grace-((now||Date.now())-o.last));};
  PUSH.tally=function(st,id,by,now){st.deaths=st.deaths||{};st.ast=st.ast||{};st.deaths[id]=(st.deaths[id]||0)+1;var got={},W=PUSH.ASSIST_MS,tb=st.teams[by];
    var hb=st.hitBy&&st.hitBy[id];if(hb)for(var a in hb)if(a!==by&&a!==id&&now-hb[a]<=W&&st.teams[a]===tb)got[a]=1;
    var hl=st.healBy&&st.healBy[by];if(hl)for(var h in hl)if(h!==by&&now-hl[h]<=W&&st.teams[h]===tb)got[h]=1;
    for(var g in got)st.ast[g]=(st.ast[g]||0)+1;if(st.hitBy)delete st.hitBy[id];};
  function rndMap(m){var o={};for(var k in m||{})o[k]=Math.round(m[k]);return o;}
  PUSH.pub=function(st,now){var o={uh:st.unholy?1:0,teams:st.teams,cls:st.cls,hp:st.hp,sup:{},dead:{},stun:{},guard:{},cart:{d:+st.cart.d.toFixed(2),cp:st.cart.cp,s:st.cart.s},rocks:st.rocks.map(function(r){return[r.i,+r.x.toFixed(2),+r.y.toFixed(2),+r.vx.toFixed(2),+r.vy.toFixed(2),Math.max(0,XK.indexOf(r.k||"rock")),r.tgt||(r.k==="mic"||r.k==="stick"?r.by:0),r.crit?1:0,r.pierce?1:0,r.big||r.back?1:0,r.hand===undefined?2:r.hand];}),score:{},load:st.load||{},swapReq:st.swapReq||{},botWant:st.botWant||{},orch:(st.orch||[]).map(function(o2){return[o2.i,+o2.x.toFixed(2),+o2.y.toFixed(2),o2.r,o2.until-now,o2.team];}),kos:st.kos,dth:st.deaths||{},ast:st.ast||{},stat:st.stat?{dmg:rndMap(st.stat.dmg),heal:rndMap(st.stat.heal),amp:rndMap(st.stat.amp)}:null,win:st.win,cd:{},fast:{},dance:{},ot:st.ot?{l:st.ot.tr?-1:Math.max(0,PUSH.OT.grace-(now-st.ot.last)),t:st.ot.lead0}:null};
    for(var f in st.fast||{})if(st.fast[f]>now)o.fast[f]=st.fast[f]-now;o.beam={};for(var bq in st.beam||{})o.beam[bq]=[+st.beam[bq].a.toFixed(2),now-st.beam[bq].at,+(st.beam[bq].len||PUSH.BEAM.range).toFixed(1)];o.solo={};for(var so in st.solo||{})if(st.solo[so]>now)o.solo[so]=st.solo[so]-now;for(var dz in st.dance||{})if(st.dance[dz]>now)o.dance[dz]=st.dance[dz]-now;
    for(var k in st.sup)o.sup[k]=+st.sup[k].toFixed(3);for(var d in st.dead)o.dead[d]=Math.max(0,st.dead[d]-now);for(var s in st.stun)if(st.stun[s]>now)o.stun[s]=st.stun[s]-now;
    for(var g in st.guard)o.guard[g]=+st.guard[g].a.toFixed(2);for(var sc in st.score)o.score[sc]=Math.round(st.score[sc]);
    for(var c in st.cd){var cc=st.cd[c],oc={};for(var ck in cc)if(cc[ck]>now)oc[ck]=cc[ck]-now;o.cd[c]=oc;}return PUSH.xpub(st,now,o);};
  /* ...and a phone copies it in */
  /* Ultimates (Brian, Dec 6): every ult is stronger and lasts longer (x1.25 damage / healing / duration), and takes 50% longer to charge */
  (function(){var U=1.25;["SUP","PARTY","SOLO","DSOLO","WALTZ","DROP","GLISS","DIVE","WOD","DOME","ORCH","BRAWL","VERSE","FIN","BLACK"].forEach(function(k){var o=PUSH[k];if(!o)return;["dmg","heal","tdmg","big","dps"].forEach(function(f){if(typeof o[f]==="number")o[f]=Math.round(o[f]*U);});if(typeof o.ms==="number")o.ms=Math.round(o.ms*U);if(k==="BRAWL"&&typeof o.stun==="number")o.stun=Math.round(o.stun*1.15);});
    PUSH.SUP.per=Math.round(PUSH.SUP.per*1.5);PUSH.SUP.passive=PUSH.SUP.passive/1.5;})();
  /* Shots leave from the weapon's tip (Brian): the client sends where its weapon tip is (mx, my: tiles from the player, at
     shot height), and any projectile this move makes starts there instead of the player's middle (never through a wall) */
  (function(){var _act=PUSH.act;PUSH.act=function(st,I,id,a,now,o){var n0=st.rid||0,ev=_act.apply(this,arguments);
    if(o&&(o.mx||o.my)&&st.pos[id]&&st.rocks){var mx=+o.mx||0,my=+o.my||0,L=Math.hypot(mx,my),p=st.pos[id];if(L>1.4){mx*=1.4/L;my*=1.4/L;}
      if(isFinite(mx)&&isFinite(my)&&!(I.solid&&(I.solid(p[0]+mx,p[1]+my)||I.solid(p[0]+mx/2,p[1]+my/2)))){st.rocks.forEach(function(r){if(r.by===id&&r.i>n0&&!r.mzd){r.x+=mx;r.y+=my;r.mzd=1;}});(st.fbz||[]).forEach(function(z){if(z.by===id&&z.i>n0&&!z.mzd){z.x0+=mx;z.y0+=my;z.mzd=1;}});}}
    return ev;};})();
  PUSH.mirror=function(st,m,now){if(m.uh!==undefined)st.unholy=!!m.uh;if(m.teams)st.teams=m.teams;if(m.stat)st.stat=m.stat;if(m.cls)st.cls=m.cls;if(m.hp)st.hp=m.hp;if(m.sup)st.sup=m.sup;if(m.load)st.load=m.load;if(m.swapReq)st.swapReq=m.swapReq;if(m.botWant)st.botWant=m.botWant;if(m.orch)st.orch=m.orch.length?m.orch.map(function(o2){return{i:o2[0],x:o2[1],y:o2[2],r:o2[3],until:now+o2[4],team:o2[5]};}):undefined;if(m.kos)st.kos=m.kos;if(m.dth)st.deaths=m.dth;if(m.ast)st.ast=m.ast;if(m.score)st.score=m.score;if(m.win!==undefined)st.win=m.win;
    if(m.dead){st.dead={};for(var d in m.dead)st.dead[d]=now+m.dead[d];}if(m.stun){st.stun={};for(var s in m.stun)st.stun[s]=now+m.stun[s];}
    if(m.guard){st.guard={};for(var g in m.guard)st.guard[g]={a:m.guard[g],at:now};}
    if(m.cart){st.cart.d=m.cart.d;st.cart.cp=m.cart.cp;st.cart.s=m.cart.s;}
    if(m.rocks)st.rocks=m.rocks.map(function(r){return{i:r[0],x:r[1],y:r[2],vx:r[3],vy:r[4],go:0,k:XK[r[5]]||"rock",tgt:(r[5]===1||r[5]===2)?r[6]||null:null,by:r[6]||null,crit:r[7],pierce:r[8],big:r[9],back:r[9],hand:r[10]===0||r[10]===1?r[10]:undefined};});
    if(m.beam){st.beam={};for(var bq in m.beam)st.beam[bq]={a:m.beam[bq][0],at:now-m.beam[bq][1],len:m.beam[bq][2]};}if(m.solo){st.solo={};for(var so in m.solo)st.solo[so]=now+m.solo[so];}
    if(m.fast){st.fast={};for(var f in m.fast)st.fast[f]=now+m.fast[f];}if(m.dance){st.dance={};for(var dz in m.dance)st.dance[dz]=now+m.dance[dz];}
    if(m.cd){st.cd={};for(var c in m.cd){var oc={};for(var ck in m.cd[c])oc[ck]=now+m.cd[c][ck];st.cd[c]=oc;}}PUSH.xmirror(st,m,now);};
  /* ---- the song drives the map (Dec 2026). The room's music tells the rules which part is playing (song-part: intro,
     verse, chorus, solo, bridge, breakdown, finale, outro). In the chorus the amp rolls faster; the drop (a breakdown
     going into a chorus or the finale, or the finale starting) sends a shockwave out from the amp that throws everyone
     back; through the finale, fireworks rain round the amp (a warning ring, then a bang that hurts anyone in it, either
     team; the stage never finishes anyone off). st.vibe = {k, at, prev}; st.shells = [{i, x, y, at}] */
  PUSH.VIBE={chorus:1.3,drop:{r:3.6,kb:2.4,dmg:12,stun:350},shell:{every:1300,warn:1100,r:1.25,dmg:24,near:5.5}};
  function vHurt(st,I,id,dmg,now,ev,ox,oy,kb){if(!PUSH.alive(st,id,now))return;var q=st.pos[id];if(!q)return;dmg=Math.min(Math.round(dmg),Math.max(0,st.hp[id]-1));   /* the stage can't KO you */
    if(dmg>0){st.hp[id]-=dmg;ev.push({k:"hit",id:id,by:"",d:dmg,crit:0,x:+q[0].toFixed(2),y:+q[1].toFixed(2)});}
    if(kb){var dx=q[0]-ox,dy=q[1]-oy,dd=Math.hypot(dx,dy)||1;(st.kbq=st.kbq||{})[id]=[dx/dd*kb,dy/dd*kb,now];ev.push({k:"kb",id:id,x:+(dx/dd*kb).toFixed(2),y:+(dy/dd*kb).toFixed(2)});}}
  PUSH.setPart=function(st,I,k,now){k=String(k||"");var was=st.vibe?st.vibe.k:"";if(k===was)return [];st.vibe={k:k,at:now,prev:was};var ev=[{k:"vibe",p:k,prev:was}];
    if(I&&((k==="finale")||((k==="chorus")&&was==="breakdown"))){var D=PUSH.VIBE.drop,cp=PUSH.at(I,st.cart.d);ev.push({k:"drop",x:+cp[0].toFixed(2),y:+cp[1].toFixed(2),r:D.r});
      for(var id in st.pos){var q=st.pos[id];if(now-q[2]>PUSH.FRESH_MS||Math.hypot(q[0]-cp[0],q[1]-cp[1])>D.r)continue;vHurt(st,I,id,D.dmg,now,ev,cp[0],cp[1],D.kb);if(PUSH.alive(st,id,now))st.stun[id]=Math.max(st.stun[id]||0,now+D.stun);}}
    if(k!=="finale")st.shells=[];return ev;};
  function vtick(st,I,now,ev){var v=st.vibe;if(!v||v.k!=="finale"){if(st.shells&&st.shells.length)st.shells=[];return;}var S=PUSH.VIBE.shell;st.shells=st.shells||[];
    if(!st.shellAt||now>=st.shellAt){st.shellAt=now+S.every;var cp=PUSH.at(I,st.cart.d);for(var tr=0;tr<8;tr++){var a=((now*7919+tr*104729)%6283)/1000,r=1+((now*31+tr*977)%1000)/1000*(S.near-1),x=cp[0]+Math.cos(a)*r,y=cp[1]+Math.sin(a)*r;if(I.solid&&I.solid(x,y))continue;st.shells.push({i:(st.rid=(st.rid||0)+1),x:+x.toFixed(2),y:+y.toFixed(2),at:now+S.warn});break;}}
    st.shells=st.shells.filter(function(sh){if(sh.at>now)return true;ev.push({k:"bang",x:sh.x,y:sh.y,r:S.r});for(var id in st.pos){var q=st.pos[id];if(now-q[2]>PUSH.FRESH_MS||Math.hypot(q[0]-sh.x,q[1]-sh.y)>S.r)continue;vHurt(st,I,id,S.dmg,now,ev,sh.x,sh.y,0.8);}return false;});}
  var _vTick=PUSH.tick;PUSH.tick=function(st,I,now,dt){var ev=_vTick.apply(this,arguments)||[];try{vtick(st,I,now,ev);}catch(e){}return ev;};
  /* ---- ESCORT (a true push map, Brian Dec 16: Sunken Reef). Not a tug of war: one team attacks and pushes the amp from its own
     end all the way down the line while the other defends (defenders on the amp only stop it, they can't push it back), on a clock.
     Then they swap. Both made it: SUDDEN DEATH, everyone fresh, 30 s of tug of war with the amp starting deep in the slower team's
     half (the faster team's head start). One made it: they win. Neither: whoever got it further wins (a tie: sudden death from
     the middle). Past the half's clock the attackers keep it going while they're on the amp (3 s to get back on).
     st.esc = {ph: 1 (RED attacks) / 2 (BLUE attacks) / 3 (sudden death) / 4 (over), att, t0, half, res: [{done, ms, dist}, ...], lead, ot} */
  PUSH.PMODES={tug:"Tug of war",escort:"Escort"};PUSH.MAPNAMES=["Quarry Run","Deep Shaft","Sunken Reef"];
  /* the length of a game by mode (Brian, Dec 16): tug of war 4 min, escort 5 (two halves + sudden death); a match's own length is the tug of war one */
  PUSH.lenFor=function(mode,base){base=base||240000;return mode==="escort"?base+60000:base;};
  PUSH.ESC={half:120000,sd:30000,grace:3000,start:0.3,sdAt:0.25,otMax:60000};
  PUSH.escHalf=function(st){var g=+st.gameMs||0;return g?Math.max(45000,Math.min(150000,Math.round((g-PUSH.ESC.sd-5000)/2))):PUSH.ESC.half;};
  function escFresh(st,now,ev){for(var id in st.teams){delete st.dead[id];delete st.stun[id];if(st.guard)delete st.guard[id];st.hp[id]=PUSH.maxHp(st,id);delete st.pos[id];ev.push({k:"spawn",id:id});}st.rocks=[];if(st.zones)st.zones=[];}
  function escProg(I,C,att){return att===0?C.d:I.len-C.d;}
  function escNext(st,I,now,ev){var E=st.esc,C=st.cart,r0=E.res[0],r1=E.res[1];
    if(E.ph===1){E.ph=2;E.att=1;E.t0=now;delete E.ot;C.d=I.len-PUSH.ESC.start;C.s="idle";escFresh(st,now,ev);ev.push({k:"esc",ph:2,att:1,res:E.res});return;}
    var w=-1,sd=-1;if(r0.done&&r1.done)sd=r0.ms<r1.ms?0:r1.ms<r0.ms?1:2;else if(r0.done)w=0;else if(r1.done)w=1;else w=r0.dist>r1.dist+0.05?0:r1.dist>r0.dist+0.05?1:-2;
    if(w===-2)sd=2;
    if(w>=0){E.ph=4;st.win=w;ev.push({k:"win",t:w,esc:1,res:E.res});return;}
    /* sudden death: the faster team's amp starts in the slower team's half (a tie: the middle) */
    E.ph=3;E.lead=sd;E.t0=now;delete E.ot;C.d=sd===0?I.len*(1-PUSH.ESC.sdAt):sd===1?I.len*PUSH.ESC.sdAt:I.len/2;C.mid=I.len/2;C.side=C.d>C.mid+0.5?0:C.d<C.mid-0.5?1:-1;C.s="idle";escFresh(st,now,ev);ev.push({k:"esc",ph:3,lead:sd,res:E.res});}
  var _eTick=PUSH.tick;PUSH.tick=function(st,I,now,dt){if(!I||st.pmode!=="escort")return _eTick.apply(this,arguments);
    var C=st.cart,E=st.esc;if(!E){E=st.esc={ph:1,att:0,t0:now,half:PUSH.escHalf(st),res:[null,null]};C.d=PUSH.ESC.start;C.mid=I.len/2;C.s="idle";}
    if(E.ph>=4||st.win>=0)return[];
    if(E.ph===3){var ev3=_eTick.apply(this,arguments)||[];if(st.win<0&&now-E.t0>=PUSH.ESC.sd){var m3=I.len/2,ld=C.d>m3+0.05?0:C.d<m3-0.05?1:E.lead;if(ld===2||ld===undefined)ld=C.d>=m3?0:1;st.win=ld;ev3.push({k:"win",t:ld,esc:1,sd:1});}if(st.win>=0)E.ph=4;return ev3;}
    var att=E.att,fwd=att===0?1:-1,d0=C.d,mid0=C.mid;C.mid=-1e9;   /* no "over the middle" news in an attack */
    var ev=_eTick.apply(this,arguments)||[];C.mid=mid0;
    ev=ev.filter(function(e){return e.k!=="half"&&e.k!=="win"&&e.k!=="hold";});st.win=-1;
    if((C.d-d0)*fwd<0){C.d=d0;C.s="held";}   /* the defenders alone on it: it stops, it doesn't roll back */
    var aCol=att===0?"red":"blue",onIt=C.s===aCol||C.s==="contest",el=now-E.t0,done=att===0?C.d>=I.len-0.05:C.d<=0.05;
    if(done){E.res[att]={done:1,ms:Math.round(el),dist:+I.len.toFixed(2)};ev.push({k:"escdone",t:att,ms:Math.round(el)});escNext(st,I,now,ev);return ev;}
    if(el>=E.half){if(onIt&&el<E.half+PUSH.ESC.otMax)E.ot=now;   /* overtime: as long as the attackers are on the amp (3 s to get back on) */
      if(!onIt&&(!E.ot||now-E.ot>PUSH.ESC.grace)){E.res[att]={done:0,ms:E.half,dist:+escProg(I,C,att).toFixed(2)};ev.push({k:"escstop",t:att,dist:E.res[att].dist});escNext(st,I,now,ev);}}
    return ev;};
  /* the song ending doesn't end an escort game: its own clocks do */
  var _eUp=PUSH.timeUp;PUSH.timeUp=function(st,I,now,dt,noTick){if(I&&st.pmode==="escort"&&st.win<0){if(dt==null){if(!st.esc||st.esc.ph<4){var C=st.cart,m=I.len/2;st.win=C.d>m?0:1;return[{k:"win",t:st.win,esc:1}];}return[];}return noTick?[]:PUSH.tick(st,I,now||Date.now(),dt);}return _eUp.apply(this,arguments);};
  PUSH.escLeft=function(st,now){var E=st&&st.esc;if(!E||E.ph>=4)return null;if(E.l!==undefined)return Math.max(0,E.l-((now||Date.now())-(E.lAt||0)));return Math.max(0,(E.ph===3?PUSH.ESC.sd:E.half)-((now||Date.now())-E.t0));};
  var _vPub=PUSH.pub;PUSH.pub=function(st,now){var o=_vPub.apply(this,arguments);if(st.vibe)o.vb=[st.vibe.k,st.vibe.prev||""];if(st.shells&&st.shells.length)o.vs=st.shells.map(function(q){return[q.i,q.x,q.y,Math.max(0,q.at-now)];});return o;};
  var _vMir=PUSH.mirror;PUSH.mirror=function(st,m,now){_vMir.apply(this,arguments);if(m.vb)st.vibe={k:m.vb[0],prev:m.vb[1],at:st.vibe&&st.vibe.k===m.vb[0]?st.vibe.at:now};else if(m.cart)st.vibe=null;st.shells=(m.vs||[]).map(function(q){return{i:q[0],x:q[1],y:q[2],at:now+q[3]};});};
  /* a bot's turn (server bots and practice dancers): b = {x, y, face(angle), wp, wpAt, cmb, atkAt, gAt, rockAt}. Returns
     [mx, my] (a direction to walk, length 0..1) and pushes any moves it makes onto acts as [a, opts] */
  /* practice difficulty for bots: [skill, speed, aim wobble (radians), chance to hesitate]. Expert is the bots as they are now */
  PUSH.BOTLV=[[0.3,0.74,0.38,0.35],[0.42,0.82,0.22,0.18],[0.56,0.88,0.11,0.07],[0.7,0.92,0,0]];
  PUSH.botAt=function(st,I,id,b,now,acts,lv){var L=PUSH.BOTLV[Math.max(0,Math.min(3,lv|0))],mv=PUSH.bot(st,I,id,b,now,acts,L[0]);
    if(L[2]||L[3]){for(var i=acts.length-1;i>=0;i--){var o=acts[i][1];if(L[3]&&acts[i][0]!=="atk"&&Math.random()<L[3]){acts.splice(i,1);continue;}if(o&&typeof o.a==="number")o.a+=(Math.random()+Math.random()-1)*L[2];}}   /* lower levels aim worse and sometimes don't use a spell when they could */
    return[mv[0]*L[1],mv[1]*L[1]];};
  PUSH.bot=function(st,I,id,b,now,acts,skill){skill=skill===undefined?0.8:skill;var t=PUSH.teamOf(st,id);if(!PUSH.alive(st,id,now)||PUSH.held(st,id,now))return[0,0];
    if(I.packs&&st.hp[id]<PUSH.maxHp(st,id)*0.35){var pkB=null,pkD=9;I.packs.forEach(function(pk,pi){if(((st.packs||[])[pi]||0)>now)return;var d=Math.hypot(pk[0]-b.x,pk[1]-b.y);if(d<pkD){pkD=d;pkB=pk;}});   /* hurt: go for a health pack if one's close */
      if(pkB){if(!b.pwp||now>(b.pwpAt||0)){b.pwp=CTF.path(I,b.x,b.y,pkB[0],pkB[1],false);b.pwpAt=now+300;}var pdx=b.pwp[0]-b.x,pdy=b.pwp[1]-b.y,pdd=Math.hypot(pdx,pdy)||1;b.face=Math.atan2(pdy,pdx);return[pdx/pdd,pdy/pdd];}}
    if(st.cls[id]==="bard")return bardBot(st,I,id,b,now,acts,skill,t);
    var sl0=st.slid&&st.slid[id];if(sl0&&sl0[2]>(b.slSeen||0)){b.slSeen=sl0[2];b.x=sl0[0];b.y=sl0[1];b.wp=null;}   /* moved by a dash, a warp or an encore */
    if(st.cls[id]==="shred")return shredBot(st,I,id,b,now,acts,skill,t);
    if(NEWC[st.cls[id]])return xBot(st,I,id,b,now,acts,skill,t);
    var sl2=st.slid&&st.slid[id];if(sl2&&sl2[2]>(b.slSeen||0)){b.slSeen=sl2[2];b.x=sl2[0];b.y=sl2[1];b.wp=null;}   /* where its charge took it */
    var cp=PUSH.at(I,st.cart.d),best=null,bd=1e9,near=0;
    foes(st,I,id,now,function(e,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<3)near++;if(d<bd){bd=d;best=q;}},true);
    var hp=st.hp[id]/PUSH.maxHp(st,id),goal;
    /* the wall: low on health with someone close, put it up a moment, then slam */
    if(st.guard[id]){if(best)acts.push(["ga",{a:Math.atan2(best[1]-b.y,best[0]-b.x)}]);if(now-st.guard[id].at>800+400*Math.random()||!best){acts.push(["g0",{a:b.face}]);}return best&&bd>1.2?[(best[0]-b.x)/bd*0.6,(best[1]-b.y)/bd*0.6]:[0,0];}
    if(best&&bd<6&&leash(I,st,b,best,bd)){var fa=Math.atan2(best[1]-b.y,best[0]-b.x);b.face=fa;
      if((st.sup[id]||0)>=1&&(near>=2||(near>=1&&hp<0.5)))acts.push(["sup",{a:fa,crit:Math.random()<0.3*skill}]);
      else if(bd>1.4&&bd<4.5&&PUSH.cdLeft(st,id,"sp1",now)<=0&&Math.random()<0.04*skill)acts.push(["cab",{a:fa}]);   /* charge them */
      else if(bd<1.6){if(false)acts.push(["g1",{a:fa}]);
        else if(now>(b.atkAt||0)){b.cmb=(b.cmb||0)%3+1;acts.push(["atk",{a:fa,n:b.cmb,crit:Math.random()<0.25*skill}]);b.atkAt=now+(b.cmb===3?750:430)/Math.max(0.5,skill);}}
      else if(bd>2.6&&PUSH.cdLeft(st,id,"sp2",now)<=0&&Math.random()<0.02*skill)acts.push(["rock",{a:fa}]);
      if(bd<1.3)return[0,0];goal=best;}
    else{var ahead=PUSH.at(I,st.cart.d+(t===0?-1.2:1.2));goal=[ahead[0]+Math.sin(now/900+id.length)*0.8,ahead[1]+Math.cos(now/1100+id.length)*0.8];   /* attackers by the back of the cart, defenders in front of it */
      if(Math.hypot(goal[0]-b.x,goal[1]-b.y)<0.6)return[0,0];}
    if(!b.wp||now>(b.wpAt||0)){b.wp=CTF.path(I,b.x,b.y,goal[0],goal[1],false);b.wpAt=now+300;}
    var dx=b.wp[0]-b.x,dy=b.wp[1]-b.y,dd=Math.hypot(dx,dy)||1;if(!(best&&bd<6))b.face=Math.atan2(dy,dx);return[dx/dd,dy/dd];};
  /* the Bard bot: stays a few steps behind its team, heals whoever's hurt, speeds the team up at the cart, plinks notes at the nearest enemy */
  PUSH.ybotWrap();
  function bardBot(st,I,id,b,now,acts,skill,t){var best=null,bd=1e9,near=0,hurtN=0,mates=0;
    foes(st,I,id,now,function(e,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<PUSH.PARTY.r*0.8)near++;if(d<bd){bd=d;best=q;}});
    for(var m in st.pos){if(m===id||st.teams[m]!==t||!PUSH.alive(st,m,now))continue;var q=st.pos[m];if(Math.hypot(q[0]-b.x,q[1]-b.y)>PUSH.HEAL.r)continue;mates++;if(st.hp[m]<PUSH.maxHp(st,m)*0.65)hurtN++;}
    var fa=best?Math.atan2(best[1]-b.y,best[0]-b.x):b.face;if(best&&bd<PUSH.NOTE.range)b.face=fa;
    if((st.sup[id]||0)>=1&&near>=2)acts.push(["sup",{a:fa}]);
    else if(hurtN&&now>(b.atkAt||0)){var hm=null,hv=1;for(var m3 in st.pos){if(m3===id||st.teams[m3]!==t||!PUSH.alive(st,m3,now))continue;var q3=st.pos[m3];if(Math.hypot(q3[0]-b.x,q3[1]-b.y)>PUSH.HEAL.r)continue;var f3=st.hp[m3]/PUSH.maxHp(st,m3);if(f3<hv){hv=f3;hm=q3;}}
      if(hm){acts.push(["atk",{a:Math.atan2(hm[1]-b.y,hm[0]-b.x),heal:1,crit:Math.random()<0.25*skill}]);b.atkAt=now+420/Math.max(0.5,skill);}}
    else if(PUSH.cdLeft(st,id,"sp2",now)<=0&&mates>=1&&Math.random()<0.03*skill)acts.push(["tempo",{a:fa}]);
    else if(best&&bd<PUSH.NOTE.range&&now>(b.atkAt||0)){acts.push(["atk",{a:fa,crit:Math.random()<0.25*skill}]);b.atkAt=now+420/Math.max(0.5,skill);}
    var ahead=PUSH.at(I,st.cart.d+(t===0?-2.6:2.6)),goal=[ahead[0]+Math.sin(now/1000+id.length)*1.2,ahead[1]+Math.cos(now/1200+id.length)*1.2];
    if(best&&bd<3){goal=[b.x-(best[0]-b.x),b.y-(best[1]-b.y)];}   /* too close: back off */
    goal=[Math.max(1.5,Math.min(I.w-1.5,goal[0])),Math.max(1.5,Math.min(I.h-1.5,goal[1]))];if(I.solid(goal[0],goal[1]))goal=[ahead[0],ahead[1]];
    if(Math.hypot(goal[0]-b.x,goal[1]-b.y)<0.6)return[0,0];
    if(!b.wp||now>(b.wpAt||0)){b.wp=CTF.path(I,b.x,b.y,goal[0],goal[1],false);b.wpAt=now+300;}
    var dx=b.wp[0]-b.x,dy=b.wp[1]-b.y,dd=Math.hypot(dx,dy)||1;if(!(best&&bd<PUSH.NOTE.range))b.face=Math.atan2(dy,dx);return[dx/dd,dy/dd];}
  /* the Shredder bot: keeps 4-7 tiles from the nearest enemy, fires bolts, slides away when someone gets close, holds feedback on a target, solos when it can */
  function shredBot(st,I,id,b,now,acts,skill,t){var best=null,bd=1e9;foes(st,I,id,now,function(e,q){var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<bd){bd=d;best=q;}});
    var sl=st.slid&&st.slid[id];if(sl&&sl[2]>(b.slSeen||0)){b.slSeen=sl[2];b.x=sl[0];b.y=sl[1];b.wp=null;}
    var fa=best?Math.atan2(best[1]-b.y,best[0]-b.x):b.face;
    if(st.beam&&st.beam[id]){acts.push(["ba",{a:fa}]);if(!best||bd>PUSH.BEAM.range||now-st.beam[id].at>1500+1200*skill)acts.push(["b0",{a:fa}]);}
    else if(best&&bd<12){b.face=fa;
      if((st.sup[id]||0)>=1)acts.push(["sup",{a:fa}]);
      else if(bd<2&&PUSH.cdLeft(st,id,"sp1",now)<=0&&Math.random()<0.5)acts.push(["slide",{a:fa+Math.PI+(Math.random()-0.5)}]);
      else if(bd<PUSH.BEAM.range-1&&PUSH.cdLeft(st,id,"sp2",now)<=0&&Math.random()<0.02*skill)acts.push(["b1",{a:fa}]);
      else if(now>(b.atkAt||0)){acts.push(["atk",{a:fa+(Math.random()-0.5)*0.15,crit:Math.random()<0.25*skill}]);b.atkAt=now+380/Math.max(0.5,skill);}}
    var ahead=PUSH.at(I,st.cart.d+(t===0?-1.3:1.3)),goal=[ahead[0]+Math.sin(now/950+id.length)*0.6,ahead[1]+Math.cos(now/1150+id.length)*0.6],cpS=PUSH.at(I,st.cart.d),onCartS=Math.hypot(b.x-cpS[0],b.y-cpS[1])<PUSH.CART_R-0.5;
    if(best&&bd<3){goal=[b.x-(best[0]-b.x),b.y-(best[1]-b.y)];}else if(best&&bd<8&&onCartS)goal=[b.x,b.y];   /* shoot from the back of the amp; only back off when they're right on top */
    goal=[Math.max(1.5,Math.min(I.w-1.5,goal[0])),Math.max(1.5,Math.min(I.h-1.5,goal[1]))];if(I.solid(goal[0],goal[1]))goal=[ahead[0],ahead[1]];
    if(Math.hypot(goal[0]-b.x,goal[1]-b.y)<0.6)return[0,0];
    if(!b.wp||now>(b.wpAt||0)){b.wp=CTF.path(I,b.x,b.y,goal[0],goal[1],false);b.wpAt=now+300;}
    var dx=b.wp[0]-b.x,dy=b.wp[1]-b.y,dd=Math.hypot(dx,dy)||1;if(!(best&&bd<12))b.face=Math.atan2(dy,dx);return[dx/dd,dy/dd];}
  /* a bolt of sound: a bright streak with a note head (gold on the beat, white-hot during the solo) */
  PUSH.drawBolt=function(g,X,Y,s,vx,vy,crit,pierce,now){var P=Math.max(1,Math.round(s/14)),a=Math.atan2(vy,vx),L=s*(pierce?1.1:0.75),c=Math.cos(a),sn=Math.sin(a),col=pierce?"#ffffff":crit?"#F5C518":"#ff6fae",gl=pierce?"#3DF2FF":crit?"#ffb03a":"#D354A0";
    for(var k=0;k<6;k++){var u=k/6;g.globalAlpha=0.25+0.6*(1-u);g.fillStyle=k<2?col:gl;var z=Math.max(P,Math.round(P*(2.6-u*1.8)));g.fillRect(Math.round(X-c*L*u)-z/2,Math.round(Y-sn*L*u)-z/2,z,z);}
    g.globalAlpha=1;g.fillStyle="#120e1e";g.fillRect(Math.round(X)-P*2,Math.round(Y)-P*2,P*4,P*4);g.fillStyle=col;g.fillRect(Math.round(X)-P,Math.round(Y)-P,P*3,P*3);};
  /* the feedback beam: a jagged line of sound that thickens as it ramps up */
  PUSH.drawBeam=function(g,X,Y,s,a,len,k,now){var c=Math.cos(a),sn=Math.sin(a),nx=-sn,ny=c,P=Math.max(1,Math.round(s/12)),N=Math.max(6,Math.round(len*s/P));
    [[Math.round(2+4*k),"#7a2a5a",0.5],[Math.round(1+2.4*k),"#ff6fae",1],[1,"#ffffff",1]].forEach(function(L,li){g.fillStyle=L[1];g.globalAlpha=L[2];var seen={};
      for(var i=0;i<=N;i++){var u=i/N*len*s,j=i<2||i>N-2?0:Math.round(Math.sin(now/45+i*0.9+li)*(1+2*k)),bx=X+c*u+nx*j*P,by=Y+sn*u+ny*j*P;
        for(var w=-L[0]+1;w<L[0];w++){var gx=Math.floor((bx+nx*w*P*0.7)/P),gy=Math.floor((by+ny*w*P*0.7)/P),key=gx+","+gy;if(seen[key])continue;seen[key]=1;g.fillRect(gx*P,gy*P,P,P);}}});
    g.globalAlpha=1;g.fillStyle="#fff";var z=P*3;g.fillRect(Math.floor((X+c*len*s)/P)*P-P,Math.floor((Y+sn*len*s)/P)*P-P,z,z);};
  /* the Shredder's guitar: a pointed V body in the team colour, the neck pointing where they aim, held at the hips */
  PUSH.drawGuitar=function(g,X,Y,s,a,col,glow){var P=Math.max(1,Math.round(s/16));
    pxBlit(g,"vgtr|"+col+"|"+(glow?1:0),26,11,function(gg){var R=function(x,y,w,h,c){gg.fillStyle=c;gg.fillRect(x,y,w,h);};
      for(var y=0;y<11;y++)for(var x=0;x<12;x++){var d=Math.abs(y-5),cx=10-d*1.9,inV=Math.abs(x-cx)<=1.6||(d<=1&&x>=7&&x<=11);if(inV)R(x,y,1,1,col);}   /* the V: two prongs swept back from the neck */
      R(9,4,1,3,"#0b0814");R(7,3,1,1,"rgba(255,255,255,.35)");R(10,4,12,3,"#5a3618");R(10,4,12,1,"#7a4e2a");[13,16,19].forEach(function(x){R(x,5,1,1,"#f0e6d0");});R(22,3,4,5,glow?"#ffffff":"#e8e4ff");R(5,5,17,1,"rgba(228,228,238,.5)");},7,5,a,X,Y,P);};
  /* a floating note (red: hurts, green: heals): a pixel quaver with a glow, bobbing */
  PUSH.drawNote=function(g,X,Y,s,kind,now,crit){var P=Math.max(1,Math.round(s/14))*(crit?2:1),col=kind==="heal"?"#4CC38A":"#E8505B",lt=kind==="heal"?"#b8ffd8":"#ffb0b6";X=Math.round(X);Y=Math.round(Y+Math.sin(now/120+X)*P);var GA=g.globalAlpha;   /* keeps any fade the caller set */
    var N=["..##","..#.#","..#..#","..#..","###..","###.."];g.globalAlpha=0.35*GA;g.fillStyle=col;PX.disc(g,X+P*2,Y+P*3,P*5,P);g.globalAlpha=GA;
    N.forEach(function(r,j){for(var i=0;i<r.length;i++)if(r[i]==="#"){g.fillStyle="#120e1e";g.fillRect(X+i*P-P,Y+j*P-P,P*3,P*3);}});
    N.forEach(function(r,j){for(var i=0;i<r.length;i++)if(r[i]==="#"){g.fillStyle=j===0?lt:col;g.fillRect(X+i*P,Y+j*P,P,P);}});};
  /* the Bard's harp, held up in front: a gold frame (pillar, curved neck), a soundboard and strings that glow when plucked */
  PUSH.drawHarp=function(g,X,Y,s,mir,glow){var P=Math.max(1,Math.round(s/12)),m=mir?-1:1;X=Math.round(X);Y=Math.round(Y);
    var px=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(m>0?X+x*P:X-(x+w)*P,Y+y*P,w*P,h*P);};
    /* pillar down the front, a curved neck over the top, the soundboard as the long slope at the back, strings between */
    var neck=[[0,1],[1,0],[2,0],[3,0],[4,1],[5,1],[6,2],[7,3]],sb=[[7,3],[6,4],[6,5],[5,6],[4,7],[3,8],[2,9],[1,10]];
    px(-1,0,3,12,"#120e1e");neck.forEach(function(q){px(q[0]-1,q[1]-1,3,3,"#120e1e");});sb.forEach(function(q){px(q[0]-1,q[1]-1,3,3,"#120e1e");});
    for(var k=1;k<7;k+=2){var top=k<=3?1:k<=5?2:3,bot=11-k;px(k,top,1,Math.max(1,bot-top),glow?"#ffffff":"#f0e6c0");}   /* strings */
    px(0,0,1,11,"#e8b83a");px(0,11,2,1,"#c99a2a");neck.forEach(function(q){px(q[0],q[1],1,1,"#f5d36a");});sb.forEach(function(q){px(q[0],q[1],1,1,"#9a6a32");});};
  /* ---- drawing ---- */
  /* the track: sleepers and two rails along the path, the stretch behind the cart lit in the attackers' red; flags at the checkpoints */
  PUSH.drawTrack=function(g,I,v,st,now){var s=v.s,P=Math.max(1,Math.round(s/8)),dd=st?st.cart.d:0;
    I.segs.forEach(function(sg){for(var u=0.25;u<sg.l;u+=0.5){var x=sg.x+sg.dx*u,y=sg.y+sg.dy*u,X=v.X(x),Y=v.Y(y),done=sg.d0+u<=dd;
      var dU=sg.d0+u,half=st&&st.esc&&st.esc.ph<3?(st.esc.att===0?0:1):(dU>I.len/2?0:1);g.fillStyle=half===0?(done?"#7a3038":"#5a2a32"):(done?"#2e3a66":"#283456");var tw=s*0.85,th=Math.max(P,s*0.16);   /* sleepers in the colour of the team pushing along that half (Brian, Dec 18) */
      if(Math.abs(sg.dx)>0.97)g.fillRect(Math.round(X-th/2),Math.round(Y-tw/2),Math.round(th),Math.round(tw));else if(Math.abs(sg.dy)>0.97)g.fillRect(Math.round(X-tw/2),Math.round(Y-th/2),Math.round(tw),Math.round(th));
      else{g.save();g.translate(Math.round(X),Math.round(Y));g.rotate(Math.atan2(sg.dy,sg.dx));g.fillRect(Math.round(-th/2),Math.round(-tw/2),Math.round(th),Math.round(tw));g.restore();}}});   /* a diagonal leg (Sunken Reef): the sleepers turned square to it */
    var mid=I.len/2,lo=Math.min(mid,dd),hi=Math.max(mid,dd),lead=dd>mid?PUSH.TEAM[0]:PUSH.TEAM[1];
    if(st&&st.esc&&st.esc.ph<3){var ea=st.esc.att;lo=ea===0?0:dd;hi=ea===0?dd:I.len;lead=PUSH.TEAM[ea];}   /* escort: the rails light up behind the amp, from the attackers' end */   /* tug of war: the rails light up from the middle to the amp in the colour of whoever's winning */
    I.segs.forEach(function(sg){var nx=-sg.dy,ny=sg.dx;[-0.3,0.3].forEach(function(o){var a0=sg.d0,a1=sg.d0+sg.l;
      var ES=st&&st.esc&&st.esc.ph<3,RB=ES?[[a0,a1,st.esc.att===0?"#c98a92":"#8aa2d6"]]:[[a0,Math.min(a1,mid),"#8aa2d6"],[Math.max(a0,mid),a1,"#c98a92"]];   /* the rails tinted for the team pushing along that half */
      RB.concat([[Math.max(a0,lo),Math.min(a1,hi),lead]]).forEach(function(r){if(r[1]-r[0]<=0.001)return;var u0=r[0]-sg.d0,u1=r[1]-sg.d0;g.fillStyle=r[2];
        var x0=v.X(sg.x+sg.dx*u0+nx*o),y0=v.Y(sg.y+sg.dy*u0+ny*o),x1=v.X(sg.x+sg.dx*u1+nx*o),y1=v.Y(sg.y+sg.dy*u1+ny*o);
        if(Math.abs(sg.dx)>0.97||Math.abs(sg.dy)>0.97)g.fillRect(Math.round(Math.min(x0,x1)-P/2),Math.round(Math.min(y0,y1)-P/2),Math.round(Math.abs(x1-x0)+P),Math.round(Math.abs(y1-y0)+P));
        else{g.strokeStyle=r[2];g.lineWidth=P;g.lineCap="square";g.beginPath();g.moveTo(Math.round(x0),Math.round(y0));g.lineTo(Math.round(x1),Math.round(y1));g.stroke();}});});});   /* a diagonal rail: a line, not the box round it */
    /* which way each team pushes: chevrons along the rails in the team's colour, sliding toward the end that team has to reach. Tug of war:
       RED's half runs from the middle to BLUE's end (d = len), BLUE's from the middle to RED's end (d = 0). Escort: the attackers' whole track */
    var esc=st&&st.esc&&st.esc.ph<3,slide=(now/700)%1;
    for(var cd=0.9;cd<I.len-0.6;cd+=2.6){var dC=cd+slide*2.6;if(dC>I.len-0.6)continue;var tC=esc?st.esc.att:(dC>mid?0:1);if(!esc&&Math.abs(dC-mid)<1.2)continue;
      var sgn=tC===0?1:-1,pa=PUSH.at(I,dC),pb=PUSH.at(I,Math.max(0,Math.min(I.len,dC+0.2*sgn))),ax=pb[0]-pa[0],ay=pb[1]-pa[1],al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
      var CX=v.X(pa[0]),CY=v.Y(pa[1]),k=s*0.32,nx2=-ay,ny2=ax;g.save();g.globalAlpha=0.55+0.35*Math.sin((dC/I.len)*6+now/300);g.strokeStyle=PUSH.TEAM[tC];g.lineWidth=Math.max(P,s*0.12);g.lineCap="square";g.lineJoin="miter";
      g.beginPath();g.moveTo(CX-ax*k+nx2*k,CY-ay*k+ny2*k);g.lineTo(CX+ax*k*0.6,CY+ay*k*0.6);g.lineTo(CX-ax*k-nx2*k,CY-ay*k-ny2*k);g.stroke();g.restore();}
    /* the goals: a gate over each end in the colour of the team that has to push the amp there, a pulsing line across the rails and a banner
       saying whose goal it is, so the exact spot is obvious */
    [[I.len,0],[0,1]].forEach(function(G){var tG=G[1];if(esc&&tG!==st.esc.att)return;var pe=PUSH.at(I,G[0]),pi=PUSH.at(I,G[0]===0?0.3:I.len-0.3),dx=pe[0]-pi[0],dy=pe[1]-pi[1],dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;var px2=-dy,py2=dx,col=PUSH.TEAM[tG];
      var L1=[v.X(pe[0]+px2*1.1),v.Y(pe[1]+py2*1.1)],L2=[v.X(pe[0]-px2*1.1),v.Y(pe[1]-py2*1.1)],pul=0.55+0.45*Math.sin(now/180);
      g.save();g.globalAlpha=0.25*pul;g.fillStyle=col;g.beginPath();g.arc(v.X(pe[0]),v.Y(pe[1]),s*1.5,0,Math.PI*2);g.fill();g.globalAlpha=1;
      g.strokeStyle="#120e1e";g.lineWidth=Math.max(P,s*0.3);g.beginPath();g.moveTo(L1[0],L1[1]);g.lineTo(L2[0],L2[1]);g.stroke();g.strokeStyle=col;g.globalAlpha=0.6+0.4*pul;g.lineWidth=Math.max(P,s*0.18);g.beginPath();g.moveTo(L1[0],L1[1]);g.lineTo(L2[0],L2[1]);g.stroke();g.globalAlpha=1;
      [L1,L2].forEach(function(q){g.fillStyle="#120e1e";g.fillRect(Math.round(q[0]-P*1.5),Math.round(q[1]-s*1.9),P*3,Math.round(s*1.9));g.fillStyle=col;g.fillRect(Math.round(q[0]-P*0.5),Math.round(q[1]-s*1.85),P,Math.round(s*1.85));});
      var bx=Math.min(L1[0],L2[0]),bw=Math.max(Math.abs(L1[0]-L2[0]),s*3.6),bxc=(L1[0]+L2[0])/2,by=Math.min(L1[1],L2[1])-s*2.35,bh=Math.max(10,s*0.62);
      g.fillStyle="#120e1e";g.fillRect(Math.round(bxc-bw/2-P),Math.round(by-P),Math.round(bw+2*P),Math.round(bh+2*P));g.fillStyle=col;g.fillRect(Math.round(bxc-bw/2),Math.round(by),Math.round(bw),Math.round(bh));
      g.font="700 "+Math.max(8,Math.round(bh*0.62))+"px 'Silkscreen',ui-monospace,monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText(PUSH.TNAME[tG]+" PUSHES HERE",bxc,by+bh/2+1);g.textBaseline="alphabetic";g.restore();});
    /* flags: each end is the goal of the team pushing toward it (checkered, in that team's colour); a white flag marks the middle */
    [[0,PUSH.TEAM[1],1],[mid,"#e8e4ff",0],[I.len,PUSH.TEAM[0],1]].forEach(function(F,i){var p=PUSH.at(I,F[0]),X=Math.round(v.X(p[0])+s*0.7),Y=Math.round(v.Y(p[1])),col=F[1],end=F[2],pw=Math.max(P,Math.round(s/10)),ph=Math.round(s*1.7),fw=Math.round(s*0.7),fh=Math.round(s*0.45),wv=Math.round(Math.sin(now/200+i)*P);
      g.fillStyle="rgba(0,0,0,.35)";g.fillRect(X-P*2,Y-P,P*5,P*2);g.fillStyle="#120e1e";g.fillRect(X-P,Y-ph-P,pw+2*P,ph+P);g.fillStyle="#9aa0b8";g.fillRect(X,Y-ph,pw,ph);   /* the pole */
      g.fillStyle="#120e1e";g.fillRect(X+pw,Y-ph+wv-P,fw+P,fh+2*P);g.fillStyle=col;g.fillRect(X+pw,Y-ph+wv,fw,fh);
      if(end){g.fillStyle="#120e1e";for(var q=0;q<4;q++)for(var r2=0;r2<2;r2++)if((q+r2)%2)g.fillRect(Math.round(X+pw+q*fw/4),Y-ph+wv+Math.round(r2*fh/2),Math.ceil(fw/4),Math.ceil(fh/2));}});};
  /* the payload: an iron mine cart carrying a speaker stack that thumps on the beat; a ring shows who has it */
  PUSH.drawCart=function(g,X,Y,s,ang,now,state,bk){var P=Math.max(1,Math.round(s/8)),side=Math.abs(Math.cos(ang))>0.5,w=side?s*1.9:s*1.35,h=side?s*1.1:s*1.5;X=Math.round(X);Y=Math.round(Y);
    var rc=state==="push"?PUSH.TEAM[0]:state==="contest"?(Math.floor(now/150)%2?"#ffffff":"#F5C518"):state==="back"||state==="held"?PUSH.TEAM[1]:"#6a6488";
    g.strokeStyle=rc;g.globalAlpha=0.5+0.3*Math.sin(now/200);PX.ringO(g,X,Y+s*0.2,PUSH.CART_R*s,PUSH.CART_R*s*0.62,0,Math.max(2,P),P);g.globalAlpha=0.12;g.fillStyle=rc;PX.oval(g,X,Y+s*0.2,PUSH.CART_R*s,PUSH.CART_R*s*0.62,0,P);g.globalAlpha=1;
    g.fillStyle="rgba(0,0,0,.4)";PX.oval(g,X,Y+h*0.45,w*0.55,s*0.28,0,P);
    var wy=Math.round(Y+h*0.28),wr=Math.round(s*0.2);g.fillStyle="#120e1e";[-1,1].forEach(function(k){g.fillRect(Math.round(X+k*w*0.32-wr),wy-wr,wr*2,wr*2);});g.fillStyle="#6a6f84";[-1,1].forEach(function(k){g.fillRect(Math.round(X+k*w*0.32-wr/2),wy-wr/2,wr,wr);});
    var bx=Math.round(X-w/2),by=Math.round(Y-h*0.05),bw=Math.round(w),bh=Math.round(h*0.4);g.fillStyle="#050308";g.fillRect(bx-P,by-P,bw+2*P,bh+2*P);g.fillStyle="#7a5a3a";g.fillRect(bx,by,bw,bh);g.fillStyle="#b08a5a";g.fillRect(bx,by,bw,P);g.fillStyle="#4a3420";g.fillRect(bx,by+bh-P,bw,P);
    g.fillStyle="#d8c9a0";for(var r=0;r<4;r++)g.fillRect(Math.round(bx+P*2+r*(bw-P*5)/3),Math.round(by+bh/2-P/2),P,P);
    var th=1+0.08*(bk||0),aw=Math.round(w*0.72),ah=Math.round(h*0.78*th),ax=Math.round(X-aw/2),ay=Math.round(by-ah+P);
    g.fillStyle="#F5C518";g.fillRect(ax-2*P,ay-2*P,aw+4*P,ah+4*P);g.fillStyle="#050308";g.fillRect(ax-P,ay-P,aw+2*P,ah+2*P);g.fillStyle="#2c2640";g.fillRect(ax,ay,aw,ah);g.fillStyle="#5a5280";g.fillRect(ax,ay,aw,P);g.fillRect(ax,ay,P,ah);
    var cone=function(cx,cy,cr){g.fillStyle="#050308";PX.disc(g,cx,cy,cr,P);g.fillStyle="#8a82b0";PX.disc(g,cx,cy,cr*0.62,P);g.fillStyle="#1a1428";PX.disc(g,cx,cy,cr*0.25,P);};
    var cr=Math.min(aw,ah)*0.2*(1+0.12*(bk||0));cone(X,ay+ah*0.62,cr*1.25);cone(X-aw*0.24,ay+ah*0.24,cr*0.6);cone(X+aw*0.24,ay+ah*0.24,cr*0.6);
    var LC=["#D354A0","#7F77DD","#3DF2FF","#F5C518"];for(var l=0;l<4;l++){g.fillStyle=LC[(l+Math.floor(now/250))%4];g.fillRect(Math.round(ax+P+l*(aw-2*P)/4),ay+P*2,Math.max(P,Math.round(aw/10)),P);}};
  /* the Bassist's speaker cab slung on his back: from the front just its top over the shoulders, from behind the whole back panel */
  /* ---- the new seven's gear and effects (pixel sprites, turned to aim) ---- */
  function R_(g){return function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);};}
  var GEAR={
    lute:{w:21,h:13,px:5,py:6,art:function(col){return function(g){var R=R_(g),O="#120e1e",W1="#8a5a2a",W2="#c98a3a",W3="#e0a650",ST="#f0e6c0",SI="#d8dce8",SH="#8a8fa0";
      /* the axe-lute (Brian's ref: a bard's lute with a crescent axe blade round the body): bent-back pegbox, long fretted neck, pear-shaped bowl, the blade hugging its lower edge */
      R(0,3,3,4,O);R(0,4,2,2,"#4A2E18");R(1,3,1,1,"#d8b048");R(0,6,1,1,"#d8b048");R(2,4,1,1,"#d8b048");   /* pegbox, bent back, brass pegs */
      R(2,5,9,3,O);R(3,6,8,1,"#6a4428");R(5,5,1,1,O);R(7,5,1,1,O);R(9,5,1,1,O);R(4,6,2,1,col);   /* neck with frets, team-coloured grip wrap */
      R(10,4,1,5,O);R(11,3,1,7,O);R(12,2,5,9,O);R(17,3,1,7,O);R(18,4,1,5,O);   /* the bowl outline: narrow at the neck, round at the end */
      R(11,4,1,5,W1);R(12,3,5,7,W2);R(17,4,1,5,W1);R(13,3,3,1,W3);R(12,4,1,2,W3);R(14,5,2,3,"#3a2410");R(14,5,1,1,"#6a4428");R(16,6,1,2,"#4A2E18");   /* wood, highlight, rosette hole, bridge */
      R(11,6,6,1,ST);R(14,6,2,1,"#3a2410");R(6,6,1,1,"#d8c8a0");R(8,6,1,1,"#d8c8a0");R(10,6,1,1,"#d8c8a0");   /* strings over the bowl, fret dots on the neck */
      R(11,11,7,1,O);R(12,12,5,1,O);R(18,9,2,3,O);R(19,6,2,4,O);R(11,10,1,1,SH);R(12,11,5,1,SI);R(17,10,2,1,SI);R(18,9,1,1,SI);R(19,7,1,2,SI);R(20,6,1,1,"#ffffff");R(13,12,3,1,SH);   /* the crescent axe blade round the lower edge, a bright tip */
    };}},
    rwar:{w:28,h:7,px:4,py:3,art:function(col){return function(g){var R=R_(g),O="#120e1e";R(0,2,22,3,O);R(1,3,21,1,"#C9CED8");R(1,2,21,1,"#e8ecf4");R(3,2,3,3,col);R(0,1,2,5,O);R(0,2,1,3,"#8a8fa0");   /* the mic stand, held like a lance: chrome pole, team-coloured grip tape, the base clamp */
      R(21,1,3,5,O);R(22,2,1,3,"#8a8fa0");R(23,0,5,7,O);R(24,1,3,5,"#26222F");R(24,1,1,1,"#7a7a88");R(26,2,1,1,"#7a7a88");R(25,3,1,1,"#7a7a88");R(24,5,1,1,"#7a7a88");R(26,4,1,1,"#7a7a88");};}},   /* the clip and a mic at the tip: the point of the lance */
    /* Bassline's Synth Fork: a dark digital tuning fork, pink edges, cyan marks, a little screen on the stem (points right, held by the stem) */
    bline:{w:30,h:11,px:3,py:5,art:function(col){return function(g){var R=R_(g),O="#120e1e",B="#3a3448",PK="#FF3DA8",CY="#3DF2FF";R(0,3,13,5,O);R(1,4,11,3,B);R(1,4,2,3,col);R(6,4,4,3,"#0b0814");R(7,5,2,1,CY);R(7,6,1,1,PK);   /* the stem, the grip, the screen */
      R(12,1,4,9,O);R(13,2,2,7,B);R(13,2,2,1,PK);   /* the yoke */
      [0,7].forEach(function(y){R(15,y,15,4,O);R(16,y+1,13,2,B);R(16,y+(y?2:1),13,1,PK);R(20,y+1,1,2,CY);R(26,y+1,1,2,CY);R(28,y+1,1,2,"#fff");});};}},
    /* Thunderhorn's axe-guitar: a long iron-banded neck, and the body a Viking double-bit axe head (iron blades, wood core), lightning inlay */
    skald:{w:30,h:13,px:4,py:6,art:function(col){return function(g){var R=R_(g),O="#120e1e",W="#6a4428",WL="#8a5a34",IR="#AEB6C6",IL="#E4E8F0",GD="#F5D03C";
      R(0,4,4,5,O);R(1,5,2,3,"#2a1e14");R(1,5,1,1,IL);R(1,7,1,1,IL);   /* the headstock with tuning pegs */
      R(3,5,15,3,O);R(4,6,13,1,W);[7,11,15].forEach(function(x){R(x,5,1,3,IR);});R(4,6,13,1,"rgba(255,255,255,.12)");   /* the neck, iron bands */
      R(17,2,6,9,O);R(18,3,4,7,WL);R(18,3,4,1,col);R(19,5,2,3,"#3a2616");R(19,6,1,1,GD);R(20,5,1,1,GD);R(20,7,1,1,GD);   /* the wood core: pickup, lightning inlay */
      R(22,0,6,13,O);R(23,1,4,11,IR);R(26,1,2,11,IR);R(27,0,2,13,O);R(26,2,1,9,IL);R(23,1,1,11,"#7a8294");   /* the front blade */
      R(14,1,4,3,O);R(15,2,3,1,IR);R(14,9,4,3,O);R(15,10,3,1,IR);   /* the back spurs */};}},
    /* Pulse's glow stick (a light trail is drawn by the game when she moves) */
    pulse:{w:10,h:4,px:2,py:2,art:function(col){return function(g){var R=R_(g);R(0,0,10,4,"#120e1e");R(0,1,3,2,"#26222F");R(3,1,7,2,"#FF3DA8");R(4,1,5,1,"#ffc4e6");};}},
    pyro:{w:16,h:6,px:2,py:3,art:function(col){return function(g){var R=R_(g);R(0,1,14,4,"#120e1e");R(1,2,12,2,"#d83a4a");R(3,2,2,2,"#f5e6c8");R(7,2,2,2,"#f5e6c8");R(11,2,2,2,"#f5e6c8");R(1,2,2,2,col);R(13,1,1,4,"#3a2a1e");R(14,2,1,1,"#ffd34d");R(15,1,1,1,"#ff7a2e");R(15,3,1,1,"#fff3a0");};}},   /* a Roman candle: a long striped tube, sparking at the end */
    light:{w:12,h:8,px:2,py:4,art:function(col){return function(g){var R=R_(g);R(0,3,4,2,"#26222F");R(0,3,2,2,col);R(4,1,6,6,"#3a3448");R(5,2,4,4,"#5a5670");R(10,1,2,6,"#fff6a0");R(11,2,1,4,"#ffffff");};}},   /* a hand lamp, lens forward */
    drumstick:{w:14,h:4,px:2,py:2,art:function(col){return function(g){var R=R_(g);R(0,1,12,1,"#ecd6a0");R(0,2,12,1,"#c9a468");R(1,1,3,2,col);R(12,1,2,2,"#f3ead2");R(12,1,1,1,"#fbf8ef");}}},   /* a plain drumstick: wooden, a coloured grip tape, a small bead tip (the big felt mallets are the level 7 weapon) */
    drummallet:{w:14,h:6,px:2,py:3,art:function(col){return function(g){var R=R_(g);R(0,2,10,1,"#ecd6a0");R(0,3,10,1,"#c9a468");R(1,2,3,2,col);R(10,0,3,1,"#e9e2cf");R(9,1,5,4,"#e9e2cf");R(10,5,3,1,"#c8bea6");R(13,2,1,3,"#c8bea6");R(9,4,4,1,"#d6ccb4");R(10,1,2,1,"#fbf8ef");R(9,2,1,1,"#fbf8ef");}}},   /* one of the Drummer's two bass mallets: a light wooden handle and a big round felt head, held in each hand */
    drum:{w:14,h:10,px:2,py:5,art:function(col){return function(g){var R=R_(g);function M(y,x0){R(x0,y+1,9,1,"#ecd6a0");R(x0,y+2,9,1,"#c9a468");R(x0,y+1,2,2,col);R(x0+10,y-1,3,1,"#e9e2cf");R(x0+9,y,5,3,"#e9e2cf");R(x0+10,y+3,3,1,"#c8bea6");R(x0+10,y,2,1,"#fbf8ef");}M(1,0);M(6,-1);};}},   /* two bass mallets, team-coloured grip */
    blade:{w:14,h:7,px:2,py:3,art:function(col){return function(g){var R=R_(g);R(0,2,3,3,"#3a2a1a");R(3,1,1,5,col);R(4,2,8,1,"#e8eef8");R(4,3,9,1,"#b8c4d8");R(12,2,1,1,"#ffffff");R(4,4,7,1,"#8a96aa");};}},   /* a curved dagger */
    dj:{w:12,h:12,px:6,py:6,art:function(col){return function(g){var R=R_(g);for(var y=0;y<12;y++)for(var x=0;x<12;x++){var d=Math.hypot(x-5.5,y-5.5);if(d<5.8)R(x,y,1,1,d<1.4?col:d<2.2?"#e8e4ff":(x+y)%3?"#15121c":"#2a2534");}};}},   /* a record: black grooves, label in the team colour */
    key:{w:20,h:8,px:5,py:4,art:function(col){return function(g){var R=R_(g);R(0,1,15,6,col);R(1,2,13,4,"#f5f5f5");for(var x=2;x<14;x+=2)R(x,2,1,2,"#120e1e");R(15,3,5,2,"#2a2440");R(18,2,2,4,col);R(1,6,13,1,"rgba(0,0,0,.35)");};}},   /* a keytar: keys in a team-colour body, a neck */
    sing:{w:10,h:6,px:2,py:3,art:function(col){return function(g){var R=R_(g);R(0,2,6,2,"#2a2440");R(1,2,1,1,col);R(6,1,4,4,"#c9ced8");R(7,1,2,1,"#ffffff");R(6,2,4,1,"#8a8fa0");};}},   /* a mic */
    road:{w:14,h:8,px:2,py:4,art:function(col){return function(g){var R=R_(g);R(0,3,9,2,"#8a8fa0");R(0,3,9,1,"#c9ced8");R(1,3,3,2,col);R(9,1,4,6,"#8a8fa0");R(10,3,3,2,"#120e1e");R(9,1,4,1,"#c9ced8");};}},   /* a wrench */
    pit:{w:13,h:8,px:3,py:4,art:function(col){return function(g){var R=R_(g);R(0,1,8,6,"#120e1e");R(1,2,6,4,"#2a2440");R(2,3,4,2,"#6a6a7a");R(3,3,1,1,"#9aa0b8");R(8,2,4,4,"#120e1e");R(9,3,3,2,col);R(12,2,1,4,"#F5C518");R(1,6,2,2,"#120e1e");};}},   /* a stomp-box amp with a horn */
    tech:{w:12,h:12,px:6,py:6,art:function(col){return function(g){var R=R_(g);for(var y=0;y<12;y++)for(var x=0;x<12;x++){var d=Math.hypot(x-5.5,y-5.5);if(d<5.8)R(x,y,1,1,d<1.2?"#8a6a2a":d>4.8?"#b8862a":(x+y)%4?"#F5C518":"#ffe58a");}R(5,5,2,2,"#2a2440");};}},   /* a crash cymbal */
    cond:{w:13,h:3,px:1,py:1,art:function(col){return function(g){var R=R_(g);R(0,0,3,3,col);R(3,1,10,1,"#f5f5f5");R(12,1,1,1,"#ffffff");};}}};   /* a baton */
  /* each class's held gear is an asset slot: a PNG at Assets/slots/gear_<class>.png replaces it */
  if(typeof UKA!=="undefined")for(var gk in GEAR)(function(k,G){UKA.slot("gear_"+k,{w:G.w,h:G.h,tint:1,group:"Beat Battle: held gear",note:"Points right; the hand grips pixel "+G.px+","+G.py+(k==="dj"?"; doesn't rotate":""),draw:G.art("#ff00ff")});})(gk,GEAR[gk]);
  /* where a shot leaves the gear: the far end of the sprite, turned the way it's drawn */
  PUSH.gearTip=function(cls,X,Y,s,a){var G=GEAR[cls];if(!G||cls==="dj")return[X,Y];var P=Math.max(1,Math.round(s/16)),L=(G.w-G.px)*P;return[X+Math.cos(a)*L,Y+Math.sin(a)*L];};
  /* the Bassist's bass on its own (menus): the fist at X,Y, pointing along a */
  PUSH.drawBassProp=function(g,X,Y,P,a,col){pxBlit(g,"bass|"+col+"|0",30,9,bassArt(col,0),4,4,a,X,Y,P);};
  PUSH.GEARS=function(){return Object.keys(GEAR).filter(function(k){return k!=="drumstick"&&k!=="drummallet";}).concat(["bass","bard","shred"]);};   /* plus the three drawn by their own art; tech (Bass drummer) is in GEAR but drawn as his drum */   /* which classes have a weapon to hold (motion capture lists them) */
  PUSH.drawGear=function(g,cls,X,Y,s,a,col,glow){var G=GEAR[cls];if(!G)return;var colK=col;if(/^ws:/.test(col))col=col.slice(3);var alt=PUSH._galt;if(alt)s*=1.5;var P=Math.max(1,Math.round(s/16));pxBlit(g,"gear|"+cls+"|"+colK,G.w,G.h,G.art(col),G.px,G.py,cls==="dj"?0:a,X,Y,P);
    if(glow){g.globalAlpha=0.5;g.fillStyle="#fff";g.fillRect(Math.round(X+Math.cos(a)*s*0.5)-P,Math.round(Y+Math.sin(a)*s*0.5)-P,P*2,P*2);g.globalAlpha=1;}
    if(alt&&cls!=="dj"){g.fillStyle="#F5C518";g.fillRect(Math.round(X+Math.cos(a)*s*0.62)-P,Math.round(Y+Math.sin(a)*s*0.62)-P,P*2,P*2);}};
  /* projectiles */
  PUSH.drawStick=function(g,X,Y,s,now,back){var P=Math.max(1,Math.round(s/16)),a=now/45;pxBlit(g,"stick",12,3,function(gg){var R=R_(gg);R(0,1,10,1,"#e8d2a0");R(0,0,10,1,"#f5ead0");R(10,0,2,3,"#f5ead0");R(0,2,10,1,"#b8925a");},6,1,a,X,Y,P);};
  PUSH.drawDisc=function(g,X,Y,s,now,crit){var P=Math.max(1,Math.round(s/16));pxBlit(g,"disc|"+(crit?1:0),9,9,function(gg){var R=R_(gg);for(var y=0;y<9;y++)for(var x=0;x<9;x++){var d=Math.hypot(x-4,y-4);if(d<4.5)R(x,y,1,1,d<1.2?(crit?"#F5C518":"#ff6fae"):(x*y)%4?"#15121c":"#3a3448");}},4,4,now/60,X,Y,P);};
  /* an Amp blast pellet: a little sound-wave arc */
  PUSH.drawAmpShot=function(g,X,Y,s,vx,vy,crit){var P=Math.max(1,Math.round(s/16)),a=Math.atan2(vy,vx);g.fillStyle=crit?"#F5C518":"#ff8a3a";for(var k=-2;k<=2;k++){var b=a+Math.PI/2*k/3;g.fillRect(Math.round(X+Math.cos(b)*P*2)-P,Math.round(Y+Math.sin(b)*P*2)-P,P*2,P*2);}g.fillStyle="#fff3d0";g.fillRect(Math.round(X+Math.cos(a)*P*2)-P/2,Math.round(Y+Math.sin(a)*P*2)-P/2,P,P);};
  /* the Lighting tech's light bolt: a bright streak (the Laser: longer, cyan) */
  PUSH.drawLbolt=function(g,X,Y,s,vx,vy,crit,pierce){if(!pierce)return PUSH.drawZap(g,X,Y,s,vx,vy,crit);var P=Math.max(1,Math.round(s/16)),a=Math.atan2(vy,vx),c=Math.cos(a),sn=Math.sin(a),L=pierce?9:6;for(var i=0;i<L;i++){g.globalAlpha=1-i/L;g.fillStyle=i<2?"#ffffff":crit?"#F5C518":pierce?"#3DF2FF":"#fff6a0";g.fillRect(Math.round(X-c*i*P*1.5)-P,Math.round(Y-sn*i*P*1.5)-P,P*2,P*2);}g.globalAlpha=1;};
  /* a lightning bolt: a jagged zig-zag trailing behind the head, re-jagged every 60 ms so it crackles; dark edge, yellow, white core */
  PUSH.drawZap=function(g,X,Y,s,vx,vy,crit){var P=Math.max(1,Math.round(s/16)),a=Math.atan2(vy,vx),c=Math.cos(a),sn=Math.sin(a),nx=-sn,ny=c,fl=Math.floor(Date.now()/70)%2?1:-1,U=P*1.7;
    /* a proper lightning bolt: the head in front, sharp kinks either side behind it (flips side every 70 ms so it crackles) */
    var K=[[0,0],[-2.6,2.3],[-3.6,-0.9],[-6.6,2],[-7.6,-1.1],[-10.6,0.7]],pts=K.map(function(k){return[X+c*k[0]*U+nx*k[1]*U*fl,Y+sn*k[0]*U+ny*k[1]*U*fl];});
    function seg(x0,y0,x1,y1,w,col,al){g.globalAlpha=al;g.fillStyle=col;var d=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/P));for(var k=0;k<=d;k++){var u=k/d;g.fillRect(Math.round(x0+(x1-x0)*u-w/2),Math.round(y0+(y1-y0)*u-w/2),w,w);}}
    var LAY=[[P*6,crit?"#ffcc66":"#fff2a0",0.22],[P*3.6,"#2a1600",0.7],[P*2.4,crit?"#ff9a1f":"#F5C518",1],[P,"#ffffff",1]];
    LAY.forEach(function(L){for(var q=0;q<pts.length-1;q++){var fade=1-q/(pts.length-1)*0.55;seg(pts[q][0],pts[q][1],pts[q+1][0],pts[q+1][1],L[0],L[1],L[2]*fade);}});
    g.globalAlpha=0.4;g.fillStyle=crit?"#ffcc66":"#fff6a0";g.fillRect(Math.round(X)-P*4,Math.round(Y)-P*4,P*8,P*8);g.globalAlpha=1;g.fillStyle="#ffffff";g.fillRect(Math.round(X)-P*1.5,Math.round(Y)-P*1.5,P*3,P*3);};
  /* a Roman candle ball: a glowing fireworks star with a sparkly tail, one of four colours */
  var FBC=[["#ff6fae","#ffd0e6"],["#3DF2FF","#d8fbff"],["#F5C518","#fff3a0"],["#4CC38A","#c8f5de"]];
  PUSH.drawFball=function(g,X,Y,s,vx,vy,ci,crit,now){var P=Math.max(1,Math.round(s/16)),a=Math.atan2(vy,vx),c=Math.cos(a),sn=Math.sin(a),C=crit?["#F5C518","#ffffff"]:FBC[(ci|0)%4];
    for(var i=1;i<7;i++){if((i+Math.floor(now/60))%2)continue;g.globalAlpha=0.8-i*0.11;g.fillStyle=i<3?C[0]:"#ff8a1f";g.fillRect(Math.round(X-c*i*P*2+((i*37)%3-1)*P)-P/2,Math.round(Y-sn*i*P*2+((i*53)%3-1)*P)-P/2,P,P);}
    g.globalAlpha=1;g.fillStyle="#120e1e";g.fillRect(Math.round(X)-P*2,Math.round(Y)-P*2,P*4,P*4);g.fillStyle=C[0];g.fillRect(Math.round(X)-P*2,Math.round(Y)-P,P*4,P*2);g.fillRect(Math.round(X)-P,Math.round(Y)-P*2,P*2,P*4);g.fillStyle=C[1];g.fillRect(Math.round(X)-P,Math.round(Y)-P,P,P);};
  /* a Roman candle ball's life: lobbed in an arc (shadow on the ground), one little bounce, then a sparking fire on the ground that fizzles out */
  PUSH.drawFbz=function(g,f,V,now){var s=V.s,P=Math.max(1,Math.round(s/14)),C=f.crit?["#F5C518","#ffffff"]:FBC[(f.col|0)%4];
    if(now<f.t1){var u=(now-f.t0)/Math.max(1,f.t1-f.t0),d=Math.hypot(f.x1-f.x0,f.y1-f.y0),x=f.x0+(f.x1-f.x0)*u,y=f.y0+(f.y1-f.y0)*u,h=4*Math.max(0.8,d*0.33)*u*(1-u);g.globalAlpha=0.35;g.fillStyle="#000";PX.oval(g,V.X(x),V.Y(y),s*0.18,s*0.08,0);g.globalAlpha=1;PUSH.drawFball(g,V.X(x),V.Y(y)-s*(0.35+h),s,f.x1-f.x0,(f.y1-f.y0)-h*2*(1-2*u),f.col,f.crit,now);return;}
    if(now<f.t2){var u2=(now-f.t1)/Math.max(1,f.t2-f.t1),x2=f.x1+(f.x2-f.x1)*u2,y2=f.y1+(f.y2-f.y1)*u2,h2=4*0.35*u2*(1-u2);g.globalAlpha=0.35;g.fillStyle="#000";PX.oval(g,V.X(x2),V.Y(y2),s*0.16,s*0.07,0);g.globalAlpha=1;PUSH.drawFball(g,V.X(x2),V.Y(y2)-s*(0.2+h2),s,f.x2-f.x1,f.y2-f.y1,f.col,f.crit,now);return;}
    var left=f.t3-now,fz=Math.min(1,left/600),X=V.X(f.x2),Y=V.Y(f.y2),R=PUSH.CANDLE.r*s*fz;   /* burning: a glow, a pile of sparks jumping up, shrinking as it fizzles */
    g.globalAlpha=0.22*fz+0.08*Math.sin(now/70);g.fillStyle=C[0];PX.oval(g,X,Y,R,R*0.5,0);g.globalAlpha=0.55*fz;g.strokeStyle="#ff8a1f";PX.ringO(g,X,Y,R,R*0.5,0,P,P);
    for(var i=0;i<9;i++){var hs=Math.sin(i*12.9898+f.i)*43758.5;hs-=Math.floor(hs);var ph=((now/(260+hs*200))+hs)%1,ang=hs*6.28+i,rr=R*0.6*hs;g.globalAlpha=(1-ph)*fz;g.fillStyle=i%3===0?C[1]:i%3===1?C[0]:"#ffd34d";g.fillRect(Math.round(X+Math.cos(ang)*rr)-P/2,Math.round(Y+Math.sin(ang)*rr*0.5-ph*s*0.6),P,P);}
    g.globalAlpha=fz;g.fillStyle="#120e1e";g.fillRect(Math.round(X)-P*2,Math.round(Y)-P*2,P*4,P*3);g.fillStyle=C[0];g.fillRect(Math.round(X)-P,Math.round(Y)-P*2,P*2,P*2);g.globalAlpha=1;};
  /* the stage hook flying out on its rope */
  PUSH.drawHook=function(g,X,Y,s,ox,oy,a){var P=Math.max(1,Math.round(s/14));if(ox!==undefined){g.fillStyle="#c9a46a";var n=Math.max(2,Math.round(Math.hypot(X-ox,Y-oy)/(P*2)));for(var i=0;i<=n;i++){var u=i/n;g.fillRect(Math.round(ox+(X-ox)*u)-P/2,Math.round(oy+(Y-oy)*u)-P/2,P,P);}}
    var c=Math.cos(a),sn=Math.sin(a);g.fillStyle="#120e1e";for(var j=-1;j<=6;j++)g.fillRect(Math.round(X-c*j*P)-P,Math.round(Y-sn*j*P)-P,P*2+1,P*2+1);for(var k=0;k<7;k++){var b=a+Math.PI/2+k*Math.PI/6;g.fillRect(Math.round(X+c*P*2+Math.cos(b)*P*3)-P,Math.round(Y+sn*P*2+Math.sin(b)*P*3)-P,P*2+1,P*2+1);}
    g.fillStyle="#8a5a2a";for(var j2=0;j2<=6;j2++)g.fillRect(Math.round(X-c*j2*P)-P/2,Math.round(Y-sn*j2*P)-P/2,P,P);g.fillStyle="#d8dce8";for(var k2=0;k2<7;k2++){var b2=a+Math.PI/2+k2*Math.PI/6;g.fillRect(Math.round(X+c*P*2+Math.cos(b2)*P*3)-P/2,Math.round(Y+sn*P*2+Math.sin(b2)*P*3)-P/2,P,P);}};
  /* the gong mallet: on her back, or swung through a big arc (sw 0..1) */
  /* the gong on the floor: a bronze disc hanging in a wooden frame. hit = time since the mallet landed (ms, <0 before),
     it shudders and rings for a moment after */
  PUSH.drawGong=function(g,X,Y,s,hit,alpha){var P=Math.max(1,Math.round(s/14)),w=Math.round(s*1.1),h=Math.round(s*1.25),x0=Math.round(X-w/2),y0=Math.round(Y-h),sh=hit>=0&&hit<500?Math.round(Math.sin(hit/25)*P*(1-hit/500)*2):0;
    g.globalAlpha=alpha===undefined?1:alpha;g.fillStyle="rgba(0,0,0,.35)";g.fillRect(x0-P,Math.round(Y)-P,w+P*2,P*2);
    g.fillStyle="#120e1e";g.fillRect(x0-P,y0-P,P*3,h+P);g.fillRect(x0+w-P*2,y0-P,P*3,h+P);g.fillRect(x0-P,y0-P,w+P*2,P*3);
    g.fillStyle="#7a4e2a";g.fillRect(x0,y0,P,h);g.fillRect(x0+w-P,y0,P,h);g.fillRect(x0,y0,w,P);g.fillStyle="#9a6a3a";g.fillRect(x0,y0,w,Math.max(1,P/2));
    var R=Math.round(w*0.36),cx=Math.round(X)+sh,cy=Math.round(y0+P*2+R+P);g.fillStyle="#3a2a1a";g.fillRect(cx-P/2,y0+P,P,P*2);
    g.fillStyle="#120e1e";PX.oval(g,cx,cy,R+P,R+P,0,P);g.fillStyle=hit>=0&&hit<180?"#ffe28a":"#c9973a";PX.oval(g,cx,cy,R,R,0,P);g.fillStyle="#e8c060";PX.oval(g,cx-R*0.25,cy-R*0.25,R*0.45,R*0.45,0,P);g.fillStyle="#8a5a1e";PX.oval(g,cx,cy,R*0.2,R*0.2,0,P);
    g.globalAlpha=1;};
  PUSH.drawMallet=function(g,X,Y,s,a,sw,col){var P=Math.max(1,Math.round(s/12)),L=s*1.35,hx,hy,ex,ey,bk=Math.cos(a)<0?1:-1;
    if(sw<0){hx=X+bk*s*0.05;hy=Y-s*0.3;ex=X+bk*s*0.45;ey=Y-s*1.5;}   /* slung across her back, the head up over her shoulder */
    else{   /* the big overhead swing: wind up over her head and back (0-45%), then slam down onto the gong in front (45-65%), and hold it there */
      var up=-Math.PI/2-bk*-0.5,dn=Math.atan2(Math.sin(a)*0.7+0.55,Math.cos(a)),b2,L2=L*1.25;
      if(sw<0.45){var u3=sw/0.45;u3=1-(1-u3)*(1-u3);b2=a+(up-a)*u3;}else if(sw<0.65){var u4=(sw-0.45)/0.2;u4=u4*u4;var tu=up+(((dn-up)%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;b2=up+(tu-up)*u4;}else b2=dn;
      hx=X+Math.cos(a)*s*0.15;hy=Y-s*0.7;ex=hx+Math.cos(b2)*L2;ey=hy+Math.sin(b2)*L2;}
    var n=Math.max(3,Math.round(Math.hypot(ex-hx,ey-hy)/P));g.fillStyle="#120e1e";for(var i=0;i<=n;i++){var u=i/n;g.fillRect(Math.round(hx+(ex-hx)*u)-P,Math.round(hy+(ey-hy)*u)-P,P*2+1,P*2+1);}
    g.fillStyle="#b8862a";for(var i2=0;i2<=n;i2++){var u2=i2/n;g.fillRect(Math.round(hx+(ex-hx)*u2)-P/2,Math.round(hy+(ey-hy)*u2)-P/2,P,P);}
    var R=Math.round(s*(sw<0?0.2:0.3));g.fillStyle="#120e1e";PX.oval(g,ex,ey,R+P,R+P,0,P);g.fillStyle=col||"#c43a4a";PX.oval(g,ex,ey,R,R,0,P);g.fillStyle="#f2efe6";PX.oval(g,ex-R*0.3,ey-R*0.3,R*0.35,R*0.35,0,P);};
  /* a health pack: a white case with a red cross, bobbing; taken, just a faint outline until it's back */
  PUSH.drawPack=function(g,X,Y,s,now,left){var P=Math.max(1,Math.round(s/16)),b=Math.round(Math.sin(now/300)*P*1.5),w=P*9,h=P*7,x0=Math.round(X-w/2),y0=Math.round(Y-s*0.55-h/2+b);
    if(left>0){g.globalAlpha=0.25;g.fillStyle="#ffffff";g.fillRect(x0,y0+h-P,w,P);g.fillRect(x0,y0,w,P);g.fillRect(x0,y0,P,h);g.fillRect(x0+w-P,y0,P,h);g.globalAlpha=1;return;}
    g.fillStyle="#000";g.globalAlpha=0.35;g.fillRect(Math.round(X-w/2),Math.round(Y),w,P*2);g.globalAlpha=1;   /* its shadow */
    g.fillStyle="#120e1e";g.fillRect(x0-P,y0-P,w+P*2,h+P*2);g.fillStyle="#f2efe6";g.fillRect(x0,y0,w,h);g.fillStyle="#c9c4b8";g.fillRect(x0,y0+h-P,w,P);g.fillRect(x0+P*3,y0-P*2,P*3,P);   /* the case and its handle */
    g.fillStyle="#E8505B";g.fillRect(x0+P*4,y0+P,P,h-P*2);g.fillRect(x0+P*2,y0+P*3,P*5,P);   /* the cross */
    if(Math.floor(now/400)%3===0){g.fillStyle="#ffffff";g.fillRect(x0+P,y0+P,P,P);}};
  PUSH.drawKbolt=function(g,X,Y,s,vx,vy,big,crit){var P=Math.max(1,Math.round(s/14)),a=Math.atan2(vy,vx),c=Math.cos(a),sn=Math.sin(a),L=s*(big?1.4:0.8),col=crit?"#F5C518":big?"#ffffff":"#3DF2FF";
    for(var k=0;k<8;k++){var u=k/8;g.globalAlpha=0.3+0.7*(1-u);g.fillStyle=k<2?col:"#3DF2FF";var z=Math.max(P,Math.round(P*(big?3:2)*(1-u*0.6)));g.fillRect(Math.round(X-c*L*u)-z/2,Math.round(Y-sn*L*u)-z/2,z,z);}g.globalAlpha=1;};
  PUSH.drawMic=function(g,X,Y,s,ox,oy){var P=Math.max(1,Math.round(s/16));if(ox!==undefined){g.fillStyle="#120e1e";var n=Math.max(2,Math.round(Math.hypot(X-ox,Y-oy)/(P*2)));for(var i=0;i<=n;i++){var u=i/n;g.fillRect(Math.round(ox+(X-ox)*u)-P/2,Math.round(oy+(Y-oy)*u+Math.sin(u*Math.PI)*s*0.25)-P/2,P,P);}}
    g.fillStyle="#120e1e";g.fillRect(Math.round(X)-P*3,Math.round(Y)-P*3,P*6,P*6);g.fillStyle="#c9ced8";g.fillRect(Math.round(X)-P*2,Math.round(Y)-P*2,P*4,P*4);g.fillStyle="#fff";g.fillRect(Math.round(X)-P*2,Math.round(Y)-P*2,P*2,P);};
  /* zones on the floor: a DJ deck (a spinning platter with a ring) or the Conductor's slow zone (a purple ring of notes) */
  PUSH.drawZone=function(g,z,X,Y,s,now,col){var P=Math.max(1,Math.round(s/14)),R=z.r*s,left=Math.max(0,z.until-now);
    if(z.k==="smoke"){var sa=left<900?left/900:1;for(var si=0;si<14;si++){var hs=Math.sin(si*91.7)*43758.5;hs-=Math.floor(hs);var ang=si*2.39+now/2600,rr=R*(0.25+0.7*((si*0.37)%1)),px2=X+Math.cos(ang)*rr,py2=Y+Math.sin(ang)*rr*0.6-s*0.3,pr=s*(0.55+hs*0.5)*(0.9+0.1*Math.sin(now/400+si));g.globalAlpha=0.55*sa;g.fillStyle=si%3?"#9aa0b0":"#c8ccd8";PX.oval(g,px2,py2,pr,pr*0.75,0,P);}
      g.globalAlpha=0.35*sa;g.strokeStyle=col;PX.ringO(g,X,Y,R,R*0.6,0,P,P);g.globalAlpha=1;return;}   /* smoke: grey puffs drifting round, a faint team ring */
    if(z.k==="ltrail"){var la=Math.min(1,left/600),lc=(z.i%2)?"#FF3DA8":"#B98CFF";g.globalAlpha=0.28*la;g.fillStyle=lc;PX.oval(g,X,Y,R,R*0.55,0,P);g.globalAlpha=0.9*la;g.fillStyle="#ffffff";g.fillRect(Math.round(X)-P,Math.round(Y)-P/2,P*2,P);g.globalAlpha=1;return;}   /* Pulse's light trail: soft glowing spots */
    if(z.k==="rave"){var rf=Math.floor(now/90)%3,RC=["#FF3DA8","#3DF2FF","#B98CFF"];g.globalAlpha=0.16;g.fillStyle=RC[rf];PX.oval(g,X,Y,R,R*0.6,0,P);g.globalAlpha=left<800&&Math.floor(now/120)%2?0.3:0.85;g.strokeStyle=RC[(rf+1)%3];PX.ringO(g,X,Y,R,R*0.6,0,P*2,P);
      for(var bi3=0;bi3<6;bi3++){var ba3=now/600+bi3*1.047;g.globalAlpha=0.5;g.fillStyle=RC[(bi3+rf)%3];g.fillRect(Math.round(X+Math.cos(ba3)*R*0.7)-P,Math.round(Y+Math.sin(ba3)*R*0.42)-P*6,P*2,P*6);}g.globalAlpha=1;return;}   /* Rave: a flashing strobe floor, glow sticks waving round its edge */
    if(z.k==="strobe"){var on=Math.floor(now/70)%2;g.globalAlpha=on?0.32:0.08;g.fillStyle=on?"#ffffff":"#B98CFF";PX.oval(g,X,Y,R,R*0.6,0,P);g.globalAlpha=left<800&&Math.floor(now/120)%2?0.3:0.85;g.strokeStyle=on?"#fff6a0":"#B98CFF";PX.ringO(g,X,Y,R,R*0.6,0,P*2,P);
      g.fillStyle="#120e1e";g.fillRect(Math.round(X-P*3),Math.round(Y-s*0.9),P*6,Math.round(s*0.9));g.fillStyle="#3a3448";g.fillRect(Math.round(X-P*2),Math.round(Y-s*0.85),P*4,P*4);g.fillStyle=on?"#ffffff":"#5a5670";g.fillRect(Math.round(X-P*2),Math.round(Y-s*0.85),P*4,P*2);g.globalAlpha=1;return;}   /* the strobe light on a stand, flashing */g.globalAlpha=0.18;g.fillStyle=z.k==="shift"?"#8a7dff":col;PX.oval(g,X,Y,R,R*0.6,0,P);g.globalAlpha=left<800&&Math.floor(now/120)%2?0.3:0.8;
    g.strokeStyle=z.k==="shift"?"#B98CFF":col;PX.ringO(g,X,Y,R,R*0.6,0,P*2,P);g.globalAlpha=1;
    if(z.k==="table"){g.fillStyle="#2a2440";g.fillRect(Math.round(X-s*0.6),Math.round(Y-s*0.35),Math.round(s*1.2),Math.round(s*0.7));PUSH.drawDisc(g,X,Y-s*0.05,s*0.9,now,false);}
    else for(var i=0;i<5;i++){var a=now/700+i*1.26;g.fillStyle="#d8d0ff";var nx=Math.round(X+Math.cos(a)*R*0.75),ny=Math.round(Y+Math.sin(a)*R*0.45);g.fillRect(nx,ny-P*3,P,P*3);g.fillRect(nx-P*2,ny,P*3,P*2);}};
  /* props: a speaker turret, a cable trap, a synth pad / barricade */
  PUSH.drawProp=function(g,q,V,s,now,col,mine){var P=Math.max(1,Math.round(s/14)),X=V.X(q.x),Y=V.Y(q.y),left=Math.max(0,q.until-now),fade=left<1200&&Math.floor(now/120)%2;
    if(q.k==="bdance"){var LK=PUSH._bdLook||(PUSH._bdLook={});var key=(q.i%4)+":"+col;if(LK[key]===undefined){try{LK[key]=ART.looks.fromColor(col);}catch(e){LK[key]=null;}}   /* a backup dancer: a little dancer in the team colour, grooving, kicking when it hits */
      var kick=PUSH._bk&&PUSH._bk[q.i]&&now-PUSH._bk[q.i]<260,an=q.x2||0,dir=face8(Math.cos(an),Math.sin(an),0),bp=now/430+q.i;
      var pose=kick?{dir:dir,armL:0.9,armR:-0.9,legL:0.9,bob:-2}:(function(){var d=dance(1+(q.i%3),0,[0,0,0,0],bp)||{};d.dir=dir;return d;})();
      g.globalAlpha=fade?0.5:1;g.fillStyle="rgba(0,0,0,0.35)";g.beginPath();g.ellipse(X,Y+P,s*0.32,s*0.12,0,0,Math.PI*2);g.fill();
      g.strokeStyle=col;g.lineWidth=Math.max(1,P);g.beginPath();g.ellipse(X,Y+P,s*0.34,s*0.14,0,0,Math.PI*2);g.stroke();
      try{if(LK[key])drawChar(g,X,Y-s*0.05,Math.max(1,s/13),LK[key],pose);}catch(e){}
      if(q.hp!==undefined&&q.hp<PUSH.BACKUP.hp){var bw=Math.round(s*0.6),fr=Math.max(0,q.hp/PUSH.BACKUP.hp);g.fillStyle="#0b0814";g.fillRect(Math.round(X-bw/2)-1,Math.round(Y-s*1.05)-1,bw+2,P*2+2);g.fillStyle=col;g.fillRect(Math.round(X-bw/2),Math.round(Y-s*1.05),Math.round(bw*fr),P*2);}
      g.globalAlpha=1;return;}
    if(q.k==="rope"){var RX2=V.X(q.x2),RY2=V.Y(q.y2),a1=left<600&&Math.floor(now/90)%2?0.4:1;g.globalAlpha=a1;   /* the Velvet rope: two brass posts, a red rope sagging between */
      [[X,Y],[RX2,RY2]].forEach(function(pt){g.fillStyle="rgba(0,0,0,.35)";g.fillRect(Math.round(pt[0])-P*3,Math.round(pt[1])-P,P*6,P*2);g.fillStyle="#120e1e";g.fillRect(Math.round(pt[0])-P*2,Math.round(pt[1]-s*0.95)-P,P*4,Math.round(s*0.95)+P*2);g.fillStyle="#d8b048";g.fillRect(Math.round(pt[0])-P,Math.round(pt[1]-s*0.9),P*2,Math.round(s*0.9));g.fillStyle="#f5e08a";g.fillRect(Math.round(pt[0])-P,Math.round(pt[1]-s*0.9),P,Math.round(s*0.9));g.fillStyle="#d8b048";g.fillRect(Math.round(pt[0])-P*2,Math.round(pt[1]-s*1.02),P*4,P*3);});
      var nn=14;for(var ri=0;ri<=nn;ri++){var ru=ri/nn,sag=Math.sin(ru*Math.PI)*s*0.22,rx=X+(RX2-X)*ru,ry=Y+(RY2-Y)*ru-s*0.72+sag;g.fillStyle="#120e1e";g.fillRect(Math.round(rx)-P*2,Math.round(ry)-P*2,P*4,P*4);g.fillStyle=ri%2?"#b8202e":"#E8505B";g.fillRect(Math.round(rx)-P,Math.round(ry)-P,P*2,P*2);}
      g.globalAlpha=0.5;g.strokeStyle=col;g.lineWidth=P;g.setLineDash([P*2,P*2]);g.beginPath();g.moveTo(X,Y);g.lineTo(RX2,RY2);g.stroke();g.setLineDash([]);g.globalAlpha=1;return;}
    if(q.k==="pcan"){var age2=PUSH.PCAN.ms-left,pop2=Math.min(1,age2/200),fire=((now-(q.until-PUSH.PCAN.ms))%PUSH.PCAN.every)<160;g.globalAlpha=fade?0.5:1;g.strokeStyle=col;PX.ringO(g,X,Y+P,s*0.5,s*0.25,0,P*2,P);   /* the Pyro cannon: a stubby mortar tube on a team-coloured base */
      var R2=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(X+x*P),Math.round(Y+y*P*pop2),Math.max(1,Math.round(w*P)),Math.max(1,Math.round(h*P*pop2)));};
      R2(-6,-3,12,4,"#120e1e");R2(-5,-2,10,2,col);R2(-4,-12,8,10,"#120e1e");R2(-3,-11,6,9,"#3a3448");R2(-2,-11,2,9,"#5a5670");R2(-4,-13,8,2,"#1a1a24");R2(-3,-7,6,1,"#F5C518");
      if(fire){R2(-3,-17,6,4,"#ffd34d");R2(-2,-19,4,3,"#fff3a0");R2(-4,-15,1,2,"#ff7a2e");R2(3,-15,1,2,"#ff7a2e");}else{var fl=Math.floor(now/120)%2;R2(-1,-14-fl,2,1,"#ff7a2e");}
      g.globalAlpha=1;return;}
    if(q.k==="fjet"){var JX2=V.X(q.x2),JY2=V.Y(q.y2),ready=!(q.boost&&q.boost>now),ja=Math.atan2(JY2-Y,JX2-X);g.globalAlpha=fade?0.5:1;   /* the flame jet: a nozzle on the wall, pointing across the lane (its lane shown faintly to its own team) */
      if(mine){g.globalAlpha=0.22;g.strokeStyle="#ff7a2e";g.lineWidth=Math.max(2,s*0.5);g.beginPath();g.moveTo(X,Y);g.lineTo(JX2,JY2);g.stroke();g.globalAlpha=fade?0.5:1;}
      var c0=Math.cos(ja),s0=Math.sin(ja);g.fillStyle="#120e1e";g.fillRect(Math.round(X-P*4),Math.round(Y-s*0.7-P*4),P*8,P*8);g.fillStyle="#5a5670";g.fillRect(Math.round(X-P*3),Math.round(Y-s*0.7-P*3),P*6,P*6);g.fillStyle=col;g.fillRect(Math.round(X-P*3),Math.round(Y-s*0.7+P),P*6,P*2);
      g.fillStyle="#26222F";for(var nz=1;nz<=4;nz++)g.fillRect(Math.round(X+c0*nz*P*1.5)-P,Math.round(Y-s*0.7+s0*nz*P*1.5)-P,P*2,P*2);g.fillStyle=ready?"#ff7a2e":"#5a3020";g.fillRect(Math.round(X+c0*P*6)-P,Math.round(Y-s*0.7+s0*P*6)-P,P*2,P*2);
      if(ready&&Math.floor(now/200)%3===0){g.fillStyle="#ffd34d";g.fillRect(Math.round(X+c0*P*7)-P/2,Math.round(Y-s*0.7+s0*P*7)-P,P,P);}g.globalAlpha=1;return;}
    if(q.k==="wtrail"){var X2=V.X(q.x2),Y2=V.Y(q.y2),L=Math.hypot(X2-X,Y2-Y),n=Math.max(3,Math.round(L/(P*3))),wd=s*PUSH.WOD.tr,ux=L?(X2-X)/L:1,uy=L?(Y2-Y)/L:0,a0=left<900?left/900:1;   /* a torn-up, smouldering strip: scorch marks in the team colour, embers flickering up */
      g.save();g.lineCap="round";g.globalAlpha=0.5*a0*(0.85+0.15*Math.sin(now/120));g.strokeStyle="#ff7a2e";g.lineWidth=wd*1.5;g.beginPath();g.moveTo(X,Y);g.lineTo(X2,Y2);g.stroke();   /* a glowing band you can't miss */
      g.globalAlpha=0.8*a0;g.strokeStyle="#2a0f08";g.lineWidth=wd*0.9;g.stroke();g.globalAlpha=0.9*a0;g.strokeStyle=col;g.lineWidth=Math.max(2,P*2);g.setLineDash([P*4,P*3]);g.lineDashOffset=-now/40;g.stroke();g.restore();
      for(var i=0;i<=n;i++){var u=i/n,cx=X+(X2-X)*u,cy=Y+(Y2-Y)*u,hs=Math.sin(i*12.9898)*43758.5453;hs-=Math.floor(hs);var w2=wd*(0.7+hs*0.5);
        g.globalAlpha=0.55*a0;g.fillStyle="#1a0d0a";g.fillRect(Math.round(cx-uy*w2-P*1.5),Math.round(cy+ux*w2*0.6-P*1.5),P*3,P*3);g.fillRect(Math.round(cx+uy*w2-P*1.5),Math.round(cy-ux*w2*0.6-P*1.5),P*3,P*3);g.fillRect(Math.round(cx)-P*2,Math.round(cy)-P*2,P*4,P*4);
        g.globalAlpha=0.45*a0;g.fillStyle=col;g.fillRect(Math.round(cx-uy*w2*0.5)-P,Math.round(cy+ux*w2*0.3)-P,P*2,P*2);g.fillRect(Math.round(cx+uy*w2*0.5)-P,Math.round(cy-ux*w2*0.3)-P,P*2,P*2);
        var ph=(now/380+hs*7)%1,fl=Math.floor(now/90+i)%3;g.globalAlpha=(1-ph)*0.9*a0;g.fillStyle=fl===0?"#ffd34d":fl===1?"#ff7a2e":"#E8505B";g.fillRect(Math.round(cx+(hs-0.5)*w2*1.4),Math.round(cy-ph*s*0.7-P),P*(hs>0.6?2:1),P*(hs>0.6?2:1));}
      g.globalAlpha=1;return;}
    if(q.k==="tuba"){P=Math.max(1,Math.round(s/9));var age=PUSH.TUBA.ms-left,pop=Math.min(1,age/220),R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(X+x*P),Math.round(Y+y*P*pop),Math.max(1,Math.round(w*P)),Math.max(1,Math.round(h*P*pop)));},blow=((now/PUSH.TUBA.every)%1)<0.25;   /* the tuba player: pops up out of the floor, puffs on every note */
      g.globalAlpha=fade?0.5:1;g.strokeStyle=col;PX.ringO(g,X,Y+P,s*0.55,s*0.27,0,P*2,P);
      if(q.hp!==undefined&&q.hp<PUSH.TUBA.hp){var bw0=Math.round(s*0.9),fr0=Math.max(0,q.hp/PUSH.TUBA.hp);g.fillStyle="#0b0814";g.fillRect(Math.round(X-bw0/2)-P,Math.round(Y-s*1.3)-P,bw0+P*2,P*2+P*2);g.fillStyle=fr0<0.35?"#E8505B":col;g.fillRect(Math.round(X-bw0/2),Math.round(Y-s*1.3),Math.round(bw0*fr0),P*2);}
      R(-3,-1,2,2,"#120e1e");R(1,-1,2,2,"#120e1e");R(-3,-5,2,4,"#2a2440");R(1,-5,2,4,"#2a2440");   /* legs */
      R(-4,-11,8,7,"#120e1e");R(-3,-10,6,5,col);R(-1,-10,2,5,"#f0e6d0");   /* band jacket in the team colour, white front */
      R(-3,-15,6,5,"#120e1e");R(-2,-14,4,3,"#e8b48a");R(-1,-13,1,1,"#120e1e");R(1,-13,1,1,"#120e1e");R(-3,-16,6,2,"#1d1838");R(-2,-17,4,1,col);   /* head and a band cap */
      R(-1,-11,2,1,blow?"#e8907a":"#c97a66");   /* cheeks puffed when he blows */
      R(-5,-10,7,7,"#120e1e");R(-4,-9,5,5,"#c99a2a");R(-3,-8,3,3,"#8a6418");R(-2,-7,1,1,"#c99a2a");   /* the coil */
      R(1,-15,3,6,"#120e1e");R(2,-14,1,5,"#e8b83a");R(0,-19,7,4,"#120e1e");R(1,-18,5,2,"#f5d36a");R(2,-17,3,1,"#3a2c10");   /* the bell, up and over his shoulder */
      if(blow){g.globalAlpha=0.6;R(1,-22,1,1,"#fff");R(4,-23,1,1,"#fff");R(6,-21,1,1,"#fff");}g.globalAlpha=1;return;}
    if(q.k==="turret"&&q.hp!==undefined&&q.hp<PUSH.TURRET.hp){var bw=Math.round(s*0.9),bh2=Math.max(3,P*2),fr=Math.max(0,q.hp/PUSH.TURRET.hp);g.fillStyle="#0b0814";g.fillRect(Math.round(X-bw/2)-P,Math.round(Y-s*1.15)-P,bw+P*2,bh2+P*2);g.fillStyle=fr<0.35?"#E8505B":col;g.fillRect(Math.round(X-bw/2),Math.round(Y-s*1.15),Math.round(bw*fr),bh2);}   /* a damaged turret shows its health */
    if(q.k==="turret"){g.globalAlpha=fade?0.5:1;var bst=q.boost&&q.boost>now;g.strokeStyle=col;PX.ringO(g,X,Y+P,s*0.6,s*0.3,0,P*2,P);   /* a team ring on the floor */
      g.fillStyle=col;g.fillRect(Math.round(X-s*0.45)-P*2,Math.round(Y-s*1.05)-P*2,Math.round(s*0.9)+P*4,Math.round(s*1.05)+P*3);   /* outlined in the team colour so it doesn't blend in */
      if(bst&&Math.floor(now/60)%2){g.fillStyle="#F5C518";g.fillRect(Math.round(X-s*0.45)-P*3,Math.round(Y-s*1.05)-P*3,Math.round(s*0.9)+P*6,P);g.fillRect(Math.round(X-s*0.45)-P*3,Math.round(Y)+P,Math.round(s*0.9)+P*6,P);}
      g.fillStyle="#120e1e";g.fillRect(Math.round(X-s*0.45),Math.round(Y-s*1.05),Math.round(s*0.9),Math.round(s*1.05));g.fillStyle="#2a2440";g.fillRect(Math.round(X-s*0.38),Math.round(Y-s*0.98),Math.round(s*0.76),Math.round(s*0.92));
      g.fillStyle="#0b0814";PX.disc(g,X,Y-s*0.68,s*0.22,P);PX.disc(g,X,Y-s*0.28,s*0.14,P);g.fillStyle=col;g.fillRect(Math.round(X-s*0.38),Math.round(Y-s*1.05),Math.round(s*0.76),P*2);
      g.fillStyle=Math.floor(now/(bst?120:400))%2?"#ffffff":col;g.fillRect(Math.round(X)-P*2,Math.round(Y-s*1.05)-P*4,P*4,P*3);g.globalAlpha=1;}   /* a light on top: blinks (fast when boosted) */
    else if(q.k==="trap"&&q.x2!==undefined&&(q.x2||q.y2)){var X2=V.X(q.x2),Y2=V.Y(q.y2),L=Math.hypot(X2-X,Y2-Y),n=Math.max(4,Math.round(L/P));g.globalAlpha=mine?(fade?0.45:0.95):0.3;
      /* an audio cable lying on the floor: it wobbles a little along its length, with a jack plug at each end */
      for(var pass=0;pass<2;pass++){g.fillStyle=pass?(mine?"#1e1a2a":"#3a3448"):"#0b0814";var w=pass?P:P*2+P;
        for(var i=0;i<=n;i++){var u=i/n,wob=Math.sin(u*Math.PI*3+q.x*3)*P*1.2*Math.sin(u*Math.PI),nx=-(Y2-Y)/(L||1),ny=(X2-X)/(L||1);g.fillRect(Math.round(X+(X2-X)*u+nx*wob-w/2),Math.round(Y+(Y2-Y)*u+ny*wob-w/2),w,w);}}
      if(q.live){g.globalAlpha=0.95;var sp=(now/90)%6;for(var j=0;j<n;j++){if(((j+Math.floor(sp))%6)>1)continue;var u2=j/n;g.fillStyle=j%2?col:"#ffffff";g.fillRect(Math.round(X+(X2-X)*u2-P),Math.round(Y+(Y2-Y)*u2-P),P*2,P*2);}}   /* live: current runs along it */
      else if(mine){for(var j=1;j<n;j+=6){var u2=j/n;g.fillStyle=col;g.fillRect(Math.round(X+(X2-X)*u2-P/2),Math.round(Y+(Y2-Y)*u2-P/2),P,P);}}
      [[X,Y],[X2,Y2]].forEach(function(e){g.fillStyle="#0b0814";g.fillRect(Math.round(e[0]-P*2),Math.round(e[1]-P*2),P*4,P*4);g.fillStyle="#C9CED8";g.fillRect(Math.round(e[0]-P),Math.round(e[1]-P*1.5),P*2,P*3);g.fillStyle=mine?col:"#5a5470";g.fillRect(Math.round(e[0]-P*1.5),Math.round(e[1]+P*0.5),P*3,P);});
      g.globalAlpha=1;}
    else if(q.k==="cab0"){var bl=Math.floor(now/260)%2;g.globalAlpha=0.95;g.fillStyle="#0b0814";g.fillRect(Math.round(X-P*3),Math.round(Y-P*2),P*6,P*5);g.fillStyle="#2a2440";g.fillRect(Math.round(X-P*2),Math.round(Y-P),P*4,P*3);   /* the coil, waiting for its other end */
      g.fillStyle=bl?col:"#C9CED8";g.fillRect(Math.round(X-P/2),Math.round(Y-P*2.5),P,P*2);g.globalAlpha=1;}
    else if(q.k==="trap"){g.globalAlpha=mine?(fade?0.4:0.85):0.25;g.strokeStyle="#120e1e";PX.ringO(g,X,Y,s*0.38,s*0.2,0,P*2,P);g.strokeStyle=mine?col:"#3a3448";PX.ringO(g,X,Y,s*0.3,s*0.15,0,P,P);g.globalAlpha=1;}
    else if(q.k==="pad"){var x1=X,y1=Y,x2=V.X(q.x2),y2=V.Y(q.y2),n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/(P*2)));g.globalAlpha=fade?0.4:0.9;
      for(var i=0;i<=n;i++){var u=i/n,px=Math.round(x1+(x2-x1)*u),py=Math.round(y1+(y2-y1)*u),h=q.bar?s*0.7:s*(0.55+0.2*Math.sin(now/90+i));g.fillStyle="#120e1e";g.fillRect(px-P,Math.round(py-h)-P,P*3,Math.round(h)+P*2);g.fillStyle=q.bar?"#8a6a3a":(i%2?col:"#3DF2FF");g.fillRect(px,Math.round(py-h),P,Math.round(h));}g.globalAlpha=1;}};
  /* the drum tech's shield: a big bass drum held up in front, plus a faint line showing the wall it makes */
  /* the Conductor's orchestra: musicians on chairs sat round a ring, the wall nobody passes while it lasts; they bow and blow,
     sit down as it starts and get up and go when it ends */
  PUSH.drawOrch=function(g,o,V,s,now,col){var P=Math.max(1,Math.round(s/11)),left=o.until-now,ms=PUSH.ORCH.ms,age=ms-left,up=Math.min(1,age/250,left/250);if(up<=0)return;
    var cx=V.X(o.x),cy=V.Y(o.y),rr=o.r*s,n=Math.max(10,Math.round(2*Math.PI*o.r/0.75)),L=[];
    g.globalAlpha=0.35*up;g.strokeStyle=col;g.lineWidth=Math.max(2,P*2);g.beginPath();g.arc(cx,cy,rr,0,Math.PI*2);g.stroke();g.globalAlpha=1;
    for(var i=0;i<n;i++){var a=i/n*Math.PI*2;L.push({a:a,x:cx+Math.cos(a)*rr,y:cy+Math.sin(a)*rr,k:i%4});}L.sort(function(p,q){return p.y-q.y;});
    L.forEach(function(m,j){var x=Math.round(m.x),y=Math.round(m.y),dy=Math.round((1-up)*P*8),b=Math.sin(now/140+m.a*3),R=function(xx,yy,w,h,c){g.fillStyle=c;g.fillRect(x+xx*P,y+yy*P+dy,w*P,h*P);};
      g.globalAlpha=up;R(-3,-1,6,2,"#120e1e");R(-2,-1,4,1,"#5a3a1e");R(-3,-1,1,3,"#3a2614");R(2,-1,1,3,"#3a2614");   /* the chair */
      R(-3,-9,6,8,"#120e1e");R(-2,-8,4,6,"#1d1838");R(-1,-8,2,2,"#f0e6d0");   /* black concert dress, white collar */
      R(-2,-13,4,4,"#120e1e");R(-1,-12,2,2,["#e8b48a","#c98a5a","#8a5a3a","#f0c8a0"][m.k]);R(-2,-13,4,1,["#2a1a10","#d8c070","#1a1414","#8a4a2a"][m.k]);
      if(m.k===0||m.k===2){R(1,-9,3,2,"#120e1e");R(1,-9,2,1,"#9a5a2a");R(-3+Math.round(b*1.5),-10,5,1,"#e8e4ff");}   /* violin under the chin, the bow going */
      else if(m.k===1){R(-4,-8,3,8,"#120e1e");R(-3,-7,1,6,"#7a4e2a");R(-5,-4+Math.round(b),5,1,"#e8e4ff");}   /* cello between the knees */
      else{R(1,-10,4,4,"#120e1e");R(2,-9,2,2,"#e8b83a");R(3,-12+Math.round(Math.abs(b)),2,2,"#f5d36a");}   /* a horn */
      g.fillStyle=col;g.fillRect(x-P,y+P*2+dy,P*2,P);});g.globalAlpha=1;};
  /* Road Warrior's chrome stop sign, held up in front (a = facing). frac = how much it has left (dents and goes dark as it breaks) */
  /* Pulse's glow toss: a spinning glow stick with a short light trail */
  PUSH.drawGtoss=function(g,X,Y,s,vx,vy,now,col,crit){var P=Math.max(1,Math.round(s/16)),a=now/70,c=Math.cos(a),sn=Math.sin(a),C=crit?"#F5C518":col?"#3DF2FF":"#FF3DA8",ta=Math.atan2(vy,vx);
    for(var i=1;i<6;i++){g.globalAlpha=0.35-i*0.06;g.fillStyle=C;g.fillRect(Math.round(X-Math.cos(ta)*i*P*2)-P,Math.round(Y-Math.sin(ta)*i*P*2)-P,P*2,P*2);}
    g.globalAlpha=0.3;g.fillStyle=C;g.fillRect(Math.round(X)-P*4,Math.round(Y)-P*4,P*8,P*8);g.globalAlpha=1;for(var k=-3;k<=3;k++){g.fillStyle=Math.abs(k)===3?"#26222F":k===0?"#ffffff":C;g.fillRect(Math.round(X+c*k*P)-P,Math.round(Y+sn*k*P)-P,P*2,P*2);}};
  PUSH.drawStopShield=function(g,X,Y,s,a,frac,now,small){var P=Math.max(1,Math.round(s/16)),c=Math.cos(a),sn=Math.sin(a),d=small?0.25:0.55,cx=Math.round(X+c*s*d),cy=Math.round(Y-s*0.55+sn*s*d*0.5),W=small?10:16,hw=W/2;
    var body=frac>0.35?"#9aa0b0":"#6a6e7a",edge="#5a5e6a",shine="#ffffff";
    for(var i=0;i<W;i++){var e=i<W*0.25?Math.round(W*0.25-i):i>W*0.75-1?Math.round(i-(W*0.75-1)):0;g.fillStyle="#120e1e";g.fillRect(cx-(hw-e)*P-P,cy+(i-hw)*P,((W-2*e)+2)*P,P);g.fillStyle=i===0||i===W-1?edge:body;g.fillRect(cx-(hw-e)*P,cy+(i-hw)*P,(W-2*e)*P,P);}
    g.fillStyle="#FF3DA8";g.fillRect(cx-(hw-3)*P,cy-P*(small?1:2),(W-6)*P,P*(small?2:3));if(!small){g.fillStyle=shine;g.fillRect(cx-(hw-3)*P,cy-(hw-2)*P,3*P,P);g.fillRect(cx-(hw-2)*P,cy-(hw-3)*P,P,2*P);}
    if(frac<0.6){g.fillStyle="#3a3e4a";g.fillRect(cx+2*P,cy+2*P,2*P,P);g.fillRect(cx-4*P,cy+3*P,P,2*P);}};
  PUSH.drawDrumShield=function(g,X,Y,s,a,col,frac,now,seg,V,crash,carry,hit,ends){if(carry)return carryDrum(g,X,Y,s,a,col,now,crash,hit,ends);
    var P=Math.max(1,Math.round(s/14)),c=Math.cos(a),sn=Math.sin(a),dx=X+c*s*0.82,dy=Y-s*0.66+sn*s*0.3,R=Math.round(s*0.92),side=Math.abs(c),w=Math.max(Math.round(R*0.3),Math.round(R*(1-side*0.65)));   /* a full-size bass drum stood on its rim */
    var dep=Math.round(s*0.55*side),bx=Math.round(dx-Math.sign(c||1)*dep);   /* its shell, seen side-on: the back head behind the front one */
    if(dep>P){g.fillStyle="#120e1e";g.fillRect(Math.min(bx,dx)-P,Math.round(dy-R),Math.abs(dx-bx)+P*2,R*2);g.fillStyle="#8a2232";g.fillRect(Math.min(bx,dx),Math.round(dy-R+P),Math.abs(dx-bx),R*2-P*2);g.fillStyle="#c43a4a";g.fillRect(Math.min(bx,dx),Math.round(dy-R+P*3),Math.abs(dx-bx),Math.round(R*0.5));
      g.fillStyle=col;g.fillRect(Math.min(bx,dx),Math.round(dy-R+P),Math.abs(dx-bx),P*2);g.fillRect(Math.min(bx,dx),Math.round(dy+R-P*3),Math.abs(dx-bx),P*2);g.fillStyle="#9aa0b8";for(var lg=0;lg<3;lg++){var lx=Math.round(Math.min(bx,dx)+Math.abs(dx-bx)*(lg+0.5)/3);g.fillRect(lx-P/2,Math.round(dy-R+P*3),P,R*2-P*6);}   /* hoops and tension rods along the shell */
      g.fillStyle="#120e1e";g.fillRect(Math.round(dx-Math.sign(c||1)*dep*0.3)-P,Math.round(dy+R-P),P*2,P*4);g.fillRect(Math.round(bx+Math.sign(c||1)*dep*0.2)-P,Math.round(dy+R-P),P*2,P*4);}   /* the spurs it stands on */
    if(seg){g.globalAlpha=0.35+0.15*Math.sin(now/150);g.fillStyle=col;var x0=V.X(seg[0]),y0=V.Y(seg[1])-s*0.5,x1=V.X(seg[2]),y1=V.Y(seg[3])-s*0.5,n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0)/(P*3)));for(var i=0;i<=n;i++){var u=i/n;g.fillRect(Math.round(x0+(x1-x0)*u)-P,Math.round(y0+(y1-y0)*u)-P*3,P*2,P*6);}g.globalAlpha=1;}
    for(var yy=-R;yy<=R;yy++){var hw=Math.floor(Math.sqrt(R*R-yy*yy)*w/R);if(hw<=0)continue;g.fillStyle="#120e1e";g.fillRect(Math.round(dx-hw)-P,Math.round(dy+yy),hw*2+P*2,1);}
    for(var y2=-R+P;y2<=R-P;y2++){var hw2=Math.floor(Math.sqrt((R-P)*(R-P)-y2*y2)*w/R);if(hw2<=0)continue;g.fillStyle=Math.abs(y2)>R-P*3?col:"#c43a4a";g.fillRect(Math.round(dx-hw2),Math.round(dy+y2),hw2*2,1);   /* shell + hoop */
      var hw3=Math.floor(Math.sqrt(Math.max(0,(R-P*3)*(R-P*3)-y2*y2))*w/R);if(hw3>0){g.fillStyle=frac<0.3&&Math.floor(now/120)%2?"#ffd0d0":"#f2efe6";g.fillRect(Math.round(dx-hw3),Math.round(dy+y2),hw3*2,1);}}   /* the skin (blinks when nearly broken) */
    g.fillStyle="#9aa0b8";for(var k=0;k<10;k++){var la=k*Math.PI/5+0.3;g.fillRect(Math.round(dx+Math.cos(la)*(R-P*2)*w/R)-P/2,Math.round(dy+Math.sin(la)*(R-P*2))-P/2,P,P);}   /* lugs */
    var er=Math.round(R*0.42),ew=Math.max(1,Math.round(er*w/R));g.strokeStyle=col;g.lineWidth=P*2;g.beginPath();g.ellipse(dx,dy,ew,er,0,0,Math.PI*2);g.stroke();g.fillStyle=col;g.fillRect(Math.round(dx-ew*0.5),Math.round(dy-P),Math.round(ew),P*2);g.fillRect(Math.round(dx-P),Math.round(dy-er*0.5),P*2,Math.round(er));   /* the band's logo on the front head */
    if(crash!==undefined)drumCymbal(g,dx,dy,R,w,c,P,now,crash);
    if(frac<1){g.fillStyle="#000";g.fillRect(Math.round(dx-R*0.6)-1,Math.round(dy+R+P*2)-1,Math.round(R*1.2)+2,P*2+2);g.fillStyle=col;g.fillRect(Math.round(dx-R*0.6),Math.round(dy+R+P*2),Math.round(R*1.2*frac),P*2);}};   /* the drum's own health */
  function drumCymbal(g,dx,dy,R,w,c,P,now,crash){   /* the crash cymbal on a short rod on top of the drum, and the mallet: it rests up by the cymbal, and on a crash it lifts and comes down on it (the cymbal wobbles and shimmers) */
      var ck=crash>0?(now-crash)/450:9,wob=ck<1.6?Math.sin(ck*14)*(1.6-ck)*0.5:0,sg=Math.sign(c||1),cyx=dx-sg*w*0.15,cyy=Math.round(dy-R-P*4),cw=Math.round(R*0.8),ch=Math.max(P*2,Math.round(P*2.4));
      g.fillStyle="#120e1e";g.fillRect(Math.round(cyx)-P,cyy,P*2,Math.round(dy-R-cyy)+P);g.fillStyle="#9aa0b8";g.fillRect(Math.round(cyx-P/2),cyy,P,Math.round(dy-R-cyy));
      for(var cx3=-cw;cx3<=cw;cx3+=1){var u3=cx3/cw,yo=Math.round(u3*wob*P*3+Math.abs(u3)*P*1.2),hh3=Math.max(1,Math.round(ch*(1-Math.abs(u3)*0.6)));g.fillStyle="#120e1e";g.fillRect(Math.round(cyx+cx3),cyy+yo-hh3-1,1,hh3+2);g.fillStyle=Math.abs(u3)<0.15?"#8a6a2a":(cx3+Math.round(now/90))%7===0&&ck<1.6?"#fff6c0":Math.abs(u3)>0.85?"#b8862a":"#F5C518";g.fillRect(Math.round(cyx+cx3),cyy+yo-hh3,1,hh3);}
      if(ck<1.2){g.globalAlpha=Math.max(0,1-ck/1.2)*0.8;g.strokeStyle="#ffe58a";g.lineWidth=P;for(var rg=0;rg<2;rg++){var rr=cw*(0.8+ck*(1.4+rg*0.8));g.beginPath();g.ellipse(cyx,cyy,rr,rr*0.35,0,0,Math.PI*2);g.stroke();}g.globalAlpha=1;}
      if(ck>=1)return;   /* the cymbal's mallet only comes out for the crash (at rest his two mallets are on the drum) */
      var gx0=dx-sg*(w+P*2),gy0=dy-R*0.2,ML=R*0.95,tA=Math.atan2(cyy-gy0,(cyx-sg*cw*0.25)-gx0),rA=Math.PI/2-sg*0.25,uA=tA-sg*0.9,ma=ck<0.18?rA+(uA-rA)*(ck/0.18):ck<0.3?uA+(tA-uA)*((ck-0.18)/0.12):ck<0.7?tA:ck<1?tA+(rA-tA)*((ck-0.7)/0.3):rA,hx0=gx0+Math.cos(ma)*ML,hy0=gy0+Math.sin(ma)*ML;   /* the mallet: hangs from his hand by the drum; on a crash it lifts back, then comes down on the cymbal */
      var mn=Math.max(2,Math.round(Math.hypot(hx0-gx0,hy0-gy0)/P));for(var mi=0;mi<=mn;mi++){var mu=mi/mn;g.fillStyle="#120e1e";g.fillRect(Math.round(gx0+(hx0-gx0)*mu)-P,Math.round(gy0+(hy0-gy0)*mu)-P,P*2,P*2);}
      for(var mj=0;mj<=mn;mj++){var mv=mj/mn;g.fillStyle="#c9a26a";g.fillRect(Math.round(gx0+(hx0-gx0)*mv-P/2),Math.round(gy0+(hy0-gy0)*mv-P/2),P,P);}
      g.fillStyle="#120e1e";g.fillRect(Math.round(hx0-P*2)-1,Math.round(hy0-P*2)-1,P*4+2,P*4+2);g.fillStyle="#f2efe6";g.fillRect(Math.round(hx0-P*2),Math.round(hy0-P*2),P*4,P*4);}
  /* the Bass drummer's drum on its harness, like a marching bass drum (Brian's ref): the heads face out to his left and right.
     Side on: the drum sits in front of his chest and we look straight at the head (a big round drum face); the near hand works a mallet on it.
     Facing us: the drum runs across his belly, so we see the shell side on with a head edge-on at each end and a mallet held up by each.
     From behind: the drum is in front of him, so only its two ends and the mallet heads show either side of his body.
     hit: 0..1 through a mallet strike (the attack), else >=1 */
  /* where the Bass drummer's hands go on the carried drum, side on / three-quarter (screen px): the near hand low on the near head, the far hand on the lower back rim. The hero's arms reach to these (venue AVREACH) */
  PUSH.drumHands=function(X,Y,s,a){var ca=Math.cos(a),sg=ca>=0?1:-1;if(Math.abs(ca)<=0.35)return null;var R0=Math.round(s*0.62),kx=Math.max(0.55,Math.min(1,0.55+0.45*(Math.abs(ca)-0.35)/0.6)),RX=Math.max(Math.max(1,Math.round(s/14))*3,Math.round(R0*kx)),cx=Math.round(X+sg*(s*0.3+RX)),cy=Math.round(Y-s*0.9);
    return{sg:sg,near:[cx-sg*RX*0.5,cy+R0*0.5],far:[cx-sg*RX*0.92,cy+R0*0.62],cx:cx,cy:cy,RX:RX,R0:R0};};
  function carryDrum(g,X,Y,s,a,col,now,crash,hit,ends){var P=Math.max(1,Math.round(s/14)),ca=Math.cos(a),sn=Math.sin(a),side=Math.abs(ca)>0.35,sg=ca>=0?1:-1,OUT="#120e1e",SH=shade(col,-0.35),SL="#c9ced8",SD="#7a8098",HEAD="#f4f2ea",HEAD2="#e2ddd2";
    hit=hit===undefined?9:hit;var sw=hit<1?(hit<0.4?hit/0.4:hit<0.55?1-(hit-0.4)/0.15*1.15:Math.max(-0.15,-0.15+(hit-0.55)/0.45*0.15)):0;   /* the strike: pull back, snap in (slightly past), settle */
    function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
    function L(x0,y0,x1,y1,w,c){var n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/P));for(var i=0;i<=n;i++){var u=i/n;R(x0+(x1-x0)*u-w*P/2,y0+(y1-y0)*u-w*P/2,w*P,w*P,c);}}
    function mallet(hx,hy,mx,my){L(hx,hy,mx,my,2.2,OUT);L(hx,hy,mx,my,1,"#c9a26a");var rb=Math.max(P*2,Math.round(s*0.09));R(mx-rb-1,my-rb-1,rb*2+2,rb*2+2,OUT);R(mx-rb,my-rb,rb*2,rb*2,"#f2efe6");R(mx-rb,my-rb,rb,rb,"#ffffff");R(hx-P*1.5,hy-P*1.5,P*3,P*3,"#e8b48a");}   /* a mallet: wooden shaft, white felt head, the hand on the grip */
    function rings(x,y,r){if(hit<0.45||hit>1)return;var q=(hit-0.45)/0.55;g.globalAlpha=(1-q)*0.8;g.strokeStyle="#fff6c0";g.lineWidth=P;g.beginPath();g.ellipse(x,y,r*(0.3+q*0.9),r*(0.3+q*0.9),0,0,Math.PI*2);g.stroke();g.globalAlpha=1;}
    var R0=Math.round(s*0.62);   /* the drum's head radius: a big marching bass drum, chin to thighs */
    if(side){if(ends)return;   /* side on and the three-quarter views: one pass (in front of him, or under him when he faces away) */
      var kx=Math.max(0.55,Math.min(1,0.55+0.45*(Math.abs(ca)-0.35)/0.6)),RX=Math.max(P*3,Math.round(R0*kx)),cx=Math.round(X+sg*(s*0.3+RX)),cy=Math.round(Y-s*0.9),rim=Math.max(P*2,Math.round(R0*0.16));   /* we see the near head round side on, narrowing to an oval as he turns toward or away from us */
      L(X-sg*s*0.05,Y-s*1.42,cx-sg*RX*0.3,cy-R0+P,2.4,OUT);L(X-sg*s*0.05,Y-s*1.42,cx-sg*RX*0.3,cy-R0+P,1,SL);   /* the carrier from his shoulder to the top of the drum */
      var fh=[cx-sg*RX*0.92,cy+R0*0.62],fsw=sw*0.6,fra=Math.atan2(-0.75,sg*0.55)+sg*(-fsw*1.1),FL=s*0.4;mallet(fh[0],fh[1],fh[0]+Math.cos(fra)*FL,fh[1]+Math.sin(fra)*FL);   /* the far hand: on the lower back rim, its mallet up the far side of the drum (mostly behind the near head) */
      (function(){var rx=-Math.sin(a),ry=Math.cos(a),nx=ry>=0?rx:-rx,ny=ry>=0?ry:-ry,Dp=s*0.95,dvx=-nx*Dp,dvy=-ny*Dp*0.22;if(Math.hypot(dvx,dvy)<P*2)return;   /* the shell: the drum is a cylinder across his body, so turned we see its side running back from the near head to the far one (straight side on it's almost all hidden behind the head) */
        var n=Math.max(2,Math.ceil(Math.hypot(dvx,dvy)/P));
        for(var i=n;i>=0;i--){var u=i/n;g.fillStyle=OUT;g.beginPath();g.ellipse(cx+dvx*u,cy+dvy*u,RX+P,R0+P,0,0,Math.PI*2);g.fill();}
        for(var j=n;j>=0;j--){var u2=j/n;g.fillStyle=u2>0.9?SD:col;g.beginPath();g.ellipse(cx+dvx*u2,cy+dvy*u2,RX,R0,0,0,Math.PI*2);g.fill();}
        for(var j2=n;j2>=0;j2--){var u3=j2/n;g.fillStyle=SH;g.beginPath();g.ellipse(cx+dvx*u3,cy+dvy*u3+R0*0.55,RX*0.82,R0*0.45,0,0,Math.PI);g.fill();}   /* shade along the underside */
        var ba=Math.atan2(dvy/R0,dvx/RX);[-1.15,-0.45,0.45,1.15].forEach(function(o){var ka=ba+Math.PI/2*Math.sign(o)*Math.min(1,Math.abs(o)/1.15)*0.98,ex=Math.cos(ka)*RX,ey=Math.sin(ka)*R0;L(cx+ex,cy+ey,cx+dvx*0.92+ex,cy+dvy*0.92+ey,1,SL);});   /* tension rods back along the shell */
        g.strokeStyle=SD;g.lineWidth=P;g.beginPath();g.ellipse(cx+dvx*0.92,cy+dvy*0.92,RX,R0,0,ba-Math.PI/2,ba+Math.PI/2);g.stroke();})();   /* the far hoop's edge */
      g.fillStyle=OUT;g.beginPath();g.ellipse(cx,cy,RX+P,R0+P,0,0,Math.PI*2);g.fill();
      for(var yy=-R0;yy<=R0;yy++){var hw=Math.round(kx*Math.sqrt(Math.max(0,R0*R0-yy*yy)));R(cx-hw,cy+yy,hw*2,1,yy<-R0*0.7||yy>R0*0.7?SH:col);}   /* the painted hoop (team colour) */
      var R1=R0-rim;for(var y2=-R1;y2<=R1;y2++){var h2=Math.round(kx*Math.sqrt(Math.max(0,R1*R1-y2*y2)));R(cx-h2,cy+y2,h2*2,1,y2<0?HEAD:HEAD2);}   /* the white head */
      for(var k=0;k<8;k++){var ka=k*Math.PI/4+0.39;R(cx+Math.cos(ka)*(R0-rim/2)*kx-P,cy+Math.sin(ka)*(R0-rim/2)-P,P*2,P*2,SL);}   /* claws round the hoop */
      R(cx-R1*0.5*kx,cy-P,R1*kx,P*2,col);   /* the band's mark on the head */
      if(crash!==undefined)drumCymbal(g,cx+sg*RX*0.35,cy,R0*0.85,RX*0.6,-sg,P,now,crash);   /* the cymbal on a short rod off the front of the top rim, below his face */
      var hx=cx-sg*RX*0.5,hy=cy+R0*0.5,ra=Math.atan2(-0.45,sg*0.8)+sg*(-sw*1.1),ML=s*0.42,mx=hx+Math.cos(ra)*ML,my=hy+Math.sin(ra)*ML;   /* the near hand low on the drum, the mallet up onto the head; a strike lifts it away and brings it down on the head */
      if(sw<0)mx+=sg*P;mallet(hx,hy,mx,my);rings(cx,cy,R1);return;}
    var back=sn<0,W2=Math.round(s*0.56),H2=R0,cx2=Math.round(X),cy2=Math.round(Y-s*0.9),eW=Math.max(P*2,Math.round(s*0.1));   /* facing us / away: the drum stands on his chest and belly (chin to belt), the shell to us, a head edge-on at each side */
    if(back&&ends){g.save();g.beginPath();g.rect(X-s*2,Y-s*2,s*1.55,s*3);g.rect(X+s*0.45,Y-s*2,s*1.55,s*3);g.clip();}   /* from behind: the ends drawn again over him, either side of his body, so the drum reads */
    if(!back){L(X-s*0.22,Y-s*1.42,cx2-W2*0.6,cy2-H2,1.6,OUT);L(X+s*0.22,Y-s*1.42,cx2+W2*0.6,cy2-H2,1.6,OUT);}   /* the harness straps over both shoulders */
    R(cx2-W2-1,cy2-H2-1,W2*2+2,H2*2+2,OUT);
    for(var y3=-H2;y3<H2;y3++)R(cx2-W2,cy2+y3,W2*2,1,y3<-H2+P*2||y3>=H2-P*2?SD:y3<-H2*0.4?shade(col,0.22):y3>H2*0.5?SH:col);   /* the shell, side on */
    [-0.75,-0.25,0.25,0.75].forEach(function(u){R(cx2-W2,cy2+u*H2-P/2,W2*2,P,SL);});   /* tension rods run across, head to head */
    [-1,1].forEach(function(e){var ex=cx2+e*W2;R(ex-eW/2-1,cy2-H2-P-1,eW+2,H2*2+P*2+2,OUT);R(ex-eW/2,cy2-H2-P,eW,H2*2+P*2,e<0?"#1d1828":"#2a2438");R(ex-eW/2+P,cy2-H2,eW-P*2,H2*2,HEAD2);});   /* a head edge-on at each end, in its black hoop */
    if(crash!==undefined&&!back)drumCymbal(g,cx2+W2+eW*0.5,cy2-H2*0.2,H2*0.55,W2*0.6,1,P,now,crash);   /* the cymbal mounted off his side of the drum, below his face */
    [-1,1].forEach(function(e){var hx=cx2+e*(W2+eW*0.4),hy=cy2+H2*0.55,str=e>0?sw:sw*0.6,ra=-Math.PI/2+e*(0.25-str*0.9),ML=s*0.46,mx=hx+Math.cos(ra)*ML,my=hy+Math.sin(ra)*ML;if(!back)mallet(hx,hy,mx,my);if(!back&&e>0)rings(cx2+W2,cy2,H2*1.4);});   /* a mallet up by each head: the strike swings them in onto the heads */
    if(back&&ends)g.restore();
  }
  /* Thunder roll: a dome over the team */
  PUSH.drawDome=function(g,X,Y,R,col,now,left){var P=Math.max(2,Math.round(R/20)),fl=left<600&&Math.floor(now/90)%2;g.globalAlpha=fl?0.08:0.16;g.fillStyle=col;PX.oval(g,X,Y,R,R*0.6,0,P);
    g.globalAlpha=fl?0.3:0.75;g.strokeStyle=col;PX.ringO(g,X,Y,R,R*0.6,0,P*2,P);g.strokeStyle="#ffffff";g.globalAlpha=0.35;for(var k=0;k<3;k++){var hr=R*(0.35+k*0.22),hy=Y-R*(0.55-k*0.12);PX.ringO(g,X,hy,hr,hr*0.35,0,P,P);}   /* dome bands */
    g.fillStyle="#F5C518";g.globalAlpha=0.8;for(var j=0;j<10;j++){var ja=j*Math.PI/5+now/1200;g.fillRect(Math.round(X+Math.cos(ja)*R)-P,Math.round(Y+Math.sin(ja)*R*0.6)-P,P*2,P*2);}g.globalAlpha=1;};
  PUSH.drawCabBack=function(g,X,Y,s,back){var P=Math.max(1,Math.round(s/16)),w=Math.round(s*0.62),h=Math.round(s*0.7),x=Math.round(X-w/2),y=Math.round(Y-h/2);
    g.fillStyle="#050308";g.fillRect(x-P,y-P,w+2*P,h+2*P);g.fillStyle="#1d1828";g.fillRect(x,y,w,h);g.fillStyle="#3a3452";g.fillRect(x,y,w,P);g.fillRect(x,y,P,h);
    if(back){g.fillStyle="#2a2440";g.fillRect(x+P*2,y+P*2,w-P*4,h-P*4);g.fillStyle="#c9ced8";g.fillRect(Math.round(X-P*2),y+P,P*4,P);g.fillStyle="#3a2414";g.fillRect(x+P,y+Math.round(h*0.3),w-P*2,P);g.fillRect(x+P,y+Math.round(h*0.65),w-P*2,P);}   /* the back panel, handle, straps */
    else{g.fillStyle="#c9ced8";g.fillRect(Math.round(X-P*2),y-P,P*4,P);}};
  /* the Sub drop: a low wave rolling along the floor (rings of sound round a dark core, pulsing) */
  PUSH.drawRock=function(g,X,Y,s,rot){var P=Math.max(1,Math.round(s/8)),r=s*0.42,ph=(rot*3)%1;X=Math.round(X);Y=Math.round(Y);
    g.fillStyle="rgba(40,20,90,.45)";PX.oval(g,X,Y+r*0.3,r*1.2,r*0.5,0,P);
    [[1.25,"#3DF2FF",0.35],[0.9,"#8a7dff",0.8],[0.55,"#d8d0ff",1]].forEach(function(q,i){var rr=r*q[0]*(0.85+0.3*((ph+i*0.3)%1));g.strokeStyle=q[1];g.globalAlpha=q[2];PX.ringO(g,X,Y,rr,rr*0.62,0,Math.max(P,2),P);});g.globalAlpha=1;
    g.fillStyle="#120e1e";PX.oval(g,X,Y,r*0.3,r*0.2,0,P);};
  CTF.cdLeft=function(st,id,now){return Math.max(0,CTF.K_PULSE_MS-(now-(st.cd[id]||-1e9)));};
  CTF.boxLeft=function(st,i,now){var t=st.box&&st.box[i]||0;return t?Math.max(0,CTF.K_BOX_MS-(now-t)):0;};
  /* the sprint meter s = {e: 0..1, on}: holding sprint with enough charge runs you faster and drains it; otherwise it charges.
     Returns the speed multiplier for this step. */
  /* bodies: you can't walk through the other team, so you can block for a teammate. b is {x,y}; pushes it out of any enemy nearby (on foot only) */
  CTF.bump=function(I,st,id,b,now){if(st.kart)return;var t=st.teams[id];if(t===undefined)return;for(var o in st.pos){if(o===id||st.teams[o]===undefined||st.teams[o]===t)continue;var q=st.pos[o];if(now-q[2]>600||(st.tagged[o]&&now-st.tagged[o]<1500))continue;
    var dx=b.x-q[0],dy=b.y-q[1],d=Math.hypot(dx,dy);if(d>=CTF.BODY_R)continue;if(d<1e-3){dx=t?1:-1;dy=0;d=1;}var k=(CTF.BODY_R-d)*0.5;CTF.move(I,b,dx/d*k,dy/d*k);}};
  CTF.sprint=function(s,want,dt){if(want&&s.e>0&&(s.on||s.e>=CTF.SPRINT_MIN)){s.on=true;s.e=Math.max(0,s.e-dt/CTF.STAM);if(s.e<=0)s.on=false;}
    else{s.on=false;s.e=Math.min(1,s.e+dt/CTF.CHARGE);}return s.on?CTF.SPRINT:1;};
  /* how long until refill i is back (ms, 0 = it's there) */
  CTF.refillLeft=function(st,i,now){var t=st.refill&&st.refill[i]||0;return t?Math.max(0,CTF.REFILL_MS-(now-t)):0;};
  /* a bot's sprint: when it has the flag, is chasing a thief or a carrier is near, or has a long run ahead on a full meter */
  CTF.botSprint=function(st,I,id,x,y,goal,s){var t=CTF.teamOf(st,id);if(CTF.carrying(st,id)>=0)return true;if(st.flags[t].at)return true;
    return s.e>0.95&&Math.hypot(goal[0]-x,goal[1]-y)>9;};
  /* a shortest path step through the grid (for the bots): the next tile centre to head for on the way from a to b */
  CTF.path=function(I,ax,ay,bx,by,pads){
    if(!(isFinite(ax)&&isFinite(ay)&&isFinite(bx)&&isFinite(by))){if(CTF.onBadPath)CTF.onBadPath(ax,ay,bx,by);return isFinite(bx)&&isFinite(by)?[bx,by]:[ax,ay];}   /* never search from or to nowhere (it would never end) */
    var w=I.w,h=I.h,sx=Math.max(0,Math.min(w-1,Math.floor(ax))),sy=Math.max(0,Math.min(h-1,Math.floor(ay))),tx=Math.max(0,Math.min(w-1,Math.floor(bx))),ty=Math.max(0,Math.min(h-1,Math.floor(by)));if(sx===tx&&sy===ty)return[bx,by];
    var prev=new Int32Array(w*h).fill(-1),q=[sy*w+sx],head=0;prev[sy*w+sx]=sy*w+sx;
    /* a boost pad that would shove you back the way you came is a wall to the bots (they used to drive into one and get stuck on it) */
    function against(nx,ny,d){if(pads===false||!I.pad)return false;var pd=I.pad(nx+0.5,ny+0.5);return !!(pd&&pd[0]*d[0]+pd[1]*d[1]<0);}
    while(head<q.length){var c=q[head++],cx=c%w,cy=(c/w)|0;if(cx===tx&&cy===ty)break;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nx=cx+d[0],ny=cy+d[1];if(nx<0||ny<0||nx>=w||ny>=h)return;var ni=ny*w+nx;if(prev[ni]>=0||m_solid(nx,ny)||against(nx,ny,d))return;prev[ni]=c;q.push(ni);});}
    if(prev[ty*w+tx]<0&&pads!==false)return CTF.path(I,ax,ay,bx,by,false);   /* no way round: go through after all */
    function m_solid(x,y){return I.solid(x+0.5,y+0.5);}
    var e=ty*w+tx;if(prev[e]<0)return[bx,by];var steps=[],guard=w*h;while(e!==sy*w+sx&&guard-->0){steps.push(e);e=prev[e];}
    /* look two tiles ahead so they cut corners a little, but only when the straight line there is clear of walls */
    var one=steps[steps.length-1],two=steps.length>1?steps[steps.length-2]:one,tx2=(two%w)+0.5,ty2=((two/w)|0)+0.5,clear=true;
    for(var k=1;k<=6&&clear;k++){var px=ax+(tx2-ax)*k/6,py=ay+(ty2-ay)*k/6;if(I.solid(px-0.34,py-0.34)||I.solid(px+0.34,py-0.34)||I.solid(px-0.34,py+0.34)||I.solid(px+0.34,py+0.34))clear=false;
      var pp=pads!==false&&I.pad?I.pad(px,py):null;if(pp&&pp[0]*(tx2-ax)+pp[1]*(ty2-ay)<0)clear=false;}
    var nxt=clear?two:one;return[(nxt%w)+0.5,((nxt/w)|0)+0.5];};
  /* a bot's plan: carrying a flag, run it home; a carrier from the other team about, chase them on your half; otherwise
     some go for the flag and some stay back near home */
  CTF.botGoal=function(st,I,id,x,y,role,e){
    var t=CTF.teamOf(st,id),cf=CTF.carrying(st,id);
    if(cf>=0)return I.base[t];
    var thief=st.flags[t].at;if(thief&&st.pos[thief]){var tp=st.pos[thief];return[tp[0],tp[1]];}
    /* low on sprint with a refill close by that's there: grab it on the way */
    if(e!==undefined&&e<0.35){var now=Date.now(),bi=-1,bd2=7;for(var ri=0;ri<I.refills.length;ri++){if(CTF.refillLeft(st,ri,now))continue;var dd=Math.hypot(I.refills[ri][0]-x,I.refills[ri][1]-y);if(dd<bd2){bd2=dd;bi=ri;}}
      if(bi>=0)return I.refills[bi];}
    if(role==="d"){var best=null,bd=1e9;for(var o in st.pos){if(st.teams[o]===t)continue;var q=st.pos[o];if(I.side(q[0],q[1])!==t)continue;var d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=[q[0],q[1]];}}
      if(best)return best;return[I.base[t][0]+(t?-4:4),I.base[t][1]+Math.sin(Date.now()/1500)*3];}
    var f=st.flags[1-t];return[f.x,f.y];};
  /* a bot on the other team's half steers away from anyone who could tag it (a push to add to its running) */
  CTF.botAvoid=function(st,I,id,x,y){var t=CTF.teamOf(st,id),ax=0,ay=0;if(I.side(x,y)===t)return[0,0];
    for(var o in st.pos){if(st.teams[o]===t||st.teams[o]===undefined)continue;var q=st.pos[o],dx=x-q[0],dy=y-q[1],d=Math.hypot(dx,dy);if(d<3&&d>0.01){ax+=dx/d*(3-d)/3;ay+=dy/d*(3-d)/3;}}
    var m=Math.hypot(ax,ay);return m>1?[ax/m,ay/m]:[ax,ay];};
  /* ---- drawing: the floor in dance-floor tiles, walls as raised pixel blocks, boost pads with running chevrons, bases ---- */
  CTF.fit=function(I,W,H,top,bot){var s=Math.max(4,Math.floor(Math.min(W/I.w,(H-top-bot)/I.h))),ox=Math.round((W-s*I.w)/2),oy=Math.round(top+(H-top-bot-s*I.h)/2);return{s:s,ox:ox,oy:oy,X:function(x){return ox+x*s;},Y:function(y){return oy+y*s;}};};
  /* a camera that follows you: about 15 tiles across on a phone, clamped to the arena. v.vw/v.vh/v.vt are the window it draws in. */
  CTF.cam=function(I,W,H,top,bot,me,kart,zm){var f=CTF.fit(I,W,H,top,bot),vh=H-top-bot,s=kart?CTF.K_TILE:Math.max(f.s,Math.min(46,Math.round(W/(W<641?15:20)))),ox,oy;if(zm&&zm!==1)s=Math.max(4,Math.round(s*zm));   /* zm: the playtest zoom */   /* Kart flag: the same fixed zoom as Mars Rally, on any screen */
    var mw=I.w*s,mh=I.h*s;ox=mw<=W?Math.round((W-mw)/2):Math.round(Math.min(0,Math.max(W-mw,W/2-me.x*s)));oy=mh<=vh?Math.round(top+(vh-mh)/2):Math.round(Math.min(top,Math.max(top+vh-mh,top+vh/2-me.y*s)));
    return{s:s,ox:ox,oy:oy,vw:W,vh:vh,vt:top,X:function(x){return ox+x*s;},Y:function(y){return oy+y*s;}};};
  /* the centre stage: the performer on a little platform in the middle of the arena, the song's video on the ground just below it
     (in tiles). Same on the audience's screens and the performer's map view. */
  CTF.stage=function(I){var cx=I.w/2,cy=I.h/2,vw=Math.max(3.5,Math.min(5.5,I.w*0.1)),vh=vw*9/16,vy=cy-vh/2+0.5;
    return{px:cx,py:vy-0.7,plat:{x:cx-1.3,y:vy-1.35,w:2.6,h:0.75},vid:{x:cx-vw/2,y:vy,w:vw,h:vh}};};   /* the performer stands just above the video, clear of it */
  /* the platform: a small lit stage block */
  CTF.platform=function(g,v,pl,now){var X=Math.round(v.ox+pl.x*v.s),Y=Math.round(v.oy+pl.y*v.s),w=Math.round(pl.w*v.s),h=Math.round(pl.h*v.s),P=Math.max(1,Math.round(v.s/10));
    g.fillStyle="#2c2448";g.fillRect(X,Y,w,h);g.fillStyle="#463a6e";g.fillRect(X,Y,w,P*2);g.fillStyle="#120e1e";g.fillRect(X,Y+h-P,w,P);
    for(var i=0;i<6;i++){g.fillStyle=["#D354A0","#7F77DD","#3DF2FF","#F5C518"][(i+Math.floor(now/250))%4];g.fillRect(X+Math.round((i+0.5)*w/6)-P,Y+h-P*3,P*2,P);}};
  CTF.draw=function(g,m,I,v,now,st){
    var s=v.s,P=Math.max(1,Math.round(s/8)),x,y,ph=(now/90)%8;
    var cx0=Math.max(0,Math.floor(-v.ox/s)-1),cx1=Math.min(I.w,Math.ceil(((v.vw||1e5)-v.ox)/s)+1),cy0=Math.max(0,Math.floor((( v.vt||-1e5)-v.oy)/s)-2),cy1=Math.min(I.h,Math.ceil(((v.vt||0)+(v.vh||1e5)-v.oy)/s)+2);
    var hl=v.hole;   /* tiles left unpainted (the video shows through from underneath) */
    var MN=m.theme==="mine";   /* Deep Shaft: packed dirt and gravel, rock walls with ore in them, lanterns */
    var SEA=m.theme==="sea",LVS=m.lv||"",lvAt=function(x,y){return x<0||y<0||x>=I.w||y>=I.h?0:+LVS.charAt(y*I.w+x)||0;};   /* Sunken Reef: sand on three heights, rock rims, coral, kelp, bubbles */
    var SEAF=[["#0f2a45","#0d2540"],["#1a4466","#173d5e"],["#2a6684","#265e7a"]];
    for(y=cy0;y<cy1;y++)for(x=cx0;x<cx1;x++){var c=m.t[y*I.w+x],X=v.ox+x*s,Y=v.oy+y*s;
      if(c==="#"){continue;}
      if(hl&&x+1>hl.x&&x<hl.x+hl.w&&y+1>hl.y&&y<hl.y+hl.h){var pd0=I.pad(x,y);if(!pd0)continue;}
      var hs=Math.sin(x*12.9898+y*78.233)*43758.5453;hs-=Math.floor(hs);
      g.fillStyle=SEA?SEAF[lvAt(x,y)][(x+y)%2]:MN?((x+y)%2?"#2b1e15":"#231810"):(x+y)%2?"#1a1430":"#120e1e";if(c==="R"||c==="r")g.fillStyle=(x+y)%2?"#3a1420":"#2c0f18";if(c==="B"||c==="b")g.fillStyle=(x+y)%2?"#14243e":"#0f1a30";
      g.fillRect(X,Y,s,s);
      if(SEA&&c==="."){var lv0=lvAt(x,y);
        if(hs<0.25){g.fillStyle=lv0===2?"#3b7f98":lv0===1?"#24547a":"#16385a";g.fillRect(X+Math.round(hs*37%1*(s-3*P)),Y+Math.round(hs*91%1*(s-3*P)),P*(hs<0.06?2:1),P);}   /* ripples in the sand */
        if(hs>0.95){g.fillStyle="#e8d8c0";g.fillRect(X+2*P,Y+s-3*P,2*P,P);g.fillStyle="#c9a98a";g.fillRect(X+3*P,Y+s-4*P,P,P);}   /* a shell */
        var cau=Math.sin(x*0.9+now/700)*Math.sin(y*0.8-now/900)+Math.sin((x+y)*0.5+now/1100)*0.6;if(cau>0.9){g.globalAlpha=Math.min(0.22,(cau-0.9)*0.35)*(0.6+lv0*0.25);g.fillStyle="#bff4ff";g.fillRect(X,Y,s,s);g.globalAlpha=1;}   /* light rippling through the water */
        var lu=lvAt(x,y-1),ld=lvAt(x,y+1),ll=lvAt(x-1,y),lr=lvAt(x+1,y);if(lu!==lv0||ld!==lv0||ll!==lv0||lr!==lv0){g.fillStyle="rgba(255,255,255,.14)";for(var st0=1;st0<4;st0++)g.fillRect(X+P,Y+Math.round(st0*s/4),s-2*P,P);}}   /* a ramp: steps cut down the slope */
      else if(MN&&c==="."){if(hs<0.3){g.fillStyle=hs<0.1?"#3d2c1f":"#1a120c";g.fillRect(X+Math.round(hs*37%1*(s-3*P)),Y+Math.round(hs*91%1*(s-3*P)),P*(hs<0.05?2:1),P);}if(hs>0.93){g.fillStyle="#4a3828";g.fillRect(X+2*P,Y+s-3*P,2*P,P);g.fillRect(X+5*P,Y+s-4*P,P,P);}}
      else if((c==="."||c==="R"||c==="B")&&hs<0.08){g.globalAlpha=0.35+0.25*Math.sin(now/300+x+y);g.fillStyle=["#D354A0","#7F77DD","#3DF2FF","#F5C518"][(hs*50|0)%4];g.fillRect(X+P,Y+P,s-2*P,s-2*P);g.globalAlpha=1;}
      g.fillStyle="#0a0714";g.fillRect(X,Y,s,P);g.fillRect(X,Y,P,s);
      var pd=I.pad(x,y);if(pd){g.fillStyle="#2b2050";g.fillRect(X+P,Y+P,s-2*P,s-2*P);g.fillStyle="#F5F23D";
        for(var k=0;k<2;k++){var o=((ph/8+k*0.5)%1)*s-s*0.25,cx=X+s/2+pd[0]*(o-s*0.25),cy=Y+s/2+pd[1]*(o-s*0.25);
          for(var q=-2;q<=2;q++){var ax=cx-pd[0]*Math.abs(q)*P+pd[1]*q*P,ay=cy-pd[1]*Math.abs(q)*P+pd[0]*q*P;if(ax>X&&ax<X+s-P&&ay>Y&&ay<Y+s-P)g.fillRect(Math.round(ax),Math.round(ay),P,P);}}}
      if(c==="r"||c==="b"){g.fillStyle=c==="r"?"rgba(232,80,91,.35)":"rgba(59,123,232,.35)";g.fillRect(X+2*P,Y+2*P,s-4*P,s-4*P);}
      if(c==="s"&&!(st&&st.kart)){var ri2=-1;for(var qq=0;qq<I.refills.length;qq++)if(Math.floor(I.refills[qq][0])===x&&Math.floor(I.refills[qq][1])===y){ri2=qq;break;}
        CTF.refillIcon(g,X+s/2,Y+s/2,s,now,st?CTF.refillLeft(st,ri2,Date.now()):0);}
      if(c==="p"&&st&&st.kart&&CTF.K_ITEMS){var bi2=-1;for(var qb=0;qb<I.boxes.length;qb++)if(Math.floor(I.boxes[qb][0])===x&&Math.floor(I.boxes[qb][1])===y){bi2=qb;break;}
        CTF.boxIcon(g,X+s/2,Y+s/2,s,now,st&&st.kart?CTF.boxLeft(st,bi2,Date.now()):0);}}
    /* walls on top: raised blocks with a lit top edge and a shadow below */
    for(y=cy0;y<cy1;y++)for(x=cx0;x<cx1;x++){if(m.t[y*I.w+x]!=="#")continue;var X2=v.ox+x*s,Y2=v.oy+y*s;
      if(hl&&x+1>hl.x&&x<hl.x+hl.w&&y+1>hl.y&&y<hl.y+hl.h){   /* a wall over the video: glass, so the lyrics stay readable (still solid) */
        g.fillStyle="rgba(90,74,136,.22)";g.fillRect(X2,Y2,s,s);g.fillStyle="rgba(200,190,255,.55)";
        if(I.at(x+0.5,y-0.5)!=="#")g.fillRect(X2,Y2,s,P);if(I.at(x+0.5,y+1.5)!=="#")g.fillRect(X2,Y2+s-P,s,P);if(I.at(x-0.5,y+0.5)!=="#")g.fillRect(X2,Y2,P,s);if(I.at(x+1.5,y+0.5)!=="#")g.fillRect(X2+s-P,Y2,P,s);continue;}
      if(SEA){var hw2=Math.sin(x*39.3467+y*11.135)*24634.6345;hw2-=Math.floor(hw2);var wl=lvAt(x,y),below=I.at(x+0.5,y+1.5)!=="#",dropB=below?Math.max(0,wl-lvAt(x,y+1)):0,rim=lvAt(x,y+1)<wl||lvAt(x,y-1)<wl||lvAt(x+1,y)<wl||lvAt(x-1,y)<wl;
        if(rim){   /* a terrace's rock rim: lit on top, the cliff face dropping to the level below (taller the further it falls) */
          var face=P*(3+dropB*4),top=wl===2?"#5d6f7c":"#4a5a68";g.fillStyle=top;g.fillRect(X2,Y2-P*2,s,s);g.fillStyle=wl===2?"#7d93a0":"#64798a";g.fillRect(X2,Y2-P*2,s,P);
          if(below){g.fillStyle="#2c3640";g.fillRect(X2,Y2+s-P*2,s,face);g.fillStyle="#3a4652";for(var fy=0;fy<face;fy+=P*3)g.fillRect(X2+Math.round(hw2*7%1*(s-3*P)),Y2+s-P*2+fy,P*2,P);g.fillStyle="rgba(0,0,0,.35)";g.fillRect(X2,Y2+s-P*2+face,s,P*2);}
          if(hw2<0.22){g.fillStyle=["#ff6fae","#ff9b4a","#b98cff","#4de0c0"][(hw2*20|0)%4];g.fillRect(X2+Math.round(hw2*53%1*(s-4*P))+P,Y2-P*3,P*2,P*2);g.fillRect(X2+Math.round(hw2*53%1*(s-4*P)),Y2-P*4,P,P);}   /* coral on the rim */
        }else if(x===0||y===0||x===I.w-1||y===I.h-1){g.fillStyle="#2c3640";g.fillRect(X2,Y2-P*2,s,s+P*2);g.fillStyle="#4a5a68";g.fillRect(X2,Y2-P*2,s,P);}   /* the reef's outer wall: plain dark rock */
        else{   /* a coral head: bright branching coral on a rock */
          var cc=["#ff6fae","#ff9b4a","#b98cff","#4de0c0","#ffd84a"][(Math.floor(hw2*50)+x)%5];g.fillStyle="#3b4a5a";g.fillRect(X2,Y2-P,s,s);g.fillStyle=cc;
          g.fillRect(X2+P,Y2-P*3,P*2,s-P);g.fillRect(X2+s-P*3,Y2-P*4,P*2,s);g.fillRect(X2+Math.round(s/2)-P,Y2-P*5,P*2,s-P*2);g.fillStyle="rgba(255,255,255,.5)";g.fillRect(X2+P,Y2-P*3,P,P);g.fillRect(X2+Math.round(s/2)-P,Y2-P*5,P,P);
          if(below){g.fillStyle="rgba(0,0,0,.35)";g.fillRect(X2,Y2+s-P,s,P*2);}}
        continue;}
      if(MN){var hw=Math.sin(x*39.3467+y*11.135)*24634.6345;hw-=Math.floor(hw);g.fillStyle=hw<0.5?"#4b3b2e":"#45362a";g.fillRect(X2,Y2-P*2,s,s);g.fillStyle="#6e5944";g.fillRect(X2,Y2-P*2,s,P);g.fillStyle="#2a1f17";g.fillRect(X2,Y2+s-P*2,s,P*2);
        if(hw<0.18){var oc=hw<0.06?"#F5C518":hw<0.12?"#3DF2FF":"#c9c3e6",ox2=X2+Math.round(hw*53%1*(s-4*P))+P,oy2=Y2+Math.round(hw*29%1*(s-6*P));g.fillStyle="#2a1f17";g.fillRect(ox2-P,oy2,4*P,3*P);g.fillStyle=oc;g.fillRect(ox2,oy2,2*P,P);g.fillRect(ox2+P,oy2+P,P,P);g.globalAlpha=0.5+0.5*Math.sin(now/400+x*3+y);g.fillStyle="#fff";g.fillRect(ox2,oy2,P,P);g.globalAlpha=1;}   /* ore in the rock, glinting */
        else if(hw>0.86&&I.at(x+0.5,y+1.5)!=="#"){g.fillStyle="#7a4f2a";g.fillRect(X2+P,Y2-P*2,P*2,s);g.fillRect(X2+s-P*3,Y2-P*2,P*2,s);g.fillStyle="#5a3a1e";g.fillRect(X2+P,Y2-P,s-2*P,P*2);}   /* timber props holding the face up */
        if(I.at(x+0.5,y+1.5)!=="#"){g.fillStyle="rgba(0,0,0,.4)";g.fillRect(X2,Y2+s,s,P*2);}continue;}
      g.fillStyle="#3a3058";g.fillRect(X2,Y2-P*2,s,s);g.fillStyle="#5a4a88";g.fillRect(X2,Y2-P*2,s,P);g.fillStyle="#241c3a";g.fillRect(X2,Y2+s-P*2,s,P*2);
      if(I.at(x+0.5,y+1.5)!=="#"){g.fillStyle="rgba(0,0,0,.35)";g.fillRect(X2,Y2+s,s,P*2);}}
    /* Sunken Reef: kelp swaying in the current, bubbles streaming up from the vents */
    if(SEA&&m.kelp)m.kelp.forEach(function(k,ki){var KX=v.X(k[0]+0.5),KY=v.Y(k[1]+0.5);if(KX<-s*3||KY<-s*4||KX>(v.vw||1e5)+s*3||KY>(v.vt||0)+(v.vh||1e5)+s*3)return;
      for(var b=0;b<3;b++){var bx0=KX+(b-1)*P*3,segs=7+((ki+b)%3)*2;for(var j=0;j<segs;j++){var sw=Math.sin(now/800+ki+b*0.7+j*0.35)*j*P*0.5;g.fillStyle=j%3?"#2f9e5a":"#3fbf6e";g.fillRect(Math.round(bx0+sw),Math.round(KY-j*P*2),P*2,P*2);if(j%3===1){g.fillStyle="#57d68a";g.fillRect(Math.round(bx0+sw+(j%2?P*2:-P)),Math.round(KY-j*P*2),P,P);}}}});
    if(SEA&&m.vents)m.vents.forEach(function(q,vi){var VX=v.X(q[0]+0.5),VY=v.Y(q[1]+0.5);if(VX<-s*3||VY<-s*8||VX>(v.vw||1e5)+s*3||VY>(v.vt||0)+(v.vh||1e5)+s*3)return;
      g.fillStyle="#2a3440";g.fillRect(Math.round(VX-P*2),Math.round(VY-P),P*4,P*2);
      for(var b=0;b<6;b++){var t=((now/1600+b/6+vi*0.37)%1),bx=VX+Math.sin(t*9+b)*P*2,by=VY-t*s*5,r=P*(1+(b%3===0?1:0)*(0.5+t));g.globalAlpha=0.7*(1-t);g.strokeStyle="#cfefff";g.lineWidth=Math.max(1,P/2);g.beginPath();g.arc(Math.round(bx),Math.round(by),Math.max(1,r),0,Math.PI*2);g.stroke();g.globalAlpha=1;}});
    /* Deep Shaft's lanterns: a post with a lamp on top, flickering, a warm pool of light round it */
    if(MN&&m.lamps)m.lamps.forEach(function(l,li){var LX=Math.round(v.X(l[0]+0.5)),LY=Math.round(v.Y(l[1]+0.5));if(LX<-s*3||LY<-s*3||LX>(v.vw||1e5)+s*3||LY>(v.vt||0)+(v.vh||1e5)+s*3)return;
      var fl=0.85+0.15*Math.sin(now/90+li*7)*Math.sin(now/37+li);g.globalAlpha=0.13*fl;g.fillStyle="#F5A23D";PX.disc(g,LX,LY,s*2.2,P);g.globalAlpha=0.12*fl;PX.disc(g,LX,LY,s*1.3,P);g.globalAlpha=1;
      g.fillStyle="#000";g.fillRect(LX-P,LY-s*0.9,P*3,s*0.9+P);g.fillStyle="#6b4a2a";g.fillRect(LX,LY-s*0.9,P,s*0.9);
      g.fillStyle="#000";g.fillRect(LX-2*P,LY-s*0.9-4*P,P*5,P*5);g.fillStyle="#3a2c22";g.fillRect(LX-P,LY-s*0.9-5*P,P*3,P);g.globalAlpha=fl;g.fillStyle="#FFD27A";g.fillRect(LX-P,LY-s*0.9-3*P,P*3,P*3);g.fillStyle="#fff6d0";g.fillRect(LX,LY-s*0.9-2*P,P,P);g.globalAlpha=1;});
    /* the bases: a ring round where each flag lives */
    [0,1].forEach(function(t){var b=I.base[t];g.strokeStyle=CTF.TEAM[t];g.lineWidth=P;g.globalAlpha=0.6+0.3*Math.sin(now/250);PX.ring(g,v.X(b[0]),v.Y(b[1]),CTF.CAP_R*s,P,P);g.globalAlpha=1;});
    if(st&&st.oil)st.oil.forEach(function(o){var X3=v.X(o.x),Y3=v.Y(o.y);g.fillStyle="#0b0b10";PX.oval(g,X3,Y3,s*0.5,s*0.3,0,P);g.fillStyle="rgba(120,90,220,.55)";PX.oval(g,X3-P,Y3-P,s*0.22,s*0.1,0,P);});
    if(st)st.flags.forEach(function(f){if(f.at===null)CTF.flag(g,v.X(f.x),v.Y(f.y),f.t,s,now);});
  };
  /* a power-up box: a rainbow ? block bobbing over its pad; once taken, a dim pad with a ring filling back up */
  CTF.boxIcon=function(g,x,y,s,now,left){var P=Math.max(1,Math.round(s/8));x=Math.round(x);y=Math.round(y);
    if(left>0){g.fillStyle="#2a2244";g.fillRect(x-3*P,y-3*P,6*P,6*P);g.strokeStyle="#7F77DD";g.lineWidth=P;g.beginPath();g.arc(x,y,3.5*P,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-left/CTF.K_BOX_MS));g.stroke();return;}
    var bob=Math.round(Math.sin(now/220)*P),hue=(now/8)%360,z=3*P;y+=bob;
    g.fillStyle="#000";g.fillRect(x-z-P,y-z-P,2*z+2*P,2*z+2*P);g.fillStyle="hsl("+hue+",90%,60%)";g.fillRect(x-z,y-z,2*z,2*z);g.fillStyle="hsl("+((hue+60)%360)+",90%,75%)";g.fillRect(x-z,y-z,2*z,P);
    g.fillStyle="#fff";g.fillRect(x-P,y-2*P,2*P,P);g.fillRect(x+P,y-P,P,P);g.fillRect(x,y,P,P);g.fillRect(x,y+2*P,P,P);};
  /* a sprint refill: a cyan lightning bolt bobbing over a glowing pad; once taken, a dim pad with a clock ring filling back up */
  CTF.refillIcon=function(g,x,y,s,now,left){var P=Math.max(1,Math.round(s/8));x=Math.round(x);y=Math.round(y);
    g.fillStyle="#0e2a36";g.fillRect(x-3*P,y-3*P,6*P,6*P);
    if(left>0){var k=1-left/CTF.REFILL_MS;g.fillStyle="rgba(61,242,255,.35)";var n=Math.round(k*16);for(var i=0;i<n;i++){var a=-Math.PI/2+i/16*Math.PI*2;g.fillRect(Math.round(x+Math.cos(a)*3.4*P-P/2),Math.round(y+Math.sin(a)*3.4*P-P/2),P,P);}return;}
    var gl=0.35+0.25*Math.sin(now/200);g.globalAlpha=gl;g.fillStyle="#3DF2FF";g.fillRect(x-4*P,y-4*P,8*P,8*P);g.globalAlpha=1;
    var by=Math.round(Math.sin(now/260)*P),B=[[1,-4],[0,-3],[1,-3],[-1,-2],[0,-2],[-1,-1],[0,-1],[1,-1],[2,-1],[0,0],[1,0],[-1,1],[0,1],[-1,2],[-2,3]];
    g.fillStyle="#0b0818";B.forEach(function(q){g.fillRect(x+q[0]*P+P,y+q[1]*P+by+P,P,P);});
    g.fillStyle="#3DF2FF";B.forEach(function(q){g.fillRect(x+q[0]*P,y+q[1]*P+by,P,P);});g.fillStyle="#fff";g.fillRect(x+P,y-4*P+by,P,P);};
  /* a flag on a pole, waving */
  CTF.flag=function(g,x,y,t,s,now){var P=Math.max(1,Math.round(s/8)),h=s*1.4,col=CTF.TEAM[t],dk=t?"#24509c":"#a8323b";x=Math.round(x);y=Math.round(y);
    g.fillStyle="rgba(0,0,0,.35)";g.fillRect(x-P*2,y,P*5,P);g.fillStyle="#d8d8e4";g.fillRect(x,y-h,P,h);
    var wv=Math.sin(now/160)*P;for(var r=0;r<4;r++){g.fillStyle=r%2?dk:col;g.fillRect(x+P,y-h+r*P*1.5+(r===1||r===2?wv*0.5:0),P*(6-r),P*1.5);}};
  /* ---------- the mosh pit's plan, shared by the venue, the performer's view and the server's bots ----------
     From the song's chart: the wall of death at the drop (split, count in, charge, a 10 s push war, the result), and circle pits
     in the loud stretches. window() fits a chart to a game that only runs for part of the song (two games per song). */
  var MOSHX={TUG_AT:0,CHARGE:800,TUG_MS:10000,TOP:0.35,BOT:0.74};   /* the two walls meet (the push war starts) right on the drop: the charge starts 0.8 s before it */
  MOSHX.plan=function(chart){
    var dur=chart&&chart.dur||0,D=chart&&chart.drop||0,out={wall:null,circles:[]},TA=MOSHX.TUG_AT,TM=MOSHX.TUG_MS;
    if(D>12000&&(!dur||D<dur-14000)){var go=D-MOSHX.CHARGE,split=Math.max(go-9000,4000);out.wall={split:split,count:go-3000,go:go,t0:D+TA,t1:D+TA+TM,end:D+TA+TM+3500};}
    /* every song is five parts: mosh pit, circle pit, mosh pit, circle pit, and the wall of death at the drop (the song's
       biggest quiet-to-loud moment), wherever that falls. The time the wall leaves is cut into four equal blocks in that order;
       a block the wall lands in carries on after it. */
    var w=out.wall,endT=dur||300000,zones=w?[[0,w.split],[w.end,endT]]:[[0,endT]],F=0;zones.forEach(function(z){F+=Math.max(0,z[1]-z[0]);});
    function at(f){var r=f;for(var q=0;q<zones.length;q++){var L=zones[q][1]-zones[q][0];if(r<=L)return zones[q][0]+r;r-=L;}return endT;}
    function span(f0,f1){var a0=at(f0),a1=at(f1);if(w&&a0<w.split&&a1>w.end)return[[a0,w.split],[w.end,a1]];if(w&&a0<w.split&&a1>w.split)return[[a0,w.split]];return[[a0,a1]];}
    [[F/4,F/2],[F*3/4,F]].forEach(function(bk){span(bk[0],bk[1]).forEach(function(iv){if(iv[1]-iv[0]>500)out.circles.push([Math.round(iv[0]),Math.round(iv[1])]);});});
    /* a headbang moment in the middle of each mosh pit stretch: 16 beats where everyone stops punching and bangs their head on the beat */
    out.bangs=[];var per=60000/((chart&&chart.bpm)||120),BL=Math.max(8000,Math.min(14000,per*16));
    [F/8,F*5/8].forEach(function(f){var c=at(f),b0=Math.round(c-BL/2),b1=Math.round(c+BL/2),clash=b0<3000||(w&&b1>w.split-2000&&b0<w.end);
      out.circles.forEach(function(ci){if(b1>ci[0]&&b0<ci[1])clash=true;});if(!clash)out.bangs.push([b0,b1]);});
    return out;
  };
  MOSHX.phaseAt=function(P,pos){
    if(!P)return "pit";var w=P.wall;
    if(w&&pos>=w.split&&pos<w.end){if(pos<w.count)return "split";if(pos<w.go)return "count";if(pos<w.t0)return "charge";if(pos<w.t1)return "tug";return "result";}
    for(var i=0;i<P.circles.length;i++)if(pos>=P.circles[i][0]&&pos<P.circles[i][1])return "circle";
    if(P.bangs)for(i=0;i<P.bangs.length;i++)if(pos>=P.bangs[i][0]&&pos<P.bangs[i][1])return "bang";
    return "pit";
  };
  /* ---------------- the ice rink: a figure skating routine, planned from the song (the same on every screen and in the bots) ----------------
     FIG.plan(chart) -> {per, dur, segs:[{k,t0,t1}], moments:[ms], axel:ms}
       intro  - the opening: a preset dance on the ice, one move every 2 beats (hit each on the beat)
       glide  - skating the routine's path together (stroke on the beat); big moments (loud entrances) ask for a big move
       spin   - a long spin in a calm part (breakdown / bridge): hold it, keep it going to the end
       free   - a free dance section (a chorus / solo): dance with the stick in the ice dance style
       build  - the 16 beats before the drop: stroke on every beat to build speed...
       axel   - ...and JUMP right on the drop: single, double or triple axel by your speed
       finale - the last 8 beats: strike the final pose on the last beat */
  var FIG={LAP:16};
  FIG.plan=function(chart){
    chart=chart||{};var bpm=chart.bpm||120,per=60000/bpm,dur=chart.gameMs||chart.dur||240000,bt=chart.beats&&chart.beats.length?chart.beats:null,i;
    function snap(t){if(!bt)return Math.round(t/per)*per;var lo=0,hi=bt.length-1;if(t<=bt[0])return bt[0];if(t>=bt[hi])return bt[hi]+Math.round((t-bt[hi])/per)*per;
      while(hi-lo>1){var m=(lo+hi)>>1;if(bt[m]<=t)lo=m;else hi=m;}return t-bt[lo]<bt[hi]-t?bt[lo]:bt[hi];}
    function B(n){return n*per;}
    var secs=(chart.sections||[]).map(function(x,j,a){return{s:x[0],e:j+1<a.length?a[j+1][0]:dur,n:x[1]};});
    var used=[],segs=[];
    function free2(a,b){for(var q=0;q<used.length;q++)if(a<used[q][1]+B(2)&&b>used[q][0]-B(2))return false;return a>=0&&b<=dur;}
    function put(k,a,b,x){a=Math.round(a);b=Math.round(b);used.push([a,b]);var o={k:k,t0:a,t1:b};for(var kk in x)o[kk]=x[kk];segs.push(o);return o;}
    /* the intro, and the final pose */
    var s0=secs.length&&secs[0].n==="intro"?secs[0].e:B(16),i1=snap(Math.max(B(8),Math.min(B(32),s0)));
    put("intro",0,i1);
    var fin=snap(dur-B(8));if(fin>i1+B(8))put("finale",fin,dur);else fin=dur;
    /* the axel: on the drop (or the biggest loud entrance), after a 16-beat speed build */
    var D=chart.drop||0;
    if(!(D>i1+B(18)&&D<fin-B(6))){D=0;var pk=(chart.peaks||[]).filter(function(p){return p[0]>i1+B(18)&&p[0]<fin-B(6);});pk.sort(function(a,b){return (b[1]-b[0])-(a[1]-a[0]);});if(pk.length)D=pk[0][0];}
    if(!D&&fin-i1>B(30))D=i1+(fin-i1)*0.62;
    var ax=0;if(D){D=snap(D);var b0=Math.max(i1+B(2),D-B(16));if(D-b0>=B(6)){put("build",b0,D);put("axel",D,Math.min(fin,D+B(4)),{at:D});ax=D;}}
    /* the time left round the axel is cut into near-equal parts of about 16 beats, and the parts take turns:
       glide, free dance, glide, spin, glide, free dance... so no part is a few seconds long and the kinds keep changing */
    var regs=ax?[[i1,segs.filter(function(x){return x.k==="build";})[0].t0],[Math.min(fin,ax+B(4)),fin]]:[[i1,fin]],ORD=["glide","free","glide","spin"],oi=0,out=[];
    segs.sort(function(a,b){return a.t0-b.t0;});
    var head=segs.filter(function(x){return x.k==="intro";}),mid=segs.filter(function(x){return x.k==="build"||x.k==="axel";}),tail=segs.filter(function(x){return x.k==="finale";});
    function cut(r){var L=r[1]-r[0];if(L<B(2))return[];var n=Math.max(1,Math.round(L/B(16))),ps=[],a=r[0];
      for(var j=0;j<n;j++){var e=j===n-1?r[1]:snap(r[0]+L*(j+1)/n);if(e<=a)continue;var k=ORD[oi%ORD.length];if(n===1&&L<B(10))k="glide";else oi++;ps.push({k:k,t0:Math.round(a),t1:Math.round(e)});a=e;}
      return ps;}
    out=out.concat(head,cut(regs[0]),mid,regs[1]?cut(regs[1]):[],tail);
    /* glue a gap (rounding) to the part before it */
    for(i=1;i<out.length;i++)if(out[i].t0>out[i-1].t1)out[i-1].t1=out[i].t0;
    if(out.length&&out[out.length-1].t1<dur)out[out.length-1].t1=Math.round(dur);
    /* one big move per glide: on its loudest entrance, or in the middle if it has none */
    var mo=[];out.forEach(function(g){if(g.k!=="glide"||g.t1-g.t0<B(8))return;var best=null;
      (chart.peaks||[]).forEach(function(p){var m=snap(p[0]);if(m>=g.t0+B(3)&&m<=g.t1-B(4)&&(!best||(p[1]-p[0])>(best[1]-best[0])))best=[p[0],p[1],m];});
      mo.push(best?best[2]:snap((g.t0+g.t1)/2));});
    mo.sort(function(a,b){return a-b;});
    return{per:per,dur:dur,segs:out,moments:mo,axel:ax,beats:bt};
  };
  FIG.segAt=function(P,pos){if(!P)return null;for(var i=0;i<P.segs.length;i++)if(pos<P.segs[i].t1)return P.segs[i];return P.segs[P.segs.length-1]||null;};
  /* how far round the path everyone is (laps): the path speeds up for the build, slows for the free dance, stops for a spin */
  FIG.SPEED={intro:0.6,glide:1,build:1.45,axel:1.1,spin:0,free:0,finale:0.4};   /* the free dance is danced on the spot */
  FIG.lapAt=function(P,pos){if(!P)return pos/(FIG.LAP*500);var L=0,per=P.per;for(var i=0;i<P.segs.length;i++){var sg=P.segs[i],e=Math.min(pos,sg.t1);if(e>sg.t0)L+=(e-sg.t0)/per/FIG.LAP*(FIG.SPEED[sg.k]||1);if(pos<sg.t1)break;}return L;};
  /* a spot on the path for a skater in the formation (slot 0 leads; the others trail just behind, inside and outside lanes) */
  FIG.spot=function(G,lap,slot,lane){var u=lap-slot*0.04,a=u*Math.PI*2-Math.PI/2,k=0.5+((slot%3)-1)*0.16+(lane||0)*0.12,rx=G.ix+(G.rx-G.ix)*k,ry=G.iy+(G.ry-G.iy)*k;
    return{x:G.cx+Math.cos(a)*rx,y:G.cy+Math.sin(a)*ry,dx:-Math.sin(a)*rx,dy:Math.cos(a)*ry};};
  FIG.NAMES={intro:"INTRO",glide:"GLIDE",spin:"SPIN",free:"FREE DANCE",build:"BUILD SPEED",axel:"AXEL!",finale:"FINALE"};

  /* the circle pit: centred on the floor (top..bot as fractions of the room) */
  MOSHX.circle=function(top,bot){return{x:0.5,y:(top+bot)/2,ry:Math.max(0.06,(bot-top)/2-0.03)};};
  /* a game that runs from start to end (ms of song): keep the drop and loud stretches inside it, or make some that fit */
  MOSHX.window=function(chart,start,end){
    if(!chart)return chart;var c={},k;for(k in chart)c[k]=chart[k];var len=end-start,D=chart.drop||0;
    /* one wall of death per song: only the game that holds the song's drop gets it (moved in from the edges if it has to be);
       a song with no drop at all gets one in its first game */
    if(D>0){if(D>=start&&D<=end&&len>=40000)D=Math.max(start+Math.max(30000,len*0.3),Math.min(end-17000,D));else D=0;}   /* never too early: at least 30 s (or 30% of the game) in */
    else D=start<=2000&&len>=62000?Math.round(start+len*0.6):0;
    c.drop=D;var wl=D?[D-12000,D+17300]:null,pk=[];
    (chart.peaks||[]).forEach(function(p){var a1=Math.max(p[0],start+4000),b1=Math.min(p[1],end-3000);if(b1-a1>=8000)pk.push([a1,b1]);});
    var clear=function(p){return !wl||p[1]<wl[0]||p[0]>wl[1];};
    if(!pk.some(clear)){var opts=[[start+6000,start+24000],[end-22000,end-4000]];for(var i=0;i<opts.length;i++)if(opts[i][1]-opts[i][0]>=8000&&opts[i][0]>=start&&clear(opts[i])){pk.unshift(opts[i]);break;}}
    c.peaks=pk;c.dur=Math.max(chart.dur||0,end+14001);return c;
  };
  /* the made-up mountain comes in layers: a flag zone (slalom gates) then a jump zone (a line of ramps and moguls), over and over */
  SK.Z0=300;SK.ZFLAG=1600;SK.ZJUMP=1400;
  /* each flag zone runs along a dead straight line; its first SK.NB flags are a plain left-right slalom, SK.SPB apart */
  SK.NB=5;SK.SPB=210;SK.BOREND=SK.ZFLAG-200;
  SK.zoneAt=function(yy){if(yy<SK.Z0)return{k:"start",y0:-1e9,y1:SK.Z0,i:-1};var per=SK.ZFLAG+SK.ZJUMP,i=Math.floor((yy-SK.Z0)/per),b=SK.Z0+i*per,m=yy-b;
    return m<SK.ZFLAG?{k:"flag",y0:b,y1:b+SK.ZFLAG,i:i}:{k:"jump",y0:b+SK.ZFLAG,y1:b+per,i:i};};
  SK.halfW=function(yy){return 110+Math.min(1,Math.max(0,yy)/650)*560;};
  function skBase(yy,sd){return Math.sin(yy/620+sd)*SK.halfW(yy)*0.42+Math.sin(yy/233+sd*2)*40*Math.min(1,yy/650);}
  /* the line down the mountain: wavy, except it runs straight through the opening slalom of every flag zone, then eases back into the wave */
  SK.lineX=function(yy,sd){
    if(yy<SK.Z0)return skBase(yy,sd);var per=SK.ZFLAG+SK.ZJUMP,b=SK.Z0+Math.floor((yy-SK.Z0)/per)*per,t=yy-b;
    if(t>SK.BOREND+300)return skBase(yy,sd);var hv=skBase(b,sd);if(t<=SK.BOREND)return hv;var w=(t-SK.BOREND)/300;w=w*w*(3-2*w);return hv+(skBase(yy,sd)-hv)*w;};
  function skRng(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};}
  /* a course from the Ski designer: {name, len, objs:[[kind, x, y, size]...]}; it repeats every len down the mountain */
  SK.KINDS={gate:1,rflag:1,bflag:1,tree:1,rock:1,ramp:1,mogul:1};   /* rflag: a red slalom flag (pass it on its left), bflag: blue (on its right) */
  SK.clean=function(c){
    if(!c||typeof c!=="object"||!Array.isArray(c.objs))return null;var len=Math.max(1000,Math.min(20000,Math.round(+c.len||3000))),out=[];
    var fl=0;for(var i=0;i<c.objs.length&&out.length<800;i++){var o=c.objs[i];if(Array.isArray(o)&&o[0]==="flag")o=[fl++%2?"bflag":"rflag",o[1],o[2],1];   /* older courses: plain flags, alternating */
      if(!Array.isArray(o)||!SK.KINDS[o[0]])continue;var x=+o[1],y=+o[2],s=+o[3]||1;if(!isFinite(x)||!isFinite(y))continue;
      out.push([o[0],Math.round(Math.max(-700,Math.min(700,x))),Math.round(Math.max(60,Math.min(len-1,y))),Math.round(Math.max(0.7,Math.min(1.5,s))*100)/100]);}
    out.sort(function(p,q){return p[2]-q[2];});
    /* a clear landing below every ramp: no tree or rock in line with it for a jump's length (the dance jump lands about 250 past the
       ramp), so they're moved out to the side of the corridor */
    out.forEach(function(r){if(r[0]!=="ramp")return;out.forEach(function(o){if((o[0]==="tree"||o[0]==="rock")&&o[2]>r[2]&&o[2]<r[2]+420&&Math.abs(o[1]-r[1])<75){o[1]=r[1]+(o[1]>=r[1]?1:-1)*(85+Math.abs(o[1]-r[1])*0.4);o[1]=Math.round(Math.max(-700,Math.min(700,o[1])));}});});
    return{name:String(c.name||"My mountain").slice(0,40),len:len,objs:out};};
  SK.chunk=function(seed,ci,cache,course){
    if(cache[ci])return cache[ci];var r=skRng((seed*7919+ci*104729)%2147483646+1),o=[],y0=ci*SK.CH;
    if(course){var L=course.len,gi0=0;for(var rp=Math.floor(y0/L);rp*L<y0+SK.CH;rp++){gi0=0;course.objs.forEach(function(q,qi){var yy=rp*L+q[2];
        if(q[0]==="rflag"||q[0]==="bflag"){var ps=q[0]==="rflag"?-1:1;if(yy>=y0&&yy<y0+SK.CH)o.push({k:"flag",x:q[1],y:yy,id:rp*1000+qi,pass:ps,col:ps<0?"#E8505B":"#3B7BE8"});return;}
        if(q[0]==="gate"){gi0++;if(yy>=y0&&yy<y0+SK.CH)o.push({k:"gate",x:q[1],y:yy,id:rp*1000+qi,col:gi0%2?"#E8505B":"#3B7BE8"});return;}
        if(yy>=y0&&yy<y0+SK.CH)o.push({k:q[0],x:q[1],y:yy,s:q[3]||1});});}}
    else if(y0>=60){
      /* zone markers across the run where each zone starts */
      var per=SK.ZFLAG+SK.ZJUMP;for(var zb=SK.Z0+Math.max(0,Math.floor((y0-SK.Z0)/per))*per;zb<y0+SK.CH;zb+=per){[zb,zb+SK.ZFLAG].forEach(function(zy,zk){if(zy>=y0&&zy<y0+SK.CH)o.push({k:"zone",x:0,y:zy,z:zk?"jump":"flag"});});}
      /* flag zones: gates down the line, a little tighter than before */
      /* single slalom flags. A swoop fires you out toward the flag's own side, so the next flag sits out that way: each flag is
         set so the run from the swoop to the next one is a 45-65 degree line (random for each; a fixed 50 in the opening
         slalom). Red flags are passed on their left, blue on their right, and the flags sit on the side they're passed.
         Each flag zone opens with SK.NB plain left-right flags on a straight line, then the rest follow the wavy line. */
      for(var zi=Math.max(0,Math.floor((y0-SK.Z0-SK.ZFLAG)/per));SK.Z0+zi*per<y0+SK.CH;zi++){var zb2=SK.Z0+zi*per,q2;
        var SP=SK.SPB,GAPY=SP-(SK.DIV.R*2-5);                      /* flag to flag, minus the swoop's start and end */
        for(q2=0;q2<SK.ZFLAG-60-120+1;q2+=SP){var n=q2/SP,gy=zb2+120+q2;if(gy<y0||gy>=y0+SK.CH)continue;
          var rr=skRng((seed*131+zi*977+n*57)%2147483646+1),th=n<SK.NB?50:45+rr()*20,A=Math.tan(th*Math.PI/180)*GAPY-31;
          var pass=n%2?1:-1;
          o.push({k:"flag",x:SK.lineX(gy,seed)+pass*A/2,y:gy,id:Math.round(gy),pass:pass,col:pass<0?"#E8505B":"#3B7BE8"});}}
      /* jump zones: a run of ramps along the line, swapping sides, with moguls between */
      for(var ry2=Math.ceil(y0/420)*420;ry2<y0+SK.CH;ry2+=420){var zr=SK.zoneAt(ry2);if(zr.k!=="jump"||ry2<zr.y0+120||ry2>zr.y1-80)continue;var side2=Math.round(ry2/420)%2?-1:1;o.push({k:"ramp",x:SK.lineX(ry2,seed)+side2*26,y:ry2});
        if(r()<0.8){var my2=ry2+90+r()*60;o.push({k:"mogul",x:SK.lineX(my2,seed)+(r()*2-1)*70,y:my2});}}
      var nt=5+Math.floor(r()*6);for(var i=0;i<nt;i++){var ty=y0+r()*SK.CH,hw=SK.halfW(ty),tx=(r()*2-1)*hw;if(Math.abs(tx-SK.lineX(ty,seed))<95)continue;o.push({k:r()<0.8?"tree":"rock",x:tx,y:ty,s:0.8+r()*0.5});}
      if(r()<0.4){var my=y0+r()*SK.CH;if(SK.zoneAt(my).k==="flag")o.push({k:"mogul",x:(r()*2-1)*SK.halfW(my)*0.8,y:my});}
    }
    for(var e=0;e<14;e++){var ey=y0+r()*SK.CH,side=r()<0.5?-1:1,ex=side*(SK.halfW(ey)+20+r()*220);o.push({k:"tree",x:ex,y:ey,s:0.9+r()*0.6,edge:1});}
    o.sort(function(p,q){return p.y-q.y;});return cache[ci]=o;
  };
  /* the line through the gates (bots and the test skier follow it) */
  /* the racing line on a custom course: through each gate, and past each slalom flag on its arrow side. Flags side by side (about the same
     height) make one point between them, so the line goes through the pair instead of jerking from one flag to the other */
  function linePts(course){var sig=course.objs.length+":"+course.len;if(course.__lp&&course.__lps===sig)return course.__lp;
    var gs=course.objs.filter(function(q){return q[0]==="gate"||q[0]==="rflag"||q[0]==="bflag";}).map(function(q){return{t:q[0]==="rflag"?q[1]-45:q[0]==="bflag"?q[1]+45:q[1],x:q[1],y:q[2]};}).sort(function(a,b){return a.y-b.y;});
    var rows=[];gs.forEach(function(g){var last=rows[rows.length-1];if(last&&g.y-last[0].y<=60)last.push(g);else rows.push([g]);});
    var pts=[],px=0;rows.forEach(function(r){var y=r.reduce(function(a,g){return a+g.y;},0)/r.length,x;
      if(r.length===1)x=r[0].t;
      else{var lo=Math.min.apply(null,r.map(function(g){return g.x;})),hi=Math.max.apply(null,r.map(function(g){return g.x;}));
        if(r.every(function(g){return g.t>lo&&g.t<hi;}))x=r.reduce(function(a,g){return a+g.t;},0)/r.length;   /* facing each other: go between */
        else{x=r[0].t;r.forEach(function(g){if(Math.abs(g.t-px)<Math.abs(x-px))x=g.t;});}}   /* facing away: round the one nearer the line so far */
      pts.push([x,y]);px=x;});
    try{Object.defineProperty(course,"__lp",{value:pts,enumerable:false,writable:true,configurable:true});Object.defineProperty(course,"__lps",{value:sig,enumerable:false,writable:true,configurable:true});}catch(e){}return pts;}
  SK.lineAt=function(course,yy,seed){
    if(!course)return SK.lineX(yy,seed);var gs=linePts(course);if(!gs.length)return 0;
    var L=course.len,m=((yy%L)+L)%L,prev=gs[gs.length-1],pY=prev[1]-L,next=gs[0],nY=next[1];
    for(var i=0;i<gs.length;i++){if(gs[i][1]>m){next=gs[i];nY=gs[i][1];prev=i?gs[i-1]:gs[gs.length-1];pY=i?gs[i-1][1]:gs[gs.length-1][1]-L;break;}if(i===gs.length-1){prev=gs[i];pY=gs[i][1];next=gs[0];nY=gs[0][1]+L;}}
    var t=(m-pY)/Math.max(1,nY-pY);t=t*t*(3-2*t);return prev[0]+(next[0]-prev[0])*t;};
  /* the default course for the designer: the first stretch of the made-up mountain */
  /* the house mountain: Brian's "First run" from the Ski designer. Used whenever nobody has sent their own course, and it's what the designer starts from */
  SK.HOUSE={"name":"First run","len":3000,"objs":[["mogul",-84,61,1],["mogul",55,61,1],["mogul",-4,105,1],["mogul",125,155,1],["tree",-176,159,0.93],["tree",189,163,0.91],["tree",16,255,1.04],["tree",-245,259,1.01],["tree",184,259,1.01],["tree",291,272,1.09],["bflag",-75,292,1],["tree",22,299,1.02],["rflag",118,306,1],["tree",13,345,0.92],["tree",-187,346,0.89],["tree",389,421,1.17],["tree",-60,441,1],["tree",147,465,1.19],["tree",-142,490,1.04],["rflag",-209,490,1],["bflag",253,501,1],["rock",418,557,1.18],["mogul",-124,570,1],["mogul",156,579,1],["rock",-536,591,1.24],["mogul",-215,605,1],["tree",-425,606,0.89],["tree",-522,626,1.06],["mogul",191,626,1],["tree",-345,635,1.2],["tree",555,650,1.05],["tree",505,654,0.89],["tree",-498,654,0.95],["tree",602,659,1.15],["tree",9,667,0.8],["tree",-578,668,0.89],["tree",260,674,0.93],["rflag",93,708,1],["tree",-271,708,1],["bflag",-75,712,1],["tree",455,715,1.08],["tree",-409,723,1],["mogul",202,735,1],["tree",562,739,1.23],["mogul",-189,745,1],["tree",371,746,1.14],["tree",-331,763,1.25],["tree",-499,773,0.93],["tree",635,775,1.24],["tree",-581,776,0.87],["tree",591,781,1.07],["tree",382,785,1.11],["tree",473,785,0.99],["tree",-467,806,0.94],["mogul",96,808,1],["tree",-389,825,1.18],["tree",-311,826,1.25],["tree",375,826,1.12],["mogul",-65,828,1],["tree",-525,831,1.16],["tree",556,855,1.09],["bflag",176,855,1],["tree",469,855,0.93],["rflag",-167,879,1],["rock",9,885,0.98],["tree",489,888,1.17],["tree",56,895,1.19],["tree",420,910,1.07],["tree",-569,912,1.23],["tree",605,914,1.09],["tree",-47,931,0.85],["tree",-360,939,1.06],["tree",-455,943,1.09],["tree",496,983,1.07],["tree",-615,986,0.88],["tree",-427,1005,0.98],["tree",164,1017,1],["tree",-342,1023,0.87],["mogul",495,1025,1],["mogul",-193,1037,1],["tree",353,1038,0.83],["tree",-134,1052,0.86],["mogul",164,1057,1],["tree",591,1057,1.18],["tree",-505,1066,1.07],["tree",411,1070,0.9],["tree",284,1088,1.27],["tree",-327,1094,0.88],["ramp",-2,1095,1],["tree",-609,1105,0.86],["tree",555,1106,1.11],["tree",407,1119,0.96],["tree",-404,1123,0.86],["tree",618,1125,0.89],["tree",111,1130,1.24],["mogul",-447,1130,1],["tree",555,1130,1.18],["mogul",-265,1141,1],["mogul",340,1150,1],["tree",489,1165,0.88],["tree",535,1177,0.93],["mogul",487,1197,1],["tree",-578,1201,1],["tree",-487,1226,1.07],["tree",605,1239,1.24],["tree",-178,1254,1.26],["mogul",598,1274,1],["tree",565,1274,1.1],["tree",498,1277,1.22],["rock",-433,1305,1.16],["rock",293,1316,1.1],["mogul",-535,1334,1],["tree",609,1335,1.15],["tree",531,1348,0.98],["tree",-596,1352,1.22],["tree",-25,1368,0.99],["ramp",-202,1388,1],["tree",631,1395,1.1],["ramp",167,1397,1],["tree",-56,1401,0.92],["tree",-353,1404,0.97],["mogul",-119,1440,1],["tree",569,1474,0.98],["tree",40,1481,1.14],["tree",-612,1495,1.02],["tree",-7,1517,1.09],["tree",642,1526,1.01],["tree",-455,1568,1.05],["mogul",504,1570,1],["mogul",-360,1581,1],["rock",33,1608,1.13],["tree",-292,1609,0.85],["tree",-306,1613,0.9],["rock",300,1614,0.85],["rock",-214,1628,1.27],["mogul",398,1643,1],["mogul",-444,1681,1],["mogul",173,1686,1],["tree",615,1690,0.92],["tree",-611,1699,1.19],["tree",-222,1704,1.06],["mogul",635,1726,1],["tree",456,1755,1.16],["tree",585,1755,1.2],["tree",-585,1759,1.15],["tree",375,1768,0.89],["tree",-395,1775,1.1],["ramp",-22,1785,1],["tree",204,1819,0.96],["tree",275,1832,1.07],["tree",585,1845,1.2],["tree",315,1845,0.92],["tree",-595,1855,1.14],["tree",493,1874,1.11],["tree",-493,1875,1.09],["tree",-210,1883,1.01],["tree",444,1890,1.01],["tree",-418,1908,0.98],["tree",391,1910,0.88],["tree",271,1923,0.86],["tree",-25,1993,1.06],["tree",-634,2004,0.83],["tree",-242,2006,1.13],["tree",602,2012,1.04],["tree",-382,2014,1.13],["tree",596,2019,1.2],["tree",-589,2059,1.16],["tree",-265,2079,1.16],["rflag",124,2083,1],["tree",-436,2112,0.97],["tree",618,2152,0.97],["tree",575,2170,1.07],["bflag",-75,2177,1],["tree",-193,2183,0.88],["tree",-177,2206,0.82],["bflag",149,2206,1],["tree",611,2208,1.12],["tree",-376,2217,0.95],["tree",-627,2226,0.96],["tree",-495,2261,1.01],["tree",-210,2281,1.3],["rock",44,2282,1.12],["mogul",-162,2315,1],["rflag",-96,2315,1],["rock",581,2323,1.04],["rflag",115,2348,1],["tree",631,2375,1.1],["tree",307,2379,0.81],["tree",585,2421,1.2],["tree",-629,2423,0.86],["bflag",-40,2452,1],["tree",-167,2467,1.22],["tree",393,2489,0.98],["tree",-649,2545,1.23],["tree",-438,2554,1.21],["mogul",69,2557,1],["tree",618,2557,0.92],["mogul",236,2566,1],["tree",345,2608,0.99],["mogul",-173,2614,1],["tree",615,2623,0.9],["tree",-333,2635,0.86],["tree",-431,2668,1.18],["tree",465,2674,1.07],["tree",-515,2695,1.13],["tree",-605,2725,0.99],["tree",273,2750,0.87],["tree",649,2752,1.2],["tree",560,2781,1.21],["ramp",25,2790,1],["tree",-635,2812,0.85],["tree",-242,2812,1.17],["tree",396,2823,0.87],["tree",-336,2883,1.16],["tree",-538,2885,1.22],["tree",624,2899,1.01],["tree",467,2926,1.03],["tree",293,2945,1.1]]};
  SK.defaultCourse=function(){return SK.clean(JSON.parse(JSON.stringify(SK.HOUSE)));};
  SK.madeUpCourse=function(){var cache={},objs=[];for(var ci=0;ci*SK.CH<3000;ci++)SK.chunk(1,ci,cache).forEach(function(o){if(o.edge||o.y>=3000||o.k==="zone")return;objs.push([o.k==="flag"?(o.pass<0?"rflag":"bflag"):o.k,Math.round(o.x),Math.round(o.y),o.s||1]);});return{name:"First run",len:3000,objs:objs};};
  SK.near=function(seed,cache,y0,y1,course){var out=[];for(var ci=Math.floor(y0/SK.CH);ci<=Math.floor(y1/SK.CH);ci++)if(ci>=0)out=out.concat(SK.chunk(seed,ci,cache,course));return out.filter(function(o){return o.y>=y0&&o.y<=y1;});};
  /* someone's position from what they send: x and the last 1000 of y in pos, the thousands in sk.h (picks the y nearest last time) */
  SK.decode=function(px,py,hh,prevY){var best=null;for(var d=-1;d<=1;d++){var yy=(hh+d)*1000+py*1000;if(best===null||Math.abs(yy-prevY)<Math.abs(best-prevY))best=yy;}if(prevY===null||prevY===undefined)best=hh*1000+py*1000;return[px*1600-800,best];};
  /* ---- ski sprites: hand-drawn pixel art (one character per pixel), built once into little canvases and scaled up crisp ---- */
  var SKPAL={o:"#0f2416",d:"#1f5a2c",g:"#2f7a3e",l:"#4a9a52",L:"#6cbf6a",s:"#f4f8ff",S:"#c9d6ea",t:"#6b4a2b",T:"#4a321c",
    r:"#2c3140",R:"#5a6172",m:"#7d8597",n:"#a9b0c0",h:"#d6dbe6",p:"#2a2a33",P:"#8a8a99",w:"#ffffff",b:"#b9d6f2",B:"#7fb0e0",k:"#3b5a80",a:"#3B7BE8",x:"#94a8c8"};
  var SKART={
    tree:["......oo......",".....osso.....","....osssSo....","....oglLdo....","...ogglLgdo...","..ossglgdSSo..","..oSsggggdSo..",".oggglLgggddo.",".ogglgggLgddo.","ossgglggggdSSo","oSssgLgggdSSSo","oggglgggLggddo","ogglgggggLgddo",".oooggggggdoo.","...oddddddo...","......tT......","......tT......",".....otTo.....","......oo......"],
    tree2:[".....oo.....","....osso....","...osssSo...","...ogLgdo...","..oggLgddo..","..osgggdSo..",".oggLgggddo.",".osSggggSSo.","oggggLggggdo","ooggggggddoo","..oddddddo..",".....tT.....",".....tT.....","....otTo...."],
    rock:["....rrrrrr....","..rrnnnnnnrr..",".rnnhhnnnnmmr.","rnnhhhnnnnmmmr","rmnnnnnnnmmmRr","rRmmmmmmmmmRRr",".rRRRRRRRRRRr.","..rrrrrrrrrr.."],
    rocks:["....ssss....","..rsssssSr..",".rnnhnnnmmr.","rnnhhnnnmmmr","rmnnnnnmmmRr","rRRmmmmmRRRr",".rrrrrrrrrr."],
    ramp:["......kkkkkkkkkk......",".....kwwwwwwwwwwk.....","....kbbbbbbbbbbbbk....","...kbbbbbbaabbbbbbk...","..kbbbbbbaaaabbbbbbk..",".kbbbbbbbbaabbbbbbbbk.","kBBBBBBBBBBBBBBBBBBBBk","kkkkkkkkkkkkkkkkkkkkkk"],
    mogul:["....ssssss......","..ssswwwwsss....",".sswwwwwwwwssss.","SSssssssssssssSS",".SSSSSSSSSSSSSS."],
    flag:["pccccc...","pcccccc..","pccccccc.","pcccccCC.","pccccCC..","pcccC....","pC.......","p........","p........","p........","p........","p........","p........","p........","p........","p........","pP.......","PP......."],
    shadow:["..xxxxxxxxxx..","xxxxxxxxxxxxxx","..xxxxxxxxxx.."],
    bank:[".ss.","swws","SSSS"]};
  var SKC={};
  SK.sprite=function(name,c1,c2){var key=name+(c1||"");if(SKC[key])return SKC[key];if(typeof document==="undefined")return null;
    var rows=SKART[name],h=rows.length,w=rows[0].length,cv=document.createElement("canvas");cv.width=w;cv.height=h;var g=cv.getContext("2d");
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){var ch=rows[y][x];if(ch===".")continue;var col=ch==="c"?(c1||"#E8505B"):ch==="C"?(c2||"#a8323b"):SKPAL[ch];if(!col)continue;g.fillStyle=col;g.fillRect(x,y,1,1);}
    return SKC[key]=cv;};
  /* draw a sprite standing on (cx, cy) at a whole-number pixel size k, so it stays crisp */
  SK.blit=function(g,name,cx,cy,k,c1,c2,flip){var s=SK.sprite(name,c1,c2);if(!s)return;var w=s.width*k,h=s.height*k;g.save();g.imageSmoothingEnabled=false;
    if(flip){g.translate(Math.round(cx),0);g.scale(-1,1);g.drawImage(s,Math.round(-w/2),Math.round(cy-h),w,h);}else g.drawImage(s,Math.round(cx-w/2),Math.round(cy-h),w,h);g.restore();};
  /* the ski lift down the side of the run: two cables overhead (with their shadows on the snow), a pylon every so often
     down the mountain, and empty chairs going back up. o = {cx: screen x of the lift, H, sy: world y -> screen y,
     y0, y1: the world rows on screen, s: art pixel size, now}. The performer's chair is drawn by liftChair. */
  SK.LIFT_GAP=520;
  SK.lift=function(g,o){var s=o.s,cx=Math.round(o.cx),H=o.H,up=cx-7*s,dn=cx+7*s,P=Math.max(2,Math.round(s));
    g.save();g.imageSmoothingEnabled=false;
    /* shadows on the snow, down and to the right */
    g.fillStyle="rgba(120,140,175,.28)";g.fillRect(up+9*s,0,P,H);g.fillRect(dn+9*s,0,P,H);
    /* pylons */
    var t0=Math.floor(o.y0/SK.LIFT_GAP)*SK.LIFT_GAP;
    for(var ty=t0;ty<o.y1+SK.LIFT_GAP;ty+=SK.LIFT_GAP){var Y=Math.round(o.sy(ty));if(Y<-60||Y>H+60)continue;
      g.fillStyle="rgba(120,140,175,.35)";g.fillRect(cx+4*s,Y+2*s,3*s,22*s);                       /* its shadow */
      g.fillStyle="#3a4256";g.fillRect(cx-2*s,Y,4*s,26*s);g.fillStyle="#59637d";g.fillRect(cx-2*s,Y,1*s,26*s);   /* the pole, down to the snow */
      g.fillStyle="#2a3044";g.fillRect(cx-10*s,Y-2*s,20*s,4*s);g.fillStyle="#7d88a6";g.fillRect(cx-10*s,Y-2*s,20*s,1*s);   /* the crossbar */
      g.fillStyle="#cfd8e8";g.fillRect(cx-6*s,Y+24*s,12*s,3*s);}                                   /* snow piled at the foot */
    /* empty chairs riding back up */
    var per=210,off=(o.now*0.09)%per;
    for(var cy=-per+off;cy<H+per;cy+=per){var Y2=Math.round(H-cy);SK.liftChair(g,up,Y2,s*0.8,false,true);}
    /* the cables */
    g.fillStyle="#1d2333";g.fillRect(up-Math.floor(P/2),0,P,H);g.fillRect(dn-Math.floor(P/2),0,P,H);
    g.restore();};
  /* a chair hanging from the cable at x; y is where a rider's hips sit. back: the hanger, frame and bench (draw the rider after);
     front: the safety bar across their lap (draw it after the rider). empty: no rider, so draw it all at once. */
  SK.liftChair=function(g,x,y,s,front,empty){x=Math.round(x);y=Math.round(y);
    if(!front||empty){g.fillStyle="#1d2333";g.fillRect(x-s,y-30*s,2*s,26*s);                       /* the hanger */
      g.fillStyle="#2a3044";g.fillRect(x-11*s,y-5*s,22*s,2*s);                                         /* the back rest */
      g.fillStyle="#E8505B";g.fillRect(x-11*s,y-3*s,22*s,5*s);g.fillStyle="#b8323d";g.fillRect(x-11*s,y+s,22*s,s);   /* the bench */
      g.fillStyle="#1d2333";g.fillRect(x-12*s,y-5*s,s,8*s);g.fillRect(x+11*s,y-5*s,s,8*s);}            /* the side rails */
    if(front||empty){g.fillStyle="#1d2333";g.fillRect(x-10*s,y+3*s,20*s,s);g.fillRect(x-10*s,y-2*s,s,5*s);g.fillRect(x+9*s,y-2*s,s,5*s);}};
  SK.px=function(z,s){return Math.max(2,Math.round(z*(s||1)*1.6));};
  /* skis in pixel art: they snap between set angles (every 30 degrees), drawn cell by cell on the pixel grid, the way a
     sprite swaps frames, and the character's facing follows the same frame (dirFor) */
  SK.frameOf=function(ang){return Math.max(-3,Math.min(3,Math.round(ang/(Math.PI/6))));};
  SK.dirFor=function(ang){var q=SK.frameOf(ang);return q===0?0:q>=3?1:q<=-3?3:q>0?4:7;};
  SK.skis=function(g,cx,cy,ang,z,col,slide){var k=SK.px(z),q=Math.round(ang/(Math.PI/6))*(Math.PI/6),fx=Math.sin(q),fy=Math.cos(q),px2=Math.cos(q),py2=-Math.sin(q),L=6,off=2,tip=PX&&shadeHex(col,0.35);
    cx=Math.round(cx/k)*k;cy=Math.round(cy/k)*k;
    [-1,1].forEach(function(sd){var ox=sd*(off*k+(slide||0));
      for(var t=-L;t<=L+1;t+=0.5){var x=cx+fx*t*k+px2*ox,y=cy+fy*t*k+py2*ox;g.fillStyle=t>L?tip:col;g.fillRect(Math.round(x/k)*k,Math.round(y/k)*k,k,k);}});};   /* half steps, so diagonals join up as pixel stairs */
  function shadeHex(c,amt){var r=parseInt(c.substr(1,2),16),gg=parseInt(c.substr(3,2),16),b=parseInt(c.substr(5,2),16),f=function(v){return Math.round(Math.min(255,v+(255-v)*amt));};return "rgb("+f(r)+","+f(gg)+","+f(b)+")";}
  /* the things on the slope, at screen x, y (the ground point) and zoom z */
  SK.tree=function(g,cx,cy,s,z,alt){var k=SK.px(z,s);SK.blit(g,"shadow",cx+3*k,cy+2*k,k);SK.blit(g,alt?"tree2":"tree",cx,cy+k,k);};
  SK.rock=function(g,cx,cy,s,z,alt){var k=SK.px(z,s);SK.blit(g,"shadow",cx+2*k,cy+2*k,k);SK.blit(g,alt?"rocks":"rock",cx,cy+k,k);};
  SK.ramp=function(g,cx,cy,z){var k=Math.round(SK.px(z)*2.4);SK.blit(g,"ramp",cx,cy+4*k,k);};   /* big ramps */
  SK.mogul=function(g,cx,cy,z){var k=SK.px(z);SK.blit(g,"mogul",cx,cy+2*k,k);};
  SK.gate=function(g,o,z,sx,sy,passedIt){var k=SK.px(z),dark=o.col==="#E8505B"?"#a8323b":"#24509c";
    [-1,1].forEach(function(sd){SK.blit(g,"flag",sx(o.x+sd*SK.GATE_W),sy(o.y),k,o.col,dark,sd>0);});
    if(passedIt){g.globalAlpha=0.3;g.fillStyle=o.col;for(var q=sx(o.x-SK.GATE_W);q<sx(o.x+SK.GATE_W);q+=k*3)g.fillRect(Math.round(q),Math.round(sy(o.y)),k*2,k);g.globalAlpha=1;}};
  /* where a zone starts: a dashed line of colour across the run and the zone's name on the snow */
  SK.zone=function(g,o,z,sx,sy){var k=SK.px(z),col=o.z==="jump"?"#22a6c8":"#d8404c",hw=SK.halfW(o.y),yy=Math.round(sy(o.y));
    g.fillStyle=col;for(var q=-hw;q<hw;q+=18)g.fillRect(Math.round(sx(q)),yy,Math.round(10*z),k);
    pixText(g,o.z==="jump"?"JUMP ZONE":"FLAG ZONE",sx(0),yy+k*3,Math.max(2,Math.round(k*0.9)),col,"center");};
  /* the divot: a carved bowl in the snow on the side you pass, with chevrons pointing the way through */
  /* the divot: a carved, banked groove that curves round the flag on the side you pass, like a "(" (or ")"). Land in it
     from a jump and it sweeps you round the flag and fires you out the bottom, fast. arc(o,t): a point on it, t 0..1 */
  SK.DIV={R:50,t0:0.12,t1:0.92,w:13};
  SK.arc=function(o,t){var an=(SK.DIV.t0+(SK.DIV.t1-SK.DIV.t0)*t)*Math.PI;return[o.x+o.pass*SK.DIV.R*Math.sin(an),o.y-SK.DIV.R*Math.cos(an)];};
  SK.arcNear=function(o,x,y){var best=null;for(var i=0;i<=24;i++){var p=SK.arc(o,i/24),d=Math.hypot(x-p[0],y-p[1]);if(!best||d<best.d)best={t:i/24,d:d};}return best;};
  SK.divot=function(g,o,z,sx,sy,passedIt){var k=SK.px(z),w=SK.DIV.w*z,i,p,c,N=34;
    /* the bank: a wide band, its outer lip in shadow and the inner edge bright, so it reads as a groove */
    for(i=0;i<=N;i++){p=SK.arc(o,i/N);c=[sx(p[0]),sy(p[1])];g.fillStyle="#a8bedf";PX.disc(g,c[0],c[1],w,k);}
    for(i=0;i<=N;i++){p=SK.arc(o,i/N);var q=SK.arc(o,i/N),nx=(q[0]-o.x)/SK.DIV.R,ny=(q[1]-o.y)/SK.DIV.R;c=[sx(p[0]-nx*3),sy(p[1]-ny*3)];g.fillStyle="#d5e2f4";PX.disc(g,c[0],c[1],w*0.62,k);}
    for(i=0;i<=N;i++){p=SK.arc(o,i/N);var nx2=(p[0]-o.x)/SK.DIV.R,ny2=(p[1]-o.y)/SK.DIV.R;g.fillStyle="#7f9cc8";g.fillRect(Math.round(sx(p[0]+nx2*SK.DIV.w*0.95)/k)*k,Math.round(sy(p[1]+ny2*SK.DIV.w*0.95)/k)*k,k,k);}
    /* chevrons running along it, the way you go round */
    g.fillStyle=passedIt?"#9db8d8":o.col;for(var ch=0;ch<4;ch++){var t=0.18+ch*0.21,a1=SK.arc(o,t),a2=SK.arc(o,t+0.04),dx=a2[0]-a1[0],dy=a2[1]-a1[1],dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
      for(var qq=-2;qq<=2;qq++){var bx=a1[0]-dx*Math.abs(qq)*1.6-dy*qq*1.6,by=a1[1]-dy*Math.abs(qq)*1.6+dx*qq*1.6;g.fillRect(Math.round(sx(bx)/k)*k,Math.round(sy(by)/k)*k,k,k);}}};
  /* a slalom flag with an arrow on it pointing the side to pass */
  SK.sflag=function(g,o,z,sx,sy,passedIt){var k=SK.px(z),fx=sx(o.x),fy=sy(o.y),dark=o.col==="#E8505B"?"#a8323b":"#24509c";
    SK.blit(g,"flag",fx,fy,k,passedIt?"#c9cfdb":o.col,passedIt?"#a7afbf":dark,false);
    var ox=Math.round(fx-SK.sprite("flag").width*k/2)+k*2,oy=Math.round(fy-SK.sprite("flag").height*k)+k;   /* the arrow, in white on the cloth */
    g.fillStyle="#fff";var rows=o.pass<0?["..#..",".##..","#####",".##..","..#.."]:["..#..","..##.","#####","..##.","..#.."];
    for(var r=0;r<5;r++)for(var c=0;c<5;c++)if(rows[r][c]==="#")g.fillRect(ox+c*k*0.8,oy+r*k*0.8,Math.ceil(k*0.8),Math.ceil(k*0.8));};
  /* the divots lie in the snow: draw them all first, so skiers riding through one are never hidden under it */
  SK.ground2=function(g,objs,z,sx,sy,passed){objs.forEach(function(o){if(o.k==="flag")SK.divot(g,o,z,sx,sy,passed?!!passed[o.id]:false);});SK.groundDone=true;};
  SK.obj=function(g,o,z,sx,sy,passedIt){var ox=sx(o.x),oy=sy(o.y),alt=((Math.round(o.x*7+o.y*3)%3)+3)%3===0;if(o.k==="tree")SK.tree(g,ox,oy,o.s,z,alt);else if(o.k==="rock")SK.rock(g,ox,oy,o.s,z,alt);else if(o.k==="ramp")SK.ramp(g,ox,oy,z);else if(o.k==="mogul")SK.mogul(g,ox,oy,z);else if(o.k==="zone")SK.zone(g,o,z,sx,sy);else if(o.k==="flag"){if(!SK.groundDone)SK.divot(g,o,z,sx,sy,passedIt);SK.sflag(g,o,z,sx,sy,passedIt);}else if(o.k==="gate")SK.gate(g,o,z,sx,sy,passedIt);};
  /* snow with a faint grain, the start strip of dance floor, and the edges of the run, for the view from y0 to y1 */
  SK.ground=function(g,W,H,z,sx,sy,camX,y0,y1){
    g.fillStyle="#eef3fb";g.fillRect(0,0,W,H);
    g.fillStyle="rgba(150,175,210,.18)";for(var gy=Math.floor(y0/24)*24;gy<y1;gy+=24)for(var gx=Math.floor((camX-W/2/z)/37)*37;gx<camX+W/2/z;gx+=37){var hsh=Math.sin(gx*12.9898+gy*78.233)*43758.5453;hsh-=Math.floor(hsh);if(hsh<0.35)g.fillRect(sx(gx+hsh*20),sy(gy),2,1);}
    if(y0<10){   /* the start deck: a wooden platform at the top of the run, railings down the sides, the start banner over the line */
      var dk=["#b07a48","#a06c3e","#b8834f","#9a6638"];
      for(var ty=-160;ty<0;ty+=8){g.fillStyle=dk[((ty/8)%4+4)%4];g.fillRect(sx(-112),sy(ty),224*z+1,8*z+1);g.fillStyle="rgba(60,35,20,.35)";g.fillRect(sx(-112),sy(ty),224*z+1,Math.max(1,z*0.7));}
      g.fillStyle="rgba(60,35,20,.4)";for(var nx=-104;nx<112;nx+=56)g.fillRect(sx(nx),sy(-160),Math.max(1,z),160*z);   /* the joists under the boards */
      g.fillStyle="rgba(255,255,255,.85)";for(var sn=-112;sn<112;sn+=6){var hs=Math.sin(sn*7.3)*43758.5;hs-=Math.floor(hs);if(hs<0.55)g.fillRect(sx(sn),sy(-160+hs*150),3*z,2*z);}   /* a dusting of snow */
      [-1,1].forEach(function(sd){var rx=sd<0?-116:112;g.fillStyle="#5a3a22";g.fillRect(sx(rx),sy(-160),4*z,160*z);for(var py2=-156;py2<0;py2+=26){g.fillStyle="#3e2716";g.fillRect(sx(rx-1),sy(py2)-4*z,6*z,8*z);g.fillStyle="#fff";g.fillRect(sx(rx-1),sy(py2)-5*z,6*z,2*z);}});
      for(var s2=-112;s2<112;s2+=8){g.fillStyle=(s2/8)%2?"#fff":"#1d2740";g.fillRect(sx(s2),sy(0)-2,8*z,4);}   /* the start line */
      var bh=Math.max(10,10*z),bl=sx(-96),br=sx(96),bt=sy(-6)-34*z;g.fillStyle="#3e2716";g.fillRect(bl-3*z,bt,3*z,sy(0)-bt);g.fillRect(br,bt,3*z,sy(0)-bt);   /* the banner on two posts */
      g.fillStyle="#E8505B";g.fillRect(bl,bt,br-bl,bh);g.fillStyle="#fff";g.fillRect(bl,bt,br-bl,Math.max(1,z));g.fillRect(bl,bt+bh-Math.max(1,z),br-bl,Math.max(1,z));
      g.font="900 "+Math.max(8,Math.round(bh*0.72))+"px 'Silkscreen',ui-monospace,monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText("START",(bl+br)/2,bt+bh/2+1);g.textBaseline="alphabetic";}
    var kb=SK.px(z);[-1,1].forEach(function(sd){for(var ey=Math.max(0,Math.floor(y0/14)*14);ey<y1;ey+=14)SK.blit(g,"bank",sx(sd*SK.halfW(ey)),sy(ey),kb);});   /* snowbanks along the edge of the run */
  };
  /* ---------------- the half pipe (the pipe round): shape, motion and drawing, shared by the venue and the performer's stage view ----------------
     Positions are fractions of the venue (x across, y = depth lane). A skater with swing A (0.3..1.85) crosses the pipe once every BPC beats;
     past the lip (|u| > 1) they're in the air. Every screen works this out from the beat, so everyone sees the same thing, smoothly. */

  /* ---------- pixel helpers: round shapes and gradients drawn the pixel-art way ----------
     disc/oval/ring fill whole square pixels on a grid (P = the scene's pixel size), so circles come out as chunky
     stepped shapes instead of smooth ones. lg/rg are gradients that step through flat bands instead of blending. */
  /* ---- pixel sprites that turn: a weapon is drawn once, axis-aligned, one canvas pixel per art pixel (with a 1px dark outline added
     round it), then turned by sampling the nearest pixel (64 steps round) and blown up with crisp pixels. So a swinging weapon
     stays pixel art at any angle instead of a smooth rotated drawing. key: what it is (cached); draw(gg) paints it with fillRect */
  var PXS={},PXR={};if(typeof window!=="undefined"&&window.addEventListener)window.addEventListener("uka-change",function(){PXS={};PXR={};});
  if(typeof UKA!=="undefined")UKA.slot("gear_bass_swing",{w:30,h:9,tint:1,group:"Beat Battle: held gear",note:"The Bassist's swung bass, pointing right; the fist at pixel 4,4",draw:bassArt("#ff00ff",0)});
  /* a real PNG in the asset slots (assets.js) replaces the drawn sprite; it keeps its own outline */
  function pxSprite(key,w,h,draw,outline){if(PXS[key])return PXS[key];var ov=typeof UKA!=="undefined"&&UKA.pxOverride?UKA.pxOverride(key,w,h):null;
    if(ov){var oc=document.createElement("canvas");oc.width=w+2;oc.height=h+2;var og=oc.getContext("2d");og.imageSmoothingEnabled=false;og.drawImage(ov,1,1,w,h);return PXS[key]={c:oc,w:w+2,h:h+2};}
    var c=document.createElement("canvas");c.width=w+2;c.height=h+2;var gg=c.getContext("2d");gg.translate(1,1);draw(gg);
    var wsm=/\|ws:#([0-9a-fA-F]{6})/.exec(key);if(wsm){var wr=parseInt(wsm[1].slice(0,2),16),wg=parseInt(wsm[1].slice(2,4),16),wb=parseInt(wsm[1].slice(4,6),16),wid=gg.getImageData(0,0,w+2,h+2),wd=wid.data;   /* a weapon skin: everything but the dark outline lines recoloured to the skin's colour, keeping its light and shade */
      for(var wi=0;wi<wd.length;wi+=4){if(!wd[wi+3])continue;var lum=(wd[wi]*0.3+wd[wi+1]*0.59+wd[wi+2]*0.11)/255;if(lum<0.12)continue;var k2=0.35+lum*0.95;wd[wi]=Math.min(255,wr*k2+(lum>0.85?60:0));wd[wi+1]=Math.min(255,wg*k2+(lum>0.85?60:0));wd[wi+2]=Math.min(255,wb*k2+(lum>0.85?60:0));}gg.putImageData(wid,0,0);}
    if(outline){var id=gg.getImageData(0,0,w+2,h+2),d=id.data,o=new Uint8ClampedArray(d),W=w+2,H=h+2;for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=(y*W+x)*4;if(d[i+3])continue;
        var nb=(x>0&&d[i-4+3])||(x<W-1&&d[i+4+3])||(y>0&&d[i-W*4+3])||(y<H-1&&d[i+W*4+3]);if(nb){o[i]=11;o[i+1]=8;o[i+2]=20;o[i+3]=255;}}id.data.set(o);gg.putImageData(id,0,0);}
    return PXS[key]={c:c,w:w+2,h:h+2};}
  function pxRot(sp,key,px,py,ang){var n=((Math.round(ang/(Math.PI*2)*64)%64)+64)%64,k=key+"@"+n;if(PXR[k])return PXR[k];var a=n/64*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);px+=1;py+=1;
    var R=Math.ceil(Math.max(Math.hypot(px,py),Math.hypot(sp.w-px,py),Math.hypot(px,sp.h-py),Math.hypot(sp.w-px,sp.h-py)))+1,S=R*2+1,c=document.createElement("canvas");c.width=c.height=S;
    var src=sp.c.getContext("2d").getImageData(0,0,sp.w,sp.h).data,gg=c.getContext("2d"),out=gg.createImageData(S,S),d=out.data;
    for(var j=0;j<S;j++)for(var i=0;i<S;i++){var dx=i-R+0.5,dy=j-R+0.5,sx=Math.floor(px+ca*dx+sa*dy),sy=Math.floor(py-sa*dx+ca*dy);if(sx<0||sy<0||sx>=sp.w||sy>=sp.h)continue;var si=(sy*sp.w+sx)*4;if(!src[si+3])continue;var di=(j*S+i)*4;d[di]=src[si];d[di+1]=src[si+1];d[di+2]=src[si+2];d[di+3]=src[si+3];}
    gg.putImageData(out,0,0);if(Object.keys(PXR).length>600)PXR={};return PXR[k]={c:c,R:R};}
  /* draw sprite (made by draw, w x h art pixels, turning about px, py) at X, Y on screen, turned to ang, q screen pixels per art pixel */
  function pxBlit(g,key,w,h,draw,px,py,ang,X,Y,q){var sp=pxSprite(key,w,h,draw,true),r=pxRot(sp,key,px,py,ang),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    q=Math.max(1,Math.round(q));g.drawImage(r.c,Math.round(X-(r.R+0.5)*q),Math.round(Y-(r.R+0.5)*q),r.c.width*q,r.c.height*q);g.imageSmoothingEnabled=sm;}
  /* the Bassist's bass (pointing right, the fist at 4,4): headstock, neck with fret dots, a two-horned body in the team colour */
  function bassArt(col,glow){return function(g){var R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);};
    R(0,3,4,3,"#2a1a10");R(1,2,1,1,"#c9ced8");R(3,2,1,1,"#c9ced8");R(1,6,1,1,"#c9ced8");R(3,6,1,1,"#c9ced8");   /* headstock + tuners */
    R(4,3,13,3,"#5a3618");R(4,3,13,1,"#7a4e2a");[7,10,13].forEach(function(x){R(x,4,1,1,"#f0e6d0");});   /* neck */
    for(var x=15;x<30;x++){var a=x>=19?Math.sqrt(Math.max(0,1-Math.pow((x-24.5)/5.5,2)))*4.6:0,b=Math.sqrt(Math.max(0,1-Math.pow((x-18)/3.2,2)))*3.6,hh=Math.round(Math.max(a,b));if(hh<1)continue;R(x,4-hh,1,hh*2+1,col);}
    R(15,0,2,2,col);R(15,7,2,2,col);   /* the horns */
    R(20,1,6,1,"rgba(255,255,255,.28)");R(18,5,3,2,"#f0e6d0");R(23,2,1,5,"#0b0814");R(26,3,1,3,"#c9ced8");R(4,4,23,1,"rgba(228,228,238,.55)");   /* shine, pickguard, pickup, bridge, strings */
    if(glow){R(28,3,1,3,"#ffffff");R(24,0,2,1,"#fff6a8");}};}
  var PX=(function(){
    function unit(g){var c=g.canvas;if(!c)return 2;var w=c.clientWidth||c.width,h=c.clientHeight||c.height;if(c._pxW!==w||c._pxH!==h){c._pxW=w;c._pxH=h;c._pxP=sceneP(w,h);}return c._pxP;}
    /* rows of an ellipse (optionally rotated) as [y, x0, x1] in pixel cells */
    function rows(x,y,rx,ry,rot,P,cb){
      rx=Math.max(P*0.5,Math.abs(rx));ry=Math.max(P*0.5,Math.abs(ry));
      var cs=Math.cos(rot||0),sn=Math.sin(rot||0),A=cs*cs/(rx*rx)+sn*sn/(ry*ry),B=2*sn*cs*(1/(rx*rx)-1/(ry*ry)),C=sn*sn/(rx*rx)+cs*cs/(ry*ry);
      var ext=Math.sqrt(A/(A*C-B*B/4)),j0=Math.floor((y-ext)/P),j1=Math.floor((y+ext)/P);
      for(var j=j0;j<=j1;j++){var dy=(j+0.5)*P-y,b=B*dy,c=C*dy*dy-1,D=b*b-4*A*c;if(D<0)continue;var sq=Math.sqrt(D),xa=x+(-b-sq)/(2*A),xb=x+(-b+sq)/(2*A),i0=Math.round(xa/P),i1=Math.round(xb/P);if(i1<=i0){if(xb-xa<P*0.2)continue;i1=i0+1;}cb(j,i0,i1);}
    }
    function oval(g,x,y,rx,ry,rot,P){P=P||unit(g);rows(x,y,rx,ry,rot,P,function(j,i0,i1){g.fillRect(i0*P,j*P,(i1-i0)*P,P);});}
    function disc(g,x,y,r,P){oval(g,x,y,r,r,0,P);}
    /* an outline: uses the current strokeStyle and lineWidth, never thinner than one pixel */
    function ringO(g,x,y,rx,ry,rot,w,P){
      P=P||unit(g);w=Math.max(P,w===undefined?g.lineWidth:w);var fs=g.fillStyle;g.fillStyle=g.strokeStyle;
      var inner={};if(rx-w/2>P*0.5&&ry-w/2>P*0.5)rows(x,y,rx-w/2,ry-w/2,rot,P,function(j,i0,i1){inner[j]=[i0,i1];});
      rows(x,y,rx+w/2,ry+w/2,rot,P,function(j,i0,i1){var n=inner[j];if(!n){g.fillRect(i0*P,j*P,(i1-i0)*P,P);return;}
        var l1=Math.min(i1,Math.max(i0,n[0])),r0=Math.max(l1,Math.min(i1,n[1]));if(l1>i0)g.fillRect(i0*P,j*P,(l1-i0)*P,P);if(i1>r0)g.fillRect(r0*P,j*P,(i1-r0)*P,P);});
      g.fillStyle=fs;
    }
    function ring(g,x,y,r,w,P){ringO(g,x,y,r,r,0,w,P);}
    /* gradients that step: each stretch between two colour stops is cut into flat bands */
    var pc=null,cache={};
    function rgba(c){if(cache[c])return cache[c];if(!pc){var cv=document.createElement("canvas");cv.width=cv.height=1;pc=cv.getContext("2d");}
      pc.fillStyle="#000";pc.fillStyle=c;var s=pc.fillStyle,o;if(s.charAt(0)==="#")o=[parseInt(s.substr(1,2),16),parseInt(s.substr(3,2),16),parseInt(s.substr(5,2),16),1];else{var m=s.match(/[\d.]+/g)||[0,0,0,1];o=[+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]];}
      return cache[c]=o;}
    function mix(a,b,k){return "rgba("+Math.round(a[0]+(b[0]-a[0])*k)+","+Math.round(a[1]+(b[1]-a[1])*k)+","+Math.round(a[2]+(b[2]-a[2])*k)+","+(a[3]+(b[3]-a[3])*k).toFixed(3)+")";}
    function band(gr,n){var add=gr.addColorStop.bind(gr),last=null;n=n||4;
      gr.addColorStop=function(o,c){o=Math.max(0,Math.min(1,+o||0));var cur=rgba(c);
        if(last&&o>last.o){var d=o-last.o;for(var i=1;i<n;i++){var oo=last.o+d*i/n;add(oo,mix(last.c,cur,(i-1)/(n-1)));add(oo,mix(last.c,cur,i/(n-1)));}add(o,mix(last.c,cur,1));}
        else add(o,c);
        last={o:o,c:cur};};
      return gr;}
    function lg(g,x0,y0,x1,y1,n){return band(g.createLinearGradient(x0,y0,x1,y1),n);}
    function rg(g,x0,y0,r0,x1,y1,r1,n){return band(g.createRadialGradient(x0,y0,Math.max(0,r0),x1,y1,Math.max(0,r1)),n||5);}
    return{unit:unit,disc:disc,oval:oval,ring:ring,ringO:ringO,lg:lg,rg:rg};
  })();
  var PP={XL:0.04,XR:0.96,Y0:0.42,Y1:0.84,FLAT:0.42,BPC:2,AMAX:1.85,
    TR:[null,{k:"kick",name:"Kickflip",pts:150,dur:0.3,col:"#3DF2FF"},{k:"heel",name:"Heelflip",pts:150,dur:0.3,col:"#4CC38A"},{k:"grab",name:"Indy grab",pts:200,dur:0.35,col:"#F5C518"},{k:"spin",name:"360",pts:300,dur:0.42,col:"#D04DFF"}]};
  PP.prof=function(au){if(au<=PP.FLAT)return 0;var t=Math.min(1,(au-PP.FLAT)/(1-PP.FLAT));return 1-Math.sqrt(Math.max(0,1-t*t));};
  PP.slope=function(u){var au=Math.abs(u);if(au<=PP.FLAT)return 0;var t=Math.min(0.999,(au-PP.FLAT)/(1-PP.FLAT));return (u<0?-1:1)*t/Math.sqrt(1-t*t)/(1-PP.FLAT);};
  PP.xOf=function(u){return 0.5+u*(PP.XR-PP.XL)/2;};
  /* the song's beat at a position (ms), from the chart's beat times when there are some */
  PP.beatAt=function(c,pos){var bs=c&&c.beats,per=c&&c.bpm?60000/c.bpm:500;
    if(!(pos>-1e8))return performance.now()/per;
    if(!bs||bs.length<2)return pos/per;
    if(pos<=bs[0])return (pos-bs[0])/per;
    var n=bs.length;if(pos>=bs[n-1])return n-1+(pos-bs[n-1])/per;
    var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(bs[m]<=pos)lo=m;else hi=m;}
    return lo+(pos-bs[lo])/Math.max(1,bs[hi]-bs[lo]);};
  /* lanes: everyone sorted the same way on every screen; neighbours start on opposite walls */
  PP.lane=function(ids,id){ids=ids.slice().sort();var i=Math.max(0,ids.indexOf(id)),n=Math.max(4,Math.min(8,ids.length));return{y:PP.Y0+((i%n)+0.5)/n*(PP.Y1-PP.Y0),s:i%2?-1:1};};
  /* where a skater is: wallPx = how tall the walls are on this screen, halfW = half the pipe's width in pixels (for the tilt) */
  PP.state=function(A,sg,b,wallPx,halfW){
    var s=sg*Math.sin(Math.PI*b/PP.BPC),u=A*s,air=Math.abs(u)>1,z=air?(Math.abs(u)-1)/(PP.AMAX-1):0,uu=air?(u<0?-1:1):u,vel=sg*Math.cos(Math.PI*b/PP.BPC);
    return{u:uu,x:PP.xOf(uu),air:air,z:z,h:PP.prof(Math.abs(uu)),ang:air?0:Math.atan(PP.slope(uu)*wallPx/Math.max(1,halfW)),dir:vel>=0?1:3};};
  /* the pipe itself, built from dance-floor tiles bent round the curve: o = {W, X(x frac) -> px, Yd(y frac) -> px, wall px, beat}.
     Tiles keep the same size along the surface, so on the walls they stand up like the floor folded upward. */
  var PPGLOW=["#D354A0","#7F77DD","#3DF2FF","#F5C518"];
  function ppHash(a,b){var h=Math.sin(a*12.9898+b*78.233)*43758.5453;return h-Math.floor(h);}
  PP.draw=function(g,o){
    var WP=o.wall,rows=9,yb=Math.round(o.Yd(PP.Y0-0.04)),yf=Math.round(o.Yd(PP.Y1+0.03)),W=o.W,glow=Math.pow(1-((o.beat%1)+1)%1,3),bt=Math.floor(o.beat);
    /* the curve in screen pixels, and the distance along it */
    var N=160,us=[],xs=[],hs=[],ss=[0];
    for(var i=0;i<=N;i++){var u=-1+2*i/N;us.push(u);xs.push(o.X(PP.xOf(u)));hs.push(PP.prof(Math.abs(u))*WP);if(i)ss.push(ss[i-1]+Math.hypot(xs[i]-xs[i-1],hs[i]-hs[i-1]));}
    var S=ss[N],T=Math.max(10,(yf-yb)/rows),nT=Math.max(8,Math.round(S/T)),k=0;
    function at(sv){while(k<N&&ss[k+1]<sv)k++;while(k>0&&ss[k]>sv)k--;var f=(sv-ss[k])/Math.max(0.001,ss[k+1]-ss[k]);return[xs[k]+(xs[k+1]-xs[k])*f,hs[k]+(hs[k+1]-hs[k])*f];}
    /* the front face first (under the riding surface): dark panel with pixel stripes */
    g.fillStyle="#1c1630";g.beginPath();g.moveTo(xs[0],yf);for(var q=0;q<=N;q++)g.lineTo(xs[q],yf-hs[q]);g.lineTo(xs[N],yf);g.closePath();g.fill();
    g.fillStyle="#241d3d";for(var sy2=yf-4;sy2>yf-WP;sy2-=6)for(var q2=0;q2<N;q2++)if(yf-hs[q2]<sy2)g.fillRect(Math.round(xs[q2]),sy2,Math.ceil(xs[q2+1]-xs[q2])+1,2);
    /* the tiles */
    for(var t=0;t<nT;t++){
      var A=at(S*t/nT),B=at(S*(t+1)/nT),sl=Math.min(1,Math.abs(B[1]-A[1])/Math.max(1,Math.abs(B[0]-A[0]))/3);
      for(var j=0;j<rows;j++){
        var ya=yb+(yf-yb)*j/rows,yz=yb+(yf-yb)*(j+1)/rows;
        g.beginPath();g.moveTo(Math.round(A[0]),Math.round(ya-A[1]));g.lineTo(Math.round(B[0]),Math.round(ya-B[1]));g.lineTo(Math.round(B[0]),Math.round(yz-B[1]));g.lineTo(Math.round(A[0]),Math.round(yz-A[1]));g.closePath();
        var hsh=ppHash(t,j);g.fillStyle=(t+j)%2?"#1a1430":"#120e1e";g.fill();
        if(hsh<0.24){g.globalAlpha=(0.12+0.75*glow)*(((bt+t+j)%3===0)?1:0.45);g.fillStyle=PPGLOW[Math.floor(hsh*25)%4];g.fill();g.globalAlpha=1;}
        if(sl>0.05){g.globalAlpha=0.3*sl;g.fillStyle="#000";g.fill();g.globalAlpha=1;}
        g.strokeStyle="#0a0714";g.lineWidth=1;g.stroke();
      }
    }
    /* the decks beyond the lips: flat dance floor, up at the top of the walls */
    [-1,1].forEach(function(sd){var xc=Math.round(o.X(PP.xOf(sd))),x0=sd<0?0:xc,x1=sd<0?xc:W,tw=T;
      for(var j2=0;j2<rows;j2++){var ya2=Math.round(yb+(yf-yb)*j2/rows-WP),yh=Math.round((yf-yb)/rows);
        for(var xx=x0,c2=0;xx<x1;xx+=tw,c2++){g.fillStyle=(c2+j2)%2?"#1a1430":"#120e1e";g.fillRect(Math.round(xx),ya2,Math.ceil(Math.min(tw,x1-xx)),yh);g.strokeStyle="#0a0714";g.strokeRect(Math.round(xx)+0.5,ya2+0.5,Math.ceil(Math.min(tw,x1-xx))-1,yh-1);}}
      g.fillStyle="#2a2240";g.fillRect(x0,yf-WP,x1-x0,WP);g.fillStyle="#352b52";for(var sy3=yf-WP+3;sy3<yf;sy3+=6)g.fillRect(x0,sy3,x1-x0,2);
      /* the coping: a metal rail along the lip */
      g.fillStyle="#d8d8e8";g.fillRect(xc-2,yb-WP,4,yf-yb);g.fillStyle="#8a8aa0";g.fillRect(xc+1,yb-WP,1,yf-yb);});
    g.strokeStyle="#9B7FE0";g.lineWidth=2;g.beginPath();for(var q3=0;q3<=N;q3+=2){if(q3)g.lineTo(Math.round(xs[q3]),Math.round(yf-hs[q3]));else g.moveTo(Math.round(xs[q3]),Math.round(yf-hs[q3]));}g.stroke();
  };
  /* groups of 4 or 5 share a pipe: everyone sorted the same way, dealt round the groups; your lane is your place in your group */
  /* the two boost pads on the flat in the middle of the pipe, one near the back and one near the front. They take turns:
     on even beats the back one is live, on odd beats the front one. Roll over the live one as you cross the middle for a
     burst of speed (and a bigger jump at the lip) */
  PP.PAD_Y=[0.2,0.8];PP.PAD_W=0.07;PP.PAD_H=0.13;
  PP.padY=function(k){return PP.Y0+(PP.Y1-PP.Y0)*PP.PAD_Y[k];};
  PP.livePad=function(beat){return ((Math.floor(beat)%2)+2)%2;};
  PP.pads=function(g,X,Yd,beat,P){
    var live=PP.livePad(beat),pulse=Math.pow(1-(((beat%1)+1)%1),2);P=P||4;
    [0,1].forEach(function(k){var cx=X(0.5),cy=Yd(PP.padY(k)),w=Math.round((X(0.5+PP.PAD_W)-cx)/P)*P,h=Math.round(Math.abs(Yd(PP.padY(k)+PP.PAD_H/2*(PP.Y1-PP.Y0))-cy)/P)*P,on=k===live,x0=Math.round(cx/P)*P-w,y0=Math.round(cy/P)*P-h;
      g.fillStyle=on?"#3a2a08":"#151020";g.fillRect(x0,y0,w*2,h*2);
      g.fillStyle=on?"#F5C518":"#3a3355";g.fillRect(x0,y0,w*2,P);g.fillRect(x0,y0+h*2-P,w*2,P);g.fillRect(x0,y0,P,h*2);g.fillRect(x0+w*2-P,y0,P,h*2);
      if(on){g.globalAlpha=0.25+0.6*pulse;g.fillStyle="#F5C518";g.fillRect(x0-P*2,y0-P*2,w*2+P*4,P);g.fillRect(x0-P*2,y0+h*2+P,w*2+P*4,P);g.fillRect(x0-P*2,y0-P*2,P,h*2+P*4);g.fillRect(x0+w*2+P,y0-P*2,P,h*2+P*4);g.globalAlpha=1;}
      /* chevrons pointing out both ways, toward the walls */
      g.fillStyle=on?(pulse>0.5?"#fff":"#F5C518"):"#4a4266";var ph=on?Math.floor(beat*4)%3:0;
      for(var sd=-1;sd<=1;sd+=2)for(var c=0;c<3;c++){var ax=cx+sd*(P*2+c*P*3+(c===ph?P:0));for(var q=-2;q<=2;q++)g.fillRect(Math.round((ax-sd*Math.abs(q)*P)/P)*P,Math.round((cy+q*P)/P)*P,P,P);}});
  };
  PP.group=function(ids,id){ids=ids.slice().sort();var n=ids.length,G=Math.max(1,Math.ceil(n/5)),i=Math.max(0,ids.indexOf(id)),gi=i%G,mem=ids.filter(function(x,k){return k%G===gi;}),li=mem.indexOf(id),m=Math.max(3,mem.length);
    return{g:gi,G:G,members:mem,y:PP.Y0+((li<0?0:li)+0.5)/m*(PP.Y1-PP.Y0)};};
  /* a skateboard: flips over on a kickflip or heelflip */
  PP.board=function(g,x,y,ang,sc,tk,p,col){
    g.save();g.translate(x,y);g.rotate(ang);
    var L=8.5*sc,Hh=1.6*sc,fl=tk===1||tk===2?Math.cos(p*Math.PI*2):1;
    g.scale(1,fl||0.05);
    g.fillStyle=col||"#E8505B";g.fillRect(-L,-Hh,L*2,Hh*1.6);g.fillStyle="#222";g.fillRect(-L*0.75,Hh*0.6,3*sc,2*sc);g.fillRect(L*0.75-3*sc,Hh*0.6,3*sc,2*sc);
    g.restore();
  };
  /* ---------------- keepy uppy (the keepy round) ----------------
     A balloon (light, drifts down), a ball (heavy, drops fast and bounces) and a feather (floats high and
     takes forever to come down) to keep off the floor. Shared between the pages: every screen runs the same
     simple physics from the same starting point, and each hit carries the object's full new state, so
     everyone agrees where things are. Positions: x, y on the floor (0-1 of the screen), z height in art
     pixels; velocities per second; t = song time (ms) of the state. */
  var KTYPES={
    balloon:{g:22,drag:1.1,kick:62,push:0.22,spawn:62,pts:10,col:"#FF4D6D",r:5},
    ball:{g:150,drag:0.15,kick:120,push:0.32,spawn:70,pts:15,col:"#F5F23D",r:3.5,bounce:0.62},
    feather:{g:9,drag:1.4,kick:32,push:0.12,spawn:88,pts:30,col:"#F4F1FF",r:4,sway:1}
  };
  var KORDER=["balloon","ball","feather","balloon"];
  function kRand(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
  function kSpawn(o,t,B){var T=KTYPES[o.type],n=o.k*7+(o.drops||0)*13+1;
    o.s={x:B.x0+(B.x1-B.x0)*(0.15+0.7*kRand(n)),y:B.y0+(B.y1-B.y0)*(0.2+0.6*kRand(n+3)),z:T.spawn,vx:(kRand(n+5)-0.5)*0.04,vy:0,vz:0,t:t};o.streak=0;o.bounces=0;o.down=0;}
  function keepyMake(t,B){return KORDER.map(function(type,k){var o={k:k,type:type,drops:0};kSpawn(o,t-k*1500,B);return o;});}
  /* move one object on to song time t (fixed 20 ms steps, so every screen gets the same answer) */
  function keepyAdvance(o,t,B){
    var T=KTYPES[o.type],s=o.s,DT=20;
    if(o.down){if(t>=o.down){o.drops++;kSpawn(o,o.down,B);}else return;}
    var guard=0;
    while(s.t+DT<=t&&guard++<3000){
      var dt=DT/1000,dr=Math.exp(-T.drag*dt);
      s.vz-=T.g*dt;s.vz*=T.drag>1?dr:1;if(T.drag>1&&s.vz<-T.g/T.drag)s.vz=-T.g/T.drag;   /* light things reach a slow fall and stay there */
      s.vx*=Math.exp(-0.25*dt);s.vy*=Math.exp(-0.25*dt);
      var sw=T.sway?Math.sin(s.t/600+o.k)*0.035:0;
      s.x+=(s.vx+sw)*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.t+=DT;
      if(s.x<B.x0){s.x=B.x0;s.vx=Math.abs(s.vx);}if(s.x>B.x1){s.x=B.x1;s.vx=-Math.abs(s.vx);}
      if(s.y<B.y0){s.y=B.y0;s.vy=Math.abs(s.vy);}if(s.y>B.y1){s.y=B.y1;s.vy=-Math.abs(s.vy);}
      if(s.z<=0){
        s.z=0;o.streak=0;
        if(T.bounce&&o.bounces<3&&s.vz<-25){s.vz=-s.vz*T.bounce;o.bounces++;}       /* the ball bounces a few times */
        else{o.down=s.t+1200;o.lastDrop=s.t;return;}                                   /* on the floor: back from the top in a moment */
      }
    }
  }
  /* a hit: the object's new state from now (also what goes over the wire) */
  function keepyHit(o,st){o.s={x:st.x,y:st.y,z:st.z,vx:st.vx,vy:st.vy,vz:st.vz,t:st.t};o.down=0;o.bounces=0;o.streak=(o.streak||0)+1;}
  /* draw: P(x,y,z) gives the screen point; s the character scale */
  function keepyDraw(g,objs,P,sc,now){
    objs.forEach(function(o){
      if(o.down)return;var T=KTYPES[o.type],s=o.s,f=P(s.x,s.y,0),p=P(s.x,s.y,s.z),r=T.r*sc;
      /* the shadow on the floor: smaller and fainter the higher it is */
      /* the landing spot: a black circle on the floor right under it (where to stand and jump). It shrinks a little the higher
         it is, and gets a ring in the object's colour when it's low enough to reach with a jump */
      var sh=Math.max(0.7,1-s.z/200),rx=Math.max(r*1.4*sh,sc*3),ry=Math.max(rx*0.42,sc*1.4);
      if(s.z<45){g.fillStyle=T.col;g.globalAlpha=0.55+0.35*Math.sin(now/90);PX.oval(g,f[0],f[1],rx+sc,ry+sc*0.7,0);g.globalAlpha=1;}
      g.fillStyle="rgba(0,0,0,.72)";PX.oval(g,f[0],f[1],rx,ry,0);
      g.save();g.translate(Math.round(p[0]),Math.round(p[1]));
      if(o.type==="balloon"){
        g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=Math.max(1,sc*0.4);g.beginPath();g.moveTo(0,r);g.quadraticCurveTo(r*0.6,r*2,0,r*3.2);g.stroke();
        g.fillStyle=T.col;PX.oval(g,0,0,r,r*1.2,0);g.fillStyle="#c02848";g.fillRect(-sc*0.5,r*1.1,sc,sc*0.8);
        g.fillStyle="rgba(255,255,255,.55)";PX.oval(g,-r*0.35,-r*0.45,r*0.25,r*0.35,-0.5);
      }else if(o.type==="ball"){
        g.rotate(s.x*40);g.fillStyle=T.col;PX.disc(g,0,0,r);
        g.fillStyle="#FF3DA8";g.beginPath();g.moveTo(0,0);g.arc(0,0,r,0,2.1);g.fill();g.fillStyle="#3DF2FF";g.beginPath();g.moveTo(0,0);g.arc(0,0,r,2.1,4.2);g.fill();
        g.fillStyle="#fff";PX.disc(g,0,0,r*0.25);
      }else{
        g.rotate(Math.sin(now/500+o.k)*0.6);g.strokeStyle="#cfc8e8";g.lineWidth=Math.max(1,sc*0.35);g.beginPath();g.moveTo(-r*1.4,r*0.4);g.lineTo(r*1.4,-r*0.4);g.stroke();
        g.fillStyle=T.col;g.beginPath();g.moveTo(-r*1.2,r*0.35);g.quadraticCurveTo(0,-r*1.1,r*1.3,-r*0.4);g.quadraticCurveTo(0,r*0.2,-r*1.2,r*0.35);g.fill();
      }
      g.restore();
      if(o.streak>=2){g.font="800 "+Math.round(10+Math.min(8,o.streak))+"px 'Silkscreen',ui-monospace,monospace";g.textAlign="center";g.lineWidth=3;g.strokeStyle="rgba(0,0,0,.7)";g.strokeText("×"+o.streak,p[0],p[1]-r*1.6);g.fillStyle=T.col;g.fillText("×"+o.streak,p[0],p[1]-r*1.6);}
    });
  }
  /* ---------------- walking ----------------
     A walk that stays on the ground: the stride advances with the distance actually covered (so the feet keep
     pace with the body instead of paddling in the air), one foot stays planted while the other lifts and swings
     through, the body rises a pixel as the legs pass and settles on each footfall, and when you stop the feet
     come down together instead of freezing mid-stride.
     w = a state object kept on each person; x, y = where they're drawn this frame (screen px); s = their scale. */
  /* which of 8 ways a direction faces (screen x right, y down): a little stickiness so a heading between two doesn't flicker */
  var F8=[1,4,0,7,3,6,2,5],F8A={1:0,4:1,0:2,7:3,3:4,6:5,2:6,5:7};
  function face8(dx,dy,cur){var a=Math.atan2(dy,dx)/(Math.PI/4),sec=((Math.round(a)%8)+8)%8,ca=F8A[cur];
    if(ca!==undefined){var d=((a-ca)%8+8)%8;d=Math.min(d,8-d);if(d<0.62)return cur;}return F8[sec];}
  function walkStep(w,x,y,now,s){
    if(w.t===undefined){w.t=now;w.px=x;w.py=y;w.ph=0;w.k=0;w.dx=1;w.dy=0;w.sp=0;}
    var dt=Math.max(1,Math.min(100,now-w.t)),mx=x-w.px,my=y-w.py,md=Math.hypot(mx,my);w.t=now;w.px=x;w.py=y;
    if(md>40*s){md=0;}                                   /* a jump across the room (joining, a snap): not a walk */
    var moving=md>0.25*Math.max(1,s*0.5);
    if(moving){
      /* a step every ~18 art pixels of ground, but never slower than a stroll or faster than a run */
      var stride=18*s,cad=md/stride;cad=Math.max(cad,dt/280);w.ph+=Math.min(cad,dt/115);
      var nd=Math.hypot(mx,my)||1;w.dx+=(mx/nd-w.dx)*0.35;w.dy+=(my/nd-w.dy)*0.35;
      /* which way they face (0 front, 1 right, 2 back, 3 left): the way they're walking; kept when they stop.
         A little bias toward the current way so a diagonal doesn't flicker between two. */
      if(Math.abs(w.dx)+Math.abs(w.dy)>0.3)w.face=face8(w.dx,w.dy,w.face|0);
      w.k=Math.min(1,w.k+dt/70);w.still=0;
    }else{
      /* stopping: finish the footfall (to the nearest step), then ease back to standing */
      w.still=(w.still||0)+dt;
      if(w.still>60){var tgt=Math.round(w.ph);w.ph+=(tgt-w.ph)*Math.min(1,dt/80);w.k=Math.max(0,w.k-dt/160);}
    }
    w.sp+=((moving?md/dt:0)-w.sp)*0.2;
    return w.k>0.01?w:null;
  }
  /* the pose for a walk state (from walkStep): limb angles, leg lengths, and the body bob in art pixels */
  function walkPose(w){
    var k=w.k,ph=w.ph,step=Math.floor(ph),u=ph-step,leftPlanted=(((step%2)+2)%2)===0;
    var hx=Math.max(-1,Math.min(1,w.dx||0)),side=Math.abs(hx);
    var run=Math.min(1,(w.sp||0)/0.5);                 /* px per ms: faster walking lifts the knees more */
    /* the planted foot stays put as the body passes over it (it sweeps from ahead to behind); the lifted foot
       swings the other way. Walking toward or away from you the feet mostly lift rather than swing */
    /* seen from behind (back, back-right, back-left) the limbs are drawn mirrored, so the swing flips too, or they'd walk backwards */
    var A=0.08+0.30*side,bkF=w.face===2||w.face===5||w.face===6,dir=(hx>=0?1:-1)*(bkF?-1:1);
    var aPlant=-dir*A*(1-2*u),aSwing=-aPlant;
    var lift=(1.4+1.6*(1-side)+run*0.8)*Math.sin(Math.PI*u);
    var legL=leftPlanted?aPlant:aSwing,legR=leftPlanted?aSwing:aPlant;
    var lenL=leftPlanted?7:7-lift,lenR=leftPlanted?7-lift:7;
    /* the planted leg is angled, so the body drops a touch to keep that foot on the floor; up as the legs pass */
    var bob=7*(1-Math.cos(aPlant))-Math.sin(Math.PI*u)*(1+run*0.6);
    /* the arms swing against the legs: seen side-on (walking left or right) they swing a little across; walking
       toward or away from you the arm coming forward looks shorter instead */
    var sw=(leftPlanted?1:-1)*Math.sin(Math.PI*u),ang=-dir*sw*(0.12+0.18*run)*side,fore=Math.abs(sw)*(1.5+run)*(1-side);
    var armLenL=9-(sw<0?fore:0),armLenR=9-(sw>0?fore:0);
    return{legL:legL*k,legR:legR*k,legLenL:7-(7-lenL)*k,legLenR:7-(7-lenR)*k,armL:0.15+ang*k,armR:-0.15+ang*k,lenL:9-(9-armLenL)*k,lenR:9-(9-armLenR)*k,bob:bob*k};
  }
  /* a soft shadow on the floor under someone's feet; it stays on the floor while they bob or jump */
  function footShadow(g,x,y,s,lift){
    var a=Math.max(0.12,0.32-Math.abs(lift||0)/(30*s));g.fillStyle="rgba(0,0,0,"+a.toFixed(3)+")";
    var rw=Math.max(3,(6.5-Math.min(3,Math.abs(lift||0)/(4*s)))*s),rh=Math.max(1,1.6*s);
    PX.oval(g,Math.round(x),Math.round(y+11*s),rw,rh,0);
  }
  /* where the shoulders and hips are on screen (for grabbing limbs), and limb lengths in art pixels */
  function joints(x,y,p,bob){return [[x-6.5*p,y-4.5*p+bob],[x+6.5*p,y-4.5*p+bob],[x-2.5*p,y+4*p+bob],[x+2.5*p,y+4*p+bob]];}
  var LIMB=[9,9,7,7];

  /* ---------------- lettering ---------------- */
  function pixText(g,str,x,y,p,col,align,shadow){
    str=String(str).toUpperCase();
    var w=str.length*6*p-p;x=Math.round(align==="center"?x-w/2:align==="right"?x-w:x);y=Math.round(y);
    for(var pass=shadow?0:1;pass<2;pass++){
      g.fillStyle=pass?col:(typeof shadow==="string"?shadow:"rgba(0,0,0,"+shadow+")");var o=pass?0:p;
      for(var c=0;c<str.length;c++){var gl=PIXFONT[str[c]];if(!gl)continue;
        for(var r=0;r<7;r++){var row=gl[r];if(!row)continue;for(var b=0;b<5;b++)if(row&(16>>b))g.fillRect(x+c*6*p+b*p+o,y+r*p+o,p,p);}}
    }
    return w;
  }
  /* a name under someone, in the pixel lettering with a dark outline. A bot's name ("🤖 Fable") gets a little pixel robot instead of the emoji */
  function botIcon(g,x,y,p){g.fillStyle="#0a0714";g.fillRect(x-p,y,p*9,p*8);
    g.fillStyle="#B9C2D8";g.fillRect(x+3*p,y,p,p*2);g.fillRect(x,y+2*p,p*7,p*5);g.fillStyle="#3DF2FF";g.fillRect(x+p,y+3*p,p*2,p*2);g.fillRect(x+4*p,y+3*p,p*2,p*2);
    g.fillStyle="#5a6480";g.fillRect(x+2*p,y+6*p,p*3,p);}
  function nameTag(g,name,x,y,p,col,align){name=String(name||"");var bot=/^\uD83E\uDD16\s*/.test(name);if(bot)name=name.replace(/^\uD83E\uDD16\s*/,"");
    name=name.replace(/[^\x20-\x7E\u00B7\u2014\u2013\u2019]/g,"").trim();var t=name.toUpperCase(),w=t.length*6*p-p+(bot?10*p:0);
    var x0=Math.round(align==="left"?x:align==="right"?x-w:x-w/2),y0=Math.round(y);
    if(bot)botIcon(g,x0,y0,p);var tx=x0+(bot?10*p:0);
    [[-p,0],[p,0],[0,-p],[0,p]].forEach(function(o){pixText(g,t,tx+o[0],y0+o[1],p,"#0a0714","left");});pixText(g,t,tx,y0,p,col||"#fff","left");return w;}

  /* ---------------- the stage and the dance floor ----------------
     Drawn at low resolution (one art pixel = P screen pixels) and scaled up. The parts that never
     move are drawn once per screen size; lights, the floor tiles and the speakers move with the music.
     lay: {W, H, stageBottom, floorBottom} (the last two as fractions of H). */
  var bg=null,bgg=null,bgKey="",fx=null,fxg=null;
  function sceneP(W,H){return Math.max(2,Math.round(Math.min(W/240,H/170)));}
  function buildStatic(W,H,lay){
    var P=sceneP(W,H),w=Math.ceil(W/P),h=Math.ceil(H/P),sb=Math.round(lay.stageBottom*H/P),fb=Math.round(lay.floorBottom*H/P);
    if(!bg){bg=canv(w,h);bgg=bg.getContext("2d");}
    bg.width=w;bg.height=h;var g=bgg,i,j;
    function r(x,y,ww,hh,c){g.fillStyle=c;g.fillRect(x,y,ww,hh);}
    /* back wall: dark purple bricks */
    r(0,0,w,sb,"#241a3a");
    var wallTop=6,wallBot=sb-5;
    for(j=wallTop;j<wallBot;j+=4){var off=((j/4)|0)%2?4:0;
      for(i=-off;i<w;i+=8){r(i,j,7,3,(i*7+j*13)%5===0?"#2e2348":"#2a1f42");}
      r(0,j+3,w,1,"#1b132c");}
    /* checker band along the top of the wall, like a curtain pelmet */
    for(i=0;i<w;i+=2)r(i,wallTop-2+((i/2)%2),2,1,"#3a2d58");
    r(0,0,w,wallTop-2,"#140e22");
    /* the truss across the top */
    var ty=2;r(0,ty,w,1,"#6a5c8a");r(0,ty+3,w,1,"#6a5c8a");
    for(i=0;i<w;i+=4){r(i,ty+1,1,2,"#4d4170");r(i+2,ty+1,1,1,"#4d4170");}
    /* side pillars of the truss */
    for(var sx2 of [Math.round(w*0.12),Math.round(w*0.88)-2]){r(sx2,ty,2,sb-ty-4,"#4d4170");for(j=ty;j<sb-4;j+=3)r(sx2,j,2,1,"#6a5c8a");}
    /* speaker stacks at both sides */
    function speaker(x,y,big){var sw=big?16:12,sh=big?14:10;r(x,y,sw,sh,"#1d1730");r(x,y,sw,1,"#3a3058");r(x+sw-1,y,1,sh,"#120d1e");
      var cx=x+sw/2-0.5,cy=y+sh/2-0.5,rr=big?5:3.5;for(var yy=-6;yy<=6;yy++)for(var xx=-6;xx<=6;xx++){var d=Math.hypot(xx,yy);if(d<=rr)r(Math.round(cx+xx),Math.round(cy+yy),1,1,d>rr-1.2?"#4a3f6a":d<1.5?"#5a5078":"#2a2240");}}
    var stackH=Math.min(sb-14,34),lx=2,rx=w-18;
    speaker(lx,sb-4-14,true);speaker(lx+2,sb-4-26,false);
    speaker(rx,sb-4-14,true);speaker(rx+2,sb-4-26,false);
    /* amps on the floor of the stage, with a grille */
    function amp(x,y){r(x,y,14,9,"#2d2546");r(x,y,14,1,"#4a3f6a");for(var yy=y+3;yy<y+8;yy++)for(var xx=x+1;xx<x+13;xx++)if((xx+yy)%2)r(xx,yy,1,1,"#4a3f6a");r(x+2,y+1,1,1,"#F5D03C");r(x+4,y+1,1,1,"#F5D03C");r(x+6,y+1,1,1,"#F5D03C");}
    amp(20,sb-13);amp(w-34,sb-13);
    /* the stage deck and its front edge */
    r(0,sb-4,w,4,"#3a2d58");r(0,sb-4,w,1,"#6a5c8a");for(i=0;i<w;i+=6)r(i,sb-2,1,2,"#2a1f42");
    r(0,sb,w,1,"#9B7FE0");r(0,sb+1,w,1,"#4d3d78");
    /* dance floor: dark tiles; their glow is added each frame */
    var T=10;r(0,sb+2,w,fb-sb-2,"#120e1e");
    for(j=sb+2;j<fb;j+=T)for(i=0;i<w;i+=T){r(i,j,T-1,T-1,((i/T+j/T)|0)%2?"#1a1430":"#161128");r(i,j,T-1,1,"#211a3a");}
    /* crowd barrier in front of the stage */
    var by=sb+3;r(0,by,w,1,"#5a5078");for(i=2;i<w;i+=8)r(i,by,1,4,"#5a5078");r(0,by+4,w,1,"#3a3058");
    /* the floor's front edge, then the dark below it */
    r(0,fb,w,1,"#3a3058");r(0,fb+1,w,h-fb-1,"#07060c");
    bgKey=W+"x"+H+"|"+lay.stageBottom+"|"+lay.floorBottom;
    return {P:P,w:w,h:h,sb:sb,fb:fb,T:T};
  }
  var geo=null;
  var TILECOL=["#E8505B","#F0A040","#F5D03C","#4CC38A","#4A9BE8","#9B7FE0","#D354A0"];
  /* st: {now, phase (0 at each beat), level (0-1 loudness), playing, hue (0-360 from the last note), sign} */
  function scene(g,W,H,lay,st){
    var key=W+"x"+H+"|"+lay.stageBottom+"|"+lay.floorBottom;
    if(key!==bgKey||!geo)geo=buildStatic(W,H,lay);
    var P=geo.P,w=geo.w,h=geo.h,sb=geo.sb,fb=geo.fb,T=geo.T,i,j;
    if(!fx){fx=canv(w,h);fxg=fx.getContext("2d");}
    if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h;}
    var f=fxg;f.clearRect(0,0,w,h);f.drawImage(bg,0,0);
    function r(x,y,ww,hh,c){f.fillStyle=c;f.fillRect(x,y,ww,hh);}
    var now=st.now||Date.now(),ph=st.phase||0,beat=Math.pow(1-ph,2),lv=st.level===undefined?0.4:st.level,on=st.playing?1:0.5;
    /* the sign on the back wall */
    if(st.sign!==false){
    var sign=st.sign||"UNHOLY KEYS",sp=1,sw=sign.length*6-1,sxx=Math.round(w/2-sw/2),syy=8;
    var glow=(0.55+0.35*beat*on)*G("l.sign",1);
    f.globalAlpha=glow*0.35;r(sxx-2,syy-2,sw+4,11,"#D354A0");f.globalAlpha=1;
    var half=sign.indexOf(" ");
    pixText(f,sign.slice(0,half<0?sign.length:half),sxx,syy,sp,"#F5D03C","left","#3a1a10");
    if(half>0)pixText(f,sign.slice(half+1),sxx+(half+1)*6,syy,sp,"#E8505B","left","#3a1018");
    }
    /* lights hanging from the truss, swinging their beams. Modes (the performer picks): auto, party (fast,
       colour-cycling), warm, cool, spot (one white beam on the performer), strobe (beams off; flashes in front),
       off. Fog makes the beams show up more. */
    var mode=st.lights||"auto",haze=1+(st.fog||0)*G("l.haze",1.6),lights=[0.2,0.36,0.64,0.8],cols=[G("l.c1","#F5D03C"),G("l.c2","#E8505B"),G("l.c3","#D354A0"),G("l.c4","#4A9BE8")];
    if(mode==="warm")cols=["#F0A040","#E8505B","#F5D03C","#E86A30"];
    if(mode==="cool")cols=["#4A9BE8","#4CC38A","#9B7FE0","#7FD8F0"];
    var edmB=Math.floor(now/(60000/128))%2;if(mode==="edm")cols=edmB?["#3DF2FF","#FF3DA8","#3DF2FF","#FF3DA8"]:["#FF3DA8","#3DF2FF","#FF3DA8","#3DF2FF"];   /* EDM: cyan and magenta, swapping on the beat */
    var spd=mode==="party"||mode==="edm"?0.0021:mode==="warm"||mode==="cool"?0.00045:0.0007;spd*=G("l.speed",1);var LB=G("l.bright",1),LW=G("l.width",14);
    if(mode==="spot"){
      var tx2=Math.round((st.spotX||W/2)/P),len2=sb-2;
      f.globalAlpha=Math.min(0.5,(0.16+0.05*beat)*haze);f.fillStyle="#FFF6D8";
      f.beginPath();f.moveTo(tx2-2,6);f.lineTo(tx2+2,6);f.lineTo(tx2+12,len2);f.lineTo(tx2-12,len2);f.closePath();f.fill();f.globalAlpha=1;
    }else if(mode!=="off"&&mode!=="strobe")for(i=0;i<lights.length;i++){
      var lx=Math.round(w*lights[i]),sw2=Math.sin(now*spd+i*1.7)*(mode==="party"?0.7:0.45),len=fb-6,al=Math.min(0.45*Math.max(1,LB),(0.05+0.06*beat*on+0.04*lv+(mode==="party"?0.04:0))*haze*LB);
      if(mode==="edm")al=Math.min(0.6,al*1.6+0.05);
      f.globalAlpha=al;f.fillStyle=mode==="party"?TILECOL[(i+Math.floor(now/400))%TILECOL.length]:cols[i];
      f.beginPath();f.moveTo(lx-1,6);f.lineTo(lx+2,6);f.lineTo(lx+Math.sin(sw2)*len+LW,6+len);f.lineTo(lx+Math.sin(sw2)*len-LW,6+len);f.closePath();f.fill();
      f.globalAlpha=1;r(lx-1,5,3,2,"#1d1730");r(lx,7,1,1,f.fillStyle);
    }
    /* lights following the performer's playing (st.follow = {h: 0 low .. 1 high in their range, hue, a: how
       recently a note sounded}): a wash climbs the back wall to the height of the note, the beams take its colour,
       and a band of floor tiles lights up nearer the stage the higher the note */
    var fo=st.follow;
    if(fo&&fo.a>0.02){
      var wallTop=6,wallBot=sb-5,hh2=Math.max(2,Math.round((wallBot-wallTop)*(0.12+0.88*fo.h))),fc="hsl("+Math.round(fo.hue)+",85%,60%)";
      f.globalAlpha=Math.min(1,G("l.followWash",0.32)*fo.a);f.fillStyle=fc;f.fillRect(0,wallBot-hh2,w,hh2);
      f.globalAlpha=0.85*fo.a;f.fillRect(0,wallBot-hh2,w,1);
      for(i=0;i<lights.length;i++){var bx3=Math.round(w*lights[i]),tip=6+Math.round((fb-12)*(1-fo.h*0.75));
        f.globalAlpha=Math.min(0.5,0.22*fo.a*haze);f.fillStyle="hsl("+Math.round(fo.hue+i*25)+",85%,62%)";
        f.beginPath();f.moveTo(bx3-1,6);f.lineTo(bx3+2,6);f.lineTo(bx3+10+(i-1.5)*6,tip);f.lineTo(bx3-10+(i-1.5)*6,tip);f.closePath();f.fill();}
      f.globalAlpha=1;
    }
    /* the speakers thump on the beat */
    var k=beat*on*(0.5+lv);
    if(k>0.15){f.globalAlpha=Math.min(0.6,k*0.5);r(7,sb-4-10,6,6,"#9B7FE0");r(w-13,sb-4-10,6,6,"#9B7FE0");f.globalAlpha=1;}
    /* amp lights blink along */
    if(Math.floor(now/250)%2){r(28,sb-12,1,1,"#4CC38A");r(w-26,sb-12,1,1,"#4CC38A");}
    /* dance floor tiles light up in waves on the beat */
    var t=now*0.001,cols2=TILECOL.length;
    for(j=sb+2;j<fb;j+=T)for(i=0;i<w;i+=T){
      var gx=i/T|0,gy=(j-sb)/T|0,wave=Math.sin(gx*0.9+gy*0.6-t*2.2)*0.5+0.5,n=((gx*7+gy*13)%11)/11;
      var a=(0.03+0.13*beat*on*(n>0.6?1:0.25))*(0.4+0.6*wave)*(0.6+0.6*lv)*G("l.tiles",1),tc2=TILECOL[(gx+gy+Math.floor(t*0.5))%cols2];
      if(fo&&fo.a>0.02){var rows=Math.max(1,Math.ceil((fb-sb)/T)),band=Math.round((1-fo.h)*(rows-1));if(Math.abs(gy-band)<=0){a=Math.max(a,0.3*fo.a);tc2="hsl("+Math.round(fo.hue)+",85%,60%)";}}
      if(a<0.035)continue;
      f.globalAlpha=Math.min(fo&&fo.a>0.02?0.32:0.2,a);r(i,j+1,T-1,T-2,tc2);
    }
    f.globalAlpha=1;
    /* the dance floors and the gold stage (Stage shop, Dec 18): st.floor = neon | wood | glass | mirror | lava (club = the usual
       tiles), st.stage = "gold". Drawn over the tiles each frame; the crowd barrier goes back on top */
    var FL=st.floor;
    if(FL&&FL!=="club"){var by2=sb+3,gx2,gy2;
      if(FL==="wood"){for(j=sb+2;j<fb;j+=5){var rw=((j-sb)/5)|0;r(0,j,w,5,["#6b4226","#74482a","#5e3a21"][rw%3]);r(0,j+4,w,1,"#3a2414");for(i=(rw%2)*13;i<w;i+=26)r(i,j,1,4,"#3a2414");for(i=(rw*7)%9;i<w;i+=9)r(i,j+2,2,1,"#82522f");}
        f.globalAlpha=0.12+0.1*beat*on;r(0,sb+2,w,fb-sb-2,"#F0A040");f.globalAlpha=1;}
      else for(j=sb+2;j<fb;j+=T)for(i=0;i<w;i+=T){gx2=i/T|0;gy2=(j-sb)/T|0;var hh3=Math.min(T-1,fb-j-1);if(hh3<1)continue;
        if(FL==="neon"){r(i,j,T-1,hh3,"#07060f");var nc=(gx2+gy2)%2?"#3DF2FF":"#FF3DA8";f.globalAlpha=0.45+0.55*beat*on*(((gx2*3+gy2*5+Math.floor(t*2))%4)===0?1:0.4);r(i,j,T-1,1,nc);r(i,j+hh3-1,T-1,1,nc);r(i,j,1,hh3,nc);r(i+T-2,j,1,hh3,nc);f.globalAlpha=1;}
        else if(FL==="glass"){var gq=(Math.sin(gx2*1.3+t*3)+Math.cos(gy2*1.7-t*2.4))*0.25+0.5,gc=TILECOL[(gx2*2+gy2*3+Math.floor(t*2))%cols2];r(i,j,T-1,hh3,"#1a1830");f.globalAlpha=Math.min(0.9,0.25+0.45*gq+0.3*beat*on);r(i+1,j+1,T-3,hh3-2,gc);f.globalAlpha=0.7;r(i+1,j+1,3,1,"#fff");r(i+1,j+1,1,2,"#fff");f.globalAlpha=1;}
        else if(FL==="mirror"){r(i,j,T-1,hh3,(gx2+gy2)%2?"#8c92aa":"#7d839c");r(i,j,T-1,1,"#c8cde4");var sh=((i+j-t*60)%90+90)%90;if(sh<12){f.globalAlpha=0.55*(1-sh/12);r(i,j,T-1,hh3,"#ffffff");f.globalAlpha=1;}
          f.globalAlpha=0.18+0.15*beat*on;r(i+2,j+2,T-5,hh3-4,TILECOL[(gx2+Math.floor(t))%cols2]);f.globalAlpha=1;}
        else if(FL==="lava"){r(i,j,T-1,hh3,(gx2+gy2)%2?"#2a1410":"#22100c");var hot=0.45+0.35*Math.sin(t*2+gx2*0.8+gy2*1.1)+0.2*beat*on;f.globalAlpha=Math.min(1,hot);r(i+T-1,j,1,hh3+1,"#FF6A1A");r(i,j+hh3,T,1,"#FF6A1A");
          if(((gx2*7+gy2*11+Math.floor(t*1.5))%9)===0){f.globalAlpha=0.6+0.4*Math.sin(t*6);r(i+3,j+3,3,2,"#FFD040");}f.globalAlpha=1;}}
      r(0,by2,w,1,"#5a5078");for(i=2;i<w;i+=8)r(i,by2,1,4,"#5a5078");r(0,by2+4,w,1,"#3a3058");}
    if(st.stage==="gold"){r(0,sb-4,w,4,"#9a7418");r(0,sb-4,w,1,"#FFE070");for(i=0;i<w;i+=6)r(i,sb-2,1,2,"#6a4e10");r(0,sb,w,1,"#F5C518");r(0,sb+1,w,1,"#8a6410");
      r(20,sb-13,14,1,"#F5C518");r(w-34,sb-13,14,1,"#F5C518");var gl2=Math.floor(t*40)%(w+40)-20;f.globalAlpha=0.8;r(gl2,sb-4,3,1,"#fff");r(gl2+1,sb-3,1,2,"#FFF6B0");f.globalAlpha=1;}
    /* a note's colour washes the back wall for a moment */
    if(st.hueA>0){f.globalAlpha=st.hueA;f.fillStyle="hsl("+(st.hue||0)+",70%,55%)";f.fillRect(0,6,w,sb-10);f.globalAlpha=1;}
    var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    g.drawImage(fx,0,0,w*P,h*P);
    g.imageSmoothingEnabled=was;
    return geo;
  }
  /* the performer's key panel, mounted on the back wall: SPACE D E 3 on top, the arrow cross below, lit live as
     they press. st = {mods:{space,d,e,three}, dir:"up"|"down"|"left"|"right"|null, col: the arrow's colour,
     modCols:{space,d,e,three}, age: ms since the arrow went down}. 27 x 25 art pixels at p screen pixels each. */
  var KP_W=27,KP_H=25;
  function keyPad(g,x,y,p,st){
    st=st||{};var mods=st.mods||{},mc=st.modCols||{};
    var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    function r(ax,ay,ww,hh,c){g.fillStyle=c;g.fillRect(Math.round(x+ax*p),Math.round(y+ay*p),Math.round(ww*p),Math.round(hh*p));}
    /* the panel and its two wall bolts */
    r(0,0,KP_W,KP_H,"#0d0918");r(0,0,KP_W,1,"#4d4170");r(0,KP_H-1,KP_W,1,"#120d1e");r(0,0,1,KP_H,"#3a3058");r(KP_W-1,0,1,KP_H,"#120d1e");
    r(1,1,1,1,"#6a5c8a");r(KP_W-2,1,1,1,"#6a5c8a");
    function key(kx,ky,kw,kh,on,c){
      r(kx,ky,kw,kh,on?c:"#1f1933");r(kx,ky,kw,1,on?"rgba(255,255,255,.45)":"#2e2648");r(kx,ky+kh-1,kw,1,on?"rgba(0,0,0,.3)":"#151024");
      if(on){g.globalAlpha=0.25;r(kx-1,ky-1,kw+2,kh+2,c);g.globalAlpha=1;r(kx,ky,kw,kh,c);r(kx,ky,kw,1,"rgba(255,255,255,.45)");}
    }
    function label(t,cx,cy,on){if(p<3)return;g.fillStyle=on?"#fff":"rgba(255,255,255,.4)";g.font="700 "+Math.max(7,Math.round(p*2.6))+"px 'Silkscreen',ui-monospace,monospace";
      g.textAlign="center";g.textBaseline="middle";g.fillText(t,Math.round(x+cx*p),Math.round(y+cy*p)+1);}
    var row=[["SPACE",2,9,"space"],["D",12,4,"d"],["E",17,4,"e"],["3",22,3,"three"]];
    row.forEach(function(k){var on=!!mods[k[3]];key(k[1],2,k[2],5,on,mc[k[3]]||"#7F77DD");label(k[0],k[1]+k[2]/2,4.5,on);});
    /* the arrows: a 7x7 key each, with a pixel triangle */
    var ar={up:[10,9],left:[2,17],down:[10,17],right:[18,17]},col=st.col||"#7F77DD";
    for(var d in ar){var on=st.dir===d,ax=ar[d][0],ay=ar[d][1];
      if(on&&st.age!==undefined&&st.age<450){g.globalAlpha=0.6*(1-st.age/450);var gr=1+st.age/90;r(ax-gr,ay-gr,7+gr*2,7+gr*2,col);g.globalAlpha=1;}
      key(ax,ay,7,7,on,col);
      var tc=on?"#fff":"#4a4068",cx=ax+3,cy=ay+3;
      for(var i=0;i<3;i++){
        if(d==="up")r(cx-i,cy-1+i,1+2*i,1,tc);
        else if(d==="down")r(cx-i,cy+1-i,1+2*i,1,tc);
        else if(d==="left")r(cx-1+i,cy-i,1,1+2*i,tc);
        else r(cx+1-i,cy-i,1,1+2*i,tc);}
    }
    g.imageSmoothingEnabled=was;
  }
  /* where the key panel hangs: top-left of the back wall, inside the left truss pillar, clear of a Jumbotron
     (jt = its screen rect, or null) and of anything in the corner down to avoidY. Returns {x,y,p} or null. */
  function keyPadSpot(W,H,lay,jt,avoidY){
    var P=sceneP(W,H),wallTop=6*P,wallBot=Math.round(lay.stageBottom*H)-5*P;
    if(jt){   /* with the Jumbotron down: tucked in just left of it, level with its bottom edge, clear of the sign above */
      var pj=Math.min(P,Math.max(2,Math.floor(jt.h*0.55/KP_H))),xj=Math.round(jt.x-3*P-KP_W*pj),yj=Math.round(jt.y+jt.h-KP_H*pj);
      if(xj>8&&yj>=Math.max(wallTop,avoidY||0))return{x:xj,y:yj,p:pj};
    }
    var x0=Math.round(W*0.12)+3*P,xmax=jt?jt.x-2*P:W*0.4,y0=Math.max(wallTop+2*P,avoidY||0);
    if(xmax-x0<KP_W*2){x0=8;y0=Math.max(y0,avoidY||0);}
    var p=Math.min(P,Math.floor((xmax-x0)/KP_W),Math.floor((wallBot-y0)/KP_H));
    if(p<2)return null;
    return{x:Math.round(x0),y:Math.round(y0),p:p};
  }
  /* the performer's keyboard: a stand and a 7-white-key board; lit = which key index (0-6) is sounding, or -1 */
  function keyboard(g,x,y,p,lit,litCol){
    var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    function r(ax,ay,ww,hh,c){g.fillStyle=c;g.fillRect(Math.round(x+ax*p),Math.round(y+ay*p),Math.ceil(ww*p),Math.ceil(hh*p));}
    /* stand legs (an X) */
    for(var i=0;i<8;i++){r(-9+i*2,2+i,2,1,"#4d4170");r(7-i*2,2+i,2,1,"#4d4170");}
    /* body */
    r(-16,-6,32,8,"#120D1E");r(-15,-5,30,6,"#2d2546");r(-15,-5,30,1,"#4a3f6a");
    /* little lights and a screen */
    r(-13,-4,1,1,"#E8505B");r(-11,-4,1,1,"#F5D03C");r(-9,-4,1,1,"#4CC38A");r(-7,-4,1,1,"#4A9BE8");
    r(4,-4,9,1,"#0d2a1a");for(var d=0;d<4;d++)r(5+d*2,-4,1,1,"#4CC38A");
    /* keys */
    for(var k=0;k<7;k++){r(-14+k*4,-2,3,4,k===lit?(litCol||"#F5D03C"):"#EDEDF5");}
    for(var b=0;b<6;b++){if(b===2)continue;r(-11+b*4,-2,2,2,"#15121F");}
    g.imageSmoothingEnabled=was;
  }
  function micStand(g,x,y,p){
    var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
    function r(ax,ay,ww,hh,c){g.fillStyle=c;g.fillRect(Math.round(x+ax*p),Math.round(y+ay*p),Math.ceil(ww*p),Math.ceil(hh*p));}
    r(-4,0,9,1,"#4d4170");r(-3,-1,7,1,"#4d4170");r(0,-22,1,22,"#6a5c8a");r(-1,-25,3,3,"#2A2238");r(0,-24,1,1,"#9B7FE0");
    g.imageSmoothingEnabled=was;
  }

  /* ---------------- the character maker ----------------
     maker(el, look, onChange): fills el with a live preview and a control for every option.
     Returns {get(), set(look)}. Used on the venue's login screen and the performer's setup. */
  var makerCss=false;
  function maker(el,look,onChange,opts){
    opts=opts||{};
    if(!makerCss){makerCss=true;var st=document.createElement("style");st.textContent=
      ".ukm{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.ukm-brow{display:flex;gap:8px;flex-wrap:wrap}.ukm-undo:disabled{opacity:.4}"+
      ".ukm-pw{position:sticky;top:0;z-index:5;align-self:flex-start;flex:0 0 auto;line-height:0}"+   /* the preview stays in view while you scroll the options */
      ".ukm-turn{position:absolute;bottom:8px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(42,36,64,.9);color:#fff;font:700 19px 'Silkscreen',ui-monospace,monospace;cursor:pointer;line-height:1;padding:0}.ukm-turn.l{left:8px}.ukm-turn.r{right:8px}"+
      ".ukm-prev{flex:0 0 auto;width:176px;height:220px;border-radius:10px;background:linear-gradient(#2a1f42,#161128);border:1px solid rgba(255,255,255,.12);image-rendering:pixelated;cursor:pointer}"+
      ".ukm-rows{flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:7px}"+
      ".ukm-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}"+
      ".ukm-lbl{font-size:11px;color:#a59cc4;text-transform:uppercase;letter-spacing:.5px;width:100%;margin-bottom:-2px}"+
      ".ukm-step{display:flex;align-items:center;gap:4px}"+
      ".ukm-step button{width:26px;height:26px;border-radius:6px;border:1px solid rgba(255,255,255,.15);background:#2a2440;color:#fff;cursor:pointer;font:700 13px 'Silkscreen',ui-monospace,monospace;padding:0}"+
      ".ukm-step span{width:132px;flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font:600 13px 'Silkscreen',ui-monospace,monospace;color:#fff}"+
      ".ukm-sw{width:20px;height:20px;border-radius:5px;border:2px solid transparent;cursor:pointer;padding:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}"+
      ".ukm-sw.sel{border-color:#fff;transform:scale(1.12)}"+
      "@media (max-width:520px){.ukm{gap:12px;flex-direction:column;align-items:center}.ukm-pw{align-self:center;padding:6px 0;background:var(--bg2,#1b1630);box-shadow:0 0 0 50vw var(--bg2,#1b1630);clip-path:inset(0 -50vw)}.ukm-prev{width:min(170px,44vw);height:min(212px,55vw)}.ukm-rows{flex-basis:auto;width:100%}.ukm-step span{width:118px;font-size:12px}.ukm-sw{width:18px;height:18px}}"+
      ".ukm-col{width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.85);cursor:pointer;padding:0;margin-left:4px;box-shadow:0 0 0 2px rgba(0,0,0,.35),inset 0 0 0 1px rgba(0,0,0,.3)}"+
      ".ukm-pop{position:fixed;inset:0;z-index:200000;background:rgba(6,3,14,.7);display:flex;align-items:center;justify-content:center;padding:14px}"+
      ".ukm-pbox{background:#1b1630;border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:14px;width:min(360px,100%);color:#fff;font:600 13px 'Silkscreen',ui-monospace,monospace;box-shadow:0 18px 50px rgba(0,0,0,.6)}"+
      ".ukm-pbox h4{margin:0 0 10px;font:800 15px 'Silkscreen',ui-monospace,monospace}"+
      ".ukm-zoom{width:100%;height:170px;border-radius:10px;background:linear-gradient(#2a1f42,#161128);image-rendering:pixelated;display:block;margin-bottom:10px}"+
      ".ukm-grid{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.ukm-grid .ukm-sw{width:30px;height:30px;border-radius:7px}"+
      ".ukm-any{display:flex;align-items:center;gap:8px;margin-bottom:12px}.ukm-any input[type=color]{width:46px;height:34px;border:0;padding:0;background:none;cursor:pointer}"+
      ".ukm-any input[type=text]{flex:1;min-width:0;background:#120e22;border:1px solid rgba(255,255,255,.15);border-radius:7px;color:#fff;font:600 13px ui-monospace,monospace;padding:7px 9px}"+
      ".ukm-hue{width:100%;height:120px;border-radius:9px;cursor:crosshair;display:block;margin-bottom:8px;touch-action:none}"+
      ".ukm-done{width:100%;padding:9px;border-radius:9px;border:0;background:linear-gradient(135deg,#D354A0,#7F77DD);color:#fff;font:800 14px 'Silkscreen',ui-monospace,monospace;cursor:pointer}"+
      ".ukm-gender{display:flex;gap:4px}.ukm-gender button{padding:6px 10px;border:1px solid rgba(255,255,255,.18);background:#2a2440;color:#fff;font:700 12px 'Silkscreen',ui-monospace,monospace;cursor:pointer}.ukm-gender button.on{background:#c8407e;border-color:#ff8ac8}"+
      ".ukm-rand{align-self:flex-start;margin-top:2px;padding:6px 12px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:#2a2440;color:#fff;font:600 12px 'Silkscreen',ui-monospace,monospace;cursor:pointer}";
      document.head.appendChild(st);}
    var L=look?JSON.parse(JSON.stringify(look)):random(),O=OPTS;
    el.innerHTML="";var box=document.createElement("div");box.className="ukm";el.appendChild(box);
    var pw=document.createElement("div");pw.className="ukm-pw";box.appendChild(pw);
    var cv=document.createElement("canvas");cv.className="ukm-prev";cv.width=120;cv.height=150;cv.title="Tap to see a dance move, drag sideways to turn round";pw.appendChild(cv);
    /* turn the character round: front, side, back, other side */
    var DIRV=0,tl=document.createElement("button"),tr2=document.createElement("button");tl.type=tr2.type="button";tl.className="ukm-turn l";tr2.className="ukm-turn r";tl.textContent="\u27F2";tr2.textContent="\u27F3";tl.title="Turn left";tr2.title="Turn right";tl.setAttribute("aria-label","Turn left");tr2.setAttribute("aria-label","Turn right");
    tl.onclick=function(e){e.stopPropagation();DIRV=(DIRV+7)%8;};tr2.onclick=function(e){e.stopPropagation();DIRV=(DIRV+1)%8;};pw.appendChild(tl);pw.appendChild(tr2);
    var rows=document.createElement("div");rows.className="ukm-rows";box.appendChild(rows);
    var ctl={};
    /* Male / Female / Both: narrows the hair, face and bottoms to match (remembered on this device) */
    var GD="b";try{GD=localStorage.getItem("uk_gender")||"b";}catch(e){}
    function nextOk(key,from,dir){var n=count(key),i=from;for(var k=0;k<n;k++){i=(i+dir+n)%n;if(gOk(key,i,GD))return i;}return from;}
    function fitGender(){["hair","face","bottom"].forEach(function(k){if(!gOk(k,L[k],GD))L[k]=nextOk(k,L[k],1);});}
    var grow=document.createElement("div");grow.className="ukm-row";var glb=document.createElement("div");glb.className="ukm-lbl";glb.textContent="Style";grow.appendChild(glb);
    var gsw=document.createElement("div");gsw.className="ukm-gender";grow.appendChild(gsw);
    var gbs=[["m","\u2642 Male"],["f","\u2640 Female"],["b","Both"]].map(function(o){var b=document.createElement("button");b.type="button";b.textContent=o[1];b.setAttribute("aria-pressed",String(GD===o[0]));
      b.onclick=function(){GD=o[0];try{localStorage.setItem("uk_gender",GD);}catch(e){}gbs.forEach(function(x,j){x.classList.toggle("on",gbs[j]===b);x.setAttribute("aria-pressed",String(gbs[j]===b));});fitGender();changed();};
      b.classList.toggle("on",GD===o[0]);gsw.appendChild(b);return b;});
    rows.appendChild(grow);
    /* undo: every change keeps the look before it (up to 60 steps) */
    var hist=[],prevS=JSON.stringify(L),ub=null;
    function changed(){var cur=JSON.stringify(L);if(cur!==prevS){hist.push(prevS);if(hist.length>60)hist.shift();prevS=cur;}if(ub)ub.disabled=!hist.length;paint();if(onChange)onChange(JSON.parse(cur));}
    function undo(){if(!hist.length)return;prevS=hist.pop();L=JSON.parse(prevS);if(ub)ub.disabled=!hist.length;paint();if(onChange)onChange(JSON.parse(prevS));}
    function stepper(key,label,colKey){
      var row=document.createElement("div");row.className="ukm-row";
      var lb=document.createElement("div");lb.className="ukm-lbl";lb.textContent=label;row.appendChild(lb);
      if(O[key].names){
        var sp=document.createElement("div");sp.className="ukm-step";
        var b1=document.createElement("button");b1.type="button";b1.textContent="\u25C0";b1.setAttribute("aria-label","Previous "+label);
        var nm=document.createElement("span");
        var b2=document.createElement("button");b2.type="button";b2.textContent="\u25B6";b2.setAttribute("aria-label","Next "+label);
        b1.onclick=function(){L[key]=nextOk(key,L[key],-1);changed();};
        b2.onclick=function(){L[key]=nextOk(key,L[key],1);changed();};
        sp.appendChild(b1);sp.appendChild(nm);sp.appendChild(b2);row.appendChild(sp);ctl[key]=nm;
      }
      var ck=O[key].col?key:colKey;
      if(ck){var cb=document.createElement("button");cb.type="button";cb.className="ukm-col";cb.title=O[ck].label+": pick any colour";cb.setAttribute("aria-label",O[ck].label);
        cb.onclick=function(){picker(ck);};row.appendChild(cb);ctl[ck+"_btn"]=cb;}
      rows.appendChild(row);
    }
    /* the colour window for one part: zoomed in on it, the standard colours, and any colour (a hue/shade square, the
       browser's picker and a hex box) */
    var PART={skin:["skin","skinHex","Skin colour"],hairCol:["hair","hairHex","Hair colour"],topCol:["top","topHex","Top colour"],botCol:["bot","botHex","Bottoms colour"]};
    function picker(ck){
      var P=PART[ck],pop=document.createElement("div");pop.className="ukm-pop";
      var bx=document.createElement("div");bx.className="ukm-pbox";pop.appendChild(bx);
      var h=document.createElement("h4");h.textContent=P[2];bx.appendChild(h);
      var zc=document.createElement("canvas");zc.className="ukm-zoom";zc.width=320;zc.height=170;bx.appendChild(zc);
      var grid=document.createElement("div");grid.className="ukm-grid";bx.appendChild(grid);
      var sws=O[ck].col.map(function(c,i){var b=document.createElement("button");b.type="button";b.className="ukm-sw";b.style.background=c;b.onclick=function(){L[ck]=i;delete L[P[1]];sync();};grid.appendChild(b);return b;});
      var hue=document.createElement("canvas");hue.className="ukm-hue";hue.width=320;hue.height=120;bx.appendChild(hue);
      var any=document.createElement("div");any.className="ukm-any";bx.appendChild(any);
      var ci=document.createElement("input");ci.type="color";any.appendChild(ci);
      var hx=document.createElement("input");hx.type="text";hx.maxLength=7;hx.placeholder="#rrggbb";hx.spellcheck=false;any.appendChild(hx);
      var dn=document.createElement("button");dn.type="button";dn.className="ukm-done";dn.textContent="Done";bx.appendChild(dn);
      function setHex(v){v=hex6(v);if(!v)return;L[P[1]]=v;sync();}
      ci.oninput=function(){setHex(ci.value);};
      hx.onchange=function(){var v=hx.value.trim();if(v[0]!=="#")v="#"+v;setHex(v);};
      /* the hue (across) and shade (down: light at the top, dark at the bottom) square */
      var hg=hue.getContext("2d");for(var xx=0;xx<320;xx++){var gr=hg.createLinearGradient(0,0,0,120),hh=xx/320*360;gr.addColorStop(0,"hsl("+hh+",90%,92%)");gr.addColorStop(0.5,"hsl("+hh+",85%,50%)");gr.addColorStop(1,"hsl("+hh+",70%,8%)");hg.fillStyle=gr;hg.fillRect(xx,0,1,120);}
      function pickAt(e){var r=hue.getBoundingClientRect(),x=Math.max(0,Math.min(319,(e.clientX-r.left)/r.width*320)),y=Math.max(0,Math.min(119,(e.clientY-r.top)/r.height*120));var d=hg.getImageData(x|0,y|0,1,1).data;
        setHex("#"+((1<<24)+(d[0]<<16)+(d[1]<<8)+d[2]).toString(16).slice(1));}
      var down=false;hue.onpointerdown=function(e){down=true;try{hue.setPointerCapture(e.pointerId);}catch(x){}pickAt(e);};hue.onpointermove=function(e){if(down)pickAt(e);};hue.onpointerup=function(){down=false;};
      function sync(){var cur=colOf(L,P[0]);ci.value=cur;if(document.activeElement!==hx)hx.value=cur;sws.forEach(function(b,i){b.classList.toggle("sel",!hex6(L[P[1]])&&i===L[ck]);});changed();zoom();}
      /* zoomed in on that part of the body */
      var zg=zc.getContext("2d");function zoom(){zg.clearRect(0,0,320,170);var sc=ck==="botCol"?9:ck==="topCol"?6:11,fy=ck==="botCol"?8:ck==="topCol"?-8:-13;   /* the top: the whole upper body with the face, so you see it on them */drawChar(zg,160,85-fy*sc,sc,L,{armL:0.15,armR:-0.15,legL:0.08,legR:-0.08});}
      function close(){pop.remove();document.removeEventListener("keydown",esc,true);}
      function esc(e){if(e.key==="Escape"){e.stopPropagation();close();}}
      dn.onclick=close;pop.onclick=function(e){if(e.target===pop)close();};document.addEventListener("keydown",esc,true);
      document.body.appendChild(pop);sync();
    }
    var skr=stepper("skin","Skin");stepper("hair","Hair","hairCol");stepper("top","Top","topCol");stepper("bottom","Bottoms","botCol");stepper("shoes","Shoes");stepper("hat","Hat");stepper("face","Face");stepper("extra","Extra");stepper("held","Holding");
    var rb=document.createElement("button");rb.type="button";rb.className="ukm-rand";rb.textContent="\uD83C\uDFB2 Surprise me";rb.onclick=function(){L=random();fitGender();changed();};
    var brow=document.createElement("div");brow.className="ukm-brow";ub=document.createElement("button");ub.type="button";ub.className="ukm-rand ukm-undo";ub.textContent="\u21B6 Undo";ub.disabled=true;ub.onclick=undo;brow.appendChild(rb);brow.appendChild(ub);rows.appendChild(brow);
    function paint(){
      KEYS.forEach(function(k){if(ctl[k]){var nm0=O[k].names[L[k]];ctl[k].textContent=nm0;ctl[k].title=nm0;ctl[k].style.fontSize=nm0.length>15?"9px":nm0.length>13?"10px":nm0.length>10?"11px":"";}   /* the name has a fixed width (the arrows never move); long ones shrink to fit */if(ctl[k+"_btn"])ctl[k+"_btn"].style.background=colOf(L,PART[k][0]);});
    }
    /* the preview idles, waves now and then, and shows a dance move when tapped */
    var g=cv.getContext("2d"),moveT=-1e9,raf=0;
    var dragX=null,dragged=false;
    cv.onpointerdown=function(e){dragX=e.clientX;dragged=false;try{cv.setPointerCapture(e.pointerId);}catch(x){}};
    cv.onpointermove=function(e){if(dragX===null)return;var d=e.clientX-dragX;if(Math.abs(d)>34){DIRV=(DIRV+(d>0?1:7))%8;dragX=e.clientX;dragged=true;}};
    cv.onpointerup=cv.onpointercancel=function(){dragX=null;};
    cv.style.touchAction="pan-y";
    cv.onclick=function(){if(dragged){dragged=false;return;}moveT=performance.now();};
    function frame(){
      if(!cv.isConnected){raf=0;return;}
      var t=performance.now(),k=(t-moveT)/900,st;
      g.clearRect(0,0,120,150);
      g.fillStyle="rgba(0,0,0,.35)";g.fillRect(36,128,48,6);
      if(k>=0&&k<1){var up=Math.sin(k*Math.PI);st={armL:0.15+up*2.6,armR:-0.15-up*2.6,legL:up*0.5,legR:-up*0.5,bob:-up*12,mouth:true};}
      else{var w=Math.sin(t*0.003);st={armL:0.15,armR:-0.15+(Math.floor(t/4000)%2?Math.max(0,w)*2.2:0),bob:-Math.abs(Math.sin(t*0.004))*3};}
      st.dir=[0,4,1,5,2,6,3,7][DIRV];drawChar(g,60,92,3,L,st);   /* 8 turns: front, front-right, right, back-right, back, back-left, left, front-left */
      raf=requestAnimationFrame(frame);
    }
    paint();frame();
    return{get:function(){return JSON.parse(JSON.stringify(L));},set:function(nl){L=JSON.parse(JSON.stringify(nl));changed();},undo:undo,
      /* back to a look with no undo history (after saving, or to throw changes away) */
      reset:function(nl){L=JSON.parse(JSON.stringify(nl));prevS=JSON.stringify(L);hist=[];if(ub)ub.disabled=true;paint();if(onChange)onChange(JSON.parse(prevS));}};
  }

  /* ---------------- free dance moves ----------------
     dance(style, sub, c, bp): the pose for a dance at beat position bp (beats since a beat, fractional).
     c = the two control dots [ax, ay, bx, by], each -1..1 (up is negative). Returns limb angles (radians,
     0 = hanging down), bob and dx (art pixels; negative bob is up), rot (whole body, radians), mouth. Every
     device works this out from the same style, sub-move and dots, so a dance looks the same to everyone. */
  var DANCES=[
    {name:"Freestyle",icon:"\uD83D\uDD7A",subs:[]},
    {name:"Two-step",icon:"\uD83D\uDC63",subs:["Basic","Clap","Point","Shimmy"],help:"Left stick: walk around, wider steps the further you push. Right stick: up raises your arms, left and right swing them."},
    {name:"Hands on knees",icon:"\uD83E\uDDB5",subs:["Knock knees","Bounce","Low","Lean back"],help:"Left stick: shuffle around in the squat, down sinks lower. Right stick: left and right lean."},
    {name:"Shake it",icon:"\uD83C\uDF51",subs:["Wiggle","Drop it","Hands up","Fast"],help:"Wiggle / Fast: turned round, body steady, the butt shaking left and right to the beat. Drop it: butt popping on the beat, dropping low every 4th beat. Right stick: moves the butt itself (let go and it shakes on its own). Left stick: move around the floor."},
    {name:"Running man",icon:"\uD83C\uDFC3",subs:["Classic","Fast","Half","Arms pump"],help:"Side-on: the knees take turns coming up as the other foot slides back. Left stick: run around the floor. Right stick: up lifts the knees higher, left and right pump the arms."},
    {name:"Skank",icon:"\uD83C\uDFBA",subs:["Classic","Windmill","Pogo","Elbows","Kicks"],help:"Left stick: skank around the floor, up kicks the knees higher. Right stick: up throws bigger punches."},
    {name:"Robot",icon:"\uD83E\uDD16",subs:["Arms","Wave","Pop","Freeze"],help:"Left stick: walk like a robot, and your left arm points the way you go. Right stick: point your right arm."},
    {name:"The worm",icon:"\uD83D\uDC1B",subs:["Forward","Back","Flop"],help:"It starts with a dive in. Left stick: wriggle across the floor, up lifts your chest. Right stick: up kicks your hips up. Flick the left stick down and up: a big push up into the air."},
    {name:"Silly",icon:"\uD83E\uDD2A",subs:["Chicken","Sprinkler","YMCA","Floss","Macarena"],help:"Left stick: wander around doing it. Right stick: up and down for the bounce."},
    {name:"Shuffle",icon:"\uD83D\uDC5F",subs:["Running man","T-step","Spin","Mix it up"],help:"Left stick: slide around as you step (flip it to slide back). Right stick: UP = step up on your toes, DOWN = low stomp, sideways = arms."},
    {name:"Thriller",icon:"\uD83E\uDDDF",start:1,subs:["Zombie arms","Claw walk","Shoulder pop","Mix it up"],help:"Left stick: lurch around the floor. Right stick: lean and reach your arms."},
    {name:"Street jam",icon:"\uD83D\uDCA5",subs:["High knees","Strike a pose","Hop step","Floor spin","Mix it up"],help:"Left stick: travel around the floor. Right stick: up for higher knees, sideways for the arms."},
    {name:"Cyber goth",icon:"\uD83E\uDD16",subs:["Stomp & reach","Arm sweep","Hands up","Windmill","Arm roll","Chop","Mix it up"],help:"Left stick: stomp around the floor. Right stick: arm size and speed."},
    {name:"Headbang",icon:"\uD83E\uDD18",subs:["Headbang","Hair windmill","Air guitar","Rock on","Mix it up"],help:"Left stick: move around while you bang. Right stick: how hard and how fast."},
    {name:"Lighters up",icon:"\uD83D\uDD25",subs:["Lighter sway","Phone light","Wave it","Both hands","Glow sticks"],help:"Left stick: sway your way around the floor. Right stick: how high you hold it."},
    {name:"Techno march",icon:"\uD83E\uDD7E",subs:["March","Point","Arm swing","Flex","Mix it up"],help:"Left stick: march around the floor. Right stick: arm power."},
    {name:"Puppet",hidden:true,icon:"\uD83C\uDFAD",subs:["Arms","Legs","Arms + legs","Cross"],help:"Nothing moves on its own. Left dot is your body: slide it to shift and lean, up to rise, down to crouch. Right dot is your limbs: up raises them, left and right swing them. Hit Spin or Twirl to turn on the spot."},
    {name:"MJ",icon:"\uD83C\uDFA9",subs:["Moonwalk","Toe stand","Lean","Spin kick"],help:"Michael Jackson classics. Moonwalk glides backwards; Toe stand rises up onto the toes and freezes; Lean tips forward impossibly far; Spin kick kicks and points, then spins round."},
    {name:"Carlton",icon:"\uD83D\uDC54",subs:["Classic","Variation","Jump on it"],help:"Classic: step side to side, both arms swinging across in front together, elbows bent. Variation: fists pumping down in turn, knees bouncing. Jump on it: headband on, hands on hips, six hops round in a circle on the beat, then step and spin. Left stick: move around. Right stick: up for a bigger swing."}
  ];
  var SPRB=1.45;window.__sprb=function(v){SPRB=v;};
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function danceBase(style,sub,c,bp){
    c=c||[0,0,0,0];var ax=c[0],ay=c[1],bx=c[2],by=c[3],ph=((bp%1)+1)%1,b=Math.floor(bp),alt=b%2?1:-1,hop=Math.pow(1-ph,2),
      s1=Math.sin(bp*Math.PI),s2=Math.sin(bp*Math.PI*2),o={armL:0.15,armR:-0.15,legL:0,legR:0,bob:0,dx:0,rot:0,mouth:false};
    switch(style){
    case 1:{ /* two-step: step side to side on the beat, bounce, arms swinging low */
      var w=0.6+(ax+1)*0.5;o.dx=s1*5*w;o.bob=-hop*(1.5+Math.max(0,-ay)*3);
      o.legL=0.1+Math.max(0,s1)*0.35*w;o.legR=-0.1+Math.min(0,s1)*0.35*w;
      var sw=0.4+(bx+1)*0.4,up=Math.max(0,-by)*1.2;o.armL=0.2+up-Math.max(0,s1)*sw*1.1;o.armR=-0.2-up+Math.max(0,-s1)*sw*1.1;   /* each arm swings forward, across the front of the body, as the other side steps */
      if(sub===1){var cl=hop>0.5;o.armL=cl?-0.9:0.9;o.armR=cl?0.9:-0.9;o.mouth=cl;}          /* clap in front */
      if(sub===2){if(alt>0){o.armR=-2.2;o.armL=0.3;}else{o.armL=2.2;o.armR=-0.3;}}            /* point up, side to side */
      if(sub===3){o.armL=1.5+Math.sin(bp*Math.PI*8)*0.3;o.armR=-1.5+Math.sin(bp*Math.PI*8)*0.3;}  /* shimmy */
      break;}
    case 2:{ /* hands on knees: squat, hands down on the knees, knees knocking in and out */
      var low=1.5+(ay+1)*1.6,wide=0.5+(ax+1)*0.3,k=Math.abs(s2);
      o.bob=low*1.6-hop*1.2;o.legL=wide*(sub===0?k:0.7);o.legR=-wide*(sub===0?k:0.7);
      o.armL=-0.25+o.legL*0.3;o.armR=0.25+o.legR*0.3;o.rot=bx*0.18;
      if(sub===1)o.bob=low*1.4-Math.abs(Math.sin(bp*Math.PI*2))*3;                             /* bounce */
      if(sub===2){o.bob=low*2.6;o.legL=1.0;o.legR=-1.0;}                                         /* low */
      if(sub===3){o.rot=-0.22+bx*0.1;o.armL=1.2;o.armR=-1.2;}                                    /* lean back */
      break;}
    case 3:{ /* shake it: hips swinging fast, hands on hips, leaning */
      var amp=1+(ax+1)*1.2,sp=sub===3?4:2,sh=Math.sin(bp*Math.PI*sp);
      o.dx=sh*amp;o.rot=bx*0.15+sh*0.06;o.bob=Math.max(0,ay)*4-hop;
      o.armL=2.4;o.armR=-2.4;o.legL=0.15+sh*0.1;o.legR=-0.15+sh*0.1;
      if(sub===1){   /* drop it (from a clip): turned round, wide stance, bent over with hands on the thighs, the butt popping
                        down-up every half beat with the hips tilting side to side each beat, and a full drop low on beat 4 */
        var lv3=Math.max(-1,Math.min(1,by)),am3=1+Math.abs(bx)*1.2,e3=bp*2,ph3=e3-Math.floor(e3),
            pp=ph3<0.2?ph3/0.2:1-(ph3-0.2)/0.8,pop=pp*pp*(3-2*pp),drop=1,   /* dropped: it stays down low (the button turns to Pop it, which brings you back up to Wiggle) */sd3=(Math.floor(bp)%2)?1:-1;
        o.dir=2;o.knee=1;o.legL=0.3;o.legR=-0.3;   /* feet planted at hip width: the drop comes from bending the knees, not spreading */
        o.lgL=o.lgR=Math.max(4.3,6.3-Math.max(0,lv3)*1.1-pop*0.6*am3-drop*1.8);o.bob=-hop;   /* plant() sinks the body onto the bent legs */
        o.head=Math.max(0.15,0.6+lv3*0.3+drop*0.2);
        o.armL=0.5;o.armR=-0.5;o.alL=o.alR=6;   /* hands on the thighs */
        o.butt=0.8+Math.max(0,lv3)*0.4+drop*0.4+pop*0.2;o.bj=pop>0.5?sd3:0;   /* sticking out, the cheek on one side bouncing on each pop */
        if(Math.hypot(bx,by)>0.2){o.bsx=bx*2.6;o.bsy=by*1.6;}o.rot=0;o.dx=0;}   /* no body sway: the right stick moves the butt itself */
      if(sub===0||sub===2||sub===3){   /* wiggle / fast (and hands up, below): turned round, bent forward with hands on the knees, the body held steady and just the
                                 butt shaking left-right to the beat (a snap each half beat; Fast twice as quick) */
        var e2=bp*(sub===3?4:2),ph2=e2-Math.floor(e2),sn2=ph2<0.3?(function(x){return x*x*(3-2*x);})(ph2/0.3):1,sd2=(Math.floor(e2)%2)?1:-1,hip=sd2*(2*sn2-1)*-1;
        o.dir=2;o.head=0.55;o.knee=1;o.legL=0.24;o.legR=-0.24;o.lgL=o.lgR=5.6;o.dx=0;o.rot=0;   /* no side-to-side sway: the body only goes up and down with the butt */
        o.armL=0.35;o.armR=-0.35;o.alL=o.alR=6;   /* hands resting on the knees */
        o.butt=0.9;
        /* the right stick moves the butt directly (left/right/up/down); let go and it shakes to the beat on its own */
        if(Math.hypot(bx,by)>0.2){o.bsx=bx*2.6;o.bsy=by*1.6;o.bj=0;}else{o.bsx=hip*1.6;o.bsy=sn2<1?1:0;o.bj=sn2<1?0:(hip>0?1:-1);}
        /* the body rides up and down with the butt: dips on each snap, sinks when you push the butt down, rises when you lift it */
        o.bob=Math.max(-3,Math.min(5,o.bsy*2.6+(sn2<1?(1-sn2)*2.4:0)));o.lgL=o.lgR=Math.max(4.3,5.6-Math.max(0,o.bob)*0.3);}
      if(sub===2){   /* hands up: turned round with the butt out shaking like the others, but standing taller with both hands up in
                        the air, loose, swaying side to side with the beat */
        var sw2=Math.sin(bp*Math.PI);o.head=0.1;o.lgL=o.lgR=Math.max(5,6.4-Math.max(0,o.bob)*0.3);o.bob=Math.min(o.bob,2.5);o.butt=0.85;
        o.armL=2.55+sw2*0.3;o.armR=-2.55+sw2*0.3;o.alL=o.alR=8.5;}
      break;}
    case 4:{ /* running man (from a clip), side-on facing right: on each beat one knee drives right up in front while the standing
                foot slides back into a long stride; the knee comes down in front as the next beat starts and the other leg (now at the
                back) comes up: the legs take turns. Hands bent at the chest, pumping down as the knee rises. The left dot moves you. */
      var lift=0.5+Math.max(0,-by)*0.7+(sub===1?0.25:0),fast=sub===1?2:sub===2?0.5:1,   /* Half: half the speed, the opposite of Fast */t4=bp*fast,b4=Math.floor(t4),ph4=t4-b4,up=Math.sin(ph4*Math.PI),
          q=Math.sin(bp*Math.PI*fast),kA=1.7+lift*0.4,kn=Math.min(4.4,3.2+lift*1.4),liftL=b4%2===0;
      var lA=0.45*(1-ph4)-0.35*ph4-up*kA,lL=7-up*kn,sA=-0.35*(1-ph4)+0.45*ph4;   /* (side view: a negative angle is forward) */
      o.dir=1;if(liftL){o.legL=lA;o.lgL=lL;o.legR=sA;o.lgR=7;}else{o.legR=lA;o.lgR=lL;o.legL=sA;o.lgL=7;}
      o.bob=ay*4+1.2-up*1.4;o.dx=ax*8;
      if(sub===99){   /* moonwalk (from a clip; done from the MJ style now): a smooth glide backwards, one heel up with the knee bent, the flat foot sliding back,
                        swapping every beat; arms hanging, head down, a little lean the way you face. 4 beats one way, 4 back */
        var cyc=((bp%8)+8)%8,dir=cyc<4?-1:1,gl=cyc<4?cyc/4:(cyc-4)/4,ft=((bp%1)+1)%1,ease=ft*ft*(3-2*ft),onL=Math.floor(bp)%2===0;
        o.dx=(dir<0?(1-2*gl):(-1+2*gl))*(6+(ax+1)*4);o.bob=ay*3;o.rot=-dir*0.08;
        o.dir=dir<0?1:3;   /* side-on: facing right while gliding left, then facing left gliding back right, so it's always backwards */
        var bend=2.6*(1-Math.abs(ease-0.5)*0.6);
        if(onL){o.legL=0.06+ease*0.08;o.lgL=7-bend;o.legR=-0.08-(1-ease)*0.12;o.lgR=7;}else{o.legR=-0.06-ease*0.08;o.lgR=7-bend;o.legL=0.08+(1-ease)*0.12;o.lgL=7;}
        o.armL=0.18+Math.sin(bp*Math.PI)*0.05;o.armR=-0.18+Math.sin(bp*Math.PI)*0.05;o.alL=o.alR=undefined;
        break;}
      if(sub===3){var pump=0.7+(bx+1)*0.35;o.armL=q*pump;o.armR=q*pump;o.alL=o.alR=6;}      /* arms swinging like running, opposite the legs */
      else{var hs=0.3+(bx+1)*0.2;o.armL=-(0.95-up*hs);o.armR=-(0.95-up*hs);o.alL=o.alR=6;}    /* hands bent up at the chest, pumping down as the knee rises */
      break;}
    case 5:{ /* skank (from clips): on each beat a snap into the pose and a hold (the stop frame): one arm swung out to the side, the
                other bent with the fist across the chest, and the leg on the other side kicking INWARD across the body with the knee up.
                The stop frame on the first beat is the left arm out (right knee across), then it swaps sides; a short break between */
      var kh=0.7+Math.max(0,-ay)*0.6,bI=Math.floor(bp),phs=bp-bI,sdk=bI%2?-1:1,
          a5=phs<0.16?(function(x){return x*x*(3-2*x);})(phs/0.16):phs<0.6?1:phs<0.82?1-(phs-0.6)/0.22:0,   /* snap in, hold (the stop frame), ease back, a short break */
          qq=sdk*a5,pu=1+Math.max(0,-by)*0.5+(bx+1)*0.15;
      o.legL=0.12;o.legR=-0.12;o.lgL=o.lgR=6.7;o.armL=0.5;o.armR=-0.5;o.alL=o.alR=6;o.knee=-1;   /* the break: standing tall, fists low; the kick is a knee lift coming in across the body */
      if(sdk>0){o.armL=0.5+a5*0.85*pu;o.alL=7;o.armR=-0.5+a5*1.6;o.alR=5;o.legR=-0.12+a5*0.3*kh;o.lgR=6.7-a5*3.7;}   /* left arm out, right fist across the chest, the RIGHT knee up (opposite the arm), turned in a little but staying on its own side */
      else{o.armR=-0.5-a5*0.85*pu;o.alR=7;o.armL=0.5-a5*1.6;o.alL=5;o.legL=0.12-a5*0.3*kh;o.lgL=6.7-a5*3.7;}         /* and the other side */
      o.bob=1.2+a5*1.4-(phs>0.82?Math.sin((phs-0.82)/0.18*Math.PI)*1.2:0);o.dx=ax*4*s1-qq*1.2;o.rot=-qq*0.05;
      if(sub===4){var kk=(Math.floor(bp)%2===0);if(ph>0.35&&ph<0.85){if(kk){o.legL=1.05;o.lgL=7;o.legR=-0.1;o.lgR=7;}else{o.legR=-1.05;o.lgR=7;o.legL=0.1;o.lgL=7;}o.bob=0.5;}}   /* kick out to the side */
      if(sub===1){o.armL=bp*Math.PI*2%(Math.PI*2);o.armR=-o.armL;}                               /* windmill */
      if(sub===2){o.bob=-hop*8;o.legL=0.1;o.legR=-0.1;o.armL=2.6;o.armR=-2.6;}                    /* pogo */
      if(sub===3){o.armL=1.6+qq*0.5;o.armR=-1.6+qq*0.5;}                                         /* elbows */
      break;}
    case 6:{ /* robot: each dot points an arm, snapped to 45 degree steps on the half beat */
      /* the groove, from a clip (a man in a blue polo on a porch), one swing every 2 beats: the left arm (on screen) swings from
         hanging low and out, in and up across the belly with the forearm bent up to the chest, and back down; the right arm stays
         out to the side at waist height, reaching straighter as the other comes in, the hand flapping; the knees bounce on every
         beat with the head bobbing on them, the body swaying a pixel toward the outstretched arm, mouth open laughing */
      var groove=function(o,bp){var u=((bp/2)%1+1)%1,sw=(1-Math.cos(u*Math.PI*2))/2,bn=(1-Math.cos(u*Math.PI*4))/2;
        o.armL=0.45-0.95*sw;o.bendL=0.15-2.45*sw;
        o.armR=-(0.8+0.75*sw);o.bendR=0.45-0.3*sw+0.12*Math.sin(u*Math.PI*8);
        o.bob=bn*1.4;o.head=0.12*bn;o.legL=0.12;o.legR=-0.12;o.lgL=o.lgR=7-bn*0.5;o.dx=Math.sin(u*Math.PI*2)*0.8;o.mouth=true;o.flex=false;};
      var snap=function(v){return Math.round(v/(Math.PI/4))*(Math.PI/4);};
      var aL=Math.hypot(ax,ay)>0.25?Math.atan2(-ax,ay):0.2,aR=Math.hypot(bx,by)>0.25?Math.atan2(-bx,by):-0.2;
      o.armL=snap(aL);o.armR=snap(aR);o.bob=(Math.floor(bp*2)%2)?-1:0;o.legL=0.12;o.legR=-0.12;
      if(sub===1){var st2=Math.floor(bp*2)%4;o.armL=[1.57,2.36,1.57,0.79][st2];o.armR=-[0.79,1.57,2.36,1.57][st2];}   /* wave */
      if(sub===2){groove(o,bp);break;}   /* "Pop": the groove from the clip (also the default dance) */
      if(sub===3){o.bob=0;}
      break;}
    case 7:{ /* the worm (from 3 clips): flat on the floor, the wave runs through you every 2 beats: hands planted, the hips and
                legs kick up behind while the chest stays down, then the chest pushes up as the legs come down. "Dive in" jumps
                up arms out and dives into it. The thumbs add chest (left) and hip (right) lift on top */
      var dir=sub===1?-1:1,cl=Math.max(0,-ay)*0.5,hl=Math.max(0,-by)*0.5,wp=((bp%1)+1)%1,leg=0,chest=0,mode=sub;
      if(sub===3){var c4=((bp%4)+4)%4;
        if(c4<1){var jj=c4;o.rot=0;o.bob=-Math.sin(jj*Math.PI)*7;o.armL=2.5;o.armR=-2.5;o.legL=0.25;o.legR=-0.25;o.mouth=true;break;}   /* jump up, arms out */
        if(c4<1.5){var dv=(c4-1)*2;o.rot=dir*(Math.PI/2)*dv;o.bob=-(1-dv)*5;o.armL=dir*(2.5-dv*3.9);o.armR=-2.5+dv*1.1;o.legL=dir*dv*0.9;o.legR=dir*dv*0.7;break;}   /* the dive */
        mode=0;}
      /* the jointed side-on worm (drawWorm): one full wave every 2 beats; flop rocks between the hips-up and the chest-up */
      var wph=mode===2?0.12+hop*0.33:((bp/2)%1+1)%1;
      o.worm=wph;o.wface=dir;o.wcl=cl;o.whl=hl;o.rot=0;o.bob=0;o.armL=0.15;o.armR=-0.15;o.legL=0;o.legR=0;
      o.dx=mode===2?0:2*Math.sin((wph-0.2)*Math.PI*2);   /* the surge is forward for the way the worm faces: drawWorm turns it round with the body */   /* surges forward as the chest pushes up, settles back as the hips flick: every wave ends where it began, so the loop never jumps */
      break;}
    case 15:{ /* techno march (from a street-parade clip): a heavy stomping march on every beat, body upright, arms
                 swinging in big arcs, punching a pointing finger out at the crowd, flexing */
      var str6=0.3+(ax+1)*0.15,lo6=Math.max(0,ay)*2,pw=0.8+(bx+1)*0.3+Math.max(0,-by)*0.4,m6=sub;
      if(sub===4)m6=Math.floor(bp/4)%4;
      var sd6=Math.floor(bp)%2?1:-1,st6=Math.pow(1-ph,3);
      if(sd6<0){o.legL=str6+st6*0.1;o.legR=-0.1;if(ph>0.5)o.lgR=7-(ph-0.5)*3;}else{o.legR=-str6-st6*0.1;o.legL=0.1;if(ph>0.5)o.lgL=7-(ph-0.5)*3;}
      o.bob=lo6+st6*1.5;o.dx=sd6*1.5;o.rot=sd6*0.03;
      if(m6===0){   /* march: arms swinging low and wide, opposite the stomping foot */
        var ms=Math.sin(bp*Math.PI);o.armL=0.35+ms*0.6*pw;o.armR=-0.35+ms*0.6*pw;
      }else if(m6===1){   /* point: an arm thrust straight out at the crowd on the beat, pulled back between */
        var pt=Math.pow(1-ph,2),pl=Math.floor(bp/2)%2;if(pl){o.armL=0.5+pt*1.1*pw;o.alL=9;o.armR=-0.5;o.alR=6;}else{o.armR=-0.5-pt*1.1*pw;o.alR=9;o.armL=0.5;o.alL=6;}
      }else if(m6===2){   /* arm swing: big arcs across the chest, one arm then the other, like clearing the way */
        var as6=Math.sin(bp*Math.PI*0.5);o.armL=-0.6+Math.max(0,as6)*2.4*pw;o.armR=0.6-Math.max(0,-as6)*2.4*pw;o.alL=o.alR=8;o.rot=as6*0.08;
      }else{   /* flex: both arms bent, fists by the shoulders, sweeping down and out on the beat */
        var fx6=Math.pow(1-ph,2);o.armL=1.9-fx6*1.2*pw;o.armR=-1.9+fx6*1.2*pw;o.alL=o.alR=5;o.mouth=fx6>0.6;
      }
      break;}
    case 14:{ /* lighters up (from a crowd clip): for the slow one. An arm held straight up with a lighter (or a phone torch),
                 swaying with the whole crowd, once every two beats */
      var sa=0.6+(ax+1)*0.5,hi=2.75+Math.max(0,-by)*0.25-Math.max(0,by)*0.6,sw5=Math.sin(bp*Math.PI*0.5);
      o.dx=sw5*3*sa;o.rot=sw5*0.07*sa;o.bob=0.5-Math.abs(Math.cos(bp*Math.PI*0.5))*0.8;o.legL=0.18+Math.max(0,sw5)*0.08;o.legR=-0.18+Math.min(0,sw5)*0.08;
      o.armR=-hi+sw5*0.08;o.alR=9;o.armL=0.2+sw5*0.05;o.prop=sub===1?"phone":sub===4?"glowstick":"lighter";
      if(sub===4){var gs=Math.sin(bp*Math.PI*2);o.armR=-2.3+gs*0.7;o.alR=8;o.armL=2.3+gs*0.7;o.alL=8;o.bob=-Math.abs(gs)*1.5;}   /* glow sticks: waving fast, both arms */
      if(sub===2){o.armR=-hi+Math.sin(bp*Math.PI)*0.45;o.dx=sw5*2*sa;}                                /* waving it overhead */
      if(sub===3){o.armL=hi-0.15+sw5*0.06;o.alL=9;}                                                    /* both arms up */
      break;}
    case 13:{ /* headbanging (from a clip of a metal band): feet planted wide, knees bent, the whole top half whipping down
                 on every beat and snapping back up, arms hanging loose and swinging with it */
      var wd4=0.4+(ax+1)*0.2,lo4=1.5+Math.max(0,ay)*3,hard=1+Math.max(0,-by)*0.6,f4=bx>0.4?2:1,m4=sub;
      if(sub===4)m4=Math.floor(bp/4)%4;
      var hp4=((bp*f4)%1+1)%1,down=hp4<0.35?Math.sin(hp4/0.35*Math.PI/2):Math.cos((hp4-0.35)/0.65*Math.PI/2);   /* fast whip down, slower lift */
      o.legL=wd4;o.legR=-wd4;o.lgL=o.lgR=7-lo4*0.3;o.bob=lo4+down*3*hard;
      var hbOwn=sub===0&&Math.abs(by)>0.08&&Math.abs(by)>=Math.abs(bx);   /* your own headbang: the right stick up and down is your head, flick it to bang */
      if(hbOwn){down=clamp((by+1)/2,0,1);hard=1.2;o.bob=lo4+down*3*hard;}
      o.armL=0.25+down*0.5;o.armR=-0.25-down*0.5;o.mouth=down>0.7;o.head=hbOwn?(by<-0.6?-0.6:down):hp4>0.55&&hp4<0.8?-0.6:down;   /* head whips down, the hair flies on the way back */
      if(m4===1){   /* hair windmill: the head circling round, the body swinging with it */
        var wmg=Math.hypot(bx,by),own=sub===1&&wmg>0.35,ca=own?Math.atan2(by,bx):bp*Math.PI*f4;if(own)hard=0.7+Math.min(1,wmg)*0.6;   /* your own windmill: the right stick is where the hair is, go round and round with it */
        o.dx=Math.cos(ca)*3*hard;o.rot=Math.cos(ca)*0.14*hard;o.bob=lo4+(Math.sin(ca)*0.5+0.5)*3*hard;o.head=Math.max(0,Math.sin(ca))*0.5;o.armL=0.3+Math.max(0,Math.sin(ca))*0.4;o.armR=-0.3-Math.max(0,-Math.sin(ca))*0.4;
        o.swing=ca;   /* the hair whips right round in a circle, one turn every 2 beats */
      }else if(m4===2){   /* air guitar: left hand out on the neck, the right hand strumming hard on the eighths, still banging */
        o.armL=1.15;o.alL=8;o.armR=-0.55+Math.sin(bp*Math.PI*4)*0.35;o.alR=5;o.rot=-0.05;
      }else if(m4===3){   /* rock on (from a clip): one arm straight up throwing the horns, still banging, the other hand by the hip */
        var pm4=Math.pow(1-ph,2);o.armR=-2.85-pm4*0.15;o.alR=9-pm4*1.5;o.armL=0.15+down*0.25;o.alL=8;o.bob=lo4+down*2*hard;
      }
      break;}
    case 12:{ /* cyber goth (from a clip of an industrial dance crew): heavy stomping steps out wide, fists punching
                 forward in turn, big arm sweeps across the body side to side, hands up over the head, arms windmilling */
      var sw3=0.4+(ax+1)*0.2,lo3=Math.max(0,ay)*2.5,sz=0.8+(bx+1)*0.35,fast3=by<-0.4?2:1,m3=sub;
      if(sub===6){var mb=((Math.floor(bp/4)%8)+8)%8;m3=[0,1,0,4,0,3,0,5][mb];}   /* mix it up: the stomp & pump is the base, every other bar */
      var st3=Math.floor(bp)%2?1:-1,sp3=Math.pow(1-ph,3);
      /* the stomp under everything: step out wide on each beat, knee lifting on the off-beat */
      o.legL=st3<0?sw3+0.2*sp3:0.15;o.legR=st3>0?-sw3-0.2*sp3:-0.15;if(ph>0.5){if(st3<0)o.lgR=7-(ph-0.5)*4;else o.lgL=7-(ph-0.5)*4;}
      o.bob=lo3+sp3*1.5;o.dx=st3*2;
      if(m3===0){   /* stomp & reach (from a clip of a cyber goth crew): a wide, low stance; on each beat both arms REACH up diagonally
                       to one side, then PULL down hard, fists to the chest, as that foot stomps and the weight drops onto it; then the other
                       side. Snappy: the reach is quick, the pull is the hit */
        var b3=Math.floor(bp*fast3),p3=bp*fast3-b3,sd3=b3%2?-1:1,
            rch=p3<0.35?(function(x){return x*x*(3-2*x);})(p3/0.35):p3<0.5?1:Math.max(0,1-(p3-0.5)/0.18),pull=1-rch,hit=p3>0.5&&p3<0.7?1-(p3-0.5)/0.2:0;
        /* arms: up and out to the side (both pointing the same way), or pulled in bent with the fists at the chest */
        var upL=sd3>0?2.15+0.35*sz:2.75,upR=sd3>0?-2.75:-2.15-0.35*sz;   /* both arms up, the V tilted toward that side */
        o.armL=upL*rch+0.85*pull;o.armR=upR*rch-0.85*pull;o.alL=o.alR=Math.round(5+rch*2);
        o.legL=0.42+(sd3>0?0.1*hit:0);o.legR=-0.42-(sd3<0?0.1*hit:0);o.lgL=sd3>0?6.6-pull*1.4:6.6;o.lgR=sd3<0?6.6-pull*1.4:6.6;   /* wide stance, the weight dropping onto the stomping side */
        o.bob=lo3+0.6+pull*2.2+hit*0.8;o.dx=sd3*(1+pull*2);o.rot=-sd3*0.06*rch;
      }else if(m3===1){   /* arm sweep: both arms swing across the body together in a big arc, one side then the other */
        var as=Math.sin(bp*Math.PI*fast3);o.armL=0.4+as*1.4*sz;o.armR=-0.4+as*1.4*sz;o.rot=as*0.1;o.dx=as*3;
      }else if(m3===2){   /* hands up: both hands over the head, swaying, elbows bent */
        var hw=Math.sin(bp*Math.PI*fast3);o.armL=2.6+hw*0.25;o.armR=-2.6+hw*0.25;o.alL=o.alR=6;o.rot=hw*0.07;
      }else if(m3===3){   /* windmill: arms circling, one after the other */
        var wa=bp*Math.PI*fast3*1.5;o.armL=((wa%(Math.PI*2))+Math.PI*2)%(Math.PI*2);o.armR=-((wa+Math.PI)%(Math.PI*2));o.alL=o.alR=9;
      }else if(m3===4){   /* arm roll (second clip): forearms rolling over each other in front of the chest, head down, hair swinging */
        var ra=bp*Math.PI*2*fast3;o.armL=-0.9+Math.sin(ra)*0.45*sz;o.armR=0.9+Math.sin(ra+Math.PI)*0.45*sz;o.alL=5+Math.cos(ra)*1.5;o.alR=5-Math.cos(ra)*1.5;o.rot=Math.sin(ra*0.5)*0.06;
      }else{   /* chop: lunging, a straight arm chopping down across the body on each beat, the other arm cocked back */
        var cp=Math.pow(1-ph,2);if(st3<0){o.armL=-0.5+cp*2.2*sz;o.alL=9;o.armR=-1.6;o.alR=5;}else{o.armR=0.5-cp*2.2*sz;o.alR=9;o.armL=1.6;o.alL=5;}
        o.rot=st3*0.1;o.bob=lo3+2+sp3;
      }
      break;}
    case 11:{ /* street jam (from a clip of a guy dancing his way through town): prancing high knees with the fists pumping,
                 a squat with one arm cocked up and a leg kicked out, hopping side to side on one leg, and a crouched floor spin */
      var lo=Math.max(0,ay)*2.5,trv=0.6+(ax+1)*0.5,kh2=0.8+Math.max(0,-by)*0.5,am=0.6+(bx+1)*0.3,mv2=sub;
      if(sub===4)mv2=Math.floor(bp/4)%4;
      if(mv2===0){   /* high knees: knees right up in turn on the eighths, fists pumping, jogging on the spot */
        var hq=Math.sin(bp*Math.PI*2),hu=Math.abs(hq);
        if(hq>0){o.lgL=7-hu*3.8*kh2;o.legL=0.15;o.legR=-0.1;}else{o.lgR=7-hu*3.8*kh2;o.legR=-0.15;o.legL=0.1;}
        o.bob=lo-hu*3;o.dx=Math.sin(bp*Math.PI*0.5)*3*trv;o.armL=0.6+hq*am;o.armR=-0.6+hq*am;o.alL=o.alR=6;o.mouth=hu>0.8;
      }else if(mv2===1){   /* strike a pose: low wide squat, one arm cocked up by the head, the other bent at the hip; a leg kicks up on the 4 */
        var sd2=Math.floor(bp/2)%2?1:-1,kick=((bp%2)+2)%2>1.4;
        o.legL=0.55;o.legR=-0.55;o.bob=lo+3;
        if(sd2<0){o.armL=2.5;o.alL=6;o.armR=-0.9;o.alR=5;}else{o.armR=-2.5;o.alR=6;o.armL=0.9;o.alL=5;}
        if(kick){if(sd2<0){o.legR=-1.1;o.lgR=5;o.bob=lo+1;}else{o.legL=1.1;o.lgL=5;o.bob=lo+1;}}
        o.rot=sd2*0.08;
      }else if(mv2===2){   /* hop step: hopping on one foot with the other knee tucked, travelling side to side, arms bent out */
        var hs2=Math.floor(bp)%2?1:-1,hp2=Math.pow(1-ph,2);
        if(hs2>0){o.lgL=7-3.2*kh2;o.legL=0.3;o.legR=-0.05;}else{o.lgR=7-3.2*kh2;o.legR=-0.3;o.legL=0.05;}
        o.bob=lo-hp2*5;o.dx=hs2*4*trv;o.armL=1.2;o.armR=-1.2;o.alL=o.alR=5;o.rot=hs2*0.06;
      }else{   /* floor spin: crouched right down, hands on the floor, the legs sweeping round under you */
        var fs2=bp*Math.PI*2,sw2=Math.sin(fs2),cw2=Math.cos(fs2);
        o.bob=7+lo*0.5-Math.abs(cw2)*1.5;o.legL=0.9+sw2*0.6;o.legR=-0.9+sw2*0.6;o.lgL=6-Math.max(0,cw2)*2;o.lgR=6-Math.max(0,-cw2)*2;
        o.armL=-0.4+sw2*0.3;o.armR=0.4+sw2*0.3;o.alL=o.alR=6;o.dx=sw2*3;o.rot=sw2*0.15;
      }
      break;}
    case 10:{ /* Thriller (from a clip of the zombie dance): low wide stance, both arms flung out to one side then the other,
                 a clawed side-step with the knees pumping and the head bobbing, a shoulder pop */
      var lw=1+Math.max(0,ay)*1.2,wd=0.45+(ax+1)*0.15,reach=1.35+Math.max(0,-by)*0.4,ln=0.1+bx*0.08,tm=sub;
      if(sub===3){var br=Math.floor(bp/4)%3;tm=[1,0,2][br];}   /* mix it up: opens with the claw walk */
      var sd=Math.floor(bp/2)%2?1:-1,pp2=((bp/2%1)+1)%1,snap=Math.min(1,pp2*4);
      if(tm===0){   /* zombie arms: lunge to a side, both arms swinging out that way at shoulder height, then swap */
        o.legL=wd;o.legR=-wd;o.bob=lw*2+(1-snap)*1.5;o.dx=sd*4*snap;o.rot=sd*(ln+0.12)*snap;
        if(sd<0){o.armL=reach;o.armR=reach-0.35;}else{o.armR=-reach;o.armL=-(reach-0.35);}
        o.alL=o.alR=9;
      }else if(tm===1){   /* claw walk: side steps, knees up in turn, hands up like claws by the chest, head bobbing */
        var cq=Math.sin(bp*Math.PI),cu=Math.abs(cq);
        if(cq>0){o.lgL=7-cu*3;o.legL=0.25+cu*0.2;o.legR=-0.3;}else{o.lgR=7-cu*3;o.legR=-0.25-cu*0.2;o.legL=0.3;}
        o.dx=Math.sin(bp*Math.PI*0.25)*8;o.bob=lw*1.5-cu*2;o.armL=1.9+cq*0.15;o.armR=-1.9+cq*0.15;o.alL=o.alR=5;o.rot=cq*0.05;
      }else{   /* shoulder pop: feet wide and planted, one shoulder hitches up on each beat, arms hanging stiff */
        var pop=Math.pow(1-ph,3);o.legL=wd*0.9;o.legR=-wd*0.9;o.bob=lw*1.5;o.rot=alt*0.1*pop;
        o.armL=0.25+(alt>0?pop*0.5:0);o.armR=-0.25-(alt<0?pop*0.5:0);o.dx=alt*pop*1.5;
      }
      break;}
    case 9:{ /* the shuffle (Melbourne shuffle / cutting shapes, from the clip): stop-and-go footwork on the eighth notes.
                Every move SNAPS into place in the first quarter of its eighth note and then holds still, which is what makes it look sharp.
                Arms loose and low, elbows bent, hands near the hips, pumping in time with the feet. */
      var trav=ax<-0.25?-1:1,spd=0.6+Math.abs(ax)*0.9,low=Math.max(0,ay)*2+Math.max(0,by)*3,arm=0.25+(bx+1)*0.2,mv=sub,toe=Math.max(0,-by)*2;
      var e=bp*2,ei=Math.floor(e),ep=e-ei,snp=ep<0.26?(function(x){return x*x*(3-2*x);})(ep/0.26):1;   /* the snap: quick move, then hold */
      var bq=((bp%4)+4)%4,bar=Math.floor(bp/4);
      if(sub===3){var bm=((bar%4)+4)%4;mv=bm===0||bm===3?0:1;if(bm===2)trav=-trav;if(bm===3&&bq>=3)mv=2;}   /* running man, T-step one way, T-step back, running man into a spin */
      if(sub===2)mv=3;   /* the Spin: its own move (below); mix it up keeps the quick snap spin at the end of a phrase */
      function L2(a,b,t){return a+(b-a)*t;}
      if(mv===0){   /* running man (from a clip), side-on like the Running man dance but sharp: on the "and" a knee SNAPS up in front and
                       holds; on the beat it stomps down in front as the standing foot slides back, and the other leg takes the next one.
                       Arms loose and low, bent, pumping up with the knee */
        var b9=Math.floor(bp),p9=bp-b9,h9=p9<0.5?0:1,s9=h9?snp:snp,up9=h9===0?s9:1-s9,pr9=h9===0?s9*0.5:0.5+s9*0.5,
            kA9=1.5+toe*0.2,kn9=3.4,lA9=0.45*(1-pr9)-0.3*pr9-up9*kA9,lL9=7-up9*kn9,sA9=-0.3*(1-pr9)+0.45*pr9,liftL9=b9%2===0;
        o.dir=1;if(liftL9){o.legL=lA9;o.lgL=lL9;o.legR=sA9;o.lgR=7;}else{o.legR=lA9;o.lgR=lL9;o.legL=sA9;o.lgL=7;}
        o.bob=1.2+low*0.5-up9*(1.4+toe*0.5);o.armL=-(0.35+up9*0.55*(0.8+arm));o.armR=-(0.35+up9*0.55*(0.8+arm))*0.6+0.3;o.alL=o.alR=5;o.dx=0;
      }else if(mv===1){   /* T-step: the working foot swivels heel-out then toe-out on each eighth. The body stays on the spot (just a little shift with the foot): any travelling comes from the stick */
        var k8=((ei%8)+8)%8,pos=k8<4?k8+snp:8-(k8+snp),heel=k8%2===0;
        var lw=heel?L2(0.1,0.5,snp):L2(0.5,0.1,snp);
        if(trav>0){o.legL=lw;o.legR=-0.12;}else{o.legL=0.12;o.legR=-lw;}   /* the leading foot swivels */
        o.lgL=o.lgR=7;o.dx=(heel?0.5:-0.5)*trav*snp;o.bob=(heel?1:0)*snp*1.2+low-toe;o.rot=-0.05*trav;
        o.armL=0.3+(heel?snp:1-snp)*arm*0.9;o.armR=-0.3+(heel?snp:1-snp)*arm*0.9;o.alL=o.alR=6;
      }else if(mv===3){   /* the stomp and spin (from a clip): one leg stays straight the whole time as the pivot, its heel tweaking on the
                             eighths; the other knee comes up on the "and" and stomps down on the beat in the shuffle's stop-and-go timing;
                             and you turn round smoothly, a full 360 every bar, through all 8 facings, then round again */
        var sF=((bp/4)%1+1)%1,R8S=[0,7,3,6,2,5,1,4];o.dir=R8S[Math.floor(sF*8)%8];   /* a stomp and spin: round once a bar, the facing turning on every stomp and lift */
        var odd=ei%2===1,up=odd?snp:1-snp;   /* the "and" snaps the knee up and holds; the beat snaps it down */
        o.legL=0.05+(odd?0.1:-0.04)*snp;o.lgL=7;   /* the pivot: straight, the heel swivelling out and back */
        o.legR=-0.12-up*0.25;o.lgR=7-up*(3.3+toe*0.3);o.knee=1;   /* the working leg: knee up, foot down */
        var stomp=!odd&&ep<0.3?(1-ep/0.3):0;o.bob=1+low*0.5-up*(1.2+toe*0.4)+stomp*1.4;o.armL=0.55+up*0.5*(0.8+arm);   /* the stomp: a dip as the foot slams down on the beat */o.armR=-0.55-up*0.35*(0.8+arm);o.alL=o.alR=6;o.dx=0;o.rot=0;
      }else{   /* spin: a quick snap all the way round in half a beat, then pop out facing front */
        var f=bq-3,sp8=[0,4,1,5,2,6,3,7];
        if(f<0.5){o.dir=sp8[Math.min(7,Math.floor(f/0.5*8))];o.armL=0.25;o.armR=-0.25;o.legL=0.04;o.legR=-0.04;o.bob=-1.5;}
        else{var pp=Math.min(1,(f-0.5)/0.15);o.armL=L2(0.25,1.1,pp);o.armR=L2(-0.25,-1.1,pp);o.legL=L2(0.04,0.3,pp);o.legR=L2(-0.04,-0.3,pp);o.bob=1.5*pp+low;o.mouth=true;}
      }
      break;}
    case 16:{ /* puppet: all manual. Left dot = the body, right dot = the limbs. No beat animation at all. */
      var up=-by,sd=bx,pu=Math.max(0,up),dn=Math.max(0,-up);
      o.dx=ax*11;o.rot=ax*0.22;o.bob=ay>0?ay*6:ay*5;                                     /* body: shift and lean into it, rise (up) or crouch (down) */
      if(ay>0.2){o.legL=0.15+ay*0.45;o.legR=-0.15-ay*0.45;}                                /* a crouch opens the knees */
      if(sub===0){o.armL=0.15+pu*2.6+sd*0.9;o.armR=-0.15-pu*2.6+sd*0.9;}
      else if(sub===1){o.armL=0.35;o.armR=-0.35;o.legL+=0.1+pu*0.9*(sd<0?1:0.3)+Math.max(0,-sd)*0.5;o.legR+=-0.1-pu*0.9*(sd>0?1:0.3)-Math.max(0,sd)*0.5;}
      else if(sub===2){o.armL=0.15+pu*2.6+sd*0.9;o.armR=-0.15-pu*2.6+sd*0.9;o.legL+=0.1+sd*0.4+pu*0.3;o.legR+=-0.1+sd*0.4-pu*0.3;}
      else{o.armL=0.15+pu*2.7+sd*0.6;o.armR=-0.15-dn*2.7+sd*0.6;o.legL+=0.1+dn*0.6;o.legR+=-0.1-pu*0.6;}   /* one arm up, the other down */
      o.mouth=pu>0.85;
      break;}
    case 8:{ /* silly: the classics, one move per beat */
      var size=0.7+(ax+1)*0.3,sp2=ay<-0.4?2:ay>0.4?0.5:1,bb=bp*sp2,bi=Math.floor(bb),pp=bb%1,bh=-Math.pow(1-pp,2)*(1+Math.max(0,-by)*4);
      o.bob=bh;
      if(sub===0){var flap=bi%4<2;o.armL=flap?1.2+Math.sin(bb*Math.PI*4)*0.6:0.4;o.armR=flap?-1.2-Math.sin(bb*Math.PI*4)*0.6:-0.4;o.legL=bi%4===2?0.5:0;o.legR=bi%4===3?-0.5:0;o.mouth=!flap;}   /* chicken */
      else if(sub===1){   /* the sprinkler (from a clip): one hand behind the head, elbow up and out; the other arm straight out at the shoulder.
                              It ticks round to the front in six sharp steps, a little knee dip on each, then rattles back out in quick ticks */
        var c8=((bb%8)+8)%8,tk,frac=c8%1;if(c8<6){tk=Math.floor(c8)+Math.min(1,frac*6);tk=tk/6;}else{var back=(c8-6)/2,q2=Math.floor(back*6)/6;tk=1-q2;}
        o.armL=2.75;o.bendL=SPRB;o.alL=8;o.armR=-1.5-0.12*tk;o.alR=9-4.2*tk*size;o.dir=tk>0.55?4:0;
        var dip=c8<6?Math.pow(1-frac,3):Math.pow(1-((c8-6)*3)%1,2)*0.5;o.bob=dip*1.2;o.legL=0.18;o.legR=-0.3;o.rot=-0.04*tk;}
      else if(sub===2){var y=[[2.6,-2.6],[2.3,-2.9],[2.0,-0.6],[3.0,-3.0]][bi%4];o.armL=y[0];o.armR=y[1];o.mouth=pp<0.3;}                                 /* YMCA */
      else if(sub===3){   /* floss (from a clip): both arms straight and low, swung together to one side (one crosses the body) while the hips
                              swing the other way, then everything swaps on the next beat */
        var fl=Math.max(-1,Math.min(1,Math.cos(bb*Math.PI)*1.7)),th=fl*1.0*size;
        o.armL=0.18+(fl>0?th:th*0.65);o.armR=-0.18+(fl<0?th:th*0.65);o.alL=o.alR=7.4;   /* the arm crossing the body stays lower, across the hips */
        o.dx=-fl*2.6;o.rot=-fl*0.07;o.legL=0.1-fl*0.14;o.legR=-0.1-fl*0.14;o.bob=bh*0.6;}
      else{var mc=bi%8;o.armL=mc<1?1.57:mc<2?1.57:mc<4?2.9:0.9;o.armR=mc<2?-1.57:mc<4?-2.9:-0.9;if(mc>=6){o.dx=Math.sin(bb*Math.PI*2)*2;}}               /* macarena */
      break;}
    case 18:{ /* the Carlton */
      var b18=((bp%8)+8)%8,bi18=Math.floor(b18),f18=b18-bi18,big=1+Math.max(0,-by)*0.5;
      if(sub===0){   /* classic: two beats each way; the body steps and sways with the arms, which swing across in front together, bent */
        var sw=Math.sin(bp*Math.PI/2),e=Math.max(-1,Math.min(1,sw*1.6));
        var A=function(p,q){return p+(q-p)*(e*0.5+0.5);};
        o.armL=A(-0.25,0.65)*big;o.bendL=A(1.2,-1.0);o.armR=A(-0.65,0.25)*big;o.bendR=A(1.0,-1.2);o.alL=o.alR=8;
        o.dx=e*3.2;o.rot=-e*0.05;o.legL=0.1+Math.max(0,e)*0.3;o.legR=-0.1+Math.min(0,e)*0.3;o.bob=Math.abs(Math.sin(bp*Math.PI))*1.4;o.head=e*0.08;o.mouth=Math.abs(e)>0.9;break;}
      if(sub===1){   /* variation: crouched a little, knees bouncing, fists pumping down in front in turn */
        var pmp=Math.pow(1-((bp%1)+1)%1,2),side=Math.floor(bp)%2?1:-1;
        o.bob=1.6+pmp*1.4;o.legL=0.28;o.legR=-0.28;o.dx=side*1.2;
        if(side>0){o.armL=-0.15-pmp*0.4;o.bendL=-1.3+pmp*0.8;o.alL=7-pmp;o.armR=-0.5;o.bendR=1.4;o.alR=7;}
        else{o.armR=0.15+pmp*0.4;o.bendR=1.3-pmp*0.8;o.alR=7-pmp;o.armL=0.5;o.bendL=-1.4;o.alL=7;}
        o.mouth=pmp>0.6;break;}
      /* jump on it: headband on, hands on hips, six hops on the beat turning round in a circle, then two steps and a spin */
      o.band=1;
      if(bi18<6){var hp=Math.sin(Math.min(1,f18/0.6)*Math.PI);o.dir=[0,4,1,5,2,6][bi18];o.armL=0.9;o.bendL=-1.8;o.armR=-0.9;o.bendR=1.8;o.alL=o.alR=8;o.bob=-hp*4;o.legL=0.06;o.legR=-0.06;if(hp>0.3){o.lgL=o.lgR=5.8;}}
      else if(bi18===6){var st6=Math.sin(f18*Math.PI*2);o.dir=f18<0.5?3:7;o.dx=st6*2;o.legL=Math.max(0,st6)*0.45;o.legR=Math.min(0,st6)*0.45;o.armL=0.4+st6*0.4;o.armR=-0.4+st6*0.4;o.bob=Math.abs(st6);}
      else{o.dir=[0,4,1,5,2,6,3,7][Math.min(7,Math.floor(f18*8))];o.armL=1.3;o.armR=-1.3;o.bob=-1;o.legL=0.05;o.legR=-0.05;o.mouth=true;}
      break;}
    case 17:{ /* MJ: Michael Jackson classics */
      var b17=((bp%4)+4)%4,bi17=Math.floor(b17),f17=b17-bi17;
      if(sub===0){var mw=danceBase(4,99,c,bp);for(var k17 in mw)o[k17]=mw[k17];o.forceSide=1;break;}   /* the moonwalk: always seen side on */
      if(sub===1){   /* toe stand: three easy sways side to side, then up onto the toes, knees together, and freeze for the last beat */
        if(bi17<3){var sw17=Math.sin(b17*Math.PI);o.dx=sw17*1.5;o.armL=0.35+Math.max(0,sw17)*0.4;o.armR=-0.35+Math.min(0,sw17)*0.4;o.bob=Math.abs(Math.sin(b17*Math.PI*2))*1.2;o.legL=0.1;o.legR=-0.1;}
        else{var up17=Math.min(1,f17*5);o.bob=-up17*3;o.legL=-0.06*up17;o.legR=0.06*up17;o.lgL=o.lgR=7+up17*0.8;o.armL=0.25;o.armR=-0.25;o.alL=o.alR=7;o.head=-0.15*up17;}
        break;}
      if(sub===2){   /* the lean: side on, stiff as a board, tipping forward from the heels impossibly far, holding, and back up */
        var ln=b17<1.5?Math.min(1,b17/1.2):b17<3?1:Math.max(0,1-(b17-3)/0.8);ln=ln*ln*(3-2*ln);
        var th17=ln*0.52;o.dir=1;o.forceSide=1;o.rot=th17;o.dx=Math.sin(th17)*11;o.bob=(1-Math.cos(th17))*11;o.armL=0.05;o.armR=-0.05;o.legL=0;o.legR=0;break;}   /* pivoting at the heels: shifted so the feet stay put */
      if(sub===3){   /* spin kick: a sharp kick out with an arm pointing up and across (beats 1 and 3, the other leg on 2), then on 4 a fast spin
                        round on the spot, landing facing front on the toes */
        if(bi17<3){var kk=Math.max(0,1-f17*3),side17=bi17===1?-1:1;o.legL=side17>0?kk*0.95:0.05;o.legR=side17<0?-kk*0.95:-0.05;o.armL=side17>0?2.5*Math.max(0.4,kk):0.35;o.armR=side17<0?-2.5*Math.max(0.4,kk):-0.35;o.bob=kk*-1;o.mouth=kk>0.5;}
        else{o.dir=[0,4,1,5,2,6,3,7][Math.min(7,Math.floor(f17*8))];o.armL=1.2;o.armR=-1.2;o.bob=-1;o.legL=0.05;o.legR=-0.05;if(f17>0.85){o.dir=0;o.bob=-3;o.lgL=o.lgR=7.8;}}
        break;}
      break;}
    }
    o.armL=clamp(o.armL,-3.3,3.3);o.armR=clamp(o.armR,-3.3,3.3);o.legL=clamp(o.legL,-1.2,1.2);o.legR=clamp(o.legR,-1.2,1.2);
    return o;
  }
  /* Frame tweaks from the graphics lab: nudges to a dance's pose at chosen points in its 4-beat loop, blended in
     smoothly either side. DT["style.sub"] = [{q: beat 0-4, w: how wide (beats), armL, armR, legL, legR, bob, dx, rot}] */
  /* Looks saved in the graphics lab for an asset (brightness, contrast, saturation, hue), applied as a canvas filter
     where the browser supports it (Chrome, Edge, Firefox; Safari ignores it). */
  var ADJ={};function adjLoad(){try{ADJ=JSON.parse(localStorage.getItem("uk_assetadj")||"{}")||{};}catch(e){ADJ={};}}adjLoad();
  function adjCss(key){var a=ADJ[key];if(!a)return "";var o=[];if(a.bright&&a.bright!==1)o.push("brightness("+a.bright+")");if(a.contrast&&a.contrast!==1)o.push("contrast("+a.contrast+")");if(a.sat!==undefined&&a.sat!==1)o.push("saturate("+a.sat+")");if(a.hue)o.push("hue-rotate("+a.hue+"deg)");return o.join(" ");}
  var NOADJ=false;function withAdj(key,g,fn){var f=NOADJ?"":adjCss(key);if(!f||!("filter" in g)){return fn();}var was=g.filter;g.filter=f;try{return fn();}finally{g.filter=was;}}
  /* pixel edits painted in the Graphics lab (uk_paint): {layerKey:{"x,y":"#rrggbb" | "0" (a hole)}}, coordinates local to the part */
  var PT={},PC={},POFF=false,PMIR=false,PDIR=0,PDMIR=false;/* shipped pixel edits: what this device has saved on top wins */
  PT=JSON.parse("{\"hair:12\":{\"-2,-15\":\"#7f77dd\",\"-1,-15\":\"#7f77dd\",\"0,-15\":\"#7f77dd\",\"1,-15\":\"#7f77dd\",\"2,-15\":\"#7f77dd\",\"-3,-11\":\"#7f77dd\",\"-3,-10\":\"#7f77dd\",\"-3,-9\":\"#7f77dd\",\"-3,-12\":\"#7f77dd\",\"-2,-12\":\"#7f77dd\",\"-1,-12\":\"#7f77dd\",\"0,-12\":\"#7f77dd\",\"-2,-11\":\"#7f77dd\",\"-1,-11\":\"#7f77dd\",\"0,-11\":\"#7f77dd\",\"1,-11\":\"#7f77dd\",\"2,-11\":\"#7f77dd\",\"-7,-14\":\"#7f77dd\",\"-7,-13\":\"#7f77dd\",\"-7,-12\":\"#7f77dd\",\"-7,-11\":\"#7f77dd\",\"-7,-10\":\"#7f77dd\",\"-7,-9\":\"#7f77dd\",\"-7,-8\":\"#7f77dd\",\"-7,-7\":\"#7f77dd\",\"-7,-6\":\"#7f77dd\",\"-6,-6\":\"#7f77dd\",\"-6,-7\":\"#7f77dd\",\"-6,-8\":\"#7f77dd\",\"-6,-9\":\"#7f77dd\",\"-6,-10\":\"#7f77dd\",\"-6,-11\":\"#7f77dd\",\"-6,-12\":\"#7f77dd\",\"-6,-13\":\"#7f77dd\",\"-6,-14\":\"#7f77dd\",\"-5,-13\":\"#7f77dd\",\"-5,-14\":\"#7f77dd\",\"-5,-12\":\"#7f77dd\",\"-5,-11\":\"#7f77dd\",\"-5,-10\":\"#7f77dd\",\"-5,-9\":\"#7f77dd\",\"-5,-8\":\"#7f77dd\",\"-5,-7\":\"#7f77dd\",\"-5,-6\":\"#7f77dd\",\"-4,-6\":\"#7f77dd\",\"-3,-5\":\"#7f77dd\",\"-3,-6\":\"#7f77dd\",\"-4,-7\":\"#7f77dd\",\"-4,-8\":\"#7f77dd\",\"-4,-9\":\"#7f77dd\",\"-4,-10\":\"#7f77dd\",\"-4,-11\":\"#7f77dd\",\"-4,-12\":\"#7f77dd\",\"-4,-13\":\"#7f77dd\",\"-3,-13\":\"#7f77dd\",\"-2,-10\":\"#7f77dd\",\"-2,-9\":\"#7f77dd\",\"-3,-8\":\"#7f77dd\",\"-3,-7\":\"#7f77dd\",\"-2,-8\":\"#7f77dd\",\"-2,-7\":\"#7f77dd\",\"-2,-6\":\"#7f77dd\",\"-1,-10\":\"#7f77dd\",\"-1,-9\":\"#7f77dd\",\"-1,-8\":\"#7f77dd\",\"-1,-7\":\"#7f77dd\",\"-1,-6\":\"#7f77dd\",\"0,-10\":\"#7f77dd\",\"0,-9\":\"#7f77dd\",\"0,-8\":\"#7f77dd\"},\"hair:3\":{\"4,-7\":\"#1f8fbf\"},\"hair:5\":{\"-8,-13\":\"#120d1e\",\"7,-13\":\"#120d1e\",\"-6,-22\":\"#120d1e\",\"-5,-22\":\"#120d1e\",\"-4,-22\":\"#120d1e\",\"-3,-22\":\"#120d1e\",\"-2,-22\":\"#120d1e\",\"-1,-22\":\"#120d1e\",\"0,-22\":\"#120d1e\",\"1,-22\":\"#120d1e\",\"2,-22\":\"#120d1e\",\"3,-22\":\"#120d1e\",\"4,-22\":\"#120d1e\",\"5,-22\":\"#120d1e\",\"-7,-21\":\"#120d1e\",\"-8,-20\":\"#120d1e\",\"6,-21\":\"#120d1e\",\"7,-20\":\"#120d1e\",\"-5,-21\":\"#4a9be8\",\"-4,-21\":\"#4a9be8\",\"-3,-21\":\"#4a9be8\",\"-2,-21\":\"#4a9be8\",\"-1,-21\":\"#4a9be8\",\"0,-21\":\"#4a9be8\",\"1,-21\":\"#4a9be8\",\"2,-21\":\"#4a9be8\",\"3,-21\":\"#4a9be8\",\"4,-21\":\"#4a9be8\",\"5,-21\":\"#4a9be8\",\"-6,-21\":\"#4a9be8\"},\"hair:6\":{\"-4,-11\":\"0\",\"-5,-11\":\"0\",\"-6,-11\":\"0\",\"-5,-10\":\"0\",\"-6,-12\":\"0\",\"6,-14\":\"0\",\"6,-13\":\"#120d1e\",\"6,-12\":\"#120d1e\",\"6,-11\":\"#120d1e\",\"7,-11\":\"0\",\"7,-12\":\"0\",\"7,-13\":\"0\",\"7,-10\":\"0\",\"7,-9\":\"0\",\"7,-8\":\"0\",\"7,-7\":\"0\",\"6,-7\":\"0\",\"6,-8\":\"0\",\"6,-9\":\"#120d1e\",\"6,-10\":\"#120d1e\",\"-5,-12\":\"0\",\"-2,-13\":\"#120d1e\",\"1,-13\":\"#120d1e\",\"-1,-13\":\"#120d1e\",\"0,-13\":\"#120d1e\",\"2,-12\":\"0\",\"3,-11\":\"0\",\"2,-13\":\"#120d1e\",\"4,-11\":\"#120d1e\",\"5,-7\":\"0\",\"-3,-13\":\"#120d1e\",\"-4,-13\":\"#120d1e\",\"-5,-13\":\"#120d1e\",\"1,-15\":\"#4a9be8\",\"2,-15\":\"#4a9be8\",\"4,-15\":\"#120d1e\",\"3,-15\":\"#4a9be8\",\"5,-9\":\"#120d1e\",\"5,-8\":\"0\",\"1,-16\":\"#120d1e\",\"2,-16\":\"#120d1e\",\"3,-16\":\"#120d1e\",\"4,-16\":\"0\"},\"hat:15\":{\"-6,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"-4,-17\":\"#3a3650\",\"-3,-17\":\"#6a6684\",\"-2,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"1,-17\":\"#a8a4c0\",\"2,-17\":\"#6a6684\",\"3,-17\":\"#3a3650\",\"4,-17\":\"#111018\",\"5,-17\":\"#111018\",\"-7,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-4,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-2,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"1,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"3,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"6,-16\":\"#111018\",\"-7,-15\":\"#111018\",\"-6,-15\":\"#6a6684\",\"-5,-15\":\"#3a3650\",\"-4,-15\":\"#a8a4c0\",\"-3,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-1,-15\":\"#6a6684\",\"0,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"2,-15\":\"#6a6684\",\"3,-15\":\"#a8a4c0\",\"4,-15\":\"#3a3650\",\"5,-15\":\"#6a6684\",\"6,-15\":\"#111018\",\"-7,-14\":\"#111018\",\"-6,-14\":\"#3a3650\",\"-5,-14\":\"#6a6684\",\"-4,-14\":\"#a8a4c0\",\"-3,-14\":\"#a8a4c0\",\"-2,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"1,-14\":\"#6a6684\",\"2,-14\":\"#a8a4c0\",\"3,-14\":\"#a8a4c0\",\"4,-14\":\"#6a6684\",\"5,-14\":\"#3a3650\",\"6,-14\":\"#111018\",\"-7,-13\":\"0\",\"-6,-13\":\"#111018\",\"-5,-13\":\"#111018\",\"-4,-13\":\"#6a6684\",\"-3,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"2,-13\":\"#a8a4c0\",\"3,-13\":\"#6a6684\",\"4,-13\":\"#111018\",\"5,-13\":\"#111018\",\"-6,-12\":\"0\",\"-5,-12\":\"0\",\"-4,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"1,-12\":\"#111018\",\"2,-12\":\"#111018\",\"3,-12\":\"#111018\",\"-6,-18\":\"#111018\",\"-5,-18\":\"#111018\",\"-4,-18\":\"#3a3650\",\"-3,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"2,-18\":\"#a8a4c0\",\"3,-18\":\"#3a3650\",\"4,-18\":\"#e8e8f0\",\"5,-18\":\"#111018\",\"6,-17\":\"#111018\",\"-7,-17\":\"#111018\",\"-2,-19\":\"#a8a4c0\",\"-1,-19\":\"#ffffff\",\"0,-19\":\"#ffffff\",\"1,-19\":\"#a8a4c0\",\"2,-19\":\"#6a6684\",\"-3,-19\":\"#6a6684\",\"3,-19\":\"#111018\",\"-4,-19\":\"#111018\",\"4,-19\":\"#e8e8f0\",\"-5,-19\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-20\":\"#ffffff\",\"0,-20\":\"#ffffff\",\"5,-19\":\"#a8a4c0\",\"5,-20\":\"#e8e8f0\",\"4,-20\":\"#111018\",\"5,-21\":\"#111018\",\"6,-21\":\"#111018\",\"6,-20\":\"#111018\",\"6,-19\":\"#111018\",\"@\":\"0,1\"},\"hat:15|d0\":{\"-6,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"-4,-17\":\"#3a3650\",\"-3,-17\":\"#6a6684\",\"-2,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"1,-17\":\"#a8a4c0\",\"2,-17\":\"#6a6684\",\"3,-17\":\"#3a3650\",\"4,-17\":\"#111018\",\"5,-17\":\"#111018\",\"-7,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-4,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-2,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"1,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"3,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"6,-16\":\"#111018\",\"-7,-15\":\"#111018\",\"-6,-15\":\"#6a6684\",\"-5,-15\":\"#3a3650\",\"-4,-15\":\"#a8a4c0\",\"-3,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-1,-15\":\"#6a6684\",\"0,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"2,-15\":\"#6a6684\",\"3,-15\":\"#a8a4c0\",\"4,-15\":\"#3a3650\",\"5,-15\":\"#6a6684\",\"6,-15\":\"#111018\",\"-7,-14\":\"#111018\",\"-6,-14\":\"#3a3650\",\"-5,-14\":\"#6a6684\",\"-4,-14\":\"#a8a4c0\",\"-3,-14\":\"#a8a4c0\",\"-2,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"1,-14\":\"#6a6684\",\"2,-14\":\"#a8a4c0\",\"3,-14\":\"#a8a4c0\",\"4,-14\":\"#6a6684\",\"5,-14\":\"#3a3650\",\"6,-14\":\"#111018\",\"-7,-13\":\"0\",\"-6,-13\":\"#111018\",\"-5,-13\":\"#111018\",\"-4,-13\":\"#6a6684\",\"-3,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"2,-13\":\"#a8a4c0\",\"3,-13\":\"#6a6684\",\"4,-13\":\"#111018\",\"5,-13\":\"#111018\",\"-6,-12\":\"0\",\"-5,-12\":\"0\",\"-4,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"1,-12\":\"#111018\",\"2,-12\":\"#111018\",\"3,-12\":\"#111018\",\"-6,-18\":\"#111018\",\"-5,-18\":\"#111018\",\"-4,-18\":\"#3a3650\",\"-3,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"2,-18\":\"#a8a4c0\",\"3,-18\":\"#111018\",\"6,-17\":\"#111018\",\"-7,-17\":\"#111018\",\"-2,-19\":\"#a8a4c0\",\"-1,-19\":\"#ffffff\",\"0,-19\":\"#ffffff\",\"1,-19\":\"#a8a4c0\",\"2,-19\":\"#6a6684\",\"-3,-19\":\"#6a6684\",\"3,-19\":\"#111018\",\"-4,-19\":\"#111018\",\"-5,-19\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-20\":\"#ffffff\",\"0,-20\":\"#ffffff\",\"4,-18\":\"#e8e8f0\",\"3,-20\":\"#111018\",\"4,-19\":\"#e8e8f0\",\"5,-20\":\"#e8e8f0\",\"5,-19\":\"#a8a4c0\",\"5,-18\":\"#111018\",\"6,-19\":\"#111018\",\"6,-20\":\"#111018\",\"4,-20\":\"#111018\",\"5,-21\":\"#111018\",\"6,-21\":\"#111018\"},\"hat:15|d4\":{\"-6,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"-4,-17\":\"#3a3650\",\"-3,-17\":\"#6a6684\",\"-2,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"1,-17\":\"#a8a4c0\",\"2,-17\":\"#6a6684\",\"3,-17\":\"#3a3650\",\"4,-17\":\"#111018\",\"5,-17\":\"#111018\",\"-7,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-4,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-2,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"1,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"3,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"6,-16\":\"#111018\",\"-7,-15\":\"#111018\",\"-6,-15\":\"#6a6684\",\"-5,-15\":\"#3a3650\",\"-4,-15\":\"#a8a4c0\",\"-3,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-1,-15\":\"#6a6684\",\"0,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"2,-15\":\"#6a6684\",\"3,-15\":\"#a8a4c0\",\"4,-15\":\"#3a3650\",\"5,-15\":\"#6a6684\",\"6,-15\":\"#111018\",\"-7,-14\":\"#111018\",\"-6,-14\":\"#3a3650\",\"-5,-14\":\"#6a6684\",\"-4,-14\":\"#a8a4c0\",\"-3,-14\":\"#a8a4c0\",\"-2,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"1,-14\":\"#6a6684\",\"2,-14\":\"#a8a4c0\",\"3,-14\":\"#a8a4c0\",\"4,-14\":\"#6a6684\",\"5,-14\":\"#3a3650\",\"6,-14\":\"#111018\",\"-7,-13\":\"0\",\"-6,-13\":\"#111018\",\"-5,-13\":\"#111018\",\"-4,-13\":\"#6a6684\",\"-3,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"2,-13\":\"#a8a4c0\",\"3,-13\":\"#6a6684\",\"4,-13\":\"#111018\",\"5,-13\":\"#111018\",\"-6,-12\":\"0\",\"-5,-12\":\"0\",\"-4,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"1,-12\":\"#111018\",\"2,-12\":\"#111018\",\"3,-12\":\"#111018\",\"-6,-18\":\"#111018\",\"-5,-18\":\"#111018\",\"-4,-18\":\"#3a3650\",\"-3,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"2,-18\":\"#a8a4c0\",\"3,-18\":\"#3a3650\",\"6,-17\":\"#111018\",\"-7,-17\":\"#111018\",\"-2,-19\":\"#a8a4c0\",\"-1,-19\":\"#ffffff\",\"0,-19\":\"#ffffff\",\"1,-19\":\"#a8a4c0\",\"2,-19\":\"#6a6684\",\"-3,-19\":\"#6a6684\",\"3,-19\":\"#111018\",\"-4,-19\":\"#111018\",\"-5,-19\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-20\":\"#ffffff\",\"0,-20\":\"#ffffff\",\"4,-18\":\"#111018\",\"3,-20\":\"#111018\",\"2,-21\":\"#e8e8f0\",\"3,-22\":\"#e8e8f0\",\"3,-21\":\"#a8a4c0\",\"4,-21\":\"#111018\",\"4,-22\":\"#111018\",\"2,-22\":\"#111018\",\"3,-23\":\"#111018\",\"4,-23\":\"#111018\",\"1,-21\":\"#111018\"},\"hat:15|d7\":{\"-6,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"-4,-17\":\"#3a3650\",\"-3,-17\":\"#6a6684\",\"-2,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"1,-17\":\"#a8a4c0\",\"2,-17\":\"#6a6684\",\"3,-17\":\"#3a3650\",\"4,-17\":\"#111018\",\"5,-17\":\"#111018\",\"-7,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-4,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-2,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"1,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"3,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"6,-16\":\"#111018\",\"-7,-15\":\"#111018\",\"-6,-15\":\"#6a6684\",\"-5,-15\":\"#3a3650\",\"-4,-15\":\"#a8a4c0\",\"-3,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-1,-15\":\"#6a6684\",\"0,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"2,-15\":\"#6a6684\",\"3,-15\":\"#a8a4c0\",\"4,-15\":\"#3a3650\",\"5,-15\":\"#6a6684\",\"6,-15\":\"#111018\",\"-7,-14\":\"#111018\",\"-6,-14\":\"#3a3650\",\"-5,-14\":\"#6a6684\",\"-4,-14\":\"#a8a4c0\",\"-3,-14\":\"#a8a4c0\",\"-2,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"1,-14\":\"#6a6684\",\"2,-14\":\"#a8a4c0\",\"3,-14\":\"#a8a4c0\",\"4,-14\":\"#6a6684\",\"5,-14\":\"#3a3650\",\"6,-14\":\"#111018\",\"-7,-13\":\"0\",\"-6,-13\":\"#111018\",\"-5,-13\":\"#111018\",\"-4,-13\":\"#6a6684\",\"-3,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"2,-13\":\"#a8a4c0\",\"3,-13\":\"#6a6684\",\"4,-13\":\"#111018\",\"5,-13\":\"#111018\",\"-6,-12\":\"0\",\"-5,-12\":\"0\",\"-4,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"1,-12\":\"#111018\",\"2,-12\":\"#111018\",\"3,-12\":\"#111018\",\"-6,-18\":\"#111018\",\"-5,-18\":\"#111018\",\"-4,-18\":\"#3a3650\",\"-3,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"2,-18\":\"#111018\",\"3,-18\":\"#e8e8f0\",\"6,-17\":\"#111018\",\"-7,-17\":\"#111018\",\"-2,-19\":\"#a8a4c0\",\"-1,-19\":\"#ffffff\",\"0,-19\":\"#ffffff\",\"1,-19\":\"#a8a4c0\",\"2,-19\":\"#111018\",\"-3,-19\":\"#6a6684\",\"3,-19\":\"#e8e8f0\",\"-4,-19\":\"#111018\",\"-5,-19\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-20\":\"#ffffff\",\"0,-20\":\"#ffffff\",\"4,-18\":\"#111018\",\"3,-20\":\"#111018\",\"4,-20\":\"#e8e8f0\",\"4,-19\":\"#a8a4c0\",\"5,-19\":\"#111018\",\"5,-20\":\"#111018\",\"4,-21\":\"#111018\",\"5,-21\":\"#111018\"},\"hat:15|d1\":{\"-4,-17\":\"#111018\",\"-3,-17\":\"#3a3650\",\"-2,-17\":\"#6a6684\",\"-1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"1,-17\":\"#a8a4c0\",\"2,-17\":\"#6a6684\",\"3,-17\":\"#111018\",\"4,-17\":\"#111018\",\"-5,-16\":\"#111018\",\"-4,-16\":\"#6a6684\",\"-3,-16\":\"#6a6684\",\"-2,-16\":\"#3a3650\",\"-1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"1,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"3,-16\":\"#111018\",\"4,-16\":\"#6a6684\",\"5,-16\":\"#111018\",\"-5,-15\":\"#111018\",\"-4,-15\":\"#6a6684\",\"-3,-15\":\"#a8a4c0\",\"-2,-15\":\"#6a6684\",\"-1,-15\":\"#3a3650\",\"0,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"2,-15\":\"#6a6684\",\"3,-15\":\"#3a3650\",\"4,-15\":\"#6a6684\",\"5,-15\":\"#111018\",\"-5,-14\":\"#111018\",\"-4,-14\":\"#3a3650\",\"-3,-14\":\"#a8a4c0\",\"-2,-14\":\"#a8a4c0\",\"-1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"1,-14\":\"#6a6684\",\"2,-14\":\"#a8a4c0\",\"3,-14\":\"#6a6684\",\"4,-14\":\"#3a3650\",\"5,-14\":\"#111018\",\"-5,-13\":\"0\",\"-4,-13\":\"#111018\",\"-3,-13\":\"#6a6684\",\"-2,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"2,-13\":\"#a8a4c0\",\"3,-13\":\"#111018\",\"4,-13\":\"#111018\",\"-4,-12\":\"0\",\"-3,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"1,-12\":\"#111018\",\"2,-12\":\"#111018\",\"3,-12\":\"#111018\",\"-4,-18\":\"#111018\",\"-3,-18\":\"#3a3650\",\"-2,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"2,-18\":\"#a8a4c0\",\"3,-18\":\"#111018\",\"5,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"-1,-19\":\"#a8a4c0\",\"0,-19\":\"#ffffff\",\"1,-19\":\"#a8a4c0\",\"2,-19\":\"#6a6684\",\"-2,-19\":\"#6a6684\",\"3,-19\":\"#111018\",\"-3,-19\":\"#111018\",\"-2,-20\":\"#111018\",\"-1,-20\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"0,-21\":\"#111018\",\"0,-20\":\"#ffffff\",\"3,-20\":\"#111018\",\"-1,-22\":\"#e8e8f0\",\"-1,-21\":\"#a8a4c0\",\"-2,-21\":\"#111018\",\"-2,-22\":\"#111018\",\"0,-22\":\"#111018\",\"-1,-23\":\"#111018\",\"-2,-23\":\"#111018\",\"1,-21\":\"#111018\"},\"hat:15|d3\":{\"3,-17\":\"#111018\",\"2,-17\":\"#3a3650\",\"1,-17\":\"#6a6684\",\"0,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"-2,-17\":\"#a8a4c0\",\"-3,-17\":\"#6a6684\",\"-4,-17\":\"#111018\",\"-5,-17\":\"#111018\",\"4,-16\":\"#111018\",\"3,-16\":\"#6a6684\",\"2,-16\":\"#6a6684\",\"1,-16\":\"#3a3650\",\"0,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"-2,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-4,-16\":\"#111018\",\"-5,-16\":\"#6a6684\",\"-6,-16\":\"#111018\",\"4,-15\":\"#111018\",\"3,-15\":\"#6a6684\",\"2,-15\":\"#a8a4c0\",\"1,-15\":\"#6a6684\",\"0,-15\":\"#3a3650\",\"-1,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-3,-15\":\"#6a6684\",\"-4,-15\":\"#3a3650\",\"-5,-15\":\"#6a6684\",\"-6,-15\":\"#111018\",\"4,-14\":\"#111018\",\"3,-14\":\"#3a3650\",\"2,-14\":\"#a8a4c0\",\"1,-14\":\"#a8a4c0\",\"0,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"-2,-14\":\"#6a6684\",\"-3,-14\":\"#a8a4c0\",\"-4,-14\":\"#6a6684\",\"-5,-14\":\"#3a3650\",\"-6,-14\":\"#111018\",\"4,-13\":\"0\",\"3,-13\":\"#111018\",\"2,-13\":\"#6a6684\",\"1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-3,-13\":\"#a8a4c0\",\"-4,-13\":\"#111018\",\"-5,-13\":\"#111018\",\"3,-12\":\"0\",\"2,-12\":\"#111018\",\"1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-4,-12\":\"#111018\",\"3,-18\":\"#111018\",\"2,-18\":\"#3a3650\",\"1,-18\":\"#a8a4c0\",\"0,-18\":\"#111018\",\"-1,-18\":\"#e8e8f0\",\"-2,-18\":\"#111018\",\"-3,-18\":\"#a8a4c0\",\"-4,-18\":\"#111018\",\"-6,-17\":\"#111018\",\"4,-17\":\"#111018\",\"0,-19\":\"#a8a4c0\",\"-1,-19\":\"#e8e8f0\",\"-2,-19\":\"#111018\",\"-3,-19\":\"#6a6684\",\"1,-19\":\"#111018\",\"-4,-19\":\"#111018\",\"2,-19\":\"#111018\",\"1,-20\":\"#111018\",\"0,-20\":\"#e8e8f0\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"-1,-21\":\"#111018\",\"-1,-20\":\"#111018\",\"-4,-20\":\"#111018\",\"0,-21\":\"#111018\",\"1,-21\":\"#111018\"},\"hat:15|d2\":{\"5,-17\":\"#111018\",\"4,-17\":\"#111018\",\"3,-17\":\"#3a3650\",\"2,-17\":\"#6a6684\",\"1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"-2,-17\":\"#a8a4c0\",\"-3,-17\":\"#6a6684\",\"-4,-17\":\"#3a3650\",\"-5,-17\":\"#111018\",\"-6,-17\":\"#111018\",\"6,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"3,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"-2,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-4,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-7,-16\":\"#111018\",\"6,-15\":\"#111018\",\"5,-15\":\"#6a6684\",\"4,-15\":\"#3a3650\",\"3,-15\":\"#a8a4c0\",\"2,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"0,-15\":\"#6a6684\",\"-1,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-3,-15\":\"#6a6684\",\"-4,-15\":\"#a8a4c0\",\"-5,-15\":\"#3a3650\",\"-6,-15\":\"#6a6684\",\"-7,-15\":\"#111018\",\"6,-14\":\"#111018\",\"5,-14\":\"#3a3650\",\"4,-14\":\"#6a6684\",\"3,-14\":\"#a8a4c0\",\"2,-14\":\"#a8a4c0\",\"1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"-2,-14\":\"#6a6684\",\"-3,-14\":\"#a8a4c0\",\"-4,-14\":\"#a8a4c0\",\"-5,-14\":\"#6a6684\",\"-6,-14\":\"#3a3650\",\"-7,-14\":\"#111018\",\"6,-13\":\"0\",\"5,-13\":\"#111018\",\"4,-13\":\"#111018\",\"3,-13\":\"#6a6684\",\"2,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-3,-13\":\"#a8a4c0\",\"-4,-13\":\"#6a6684\",\"-5,-13\":\"#111018\",\"-6,-13\":\"#111018\",\"5,-12\":\"0\",\"4,-12\":\"0\",\"3,-12\":\"#111018\",\"2,-12\":\"#111018\",\"1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-4,-12\":\"#111018\",\"5,-18\":\"#111018\",\"4,-18\":\"#111018\",\"3,-18\":\"#3a3650\",\"2,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-3,-18\":\"#a8a4c0\",\"-4,-18\":\"#111018\",\"-7,-17\":\"#111018\",\"6,-17\":\"#111018\",\"1,-19\":\"#a8a4c0\",\"0,-19\":\"#a8a4c0\",\"-1,-19\":\"#a8a4c0\",\"-2,-19\":\"#a8a4c0\",\"-3,-19\":\"#6a6684\",\"2,-19\":\"#6a6684\",\"-4,-19\":\"#111018\",\"3,-19\":\"#111018\",\"4,-19\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-20\":\"#a8a4c0\",\"-1,-20\":\"#a8a4c0\",\"-5,-18\":\"#e8e8f0\",\"-4,-20\":\"#111018\",\"-5,-19\":\"#e8e8f0\",\"-6,-20\":\"#e8e8f0\",\"-6,-19\":\"#a8a4c0\",\"-6,-18\":\"#111018\",\"-7,-19\":\"#111018\",\"-7,-20\":\"#111018\",\"-5,-20\":\"#111018\",\"-6,-21\":\"#111018\",\"-7,-21\":\"#111018\"},\"hat:15|d5\":{\"5,-17\":\"#111018\",\"4,-17\":\"#111018\",\"3,-17\":\"#3a3650\",\"2,-17\":\"#6a6684\",\"1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"-2,-17\":\"#a8a4c0\",\"-3,-17\":\"#6a6684\",\"-4,-17\":\"#3a3650\",\"-5,-17\":\"#111018\",\"-6,-17\":\"#111018\",\"6,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"3,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"-2,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-4,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-7,-16\":\"#111018\",\"6,-15\":\"#111018\",\"5,-15\":\"#6a6684\",\"4,-15\":\"#3a3650\",\"3,-15\":\"#a8a4c0\",\"2,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"0,-15\":\"#6a6684\",\"-1,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-3,-15\":\"#6a6684\",\"-4,-15\":\"#a8a4c0\",\"-5,-15\":\"#3a3650\",\"-6,-15\":\"#6a6684\",\"-7,-15\":\"#111018\",\"6,-14\":\"#111018\",\"5,-14\":\"#3a3650\",\"4,-14\":\"#6a6684\",\"3,-14\":\"#a8a4c0\",\"2,-14\":\"#a8a4c0\",\"1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"-2,-14\":\"#6a6684\",\"-3,-14\":\"#a8a4c0\",\"-4,-14\":\"#a8a4c0\",\"-5,-14\":\"#6a6684\",\"-6,-14\":\"#3a3650\",\"-7,-14\":\"#111018\",\"6,-13\":\"0\",\"5,-13\":\"#111018\",\"4,-13\":\"#111018\",\"3,-13\":\"#6a6684\",\"2,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-3,-13\":\"#a8a4c0\",\"-4,-13\":\"#6a6684\",\"-5,-13\":\"#111018\",\"-6,-13\":\"#111018\",\"5,-12\":\"0\",\"4,-12\":\"0\",\"3,-12\":\"#111018\",\"2,-12\":\"#111018\",\"1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-4,-12\":\"#111018\",\"5,-18\":\"#111018\",\"4,-18\":\"#111018\",\"3,-18\":\"#3a3650\",\"2,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"-2,-18\":\"#a8a4c0\",\"-3,-18\":\"#a8a4c0\",\"-4,-18\":\"#3a3650\",\"-7,-17\":\"#111018\",\"6,-17\":\"#111018\",\"1,-19\":\"#a8a4c0\",\"0,-19\":\"#a8a4c0\",\"-1,-19\":\"#a8a4c0\",\"-2,-19\":\"#a8a4c0\",\"-3,-19\":\"#6a6684\",\"2,-19\":\"#6a6684\",\"-4,-19\":\"#111018\",\"3,-19\":\"#111018\",\"4,-19\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-20\":\"#a8a4c0\",\"-1,-20\":\"#a8a4c0\",\"-5,-18\":\"#111018\",\"-4,-20\":\"#111018\",\"-3,-21\":\"#e8e8f0\",\"-4,-22\":\"#e8e8f0\",\"-4,-21\":\"#a8a4c0\",\"-5,-21\":\"#111018\",\"-5,-22\":\"#111018\",\"-3,-22\":\"#111018\",\"-4,-23\":\"#111018\",\"-5,-23\":\"#111018\",\"-2,-21\":\"#111018\"},\"hat:15|d6\":{\"5,-17\":\"#111018\",\"4,-17\":\"#111018\",\"3,-17\":\"#3a3650\",\"2,-17\":\"#6a6684\",\"1,-17\":\"#a8a4c0\",\"0,-17\":\"#a8a4c0\",\"-1,-17\":\"#a8a4c0\",\"-2,-17\":\"#a8a4c0\",\"-3,-17\":\"#6a6684\",\"-4,-17\":\"#3a3650\",\"-5,-17\":\"#111018\",\"-6,-17\":\"#111018\",\"6,-16\":\"#111018\",\"5,-16\":\"#6a6684\",\"4,-16\":\"#111018\",\"3,-16\":\"#6a6684\",\"2,-16\":\"#3a3650\",\"1,-16\":\"#6a6684\",\"0,-16\":\"#6a6684\",\"-1,-16\":\"#6a6684\",\"-2,-16\":\"#6a6684\",\"-3,-16\":\"#3a3650\",\"-4,-16\":\"#6a6684\",\"-5,-16\":\"#111018\",\"-6,-16\":\"#6a6684\",\"-7,-16\":\"#111018\",\"6,-15\":\"#111018\",\"5,-15\":\"#6a6684\",\"4,-15\":\"#3a3650\",\"3,-15\":\"#a8a4c0\",\"2,-15\":\"#6a6684\",\"1,-15\":\"#3a3650\",\"0,-15\":\"#6a6684\",\"-1,-15\":\"#6a6684\",\"-2,-15\":\"#3a3650\",\"-3,-15\":\"#6a6684\",\"-4,-15\":\"#a8a4c0\",\"-5,-15\":\"#3a3650\",\"-6,-15\":\"#6a6684\",\"-7,-15\":\"#111018\",\"6,-14\":\"#111018\",\"5,-14\":\"#3a3650\",\"4,-14\":\"#6a6684\",\"3,-14\":\"#a8a4c0\",\"2,-14\":\"#a8a4c0\",\"1,-14\":\"#6a6684\",\"0,-14\":\"#6a6684\",\"-1,-14\":\"#6a6684\",\"-2,-14\":\"#6a6684\",\"-3,-14\":\"#a8a4c0\",\"-4,-14\":\"#a8a4c0\",\"-5,-14\":\"#6a6684\",\"-6,-14\":\"#3a3650\",\"-7,-14\":\"#111018\",\"6,-13\":\"0\",\"5,-13\":\"#111018\",\"4,-13\":\"#111018\",\"3,-13\":\"#6a6684\",\"2,-13\":\"#a8a4c0\",\"1,-13\":\"#a8a4c0\",\"0,-13\":\"#a8a4c0\",\"-1,-13\":\"#a8a4c0\",\"-2,-13\":\"#a8a4c0\",\"-3,-13\":\"#a8a4c0\",\"-4,-13\":\"#6a6684\",\"-5,-13\":\"#111018\",\"-6,-13\":\"#111018\",\"5,-12\":\"0\",\"4,-12\":\"0\",\"3,-12\":\"#111018\",\"2,-12\":\"#111018\",\"1,-12\":\"#111018\",\"0,-12\":\"#111018\",\"-1,-12\":\"#111018\",\"-2,-12\":\"#111018\",\"-3,-12\":\"#111018\",\"-4,-12\":\"#111018\",\"5,-18\":\"#111018\",\"4,-18\":\"#111018\",\"3,-18\":\"#3a3650\",\"2,-18\":\"#a8a4c0\",\"1,-18\":\"#a8a4c0\",\"0,-18\":\"#a8a4c0\",\"-1,-18\":\"#a8a4c0\",\"-2,-18\":\"#111018\",\"-3,-18\":\"#e8e8f0\",\"-4,-18\":\"#111018\",\"-7,-17\":\"#111018\",\"6,-17\":\"#111018\",\"1,-19\":\"#a8a4c0\",\"0,-19\":\"#a8a4c0\",\"-1,-19\":\"#a8a4c0\",\"-2,-19\":\"#111018\",\"-3,-19\":\"#e8e8f0\",\"2,-19\":\"#6a6684\",\"-4,-19\":\"#a8a4c0\",\"3,-19\":\"#111018\",\"4,-19\":\"#111018\",\"2,-20\":\"#111018\",\"1,-20\":\"#111018\",\"-3,-20\":\"#111018\",\"-2,-20\":\"#111018\",\"0,-21\":\"#111018\",\"-1,-21\":\"#111018\",\"0,-20\":\"#a8a4c0\",\"-1,-20\":\"#a8a4c0\",\"-5,-18\":\"#111018\",\"-4,-20\":\"#e8e8f0\",\"-5,-19\":\"#111018\",\"-5,-20\":\"#111018\",\"-4,-21\":\"#111018\",\"-5,-21\":\"#111018\"}}");
  /* test hairs from Assets/Hair (testhair1-3.png, 20 x 22 in the lab's hair frame): magenta shades follow each player's hair colour */
  (function(){var TH={"hair:32":{"-5,-18":"#120d1e","-4,-18":"#120d1e","-1,-18":"#120d1e","0,-18":"#120d1e","3,-18":"#120d1e","4,-18":"#120d1e","-6,-17":"#120d1e","-5,-17":"@h0.51","-4,-17":"@h0","-3,-17":"#120d1e","-2,-17":"#120d1e","-1,-17":"@h0.51","0,-17":"@h0","1,-17":"#120d1e","2,-17":"#120d1e","3,-17":"@h0.51","4,-17":"@h0","5,-17":"#120d1e","-6,-16":"#120d1e","-5,-16":"@h0.51","-4,-16":"@h0.51","-3,-16":"@h-0.3","-2,-16":"@h-0.3","-1,-16":"@h0.51","0,-16":"@h0.51","1,-16":"@h-0.3","2,-16":"@h-0.3","3,-16":"@h0.51","4,-16":"@h0.51","5,-16":"#120d1e","-6,-15":"#120d1e","-5,-15":"@h0","-4,-15":"@h0","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0","0,-15":"@h0","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"@h0","4,-15":"@h0","5,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0","-3,-14":"@h0","-2,-14":"@h0","-1,-14":"@h0","0,-14":"@h0","1,-14":"@h0","2,-14":"@h0","3,-14":"@h0","4,-14":"@h0","5,-14":"#120d1e","-6,-13":"#120d1e","-5,-13":"@h-0.3","-4,-13":"@h0","-3,-13":"@h0","-2,-13":"@h0","-1,-13":"@h0","0,-13":"@h0","1,-13":"@h0","2,-13":"@h0","3,-13":"@h0","4,-13":"@h-0.3","5,-13":"#120d1e","-6,-12":"#120d1e","-5,-12":"@h-0.3","4,-12":"@h-0.3","5,-12":"#120d1e","-6,-11":"#120d1e","-5,-11":"@h-0.3","4,-11":"@h-0.3","5,-11":"#120d1e","!":1},"hair:33":{"-3,-16":"#000000","-2,-16":"#000000","-1,-16":"#000000","0,-16":"#000000","1,-16":"#000000","2,-16":"#000000","-5,-15":"#000000","-4,-15":"#000000","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0","0,-15":"@h0","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"#000000","4,-15":"#000000","-6,-14":"#000000","-5,-14":"@h-0.3","-4,-14":"@h0","-3,-14":"@h0","-2,-14":"@h0","-1,-14":"@h0","0,-14":"@h0","1,-14":"@h0","2,-14":"@h0","3,-14":"@h0","4,-14":"@h-0.3","5,-14":"#000000","-7,-13":"#000000","-6,-13":"@h-0.3","-5,-13":"@h0","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0","5,-13":"@h-0.3","6,-13":"#000000","-7,-12":"#000000","-6,-12":"@h0","-5,-12":"@h-0.3","4,-12":"@h-0.3","5,-12":"@h0","6,-12":"#000000","-7,-11":"#000000","-6,-11":"@h-0.3","5,-11":"@h-0.3","6,-11":"#000000","!":1},"hair:34":{"-2,-20":"#120d1e","-1,-20":"#120d1e","0,-20":"#120d1e","1,-20":"#120d1e","-4,-19":"#120d1e","-3,-19":"#120d1e","-2,-19":"@h-0.3","-1,-19":"@h0.51","0,-19":"@h0.51","1,-19":"@h-0.3","2,-19":"#120d1e","3,-19":"#120d1e","-5,-18":"#120d1e","-4,-18":"@h-0.3","-3,-18":"@h0.51","-2,-18":"@h0.51","-1,-18":"@h0.51","0,-18":"@h0.51","1,-18":"@h0.51","2,-18":"@h0.51","3,-18":"@h-0.3","4,-18":"#120d1e","-6,-17":"#120d1e","-5,-17":"@h0","-4,-17":"@h0.51","-3,-17":"@h0.51","-2,-17":"@h0.51","-1,-17":"@h0.51","0,-17":"@h0.51","1,-17":"@h0.51","2,-17":"@h0.51","3,-17":"@h0.51","4,-17":"@h0","5,-17":"#120d1e","-7,-16":"#120d1e","-6,-16":"@h0","-5,-16":"@h0.51","-4,-16":"@h0.51","-3,-16":"@h0","-2,-16":"@h0","-1,-16":"@h0","0,-16":"@h0","1,-16":"@h0","2,-16":"@h0","3,-16":"@h0.51","4,-16":"@h0.51","5,-16":"@h0","6,-16":"#120d1e","-8,-15":"#120d1e","-7,-15":"@h-0.3","-6,-15":"@h0.51","-5,-15":"@h0.51","-4,-15":"@h0","-3,-15":"@h0","-2,-15":"@h0","-1,-15":"@h0","0,-15":"@h0","1,-15":"@h0","2,-15":"@h0","3,-15":"@h0","4,-15":"@h0.51","5,-15":"@h0.51","6,-15":"@h0","7,-15":"#120d1e","-8,-14":"#120d1e","-7,-14":"@h0.51","-6,-14":"@h0.51","-5,-14":"@h-0.3","-4,-14":"@h0","3,-14":"@h0","4,-14":"@h-0.3","5,-14":"@h0.51","6,-14":"@h0.51","7,-14":"#120d1e","-8,-13":"#120d1e","-7,-13":"@h0.51","-6,-13":"@h0","5,-13":"@h0","6,-13":"@h0.51","7,-13":"#120d1e","-8,-12":"#120d1e","-7,-12":"@h0","-6,-12":"@h0","5,-12":"@h0","6,-12":"@h0","7,-12":"#120d1e","-8,-11":"#120d1e","-7,-11":"@h0","-6,-11":"@h0","5,-11":"@h0","6,-11":"@h0","7,-11":"#120d1e","-8,-10":"#120d1e","-7,-10":"@h0","-6,-10":"@h0","5,-10":"@h0","6,-10":"@h0","7,-10":"#120d1e","-8,-9":"#120d1e","-7,-9":"@h0","-6,-9":"@h0","5,-9":"@h0","6,-9":"@h0","7,-9":"#120d1e","-8,-8":"#120d1e","-7,-8":"@h0","-6,-8":"@h0","5,-8":"@h0","6,-8":"@h0","7,-8":"#120d1e","-8,-7":"#120d1e","-7,-7":"@h0","-6,-7":"@h-0.3","5,-7":"@h-0.3","6,-7":"@h0","7,-7":"#120d1e","-8,-6":"#120d1e","-7,-6":"@h0","-6,-6":"@h-0.3","5,-6":"@h-0.3","6,-6":"@h0","7,-6":"#120d1e","-7,-5":"#120d1e","-6,-5":"#120d1e","5,-5":"#120d1e","6,-5":"#120d1e","!":1}};for(var k in TH)if(!PT[k])PT[k]=TH[k];})();
  /* 8-way test hair from Assets/Hair (869_Sem_Titulo_20261129154001.png, eight 20 x 22 panels: front, front-right, right, back-right, back, back-left, left, front-left),
     made with tools/hair_strip.py: each facing has its own drawing (hair:35|d0..d7) */
  (function(){var T8={"hair:35|d0":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0","0,-15":"@h0","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h-0.3","-4,-14":"@h0","-3,-14":"@h0","-2,-14":"@h0","-1,-14":"@h0","0,-14":"@h0","1,-14":"@h0","2,-14":"@h0","3,-14":"@h0","4,-14":"@h-0.3","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h-0.3","-5,-13":"@h0","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0","5,-13":"@h-0.3","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0","-5,-12":"@h-0.3","4,-12":"@h-0.3","5,-12":"@h0","6,-12":"#120d1e","-7,-11":"#120d1e","-6,-11":"@h-0.3","5,-11":"@h-0.3","6,-11":"#120d1e","!":1},"hair:35|d4":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","3,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0.51","2,-15":"@h0.51","3,-15":"@h0","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h-0.3","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h0","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h-0.3","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h0","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0.51","-5,-12":"@h0","-4,-12":"@h0","-3,-12":"@h0","-2,-12":"@h-0.3","-7,-11":"#120d1e","-6,-11":"@h-0.3","-5,-11":"@h0","-4,-11":"@h0","-3,-11":"@h-0.3","-6,-10":"#120d1e","-5,-10":"#120d1e","-4,-10":"#120d1e","-3,-10":"#120d1e","!":1},"hair:35|d1":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","3,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0.51","2,-15":"@h0.51","3,-15":"@h0","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h-0.3","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h0","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h-0.3","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h0","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0.51","-5,-12":"@h0","-4,-12":"@h0","-3,-12":"@h0","-2,-12":"@h-0.3","-1,-12":"@h-0.3","-7,-11":"#120d1e","-6,-11":"@h-0.3","-5,-11":"@h0","-4,-11":"@h0","-3,-11":"@h-0.3","-2,-11":"@h-0.3","-6,-10":"#120d1e","-5,-10":"#120d1e","-4,-10":"#120d1e","-3,-10":"#120d1e","!":1},"hair:35|d5":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0.51","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0.51","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h0","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h0.51","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h0.51","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0","-5,-12":"@h0","-4,-12":"@h0","-3,-12":"@h0","-2,-12":"@h0","-1,-12":"@h0","0,-12":"@h0","1,-12":"@h0","2,-12":"@h0","3,-12":"@h0","4,-12":"@h0","5,-12":"@h0","6,-12":"#120d1e","-7,-11":"#120d1e","-6,-11":"@h-0.3","-5,-11":"@h0","-4,-11":"@h0","-3,-11":"@h0","-2,-11":"@h0","-1,-11":"@h0","0,-11":"@h0","1,-11":"@h0","2,-11":"@h0","3,-11":"@h0","4,-11":"@h-0.3","-6,-10":"#120d1e","-5,-10":"#120d1e","-4,-10":"#120d1e","-3,-10":"#120d1e","-2,-10":"#120d1e","-1,-10":"#120d1e","0,-10":"#120d1e","1,-10":"#120d1e","2,-10":"#120d1e","3,-10":"#120d1e","4,-10":"#120d1e","!":1},"hair:35|d2":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0.51","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0.51","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h0","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h0.51","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h0.51","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0","-5,-12":"@h0","-4,-12":"@h0","-3,-12":"@h0","-2,-12":"@h0","-1,-12":"@h0","0,-12":"@h0","1,-12":"@h0","2,-12":"@h0","3,-12":"@h0","4,-12":"@h0","5,-12":"@h0","6,-12":"#120d1e","-7,-11":"#120d1e","-6,-11":"@h-0.3","-5,-11":"@h-0.3","-4,-11":"@h0","-3,-11":"@h0","-2,-11":"@h0","-1,-11":"@h0","0,-11":"@h0","1,-11":"@h0","2,-11":"@h0","3,-11":"@h0","4,-11":"@h0","5,-11":"@h-0.3","6,-11":"#120d1e","-6,-10":"#120d1e","-5,-10":"#120d1e","-4,-10":"#120d1e","-3,-10":"#120d1e","-2,-10":"#120d1e","-1,-10":"#120d1e","0,-10":"#120d1e","1,-10":"#120d1e","2,-10":"#120d1e","3,-10":"#120d1e","4,-10":"#120d1e","5,-10":"#120d1e","!":1},"hair:35|d6":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0.51","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0.51","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h0","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h0.51","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h0.51","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0","-5,-12":"@h0","-4,-12":"@h0","-3,-12":"@h0","-2,-12":"@h0","-1,-12":"@h0","0,-12":"@h0","1,-12":"@h0","2,-12":"@h0","3,-12":"@h0","4,-12":"@h0","5,-12":"@h0","6,-12":"#120d1e","-5,-11":"@h-0.3","-4,-11":"@h0","-3,-11":"@h0","-2,-11":"@h0","-1,-11":"@h0","0,-11":"@h0","1,-11":"@h0","2,-11":"@h0","3,-11":"@h0","4,-11":"@h0","5,-11":"@h-0.3","6,-11":"#120d1e","-5,-10":"#120d1e","-4,-10":"#120d1e","-3,-10":"#120d1e","-2,-10":"#120d1e","-1,-10":"#120d1e","0,-10":"#120d1e","1,-10":"#120d1e","2,-10":"#120d1e","3,-10":"#120d1e","4,-10":"#120d1e","5,-10":"#120d1e","!":1},"hair:35|d3":{"-4,-16":"#120d1e","-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"@h0","-3,-15":"@h0.51","-2,-15":"@h0.51","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h-0.3","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h0","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h-0.3","6,-13":"#120d1e","0,-12":"@h-0.3","1,-12":"@h-0.3","2,-12":"@h0","3,-12":"@h0","4,-12":"@h0","5,-12":"@h0.51","6,-12":"#120d1e","1,-11":"@h-0.3","2,-11":"@h-0.3","3,-11":"@h0","4,-11":"@h0","5,-11":"@h-0.3","6,-11":"#120d1e","2,-10":"#120d1e","3,-10":"#120d1e","4,-10":"#120d1e","5,-10":"#120d1e","!":1},"hair:35|d7":{"-4,-16":"#120d1e","-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"@h0","-3,-15":"@h0.51","-2,-15":"@h0.51","-1,-15":"@h0.51","0,-15":"@h0.51","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h0","-4,-14":"@h0.51","-3,-14":"@h0.51","-2,-14":"@h0.51","-1,-14":"@h0.51","0,-14":"@h0.51","1,-14":"@h0.51","2,-14":"@h0.51","3,-14":"@h0.51","4,-14":"@h-0.3","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h0","-5,-13":"@h0.51","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0.51","5,-13":"@h-0.3","6,-13":"#120d1e","1,-12":"@h-0.3","2,-12":"@h0","3,-12":"@h0","4,-12":"@h0","5,-12":"@h0.51","6,-12":"#120d1e","2,-11":"@h-0.3","3,-11":"@h0","4,-11":"@h0","5,-11":"@h-0.3","6,-11":"#120d1e","2,-10":"#120d1e","3,-10":"#120d1e","4,-10":"#120d1e","5,-10":"#120d1e","!":1},"hair:35":{"-3,-16":"#120d1e","-2,-16":"#120d1e","-1,-16":"#120d1e","0,-16":"#120d1e","1,-16":"#120d1e","2,-16":"#120d1e","-5,-15":"#120d1e","-4,-15":"#120d1e","-3,-15":"@h-0.3","-2,-15":"@h0","-1,-15":"@h0","0,-15":"@h0","1,-15":"@h0","2,-15":"@h-0.3","3,-15":"#120d1e","4,-15":"#120d1e","-6,-14":"#120d1e","-5,-14":"@h-0.3","-4,-14":"@h0","-3,-14":"@h0","-2,-14":"@h0","-1,-14":"@h0","0,-14":"@h0","1,-14":"@h0","2,-14":"@h0","3,-14":"@h0","4,-14":"@h-0.3","5,-14":"#120d1e","-7,-13":"#120d1e","-6,-13":"@h-0.3","-5,-13":"@h0","-4,-13":"@h0.51","-3,-13":"@h0.51","-2,-13":"@h0.51","-1,-13":"@h0.51","0,-13":"@h0.51","1,-13":"@h0.51","2,-13":"@h0.51","3,-13":"@h0.51","4,-13":"@h0","5,-13":"@h-0.3","6,-13":"#120d1e","-7,-12":"#120d1e","-6,-12":"@h0","-5,-12":"@h-0.3","4,-12":"@h-0.3","5,-12":"@h0","6,-12":"#120d1e","-7,-11":"#120d1e","-6,-11":"@h-0.3","5,-11":"@h-0.3","6,-11":"#120d1e","!":1}};for(var k in T8)if(!PT[k])PT[k]=T8[k];})();
  try{var pts=JSON.parse(localStorage.getItem("uk_paint")||"{}");if(pts&&typeof pts==="object")for(var pk in pts)PT[pk]=pts[pk];}catch(e){}
  /* the 8-way hair set (Assets/*-8dir-1x.png and Assets/Hair, eight 20 x 22 panels each), made with tools/hair_strip.py: hairs 1-30 (not 13)
     drawn per facing. They replace the old drawn hairs and any earlier edits to those hairs. Packed: 22 rows of 20, a letter per pixel
     from the palette p ("." = nothing), row by row from y -23, x -10 */
  var HAIR8_ON=false;   /* off until the corrected files come in (back views, see Assets/Hair/_head-guide-8dir-1x.png): the original drawn hairs show */
  if(HAIR8_ON)(function(){var D={"p":["#120d1e", "@h-0.3", "@h-0.8", "@h-0.9", "@h0", "@h0.5"],"h":{"hair:3|d0":".....................................................................................aaaaaaaaaa.........adeffffffeda.......adeffffffffeda.....adeffffffffffeda....aeffffffffffffea....afffff....fffffa....affff......ffffa....afff........fffa....afe..........efa....aee..........eea....aee..........eea....aee..........eea....aee..........eea....aee..........eea....ade..........eda.....aa..........aa","hair:3|d4":".....................................................................................aaaaaaaaaa.........adbffffffbda.......adeffffffffeda.....adeffffffffffeda....abffffffffffffeda...afffffff...ffffba...affffff.....ffffa...aeffff.......fffa...aeefff........ffa...aeeeee........eea...aeeeee........eea...aeeeee........eba...abeeee........eda...adbeee........aa.....adbed................aaaa","hair:3|d1":"....................................................................................aaaaaaaaa..........adbfffffbda........adefffffffeda......adefffffffffba......abfffffffffffa......affffffffff.........afffffffff..........affffffff...........aeffffffe...........aeeeeeeee...........aeeeeeeee...........aeeeeeeee...........abeeeeeee...........adeeeeeee............adbeeeeb.............aaaaaaa","hair:3|d5":".....................................................................................aaaaaaaaaa.........adbffffffbda.......adffffffffffda.....adffffffffffffda....abffffffffffffba....affffffffffffffa....affffffffffffffa....aeffffffffffffea....aeeffffffffffeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....abeeeeeeeeeeeeba....adeeeeeeeeeeeeda.....adbeeeeeeeebda.......aaaaaaaaaaaa","hair:3|d2":".....................................................................................aaaaaaaaaa.........adbffffffbda.......adffffffffffda.....adffffffffffffda....abffffffffffffba....affffffffffffffa....affffffffffffffa....aeffffffffffffea....aeeffffffffffeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....abeeeeeeeeeeeeba....adeeeeeeeeeeeeda.....adbeeeeeeeebda.......aaaaaaaaaaaa","hair:3|d6":".....................................................................................aaaaaaaaaa.........adbffffffbda.......adffffffffffda.....adffffffffffffda....abffffffffffffba....affffffffffffffa....affffffffffffffa....aeffffffffffffea....aeeffffffffffeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....aeeeeeeeeeeeeeea....abeeeeeeeeeeeeba....abeeeeeeeeeeeeba.....abeeeeeeeeeeba.......aaaaaaaaaaaa","hair:3|d3":".......................................................................................aaaaaaaaa..........adbfffffbda........adefffffffeda.......abfffffffffeda......afffffffffffba.........ffffffffffa..........fffffffffa...........ffffffffa...........effffffea...........eeeeeeeea...........eeeeeeeea...........eeeeeeeea...........eeeeeeeba...........eeeeeeeda...........beeeebda............aaaaaaa","hair:3|d7":".....................................................................................aaaaaaaaaa.........adbffffffbda.......adeffffffffeda.....adeffffffffffeda...adeffffffffffffba...abffff...fffffffa...affff.....ffffffa...afff.......ffffea...aff........fffeea...aee........eeeeea...aee........eeeeea...abe........eeeeea...ade........eeeeba....aa........eeebda..............debda...............aaaa","hair:4|d0":".........................................................................................aa.................affa...............adffda..............abffba.............adeeeeda.............bfeefb...............effe","hair:4|d4":"..........................................................................................aaaa..............aadffda............adbefffa...........adeeeeffa..........adebbbeeed..........aebbbbfee................beff","hair:4|d1":"............................................................................................aaaa...........aaaaadefa..........adfffffffa.........adffffffffa........adfeebbbbeea.......adeeebbbbbeea......adeeebbb...eda......aeeebbb.............aeebbb..............abbbb...............adbb.................adb..................ad","hair:4|d5":".....................................................................aa.................affa...............adffda..............abffba.............adffffda............dbffffbd.............ffeeff..............feeeef..............beeeeb..............bbbbbb..............bbbbbb..............bbbbbb...............bbbb.................bb","hair:4|d2":".....................................................................aa.................affa...............adffda..............abffba.............adffffda............dbffffbd.............ffeeff..............feeeef..............beeeeb..............bbbbbb..............bbbbbb..............bbbbbb...............bbbb.................bb","hair:4|d6":".....................................................................aa.................affa...............adffda..............abffba.............adffffda............dbffffbd.............ffeeff..............feeeef..............beeeeb..............bbbbbb..............bbbbbb..............bbbbbb...............bbbb.................bb","hair:4|d3":"....................................................................................aaaa................afedaaaaa...........afffffffda..........affffffffda.........aeebbbbeefda........aeebbbbbeeeda.......ade...bbbeeeda.............bbbeeea..............bbbeea...............bbbba................bbda................bda.................da","hair:4|d7":"......................................................................................aaaa...............adffdaa.............afffebda............affeeeeda...........deeebbbeda...........eefbbbbea...........ffeb","hair:5|d0":".............................................aaaa..aaaa........aadbffaaffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffefebbefeffbea..aeeebeffbbffebeeea..adbbffeffffeffbbda...abffbfbffbfbffba...abffbfbbefbbfbffba..affbe...be...ebffa..adee..d.......eeda...ad............da.....a............a","hair:5|d4":"..............................................aaaaaaaaaa........aadbffffffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffebbbbbbeffbea..aeeeeffebbeffeeeea..adbbffeffffeffbbda...abffefbffbfeffba...afffbfbbeffbfbffba..affbfbb..ee..fbffa..adbfbb........fdaa...aadb.........da","hair:5|d1":".............................................aaaaaaaaaa........aadbeffffebdaa.....adfbffebbeffbfda...adfbffebbbbeffbeda..aebffbbbbbbbbeebea..aeeebffebbeffbeeea...abbffefeffeffbbda..adbffefeffbfbffba...abffbfeffbfbfbeeba..affbfbffbf...fbeea..adbfbeebf....deda....aadeebe......da.......aebe................ade","hair:5|d5":".............................................aaaa..aaaa........aadbffaaffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffefebbefeffbea..aeeebfffeefffbeeea...abbffeffffeffbba....abffefeffefeffba...abffefeffffefeffba..affefbfeffefbfeffa..adefbfbffffbfbfeda...adbebff..ffbebd......adbee....eeb.........ad","hair:5|d2":".............................................aaaa..aaaa........aadbffaaffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffefebbefeffbea..aeeebfffeefffbeeea...abbffeffffeffbba....abffefeffefeffba...abffefeffffefeffba..affefbfeffefbfeffa..adefbfbffffbfbfeda...adbebff..ffbebda.....adbee....eebda","hair:5|d6":".............................................aaaa..aaaa........aadbffaaffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffefebbefeffbea..aeeebfffeefffbeeea...abbffeffffeffbba....abffefeffefeffba...abffefeffffefeffba..affefbfeffefbfeffa..adefbfbffffbfbfeda....dbebff..ffbebda.......bee....eebda.................da","hair:5|d3":".............................................aaaaaaaaaa........aadbeffffebdaa.....adfbffebbeffbfda...adebffebbbbeffbfda..aebeebbbbbbbbffbea..aeeebffebbeffbeeea..adbbffeffefeffbba....abffbfbffefeffbda..abeebfbfbffefbffba..aeebf...fbffbfbffa...aded....fbeebfbda....ad......ebeedaa..............ebea.................eda","hair:5|d7":"............................................aaaaaaaaaa........aadbffffffbdaa.....adfbffebbeffbfda...adfbffebbbbeffbfda..aebffebbbbbbeffbea..aeeeeffebbeffeeeea..adbbffeffffeffbbda...abffefbffbfeffba...abffbfbffebbfbfffa..affbf..ee..bbfbffa..aadf........bbfbda....ad.........bdaa","hair:6|d0":"..........................................................................................................aaaaaaaaa.........aadeffffebdaa......adefffffebbbbda....adefffffebbbbbbda...abffffffffeeebbba...afeee......eeebba...aeee........eeeba...aee..........eeea...adb..........eeea....aa..........eeea................ebea................bbba................bbba................dbda................aaa","hair:6|d4":"..........................................................................................................aaaaaaaaa.........aadefffffbdaa......adeffffffeeebda....adeffffffeeeeeeda...abffffffffffeeeba...afeeefff.....beea...aeeeeff.......bea...aeeeff.........ba...aeeef..........ba...aeee...........ba...aeee...........ba...aebe...........ba...abbb...........a....adbd.................aaa","hair:6|d1":"........................................................................................................aaaaaaaaa..........adefffffeda........adfffffffffda......adfffffffffffda.....aefffffffffffea.....affffffffff.ffa.....afffffefff...da.....affffeefff..........afffeeefff..........afefeeefef..........aeeeeebeee..........aeeeebbeee..........aeeebdbeee..........aeeedadeee..........adeda.adeda..........aaa...aaa","hair:6|d5":"........................................................................................................aaaaaaaaa.........aadbeffffedaa......adbbbbefffffeda....adbbbbbbefffffeda...abbbeffffffffffba...abbefffffffebbefa...abefffffffffebbea...aeffffeeeffffebba...affffeeeeeffffeba...afffeeeeeeeffffea...affeeeeeeeeefffea...aeeebeeeeeeeeeeea...aeeebbeeeeeeeeeea...aeeebbeeeeeeeeeba...adedaadbeeeeeebda....aaa..aaaaaaaaaa","hair:6|d2":".........................................................................................................aaaaaaaaa.........aadbeffffedaa......adbbbbefffffeda....adbbbbbbefffffeda...abbbeffffffffffba...abbefffffffebbefa...abefffffffffebbea...aeffffeeeffffebba...affffeeeeeffffeba...afffeeeeeeeffffea...affeeeeeeeeefffea...aeeebeeeeeeeeeeea...aeeebbeeeeeeeeeea...aeeebbeeeeeeeeeba...adedaadbeeeeeebda....aaa..aaaaaaaaaa","hair:6|d6":"...........................................................................................................aaaaaaaaa.........aadeffffebdaa......adefffffebbbbda....adefffffebbbbbbda...abffffffffffebbba...afebbefffffffebba...aebbefffffffffeba...abbeffffeeeffffea...abeffffeeeeeffffa...aeffffeeeeeeefffa...aefffeeeeeeeeeffa...aeeeeeeeeeeebeeea...aeeeeeeeeeebbeeea...abeeeeeeeeebbeeea...adbeeeeeebdaadeda....aaaaaaaaaa..aaa","hair:6|d3":"...........................................................................................................aaaaaaaaa..........adefffffeda........adfffffffffda......adfffffffffffda.....aefffffffffffea.....aff.ffffffffffa.....ad...fffefffffa..........fffeeffffa..........fffeeefffa..........fefeeefefa..........eeebeeeeea..........eeebbeeeea..........eeebdbeeea..........eeedadeeea.........adeda.adeda..........aaa...aaa","hair:6|d7":".........................................................................................................aaaaaaaaa.........aadbfffffedaa......adbeeeffffffeda....adeeeeeeffffffeda...abeeeffffffffffba...aeeb.....fffeeefa...aeb.......ffeeeea...ab.........ffeeea...ab..........feeea...ab...........eeea...ab...........eeea...ab...........ebea....a...........bbba................dbda................aaa","hair:7|d0":"................................................aaaa..............aadffdaa..........aadebffbedaa.......adbbfbbbbfbbda.....adebbffeeffbbeda....aefebeffffebefea....abffebeeeebeffba....abbffffffffffbba....abbbb......bbbba....adbb........bbda.....abf........fba......aff........ffa......aff........ffa.....adef........feda....abee........eeba....aeeb........beea....aadbed....debdaa......aaaa....aaaa","hair:7|d4":"................................................aaaa..............aadefdaa..........aadebefbfdaa.......adbbebbbbfbbda.....adebbbeefffbbeda....aeeebbbfffebefea....abeeebbbeebeffba....abbeeeeffffffbea....abbbbbbe....eeba....adebbbe.......da.....aeebef..............aeebff..............aeebff..............aeebff.............adeebff.............abebbefe............aebd.defd...........aaaa.aaaa","hair:7|d1":"................................................aaaa..............aadffdaa..........aadebffbfdaa.......adbbebbbbfbbda.....adebbeeeeffbbfa.....aeeebeffffebffa.....abeeebeeeebffba.....abbeeeffffffbda.....abbbbbbbe...da......adbbbbbe.............aebbbee.............aeebefe.............aeeeeff.............aeeeeff............adeebbff............abeebbefe...........aeedadbef...........aaaa.aaaa","hair:7|d5":"................................................aaaa..............aadffdaa..........aadebffbedaa.......adbbfbbbbfbbda.....adebbffeeffbbeda....aefebeffffebefea....abffebeeeebeffba....abbffffffffffbba....abbbbbbbbbbbbbba....adbbbbbbbbbbbbda.....afebbbbbbbbefa......affffffffffffa......affffffffffffa.....adffeffffffeffda....aefebffeeffbefea....afebbfeeeefbbefa....aaaaaaaaaaaaaaaa","hair:7|d2":"................................................aaaa..............aadffdaa..........aadebffbedaa.......adbbfbbbbfbbda.....adebbffeeffbbeda....aefebeffffebefea....abffebeeeebeffba....abbffffffffffbba....abbbbbbbbbbbbbba....adbbbbbbbbbbbbda.....afebbbbbbbbefa......affffffffffffa......affffffffffffa.....adffeffffffeffda....aefebffeeffbefea....afebbfeeeefbbefa....aaaaaaaaaaaaaaaa","hair:7|d6":"................................................aaaa..............aadffdaa..........aadebffbedaa.......adbbfbbbbfbbda.....adebbffeeffbbeda....aefebeffffebefea....abffebeeeebeffba....abbffffffffffbba....abbbbbbbbbbbbbba....adbbbbbbbbbbbbda.....afebbbbbbbbefa......affffffffffffa......affffffffffffa.....adffeffffffeffda....aefebffeeffbefea....afebbfeeeefbbefa....aaaaaaaaaaaaaaaa","hair:7|d3":"................................................aaaa..............aadffdaa..........aadfbffbedaa.......adbbfbbbbebbda......afbbffeeeebbeda.....affbeffffebeeea.....abffbeeeebeeeba.....adbffffffeeebba......ad...ebbbbbbba............ebbbbbda............febbbea.............ffebeea.............ffeeeea.............ffeeeea.............ffbbeeda...........efebbeeba...........febdadeea...........aaaa.aaaa","hair:7|d7":"................................................aaaa..............aadfedaa..........aadfbfebedaa.......adbbfbbbbebbda.....adebbfffeebbbeda....aefebefffbbbeeea....abffebeebbbeeeba....aebffffffeeeebba....abee....ebbbbbba....ad.......ebbbeda.............febeea..............ffbeea..............ffbeea..............ffbeea..............ffbeeda............efebbeba...........dfed.dbea...........aaaa.aaaa","hair:8|d0":"..........................................................................................................aaaaaaaa..........aadbeeebbdaa.......adbfeeeeebbbda.....adbfeeeeefbbfeda....abfffffffbbeefba....aeffffffbbeeeffa....aeee........effa....aee..........fea....abe..........eba....abb..........bba....abb..........bba....adb..........bda.....a............a","hair:8|d4":"..........................................................................................................aaaaaaaa..........aadbeeebbdaa.......adbfeeeeebbbda.....adbfeeeeefbbfeda....abfffffffbbeefba....afffffffbbeeeffa....afeeeef.......fa....aeeeef..............aeeeee..............abeeee..............adbeee...............adbbb................adbbb................a","hair:8|d1":"..........................................................................................................aaaaaaa...........aadbeeebda.........adbfeeeeebda.......adbfeeeeefbeca......abfffffffbbeea......aeffffffbbeeea......aeeeeffe............aeeeefe.............aeeeeee.............abeeeee.............abbeeee.............adbbeee..............adbbeee..............aaaa","hair:8|d5":"..........................................................................................................aaaaaaaa..........aadbbeeebdaa.......adbbbeeeeefbda.....adefbbfeeeeefbda....abffbbbfffffffba....afffbebbfffffffa....afffbeeeeffffffa....afffbeeeeefeeeea....afffbeeeeeefeeea....afffeeeeeeeeeeea....aeffeeeeeeeeeeba....adefeeeeeeeeebda.....adefeeeeeeebda.......aaaaaaaaaaaa","hair:8|d2":"..........................................................................................................aaaaaaaa..........aadbbeeebdaa.......adbbbeeeeefbda.....adefbbfeeeeefbda....abffbbbfffffffba....afffbebbfffffffa....afffbeeeeffffffa....afffbeeeeefeeeea....afffbeeeeeefeeea....afffeeeeeeeeeeea....aeffeeeeeeeeeeba....adefeeeeeeeeebda.....adefeeeeeeebda.......aaaaaaaaaaaa","hair:8|d6":"..........................................................................................................aaaaaaaa..........aadbeeebbdaa.......adbfeeeeebbbda.....adbfeeeeefbbfeda....abfffffffbbbffba....afffffffbbebfffa....affffffeeeebfffa....aeeeefeeeeebfffa....aeeefeeeeeebfffa....aeeeeeeeeeeefffa....abeeeeeeeeeeffea....adbeeeeeeeeefeda.....adbeeeeeeefeda.......aaaaaaaaaaaa","hair:8|d3":"...........................................................................................................aaaaaaa............adbeeebdaa.........adbeeeeefbda.......acebfeeeeefbda......aeebbfffffffba......aeeebbffffffea............effeeeea.............efeeeea.............eeeeeea.............eeeeeba.............eeeebba.............eeebbda............eeebbda...............aaaa","hair:8|d7":"..........................................................................................................aaaaaaaa..........aadbbeeebdaa.......adbbbeeeeefbda.....adefbbfeeeeefbda....abfeebbfffffffba....affeeebbfffffffa....af.......feeeefa..............feeeea..............eeeeea..............eeeeba..............eeebda..............bbbda..............bbbda..................a","hair:9|d0":"..........................................................................................................aaaaaaaa..........aadbbbbbbdaa.......adbffebbeffbda.....adeffffeeffffeda....abffebbbbbbeffba...adfffffebbefffffda..abffee......eeffba..aeff..........ffea..aeef..........feea..afee..........effa..afbee........eebfa..afbb..........bbfa..aefb..........bfea..adefb........bfeda...adeea......aeeda.....aaaa......aaaa","hair:9|d4":"..........................................................................................................aaaaaaaa..........aadbbbbbbdaa.......adbfeeebbbbbda.....adbfeeeeebbefbda...adbfeebfeebbeefbda..abefebfeeebbbeefba..abffbffe......effa..abffbff........ffa..abffbff........bfa..abffbff.........ea..abefbef.........ea..aebefbef........ba..aefbebb.........ba..adffbbe.........aa...adfffeea.............aaaaaa","hair:9|d1":".....................................................................................aaaaaaa...........aadbbbbbdaa........adefbeebbbbda......adefbefbbbbefda.....abfbefbbefbffea.....aefbffbefebbeea.....affbffbffbbbbea.....affbffbffb..........affbffbff...........affbffbef...........affbefbbeb..........affbbfeb............aefbbbfe............adfebbbee............adfebc...............aaaaa","hair:9|d5":"..........................................................................................................aaaaaaaa..........aadbeeeebdaa.......adbfffeefffbda.....adbffffeeffffbda....abfffebbbbefffba...adfffeffeeffefffda..abffefffeefffeffba..abffeffebbeffeffba..abffeffbbbbffeffba..abffeffebbeffeffba..abeffeffbbffeffeba..abeebeebbbbeebeeba..abbebeebbbbeebebba..adbbbeebbbbeebbbda...adbbbeebbeebbbda.....aaaaaaaaaaaaaa","hair:9|d2":"..........................................................................................................aaaaaaaa..........aadbeeeebdaa.......adbfffeefffbda.....adbffffeeffffbda....abfffebbbbefffba...adfffeffeeffefffda..abffefffeefffeffba..abffeffebbeffeffba..abffeffbbbbffeffba..abffeffebbeffeffba..abeffeffbbffeffeba..abeebeebbbbeebeeba..abbebeebbbbeebebba..adbbbeebbbbeebbbda...adbbbeebbeebbbda.....aaaaaaaaaaaaaa","hair:9|d6":"..........................................................................................................aaaaaaaa..........aadbeeeebdaa.......adbfffeefffbda.....adbffffeeffffbda....abfffebbbbefffba...adfffeffeeffefffda..abffefffeefffeffba..abffeffebbeffeffba..abffeffbbbbffeffba..abffeffebbeffeffba..abeffeffbbffeffeba..abeebeebbbbeebeeba..abbebeebbbbeebebba..adbbbeebbbbeebbbda...adbbbeebbeebbbda.....aaaaaaaaaaaaaa","hair:9|d3":"........................................................................................aaaaaaa...........aadbbbbbdaa........adbbbbeebfeda......adfebbbbfebfeda.....aeffbfebbfebfba.....aeebbefebffbfea.....aebbbbffbffbffa..........bffbffbffa...........ffbffbffa...........febffbffa..........bebbfebffa............befbbffa............efbbbfea...........eebbbefda.............cbefda..............aaaaa","hair:9|d7":"..........................................................................................................aaaaaaaa..........aadbbbbbbdaa.......adbbbbbeeefbda.....adbfebbeeeeefbda...adbfeebbeefbeefbda..abfeebbbeeefbefeba..affe......effbffba..aff........ffbffba..afb........ffbffba..ae.........ffbffba..ae.........febfeba..ab........febfebea..ab.........bbebfea..aa.........ebbffda...........aeefffda.............aaaaaa","hair:10|d0":"................................................aaaa..............aadffdaa...........adeffffeda..........aeffffffea.........adbeffffebda.......adbbbeeeebbbda.....adeefffeefffeeda....aebbeffffffebbea....abbeffffffffebba....abee........eeba....ade..........eda.....ae..........ea......ad..........da","hair:10|d4":"................................................aaaa..............aadffdaa...........adffffffda..........abeffffeba.........adbbeeeebbda.......adbbeffffffeda.....adbbeffffffffeda....abbefbbefffebbea....abeebbfffffffbba....aeebbf.......fba....adbbe.........da.....abe.................aad","hair:10|d1":"............................................aaaaaa.............adeffedaa...........abfffffeda..........afeeefffeda.........abeeeefffbda.........abbefffffba........adbefeefffea.......adbeebbfffffa.......abbebbffffffa.......abbbbff.....a.......abbbee..............adbeeb...............adeb.................ad","hair:10|d5":"................................................aaaa..............aadeedaa...........adfeeeefda..........aeffeeffea.........adbeffffebda.......adbbbeeeebbbda.....adeffeeeeeeffeda....aebbfffeefffbbea....abbffffffffffbba....abffffffffffffba....adfeeffffffeef.......aeb........be.......aad","hair:10|d2":"................................................aaaa..............aadeedaa...........adfeeeefda..........aeffeeffea.........adbeffffebda.......adbbbeeeebbbda.....adeffeeeeeeffeda....aebbfffeefffbbea....abbffffffffffbba....abffffffffffffba....adfeeffffffeefa......aebb......bbea......aab........ba","hair:10|d6":"................................................aaaa..............aadeedaa...........adfeeeefda..........aeffeeffea.........adbeffffebda.......adbbbeeeebbbda.....adeffeeeeeeffeda....aebbfffeefffbbea....abbffffffffffbba....abffffffffffffba.....afeeffffffeefda.....aebb......bbea.......ab........baa","hair:10|d3":"..................................................aaaaaa............aadeffeda..........adefffffba.........adefffeeefa........adbfffeeeeba........abfffffebba.........aefffeefebda........afffffbbeebda.......affffffbbebba.......a.....ffbbbba..............eebbba..............beebda...............beda.................da","hair:10|d7":"................................................aaaa..............aadffdaa...........adffffffda..........abeffffeba.........adbbeeeebbda.......adeffffffebbda.....adeffffffffebbda....aebbefffebbfebba....abbfffffffbbeeba....abf.......fbbeea....ad.........ebbda................eba.................daa","hair:11|d0":".......................................................................................aaaaaa............aadeffedaa.........adbffffffbda........abffeeeeffba.......adffeeffeeffda.....adbbbeffffebbbda...adffbe......ebffda..afffb........bfffa..afff..........fffa..affe..........effa..aeee..........eeea..aeed..........deea..abea..........aeba..adba..........abda...aa............aa","hair:11|d4":".......................................................................................aaaaaa............aadbffbdaa.........adbeffffebda........abeffeeffeba.......adeeeeeeeeeeda.....adbbbeee....eba....adffbefe............afffeffe............afffeff.............affeeff.............aeeebfe.............aeeece..............abecab..............adbaaa...............aa","hair:11|d1":".......................................................................................aaaaaa............aadbeebdaa.........adbfffffebda.......adbfffffffeba.......abfebbbeeefea......adfebefffe..fa......aeebeffff...da......aeebffff............abebeeee............adbbeee..............adbeee...............adeee................abee................acbe.................adb..................aa","hair:11|d5":".......................................................................................aaaaaa............aadeffedaa.........adbffffffbda........abffeeeeffba.......adffeeffeeffda.....adbbbeffffebbbda...adffbbbeffebbbffda..afffbfeebbeefbfffa..afffbeffffffebfffa..affebbeffffebbeffa..aeeebbebbbbebbeeea..aeebbeeebbeeebbeea..abebbeeeeeeeebbeba..adbdeeeeeeeeeedbda...aaadbeeeeeebdaaa.......aaaaaaaaaa","hair:11|d2":".......................................................................................aaaaaa............aadeffedaa.........adbffffffbda........abffeeeeffba.......adffeeffeeffda.....adbbbeffffebbbda...adffbbbeffebbbffda..afffbfeebbeefbfffa..afffbeffffffebfffa..affebbeffffebbeffa..aeeebbebbbbebbeeea..aeebbeeebbeeebbeea..abebbeeeeeeeebbeba..adbdeeeeeeeeeedbda...aaadbeeeeeebdaaa.......aaaaaaaaaa","hair:11|d6":".......................................................................................aaaaaa............aadeffedaa.........adbffffffbda........abffeeeeffba.......adffeeffeeffda.....adbbbeffffebbbda...adffbbbeffebbbffda..afffbfeebbeefbfffa..afffbeffffffebfffa..affebbeffffebbeffa..aeeebbebbbbebbeeea..aeebbeeebbeeebbeea..abebbeeeeeeeebbeba..adbdeeeeeeeeeedbda...aaadbeeeeeebdaaa.......aaaaaaaaaa","hair:11|d3":".......................................................................................aaaaaa............aadbeebdaa.........adbefffffbda........abefffffffbda.......aefeeebbbefba.......af..efffebefda......ad...ffffebeea............ffffbeea............eeeebeba.............eeebbda.............eeebda..............eeeda...............eeba................ebca................bda.................aa","hair:11|d7":".......................................................................................aaaaaa............aadbffbdaa.........adbeffffebda........abeffeeffeba.......adeeeeeeeeeeda......abe....eeebbbda.............efebffda............effefffa.............ffefffa.............ffeeffa.............efbeeea..............eceeea..............baceba..............aaabda.................aa","hair:12|d0":"..............................................................................................................................aaaaaaaa..........aadeffffedaa.......adbffffffffeda......abfffffffffffda.....afffffffffffffda....afe........efffa....ae..........befa....ae..........bbfa....ad.........effca...............feba................fbba................effca...............dbefa...............abbfa..............aeeeca..............aaaaa","hair:12|d4":"..............................................................................................................................aaaaaaaaa.........aacefffffecaa......acbfffffffffeca.....abeffffffffffea.....aeefffffffffffca....aeeeff......ffba....aeee.........fea....aee..........fa.....ace..........fa......ac..........fea.................efa.................bfa.................fea................aeca...............aeca................aaa","hair:12|d1":"............................................................................................................aaaaa.............aacefecaa.........aacefffffeca.......acbefffffffea......acbefffffffffa......abeefffffffffa......aeeeffffff..........aeeeeffff...........abeeeeee............acbeeee..............acbee................ac","hair:12|d5":"..............................................................................................................................aaaaaaaa..........aaceffffecaa.......aceffffffffbca.....acfffffffffffba....acfffffffffffffa....afffeeebbbbbeefca...afebbffffffffeeba...afbbbeffffffffeea...acffebeebbbbeefea....abefbfffffffeefa....abbfbefffffffeea...acffebeeebbbeefba...afebc.cefffffebca...afbba.aaaaaaaaaa....aceeea...............aaaaa","hair:12|d2":"..............................................................................................................................aaaaaaaa..........aaceffffecaa.......aceffffffffbca.....acfffffffffffba....acfffffffffffffa....afffeeebbbbbeefca...afebbffffffffeeba...afbbbeffffffffeea...acffebeebbbbeefea....abefbfffffffeefa....abbfbefffffffeea...acffebeeebbbeefba...afebc.cefffffebca...afbba.aaaaaaaaaa....aceeea...............aaaaa","hair:12|d6":"..............................................................................................................................aaaaaaaa..........aaceffffecaa.......acbffffffffeca......abfffffffffffca.....afffffffffffffca...acfeebbbbbeeefffa...abeeffffffffbbefa...aeeffffffffebbbfa...aefeebbbbeebeffca...afeefffffffbfeba....aeefffffffebfbba....abfeebbbeeebeffca...acbefffffec.cbefa....aaaaaaaaaa.abbfa..............aeeeca..............aaaaa","hair:12|d3":"..........................................................................................................aaaaaaa............acefffeca..........acefffffeca.........aefffffffeca........afffffffffeca.......aeffffffffeeca..........ffeeffeeea...........eebbefeea............ebbbfeea.............effbeca.............febcaa..............fbba................effca...............cbefa...............abbfa..............aeeeca..............aaaaa","hair:12|d7":".............................................................................................................................aaaaaaaaa.........aacefffffecaa......acefffffffffeca.....aefffffffffffea....acfffffffffffffa....abee......fffffa....aee........bbefa.....ac........bbbfa...............effca...............feba................fbbca...............effba...............cbefa...............abbfa..............aeeeca..............aaaaa","hair:14|d0":".........................................................................................................aaaaaaaa..........aadbeeeffdaa.......adbeeeeeeffbda.....adbeeeeffeeffeda....abeefeebffffffba....aeefe...bffffffa....afef.....bffeefa....afff......bfeeea....afff.......bfeea....afff........beba....afef..........da....afbf................afbe................aebe................aebda...............aeda................aaa","hair:14|d4":".........................................................................................................aaaaaaaa..........aadbeeeffdaa.......adbeeeeeeffbda.....adbeeeebfeeffeda....abeefeeebfffffba....aeefeee..bfffffa....afefee....bfeefa....afffe......bfeea....afffe.......beea....afffb........bea....afefd.........ba....afbfd...............afbed...............aebea...............aebda...............aeda................aaa","hair:14|d1":".........................................................................................................aaaaaaa...........aadbeeebdaa........adbffeeeffbda......adbffeeefeffba......abffeeebefefea......afffefeebbffea......afefefefb....a......afefefff............aebfbfff............aebebfff............aebebfef............abbebfef............adbebfbf.............adebebf..............adbebea..............aadbea................aaa","hair:14|d5":"...........................................................................................................aaaaaaaa..........aadffeeebdaa.......adbffeeffeebda.....adefffeffbeeebda....abffffffbbefeeba....affefffbbfeefeea....aeeeffbbffeefefa....aeeffbbffefefffa....aeffbbefeffbfffa....abebbeeeffbbfffa.....a......eebbfefa.............ebbfbfa..............ebebfa...............debea...............adbea................adea.................aaa","hair:14|d2":"...........................................................................................................aaaaaaaa..........aadffeeebdaa.......adbffeeffeebda.....adefffeffbeeebda....abffffffbbefeeba....affefffbbfeefeea....aeeeffbbffeefefa....aeeffbbffefefffa....aeffbbefeffbfffa....abebbeeeffbbfffa.....a......eebbfefa.............ebbfbfa..............ebebfa...............debea...............adbea................adea.................aaa","hair:14|d6":".........................................................................................................aaaaaaaa..........aadbeeeffdaa.......adbeeffeeffbda.....adbeeebffefffeda....abeefebbffffffba....aeefeefbbfffeffa....afefeeffbbffeeea....afffefeffbbffeea....afffbffefebbffea....afffbbffeeebbeba....afefbbee......a.....afbfbbe.............afbebe..............aebed...............aebda...............aeda................aaa","hair:14|d3":"...........................................................................................................aaaaaaaa...........adbbefffdaa........adbfbbfeffbda.......abeffbbfeffbda......aeeeffbbfeeeba.......feefffbeeeeea.......fffffffeefeea.......effffefeefefa........efffeebefffa.........effeebbfffa..........effebbfefa...........eeebbfefa............eebbebfa............dbbbebea............aadbebea..............aadbea................aaaa","hair:14|d7":"...........................................................................................................aaaaaaaa..........aadffeeebdaa.......adbffeeeeeebda.....adeffeefbeeeebda....abfffffbeeefeeba....afffffb..eeefeea....afeefb....eefefa....aeefb......efffa....aeeb.......efffa....aeb........bfffa....ab.........dfefa...............dfbfa...............debfa...............aebea...............adbea................adea.................aaa","hair:15|d0":"...........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda...adbffffffffffffbda..abffffffffffffffba.adefff........fffedaaffe............effaaffb............bffa.abff..........ffba..abff..........ffba.aeebd..........dbeeaaeebd..........dbeea.abee..........eeba..abee..........eeba.aeeba..........abeeaaeeba..........abeea","hair:15|d4":"...........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda...adbffffffffffffba.a.abffeeffffffffffa.aadeffeeff.......ea.aaffeeff.........daafaffeeff...........af.abffeeff..........a.abffeeff..........aaeebbff...........aeaeebbff...........ae.abeebbee..........a.abeebbeea.........aaeebbeeaa.........aeaeebbeea..........ae","hair:15|d1":".........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda....dbffffffffffffba....bffffffffffffffa....effeeffeeff...ea....feeffeeff.....da....feeffeeff...........bffeeffeeff.........bffeeffeeff.........ebbffbbff...........ebbffbbff...........beebbeebbee.........beebbeebbeea........ebbeebbeeaa.........ebbeebbeea","hair:15|d5":"...........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda...adbffffffffffffbda..abffffffffffffffba..aeffffffffffffffea.affeeffeeffeeffeeffaaffeeffeeffeeffeeffa.abffeeffeeffeeffba..abffeeffeeffeeffba.aeebbffbbffbbffbbeeaaeebbffbbffbbffbbeea.abeebbffbbffbbeeba..abeebbffbbffbbeeba.aeebbeebbffbbeebbeeaaeebbeebbffbbeebbeea","hair:15|d2":"...........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda...adbffffffffffffbda..abffffffffffffffba..aeffffffffffffffea.affeeffeeffeeffeeffaaffeeffeeffeeffeeffa.abffeeffeeffeeffba..abffeeffeeffeeffba.aeebbffbbffbbffbbeeaaeebbffbbffbbffbbeea.abeebbffbbffbbeeba..abeebbffbbffbbeeba.aeebbeebbffbbeebbeeaaeebbeebbffbbeebbeea","hair:15|d6":"............................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda...adbffffffffffffbda..abffffffffffffffba..aeffffffffffffffea.affeeffeeffeeffeeff.affeeffeeffeeffeeff..abffeeffeeffeeffba..abffeeffeeffeeffba.aeebbffbbffbbffbbee.aeebbffbbffbbffbbee..abeebbffbbffbbeeba..abeebbffbbffbbeeba.aeebbeebbffbbeebbee.aeebbeebbffbbeebbee","hair:15|d3":".............................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda....abffffffffffffbd....affffffffffffffb....ae...ffeeffeeffea...ad.....ffeeffeefa..........ffeeffeef.........ffeeffeeffb.........ffeeffeeffba..........ffbbffbbea..........ffbbffbbe.........eebbeebbeeb........aeebbeebbeeba........aaeebbeebbea.........aeebbeebbe","hair:15|d7":"...........................................................................................................aaaaaa............aadbbbbdaa........aadfebbbbefdaa.....adbffeebbeeffbda..a.abffffffffffffbda.a.affffffffffeeffba.a.ae.......ffeeffedafaad.........ffeeffafa...........ffeeffaa..........ffeeffba.a..........ffeeffba.ea...........ffbbeeaea...........ffbbeeaa..........eebbeeba.a.........aeebbeeba.ea.........aaeebbeeaea..........aeebbeea","hair:16|d0":"..............................................................................................................................aaaaaaaa..........aadbeffebdaa.......adeeeffffeeeda.....adebeffffffebeda....aebbfff..fffbbea....abbfff....fffbba....abee........eeba....abe..........eba....ade..........eda.....ade........eda","hair:16|d4":"...............................................................................................................................aaaaaaaa..........aadbefffeda........adeeefffffeda......adebefffffffea......aebbfffffffffa......abbf........fa......abe.................abe.................ade..................ade","hair:16|d1":"..............................................................................................................................aaaaaaaa..........aadbffffeda........adbefffebbbda......adeeffffffebba......abeeffffffffea......aeeeeffff...ea......aebbbeee............abbbbbe.............adbbbbe..............adbb.be..............a.b","hair:16|d5":"..............................................................................................................................aaaaaaaa..........aadbeffebdaa.......adeffffffffeda.....adebeffffffebeda....aebbffffffffbbea....abbeffeeeeffebba....abeeeeeeeeeeeeba....abeebbbbbbbbeeba....adebbbbbbbbbbeda.....adbbbbbbbbbbda..........bbbbbb","hair:16|d2":"..............................................................................................................................aaaaaaaa..........aadbeffebdaa.......adeffffffffeda.....adebeffffffebeda....aebbffffffffbbea....abbeffeeeeffebba....abeeeeeeeeeeeeba....abeebbbbbbbbeeba....adebbbbbbbbbbeda.....adbbbbbbbbbbda..........bbbbbb","hair:16|d6":"..............................................................................................................................aaaaaaaa..........aadbeffebdaa.......adeffffffffeda.....adebeffffffebeda....aebbffffffffbbea....abbeffeeeeffebba....abeeeeeeeeeeeeba....abeebbbbbbbbeeba....adebbbbbbbbbbeda.....adbbbbbbbbbbda..........bbbbbb","hair:16|d3":"..............................................................................................................................aaaaaaaa...........adeffffbdaa........adbbbefffebda.......abbeffffffeeda......aeffffffffeeba......ae...ffffeeeea............eeebbbea.............ebbbbba.............ebbbbda............eb.bbda................b.a","hair:16|d7":".............................................................................................................................aaaaaaaa...........adefffebdaa........adefffffeeeda.......aefffffffebeda......afffffffffbbea......af........fbba.................eba.................eba.................eda................eda","hair:17|d0":".............................................................................................................................aaaaaaaaaa.........adbffffffbda........abffffffffba........aeeeeeeeeeea........aeeeeeeeeeea........ab........ba","hair:17|d4":"..............................................................................................................................aaaaaaaaaa.........adbefffffbda........abefffffffba........abbeeeeeeef.........abbbeeeeeee.........abbb","hair:17|d1":"..............................................................................................................................aaaaaaaa...........adfffffeda.........adfffffffea.........abbbeeeeefa.........abbbbeeeeea.........abbbbbe.............abbb................adbb","hair:17|d5":"..............................................................................................................................aaaaaaaaaa.........adbffffffbda........abffffffffba........aeeeeeeeeeea........aeeeeeeeeeea........abeeeeeeeeba..........beeeeeeb","hair:17|d2":".............................................................................................................................aaaaaaaaaa.........adbffffffbda........abffffffffba........aeeeeeeeeeea........aeeeeeeeeeea........abeeeeeeeeba..........beeeeeeb","hair:17|d6":"............................................................................................................................aaaaaaaaaa.........adbffffffbda........abffffffffba........aeeeeeeeeeea........aeeeeeeeeeea........abeeeeeeeeba..........beeeeeeb","hair:17|d3":"..............................................................................................................................aaaaaaaa...........adefffffda..........aefffffffda.........afeeeeebbba.........aeeeeebbbba.............ebbbbba................bbba................bbda","hair:17|d7":"............................................................................................................................aaaaaaaaaa.........adbfffffebda........abfffffffeba.........feeeeeeebba.........eeeeeeebbba................bbba","hair:18|d0":"..............................................................................................................................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda......abffffffffffba......affffffffffffa......afff......fffa......aee........eea.......ee........ee","hair:18|d4":"..............................................................................................................................aaaaaaaa..........aadfffffbdaa.......adbffffffffbda......abffffffffffba......affffffffffffa......afffff..............aeeef...............abee................adbe.................ad","hair:18|d1":"..............................................................................................................................aaaaaaaa..........aadbffffbda........adbfffffffbda.......abfffffffffba.......aeffffffffffa.......aefffffffffea.......abffffff............adbeeff..............adeee.................be","hair:18|d5":"...............................................................................................................................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda......abffffffffffba......affffffffffffa......affffffffffffa......aeffffffffffea.......eeffffffffee.........eeeeeeeeee...........beeeeeeb","hair:18|d2":"..............................................................................................................................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda......abffffffffffba......affffffffffffa......affffffffffffa......aeffffffffffea.......eeffffffffee.........eeeeeeeeee...........beeeeeeb","hair:18|d6":".............................................................................................................................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda......abffffffffffba......affffffffffffa......affffffffffffa......aeffffffffffea.......eeffffffffee.........eeeeeeeeee...........beeeeeeb","hair:18|d3":"..............................................................................................................................aaaaaaaa...........adbffffbdaa........adbfffffffbda.......abfffffffffba.......affffffffffea.......aefffffffffea............ffffffba.............ffeebda..............eeeda................eb","hair:18|d7":"..............................................................................................................................aaaaaaaa..........aadbfffffdaa.......adbffffffffbda......abffffffffffba......affffffffffffa..............fffffa...............feeea................eeba................ebda.................da","hair:19|d0":".............................................................................................aaa...........aaaaaadfda........aadbfffffebda......adbefffffebbea.....adbebeeeeebbefa.....abbbeffffffffba.....abbeffffffffeda.....abe........eba........e........e","hair:19|d4":".............................................................................................aaa...........aaaaaadfda........aadbfffffebda......adbbfffffebbea.....adbbbeeeeebbefa.....abbbeffffffffba.....abbeffffffffeda.....abeee................a..e","hair:19|d1":".............................................................................................aaa...........aaaaaadfda........aadefffffebda......adbeeefffebbea.....adbbbbeeeebbfea.....abbeeeeffffffba.....abeeeeffffffeda.....aebbbbbb...daa......adbbb.bb.............adbb..b","hair:19|d5":".....................................................................................aaa................adfdaaaaaa.........adbefffffbdaa.......aebbefffffebda......afebbeeeeebebda.....abffffffffebbba.....adeffffffffebba......abbbbbbbbbbeba........bbbbbbbbbb","hair:19|d2":"....................................................................................aaa................adfdaaaaaa.........adbefffffbdaa.......aebbefffffebda......afebbeeeeebebda.....abffffffffebbba.....adeffffffffebba......abbbbbbbbbbeba........bbbbbbbbbb","hair:19|d6":"............................................................................................aaa...........aaaaaadfda........aadbfffffebda......adbefffffebbea.....adbebeeeeebbefa.....abbbeffffffffba.....abbeffffffffeda.....abebbbbbbbbbba........bbbbbbbbbb","hair:19|d3":"....................................................................................aaa................adfdaaaaaa.........adbefffffedaa.......aebbefffeeebda......aefbbeeeebbbbda.....abffffffeeeebba.....adeffffffeeeeba......aad...bbbbbbea............bb.bbbda............b..bbda","hair:19|d7":"....................................................................................aaa................adfdaaaaaa.........adbefffffbdaa.......aebbefffffbbda......afebbeeeeebbbda.....abffffffffebbba.....adeffffffffebba...............eeeba...............e..a","hair:20|d0":".........................................................................................................aaaa..aaaa.........adbbdaadbbda.......adfbbbbbbbbfda.....adffffbbbbffffda....affffeeeeeeffffa....aeffeee..eeeffea....aefe........efea....aee..........eea....abe..........eba....adbe........ebda.....ad..........da","hair:20|d4":"........................................................................................................aaaaaaaaaaa........adefebbbbbbda......adefeebeebbefda.....aefeebfeebbeefda....affebfeeebbeeffa....affbffeee..eeffa....affbffe......ffa....aefbff........fa....aeebef........ea....adebee........ea.....adbbee......eea......ad","hair:20|d1":"........................................................................................................aaaaaaaaaaa........adeeebbbbeeda......adefebbfebefea......aefebbfeebbffa......affbbfeeebbefa......affbffeee..bea......affbffee....ba......aefbffee............aeebefee............adebee.ee............adbbee","hair:20|d5":".........................................................................................................aaaa..aaaa.........adbbdaadbbda.......adfbbbbbbbbfda.....adffffbbbbffffda....affffefeefeffffa....aeffeffeeffeffea....aefbfffbbfffbfea....aeebffebbeffbeea....abebbfbbbbfbbeba....adbebebbbbebebda.....ad..........da","hair:20|d2":".........................................................................................................aaaa..aaaa.........adbbdaadbbda.......adfbbbbbbbbfda.....adffffbbbbffffda....affffefeefeffffa....aeffeffeeffeffea....aefbfffbbfffbfea....aeebffebbeffbeea....abebbfbbbbfbbeba....adbebebbbbebebda.....ad..........da","hair:20|d6":".........................................................................................................aaaa..aaaa.........adbbdaadbbda.......adfbbbbbbbbfda.....adffffbbbbffffda....affffefeefeffffa....aeffeffeeffeffea....aefbfffbbfffbfea....aeebffebbeffbeea....abebbfbbbbfbbeba....adbebebbbbebebda.....ad..........da","hair:20|d3":".........................................................................................................aaaaaaaaaaa........adeebbbbeeeda.......aefebefbbefeda......affbbeefbbefea......afebbeeefbbffa......aeb..eeeffbffa......ab....eeffbffa............eeffbfea............eefebeea...........ee.eebeda.............eebbda","hair:20|d7":".........................................................................................................aaaaaaaaaaa........adbbbbbbefeda......adfebbeebeefeda....adfeebbeefbeefea....affeebbeeefbeffa....affee..eeeffbffa....aff......effbffa....af........ffbfea....ae........febeea....ae........eebeda....aee......eebbda.................da","hair:21|d0":".............................................................................................................................aaaa..aaaa.........adbebaabebda.......adefffeefffeda.....adeffffeeffffeda....aefffff..fffffea....affff......ffffa...adfff........fffda..abfff........fffba..aeff..........ffea..aeee..........eeea..aeeb..........beea.adeed..........deedaabeda..........adebaaaaa............aaaa","hair:21|d4":".............................................................................................................................aaaa..aaaa.........adbebaabefda.......adffeebbeeefda.....adfffeebbfeeffda....afffeeeebbffffea....affeeffe....fffa....affbfff......ffa....affbff........ea....affbff..............afebfe..............aeebee.............adebbee.............aebbeea.............aaaaaa","hair:21|d1":".............................................................................................................................aaaa..aaaa.........adbebaabefda.......adffeebbeeefda.....adfffeebbfeeffa.....aeffeeffbbffffa.....affeefffe...ffa.....affbeffee....fa.....affbffbee....da.....affbffbee...........afebffbe............aeebffbb...........adebbffbb...........aebbffbbbd..........aaaaadbbda...............aaaa","hair:21|d5":".............................................................................................................................aaaa..aaaa.........adeedaadeeda.......adeebebbebeeda.....adeebffbbffbeeda....aefbffeeeeffbfea....afbffeefeeeffbfa...adfbffeeffeeffbfda..aefbffebffbeffbfea..affbffebffbeffbffa..affbffbbffbbffbffa..afebfebbefbbefbefa.adebbeebbeebbeebbedaaeebeebbbbeebbeebbeaaaaaaaaaaaaaaaaaaaaa","hair:21|d2":".............................................................................................................................aaaa..aaaa.........adeedaadeeda.......adeebebbebeeda.....adeebffbbffbeeda....aefbffeeeeffbfea....afbffeefeeeffbfa...adfbffeeffeeffbfda..aefbffebffbeffbfea..affbffebffbeffbffa..affbffbbffbbffbffa..afebfebbefbbefbefa.adebbeebbeebbeebbedaaeebeebbbbeebbeebbeaaaaaaaaaaaaaaaaaaaaa","hair:21|d6":".............................................................................................................................aaaa..aaaa.........adeedaadeeda.......adeebebbebeeda.....adeebffbbffbeeda....aefbffeeeeffbfea....afbffeefeeeffbfa...adfbffeeffeeffbfda..aefbffebffbeffbfea..affbffebffbeffbffa..affbffbbffbbffbffa..afebfebbefbbefbefa.adebbeebbeebbeebbedaaeebeebbbbeebbeebbeaaaaaaaaaaaaaaaaaaaaa","hair:21|d3":".............................................................................................................................aaaa..aaaa.........adfebaabebda.......adfeeebbeeffda......affeefbbeefffda.....affffbbffeeffea.....aff...efffeeffa.....af....eeffebffa.....ad....eebffbffa...........eebffbffa............ebffbefa............bbffbeea............bbffbbeda..........dbbbffbbea..........adbbdaaaaa...........aaaa","hair:21|d7":".............................................................................................................................aaaa..aaaa.........adfebaabebda.......adfeeebbeeffda.....adffeefbbeefffda....aeffffbbeeeefffa....afff....effeeffa....aff......fffbffa....ae........ffbffa..............ffbffa..............efbefa..............eebeea..............eebbeda.............aeebbea..............aaaaaa","hair:22|d0":"...................................................................aaaaaa.............adeffeda............abffffba............aefeefea.........aaabbeeeebbaaa.....adeffffeeffffeda....abffffebbeffffba....afeeee....eeeefa....aeee........eeea....afe..........efa....aff..........ffa....aff..........ffa....aff..........ffa....abf..........fba....adb..........bda.....aa..........aa","hair:22|d4":".................................................................aaaaaa.............adeffeda............abffffba............aefeeefda..........adbbeeebbdaaaa.....adeffffeeffffeda....abffffebbeffffba....affffeef....eefa....aeeeeef.......ea....aeeeef........da....aeeeff..............aeeeff..............aeebff..............abebff..............adbbff...............aadbf.................aaa","hair:22|d1":".............................................aaaaa..............adffeda............adffffeda...........aeeeeefeda..........abeeeeefeda.........adbeeebeeeda.........abbbbeeffea........adbbbeeffffa.......adefffeeee..........aeffffeef...........aefffeef............aeeeeeff............aeeeebff............abeebbff............adbebbff.............adbbbff..............aaaaef..................aa","hair:22|d5":".......................................................................................aaaaaa.............adbffbda...........adbffffbda........aadbbffffbbdaa.....adeffebffbeffeda....abfffbbbbbbfffba....afffbbbbbbbbfffa....affbbebbbbebbffa....affefeeeeeefeffa....affeffeeeeffeffa....afebffffffffbffa....aebbffffffffbbea....abbbeffffffebbba....adbbeeffffeebbda.....aaaaaaaaaaaaaa","hair:22|d2":".......................................................................................aaaaaa.............adbffbda...........adbffffbda........aadbbffffbbdaa.....adeffebffbeffeda....abfffbbbbbbfffba....afffbbbbbbbbfffa....affbbebbbbebbffa....affefeeeeeefeffa....affeffeeeeffeffa....afebffffffffbffa....aebbffffffffbbea....abbbeffffffebbba....adbbeeffffeebbda.....aaaaaaaaaaaaaa","hair:22|d6":".......................................................................................aaaaaa.............adbffbda...........adbffffbda........aadbbffffbbdaa.....adeffebffbeffeda....abfffbbbbbbfffba....afffbbbbbbbbfffa....affbbebbbbebbffa....affefeeeeeefeffa....affeffeeeeffeffa....afebffffffffbffa....aebbffffffffbbea....abbbeffffffebbba....adbbeeffffeebbda.....aaaaaaaaaaaaaa","hair:22|d3":"..................................................aaaaa..............adeffda............adeffffda..........adefeeeeea.........adefeeeeeba........adeeebeeebda........aeffeebbbba.........affffeebbbda...........eeeefffeda...........feeffffea............feefffea............ffeeeeea............ffbeeeea............ffbbeeba............ffbbebda............ffbbbda.............feaaaa..............aa","hair:22|d7":".....................................................................aaaaaa.............adeffeda............abffffba...........adfeeefea.......aaaadbbeeebbda.....adeffffeeffffeda....abffffebbeffffba....afee....feeffffa....ae.......feeeeea....ad........feeeea..............ffeeea..............ffeeea..............ffbeea..............ffbeba..............ffbbda..............fbdaa...............aaa","hair:23|d0":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adfbbffbbfda.......adbfebffbefbda......afbffeffeffbfa.....adfbeffffffebfda....abffbeffffebffba....aebffbeeeebffbea....aeebffffffffbeea....abee........eeba....ad............da","hair:23|d4":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adfbbffbbfda.......adbfebffbefbda......aebffeffeffbea.....adebbffffffbbfda....abefeeffffeeffba....abbffeeffeeffbba....aebbffffffffbbea.....aebbb.......eea.........b........da","hair:23|d1":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adebbffbbfda.......adbebbffbefbda......aebfebffeffbea.....adebeffffffebfa.....abeebeffffebffa.....abbefbbeebbffda.....aebbffffffffda......aeebeffffff.........adeeee.ee............adeee..e.............ad","hair:23|d5":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adebbffbbeda.......adbfbbffbbfbda......aebffeffeffbea.....adebbffffffebeda....abeebeffffebeeba....abbfebeeeebefbba....abbbffffffffbbba....adbbbeeeeeebbbda.....adbeeeeeeeeb","hair:23|d2":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adebbffbbeda.......adbfbbffbbfbda......aebffeffeffbea.....adebbffffffebeda....abeebeffffebeeba....abbfebeeeebefbba....abbbffffffffbbba....adbbbeeeeeebbbda.....adbeeeeeeeeb","hair:23|d6":"........aaa.................abda.............aaadfedaaa..........aedbffbdea.........adebbffbbeda.......adbfbbffbbfbda......aebffeffeffbea.....adebbffffffebeda....abeebeffffebeeba....abbfebeeeebefbba....abbbffffffffbbba....adbbbeeeeeebbbda.....adbeeeeeeeeb","hair:23|d3":".........aaa................adba.............aaadefdaaa..........aedbffbdea.........adfbbffbbeda.......adbfebffbbebda......aebffeffbefbea......afbeffffffebeda.....affbeffffebeeba.....adffbbeebbfebba......adffffffffbbea.........ffffffebeea...........ee.eeeeda...........e..eeeda.................da","hair:23|d7":".........aaa................adba.............aaadefdaaa..........aedbffbdea.........adfdbffbdfda.......adbfeeffeefbda......aebffeffeffbea.....adfbbffffffbbeda....abffeeffffeefeba....abbffeeffeeffbba....aebbffffffffbbea....aee.......bbbea.....ad........b","hair:24|d0":"..............................................................................................................................aaa..aaa.........aaadedaadedaaa......afdbffddffbdfa......affbbffffbbffa......abffeeffeeffba......abb........bba......ab..........ba","hair:24|d4":"..............................................................................................................................aaa..aaa.........aaadfdaadfdaaa......afdbffddffbdfa......affbbffffbbffa......abffeeffeeffea......abbffe......ea......adbbb................ad...................a","hair:24|d1":"..........................................................................................................aaa..aaa.........aaadfdaadfdaaa......afdbffddffbdfa......affbbffffbbffa......abffbeffebffba......abbffeeeeffbba......adbbbbbb...ba........adbb.bb...a","hair:24|d5":"..............................................................................................................................aaa..aaa.........aaadedaadedaaa......afdbffddffbdfa......affbbffffbbffa......abffeeffeeffba......abbffeeeeffbba......adbbbbbbbbbb.........adbbbbbbbb...........a","hair:24|d2":"..............................................................................................................................aaa..aaa.........aaadedaadedaaa......afdbffddffbdfa......affbbffffbbffa......abffeeffeeffba......abbffeeeeffbba......abbbbbbbbbbbba......adbbbbbbbbbbda","hair:24|d6":"..............................................................................................................................aaa..aaa.........aaadedaadedaaa......afdbffddffbdfa......affbbffffbbffa......abffeeffeeffba......abbffeeeeffbba........bbbbbbbbbbda.........bbbbbbbbda..................a","hair:24|d3":"..........................................................................................................aaa..aaa.........aaadfdaadfdaaa......afdbffddffbdfa......affbbffffbbffa......abffbeffebffba......abbffeeeeffbba.......ab...bbbbbbda........a...bb.bbda..................a","hair:24|d7":"..............................................................................................................................aaa..aaa.........aaadfdaadfdaaa......afdbffddffbdfa......affbbffffbbffa......aeffeeffeeffba......ae......effbba...............bbbda.................da..................a","hair:25|d0":"..........................aaaaaaaa..........aadeffffedaa.......adeffffffffeda.....adeffffffffffeda....aefffff..fffffea....afff........fffa....aff..........ffa....aee..........eea....aee..........eea....aee..........eea....aee..........eea....aee..........eea....aee..........eea....aeba........abea....abda........adba....aaaa........aaaa","hair:25|d4":".........................aaaaaaaaaa.........adeffffffeda.......adffffffffffda.....adffffffffffffda....aeffeffff..ffffda...affefff......ffea...affeff........ffa...affbff........ffa...afebfe........fea...aeebee........eea...aeebee........eea...aeebee........eea...aeedee........eea...aebdbea......aeba...abdadba......abda...aaa.aaa......aaaa","hair:25|d1":".......................aaaaaaaaaa.........adeffffffeda.......adfffffffffeda.....adfffffffffffea.....aefffffffffff.a.....afffefffefff........affeeffeeff.........affeeffeeff.........affeeffeeff.........affeeffeeff.........affbeffebff.........aefbbfebbfe.........aeebbeebbee.........aeebbeebbeea........adedaedadeda........aaaa.aa.aaaa","hair:25|d5":".........................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda.....adbffffffffffbda....abffffffffffffba....affffffffffffffa....affffffffffffffa....affeffeffeffeffa....affeffeffeffeffa....affeffeffeffeffa....afebefbefbefbefa....aeebeebeebeebeea....aeebeebeebeebeea....aeebeebeebeebeea....aedadeadeadeadea....aaa.aa.aa.aa.aaa","hair:25|d2":"..........................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda.....adbffffffffffbda....abffffffffffffba....affffffffffffffa....affffffffffffffa....affeffeffeffeffa....affeffeffeffeffa....affeffeffeffeffa....afebefbefbefbefa....aeebeebeebeebeea....aeebeebeebeebeea....aeebeebeebeebeea....aedadeadeadeadea....aaa.aa.aa.aa.aaa","hair:25|d6":"...........................aaaaaaaa..........aadbffffbdaa.......adbffffffffbda.....adbffffffffffbda....abffffffffffffba....affffffffffffffa....affffffffffffffa....affeffeffeffeffa....affeffeffeffeffa....affeffeffeffeffa....afebefbefbefbefa....aeebeebeebeebeea....aeebeebeebeebeea....aeebeebeebeebeea....aedadeadeadeadea....aaa.aa.aa.aa.aaa","hair:25|d3":"...........................aaaaaaaaaa.........adeffffffeda.......adefffffffffda......aefffffffffffda.....a.fffffffffffea........fffefffefffa.........ffeeffeeffa.........ffeeffeeffa.........ffeeffeeffa.........ffeeffeeffa.........ffbeffebffa.........efbbefbbfea.........eebbeebbeea........aeebbeebbeea........adedadeadeda........aaaa.aa.aaaa","hair:25|d7":".........................aaaaaaaaaa.........adeffffffeda.......adffffffffffda.....adffffffffffffda...adffff..ffffeffea...aeff......fffeffa...aff........ffeffa...aff........ffbffa...aef........efbefa...aee........eebeea...aee........eebeea...aee........eebeea...aee........eedeea...abea......aebdbea...adba......abdadba...aaaa......aaa.aaa","hair:26|d0":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......affffeeeeffffa......aeffeeeeeeffea......aee........eea......aee........eea......aee........eea......aee........eea......aee........eea......aee........eea......aeb........bea......aed........dea......aaaa......aaaa","hair:26|d4":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......abffffeeeeeffa......aeeffeeeeeeefa......aeeeee..............aeeee...............aeeee...............aeeee...............aeeee...............aeeee...............abeee...............adeed................aaaa","hair:26|d1":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffa.......abffffffeeeea.......aeeffffeeeeea.......aeeeeeee............aeeeeeee............aeeeeeee............aeeeeeee............aeeeeeee............aeeeeeee............abeeeeeb............adeeeeed.............aaaaaaa","hair:26|d5":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......abffffffffffba......aeffffffffffea......aeeffffffffeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......abeeeeeeeeeeba......adeeeeeeeeeeda.......aaaaaaaaaaaa","hair:26|d2":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......abffffffffffba......aeffffffffffea......aeeffffffffeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......abeeeeeeeeeeba......adeeeeeeeeeeda.......aaaaaaaaaaaa","hair:26|d6":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......abffffffffffba......aeffffffffffea......aeeffffffffeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......aeeeeeeeeeeeea......abeeeeeeeeeeba......adeeeeeeeeeeda.......aaaaaaaaaaaa","hair:26|d3":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda........affffffffffda.......aeeeeffffffba.......aeeeeeffffeea............eeeeeeea............eeeeeeea............eeeeeeea............eeeeeeea............eeeeeeea............eeeeeeea............beeeeeba............deeeeeda............aaaaaaa","hair:26|d7":"..........................................................................................................aaaaaaaa...........adeffffeda.........adffffffffda.......adffffffffffda......affeeeeeffffba......afeeeeeeeffeea..............eeeeea...............eeeea...............eeeea...............eeeea...............eeeea...............eeeea...............eeeba...............deeda...............aaaa","hair:27|d0":"..................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aefffbeffebfffea....adbebbeeeebbebda....abfeebbeebbeefba...adfeb........befda..afee..........eefa..adbe..........ebda...aee..........eea....abee........eeba....ade..........eda.....ae..........ea......adb........bda.......aa........aa","hair:27|d4":"..................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aeffffffffffffea....adbbeeffebbbebda....abfeeffebbbeffba...adfebffe......ffa...afebbff........da...adbbeff..............abeeef..............adefeef..............adffe................adff.................adbd.................aaa","hair:27|d1":".................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aeffffffffffffea....adbbeefffbbbebda....abfeefffbbbeffba...adfebfffbfe...ffa...afebbffeff....dfa...adbbeffeff.....a.....abeeefeef...........adefeefeef...........adffeebe.............adffbde..............adbd.bd..............aaa.aa","hair:27|d5":"...................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aefffbeffebfffea....adbebbeeeebbebda....abfeefbefbfeefba...adfeefebffbefeefda..afeeffeeffeeffeefa..adbbffeeffeeffbbda...aeeffbeffebffeea....abeffbbefbbffeba....adeefbbeebbfeeda.....aebefbdebfebea......adbadbaabdabda.......aa.aa..aa.aa","hair:27|d2":"..................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aefffbeffebfffea....adbebbeeeebbebda....abfeefbefbfeefba...adfeefebffbefeefda..afeeffeeffeeffeefa..adbbffeeffeeffbbda...aeeffbeffebffeea....abeffbbefbbffeba....adeefbbeebbfeeda.....aebefbdebfebea......adbadbaabdabda.......aa.aa..aa.aa","hair:27|d6":"..................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aefffbeffebfffea....adbebbeeeebbebda....abfeefbefbfeefba...adfeefebffbefeefda..afeeffeeffeeffeefa..adbbffeeffeeffbbda...aeeffbeffebffeea....abeffbbefbbffeba....adeefbbeebbfeeda.....aebefbdebfebea......adbadbaabdabda.......aa.aa..aa.aa","hair:27|d3":"...................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aeffffffffffffea....adbebbbfffeebbda....abffebbbfffeefba....aff...efbfffbefda...afd....ffeffbbefa....a.....ffeffebbda..........feefeeeba..........feefeefeda...........ebeeffda............edbffda............db.dbda.............aa.aaa","hair:27|d7":"..................................................................aaaaaaaa............aebddbea............adfeefda........aaaadbffffbdaaaa....afdbeffffffebdfa....aeffffffffffffea....adbebbbeffeebbda....abffebbbeffeefba....aff......effbefda...ad........ffbbefa.............ffebbda.............feeeba.............feefeda..............effda...............ffda...............dbda................aaa","hair:28|d0":".......................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adeffffffffffeda....abffffffffffffba...adffffffffffffffda..abfffff.ff.fffffba..abbfff...f..fffbba..abbb..........bbba..abbd..........dbba..adba..........abda...aaa..........aaa","hair:28|d4":"........................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adffffffffffffda...adffffffffffffffda..abfffffffffffffffa..abbfffff.ff.ffffea..abbbfff...f..ffeba..abbbbf........bbba..adbbb.........dbba...adb...........bda....ad...........aa","hair:28|d1":"......................................................................................aaaaaaaaa.........aadefffffeda.......adefffffffffda.....adefffffffffffda....abffffffffffffea...adbfffffffffffffa...abbbffffffffffffa...abbbbffffff..ffea...abbbbbefff...ffa....adbbbbbbb............adbbbbbb.............aadbbbb","hair:28|d5":".......................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adeffffffffffeda....abffffffffffffba...adeffffffffffffeda..abeffffffffffffeba..aeeeffffffffffeeea..aeeebbbbbbbbbbeeea..abeeebbbbbbbbeeeba..adbeebbbbbbbbeebda...aaabbbbbbbbbbaaa","hair:28|d2":".......................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adeffffffffffeda....abffffffffffffba...adeffffffffffffeda..abeffffffffffffeba..aeeeffffffffffeeea..aeeebbbbbbbbbbeeea..abeeebbbbbbbbeeeba..adbeebbbbbbbbeebda...aaabbbbbbbbbbaaa","hair:28|d6":".......................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adeffffffffffeda....abffffffffffffba...adeffffffffffffeda..abeffffffffffffeba..aeeeffffffffffeeea..aeeebbbbbbbbbbeeea..abeeebbbbbbbbeeeba..adbeebbbbbbbbeebda...aaabbbbbbbbbbaaa","hair:28|d3":".....................................................................................aaaaaaaaa..........adefffffedaa.......adfffffffffeda.....adfffffffffffeda....aeffffffffffffba....afffffffffffffbda...affffffffffffbbba...aeff..ffffffbbbba....aff...fffebbbbba...........bbbbbbbda...........bbbbbbda............bbbbdaa","hair:28|d7":"......................................................................................aaaaaa...........aaadeffedaaa.......adeffffffffeda.....adffffffffffffda...adffffffffffffffda..afffffffffffffffba..aeffff.ff.fffffbba..abeff..f...fffbbba..abbb........fbbbba..abbd.........bbbda..adb...........bda....aa...........da","hair:29|d0":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbeeeeeebffa.....aebbefbfebfebbea....affbffbffbffbffa.....aeb........bea......ab..........ba......ab..........ba","hair:29|d4":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbeeeeeebffa.....afebefbfebfebefa....affbffbffbffbffa.....aebbbb.......a.....afbbef........a.....affbff...............aa","hair:29|d1":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbeebbeebffa.....afebefbfebfebefa....affbffbffbffbffa.....abbbbebbb...aa.....afebefbef...........affbffbff............aa.bb.bb","hair:29|d5":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbbebbebbffa.....aebbefbefbfebbea....affbffbffbffbffa.....aeebbebbebbeea......aebefbefbfebea.......abffbffbffb..........abbebbebb","hair:29|d2":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbbebbebbffa.....aebbefbefbfebbea....affbffbffbffbffa.....aeebbebbebbeea......aebefbefbfebea.......abffbffbffbaa.........bbebbebb","hair:29|d6":"..........................................................................................................aa.aa.aa..........aaefaefafeaa.......afeffbffbffefa......affbbebbebbffa.....aebbefbefbfebbea....affbffbffbffbffa.....aeebbebbebbeea......aebefbefbfebea........bffbffbffba..........bbebbebba","hair:29|d3":"..........................................................................................................aa.aa.aa..........aaefafeafeaa.......afeffbffbffefa......affbeebbeebffa.....afebefbefbfebefa....affbffbffbffbffa.....aa...bbbebbbba............febfebefa...........ffbffbffa...........bb.bb.aa","hair:29|d7":"..........................................................................................................aa.aa.aa..........aaefafeafeaa.......afeffbffbffefa......affbeeeeeebffa.....afebefbefbfebefa....affbffbffbffbffa.....a.......bbbbea......a........febbfa..............ffbffa.................aa","hair:30|d0":"....................................................................................aaaaaaa..aa........adbfffedaafda......adbfffffeddffda....adbfffbfffbbeffa....abeffbfffebbeefa....aeebbeffe...eeea....aebbeeeb.....eea....adbbeeb.......ea.....ad","hair:30|d4":".....................................................................................aaaaaaa..aa........adbfffedaafda......adbfffffeddffda....adbfffbfffbbeffa....abeffbfffebbeefa....aeebbeffe...eeea....aebbeeeb.....eea....adbbeeb.......da.....ad","hair:30|d1":"....................................................................................aaaaaaaa...........adbffeeedaa........adbfffeffebda......adbfffbfffbeeda.....abeffbfffbffeba.....aeeebeffbfffbba.....aeebeeebfff..ba.....adbbeeb.ff...........adbbb................adb..................ad","hair:30|d5":"......................................................................................aa..aaaaaaa........adeaadefffbda......adefddefffffbda.....aeffbbfffbfffbda....affeebefffbffeba....affeeeeeffebbeea....aefeeebbeeeebbea....aeefebbbbeeebbda.......ebbbbbbe..da..........bbbb","hair:30|d2":".....................................................................................aa..aaaaaaa........adeaadefffbda......adefddefffffbda.....aeffbbfffbfffbda....affeebefffbffeba....affeeeeeffebbeea....aefeeebbeeeebbea....aeefebbbbeeebbda.......ebbbbbbe..da..........bbbb","hair:30|d6":"....................................................................................aa..aaaaaaa........adeaadefffbda......adefddefffffbda.....aeffbbfffbfffbda....affeebefffbffeba....affeeeeeffebbeea....aefeeebbeeeebbea....aeefebbbbeeebbda.......ebbbbbbe..da..........bbbb","hair:30|d3":"........................................................................................aaaaaaaa..........aadebeffbda........adbeffbfffbda......adeebfffefffbda.....abeffefffbffeba.....abbfffbffebeeea.....ab..fffbeeebeea..........ff.beebbda..............bbbda................bda.................da","hair:30|d7":"....................................................................................aa..aaaaaaa........adfaadefffbda......adffddefffffbda.....affebbfffbfffbda....afeebbefffbffeba....aeee...effebbeea....aee.....beeebbea....ad.......beebbda.................da","hair:1|d0":"..................................................................................................................................................aaaaaaaa..........aadbeeeebdaa........abeeeeeeeeba........aeffffffffea........ab........ba","hair:1|d4":"..................................................................................................................................................aaaaaaaaaa.........adbeeeeeebda........abeeefffffba........aeeefffffffa........aeef","hair:1|d1":"..................................................................................................................................................aaaaaaaaa..........adbeffffeda.........abeffffffea.........aeeeffffffa.........abbb................abb.................ab..................a","hair:1|d5":"....................................................................................................................................................aaaaaa............aadbffbdaa.........adeffffffeda........aeeffffffeea........abeeeeeeeeba.........bbeeeeeebb...........bbbbbbbb","hair:1|d2":"..................................................................................................................................................aaaaaaaa...........adbffffbda.........adffffffffda........aeeffffffeea........aeeeeeeeeeea.........beeeeeeeeb..........bbeeeeeebb","hair:1|d6":"..................................................................................................................................................aaaaaa............aadbffbdaa.........adeffffffeda........aeeffffffeea........abeeeeeeeeba.........bbeeeeeebb...........bbbbbbbb","hair:1|d3":".................................................................................................................................................aaaaaaaaa..........adeffffebda.........aeffffffeba.........affffffeeea..........a.....bbba.................bba..................ba...................a","hair:1|d7":"................................................................................................................................................aaaaaaaaaa.........adbeeeeeebda........abfffffeeeba........afffffffeeea................feea","hair:2|d0":".........................................................................................................aa..aa..aa.........afeaafeaafea........affbbffbbffa........affbeffebffa........aeffffffffea........abeffffffeba........ab........ba","hair:2|d4":"...........................................................................................................aa..aa..aa.........afeaafeaafea........affbbffbbffa.......adffebffebffa.......abfffffffffea.......abefffffffeda.......abb........a","hair:2|d1":".........................................................................................................aa..aa..aa.........aefaafeaafea........affbbffbbffa........affbeffebffa........aeffffffffea........abeffffffeda........adbbbbbbbba..........abb.bb","hair:2|d5":".........................................................................................................aa..aa..aa.........afeaafeaafea........affbbffbbffa........affbeffebffa........aeffffffffea........abeffffffeba........abbbbbbbbbba..........bbbbbbbb","hair:2|d2":".........................................................................................................aa..aa..aa.........afeaafeaafea........affbbffbbffa........affbeffebffa........aeffffffffea........abeffffffeba........abbbbbbbbbba..........bbbbbbbb","hair:2|d6":".........................................................................................................aa..aa..aa.........afeaafeaafea........affbbffbbffa........affbeffebffa........aeffffffffea........abeffffffeba........abbbbbbbbbba..........bbbbbbbb","hair:2|d3":".........................................................................................................aa..aa..aa.........aefaaefaafea........affbbffbbffa........affbeffebffa........aeffffffffea........adeffffffeba.........abbbbbbbbda.............bb.bba","hair:2|d7":".......................................................................................................aa..aa..aa.........aefaaefaaefa........affbbffbbffa........affbeffbeffda.......aefffffffffba.......adefffffffeba........a........bba"}},L="abcdefghijklmnopqrstuvwxyz";for(var k in D.h){var g=D.h[k],m={"!":1};for(var i=0;i<g.length;i++){var c=g.charAt(i);if(c===".")continue;m[((i%20)-10)+","+(Math.floor(i/20)-23)]=D.p[L.indexOf(c)];}PT[k]=m;if(/\|d0$/.test(k))PT[k.replace(/\|d0$/,"")]=m;}})();
  /* one-time fix for copies saved on a device: the afro's dark band and erased row under it (rows -12 and -11) are gone, so it sits on the head with nothing dead underneath */
  /* hair fixes painted on a test character in fixed colours (the blue hair colour, and the palette purple) follow each player's hair colour now */
  (function(){var MAP={"#4a9be8":"@h0","#1f8fbf":"@h-0.3","#7f77dd":"@h0"},ch=false;for(var k in PT){if(k.indexOf("hair:")!==0)continue;var m=PT[k];for(var q in m){var r=MAP[String(m[q]).toLowerCase()];if(r){m[q]=r;ch=true;}}}
    try{if(ch&&localStorage.getItem("uk_paint"))localStorage.setItem("uk_paint",JSON.stringify(PT));}catch(e){}})();
  try{if(!localStorage.getItem("uk_paint_fx1")){var h5=PT["hair:5"];if(h5)for(var k5 in h5)if(/,-1[12]$/.test(k5))delete h5[k5];localStorage.setItem("uk_paint_fx1","1");if(h5&&localStorage.getItem("uk_paint"))localStorage.setItem("uk_paint",JSON.stringify(PT));}}catch(e){}
  function ptSave(){try{localStorage.setItem("uk_paint",JSON.stringify(PT));}catch(e){}}
  function ptBuild(key,cols){return ptBuildM(PT[key],cols);}
  /* ---- colour keys: art painted in the key colours follows the player's own colours ----
     Shades of pure magenta are the hair colour, cyan the top, yellow the bottoms, orange the skin. The shade is kept: a lighter
     magenta becomes a lighter version of their hair colour. A painted pixel stores a token such as "@h0.3" (hair, 30% lighter). */
  var KEYCOL={h:"#FF00FF",t:"#00FFFF",b:"#FFFF00",s:"#FF8000"},KEYHUE={h:300,t:180,b:60,s:30},PLOOK=null;
  function keyTok(hex){var c=rgb(hex),r=c[0]/255,g2=c[1]/255,b2=c[2]/255,mx=Math.max(r,g2,b2),mn=Math.min(r,g2,b2),l=(mx+mn)/2,d=mx-mn;if(d<0.12)return null;
    var sat=l>0.5?d/(2-mx-mn):d/(mx+mn);if(sat<0.97)return null;   /* only fully saturated colours are keys */
    var hu=mx===r?60*(((g2-b2)/d)%6):mx===g2?60*((b2-r)/d+2):60*((r-g2)/d+4);if(hu<0)hu+=360;
    for(var k in KEYHUE){var dh=Math.abs(hu-KEYHUE[k]);dh=Math.min(dh,360-dh);if(dh<=2.5)return "@"+k+(Math.round((l-0.5)*2*100)/100);}return null;}
  function lookCols(L){L=L||{};return{h:colOf(L,"hair"),t:colOf(L,"top"),b:colOf(L,"bot"),s:colOf(L,"skin")};}
  function tokCol(v,cols){var k=v.charAt(1),a=+v.slice(2)||0,base=(cols&&cols[k])||KEYCOL[k];return Math.abs(a)<0.005?base:shade(base,Math.max(-0.95,Math.min(0.95,a)));}
  function ptBuildM(m,cols){if(!m)return null;var P=[],x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,k;
    for(k in m){if(!/^-?\d+,-?\d+$/.test(k))continue;var v=m[k];if(v.charAt(0)==="@"){if(!/^@[htbs]-?\d*\.?\d+$/.test(v))continue;v=tokCol(v,cols);}else if(v!=="0"&&!/^#[0-9a-fA-F]{6}$/.test(v))continue;var q=k.split(","),x=+q[0],y=+q[1];if(Math.abs(x)>400||Math.abs(y)>400)continue;P.push([x,y,v]);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    if(!P.length)return null;var w=x1-x0+1,h=y1-y0+1,c=document.createElement("canvas"),hc=null,cg,hg,any=false;c.width=w;c.height=h;cg=c.getContext("2d");
    P.forEach(function(e){if(e[2]==="0"){if(!hc){hc=document.createElement("canvas");hc.width=w;hc.height=h;hg=hc.getContext("2d");hg.fillStyle="#000";}hg.fillRect(e[0]-x0,e[1]-y0,1,1);}else{cg.fillStyle=e[2];cg.fillRect(e[0]-x0,e[1]-y0,1,1);any=true;}});
    return{c:any?c:null,h:hc,x0:x0,y0:y0};}
  var DUMMYG=null,HOLEC=null;
  function ptTok(key){var m=PT[key];if(!m)return false;if(m.__t===undefined)Object.defineProperty(m,"__t",{value:Object.keys(m).some(function(k){return typeof m[k]==="string"&&m[k].charAt(0)==="@";}),enumerable:false,writable:true});return m.__t;}
  function ptGet(key){if(POFF)return null;if(!ptTok(key)){if(!(key in PC))PC[key]=ptBuild(key);return PC[key];}
    var cols=lookCols(PLOOK),ck=key+"|"+cols.h+cols.t+cols.b+cols.s;if(!(ck in PC)){PC[ck]=ptBuild(key,cols);PCK.push(ck);if(PCK.length>400)delete PC[PCK.shift()];}return PC[ck];}   /* recoloured art: one copy per set of colours */
  var PCK=[];
  var PAINT={keyTok:keyTok,KEYCOL:KEYCOL,view:paintView,get:function(k){return PT[k];},set:function(k,m,nosave){if(m&&Object.keys(m).length)PT[k]=m;else delete PT[k];delete PC[k];Object.keys(PC).forEach(function(q){if(q.indexOf(k+"|")===0)delete PC[q];});if(!nosave)ptSave();},save:ptSave,all:function(){return PT;},
    load:function(o){PT=o&&typeof o==="object"?o:{};PC={};ptSave();},clear:function(){PT={};PC={};ptSave();},off:function(b){POFF=!!b;},
    count:function(){return Object.keys(PT).length;},
    replaced:function(k){return !(RAWHAIR&&k.indexOf("hair:")===0)&&!POFF&&!!(PT[k]&&PT[k]["!"]);},   /* redrawn from scratch: the original art is skipped, only the paint shows */
    dummy:function(){if(!DUMMYG){var dc=document.createElement("canvas");dc.width=dc.height=1;DUMMYG=dc.getContext("2d");}return DUMMYG;},
    /* instruments, keyboard, mic: erased pixels. The prop is drawn on a spare canvas, the holes cut out, then copied across */
    holes:function(key,g,x,y,p,fn){var e=POFF?null:ptGet(key);if(!e||!e.h||!g.canvas||!g.getTransform)return fn(g);
      var cvs=g.canvas,oc=HOLEC||(HOLEC=document.createElement("canvas"));if(oc.width!==cvs.width||oc.height!==cvs.height){oc.width=cvs.width;oc.height=cvs.height;}
      var o=oc.getContext("2d");o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation="source-over";o.clearRect(0,0,oc.width,oc.height);o.setTransform(g.getTransform());o.imageSmoothingEnabled=false;
      var r=fn(o);o.globalCompositeOperation="destination-out";o.drawImage(e.h,Math.round(x+e.x0*p),Math.round(y+e.y0*p),e.h.width*p,e.h.height*p);o.globalCompositeOperation="source-over";
      g.save();g.setTransform(1,0,0,1,0,0);var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(oc,0,0);g.imageSmoothingEnabled=was;g.restore();return r;},
    at:function(g,key,x,y,p){var e=ptGet(key);if(!e||!e.c)return;var was=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(e.c,Math.round(x+e.x0*p),Math.round(y+e.y0*p),e.c.width*p,e.c.height*p);g.imageSmoothingEnabled=was;}};
  function paintLayer(key,tx,ty,rot){if(RAWHAIR&&key.indexOf("hair:")===0)return;if(ISO&&ISO!==key.split(":")[0])return;var dk=key+"|d"+PDIR,hasD=!!PT[dk],e=ptGet(hasD?dk:key);if(!e)return;var fl=hasD?PDMIR:PMIR&&(key.indexOf("hat:")===0||key.indexOf("hair:")===0);   /* painted hats and hair keep their own sides in a turned-left view */   /* a drawing for this exact turn is authored as it should look on screen */sg.save();sg.imageSmoothingEnabled=false;sg.translate(tx,ty);if(fl)sg.scale(-1,1);if(rot)sg.rotate(rot);if(HATCLIP!==null&&key.indexOf("hair:")===0){sg.beginPath();sg.rect(-200,-14,400,400);sg.clip();}
    if(e.h){sg.globalCompositeOperation="destination-out";sg.drawImage(e.h,e.x0,e.y0);sg.globalCompositeOperation="source-over";}
    if(e.c)sg.drawImage(e.c,e.x0,e.y0);sg.restore();
    masks();MUSED=true;[[pmg,e.c],[hmg,e.h]].forEach(function(m){if(!m[1])return;m[0].save();m[0].imageSmoothingEnabled=false;m[0].translate(tx,ty);if(fl)m[0].scale(-1,1);if(rot)m[0].rotate(rot);m[0].drawImage(m[1],e.x0,e.y0);m[0].restore();});
    if(e.c){hmg.save();hmg.translate(tx,ty);if(fl)hmg.scale(-1,1);if(rot)hmg.rotate(rot);hmg.globalCompositeOperation="destination-out";hmg.drawImage(e.c,e.x0,e.y0);hmg.restore();}}
  /* Pixel paint is drawn on the front view. The side and back views are drawn separately, so the same paint is carried across to them here:
     hair and hat paint (the crown, from the forehead up) goes onto the back as it is and onto the side squeezed to the side head's width;
     glasses/extras go on the side view's front half. Faces, clothes and limbs are front-only. The result is cached per part and view. */
  var TAILS={"hair:6":[5,1],"hair:3":[4,0]};   /* [first x of the hanging part on the front view, 1 = it swaps sides seen from behind] */
  function paintView(key,D,tx,ty){if(RAWHAIR&&key.indexOf("hair:")===0)return;if(POFF||(ISO&&ISO!==key.split(":")[0]))return;var md=PT[key+"|d"+PDIR],mv=md||(D?PT[key+"|v"+D]:null),m=mv||PT[key];if(!m)return;var part=key.split(":")[0];   /* key|v1 (side) / key|v2 (back): its own drawing for that angle, used as is */
    if(part!=="hair"&&part!=="hat"&&part!=="extra")return;
    var tokd=Object.keys(m).some(function(q2){return typeof m[q2]==="string"&&m[q2].charAt(0)==="@";}),vc=tokd?lookCols(PLOOK):null;   /* key colours (magenta = hair) follow the player's colours from the side and back too */
    var fl=md?PDMIR:PMIR&&(part==="hat"||part==="hair"),ck=(fl?"m":"")+(md?"d"+PDIR:"v"+D)+"|"+key+(vc?"|"+vc.h+vc.t+vc.b+vc.s:"");if(!(ck in PC)){var o={},k,q,x,y,nx;
      for(k in m){if(!/^-?\d+,-?\d+$/.test(k))continue;q=k.split(",");x=+q[0];y=+q[1];
        if(mv)nx=x;
        else if(part==="extra"){if(D===2)continue;if(x<0)continue;nx=Math.round(x*0.5);}
        else if(y>-14){var tl=TAILS[key];if(!tl||x<tl[0])continue;nx=D===2?(tl[1]?-x-1:x):-x;}   /* the hanging part (a ponytail, long locks): it hangs behind the head */
        else nx=D===2?x:Math.round(-8+(x+8)*11/15);
        if(fl)nx=-nx-1;
        var nk=nx+","+y;if(m[k]==="0"){if(o[nk]===undefined)o[nk]="0";}else o[nk]=m[k];}
      PC[ck]=ptBuildM(o,vc);}
    var e=PC[ck];if(!e)return;sg.save();sg.imageSmoothingEnabled=false;sg.translate(tx,ty);if(HATCLIP!==null&&part==="hair"){sg.beginPath();sg.rect(-200,-14,400,400);sg.clip();}
    if(e.h){sg.globalCompositeOperation="destination-out";sg.drawImage(e.h,e.x0,e.y0);sg.globalCompositeOperation="source-over";}
    if(e.c)sg.drawImage(e.c,e.x0,e.y0);sg.restore();}
  var DT={},DT_F=["armL","armR","legL","legR","bob","dx","rot"];
  DT=JSON.parse("{\"1.0\":[{\"q\":0,\"bob\":0.69,\"dx\":-0.28},{\"q\":0.25,\"armR\":-0.1,\"bob\":-0.86,\"dx\":0.4}]}");   /* shipped dance tweaks; this device's own win */
  try{var dts=JSON.parse(localStorage.getItem("uk_dtweak")||"{}");if(dts&&typeof dts==="object")for(var dk in dts)DT[dk]=dts[dk];}catch(e){}
  function dtSave(){try{localStorage.setItem("uk_dtweak",JSON.stringify(DT));}catch(e){}}
  /* ---- the right stick, eight ways: once it's pushed out, its direction picks one of eight moves that are part of the dance
     (up, up-right, right, down-right, down, down-left, left, up-left), laid over the dance loop. A light push still works
     as the dance's own sliding control. Robot, worm and puppet already read the stick directly. ---- */
  var DIRNAMES={
    1:["Hands up","Point right","Slide right","Dip right","Squat bounce","Dip left","Slide left","Point left"],
    2:["Stand tall","Right knee knock","Lean right","Right low","Deep squat","Left low","Lean left","Left knee knock"],
    3:["Hands up shake","Right hip pop","Sway right","Drop right","Drop it","Drop left","Sway left","Left hip pop"],
    4:["High knees","Right punch run","Run right","Right dip run","Low run","Left dip run","Run left","Left punch run"],
    5:["Big knees","Right punch","Skank right","Right elbow","Crouch skank","Left elbow","Skank left","Left punch"],
    8:["Chicken wings","Right sprinkler","Floss right","Right wave","Waddle low","Left wave","Floss left","Left sprinkler"],
    9:["Toe steps","Right cut","T-step right","Right low glide","Low stomp","Left low glide","T-step left","Left cut"],
    10:["Claw up","Right claw","Lurch right","Right shoulder pop","Hunch","Left shoulder pop","Lurch left","Left claw"],
    11:["Knees high","Right pose","Hop right","Sweep right","Drop pose","Sweep left","Hop left","Left pose"],
    12:["Hands up","Right chop","Stomp right","Right sweep","Low stomp","Left sweep","Stomp left","Left chop"],
    13:["Head up","Right air guitar","Bang right","Right windmill","Full bang","Left windmill","Bang left","Left air guitar"],
    14:["Both high","Right high","Sway right","Right low","Lower both","Left low","Sway left","Left high"],
    15:["High march","Right point","March right","Right flex","Low march","Left flex","March left","Left point"]
  };
  function octant(c){
    if(!c)return null;var bx=c[2]||0,by=c[3]||0,mg=Math.hypot(bx,by);if(mg<0.55)return null;
    var a=Math.atan2(bx,-by),i=((Math.round(a/(Math.PI/4))%8)+8)%8;return{i:i,m:clamp((mg-0.45)/0.4,0,1)};
  }
  function danceMove(style,c,sub){if(wmOwn(style,sub,c))return (sub|0)===1?"Windmill!":"Bang!";var oc=DIRNAMES[style]?octant(c):null;return oc?DIRNAMES[style][oc.i]:"";}
  /* the shape of each of the eight, from the dancer's point of view on screen (right = the screen's right) */
  function dirApply(o,style,oc,bp){
    var i=oc.i,m=oc.m,mir=i>4?-1:1,k=i>4?8-i:i,ph=((bp%1)+1)%1,pulse=Math.pow(1-ph,2),sw=Math.sin(bp*Math.PI),
      aR=0.3,aL=0.3,lR=0,lL=0,bob=0,dx=0,rot=0;   /* aR/aL: the arm on the screen's right / left; lR/lL the legs; mirrored for the left half */
    if(k===0){aR=aL=2.5-pulse*0.4;lR=0.22*Math.max(0,sw);lL=0.22*Math.max(0,-sw);bob=-1-pulse*2.5;}
    else if(k===1){aR=2.5-pulse*0.5;aL=0.35;rot=0.12;dx=2;lR=0.3;bob=-pulse*2;}
    else if(k===2){aR=aL=1.25+sw*0.25;dx=7+sw*2;rot=0.14;lR=0.38;lL=-0.1;bob=-pulse*1.5;}
    else if(k===3){aR=1.0;aL=0.15;rot=0.2;dx=4;bob=3-pulse*1.5;lR=0.45;lL=-0.2;}
    else if(k===4){aR=aL=0.5+pulse*0.5;bob=5.5-pulse*2.5;lR=0.5;lL=-0.5;}
    /* (armL is the arm on the screen's left) */
    var tgt={armL:mir>0?aL:aR,armR:-(mir>0?aR:aL),legL:mir>0?lL:-lR,legR:mir>0?lR:-lL};
    if(k===4){tgt.armL=aL;tgt.armR=-aR;tgt.legL=lR;tgt.legR=lL;}
    if(k>=3){   /* bending down: keep doing your dance (arms and feet as the style has them), just lower, knees bent and a little wider */
      o.lgL=(o.lgL===undefined?7:o.lgL)-(k===4?2.6:1.4)*m;o.lgR=(o.lgR===undefined?7:o.lgR)-(k===4?2.6:1.4)*m;
      o.legL+=(k===4?0.18:0.08)*m;o.legR-=(k===4?0.18:0.08)*m;
    }else["armL","armR","legL","legR"].forEach(function(f){o[f]+=(tgt[f]-o[f])*m;});
    o.bob+=bob*m;o.dx+=dx*mir*m;o.rot+=rot*mir*m;
  }
  function wmOwn(style,sub,c){if(style!==13||!c)return false;var x=c[2]||0,y=c[3]||0;return (sub|0)===1?Math.hypot(x,y)>0.35:(sub|0)===0&&Math.abs(y)>0.08&&Math.abs(y)>=Math.abs(x);}   /* Headbang / Hair windmill: the right stick takes over the whole move */
  function dance(style,sub,c,bp){
    var own=wmOwn(style,sub,c),oc=own?null:DIRNAMES[style]&&!(style===3&&(sub|0)!==2)?octant(c):null,   /* Shake it's Wiggle / Drop it / Fast: the right stick is the butt level, not the named moves */o=danceBase(style,sub,oc?[c[0],c[1],0,0]:c,bp),kf=own?null:DT[style+"."+(sub|0)];
    if(oc)dirApply(o,style,oc,bp);
    if(kf&&kf.length){
      var q=((bp%4)+4)%4,k,f,d,w,wt;
      for(k=0;k<kf.length;k++){
        d=Math.abs(q-kf[k].q);d=Math.min(d,4-d);w=kf[k].w||0.35;if(d>=w)continue;wt=smooth(1-d/w);
        for(f=0;f<DT_F.length;f++){var nm=DT_F[f];if(kf[k][nm])o[nm]+=kf[k][nm]*wt;}
      }
      o.armL=clamp(o.armL,-3.3,3.3);o.armR=clamp(o.armR,-3.3,3.3);o.legL=clamp(o.legL,-1.2,1.2);o.legR=clamp(o.legR,-1.2,1.2);
    }
    return plant(o);
  }
  /* feet on the floor: the hips are 4 art pixels below the middle and a leg is 7 long, so the floor is at 11. A pose that drops the body
     (a squat, a lean) bends the legs instead of pushing the feet through the floor; a wide stance that lifts the feet is set down,
     but a hop (the body going up, bob below 0) still leaves the floor by that much. Not while lying or spinning on the floor. */
  function plant(o){var r=o.rot||0;if(Math.abs(r)>0.3)return o;
    var bob=o.bob||0,lift=Math.min(0,bob),aL=o.legL||0,aR=o.legR||0,nL=clamp(o.lgL||7,3,7),nR=clamp(o.lgR||7,3,7),sr=Math.sin(r),cr=Math.cos(r),tr=8*Math.abs(sr);
    function foot(a,n,hx){var fx=hx-Math.sin(a)*n,fy=4+Math.cos(a)*n;return bob+tr+fx*sr+fy*cr;}   /* where the foot lands on screen, the lean included */
    function fit(a,n,hx){while(n>4.5&&foot(a,n,hx)>11)n-=0.25;return n;}
    if(Math.max(foot(aL,nL,-2.5),foot(aR,nR,2.5))>11.4){
      if(Math.cos(aL)>0.2)nL=fit(aL,nL,-2.5);if(Math.cos(aR)>0.2)nR=fit(aR,nR,2.5);
      var over=Math.max(foot(aL,nL,-2.5),foot(aR,nR,2.5))-11;if(over>0)bob-=over;   /* bent as far as they go: lift the body the rest */
      if(nL<7)o.lgL=nL;if(nR<7)o.lgR=nR;}
    var low=Math.max(foot(aL,nL,-2.5),foot(aR,nR,2.5)),want=11+lift;if(low<want-0.4)bob+=want-low;
    o.bob=bob;return o;}
  var DTWEAK={
    all:function(){return JSON.parse(JSON.stringify(DT));},
    get:function(style,sub){return DT[style+"."+(sub|0)]||[];},
    set:function(style,sub,q,vals,w){var key=style+"."+(sub|0),list=DT[key]||(DT[key]=[]),i,hit=null;q=Math.round(q*100)/100;
      for(i=0;i<list.length;i++)if(Math.abs(list[i].q-q)<0.001)hit=list[i];
      if(!hit){hit={q:q};list.push(hit);list.sort(function(a,b){return a.q-b.q;});}
      DT_F.forEach(function(f){var n=+vals[f];if(isFinite(n)&&Math.abs(n)>0.001)hit[f]=Math.round(n*100)/100;else delete hit[f];});
      if(w)hit.w=+w;
      var empty=!DT_F.some(function(f){return hit[f];});if(empty){list.splice(list.indexOf(hit),1);if(!list.length)delete DT[key];}
      dtSave();},
    clear:function(style,sub){if(style===undefined)DT={};else delete DT[style+"."+(sub|0)];dtSave();},
    load:function(o){DT={};if(o&&typeof o==="object")for(var k in o)if(/^\d+\.\d+$/.test(k)&&Array.isArray(o[k]))DT[k]=o[k].filter(function(e){return e&&isFinite(+e.q);}).map(function(e){var r={q:+e.q};DT_F.forEach(function(f){if(isFinite(+e[f])&&+e[f])r[f]=+e[f];});if(+e.w)r.w=+e.w;return r;});dtSave();},
    count:function(){var n=0;for(var k in DT)n+=DT[k].length;return n;},
    fields:DT_F
  };

  /* ---------------- things that lower in, drop or burst ----------------
     Each lowers or raises smoothly when switched (k goes 0 to 1 over a couple of seconds). */
  var drop={disco:0,banner:0},dropT=0,balloons=[],confetti=[],lastBalloon=0,lastConfetti=0;
  function easeDrops(fx,now){
    var dt=Math.min(100,Math.max(0,now-(dropT||now)));dropT=now;
    ["disco","banner"].forEach(function(k){var want=fx&&fx[k]?1:0;drop[k]+=Math.max(-dt/1800,Math.min(dt/2200,want-drop[k]));});
  }
  function easeOut(k){return 1-Math.pow(1-k,3);}
  /* the disco ball: lowers on its cable to above the dance floor, spins, and throws spots of light round the room */
  function discoBall(g,W,H,sb,fb,P,now){
    var k=easeOut(drop.disco);if(k<=0.001)return;
    var R=Math.max(P*7,Math.min(W,H)*G("f.discoSize",0.045)),cx=W/2,cy=-R*2+(sb+R*1.3+R*2)*k,t=now/1000,i;      /* hangs over the front of the dance floor */
    g.fillStyle="#6a5c8a";g.fillRect(Math.round(cx-P/4),0,Math.max(1,Math.round(P/2)),Math.max(0,cy-R));
    /* lit: a glow round it, and beams of light hitting it */
    g.save();g.globalCompositeOperation="lighter";var hal=PX.rg(g,cx,cy,R*0.6,cx,cy,R*3.2);hal.addColorStop(0,"rgba(255,240,255,"+(G("f.discoGlow",0.45)*k)+")");hal.addColorStop(1,"rgba(255,240,255,0)");
    g.fillStyle=hal;g.fillRect(cx-R*3.2,cy-R*3.2,R*6.4,R*6.4);g.restore();
    var was=g.imageSmoothingEnabled;g.save();g.beginPath();g.arc(cx,cy,R,0,6.3);g.clip();
    g.fillStyle="#5d5670";g.fillRect(cx-R,cy-R,R*2,R*2);
    var cell=Math.max(P,Math.round(R/4));
    for(var yy=cy-R;yy<cy+R;yy+=cell)for(var xx=cx-R-cell;xx<cx+R+cell;xx+=cell){
      var row=Math.round((yy-cy)/cell),col=Math.round((xx-cx)/cell+t*3),lit=(row*7+col*13)%9;
      var shade2=1-Math.hypot((xx+cell/2-cx)/R,(yy+cell/2-cy)/R)*0.6;
      g.fillStyle=lit===0?"#FFFFFF":lit<3?"rgba(220,225,255,"+(0.55*shade2+0.3)+")":"rgba(150,150,190,"+(0.5*shade2+0.25)+")";
      g.fillRect(Math.round(xx+((t*3*cell)%cell)),Math.round(yy),cell-1,cell-1);}
    g.restore();g.strokeStyle="#2a2440";g.lineWidth=Math.max(1,P/2);PX.ring(g,cx,cy,R);
    /* spots of light sweeping the walls and floor */
    if(k>0.85){g.save();g.globalCompositeOperation="lighter";
      for(i=0;i<G("f.discoSpots",46);i++){var an=i*2.399+t*0.6,el=((i*0.618)%1),sx=W/2+Math.cos(an)*W*(0.15+0.55*el),sy=sb*0.2+(fb-sb*0.2)*((Math.sin(an*0.7+i)*0.5+0.5)*0.9+0.05),sz=Math.max(P,Math.round(P*(1+el)));
        g.globalAlpha=0.35+0.35*Math.abs(Math.sin(t*3+i));g.fillStyle=i%5===0?TILECOL[i%TILECOL.length]:"#FFFFFF";g.fillRect(Math.round(sx),Math.round(sy),sz,sz);}
      g.restore();}
    g.imageSmoothingEnabled=was;
  }
  /* a banner unrolling down the back wall from the truss */
  function banner(g,W,H,sb,P,text,side){
    var k=easeOut(drop.banner);if(k<=0.001)return;
    text=String(text||"UNHOLY KEYS").toUpperCase().slice(0,20);
    var tp=Math.max(2,Math.round(P*1.2)),tw=text.length*6*tp,bw=Math.min(W*0.8,tw+tp*12),bh=Math.round((tp*7+tp*8)*k),x0=Math.round((side?W*0.2:W/2)-bw/2),y0=Math.round(Math.max(P*4,30));             /* the Jumbotron's down: hang it to one side */
    if(side){bw=Math.min(bw,W*0.22);x0=Math.round(W*0.15-bw/2);y0=Math.max(y0,Math.round(92/P)*P);}   /* clear of the buttons in the top corner */
    g.fillStyle="#2a1440";g.fillRect(x0-P,y0-P,bw+P*2,P*2);                   /* the pole */
    g.fillStyle="#8a1e3c";g.fillRect(x0,y0,bw,bh);
    g.fillStyle="#F5D03C";g.fillRect(x0,y0,bw,Math.max(1,Math.round(P/2)));g.fillRect(x0,y0+bh-Math.max(1,Math.round(P/2)),bw,Math.max(1,Math.round(P/2)));
    g.fillStyle="#8a1e3c";for(var i=0;i<bw;i+=tp*4){var tdep=Math.round(2*k);for(var j=0;j<tdep;j++)g.fillRect(x0+i+tp*j,y0+bh+tp*j,Math.min(tp*(4-2*j),bw-i-tp*j),tp);}   /* pixel teeth along the bottom */
    if(k>0.6){g.save();g.globalAlpha=(k-0.6)/0.4;var tp2=Math.min(tp,Math.max(1,Math.floor((bw-tp*4)/(text.length*6))));pixText(g,text,x0+bw/2,y0+tp*4,tp2,"#F5D03C","center","#3a0a18");g.restore();}
  }
  /* balloons drifting down from the ceiling, then a confetti blast from both sides of the stage */
  var BCOL=["#E8505B","#F5D03C","#4CC38A","#4A9BE8","#9B7FE0","#D354A0","#F0A040"];
  function balloonsAndConfetti(g,W,H,sb,fb,P,fx,now){
    var i;
    /* kept in fractions of the screen (x of W, y of H), so every canvas they're drawn on gets them in place */
    if(fx.balloonT&&fx.balloonT!==lastBalloon){lastBalloon=fx.balloonT;for(i=0;i<70;i++)balloons.push({x:Math.random(),y:-Math.random()*0.6-0.03,c:BCOL[i%BCOL.length],v:0.00005+Math.random()*0.00005,t0:now,ph:Math.random()*6,land:0.2+Math.random()*0.8});}
    if(fx.confettiT&&fx.confettiT!==lastConfetti){lastConfetti=fx.confettiT;for(i=0;i<260;i++){var side=i%2,an=-Math.PI/2+(side?-0.55:0.55)+(Math.random()-0.5)*0.9,v=0.0007+Math.random()*0.001;
      confetti.push({x:side?0.92:0.08,y:-1,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t0:now,c:BCOL[i%BCOL.length],ph:Math.random()*6});}}
    var bs=Math.max(P*3,Math.round(Math.min(W,H)*0.022)),kb=[];
    balloons.forEach(function(b){var a=now-b.t0;if(a>12000)return;
      var land=sb+(fb-sb)*b.land,y=Math.min(land,(b.y+a*b.v)*H),x=b.x*W+Math.sin(a*0.0015+b.ph)*P*3,fade=a>10500?1-(a-10500)/1500:1;
      g.globalAlpha=fade;g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=1;g.beginPath();g.moveTo(x,y+bs);g.lineTo(x+Math.sin(a*0.003)*P,y+bs*2.2);g.stroke();
      g.fillStyle=b.c;PX.oval(g,x,y,bs*0.8,bs,0);g.fillStyle="rgba(255,255,255,.55)";g.fillRect(Math.round(x-bs*0.4),Math.round(y-bs*0.55),Math.max(1,P),Math.max(1,P));
      kb.push(b);});
    balloons=kb;
    var kc=[];
    confetti.forEach(function(c){var a=now-c.t0;if(a>6000)return;
      var x=(c.x+c.vx*a*0.9)*W+Math.sin(a*0.006+c.ph)*P*2,y=sb*0.85+c.vy*a*H+a*a*0.00000035*H;y=Math.min(y,fb-P);
      g.globalAlpha=a>4500?1-(a-4500)/1500:1;g.fillStyle=c.c;var fl=Math.abs(Math.sin(a*0.012+c.ph));g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(P*fl)),Math.max(1,P));kc.push(c);});
    confetti=kc.slice(-1200);g.globalAlpha=1;
  }
  /* the Jumbotron's frame, drawn round a screen rect {x,y,w,h} hanging on cables from the top; k = how far down */
  function jumboFrame(g,rc,P){
    var b=Math.max(3,Math.round(P*G("f.jumboFrame",2)));
    g.fillStyle="#3a3058";g.fillRect(Math.round(rc.x+rc.w*0.18),0,Math.max(2,Math.round(P/1.5)),Math.max(0,rc.y));g.fillRect(Math.round(rc.x+rc.w*0.82),0,Math.max(2,Math.round(P/1.5)),Math.max(0,rc.y));
    g.fillStyle="#15121F";g.fillRect(rc.x-b,rc.y-b,rc.w+b*2,rc.h+b*2+P*3);
    g.fillStyle="#2a2440";g.fillRect(rc.x-b,rc.y+rc.h+b,rc.w+b*2,P*3);
    for(var i=0;i<12;i++){g.fillStyle=TILECOL[(i+Math.floor(Date.now()/G("f.jumboLeds",250)))%TILECOL.length];g.fillRect(Math.round(rc.x-b+(rc.w+b*2)*(i+0.5)/12-P/2),Math.round(rc.y+rc.h+b+P),Math.max(1,P),Math.max(1,P));}
  }
  /* crowd surprises, drawn on each dancer for a few seconds: "sparkle", "fire", "lasers" (from the hands,
     aimed at target {x,y}), "float" (the dancer rises; see crowdLift). age = ms since it started. */
  var CROWD_MS=7000;
  function crowdK(age){return age<0||age>CROWD_MS?0:Math.min(1,age/500,(CROWD_MS-age)/800);}
  /* xf: the dancer's place across the floor (0 left .. 1 right), for the wave */
  function crowdLift(kind,age,p,xf){var k=crowdK(age);
    if(kind==="wave"){var u=((age/1000)*0.55-(xf||0))%1;if(u<0)u+=1;return u<0.18?-Math.sin(u/0.18*Math.PI)*p*9*Math.min(1,k*2):0;}   /* the wave rolls across the crowd, left to right, again and again */
    if(kind==="call"){var c=(age%900)/900;return c<0.3?-Math.sin(c/0.3*Math.PI)*p*6*k:0;}   /* crowd call: everyone jumps on each HEY! */
    if(kind!=="float")return 0;return -Math.sin(Math.min(1,age/CROWD_MS)*Math.PI)*p*22*Math.min(1,k*2);}
  function crowdFx(g,kind,x,y,p,age,seed,hands,target){
    var k=crowdK(age);if(k<=0)return;var t=age/1000,i;seed=seed||0;
    g.save();
    if(kind==="sparkle"){
      for(i=0;i<14;i++){var a=i*0.45+seed+t*1.4,r=p*(9+5*Math.sin(t*2+i)),sx=x+Math.cos(a)*r,sy=y-p*4+Math.sin(a)*r*1.2,tw=Math.abs(Math.sin(t*6+i*1.3+seed));
        g.globalAlpha=k*tw;g.fillStyle=i%3?"#FFF6D0":TILECOL[(i+seed|0)%TILECOL.length];var q=Math.max(1,Math.round(p*(tw>0.7?1.5:0.9)));
        g.fillRect(Math.round(sx-q/2),Math.round(sy-q*1.5),q,q*3);g.fillRect(Math.round(sx-q*1.5),Math.round(sy-q/2),q*3,q);}
    }else if(kind==="fire"){
      g.globalCompositeOperation="lighter";
      for(i=0;i<24;i++){var ph=((t*1.6+i*0.11+seed*0.1)%1),fx2=x+(((i*37+seed*11)%15)-7)*p*0.9+Math.sin(t*5+i)*p,fy=y+p*11-ph*p*34,sz=Math.max(2,Math.round(p*(3.6-ph*2.6)));
        g.globalAlpha=k*(1-ph)*0.85;g.fillStyle=ph<0.3?"#FFF0A0":ph<0.6?"#F5A030":"#E8505B";g.fillRect(Math.round(fx2-sz/2),Math.round(fy),sz,sz*2);}
    }else if(kind==="lasers"&&hands&&target){
      g.globalCompositeOperation="lighter";
      hands.forEach(function(h,hi){g.globalAlpha=k*(0.55+0.3*Math.abs(Math.sin(t*8+hi+seed)));g.strokeStyle=TILECOL[(hi*3+(seed|0))%TILECOL.length];g.lineWidth=Math.max(1,p*0.6);
        g.beginPath();g.moveTo(h[0],h[1]);g.lineTo(target.x+Math.sin(t*2+hi)*p*6,target.y);g.stroke();g.globalAlpha=k;g.fillStyle="#fff";g.fillRect(Math.round(h[0]-p/2),Math.round(h[1]-p/2),Math.max(1,p),Math.max(1,p));});
    }else if((kind==="lighters"||kind==="phones")&&hands){var hd=hands[1];
      if(kind==="lighters"){g.globalAlpha=k;g.fillStyle="#9aa0b0";g.fillRect(Math.round(hd[0]-p/2),Math.round(hd[1]-p*2),Math.max(1,p),Math.max(1,p*2));
        var fl2=Math.sin(t*14+seed)*0.5+0.5;g.globalCompositeOperation="lighter";g.globalAlpha=k*0.25;g.fillStyle="#F5A030";PX.disc(g,hd[0],hd[1]-p*4,p*4);
        g.globalAlpha=k;g.fillStyle="#F5A030";g.fillRect(Math.round(hd[0]-p),Math.round(hd[1]-p*4.5),Math.max(1,p*2),Math.max(1,Math.round(p*(2.5+fl2))));g.fillStyle="#FFF0A0";g.fillRect(Math.round(hd[0]-p/2),Math.round(hd[1]-p*4),Math.max(1,p),Math.max(1,p*1.5));}
      else{g.globalAlpha=k;g.fillStyle="#15121F";g.fillRect(Math.round(hd[0]-p*1.2),Math.round(hd[1]-p*3.5),Math.max(2,Math.round(p*2.4)),Math.max(3,Math.round(p*3.6)));
        var fla=0.6+0.4*Math.sin(t*3+seed);g.fillStyle="#DDEEFF";g.fillRect(Math.round(hd[0]-p*0.8),Math.round(hd[1]-p*3.1),Math.max(1,Math.round(p*1.6)),Math.max(2,Math.round(p*2.6)));
        g.globalCompositeOperation="lighter";g.globalAlpha=k*0.22*fla;g.fillStyle="#BFE0FF";PX.disc(g,hd[0],hd[1]-p*2,p*6);}
    }else if(kind==="call"){var c2=(age%900)/900;if(c2<0.45){g.globalAlpha=k*(1-c2/0.45);pixText(g,"HEY!",x,y-p*30-c2*p*6,Math.max(1,Math.round(p/2)),"#F5D03C","center","#3a1a10");}
    }else if(kind==="float"){
      g.globalAlpha=k*0.35;g.fillStyle="#000";var lift=-crowdLift(kind,age,p);PX.oval(g,x,y+p*12+lift,p*6*(1-Math.min(0.6,lift/(p*40))),p*1.6,0);
    }
    g.restore();
  }


  /* ---------------- reactions ----------------
     Quick reactions anyone can send: "jump", "hearts", "bigheart", "clap" (applause), "whistle".
     A dancer keeps a short list [{k, t}] (t = when, ms); reactPose changes the pose for the latest one,
     reactFx draws them all over the dancer at feet (x, y), art pixel p. */
  var REACTS=["jump","hearts","bigheart","clap","whistle","spin","twirl","turn180","turn90","spinmove","exclaim","confused","happy","excited","wow","omg","surprised"],REACT_MS={exclaim:1800,confused:2200,happy:2000,excited:2200,wow:2000,omg:2200,surprised:1900,jump:1000,hearts:2400,bigheart:2600,clap:1900,whistle:1700,spin:800,twirl:1500,turn180:700,turn90:600,spinmove:900};
  var HEART=[".XX.XX.","XXXXXXX","XXXXXXX",".XXXXX.","..XXX..","...X..."],NOTE=["..XX","..XX","..X.","..X.","XXX.","XXX."];
  /* emote icons (the emote wheel): pixel maps, one letter per colour. K outline, W white, Y yellow face, R red, P pink cheek,
     B blue, D dark mouth. ART.emoteIcon(g,k,cx,cy,q) draws one centred on (cx, cy) */
  var EMO_COL={V:"#7A3FD0",K:"#15121F",W:"#FFFFFF",Y:"#F5D03C",O:"#E8902C",R:"#E8304B",P:"#FF8FB0",B:"#3DB2FF",D:"#5A1E2A",L:"#FFE98A"};
  var EMO_FACE=["...KKKKK...","..KYYYYYK..",".KYLLYYYYK.","KYLYYYYYYYK","KYYYYYYYYYK","KYYYYYYYYYK","KYYYYYYYYYK","KYYYYYYYYYK",".KYYYYYYYK.","..KYYYYYK..","...KKKKK..."];
  function emoOver(base,over){return base.map(function(r,i){var o=over[i]||"";return r.split("").map(function(ch,j){var c=o[j];return c&&c!=="."?c:ch;}).join("");});}
  function emoText(word,col){   /* a speech bubble with a 3x5 word in it */
    var F={W:["X.X","X.X","X.X","XXX","X.X"],O:["XXX","X.X","X.X","X.X","XXX"],M:["X.X","XXX","XXX","X.X","X.X"],G:["XXX","X..","X.X","X.X","XXX"]};
    var w=word.length*4+3,rows=[];rows.push("."+Array(w-1).join("K")+".");
    for(var r=0;r<7;r++){var line="K";for(var c=1;c<w-1;c++){var ch="W",li=c-2,L=Math.floor(li/4),cc=li%4;if(r>=1&&r<=5&&li>=0&&L<word.length&&cc<3&&F[word[L]][r-1][cc]==="X")ch=col;line+=ch;}rows.push(line+"K");}
    rows.push("."+Array(w-1).join("K")+".");rows[8]=rows[8].substr(0,3)+"W"+rows[8].substr(4);rows.push("...KK"+Array(w-4).join("."));
    return rows;}
  var EMO={
    exclaim:[".KKK.","KRRRK","KRRRK","KRRRK","KRRRK",".KRK.",".KRK.","..K..",".KKK.","KRRRK",".KKK."],
    question:[".KKKKK.","KBBBBBK","KBK.KBK","KK..KBK","...KBBK","..KBBK.","..KBK..","..KK...","..KKK..","..KBK..","..KKK.."],
    happy:emoOver(EMO_FACE,["","","","...K...K...","...K...K...",".P.......P.","..KKKKKKK..","...KRRRK...","....KKK...."]),
    excited:emoOver(EMO_FACE,["","","..K.....K..","...K...K...","..K.....K..",".P.......P.","..KKKKKKK..","..KDRRRDK..","...KDDDK...","....KKK...."]),
    surprised:emoOver(EMO_FACE,["","","..KK...KK..","...KK.KK...","...KK.KK...","","....KKK....","...KDDDK...","....KKK...."]),
    confused:emoOver(EMO_FACE,["","","......KK...","..KK.......","...K...K...","","","...KK.K....","....KK.KK..",""]),
    wow:emoText("WOW","R"),omg:emoText("OMG","V")};
  function emoteIcon(g,k,cx,cy,q){
    var m=EMO[k];if(!m){if(k==="hearts"||k==="bigheart"){pixArt(g,HEART,cx-3.5*q*(k==="bigheart"?1.4:1),cy-3*q*(k==="bigheart"?1.4:1),q*(k==="bigheart"?1.4:1),"#E8304B","#FFC0D0");}
      else if(k==="clap"){var CL=["W.......W","..K...K..",".KYK.KYK.",".KYYKYYK.","KYYYKYYYK","KYYYKYYYK","KYYYKYYYK",".KYYKYYK.","..KKKKK..","W.......W"];drawMap(g,CL,cx-4.5*q,cy-5*q,q);}return;}
    drawMap(g,m,cx-m[0].length*q/2,cy-m.length*q/2,q);
    if(k==="confused")drawMap(g,EMO.question,cx+m[0].length*q*0.35,cy-m.length*q*0.95,Math.max(1,Math.round(q*0.6)));}
  function drawMap(g,m,x,y,q){for(var r=0;r<m.length;r++)for(var c=0;c<m[r].length;c++){var ch=m[r][c];if(ch==="."||!EMO_COL[ch])continue;g.fillStyle=EMO_COL[ch];g.fillRect(Math.round(x+c*q),Math.round(y+r*q),Math.ceil(q),Math.ceil(q));}}
  function pixArt(g,rows,x,y,q,col,hi){for(var r=0;r<rows.length;r++)for(var c=0;c<rows[r].length;c++)if(rows[r][c]==="X"){g.fillStyle=hi&&r===1&&c===1?hi:col;g.fillRect(Math.round(x+c*q),Math.round(y+r*q),q,q);}}
  function reactLive(list,now){var out=[];if(!list)return out;for(var i=0;i<list.length;i++){var a=now-list[i].t;if(a>=0&&a<REACT_MS[list[i].k])out.push({k:list[i].k,a:a,h:list[i].h});}return out;}
  function reactPose(list,now,p){
    var L=reactLive(list,now);if(!L.length)return null;var r=L[L.length-1],a=r.a,o={lift:0};
    if(r.k==="jump"&&r.h){   /* a flick jump: one leap, as high as the flick was fast; knees tuck up at the top */
      var jd=450+350*r.h;if(a>jd)return null;var ju=a/jd,js=Math.sin(ju*Math.PI);o.lift=-js*p*(6+26*r.h);o.jump=1;o.js=js;o.ju=ju;o.armL=1.6+js*1.1;o.armR=-o.armL;o.legL=-0.25*js;o.legR=0.25*js;o.lgL=o.lgR=7-js*2.6*r.h;o.mouth=js>0.5;}
    else if(r.k==="jump"){var hop=(a%500)/500;o.lift=-Math.sin(hop*Math.PI)*p*11;o.armL=2.6;o.armR=-2.6;o.legL=-0.35*Math.sin(hop*Math.PI);o.legR=-o.legL;o.mouth=true;}
    else if(r.k==="spin"||r.k==="twirl"){   /* turn right round on the spot: the body squeezes thin as it turns side-on */
      var tw=r.k==="twirl",u=Math.min(1,a/(tw?1500:800)),ang=u*Math.PI*2*(tw?2:1);
      o.dir=face8(Math.sin(ang),Math.cos(ang),-1);o.lift=-Math.sin(Math.min(1,u*(tw?1.4:1.2))*Math.PI)*p*(tw?7:3);
      o.armL=tw?2.5:1.7;o.armR=tw?-2.5:-1.7;o.legL=0.25*Math.sin(ang*2);o.legR=-o.legL;o.mouth=tw;}
    else if(r.k==="turn180"){   /* a quick half turn, and you stay facing that way (the page flips your facing when it ends) */
      var u1=Math.min(1,a/650),an=u1*u1*(3-2*u1)*Math.PI;o.dir=face8(Math.sin(an),Math.cos(an),-1);o.armL=0.9;o.armR=-0.9;o.legL=0.2*Math.sin(an);o.legR=-o.legL;}
    else if(r.k==="turn90"){   /* a quick quarter turn, and you stay facing that way (the page turns your facing when it ends) */
      var u2=Math.min(1,a/600),an2=u2*u2*(3-2*u2)*Math.PI/2;o.dir=face8(Math.sin(an2),Math.cos(an2),-1);o.armL=0.9;o.armR=-0.9;o.legL=0.2*Math.sin(an2);o.legR=-o.legL;}
    else if(r.k==="spinmove"){   /* a low spin on the spot, arms out, feet kicking round */
      var u3=Math.min(1,a/900),an3=u3*Math.PI*3;o.dir=face8(Math.sin(an3),Math.cos(an3),-1);o.armL=1.57;o.armR=-1.57;o.legL=0.55;o.legR=-0.55;o.mouth=true;}
    else if(r.k==="clap"){var cl=Math.abs(Math.sin(a*0.016));o.armL=-1.45+cl*0.45;o.armR=1.45-cl*0.45;o.mouth=true;}
    else if(r.k==="whistle"){o.armR=-2.6+Math.sin(a*0.02)*0.35;o.armL=-0.15;o.mouth=true;}    /* one arm up, waving */
    else if(r.k==="hearts"||r.k==="bigheart"){o.armL=-1.1;o.armR=1.1;}    /* hands on the heart */
    else if(r.k==="happy"){var hb=Math.abs(Math.sin(a*0.012));o.lift=-hb*p*2;o.armL=0.55+hb*0.2;o.armR=-0.55-hb*0.2;o.mouth=true;}   /* a happy little bounce */
    else if(r.k==="excited"){var hx=(a%320)/320,up=Math.sin(hx*Math.PI);o.lift=-up*p*6;o.armL=2.2+up*0.5;o.armR=-2.2-up*0.5;o.legL=0.2*up;o.legR=-0.2*up;o.mouth=true;}   /* hopping, fists pumping up */
    else if(r.k==="exclaim"){var jo=a<260?Math.sin(a/260*Math.PI):0;o.lift=-jo*p*4;o.armL=1.1;o.armR=-1.1;o.mouth=true;}   /* a startled jump, arms out */
    else if(r.k==="confused"){o.armR=-2.75+Math.sin(a*0.02)*0.12;o.alR=6;o.armL=-0.15;o.head=0.25;}   /* scratching the head */
    else if(r.k==="wow"){var wl=Math.min(1,a/250);o.armL=2.3*wl;o.armR=-2.3*wl;o.lift=-(a<250?Math.sin(a/250*Math.PI):0)*p*3;o.mouth=true;}   /* arms flung up */
    else if(r.k==="omg"){o.armL=-2.8;o.armR=2.8;o.alL=o.alR=6;o.mouth=true;o.dx=Math.sin(a*0.03)*p*0.5;}   /* hands on the cheeks */
    else if(r.k==="surprised"){var sj=a<220?1-a/220:0;o.lift=-sj*p*4;o.armL=1.8;o.armR=-1.8;o.legL=0.15;o.legR=-0.15;o.mouth=true;o.head=-0.3;}   /* jolted back, arms up */
    return o;
  }
  function reactFx(g,list,now,x,y,p,seed){
    var L=reactLive(list,now),i,head=y-p*21;if(!L.length)return;seed=seed||0;g.save();
    L.forEach(function(r,ri){var a=r.a,k=a/REACT_MS[r.k];
      if(r.k==="hearts"){for(i=0;i<5;i++){var hk=k*1.25-i*0.08;if(hk<0||hk>1)continue;var q=Math.max(1,Math.round(p*0.55));
        g.globalAlpha=Math.min(1,(1-hk)*1.6);pixArt(g,HEART,x-3.5*q+Math.sin(hk*9+i*2+seed)*p*4+(i-2)*p*2.2,head-hk*p*26-q*3,q,i%2?"#FF5A8A":"#E8304B","#FFC0D0");}}
      else if(r.k==="bigheart"){var pop=a<300?a/300*1.25:a<450?1.25-(a-300)/150*0.25:1,beat=a<1500?1+0.12*Math.max(0,Math.sin(a*0.012)):1,rise=a>1500?(a-1500)/1100:0;
        var q2=Math.max(2,Math.round(p*1.6*pop*beat));g.globalAlpha=1-Math.max(0,rise);
        pixArt(g,HEART,x-3.5*q2,head-q2*7-rise*p*30,q2,"#E8304B","#FFC0D0");
        if(a<500){g.globalAlpha=1-a/500;g.fillStyle="#FFE0EA";for(i=0;i<8;i++){var an=i/8*6.283,rr=p*(6+a/500*14);g.fillRect(Math.round(x+Math.cos(an)*rr),Math.round(head-q2*3.5+Math.sin(an)*rr),Math.max(1,p),Math.max(1,p));}}}
      else if(r.k==="clap"){var ph=(a*0.016/Math.PI)%1;if(ph<0.35){g.globalAlpha=1-ph/0.35;g.fillStyle="#FFF6D0";var cx=x,cy=y-p*13;
          for(i=0;i<6;i++){var an2=i/6*6.283+0.3,r2=p*(5+ph*8);g.fillRect(Math.round(cx+Math.cos(an2)*r2),Math.round(cy+Math.sin(an2)*r2),Math.max(1,p*0.8),Math.max(1,p*0.8));}}}
      else if(r.k==="whistle"){for(i=0;i<3;i++){var nk=k*1.2-i*0.18;if(nk<0||nk>1)continue;var q3=Math.max(1,Math.round(p*0.6));
          g.globalAlpha=1-nk;pixArt(g,NOTE,x+p*5+nk*p*14,head+p*4-nk*p*14+Math.sin(nk*12)*p*2,q3,i%2?"#7FE0FF":"#F5D03C");}
        if(a<700){g.globalAlpha=1-a/700;g.fillStyle="#fff";for(i=0;i<3;i++)g.fillRect(Math.round(x+p*4+i*p*1.5),Math.round(head+p*5-i*p),Math.max(1,p*0.7),Math.max(1,p*0.7));}}
      else if(EMO[r.k]){   /* an emote icon popping up over the head, bobbing, then fading */
        var pp=a<160?a/160*1.25:a<260?1.25-(a-160)/100*0.25:1,fade=Math.min(1,(REACT_MS[r.k]-a)/400),q4=Math.max(1,Math.round(p*0.9*pp)),
            bobY=Math.sin(a*0.006)*p*1.2,sh=r.k==="exclaim"&&a<400?Math.round(Math.sin(a*0.12)*p):0,mh=EMO[r.k].length*q4;
        g.globalAlpha=Math.max(0,fade);emoteIcon(g,r.k,x+sh,head-p*3-mh/2+bobY,q4);
        if(r.k==="excited"){g.fillStyle="#FFE98A";for(i=0;i<4;i++){var sa=a*0.004+i*1.57,sr=p*(9+Math.sin(a*0.01+i)*2),sx2=x+Math.cos(sa)*sr,sy2=head-p*3-mh/2+Math.sin(sa)*sr*0.7,sz=Math.max(1,p*0.8);
          g.fillRect(Math.round(sx2-sz),Math.round(sy2),Math.round(sz*3),Math.round(sz));g.fillRect(Math.round(sx2),Math.round(sy2-sz),Math.round(sz),Math.round(sz*3));}}}
      else if(r.k==="jump"){var hp=(a%500)/500;if(hp<0.2||hp>0.95){g.globalAlpha=0.6;g.fillStyle="#cfc8e8";var d=hp<0.2?hp/0.2:0;g.fillRect(Math.round(x-p*5-d*p*3),Math.round(y+p*11),Math.max(1,p),Math.max(1,p));g.fillRect(Math.round(x+p*4+d*p*3),Math.round(y+p*11),Math.max(1,p),Math.max(1,p));}}
    });
    g.restore();
  }

  /* ---------------- scenes: space and water ----------------
     env.space / env.water go 0..1 as they're switched on (water fills over ~9 s and drains over ~6 s). */
  var env={space:0,water:0},envT=0,wFast=false;
  function easeEnv(fx,now){var dt=Math.min(100,Math.max(0,now-(envT||now)));envT=now;
    env.space+=Math.max(-dt/2000,Math.min(dt/2500,(fx&&fx.space?1:0)-env.space));if(fx&&fx.water)wFast=!!fx.waterFast;env.water+=Math.max(-dt/(wFast?700:6000),Math.min(dt/(wFast?1500:9000),(fx&&fx.water?1:0)-env.water));}   /* water a game brought in (coin dive) drains as quickly as it came: nobody's left swimming on a dry floor */   /* a game flooding the venue (coin dive) fills in 1.5 s */
  function smooth(k){return k*k*(3-2*k);}
  /* where the water's surface is (canvas y), or null when there's no water */
  function waterY(lay,H){if(env.water<=0.002)return null;var sb=lay.stageBottom*H,fb=lay.floorBottom*H,top=sb*0.18;return fb-(fb-top)*smooth(env.water);}
  /* how being in space or under water changes a dancer at feet (x, y), art pixel p: {k, lift, rot, limbs, bubbles} or null */
  function envPose(lay,H,x,y,p,now,seed){
    var t=now/1000,wy=waterY(lay,H);seed=seed||0;
    if(wy!==null){var dep=(y-p*8)-wy,k=Math.max(0,Math.min(1,dep/(p*8)));
      if(k>0){var dir=seed%2?1:-1,st=t*3.2+seed;return{k:k,lift:Math.sin(t*1.6+seed)*p*2*k-p*4*k,rot:dir*1.2*k,armL:2.2+Math.sin(st)*1.0,armR:-(2.2+Math.sin(st+Math.PI)*1.0),legL:Math.sin(t*9+seed)*0.4,legR:-Math.sin(t*9+seed)*0.4,bubbles:true};}}
    var ks=smooth(env.space);
    if(ks>0.001){var ft=t*0.7+seed*1.3;return{k:ks,lift:-(p*7+Math.sin(ft)*p*4)*ks,rot:Math.sin(t*0.35+seed)*0.6*ks,armL:1.3+Math.sin(ft*1.3)*0.4,armR:-1.3-Math.sin(ft*1.1)*0.4,legL:0.3+Math.sin(ft)*0.2,legR:-0.3-Math.sin(ft*0.9)*0.2};}
    return null;
  }
  /* bubbles rising from a swimmer's head */
  function envFx(g,lay,H,x,y,p,now,seed){
    var wy=waterY(lay,H);if(wy===null||y-p*14<wy)return;var t=now/1000;g.save();g.strokeStyle="rgba(220,240,255,.8)";g.lineWidth=Math.max(1,p/3);
    for(var i=0;i<3;i++){var ph=((t*0.6+i/3+(seed||0)*0.13)%1),by=y-p*18-ph*p*30;if(by<wy)continue;g.globalAlpha=1-ph;var r=Math.max(1,p*(0.6+ph*0.7));PX.ring(g,x+Math.sin(ph*8+i)*p*2,by,r);}
    g.restore();
  }
  function drawSpace(g,W,H,sb,fb,P,now){
    var k=smooth(env.space);if(k<=0.002)return;var t=now/1000,i;g.save();
    var gr=PX.lg(g,0,0,0,sb);gr.addColorStop(0,"#05030f");gr.addColorStop(1,"#120a2a");g.globalAlpha=k*0.96;g.fillStyle=gr;g.fillRect(0,0,W,sb);
    /* nebula clouds */
    [[0.22,0.35,"rgba(150,60,200,.35)"],[0.7,0.25,"rgba(40,120,220,.3)"],[0.5,0.6,"rgba(211,84,160,.22)"]].forEach(function(n){var cx=W*n[0],cy=sb*n[1],rr=Math.max(W,sb)*0.28;var rg=PX.rg(g,cx,cy,0,cx,cy,rr);rg.addColorStop(0,n[2]);rg.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=rg;g.fillRect(cx-rr,cy-rr,rr*2,rr*2);});
    for(i=0;i<160;i++){var sx=((i*397.13)%1)*W,sy=((i*0.6180339*7.1)%1)*sb,tw=0.4+0.6*Math.abs(Math.sin(t*(0.8+(i%5)*0.3)+i));g.globalAlpha=k*tw;g.fillStyle=i%9===0?"#FFE9A0":i%7===0?"#A0D0FF":"#fff";var sz=i%11===0?P:Math.max(1,Math.round(P/2));g.fillRect(Math.round(sx),Math.round(sy),sz,sz);}
    /* a ringed planet and a small blue one */
    g.globalAlpha=k;var px=W*0.82,py=sb*0.32,pr=Math.max(P*6,Math.min(W,H)*0.06);
    var pg=PX.rg(g,px-pr*0.4,py-pr*0.4,pr*0.1,px,py,pr);pg.addColorStop(0,"#F5C08A");pg.addColorStop(1,"#9a4a3a");g.fillStyle=pg;PX.disc(g,px,py,pr);
    g.strokeStyle="rgba(240,220,170,.8)";g.lineWidth=Math.max(1,P*0.8);PX.ringO(g,px,py,pr*1.8,pr*0.45,-0.3);
    var qx=W*0.14,qy=sb*0.22,qr=pr*0.45,qg=PX.rg(g,qx-qr*0.3,qy-qr*0.3,1,qx,qy,qr);qg.addColorStop(0,"#9fe0ff");qg.addColorStop(1,"#2a5aa0");g.fillStyle=qg;PX.disc(g,qx,qy,qr);
    /* now and then a shooting star */
    var ss=(t/4)%1;if(ss<0.25){var a=ss/0.25,x0=W*(0.2+((Math.floor(t/4)*0.37)%0.6)),y0=sb*0.1;g.globalAlpha=k*(1-a);g.strokeStyle="#fff";g.lineWidth=Math.max(1,P/2);g.beginPath();g.moveTo(x0+a*W*0.3,y0+a*sb*0.3);g.lineTo(x0+a*W*0.3-P*12,y0+a*sb*0.3-P*12*sb/W);g.stroke();}
    /* the dance floor turns into a see-through platform over the stars */
    g.globalAlpha=k*0.45;g.fillStyle="#05030f";g.fillRect(0,sb,W,fb-sb);
    for(i=0;i<70;i++){var fx2=((i*211.7)%1)*W,fy=sb+((i*0.7548)%1)*(fb-sb);g.globalAlpha=k*0.5*(0.4+0.6*Math.abs(Math.sin(t+i)));g.fillStyle="#fff";g.fillRect(Math.round(fx2),Math.round(fy),Math.max(1,Math.round(P/2)),Math.max(1,Math.round(P/2)));}
    g.restore();
  }
  function drawWater(g,W,H,lay,P,now,want){
    var sb=lay.stageBottom*H,wy=waterY(lay,H),t=now/1000,i;g.save();
    /* while filling: water pouring in from both top corners */
    if(want&&env.water<0.999){g.globalAlpha=0.75;for(var sd=0;sd<2;sd++){var x0=sd?W-P*10:P*4;g.fillStyle="rgba(90,170,240,.8)";g.fillRect(x0,P*6,P*6,(wy===null?lay.floorBottom*H:wy)-P*6);
      g.fillStyle="rgba(220,240,255,.8)";for(i=0;i<8;i++){var yy=P*6+((t*H*0.8+i*H/8)%((wy===null?lay.floorBottom*H:wy)-P*6));g.fillRect(x0+P*(1+(i%3)*1.5),yy,P,P*3);}}}
    if(wy===null){g.restore();return;}
    var gr=PX.lg(g,0,wy,0,H);gr.addColorStop(0,"rgba(60,150,220,.38)");gr.addColorStop(1,"rgba(10,40,110,.6)");g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,wy,W,H-wy);
    /* light rays through the water */
    g.globalCompositeOperation="lighter";for(i=0;i<6;i++){var rx=((i*0.19+t*0.02)%1.2-0.1)*W;g.globalAlpha=0.06+0.04*Math.sin(t+i);g.fillStyle="#8fd0ff";g.beginPath();g.moveTo(rx,wy);g.lineTo(rx+W*0.05,wy);g.lineTo(rx+W*0.12,H);g.lineTo(rx+W*0.02,H);g.closePath();g.fill();}
    g.globalCompositeOperation="source-over";
    /* the surface: a wavy bright line */
    g.globalAlpha=0.9;for(var x=0;x<W;x+=P){var wv=Math.round(Math.sin(x*0.02+t*2.2)*P*0.8+Math.sin(x*0.051-t*1.3)*P*0.6);g.fillStyle="rgba(200,235,255,.85)";g.fillRect(x,Math.round(wy+wv),P,Math.max(1,P/2));if((x/P+Math.floor(t*4))%9===0){g.fillStyle="#fff";g.fillRect(x,Math.round(wy+wv-P/2),P,Math.max(1,P/2));}}
    /* bubbles from the floor, and fish once it's deep */
    g.strokeStyle="rgba(220,240,255,.6)";g.lineWidth=Math.max(1,P/3);for(i=0;i<26;i++){var ph=((t*0.18+i*0.137)%1),by=H-(H-wy)*ph,bx=((i*173.3)%W)+Math.sin(ph*10+i)*P*2;if(by<wy+P)continue;g.globalAlpha=0.7*(1-ph*0.5);PX.ring(g,bx,by,Math.max(1,P*(0.4+(i%3)*0.3)));}
    if(env.water>0.6){var FISH=["..XX..X","XXXXXXX","XXXX.XX","..XX..X"],FC=["#F5A030","#F5D03C","#E8505B","#4CC38A"];for(i=0;i<5;i++){var fp=((t*0.05*(1+i%3*0.4)+i*0.23)%1.3)-0.15,dir=i%2?1:-1,fxx=dir>0?fp*W:W-fp*W,fyy=wy+(H-wy)*(0.2+((i*0.37)%0.7));g.globalAlpha=Math.min(1,(env.water-0.6)/0.3)*0.9;
      g.save();g.translate(fxx,fyy+Math.sin(t*2+i)*P*2);if(dir<0)g.scale(-1,1);var fq=Math.max(2,Math.round(P*1.6));pixArt(g,FISH,-3.5*fq,-2*fq,fq,FC[i%4]);g.restore();}}
    g.restore();
  }
  /* ---------------- show effects ----------------
     The performer's show controls. fx = {lights, fog 0-1, lasers 0/1, dark 0-1, weather "none"|"rain"|"storm"|
     "snow", sunset 0/1, fire 0/1, fireworks 0/1 (auto), burst (time of the last fireworks button press)}.
     fxBack: behind the dancers (the sunset sky, the burning building). fxFront: in front of everything (fog,
     weather, lasers, darkness with pools of light at holes [{x,y,r}], fireworks, lightning, strobe). */
  var rocks=[],sparks=[],lastBurst=0,nextAuto=0,bolt=null,nextBolt=0;
  /* a game can force show effects on for itself (the rink's disco ball, snow on the ice) over the performer's */
  var FORCE=null;
  function forced(fx){return FORCE?Object.assign({},FX_DEFAULT,fx||{},FORCE):fx;}
  var NEON=0;   /* neon night: set each frame by fxBack; characters are drawn as glowing outlines while it's on */
  function fxBack(g,W,H,lay,fx,st){
    fx=forced(fx);NEON=fx&&fx.neon?1:0;if(!fx)return;
    easeDrops(fx,(st&&st.now)||Date.now());
    banner(g,W,H,lay.stageBottom*H,sceneP(W,H),fx.bannerText,st&&st.jumbo);
    var P=sceneP(W,H),sb=lay.stageBottom*H,now=st.now||Date.now(),i,x,y;
    easeEnv(fx,now);drawSpace(g,W,H,sb,lay.floorBottom*H,P,now);
    if(fx.sunset&&env.space<0.99){
      /* the back wall opens to a sunset sky: a low sun behind the stage */
      var gr=PX.lg(g,0,0,0,sb);gr.addColorStop(0,"rgba(60,30,90,.85)");gr.addColorStop(0.45,"rgba(220,90,90,.75)");gr.addColorStop(0.8,"rgba(250,170,70,.8)");gr.addColorStop(1,"rgba(120,50,60,.85)");
      g.globalAlpha=Math.min(1,G("f.sunSky",1));g.fillStyle=gr;g.fillRect(0,P*6,W,sb-P*10);g.globalAlpha=1;
      var sx=W*0.5,sy=sb-P*12,sr=Math.min(W,H)*G("f.sunSize",0.09);
      g.fillStyle="rgba(255,210,90,.95)";for(y=-sr;y<=sr;y+=P)for(x=-sr;x<=sr;x+=P)if(x*x+y*y<=sr*sr&&sy+y<sb-P*6)g.fillRect(Math.round(sx+x),Math.round(sy+y),P,P);
      g.fillStyle="rgba(255,240,180,.35)";for(i=0;i<5;i++)g.fillRect(sx-sr*1.4,sy-sr*0.6+i*P*3,sr*2.8,P);
      /* a city skyline in silhouette */
      g.fillStyle="rgba(30,15,40,.9)";var bx=0,bi=0;while(bx<W){var bw2=P*(8+((bi*37)%9)),bh2=P*(6+((bi*53)%14));g.fillRect(bx,sb-P*6-bh2,bw2-P,bh2);bx+=bw2;bi++;}
    }
    if(fx.fire){
      /* a building ablaze behind the right side of the stage: windows glowing, flames on the roof, smoke */
      var fw=Math.max(P*22,W*0.16),fx0=W*0.68,fh=Math.min(sb*0.62,P*44),fy=sb-P*5-fh;
      g.fillStyle="#2a1a24";g.fillRect(fx0,fy,fw,fh);g.fillStyle="#1a0f16";g.fillRect(fx0+fw-P*2,fy,P*2,fh);
      for(y=fy+P*3;y<fy+fh-P*4;y+=P*6)for(x=fx0+P*3;x<fx0+fw-P*4;x+=P*6){var fl=0.5+0.5*Math.sin(now*0.01+x*0.7+y*1.3);g.fillStyle=fl>0.55?"#F5A030":"#C8501E";g.globalAlpha=Math.min(1,G("f.fireGlow",1));g.fillRect(x,y,P*3,P*3);g.globalAlpha=1;}
      for(i=0;i<Math.ceil(fw/P);i++){var hh=(3+5*Math.abs(Math.sin(now*0.008+i*1.9))+3*Math.abs(Math.sin(now*0.013+i*0.7)))*P*G("f.fireHeight",1);
        g.fillStyle="#E8505B";g.fillRect(fx0+i*P,fy-hh,P,hh);g.fillStyle="#F5D03C";g.fillRect(fx0+i*P,fy-hh*0.55,P,hh*0.55);}
      g.fillStyle="rgba(40,30,40,.45)";for(i=0;i<6;i++){var ph=((now/3000)+i/6)%1;g.fillRect(fx0+fw*0.3+Math.sin(ph*6+i)*P*6-ph*P*14,fy-P*10-ph*sb*0.5,P*(6+ph*10),P*(4+ph*6));}
    }
    /* neon night: the room goes black and the stage is traced in glowing tube lights */
    if(NEON){
      var nsb=lay.stageBottom*H,nfb=lay.floorBottom*H,nP=sceneP(W,H),nt=((st&&st.now)||Date.now())/1000;
      g.save();g.fillStyle="rgba(3,0,12,"+G("f.neonDark",0.86)+")";g.fillRect(0,0,W,H);
      function tube(pts,col,wd){g.shadowColor=col;g.shadowBlur=nP*G("f.neonGlow",4);g.strokeStyle=col;g.lineWidth=Math.max(2,nP*G("f.neonWidth",0.9)*(wd||1));g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var k=1;k<pts.length;k++)g.lineTo(pts[k][0],pts[k][1]);g.stroke();
        g.shadowBlur=0;g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=Math.max(1,nP*0.3);g.stroke();}
      var pul=0.75+0.25*Math.sin(nt*2);
      g.globalAlpha=pul;
      tube([[0,nP*7],[W,nP*7]],"#3DF2FF");                                              /* the truss */
      tube([[W*0.1,nP*7],[W*0.1,nsb]],"#3DF2FF");tube([[W*0.9,nP*7],[W*0.9,nsb]],"#3DF2FF");
      tube([[0,nsb],[W,nsb]],"#FF3DA8",1.4);                                              /* the lip of the stage */
      g.globalAlpha=0.5*pul;
      if(!fx.neonPool)for(var gx=-6;gx<=6;gx++)tube([[W/2+gx*W*0.06,nsb],[W/2+gx*W*0.16,nfb]],"#8A5CFF",0.6);   /* the floor grid running away from you (bumper boats draws its own) */
      if(!fx.neonPool)for(var gy=1;gy<6;gy++){var yy=nsb+(nfb-nsb)*Math.pow(gy/6,1.6);tube([[0,yy],[W,yy]],"#8A5CFF",0.6);}
      g.globalAlpha=1;g.restore();
    }
  }
  function px2(g,x,y,P,c){g.fillStyle=c;g.fillRect(Math.round(x/P)*P,Math.round(y/P)*P,P,P);}
  function fxFront(g,W,H,lay,fx,st){
    fx=forced(fx);if(!fx)return;
    var P=sceneP(W,H),sb=lay.stageBottom*H,fb=lay.floorBottom*H,now=st.now||Date.now(),t=now/1000,i,x,y,ph=st.phase||0,beat=Math.pow(1-ph,2);
    /* fog rolling across the floor */
    if(fx.fog>0){var FOGC={pink:"255,70,190",cyan:"60,230,255",purple:"160,90,255",green:"80,255,130",red:"255,60,60"};
      var hsl2rgb=function(h,s2,l){var q=l<0.5?l*(1+s2):l+s2-l*s2,p2=2*l-q,f=function(tq){tq=(tq+1)%1;return Math.round(255*(tq<1/6?p2+(q-p2)*6*tq:tq<0.5?q:tq<2/3?p2+(q-p2)*(2/3-tq)*6:p2));};return[f(h+1/3),f(h),f(h-1/3)];};
      g.save();
      for(i=0;i<14;i++){var fxp=((t*0.03*(1+i%3)+i*0.137)%1.4-0.2)*W,fyp=sb+(fb-sb)*(0.25+0.7*((i*0.61)%1)),rr=W*0.12+(i%4)*W*0.03;
        /* the coloured fog machine (a performer unlock, Dec 18): the haze in a colour, or rainbow (each cloud its own hue, drifting round) */
        var fc=FOGC[fx.fogCol]||"200,195,230",fa=G("f.fog",0.16)*fx.fog*(fx.fogCol&&fx.fogCol!=="white"?1.6:1);if(fx.fogCol==="rainbow"){var hh=(i*47+t*30)%360,cc=hsl2rgb(hh/360,0.9,0.6);fc=cc.join(",");}
        var gg=PX.rg(g,fxp,fyp,0,fxp,fyp,rr);gg.addColorStop(0,"rgba("+fc+","+fa+")");gg.addColorStop(1,"rgba("+fc+",0)");
        g.fillStyle=gg;g.fillRect(fxp-rr,fyp-rr,rr*2,rr*2);}
      g.restore();
    }
    /* rain or a storm: streaks falling at a slant, splashes on the floor */
    if(fx.weather==="rain"||fx.weather==="storm"){
      /* wx: how heavy the weather is (0-1, 0.6 = the usual) */
      var wxk=wxAmt(fx),n=Math.round((fx.weather==="storm"?260:150)*wxk*G("f.rain",1)),sl=(fx.weather==="storm"?0.35:0.15)*(0.6+wxk*0.6);
      g.fillStyle=fx.weather==="storm"?"rgba(170,190,230,.55)":"rgba(170,190,230,.45)";
      for(i=0;i<n;i++){var sp=0.9+((i*7919)%100)/120,yy=((t*H*sp*1.1+i*(H/n)*7.3)%(H*1.1))-H*0.05,xx=((i*263.7)%W)+yy*sl;xx%=W;
        g.fillRect(Math.round(xx),Math.round(yy),Math.max(1,P/2),P*3);}
      g.fillStyle="rgba(200,215,255,.5)";
      for(i=0;i<20;i++){var sp2=((t*2+i*0.37)%1),spx=((i*331.3)%W),spy=sb+(fb-sb)*((i*0.73)%1);if(sp2<0.3){var r2=sp2*12*P/3;g.fillRect(spx-r2,spy,r2*2,Math.max(1,P/2));}}
    }
    if(fx.weather==="snow"){
      g.fillStyle="rgba(240,245,255,.9)";
      for(i=0;i<Math.round(140*wxAmt(fx)*G("f.snow",1));i++){var sp3=0.3+((i*37)%10)/25,yy2=((t*H*sp3*0.18+i*(H/140)*9.1)%(H*1.05)),xx2=((i*197.3)%W)+Math.sin(t*0.8+i)*P*4;
        var sz=i%5===0?P:Math.max(1,Math.round(P/2));g.fillRect(Math.round(xx2),Math.round(yy2),sz,sz);}
    }
    /* a laser as a run of square pixels on the stage's grid (8-bit, no smooth line) */
    function pxBeam(g,x0,y0,a,len,q,W,H){var dx=Math.cos(a),dy=Math.sin(a),st=q*0.9,lx=-1e9,ly=-1e9;
      for(var d=0;d<len;d+=st){var x=Math.round((x0+dx*d)/q)*q,y=Math.round((y0+dy*d)/q)*q;if(x<-q||y<-q||x>W+q||y>H+q)break;if(x===lx&&y===ly)continue;lx=x;ly=y;g.fillRect(x,y,q,q);}}
    /* lasers fanning out from the stage over the crowd, sweeping with the music */
    if(fx.lasers){
      g.save();g.globalCompositeOperation="lighter";
      var srcs=[[W*0.15,sb*0.25],[W*0.85,sb*0.25]],lc=["#E8505B","#4CC38A","#4A9BE8","#D354A0"];
      srcs.forEach(function(sp4,si){
        for(var k=0;k<G("f.laserN",5);k++){var a=Math.PI/2+Math.sin(t*0.9*G("f.laserSpeed",1)+k*0.6+si*2)*0.9+(si?0.25:-0.25),len=Math.max(W,H)*1.2;
          g.fillStyle=lc[(k+si+Math.floor(t*2))%lc.length];g.globalAlpha=Math.min(1,(0.35+0.4*beat)*G("f.laser",1));g.lineWidth=Math.max(1,P/2*G("f.laserW",1));
          pxBeam(g,sp4[0],sp4[1],a,len,Math.max(P,Math.round(P*G("f.laserW",1))),W,H);}
        g.globalAlpha=1;g.fillStyle="#fff";g.fillRect(sp4[0]-P,sp4[1]-P,P*2,P*2);
      });
      g.restore();
    }
    /* the stage filling with water */
    drawWater(g,W,H,lay,P,now,!!fx.water);
    /* darkness, with pools of light where the light falls (the performer, the spotlights, the fire) */
    var dark=Math.max(fx.dark||0,fx.weather==="storm"?0.35:0);
    if(dark>0){
      var dc=darkCanvas(W,H),dg=dc.getContext("2d");
      dg.globalCompositeOperation="source-over";dg.clearRect(0,0,W,H);dg.fillStyle="rgba(4,3,10,"+(dark*G("f.dark",0.88))+")";dg.fillRect(0,0,W,H);
      dg.globalCompositeOperation="destination-out";
      var holes=(st.holes||[]).slice();
      if(fx.fire)holes.push({x:W*0.68+Math.max(P*22,W*0.16)/2,y:sb*0.5,r:Math.max(W,H)*0.2});
      holes.forEach(function(h0){var h={x:h0.x,y:h0.y,r:h0.r*G("f.pool",1)};var rg=PX.rg(dg,h.x,h.y,0,h.x,h.y,h.r);rg.addColorStop(0,"rgba(0,0,0,.9)");rg.addColorStop(1,"rgba(0,0,0,0)");dg.fillStyle=rg;dg.fillRect(h.x-h.r,h.y-h.r,h.r*2,h.r*2);});
      g.drawImage(dc,0,0);
    }
    /* embers off the fire, drifting over everything */
    if(fx.fire){for(i=0;i<G("f.embers",26);i++){var ep=((t*0.25+i*0.071)%1),ex=W*0.7+Math.sin(t+i*1.7)*W*0.18-ep*W*0.1,ey=sb*0.4-ep*sb*0.5+((i*13)%7)*P;
      g.globalAlpha=1-ep;px2(g,ex,ey+ep*H*0.6,P,i%3?"#F5A030":"#F5D03C");}g.globalAlpha=1;}
    /* fireworks: rockets climb from behind the stage and burst over it */
    if(fx.burst&&fx.burst!==lastBurst){lastBurst=fx.burst;for(i=0;i<5;i++)rocks.push({x:W*(0.15+0.7*Math.random()),t0:now+i*220,top:sb*(0.08+Math.random()*0.35),c:TILECOL[Math.floor(Math.random()*TILECOL.length)]});}
    if(fx.fireworks&&now>nextAuto){nextAuto=now+(900+Math.random()*2200)/G("f.fwRate",1);rocks.push({x:W*(0.12+0.76*Math.random()),t0:now,top:sb*(0.08+Math.random()*0.4),c:TILECOL[Math.floor(Math.random()*TILECOL.length)]});}
    var keep=[];
    rocks.forEach(function(r){var a=(now-r.t0)/700;if(a<0){keep.push(r);return;}
      if(a<1){var ry=sb-(sb-r.top)*Math.sin(a*Math.PI/2);px2(g,r.x,ry,P,"#FFF6D0");g.globalAlpha=0.5;px2(g,r.x,ry+P*2,P,r.c);g.globalAlpha=1;keep.push(r);}
      else{for(var k=0;k<34;k++){var an=k/34*Math.PI*2,v=0.06+(k%3)*0.025;sparks.push({x:r.x,y:r.top,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t0:now,c:k%4?r.c:"#FFF6D0"});}}});
    rocks=keep;
    var ks=[];
    sparks.forEach(function(s2){var a2=now-s2.t0;var SL=G("f.sparkLife",1300);if(a2>SL)return;var k2=1-a2/SL;
      g.globalAlpha=k2;px2(g,s2.x+s2.vx*a2,s2.y+s2.vy*a2+a2*a2*0.00006,P,s2.c);ks.push(s2);});
    g.globalAlpha=1;sparks=ks.slice(-900);
    /* storm: lightning now and then, a white flash and a bolt */
    if(fx.weather==="storm"){
      if(now>nextBolt){nextBolt=now+2500+Math.random()*6000;var pts=[],bx2=W*(0.15+Math.random()*0.7),by2=0;while(by2<sb*0.9){pts.push([bx2,by2]);bx2+=(Math.random()-0.5)*P*10;by2+=P*(3+Math.random()*5);}bolt={t0:now,pts:pts};}
      if(bolt){var ba=(now-bolt.t0)/350;if(ba<1){g.fillStyle="rgba(230,235,255,"+(0.35*(1-ba))+")";g.fillRect(0,0,W,H);
        g.strokeStyle="rgba(255,255,255,"+(1-ba)+")";g.lineWidth=P;g.beginPath();bolt.pts.forEach(function(q,qi){if(qi)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.stroke();}}
    }
    /* the disco ball, balloons and confetti come in over everything */
    discoBall(g,W,H,sb,fb,P,now);
    balloonsAndConfetti(g,W,H,sb,fb,P,fx,now);
    /* strobe: white flashes on the beat */
    /* EDM: the whole room washed in cyan or magenta, flipping on the beat, a hit of light on each one, haze lit from behind the stage */
    if(fx.lights==="edm"){
      var eb=Math.floor(now/(60000/128))%2,ec=eb?"61,242,255":"255,61,168";
      g.save();g.fillStyle="rgba(8,2,26,"+G("f.edmNight",0.5)+")";g.fillRect(0,0,W,H);                        /* night first, then the colour */
      g.globalCompositeOperation="overlay";g.fillStyle="rgba("+ec+","+G("f.edmTint",0.55)+")";g.fillRect(0,0,W,H);
      g.globalCompositeOperation="lighter";g.fillStyle="rgba("+ec+","+(0.04+0.08*beat)+")";g.fillRect(0,0,W,H);
      var hz=PX.rg(g,W/2,sb*0.6,0,W/2,sb*0.6,Math.max(W,H)*0.7);hz.addColorStop(0,"rgba("+ec+",.2)");hz.addColorStop(1,"rgba("+ec+",0)");g.fillStyle=hz;g.fillRect(0,0,W,H);
      for(var eb2=0;eb2<6;eb2++){var ang=Math.PI/2+Math.sin(t*1.3+eb2*1.1)*0.75,bl=Math.max(W,H)*1.1,bx0=W*(0.2+eb2*0.12),by0=sb*0.35;
        g.fillStyle="rgba("+(eb2%2?"61,242,255":"255,61,168")+","+(0.07+0.07*beat)+")";g.beginPath();g.moveTo(bx0,by0);g.lineTo(bx0+Math.cos(ang-0.05)*bl,by0+Math.sin(ang-0.05)*bl);g.lineTo(bx0+Math.cos(ang+0.05)*bl,by0+Math.sin(ang+0.05)*bl);g.closePath();g.fill();}
      g.restore();
    }
    if(fx.lights==="strobe"&&ph<G("f.strobeLen",0.08)){g.fillStyle="rgba(255,255,255,"+(G("f.strobe",0.5)*(1-ph/G("f.strobeLen",0.08)))+")";g.fillRect(0,0,W,H);}
  }
  var dkc=null;function darkCanvas(W,H){if(!dkc)dkc=canv(W,H);if(dkc.width!==W||dkc.height!==H){dkc.width=W;dkc.height=H;}return dkc;}
  /* the show's controls, with their defaults (also what the server accepts) */
  /* how heavy the weather is: the slider's 0-1 as a multiplier (0.6, the default, is the usual amount) */
  function wxAmt(fx){var w=fx&&fx.wx!==undefined?+fx.wx:0.6;if(!isFinite(w))w=0.6;return 0.15+Math.max(0,Math.min(1,w))*1.42;}
  var FX_DEFAULT={wx:0.6,neon:0,lights:"auto",fog:0,lasers:0,dark:0,weather:"none",sunset:0,fire:0,fireworks:0,burst:0,
    follow:0,jumbo:"auto",disco:0,banner:0,bannerText:"UNHOLY KEYS",balloonT:0,confettiT:0,crowd:"",crowdT:0,space:0,water:0};
  var CROWD_KINDS=["sparkle","fire","lasers","float"];

  /* someone arriving mid-show: the one-shot moments already set off are treated as seen, so they don't replay */
  function primeFx(fx){if(!fx)return;lastBurst=fx.burst||0;lastBalloon=fx.balloonT||0;lastConfetti=fx.confettiT||0;drop.disco=fx.disco?1:0;drop.banner=fx.banner?1:0;env.space=fx.space?1:0;env.water=fx.water?1:0;}
  /* lights following someone's playing: feed it notes (midi, and whether one is sounding); read() gives
     {h: 0 low .. 1 high within the range they've been playing, hue (from the note), a (how recently)} */
  function follower(){
    var lo=48,hi=72,h=0.5,hue=0,last=-1e9,midi=60,on=false;
    return{note:function(m,isOn){if(isOn){midi=m;last=Date.now();lo=Math.min(lo+0.02,m);hi=Math.max(hi-0.02,m);if(hi-lo<12){var md=(hi+lo)/2;lo=md-6;hi=md+6;}}on=!!isOn;},
      read:function(){var age=Date.now()-last,tg=Math.max(0,Math.min(1,(midi-lo)/(hi-lo)));h+=(tg-h)*0.18;hue=(((midi%12)+12)%12)*30;return{h:h,hue:hue,a:on||age<300?1:Math.max(0,1-(age-300)/1500)};}};
  }
  /* how a crowd surprise changes one dancer at (x,y), art pixel p: how far they float up, and for hand lasers
     where both arms point (at target) and where the hands are */
  function crowdPose(kind,age,x,y,p,target){
    var lift=crowdLift(kind,age,p);
    if(kind!=="lasers"||crowdK(age)<=0||!target)return{lift:lift};
    var J=joints(x,y+lift,p,0),aL=Math.atan2(-(target.x-J[0][0]),target.y-J[0][1]),aR=Math.atan2(-(target.x-J[1][0]),target.y-J[1][1]);
    return{lift:lift,armL:aL,armR:aR,hands:[[J[0][0]-Math.sin(aL)*9*p,J[0][1]+Math.cos(aL)*9*p],[J[1][0]-Math.sin(aR)*9*p,J[1][1]+Math.cos(aR)*9*p]]};
  }
  /* ---------- pixel art on-screen controls: the joystick base and knob are drawn small, pixel by pixel, and shown scaled up
     with crisp pixels (image-rendering: pixelated), so they match the game art. Each returns a data URL (browser only). ---------- */
  var UI=(function(){
    var cache={};
    function grid(n,fn){if(typeof document==="undefined")return "";var c=document.createElement("canvas");c.width=c.height=n;var g=c.getContext("2d");
      for(var y=0;y<n;y++)for(var x=0;x<n;x++){var col=fn(x,y);if(col){g.fillStyle=col;g.fillRect(x,y,1,1);}}return c.toDataURL();}
    /* a round stick base: dark outline, a coloured rim, a dark well, a faint inner ring and four arrow notches */
    function stick(rim){rim=rim||"#7F77DD";var k="s"+rim;if(cache[k])return cache[k];var n=31,c=(n-1)/2,R=c+0.5;
      return cache[k]=grid(n,function(x,y){var dx=x-c,dy=y-c,d=Math.sqrt(dx*dx+dy*dy);if(d>R)return null;if(d>R-1.2)return "#0b0818";
        if(d>R-3.2)return (dx+dy<-4)?shade(rim,30):(dx+dy>4)?shade(rim,-35):rim;
        var ax=Math.abs(dx),ay=Math.abs(dy);
        /* arrow notches pointing out */
        if((ay<=c-4-ax&&ax>=c-6&&ax<=c-4)||(ax<=c-4-ay&&ay>=c-6&&ay<=c-4))return "rgba(255,255,255,.55)";
        if(Math.abs(d-6.5)<0.6)return "rgba(255,255,255,.10)";
        return d<7?"rgba(34,28,58,.92)":"rgba(18,14,34,.88)";});}
    /* a round knob: outline, flat colour, a light pixel band top left and a dark one bottom right */
    function knob(col){col=col||"#E85AA8";var k="k"+col;if(cache[k])return cache[k];var n=13,c=(n-1)/2,R=c+0.5;
      return cache[k]=grid(n,function(x,y){var dx=x-c,dy=y-c,d=Math.sqrt(dx*dx+dy*dy);if(d>R)return null;if(d>R-1.1)return "#1a0b18";
        if(dx+dy<-5&&d>R-2.6)return shade(col,55);if(dx+dy>4&&d>R-2.6)return shade(col,-45);if(dx<-1&&dy<-1&&d<2.2)return "#ffffff";return col;});}
    /* a little fist (knuckles towards you, thumb across the fingers) in a skin colour, for the walking stick's knob */
    var FIST=[".............",
              ".##.##.##.##.",
              "#ll#ll#ll#ll#",
              "#oo#oo#oo#oo#",
              "#ooooooooooo#",
              "#ooooooooooo#",
              "#oo##ooooooo#",
              "#o#llo#ooooo#",
              "#o#oooo#oood#",
              ".#o#####ood#.",
              "..#ooooooodd#",
              "...#ddddddd#.",
              "....#######.."];
    function fist(col){col=col||"#E8B48A";var k="f"+col;if(cache[k])return cache[k];
      return cache[k]=grid(13,function(x,y){var c=FIST[y]&&FIST[y][x];if(!c||c===".")return null;if(c==="#")return "#1a0b18";if(c==="l")return shade(col,45);if(c==="d")return shade(col,-40);return col;});}
    function shade(h,amt){var v=parseInt(h.slice(1),16),r=(v>>16)+amt,g=((v>>8)&255)+amt,b=(v&255)+amt;function cl(q){return Math.max(0,Math.min(255,q));}return "rgb("+cl(r)+","+cl(g)+","+cl(b)+")";}
    /* little pixel icons for buttons (replacing emoji): 1 = the colour, drawn with a hard dark shadow one pixel down and right */
    var ICONS={
      play:["..........","##........","####......","######....","########..","##########","########..","######....","####......","##........"],
      back:["..........","........##","......####","....######","..########","##########","..########","....######","......####","........##"],
      check:[".........##","........##.",".......##..","##....##...",".##..##....","..####.....","...##......"],
      dance:[".....##....",".....##..#.",".....##.#..","..#..###...","...######..",".....##....",".....##....","....#..#...","...#....#..","..##....##."],
      palette:["...#####...",".#########.","###..###.##","##..#######","###..##..##",".#########.","..#######.."],
      keys:["###########","#####.#####","#####.#####","#####.#####","#.#.#.#.#.#","#.#.#.#.#.#","###########"],
      cross:["#.....#",".#...#.","..#.#..","...#...","..#.#..",".#...#.","#.....#"],
      talk:["###########","#.........#","#.........#","#.........#","###########","...###.....","....#......"],
      game:[".#########.","###########","##.#####.##","#..#####..#","##.#####.##","###########",".#########."]
    };
    function icon(name,col){var k="i"+name+col;if(cache[k])return cache[k];var rows=ICONS[name]||ICONS.play,w=rows[0].length,h=rows.length;
      return cache[k]=grid(Math.max(w,h)+1,function(x,y){function on(a,b){return rows[b]&&rows[b][a]==="#";}
        if(on(x,y))return col||"#ffffff";if(on(x-1,y-1))return "rgba(0,0,0,.65)";return null;});}
    function iconSize(name){var r=ICONS[name]||ICONS.play;return [Math.max(r[0].length,r.length)+1,Math.max(r[0].length,r.length)+1];}
    return{stick:stick,knob:knob,fist:fist,icon:icon,iconSize:iconSize};
  })();
  /* ---------------- the auto band ----------------
     A computer band on stage with the performer: who's in it comes from the song's analysis (drums, bass, electric or acoustic
     guitar, keys). ev() plays them: "k" / "s" / "h" a kick, snare or hat for the drummer, "b" a beat (bi = which beat, ms = its
     length) for everyone else, how often depending on the pace of the part (slow / mid / fast). draw() puts them round the performer. */
  var BANDX=(function(){
    var mem=[],pace="mid",st={},looks={},COL={drums:"#E8505B",bass:"#3DB2FF",electric:"#F5C518",acoustic:"#4CC38A",keys:"#B57BFF"},KIND={drums:"drumkit",bass:"bass",electric:"electric",acoustic:"acoustic",keys:"epiano"};
    var POS={electric:-1,acoustic:-1,bass:1,drums:-1.75,keys:1.75};
    function S(k){return st[k]||(st[k]={midi:48,on:false,t0:0,off:0,n:0});}
    function hit(k,midi,len){var q=S(k),now=Date.now();q.midi=midi;q.on=true;q.t0=now;q.n++;q.off=now+len;}
    function set(m,p){mem=(m||[]).filter(function(k){return COL[k];}).slice(0,4);if(p)pace=p;}
    var BASS=[40,40,43,45,47,45,43,38],CH=[52,55,57,55];
    function ev(code,bi,ms){ms=ms||500;bi=bi|0;var has=function(k){return mem.indexOf(k)>=0;};
      if(code==="k"||code==="s"||code==="h"){if(has("drums"))hit("drums",code==="k"?36:code==="s"?38:42,code==="h"?70:110);return;}
      if(code!=="b")return;
      if(has("bass")&&(pace!=="slow"||bi%2===0))hit("bass",BASS[bi%8],ms*(pace==="fast"?0.45:0.85));
      ["electric","acoustic"].forEach(function(k){if(!has(k))return;if(pace==="slow"){if(bi%4===0)hit(k,CH[(bi>>2)%4],ms*3.5);}else{hit(k,CH[(bi>>1)%4],ms*(pace==="fast"?0.4:0.8));if(pace==="fast")setTimeout(function(){hit(k,CH[(bi>>1)%4],ms*0.4);},ms/2);}});
      if(has("keys")&&bi%(pace==="slow"?4:2)===0)hit("keys",CH[(bi>>1)%4]+12,ms*(pace==="slow"?3.6:1.8));
      if(has("drums")&&pace==="slow"&&bi%2===0)hit("drums",42,90);}   /* a quiet part with no hits found: the drummer keeps time on the hat */
    function draw(g,x,y,p,now,half){if(!mem.length)return;var sp=26*p,k2=half?Math.max(0.35,Math.min(1,(half-13*p)/(1.75*sp))):1;
      mem.forEach(function(k){var q=S(k);if(q.on&&now>q.off)q.on=false;var lk=looks[k]||(looks[k]=fromColor(COL[k],k.length*7+3)),dx=POS[k]*sp*k2,yy=y-(Math.abs(POS[k])>1?3*p:p);
        window.ART.INST.draw(g,x+dx,yy,p,lk,KIND[k],{midi:q.midi,on:q.on,t0:q.t0,off:q.off,now:now,n:q.n});});}
    return{set:set,ev:ev,draw:draw,get members(){return mem.slice();},get pace(){return pace;}};
  })();
  /* ---- COIN DIVE: the coins, made from the song's analysis. Built the same on every screen (phones and the stage view) from
     the chart and the round number, in a fixed part of the venue (fractions of the screen), so a coin is in the same place for
     everyone. The notes make trails that sweep from one waypoint to the next across each bar (the note's lane nudges it to
     one side), loud parts are gold, the drop bursts a ring of 12. ---- */
  /* ---- Music run (Dec 2026): an auto-runner level built from the song, the same on every screen. One beat = one step
     along the course: obstacles sit on beats, so a player running in time meets each one right on the beat (Rayman's
     music levels). Kinds: amp (jump over), pit (jump across), truss (slide under), notes to grab. Busier in the chorus
     and finale, calm in the breakdown. Everyone races the same course; a stumble drops you back and you catch up running
     clean. build(chart, round) -> {obs:[{b,k}], notes:[{b,y}], end, start} (b in beats) */
  var RUNX=(function(){var cache=null,cKey=null;
    var K={amp:{w:0.5,h:0.75},pit:{w:0.8},truss:{w:0.6,y:0.95}};
    var DENS={intro:0.25,verse:0.42,chorus:0.62,solo:0.55,bridge:0.38,breakdown:0.2,finale:0.72,outro:0.3};
    function rng(seed){var s=seed>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
    function build(c,rn){if(!c)return null;rn=rn||1;var bs=c.beats||[],P=c.bpm?60000/c.bpm:500,dur=c.gameMs||c.dur||90000,key=(c.bpm||0)+":"+bs.length+":"+dur+":"+rn;if(key===cKey&&cache)return cache;cKey=key;
      var R=rng(rn*104729+bs.length*17+Math.round(c.bpm||120)),sx=c.sections||[],N=bs.length?bs.length:Math.floor(dur/P),obs=[],notes=[],last=-9,start=4;
      function tOf(b){return bs.length?(bs[Math.min(bs.length-1,b)]||b*P):b*P;}
      function part(t){var k="verse";for(var i=0;i<sx.length&&sx[i][0]<=t;i++)k=sx[i][1];return k;}
      var end=start;for(var b=start;b<N;b++){var t=tOf(b);if(t>dur-P*2)break;end=b;var pt=part(t),d=DENS[pt]||0.4,gap=pt==="chorus"||pt==="finale"||pt==="solo"?1:2;
        if(b-last>=gap&&R()<d){var r=R(),k=r<0.45?"amp":r<0.7?"pit":"truss";if(k==="pit"&&b-last<2)k="amp";obs.push({b:b,k:k});last=b;
          if(k==="amp"&&R()<0.6)notes.push({b:b,y:1.9});}
        else if(R()<0.35)notes.push({b:b+0.5,y:R()<0.5?0.35:1.2});}
      cache={obs:obs,notes:notes,start:start,end:end+2,K:K};return cache;}
    return{build:build,K:K};})();
  var SWIMX=(function(){
    var A={x0:0.07,x1:0.93,y0:0.12,y1:0.74},cache=null,cKey=null;
    function rng(seed){var s=seed>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
    function lane(m){m=m|0;return m&1?0:m&2?1:m&4?2:3;}
    function build(c,rn){
      if(!c)return[];rn=rn||1;var st=c.steps||[],key=(c.bpm||0)+":"+st.length+":"+(st.length?st[st.length-1][0]:0)+":"+rn;if(key===cKey&&cache)return cache;cKey=key;
      var P=c.bpm?60000/c.bpm:500,R=rng(rn*7919+st.length*31+Math.round(c.bpm||120)),bs=c.beats||[],pk=c.peaks||[];
      function beatOf(t){if(bs.length<2)return t/P;var lo=0,hi=bs.length-1;if(t<=bs[0])return(t-bs[0])/P;if(t>=bs[hi])return hi+(t-bs[hi])/P;while(hi-lo>1){var md=(lo+hi)>>1;if(bs[md]<=t)lo=md;else hi=md;}return lo+(t-bs[lo])/Math.max(1,bs[lo+1]-bs[lo]);}
      function inPeak(t){for(var i=0;i<pk.length;i++)if(t>=pk[i][0]&&t<=pk[i][1])return true;return false;}
      /* three trails at once, one in each third of the water (wandering a little into the next), so players spread out instead
         of all chasing one line. Each note goes to a trail by its lane */
      var NT=3,W3=(A.x1-A.x0)/NT,wps=[[],[],[]];
      function wp(k,b){var L=wps[k];while(L.length<=b){var rx0=A.x0+k*W3-0.04,rx1=A.x0+(k+1)*W3+0.04,pv=L.length?L[L.length-1]:[(rx0+rx1)/2,A.y0+(A.y1-A.y0)*(0.3+0.2*k)],nx,ny,tries=0,d;
          do{nx=Math.max(A.x0,rx0)+(Math.min(A.x1,rx1)-Math.max(A.x0,rx0))*R();ny=A.y0+0.03+(A.y1-A.y0-0.06)*R();d=Math.hypot(nx-pv[0],(ny-pv[1])*1.6);tries++;}while(tries<12&&(d<0.12||d>0.42));
          L.push([nx,ny]);}return L[b];}
      var TR=[0,1,2,0];
      var src=st.length>8?st.map(function(q){return[q[0],lane(q[1])];}):bs.map(function(b,i){return[b,i%4];}),out=[],last=[-1e9,-1e9,-1e9];
      src.forEach(function(q){var t=q[0],k=TR[q[1]]!==undefined?TR[q[1]]:0;if(t-last[k]<P*0.5)return;last[k]=t;
        var bi=beatOf(t),bar=Math.max(0,Math.floor(bi/4)),f=(bi-bar*4)/4;f=f*f*(3-2*f);var a=wp(k,bar),b=wp(k,bar+1),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
        var g=inPeak(t);out.push({t:t,x:Math.max(A.x0,Math.min(A.x1,x)),y:Math.max(A.y0,Math.min(A.y1,y)),v:g?20:10,k:g?"g":"c",tr:k});});
      if(c.drop>0){var cx=0.5,cy=(A.y0+A.y1)/2;for(var i=0;i<16;i++){var an=i/16*Math.PI*2;out.push({t:c.drop,x:cx+Math.cos(an)*0.36,y:cy+Math.sin(an)*0.26,v:30,k:"d",tr:i%3});}}   /* the drop: a big ring right across the water */
      out.sort(function(p,q){return p.t-q.t;});out.forEach(function(o,i){o.i=i;});return cache=out;}
    /* a pixel music note with a glow round it (the old coin): ♪ a single note, 🎵 the gold one (two notes, double points), pink for the drop ring.
       r is its radius in screen pixels; spin makes it bob */
    var NOTE1=["..#...","..##..","..#.#.","..#..#","..#...","###...","###..."],NOTE2=["..#####","..#####","..#...#","..#...#","..#...#","###.###","###.###"];
    function coin(g,x,y,r,spin,k,al,glowK){var G=k==="g"?NOTE2:NOTE1,gw=G[0].length,gh=G.length,P=Math.max(1,Math.round(r*2.3/gh));
      x=Math.round(x-gw*P/2);y=Math.round(y-gh*P/2+(spin-0.5)*P*1.5);g.save();
      if(glowK){g.globalAlpha=al*glowK;g.fillStyle=k==="d"?"#FF8AE0":"#FFE680";ART.PX.disc(g,x+gw*P/2,y+gh*P/2,r*1.9);}
      g.globalAlpha=al;var face=k==="d"?"#FF8AE0":k==="g"?"#FFD24D":"#F5C518",edge=k==="d"?"#8a2a6a":"#8a5a00";
      function px(col,ox,oy){g.fillStyle=col;for(var j=0;j<gh;j++)for(var i=0;i<gw;i++)if(G[j][i]==="#")g.fillRect(x+i*P+ox,y+j*P+oy,P,P);}
      px(edge,-P,0);px(edge,P,0);px(edge,0,-P);px(edge,0,P);px(face,0,0);
      g.fillStyle="rgba(255,255,255,.8)";g.fillRect(x,y+(gh-2)*P,P,P);if(k==="g")g.fillRect(x+4*P,y+(gh-2)*P,P,P);   /* a shine on each note head */
      if(k==="g"){var tw=Math.floor(Date.now()/150)%4;g.fillStyle="#fff";g.fillRect(x+gw*P+P*(tw%2?2:1),y-P*2,P,P);}
      g.restore();}
    return{A:A,build:build,coin:coin};
  })();
  /* ---- BALL RUN: a giant ball rolls round a round disk on the floor; the performer steers it with the arrow keys as they play
     (no arrows for a moment and it chases the nearest player by itself). The same few rules run on the host's page (a live
     room) and on a phone (practice). Disk coordinates: u, v in -1..1 (the disk's edge is at radius 1). ---- */
  var BALLSIM={R:0.2,
    toScr:function(u,v){return[0.5+u*0.4,0.62+v*0.22];},                                   /* disk -> floor (fractions of the screen) */
    fromScr:function(x,y){return[(x-0.5)/0.4,(y-0.62)/0.22];},
    make:function(){return{u:0,v:-0.2,vu:0,vv:0,spin:0,lastIn:0};},
    /* one step: inp = {x,y} from the arrows (or null), t = the people still in it ([[u,v],...]), now in ms */
    step:function(b,inp,dt,t,now,o){o=o||{};var acc=o.acc||2.2,ai=o.ai||1.1,vmax=o.vmax||0.9,R=BALLSIM.R,ax=0,ay=0;
      if(inp&&(Math.abs(inp.x)>0.1||Math.abs(inp.y)>0.1)){var m=Math.hypot(inp.x,inp.y);ax=inp.x/m*acc;ay=inp.y/m*acc;b.lastIn=now;}
      else if(now-b.lastIn>(o.idle||1800)&&t&&t.length){var best=null,bd=1e9;t.forEach(function(p){var d=Math.hypot(p[0]-b.u,p[1]-b.v);if(d<bd){bd=d;best=p;}});   /* on its own: after the nearest */
        if(best){var dx=best[0]-b.u,dy=best[1]-b.v,dm=Math.hypot(dx,dy)||1;ax=dx/dm*ai;ay=dy/dm*ai;}}
      b.vu+=ax*dt;b.vv+=ay*dt;var dr=Math.exp(-0.9*dt);b.vu*=dr;b.vv*=dr;var sp=Math.hypot(b.vu,b.vv);if(sp>vmax){b.vu*=vmax/sp;b.vv*=vmax/sp;sp=vmax;}
      b.u+=b.vu*dt;b.v+=b.vv*dt;b.spin+=sp*dt*6;
      var r=Math.hypot(b.u,b.v),lim=1-R*0.6;if(r>lim){var nu=b.u/r,nv=b.v/r;b.u=nu*lim;b.v=nv*lim;var dot=b.vu*nu+b.vv*nv;if(dot>0){b.vu-=1.7*dot*nu;b.vv-=1.7*dot*nv;}}   /* bounces off the rim */
      return b;},
    /* is a player at (u,v) under the ball? (a little forgiving) */
    hits:function(b,u,v){return Math.hypot(u-b.u,(v-b.v)*1.15)<BALLSIM.R*0.82;}};
  /* soft elbows for freely posed arms: a natural curve that grows as the arm lifts (curling in over the head), plus a
     little follow-through where the forearm trails a swing. mem: a per-dancer object kept between frames */
  function elbows(aL,aR,mem,now){
    function base(a){var r=Math.max(-0.2,Math.min(1,a/1.6));return 0.5*r-Math.max(0,a-2.2)*0.25;}
    var bL=base(aL),bR=-base(-aR);
    if(mem){var dt=mem.t?Math.min(0.1,Math.max(0.001,(now-mem.t)/1000)):0;
      if(dt){var vL=(aL-mem.aL)/dt,vR=(aR-mem.aR)/dt;mem.vL=(mem.vL||0)*0.75+vL*0.25;mem.vR=(mem.vR||0)*0.75+vR*0.25;}
      mem.t=now;mem.aL=aL;mem.aR=aR;
      bL-=Math.max(-0.55,Math.min(0.55,(mem.vL||0)*0.05));bR-=Math.max(-0.55,Math.min(0.55,(mem.vR||0)*0.05));}
    return[bL,bR];}
  /* an Unholy Key: a neon, fluorescent pixel key with a soft glow (Key Quest's prize; the main menu circles them round you).
     x,y: the centre; s: pixel size; col: the neon colour; spin: 0-1 turns it edge-on (it narrows as it spins) */
  var NKEY=[".###.","#...#","#.#.#","#...#",".###.","..#..","..#..","..##.","..#..","..###","..#.."];
  /* drawn as a solid little 3D key, 3 pixels thick, turning round its upright axis: each pixel is a block, drawn back to front,
     the faces turned away darker, so edge-on it's a thin bar, not a flat card flipping */
  function shadeHex(c,k){var m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);if(!m)return c;var f=function(h){return Math.max(0,Math.min(255,Math.round(parseInt(h,16)*k)));};return "rgb("+f(m[1])+","+f(m[2])+","+f(m[3])+")";}
  /* 8-bit: hard pixels only. The key turns round its upright axis as a solid 3-pixel-thick block key (sides darker, a thin bar
     edge-on); the glow is two blocky rings of its colour round it, no blur */
  function neonKey(g,x,y,s,col,spin,glow){var w=NKEY[0].length,h=NKEY.length,gl=glow===undefined?1:glow,th=(spin||0)*Math.PI*2,co=Math.cos(th),si=Math.sin(th),T=3;
    s=Math.max(1,Math.round(s));x=Math.round(x);y=Math.round(y);
    g.save();g.shadowBlur=0;
    var cols={},r,c2,z,blocks=[];
    for(r=0;r<h;r++)for(c2=0;c2<w;c2++)if(NKEY[r].charAt(c2)==="#")for(z=0;z<T;z++){var px=c2-(w-1)/2,pz=z-(T-1)/2,X=Math.round(px*co-pz*si);blocks.push({X:X,D:px*si+pz*co,y:r,face:z===0?1:z===T-1?-1:0});cols[X+","+r]=1;}
    /* the glow: the key's shape grown by one and two pixels, faint, in hard steps */
    if(gl>0){[[2,0.13],[1,0.28]].forEach(function(ring){var d=ring[0],seen={};g.globalAlpha=ring[1]*Math.min(1,gl);g.fillStyle=col;
      for(var k in cols){var p=k.split(","),cx=+p[0],cy=+p[1];for(var oy=-d;oy<=d;oy++)for(var ox=-d;ox<=d;ox++){if(Math.abs(ox)+Math.abs(oy)>d+(d>1?0:1))continue;var kk=(cx+ox)+","+(cy+oy);if(cols[kk]||seen[kk])continue;seen[kk]=1;g.fillRect(x+(cx+ox)*s-Math.floor(s/2),y+(cy+oy-Math.floor(h/2))*s,s,s);}}});g.globalAlpha=1;}
    blocks.sort(function(a2,b2){return b2.D-a2.D;});
    var dark=shadeHex(col,0.45),mid=shadeHex(col,0.72),lite=shadeHex(col,1.35);
    blocks.forEach(function(b){var front=(b.face===1&&co>0.15)||(b.face===-1&&co<-0.15);
      g.fillStyle=front?col:b.face===0?mid:dark;g.fillRect(x+b.X*s-Math.floor(s/2),y+(b.y-Math.floor(h/2))*s,s,s);});
    /* a bright pixel line down the face you can see: the neon tube's hot core */
    if(Math.abs(co)>0.45){g.fillStyle=lite;var fz=co>0?-1:1;
      for(r=0;r<h;r++)for(c2=0;c2<w;c2++)if(NKEY[r].charAt(c2)==="#"&&(r===0||c2===2&&r>4)){var X3=Math.round((c2-(w-1)/2)*co-fz*si);g.fillRect(x+X3*s-Math.floor(s/2),y+(r-Math.floor(h/2))*s,s,s);}}
    g.restore();}
  /* KEY QUEST song parts: which minute of a song each minigame plays, and the chart cut down to it (the practice zone and the
     host engine both use these). kqSlice(chart,{seg:[0..1,0..1]} or {len,lens,part}) -> chart shifted to the part, with k.a/k.b set */
  var KQ=(function(){
  function kqSlice(c,k){
    var dur=c.dur||((c.steps&&c.steps.length?c.steps[c.steps.length-1][0]:60000)+2000),per=60000/(c.bpm||120);
    function snap(t){if(c.beats&&c.beats.length){var best=c.beats[0];c.beats.forEach(function(b){if(Math.abs(b-t)<Math.abs(best-t))best=b;});return Math.round(best);}return Math.round(Math.round(t/per)*per);}
    var a,b;
    if(k.len){var w=kqWindows(c,dur,per,k.lens||k.len)[k.part||0];a=w[0];b=w[1];}   /* the part of the song that suits this game's length, round the big moment */
    else{a=k.seg[0]<=0?0:snap(dur*k.seg[0]);b=k.seg[1]>=1?dur:snap(dur*k.seg[1]);}
    k.a=a;k.b=b;k.dur=dur;
    var o={};for(var key in c)o[key]=c[key];
    function sh(arr){return arr.filter(function(q){var t=Array.isArray(q)?q[0]:q;return t>=a&&t<b;}).map(function(q){if(Array.isArray(q)){var z=q.slice();z[0]-=a;if(q.length>1&&typeof q[1]==="number"&&q.length===2&&Array.isArray(c.peaks)&&c.peaks.indexOf(q)>=0)z[1]-=a;return z;}return q-a;});}
    if(c.steps)o.steps=sh(c.steps);if(c.beats)o.beats=sh(c.beats);
    if(c.peaks)o.peaks=c.peaks.map(function(p){return[Math.max(a,p[0])-a,Math.min(b,p[1])-a];}).filter(function(p){return p[1]>p[0]+500;});
    if(typeof c.drop==="number")o.drop=c.drop>=a&&c.drop<b?c.drop-a:null;
    if(c.sections){var sec=[],prev=null;c.sections.forEach(function(x){if(x[0]<=a)prev=x;else if(x[0]<b)sec.push([x[0]-a,x[1]]);});if(prev)sec.unshift([0,prev[1]]);o.sections=sec;}   /* [ms, part] */
    if(c.keys)o.keys=(function(){var ks=[],pk=null;c.keys.forEach(function(x){if(x[0]<=a)pk=x;else if(x[0]<b)ks.push([x[0]-a,x[1],x[2]]);});if(pk)ks.unshift([0,pk[1],pk[2]]);return ks;})();
    o.dur=b-a;o.seed=(c.seed||1)+a;return o;}
  /* Two windows of a song for two minigames, each sized to its game (len ms), placed round the song's big moments:
     the drop first, then the longest loud parts. A window starts on a phrase (4 bars from the first beat) a little before the
     big moment, so the build-up leads into it, and ends on a phrase. Near the start or the end of the song it stretches to the
     real start or the real ending, so the song begins or finishes the way it was written. The two windows never overlap. */
  function kqWindows(c,dur,per,lens){
    lens=Array.isArray(lens)?lens:[lens,lens];
    var bar=per*4,ph=bar*4,b0=c.beats&&c.beats.length?c.beats[0]:0,anch=[];
    if(c.drop>0)anch.push(c.drop);
    (c.peaks||[]).slice().sort(function(x,y){return (y[1]-y[0])-(x[1]-x[0]);}).forEach(function(p){if(anch.every(function(t){return Math.abs(t-p[0])>ph;}))anch.push(p[0]);});
    function win(len,at){var L=Math.min(dur,Math.max(ph*0.5,Math.round(len/bar)*bar)),st=at-L*0.35;
      st=b0+Math.floor((st-b0)/ph)*ph;st=Math.max(0,Math.min(dur-L,st));if(st<ph)st=0;
      var en=Math.min(dur,st+L);if(dur-en<ph)en=dur;return[Math.round(st),Math.round(en)];}
    function clash(w,o){return o&&w[0]<o[1]&&o[0]<w[1];}
    /* best of all: start right on a chorus and run into the song's big moment. Every chorus start (or finale, or solo) is a
       candidate, scored by whether its minute holds the drop, how much of it is loud, and choruses over solos */
    var cands=[];
    (c.sections||[]).forEach(function(x,i){var lb=x[1];if(lb!=="chorus"&&lb!=="finale"&&lb!=="solo")return;if(i>0&&c.sections[i-1][1]===lb)return;
      [0,1].forEach(function(gi){var L=Math.min(dur,Math.round(lens[gi]/bar)*bar),st=x[0];if(st<ph)st=0;var en=Math.min(dur,st+L);if(dur-en<ph)en=dur;if(en-st<L*0.6)st=Math.max(0,en-L);
        var sc=lb==="solo"?0:2;if(c.drop>0&&c.drop>=st&&c.drop<en)sc+=4;
        (c.peaks||[]).forEach(function(p){sc+=Math.max(0,Math.min(en,p[1])-Math.max(st,p[0]))/10000;});
        cands.push({g:gi,w:[Math.round(st),Math.round(en)],sc:sc});});});
    if(cands.length){
      var c0=cands.filter(function(q){return q.g===0;}).sort(function(x,y){return y.sc-x.sc;})[0];
      var c1=cands.filter(function(q){return q.g===1&&!clash(q.w,c0.w);}).sort(function(x,y){return y.sc-x.sc;})[0];
      if(c1)return[c0.w,c1.w];
      var w1b=null;for(var ai=0;ai<anch.length&&!w1b;ai++){var tb=win(lens[1],anch[ai]);if(!clash(tb,c0.w))w1b=tb;}
      if(w1b)return[c0.w,w1b];
      var bf=c0.w[0],af=dur-c0.w[1];
      if(Math.max(bf,af)>=bar*2){if(af>=bf){var L4=Math.min(af,Math.round(lens[1]/bar)*bar);return[c0.w,[c0.w[1],dur-c0.w[1]-L4<ph?dur:c0.w[1]+L4]];}
        var L5=Math.min(bf,Math.round(lens[1]/bar)*bar);return[c0.w,[c0.w[0]-L5<ph?0:c0.w[0]-L5,c0.w[0]]];}
      return[c0.w,c0.w.slice()];
    }
    var w0=win(lens[0],anch.length?anch[0]:dur*0.45),w1=null;
    for(var i=1;i<anch.length&&!w1;i++){var t=win(lens[1],anch[i]);if(!clash(t,w0))w1=t;}
    if(!w1){   /* no other big moment clear of the first window: the bigger stretch of song left over */
      var before=w0[0],after=dur-w0[1];
      if(after>=before){var st2=w0[1],L2=Math.min(after,Math.round(lens[1]/bar)*bar);w1=[st2,dur-st2-L2<ph?dur:st2+L2];}
      else{var L3=Math.min(before,Math.round(lens[1]/bar)*bar),e3=w0[0];w1=[e3-L3<ph?0:e3-L3,e3];}
      if(w1[1]-w1[0]<bar*2)w1=w0.slice();   /* a very short song: both games get the same part */
    }
    return[w0,w1];}
  /* a second part much shorter than its game (a short song with little left over): the whole song if it's short, else the first part again */
  var kqWinRaw=kqWindows;kqWindows=function(c,dur,per,lens){var w=kqWinRaw(c,dur,per,lens),L1=Array.isArray(lens)?lens[1]:lens;
    if(w[1][1]-w[1][0]<L1*0.5)w[1]=dur<=L1*1.5?[0,dur]:w[0].slice();return w;};

  return{slice:kqSlice,windows:function(c,dur,per,lens){return kqWindows(c,dur,per,lens);}};
  })();
  return{KQ:KQ,neonKey:neonKey,NEON_KEYS:["#3DF2FF","#FF3DA8","#B6FF3D","#FFE83D","#B98CFF","#FF8A3D"],elbows:elbows,BALLSIM:BALLSIM,neonOf:function(L){return NEON?neonCol(L):null;},SWIM:SWIMX,RUN:RUNX,BAND:BANDX,emoteIcon:emoteIcon,EMOTES:["hearts","bigheart","clap","exclaim","confused","happy","excited","wow","omg","surprised"],UI:UI,PX:PX,MOSH:MOSHX,FIG:FIG,CTF:CTF,PUSH:PUSH,face8:face8,get neon(){return !!NEON;},dry:function(){env.water=0;},   /* the coin dive water goes at once when the game ends (a game with its own floor never draws the scene, so it would never drain) */
    setForce:function(f){FORCE=f||null;var nw=performance.now();if(nw-(envT||0)>400)easeEnv(FORCE,nw);   /* a game that draws its own floor (the dungeon) skips the scene, so the water from coin dive drains here instead of staying */},get forcing(){return !!FORCE;},SKI:SK,PIPE:PP,KEEPY:{TYPES:KTYPES,make:keepyMake,advance:keepyAdvance,hit:keepyHit,draw:function(g,objs,P,sc,now){objs.forEach(function(o){withAdj("prop:"+o.type,g,function(){keepyDraw(g,[o],P,sc,now);});});}},rink:function(g,G0,now,k,ice){return withAdj(ice?"prop:ice":"prop:rink",g,function(){return rink(g,G0,now,k,ice);});},rinkGeom:rinkGeom,walkStep:walkStep,walkPose:walkPose,footShadow:footShadow,keyPad:keyPad,keyPadSpot:keyPadSpot,VERSION:"1.82.860",REACTS:REACTS,REACT_MS:REACT_MS,reactPose:reactPose,reactFx:reactFx,envPose:envPose,envFx:envFx,waterY:waterY,crowdPose:crowdPose,follower:follower,primeFx:primeFx,jumboFrame:jumboFrame,crowdFx:crowdFx,crowdLift:crowdLift,CROWD_MS:CROWD_MS,CROWD_KINDS:CROWD_KINDS,fxBack:fxBack,fxFront:fxFront,FX_DEFAULT:FX_DEFAULT,DANCES:DANCES,dance:dance,danceMove:danceMove,base:danceBase,DTWEAK:DTWEAK,maker:maker,drawChar:drawChar,wormPose:function(ph){return wPose(ph,0,0);},joints:joints,LIMB:LIMB,pixText:pixText,nameTag:nameTag,botIcon:botIcon,scene:scene,sceneP:sceneP,keyboard:function(g,x,y,p,l,c){return withAdj("prop:keyboard",g,function(){var r=PAINT.holes("keyboard",g,x,y,p,function(gg){return keyboard(PAINT.replaced("keyboard")?PAINT.dummy():gg,x,y,p,l,c);});PAINT.at(g,"keyboard",x,y,p);return r;});},micStand:function(g,x,y,p){return withAdj("prop:mic",g,function(){var r=PAINT.holes("mic",g,x,y,p,function(gg){return micStand(PAINT.replaced("mic")?PAINT.dummy():gg,x,y,p);});PAINT.at(g,"mic",x,y,p);return r;});},reloadAdj:adjLoad,paint:PAINT,isolate:function(p){ISO=p||null;},hideChars:function(b){HIDECHAR=!!b;},noAdj:function(b){NOADJ=!!b;},withAdj:withAdj,
    looks:{OPTS:OPTS,KEYS:KEYS,count:count,pack:pack,unpack:unpack,random:random,fromColor:fromColor,topColor:topColor,colOf:colOf,SKIN:SKIN,HAIRCOL:HAIRCOL,CLOTH:CLOTH},shade:shade};
})();
