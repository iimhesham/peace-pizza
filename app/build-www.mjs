// يجمّع ملفات الموقع اللي على جيت هاب بيدج في www/ عشان تتلف في الـAPK.
// بياخد كل حاجة الموقع محتاجها وقت التشغيل، وبيسيب ملفات التستات والتطوير.
import { cp, rm, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(import.meta.dirname, "www");

const TOP = ["index.html", "manifest.json", "sw.js", "css", "js", "fonts", "icons", "img", "career-sim"];
const SKIP = [
  /^test_.*\.js$/, /\.test\.js$/, /^audit_.*\.js$/, /^check_.*\.js$/,
  /^run_all\.sh$/, /^gate_files\.js$/, /^NOTES\.md$/, /^\./,
];

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const name of await readdir(from)) {
    if (SKIP.some((re) => re.test(name))) continue;
    const a = path.join(from, name), b = path.join(to, name);
    const s = await stat(a);
    if (s.isDirectory()) await copyDir(a, b);
    else if (s.isFile()) await cp(a, b);
  }
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of TOP) {
  const a = path.join(root, name);
  const s = await stat(a).catch(() => null);
  if (!s) throw new Error(`missing site file: ${name}`);
  if (s.isDirectory()) await copyDir(a, path.join(out, name));
  else await cp(a, path.join(out, name));
}
// ملف الـprecache بس، مش سكربتات التوليد
await mkdir(path.join(out, "pwa"), { recursive: true });
await cp(path.join(root, "pwa/precache.json"), path.join(out, "pwa/precache.json"));
console.log("www built at", out);
