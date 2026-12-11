//! Replace the real names, sizes and wallets in a prompt with code names, then put them back in the reply.

use regex::Regex;
use serde::{Deserialize, Serialize};
use std::borrow::Cow;
use std::collections::HashMap;
use std::sync::OnceLock;

/// One code name and its real value.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct KeyEntry {
    pub code: String,
    pub value: String,
}

/// Replaces each name, size, wallet and time with a code name. The same value always gets the same code name.
pub fn mask(text: &str) -> (String, Vec<KeyEntry>) {
    let mut key: Vec<KeyEntry> = Vec::new();
    let mut count: HashMap<&str, u32> = HashMap::new();
    let mut names: HashMap<String, String> = HashMap::new();
    let (mut masked, mut at) = (String::new(), 0);
    for s in nullask_leak::scan(text) {
        let Some(base) = nullask_leak::kinds()[&s.kind].code.as_deref() else { continue };
        let code = names.entry(format!("{base}{}", s.value.to_lowercase())).or_insert_with(|| loop {
            let n = count.entry(base).or_default();
            *n += 1;
            let code = match n {
                1..=26 if base == "TOKEN" => format!("{base}_{}", (b'A' + *n as u8 - 1) as char),
                _ => format!("{base}_{n}"),
            };
            // A code name that the text already uses would break the way back.
            if !text.contains(&code) {
                key.push(KeyEntry { code: code.clone(), value: s.value.clone() });
                break code;
            }
        });
        masked.push_str(&text[at..s.start]);
        if masked.ends_with(|c: char| c.is_ascii_alphanumeric() || c == '_') {
            masked.push(' '); // "12ETH" must not become one word
        }
        masked.push_str(code);
        at = s.end;
    }
    masked.push_str(&text[at..]);
    (masked, key)
}

/// Puts the real values back. It leaves a code name that is not in the key.
pub fn unmask<'t>(text: &'t str, key: &[KeyEntry]) -> Cow<'t, str> {
    static CODE: OnceLock<Regex> = OnceLock::new();
    let code = CODE.get_or_init(|| Regex::new(r"(?-u:\b)[A-Z]+_(?:[A-Z]|[0-9]+)(?-u:\b)").expect("the rule is valid"));
    code.replace_all(text, |c: &regex::Captures| key.iter().find(|k| k.code == c[0]).map_or(&c[0], |k| &k.value).to_string())
}
