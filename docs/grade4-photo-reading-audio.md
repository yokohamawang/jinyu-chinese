# Grade 4 lesson 2 reading audio

The four grade4-photo-read-*-301.770.mp3 files are synthesized Mandarin narration for reading practice, not human recordings. They were generated locally using zf_001 from [Kokoro-82M-v1.1-zh (Apache-2.0)](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) using [sherpa-onnx's Kokoro conversion](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html). The original teaching dialogue is not replaced.

## Listening questions (301.773)

The Grade 4 Lesson 2 listening and pinyin buttons use standalone MP3s, started directly by the user's tap. No new speaking voice is used. The source lines, lengths, and offsets are from the existing course narration index. Decoded levels were checked and the two quieter clips were gain-adjusted without changing speed or pronunciation.

| Lesson text | Source clip (offset, length in bytes) | Output |
| --- | --- | --- |
| 旁边 | `grade4-01-1.bin` (28212, 6164) | `grade4-photo-listen-pangbian-301.773.mp3` (+3 dB) |
| 雨伞在椅子旁边。 | `pre4-extra-05-2.bin` (19648, 9524) | `grade4-photo-listen-umbrella-301.773.mp3` (+8 dB) |
| 我的手表在照片旁边，地图在电脑下面。 | `pre4-extra-05-2.bin` (231856, 22364) | `grade4-photo-listen-watch-301.773.mp3` (unchanged MP3 payload) |

## Consolidated photo route (301.774)

The original ten scorable question keys are preserved. Four distinct transfer items are interleaved (spoken response, two-location listening, designated word order position, and a contextual reading blank). These items can be reviewed but do not affect the 8/10 unlock score. Other routes retain their previous queue.

The two scenario MP3s reuse `pre4-extra-03-2-0.bin`: the post office prompt (69184, 11852) and the school and shop prompts (96920, 16076 and 134352, 17804). The latter two are joined with a 0.42 s gap. Gain is +9 dB (post) and +7 dB (map), without changing tempo.
