/* Grade 4, lesson 2: one route; the four contextual items do not change unlock scoring. */
(() => {
 const scenes=[
  {id:'library',minutes:'3〜5分',name:'図書館で待ち合わせ',tone:'library',cue:'手がかりを集める',types:[0,1,2,3],icon:'<path d="M3 5.5c4-1 6-.5 9 1.5 3-2 5-2.5 9-1.5V19c-4-1-6-.5-9 1.5-3-2-5-2.5-9-1.5zM12 7v13"/>'},
  {id:'town',minutes:'4〜5分',name:'町で聞き込み',tone:'town',cue:'聞いて場所を特定する',types:[4,16,17,8,10],icon:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>'},
  {id:'album',minutes:'2〜3分',name:'アルバムに説明をつける',tone:'album',cue:'写真の人物をことばで説明する',types:[9,18],icon:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 17l5-5 4 4 3-3 4 4"/><circle cx="16.5" cy="9" r="1"/>'},
  {id:'station',minutes:'4〜5分',name:'出かける前のメモ',tone:'album',cue:'場所の手がかりを読んで、一文を書く',types:[11,19,5],icon:'<path d="M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4"/>'}
 ];
 const additions={
  16:{art:'rain',label:'聞き取り・応答',prompt:'道を聞かれたら、どう答える？',audio:'不好意思，请问邮局在哪儿？',fixedListen:'grade4-photo-scene-post-301.774.mp3',
   choices:['在银行旁边。','我买了两张票。','现在九点。','我姓王。'],transcript:'不好意思，请问邮局在哪儿？',tip:'郵便局の場所を聞かれています。「银行旁边」で銀行の隣と案内できます。'},
  17:{label:'聞き取り・地図',prompt:'地図に二つの目印をつけよう',body:'<p class="g4-scene-hint">学校から見た図書館と、スーパーから見た食堂の場所を聞き取ろう。</p>',
   audio:'学校左边是医院，右边是图书馆。书店在超市前面，饭馆在超市后面。',fixedListen:'grade4-photo-scene-map-301.774.mp3',
   choices:['図書館：右 ／ 食堂：後ろ','図書館：左 ／ 食堂：前','図書館：右 ／ 食堂：前','図書館：左 ／ 食堂：後ろ'],
   transcript:'学校左边是医院，右边是图书馆。书店在超市前面，饭馆在超市后面。',
   tip:'学校の右に図書館、スーパーの後ろに食堂。どこを基準にした位置かにも注目しよう。',mapChoices:true},
  18:{art:'sister',label:'語順・指定位置',prompt:'3番目に入るのはどれ？',
   body:'<p class="g4-scene-hint">「あの眼鏡をかけている人は私の姉です。」という文に並べよう。</p><div class="g4-scene-ordinal" aria-label="3番目が空欄"><span>1</span><span>2</span><b>3 ?</b><span>4</span></div>',
   choices:['的人','那个','戴眼镜','是我姐姐'],example:'那个戴眼镜的人是我姐姐。',tip:'眼鏡をかけている、という特徴を人の前に置きます。'},
  19:{label:'読解・文脈',prompt:'写真メモに足りない位置は？',
   lines:['王老师在中间。','照片左边只有一位同学，她穿红衣服。','她站在王老师的＿＿。','她就是我姐姐。'],
   choices:['左边','右边','中间','后边'],tip:'赤い服の生徒は写真の左です。「中间」は真ん中、「后边」は後ろです。'}
 };
 window.KP_GRADE4_PHOTO_ROUTE=Object.freeze({scenes,additions,types:scenes.flatMap(s=>s.types)});
})();
