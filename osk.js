/* UKOSK: the game's own on-screen keyboard (the Sweep's look) for text boxes on a phone, instead of the phone's keyboard.
   One shared panel at the bottom of the screen; it types into whichever attached box has focus.
     UKOSK.attach(input, {go:"SEND", onGo:fn, caps:true, emoji:true, onShow:fn, onHide:fn})
       go     label of the big key (default "DONE"); onGo runs on it, otherwise it presses Enter in the box
       caps   capitals only (room codes)          emoji  an EMOJI key that hands over to the phone's keyboard
   On a computer (a real keyboard) attach does nothing. UKOSK.h() is the panel's height while it's up, 0 otherwise. */
(function(){
  if(window.UKOSK)return;
  var touch=!!(window.matchMedia&&matchMedia("(hover:none) and (pointer:coarse)").matches);
  var el=null,tgt=null,opt={},up=true,nat=null,rep=null,list=[];
  function api(){return window.UKOSK;}
  window.UKOSK={touch:touch,h:function(){return el&&el.classList.contains("on")?el.offsetHeight:0;},attach:attach,open:function(i){if(i&&i._osk)open(i);},close:function(){close(true);},get on(){return !!(el&&el.classList.contains("on"));},get target(){return tgt;}};
  if(!touch){window.UKOSK.attach=function(){};return;}
  var css=document.createElement("style");css.textContent=
    "#ukOsk{position:fixed;left:0;right:0;bottom:0;z-index:100000;display:none;padding:6px 4px calc(env(safe-area-inset-bottom,0px) + 8px);background:rgba(21,18,31,.97);border-top:2px solid #5b2d8e;touch-action:manipulation;user-select:none;-webkit-user-select:none}"+
    "#ukOsk.on{display:block}#ukOsk .kr{display:flex;justify-content:center;gap:4px;margin:4px 0}"+
    "#ukOsk button{flex:1 1 0;max-width:44px;height:46px;border:0;border-radius:6px;background:#3a3550;color:#fff;font:900 17px 'Silkscreen',ui-monospace,monospace;padding:0;margin:0;box-shadow:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}"+
    "#ukOsk button:active,#ukOsk button.dn{background:#5b2d8e}#ukOsk button.kw{max-width:66px;flex-grow:1.5;background:#5a4a6a;font-size:13px}"+
    "#ukOsk button.sp{max-width:none;flex-grow:4;font-size:13px}#ukOsk button.go{max-width:96px;flex-grow:2.2;background:#D354A0;font-size:14px}#ukOsk button.sh.on{background:#F5C518;color:#2a1a00}";
  (document.head||document.documentElement).appendChild(css);
  function lock(i,on){if(on){i.setAttribute("readonly","");i.setAttribute("inputmode","none");}else{i.removeAttribute("readonly");i.removeAttribute("inputmode");}}
  function attach(i,o){if(!i||i._osk)return;i._osk=o||{};lock(i,true);list.push(i);
    i.addEventListener("focus",function(){if(nat===i)return;open(i);});
    i.addEventListener("blur",function(){if(nat===i){nat=null;lock(i,true);return;}
      setTimeout(function(){var a=document.activeElement;if(!(a&&a._osk&&a!==i))if(tgt===i)close(false);},0);});}   /* a box rebuilt and refocused (search) keeps the panel */
  function rows(){var L=["1234567890","QWERTYUIOP","ASDFGHJKL","ZXCVBNM"];return up||opt.caps?L:L.map(function(r){return r.toLowerCase();});}
  function draw(){var R=rows(),g=String(opt.go||"DONE").toUpperCase();
    el.innerHTML=R.map(function(r,k){return '<div class="kr">'+(k===3&&!opt.caps?'<button class="kw sh'+(up?' on':'')+'" data-a="sh">&#8679;</button>':'')+r.split("").map(function(c){return '<button data-k="'+c+'">'+c+'</button>';}).join("")+(k===3?'<button class="kw" data-a="bs">&#9003;</button>':'')+'</div>';}).join("")+
      '<div class="kr">'+(opt.emoji?'<button class="kw" data-a="nat" style="font-size:10px">EMOJI</button>':'<button class="kw" data-a="x" style="font-size:11px">HIDE</button>')+(opt.caps?'':'<button data-k="?">?</button><button data-k="!">!</button>')+'<button class="sp" data-k=" ">SPACE</button>'+(opt.caps?'':'<button data-k=",">,</button><button data-k=".">.</button>')+'<button class="go" data-a="go">'+g+'</button></div>';}
  function fire(){try{tgt.dispatchEvent(new Event("input",{bubbles:true}));}catch(e){}}
  function setUp(v){if(up===v)return;up=v;draw();}
  function key(k,a){if(!tgt)return;
    if(a==="go"){var t=tgt,o=opt;close(false);if(o.onGo)o.onGo(t);else{try{t.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:true}));}catch(e){}try{t.dispatchEvent(new KeyboardEvent("keyup",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:true}));}catch(e){}}return;}
    if(a==="x"){close(false);return;}
    if(a==="bs"){tgt.value=tgt.value.slice(0,-1);if(!tgt.value)setUp(true);fire();return;}
    if(a==="sh"){setUp(!up);return;}
    if(a==="nat"){var i=tgt;nat=i;close(true);lock(i,false);i.blur();setTimeout(function(){i.focus();},40);return;}
    var mx=tgt.maxLength>0?tgt.maxLength:1000;if(tgt.value.length>=mx)return;
    if(opt.caps)k=k.toUpperCase();tgt.value+=k;fire();
    if(!opt.caps){if(up&&/[A-Za-z]/.test(k))setUp(false);if(/[.!?]/.test(k))setUp(true);}}   /* like a phone: a capital to start a sentence */
  function stopRep(){if(rep){clearTimeout(rep);clearInterval(rep);rep=null;}}
  function build(){el=document.createElement("div");el.id="ukOsk";el.className="noin";document.body.appendChild(el);
    el.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();ghost=Date.now()+450;var b=e.target.closest("button");if(!b)return;b.classList.add("dn");var a=b.getAttribute("data-a");key(b.getAttribute("data-k"),a);
      if(a==="bs"){stopRep();rep=setTimeout(function(){rep=setInterval(function(){key(null,"bs");},70);},420);}});   /* hold ⌫ to keep deleting */
    ["pointerup","pointercancel","pointerleave"].forEach(function(n){el.addEventListener(n,function(){stopRep();Array.prototype.forEach.call(el.querySelectorAll(".dn"),function(b){b.classList.remove("dn");});});});
    ["touchstart","touchend","click","mousedown"].forEach(function(n){el.addEventListener(n,function(e){e.preventDefault();e.stopPropagation();},{passive:false});});}
  function open(i){if(!el)build();var same=tgt===i;tgt=i;opt=i._osk||{};if(!same)up=!i.value||/[.!?]\s*$/.test(i.value);draw();var was=el.classList.contains("on");el.classList.add("on");document.body.classList.add("osk-on");
    if(!was&&opt.onShow)try{opt.onShow();}catch(e){}try{i.scrollIntoView({block:"nearest"});}catch(e){}}
  /* iPhone sends a "click" after the tap: when the keyboard has just closed (SEND, GO), it would land on whatever is now under
     your finger (the chat box: reopening it, or the Send button). Swallow it */
  var ghost=0;document.addEventListener("click",function(e){if(Date.now()<ghost&&!(el&&el.contains(e.target))){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener("focusin",function(e){if(Date.now()<ghost&&!(el&&el.contains(e.target))&&e.target!==tgt&&e.target&&e.target._osk&&!el.classList.contains("on")){try{e.target.blur();}catch(x){}}},true);
  function close(keepFocus){stopRep();var o=opt,t=tgt;if(el)el.classList.remove("on");document.body.classList.remove("osk-on");tgt=null;if(!keepFocus&&t)try{t.blur();}catch(e){}if(o.onHide)try{o.onHide();}catch(e){}}
})();
