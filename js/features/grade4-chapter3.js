/* Chapter 3 authored routes. Existing dialogue and original question/review IDs remain available. */
(()=>{
'use strict';
const routes={
 "8": {
  "hero": "chapter3-l9",
  "arc": "週末の旅を話そう",
  "intro": "旅のアルバムを開いて、どこへ行ったことがあるか聞いてみよう。",
  "glossTip": "経験を表す「过」は動詞の後ろ。否定は「没＋動詞＋过」で、过は残ります。",
  "dialogue": [
   "first",
   "second"
  ],
  "vocab": [
   [
    "去过",
    "qù guo",
    "行ったことがある",
    "word"
   ],
   [
    "北京",
    "běi jīng",
    "北京",
    "auto"
   ],
   [
    "没去过",
    "méi qù guo",
    "行ったことがない",
    "auto"
   ],
   [
    "但是",
    "dàn shì",
    "しかし",
    "auto"
   ],
   [
    "上海",
    "shàng hǎi",
    "上海",
    "auto"
   ]
  ],
  "workshop": [
   [
    "去",
    "qù"
   ],
   [
    "过",
    "guò"
   ],
   [
    "北",
    "běi"
   ],
   [
    "海",
    "hǎi"
   ]
  ],
  "clips": {
   "first": "g4-l9-first-301.824.mp3",
   "second": "g4-l9-second-301.824.mp3",
   "word": "g4-l9-word-301.824.mp3",
   "story": "g4-l9-story-301.824.mp3"
  },
  "scenes": [
   {
    "id": "listen",
    "name": "旅の話を聞く",
    "tone": "library",
    "icon": "<path d=\"M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7\"/>",
    "cue": "聞き取り・発音・ことば",
    "types": [
     20,
     21,
     22
    ]
   },
   {
    "id": "compare",
    "name": "写真に合うことば",
    "tone": "town",
    "icon": "<path d=\"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
    "cue": "読む・空欄・語順・漢字",
    "types": [
     23,
     24,
     25,
     26
    ]
   },
   {
    "id": "use-it",
    "name": "友だちに旅を伝える",
    "tone": "album",
    "icon": "<path d=\"m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16\"/>",
    "cue": "聞く・読む・ひと言書く",
    "types": [
     27,
     28,
     29
    ]
   }
  ],
  "questions": {
   "20": {
    "prompt": "最初に、どの町について尋ねた？",
    "choices": [
     "北京",
     "上海",
     "どちらでもない"
    ],
    "tip": "「北京」が質問の場所です。",
    "audio": "你去过北京吗？",
    "fixedListen": "g4-l9-first-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l9",
    "revealArt": "chapter3-l9-detail",
    "transcript": "你去过北京吗？"
   },
   "21": {
    "label": "声調・ピンイン",
    "prompt": "聞こえたことばのピンインは？",
    "audio": "去过",
    "fixedListen": "g4-l9-word-301.824.mp3",
    "choices": [
     "qù guo",
     "qū guo",
     "qǔ guo"
    ],
    "tip": "去过（qùguo）",
    "art": "chapter3-l9"
   },
   "22": {
    "label": "ことばの意味",
    "prompt": "「去过」が表すのは？",
    "lines": [
     "去过"
    ],
    "lineAudio": {
     "去过": "g4-l9-word-301.824.mp3"
    },
    "choices": [
     "行ったことがある",
     "今向かっている",
     "これから行く"
    ],
    "tip": "「过」は過去の経験を表します。",
    "art": "chapter3-l9"
   },
   "23": {
    "prompt": "行った経験がある町は？",
    "lines": [
     "你去过北京吗？",
     "我没去过北京，但是去过上海。"
    ],
    "choices": [
     "上海",
     "北京",
     "両方"
    ],
    "tip": "「没去过北京」ですが、「去过上海」です。",
    "art": "chapter3-l9-detail",
    "label": "読解",
    "lineAudio": {
     "你去过北京吗？": "g4-l9-first-301.824.mp3",
     "我没去过北京，但是去过上海。": "g4-l9-second-301.824.mp3"
    }
   },
   "24": {
    "label": "文法・空欄",
    "prompt": "経験を表す字を入れよう",
    "lines": [
     "我去＿＿上海。"
    ],
    "choices": [
     "过",
     "得",
     "着",
     "完"
    ],
    "choiceZh": true,
    "complete": "我去过上海。",
    "tip": "経験の「过」は「去」の後ろ。",
    "art": "chapter3-l9-detail"
   },
   "25": {
    "label": "語順",
    "prompt": "「北京に行ったことがありますか。」",
    "words": [
     "你",
     "去过",
     "北京",
     "吗"
    ],
    "solution": "你去过北京吗？",
    "answerListen": "g4-l9-first-301.824.mp3",
    "tip": "経験を表す「过」は動詞の後ろ。否定は「没＋動詞＋过」で、过は残ります。",
    "art": "chapter3-l9-detail"
   },
   "26": {
    "label": "漢字を書く",
    "prompt": "「去过」を簡体字で書こう",
    "hint": "qù guo ／ 行ったことがある",
    "word": "去过",
    "tip": "「过」はしんにょう（辶）を含みます。",
    "art": "chapter3-l9-detail"
   },
   "27": {
    "prompt": "上海について何と言った？",
    "choices": [
     "行ったことがある",
     "行ったことがない",
     "今、上海にいる"
    ],
    "tip": "「去过上海」は上海へ行った経験です。",
    "audio": "我没去过北京，但是去过上海。",
    "fixedListen": "g4-l9-second-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l9",
    "revealArt": "chapter3-l9-detail",
    "transcript": "我没去过北京，但是去过上海。"
   },
   "28": {
    "prompt": "「我没去过上海。」はどんな意味？",
    "lines": [
     "我没去过上海。"
    ],
    "choices": [
     "上海へ行ったことがない",
     "上海へ行ったことがある",
     "まだ上海から帰っていない"
    ],
    "tip": "「没…过」は経験の否定。",
    "art": "chapter3-l9",
    "label": "読解"
   },
   "29": {
    "label": "日文中訳・記述",
    "prompt": "この場面で一言伝えよう",
    "translation": "北京へ行ったことがありません。",
    "model": "我没去过北京。",
    "example": "我没有去过北京。",
    "tip": "経験を表す「过」は動詞の後ろ。否定は「没＋動詞＋过」で、过は残ります。",
    "art": "chapter3-l9",
    "handwrite": true
   }
  }
 },
 "9": {
  "hero": "chapter3-l10",
  "arc": "宿題の残りを確かめる",
  "intro": "途中まで書いたノートを見て、何が終わったか話そう。",
  "glossTip": "「書く」は写、「書き終える」は写完。道は問題を数える量詞です。",
  "dialogue": [
   "first",
   "second"
  ],
  "vocab": [
   [
    "作业",
    "zuò yè",
    "宿題",
    "auto"
   ],
   [
    "写完",
    "xiě wán",
    "書き終える",
    "word"
   ],
   [
    "还没",
    "hái méi",
    "まだ〜していない",
    "auto"
   ],
   [
    "还有",
    "hái yǒu",
    "まだ〜がある",
    "auto"
   ],
   [
    "两道题",
    "liǎng dào tí",
    "二問",
    "auto"
   ]
  ],
  "workshop": [
   [
    "写",
    "xiě"
   ],
   [
    "完",
    "wán"
   ],
   [
    "道",
    "dào"
   ],
   [
    "题",
    "tí"
   ]
  ],
  "clips": {
   "first": "g4-l10-first-301.824.mp3",
   "second": "g4-l10-second-301.824.mp3",
   "word": "g4-l10-word-301.824.mp3",
   "story": "g4-l10-story-301.824.mp3"
  },
  "scenes": [
   {
    "id": "listen",
    "name": "ノートを開く",
    "tone": "library",
    "icon": "<path d=\"M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7\"/>",
    "cue": "聞き取り・発音・ことば",
    "types": [
     20,
     21,
     22
    ]
   },
   {
    "id": "compare",
    "name": "終わったか確かめる",
    "tone": "town",
    "icon": "<path d=\"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
    "cue": "読む・空欄・語順・漢字",
    "types": [
     23,
     24,
     25,
     26
    ]
   },
   {
    "id": "use-it",
    "name": "残りを伝える",
    "tone": "album",
    "icon": "<path d=\"m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16\"/>",
    "cue": "聞く・読む・ひと言書く",
    "types": [
     27,
     28,
     29
    ]
   }
  ],
  "questions": {
   "20": {
    "prompt": "何が終わったか尋ねた？",
    "choices": [
     "宿題",
     "昼ご飯",
     "掃除"
    ],
    "tip": "「作业」は宿題。",
    "audio": "你的作业写完了吗？",
    "fixedListen": "g4-l10-first-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l10",
    "revealArt": "chapter3-l10-detail",
    "transcript": "你的作业写完了吗？"
   },
   "21": {
    "label": "声調・ピンイン",
    "prompt": "聞こえたことばのピンインは？",
    "audio": "写完",
    "fixedListen": "g4-l10-word-301.824.mp3",
    "choices": [
     "xiě wán",
     "xiē wán",
     "xiě wàn"
    ],
    "tip": "写完（xiěwán）",
    "art": "chapter3-l10"
   },
   "22": {
    "label": "ことばの意味",
    "prompt": "「写完」はどんな意味？",
    "lines": [
     "写完"
    ],
    "lineAudio": {
     "写完": "g4-l10-word-301.824.mp3"
    },
    "choices": [
     "書き終える",
     "書き始める",
     "書き直す"
    ],
    "tip": "「完」が動作の完了を示します。",
    "art": "chapter3-l10"
   },
   "23": {
    "prompt": "宿題はあとどのくらい？",
    "lines": [
     "你的作业写完了吗？",
     "还没写完，还有两道题。"
    ],
    "choices": [
     "二問",
     "二ページ",
     "もう残っていない"
    ],
    "tip": "「两道题」の「道」は問題を数えます。",
    "art": "chapter3-l10-detail",
    "label": "読解",
    "lineAudio": {
     "你的作业写完了吗？": "g4-l10-first-301.824.mp3",
     "还没写完，还有两道题。": "g4-l10-second-301.824.mp3"
    }
   },
   "24": {
    "label": "文法・空欄",
    "prompt": "書き終える、の「終える」を選ぼう",
    "lines": [
     "你的作业写＿＿了吗？"
    ],
    "choices": [
     "完",
     "过",
     "得",
     "给"
    ],
    "choiceZh": true,
    "complete": "你的作业写完了吗？",
    "tip": "「写＋完」で書き終える。",
    "art": "chapter3-l10-detail",
    "answerListen": "g4-l10-first-301.824.mp3"
   },
   "25": {
    "label": "語順",
    "prompt": "「まだ書き終わっていません。あと二問あります。」",
    "words": [
     "还没",
     "写完",
     "还有",
     "两道题"
    ],
    "solution": "还没写完，还有两道题。",
    "answerListen": "g4-l10-second-301.824.mp3",
    "tip": "「書く」は写、「書き終える」は写完。道は問題を数える量詞です。",
    "art": "chapter3-l10-detail"
   },
   "26": {
    "label": "漢字を書く",
    "prompt": "「写完」を簡体字で書こう",
    "hint": "xiě wán ／ 書き終える",
    "word": "写完",
    "tip": "「写」はわかんむり。「完」はうかんむり。",
    "art": "chapter3-l10-detail"
   },
   "27": {
    "prompt": "話し手はもう宿題を終えた？",
    "choices": [
     "まだ終わっていない",
     "すべて終えた",
     "何も言っていない"
    ],
    "tip": "「还没写完」はまだ終わっていない、です。",
    "audio": "还没写完，还有两道题。",
    "fixedListen": "g4-l10-second-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l10",
    "revealArt": "chapter3-l10-detail",
    "transcript": "还没写完，还有两道题。"
   },
   "28": {
    "prompt": "「我写完了。」はどんな状況？",
    "lines": [
     "我写完了。"
    ],
    "choices": [
     "書き終わった",
     "書いている途中",
     "まだ書き始めていない"
    ],
    "tip": "「完」と「了」で完了を伝えています。",
    "art": "chapter3-l10",
    "label": "読解"
   },
   "29": {
    "label": "日文中訳・記述",
    "prompt": "この場面で一言伝えよう",
    "translation": "宿題はまだ書き終えていません。",
    "model": "我还没写完作业。",
    "example": "我还没有写完作业。",
    "tip": "「書く」は写、「書き終える」は写完。道は問題を数える量詞です。",
    "art": "chapter3-l10",
    "handwrite": true
   }
  }
 },
 "10": {
  "hero": "chapter3-l11",
  "arc": "二人の泳ぎを見比べる",
  "intro": "泳ぐのが好きな妹。泳ぎ方を中国語で描写してみよう。",
  "glossTip": "「游得快」は泳ぐのが速い。「游得比我快」の比較の基準は「我」です。",
  "dialogue": [
   "first",
   "second"
  ],
  "vocab": [
   [
    "妹妹",
    "mèi mei",
    "妹",
    "auto"
   ],
   [
    "喜欢",
    "xǐ huan",
    "好きだ",
    "auto"
   ],
   [
    "游泳",
    "yóu yǒng",
    "泳ぐ",
    "word"
   ],
   [
    "比",
    "bǐ",
    "〜より",
    "auto"
   ],
   [
    "快",
    "kuài",
    "速い",
    "auto"
   ]
  ],
  "workshop": [
   [
    "游",
    "yóu"
   ],
   [
    "泳",
    "yǒng"
   ],
   [
    "比",
    "bǐ"
   ],
   [
    "快",
    "kuài"
   ]
  ],
  "clips": {
   "first": "g4-l11-first-301.824.mp3",
   "second": "g4-l11-second-301.824.mp3",
   "word": "g4-l11-word-301.824.mp3",
   "story": "g4-l11-story-301.824.mp3"
  },
  "scenes": [
   {
    "id": "listen",
    "name": "プールで話を聞く",
    "tone": "library",
    "icon": "<path d=\"M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7\"/>",
    "cue": "聞き取り・発音・ことば",
    "types": [
     20,
     21,
     22
    ]
   },
   {
    "id": "compare",
    "name": "泳ぎを見比べる",
    "tone": "town",
    "icon": "<path d=\"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
    "cue": "読む・空欄・語順・漢字",
    "types": [
     23,
     24,
     25,
     26
    ]
   },
   {
    "id": "use-it",
    "name": "ほかの動きにも使う",
    "tone": "album",
    "icon": "<path d=\"m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16\"/>",
    "cue": "聞く・読む・ひと言書く",
    "types": [
     27,
     28,
     29
    ]
   }
  ],
  "questions": {
   "20": {
    "prompt": "妹は何が好き？",
    "choices": [
     "泳ぐこと",
     "走ること",
     "絵を描くこと"
    ],
    "tip": "「游泳」は泳ぐことです。",
    "audio": "妹妹喜欢游泳。",
    "fixedListen": "g4-l11-first-301.824.mp3",
    "label": "聞き取り",
    "revealArt": "chapter3-l11-detail",
    "transcript": "妹妹喜欢游泳。"
   },
   "21": {
    "label": "声調・ピンイン",
    "prompt": "聞こえたことばのピンインは？",
    "audio": "游泳",
    "fixedListen": "g4-l11-word-301.824.mp3",
    "choices": [
     "yóu yǒng",
     "yǒu yǒng",
     "yóu yòng"
    ],
    "tip": "游泳（yóuyǒng）",
    "art": "chapter3-l11"
   },
   "22": {
    "label": "ことばの意味",
    "prompt": "「游泳」の意味は？",
    "lines": [
     "游泳"
    ],
    "lineAudio": {
     "游泳": "g4-l11-word-301.824.mp3"
    },
    "choices": [
     "泳ぐ",
     "走る",
     "歩く"
    ],
    "tip": "水の中で泳ぐ動作です。",
    "art": "chapter3-l11"
   },
   "23": {
    "prompt": "泳ぐのが速いのは？",
    "lines": [
     "妹妹喜欢游泳。",
     "她游得比我快。"
    ],
    "choices": [
     "妹",
     "話し手",
     "同じ速さ"
    ],
    "tip": "「她」が「我」より速いという文です。",
    "label": "読解",
    "lineAudio": {
     "妹妹喜欢游泳。": "g4-l11-first-301.824.mp3",
     "她游得比我快。": "g4-l11-second-301.824.mp3"
    },
    "revealArt": "chapter3-l11-detail"
   },
   "24": {
    "label": "文法・空欄",
    "prompt": "動作の様子を説明する字を選ぼう",
    "lines": [
     "她游＿＿比我快。"
    ],
    "choices": [
     "得",
     "的",
     "地",
     "过"
    ],
    "choiceZh": true,
    "complete": "她游得比我快。",
    "tip": "動詞の「游」と様子の説明を「得」でつなぎます。",
    "art": "chapter3-l11-detail",
    "answerListen": "g4-l11-second-301.824.mp3"
   },
   "25": {
    "label": "語順",
    "prompt": "「彼女は私より速く泳ぎます。」",
    "words": [
     "她",
     "游得",
     "比我",
     "快"
    ],
    "solution": "她游得比我快。",
    "answerListen": "g4-l11-second-301.824.mp3",
    "tip": "「游得快」は泳ぐのが速い。「游得比我快」の比較の基準は「我」です。",
    "art": "chapter3-l11-detail"
   },
   "26": {
    "label": "漢字を書く",
    "prompt": "「游泳」を簡体字で書こう",
    "hint": "yóu yǒng ／ 泳ぐ",
    "word": "游泳",
    "tip": "どちらも左側はさんずい。",
    "art": "chapter3-l11-detail"
   },
   "27": {
    "prompt": "比べているのは誰と誰？",
    "choices": [
     "彼女と話し手",
     "妹と先生",
     "二人の先生"
    ],
    "tip": "「她」と「我」を聞き分けましょう。",
    "audio": "她游得比我快。",
    "fixedListen": "g4-l11-second-301.824.mp3",
    "label": "聞き取り",
    "revealArt": "chapter3-l11-detail",
    "transcript": "她游得比我快。"
   },
   "28": {
    "prompt": "「他跑得比我快。」で、走るのが速いのは？",
    "lines": [
     "他跑得比我快。"
    ],
    "choices": [
     "彼",
     "話し手",
     "同じ速さ"
    ],
    "tip": "動詞を「跑」に替えても、比べ方は同じです。",
    "label": "読解"
   },
   "29": {
    "label": "日文中訳・記述",
    "prompt": "この場面で一言伝えよう",
    "translation": "妹は泳ぐのが好きです。",
    "model": "妹妹喜欢游泳。",
    "example": "我妹妹喜欢游泳。",
    "tip": "「游得快」は泳ぐのが速い。「游得比我快」の比較の基準は「我」です。",
    "art": "chapter3-l11",
    "handwrite": true,
    "lineAudio": {
     "妹妹喜欢游泳。": "g4-l11-first-301.824.mp3"
    }
   }
  }
 },
 "11": {
  "hero": "chapter3-l12",
  "arc": "録音の回数と時間",
  "intro": "録音を聞き直す小音。何回聞いたかと、かかった時間を分けて考えよう。",
  "glossTip": "「遍」は最初から最後まで行った回数。「分钟」は時間の長さ。「一共」は合計を示します。",
  "dialogue": [
   "first",
   "second"
  ],
  "vocab": [
   [
    "录音",
    "lù yīn",
    "録音",
    "auto"
   ],
   [
    "遍",
    "biàn",
    "全体を通して行う回数",
    "word"
   ],
   [
    "一共",
    "yí gòng",
    "合わせて",
    "auto"
   ],
   [
    "分钟",
    "fēn zhōng",
    "分（時間）",
    "auto"
   ]
  ],
  "workshop": [
   [
    "录",
    "lù"
   ],
   [
    "听",
    "tīng"
   ],
   [
    "遍",
    "biàn"
   ],
   [
    "分",
    "fēn"
   ]
  ],
  "clips": {
   "first": "g4-l12-first-301.824.mp3",
   "second": "g4-l12-second-301.824.mp3",
   "word": "g4-l12-word-301.824.mp3",
   "story": "g4-l12-story-301.824.mp3"
  },
  "scenes": [
   {
    "id": "listen",
    "name": "録音のメモを聞く",
    "tone": "library",
    "icon": "<path d=\"M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7\"/>",
    "cue": "聞き取り・発音・ことば",
    "types": [
     20,
     21,
     22
    ]
   },
   {
    "id": "compare",
    "name": "回数と時間を分ける",
    "tone": "town",
    "icon": "<path d=\"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
    "cue": "読む・空欄・語順・漢字",
    "types": [
     23,
     24,
     25,
     26
    ]
   },
   {
    "id": "use-it",
    "name": "聞いた結果を伝える",
    "tone": "album",
    "icon": "<path d=\"m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16\"/>",
    "cue": "聞く・読む・ひと言書く",
    "types": [
     27,
     28,
     29
    ]
   }
  ],
  "questions": {
   "20": {
    "prompt": "録音を通して何回聞いた？",
    "choices": [
     "三回",
     "十五回",
     "一回"
    ],
    "tip": "「三遍」が通して聞いた回数です。",
    "audio": "这段录音我听了三遍。",
    "fixedListen": "g4-l12-first-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l12",
    "revealArt": "chapter3-l12-detail",
    "transcript": "这段录音我听了三遍。"
   },
   "21": {
    "label": "声調・ピンイン",
    "prompt": "聞こえたことばのピンインは？",
    "audio": "遍",
    "fixedListen": "g4-l12-word-301.824.mp3",
    "choices": [
     "biàn",
     "biān",
     "biǎn"
    ],
    "tip": "遍（biàn）",
    "art": "chapter3-l12"
   },
   "22": {
    "label": "ことばの意味",
    "prompt": "「遍」は何を数える？",
    "lines": [
     "遍"
    ],
    "lineAudio": {
     "遍": "g4-l12-word-301.824.mp3"
    },
    "choices": [
     "最初から最後まで行った回数",
     "かかった分数",
     "一部を聞いた秒数"
    ],
    "tip": "「遍」では一通りの動作を数えます。",
    "art": "chapter3-l12"
   },
   "23": {
    "prompt": "十五が表すのは？",
    "lines": [
     "这段录音我听了三遍。",
     "一共听了十五分钟。"
    ],
    "choices": [
     "合計の分数",
     "再生した回数",
     "録音の本数"
    ],
    "tip": "「十五分钟」は十五分という長さです。",
    "art": "chapter3-l12-detail",
    "label": "読解",
    "lineAudio": {
     "这段录音我听了三遍。": "g4-l12-first-301.824.mp3",
     "一共听了十五分钟。": "g4-l12-second-301.824.mp3"
    }
   },
   "24": {
    "label": "文法・空欄",
    "prompt": "一通り聞いた回数を入れよう",
    "lines": [
     "这段录音我听了三＿＿。"
    ],
    "choices": [
     "遍",
     "分钟",
     "岁",
     "道"
    ],
    "choiceZh": true,
    "complete": "这段录音我听了三遍。",
    "tip": "「三遍」は最初から最後まで三回。",
    "art": "chapter3-l12-detail",
    "answerListen": "g4-l12-first-301.824.mp3"
   },
   "25": {
    "label": "語順",
    "prompt": "「合わせて十五分聞きました。」",
    "words": [
     "一共",
     "听了",
     "十五",
     "分钟"
    ],
    "solution": "一共听了十五分钟。",
    "answerListen": "g4-l12-second-301.824.mp3",
    "tip": "「遍」は最初から最後まで行った回数。「分钟」は時間の長さ。「一共」は合計を示します。",
    "art": "chapter3-l12-detail"
   },
   "26": {
    "label": "漢字を書く",
    "prompt": "「遍」を簡体字で書こう",
    "hint": "biàn ／ 初めから終わりまでの回数",
    "word": "遍",
    "tip": "左下にしんにょう（辶）があります。",
    "art": "chapter3-l12-detail"
   },
   "27": {
    "prompt": "合計で何分聞いた？",
    "choices": [
     "十五分",
     "三分",
     "五十分"
    ],
    "tip": "「一共听了十五分钟」と聞こえます。",
    "audio": "一共听了十五分钟。",
    "fixedListen": "g4-l12-second-301.824.mp3",
    "label": "聞き取り",
    "art": "chapter3-l12",
    "revealArt": "chapter3-l12-detail",
    "transcript": "一共听了十五分钟。"
   },
   "28": {
    "prompt": "「我看了两遍。」の意味は？",
    "lines": [
     "我看了两遍。"
    ],
    "choices": [
     "最初から最後まで二回見た",
     "二分間見た",
     "途中だけ二回見た"
    ],
    "tip": "「看」に替えても、「遍」は一通りの回数です。",
    "art": "chapter3-l12",
    "label": "読解"
   },
   "29": {
    "label": "日文中訳・記述",
    "prompt": "この場面で一言伝えよう",
    "translation": "この録音を三回通して聞きました。",
    "model": "这段录音我听了三遍。",
    "example": "我听了三遍这段录音。",
    "tip": "「遍」は最初から最後まで行った回数。「分钟」は時間の長さ。「一共」は合計を示します。",
    "art": "chapter3-l12",
    "handwrite": true,
    "lineAudio": {
     "这段录音我听了三遍。": "g4-l12-first-301.824.mp3"
    }
   }
  }
 }
};
// Exact fixed clips from the published Mandarin recordings; leave dialogue and lesson scores untouched.
const fixedWords={
 "8": {
  "北京": [
   "vocab-1",
   "g4-l9-vocab-1-301.825.mp3"
  ],
  "没去过": [
   "vocab-2",
   "g4-l9-vocab-2-301.825.mp3"
  ],
  "但是": [
   "vocab-3",
   "g4-l9-vocab-3-301.825.mp3"
  ],
  "上海": [
   "vocab-4",
   "g4-l9-vocab-4-301.825.mp3"
  ]
 },
 "9": {
  "作业": [
   "vocab-1",
   "g4-l10-vocab-1-301.825.mp3"
  ],
  "还没": [
   "vocab-2",
   "g4-l10-vocab-2-301.825.mp3"
  ],
  "还有": [
   "vocab-3",
   "g4-l10-vocab-3-301.825.mp3"
  ],
  "两道题": [
   "vocab-4",
   "g4-l10-vocab-4-301.825.mp3"
  ]
 },
 "10": {
  "妹妹": [
   "vocab-1",
   "g4-l11-vocab-1-301.825.mp3"
  ],
  "喜欢": [
   "vocab-2",
   "g4-l11-vocab-2-301.825.mp3"
  ],
  "比": [
   "vocab-3",
   "g4-l11-vocab-3-301.825.mp3"
  ],
  "快": [
   "vocab-4",
   "g4-l11-vocab-4-301.825.mp3"
  ]
 },
 "11": {
  "录音": [
   "vocab-1",
   "g4-l12-vocab-1-301.825.mp3"
  ],
  "一共": [
   "vocab-2",
   "g4-l12-vocab-2-301.825.mp3"
  ],
  "分钟": [
   "vocab-3",
   "g4-l12-vocab-3-301.825.mp3"
  ]
 }
};
for(const [i,r] of Object.entries(routes)){
 const words=fixedWords[i];
 r.vocab=r.vocab.map(([z,py,ja,original])=>{
  if(!words[z])return [z,py,ja,original];
  const [key,file]=words[z];
  r.clips[key]=file;
  return [z,py,ja,key];
 });
 r.clip=id=>r.clips[id];
}
window.KP_G4_NEXT_LESSONS=Object.freeze({...window.KP_G4_NEXT_LESSONS,...routes});
window.KP_G4_STUDY_STORIES=Object.freeze({...window.KP_G4_STUDY_STORIES,...{"8":{"title":"週末の旅を話そう","note":"小音と小林","roles":["小音","小林"],"frames":[{"file":"chapter3-9-301.824.webp","alt":"図書室で、小音と小林が旅の写真を見ながら話している。","cue":"写真を見ながら、旅の経験を聞いてみよう。","wide":true},{"file":"chapter3-9-detail-301.824.webp","alt":"図書室で、小音と小林が旅の写真を見ながら話している。","cue":"小林が、行ったことのある町の話を始める。","wide":true}],"file":"g4-l9-story-301.824.mp3","cut":1.8399999999999999},"9":{"title":"宿題の残りを確かめる","note":"小音と小林","roles":["小音","小林"],"frames":[{"file":"chapter3-10-301.824.webp","alt":"放課後に小音と小林が机で宿題のノートを開く。","cue":"帰る前に、宿題が終わったか確かめよう。","wide":true},{"file":"chapter3-10-detail-301.824.webp","alt":"放課後に小音と小林が机で宿題のノートを開く。","cue":"ノートを見ながら、残りを伝える。","wide":true}],"file":"g4-l10-story-301.824.mp3","cut":2.2},"10":{"title":"二人の泳ぎを見比べる","note":"小音のお話","roles":["小音","小音"],"frames":[{"file":"chapter3-11-301.824.webp","alt":"プールで小音と妹が別々のコースを楽しそうに泳いでいる。","cue":"小音が、妹の好きなことを話す。","wide":true},{"file":"chapter3-11-detail-301.824.webp","alt":"プールで小音と妹が別々のコースを楽しそうに泳いでいる。","cue":"二人の泳ぎを見て、比べる表現を聞こう。","wide":true}],"file":"g4-l11-story-301.824.mp3","cut":2.224},"11":{"title":"録音の回数と時間","note":"小音のお話","roles":["小音","小音"],"frames":[{"file":"chapter3-12-301.824.webp","alt":"小音が机で録音を聞き、回数を小さな珠で数えている。","cue":"同じ録音を、最初から最後まで聞き返す。","wide":true},{"file":"chapter3-12-detail-301.824.webp","alt":"小音が机で録音を聞き、回数を小さな珠で数えている。","cue":"何回聞いたかと、合計何分かを分けて答えよう。","wide":true}],"file":"g4-l12-story-301.824.mp3","cut":2.488}}});
window.KP_G4_DAILY_ART=Object.freeze({...window.KP_G4_DAILY_ART,...{"chapter3-l9":{"file":"chapter3-9-301.824.webp","alt":"図書室で、小音と小林が旅の写真を見ながら話している。","cue":"写真を見ながら、旅の経験を聞いてみよう。","wide":true},"chapter3-l9-detail":{"file":"chapter3-9-detail-301.824.webp","alt":"図書室で、小音と小林が旅の写真を見ながら話している。","cue":"小林が、行ったことのある町の話を始める。","wide":true},"chapter3-l10":{"file":"chapter3-10-301.824.webp","alt":"放課後に小音と小林が机で宿題のノートを開く。","cue":"帰る前に、宿題が終わったか確かめよう。","wide":true},"chapter3-l10-detail":{"file":"chapter3-10-detail-301.824.webp","alt":"放課後に小音と小林が机で宿題のノートを開く。","cue":"ノートを見ながら、残りを伝える。","wide":true},"chapter3-l11":{"file":"chapter3-11-301.824.webp","alt":"プールで小音と妹が別々のコースを楽しそうに泳いでいる。","cue":"小音が、妹の好きなことを話す。","wide":true},"chapter3-l11-detail":{"file":"chapter3-11-detail-301.824.webp","alt":"プールで小音と妹が別々のコースを楽しそうに泳いでいる。","cue":"二人の泳ぎを見て、比べる表現を聞こう。","wide":true},"chapter3-l12":{"file":"chapter3-12-301.824.webp","alt":"小音が机で録音を聞き、回数を小さな珠で数えている。","cue":"同じ録音を、最初から最後まで聞き返す。","wide":true},"chapter3-l12-detail":{"file":"chapter3-12-detail-301.824.webp","alt":"小音が机で録音を聞き、回数を小さな珠で数えている。","cue":"何回聞いたかと、合計何分かを分けて答えよう。","wide":true}}});

// Word cues measured against these original, unmodified reference clips.
window.KP_G4_EXTRA_WORD_CUES=Object.freeze({...window.KP_G4_EXTRA_WORD_CUES,
  "g4-l9-first-301.824.mp3":[["你",0.28,0.43],["去过",0.43,0.75],["北京",0.75,1.11],["吗",1.11,1.44]],
  "g4-l9-second-301.824.mp3":[["我",0.28,0.47],["没",0.47,0.67],["去过",0.67,1.06],["北京",1.06,1.71],["但是",2.03,2.43],["去过",2.43,2.79],["上海",2.79,3.55]],
  "g4-l10-first-301.824.mp3":[["你",0.32,0.43],["的",0.43,0.55],["作业",0.55,0.95],["写完",0.95,1.35],["了",1.35,1.47],["吗",1.47,1.8]],
  "g4-l10-second-301.824.mp3":[["还",0.59,0.9],["没",0.9,1.26],["写完",1.26,2.16],["还有",2.96,3.27],["两",3.27,3.47],["道",3.47,3.71],["题",3.71,4.16]],
  "g4-l11-first-301.824.mp3":[["妹妹",0.32,0.67],["喜欢",0.67,1.11],["游泳",1.11,1.8]],
  "g4-l11-second-301.824.mp3":[["她",1.36,1.61],["游",1.61,1.75],["得",1.75,1.91],["比",1.91,2.07],["我",2.07,2.27],["快",2.27,2.72]],
  "g4-l12-first-301.824.mp3":[["这",0.28,0.43],["段",0.43,0.59],["录音",0.59,0.91],["我",0.91,1.07],["听",1.07,1.23],["了",1.23,1.43],["三",1.43,1.71],["遍",1.71,2.1]],
  "g4-l12-second-301.824.mp3":[["一共",0.27,0.46],["听",0.46,0.62],["了",0.62,0.82],["十五",0.82,1.15],["分钟",1.15,1.6]]
});
})();
