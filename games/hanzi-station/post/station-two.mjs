/* Each letter has one hidden character and one matching mailbox. */
const letter=(before,fill,after,cue,reading)=>({before,fill,after,ship:fill,cue,reading});
export const secondDeck=[
 letter('','不','用谢！','「お礼はいらないよ」と返そう。',[[],['Bú'],['yòng','xiè']]),
 letter('','客','人来了。','お客さんが来ました。',[[],['Kè'],['rén','lái','le']]),
 letter('今天的天','气','很好。','今日はいい天気です。',[['Jīn','tiān','de','tiān'],['qì'],['hěn','hǎo']]),
 letter('','不','要着急。','「あわてないで」と伝えよう。',[[],['Bú'],['yào','zháo','jí']]),
 letter('欢迎','客','人！','案内所でお客さんを迎えよう。',[['Huān','yíng'],['kè'],['rén']]),
 letter('空','气','很清新。','空気がすがすがしいね。',[['Kōng'],['qì'],['hěn','qīng','xīn']]),
 letter('','不','客气！','「ありがとう」には「どういたしまして」。',[[],['Bú'],['kè','qi']])
];

// Recognition starts with a visible model, never a situation to infer.
export const recognitionDeck=[
 ['不','bù'],['客','kè'],['气','qì']
].map(([fill,reading])=>letter('',fill,'','見本と同じ字をタップ。',[[],[reading],[]]));
