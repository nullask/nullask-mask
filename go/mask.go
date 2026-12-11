// Package mask replaces the real names, sizes and wallets in a prompt with code names, then puts them back in the reply.
package mask

import (
	"fmt"
	"regexp"
	"strings"

	leak "github.com/nullask/nullask-leak/go"
)

// KeyEntry is one code name and its real value.
type KeyEntry struct {
	Code  string `json:"code"`
	Value string `json:"value"`
}

// Mask replaces each name, size, wallet and time with a code name. The same value always gets the same code name.
func Mask(text string) (masked string, key []KeyEntry) {
	var out strings.Builder
	count, names, at := map[string]int{}, map[string]string{}, 0
	for _, s := range leak.Scan(text) {
		base := leak.Kinds[s.Kind].Code
		if base == "" {
			continue
		}
		id := base + strings.ToLower(s.Value)
		for names[id] == "" {
			count[base]++
			n := count[base]
			code := fmt.Sprintf("%s_%d", base, n)
			if base == "TOKEN" && n <= 26 {
				code = fmt.Sprintf("%s_%c", base, 'A'+n-1)
			}
			if !strings.Contains(text, code) { // a code name that the text already uses would break the way back
				names[id] = code
				key = append(key, KeyEntry{code, s.Value})
			}
		}
		out.WriteString(text[at:s.Start])
		if endsWithWord.MatchString(out.String()) {
			out.WriteByte(' ') // "12ETH" must not become one word
		}
		out.WriteString(names[id])
		at = s.End
	}
	return out.String() + text[at:], key
}

var endsWithWord = regexp.MustCompile(`\w$`)

var code = regexp.MustCompile(`\b[A-Z]+_(?:[A-Z]|\d+)\b`)

// Unmask puts the real values back. It leaves a code name that is not in the key.
func Unmask(text string, key []KeyEntry) string {
	return code.ReplaceAllStringFunc(text, func(c string) string {
		for _, k := range key {
			if k.Code == c {
				return k.Value
			}
		}
		return c
	})
}
