# nullask-mask

[![ci](https://github.com/nullask/nullask-mask/actions/workflows/ci.yml/badge.svg)](https://github.com/nullask/nullask-mask/actions/workflows/ci.yml)

Do not tell an AI model what you own.

nullask-mask replaces each token, size, wallet and time in a prompt with a code name. You send the code names. When the reply comes, the key puts the real values back. It makes no network request.

## Try it

```sh
npx -y github:nullask/nullask-mask --key key.json "Sell 40,000 USDC for ETH."
# Sell AMOUNT_1 TOKEN_A for TOKEN_B.

npx -y github:nullask/nullask-mask --unmask --key key.json "Split AMOUNT_1 TOKEN_A in two."
# Split 40,000 USDC in two.
```

Only your user account can read the key file. Delete it when you have the reply.

## Use it in code

```sh
npm install github:nullask/nullask-mask
```

```js
import { mask, unmask } from "nullask-mask";

const { masked, key } = mask("Sell 40,000 USDC for ETH.");
const reply = await askYourModel(masked);
console.log(unmask(reply, key));
```

## Limits

- The mask hides the values that [nullask-leak](https://github.com/nullask/nullask-leak) finds. It can miss a name that is not in its rules, so read the masked text before you send it.
- The action stays in the text. A reader of "Sell AMOUNT_1 TOKEN_A" knows that you sell something.
- A model can write a code name in a different way. Then that code name stays in the reply.

## Nullask

Nullask makes privacy tools for AI agents. [Try them in the app](https://dapp.nullask.com) or [read the docs](https://docs.nullask.com).

| Repo | What it does |
|---|---|
| [nullask-leak](https://github.com/nullask/nullask-leak) | Finds what a request gives away |
| [nullask-mask](https://github.com/nullask/nullask-mask) | Replaces real names with code names |
| [nullask-decoys](https://github.com/nullask/nullask-decoys) | Hides one request in a group |
| [nullask-mirror](https://github.com/nullask/nullask-mirror) | Calculates a swap price on your device |
| [nullask-mcp](https://github.com/nullask/nullask-mcp) | Gives all the tools to an AI agent |

Apache-2.0
