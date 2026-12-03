/* CHIP: chiptune instruments built the way the old sound chips worked.
   - Waves: NES pulse at 12.5 / 25 / 50 / 75% duty, the NES 4-bit stepped triangle (32 steps, the buzzy one),
     Game Boy style 4-bit wavetables (32 samples), plus saw / sine for the 16-bit (FM) and SID-style sounds.
   - Noise: the NES 15-bit LFSR, long mode (bit 0 xor bit 1, 32767 steps: hiss) and short mode (bit 0 xor bit 6,
     93 steps: metallic, nearly pitched), clocked at the NES noise rates (1.789773 MHz / period).
   - Tracker-style macros stepped at 60 frames a second, like FamiTracker instruments: volume (0-15), arpeggio,
     pitch, duty and a pitch sweep, each with a loop point while the key is held and a release part.
   Every instrument is a list of layers (one layer = one chip channel); drum and sound effect kits map each key of
   the octave to its own sound. Loaded after Tone.js; index.html calls CHIP.voice(def, note, dest). */
var CHIP=(function(){
  var FR=60,NESCLK=1789773,waveCache={},noiseBuf={},voices=[],timer=null;
  function ctx(){return Tone.getContext().rawContext;}
  /* ---- waves ---- */
  function tableWave(key,fn){   /* fn(phase 0..1) -> -1..1, turned into a PeriodicWave (the browser band-limits it) */
    if(waveCache[key])return waveCache[key];var N=2048,H=96,x=new Float32Array(N),re=new Float32Array(H),im=new Float32Array(H),i,n;
    for(i=0;i<N;i++)x[i]=fn(i/N);
    for(n=1;n<H;n++){var c=0,s=0;for(i=0;i<N;i++){var a=2*Math.PI*n*i/N;c+=x[i]*Math.cos(a);s+=x[i]*Math.sin(a);}re[n]=c*2/N;im[n]=s*2/N;}
    return(waveCache[key]=ctx().createPeriodicWave(re,im));}
  function steps(arr){return function(ph){var v=arr[Math.floor(ph*arr.length)%arr.length];return v/7.5-1;};}   /* a 4-bit (0-15) table */
  function q4(fn){var a=[];for(var i=0;i<32;i++)a.push(Math.max(0,Math.min(15,Math.round(7.5+7.5*fn(i/32)))));return a;}
  var NESTRI=[15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
  var TABLES={
    p12:function(ph){return ph<0.125?1:-1;},p25:function(ph){return ph<0.25?1:-1;},p50:function(ph){return ph<0.5?1:-1;},p75:function(ph){return ph<0.75?1:-1;},
    tri:steps(NESTRI),
    gbsin:steps(q4(function(p){return Math.sin(2*Math.PI*p);})),
    gbsaw:steps(q4(function(p){return 1-2*p;})),
    gborg:steps(q4(function(p){var w=2*Math.PI*p;return(Math.sin(w)+0.5*Math.sin(2*w)+0.33*Math.sin(3*w)+0.25*Math.sin(4*w))/1.6;})),
    gbvox:steps(q4(function(p){var w=2*Math.PI*p;return(Math.sin(w)+0.7*Math.sin(3*w)+0.45*Math.sin(5*w)+0.2*Math.sin(7*w))/1.7;})),
    gbbass:steps([0,4,8,11,13,14,15,15,15,14,13,12,10,8,6,4,3,2,1,1,0,0,0,0,1,1,2,2,1,1,0,0]),
    saw:function(ph){return 1-2*ph;},sine:function(ph){return Math.sin(2*Math.PI*ph);},sqr:function(ph){return ph<0.5?1:-1;}
  };
  /* smooth pulse-width sweep: 16 widths between 6% and 50% */
  for(var pw=0;pw<16;pw++)(function(k){var d=0.06+0.44*k/15;TABLES["pw"+k]=function(ph){return ph<d?1:-1;};})(pw);
  function wave(key){return tableWave(key,TABLES[key]||TABLES.p50);}
  /* ---- noise: the NES shift register ---- */
  function noise(mode){if(noiseBuf[mode])return noiseBuf[mode];var len=mode==="short"?93*64:32767,b=ctx().createBuffer(1,len,44100),d=b.getChannelData(0),r=1;
    for(var i=0;i<len;i++){var fb=(r&1)^((mode==="short"?(r>>6):(r>>1))&1);r=(r>>1)|(fb<<14);d[i]=(r&1)?-1:1;}
    return(noiseBuf[mode]=b);}
  function nesRate(p){return NESCLK/p;}   /* steps a second for an NES noise period */
  var NP=[4,8,16,32,64,96,128,160,202,254,380,508,762,1016,2034,4068];
  /* ---- macro helpers ---- */
  function at(seq,f,loop){if(!seq||!seq.length)return null;if(f<seq.length)return seq[f];if(loop===undefined||loop===null)return seq[seq.length-1];var L=seq.length-loop;return seq[loop+((f-loop)%L)];}
  /* ---- a playing voice ---- */
  function voice(def,noteName,dest){var c=ctx(),midi=Math.round(Tone.Frequency(noteName).toMidi()),D=def;
    if(def.kit){D=def.kit[((midi%12)+12)%12]||def.kit[0];}
    var base=440*Math.pow(2,(midi-69)/12),out=c.createGain(),lv=D.gain!==undefined?D.gain:(def.gain!==undefined?def.gain:0.3),node=out;out.gain.value=lv;
    var tail=out;if(D.echo||def.echo){var E=D.echo||def.echo,dl=c.createDelay(1),fbk=c.createGain(),wet=c.createGain(),sum=c.createGain();dl.delayTime.value=E.t;fbk.gain.value=E.fb;wet.gain.value=E.mix;
      out.connect(sum);out.connect(dl);dl.connect(fbk);fbk.connect(dl);dl.connect(wet);wet.connect(sum);tail=sum;}
    try{Tone.connect(tail,dest);}catch(e){tail.connect(c.destination);}
    var V={layers:[],held:true,done:false,t0:c.currentTime,out:out,tail:tail,f:0};
    (D.layers||[D]).forEach(function(L){var o,src,g=c.createGain(),lay={L:L,g:g,f:0,rf:-1,sw:0,last:null,done:false};g.gain.value=0;
      var f0=(L.f||base*Math.pow(2,(L.oct||0)))*Math.pow(2,(L.semi||0)/12);lay.f0=f0;
      if(L.n){src=c.createBufferSource();src.buffer=noise(L.n);src.loop=true;lay.rate0=L.nr||(L.np!==undefined?nesRate(NP[L.np]):f0*(L.nk||64));src.playbackRate.value=Math.min(64,lay.rate0/44100);lay.noise=src;}
      else{o=c.createOscillator();o.setPeriodicWave(wave(at(L.duty,0,L.dl)||L.w||"p50"));o.frequency.value=f0;lay.osc=o;src=o;
        if(L.vib){var lfo=c.createOscillator(),ld=c.createGain();lfo.frequency.value=L.vib[2];ld.gain.value=0;lfo.connect(ld);ld.connect(o.detune);lfo.start();lay.lfo=lfo;lay.ld=ld;}
        if(L.fm){var m=c.createOscillator(),mg=c.createGain();m.type=L.fm.w||"sine";m.frequency.value=f0*L.fm.ratio;var pk=f0*L.fm.ratio*L.fm.index;mg.gain.setValueAtTime(pk,c.currentTime);mg.gain.setTargetAtTime(pk*(L.fm.sus||0),c.currentTime+0.005,L.fm.decay||0.2);m.connect(mg);mg.connect(o.frequency);m.start();lay.mod=m;lay.mg=mg;}}
      var chain=g;if(L.flt){var bq=c.createBiquadFilter();bq.type=L.flt.t||"lowpass";bq.Q.value=L.flt.q||1;bq.frequency.setValueAtTime(L.flt.f0,c.currentTime);bq.frequency.exponentialRampToValueAtTime(Math.max(20,L.flt.f1),c.currentTime+(L.flt.ms||300)/1000);g.connect(bq);chain=bq;lay.bq=bq;}
      src.connect(g);chain.connect(out);src.start();
      if(L.env){var A=L.env,t=c.currentTime,pkv=(L.g||1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pkv,t+Math.max(0.002,A.a));g.gain.setTargetAtTime(pkv*A.s,t+A.a,Math.max(0.01,A.d/3));}
      V.layers.push(lay);});
    step(V);voices.push(V);if(!timer)timer=setInterval(tick,1000/FR);
    return{atk:function(){},rel:function(){release(V);},ar:function(dur){var s=1;try{s=Tone.Time(dur).toSeconds();}catch(e){s=+dur||0.2;}setTimeout(function(){release(V);},Math.max(30,s*1000));},kill:function(){stop(V);},setEnv:function(){}};}
  function release(V){if(!V.held)return;V.held=false;var c=ctx(),t=c.currentTime;V.layers.forEach(function(lay){var L=lay.L;lay.rf=0;
      if(L.env){lay.g.gain.cancelScheduledValues(t);lay.g.gain.setValueAtTime(lay.g.gain.value,t);lay.g.gain.setTargetAtTime(0,t,Math.max(0.01,L.env.r/3));lay.endAt=t+L.env.r*1.5;}
      else if(!L.vr&&!L.oneshot){lay.g.gain.cancelScheduledValues(t);lay.g.gain.setValueAtTime(lay.g.gain.value,t);lay.g.gain.linearRampToValueAtTime(0,t+0.04);lay.endAt=t+0.05;}});}
  function stop(V){if(V.done)return;V.done=true;V.layers.forEach(function(lay){try{(lay.osc||lay.noise).stop();}catch(e){}try{lay.lfo&&lay.lfo.stop();}catch(e){}try{lay.mod&&lay.mod.stop();}catch(e){}});
    setTimeout(function(){try{V.tail.disconnect();}catch(e){}try{V.out.disconnect();}catch(e){}},50);}
  function step(V){var c=ctx(),t=c.currentTime,all=true;
    V.layers.forEach(function(lay){if(lay.done)return;var L=lay.L,f=lay.f;
      if(lay.endAt){if(t>=lay.endAt){lay.done=true;}else all=false;lay.f++;return;}
      /* volume */
      if(!L.env){var vol;if(lay.rf>=0&&L.vr){vol=at(L.vr,lay.rf,null);lay.rf++;if(lay.rf>=L.vr.length&&vol<=0){lay.done=true;}}else vol=at(L.v||[15],f,V.held?L.vl:null);
        if(lay.rf<0&&!V.held&&L.oneshot){/* one-shots play out */}
        var gv=(vol===null?15:vol)/15*(L.g||1);if(gv!==lay.last){lay.g.gain.setValueAtTime(gv,t);lay.last=gv;}
        if(L.v&&L.vl===undefined&&f>=L.v.length-1&&(L.v[L.v.length-1]||0)<=0){lay.done=true;}}
      /* pitch: arpeggio + pitch macro + sweep + vibrato depth */
      var semis=(at(L.a,f,L.al)||0)+(at(L.p,f,L.pl)||0)+lay.sw;if(L.sw)lay.sw+=L.sw;if(L.swMax!==undefined&&Math.abs(lay.sw)>Math.abs(L.swMax))lay.sw=L.swMax;
      if(L.slide&&f<L.slide[1])semis+=L.slide[0]*(1-f/L.slide[1]);
      if(lay.osc){lay.osc.detune.setValueAtTime(semis*100,t);var dk=at(L.duty,f,L.dl);if(dk&&dk!==lay.dk){lay.osc.setPeriodicWave(wave(dk));lay.dk=dk;}
        if(lay.ld)lay.ld.gain.setValueAtTime(f>=L.vib[0]?L.vib[1]*Math.min(1,(f-L.vib[0])/8):0,t);}
      else if(lay.noise){var np=at(L.npseq,f,L.npl),r=np!==null?nesRate(NP[np]):lay.rate0*Math.pow(2,semis/12);lay.noise.playbackRate.setValueAtTime(Math.min(64,Math.max(0.001,r/44100)),t);}
      lay.f++;if(!lay.done)all=false;});
    V.f++;if(all||V.f>FR*20&&!V.held)stop(V);}
  function tick(){for(var i=voices.length-1;i>=0;i--){var V=voices[i];if(V.done){voices.splice(i,1);continue;}try{step(V);}catch(e){stop(V);voices.splice(i,1);}}if(!voices.length){clearInterval(timer);timer=null;}}
  /* ---- the instruments ---- */
  function dec(a,b,n){var o=[];for(var i=0;i<n;i++)o.push(Math.round(a+(b-a)*i/(n-1)));return o;}
  function rep(arr,n){var o=[];for(var i=0;i<n;i++)o=o.concat(arr);return o;}
  var HOLD=function(v){return{v:v,vl:v.length-1};};
  var P=function(w,o){return Object.assign({w:w,v:[15,14,13,12,11,11,10],vl:6,vr:dec(9,0,6)},o||{});};
  var PW=[];for(var k=0;k<16;k++)PW.push("pw"+k);for(k=14;k>0;k--)PW.push("pw"+k);
  var LIST=[
    /* leads */
    {id:"chip8-p12",l:"Pulse 12.5% Lead",cat:"lead",d:"Thin, nasal NES pulse",layers:[P("p12")],gain:0.34},
    {id:"chip8-p25",l:"Pulse 25% Lead",cat:"lead",d:"The classic NES lead",layers:[P("p25")],gain:0.24},
    {id:"chip8-p50",l:"Square 50% Lead",cat:"lead",d:"Round, hollow square",layers:[P("p50")],gain:0.17},
    {id:"chip8-duty",l:"Duty Cycle Lead",cat:"lead",d:"Steps 12.5 → 25 → 50% as it plays",layers:[P("p12",{duty:["p12","p12","p12","p25","p25","p25","p50","p50","p25","p25"],dl:3})],gain:0.23},
    {id:"chip8-pwm",l:"PWM Lead",cat:"lead",d:"Sweeping pulse width, chorus-like (SID style)",layers:[P("pw0",{duty:PW,dl:0})],gain:0.22},
    {id:"chip8-vib",l:"Vibrato Lead",cat:"lead",d:"Vibrato fades in on held notes",layers:[P("p25",{vib:[14,28,6]})],gain:0.24},
    {id:"chip8-slide",l:"Slide Lead",cat:"lead",d:"Slides up into every note",layers:[P("p25",{slide:[-3,6],vib:[24,22,6]})],gain:0.24},
    {id:"chip8-echo",l:"Echo Lead",cat:"lead",d:"Lead with the old fake-echo trick",layers:[P("p50",{v:[15,13,11,10,9,9,8],vl:6})],gain:0.17,echo:{t:0.19,fb:0.38,mix:0.45}},
    {id:"chip8-pluck",l:"Pluck Lead",cat:"lead",d:"Sharp hit that dies away",layers:[{w:"p25",v:dec(15,0,22),oneshot:true}],gain:0.25},
    {id:"chip8-blip",l:"Staccato Blip",cat:"lead",d:"Short, punchy notes",layers:[{w:"p50",v:[15,12,8,4,0],oneshot:true}],gain:0.2},
    {id:"chip8-gblead",l:"Handheld Lead",cat:"lead",d:"Soft Game Boy style wave lead",layers:[{w:"gbsin",v:[15,15,14,13,12,12],vl:5,vr:dec(10,0,8),vib:[20,18,5]}],gain:0.24},
    {id:"chip8-oct",l:"Octave Lead",cat:"lead",d:"Two pulses an octave apart, big and bright",layers:[P("p25"),P("p50",{oct:-1,g:0.7})],gain:0.18},
    {id:"chip8-detune",l:"Detuned Duo",cat:"lead",d:"Two pulses a hair apart, a wide wobble",layers:[P("p25"),P("p25",{p:[0.12],g:0.8})],gain:0.18},
    /* chords and arpeggios (one channel faking a chord, the 60 Hz way) */
    {id:"chip8-arpM",l:"Major Arp",cat:"arp",d:"Fast 0-4-7 arpeggio: a major chord on one key",layers:[P("p25",{a:[0,0,4,4,7,7],al:0})],gain:0.22},
    {id:"chip8-arpm",l:"Minor Arp",cat:"arp",d:"Fast 0-3-7 arpeggio: a minor chord",layers:[P("p25",{a:[0,0,3,3,7,7],al:0})],gain:0.22},
    {id:"chip8-arp7",l:"Seventh Arp",cat:"arp",d:"0-4-7-10 dominant seventh",layers:[P("p25",{a:[0,0,4,4,7,7,10,10],al:0})],gain:0.22},
    {id:"chip8-arpsus",l:"Sus Arp",cat:"arp",d:"0-5-7 suspended",layers:[P("p50",{a:[0,0,5,5,7,7],al:0})],gain:0.16},
    {id:"chip8-arppow",l:"Power Arp",cat:"arp",d:"0-7-12 power chord",layers:[P("p12",{a:[0,0,7,7,12,12],al:0})],gain:0.32},
    {id:"chip8-arpoct",l:"Octave Arp",cat:"arp",d:"Flips between the note and its octave",layers:[P("p50",{a:[0,0,12,12],al:0})],gain:0.16},
    {id:"chip8-trill",l:"Trill",cat:"arp",d:"Rapid note and the one above",layers:[P("p25",{a:[0,0,0,2,2,2],al:0})],gain:0.22},
    {id:"chip8-arpslow",l:"Slow Arp Up",cat:"arp",d:"Climbs 0-4-7-12 one step at a time",layers:[P("p25",{a:rep([0],6).concat(rep([4],6),rep([7],6),rep([12],6)),al:0})],gain:0.22},
    /* bass and wave channels */
    {id:"chip8-tri",l:"Triangle Bass",cat:"bass",d:"The NES 4-bit stepped triangle",layers:[{w:"tri",v:[15],vl:0,vr:[0]}],gain:0.32},
    {id:"chip8-trikick",l:"Triangle Kick Bass",cat:"bass",d:"Triangle bass with a punchy drop at the start",layers:[{w:"tri",v:[15],vl:0,vr:[0],p:[12,7,3,1,0]}],gain:0.32},
    {id:"chip8-pbass",l:"Pulse Bass",cat:"bass",d:"Growly 25% pulse, an octave down",layers:[P("p25",{oct:-1,v:[15,13,12,11,10],vl:4})],gain:0.24},
    {id:"chip8-gbbass",l:"Handheld Bass",cat:"bass",d:"Game Boy wave-channel bass",layers:[{w:"gbbass",v:[15],vl:0,vr:dec(8,0,4),oct:-1}],gain:0.3},
    {id:"chip8-sawbass",l:"SID Saw Bass",cat:"bass",d:"Saw through a closing filter (C64 style)",layers:[{w:"saw",v:[15],vl:0,vr:dec(10,0,5),oct:-1,flt:{f0:2400,f1:280,ms:260,q:6}}],gain:0.3},
    {id:"chip8-fmbass",l:"FM Bass",cat:"bass",d:"Punchy 16-bit FM slap",layers:[{w:"sine",env:{a:0.002,d:0.25,s:0.55,r:0.12},oct:-1,fm:{ratio:1,index:4.5,decay:0.09,sus:0.25}}],gain:0.38},
    {id:"chip8-organ",l:"Wave Organ",cat:"bass",d:"4-bit wavetable organ",layers:[{w:"gborg",v:[15],vl:0,vr:dec(8,0,5)}],gain:0.24},
    {id:"chip8-vox",l:"Wave Vox",cat:"bass",d:"4-bit vowel-ish wavetable",layers:[{w:"gbvox",v:[13,15,15,14,14],vl:4,vr:dec(8,0,6),vib:[18,16,5]}],gain:0.24},
    {id:"chip8-gbsaw",l:"Wave Saw",cat:"bass",d:"Buzzy 4-bit saw",layers:[{w:"gbsaw",v:[15],vl:0,vr:dec(9,0,5)}],gain:0.26},
    /* FM and SID */
    {id:"chip8-sid",l:"SID Filter Lead",cat:"fm",d:"Saw with a resonant filter opening",layers:[{w:"saw",v:[15],vl:0,vr:dec(10,0,6),flt:{f0:300,f1:3200,ms:220,q:8},vib:[20,20,5.5]}],gain:0.24},
    {id:"chip8-fmbrass",l:"FM Brass",cat:"fm",d:"16-bit console brass stab",layers:[{w:"sine",env:{a:0.03,d:0.3,s:0.7,r:0.15},fm:{ratio:1,index:3.2,decay:0.25,sus:0.6}}],gain:0.34},
    {id:"chip8-fmep",l:"FM E-Piano",cat:"fm",d:"Glassy FM electric piano",layers:[{w:"sine",env:{a:0.002,d:1.2,s:0.15,r:0.4},fm:{ratio:14,index:0.5,decay:0.15,sus:0.05}},{w:"sine",env:{a:0.002,d:1.0,s:0.2,r:0.4},g:0.8,fm:{ratio:1,index:1.2,decay:0.4,sus:0.2}}],gain:0.3},
    {id:"chip8-fmbell",l:"FM Bell",cat:"fm",d:"Ringing metallic bell",layers:[{w:"sine",env:{a:0.001,d:2.2,s:0,r:0.8},fm:{ratio:3.5,index:5,decay:0.8,sus:0}}],gain:0.3},
    {id:"chip8-fmlead",l:"FM Lead",cat:"fm",d:"Bright 16-bit lead with vibrato",layers:[{w:"sine",env:{a:0.005,d:0.2,s:0.8,r:0.1},vib:[18,22,6],fm:{ratio:2,index:2.2,decay:0.3,sus:0.7}}],gain:0.3},
    {id:"chip8-noisep",l:"Pitched Noise",cat:"fm",d:"NES long-mode noise that follows the key",layers:[{n:"long",nk:48,v:[15,14,12,11,10],vl:4,vr:dec(8,0,5)}],gain:0.24},
    {id:"chip8-metal",l:"Metallic Noise",cat:"fm",d:"NES short-mode noise: buzzy, almost a note",layers:[{n:"short",nk:93,v:[15,14,13,12],vl:3,vr:dec(8,0,5)}],gain:0.22},
    /* drums: one key per drum, any octave */
    {id:"chip8-drums",l:"Chip Drum Kit",cat:"drum",d:"C kick · C# rim · D snare · D# clap · E/F/G toms · F# closed hat · G# pedal hat · A# open hat · A crash · B cowbell",kit:{
      0:{layers:[{w:"tri",f:150,p:[0,-8,-14,-20,-24,-27,-29,-30],v:[15,15,14,12,9,6,3,0],oneshot:true},{n:"long",np:1,v:[10,4,0],oneshot:true,g:0.5}],gain:0.5},
      1:{layers:[{w:"p50",f:1700,v:[15,8,0],oneshot:true},{n:"long",np:0,v:[12,0],oneshot:true,g:0.6}],gain:0.28},
      2:{layers:[{n:"long",np:3,v:[15,13,11,9,7,5,4,3,2,1,0],oneshot:true},{w:"tri",f:190,p:[0,-3,-6],v:[15,10,4,0],oneshot:true}],gain:0.42},
      3:{layers:[{n:"long",np:4,v:[15,0,14,0,15,12,10,8,6,4,3,2,1,0],oneshot:true}],gain:0.36},
      4:{layers:[{w:"tri",f:110,p:[0,-2,-4,-6,-8,-9,-10],v:[15,14,13,11,9,7,5,3,1,0],oneshot:true}],gain:0.48},
      5:{layers:[{w:"tri",f:150,p:[0,-2,-4,-6,-8,-9,-10],v:[15,14,13,11,9,7,5,3,1,0],oneshot:true}],gain:0.46},
      6:{layers:[{n:"short",np:0,v:[13,8,3,0],oneshot:true}],gain:0.22},
      7:{layers:[{w:"tri",f:200,p:[0,-2,-4,-6,-8,-9,-10],v:[15,14,13,11,9,7,5,3,1,0],oneshot:true}],gain:0.44},
      8:{layers:[{n:"short",np:1,v:[10,6,2,0],oneshot:true}],gain:0.2},
      9:{layers:[{n:"long",np:0,v:dec(14,0,48),oneshot:true}],gain:0.24},
      10:{layers:[{n:"short",np:0,v:[13,12,11,10,9,8,7,6,5,4,3,2,2,1,1,0],oneshot:true}],gain:0.22},
      11:{layers:[{w:"p50",f:540,v:[14,12,9,6,4,2,0],oneshot:true},{w:"p50",f:800,v:[14,12,9,6,4,2,0],oneshot:true}],gain:0.2}}},
    /* sound effects: one key per effect */
    {id:"chip8-sfx",l:"Chip Sound FX",cat:"drum",d:"C coin · C# jump · D laser · D# power-up · E 1-up · F hit · F# explosion · G select · G# warp · A falling bomb · A# chime · B rumble",kit:{
      0:{layers:[{w:"p50",f:987.8,a:[0,0,0,0,5],v:[15,15,15,15,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0],oneshot:true}],gain:0.24},
      1:{layers:[{w:"p25",f:300,sw:1.4,v:[15,15,14,14,13,12,11,10,9,8,6,4,2,0],oneshot:true}],gain:0.24},
      2:{layers:[{w:"p12",f:2200,sw:-2.6,v:[15,15,14,13,12,10,8,6,4,2,0],oneshot:true}],gain:0.24},
      3:{layers:[{w:"p25",f:523.25,a:[0,0,4,4,7,7,12,12,4,4,7,7,12,12,16,16,7,7,12,12,16,16,19,19,12,12,16,16,19,19,24,24],v:rep([15],28).concat(dec(14,0,10)),oneshot:true}],gain:0.22},
      4:{layers:[{w:"p50",f:659.25,a:rep([0],4).concat(rep([3],4),rep([12],4),rep([8],4),rep([10],4),rep([15],10)),v:rep([15],26).concat(dec(14,0,10)),oneshot:true}],gain:0.22},
      5:{layers:[{w:"p50",f:520,sw:-1.8,v:[15,14,12,10,7,4,0],oneshot:true},{n:"long",np:5,v:[12,8,4,0],oneshot:true,g:0.7}],gain:0.3},
      6:{layers:[{n:"long",np:8,npseq:[4,5,6,7,8,9,10,11,12,13,14,15],v:dec(15,0,60),oneshot:true}],gain:0.4},
      7:{layers:[{w:"p50",f:1568,v:[15,10,0],oneshot:true}],gain:0.22},
      8:{layers:[{w:"p25",f:1400,sw:-0.5,vib:[0,60,14],v:dec(15,0,50),oneshot:true}],gain:0.22},
      9:{layers:[{w:"tri",f:2200,sw:-0.45,v:rep([15],50).concat([0]),oneshot:true},{n:"long",np:9,v:rep([0],50).concat(dec(15,0,40)),oneshot:true}],gain:0.36},
      10:{layers:[{w:"tri",f:1046.5,a:rep([0],5).concat(rep([4],5),rep([7],5),rep([12],20)),v:rep([15],20).concat(dec(14,0,20)),oneshot:true}],gain:0.4},
      11:{layers:[{n:"long",np:13,v:dec(15,0,90),oneshot:true}],gain:0.42}}}
  ];
  return{voice:voice,LIST:LIST,wave:wave,get playing(){return voices.length;}};
})();
window.CHIP=CHIP;
