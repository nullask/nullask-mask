use nullask_mask::{mask, unmask};
use serde_json::{json, Value};

#[test]
fn the_result_is_the_same_in_each_language() {
    let vectors: Vec<Value> = serde_json::from_str(include_str!("../../vectors.json")).unwrap();
    for v in vectors {
        let (masked, key) = mask(v["text"].as_str().unwrap());
        assert_eq!(v["masked"], masked);
        assert_eq!(v["key"], json!(key.iter().map(|k| json!([k.code, k.value])).collect::<Vec<_>>()));
        assert_eq!(v["back"], *unmask(&masked, &key));
    }
}

#[test]
fn an_unknown_code_name_stays() {
    let (_, key) = mask("Buy USDC.");
    assert_eq!(unmask("Use TOKEN_A, not TOKEN_Z.", &key), "Use USDC, not TOKEN_Z.");
}
