
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");
const script = fs.readFileSync("script/dev/codeforces-better.user.js","utf8").split("// BEGIN Codeforces Modern fork\n")[1].split("// END Codeforces Modern fork")[0];
const fixture = n => '<div id="pageContent"><article class="problem-statement"><div class="header"><div class="title">' + n + '. Prefix Sums</div><div>Time limit: 1 second · Memory limit: 256 MB</div></div>' +
'<p>Given an array of integers, answer a series of range-sum queries.</p>' +
'<div class="section-title">Input</div><p>The first line contains <i>n</i> and <i>q</i>. Then come the array values and the queries.</p>' +
'<div class="section-title">Output</div><p>For each query, print the sum on a separate line.</p>' +
'<div class="sample-tests"><div class="section-title">Examples</div><div class="input"><div>Input</div><pre>5 2<br>1 2 3 4 5<br>2 4<br>1 5</pre></div><div class="output"><div>Output</div><pre>9<br>15</pre></div></div></article></div>';
const listing = '<table class="problems">' + "ABCDE".split("").map(id=>'<tr><td class="id"><a href="/contest/42/problem/'+id+'">'+id+'</a></td><td><a>Sample problem '+id+'</a></td></tr>').join("") + '</table>';
const setup = 'window.GM_getValue=(k,v)=>v; window.GM_addStyle=css=>{const s=document.createElement("style");s.textContent=css;document.head.append(s)}; window.GM_setClipboard=(s)=>document.body.dataset.copied=s; window.unsafeWindow=window; window.OJBetter={typeOfPage:{},localization:{scriptLang:"en"}};';
const verify = 'cfModernStyle(); cfModernContestReader(); const check=setInterval(()=>{ const active=document.querySelector(".cfm-statement .title"); if (!active) return; clearInterval(check); document.querySelector(".cfm-copy").click(); if(active.textContent.startsWith("B.") && document.querySelector("#draft").value==="original draft" && document.body.dataset.copied.includes("5 2") && getComputedStyle(document.querySelector("#draft").parentElement).display==="none" && performance.getEntriesByType("navigation").length===1) document.body.dataset.passed="true"; },25);';
const server = http.createServer((req,res)=>{
  const pathname = new URL(req.url,"http://localhost").pathname;
  res.setHeader("Content-Type","text/html; charset=utf-8");
  if(pathname==="/contest/42") return res.end(listing);
  if(pathname==="/contest/42/problem/B") return res.end(fixture("B"));
  const theme = req.url.includes("dark")?' data-theme="dark"':'';
  res.end('<!doctype html><html'+theme+'><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}#header{padding:16px 0}#sidebar{float:right;width:230px}#pageContent{margin-right:250px}.menu-box{padding:12px}.second-level-menu{padding:12px}a{color:inherit}</style><body><div id="page"><header id="header"><strong style="font-size:24px">CODEFORCES</strong></header><nav class="menu-box">Home　Contests　Problemset　Groups　Rating</nav><aside id="sidebar">Contest details</aside>'+fixture("A").replace('<article','<nav class="second-level-menu">Problems　Submit　My submissions　Standings</nav><form><textarea id="draft">original draft</textarea></form><article')+'</div><script>'+setup+script+verify+'</script></body></html>');
});
const chrome = process.env.CHROME_PATH;
if (!chrome) throw Error("Set CHROME_PATH to your Chrome or Chromium executable");
const dir = fs.mkdtempSync(path.join(os.tmpdir(),"ojbetter-browser-qa-"));
function run(args, capture=false) {
  return new Promise((resolve,reject)=>{
    const task = spawn(chrome,args,{windowsHide:true,stdio:["ignore",capture?"pipe":"ignore","ignore"]});
    let out="";
    task.stdout?.on("data",b=>out+=b.toString());
    task.on("error",reject);
    task.on("close",code=>code===0?resolve(out):reject(Error("Chrome exited "+code)));
  });
}
server.listen(0,"127.0.0.1",async()=>{
  const origin = "http://127.0.0.1:"+server.address().port;
  const url = origin+"/contest/42/problem/A";
  const args = ["--headless","--disable-gpu","--hide-scrollbars","--disable-background-networking","--virtual-time-budget=3500"];
  try {
    const out = await run([...args,"--user-data-dir="+path.join(dir,"test"),"--dump-dom",url+"#cfm-problem-B"],true);
    if(!out.includes('data-passed="true"')) throw Error(out.split("</style>").at(-1).split("<script>")[0]);
    console.log("PASS Chromium: one document navigation, B preview, A draft preserved, sample copy");
    await Promise.all([
      run([...args,"--user-data-dir="+path.join(dir,"desktop"),"--window-size=1280,900","--screenshot="+path.join(dir,"desktop.png"),url+"#cfm-problem-B"]),
      run([...args,"--user-data-dir="+path.join(dir,"mobile"),"--window-size=480,900","--screenshot="+path.join(dir,"mobile-dark.png"),url+"?dark=1#cfm-problem-B"]),
    ]);
    console.log(dir);
  } catch(error){ console.error(error);process.exitCode=1; }
  finally { server.close(); }
});
