# LeetCode 42 – Trapping Rain Water (Hinglish, 9:16 only)

Made with the `leetcode-video` skill (classic LeetCode look), sequel to LC 11. Voice: Gemini TTS "Orus"
(`tools/gemini_tts.py`, every take transcription-checked, end bursts removed); SFX bundled.

- `height = [4,2,0,3,2,5]` → 9. Two pointers, left side all the way (h[L] < h[R]=5): leftMax 4, water +2, +4, +1, +2
- 3D: walls as bars, water cubes fill each column, leftMax level line

## "Asked at" sources (intro)
- Microsoft, Amazon, Google, Goldman Sachs, Bloomberg, Apple (LeetCode-sourced counts): https://dev.to/leetcode/solving-the-trapping-rain-water-problem-on-leet-code-ham
- Google, Amazon, Bloomberg (tag list): https://njuyangyang.gitbooks.io/leetcode-note/content/linear_table/array/trapping_rain_water.html
