/* Nightly sweep: plays every mini game with bots, checks the performer's view online, runs the balance sim, and writes a report.
   Usage (repo root):  node tools/sweep/sweep.js [outDir] [--quick] [--skip=practice,perf,balance,watch]
   Needs: Playwright (NODE_PATH with playwright), Python 3 + Pillow for the contact sheets. Starts its own server on port 8099.
   Output: outDir/report.md, outDir/sheet-*.png (contact sheets), outDir/shots/*.png, outDir/data.json */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'..','..'),OUT=path.resolve(process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'/tmp/uk-sweep');
const QUICK=process.argv.includes('--quick'),SKIP=((process.argv.find(a=>a.startsWith('--skip='))||'').slice(7)).split(',').filter(Boolean);
const PW=require(require.resolve('playwright',{paths:[process.env.NODE_PATH||'','/opt/npm-tools/node_modules'].filter(Boolean)}));
const WS=require(require.resolve('ws',{paths:[process.env.NODE_PATH||'','/opt/npm-tools/node_modules',ROOT].filter(Boolean)}));
const PORT=8099,wait=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});
const R={started:new Date().toISOString(),version:null,practice:[],perf:[],balance:null,watch:null,notes:[]};
const MERGE=(process.argv.find(a=>a.startsWith('--merge='))||'').slice(8);   /* --merge=dir: keep the parts skipped this time from that earlier run (and its screenshots) */
try{R.version=(fs.readFileSync(path.join(ROOT,'venue.html'),'utf8').match(/1\.82\.\d+/)||[])[0];}catch(e){}

/* every mode the practice menu can start, and how to start it */
const MODES=['step','aim','keys','keys4','free','mosh','skate','ice','keepy','kart','walk','pipe','ski','ctf','kflag','ksoc','fish','pond','dungeon','sweep','boats','swim','run','ball','dragon','push'];
const PERF_MODES=['step','aim','keys','keys4','mosh','skate','keepy','kart','walk','pipe','ski','ctf','kflag','ksoc','fish','pond','dungeon','sweep','boats','swim','run','ball','dragon','push'];

async function browser(){return PW.chromium.launch({args:['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessChecks']});}
async function page(b,vp,mobile,q){
  const ctx=await b.newContext({viewport:vp,hasTouch:!!mobile,isMobile:!!mobile,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push('pageerror: '+e.message.slice(0,240)));
  p.on('console',m=>{if(m.type()==='error'){const t=m.text();if(!/Failed to load resource|ERR_|net::|favicon|WebSocket|relay server|navigator.vibrate/i.test(t))errs.push('console: '+t.slice(0,240));}});
  await p.addInitScript(()=>{window.Tone=(function mk(){return new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:mk(),apply:()=>mk(),construct:()=>mk()})})();
    window.__gp={b:new Array(17).fill(0),a:[0,0,0,0]};navigator.getGamepads=function(){return [{id:"Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)",index:0,connected:true,mapping:"standard",timestamp:performance.now(),buttons:__gp.b.map(v=>({pressed:v>0.5,touched:v>0.5,value:v})),axes:__gp.a.slice()}];};});
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host==='uk.test'){if(u.pathname.endsWith('/songs/list.json'))return r.fulfill({contentType:'application/json',body:JSON.stringify(fs.existsSync(path.join(ROOT,'songs'))?fs.readdirSync(path.join(ROOT,'songs')).filter(f=>/\.mp3$/.test(f)):[])});return r.fulfill({path:path.join(ROOT,decodeURIComponent(u.pathname))}).catch(()=>r.abort());}r.abort();});
  await p.goto('http://uk.test/venue.html'+q);await wait(2500);return {p,errs,ctx};}

/* ---------- 1. practice: start each game with bots, play a little, screenshot, stop ---------- */
async function practice(){
  const b=await browser();
  for(const [tag,vp,mob] of [['desktop',{width:1280,height:720},false],['phone',{width:390,height:844},true]]){
    const {p,errs}=await page(b,vp,mob,'?practice&t=1');
    for(const m of MODES){const e0=errs.length,t0=Date.now();let state=null,err=null;
      try{
        await p.evaluate(m=>{window.__testPos=0;if(m==='ksoc'){window.ukKsocTest(5);}else if(m==='kflag'){window.__testKflag=1;window.__testMode='ctf';window.ukWalkTest(5);window.__testKflag=0;}else if(m==='ice'){window.ukIceTest(5);}else if(m==='push'){window.ukPushTest(5);}else{window.__testMode=m;window.ukWalkTest(5);}setTimeout(()=>document.body.classList.remove('pr-open'),400);},m);
        await wait(QUICK?3500:6000);
        /* a bit of play: the stick, the face buttons, the arrows */
        await p.evaluate(()=>{__gp.a[0]=1;});await wait(500);await p.evaluate(()=>{__gp.a[0]=0;__gp.a[1]=-1;});await wait(400);await p.evaluate(()=>{__gp.a[1]=0;});
        for(const k of ['ArrowLeft','ArrowDown','ArrowUp','ArrowRight','Space']){await p.keyboard.press(k).catch(()=>{});await wait(150);}
        for(const bt of [0,2,1]){await p.evaluate(i=>__gp.b[i]=1,bt);await wait(120);await p.evaluate(i=>__gp.b[i]=0,bt);await wait(150);}
        await wait(QUICK?1200:2500);
        state=await p.evaluate(()=>({game:document.body.getAttribute('data-game')||'',cls:document.body.className.slice(0,160),
          menuShown:['bagBtn','stageBtn','heroBtn','shopBtn'].filter(i=>{var e=document.getElementById(i);return e&&getComputedStyle(e).display!=='none'&&e.offsetParent;}),
          canvases:[...document.querySelectorAll('canvas')].filter(c=>c.offsetParent&&c.width>100&&getComputedStyle(c).display!=='none').length}));
        await p.screenshot({path:path.join(OUT,'shots',`${tag}-${m}.png`)});
        await p.evaluate(()=>{try{window.ukEndRoundTest&&window.ukEndRoundTest();}catch(e){}});await wait(2200);
        const res=await p.evaluate(()=>{var r=document.getElementById('roundBox');return r?r.innerText.slice(0,400):'';});state.result=res;
        await p.screenshot({path:path.join(OUT,'shots',`${tag}-${m}-result.png`)});
        await p.evaluate(()=>{try{window.ukPracticeStop&&window.ukPracticeStop();}catch(e){}});await wait(1500);
      }catch(e){err=String(e.message||e).slice(0,240);}
      R.practice.push({view:tag,mode:m,ms:Date.now()-t0,errors:errs.slice(e0),fail:err,state});
      process.stdout.write(`practice ${tag} ${m} ${errs.length-e0?'ERR':err?'FAIL':'ok'}\n`);}
    await p.context().close();}
  await b.close();}

/* ---------- 2. the performer (Performer ON, on stage) sees every game, online against the local server ---------- */
async function perf(){
  const b=await browser();
  for(const m of PERF_MODES){let res={mode:m};try{
    const h=new WS('ws://localhost:'+PORT);let code=null;const ids=[];h.on('message',d=>{const x=JSON.parse(d);if(x.type==='room-created')code=x.room;if(x.type==='viewer-join'&&!x.bot)ids.push(x.id);});
    await new Promise((ok,no)=>{h.on('open',ok);h.on('error',no);});h.send(JSON.stringify({type:'create-room',name:'Host'}));await wait(700);
    const {p,errs,ctx}=await page(b,{width:1280,height:720},false,'?room='+code+'&ws='+encodeURIComponent('ws://localhost:'+PORT));
    await p.evaluate(()=>{var n=document.getElementById('inName');if(n){n.value='Sweep';n.dispatchEvent(new Event('input'));}var e=document.getElementById('enterBtn');if(e)e.click();});await wait(3500);
    const fk=[];for(const nm of ['Nyx','Sable']){const w=new WS('ws://localhost:'+PORT);await new Promise(r=>w.on('open',r));w.send(JSON.stringify({type:'join-room',room:code,name:nm,color:'#3CCB8A'}));fk.push(w);}
    await wait(800);h.send(JSON.stringify({type:'perf-host',on:1,vid:ids[0]}));await wait(800);
    const beats=[];for(let i=0;i<120;i++)beats.push(i*500);
    h.send(JSON.stringify({type:'round-start',mode:m==='kflag'||m==='ksoc'?'ctf':m,kflag:m==='kflag'||m==='ksoc',ksoc:m==='ksoc',chart:{bpm:120,beats,steps:beats.slice(4).map((t,i)=>[t,1<<(i%4)]),dur:60000},countdown:3000,title:'Sweep'}));
    const team=m==='ctf'||m==='kflag'||m==='ksoc';await wait(team?19000:3500);h.send(JSON.stringify({type:'round-play'}));   /* team games: two people in the room means the 15 s team pick comes first */
    const sc=[0,0];const iv=setInterval(()=>fk.forEach((w,i)=>{sc[i]+=Math.round(Math.random()*(i?260:200));try{w.send(JSON.stringify({type:'score',s:sc[i]}));w.send(JSON.stringify({type:'lane',l:Math.floor(Math.random()*4),j:Math.floor(Math.random()*4),c:5}));}catch(e){}}),600);
    await wait(8000);
    res=Object.assign(res,await p.evaluate(()=>({view:!!document.getElementById('perfView'),ride:document.body.classList.contains('pu-ride'),stage:(function(){var g=document.getElementById('gStage');return !!g&&getComputedStyle(g).display!=='none';})()})));
    const fr=p.frames().find(f=>/watch=/.test(f.url()));if(fr)res.board=await fr.evaluate(()=>!!document.getElementById('tvb')&&document.getElementById('tvb').innerText.length>0).catch(()=>null);
    await p.screenshot({path:path.join(OUT,'shots',`perf-${m}.png`)});
    res.ok=m==='push'?res.ride:res.view;res.errors=errs.slice();clearInterval(iv);fk.forEach(w=>w.close());h.close();await ctx.close();
  }catch(e){res.fail=String(e.message||e).slice(0,240);}
  R.perf.push(res);process.stdout.write(`perf ${m} ${res.ok?'ok':'FAIL'}\n`);}
  await b.close();}

/* ---------- 3. balance: the hero DPS/HPS sim (art.js rules), flagged against each role's median ---------- */
function balance(){
  const out=cp.execFileSync('node',[path.join(ROOT,'tools','dps-sim.js')],{cwd:ROOT,maxBuffer:64e6,timeout:600000}).toString();
  const d=JSON.parse(out),rows=[],byRole={};
  for(const k in d){const h=d[k],r={id:k,name:h.name,role:h.role,hp:h.hp,guess:!!h.guessCad,dps:Math.round(h.weapon&&h.weapon.dps||0),hps:Math.round(h.weaponHeal&&h.weaponHeal.hps||0)};rows.push(r);(byRole[r.role]=byRole[r.role]||[]).push(r);}
  const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0;};
  for(const role in byRole){const md=med(byRole[role].map(r=>r.dps)),mh=med(byRole[role].map(r=>r.hps));byRole[role].forEach(r=>{r.dpsVsRole=md?Math.round(100*r.dps/md):100;r.hpsVsRole=mh?Math.round(100*r.hps/mh):null;
    if(r.dpsVsRole>=130)r.flag=(r.flag?r.flag+'; ':'')+'damage high for '+role;if(r.dpsVsRole<=75)r.flag=(r.flag?r.flag+'; ':'')+'damage low for '+role;if(mh&&r.hpsVsRole!==null&&r.hpsVsRole<=70)r.flag=(r.flag?r.flag+'; ':'')+'healing low for '+role;});}
  const tankMax=Math.max(...rows.filter(r=>/tank/i.test(r.role)).map(r=>r.dps)),dpsMed=med(rows.filter(r=>/damage/i.test(r.role)).map(r=>r.dps));
  if(tankMax>dpsMed)R.notes.push(`A tank out-damages the median damage hero (${tankMax} vs ${dpsMed} DPS).`);
  R.balance=rows;}

/* ---------- 4. bot matches: Beat Battle and Soccer Kart with hard bots, wins by side and by hero ---------- */
async function watch(){
  const b=await browser();const {p,errs}=await page(b,{width:1280,height:720},false,'?practice&t=1');R.watch={};
  for(const game of ['push','ksoc']){const mins=QUICK?3:8;
    await p.evaluate(([g,m])=>window.ukWatch({game:g,lv:2,mins:m,len:60000}),[game,mins]);const tEnd=Date.now()+mins*60000+20000;let last=null;
    while(Date.now()<tEnd){await wait(10000);const st=await p.evaluate(()=>window.ukWatchState&&window.ukWatchState()).catch(()=>null);if(st)last=st;else if(last)break;}   /* the watch ends itself when time's up: keep the last state */
    R.watch[game]=last;await p.evaluate(()=>window.ukWatchEnd&&window.ukWatchEnd());await wait(2000);
    process.stdout.write(`watch ${game} ${JSON.stringify(R.watch[game]&&R.watch[game].wins)}\n`);}
  R.watch.errors=errs.slice();await b.close();}

/* ---------- the report ---------- */
function report(){
  const L=[];const P=R.practice,bad=P.filter(x=>x.errors.length||x.fail),menu=P.filter(x=>x.state&&x.state.menuShown&&x.state.menuShown.length),noGame=P.filter(x=>x.state&&!x.state.game&&x.mode!=='free');
  const perfBad=R.perf.filter(x=>!x.ok||x.fail||(x.errors&&x.errors.length));
  L.push(`# Unholy Keys sweep · ${R.version||''} · ${R.started.slice(0,16).replace('T',' ')} UTC`,'');
  L.push('## Summary');
  L.push(`- Practice: ${P.length} runs (${MODES.length} games × desktop + phone), **${bad.length} with errors**, ${noGame.length} where the game didn't start, ${menu.length} with menu buttons showing in the game.`);
  if(R.perf.length)L.push(`- Performer view online: ${R.perf.length} games, **${perfBad.length} problems**.`);
  if(R.balance)L.push(`- Balance: ${R.balance.filter(r=>r.flag).length} heroes flagged.`);
  if(R.watch&&R.watch.push)L.push(`- Bot matches: Beat Battle red ${R.watch.push.wins[0]} / blue ${R.watch.push.wins[1]}${R.watch.push.wins[2]?' / draw '+R.watch.push.wins[2]:''}; Soccer Kart red ${(R.watch.ksoc||{wins:[0,0]}).wins[0]} / blue ${(R.watch.ksoc||{wins:[0,0]}).wins[1]}.`);
  R.notes.forEach(n=>L.push('- '+n));L.push('');
  if(bad.length||noGame.length||menu.length){L.push('## Practice problems');bad.forEach(x=>L.push(`- **${x.mode}** (${x.view}): ${x.fail?'FAILED '+x.fail:''} ${x.errors.slice(0,3).join(' | ')}`));noGame.forEach(x=>L.push(`- **${x.mode}** (${x.view}): no game started (body has no data-game)`));menu.forEach(x=>L.push(`- **${x.mode}** (${x.view}): menu buttons showing: ${x.state.menuShown.join(', ')}`));L.push('');}
  if(perfBad.length){L.push('## Performer view problems');perfBad.forEach(x=>L.push(`- **${x.mode}**: ${x.fail||''} view=${x.view} ride=${x.ride} board=${x.board} ${(x.errors||[]).slice(0,2).join(' | ')}`));L.push('');}
  if(R.balance){L.push('## Balance (weapon only, 20 s on a dummy)','','| Hero | Role | HP | DPS | vs role | HPS | Flag |','|---|---|---|---|---|---|---|');
    R.balance.slice().sort((a,b)=>a.role.localeCompare(b.role)||b.dps-a.dps).forEach(r=>L.push(`| ${r.name}${r.guess?' *':''} | ${r.role} | ${r.hp} | ${r.dps} | ${r.dpsVsRole}% | ${r.hps||''} | ${r.flag||''} |`));if(R.balance.some(r=>r.guess))L.push('','\\* newer hero: the sim guesses its attack speed (450 ms), so treat its numbers as rough.');L.push('');}
  if(R.watch&&R.watch.push&&R.watch.push.tally){L.push('## Beat Battle bot matches: hero win rates','','| Hero | Games | Wins | Win % |','|---|---|---|---|');const t=R.watch.push.tally;Object.keys(t).map(k=>[k,t[k]]).sort((a,b)=>(b[1].w/(b[1].g||1))-(a[1].w/(a[1].g||1))).forEach(([k,v])=>L.push(`| ${k} | ${v.g||0} | ${v.w||0} | ${v.g?Math.round(100*v.w/v.g):0}% |`));L.push('');}
  L.push('## Every game (result box text)');P.filter(x=>x.view==='desktop').forEach(x=>L.push(`- ${x.mode}: ${(x.state&&x.state.result||'').replace(/\n/g,' · ').slice(0,160)}`));
  L.push('','Screenshots: sheet-desktop.png, sheet-phone.png, sheet-perf.png (contact sheets), shots/ (full size).');
  fs.writeFileSync(path.join(OUT,'report.md'),L.join('\n'));fs.writeFileSync(path.join(OUT,'data.json'),JSON.stringify(R,null,1));
  try{cp.execFileSync('python3',[path.join(__dirname,'sheet.py'),OUT],{stdio:'inherit'});}catch(e){console.log('contact sheets skipped:',e.message);}}

(async()=>{
  const srv=cp.spawn('node',[path.join(ROOT,'server','server.js')],{cwd:ROOT,env:Object.assign({},process.env,{PORT:String(PORT)}),stdio:['ignore','ignore','ignore'],detached:true});await wait(2000);
  if(MERGE){try{const old=JSON.parse(fs.readFileSync(path.join(MERGE,'data.json'),'utf8'));['practice','perf','balance','watch'].forEach(k=>{if(SKIP.includes(k)&&old[k])R[k]=old[k];});(old.notes||[]).forEach(n=>R.notes.push(n));fs.readdirSync(path.join(MERGE,'shots')).forEach(f=>{const dst=path.join(OUT,'shots',f);if(!fs.existsSync(dst))fs.copyFileSync(path.join(MERGE,'shots',f),dst);});}catch(e){R.notes.push('Merge failed: '+e.message);}}
  try{
    if(!SKIP.includes('balance'))try{balance();console.log('balance done');}catch(e){R.notes.push('Balance sim failed: '+String(e.message).slice(0,200));}
    if(!SKIP.includes('practice'))await practice();
    if(!SKIP.includes('perf'))await perf();
    if(!SKIP.includes('watch'))try{await watch();}catch(e){R.notes.push('Bot matches failed: '+String(e.message).slice(0,200));}
  }finally{report();try{process.kill(-srv.pid);}catch(e){}}
  console.log('report:',path.join(OUT,'report.md'));process.exit(0);})();
