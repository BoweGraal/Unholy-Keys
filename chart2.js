/* ============================================================
   CHART2: the chart builder (DDR style), shared by the practice page and the show.
   From a song's analysis (CHART.analyse: beats, the drum grid, holds, big moments, sections) it writes the arrows for
   one difficulty, the way a step artist would:

   1. WHERE (placement): every note sits on the song's 16th grid, on slots the drums actually play.
        Easy    (DDR Beginner/low Basic): the kick and snare on the beat, every one or two beats. No jumps.
        Normal  (Basic): every beat, plus a lone 8th where the snare or hats hit one.
        Hard    (Difficult): 8ths following the drums in runs of 3, 5 or 7, short 8th streams in the big moments.
        Expert  (Expert): 8th streams through the big moments, 16th gallops and bursts where the drums have them.
      Faster songs get fewer quick notes at the same level, slower songs a few more.
   2. WHICH ARROWS (selection): a foot model. The feet alternate; the left foot works left/down/up, the right foot
      right/down/up, so you face the screen. No doublesteps (unless the other foot is holding), no jacks on Easy/Normal,
      jumps only on big accents with breathing room. Each bar picks a pattern family (sides, staircase, zig-zag, candle,
      and on Expert the odd crossover that resolves straight back).
   3. MOTIFS: the arrows are seeded by the song's part (chorus, verse...) and the bar within it, so a part that comes
      back gets the same steps.

   build(chart, diff) -> a chart whose steps are [ms, mask(, holdMs)] (mask bit 0 left, 1 down, 2 up, 3 right), with
   .hand = 1 (the arrows are final). radar(chart) -> DDR's Groove Radar values. toSM(chart) -> StepMania .sm text.
   ============================================================ */
var CHART2=(function(){
  var NAMES=["Easy","Normal","Hard","Expert"],SMNAMES=["Easy","Medium","Hard","Challenge"];
  function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function ok(chart){return !!(chart&&chart.grid&&chart.grid.k&&chart.beats&&chart.beats.length>16&&chart.steps&&chart.steps.length&&!chart.hand);}

  /* ---------- 1. placement ---------- */
  function place(chart,diff){
    var bt=chart.beats,nb=bt.length,G=chart.grid,raw=chart.steps,bpm=chart.bpm||120,per=60000/bpm,pk=chart.peaks||[];
    function g(band,b,j){var c=G[band].charCodeAt(b*4+j)-48;return c>=0&&c<=9?c/9:0;}
    function hit(b,j){return Math.max(g("k",b,j),g("s",b,j)*0.95,g("h",b,j)*0.6,g("a",b,j)*0.75);}   /* how much happens on this slot */
    var FR=G.sw?[0,1/3,2/3,5/6]:[0,0.25,0.5,0.75];   /* a swung song: the off-beat 8th on the triplet (see grid() in the analysis) */
    function slotT(b,j){var a=bt[b],gp=b+1<nb?bt[b+1]-a:per;return Math.round(a+gp*FR[j]);}
    function inPk(ms){for(var q=0;q<pk.length;q++)if(ms>=pk[q][0]&&ms<=pk[q][1])return true;return false;}
    /* where the song is playing with a beat: the analysis already left out intros, talking and silence, so a beat counts
       as live when the analysis has a step within a beat and a half of it */
    var live=new Uint8Array(nb),ri=0;
    for(var b=0;b<nb;b++){while(ri<raw.length&&raw[ri][0]<bt[b]-per*1.5)ri++;live[b]=ri<raw.length&&raw[ri][0]<=bt[b]+per*1.5?1:0;}
    /* intensity per beat: how busy the drum grid is over the bar either side, plus the big moments */
    var busy=new Float32Array(nb);for(b=0;b<nb;b++){var s=0,n=0;for(var q=Math.max(0,b-4);q<=Math.min(nb-1,b+4);q++){for(var j=0;j<4;j++)s+=hit(q,j);n+=4;}busy[b]=s/n;}
    var bs=Array.prototype.slice.call(busy).sort(function(a,c){return a-c;}),lo=bs[Math.floor(bs.length*0.15)]||0,hi=bs[Math.floor(bs.length*0.9)]||1;
    var I=new Float32Array(nb);for(b=0;b<nb;b++)I[b]=Math.max(0,Math.min(1,(busy[b]-lo)/((hi-lo)||1)))*0.85+(inPk(bt[b])?0.15:0);
    /* the song's own holds (a sound that's held), kept on the beat they start */
    var holdAt={};raw.forEach(function(x){if(x.length>2&&+x[2]>0){var bb=nearestBeat(x[0]);if(bb>=0)holdAt[bb]=+x[2];}});
    function nearestBeat(t){var lo2=0,hi2=nb-1;while(lo2<hi2){var m=(lo2+hi2)>>1;if(bt[m]<t)lo2=m+1;else hi2=m;}var c=lo2;if(c>0&&Math.abs(bt[c-1]-t)<Math.abs(bt[c]-t))c--;return Math.abs(bt[c]-t)<per*0.2?c:-1;}
    /* tempo: fast songs get fewer quick notes, slow ones a few more */
    var fast=bpm>=150,slow=bpm<=95;
    var notes=[],lastEH=-99;   /* {t, b, j, acc(ent 0..1), hold} */
    function add(b,j,hold){notes.push({t:slotT(b,j),b:b,j:j,acc:j===0?Math.max(g("k",b,0),g("a",b,0)):hit(b,j),hold:hold||0,peak:inPk(bt[b])});}
    for(b=0;b<nb;b++){
      if(!live[b]||bt[b]<2500)continue;
      var on=hit(b,0),h8=hit(b,2),h16a=hit(b,1),h16b=hit(b,3),ib=I[b],bar=b%4===0,hold=holdAt[b]||0;
      if(diff===0){   /* Easy: the beat, every other beat in the calmer parts; long held sounds become holds */
        var every=bpm>=150?2:ib>0.55?1:2;if(b%every!==0&&!(on>0.9&&ib>0.5&&bpm<150))continue;if(on<0.15&&b%2)continue;
        if(hold&&b-lastEH<8)hold=0;if(hold>=per*1.8)lastEH=b;add(b,0,hold>=per*1.8?Math.min(hold,per*4):0);continue;}
      if(diff===1&&bpm>=150&&b%2&&on<0.7)continue;   /* Normal at a fast tempo: every other beat, plus the strong ones */
      add(b,0,hold>=per*1.5?Math.min(hold,per*(diff>=2?3:4)):0);   /* Normal and up: every live beat is the backbone */
      if(diff===1){if(h8>0.55&&!fast)add(b,2);continue;}
      if(diff===2){var t8=fast?0.6:ib>0.7?0.3:0.42;if(h8>t8||(ib>0.85&&!fast&&h8>0.2))add(b,2);continue;}
      /* Expert */
      var t8x=fast?0.45:ib>0.6?0.12:0.3;if(h8>t8x||(ib>0.7&&!(bar&&b%16===12)))add(b,2);   /* streams through the big parts, a breath every 4 bars */
      if(!fast&&bpm<170){
        var ks3=Math.max(g("k",b,3),g("s",b,3)),ks1=Math.max(g("k",b,1),g("s",b,1));   /* 16ths follow the kick and snare only (hats tick 16ths all the time) */
        if(ks3>0.7&&ib>0.6)add(b,3);                           /* a gallop into the next beat */
        if(ks1>0.75&&ib>0.75&&h8>0.3)add(b,1);                 /* a burst on this beat */
      }
    }
    notes.sort(function(a,c){return a.t-c.t;});
    /* shape the runs: on Normal at most beat-8th-beat; on Hard 8th runs are odd (3, 5, 7 notes) and never longer than 7;
       Expert runs up to 16 then a breath; 16ths never more than 4 in a row */
    var out=[],i;
    if(diff===0)return finish(notes);
    /* runs of quick notes (8ths and 16ths): at most 3 notes running on Normal (beat-8th-beat), 7 on Hard, 16 on Expert,
       then the next off-beat note is left out for a breath. Beats are never dropped, so a run always ends on a beat and
       runs come out odd (3, 5, 7), like a step artist writes them */
    var maxRun=[1,3,7,16][diff],seg=0,lastT=-1e9;
    for(i=0;i<notes.length;i++){var n2=notes[i],gap=n2.t-lastT;
      if(gap>per*0.55)seg=0;
      if(n2.j!==0&&seg>=maxRun)continue;
      seg++;lastT=n2.t;out.push(n2);}
    out.sort(function(a,c){return a.t-c.t;});
    /* 16ths: no more than 4 in a row, and at least 110 ms apart */
    var res=[],q16=0;for(i=0;i<out.length;i++){var gp=res.length?out[i].t-res[res.length-1].t:1e9;if(gp<110)continue;if(gp<per*0.3){q16++;if(q16>3)continue;}else q16=0;res.push(out[i]);}
    return finish(res);
    function finish(list){
      /* jumps: the strongest accents (a kick or crash on a bar start, the big moments), with room either side, and not too
         many: none on Easy, about one every 2 bars at most on Normal in the big parts, one a bar on Hard/Expert */
      var lastJ=-1e9,minGapJ=per*[1e9,8,4,3][diff];
      for(var k=0;k<list.length;k++){var n=list[k];if(diff===0||n.j!==0||n.hold)continue;
        var room=(k===0||n.t-list[k-1].t>=150)&&(k===list.length-1||list[k+1].t-n.t>=150);
        var strong=n.acc>0.8&&(n.b%4===0||n.peak),want=diff===1?(n.peak&&n.b%8===0&&n.acc>0.85):diff===2?(strong&&(n.b%8===0||(n.peak&&n.b%4===0&&n.acc>0.9))):(strong||(n.peak&&n.acc>0.7&&n.b%2===0));
        if(want&&room&&n.t-lastJ>=minGapJ){n.jump=1;lastJ=n.t;}}
      return list;}
  }

  /* ---------- 2. arrows: the foot model ---------- */
  /* pattern families: lane sequences that alternate feet starting with the LEFT foot (even places: left foot on L/D/U,
     odd places: right foot on R/D/U). Mirrored (3-x) they start with the right foot. */
  var FAM=[
    /* Easy */   [[0,3],[1,2],[0,3,1,3],[0,2,0,3],[1,3,2,3]],
    /* Normal */ [[0,3],[1,2],[0,3,1,3],[0,2,0,3],[1,3,2,3],[0,1,2,3],[0,3,0,2]],
    /* Hard */   [[0,1,2,3],[0,2,1,3],[0,3,1,3],[1,3,2,3],[0,2,0,3],[0,1,0,3],[2,3,1,3],[0,1,2,3,0,2,1,3]],
    /* Expert */ [[0,1,2,3],[0,2,1,3],[1,3,2,3],[0,1,0,2],[0,2,1,3,2,3,1,3],[0,1,2,3,0,2,1,3],[1,3,1,2],[0,3,2,3],[0,1,3,2,0,1,2,3]]];   /* the last one has a crossover that resolves */
  function arrows(chart,notes,diff){
    var bt=chart.beats,secs=(chart.sections||[]).slice().sort(function(a,b){return a[0]-b[0];}),seed0=hash(String(chart.dur||0)+"|"+(chart.bpm||0));
    function secAt(t){var s=null;for(var q=0;q<secs.length;q++){if(secs[q][0]<=t+5)s=secs[q];else break;}return s;}
    var foot=0,pos=[0,3],holdF=-1,holdEnd=-1,holdL=-1,fam=null,famI=0,mir=0,curBar=-1,r=rng(seed0),out=[],lastLane=-1,famLen=FAM[diff].length;
    for(var k=0;k<notes.length;k++){var n=notes[k],bar=Math.floor(n.b/4);
      if(holdF>=0&&n.t>=holdEnd-30)holdF=-1;
      if(bar!==curBar){curBar=bar;   /* a new bar: pick its pattern family, seeded by the part of the song and the bar within it */
        var sc=secAt(n.t),barIn=sc?Math.floor((nearestB(sc[0])-0)/4):0,key=(sc?sc[1]:"x")+"|"+(bar-barIn)%8+"|"+diff;
        if(sc&&(bar-barIn)%8===0){foot=0;}   /* a part's first bar of 8 starts on the left foot, so a repeat matches */
        r=rng(hash(key)^seed0);if(r()<0.65||!fam){fam=FAM[diff][Math.floor(r()*famLen)];famI=0;mir=r()<0.5?1:0;}}
      var m,lane;
      if(n.jump){   /* a jump: both feet land; the left takes the left-most arrow */
        var JP=diff<=1?[[0,3],[0,3],[1,2]]:[[0,3],[0,3],[1,2],[0,2],[1,3],[0,1],[2,3]],jp=JP[Math.floor(r()*JP.length)];
        if(holdF>=0){lane=sideLane();m=1<<lane;pos[1-holdF]=lane;foot=holdF;}
        else{m=(1<<jp[0])|(1<<jp[1]);pos=[jp[0],jp[1]];foot=0;}
        out.push(n.hold?[n.t,m,n.hold]:[n.t,m]);lastLane=-1;continue;}
      var f=holdF>=0?1-holdF:foot;   /* while one foot holds, the other does everything (that's allowed) */
      lane=holdF>=0?sideLane():pickLane(f);
      pos[f]=lane;foot=1-f;lastLane=lane;m=1<<lane;
      if(n.hold&&holdF<0){holdF=f;holdEnd=n.t+n.hold;holdL=lane;}
      out.push(n.hold?[n.t,m,n.hold]:[n.t,m]);}
    return out;
    function nearestB(t){var lo=0,hi=bt.length-1;while(lo<hi){var md=(lo+hi)>>1;if(bt[md]<t)lo=md+1;else hi=md;}return lo;}
    function legal(f,l){if(f===0)return l!==3||diff===3;return l!==0||diff===3;}   /* crossovers only on Expert (from the families) */
    /* while an arrow is held, everything else goes on the OTHER half of the pad: on a phone the left thumb has left/down and the
       right thumb up/right, and the thumb that's holding can't tap (feet can do more, but thumbs can't) */
    function sideLane(){var c=holdL<=1?[2,3]:[0,1],want=fam[famI%fam.length];famI++;if(mir)want=3-want;
      if(c.indexOf(want)>=0&&want!==lastLane)return want;if(c[0]===lastLane)return c[1];if(c[1]===lastLane)return c[0];return c[Math.floor(r()*2)];}
    function freeLane(f){var c=f===0?[0,1,2]:[3,1,2];for(var q=0;q<3;q++)if(c[q]!==pos[1-f])return c[q];return c[0];}
    function pickLane(f){
      var want=fam[famI%fam.length];famI++;if(mir)want=3-want;
      /* the family's arrow, if this foot can take it: not where the other foot stands, not the arrow just pressed (a jack) */
      if(legal(f,want)&&want!==pos[1-f]&&want!==lastLane)return want;
      var c=f===0?[0,1,2]:[3,1,2],best=-1,bs=-1e9;
      for(var q=0;q<3;q++){var l=c[q];if(l===pos[1-f]||l===lastLane)continue;var s=(l===(f===0?0:3)?0.5:0)+r()*0.6-(l===pos[f]?0.3:0);if(s>bs){bs=s;best=l;}}
      return best>=0?best:(f===0?0:3);}
  }

  function build(chart,diff){if(!ok(chart))return null;diff=Math.max(0,Math.min(3,diff|0));
    var notes=place(chart,diff),steps=arrows(chart,notes,diff),c={};for(var k in chart)c[k]=chart[k];c.steps=steps;c.hand=1;c.gen2=diff;return c;}

  /* ---------- DDR's Groove Radar for a chart (Konami's formulas, single play) ---------- */
  function radar(chart){var st=chart.steps||[],n=st.length;if(!n)return{stream:0,voltage:0,air:0,freeze:0,chaos:0,notes:0,jumps:0,holds:0};
    var bpm=chart.bpm||120,per=60000/bpm,t0=st[0][0],t1=st[n-1][0]+(st[n-1][2]||0),secs=Math.max(1,(chart.dur||t1)/1000),mins=secs/60,b0=chart.beats&&chart.beats.length?chart.beats[0]:t0;
    var BT=chart.beats||[];function frac(t){if(BT.length<2)return ((t-b0)/per)%1;var lo=0,hi=BT.length-2;while(lo<hi){var m2=(lo+hi+1)>>1;if(BT[m2]<=t)lo=m2;else hi=m2-1;}var a=BT[lo],g=BT[lo+1]-a;var f=(t-a)/(g||per);return f-Math.floor(f);}
    var jumps=0,holds=0,holdB=0,off=0;st.forEach(function(x){var m=x[1],c=(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1);if(c>1)jumps++;if(x.length>2&&x[2]){holds++;holdB+=x[2]/per;}var f=frac(x[0]);var f2=(f*2)%1;if(Math.min(f2,1-f2)>0.08)off++;});
    var npm=n/mins,stream=npm<300?npm/3:(npm-139)*100/161;
    var peak=0;for(var i=0;i<n;i++){var c2=0;for(var j=i;j<n&&st[j][0]<st[i][0]+per*4;j++)c2++;if(c2>peak)peak=c2;}var pnpm=peak*bpm/4,voltage=pnpm<600?pnpm/6:(pnpm+594)*100/1194;
    var jpm=jumps/mins,air=jpm<55?jpm*20/11:(jpm+36)*100/91;
    var rate=Math.floor(10000*holdB/(secs*bpm/60)),freeze=rate<3500?rate/35:(rate+2484)*100/5984;
    var opm=off/mins,chaos=opm*100/40;   /* an approximation: off-8th notes per minute (the real Chaos also weighs how fast they come) */
    function r1(v){return Math.round(v);}
    return{stream:r1(stream),voltage:r1(voltage),air:r1(air),freeze:r1(freeze),chaos:r1(chaos),notes:n,jumps:jumps,holds:holds,npm:Math.round(npm)};}

  /* ---------- export: StepMania .sm (dance-single), all four levels, so it can be opened in an editor or compared ---------- */
  function toSM(raw,title){
    var bpm=raw.bpm||120,per=60000/bpm,b0=raw.beats&&raw.beats.length?raw.beats[0]:0,lines=[];
    lines.push("#TITLE:"+(title||"Unholy Keys song")+";","#ARTIST:;","#CREDIT:Unholy Keys auto-chart (chart2);","#OFFSET:"+(-(b0/1000)).toFixed(3)+";","#BPMS:0.000="+bpm.toFixed(3)+";","#STOPS:;");
    for(var d=0;d<4;d++){var c=build(raw,d);if(!c)continue;var R=radar(c),rows={},maxB=0;
      c.steps.forEach(function(x){var beat=(x[0]-b0)/per,q=Math.round(beat*48);rows[q]=rows[q]||[0,0,0,0];for(var l=0;l<4;l++)if(x[1]&(1<<l))rows[q][l]=x.length>2&&x[2]?2:1;
        if(x.length>2&&x[2]){var e=Math.round((beat+Math.max(0.25,Math.round(x[2]/per*4)/4))*48);rows[e]=rows[e]||[0,0,0,0];for(var l2=0;l2<4;l2++)if(x[1]&(1<<l2))rows[e][l2]=3;if(e>maxB)maxB=e;}if(q>maxB)maxB=q;});
      var meas=[],nm=Math.ceil((maxB+1)/192);
      for(var M=0;M<nm;M++){var rs=[];for(var q2=0;q2<192;q2++){var rw=rows[M*192+q2];rs.push(rw?rw.join(""):"0000");}
        /* shrink each measure to the coarsest grid that holds its notes (4, 8, 12, 16, 24, 48 or 192 rows) */
        var div=[4,8,12,16,24,48,64,96,192].find(function(dv){var stp=192/dv;for(var z=0;z<192;z++)if(z%stp&&rs[z]!=="0000")return false;return true;})||192;
        meas.push(rs.filter(function(_,z){return z%(192/div)===0;}).join("\n"));}
      lines.push("","//--- "+NAMES[d]+": "+R.notes+" notes, stream "+R.stream+" voltage "+R.voltage+" air "+R.air+" freeze "+R.freeze+" chaos "+R.chaos,
        "#NOTES:","     dance-single:","     Unholy Keys:","     "+SMNAMES[d]+":","     "+[2,4,7,10][d]+":","     "+[R.stream,R.voltage,R.air,R.freeze,R.chaos].map(function(v){return (Math.min(100,v)/100).toFixed(3);}).join(",")+":",meas.join("\n,\n")+"\n;");}
    return lines.join("\n");}

  return{ok:ok,build:build,radar:radar,toSM:toSM,NAMES:NAMES};
})();
if(typeof window!=="undefined")window.CHART2=CHART2;
