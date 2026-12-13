
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const css = fs.readFileSync(path.join(root,"resources/styles/codeforces-shadcn.css"),"utf8").replace(/\r\n/g,"\n");
const file = path.join(root,"script/dev/codeforces-better.user.js");
const script = fs.readFileSync(file,"utf8").replace(/\r\n/g,"\n");
const begin = "// BEGIN embedded Codeforces theme (generated)";
const end = "// END embedded Codeforces theme (generated)";
const start = script.indexOf(begin);
const stop = script.indexOf(end,start);
if (start < 0 || stop < 0) throw new Error("Missing theme markers");
const tick = String.fromCharCode(96);
const output = script.slice(0,start) + begin + "\nconst cfModernThemeCSS = " +
  tick + "\n" + css.replaceAll("\\","\\\\").replaceAll(tick,"\\" + tick).replaceAll("$","\\$") +
  tick + ";\n" + end + script.slice(stop + end.length);
if (process.argv.includes("--check")) {
  if (script !== output) {
    process.exitCode = 1;
    console.error("Embedded Codeforces theme is out of date. Run node tools/sync-codeforces-theme.cjs");
  }
} else if (script !== output) fs.writeFileSync(file,output);
