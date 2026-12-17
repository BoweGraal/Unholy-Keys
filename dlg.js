/* UKDLG: the game's own pop-ups (pixel style), instead of the browser's alert / confirm / prompt boxes.
     UKDLG.alert(msg[, then])                       a message with OK
     UKDLG.ask(msg, yes[, {ok,cancel,danger,no}])   OK / Cancel; yes() runs on OK, no() on Cancel
     UKDLG.prompt(msg, def, got[, {ok}])            a text box; got(text) on OK (not on Cancel)
     UKDLG.copy(label, text)                        text to copy, already selected, with a Copy button
   window.alert is replaced by UKDLG.alert, so no page can raise the browser's box by accident.
   Enter = OK, Escape = Cancel; the game keyboard (osk.js) types into the prompt on a phone. */
(function(){
  if(window.UKDLG)return;
  var css=document.createElement("style");css.textContent=
    "#ukDlg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(5,3,12,.62);padding:16px}"+
    "#ukDlg .ud-b{width:min(440px,100%);background:#15121f;border:3px solid #7F77DD;box-shadow:0 0 0 3px #07040f,0 10px 0 #07040f;padding:18px 18px 14px;color:#fff;font:700 14px/1.55 Silkscreen,ui-monospace,monospace;letter-spacing:.3px}"+
    "#ukDlg .ud-m{white-space:pre-wrap;word-break:break-word;margin-bottom:14px}"+
    "#ukDlg input,#ukDlg textarea{width:100%;box-sizing:border-box;background:#0b0818;border:2px solid #5b4a8a;color:#fff;font:700 15px ui-monospace,monospace;padding:9px 10px;margin:0 0 14px;border-radius:0;outline:none}"+
    "#ukDlg textarea{height:96px;resize:none;font-size:12px}#ukDlg input:focus,#ukDlg textarea:focus{border-color:#D354A0}"+
    "#ukDlg .ud-r{display:flex;gap:10px;justify-content:flex-end}#ukDlg button{font:700 13px Silkscreen,ui-monospace,monospace;letter-spacing:1px;color:#fff;background:#241c40;border:2px solid #7F77DD;padding:10px 16px;cursor:pointer;border-radius:0;box-shadow:0 3px 0 #07040f}"+
    "#ukDlg button.ok{background:#D354A0;border-color:#ff9bd2}#ukDlg button.ok.danger{background:#b8323c;border-color:#ff6b7d}#ukDlg button:active{transform:translateY(2px);box-shadow:none}";
  (document.head||document.documentElement).appendChild(css);
  var q=[],cur=null;
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  function show(d){if(!document.body){document.addEventListener("DOMContentLoaded",function(){show(d);});return;}if(cur){q.push(d);return;}cur=d;
    var el=document.createElement("div");el.id="ukDlg";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");
    el.innerHTML='<div class="ud-b"><div class="ud-m">'+esc(d.msg)+'</div>'+(d.kind==="prompt"?'<input type="text" autocomplete="off" spellcheck="false">':d.kind==="copy"?'<textarea readonly></textarea>':'')+
      '<div class="ud-r">'+(d.kind==="alert"?'':'<button class="no">'+esc(d.cancel||(d.kind==="copy"?"Close":"Cancel"))+'</button>')+'<button class="ok'+(d.danger?' danger':'')+'">'+esc(d.ok||(d.kind==="copy"?"Copy":"OK"))+'</button></div></div>';
    document.body.appendChild(el);var inp=el.querySelector("input,textarea"),okB=el.querySelector("button.ok"),noB=el.querySelector("button.no");
    if(inp){inp.value=d.def==null?"":String(d.def);if(window.UKOSK&&d.kind==="prompt")UKOSK.attach(inp,{go:"OK",onGo:function(){finish(true);}});}
    function finish(ok){if(!cur)return;if(d.kind==="copy"&&ok){copy(inp);okB.textContent="Copied";setTimeout(function(){done(true);},500);return;}done(ok);}
    function done(ok){document.removeEventListener("keydown",key,true);var v=inp?inp.value:null;el.remove();cur=null;
      try{if(ok){if(d.kind==="prompt"){if(d.got)d.got(v);}else if(d.yes)d.yes();}else if(d.no)d.no();}catch(e){setTimeout(function(){throw e;});}
      if(q.length)show(q.shift());}
    function key(e){if(e.key==="Escape"&&d.kind!=="alert"){e.preventDefault();e.stopImmediatePropagation();done(false);}else if(e.key==="Enter"&&!(inp&&inp.tagName==="TEXTAREA")){e.preventDefault();e.stopImmediatePropagation();finish(true);}else if(e.target===inp){e.stopPropagation();}}
    document.addEventListener("keydown",key,true);okB.onclick=function(){finish(true);};if(noB)noB.onclick=function(){done(false);};
    setTimeout(function(){try{if(inp&&!(window.UKOSK&&UKOSK.touch)){inp.focus();inp.select();}else if(inp&&d.kind==="copy"){inp.select();}else okB.focus();}catch(e){}},30);}
  function copy(inp){var t=inp.value;try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);return;}}catch(e){}try{inp.removeAttribute("readonly");inp.select();document.execCommand("copy");inp.setAttribute("readonly","");}catch(e){}}
  window.UKDLG={
    alert:function(msg,then){show({kind:"alert",msg:msg,yes:then});},
    ask:function(msg,yes,o){o=o||{};show({kind:"confirm",msg:msg,yes:yes,no:o.no,ok:o.ok,cancel:o.cancel,danger:o.danger});},
    prompt:function(msg,def,got,o){o=o||{};show({kind:"prompt",msg:msg,def:def,got:got,ok:o.ok,cancel:o.cancel});},
    copy:function(label,text){show({kind:"copy",msg:label,def:text});},
    get open(){return !!cur;}
  };
  window.alert=function(m){UKDLG.alert(m);};
})();

/* TURNING THE PHONE, every page (Brian, Dec 17): iPhone fires "resize" before the page's layout has settled, so canvases sized in a
   resize handler kept the old shape and came out stretched after turning the phone (and again turning it back). After a real resize /
   turn this sends "resize" twice more (0.25 s and 0.7 s later), so every page's own sizing code re-measures once the layout is final.
   Loaded from assets.js and dlg.js; runs once per page */
(function(){if(window.__ukRotFix)return;window.__ukRotFix=1;var busy=false,T=[];
  function fire(){busy=true;try{window.dispatchEvent(new Event("resize"));}catch(e){}busy=false;}
  function soon(){if(busy)return;T.forEach(clearTimeout);T=[250,700].map(function(ms){return setTimeout(fire,ms);});}
  window.addEventListener("resize",soon);window.addEventListener("orientationchange",soon);
  try{if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener("change",soon);}catch(e){}})();
