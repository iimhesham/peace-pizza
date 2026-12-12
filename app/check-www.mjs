// بوّابة قبل البيلد: كل ملف محلي مذكور في صفحات www لازم يكون موجود فعلًا،
// عشان الـAPK ما يطلعش ناقص لعبة أو ستايل.
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const WWW = path.join(import.meta.dirname, "www");
const PAGES = ["index.html", "career-sim/index.html"];
const missing = [];
let checked = 0;

for (const page of PAGES) {
  const file = path.join(WWW, page);
  const html = await readFile(file, "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let u = m[1].trim();
    if (!u || /^(https?:|data:|mailto:|tel:|javascript:|#|\/\/)/i.test(u)) continue;
    if (u.startsWith("/")) { missing.push(`${page}: absolute path ${u}`); continue; }
    u = u.split("#")[0].split("?")[0];
    if (!u) continue;
    checked++;
    const target = path.resolve(path.dirname(file), u);
    if (!target.startsWith(WWW)) { missing.push(`${page}: escapes www ${u}`); continue; }
    const s = await stat(target).catch(() => null);
    if (!s) missing.push(`${page}: ${u}`);
  }
}
if (missing.length) {
  console.error("ناقص في www:\n  " + missing.join("\n  "));
  process.exit(1);
}
console.log(`check-www: ${checked} local references resolved`);
