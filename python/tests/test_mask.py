import json
import unittest
from pathlib import Path

from nullask_mask import mask, unmask

VECTORS = json.loads((Path(__file__).parents[2] / "vectors.json").read_text("utf-8"))


class Mask(unittest.TestCase):
    def test_the_result_is_the_same_in_each_language(self):
        for v in VECTORS:
            with self.subTest(v["text"][:40]):
                masked, key = mask(v["text"])
                self.assertEqual(masked, v["masked"])
                self.assertEqual([[k.code, k.value] for k in key], v["key"])
                self.assertEqual(unmask(masked, key), v["back"])

    def test_an_unknown_code_name_stays(self):
        _, key = mask("Buy USDC.")
        self.assertEqual(unmask("Use TOKEN_A, not TOKEN_Z.", key), "Use USDC, not TOKEN_Z.")


if __name__ == "__main__":
    unittest.main()
