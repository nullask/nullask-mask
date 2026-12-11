import { kinds, scan } from "nullask-leak";

/** Replaces each name, size, wallet and time with a code name. The same value always gets the same code name. */
export function mask(text) {
  const key = [], count = {}, names = new Map();
  let masked = "", at = 0;
  for (const s of scan(text)) {
    const base = kinds[s.kind].code;
    if (!base) continue;
    const id = base + s.value.toLowerCase();
    let code = names.get(id);
    if (!code) {
      do { // a code name that the text already uses would break the way back
        const n = (count[base] = (count[base] ?? 0) + 1);
        code = `${base}_${base === "TOKEN" && n <= 26 ? String.fromCharCode(64 + n) : n}`;
      } while (text.includes(code));
      names.set(id, code);
      key.push({ code, value: s.value });
    }
    masked += text.slice(at, s.start);
    if (/\w/.test(masked.at(-1) ?? "")) masked += " "; // "12ETH" must not become one word
    masked += code;
    at = s.end;
  }
  return { masked: masked + text.slice(at), key };
}

/** Puts the real values back. It leaves a code name that is not in the key. */
export const unmask = (text, key) => text.replace(/\b[A-Z]+_(?:[A-Z]|\d+)\b/g, (c) => key.find((k) => k.code === c)?.value ?? c);
