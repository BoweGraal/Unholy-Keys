/* Unholy Keys accounts (Supabase).
   Everyone gets an account silently the first time they play (anonymous sign-in), and their progress is saved to the cloud.
   Signing in with Google / Discord / Apple / an email link turns that into a real account you can open on any device: on a
   new device, signing in brings your progress over (hero XP takes the best of both, everything else the newest).
   Switched off until supabase-config.js has the project URL and public (anon) key. */
var ACCOUNT=(function(){
  var CFG=window.UK_SUPA||{},ON=!!(CFG.url&&CFG.key),sb=null,user=null,ready=false,listeners=[],pushT=null,pulling=false;
  /* what follows you between devices: your look, name, heroes and their XP / unlocks, favourites */
  var SYNC=["uk_name","uk_look","uk_gender","uk_paint","uk_paint_fx1","uk_hero_xp","uk_hero_load","uk_push_cls","uk_favs","uk_fish_tut","uk_kq_full","uk_push_pxp","uk_push_heroes","uk_push_ws","uk_push_ss","uk_inv",
    /* (Brian, Dec 17) the rest of the progress follows the account too: performer save (level, every colour of note, instruments owned,
       stage shop / prize counter / garage buys), the garage kit, the story, the performer look and stage name */
    "uk_perf","uk_kit","uk_story_new","uk_story_hub","uk_story_perf","uk_perf_look","uk_stage_name"];
  var MAXMERGE={uk_hero_xp:1};   /* objects of numbers: keep the higher number of each */
  function emit(){listeners.forEach(function(f){try{f(info());}catch(e){}});}
  function info(){var ids=(user&&user.identities)||[],prov=ids.map(function(i){return i.provider;}).filter(function(p){return p!=="anonymous";});
    return{on:ON,ready:ready,signedIn:!!user&&!user.is_anonymous,guest:!!user&&!!user.is_anonymous,id:user&&user.id,email:user&&user.email||"",providers:prov,name:(user&&user.user_metadata&&(user.user_metadata.full_name||user.user_metadata.name))||""};}
  function local(){var d={};SYNC.forEach(function(k){try{var v=localStorage.getItem(k);if(v!==null)d[k]=v;}catch(e){}});return d;}
  /* two performer saves -> one: the higher level, everything owned or bought on either, the most earned of each note colour */
  function mergePerf(a,b){var o=JSON.parse(JSON.stringify(+b.xp>=+a.xp?b:a)),lo=+b.xp>=+a.xp?a:b,ob=function(x){return x&&typeof x==="object"?x:{};};
    o.xp=Math.max(+a.xp||0,+b.xp||0);o.songs=Math.max(+a.songs||0,+b.songs||0);
    o.own=(Array.isArray(o.own)?o.own:[]).concat((Array.isArray(lo.own)?lo.own:[]).filter(function(i){return (o.own||[]).indexOf(i)<0;}));
    o.spent=ob(o.spent);var sp=ob(lo.spent);for(var k in sp)if(!(k in o.spent))o.spent[k]=sp[k];
    o.spentC=ob(o.spentC);var sc=ob(lo.spentC);for(var k2 in sc)if(!(k2 in o.spentC))o.spentC[k2]=sc[k2];
    o.earn=ob(o.earn);var ea=ob(lo.earn);for(var c in ea)if(!(+o.earn[c]>=+ea[c]))o.earn[c]=ea[c];
    ["grand","test","mig1"].forEach(function(f){if(lo[f])o[f]=o[f]||lo[f];});return o;}
  var rawSet=null;
  function apply(d){if(!d)return;pulling=true;try{SYNC.forEach(function(k){if(d[k]===undefined)return;var mine=null;try{mine=localStorage.getItem(k);}catch(e){}
      var v=d[k];if(k==="uk_push_pxp"&&mine&&+mine>+v)v=mine;   /* main level XP: the higher */
      if(k==="uk_push_heroes"&&mine){try{var h1=JSON.parse(mine)||{},h2=JSON.parse(v)||{},un=function(x,y){return (x||[]).concat((y||[]).filter(function(c){return (x||[]).indexOf(c)<0;}));};v=JSON.stringify({u:un(h2.u,h1.u),g:un(h2.g,h1.g)});}catch(e){}}   /* heroes: everything unlocked on either */
      if(k==="uk_inv"&&mine){try{var i1=JSON.parse(mine)||{},i2=JSON.parse(v)||{};i2.items=i2.items||{};for(var q2 in (i1.items||{}))if(!i2.items[q2]||(i2.items[q2].n|0)<(i1.items[q2].n|0))i2.items[q2]=i1.items[q2];v=JSON.stringify(i2);}catch(e){}}   /* the bag: keep the most of each thing */
      if(k==="uk_perf"&&mine){try{v=JSON.stringify(mergePerf(JSON.parse(mine)||{},JSON.parse(v)||{}));}catch(e){}}   /* performer: nothing earned or bought on either device is lost */
      if(MAXMERGE[k]&&mine){try{var a=JSON.parse(mine)||{},b=JSON.parse(v)||{};for(var q in a)if(!(+b[q]>=+a[q]))b[q]=a[q];v=JSON.stringify(b);}catch(e){}}
      try{(rawSet||localStorage.setItem).call(localStorage,k,v);}catch(e){}});}finally{pulling=false;}}
  function push(now){if(!sb||!user)return;clearTimeout(pushT);var go=function(){var d=local();sb.from("profiles").upsert({id:user.id,name:(d.uk_name||"").slice(0,24),data:d,updated_at:new Date().toISOString()}).then(function(r){if(r&&r.error)console.warn("[account] save",r.error.message);});};
    if(now)go();else pushT=setTimeout(go,3000);}
  function pull(){if(!sb||!user)return Promise.resolve(null);return sb.from("profiles").select("data,code").eq("id",user.id).maybeSingle().then(function(r){if(r&&r.error){console.warn("[account] load",r.error.message);return null;}return r&&r.data;});}
  /* first time on this account here: bring the cloud copy in (merged), then save the merged result back.
     ":2" (Dec 17): every device syncs in once more so the newly added saves (performer, garage, story) merge across devices */
  function syncIn(){return pull().then(function(row){var seen=null;try{seen=localStorage.getItem("uk_acct_seen");}catch(e){}
      if(row&&row.data&&Object.keys(row.data).length&&seen!==user.id+":2"){apply(row.data);try{localStorage.setItem("uk_acct_seen",user.id+":2");}catch(e){}push(true);setTimeout(function(){location.reload();},300);return;}   /* reload so the game picks up the loaded save */
      try{localStorage.setItem("uk_acct_seen",user.id+":2");}catch(e){}if(!row)push(true);else push();});}
  function watchSaves(){try{rawSet=Storage.prototype.setItem;var mine=localStorage;Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===mine&&!pulling&&SYNC.indexOf(k)>=0)push();};}catch(e){}
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&pushT){push(true);}});}
  function load(cb){if(window.supabase&&window.supabase.createClient)return cb();var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";s.onload=cb;s.onerror=function(){console.warn("[account] couldn't load Supabase");};document.head.appendChild(s);}
  function start(){if(!ON)return;load(function(){try{sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});}catch(e){console.warn("[account]",e);return;}
      /* the owner (the art studio's owner in studio_members): everything unlocked for testing (perf.js UKOWNER). Checked on every sign-in, cleared on sign-out */
      var ownerCheck=function(){if(!user||user.is_anonymous){try{if(localStorage.getItem("uk_owner")){localStorage.removeItem("uk_owner");window.dispatchEvent(new Event("ukowner"));}}catch(e){}return;}
        sb.rpc("studio_role").then(function(r){var on=r&&!r.error&&r.data==="owner";try{var was=localStorage.getItem("uk_owner")==="1";if(on)localStorage.setItem("uk_owner","1");else localStorage.removeItem("uk_owner");if(was!==on){window.dispatchEvent(new Event("ukowner"));try{window.dispatchEvent(new Event("ukperf"));}catch(x){}}}catch(e){}});};
      sb.auth.onAuthStateChange(function(ev,ses){var was=user&&user.id;user=ses&&ses.user||null;ready=true;emit();if(user&&user.id!==was)syncIn();ownerCheck();});
      sb.auth.getSession().then(function(r){var ses=r&&r.data&&r.data.session;if(ses){user=ses.user;ready=true;emit();syncIn();return;}
        sb.auth.signInAnonymously().then(function(r2){if(r2&&r2.error){console.warn("[account] guest",r2.error.message);ready=true;emit();}});});   /* a silent guest account */
      watchSaves();});}
  function back(){return location.origin+location.pathname;}
  /* sign in: a guest links the provider to the account they already have (keeps their progress). If that provider already
     belongs to another account (signed up on another device), sign in to that one instead; its save is merged in */
  function signIn(provider){if(!sb)return Promise.reject(new Error("off"));
    if(user&&user.is_anonymous&&sb.auth.linkIdentity)return sb.auth.linkIdentity({provider:provider,options:{redirectTo:back()}}).then(function(r){if(r&&r.error){if(/already|exists|linked/i.test(r.error.message||""))return sb.auth.signInWithOAuth({provider:provider,options:{redirectTo:back()}});throw r.error;}return r;});
    return sb.auth.signInWithOAuth({provider:provider,options:{redirectTo:back()}});}
  function emailLink(email){if(!sb)return Promise.reject(new Error("off"));
    if(user&&user.is_anonymous)return sb.auth.updateUser({email:email},{emailRedirectTo:back()}).then(function(r){if(r&&r.error&&/already|registered|exists/i.test(r.error.message||""))return sb.auth.signInWithOtp({email:email,options:{emailRedirectTo:back(),shouldCreateUser:false}});return r;});   /* confirm it and the guest account becomes yours */
    return sb.auth.signInWithOtp({email:email,options:{emailRedirectTo:back()}});}
  function signOut(){if(!sb)return Promise.resolve();try{localStorage.removeItem("uk_acct_seen");}catch(e){}return sb.auth.signOut().then(function(){return sb.auth.signInAnonymously();});}
  start();
  return{info:info,on:function(f){listeners.push(f);f(info());},signIn:signIn,emailLink:emailLink,signOut:signOut,save:function(){push(true);},client:function(){return sb;}};
})();
