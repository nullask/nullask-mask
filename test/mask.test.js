import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { report } from "nullask-leak";
import { mask, unmask } from "../src/index.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const vectors = JSON.parse(read("vectors.json"));

for (const v of vectors)
  test(`vector: ${v.text.slice(0, 40)}`, () => {
    const { masked, key } = mask(v.text);
    assert.deepEqual({ masked, key: key.map((k) => [k.code, k.value]), back: unmask(masked, key) }, { masked: v.masked, key: v.key, back: v.back });
  });

const { text } = vectors[0], { masked, key } = mask(text);

test("the same value gets the same code name", () => assert.equal(masked, "Quote AMOUNT_1 TOKEN_A to TOKEN_B on CHAIN_1 for WALLET_1. Sell AMOUNT_2 TOKEN_B and AMOUNT_1 TOKEN_A."));

test("the key brings the real text back", () => assert.equal(unmask(masked, key), text));

test("an unknown code name stays", () => assert.equal(unmask("Use TOKEN_A, not TOKEN_Z.", key), "Use USDC, not TOKEN_Z."));

test("a code name that the text uses is not used again", () => assert.ok(!mask("TOKEN_A is a name. Buy USDC.").key.some((k) => k.code === "TOKEN_A")));

test("the masked text has a low score", () => {
  assert.equal(report(text).score, 90);
  assert.equal(report(masked).score, 15);
});

test("the other languages have the same version", () => {
  const { version } = JSON.parse(read("package.json"));
  for (const f of ["python/pyproject.toml", "rust/Cargo.toml"]) assert.equal(read(f).match(/^version = "(.*)"/m)[1], version, f);
});
