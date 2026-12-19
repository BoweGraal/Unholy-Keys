/* Unholy Keys hero characters (global UKHERO): the Beat Battle cast, drawn on their own rig, separate from the avatar creator.
   A hero = a body type (real proportions) + parts (hair, headgear, face, outfit, extras) + colours.
   Drawn front-on at art scale (44 x 52, feet at the bottom), then outlined. The team colour shows on a panel of the outfit. */
var UKHERO=(function(){
  var OUT="#120d1e";
  function hex(c){c=c.replace("#","");var n=parseInt(c,16);return[(n>>16)&255,(n>>8)&255,n&255];}
  function sh(c,k){var h=hex(c);return"rgb("+h.map(function(v){return Math.max(0,Math.min(255,Math.round(k<1?v*k:v+(255-v)*(k-1))));}).join(",")+")";}
  /* body types: head, shoulders, waist, hips, torso and leg lengths, limb widths */
  var BODY={
    std:  {n:"Standard",hw:10,hh:10,sw:14,ww:11,hip:11,th:12,ll:12,lw:4,aw:3,al:12},
    broad:{n:"Broad",hw:10,hh:9,sw:20,ww:13,hip:12,th:13,ll:11,lw:4,aw:4,al:12},
    heavy:{n:"Heavy",hw:11,hh:10,sw:18,ww:19,hip:16,th:13,ll:10,lw:5,aw:4,al:11,belly:1},
    slim: {n:"Slim and tall",hw:9,hh:10,sw:12,ww:9,hip:9,th:13,ll:15,lw:3,aw:2,al:13},
    small:{n:"Small",hw:11,hh:11,sw:11,ww:10,hip:10,th:9,ll:8,lw:3,aw:3,al:9}};
  function geo(b){var B=BODY[b]||BODY.std,G={cx:22,B:B,foot:50};G.legTop=G.foot-2-B.ll;G.torsoTop=G.legTop-B.th;G.headBot=G.torsoTop-1;G.headTop=G.headBot-B.hh;
    G.hx0=G.cx-Math.floor(B.hw/2);G.hx1=G.hx0+B.hw;G.eyeY=G.headTop+Math.round(B.hh*0.55);return G;}
  function rowW(G,y){var B=G.B,u=(y-G.torsoTop)/Math.max(1,B.th-1),w=B.sw+(B.ww-B.sw)*Math.min(1,u*1.3);if(B.belly&&u>0.35&&u<0.95)w+=2;return Math.round(w);}
  function P(g){return function(x,y,w,h,c){if(!c)return;g.fillStyle=c;g.fillRect(x,y,w,h);};}

  /* ---------- base body ---------- */
  function base(g,G,c,o){var R=P(g),B=G.B,cx=G.cx;
    /* legs and boots */
    var gap=Math.max(1,B.hip-2*B.lw),lx=cx-Math.floor(gap/2)-B.lw,rx=cx+Math.ceil(gap/2);
    var lift=[Math.max(0,Math.round(o.liftL||0)),Math.max(0,Math.round(o.liftR||0))];   /* how far each foot is off the floor */
    /* knees from motion capture (o.kn: each knee [x,y] from its hip and the foot's swing/length, in the character's 7-pixel leg): the leg drawn
       hip to knee to foot, so bent knees, squats and kicks show (Brian, Dec 17). Otherwise the usual straight legs */
    if(o.kn&&o.bot!=="robe"){var kS=B.ll/7;[lx,rx].forEach(function(x,i){var hx=x+B.lw/2,hy=G.legTop,kn=o.kn[i]||[0,3.5],a=(i?o.legR:o.legL)||0,n=(i?o.knLenR:o.knLenL)||7,
        kx=hx+kn[0]*kS,ky=hy+Math.max(1,kn[1])*kS,fx=hx-Math.sin(a)*n*kS,fy=Math.min(G.foot-1,hy+Math.cos(a)*n*kS),col=i?sh(c.bot,0.88):c.bot;
        /* a knee bending towards the camera: bow it outwards when the leg looks short (Brian, Dec 17: squats showed no bend) */
        var t1h=Math.hypot(kx-hx,ky-hy),t2h=Math.hypot(fx-kx,fy-ky),Lh=Math.hypot(fx-hx,fy-hy);if(n<6.3){var th=3.6*kS,o2=Math.sqrt(Math.max(0,th*th-Lh*Lh/4)),sg=i?1:-1;kx=(hx+fx)/2+sg*o2;ky=(hy+fy)/2;}
        function seg(x0,y0,x1,y1,cl){var m=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(var k=0;k<=m;k++){var u=k/m;R(Math.round(x0+(x1-x0)*u-B.lw/2),Math.round(y0+(y1-y0)*u),B.lw,1,cl);}}
        seg(hx,hy,kx,ky,col);seg(kx,ky,fx,fy,o.bot==="shorts"?c.skin:col);lift[i]=-1;o["_kf"+i]=[fx,fy];});}
    if(o.bot!=="robe"){[lx,rx].forEach(function(x,i){if(lift[i]<0)return;R(x,G.legTop,B.lw,B.ll-lift[i],c.bot);R(x+B.lw-1,G.legTop,1,B.ll,sh(c.bot,0.75));if(lift[i]>0)R(x,G.legTop+B.ll-lift[i]-2,B.lw,2,sh(c.bot,0.7));});   /* a lifted leg: the shin swings toward you, so it reads shorter and shaded */
      if(o.bot==="shorts"){[lx,rx].forEach(function(x,i){if(lift[i]<0)return;R(x,G.legTop+Math.round(B.ll*0.45),B.lw,B.ll-Math.round(B.ll*0.45),c.skin);});}
      if(o.bot==="stripe"){[lx,rx].forEach(function(x,i){if(lift[i]<0)return;R(x+Math.floor(B.lw/2),G.legTop,1,B.ll,c.acc);});}}
    var bw=B.lw+(o.boots==="big"?2:1),bh=o.boots==="big"?4:2;[lx,rx].forEach(function(x,i){if(lift[i]<0&&o["_kf"+i]){var kf=o["_kf"+i],bx2=Math.round(kf[0]-B.lw/2)-(i?0:bw-B.lw),by2=Math.round(kf[1])-bh+1;R(bx2,by2,bw,bh,c.shoe);R(bx2,by2,bw,1,sh(c.shoe,1.35));return;}var L2=lift[i]||0;R(i?x:x-(bw-B.lw),G.foot-bh-L2,bw,bh,c.shoe);R(i?x:x-(bw-B.lw),G.foot-bh-L2,bw,1,sh(c.shoe,1.35));});
    /* torso */
    for(var y=G.torsoTop;y<G.legTop;y++){var w=rowW(G,y),x0=cx-Math.floor(w/2);R(x0,y,w,1,c.top);R(x0+w-1,y,1,1,sh(c.top,0.72));}
    R(cx-Math.floor(B.hip/2)-0,G.legTop-1,B.hip,1,sh(c.bot,0.8));
    /* arms: sleeves then hands */
    var sw=rowW(G,G.torsoTop),ax0=cx-Math.floor(sw/2)-B.aw,ax1=cx-Math.floor(sw/2)+sw,slv=o.sleeve==="none"?0:o.sleeve==="short"?Math.round(B.al*0.4):B.al-2;
    if(!o.noArms)[ax0,ax1].forEach(function(x){R(x,G.torsoTop+1,B.aw,B.al,c.skin);if(slv)R(x,G.torsoTop+1,B.aw,slv,o.sleeveCol?c[o.sleeveCol]:c.top);R(x,G.torsoTop+1,1,B.al,"rgba(255,255,255,.12)");R(x,G.torsoTop+B.al-1,B.aw,2,c.glove||c.skin);});
    G.ax0=ax0;G.ax1=ax1;G.handY=G.torsoTop+B.al;
    /* robe / long coat skirt */
    if(o.bot==="robe"||o.coat){var top=o.coat?G.legTop-1:G.legTop-1,bot=o.bot==="robe"?G.foot-1:G.legTop+Math.round(B.ll*0.75),col=o.bot==="robe"?c.top:c.coat||c.top;
      for(var y2=top;y2<bot;y2++){var ww=B.hip+2+Math.round((y2-top)*0.35);var X=cx-Math.floor(ww/2);if(o.coat&&!o.closed){R(X,y2,Math.floor(ww/2)-1,1,col);R(cx+1,y2,Math.ceil(ww/2)-1,1,col);}else R(X,y2,ww,1,col);R(X+ww-1,y2,1,1,sh(col,0.7));}}
    /* neck and head */
    R(cx-1,G.headBot,3,2,sh(c.skin,0.85));
    var hw=B.hw,hh=B.hh;R(G.hx0,G.headTop,hw,hh,c.skin);R(G.hx0,G.headTop,1,1,null);g.clearRect(G.hx0,G.headTop,1,1);g.clearRect(G.hx1-1,G.headTop,1,1);g.clearRect(G.hx0,G.headBot-1,1,1);g.clearRect(G.hx1-1,G.headBot-1,1,1);
    R(G.hx1-1,G.headTop+1,1,hh-2,sh(c.skin,0.85));
    var ex=Math.max(2,Math.round(hw*0.22));R(cx-ex-1,G.eyeY,1,2,OUT);R(cx+ex,G.eyeY,1,2,OUT);R(cx-1,G.eyeY+3,2,1,sh(c.skin,0.7));}

  /* ---------- parts ---------- */
  var HAIR={
    bald:function(){},
    buzz:function(R,G,c){R(G.hx0,G.headTop,G.B.hw,2,c.hair);},
    spikes:function(R,G,c){R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);for(var x=G.hx0;x<G.hx1;x+=2)R(x,G.headTop-3,1,2,c.hair);},
    mohawk:function(R,G,c){var t=G.trail||0;R(G.cx-1,G.headTop-3,3,5,c.hair);R(G.cx-1-t,G.headTop-6,3,3,c.hair);R(G.cx-1-t,G.headTop-6,1,3,sh(c.hair,1.3));R(G.cx-1,G.headTop-3,1,5,sh(c.hair,1.3));},   /* the crest leans back when running */
    long:function(R,G,c){var sw=G.sway||0,b=G.bnc||0,L=G.B.hh+6;R(G.hx0-1,G.headTop-1,G.B.hw+2,3,c.hair);[G.hx0-1,G.hx1-1].forEach(function(x){R(x,G.headTop,2,L-4,c.hair);R(x+sw,G.headTop+L-4+b,2,4-b,c.hair);});},   /* the ends swing with the step */
    afro:function(R,G,c){R(G.hx0-3,G.headTop-5,G.B.hw+6,8,c.hair);R(G.hx0-2,G.headTop-6,G.B.hw+4,1,c.hair);R(G.hx0-3,G.headTop+3,2,4,c.hair);R(G.hx1+1,G.headTop+3,2,4,c.hair);R(G.hx0-1,G.headTop-5,3,2,sh(c.hair,1.4));},
    ponytail:function(R,G,c){var sw=G.sway||0,b=G.bnc||0,tr=G.trail||0;R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);R(G.cx-1,G.headTop-5,3,4,c.hair);R(G.cx+1-tr,G.headTop-6,4,2,c.hair);R(G.cx+4+sw-tr*2,G.headTop-5+b,2,4,c.hair);R(G.cx+4+sw*2-tr*3,G.headTop-1+b,2,3,c.hair);},   /* swings, bounces, and trails behind when running */
    bun:function(R,G,c){R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);R(G.cx-2,G.headTop-5,5,4,c.hair);},
    braids:function(R,G,c){var sw=G.sway||0;R(G.hx0-1,G.headTop-1,G.B.hw+2,3,c.hair);for(var i=0;i<8;i++){var o=i>4?sw:0;R(G.hx0-1+o,G.headTop+2+i*2,2,1,c.hair);R(G.hx1-1+o,G.headTop+2+i*2,2,1,c.hair);R(G.hx0-1+o,G.headTop+3+i*2,2,1,sh(c.hair,0.75));R(G.hx1-1+o,G.headTop+3+i*2,2,1,sh(c.hair,0.75));}},
    pomp:function(R,G,c){R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);R(G.hx0+1,G.headTop-4,G.B.hw,3,c.hair);R(G.hx0+3,G.headTop-5,G.B.hw-3,1,sh(c.hair,1.3));},
    dreads:function(R,G,c){var sw=G.sway||0,b=G.bnc||0;R(G.hx0-1,G.headTop-2,G.B.hw+2,3,c.hair);for(var x=G.hx0-1;x<=G.hx1;x+=2){var n=x%4?9:12;R(x,G.headTop+1,1,n-4,c.hair);R(x+sw,G.headTop+n-3+b,1,4,c.hair);}},
    wild:function(R,G,c){R(G.hx0-2,G.headTop-3,G.B.hw+4,5,c.hair);[[-3,-1],[G.B.hw+1,0],[1,-5],[5,-4],[G.B.hw-2,-5]].forEach(function(p){R(G.hx0+p[0],G.headTop+p[1],2,2,c.hair);});},
    swoop:function(R,G,c){R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);R(G.hx0-1,G.headTop,4,6,c.hair);R(G.hx0+2,G.headTop+2,3,1,c.hair);},
    pigtails:function(R,G,c){var b=G.bnc||0,sw=G.sway||0;R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);R(G.hx0-4,G.headTop+1,3,3,c.hair);R(G.hx0-4+(sw<0?-1:0),G.headTop+4+(sw<0?b:0),3,3,c.hair);R(G.hx1+1,G.headTop+1,3,3,c.hair);R(G.hx1+1+(sw>0?1:0),G.headTop+4+(sw>0?b:0),3,3,c.hair);   /* each tail bounces on its own side's step */R(G.hx0-2,G.headTop+1,2,2,c.acc);R(G.hx1,G.headTop+1,2,2,c.acc);},
    flame:function(R,G,c){R(G.hx0,G.headTop-1,G.B.hw,3,c.hair);for(var i=0;i<G.B.hw;i+=2)R(G.hx0+i,G.headTop-3-(i%4?3:1),2,4+(i%4?2:0),i%4?c.hair:sh(c.hair,1.35));}};
  var HEAD={
    shako:function(R,G,c){R(G.hx0,G.headTop-6,G.B.hw,7,c.gear);R(G.hx0,G.headTop-6,G.B.hw,1,sh(c.gear,0.8));R(G.hx1-1,G.headTop-6,1,7,sh(c.gear,0.8));R(G.hx0-1,G.headTop,G.B.hw+2,2,"#1a1426");R(G.hx0,G.headTop-2,G.B.hw,1,"#F5C518");R(G.cx-1,G.headTop-5,2,2,"#F5C518");R(G.cx-1,G.headTop-9,2,3,c.acc);R(G.cx-2,G.headTop-8,1,2,sh(c.acc,1.3));},   /* a tall marching-band hat with a plume */
    earmuffs:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+2,1,c.gear);R(G.hx0-3,G.eyeY-2,3,5,c.gear);R(G.hx1,G.eyeY-2,3,5,c.gear);R(G.hx0-3,G.eyeY-2,3,1,sh(c.gear,1.35));R(G.hx1,G.eyeY-2,3,1,sh(c.gear,1.35));},   /* ear defenders */
    helmet:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+2,5,c.gear);R(G.hx0-1,G.headTop+2,G.B.hw+2,1,sh(c.gear,0.7));R(G.cx-1,G.headTop-3,2,1,c.acc);},
    hardhat:function(R,G,c){R(G.hx0-2,G.headTop+1,G.B.hw+4,1,c.gear);R(G.hx0,G.headTop-3,G.B.hw,4,c.gear);R(G.cx,G.headTop-3,1,4,sh(c.gear,0.75));},
    tophat:function(R,G,c){R(G.hx0-2,G.headTop,G.B.hw+4,1,c.gear);R(G.hx0+1,G.headTop-7,G.B.hw-2,7,c.gear);R(G.hx0+1,G.headTop-2,G.B.hw-2,1,c.acc);},
    beanie:function(R,G,c){R(G.hx0,G.headTop-3,G.B.hw,5,c.gear);R(G.hx0,G.headTop+1,G.B.hw,1,sh(c.gear,0.7));R(G.cx-1,G.headTop-4,2,1,sh(c.gear,1.3));},
    cap:function(R,G,c){R(G.hx0,G.headTop-2,G.B.hw,3,c.gear);R(G.hx1-1,G.headTop,4,1,c.gear);},
    crown:function(R,G,c){R(G.hx0,G.headTop-2,G.B.hw,2,"#F5C518");for(var x=G.hx0;x<G.hx1;x+=3)R(x,G.headTop-4,1,2,"#F5C518");R(G.cx,G.headTop-2,1,1,"#E8505B");},
    hood:function(R,G,c){R(G.hx0-2,G.headTop-2,G.B.hw+4,3,c.gear);R(G.hx0-2,G.headTop,2,G.B.hh+1,c.gear);R(G.hx1,G.headTop,2,G.B.hh+1,c.gear);},
    phones:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+2,1,c.gear);R(G.hx0-2,G.headTop+3,2,4,c.gear);R(G.hx1,G.headTop+3,2,4,c.gear);R(G.hx0-2,G.headTop+4,1,2,c.acc);R(G.hx1+1,G.headTop+4,1,2,c.acc);},
    horns:function(R,G,c){R(G.hx0-2,G.headTop-1,2,2,c.gear);R(G.hx0-3,G.headTop-3,2,2,c.gear);R(G.hx1,G.headTop-1,2,2,c.gear);R(G.hx1+1,G.headTop-3,2,2,c.gear);},
    bandana:function(R,G,c){R(G.hx0,G.headTop+1,G.B.hw,2,c.gear);R(G.hx1,G.headTop+2,2,1,c.gear);R(G.hx1+1,G.headTop+3,1,2,c.gear);},
    goggles:function(R,G,c){R(G.hx0,G.headTop+1,G.B.hw,1,OUT);R(G.cx-4,G.headTop,3,3,c.gear);R(G.cx+1,G.headTop,3,3,c.gear);R(G.cx-3,G.headTop+1,1,1,"#ffffff");R(G.cx+2,G.headTop+1,1,1,"#ffffff");},
    feather:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+3,3,c.gear);R(G.hx0-1,G.headTop-1,G.B.hw+3,1,sh(c.gear,1.4));var F=c.acc;R(G.hx1-1,G.headTop-3,2,1,F);R(G.hx1,G.headTop-4,2,1,F);R(G.hx1+1,G.headTop-5,2,1,F);R(G.hx1+2,G.headTop-6,2,1,F);R(G.hx1+3,G.headTop-7,1,1,F);R(G.hx1+1,G.headTop-4,1,1,sh(F,0.75));R(G.hx1+2,G.headTop-5,1,1,sh(F,0.75));},   /* a hat band and a plume swept back and out (it read as a horn sticking straight up) */
    beret:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+3,3,c.gear);R(G.hx0+G.B.hw-1,G.headTop-3,2,1,c.gear);},
    tiara:function(R,G,c){R(G.hx0+1,G.headTop,G.B.hw-2,1,"#C9CED8");R(G.cx-1,G.headTop-2,2,2,c.acc);},
    headlamp:function(R,G,c){R(G.hx0-1,G.headTop+1,G.B.hw+2,1,c.gear||"#26222F");R(G.cx-1,G.headTop-1,3,2,"#C9CED8");R(G.cx,G.headTop-1,1,1,"#FFF6B0");},   /* a band with a lamp */
    earpiece:function(R,G,c){R(G.hx1,G.eyeY,1,2,"#26222F");R(G.hx1+1,G.eyeY+2,1,3,"#26222F");},
    floppy:function(R,G,c){R(G.hx0-3,G.headTop,G.B.hw+6,1,c.gear);R(G.hx0,G.headTop-3,G.B.hw,3,c.gear);R(G.hx0+1,G.headTop-4,G.B.hw-3,1,c.gear);R(G.hx1+1,G.headTop-6,1,5,c.acc);R(G.hx1+2,G.headTop-7,1,3,c.acc);},   /* a floppy bard's hat with a feather */
    welding:function(R,G,c){R(G.hx0-1,G.headTop-2,G.B.hw+2,3,c.gear);R(G.hx0,G.eyeY-1,G.B.hw,3,"#2a2a34");R(G.hx0+1,G.eyeY,G.B.hw-2,1,"#FF8A1F");},
    flower:function(R,G,c){R(G.hx0-1,G.headTop-1,2,2,"#F28AC0");R(G.hx0,G.headTop-2,1,1,"#F5D03C");R(G.hx1-1,G.headTop-1,2,2,"#9BE15D");},
    visor:function(R,G,c){R(G.hx0-1,G.eyeY-1,G.B.hw+2,3,c.gear);R(G.hx0,G.eyeY,G.B.hw,1,c.acc);}};
  var FACE={
    stache:function(R,G,c){R(G.cx-4,G.eyeY+2,8,2,c.hair);R(G.cx-5,G.eyeY+3,1,2,c.hair);R(G.cx+4,G.eyeY+3,1,2,c.hair);},   /* a handlebar moustache */
    beard:function(R,G,c){R(G.hx0,G.eyeY+3,G.B.hw,G.headBot-G.eyeY-1,c.hair);R(G.hx0+1,G.headBot,G.B.hw-2,2,c.hair);R(G.cx-1,G.eyeY+3,2,1,sh(c.skin,0.6));},
    stache:function(R,G,c){R(G.cx-3,G.eyeY+3,6,1,c.hair);R(G.cx-4,G.eyeY+4,1,1,c.hair);R(G.cx+3,G.eyeY+4,1,1,c.hair);},
    shades:function(R,G,c){R(G.hx0+1,G.eyeY,G.B.hw-2,2,OUT);R(G.hx0+2,G.eyeY,1,1,"#6a6a8a");R(G.cx+1,G.eyeY,1,1,"#6a6a8a");},
    mask:function(R,G,c){R(G.hx0,G.eyeY+2,G.B.hw,G.headBot-G.eyeY-2,c.gear);R(G.hx0,G.eyeY+2,G.B.hw,1,sh(c.gear,1.3));},
    patch:function(R,G,c){R(G.cx-4,G.eyeY-1,3,3,OUT);R(G.hx0,G.eyeY-2,G.B.hw,1,OUT);},
    scar:function(R,G,c){R(G.cx+2,G.eyeY-2,1,5,"#c06070");},
    paint:function(R,G,c){R(G.hx0+1,G.eyeY+2,2,1,c.acc);R(G.hx1-3,G.eyeY+2,2,1,c.acc);R(G.cx-1,G.headTop+2,2,2,c.acc);},
    glasses:function(R,G,c){R(G.cx-4,G.eyeY-1,3,3,OUT);R(G.cx+1,G.eyeY-1,3,3,OUT);R(G.cx-3,G.eyeY,1,1,"#bfe8ff");R(G.cx+2,G.eyeY,1,1,"#bfe8ff");R(G.cx-1,G.eyeY,2,1,OUT);},
    lips:function(R,G,c){R(G.cx-1,G.eyeY+3,2,1,"#c0306a");}};
  var EXTRA={
    /* the fifth of each (Dec 15 2026): Road Warrior's studded denim vest, Bassline's open jacket, Pulse's fishnet sleeves and kandi */
    skates:function(R,G,c){var fy=G.foot;[G.cx-6,G.cx+1].forEach(function(x){R(x,fy-4,6,4,"#26222F");R(x,fy-4,6,1,"#3a3448");R(x-1,fy,8,1,"#120e1e");[0,3,6].forEach(function(d){R(x-1+d,fy+1,2,1,c.acc||"#B98CFF");});});},   /* Pulse's rollerblades: black boots, glowing wheels */
    denim:function(R,G,c){var w=G.B.sw;for(var y=G.torsoTop;y<G.legTop;y++){R(G.cx-Math.floor(w/2),y,3,1,c.gear);R(G.cx+Math.ceil(w/2)-3,y,3,1,c.gear);}R(G.cx-Math.floor(w/2)+1,G.torsoTop+3,2,2,sh(c.gear,1.3));},
    jacket:function(R,G,c){var w=G.B.sw;for(var y=G.torsoTop;y<G.legTop;y++){R(G.cx-Math.floor(w/2),y,4,1,c.gear);R(G.cx+Math.ceil(w/2)-4,y,4,1,c.gear);}R(G.cx-Math.floor(w/2)+3,G.torsoTop,1,6,sh(c.gear,1.4));R(G.cx+Math.ceil(w/2)-4,G.torsoTop,1,6,sh(c.gear,1.4));},
    fishnet:function(R,G,c){var w=G.B.sw;for(var y=G.torsoTop+1;y<G.torsoTop+G.B.al;y+=2){R(G.cx-Math.floor(w/2)-G.B.aw+(y%4?0:1),y,1,1,"#26222F");R(G.cx+Math.ceil(w/2)+(y%4?1:0),y,1,1,"#26222F");}},
    kandi:function(R,G,c){R(G.cx-Math.floor(G.B.sw/2)-2,G.handY-2,3,1,"#3DF2FF");R(G.cx+Math.floor(G.B.sw/2),G.handY-2,3,1,"#FF3DA8");},
    harness:function(R,G,c){var w=rowW(G,G.torsoTop),x0=G.cx-Math.floor(w/2);for(var i=0;i<G.B.th;i++){R(x0+1+Math.round(i*(w-3)/G.B.th),G.torsoTop+i,2,1,"#2a2236");R(x0+w-3-Math.round(i*(w-3)/G.B.th),G.torsoTop+i,2,1,"#2a2236");}R(G.cx-1,G.torsoTop+Math.floor(G.B.th/2)-1,3,3,"#C9CED8");},   /* drum harness: crossed straps with a buckle */
    frogging:function(R,G,c){for(var y=G.torsoTop+2;y<G.legTop-2;y+=2){var w=rowW(G,y);R(G.cx-Math.floor(w/2)+2,y,w-4,1,"#F5C518");}R(G.cx,G.torsoTop,1,G.legTop-G.torsoTop,"#F5C518");},   /* marching jacket braid */
    fur:function(R,G,c){var w=rowW(G,G.torsoTop),x0=G.cx-Math.floor(w/2);R(x0-2,G.torsoTop-1,w+4,4,"#8a6a4a");for(var x=x0-2;x<x0+w+2;x+=2)R(x,G.torsoTop+3,1,1,"#6a4a2a");R(x0-2,G.torsoTop-1,w+4,1,"#b08a60");},   /* a fur collar over the shoulders */
    pads:function(R,G,c){var w=rowW(G,G.torsoTop),x0=G.cx-Math.floor(w/2);R(x0-G.B.aw-1,G.torsoTop-1,G.B.aw+3,4,c.gear);R(x0+w-2,G.torsoTop-1,G.B.aw+3,4,c.gear);R(x0-G.B.aw-1,G.torsoTop-1,G.B.aw+3,1,sh(c.gear,1.35));R(x0+w-2,G.torsoTop-1,G.B.aw+3,1,sh(c.gear,1.35));},
    spikes:function(R,G,c){var w=rowW(G,G.torsoTop),x0=G.cx-Math.floor(w/2);[x0-G.B.aw,x0+w+G.B.aw-1].forEach(function(x){R(x,G.torsoTop-3,1,3,"#C9CED8");R(x+(x<G.cx?1:-1),G.torsoTop-2,1,2,"#C9CED8");});},
    belt:function(R,G,c){var w=rowW(G,G.legTop-2);R(G.cx-Math.floor(w/2),G.legTop-2,w,2,c.gear);R(G.cx-1,G.legTop-2,3,2,"#F5C518");},
    chain:function(R,G,c){for(var i=0;i<6;i++)R(G.cx-3+i,G.torsoTop+2+Math.abs(i-2.5)|0,1,1,"#C9CED8");},
    scarf:function(R,G,c){R(G.cx-4,G.torsoTop-1,9,2,c.acc);R(G.cx+2,G.torsoTop+1,2,5,c.acc);},
    cape:function(R,G,c){var w=rowW(G,G.torsoTop)+4,sw=G.sway||0,H=G.foot-G.torsoTop-3;[[G.cx-Math.floor(w/2),(c.cape||c.acc)],[G.cx+Math.ceil(w/2)-1,sh((c.cape||c.acc),0.7)]].forEach(function(e){R(e[0],G.torsoTop,1,H-4,e[1]);R(e[0]+sw,G.torsoTop+H-4,1,4,e[1]);});},
    sash:function(R,G,c){for(var y=G.torsoTop;y<G.legTop;y++){var u=(y-G.torsoTop)/(G.legTop-G.torsoTop),w=rowW(G,y);R(Math.round(G.cx-w/2+u*(w-3)),y,3,1,c.team);}},
    stripe:function(R,G,c){R(G.cx-1,G.torsoTop,3,G.legTop-G.torsoTop,c.team);},
    vest:function(R,G,c){for(var y=G.torsoTop;y<G.legTop;y++){var w=rowW(G,y),x0=G.cx-Math.floor(w/2);R(x0,y,3,1,c.gear);R(x0+w-3,y,3,1,c.gear);}},
    hivis:function(R,G,c){for(var y=G.torsoTop;y<G.legTop;y++){var w=rowW(G,y),x0=G.cx-Math.floor(w/2);R(x0+1,y,w-2,1,"#F5D03C");}R(G.cx-Math.floor(rowW(G,G.torsoTop+6)/2)+1,G.torsoTop+6,rowW(G,G.torsoTop+6)-2,1,"#C9CED8");R(G.cx,G.torsoTop,1,G.legTop-G.torsoTop,"#C9CED8");},
    tie:function(R,G,c){R(G.cx-2,G.torsoTop,4,4,"#EDEDF5");R(G.cx-1,G.torsoTop+1,2,5,c.team);},
    apron:function(R,G,c){var w=rowW(G,G.torsoTop+3)-4;R(G.cx-Math.floor(w/2),G.torsoTop+3,w,G.legTop-G.torsoTop+4,c.gear);R(G.cx-2,G.torsoTop+6,4,2,sh(c.gear,0.75));},
    skull:function(R,G,c){var y=G.torsoTop+3;R(G.cx-2,y,4,3,"#EDEDF5");R(G.cx-1,y+3,2,1,"#EDEDF5");R(G.cx-1,y+1,1,1,OUT);R(G.cx+1,y+1,1,1,OUT);},
    overalls:function(R,G,c){var y0=G.torsoTop+4;for(var y=y0;y<G.legTop;y++){var w=rowW(G,y)-2;R(G.cx-Math.floor(w/2),y,w,1,c.bot);}R(G.cx-Math.floor(rowW(G,G.torsoTop)/2)+2,G.torsoTop,2,4,c.bot);R(G.cx+Math.floor(rowW(G,G.torsoTop)/2)-3,G.torsoTop,2,4,c.bot);},
    collar:function(R,G,c){R(G.cx-4,G.torsoTop-1,3,3,c.gear);R(G.cx+2,G.torsoTop-1,3,3,c.gear);},
    tails:function(R,G,c){var n=Math.round(G.B.ll*0.6),sw=G.sway||0;[G.cx-4,G.cx+2].forEach(function(x){R(x,G.legTop,3,n-2,c.top);R(x+sw,G.legTop+n-2,3,2,c.top);});},
    wings:function(R,G,c){var t=G.torsoTop,w=rowW(G,t),x0=G.cx-Math.floor(w/2),x1=x0+w,f=G.flap||0,W1=c.wing||"#bff4ff",W2=sh(c.wing||"#bff4ff",0.8);   /* fairy wings behind her: two pairs, the top pair bigger */
      for(var i=0;i<8;i++){var r=7-Math.abs(i-3);R(x0-2-r+f,t-6+i,r,1,W1);R(x1+2+f*-1,t-6+i,r,1,W1);}for(var j=0;j<6;j++){var r2=4-Math.abs(j-2);R(x0-1-r2,t+3+j,r2,1,W2);R(x1+1,t+3+j,r2,1,W2);}
      R(x0-6+f,t-3,2,1,"#ffffff");R(x1+5-f,t-3,2,1,"#ffffff");},
    flames:function(R,G,c){var y0=G.legTop-5;for(var x=-6;x<7;x++){var w=rowW(G,y0+4),h=2+((x*7+20)%4);if(Math.abs(x)>w/2-1)continue;R(G.cx+x,G.legTop-h,1,h,(x+20)%3?"#FF8A1F":"#F5D03C");}},   /* flames up from the hem */
    lanyard:function(R,G,c){R(G.cx-3,G.torsoTop,1,4,c.acc);R(G.cx+3,G.torsoTop,1,4,c.acc);R(G.cx-2,G.torsoTop+4,5,1,c.acc);R(G.cx-1,G.torsoTop+5,3,3,"#EDEDF5");R(G.cx,G.torsoTop+6,1,1,OUT);},   /* a pass on a lanyard */
    pouch:function(R,G,c){var w=rowW(G,G.legTop-2);R(G.cx-Math.floor(w/2),G.legTop-2,w,2,"#5A3A22");R(G.cx+2,G.legTop-1,3,3,"#7a4e2a");R(G.cx-1,G.legTop-2,2,2,"#C9A040");},   /* a leather belt with a pouch */
    cable:function(R,G,c){var w=rowW(G,G.torsoTop),x0=G.cx-Math.floor(w/2);for(var i=0;i<w+2;i++){var y=G.torsoTop+Math.round(i*(G.legTop-G.torsoTop-2)/(w+2));R(x0-1+i,y,1,1,"#26222F");}R(x0+w-2,G.legTop-3,3,3,"#26222F");R(x0+w-1,G.legTop-2,1,1,"#F5C518");},   /* a coil of cable slung across him */
    star:function(R,G,c){var y=G.torsoTop+3;R(G.cx-1,y,2,4,"#F5D03C");R(G.cx-2,y+1,4,2,"#F5D03C");},
    glow:function(R,G,c){R(G.cx-1,G.torsoTop+4,2,2,c.team);R(G.cx-2,G.torsoTop+5,4,1,c.team);}};
  /* outline every shape */
  function outline(cv){var g=cv.getContext("2d"),W=cv.width,H=cv.height,d=g.getImageData(0,0,W,H),s=d.data,o=g.createImageData(W,H),q=o.data,O=hex(OUT);
    function a(x,y){return x>=0&&y>=0&&x<W&&y<H&&s[(y*W+x)*4+3]>40;}
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=(y*W+x)*4;if(a(x,y)){q[i]=s[i];q[i+1]=s[i+1];q[i+2]=s[i+2];q[i+3]=255;}else if(a(x-1,y)||a(x+1,y)||a(x,y-1)||a(x,y+1)){q[i]=O[0];q[i+1]=O[1];q[i+2]=O[2];q[i+3]=255;}}
    g.putImageData(o,0,0);return cv;}
  /* d = {body, c:{skin,hair,top,bot,shoe,gear,acc,coat?,glove?}, hair, head, face:[..], extra:[..], o:{bot,sleeve,boots,coat}} */
  function sprite(d,team){var cv=document.createElement("canvas");cv.width=44;cv.height=52;var g=cv.getContext("2d"),R=P(g),G=geo(d.body),c={};for(var k in d.c)c[k]=d.c[k];c.team=team||"#E8505B";if(!c.acc)c.acc=c.team;if(!c.gear)c.gear="#3a3458";
    var o=d.o||{};(d.under||[]).forEach(function(k){EXTRA[k]&&EXTRA[k](R,G,c);});
    base(g,G,c,o);(d.extra||[]).forEach(function(k){EXTRA[k]&&EXTRA[k](R,G,c);});
    (HAIR[d.hair]||HAIR.bald)(R,G,c);(d.face||[]).forEach(function(k){FACE[k]&&FACE[k](R,G,c);});if(d.head&&HEAD[d.head])HEAD[d.head](R,G,c);
    outline(cv);cv.hand=[G.ax1+Math.floor(G.B.aw/2),G.handY];return cv;}
  /* ---------- the cast: one hero per Push class (Brian's picks, Dec 3 2026) ---------- */
  var S1="#f2cfa8",S2="#e8b48a",S3="#c88a5a",S4="#8a5a3a";
  function D(name,body,hair,head,face,extra,c,o,under){return{name:name,body:body,hair:hair,head:head,face:face||[],extra:extra||[],c:c,o:o||{},under:under||[]};}
  var CAST={
    bass: D("Ironside","broad","bald",null,["beard","shades"],["pads","spikes","belt","sash"],{skin:S3,hair:"#3a2a1e",top:"#26222F",bot:"#4a4458",shoe:"#1a1a24",gear:"#3a3448"},{sleeve:"none",boots:"big"}),
    bard: D("Willow","small","long","tiara",[],["sash"],{skin:S1,hair:"#E0B850",top:"#2F8F6A",bot:"#2F8F6A",shoe:"#5A3A22",acc:"#F5C518",wing:"#cff6ff"},{bot:"robe",sleeve:"long"},["wings"]),   /* the Fairy (wings only: the gold cape filled her whole back like a yellow box) (Brian's pick: Willow classic with clear wings) */
    shred:D("Static","small","wild","phones",["glasses"],["stripe"],{skin:S2,hair:"#5A3A22",top:"#4a4458",bot:"#2D4E9B",shoe:"#EDEDF5",gear:"#26222F"},{sleeve:"long"}),
    drum: D("Rimshot","std","spikes","bandana",[],["skull"],{skin:S1,hair:"#5FC2B2",top:"#A98BF2",bot:"#7A4E24",shoe:"#4A2E18",gear:"#C8508E"},{sleeve:"short",boots:"big"}),   /* Brian's own character: spiky teal hair, pink headband, lilac skull tee, brown jeans, boots */
    blade:D("Kage","slim","ponytail",null,["mask"],["sash"],{skin:S2,hair:"#1E1A24",top:"#26222F",bot:"#26222F",shoe:"#1a1a24",gear:"#26222F",glove:"#EDEDF5"},{sleeve:"none"}),
    dj:   D("Neon","slim","pigtails","visor",[],["glow"],{skin:S1,hair:"#3FC8B8",top:"#D354A0",bot:"#9B7FE0",shoe:"#EDEDF5",gear:"#26222F",acc:"#3DF2FF"},{sleeve:"none",boots:"big"}),
    key:  D("Moog","heavy","long",null,["beard","glasses"],["sash"],{skin:S2,hair:"#9A6034",top:"#2a2a5a",bot:"#2a2a5a",shoe:"#26222F"},{bot:"robe",sleeve:"long"}),
    sing: D("Diva","std","long","tiara",["lips"],["sash"],{skin:S2,hair:"#F28AC0",top:"#F5D03C",bot:"#26222F",shoe:"#D354A0",coat:"#F5D03C"},{sleeve:"long",coat:1,boots:"big"}),
    road: D("Moose","heavy","long","beanie",["beard"],["skull"],{skin:S2,hair:"#6a4428",top:"#26222F",bot:"#2D4E9B",shoe:"#5A3A22",gear:"#b83a3a"},{sleeve:"short",boots:"big"}),
    pit:  D("Maw","heavy","mohawk",null,["mask"],["pads","spikes","belt"],{skin:S2,hair:"#E8505B",top:"#3a2a1a",bot:"#5A3A22",shoe:"#1a1a24",gear:"#26222F"},{sleeve:"none",boots:"big"}),
    tech: D("Grease","std","buzz","shako",[],["frogging","harness"],{skin:S2,hair:"#2a1a14",top:"#8a1a2a",bot:"#1a1426",shoe:"#1a1426",gear:"#EDEDF5"},{sleeve:"long",boots:"big"}),   /* the Drumline Captain: marching jacket with gold braid, a shako with a plume (team colour), the drum harness */
    cond: D("Maestro","slim","long",null,["stache"],["tie","tails"],{skin:S1,hair:"#D8D8E0",top:"#1e1a2a",bot:"#1e1a2a",shoe:"#0e0a14"},{sleeve:"long"}),
    /* the launch four (Brian's picks, Dec 5 2026) */
    bnc:  D("Big Lou","heavy","buzz","cap",["beard"],["hivis"],{skin:S2,hair:"#3a2a1e",top:"#26222F",bot:"#2a2a34",shoe:"#1a1a24",gear:"#1a1a24"},{sleeve:"short",boots:"big"}),
    lute: D("Lyric","slim","ponytail","feather",["stache"],["sash","pouch"],{skin:S2,hair:"#3a2a1e",top:"#9B2A3A",bot:"#26222F",shoe:"#4A2E18",gear:"#26222F",acc:"#F5C518",cape:"#5e1020"},{sleeve:"long",boots:"big"},["cape"]),   /* a deep crimson cape (Brian, Dec 5) */
    pyro: D("Blaze","slim","ponytail","phones",[],["flames"],{skin:S1,hair:"#FF8A1F",top:"#1a1a24",bot:"#1a1a24",shoe:"#26222F",gear:"#26222F",acc:"#F5D03C"},{sleeve:"long",boots:"big",coat:1}),
    /* the fifth of each (Brian's picks, Dec 15 2026) */
    rwar: D("Road Warrior","broad","mohawk",null,["scar"],["spikes","chain","denim"],{skin:S2,hair:"#3DF2FF",top:"#26222F",bot:"#4a4458",shoe:"#1a1a24",gear:"#2D4E9B",acc:"#E8505B"},{sleeve:"none",boots:"big"}),   /* Original+ look, the chrome stop sign */
    pulse:D("Pulse","slim","swoop","visor",["paint"],["fishnet","kandi","skates"],{skin:S4,hair:"#1E1A24",top:"#7a3ad8",bot:"#26222F",shoe:"#26222F",acc:"#B98CFF"},{sleeve:"long"}),   /* Ultraviolet: rollerblades drawn by the game */
    skald:D("Thunderhorn","broad","braids","horns",["beard"],["fur","belt"],{skin:S1,hair:"#C8782A",top:"#4a3020",bot:"#2a2622",shoe:"#3a2a1e",gear:"#6a6f84",acc:"#C8CCD8",glove:"#3a2a1e"},{sleeve:"none",boots:"big"}),   /* Viking metal (Brian, Dec 18): ginger braids and beard, horned helm, fur and leather, the axe-guitar */
    bline:D("Bassline","slim","buzz","phones",[],["jacket"],{skin:"#5e3a24",hair:"#1a1410",top:"#EDEDF5",bot:"#26222F",shoe:"#EDEDF5",gear:"#26222F",acc:"#3DF2FF"},{sleeve:"long"}),   /* Original+, the Synth Fork */
    light:D("Strobe","small","wild","goggles",[],["hivis"],{skin:S3,hair:"#9B7FE0",top:"#26222F",bot:"#2a2a34",shoe:"#EDEDF5",gear:"#3DF2FF",glove:"#26222F"},{sleeve:"long",boots:"big"})};

  /* ---------- skins (unlocked on each hero's rewards track): "shred~2" is Static in Midnight. Recolours of the clothes, never the body ---------- */
  var SKINS=["Original","Encore","Midnight","Gold record","Platinum"],ENC={bass:"#7a2a8a",bard:"#8a2f4a",shred:"#2F8F6A",drum:"#E8505B",blade:"#4a2a6a",dj:"#3DB2FF",key:"#6a2a2a",sing:"#3FC8B8",road:"#2f6a3a",pit:"#2a3a6a",tech:"#8a6a2a",cond:"#5a1a2a",bnc:"#6a1a1a",lute:"#2a4a8a",pyro:"#6a2a8a",light:"#2a6a5a"},SKC={};
  function skinned(key){if(CAST[key])return CAST[key];if(SKC[key])return SKC[key];var q=String(key).split("~"),b=CAST[q[0]],n=q[1]|0;if(!b)return null;
    if(q[2]&&HEAD[q[2]]){var hb=skinned(q[0]+(n?"~"+n:"")),hd={};for(var hk in hb)hd[hk]=hb[hk];hd.head=q[2];SKC[key]=hd;return hd;}   /* "shred~0~cap": wearing a hat from his rewards */
    if(!n)return b;
    var c={};for(var k in b.c)c[k]=b.c[k];
    if(n===1){c.top=ENC[q[0]]||c.top;if(c.coat)c.coat=c.top;c.acc="#F5C518";}
    else if(n===2){c.top="#14122a";c.bot="#1e1a3a";if(c.coat)c.coat="#14122a";c.acc="#3DF2FF";c.gear="#3DF2FF";c.shoe="#0e0a14";}
    else if(n===3){c.top="#E8B83A";c.bot="#8a6418";if(c.coat)c.coat="#E8B83A";c.acc="#fff6d0";c.gear="#F5D36A";c.shoe="#5a3a10";}
    else{c.top="#dfe6f5";c.bot="#9aa3c0";if(c.coat)c.coat="#dfe6f5";c.acc="#b8f0ff";c.gear="#dfe6f5";c.hair="#f0f0ff";c.shoe="#9aa3c0";}
    var d={};for(var j in b)d[j]=b[j];d.c=c;SKC[key]=d;return d;}
  /* ---------- in-game views: the body without arms (the game draws the arms so they aim) ---------- */
  var OY=36,VC={},FRONTONLY={skull:1,tie:1,chain:1,glow:1,apron:1,scarf:1,flames:1};   /* flames: the Pyro tech's are on his chest only */
  function colsOf(d,team){var c={};for(var k in d.c)c[k]=d.c[k];c.team=team||"#E8505B";if(!c.acc)c.acc=c.team;if(!c.gear)c.gear="#3a3458";return c;}
  function backView(g,G,d,c,o){var R=P(g);base(g,G,c,o);
    (d.extra||[]).forEach(function(k){if(!FRONTONLY[k]&&EXTRA[k])EXTRA[k](R,G,c);});
    var skinBack=d.hair==="bald"||d.hair==="mohawk";R(G.hx0,G.headTop,G.B.hw,G.B.hh,skinBack?c.skin:c.hair);if(skinBack)R(G.hx0,G.eyeY,G.B.hw,3,c.skin);
    (HAIR[d.hair]||HAIR.bald)(R,G,c);if(d.head&&HEAD[d.head]&&d.head!=="visor"&&d.head!=="goggles")HEAD[d.head](R,G,c);
    if((d.under||[]).indexOf("cape")>=0){var w=rowW(G,G.torsoTop)+2;for(var y=G.torsoTop;y<G.foot-3;y++){var ww=w+Math.round((y-G.torsoTop)*0.25),so=Math.round((G.sway||0)*Math.max(0,(y-G.torsoTop)/(G.foot-3-G.torsoTop)-0.5)*3);R(G.cx-Math.floor(ww/2)+so,y,ww,1,y%4?(c.cape||c.acc):sh((c.cape||c.acc),0.85));}}}
  function sideView(g,G,d,c,o){var R=P(g),B=G.B,cx=G.cx,tw=Math.max(5,Math.round(B.sw*0.5)),robe=o.bot==="robe";
    if((d.under||[]).indexOf("cape")>=0){var ch=G.foot-3-G.torsoTop,tr=G.trail||0;for(var cy=0;cy<ch;cy++){var u=cy/ch,ox=Math.round(u*u*(1+tr*2)+(G.bnc&&u>0.6?1:0));R(cx-Math.floor(tw/2)-2-ox,G.torsoTop+cy,3,1,cy%4?(c.cape||c.acc):sh((c.cape||c.acc),0.85));}}   /* the cape streams back, more when running */
    if(d.extra.indexOf("tails")>=0){var tn=Math.round(B.ll*0.6),tt=G.trail||0;R(cx-Math.floor(tw/2)-1,G.legTop,2,tn-2,c.top);R(cx-Math.floor(tw/2)-1-tt,G.legTop+tn-2,2,2,c.top);}
    /* legs: the far one darker; walking swings them */
    /* legs: hip, knee, foot. The game's walk cycle gives each leg a swing angle and how high its foot lifts; a lifting foot
       bends the knee (the shin trails back), the planted one stays straight with its foot flat. The far leg is darker */
    var hemX=0;
    function leg(i){var a=(i?o.legR:o.legL)||0,lf=Math.max(0,(i?o.liftR:o.liftL)||0),th=Math.ceil(B.ll/2),sn=B.ll-th,bend=lf*0.32,
        hx=cx-0.5,hy=G.legTop,kx=hx-Math.sin(a)*th*1.6,ky=hy+Math.cos(a)*th-lf*0.35,fx=kx-Math.sin(a+bend)*sn*1.6,fy=Math.min(G.foot-1,ky+Math.cos(a+bend)*sn),col=i?c.bot:sh(c.bot,0.72),
        skn=o.bot==="shorts";hemX+=(fx-hx)/2;
      function seg(x0,y0,x1,y1,cl){var n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(var k=0;k<=n;k++){var u=k/n;R(Math.round(x0+(x1-x0)*u-B.lw/2),Math.round(y0+(y1-y0)*u),B.lw,1,cl);}}
      if(!robe){seg(hx,hy,kx,ky,col);seg(kx,ky,fx,fy,skn?(i?c.skin:sh(c.skin,0.85)):col);}
      var bh=o.boots==="big"?4:2,bx=Math.round(fx-B.lw/2),by=Math.round(fy)-bh+1;R(bx,by,B.lw+2,bh,i?c.shoe:sh(c.shoe,0.8));if(lf>1.5)R(bx+B.lw+1,by+bh-1,1,1,null);}
    leg(0);leg(1);
    /* torso, with the belly in front */
    for(var y=G.torsoTop;y<G.legTop;y++){var u=(y-G.torsoTop)/Math.max(1,B.th-1),bel=B.belly&&u>0.3&&u<0.95?3:0,x0=cx-Math.floor(tw/2);R(x0,y,tw+bel,1,c.top);R(x0,y,1,1,sh(c.top,0.75));}
    if(robe||o.coat){var top=G.legTop-1,bot=robe?G.foot-2:G.legTop+Math.round(B.ll*0.75),col=robe?c.top:c.coat||c.top;for(var y2=top;y2<bot;y2++){var ww=tw+1+Math.round((y2-top)*0.3),sx=Math.round(hemX*0.5*(y2-top)/Math.max(1,bot-top));R(cx-Math.floor(tw/2)-1+sx,y2,ww,1,col);R(cx-Math.floor(tw/2)-1+sx,y2,1,1,sh(col,0.7));}}
    var X0=cx-Math.floor(tw/2);
    d.extra.forEach(function(k){if(k==="stripe"||k==="sash")R(X0+tw-3,G.torsoTop,2,B.th,c.team);else if(k==="belt")R(X0,G.legTop-2,tw+(B.belly?2:0),2,c.gear);else if(k==="pads"){R(cx-3,G.torsoTop-1,6,4,c.gear);R(cx-3,G.torsoTop-1,6,1,sh(c.gear,1.35));}
      else if(k==="spikes"){R(cx-1,G.torsoTop-4,1,3,"#C9CED8");R(cx+1,G.torsoTop-3,1,2,"#C9CED8");}else if(k==="apron")R(X0+tw-2+(B.belly?3:0),G.torsoTop+3,2,B.th+3,c.gear);else if(k==="tie")R(X0+tw-1,G.torsoTop,1,5,c.team);else if(k==="glow")R(X0+tw-1,G.torsoTop+4,1,2,c.team);else if(k==="skull")R(X0+tw-1+(B.belly?3:0),G.torsoTop+3,1,3,"#EDEDF5");
      else if(k==="hivis"){for(var hy=G.torsoTop;hy<G.legTop;hy++){var hu=(hy-G.torsoTop)/Math.max(1,B.th-1),hb=B.belly&&hu>0.3&&hu<0.95?3:0;R(X0+1,hy,tw-1+hb,1,"#F5D03C");}R(X0+1,G.torsoTop+6,tw-1+(B.belly?3:0),1,"#C9CED8");}   /* side on: the hi-vis vest wraps round */
      else if(k==="flames"){for(var fx2=0;fx2<tw;fx2++){var fh=2+((fx2*7+20)%4);if(fx2<tw-5)continue;R(X0+fx2+(B.belly?3:0)*(fx2>tw-3?1:0),G.legTop-fh,1,fh,(fx2+20)%3?"#FF8A1F":"#F5D03C");}}   /* the flames up the front of the hem */
      else if(k==="pouch"){R(X0,G.legTop-2,tw+(B.belly?2:0),2,"#5A3A22");R(X0+tw-3,G.legTop-1,3,3,"#7a4e2a");}});
    /* head: narrower, facing right, with a nose */
    R(cx-1,G.headBot,3,2,sh(c.skin,0.85));var hs=B.hw-1,hx0=cx-Math.floor(hs/2),G2={};for(var k in G)G2[k]=G[k];G2.hx0=hx0;G2.hx1=hx0+hs;G2.B={};for(var k2 in B)G2.B[k2]=B[k2];G2.B.hw=hs;
    R(hx0,G.headTop,hs,B.hh,c.skin);g.clearRect(hx0,G.headTop,1,1);g.clearRect(hx0+hs-1,G.headTop,1,1);g.clearRect(hx0,G.headBot-1,1,1);R(hx0+hs,G.eyeY+1,1,2,c.skin);
    if(d.hair==="mohawk"){var mt=G.trail||0,mh=sh(c.hair,1.3);   /* side on: the crest runs front to back along the top of the head, tallest in the middle, leaning back when running */
      for(var mx=1;mx<hs-1;mx++){var u=(mx-1)/Math.max(1,hs-3),up=Math.round(4*Math.sin(Math.PI*(0.2+0.7*u)))+(mx%2?1:-1),ox=hx0+mx-Math.round(mt*(1-u));R(ox,G.headTop-up,1,up+1,c.hair);R(ox,G.headTop-up,1,1,mx%2?mh:c.hair);}}   /* spiky: alternate spikes, the shaved scalp shows below */
    else (HAIR[d.hair]||HAIR.bald)(R,G2,c);
    var fx=hx0+Math.floor(hs/2);if(d.hair!=="bald"&&d.hair!=="buzz")R(fx,G.eyeY-1,hx0+hs-fx,G.headBot-G.eyeY+1,c.skin);if(["long","braids","dreads","pigtails","afro"].indexOf(d.hair)>=0){R(hx0-1,G.headTop+2,3,B.hh-2,c.hair);R(hx0-1-(G.trail||0),G.headTop+B.hh+(G.bnc||0),3,4-(G.bnc||0),c.hair);}
    var ex=hx0+hs-3;R(ex,G.eyeY,1,2,OUT);R(hx0+hs-2,G.eyeY+3,2,1,sh(c.skin,0.7));
    (d.face||[]).forEach(function(f){if(f==="beard"){R(fx-1,G.eyeY+3,hx0+hs-fx+1,G.headBot-G.eyeY-1,c.hair);R(fx,G.headBot,hx0+hs-fx,2,c.hair);}else if(f==="mask")R(fx-1,G.eyeY+2,hx0+hs-fx+2,G.headBot-G.eyeY-2,c.gear);
      else if(f==="shades"){R(ex-1,G.eyeY,3,2,OUT);R(hx0,G.eyeY,hs-3,1,OUT);}else if(f==="glasses"){R(ex-1,G.eyeY-1,3,3,OUT);R(ex,G.eyeY,1,1,"#bfe8ff");R(hx0,G.eyeY,ex-hx0-1,1,OUT);}else if(f==="stache")R(hx0+hs-3,G.eyeY+3,3,1,c.hair);else if(f==="lips")R(hx0+hs-2,G.eyeY+3,2,1,"#c0306a");});
    if(d.head==="phones"){R(hx0,G.headTop-2,hs-1,1,c.gear);R(hx0+1,G.headTop-1,1,4,c.gear);R(hx0,G.headTop+3,3,4,c.gear);R(hx0+1,G.headTop+4,1,2,c.acc||sh(c.gear,1.6));}   /* side on: the band over the top, one cup over the ear (back half of the head), not over the eye */
    else if(d.head&&HEAD[d.head])HEAD[d.head](R,G2,c);}
  /* dir: 0 front, 1 facing right, 2 back. legL/legR swing the legs. Returns the canvas and where its arms join (relative to the body centre the game uses) */
  function view(cls,dir,legL,legR,team,lenL,lenR,kn){var d=skinned(cls);if(!d)return null;if(kn&&!(dir===0&&kn[0]&&kn[1]))kn=null;var qa=function(v){return Math.round((v||0)*12)/12;},knK=kn?[kn[0][0],kn[0][1],kn[1][0],kn[1][1]].map(function(v){return Math.round(v*2)/2;}):null,lL=Math.round(Math.max(0,7-(lenL===undefined?7:lenL))),lR=Math.round(Math.max(0,7-(lenR===undefined?7:lenR))),key=cls+"|"+dir+"|"+qa(legL)+"|"+qa(legR)+"|"+lL+"|"+lR+"|"+team+(knK?"|k"+knK.join(",")+"|"+Math.round(lenL||7)+","+Math.round(lenR||7):"");if(VC[key])return VC[key];
    var cv=document.createElement("canvas");cv.width=44;cv.height=52;var g=cv.getContext("2d"),G=geo(d.body),c=colsOf(d,team),o={};for(var k in d.o)o[k]=d.o[k];o.noArms=1;o.legL=qa(legL);o.legR=qa(legR);o.liftL=lL;o.liftR=lR;if(knK){o.kn=[[knK[0],knK[1]],[knK[2],knK[3]]];o.knLenL=Math.round(lenL||7);o.knLenR=Math.round(lenR||7);o.liftL=o.liftR=0;}
    /* secondary motion from the walk cycle: sway = which foot is up, bounce = mid-stride (the body's up, so loose hair lags down), trail = moving side-on at a stride */
    G.sway=lL>lR?-1:lR>lL?1:0;G.bnc=Math.max(lL,lR)>=2?1:0;G.trail=dir===1?(Math.abs(qa(legL)-qa(legR))>0.25||Math.max(lL,lR)>=2?1:0):0;
    if(dir===2)G.sway=-G.sway;
    function frontV(gg,GG){var R=P(gg);(d.under||[]).forEach(function(k){EXTRA[k]&&EXTRA[k](R,GG,c);});base(gg,GG,c,o);d.extra.forEach(function(k){EXTRA[k]&&EXTRA[k](R,GG,c);});(HAIR[d.hair]||HAIR.bald)(R,GG,c);d.face.forEach(function(k){FACE[k]&&FACE[k](R,GG,c);});if(d.head&&HEAD[d.head])HEAD[d.head](R,GG,c);}
    var wing=(d.under||[]).concat(d.extra||[]).indexOf("wings")>=0,Rw=P(g);   /* fairy wings: behind her side on, over her back from behind */
    if(dir===1){if(wing){var tw0=G.torsoTop,W1=c.wing||"#bff4ff",W2=sh(c.wing||"#bff4ff",0.8);for(var wi=0;wi<8;wi++){var wr=7-Math.abs(wi-3);Rw(G.cx-3-wr,tw0-6+wi,wr+2,1,W1);}for(var wj=0;wj<6;wj++){var wr2=4-Math.abs(wj-2);Rw(G.cx-2-wr2,tw0+3+wj,wr2+1,1,W2);}Rw(G.cx-8,tw0-3,2,1,"#ffffff");}sideView(g,G,d,c,o);}
    else if(dir===2){backView(g,G,d,c,o);if(wing)EXTRA.wings(Rw,G,c);}
    else if(dir===3||dir===4){   /* three-quarter views (turned to the right; the left ones are mirrored): the body from the front (or back), turned:
         the far side narrows a pixel and falls into shadow; the head from the side view (the face and nose looking the way they turn), or from behind shifted round */
      var mk=function(){var x=document.createElement("canvas");x.width=44;x.height=52;return x;},cA=mk(),cB=mk(),GA=geo(d.body),GB=geo(d.body);GA.sway=GB.sway=G.sway;GA.bnc=GB.bnc=G.bnc;GA.trail=GB.trail=0;
      if(dir===3){frontV(cA.getContext("2d"),GA);sideView(cB.getContext("2d"),GB,d,c,o);}else{backView(cA.getContext("2d"),GA,d,c,o);backView(cB.getContext("2d"),GB,d,c,o);}
      var a=cA.getContext("2d").getImageData(0,0,44,52),b=cB.getContext("2d").getImageData(0,0,44,52),out=g.createImageData(44,52),neck=G.headBot+1,cx=G.cx,tw=rowW(G,G.torsoTop),dk=cx+Math.floor(tw/2)-2;
      for(var y=0;y<52;y++)for(var x=0;x<44;x++){var si,src;if(y<neck){src=b;var sx=x-(dir===3?1:1);if(sx<0)continue;si=(y*44+sx)*4;}else{src=a;var sx2=x>cx+1?x+1:x;if(sx2>43)continue;si=(y*44+sx2)*4;}
        var di=(y*44+x)*4,al=src.data[si+3];if(!al)continue;var f=(y>=neck&&x>=dk)?0.78:1;out.data[di]=src.data[si]*f;out.data[di+1]=src.data[si+1]*f;out.data[di+2]=src.data[si+2]*f;out.data[di+3]=al;}
      g.putImageData(out,0,0);if(dir===4&&wing)EXTRA.wings(Rw,G,c);
      if(dir===4){var R4=P(g),eT=G.headTop+Math.round(G.B.hh*0.4),eB=G.headTop+Math.round(G.B.hh*0.85);for(var ey=eT;ey<eB;ey++){var ex=-1;for(var xx=43;xx>=0;xx--)if(out.data[(ey*44+xx)*4+3]){ex=xx;break;}if(ex>2)R4(ex-1,ey,1,1,ey<eT+2?sh(c.skin,0.85):c.skin);}}}   /* turned away (head turning, not a split face): the back of the head shifted a pixel the way they look, and the cheek and ear just inside its near edge */
    else frontV(g,G);
    outline(cv);var B=G.B,swd=rowW(G,G.torsoTop);
    var v={c:cv,ox:G.cx,oy:OY,hsh:Math.floor(swd/2)+B.aw/2,hsy:G.torsoTop+1-OY,hal:Math.min(11,B.al-1),aw:B.aw,sleeve:o.sleeve==="none"?0:o.sleeve==="short"?0.4:0.85,top:c.top,skin:c.skin,glove:c.glove||c.skin};
    var n=0;for(var k3 in VC)n++;if(n>3000)VC={};return VC[key]=v;}
  /* the top of a hero (hair and hats included), relative to the body centre, for health bars and names */
  var TOPS={};function top(cls){if(TOPS[cls]!==undefined)return TOPS[cls];var v=view(cls,0,0,0,"#E8505B");if(!v)return -20;var d=v.c.getContext("2d").getImageData(0,0,44,52).data;
    for(var y=0;y<52;y++)for(var x=0;x<44;x++)if(d[(y*44+x)*4+3]>40)return TOPS[cls]=y-OY;return TOPS[cls]=-20;}
  return{BODY:BODY,sprite:sprite,CAST:CAST,view:view,top:top,SKINS:SKINS,skinned:skinned,
parts:{HAIR:HAIR,HEAD:HEAD,FACE:FACE,EXTRA:EXTRA}};
})();
