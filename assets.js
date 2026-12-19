/* Unholy Keys asset slots (global UKA).
   Every piece of art the game draws can be a named slot. The game looks for a real PNG first and
   falls back to the art drawn in code, so placeholder art can be replaced one file at a time.

   For an artist:
   - Draw the slot at the size shown on the checklist page (assets.html), one pixel = one pixel.
   - Animated slots: frames side by side, left to right, in one PNG.
   - Slots marked "team colour": paint the parts that follow the player's or team's colour in shades
     of pure magenta (#ff00ff). Darker magenta becomes a darker team colour.
   - Save it as Assets/slots/<id>.png and add the id to Assets/slots/manifest.json
     (or run: node tools/slots_manifest.js). */
var UKA=(function(){
  var V="1.82.861",BASE="Assets/slots/",S={},ORDER=[],IMG={},PREV={},CACHE={},LIST=[],subs=[];
  var HAS_DOC=typeof document!=="undefined";
  function canv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
  function changed(){CACHE={};subs.forEach(function(f){try{f();}catch(e){}});if(typeof window!=="undefined"&&window.dispatchEvent)try{window.dispatchEvent(new Event("uka-change"));}catch(e){}}
  /* register a slot: {w,h,frames,group,note,tint,draw(g,frame)} */
  function slot(id,m){if(!S[id])ORDER.push(id);m.id=id;m.frames=m.frames||1;S[id]=m;return m;}
  function src(id){return PREV[id]||IMG[id]||null;}
  /* the full strip at 1x: the real PNG if there is one, else the drawn fallback */
  function strip(id){var m=S[id];if(!m||!HAS_DOC)return null;var k="s|"+id;if(CACHE[k])return CACHE[k];
    var c=canv(m.w*m.frames,m.h),g=c.getContext("2d");g.imageSmoothingEnabled=false;var im=src(id);
    if(im)g.drawImage(im,0,0,m.w*m.frames,m.h);
    else if(m.draw)for(var f=0;f<m.frames;f++){g.save();g.translate(f*m.w,0);g.beginPath();g.rect(0,0,m.w,m.h);g.clip();m.draw(g,f);g.restore();}
    return CACHE[k]=c;}
  function fallback(id){var m=S[id];if(!m||!m.draw||!HAS_DOC)return null;var c=canv(m.w*m.frames,m.h),g=c.getContext("2d");
    for(var f=0;f<m.frames;f++){g.save();g.translate(f*m.w,0);g.beginPath();g.rect(0,0,m.w,m.h);g.clip();m.draw(g,f);g.restore();}return c;}
  function hex(c){c=String(c||"#ff00ff").replace("#","");if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];var n=parseInt(c.slice(0,6),16);return[(n>>16)&255,(n>>8)&255,n&255];}
  /* shades of magenta become the same shade of col */
  function tint(c,col){var w=c.width,h=c.height,o=canv(w,h),g=o.getContext("2d");g.drawImage(c,0,0);var id=g.getImageData(0,0,w,h),d=id.data,t=hex(col);
    for(var i=0;i<d.length;i+=4){if(!d[i+3])continue;var r=d[i],gg=d[i+1],b=d[i+2];if(!(r>gg+50&&b>gg+50&&Math.abs(r-b)<40))continue;
      var dark=Math.max(r,b)/255,lt=gg/255;for(var k=0;k<3;k++)d[i+k]=Math.round((t[k]*dark)*(1-lt)+255*lt);}
    g.putImageData(id,0,0);return o;}
  /* one frame, at 1x, tinted if asked */
  function get(id,frame,col){var m=S[id];if(!m||!HAS_DOC)return null;frame=((frame|0)%m.frames+m.frames)%m.frames;var k=id+"|"+frame+"|"+(col||"");if(CACHE[k])return CACHE[k];
    var s=strip(id);if(!s)return null;var c=canv(m.w,m.h);c.getContext("2d").drawImage(s,frame*m.w,0,m.w,m.h,0,0,m.w,m.h);if(col&&m.tint)c=tint(c,col);return CACHE[k]=c;}
  /* draw at x,y (top-left unless o.ax/o.ay anchor 0..1), q = pixel scale; o:{frame,col,flip,ax,ay,alpha} */
  function draw(g,id,x,y,q,o){o=o||{};var m=S[id];if(!m)return false;var c=get(id,o.frame,o.col);if(!c)return false;q=q||1;
    var w=m.w*q,h=m.h*q,X=Math.round(x-(o.ax||0)*w),Y=Math.round(y-(o.ay||0)*h),sm=g.imageSmoothingEnabled,al=g.globalAlpha;g.imageSmoothingEnabled=false;if(o.alpha!=null)g.globalAlpha=al*o.alpha;
    if(o.flip){g.save();g.translate(X+w,Y);g.scale(-1,1);g.drawImage(c,0,0,w,h);g.restore();}else g.drawImage(c,X,Y,w,h);
    g.imageSmoothingEnabled=sm;g.globalAlpha=al;return true;}
  /* frame for a looping animation at fps */
  function frameAt(id,now,fps){var m=S[id];return m?Math.floor((now||0)/1000*(fps||m.fps||6))%m.frames:0;}
  /* art.js sprite cache hook: a cached sprite key ("gear|pit|#E8505B") maps to a slot; only real PNGs override */
  var KEYMAP={bass:"gear_bass_swing"};
  function pxOverride(key,w,h){var p=String(key).split("|"),id=p[0]==="gear"?"gear_"+p[1]:KEYMAP[p[0]];if(!id||!S[id]||!src(id))return null;
    var col=null;for(var i=1;i<p.length;i++)if(p[i].charAt(0)==="#"){col=p[i];break;}return get(id,0,col);}
  function load(){if(!HAS_DOC||typeof fetch==="undefined")return;
    fetch(BASE+"manifest.json?v="+V).then(function(r){return r.ok?r.json():[];}).then(function(ids){LIST=Array.isArray(ids)?ids:(ids&&ids.slots)||[];
      LIST.forEach(function(id){var im=new Image();im.onload=function(){IMG[id]=im;changed();};im.onerror=function(){};im.src=BASE+id+".png?v="+V;});}).catch(function(){});}
  /* try a PNG before committing it (checklist page drag and drop); this device and page only */
  function preview(id,im){if(im)PREV[id]=im;else delete PREV[id];changed();}
  var api={V:V,BASE:BASE,slot:slot,get:get,draw:draw,frameAt:frameAt,strip:strip,fallback:fallback,tint:tint,pxOverride:pxOverride,preview:preview,
    has:function(id){return !!IMG[id];},previewing:function(id){return !!PREV[id];},meta:function(id){return S[id];},
    slots:function(){return ORDER.map(function(id){return S[id];});},listed:function(){return LIST.slice();},
    onChange:function(f){subs.push(f);},reload:function(){IMG={};changed();load();}};
  if(HAS_DOC){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",load);else setTimeout(load,0);}
  return api;
})();
if(typeof module!=="undefined")module.exports=UKA;

/* TURNING THE PHONE, every page (Brian, Dec 17): iPhone fires "resize" before the page's layout has settled, so canvases sized in a
   resize handler kept the old shape and came out stretched after turning the phone (and again turning it back). After a real resize /
   turn this sends "resize" twice more (0.25 s and 0.7 s later), so every page's own sizing code re-measures once the layout is final.
   Loaded from assets.js and dlg.js; runs once per page */
(function(){if(window.__ukRotFix)return;window.__ukRotFix=1;var busy=false,T=[];
  function fire(){busy=true;try{window.dispatchEvent(new Event("resize"));}catch(e){}busy=false;}
  function soon(){if(busy)return;T.forEach(clearTimeout);T=[250,700].map(function(ms){return setTimeout(fire,ms);});}
  window.addEventListener("resize",soon);window.addEventListener("orientationchange",soon);
  try{if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener("change",soon);}catch(e){}})();
