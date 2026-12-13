
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { JSDOM } = require("jsdom");

const script = fs.readFileSync(path.resolve(__dirname, "../../../../script/dev/codeforces-better.user.js"), "utf8");
const modern = script.split("// BEGIN Codeforces Modern fork\n")[1].split("// END Codeforces Modern fork")[0];
const listing = '<table class="problems"><tbody>' + ["A","B","C"].map(id =>
  '<tr><td class="id"><a href="/contest/42/problem/' + id + '">' + id +
  '</a></td><td><a>Problem ' + id + '</a></td></tr>'
).join("") + '<tr><td class="id"><a href="/gym/42/problem/X">X</a></td></tr></tbody></table>';
const page = (id, extra = "") => '<div id="pageContent"><div class="problem-statement">' +
  '<div class="header"><div class="title">' + id + '. Problem ' + id + '</div></div>' +
  '<div class="sample-tests"><pre><div class="test-example-line">4 </div>' +
  '<div class="test-example-line"> 5</div></pre></div>' + extra + '</div></div>';
const html = '<!doctype html><div id="page"><div id="pageContent">' +
  '<div class="second-level-menu">Navigation</div><div class="problem-statement">Original problem A</div>' +
  '<form id="editor"><textarea id="draft">draft A</textarea></form></div><div id="sidebar">Submit A</div></div>';
const waitFor = async check => {
  for (let i = 0; i < 80; i++) {
    if (check()) return;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.ok(check(), "condition never became true");
};

function harness(t, { href="https://codeforces.com/contest/42/problem/A", serve, settings={} } = {}) {
  const dom = new JSDOM(html, { runScripts:"outside-only", url:href });
  const w = dom.window;
  t.after(() => w.close());
  const calls = [];
  const clipboard = [];
  const typeset = [];
  Object.assign(w, {
    GM_getValue: (key,fallback) => settings[key] ?? fallback,
    GM_addStyle(css) {
      const style = w.document.createElement("style");
      style.textContent = css;
      w.document.head.append(style);
    },
    GM_setClipboard: text => clipboard.push(text),
    OJBetter: { typeOfPage:{}, localization:{ scriptLang:"en" } },
    AbortSignal, AbortController,
    scrollTo() {},
    unsafeWindow:{ MathJax:{ Hub:{ Queue: ([, , root]) => typeset.push(root) } } },
    async fetch(url, options) {
      assert.equal(options.mode, "same-origin");
      assert.equal(options.redirect, "error");
      const u = new URL(url);
      calls.push(u.pathname + u.search);
      const body = serve ? await serve(u, options) : u.pathname.endsWith("/42") ? listing :
        page(u.pathname.split("/").pop());
      return { ok:body !== false, url:u.href, headers:{ get:()=> "text/html; charset=UTF-8" }, text:async()=> body };
    },
  });
  w.eval(modern + "\ncfModernStyle(); cfModernContestReader();");
  const el = s => w.document.querySelector(s);
  const chip = id => [...w.document.querySelectorAll(".cfm-chip")].find(a => a.textContent === id);
  const click = id => chip(id).dispatchEvent(new w.MouseEvent("click",{ bubbles:true,cancelable:true }));
  return { w, el, chip, click, calls, clipboard, typeset };
}

test("switches statements, copies exact sample spacing, keeps native draft, and restores back", async t => {
  const h = harness(t);
  await waitFor(() => h.chip("B"));
  const draft = h.el("#draft");
  assert.equal(h.chip("X"), undefined);
  assert.equal(h.click("B"), false);
  await waitFor(() => h.el(".cfm-statement .title"));
  assert.equal(h.el(".cfm-statement .title").textContent,"B. Problem B");
  assert.equal(h.w.location.pathname,"/contest/42/problem/A");
  assert.equal(h.w.location.hash,"#cfm-problem-B");
  assert.equal(h.w.getComputedStyle(h.el("#editor")).display,"none");
  assert.equal(h.el(".cfm-controls .cfm-open").pathname,"/contest/42/problem/B");
  assert.equal(draft,h.el("#draft"));
  assert.equal(draft.value,"draft A");
  assert.equal(h.typeset.length,1);
  h.el(".cfm-copy").click();
  assert.deepEqual(h.clipboard,["4 \n 5"]);
  h.w.history.back();
  await waitFor(() => h.el(".cfm-reader").hidden);
  assert.notEqual(h.w.getComputedStyle(h.el("#editor")).display,"none");
  assert.equal(h.chip("A").getAttribute("aria-current"),"true");
  h.w.history.forward();
  await waitFor(() => h.el(".cfm-statement .title"));
  assert.equal(h.calls.filter(url => url.endsWith("/B")).length,1);
});

test("a slow stale response cannot displace the latest selection", async t => {
  let resolveB;
  const h = harness(t, { serve:(u,options) => {
    if (u.pathname.endsWith("/42")) return listing;
    if (u.pathname.endsWith("/B")) return new Promise(resolve => {
      resolveB=()=>{assert.equal(options.signal.aborted,true); resolve(page("B"));};
    });
    return page("C");
  }});
  await waitFor(() => h.chip("B"));
  h.click("B");
  h.click("C");
  await waitFor(() => h.el(".cfm-statement .title")?.textContent.startsWith("C."));
  resolveB();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(h.el(".cfm-statement .title").textContent,"C. Problem C");
  assert.equal(h.chip("C").getAttribute("aria-current"),"true");
});

test("rejects login/error or a wrong problem and offers native fallback without changing draft", async t => {
  const h = harness(t, { serve:u=>u.pathname.endsWith("/42") ? listing :
    u.pathname.endsWith("/B") ? page("A") : false });
  await waitFor(() => h.chip("C"));
  h.click("B");
  await waitFor(() => h.el(".cfm-error"));
  assert.equal(h.el(".cfm-statement"),null);
  h.click("C");
  await waitFor(() => h.el(".cfm-error"));
  assert.equal(h.el(".cfm-controls .cfm-open").pathname,"/contest/42/problem/C");
  h.el(".cfm-controls button").click();
  assert.equal(h.el("#draft").value,"draft A");
  assert.equal(h.el(".cfm-reader").hidden,true);
  assert.equal(h.el(".cfm-reader").hasAttribute("aria-busy"),false);
});

test("keeps locale and content while excluding active document elements", async t => {
  const extra = '<div id="collision"><script>unused()</script><form action="/submit"><input>' +
    '</form><a href="javascript:void(0)" onclick="unused()">Bad URL</a>' +
    '<img src="/diagram.png" onerror="unused()"><img src="https://other.example/track.png">' +
    '<a href="/blog/entry/1">Native link</a><svg onload="unused()"></svg></div>';
  const h = harness(t,{ href:"https://codeforces.com/contest/42/problem/A?locale=ru#cfm-problem-B",
    serve:u=>u.pathname.endsWith("/42") ? listing : page("B",extra) });
  await waitFor(() => h.el(".cfm-statement"));
  assert.deepEqual(h.calls,["/contest/42?locale=ru","/contest/42/problem/B?locale=ru"]);
  const root = h.el(".cfm-statement");
  assert.equal(root.querySelector("script,form,input,svg,[id],[onclick],[onerror]"),null);
  assert.equal(root.querySelector("a").hasAttribute("href"),false);
  assert.equal(root.querySelector("img").src,"https://codeforces.com/diagram.png");
  assert.equal(root.querySelector("img").getAttribute("loading"),"lazy");
  assert.equal(root.querySelectorAll("img")[1].hasAttribute("src"),false);
});

test("leaves modified clicks alone and honors opt-out", async t => {
  const h = harness(t);
  await waitFor(() => h.chip("B"));
  const event = new h.w.MouseEvent("click",{ bubbles:true,cancelable:true,ctrlKey:true });
  let prevented;
  h.w.document.addEventListener("click", e=>{prevented=e.defaultPrevented; e.preventDefault(); }, {once:true});
  h.chip("B").dispatchEvent(event);
  assert.equal(prevented,false);
  assert.equal(h.w.location.hash,"");
  assert.equal(h.calls.length,1);
  const disabled = harness(t, { settings:{cfModernFast:false,cfModernStyle:false} });
  assert.equal(disabled.el(".cfm-toolbar"),null);
  assert.equal(disabled.el("html").classList.contains("cfm"),false);
  assert.equal(disabled.calls.length,0);
});

test("reuses a hover prefetch and suppresses it with Save-Data", async t => {
  let finishB;
  const h = harness(t, { serve:u=>u.pathname.endsWith("/42") ? listing :
    new Promise(resolve=> { finishB=()=>resolve(page("B")); }) });
  await waitFor(() => h.chip("B"));
  const enter = a => {
    const event = new h.w.Event("pointerenter");
    event.pointerType = "mouse";
    a.dispatchEvent(event);
  };
  Object.defineProperty(h.w.navigator,"connection",{value:{saveData:true},configurable:true});
  enter(h.chip("C"));
  await new Promise(resolve=>setTimeout(resolve,350));
  assert.equal(h.calls.length,1);
  Object.defineProperty(h.w.navigator,"connection",{value:{saveData:false},configurable:true});
  enter(h.chip("B"));
  await waitFor(() => finishB);
  h.click("B");
  finishB();
  await waitFor(() => h.el(".cfm-statement"));
  assert.deepEqual(h.calls,["/contest/42","/contest/42/problem/B"]);
});

test("workspace aligns the existing search without recreating the form or its state", t => {
  const h = harness(t, { href:"https://codeforces.com/" });
  const page = h.el("#page");
  page.insertAdjacentHTML("afterbegin",
    '<header id="header"></header><nav class="menu-box"><div class="menu-list-container">' +
    '<a href="/problemset">Problemset</a><a href="/contests">Contests</a></div>' +
    '<div class="search"><form action="/search"><input name="q" value="graphs">' +
    '<input type="hidden" name="locale" value="en"></form></div></nav>');
  const native = h.el("form[action='/search']");
  let submitted = false;
  native.addEventListener("submit", e => { e.preventDefault(); submitted = true; });
  h.w.eval("cfModernWorkspace(); cfModernWorkspace();");
  assert.equal(h.el(".cfm-search-slot form"),native);
  assert.equal(h.w.document.querySelectorAll(".cfm-search-slot").length,1);
  assert.equal(h.el(".cfm-hero .cfm-primary").pathname,"/problemset");
  assert.equal(h.w.document.querySelectorAll(".cfm-hero").length,1);
  assert.equal(h.el("input[name=q]").getAttribute("aria-label"),"Search Codeforces");
  assert.deepEqual([...new h.w.FormData(native)],[["q","graphs"],["locale","en"]]);
  native.dispatchEvent(new h.w.Event("submit",{cancelable:true}));
  assert.equal(submitted,true);
});
