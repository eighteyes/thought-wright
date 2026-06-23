const fs=require("fs");
const html=fs.readFileSync(process.argv[1],"utf8");
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
let m,i=0,bad=0;
while((m=re.exec(html))){i++;try{new Function(m[1]);}catch(e){bad++;console.log("SCRIPT #"+i+" PARSE ERROR:",e.message);}}
console.log("inline scripts checked:",i,"| parse errors:",bad);
