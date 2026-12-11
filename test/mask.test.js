import assert from "node:assert/strict";
import { test } from "node:test";
import { report } from "nullask-leak";
import { mask, unmask } from "../src/index.js";

const text = "Quote 40,000 USDC to ETH on Base for 0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed. Sell 5 ETH and 40,000 USDC.";
const { masked, key } = mask(text);

test("the same value gets the same code name", () => assert.equal(masked, "Quote AMOUNT_1 TOKEN_A to TOKEN_B on CHAIN_1 for WALLET_1. Sell AMOUNT_2 TOKEN_B and AMOUNT_1 TOKEN_A."));

test("the key brings the real text back", () => assert.equal(unmask(masked, key), text));

test("an unknown code name stays", () => assert.equal(unmask("Use TOKEN_A, not TOKEN_Z.", key), "Use USDC, not TOKEN_Z."));

test("a code name that the text uses is not used again", () => assert.ok(!mask("TOKEN_A is a name. Buy USDC.").key.some((k) => k.code === "TOKEN_A")));

test("the masked text has a low score", () => {
  assert.equal(report(text).score, 90);
  assert.equal(report(masked).score, 15);
});
