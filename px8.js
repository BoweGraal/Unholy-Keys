/* px8.js: 8-bit everywhere, shared by the phone page (and the TV) and the host page.
   - PXEMO: every symbol drawn as pixel art (page text swapped automatically, canvas text too), one pixel font
   - the canvas: crisp pixel upscaling, no smoothing, no soft glows, gradients in hard colour bands
   - the styles: blurred shadows and glows turned into hard pixel ones */
function pxEsc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
var PXEMO=(function(){
  var PAL={K:"#111",W:"#fff",R:"#FF3D5A",O:"#FF8A1F",Y:"#FFE14D",G:"#9aa0b4",C:"#7FE6FF",M:"#FF5FD2",S:"#F2B48A",B:"#3D7BFF",L:"#9cff4a",D:"#2e8b3a",A:"#6a7090",N:"#8a5a2e",P:"#7a4cc4"};
  var I={
    "💥":["K...K...K",".KR.R.RK.","..RORYR..",".RROYYRR.","KROYWYORK",".RRYYORR.","..RYROR..",".KR.R.RK.","K...K...K"],
    "🏁":["GKWKWKW","GWKWKWK","GKWKWKW","GWKWKWK","G......","G......","G......","G......"],
    "🚩":["GRRRRR.","GRRRRRR","GRRRRR.","GRRRR..","G......","G......","G......","G......"],
    "⛷":["....C....","..C.C.C..","...CCC...",".C..C..C.","CCCCCCCCC",".C..C..C.","...CCC...","..C.C.C..","....C...."],
    "🏎":[".........","...RRR...","..RRCRR..",".RRRRRRR.","RRRRRRRRR",".KK...KK.",".KK...KK."],
    "💃":["...MMMM","...M..M","...M..M","...M..M",".MMM.MM","MMMMMMM",".MM.MM."],
    "🎈":["..RRR..",".RRWRR.",".RRRRR.",".RRRRR.","..RRR..","...R...","...W...","..W....","...W..."],
    "☠":[".WWWWW.","WWWWWWW","WKKWKKW","WKKWKKW","WWWKWWW",".WWWWW.",".W.W.W."],
    "🌀":[".CCCCC.","C.....C","C.CCC.C","C.C.C.C","C.C...C","C.CCCCC","C......"],
    "🤘":["S....S","S....S","SSSSSS","SSSSSS","SSSSSS",".SSSS.",".SSSS."],
    /* fishing's symbols */
    "⭐":["...Y...","...Y...","YYYYYYY",".YYYYY.","..YYY..",".YY.YY.","Y.....Y"],
    "✔":["......L",".....LL","L...LL.","LL.LL..",".LLL...","..L...."],
    "✖":["RR...RR",".RR.RR.","..RRR..","..RRR..",".RR.RR.","RR...RR"],
    "⚠":["...Y...","..YKY..","..YKY..",".YYKYY.",".YYYYY.","YYYKYYY","YYYYYYY"],
    "❗":["RR","RR","RR","RR","..","RR"],
    "⏳":["WWWWWWW",".WYYYW.","..WYW..","...W...","..W.W..",".WYYYW.","WWWWWWW"],
    "👆":["..S...","..S...","..SSS.",".SSSSS","SSSSSS",".SSSS.",".SSSS."],
    "🖱":[".WWW.","WW.WW","WW.WW","WWWWW","WWWWW",".WWW."],
    "🥅":["WWWWWWW","W.W.W.W","WWWWWWW","W.W.W.W","WWWWWWW"],
    "👀":["WWW.WWW","WKW.WKW","WWW.WWW"],
    "👋":["S.S.S..","S.S.S.S","SSSSS.S","SSSSSSS",".SSSSS.","..SSS.."],
    "🐟":["...C...",".CCCC.C","CKCCCCC",".CCCC.C","...C..."],
    "🐢":["..LLL...",".LDLDL.S","LLLLLLSS",".S...S.."],
    "⚡":["...YY","..YY.",".YYYY","..YY.",".YY..","YY..."],
    "⟳":[".CCCC.","C....C","C...CCC","C....C.","C......",".CCCC."],
    "↺":[".CCCC.","C....C","CCC...C",".C....C","......C",".CCCC."],
    "⇗":["..WWWW","...WWW","..WW.W",".WW...","WW....","W....."],
    "↔":["..W...W..",".WW...WW.","WWWWWWWWW",".WW...WW.","..W...W.."],
    "♩":["..W","..W","..W","..W","WWW","WW."],
    "⬅":["..W....",".WW....","WWWWWWW",".WW....","..W...."],
    "➡":["....W..","....WW.","WWWWWWW","....WW.","....W.."],
    "↓":["..W..","..W..","..W..","WWWWW",".WWW.","..W.."],
    "🎣":["......W","....WW.","...W..W","..W...W",".W....C","W.....C"],
    "💥":["K...K...K",".KR.R.RK.","..RORYR..",".RROYYRR.","KROYWYORK",".RRYYORR.","..RYROR..",".KR.R.RK.","K...K...K"],
    "↑":["..W..",".WWW.","WWWWW","..W..","..W..","..W.."],
    "⏩":["W..W...","WW.WW..","WWWWWW.","WWWWWWW","WWWWWW.","WW.WW..","W..W..."],
    "⏱":["..WWW..","...W...",".WWWWW.","W..W..W","W..WW.W","W.....W",".WWWWW."],
    "▲":["...W...","..WWW..",".WWWWW.","WWWWWWW"],"▼":["WWWWWWW",".WWWWW.","..WWW..","...W..."],
    "▶":["W...","WW..","WWW.","WWWW","WWW.","WW..","W..."],"◀":["...W","..WW",".WWW","WWWW",".WWW","..WW","...W"],
    "▸":["W..","WW.","WWW","WW.","W.."],"▾":["WWWWW",".WWW.","..W.."],
    "☀":["Y..Y..Y",".Y...Y.","..YYY..","YYYYYYY","..YYY..",".Y...Y.","Y..Y..Y"],
    "♀":[".MMM.","M...M","M...M",".MMM.","..M..","MMMMM","..M.."],"♂":["...BBB","....BB","BBB.B.","B..B..","B..B..","BBB..."],
    "♪":["..WW","..W.","..W.","..W.","WWW.","WW.."],"♫":[".WWWWW",".W...W",".W...W",".W...W","WW..WW","WW..WW"],
    "⚑":["WRRRR","WRRRR","WRRR.","W....","W....","W...."],
    "⚔":["W.....W",".W...W.","..W.W..","...W...","..W.W..",".N...N.","N.....N"],
    "⚪":[".WWW.","WWWWW","WWWWW","WWWWW",".WWW."],"⚽":[".WWW.","WKWKW","WWKWW","WKWKW",".WWW."],
    "⛶":["WW...WW","W.....W",".......",".......",".......","W.....W","WW...WW"],
    "⛸":["..W....","..W....","..WWWW.","..WWWWW","CCCCCCC"],
    "✨":["...Y...","...Y...","YYYYYYY","...Y...","...Y...",".....Y.","....YYY"],
    "❤":[".RR.RR.","RRRRRRR","RRRRRRR",".RRRRR.","..RRR..","...R..."],
    "➿":["..CC..",".C..C.","C....C","CC..CC","..CC.."],
    "🌅":["...Y...","..YYY..",".OOOOO.","BBBBBBB","CBCBCBC"],"🌉":["R.....R","RRRRRRR","R.R.R.R","R.....R","BBBBBBB"],
    "🌊":["..CCC..",".CWWC..","CC..CC.","C.....C","BBBBBBB"],"🌑":[".AAA.","AAAAA","AAAAA","AAAAA",".AAA."],
    "🌙":["..YYY","YYY..","YY...","YYY..","..YYY"],"🌟":["...Y...","...Y...","YYYWYYY",".YYWYY.","..YYY..",".YY.YY.","Y.....Y"],
    "🍑":[".L...","OOOO.","OOOOO","OOOOO",".OOO."],
    "🎆":["M..Y..M",".M.Y.M.","..MYM..","YYYWYYY","..MYM..",".M.Y.M.","M..Y..M"],
    "🎙":["..AAA..","..AWA..","..AAA..",".A.A.A.","..AAA..","...A...","..AAA.."],
    "🎛":["AAAAAAA","AWAAAWA","AWAWAWA","AWAWAAA","AAAWAAA"],"🎤":["..AA","..AA",".N..","N..."],
    "🎧":[".AAAAA.","A.....A","A.....A","MM...MM","MM...MM"],"🎭":["WWW.YYY","WKW.YKY","WWW.YYY",".W...Y."],
    "🎮":[".AAAAA.","AWAAARA","WWWAARA","AWAAAAA","AA...AA"],
    "🎯":[".RRRRR.","RWWWWWR","RWRRRWR","RWRWRWR","RWRRRWR","RWWWWWR",".RRRRR."],
    "🎲":["WWWWW","WKWWW","WWKWW","WWWKW","WWWWW"],"🎸":["....NN","...N..","..N...",".OO...","OOOO..",".OO..."],
    "🎹":["WKWKWKW","WKWKWKW","WWWWWWW","WWWWWWW"],"🎺":["Y......","YYYYYYY","Y..Y.YY","....YYY"],
    "🏃":["...SS.","..MMM.",".M.M..","..M...",".M.M..","M...M."],
    "🏆":["YYYYYYY","Y.YYY.Y",".YYYYY.","..YYY..","...Y...","..YYY.."],
    "🏍":["...RR..","RRRRRR.",".KK.KK.","KWK.KWK",".K...K."],"🐉":["...LL..","..LKL.L",".LLLLLL","LLLLL..","L.L.L.."],
    "🐛":[".LLLLL.","LKLLLLL",".L.L.L."],"🐠":["...O...",".OYOO.O","OKYOYOO",".OYOO.O","...O..."],
    "👟":["...BB..","..BBB..","BBBBBBB","WWWWWWW"],"👣":["SS...","SS...","S..SS","...SS","...S."],
    "💦":["..C...C","..C..CC",".CC..CC",".CC....","CCCC...","CCCC..."],
    "💫":["..YYY..",".Y...Y.","Y..Y..Y","Y.Y.Y.Y","Y..YY.Y",".Y.....","..YYY.."],
    "💬":["WWWWWWW","W.....W","WWWWWWW",".WW....","W......"],"📁":["YYY....","YYYYYYY","YYYYYYY","YYYYYYY"],
    "📡":["..A....",".A.A...","A...A..",".A...A.","..AAA..","...A...","..AAA.."],
    "🔇":["..A....",".AA.R.R","AAA..R.","AAA.R.R",".AA....","..A...."],
    "🔥":["...R...","..RR...",".RORR..",".ROYOR.","ROYYYOR","ROYWYOR",".RRRRR."],"🔦":["AAAAYYY","AAAAYYY"],
    "🕺":["...SS..","...MM.S","..MMMM.","S.MM...","..M.M..",".M...M."],
    "🖐":["S.S.S..","S.S.S..","SSSSS.S","SSSSSSS",".SSSSS.","..SSS.."],
    "🗳":["..WWW..","..W.W..","AAAAAAA","A.....A","AAAAAAA"],"🙌":["S.S.S.S","SSS.SSS","SSS.SSS",".S...S."],
    "🚀":["...W...","..WWW..","..WCW..","..WWW..",".RWWWR.","R.O.O.R","..O.O.."],
    "🚤":["...W...","...WW..","WWWWWWW",".BBBBB.","CCCCCCC"],"🛟":[".RWWR.","R....R","W....W","W....W","R....R",".RWWR."],
    "🛡":["BBBBBBB","BWBBBWB","BBWBWBB",".BBWBB.","..BBB..","...B..."],
    "🛢":[".AAAAA.","AGGGGGA","AAAAAAA","AGGGGGA","AAAAAAA","AGGGGGA",".AAAAA."],
    "🛹":["YYYYYYY",".K...K."],"🛼":["..WW...","..WW...","..WWWW.","MMMMMMM",".K...K."],
    "🤖":["...R...","AAAAAAA","ACAAACA","AAAAAAA","AAKKKAA","AAAAAAA"],
    "🤪":[".YYYYY.","YWKYWWY","YYYYKYY","YRRRRRY",".YYRYY."],"🤸":["S.....S",".M...M.","..MMM..","...S...","..S.S.."],
    "🥁":["W.....W",".W...W.","RRRRRRR","RWRWRWR","RRRRRRR"],"🥾":["..NN...","..NN...","..NN...","..NNNNN","KKKKKKK"],
    "🦵":["SS..","SS..",".SS.",".SS.","..SS","..SSS"],"🧟":["..LLL..",".LKLKL.","..LLL..",".PPPPLL","..PPP..",".P...P."],
    "🪶":["......W",".....WW","....WCW","...WCW.","..WCW..",".WW....","W......"],
    "🎵":[".WWWWW",".W...W",".W...W",".W...W","WW..WW","WW..WW"],
    "⏸":["WW.WW","WW.WW","WW.WW","WW.WW","WW.WW","WW.WW"],
    "↝":["......",".W.W.W","W.W.W.","......"],"↩":["...WWW","..W...W","WWW...W",".W...W.","..WWW.."],"⇄":["....W..","WWWWWWW","....W..","..W....","WWWWWWW","..W...."],
    "−":["WWWWW"],"≈":[".W...W","W.W.W.",".....","W.W.W.",".W...W"],"⏭":["W..W..W","WW.WW.W","WWWWWWW","WW.WW.W","W..W..W"],"⏺":[".RRR.","RRRRR","RRRRR","RRRRR",".RRR."],
    "─":["WWWWWWW"],"═":["WWWWWWW",".......","WWWWWWW"],"■":["WWWW","WWWW","WWWW","WWWW"],"◄":["...W","..WW",".WWW","WWWW",".WWW","..WW","...W"],
    "○":[".WWW.","W...W","W...W","W...W",".WWW."],"●":[".WWW.","WWWWW","WWWWW","WWWWW",".WWW."],"☁":["..WW...",".WWWWW.","WWWWWWW",".WWWWW."],
    "☆":["...Y...","..Y.Y..","YY...YY",".Y...Y.","..Y.Y..",".Y.Y.Y.","Y.....Y"],"☰":["WWWWW",".....","WWWWW",".....","WWWWW"],
    "♭":["W...","W...","WWW.","W..W","W.W.","WW.."],"♯":[".W.W.","WWWWW",".W.W.","WWWWW",".W.W."],
    "⛈":["..AA...",".AAAAA.","AAAAAAA",".AYAAA.","..Y.C..",".Y..C.."],"✎":[".....WW","....WWW","...WWW.","..WWW..",".WWW...","YWW....","YY....."],
    "❄":["..W.W..","W..W..W",".W.W.W.","WWWWWWW",".W.W.W.","W..W..W","..W.W.."],"❚":["WW","WW","WW","WW","WW"],"➜":["....W..","....WW.","WWWWWWW","....WW.","....W.."],
    "⠿":["W.W","...","W.W","...","W.W"],"⤒":["WWWWW","..W..",".WWW.","W.W.W","..W..","..W.."],"⤢":["...WWW","....WW","...W.W","W.W...","WW....","WWW..."],
    "⧉":["WWWW..","W..W..","W.WWWW","WWW..W","..W..W","..WWWW"],"⬇":["..W..","..W..","..W..","WWWWW",".WWW.","..W.."],
    "🌃":["BBBBBBB","BYBBBYB","BBAABBB","BAWAABB","AAWAAWA","AWAAWAA"],"🌧":["..AA...",".AAAAA.","AAAAAAA","..C.C..",".C.C.C."],
    "🎇":["Y..W..Y",".Y.W.Y.","..YWY..","WWWYWWW","..YWY..",".Y.W.Y.","Y..W..Y"],"🎊":["M.Y.C..",".C.M.Y.","Y.M.C.M",".Y...C.","..OOO..",".OOOOO."],
    "🎥":["AAAA...","AWWAA.A","AAAAAAA","AAAAA.A","AAAA..."],"🎨":[".OOOOO.","ORO.BO.","OOOOOOO","OYO.LOO",".OOOOO."],
    "🎪":["...R...","..RWR..",".RWRWR.","RWRWRWR","W.W.W.W","W.W.W.W"],"🎬":["KWKWKWK","WKWKWKW","KKKKKKK","KWWWWWK","KKKKKKK"],
    "🎻":["..N....","..N....",".NNN...","NNONN..","NOOON..",".NNN..."],"🎼":["WWWWWWW",".......","WWWWWWW","..W..W.","WWW.WWW"],
    "🏟":["..AAA..",".AWWWA.","AWLLLWA","AWLLLWA",".AAAAA."],"🏠":["...R...","..RRR..",".RRRRR.","RRRRRRR",".WWNWW.",".WWNWW."],
    "🏳":["WWWWW","WWWWW","WWWW.","W....","W....","W...."],"👏":["S.S.S..",".SSSSS.","S.SSSS.",".SSSS..","..SS..."],
    "👕":["BB.BB","BBBBB",".BBB.",".BBB.",".BBB."],"💖":[".MM.MM.","MWMMMMM","MMMMMMM",".MMMMM.","..MMM..","...M..."],
    "💾":["BBBBBB.","BWWWWBB","BWWWWBB","BBBBBBB","BAAAABB","BAAAABB"],"📋":[".NNNN.","NWWWWN","NWAAWN","NWWWWN","NWAAWN","NNNNNN"],
    "📜":[".WWWWW","W.W.WW","W.....","W.W.W.","WW.WW.","WWWWW."],"📤":["...W...","..WWW..",".W.W.W.","...W...","A.....A","AAAAAAA"],
    "📱":[".AAAA.","AWWWWA","AWWWWA","AWWWWA","AAKKAA",".AAAA."],"📺":[".W...W.","..W.W..","AAAAAAA","ACCCCAA","ACCCCAA","AAAAAAA"],
    "🔄":[".CCCC.","C....C","C...CC","CC...C","C....C",".CCCC."],"🔊":["..A..W.",".AA.W.W","AAA.W.W","AAA.W.W",".AA.W.W","..A..W."],
    "🔑":[".YYY...","Y...Y..","Y...YYYY","Y...Y.YY",".YYY...."],"🔗":["AA.....","A.A....",".A.A...","..A.A..","...A.A.","....A.A",".....AA"],
    "🔧":["A....A",".A..AA","..AAA.","..AA..",".AA...","AA...."],"🔮":[".PPP.","PWPPP","PPPPP",".PPP.","NNNNN"],
    "🖥":["AAAAAAA","ACCCCCA","ACCCCCA","AAAAAAA","...A...","..AAA.."],"🗑":["AAAAAAA",".A.A.A.",".A.A.A.",".A.A.A.",".AAAAA."],
    "😈":["P.....P","PPPPPPP","PYPPPYP","PPPPPPP","PKKKKKP",".PPPPP."],"😊":[".YYYYY.","YKYYYKY","YYYYYYY","YKYYYKY","YYKKKYY",".YYYYY."],
    "😕":[".YYYYY.","YKYYYKY","YYYYYYY","YYKKYYY","YYYYKKY",".YYYYY."],"😙":[".YYYYY.","YKYYYKY","YYYYYYY","YYYYYYY","YYYKRYY",".YYYYY."],
    "😮":[".YYYYY.","YKYYYKY","YYYYYYY","YYYKYYY","YYKYKYY",".YYKYY."],"😱":[".YYYYY.","YWYYYWY","YKYYYKY","YYYKYYY","YYKKKYY",".YYKYY."],
    "😲":[".YYYYY.","YWYYYWY","YYYYYYY","YYYKYYY","YYKYKYY",".YYYYY."],"🚶":["..SS.","..MM.",".MMM.","..M..",".M.M.",".M..M"],
    "🛰":["BB.A.BB","BB.A.BB","..AAA..","BB.A.BB","BB.A.BB"],"🟦":["BBBBB","BBBBB","BBBBB","BBBBB","BBBBB"],
    "🤟":["S..S.S","S..S.S","SSSSSS","SSSSSS",".SSSS."],"🤩":[".YYYYY.","YYYYYYY","Y.YYY.Y","YYYYYYY","YYKKKYY",".YYYYY."],
    "🪐":["......Y","..OOOY.",".OOOOO.","YOOOOOY",".OOOOO.","YOOOO..","Y......"],"🪩":[".WAWA.","WAWAWA","AWAWAW","WAWAWA",".WAWA."]
  },cache={},ccache={};
  /* the same picture under other characters */
  [["←","⬅"],["→","➡"],["⬆","↑"],["↶","↺"],["⟲","↺"],["↻","⟳"],["★","⭐"],["✓","✔"],["✕","✖"]].forEach(function(a){if(I[a[1]]&&!I[a[0]])I[a[0]]=I[a[1]];});
  function url(k){if(cache[k])return cache[k];var g=I[k],h=g.length,w=0,i,j;for(i=0;i<h;i++)w=Math.max(w,g[i].length);
    var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");
    for(i=0;i<h;i++)for(j=0;j<g[i].length;j++){var p=PAL[g[i][j]];if(p){x.fillStyle=p;x.fillRect(j,i,1,1);}}
    return cache[k]=c.toDataURL();}
  var KEYS=Object.keys(I).sort(function(a,b){return b.length-a.length;}).map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|");
  var RX;try{RX=new RegExp("("+KEYS+"|\\p{Extended_Pictographic})\\uFE0F?","gu");}catch(e){RX=new RegExp("("+KEYS+"|[\\uD800-\\uDBFF][\\uDC00-\\uDFFF]|[☀-➿])️?","g");}
  function cv(k){if(ccache[k])return ccache[k];var g=I[k],h=g.length,w=0,i,j;for(i=0;i<h;i++)w=Math.max(w,g[i].length);var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");
    for(i=0;i<h;i++)for(j=0;j<g[i].length;j++){var p=PAL[g[i][j]];if(p){x.fillStyle=p;x.fillRect(j,i,1,1);}}return ccache[k]=c;}
  /* text with pixel icons on a canvas: icons drawn as crisp pixel blocks sized to the font, text as text, centred/left/right */
  function draw(g,t,x,y,px,al,fill,stroke,lw){t=String(t==null?"":t);var parts=[],last=0,m;RX.lastIndex=0;while((m=RX.exec(t))){if(m.index>last)parts.push(t.slice(last,m.index));if(I[m[1]])parts.push({k:m[1]});else(window.__pxMissing=window.__pxMissing||{})[m[1]]=1;last=RX.lastIndex;}if(last<t.length)parts.push(t.slice(last));
    var sc=Math.max(1,Math.round(px/8)),wd=parts.map(function(q){return typeof q==="string"?g.measureText(q).width:cv(q.k).width*sc+sc;}),tot=wd.reduce(function(a,b){return a+b;},0),cx=al==="left"?x:al==="right"?x-tot:x-tot/2,oa=g.textAlign;g.textAlign="left";
    parts.forEach(function(q,i){if(typeof q==="string"){if(stroke){g.lineWidth=lw||3;g.strokeStyle=stroke;g.strokeText(q,cx,y);}g.fillStyle=fill;g.fillText(q,cx,y);}else{var c=cv(q.k);g.save();g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(cx),Math.round(y-c.height*sc*0.85),c.width*sc,c.height*sc);g.restore();}cx+=wd[i];});g.textAlign=oa;}
  function html(t){var out="",last=0,m;t=String(t==null?"":t);RX.lastIndex=0;
    while((m=RX.exec(t))){out+=pxEsc(t.slice(last,m.index));if(I[m[1]])out+='<img class="pxe" alt="" src="'+url(m[1])+'">';else(window.__pxMissing=window.__pxMissing||{})[m[1]]=1;last=RX.lastIndex;}
    return (out+pxEsc(t.slice(last))).replace(/^\s+|\s+$/g,"");}
  /* everywhere, 8-bit: canvas text with a symbol in it draws the pixel icon; any canvas font becomes the pixel font */
  (function(){var P=CanvasRenderingContext2D.prototype,f0=P.fillText,s0=P.strokeText,fd=Object.getOwnPropertyDescriptor(P,"font");
    var TEST=new RegExp(RX.source,RX.flags.replace("g",""));
    function pxOf(g){var m=/(\d+(?:\.\d+)?)px/.exec(g.font);return m?+m[1]:12;}
    P.fillText=function(t,x,y,mw){if(typeof t==="string"&&TEST.test(t)&&!this.__px){this.__px=1;try{draw(this,t,x,y,pxOf(this),this.textAlign,this.fillStyle,null);}finally{this.__px=0;}return;}return f0.apply(this,arguments);};
    P.strokeText=function(t,x,y,mw){if(typeof t==="string"&&TEST.test(t)&&!this.__px){var tt=t.replace(new RegExp(RX.source,RX.flags),function(m0,k){return I[k]?"\u2002\u2002":"";});return s0.call(this,tt,x,y);}return s0.apply(this,arguments);};
    if(fd&&fd.set)Object.defineProperty(P,"font",{get:fd.get,set:function(v){if(typeof v==="string"&&v.indexOf("Silkscreen")<0&&v.indexOf("Tiny5")<0)v=v.replace(/(\d+(?:\.\d+)?px)(\/[^ ]+)?\s+.*$/,"$1 'Silkscreen',ui-monospace,monospace");fd.set.call(this,v);},configurable:true});})();
  /* the few symbols set in CSS (::before / ::after) get their pixel icon as a crisp background */
  (function(){var st=document.createElement("style"),u=function(k){return 'url("'+url(k)+'")';};
    st.textContent="#skiScore::before,#ppScore::before{content:\"\"!important;display:inline-block;width:18px;height:18px;margin-right:8px;vertical-align:-2px;background:"+u("⛷")+" center/contain no-repeat;image-rendering:pixelated}"+
      "#ppScore::before{background-image:"+u("🛹")+"}"+
      "body.rd-paused::after{content:\"Paused\"!important;padding-left:40px!important;background-image:"+u("⏸")+"!important;background-repeat:no-repeat!important;background-position:16px center!important;background-size:14px 16px!important;image-rendering:pixelated}";
    (document.head||document.documentElement).appendChild(st);})();
  /* and page text: a symbol anywhere on screen becomes its pixel icon (typed text in boxes is left alone) */
  (function(){var TEST=new RegExp(RX.source,RX.flags.replace("g",""));
    function fix(node){if(node.nodeType===3){var t=node.nodeValue;if(!t||!TEST.test(t))return;var p=node.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|TITLE)$/.test(p.nodeName)||p.isContentEditable||(p.closest&&p.closest(".no-px")))return;
        var sp=document.createElement("span");sp.className="pxw";sp.innerHTML=html(t);if(node.nodeValue===t&&node.parentNode)p.replaceChild(sp,node);return;}
      if(node.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|svg|CANVAS)$/i.test(node.nodeName)){for(var c=node.firstChild;c;){var n=c.nextSibling;fix(c);c=n;}}}
    function go(){if(!document.body)return setTimeout(go,50);fix(document.body);new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="characterData")fix(m.target);else for(var i=0;i<m.addedNodes.length;i++)fix(m.addedNodes[i]);});}).observe(document.body,{childList:true,subtree:true,characterData:true});}
    go();})();
  (function(){function f(){Array.prototype.forEach.call(document.querySelectorAll(".pxi[data-px]"),function(e){e.innerHTML=html(e.getAttribute("data-px"));});}
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else setTimeout(f,0);})();   /* HTML icons drawn in pixels */
  return{html:html,draw:draw,set:function(el,t){if(el)el.innerHTML=html(t);},has:function(k){return !!I[k];}};
})();

/* ---- the canvas: hard pixels ---- */
(function(){
  var st=document.createElement("style");
  st.textContent="canvas{image-rendering:crisp-edges;image-rendering:pixelated}"+
    "body,body *{font-family:'Silkscreen',ui-monospace,monospace!important;font-synthesis:none}"+
    "*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}"+
    "*,*::before,*::after{border-radius:0!important}"+   /* square pixel corners everywhere */
    "input[type=range]{-webkit-appearance:none;appearance:none;height:8px;background:#2a2150;box-shadow:inset 0 0 0 2px #120e22;outline:none}"+   /* sliders: a pixel track and a square knob */
    "input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:14px;height:16px;border-radius:0!important;background:#D354A0;box-shadow:inset -2px -2px 0 #8d2a58,inset 2px 2px 0 #f08cc4,0 0 0 2px #000;cursor:pointer}"+
    "input[type=range]::-moz-range-thumb{width:14px;height:16px;border-radius:0!important;border:0;background:#D354A0;box-shadow:inset -2px -2px 0 #8d2a58,inset 2px 2px 0 #f08cc4,0 0 0 2px #000}"+
    "input[type=checkbox],input[type=radio]{-webkit-appearance:none;appearance:none;width:14px;height:14px;margin:0 4px;vertical-align:middle;background:#1d1740;box-shadow:inset 0 0 0 2px #4a3d86;cursor:pointer}"+   /* tick boxes: pixel squares */
    "input[type=checkbox]:checked,input[type=radio]:checked{background:#D354A0;box-shadow:inset 0 0 0 2px #000,inset 0 0 0 4px #f08cc4}"+
    "input[type=color]{border-radius:0!important}::-webkit-scrollbar{width:10px;height:10px;background:#120e22}::-webkit-scrollbar-thumb{background:#4a3d86;border-radius:0!important}";
  (document.head||document.documentElement).appendChild(st);
  var GC=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(t){var c=GC.apply(this,arguments);if(c&&t==="2d"&&!c.__px8){c.__px8=1;try{c.imageSmoothingEnabled=false;}catch(e){}}return c;};
  var P=CanvasRenderingContext2D.prototype,sb=Object.getOwnPropertyDescriptor(P,"shadowBlur");
  if(sb&&sb.set)Object.defineProperty(P,"shadowBlur",{get:sb.get,set:function(v){sb.set.call(this,0);},configurable:true});   /* no soft glows */
  var sm=Object.getOwnPropertyDescriptor(P,"imageSmoothingEnabled");
  if(sm&&sm.set)Object.defineProperty(P,"imageSmoothingEnabled",{get:sm.get,set:function(v){sm.set.call(this,false);},configurable:true});
  /* gradients in 4 hard bands between each pair of colours, instead of a smooth blend */
  var AC=CanvasGradient.prototype.addColorStop,last=new WeakMap(),sc=document.createElement("canvas").getContext("2d");
  function rgba(c){try{sc.fillStyle="#000";sc.fillStyle=c;var v=sc.fillStyle;if(v[0]==="#")return[parseInt(v.substr(1,2),16),parseInt(v.substr(3,2),16),parseInt(v.substr(5,2),16),1];var m=v.match(/[\d.]+/g);return m?[+m[0],+m[1],+m[2],m[3]!==undefined?+m[3]:1]:null;}catch(e){return null;}}
  CanvasGradient.prototype.addColorStop=function(p,c){var pr=last.get(this),cur=rgba(c);
    if(!pr||!cur||!pr.c||p<=pr.p){AC.call(this,p,c);last.set(this,{p:p,c:cur});return;}
    var N=4;for(var i=0;i<N;i++){var a=pr.p+(p-pr.p)*i/N,b=pr.p+(p-pr.p)*(i+1)/N,k=i/(N-1),col="rgba("+Math.round(pr.c[0]+(cur[0]-pr.c[0])*k)+","+Math.round(pr.c[1]+(cur[1]-pr.c[1])*k)+","+Math.round(pr.c[2]+(cur[2]-pr.c[2])*k)+","+(pr.c[3]+(cur[3]-pr.c[3])*k).toFixed(3)+")";
      try{AC.call(this,Math.min(1,Math.max(0,a+1e-4)),col);AC.call(this,Math.min(1,Math.max(0,b-1e-4)),col);}catch(e){}}
    try{AC.call(this,p,c);}catch(e){}last.set(this,{p:p,c:cur});};
})();
/* ---- the styles: blurred box/text shadows and drop-shadows become hard pixel ones (a glow becomes a solid ring) ---- */
(function(){
  function splitTop(s){var out=[],d=0,cur="";for(var i=0;i<s.length;i++){var ch=s[i];if(ch==="(")d++;if(ch===")")d--;if(ch===","&&!d){out.push(cur);cur="";}else cur+=ch;}out.push(cur);return out;}
  function hardShadow(v,text){if(!v||v==="none")return v;return splitTop(v).map(function(sh){var t=sh.trim(),inset=/\binset\b/.test(t);t=t.replace(/\binset\b/,"").trim();
      var lens=[],rest=t.replace(/(-?[\d.]+)(px|em|rem)?(?=\s|$)/g,function(m){lens.push(m);return "";}).trim();if(lens.length<3)return sh;
      var px=function(x){var n=parseFloat(x);return /em/.test(x)?n*16:n;},x=px(lens[0]),y=px(lens[1]),bl=px(lens[2]),spr=lens[3]?px(lens[3]):0;if(!bl)return sh;
      if(text)return (x||y?x+"px "+y+"px":"2px 2px")+" 0 "+rest;
      if(!x&&!y)spr=Math.max(spr,Math.min(4,Math.max(1,Math.round(bl/4))));   /* a glow: a hard ring */
      return (inset?"inset ":"")+x+"px "+y+"px 0 "+spr+"px "+rest;}).join(",");}
  function hardFilter(v){if(!v||v==="none")return v;return v.replace(/drop-shadow\(([^()]*(?:\([^()]*\))?[^()]*)\)/g,function(m,inner){var parts=inner.trim().split(/\s+/);if(parts.length>=3&&/px$/.test(parts[2]))parts[2]="0";return"drop-shadow("+parts.join(" ")+")";}).replace(/blur\([^)]*\)/g,"blur(0)");}
  function fixRules(rules){for(var i=0;i<rules.length;i++){var r=rules[i];if(r.cssRules&&!r.style){try{fixRules(r.cssRules);}catch(e){}continue;}var s=r.style;if(!s)continue;
      if(s.boxShadow&&/\d+px[^,]*\d+px[^,]*[1-9][\d.]*px/.test(s.boxShadow))s.setProperty("box-shadow",hardShadow(s.boxShadow,false),s.getPropertyPriority("box-shadow"));
      if(s.textShadow&&/[1-9]/.test(s.textShadow))s.setProperty("text-shadow",hardShadow(s.textShadow,true),s.getPropertyPriority("text-shadow"));
      if(s.filter&&/drop-shadow|blur/.test(s.filter))s.setProperty("filter",hardFilter(s.filter),s.getPropertyPriority("filter"));
      if(s.backgroundImage&&/(^|[^-])(linear|radial)-gradient/.test(s.backgroundImage)){var hb=hardBg(s.backgroundImage);if(hb!==s.backgroundImage)s.setProperty("background-image",hb,s.getPropertyPriority("background-image"));}}}
  var sc2=document.createElement("canvas").getContext("2d");
  function rgba(c){if(!c||/^(to |at |circle|ellipse|-?[\d.]+(deg|turn|rad)|closest|farthest)/.test(c))return null;try{sc2.fillStyle="#010203";sc2.fillStyle=c;var v=sc2.fillStyle;if(v==="#010203"&&c.replace(/\s/g,"").toLowerCase()!=="#010203")return null;
    if(v[0]==="#")return[parseInt(v.substr(1,2),16),parseInt(v.substr(3,2),16),parseInt(v.substr(5,2),16),1];var m=v.match(/[\d.]+/g);return m?[+m[0],+m[1],+m[2],m[3]!==undefined?+m[3]:1]:null;}catch(e){return null;}}
  /* smooth CSS gradients turned into a few flat bands (repeating ones and ones with hard stops are left: they're stripes already) */
  function hardBg(v){return splitTop(v).map(function(layer){var t=layer.trim(),m=/^(linear|radial)-gradient\((.*)\)$/.exec(t);if(!m)return t;var args=splitTop(m[2]).map(function(x){return x.trim();});
      var head=null,stops=[];args.forEach(function(a,i){var c=a.replace(/\s+(-?[\d.]+(%|px))(\s+-?[\d.]+(%|px))?$/,"");if(i===0&&!rgba(c))head=a;else{var pm=/\s(-?[\d.]+)%(\s+(-?[\d.]+)%)?$/.exec(a);stops.push({c:rgba(c),p:pm?+pm[1]:null,p2:pm&&pm[3]!==undefined?+pm[3]:null});}});
      if(stops.length<2||stops.some(function(q){return !q.c||q.p2!==null;}))return t;
      for(var i=0;i<stops.length;i++)if(stops[i].p===null)stops[i].p=i===0?0:i===stops.length-1?100:null;
      for(i=1;i<stops.length-1;i++)if(stops[i].p===null){var j=i;while(stops[j].p===null)j++;var a0=stops[i-1].p,a1=stops[j].p;for(var k=i;k<j;k++)stops[k].p=a0+(a1-a0)*(k-i+1)/(j-i+1);}
      for(i=1;i<stops.length;i++)if(stops[i].p<=stops[i-1].p+0.01)return t;   /* hard stops: already banded */
      function at(q){if(q<=stops[0].p)return stops[0].c;for(var i=1;i<stops.length;i++)if(q<=stops[i].p){var A=stops[i-1],B=stops[i],u=(q-A.p)/(B.p-A.p);return[0,1,2,3].map(function(n){return A.c[n]+(B.c[n]-A.c[n])*u;});}return stops[stops.length-1].c;}
      var lo=stops[0].p,hi=stops[stops.length-1].p,N=5,out=[];for(i=0;i<N;i++){var q0=lo+(hi-lo)*i/N,q1=lo+(hi-lo)*(i+1)/N,c=at((q0+q1)/2);var cs="rgba("+Math.round(c[0])+","+Math.round(c[1])+","+Math.round(c[2])+","+(+c[3].toFixed(3))+")";out.push(cs+" "+q0.toFixed(1)+"% "+q1.toFixed(1)+"%");}
      return m[1]+"-gradient("+(head?head+",":"")+out.join(",")+")";}).join(", ");}
  function run(){for(var i=0;i<document.styleSheets.length;i++){try{fixRules(document.styleSheets[i].cssRules);}catch(e){}}
    try{Array.prototype.forEach.call(document.querySelectorAll('[style*="gradient"]'),function(el){var b=el.style.backgroundImage;if(b&&/(^|[^-])(linear|radial)-gradient/.test(b)){var hb=hardBg(b);if(hb!==b)el.style.backgroundImage=hb;}});}catch(e){}}
  window.pxHardBg=function(v){try{return hardBg(v);}catch(e){return v;}};
  window.pxHardShadow=hardShadow;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();setTimeout(run,1500);
})();

/* ---- shapes in game pixels: every line, circle, curve and polygon the game draws on a big canvas (and any sprite or box drawn
   turned at an angle) is drawn small first, one canvas pixel per game pixel, its soft edges snapped hard, then blown up with
   crisp pixels. So arcs, rings, beams, ropes and turned sprites are pixel art like the rest, without redrawing each one by hand.
   Small canvases (icons, portraits) are left alone. ?pxpath=0 turns it off (for comparing). */
(function(){
  if(/[?&]pxpath=0\b/.test(location.search))return;
  var P=CanvasRenderingContext2D.prototype,N={};
  ["beginPath","moveTo","lineTo","arc","arcTo","ellipse","quadraticCurveTo","bezierCurveTo","closePath","rect","stroke","fill","fillRect","drawImage","clearRect"].forEach(function(k){N[k]=P[k];});
  var SNAPMAX=+(window.__pxSnapMax||1e9),CACHE=new Map();
  var PATH=["moveTo","lineTo","arc","arcTo","ellipse","quadraticCurveTo","bezierCurveTo","closePath","rect"];
  var OFF=document.createElement("canvas"),O=OFF.getContext("2d",{willReadFrequently:true});OFF.width=OFF.height=64;OFF.__nopx=1;
  function live(g){var c=g.canvas;if(!c||c.__nopx||g.__inPx)return false;var t=performance.now();if(c.__pxLT===undefined||t-c.__pxLT>250){c.__pxLT=t;c.__pxL=c.isConnected&&(c.clientWidth||0)>=200&&(c.clientHeight||0)>=120;}return c.__pxL;}
  /* device pixels per game pixel: the scene's pixel size (as ART uses) times the screen's density */
  function unit(c){var w=c.clientWidth,h=c.clientHeight;if(c.__pxU&&c.__pxW===w&&c.__pxH===h&&c.__pxD===c.width)return c.__pxU;var gp=Math.max(2,Math.round(Math.min(w/240,h/170))),d=c.width/(w||1);
    c.__pxW=w;c.__pxH=h;c.__pxD=c.width;return c.__pxU=Math.max(1,gp*d);}
  /* the transform, read once and kept until it changes (reading it for every line of a path is slow) */
  function tfOf(g){if(g.__tm&&g.__tmv===g.__tv)return g.__tm;g.__tmv=g.__tv;return g.__tm=g.getTransform();}
  function bump(g){g.__tv=(g.__tv||0)+1;}
  function rec(g){return g.__pr||(g.__pr={c:[],b:[1e9,1e9,-1e9,-1e9]});}
  function grow(b,m,x,y,r){var X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f,s=r?r*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)):0;if(X-s<b[0])b[0]=X-s;if(Y-s<b[1])b[1]=Y-s;if(X+s>b[2])b[2]=X+s;if(Y+s>b[3])b[3]=Y+s;}
  P.beginPath=function(){var r=this.__pr;if(r){r.c.length=0;r.b[0]=r.b[1]=1e9;r.b[2]=r.b[3]=-1e9;}return N.beginPath.apply(this,arguments);};
  PATH.forEach(function(k){P[k]=function(){var a=arguments;if(this.canvas&&!this.canvas.__nopx&&!this.__inPx){var r=rec(this),m=tfOf(this),b=r.b;r.c.push([k,Array.prototype.slice.call(a),m]);
      if(k==="arc")grow(b,m,a[0],a[1],a[2]);else if(k==="ellipse")grow(b,m,a[0],a[1],Math.max(a[2],a[3]));else if(k==="rect"){grow(b,m,a[0],a[1]);grow(b,m,a[0]+a[2],a[1]+a[3]);grow(b,m,a[0]+a[2],a[1]);grow(b,m,a[0],a[1]+a[3]);}
      else if(k==="arcTo"){grow(b,m,a[0],a[1],a[4]);grow(b,m,a[2],a[3],a[4]);}else for(var i=0;i+1<a.length;i+=2)grow(b,m,a[i],a[i+1]);}
    return N[k].apply(this,a);};});
  /* the quick way for plain colours: the path is flattened to straight lines in game pixels and filled cell by cell with plain boxes
     (no extra canvas): lines with a square brush, shapes by scanlines. Gradients, patterns and dashes take the slower way below */
  function flat(cmds,U){var subs=[],cur=null,k=1/U;function P2(m,x,y){return[(m.a*x+m.c*y+m.e)*k,(m.b*x+m.d*y+m.f)*k];}function add(p){if(!cur){cur=[p];subs.push(cur);}else cur.push(p);}
    for(var i=0;i<cmds.length;i++){var c=cmds[i],n=c[0],a=c[1],m=c[2],sc=Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))*k;
      if(n==="moveTo"){cur=[P2(m,a[0],a[1])];subs.push(cur);}
      else if(n==="lineTo")add(P2(m,a[0],a[1]));
      else if(n==="closePath"){if(cur&&cur.length){cur.closed=1;var f0=cur[0];cur=[f0];subs.push(cur);}}
      else if(n==="rect"){cur=[P2(m,a[0],a[1]),P2(m,a[0]+a[2],a[1]),P2(m,a[0]+a[2],a[1]+a[3]),P2(m,a[0],a[1]+a[3])];cur.closed=1;subs.push(cur);cur=null;}
      else if(n==="arc"||n==="ellipse"){var cx=a[0],cy=a[1],rx=a[2],ry=n==="arc"?a[2]:a[3],rot=n==="arc"?0:a[4],s0=n==="arc"?a[3]:a[5],s1=n==="arc"?a[4]:a[6],ccw=n==="arc"?a[5]:a[7];
        var sp=s1-s0;if(ccw){if(sp>0)sp=sp-Math.ceil(sp/(Math.PI*2))*Math.PI*2;if(sp<-Math.PI*2)sp=-Math.PI*2;}else{if(sp<0)sp=sp+Math.ceil(-sp/(Math.PI*2))*Math.PI*2;if(sp>Math.PI*2)sp=Math.PI*2;}
        var N=Math.max(6,Math.min(160,Math.ceil(Math.abs(sp)*Math.max(rx,ry)*sc/1.2))),cr=Math.cos(rot),sr=Math.sin(rot);
        for(var j=0;j<=N;j++){var t=s0+sp*j/N,ex=Math.cos(t)*rx,ey=Math.sin(t)*ry;add(P2(m,cx+ex*cr-ey*sr,cy+ex*sr+ey*cr));}}
      else if(n==="quadraticCurveTo"||n==="bezierCurveTo"){var p0=cur&&cur.length?cur[cur.length-1]:P2(m,a[0],a[1]),pts=[];for(var q=0;q<a.length;q+=2)pts.push(P2(m,a[q],a[q+1]));
        var L=Math.hypot(pts[pts.length-1][0]-p0[0],pts[pts.length-1][1]-p0[1])+Math.hypot(pts[0][0]-p0[0],pts[0][1]-p0[1]),M=Math.max(4,Math.min(80,Math.ceil(L/1.2)));
        for(var j2=1;j2<=M;j2++){var u=j2/M,v=1-u,X,Y;if(pts.length===2){X=v*v*p0[0]+2*v*u*pts[0][0]+u*u*pts[1][0];Y=v*v*p0[1]+2*v*u*pts[0][1]+u*u*pts[1][1];}
          else{X=v*v*v*p0[0]+3*v*v*u*pts[0][0]+3*v*u*u*pts[1][0]+u*u*u*pts[2][0];Y=v*v*v*p0[1]+3*v*v*u*pts[0][1]+3*v*u*u*pts[1][1]+u*u*u*pts[2][1];}add([X,Y]);}}
      else if(n==="arcTo"){add(P2(m,a[0],a[1]));add(P2(m,a[2],a[3]));}}
    return subs.filter(function(sb){return sb.length>1||sb.closed;});}
  function spans(g,cells,U,col){var rows={};cells.forEach(function(key){var y=key>>16,x=(key&65535)-32768;(rows[y]||(rows[y]=[])).push(x);});
    g.__inPx=1;g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=col;
    for(var y in rows){var xs=rows[y].sort(function(a,b){return a-b;}),st=xs[0],pv=st;for(var i=1;i<=xs.length;i++){var x=xs[i];if(x===pv+1){pv=x;continue;}N.fillRect.call(g,st*U,(+y)*U,(pv-st+1)*U,U);st=pv=x;}}
    g.restore();g.__inPx=0;}
  function solid(c){return /^#[0-9a-f]{6}$/i.test(c)||/^#[0-9a-f]{3}$/i.test(c)||/^rgb\(/i.test(c)||(/^rgba\(/i.test(c)&&/,\s*1(\.0+)?\s*\)$/.test(c));}
  function fastStroke(g,cmds,T,U){var col=g.strokeStyle;if(typeof col!=="string"||g.getLineDash().length)return false;var subs=flat(cmds,U);if(!subs.length)return true;
    if(solid(col)&&g.globalAlpha>=0.999){var sc0=Math.max(Math.hypot(T.a,T.b),Math.hypot(T.c,T.d)),t0=Math.max(1,Math.round(g.lineWidth*sc0/U)),o0=-Math.floor((t0-1)/2),px=-1e9,py=-1e9;
      g.__inPx=1;nSave.call(g);nSet.call(g,1,0,0,1,0,0);g.fillStyle=col;
      for(var s4=0;s4<subs.length;s4++){var sb4=subs[s4],pts4=sb4.closed?sb4.concat([sb4[0]]):sb4;for(var i4=0;i4+1<pts4.length;i4++){var A4=pts4[i4],B4=pts4[i4+1],n4=Math.max(1,Math.ceil(Math.max(Math.abs(B4[0]-A4[0]),Math.abs(B4[1]-A4[1]))));
          for(var j4=0;j4<=n4;j4++){var x4=Math.floor(A4[0]+(B4[0]-A4[0])*j4/n4),y4=Math.floor(A4[1]+(B4[1]-A4[1])*j4/n4);if(x4===px&&y4===py)continue;px=x4;py=y4;N.fillRect.call(g,(x4+o0)*U,(y4+o0)*U,t0*U,t0*U);}}}
      nRest.call(g);g.__inPx=0;return true;}
    var sc=Math.max(Math.hypot(T.a,T.b),Math.hypot(T.c,T.d)),t=Math.max(1,Math.round(g.lineWidth*sc/U)),r0=-Math.floor((t-1)/2),cells=new Set(),cnt=0;
    for(var s2=0;s2<subs.length;s2++){var sb=subs[s2],pts=sb.closed?sb.concat([sb[0]]):sb;for(var i=0;i+1<pts.length;i++){var A=pts[i],B=pts[i+1],L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.ceil(L*2));
        for(var j=0;j<=n;j++){var x=Math.floor(A[0]+(B[0]-A[0])*j/n),y=Math.floor(A[1]+(B[1]-A[1])*j/n);for(var by=0;by<t;by++)for(var bx=0;bx<t;bx++){cells.add(((y+r0+by)<<16)|((x+r0+bx+32768)&65535));}if(++cnt>60000)return false;}}}
    spans(g,cells,U,col);return true;}
  function fastFill(g,cmds,U,rule){var col=g.fillStyle;if(typeof col!=="string")return false;var sp=fillSpans(cmds,U,rule);if(sp===false)return false;if(!sp||!sp.length)return true;
    g.__inPx=1;nSave.call(g);nSet.call(g,1,0,0,1,0,0);g.fillStyle=col;for(var i=0;i<sp.length;i+=3)N.fillRect.call(g,sp[i]*U,sp[i+2]*U,(sp[i+1]-sp[i])*U,U);nRest.call(g);g.__inPx=0;return true;}
  function fillSpans(cmds,U,rule){var subs=flat(cmds,U);if(!subs.length)return null;var E=[],y0=1e9,y1=-1e9;
    for(var s3=0;s3<subs.length;s3++){var sb=subs[s3];for(var i=0;i<sb.length;i++){var A=sb[i],B=sb[(i+1)%sb.length];if(A[1]===B[1])continue;E.push(A[1]<B[1]?[A[0],A[1],B[0],B[1],1]:[B[0],B[1],A[0],A[1],-1]);if(A[1]<y0)y0=A[1];if(B[1]<y0)y0=B[1];if(A[1]>y1)y1=A[1];if(B[1]>y1)y1=B[1];}}
    if(!E.length||y1-y0>2000)return false;var out=[],ev=rule==="evenodd",xs=[];
    for(var y=Math.floor(y0);y<=Math.ceil(y1);y++){var yc=y+0.5;xs.length=0;for(var i2=0;i2<E.length;i2++){var e=E[i2];if(yc<e[1]||yc>=e[3])continue;xs.push(e[0]+(yc-e[1])*(e[2]-e[0])/(e[3]-e[1]),e[4]);}
      if(!xs.length)continue;var pr=[];for(var q=0;q<xs.length;q+=2)pr.push([xs[q],xs[q+1]]);pr.sort(function(a,b){return a[0]-b[0];});
      var w=0;for(var k=0;k<pr.length-1;k++){w=ev?(w^1):w+pr[k][1];if(ev?w:w!==0){var xa=Math.round(pr[k][0]),xb=Math.round(pr[k+1][0]);if(xb>xa){if(out.length&&out[out.length-1]===y&&out[out.length-2]===xa)out[out.length-2]=xb;else out.push(xa,xb,y);}}}}
    return out;}
  function fillCells(cmds,U,rule){var subs=flat(cmds,U);if(!subs.length)return null;var E=[],y0=1e9,y1=-1e9;
    subs.forEach(function(sb){for(var i=0;i<sb.length;i++){var A=sb[i],B=sb[(i+1)%sb.length];if(A[1]===B[1])continue;E.push(A[1]<B[1]?[A[0],A[1],B[0],B[1],1]:[B[0],B[1],A[0],A[1],-1]);y0=Math.min(y0,A[1],B[1]);y1=Math.max(y1,A[1],B[1]);}});
    if(!E.length||y1-y0>2000)return false;var cells=new Set(),ev=rule==="evenodd";
    for(var y=Math.floor(y0);y<=Math.ceil(y1);y++){var yc=y+0.5,xs=[];for(var i2=0;i2<E.length;i2++){var e=E[i2];if(yc<e[1]||yc>=e[3])continue;xs.push([e[0]+(yc-e[1])*(e[2]-e[0])/(e[3]-e[1]),e[4]]);}
      if(!xs.length)continue;xs.sort(function(a,b){return a[0]-b[0];});var w=0;for(var k=0;k<xs.length-1;k++){w=ev?(w^1):w+xs[k][1];if(ev?w:w!==0){var xa=Math.round(xs[k][0]),xb=Math.round(xs[k+1][0]);for(var x=xa;x<xb;x++)cells.add((y<<16)|((x+32768)&65535));}}}
    return cells;}
  /* a curved clip (a round window, an oval rink) cut on the game-pixel grid too, so what's inside it has stepped edges */
  var nClip=P.clip;
  P.clip=function(rule){var r=this.__pr;if((rule===undefined||typeof rule==="string")&&r&&r.c.length&&live(this)&&r.c.some(function(c){return c[0]==="arc"||c[0]==="ellipse"||c[0]==="quadraticCurveTo"||c[0]==="bezierCurveTo";})){
      try{var U=unit(this.canvas),cells=fillCells(r.c,U,rule);if(cells&&cells.size){var rows={};cells.forEach(function(key){var y=key>>16,x=(key&65535)-32768;(rows[y]||(rows[y]=[])).push(x);});var T=this.getTransform();
        N.beginPath.call(this);nSet.call(this,1,0,0,1,0,0);for(var y in rows){var xs=rows[y].sort(function(a,b){return a-b;}),st=xs[0],pv=st;for(var i=1;i<=xs.length;i++){var x=xs[i];if(x===pv+1){pv=x;continue;}N.rect.call(this,st*U,(+y)*U,(pv-st+1)*U,U);st=pv=x;}}
        nSet.call(this,T);return nClip.call(this,"nonzero");}}catch(e){}}
    return nClip.apply(this,arguments);};
  /* snap soft edges hard: a pixel fainter than half the strongest one around it goes; the rest take that strongest value */
  function snap(w,h){var id=O.getImageData(0,0,w,h),d=id.data,A=new Uint8Array(w*h),i,x,y;for(i=0;i<w*h;i++)A[i]=d[i*4+3];
    for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;var a=A[i];if(!a)continue;var M=a;for(var dy=-1;dy<=1;dy++){var yy=y+dy;if(yy<0||yy>=h)continue;for(var dx=-1;dx<=1;dx++){var xx=x+dx;if(xx<0||xx>=w)continue;var v=A[yy*w+xx];if(v>M)M=v;}}
      d[i*4+3]=a*2<M?0:M;}O.putImageData(id,0,0);}
  /* draw cmds (path pieces, each with the transform it was given in) small, snap, and put it back big */
  function render(g,cmds,box,how,T,extra){var c=g.canvas,U=unit(c),pad=2*U;
    if(how==="stroke"&&fastStroke(g,cmds,T,U))return true;if(how==="fill"&&fastFill(g,cmds,U,extra))return true;if(how==="stroke")pad+=g.lineWidth*Math.max(Math.hypot(T.a,T.b),Math.hypot(T.c,T.d))/2;
    var lx0=Math.floor(Math.max(0,box[0]-pad)/U),ly0=Math.floor(Math.max(0,box[1]-pad)/U),lx1=Math.ceil(Math.min(c.width,box[2]+pad)/U),ly1=Math.ceil(Math.min(c.height,box[3]+pad)/U),w=lx1-lx0,h=ly1-ly0;
    if(w<=0||h<=0)return true;if(w*h>360000)return false;   /* too big to redo every frame: leave it */
    var key=null;if(how!=="image"&&w*h<=90000){var ks=how+"|"+U+"|"+lx0+","+ly0+","+w+","+h+"|"+(typeof g.fillStyle==="string"?g.fillStyle:"G")+"|"+(typeof g.strokeStyle==="string"?g.strokeStyle:"G")+"|"+g.lineWidth+"|"+(extra||"");
      if(typeof g.fillStyle==="string"&&typeof g.strokeStyle==="string"){for(var q=0;q<cmds.length;q++){var cm=cmds[q],mm=cm[2];ks+="|"+cm[0]+":"+cm[1].map(function(v){return typeof v==="number"?Math.round(v*4)/4:v;}).join(",")+"@"+[mm.a,mm.b,mm.c,mm.d,mm.e,mm.f].map(function(v){return Math.round(v*100)/100;}).join(",");}
        var tk=[T.a,T.b,T.c,T.d,T.e,T.f].map(function(v){return Math.round(v*100)/100;}).join(",");key=ks+"|T"+tk;var hit=CACHE.get(key);
        if(hit){CACHE.delete(key);CACHE.set(key,hit);g.__inPx=1;g.save();g.setTransform(1,0,0,1,0,0);N.drawImage.call(g,hit,0,0,w,h,lx0*U,ly0*U,w*U,h*U);g.restore();g.__inPx=0;return true;}}}
    if(OFF.width<w)OFF.width=Math.ceil(w*1.25);if(OFF.height<h)OFF.height=Math.ceil(h*1.25);
    O.setTransform(1,0,0,1,0,0);O.globalAlpha=1;O.globalCompositeOperation="source-over";N.clearRect.call(O,0,0,w,h);
    var k=1/U;function tf(m){O.setTransform(m.a*k,m.b*k,m.c*k,m.d*k,m.e*k-lx0,m.f*k-ly0);}
    O.fillStyle=g.fillStyle;O.strokeStyle=g.strokeStyle;O.lineCap=g.lineCap;O.lineJoin=g.lineJoin;O.miterLimit=g.miterLimit;O.setLineDash(g.getLineDash());O.lineDashOffset=g.lineDashOffset;O.imageSmoothingEnabled=false;
    if(how==="image"){tf(T);N.drawImage.apply(O,extra);}
    else{N.beginPath.call(O);for(var i=0;i<cmds.length;i++){tf(cmds[i][2]);N[cmds[i][0]].apply(O,cmds[i][1]);}tf(T);
      if(how==="stroke"){var sc=Math.max(Math.hypot(T.a,T.b),Math.hypot(T.c,T.d))||1;O.lineWidth=Math.max(g.lineWidth,U/sc);N.stroke.call(O);}else N.fill.call(O,extra||"nonzero");}
    if(w*h<=SNAPMAX)snap(w,h);
    var src=OFF;if(key){var cc=document.createElement("canvas");cc.width=w;cc.height=h;cc.__nopx=1;cc.__pxC=1;cc.getContext("2d").drawImage(OFF,0,0,w,h,0,0,w,h);src=cc;CACHE.set(key,cc);if(CACHE.size>400)CACHE.delete(CACHE.keys().next().value);}
    g.__inPx=1;g.save();g.setTransform(1,0,0,1,0,0);N.drawImage.call(g,src,0,0,w,h,lx0*U,ly0*U,w*U,h*U);g.restore();g.__inPx=0;return true;}
  P.stroke=function(p){if(p===undefined&&live(this)&&this.__pr&&this.__pr.c.length){try{if(render(this,this.__pr.c,this.__pr.b,"stroke",this.getTransform()))return;}catch(e){this.__inPx=0;}}return N.stroke.apply(this,arguments);};
  P.fill=function(p){if((p===undefined||typeof p==="string")&&live(this)&&this.__pr&&this.__pr.c.length){try{if(render(this,this.__pr.c,this.__pr.b,"fill",this.getTransform(),p))return;}catch(e){this.__inPx=0;}}return N.fill.apply(this,arguments);};
  function turned(m){return Math.abs(m.b)>1e-3||Math.abs(m.c)>1e-3;}
  /* whether the drawing is turned right now, kept up as it changes (save / restore / rotate / setTransform), so plain boxes never
     have to ask for the transform */
  var nSave=P.save,nRest=P.restore,nRot=P.rotate,nTf=P.transform,nSet=P.setTransform,nReset=P.resetTransform;
  var nTr=P.translate,nSc=P.scale;
  P.translate=function(){bump(this);return nTr.apply(this,arguments);};P.scale=function(){bump(this);return nSc.apply(this,arguments);};
  P.save=function(){(this.__rs||(this.__rs=[])).push(!!this.__rot);return nSave.apply(this,arguments);};
  P.restore=function(){bump(this);if(this.__rs&&this.__rs.length)this.__rot=this.__rs.pop();return nRest.apply(this,arguments);};
  P.rotate=function(a){bump(this);if(Math.abs(Math.sin(a))>1e-3)this.__rot=true;return nRot.apply(this,arguments);};
  P.transform=function(a,b,c,d){bump(this);if(Math.abs(b)>1e-3||Math.abs(c)>1e-3)this.__rot=true;return nTf.apply(this,arguments);};
  P.setTransform=function(a,b,c,d){bump(this);if(arguments.length>=4)this.__rot=Math.abs(b)>1e-3||Math.abs(c)>1e-3;else{var m=a||{};this.__rot=Math.abs(m.b||0)>1e-3||Math.abs(m.c||0)>1e-3;}return nSet.apply(this,arguments);};
  if(nReset)P.resetTransform=function(){bump(this);this.__rot=false;return nReset.apply(this,arguments);};
  function mayTurn(g){return !!g.__rot;}
  /* a box drawn turned: through the same game-pixel grid, so its edges are pixels too */
  P.fillRect=function(x,y,w,h){if(mayTurn(this)&&live(this)){var m=this.getTransform();if(turned(m)){var b=[1e9,1e9,-1e9,-1e9];grow(b,m,x,y);grow(b,m,x+w,y);grow(b,m,x,y+h);grow(b,m,x+w,y+h);
      try{if(render(this,[["rect",[x,y,w,h],m]],b,"fill",m))return;}catch(e){this.__inPx=0;}}}return N.fillRect.apply(this,arguments);};
  /* sprites drawn turned are left to the browser (smoothing is off, so they stay hard-edged): copying them through the small
     canvas each frame stalls the graphics card */
})();
