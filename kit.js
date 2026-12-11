/* UKKIT: a drum kit made from synths (no samples to load), the same on the performer's page and in the venue, so a MIDI drum
   kit on the performer's PC sounds the same for everyone. General MIDI drum notes (channel 10):
     35/36 kick · 37 side stick · 38/40 snare · 39 clap · 42/44 closed / pedal hi-hat · 46 open hat · 41/43 floor toms
     45/47 mid toms · 48/50 high toms · 49/52/55/57 crashes · 51/59 ride · 53 ride bell; anything else: a rim click
   UKKIT.make(destination) → {hit(note, velocity 0-1), name(note)}. Needs Tone.js. */
(function(){
  if(window.UKKIT)return;
  var NAMES={35:"Kick",36:"Kick",37:"Side stick",38:"Snare",40:"Snare",39:"Clap",42:"Hi-hat",44:"Pedal hat",46:"Open hat",41:"Floor tom",43:"Floor tom",
    45:"Mid tom",47:"Mid tom",48:"High tom",50:"High tom",49:"Crash",52:"China",55:"Splash",57:"Crash",51:"Ride",59:"Ride",53:"Bell"};
  function make(dest){
    var out=new Tone.Gain(0.9).connect(dest),db=function(v){return Tone.gainToDb(Math.max(0.05,Math.min(1,v)));};
    var kick=new Tone.MembraneSynth({pitchDecay:0.045,octaves:7,envelope:{attack:0.001,decay:0.42,sustain:0,release:0.1}}).connect(out);
    var tomG=new Tone.Gain(0.8).connect(out),toms=[0,1,2].map(function(){return new Tone.MembraneSynth({pitchDecay:0.08,octaves:3,envelope:{attack:0.001,decay:0.45,sustain:0,release:0.2}}).connect(tomG);});
    var snBody=new Tone.MembraneSynth({pitchDecay:0.02,octaves:2,envelope:{attack:0.001,decay:0.12,sustain:0}}).connect(out);
    var snHP=new Tone.Filter(1800,"highpass").connect(out),snN=new Tone.NoiseSynth({noise:{type:"white"},envelope:{attack:0.001,decay:0.17,sustain:0}}).connect(snHP);
    var clapBP=new Tone.Filter({frequency:1300,type:"bandpass",Q:1.2}).connect(out),clap=new Tone.NoiseSynth({noise:{type:"pink"},envelope:{attack:0.001,decay:0.09,sustain:0}}).connect(clapBP);
    var hatHP=new Tone.Filter(7000,"highpass").connect(out),hat=new Tone.MetalSynth({frequency:320,envelope:{attack:0.001,decay:0.05,release:0.01},harmonicity:5.1,modulationIndex:32,resonance:6000,octaves:1.5}).connect(hatHP);
    var cymG=new Tone.Gain(0.5).connect(out),cym=new Tone.MetalSynth({frequency:250,envelope:{attack:0.001,decay:1.4,release:0.6},harmonicity:5.1,modulationIndex:40,resonance:4200,octaves:1.5}).connect(cymG);
    var ride=new Tone.MetalSynth({frequency:420,envelope:{attack:0.001,decay:0.9,release:0.3},harmonicity:3.1,modulationIndex:16,resonance:5200,octaves:1}).connect(cymG);
    var rim=new Tone.MembraneSynth({pitchDecay:0.005,octaves:1,envelope:{attack:0.001,decay:0.04,sustain:0}}).connect(out);
    var TOM={41:[0,"G1"],43:[0,"A1"],45:[1,"C2"],47:[1,"D2"],48:[2,"F2"],50:[2,"G2"]};
    function hit(n,v){n=+n;v=v===undefined?0.8:+v;var t=Tone.now(),d=db(v);
      try{
        if(n===35||n===36)kick.triggerAttackRelease("C1","8n",t,v);
        else if(n===38||n===40){snBody.triggerAttackRelease("E2","16n",t,v*0.7);snN.volume.value=d;snN.triggerAttackRelease("16n",t);}
        else if(n===39){clap.volume.value=d;clap.triggerAttackRelease("32n",t);clap.triggerAttackRelease("32n",t+0.012);clap.triggerAttackRelease("16n",t+0.024);}
        else if(n===42||n===44){hat.envelope.decay=0.05;hat.volume.value=d-6;hat.triggerAttackRelease("32n",t);}
        else if(n===46){hat.envelope.decay=0.32;hat.volume.value=d-6;hat.triggerAttackRelease("8n",t);}
        else if(TOM[n]){var tm=TOM[n];toms[tm[0]].triggerAttackRelease(tm[1],"8n",t,v);}
        else if(n===49||n===52||n===55||n===57){cym.volume.value=d-4;cym.triggerAttackRelease("2n",t);}
        else if(n===51||n===59||n===53){ride.envelope.decay=n===53?0.5:0.9;ride.volume.value=d-6;ride.triggerAttackRelease("4n",t);}
        else rim.triggerAttackRelease("A4","32n",t,v*0.6);
      }catch(e){}}
    return{hit:hit,name:function(n){return NAMES[n]||"Rim";}};
  }
  window.UKKIT={make:make,NAMES:NAMES};
})();
