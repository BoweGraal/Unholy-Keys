/* ============================================================
   MOCAP CORE: the phone camera watches you and turns your body into the game's character pose (MediaPipe pose landmarker,
   loaded from jsdelivr on first use). Used live in the venue (Camera dance: your character copies you in the jam room, and
   everyone sees it). mocap.html (the recording studio) has its own copy of the same maths.
     UKMOCAP.start({video, front}) -> Promise   UKMOCAP.stop()   UKMOCAP.flip()   UKMOCAP.on()
     UKMOCAP.pose()        the latest pose (null when nobody is seen), UKMOCAP.raw() the landmarks (for drawing a skeleton)
     UKMOCAP.state(P)      a pose -> ART.drawChar fields (dir, arms with elbows, legs with knees, head, bob/dx in art pixels)
     UKMOCAP.pack(P) / unpack(a)   a pose as 19 numbers (18 before the lean), for the network
     UKMOCAP.feed(raw,w,h) tests: push landmarks without a camera
   ============================================================ */
var UKMOCAP=(function(){
"use strict";
var FRONT=true,stream=null,landmarker=null,camOn=false,lastTs=-1,vid=null,P=null,RAW=null,lastSeen=0,loopOn=false,lastDet=0,msg="";
var cal={leg:0,arm:0,hipY:null,hipX:null,e0:null,r0:null},sm={};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
function lmk(raw,w,h){      /* to display pixels (mirrored for the selfie camera), smoothed */
  var out=[];for(var i=0;i<raw.length;i++){var r=raw[i],x=(FRONT?1-r.x:r.x)*w,y=r.y*h,z=(r.z||0)*w,v=r.visibility==null?1:r.visibility,o=sm[i];
    if(!o||Math.hypot(o.x-x,o.y-y)>w*0.25)o=sm[i]={x:x,y:y,z:z,v:v};else{var kk=i<=10?0.8:0.55;o.x+=(x-o.x)*kk;o.y+=(y-o.y)*kk;o.z+=(z-o.z)*0.5;o.v+=(v-o.v)*0.5;}out.push(o);}out.FH=h;return out;}
function mid(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};

/* the jitter guard (Brian, Dec 17): the tracker wobbles a little even when you're still, so each number in the pose is eased: tiny
   changes (jitter) move only a fifth of the way each frame, bigger ones (real moves) come through almost at once. Kept per person
   (on cal), so Party's dancers don't share it */
function steady(np){if(!np)return np;var o=cal.stp,F=function(v,p,dz){if(p==null||!isFinite(p))return v;var d=v-p,a=Math.abs(d);return p+d*(a<dz?0.2:Math.min(1,0.45+(a-dz)/(dz*4)));};
  if(!o||np.dir!==o.dir){cal.stp=JSON.parse(JSON.stringify(np));return np;}   /* first frame, or turned round: start fresh from the new facing */
  ["legL","legR"].forEach(function(k){np[k]=F(np[k],o[k],0.08);});["legLenL","legLenR"].forEach(function(k){np[k]=F(np[k],o[k],0.3);});
  ["bob","dx"].forEach(function(k){np[k]=F(np[k],o[k],0.6);});np.head=F(np.head,o.head,0.08);np.lean=F(np.lean||0,o.lean,0.35);
  if(np.arm&&o.arm)np.arm=np.arm.map(function(v,i){return F(v,o.arm[i],i%3===2?0.4:0.09);});
  if(np.knee&&o.knee)np.knee=np.knee.map(function(kn,i){return kn&&o.knee[i]?[F(kn[0],o.knee[i][0],0.3),F(kn[1],o.knee[i][1],0.3)]:kn;});
  if(np.reach&&o.reach)np.reach=np.reach.map(function(h,i){return h&&o.reach[i]?[F(h[0],o.reach[i][0],0.4),F(h[1],o.reach[i][1],0.4)]:h;});
  cal.stp=JSON.parse(JSON.stringify(np));return np;}
function toPose(L){return steady(toPose0(L));}
function toPose0(L){
  var s1=L[11],s2=L[12],h1=L[23],h2=L[24];if(!s1||!h1)return null;
  /* the arm and leg on the left of the screen drive the character's left-of-screen limbs (a mirror) */
  var leftFirst=s1.x<=s2.x,SL=leftFirst?[11,13,15,23,25,27]:[12,14,16,24,26,28],SR=leftFirst?[12,14,16,24,26,28]:[11,13,15,23,25,27];
  var sh=mid(s1,s2),hp=mid(h1,h2),torso=Math.max(1,dist(sh,hp)),sw=dist(s1,s2);
  var armLen=(dist(L[SL[0]],L[SL[1]])+dist(L[SL[1]],L[SL[2]])+dist(L[SR[0]],L[SR[1]])+dist(L[SR[1]],L[SR[2]]))/2;
  cal.arm=cal.arm?Math.max(cal.arm*0.995,armLen):armLen;
  /* legs the camera can't see (feet off the bottom of the picture, Brian Dec 17): its guesses come out short and tangled, so a hidden leg
     stands straight under the hip, and only legs it can see count towards how long your legs are */
  /* the leg guard (Brian, Dec 17: legs mess up when the camera isn't low enough and the feet get cut off): a leg only counts as seen
     when its knee AND ankle are confidently seen, the foot is inside the picture (not on its bottom edge), and the shin isn't folded
     up into a tangle; and after being lost it has to stay good for a few frames before it's trusted again (no flicker). An unseen leg
     stands straight under the hip */
  var vis=function(i){return L[i].v==null?1:L[i].v;},FHh=L.FH||1e9;
  /* no feet guard (Brian, Dec 18): feet at or below the bottom of the picture don't throw a leg out (see mocap.html) */
  var legOK=function(ids){var H=L[ids[3]],K=L[ids[4]],A=L[ids[5]];if(vis(ids[4])<0.3||vis(ids[5])<0.3)return false;
    var th=dist(H,K),sn=dist(K,A);if(th<1||sn<th*0.45||sn>th*1.9)return false;return true;};
  var legSeen=function(ids,k){var ok=legOK(ids);cal.lg=cal.lg||{};var c=cal.lg[k]||0;c=ok?Math.min(8,c+1):0;cal.lg[k]=c;return ok&&c>=2;},seenL=legSeen(SL,"L"),seenR=legSeen(SR,"R");
  var legLen=(dist(L[SL[3]],L[SL[5]])+dist(L[SR[3]],L[SR[5]]))/2;if(seenL&&seenR||!cal.leg)cal.leg=cal.leg?Math.max(cal.leg*0.997,legLen):Math.max(legLen,torso*1.6);
  /* facing: shoulders narrow next to the torso = side on; nose hidden = back */
  /* which of the 8 ways you're facing: the shoulder line turned in depth (z: nearer the camera is smaller), and the nose to tell
     front from back. a = 0 facing the camera, + turning to face screen-right, ±PI your back. Sticky near the edges, so it doesn't flicker */
  var nose=L[0],lsh=L[11],rsh=L[12],sxR=(rsh.x-lsh.x)*(FRONT?-1:1),szv=(rsh.z||0)-(lsh.z||0),fxR=-szv,fx=FRONT?-fxR:fxR;   /* facing = the shoulder line turned 90 degrees (worked out in the camera's own picture, then mirrored for the selfie view) */
  var toward=-sxR;if(nose&&nose.v>0.45){var nzb=(nose.z||0)-((lsh.z||0)+(rsh.z||0))/2;if(Math.abs(toward)<sw*0.2)toward=nzb<0?Math.abs(toward)+1:-Math.abs(toward)-1;else if((toward<0)!==(nzb>0))toward=-toward;}
  else if(nose&&nose.v<0.2)toward=-Math.abs(toward)-1;   /* no face: your back */
  var yaw=Math.atan2(fx,toward),sec=Math.round(yaw/(Math.PI/4)),secNow=cal.sec;if(secNow!=null){var cen=secNow*Math.PI/4,dd=Math.atan2(Math.sin(yaw-cen),Math.cos(yaw-cen));if(Math.abs(dd)<Math.PI/4*0.72)sec=secNow;}
  /* your face hidden behind your own arms (Brian, Dec 18: an overhead swing down in front flipped the Bouncer round, arms behind him): a hand
     right by the face means it's blocked, not that you turned your back, so keep the way you were facing */
  var hidF=!nose||nose.v<0.45,byF=[L[15],L[16]].some(function(w){return w&&(w.v==null||w.v>0.3)&&nose&&Math.hypot(w.x-nose.x,w.y-nose.y)<sw*1.4;})||[L[15],L[16]].some(function(w){return w&&w.y<Math.min(lsh.y,rsh.y);});
  if(hidF&&byF&&secNow!=null)sec=secNow;
  cal.sec=sec;
  var dir=({"0":0,"1":4,"2":1,"3":5,"4":2,"-4":2,"-3":6,"-2":3,"-1":7})[String(((sec+4)%8+8)%8-4)];if(dir===undefined)dir=0;
  var k=9/Math.max(1,cal.arm);   /* arm pixels -> character art pixels (a full arm = 9) */
  function hand(ids,side){var S=L[ids[0]],W=L[ids[2]],sx=dir===0||dir===2?side*6.5:0;
    var x=sx+(W.x-S.x)*k,y=-4.5+(W.y-S.y)*k,dx=x-sx,dy=y+4.5,n=Math.hypot(dx,dy);if(n>11){x=sx+dx*11/n;y=-4.5+dy*11/n;}return[x,y];}
  function leg(ids){var H=L[ids[3]],A=L[ids[5]],dx=A.x-H.x,dy=A.y-H.y;return{a:clamp(Math.atan2(-dx,Math.max(1,dy)),-1.4,1.4),n:clamp(7*Math.hypot(dx,dy)/Math.max(1,cal.leg),3,7)};}
  /* the arm with its elbow: the upper arm's angle, then how far the forearm turns from it (the game's armL / bendL), and how long the arm
     looks (shorter when it points at the camera). The game's angles: 0 hangs straight down, and a limb runs along (-sin a, cos a). */
  function arm(ids){var S=L[ids[0]],E=L[ids[1]],W=L[ids[2]],au=Math.atan2(-(E.x-S.x),E.y-S.y),af=Math.atan2(-(W.x-E.x),W.y-E.y),b=af-au;
    while(b>Math.PI)b-=2*Math.PI;while(b<-Math.PI)b+=2*Math.PI;var n=clamp(9*(dist(S,E)+dist(E,W))/Math.max(1,cal.arm),4,9);
    if(dist(E,W)<cal.arm*0.12)b=0;   /* forearm pointing straight at the camera: no reliable bend */
    return{a:au,b:clamp(b,-2.6,2.6),n:n};}
  var aL=arm(SL),aR=arm(SR);
  /* the knee seen, the foot not: the real thigh, the shin hanging straight down from the knee */
  var thighOK=function(ids,k){var H=L[ids[3]],K=L[ids[4]],ok=vis(ids[4])>=0.2&&dist(H,K)>torso*0.25&&K.y>H.y-torso*0.2;cal.lg=cal.lg||{};var c=cal.lg[k+"t"]||0;c=ok?Math.min(8,c+1):0;cal.lg[k+"t"]=c;return ok&&c>=2;},
      thL=!seenL&&thighOK(SL,"L"),thR=!seenR&&thighOK(SR,"R");
  if(thL||thR){var tMax=Math.max(thL?dist(L[SL[3]],L[SL[4]]):0,thR?dist(L[SR[3]],L[SR[4]]):0);cal.leg=Math.max(cal.leg||0,tMax*1.9);}
  var legT=function(ids){var H=L[ids[3]],K=L[ids[4]],t=dist(H,K),dx=K.x-H.x,dy=K.y+t*0.95-H.y;return{a:clamp(Math.atan2(-dx,Math.max(1,dy)),-1.4,1.4),n:clamp(7*Math.hypot(dx,dy)/Math.max(1,cal.leg),3,7)};};
  var lL=seenL?leg(SL):thL?legT(SL):{a:0,n:7},lR=seenR?leg(SR):thR?legT(SR):{a:0,n:7},kl=7/Math.max(1,cal.leg);
  /* the knees, placed where yours are (hip to knee, in the character's leg pixels): bent knees, knee lifts, kicks */
  var knee=function(ids){var H=L[ids[3]],K=L[ids[4]];return[+((K.x-H.x)*kl).toFixed(2),+((K.y-H.y)*kl).toFixed(2)];},kL=seenL||thL?knee(SL):[0,3.5],kR=seenR||thR?knee(SR):[0,3.5];
  if(cal.hipY===null){cal.hipY=hp.y;cal.hipX=hp.x;}
  /* the standing hip height drifts slowly (stepping closer or back), so jumps and squats read against it */
  cal.hipY+=(hp.y-cal.hipY)*(hp.y>cal.hipY?0.02:0.004);cal.hipX+=(hp.x-cal.hipX)*0.01;
  /* the head nodding / banging: how far the nose sits below the ears, against your own upright head (learned as you go) */
  var e7=L[7],e8=L[8],head=0;if(nose&&e7&&e8&&Math.min(e7.v,e8.v,nose.v)>0.3){var em=mid(e7,e8),hs=Math.max(4,dist(e7,e8),torso*0.25),e=(nose.y-em.y)/hs;
    if(cal.e0==null)cal.e0=e;cal.e0+=(e-cal.e0)*(e<cal.e0?0.05:0.004);head=clamp((e-cal.e0)/0.55,-0.6,1);}
  else if(nose&&nose.v>0.3){var r=(sh.y-nose.y)/torso;if(cal.r0==null)cal.r0=r;cal.r0+=(r-cal.r0)*(r>cal.r0?0.05:0.004);head=clamp((cal.r0-r)/(cal.r0*0.45||1),-0.6,1);}   /* no ears seen: the nose dropping towards the shoulders */
  var feetDown=Math.max(L[27].y,L[28].y);
  var lean=clamp((sh.x-hp.x)/torso*9,-4,4);   /* the shoulders over the hips: a lean / hip sway, in the character's pixels (its torso is about 9 tall) */
  return{lean:lean,reach:[hand(SL,-1),hand(SR,1)],legL:lL.a,legR:lR.a,legLenL:lL.n,legLenR:lR.n,bob:clamp((hp.y-cal.hipY)*kl,-14,8),dx:clamp((hp.x-cal.hipX)*kl,-30,30),dir:dir,head:head,arm:[aL.a,aL.b,aL.n,aR.a,aR.b,aR.n],knee:[kL,kR],
    vis:Math.min(L[27].v,L[28].v,L[15].v,L[16].v),feet:feetDown};
}


function reset(){sm={};cal={leg:0,arm:0,hipY:null,hipX:null,e0:null,r0:null};P=null;RAW=null;}
async function loadModel(){if(landmarker)return landmarker;msg="Loading the body tracker...";
  var V=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
  var fs=await V.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
  var mk=function(dlg){return V.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",delegate:dlg},runningMode:"VIDEO",numPoses:1});};
  try{landmarker=await mk("GPU");}catch(e){landmarker=await mk("CPU");}return landmarker;}
/* the camera watchdog (Brian, Dec 17): if the camera stops sending new frames while it's on, nudge it to play; still nothing after 4 s,
   reopen the camera once. Counts REAL new frames (requestVideoFrameCallback): iPhone's video clock doesn't always tick for a live camera,
   so watching that clock restarted a working camera over and over. No frame callback on this browser: no watchdog */
var WD={at:0,src:null,done:false};
function wdHook(){if(!vid||!vid.requestVideoFrameCallback)return;var on=function(){WD.at=performance.now();if(vid&&vid.srcObject)vid.requestVideoFrameCallback(on);};vid.requestVideoFrameCallback(on);}
function watchdog(now,restart){if(!vid||!vid.srcObject||!vid.requestVideoFrameCallback)return;if(WD.src!==vid.srcObject){WD.src=vid.srcObject;WD.at=now;WD.done=false;wdHook();return;}
  var st=now-WD.at;if(st>1500&&st<1600){try{var pp=vid.play();if(pp&&pp.catch)pp.catch(function(){});}catch(e){}}
  if(st>4000&&!WD.done){WD.done=true;try{console.warn("[mocap] camera sent no frames for 4 s: reopening");restart();}catch(e){}}}
function loop(now){if(!loopOn)return;requestAnimationFrame(loop);if(camOn)watchdog(now,function(){start({});});if(!camOn||!landmarker||!vid||vid.readyState<2)return;if(now-lastDet<50)return;lastDet=now;   /* 20 a second is plenty, and leaves the phone room to draw the game */
  var ts=Math.max(lastTs+1,Math.round(now));lastTs=ts;
  try{var res=landmarker.detectForVideo(vid,ts),raw=res&&res.landmarks&&res.landmarks[0];
    if(raw){RAW=raw;var np=toPose(lmk(raw,vid.videoWidth,vid.videoHeight));if(np){P=np;lastSeen=now;msg=np.vis<0.4?"Step back: I can't see your hands and feet":"";}}
    else{RAW=null;if(now-lastSeen>600)P=null;msg="Step into the camera's view";}}catch(e){}}
/* the camera, zoomed out to 0.5x when the phone has it (Brian, Dec 17): the ultra-wide lens on an iPhone's back (its own camera in the
   list, named once you've allowed the camera), or the lowest zoom the camera allows (Android). Returns {stream, wide: got it} */
/* laptops and PCs (Brian, Dec 17): the built-in camera works as the "front" one; with more than one (a USB webcam) pick it by id */
function listCams(){if(!(navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices))return Promise.resolve([]);return navigator.mediaDevices.enumerateDevices().then(function(L){return L.filter(function(d){return d.kind==="videoinput";}).map(function(d,i){return{id:d.deviceId,label:d.label||("Camera "+(i+1))};});}).catch(function(){return[];});}
var CAMID="";try{CAMID=localStorage.getItem("uk_cam")||"";if(matchMedia("(pointer:coarse)").matches){CAMID="";localStorage.removeItem("uk_cam");}}catch(e){}   /* a phone always opens on its front (selfie) camera; the saved pick is for computers with a USB camera */
async function openCam(front,wide,devId){var base={width:{ideal:640},height:{ideal:480}},md=navigator.mediaDevices;devId=devId===undefined?CAMID:devId;
  if(devId){try{var sd=await md.getUserMedia({video:Object.assign({deviceId:{exact:devId}},base),audio:false}),gw=false;
      if(wide){try{var t0=sd.getVideoTracks()[0],c0=t0.getCapabilities&&t0.getCapabilities();if(c0&&c0.zoom&&c0.zoom.min<1){await t0.applyConstraints({advanced:[{zoom:c0.zoom.min}]});gw=true;}}catch(e){}}
      return{stream:sd,wide:gw};}catch(e){CAMID="";try{localStorage.removeItem("uk_cam");}catch(x){}}}   /* that camera's gone (unplugged): the usual one */
  /* the ultra-wide lens ON THE SIDE ASKED FOR (Brian, Dec 17: newer iPhones list a "Front Ultra Wide Camera" first, so the back camera
     and Flip kept landing on the front lens) */
  function uw(fr){return md.enumerateDevices().then(function(L){return L.filter(function(d){var lb=d.label||"";return d.kind==="videoinput"&&/ultra ?wide|0[.,]5/i.test(lb)&&(fr?/front|user|face/i.test(lb):!/front|user|face/i.test(lb));})[0]||null;}).catch(function(){return null;});}
  var st=null,got=false,dev=wide?await uw(front):null;   /* the ultra-wide lens on the side asked for, opened by name (the setup that worked); the old camera is always let go before this */
  if(dev){try{st=await md.getUserMedia({video:Object.assign({deviceId:{exact:dev.deviceId}},base),audio:false});got=true;}catch(e){st=null;}}
  if(!st)st=await md.getUserMedia({video:Object.assign({facingMode:front?"user":"environment"},base),audio:false});
  /* the first time, the lens names only show up after the camera is allowed: switch to the ultra-wide now, unless that's the camera we
     already have (newer iPhones hand you the front ultra-wide for "user"); and let go of the first camera BEFORE opening the second,
     or an iPhone freezes the picture (Brian, Dec 17) */
  if(wide&&!got){var d2=await uw(front),curId="";try{curId=st.getVideoTracks()[0].getSettings().deviceId||"";}catch(e){}
    if(d2&&d2.deviceId===curId)got=true;
    else if(d2){st.getTracks().forEach(function(t){t.stop();});try{st=await md.getUserMedia({video:Object.assign({deviceId:{exact:d2.deviceId}},base),audio:false});got=true;}
      catch(e){st=await md.getUserMedia({video:Object.assign({facingMode:front?"user":"environment"},base),audio:false});}}}   /* the first time, the lens names only show up after the camera is allowed */
  if(wide&&!got){try{var tr=st.getVideoTracks()[0],cap=tr.getCapabilities&&tr.getCapabilities();if(cap&&cap.zoom&&cap.zoom.min<1){await tr.applyConstraints({advanced:[{zoom:cap.zoom.min}]});got=true;}}catch(e){}}
  return{stream:st,wide:got};}
var WIDE=true,wideGot=false;
async function start(o){o=o||{};vid=o.video||vid;if(o.front!==undefined)FRONT=!!o.front;
  if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;try{vid.pause();vid.srcObject=null;}catch(e){}await new Promise(function(r){setTimeout(r,250);});}   /* swapping cameras: let go first, or the picture can freeze */
  if(o.wide!==undefined)WIDE=!!o.wide;var oc=await openCam(FRONT,WIDE);stream=oc.stream;wideGot=oc.wide;
  vid.srcObject=stream;vid.muted=true;vid.setAttribute("playsinline","");await vid.play();await loadModel();reset();camOn=true;msg="Step back until your whole body fits, feet too";
  if(!loopOn){loopOn=true;requestAnimationFrame(loop);}}
function stop(){camOn=false;loopOn=false;if(stream)stream.getTracks().forEach(function(t){t.stop();});stream=null;if(vid)vid.srcObject=null;reset();}
/* the pose -> drawChar fields (as mocap.html draws it), lengths in the character's art pixels */
function state(S){if(!S)return null;var st={dir:S.dir|0,armL:S.arm[0],bendL:S.arm[1],lenL:S.arm[2],armR:S.arm[3],bendR:S.arm[4],lenR:S.arm[5],kneeL:S.knee[0],kneeR:S.knee[1],legL:S.legL,legR:S.legR,legLenL:S.legLenL,legLenR:S.legLenR,bob:S.bob,dx:S.dx,head:S.head||0,mouth:(S.head||0)>0.5,lean:S.lean||0};
  if(st.dir===1||st.dir===3)st.lean=0;   /* side on: shoulders over hips is a forward bend, not a sway */
  if(st.dir===2||st.dir===5||st.dir===6){var A=S.arm;st.armL=-A[3];st.bendL=-A[4];st.lenL=A[5];st.armR=-A[0];st.bendR=-A[1];st.lenR=A[2];var t0=st.legL;st.legL=-st.legR;st.legR=-t0;t0=st.legLenL;st.legLenL=st.legLenR;st.legLenR=t0;st.kneeL=st.kneeR=undefined;}   /* your back to the camera */
  return st;}
var r2=function(v){return Math.round((+v||0)*100)/100;};
function pack(S){if(!S)return null;return[S.dir|0].concat(S.arm.map(r2),[r2(S.legL),r2(S.legR),r2(S.legLenL),r2(S.legLenR),r2(S.knee[0][0]),r2(S.knee[0][1]),r2(S.knee[1][0]),r2(S.knee[1][1]),r2(S.bob),r2(S.dx),r2(S.head),r2(S.lean)]);}
function unpack(a){if(!Array.isArray(a)||a.length<18)return null;var n=a.map(function(v){v=+v;return isFinite(v)?Math.max(-40,Math.min(40,v)):0;});
  return{dir:((n[0]|0)%8+8)%8,arm:n.slice(1,7),legL:n[7],legR:n[8],legLenL:clamp(n[9],3,7),legLenR:clamp(n[10],3,7),knee:[[n[11],n[12]],[n[13],n[14]]],bob:n[15],dx:n[16],head:n[17],lean:n.length>18?Math.max(-4,Math.min(4,n[18])):0};}
function setCam(id){CAMID=id||"";try{if(CAMID)localStorage.setItem("uk_cam",CAMID);else localStorage.removeItem("uk_cam");}catch(e){}if(camOn)return start({});}
function nextCam(){return listCams().then(function(L){if(L.length<2)return null;var i=L.findIndex(function(c){return c.id===CAMID;});return setCam(L[(i+1)%L.length].id);});}
return{listCams:listCams,setCam:setCam,nextCam:nextCam,camId:function(){return CAMID;},openCam:openCam,wide:function(){return wideGot;},setWide:function(w){WIDE=!!w;if(camOn)return start({});},wantWide:function(){return WIDE;},start:start,stop:stop,on:function(){return camOn;},flip:function(){FRONT=!FRONT;if(camOn)return start({});},front:function(){return FRONT;},pose:function(){return P;},raw:function(){return RAW;},msg:function(){return msg;},
  state:state,pack:pack,unpack:unpack,feed:function(raw,w,h){var np=toPose(lmk(raw,w||640,h||480));if(np){P=np;RAW=raw;}return np;},reset:reset,loading:function(){return !!stream&&!landmarker;}};
})();
