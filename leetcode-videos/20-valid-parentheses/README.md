# LeetCode 20 – Valid Parentheses (Hinglish, 9:16 only)

Made with the `leetcode-video` skill (classic LeetCode look). Voice: Gemini TTS "Orus" (`tools/gemini_tts.py`,
transcription-checked, end bursts removed); SFX bundled. First stack video: bracket tiles fly into a 3D stack.

- `"{[()]}"` → push { [ ( then pop ) ] } → stack empty → true
- `"([)]"` → push ( [ then `)` vs top `[` → false

## "Asked at" sources (intro) – community tags, not official LeetCode data
- Amazon: https://codinginterviewsmadesimple.substack.com/p/problem-48valid-parenthesesamazon
- Meta: https://axeloooo.github.io/Software-Engineering/leetcode/stack.html
- Bloomberg: https://hackmd.io/@mizugakun/rkvKkMuWK
