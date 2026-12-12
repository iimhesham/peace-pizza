// بيبني pwa/precache.json: قايمة كل ملفات الموقع اللي بتتحمّل في الصفحتين،
// بالـ?v= بتاعها زي ما هي في الـHTML بالظبط، عشان الـservice worker يحمّلها
// مرة واحدة وقت التثبيت وتفتح أوفلاين. شغّله من جذر الريبو: node pwa/build-precache.mjs
import { readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PAGES = ["index.html", "career-sim/index.html"];
const urls = new Set();

for (const page of PAGES) {
  const html = await readFile(path.join(ROOT, page), "utf8");
  const dir = page.includes("/") ? page.slice(0, page.lastIndexOf("/") + 1) : "";
  /* ملفات بتتحمّل متأخر بـ src="x.js?v="+V — الرقم V متعرّف في نفس الصفحة،
     من غيره السطر بيتحفظ بـ?v= فاضي والملف مايتحمّلش أوفلاين. */
  const vconst = html.match(/var\s+V\s*=\s*"(\d+)"/);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let u = m[1].trim();
    if (!u || /^(https?:|data:|mailto:|tel:|javascript:|#|\/\/)/i.test(u)) continue;
    if (u.startsWith("/")) continue;
    u = u.split("#")[0];
    if (!u) continue;
    if (/\?v=$/.test(u)) { if (!vconst) continue; u += vconst[1]; }
    const rel = path.posix.normalize(dir + u);
    urls.add(rel === "." || rel === ".." || rel === "./" || rel === "../" ? "index.html" : rel.replace(/^\.\//, ""));
  }
  urls.add(page);
}

for (const extra of ["manifest.json", "career-sim/"]) urls.add(extra);

const list = [...urls].sort();
const missing = [];
for (const u of list) {
  const p = path.join(ROOT, decodeURIComponent(u.split("?")[0]));
  const s = await stat(p).catch(() => null);
  if (!s) missing.push(u);
  else if (s.isDirectory()) continue;
}
if (missing.length) {
  console.error("مش موجودة:", missing.join(", "));
  process.exit(1);
}
await writeFile(path.join(ROOT, "pwa/precache.json"), JSON.stringify(list, null, 0) + "\n");
console.log(`precache.json: ${list.length} URLs`);
