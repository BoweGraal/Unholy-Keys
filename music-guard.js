/* ============================================================
   MUSIC GUARD (Brian, Dec 17): one song at a time, whatever starts them. A catch-all under every song player in the game:
   <audio> / <video> elements (the menu music, backing tracks, the jam video) and long Web Audio buffers (practice and match
   songs, bot training), in this page and in any game page framed inside it (same site). When two are playing at once it keeps
   the one that should be playing and stops the other:
     - the one with the higher priority wins (el._ukPri / node._ukPri: 0 = background like the menu music, 2 = normal, 3 = a game
       round's song), and between equals the newest one (it's the one somebody just started)
   Only sounds 25 s or longer count as songs (sound effects, notes, voice chat streams are left alone). Muted ones don't count.
     UKMUSIC.list()   what's playing now (for debugging)     UKMUSIC.log   what it stopped
     UKMUSIC.busy(el) true if something other than el is playing (the menu music waits on it)
   ============================================================ */
(function(){
  if(window.__ukMusicHooked)return;window.__ukMusicHooked=1;
  var MIN=25,host=null;
  try{if(window.top!==window&&window.top.UKMUSIC&&window.top.location.origin===location.origin)host=window.top.UKMUSIC;}catch(e){host=null;}   /* a framed page reports to the top page */
  if(!host){
    var E=[],LOG=[];
    var playing=function(x){try{
        if(x.kind==="el"){var el=x.ref;if(el.srcObject)return false;if(el.paused||el.ended||el.muted||el.volume<0.02)return false;var d=el.duration;return isFinite(d)&&d>=MIN;}
        var n=x.ref;if(x.done)return false;var c=n.context;return !!(c&&c.state==="running");}catch(e){return false;}};
    var label=function(x){try{if(x.kind==="el"){var s=x.ref.currentSrc||x.ref.src||"";return decodeURIComponent(s.split("/").pop().split("?")[0]||"a song");}return x.ref._ukLabel||"a song ("+Math.round(x.ref.buffer.duration)+" s)";}catch(e){return "a song";}};
    var stop=function(x){try{if(x.kind==="el"){x.ref._ukGuard=performance.now();x.ref.pause();}else{x.done=true;x.ref.stop();}}catch(e){}};
    var toast=function(t){try{var d=document.createElement("div");d.textContent=t;d.style.cssText="position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:#17112a;color:#FFE83D;border:2px solid #FF3DA8;font:11px Silkscreen,ui-monospace,monospace;padding:6px 10px;box-shadow:3px 3px 0 #000;pointer-events:none;max-width:90vw";document.body.appendChild(d);setTimeout(function(){d.remove();},3200);}catch(e){}};
    var check=function(){
      E=E.filter(function(x){try{if(x.win&&x.win.closed)return false;if(x.kind==="el")return true;return !x.done;}catch(e){return false;}});
      var on=E.filter(playing);if(on.length<2)return;
      on.sort(function(a,b){return (b.pri-a.pri)||(b.t-a.t);});
      var keep=on[0];on.slice(1).forEach(function(x){if(x.ref===keep.ref)return;stop(x);var m="Two songs at once: stopped "+label(x)+", kept "+label(keep);LOG.push({at:Date.now(),stopped:label(x),kept:label(keep)});if(LOG.length>40)LOG.shift();try{console.warn("[music guard] "+m);}catch(e){}toast("♪ "+m);});};
    host=window.UKMUSIC={
      add:function(kind,ref,win){var pri=+(ref._ukPri!==undefined?ref._ukPri:(ref.dataset&&ref.dataset.ukPri)!==undefined?ref.dataset.ukPri:2);
        for(var i=0;i<E.length;i++)if(E[i].ref===ref){E[i].t=performance.now();E[i].pri=pri;E[i].done=false;setTimeout(check,250);return;}
        E.push({kind:kind,ref:ref,win:win||window,t:performance.now(),pri:pri,done:false});setTimeout(check,250);},
      end:function(ref){E.forEach(function(x){if(x.ref===ref)x.done=true;});},
      list:function(){return E.filter(playing).map(function(x){return{what:label(x),pri:x.pri,kind:x.kind};});},
      busy:function(el){return E.some(function(x){return x.ref!==el&&playing(x);});},
      log:LOG,check:check};
    setInterval(check,700);}
  /* the hooks, in this page (framed pages hook their own players and report up) */
  var w=window;
  try{var P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){var el=this;try{host.add("el",el,w);}catch(e){}return P0.apply(this,arguments);};}catch(e){}
  try{var AB=window.AudioBufferSourceNode&&AudioBufferSourceNode.prototype,S0=AB&&AB.start;if(S0)AB.start=function(){var n=this;try{if(n.buffer&&n.buffer.duration>=MIN){host.add("buf",n,w);n.addEventListener("ended",function(){try{host.end(n);}catch(e){}});}}catch(e){}return S0.apply(this,arguments);};}catch(e){}
})();
