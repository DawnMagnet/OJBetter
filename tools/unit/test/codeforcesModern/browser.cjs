
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");
const file = path.resolve(__dirname,"../../../../script/dev/codeforces-better.user.js");
const script = fs.readFileSync(file,"utf8").split("// BEGIN Codeforces Modern fork\n")[1].split("// END Codeforces Modern fork")[0];

const statement = n => '<article class="problem-statement"><div class="header"><div class="title">' + n +
  '. Prefix Sums</div><div class="time-limit">Time limit: 1 second · Memory limit: 256 MB</div></div>' +
  '<p>Given an array of integers, answer a series of range-sum queries.</p>' +
  '<div class="section-title">Input</div><p>The first line contains <i>n</i> and <i>q</i>. Then come the array values and the queries.</p>' +
  '<div class="section-title">Output</div><p>For each query, print the sum on a separate line.</p>' +
  '<div class="sample-tests"><div class="section-title">Examples</div><div class="input"><div class="title">Input</div><pre>5 2<br>1 2 3 4 5<br>2 4<br>1 5</pre></div>' +
  '<div class="output"><div class="title">Output</div><pre>9<br>15</pre></div></div></article>';
const listing = '<table class="problems">' + "ABCDE".split("").map(id=>'<tr><td class="id"><a href="/contest/42/problem/'+id+'">'+id+'</a></td><td><a>Sample problem '+id+'</a></td></tr>').join("") + '</table>';
const menu = '<nav class="menu-box"><div class="menu-list-container"><ul class="menu-list"><li><a href="/">Home</a></li>' +
  '<li><a href="/contests">Contests</a></li><li class="current"><a href="/problemset">Problemset</a></li>' +
  '<li><a href="/groups">Groups</a></li><li><a href="/ratings">Rating</a></li><li><a href="/logout">Sign out</a></li></ul></div></nav>';
const tabs = '<nav class="second-level-menu"><ul class="second-level-menu-list"><li class="current"><a href="/contest/42">Problems</a></li>' +
  '<li><a href="/contest/42/submit">Submit</a></li><li><a href="/contest/42/my">My submissions</a></li>' +
  '<li><a href="/contest/42/standings">Standings and practice scoreboard</a></li><li class="backLava" style="width:80px;background:#aaa">Sliding bar</li></ul></nav>';
const problemset = '<h1>Problemset</h1><div class="datatable"><table class="problems"><thead><tr><th>#</th><th>Problem</th><th>Tags</th><th>Status</th></tr></thead><tbody>' +
  ['Prefix Sums','Find the Pair','Connected Components','Directed Paths'].map((title,i) =>
    '<tr><td><a href="/problemset/problem/42/'+"ABCD"[i]+'">42'+"ABCD"[i]+'</a></td><td>'+title+'</td><td><span class="tag-box">'+
    (i<2?'implementation':'graphs')+'</span></td><td><span class="verdict-'+['accepted','rejected','waiting','accepted'][i]+'">'+
    ['Accepted','Wrong answer','In queue','Accepted'][i]+'</span></td></tr>').join("") +
  '</tbody></table></div><div class="pagination"><span class="active">1</span> <a href="?page=2">2</a></div>';
const submission = '<h1>Submit solution</h1><form class="roundbox" id="native-submit" action="/contest/42/submit" method="post" style="padding:1rem">' +
  '<input type="hidden" name="csrf_token" value="fixture-only"><p><label for="problem">Problem</label> <select id="problem" name="submittedProblemIndex"><option>A</option><option>B</option></select></p>' +
  '<p><label for="draft">Source</label></p><textarea id="draft" name="source" rows="6" cols="35">int main() {}</textarea><p><input type="submit" value="Submit"></p></form>' +
  '<dialog class="OJBetter_setting_menu" id="fixture-settings"><h2>Codeforces Better settings</h2><label><input type="checkbox" checked> Enable fast problem reader</label></dialog>';
const blog = '<div class="topic"><div class="title">Round #42 · Editorial</div><div class="ttypography"><p>Welcome to the editorial.</p><blockquote>Start with the invariant.</blockquote><pre>prefix[i + 1] = prefix[i] + a[i];</pre></div></div>' +
  '<div class="comments"><article class="comment-table"><div class="info"><a class="user-red" style="color:#e00000" href="/profile/Tester">Tester</a> · today</div><p>Thanks for the explanation.</p></article></div>';
const longStatement = n => statement(n).replace("<p>Given", '<p style="height:1300px">Given');
const sidebar = '<aside id="sidebar"><section class="sidebox roundbox"><div class="caption">Contest #42</div><p style="padding-inline:1rem">Practice workspace</p></section></aside>';
const overflowingSample = '<div class="sample-tests"><div class="input"><pre style="max-height:72px;overflow:scroll">' + ("ABCDEF".repeat(50) + "\n").repeat(36) + "</pre></div></div>";
const hostStyles = 'body{margin:0;min-width:650px}#page{min-width:650px}#header{padding:18px 0;height:62px}#header strong{font-size:23px}#sidebar{float:right;width:225px}#pageContent{margin-right:250px}' +
  '.menu-list,.second-level-menu-list{list-style:none;margin:0;padding:0}.menu-list li,.second-level-menu-list li{display:inline-block}a{color:inherit}.topic,.comment-table{padding:1rem}';
const setup = 'window.GM_getValue=(k,v)=>v; window.GM_addStyle=css=>{const s=document.createElement("style");s.textContent=css;document.head.append(s)}; window.GM_setClipboard=s=>document.body.dataset.copied=s; window.unsafeWindow=window; window.OJBetter={typeOfPage:{},localization:{scriptLang:"en"}};';
const verify = `
  window.addEventListener("error",e=> document.body.dataset.error=e.message);
  cfModernStyle(); cfModernWorkspace(); cfModernCommand(); cfModernContestReader();
  const page = document.body.dataset.fixture;
  const dark = document.documentElement.hasAttribute("data-theme");
  const $ = s => document.querySelector(s);
  const pass = () => document.body.dataset.passed = "true";
  const hex = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
  document.body.dataset.reportedTheme = hex;
  if (hex === (dark ? "#191c1e" : "#fff") && $(".cfm-command-trigger")) {
    if (page === "home" && $(".cfm-hero h1") && $(".cfm-hero .cfm-primary").pathname === "/problemset" &&
      $(".cfm-section-heading h2").textContent === "Community feed" && $(".cfm-hero").nextElementSibling.id === "sidebar") pass();
    if (page === "problemset" && getComputedStyle($(".verdict-accepted")).color !== getComputedStyle($(".verdict-rejected")).color &&
      getComputedStyle($(".datatable")).overflowX === "auto") pass();
    if (page === "submit") {
      const form = $("#native-submit");
      const data = new FormData(form);
      $("#fixture-settings").showModal();
      if (form.method === "post" && data.get("csrf_token") === "fixture-only" && data.get("source") === "int main() {}" &&
        document.activeElement.closest("dialog") === $("#fixture-settings")) pass();
      $("#fixture-settings").close();
    }
    if (page === "blog" && getComputedStyle($(".user-red")).color === "rgb(224, 0, 0)") pass();
    if (page === "command") {
      $(".cfm-command-trigger").click();
      const search = $("#cfm-command-search");
      search.value = "probl";
      search.dispatchEvent(new Event("input", {bubbles:true}));
      if (document.activeElement === search && $(".cfm-command-list a")?.pathname === "/problemset") {
        search.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));
        if (document.activeElement === $(".cfm-command-list a")) pass();
      }
    }
        if (page === "overflow") {
      const sample = $(".sample-tests pre:last-child");
      const target = $("#forced-scroll pre");
      const style = getComputedStyle(target);
      const rows = document.querySelectorAll(".second-level-menu-list li:not(.backLava) a");
      const bounds = $(".second-level-menu-list").getBoundingClientRect();
      const navFits = [...rows].every(a => a.getBoundingClientRect().right <= bounds.right + 1);
      window.scrollTo(0,350);
      const rail = $(".cfm-toolbar");
      const railOK = innerWidth > 720 ? Math.round(rail.getBoundingClientRect().top) === 12 : getComputedStyle(rail).position === "static";
      const exact = target.textContent.trim().length === (300 + 1) * 36 - 1;
      const wrap = style.overflowX === "visible" && style.whiteSpace === "pre-wrap" &&
        target.scrollWidth <= target.clientWidth + 1 && target.scrollHeight <= target.clientHeight + 1 && target.clientHeight > 200;
      if (sample && exact && wrap && railOK && navFits && document.documentElement.scrollWidth <= innerWidth) pass();
      else document.body.dataset.scrollAudit = JSON.stringify({exact,wrap,railOK,navFits,root:document.documentElement.scrollWidth,view:innerWidth});
      window.scrollTo(0,0);
    }
    if (page === "contest" || page === "landing") {
      const rail = $(".cfm-toolbar");
      const main = $("#pageContent");
      const tabs = $(".second-level-menu-list");
      const desktop = innerWidth > 720;
      const unobstructed = getComputedStyle($(".backLava")).display === "none" &&
        getComputedStyle(tabs).overflowX === "visible" &&
        [...tabs.querySelectorAll("li a")].every(a => a.getBoundingClientRect().right <= tabs.getBoundingClientRect().right + 1);
      const aligned = desktop ? rail.getBoundingClientRect().right < main.getBoundingClientRect().left &&
        getComputedStyle(rail).position === "sticky" : rail.getBoundingClientRect().bottom <= main.getBoundingClientRect().top;
      const scrollbarFree = document.documentElement.scrollWidth <= innerWidth;
      if (page === "contest" && desktop) {
        window.scrollTo(0,300);
        if (Math.round(rail.getBoundingClientRect().top) !== 12) document.body.dataset.sticky = "failed";
        window.scrollTo(0,0);
      }
      const begin = setInterval(() => {
        if (!document.querySelector('.cfm-chip[href$="/B"]')) return;
        clearInterval(begin);
        $(".cfm-command-trigger").click();
        const search = $("#cfm-command-search");
        document.body.dataset.open = String($(".cfm-command").open);
        search.value = "sample problem b";
        search.dispatchEvent(new Event("input",{bubbles:true}));
        document.body.dataset.result = $(".cfm-command-list").textContent;
        $(".cfm-command-list a")?.click();
      },25);
      const check = setInterval(() => {
        const active = $(".cfm-statement .title");
        if (!active) return;
        clearInterval(check);
        $(".cfm-copy").click();
        if (active.textContent.startsWith("B.") && (page === "landing" || $("#draft").value === "original draft") && aligned && unobstructed && scrollbarFree && !document.body.dataset.sticky &&
          document.body.dataset.copied.includes("5 2") && getComputedStyle(page === "landing" ? $(".problems") : $("#draft").parentElement).display === "none" &&
          getComputedStyle($(".cfm-chip[aria-current]")).backgroundColor === (dark ? "rgb(38, 58, 54)" : "rgb(232, 238, 237)") &&
          !$(".cfm-command").open && performance.getEntriesByType("navigation").length === 1) pass();
      },25);
    }
  }
`;
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,"http://localhost");
  res.setHeader("Content-Type","text/html; charset=utf-8");
  if (url.pathname === "/contest/42" && !url.searchParams.has("panel")) return res.end(listing);
  if (/^\/contest\/42\/problem\/[B-E]$/.test(url.pathname)) return res.end('<div id="pageContent">'+statement(url.pathname.at(-1))+'</div>');
  const page = url.searchParams.get("panel") || "contest";
  const theme = url.searchParams.has("dark") ? ' data-theme="dark"' : '';
  const content = {
    contest: tabs+'<form><textarea id="draft">original draft</textarea></form>'+longStatement("A"),
    landing:tabs+listing,
    overflow:tabs+statement("A").replace("</article>", '<div id="forced-scroll">'+overflowingSample+"</div></article>"),
    home:blog, command: problemset, problemset, submit: submission, blog
  }[page];
  if (!content) return res.writeHead(404).end();
  res.end('<!doctype html><html'+theme+'><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<style>'+hostStyles+'</style></head><body data-fixture="'+page+'"><div id="page">'+
    '<header id="header"><strong>CODEFORCES</strong></header><div id="body">'+menu+sidebar+'<main id="pageContent">'+content+
    '</main></div><footer id="footer">Codeforces · local QA fixture</footer></div><script>'+setup+script+verify+'</script></body></html>');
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
  const args = ["--headless","--disable-gpu","--disable-background-networking","--virtual-time-budget=3500"];
  const cases = [
    ["home","/?panel=home","1230,950"],
    ["home-dark","/?panel=home&dark=1","500,960"],
    ["contest-light","/contest/42/problem/A","1280,960"],
    ["contest-dark","/contest/42/problem/A?dark=1","500,960"],
    ["landing","/contest/42?panel=landing","1120,830"],
    ["overflow-desktop","/contest/42/problem/A?panel=overflow","1120,830"],
    ["overflow-narrow","/contest/42/problem/A?panel=overflow&dark=1","500,830"],
    ["problemset","/problemset?panel=problemset","1200,720"],
    ["submit","/contest/42/submit?panel=submit&dark=1","1200,820"],
    ["blog","/blog/entry/1?panel=blog","1200,720"],
    ["command","/problemset?panel=command&dark=1","1200,720"],
  ];
  try {
    for (const [name,url,size] of cases) {
      const out = await run([...args,"--user-data-dir="+path.join(dir,name),"--dump-dom","--window-size="+size,
        "--screenshot="+path.join(dir,name+".png"), origin+url],true);
      if (!out.includes('data-passed="true"')) throw Error(name + ": " + out.split("</style>").at(-1).split("<script>")[0]);
      console.log("PASS Chromium: " + name);
    }
    console.log(dir);
  } catch(error){ console.error(error);process.exitCode=1; }
  finally { server.close(); }
});
