/* Rebuilds Assets/slots/manifest.json from the PNGs in Assets/slots.
   Run from the repo root after adding art:  node tools/slots_manifest.js */
var fs=require("fs"),path=require("path");
var dir=path.join(__dirname,"..","Assets","slots");
var ids=fs.readdirSync(dir).filter(function(f){return /\.png$/i.test(f);}).map(function(f){return f.replace(/\.png$/i,"");}).sort();
fs.writeFileSync(path.join(dir,"manifest.json"),JSON.stringify(ids,null,1)+"\n");
console.log(ids.length+" slot PNG"+(ids.length===1?"":"s")+" listed: "+(ids.join(", ")||"(none)"));
