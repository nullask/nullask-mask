#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { mask, unmask } from "./index.js";

const args = process.argv.slice(2), back = args[0] === "--unmask";
if (back) args.shift();
const k = args.indexOf("--key"), file = k >= 0 ? args.splice(k, 2)[1] : undefined, text = args.join(" ");
if (!file || !text) {
  console.error('Use: nullask-mask --key key.json "<text>"\n     nullask-mask --unmask --key key.json "<reply>"');
  process.exit(2);
}
if (back) console.log(unmask(text, JSON.parse(readFileSync(file, "utf8"))));
else {
  const r = mask(text);
  writeFileSync(file, JSON.stringify(r.key, null, 2) + "\n", { mode: 0o600, flag: "wx" }); // wx: do not overwrite the key of another text
  console.log(r.masked);
}
