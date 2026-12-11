"""Replace the real names, sizes and wallets in a prompt with code names, then put them back in the reply."""

import re
from dataclasses import dataclass

from nullask_leak import KINDS, scan


@dataclass(frozen=True)
class KeyEntry:
    code: str
    value: str


def mask(text: str) -> tuple[str, list[KeyEntry]]:
    """Replaces each name, size, wallet and time with a code name. The same value always gets the same code name."""
    key: list[KeyEntry] = []
    count: dict[str, int] = {}
    names: dict[tuple[str, str], str] = {}
    masked, at = "", 0
    for s in scan(text):
        base = KINDS[s.kind].get("code")
        if not base:
            continue
        known = (base, s.value.lower())
        while known not in names:
            n = count[base] = count.get(base, 0) + 1
            code = f"{base}_{chr(64 + n) if base == 'TOKEN' and n <= 26 else n}"
            if code not in text:  # a code name that the text already uses would break the way back
                names[known] = code
                key.append(KeyEntry(code, s.value))
        masked += text[at : s.start]
        if re.match(r"\w", masked[-1:], re.A):
            masked += " "  # "12ETH" must not become one word
        masked += names[known]
        at = s.end
    return masked + text[at:], key


def unmask(text: str, key: list[KeyEntry]) -> str:
    """Puts the real values back. It leaves a code name that is not in the key."""
    values = {k.code: k.value for k in key}
    return re.sub(r"\b[A-Z]+_(?:[A-Z]|\d+)\b", lambda m: values.get(m[0], m[0]), text, flags=re.A)
