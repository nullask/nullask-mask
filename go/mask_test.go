package mask

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"
)

func TestTheResultIsTheSameInEachLanguage(t *testing.T) {
	var vectors []struct {
		Text, Masked, Back string
		Key                [][2]string
	}
	raw, err := os.ReadFile("../vectors.json")
	if err == nil {
		err = json.Unmarshal(raw, &vectors)
	}
	if err != nil || len(vectors) == 0 {
		t.Fatal("no vectors", err)
	}
	for _, v := range vectors {
		masked, key := Mask(v.Text)
		pairs := [][2]string{}
		for _, k := range key {
			pairs = append(pairs, [2]string{k.Code, k.Value})
		}
		if masked != v.Masked || !reflect.DeepEqual(pairs, v.Key) || Unmask(masked, key) != v.Back {
			t.Errorf("%q: got %q %v", v.Text, masked, pairs)
		}
	}
}

func TestAnUnknownCodeNameStays(t *testing.T) {
	_, key := Mask("Buy USDC.")
	if s := Unmask("Use TOKEN_A, not TOKEN_Z.", key); s != "Use USDC, not TOKEN_Z." {
		t.Error(s)
	}
}
