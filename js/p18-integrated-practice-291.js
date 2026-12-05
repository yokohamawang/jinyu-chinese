/* Retained decoding and loading of listening mistakes saved by earlier releases. */
(function(){
'use strict';
var practiceBank=[
      {interaction:'listen',kind:'整体認読',prompt:'音声と同じ音節を選ぼう。',audio:'assets/audio/course-134/zhi1.wav',choices:['zhī','zī','chī','shī'],answer:'zhī',hint:'整体認読の音は、声母と韻母を一つずつ分けずに読みます。',explain:'zhī は整体認読の音です。舌を巻く zh の音をそのまま一つのまとまりで聞こう。'},
      {interaction:'listen',kind:'二拼',prompt:'音声と同じ音節はどれ？',audio:'assets/audio/p16/bo1.wav',choices:['mō','pō','bō','fō'],answer:'bō',hint:'声母の違いを聞き分けよう。二拼は声母と韻母をつなぎます。',explain:'音声は bō（b＋o）。mō・pō・fō も二拼ですが、音声と同じなのは bō です。'},
      {interaction:'structure3',kind:'三拼',prompt:'声母・介音・韻母の三つでできている音節はどれ？',choices:['qiáo','bō','zhī','yī'],answer:'qiáo',hint:'三拼は「声母＋介音＋韻母」の三つでできています。',explain:'qiáo は q＋i＋ao。bō は二拼、zhī と yī は整体認読です。'},
      {interaction:'listen',kind:'声調',prompt:'音声と同じ声調の「wu」を選ぼう。',audio:'assets/audio/course-134/wu3.wav',choices:['wū','wú','wǔ','wù'],answer:'wǔ',hint:'一声は平ら、二声は上がる、三声は下がって上がる、四声は下がります。',explain:'これは第三声の wǔ。声調記号の位置と形も一緒に確認しよう。'},
      {interaction:'listen',kind:'整体認読',prompt:'音声と同じ音節を選ぼう。',audio:'assets/audio/course-134/yue1.wav',choices:['yuē','yē','yū','yuān'],answer:'yuē',hint:'音の最初と最後をよく聞いて比べましょう。',explain:'聞こえた音は yuē。整体認読のまとまりとして覚えます。'},
      {interaction:'structure2',kind:'二拼',prompt:'声母と韻母の二つでできている音節はどれ？',choices:['dé','guā','zhī','yī'],answer:'dé',hint:'二拼は「声母＋韻母」の二つでできています。',explain:'dé は d＋e。guā は三拼、zhī と yī は整体認読です。'},
      {interaction:'structure3',kind:'三拼',prompt:'声母・介音・韻母の三つでできている音節はどれ？',choices:['guā','bō','chī','yī'],answer:'guā',hint:'三拼は「声母＋介音＋韻母」の三つでできています。',explain:'guā は g＋u＋a。bō は二拼、chī と yī は整体認読です。'},
      {interaction:'listen',kind:'声調',prompt:'音声と同じ声調を選ぼう。',audio:'assets/audio/course-134/yi4.wav',choices:['yī','yí','yǐ','yì'],answer:'yì',hint:'声調記号の向きと音の動きを一緒に確認しましょう。',explain:'聞こえたのは第四声 yì。短く下がる音です。'},
      {interaction:'knowledge',kind:'軽声',prompt:'軽声について正しい説明はどれ？',choices:['いつも同じ高さの第五声','短く軽く発音し、高さは前の音節で変わる','必ず低く発音する'],answer:'短く軽く発音し、高さは前の音節で変わる',hint:'「媽媽」「爸爸」の後ろの音を思い出してみましょう。',explain:'軽声は固定された第五声ではありません。前の音節に続く短く軽い音です。'},
      {interaction:'knowledge',kind:'軽声',prompt:'「爸爸（bàba）」の二つ目の音節は？',choices:['bā','bá','bǎ','ba（軽声）'],answer:'ba（軽声）',hint:'軽声は拼音で声調記号を付けずに表します。',explain:'bà の後ろの ba は短く軽く続く軽声です。'}
    ];
var comparisonGroups=[
  {labels:['zhī','zī','chī','shī'],files:['zhi1','zi1','chi1','shi1'],folder:'course-134',
   tips:['zh：舌先を少し反らせる。','z：舌先を前歯の裏に近づける。','ch：舌先を少し反らせ、息を強く出す。','sh：舌先を少し反らせ、息をすべらせる。']},
  {labels:['bō','mō','pō','fō'],files:['bo1','mo1','po1','fo1'],folder:'p16',
   tips:['b：唇を閉じてから、息を強く出さずに開く。','m：唇を閉じて、鼻に響かせる。','p：唇を閉じてから、息を強く出す。','f：上の歯を下唇に軽く当てて息を出す。']},
  {labels:['yuē','yē','yū','yuān'],files:['yue1','ye1','yu1','yuan1'],folder:'course-134',
   tips:['yuē：唇を丸めた音から e へつなぐ。','yē：唇を丸めず、i に近い音から e へつなぐ。','yū：丸めた唇のまま一つの母音を伸ばす。','yuān：最後に n の音が聞こえる。']},
  {labels:['wū','wú','wǔ','wù'],files:['wu1','wu2','wu3','wu4'],folder:'course-134'},
  {labels:['yī','yí','yǐ','yì'],files:['yi1','yi2','yi3','yi4'],folder:'course-134'}
];
var toneTips=['高さを保つ。','下から上に上がる。','いったん低くしてから上げる。','上から下に落とす。'];
var listeningQuestions=practiceBank.filter(function(q){return q.interaction==='listen'});
var reviewCourse='pinyin-listening';
function reviewKey(q,choice){return 'pinyin:'+q.answer+':'+choice}
window.KP_PINYIN_REVIEW={
 questionForKey(key){
  const original=listeningQuestions.find(q=>q.choices.some(choice=>choice!==q.answer&&reviewKey(q,choice)===key));
  if(!original)return null;
  const wrong=original.choices.find(choice=>reviewKey(original,choice)===key);
  const group=comparisonGroups.find(group=>group.labels.includes(original.answer)&&group.labels.includes(wrong));
  // Reverse the same contrast so the learner can't answer from memory of the first item.
  const reversed=group?'assets/audio/'+group.folder+'/'+group.files[group.labels.indexOf(wrong)]+'.wav':null;
  return {audioUrl:reversed||original.audio,answer:reversed?wrong:original.answer,
    choices:[original.answer,wrong],note:group?(group.tips||toneTips)[group.labels.indexOf(reversed?wrong:original.answer)]:original.explain};
 },
 async load(){
  var rows=await window.KP_ACCOUNT_API?.getPracticeReviewQueue?.(reviewCourse);
  if(!Array.isArray(rows))return null;
  var items=[],seen=new Set();
  for(var row of rows){
   if(!(Date.parse(row.due_at)<=Date.now()))continue;
   var question=listeningQuestions.find(function(q){
    return q.choices.some(function(choice){return choice!==q.answer&&reviewKey(q,choice)===row.item_key});
   });
   if(!question||seen.has(question))continue;
   seen.add(question);
   items.push({question:question,choice:question.choices.find(function(choice){return reviewKey(question,choice)===row.item_key})});
   if(items.length===5)break;
  }
  return items;
 },
 open(items){
  if(!items.length||!window.koepandaOpenPinyinUnit?.('P18'))return false;
  window.dispatchEvent(new CustomEvent('koepandaPinyinDueReview',{detail:items}));return true;
 }
};
})();
