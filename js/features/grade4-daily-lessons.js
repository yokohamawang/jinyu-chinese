/* Chapter 2 scene data. New scored question IDs never replace old practice records. */
(()=>{
'use strict';
const clip=id=>'g4-daily-'+id+'-301.802.mp3';
const scene=(id,name,cue,tone,icon,types)=>({id,name,cue,tone,icon,types});
const ico={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 chat:'<path d="M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7"/>',
 place:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 pen:'<path d="m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16"/>'
};
const read=(prompt,lines,keys,choices,tip,art)=>({label:'読解',prompt,lines,lineAudio:Object.fromEntries(lines.map((x,i)=>[x,clip(keys[i])])),choices,tip,art});
const hear=(prompt,zh,key,choices,tip,art,revealArt)=>({label:'聞き取り',prompt,audio:zh,fixedListen:clip(key),choices,tip,art,revealArt,transcript:zh,lineAudio:{[zh]:clip(key)}});
const gap=(prompt,zh,choices,complete,key,tip,art)=>({label:'文法・空欄',prompt,lines:[zh],choices,choiceZh:true,complete,answerListen:clip(key),tip,art});
const order=(prompt,words,solution,key,tip,art)=>({label:'語順',prompt,words,solution,answerListen:clip(key),tip,art});
const write=(prompt,hint,word,tip,art)=>({label:'漢字を書く',prompt,hint,word,tip,art});
const translate=(prompt,translation,model,example,key,tip,art)=>({label:'日文中訳・記述',prompt,translation,model,example,tip,art,handwrite:true,lineAudio:{[model]:clip(key)}});
const pitch=(zh,key,choices,tip,art)=>({...hear('聞こえたことばのピンインは？',zh,key,choices,tip,art),label:'声調・ピンイン'});
const meaning=(prompt,zh,key,choices,tip,art)=>({label:'ことばの意味',prompt,lines:[zh],lineAudio:{[zh]:clip(key)},choices,tip,art});
const routes={
 4:{hero:'routineWalk',arc:'小音の一週間の通学',intro:'晴れの日と雨の日。小音が学校へ行く方法をたどろう。',
 game:['小音の通学作戦','中国語のカードで小音を進めよう。水たまりや忘れ物を切り抜けて、学校に着こう。'],glossTip:'「经常」は動作の前、「〜的时候」はそのときの状況を伝えます。',
 dialogue:['routine-a','routine-b'],workshop:[['经','jīng'],['常','cháng'],['雨','yǔ'],['路','lù']],
 vocab:[['经常','jīng cháng','よく・しばしば','often'],['走路','zǒu lù','歩く'],['学校','xué xiào','学校'],['下雨','xià yǔ','雨が降る'],['时候','shí hou','とき'],['坐','zuò','（乗り物に）乗る'],['公共汽车','gōng gòng qì chē','バス']],
 scenes:[scene('morning-habit','いつもの通学路','聞き取り・発音・ことば','town',ico.sun,[20,21,22]),scene('rainy-way','雨の日の寄り道','読む・空欄・語順・漢字','library',ico.place,[23,24,25,26]),scene('class-note','通学メモを出す','聞く・読む・ひと言書く','album',ico.pen,[27,28,29])],
 questions:{
 20:hear('雨の日、話し手は何に乗る？','下雨的时候，我坐公共汽车。','routine-b',['バス','徒歩','自転車','地下鉄'],'「坐公共汽车」はバスに乗ることです。','routineWindow','routineBus'),
 21:pitch('经常','often',['jīngcháng','jǐngcháng','jīngchǎng','jīngchàng'],'经は第1声、常は第2声です。','routineWalk'),
 22:meaning('話し手はどの乗り物に乗れる？','我会骑自行车。','week-bike',['自転車に乗る','バスに乗る','学校まで歩く','家で休む'],'「骑自行车」は自転車に乗ることです。','routineBike'),
 23:read('話し手は何で学校へ行く？',['我走路去学校。'],['walk-school'],['歩いて行く','バスに乗る','自転車に乗る','地下鉄に乗る'],'「走路」は歩くという意味です。','routineWalk'),
 24:gap('「よく」の意味になることばを選ぼう','我＿＿走路去学校。',['经常','已经','正在','先'],'我经常走路去学校。','routine-a','「经常」は頻度を表し、動作の前に置きます。','routineWalk'),
 25:{...order('「雨が降るとき、私はバスに乗ります。」',['下雨的时候','我','坐','公共汽车'],'下雨的时候，我坐公共汽车。','routine-b','まず「下雨的时候」で状況を伝えます。','routineBus'),orderAlternates:[['我','下雨的时候','坐','公共汽车']]},
 26:write('「歩く」を簡体字で書こう','zǒulù ／ 歩く','走路','「路」の左側は足へんです。','routineWalk'),
 27:hear('話し手は何に乗る？','我骑自行车去，他坐公共汽车去。','lin-bus',['自転車','バス','地下鉄','タクシー'],'「我」は自転車。「他」がバスに乗ります。', 'routineWindow','routineBike'),
 28:read('この文で「经常」が伝えているのは？',['我经常走路去学校。'],['routine-a'],['学校へ行くとき、よく歩く','毎日必ず歩く','今ちょうど歩いている','もう学校に着いた'],'「经常」は「よく」で、毎日必ずという意味ではありません。','routineWalk'),
 29:translate('通学カードにふだんのことを書こう','私はよく歩いて学校に行きます。','我经常走路去学校。','我常常走路去学校。','routine-a','「经常」も「常常」も習慣を表します。','routineWalk')
 }},
 5:{hero:'phoneDoor',arc:'台所から電話をつなぐ',intro:'電話を取った小音。今何が起きているか、音とことばから追いかけよう。',
 game:['小音のキッチン大作戦','パンケーキをひっくり返して、鳴った電話をお母さんに渡そう。'],glossTip:'「正在＋動作」は今していること。「等一下」は少し待ってほしいときの言い方。',
 dialogue:['phone-a','phone-b'],workshop:[['正','zhèng'],['做','zuò'],['饭','fàn'],['等','děng']],
 vocab:[['妈妈','mā ma','お母さん'],['正在','zhèng zài','ちょうど〜している','ongoing'],['做饭','zuò fàn','料理をする'],['等','děng','待つ'],['一下','yí xià','ちょっと・少し'],['叫','jiào','呼ぶ']],
 scenes:[scene('ring','鳴った電話を取る','聞き取り・発音・ことば','library',ico.chat,[20,21,22]),scene('kitchen','台所の音を聞く','読む・空欄・語順・漢字','town',ico.sun,[23,24,25,26]),scene('call-back','待っている相手に返事','聞く・読む・ひと言書く','album',ico.pen,[27,28,29])],
 questions:{
 20:hear('お母さんは今、何をしている？','妈妈正在做饭。','phone-a',['料理','電話','食事','掃除'],'「正在做饭」は今ちょうど料理をしていることです。','phoneDoor','phoneCook'),
 21:pitch('正在','ongoing',['zhèngzài','zhēngzài','zhèngzǎi','zhěngzài'],'正も在も第4声です。','phoneDoor'),
 22:meaning('「等一下」はどんなとき？','你等一下，我去叫她。','phone-b',['少し待ってほしいとき','名前を尋ねるとき','時間を約束するとき','すぐ切ってほしいとき'],'「等」は待つ、「一下」で短い時間を伝えます。','phoneWait'),
 23:read('電話の人が待つのはなぜ？',['妈妈正在做饭。','你等一下，我去叫她。'],['phone-a','phone-b'],['今はお母さんが料理中だから','お母さんが留守だから','電話が壊れたから','もうお母さんが電話に出たから'],'「我去叫她」と、話し手が呼びに行きます。','phoneCook'),
 24:gap('今ちょうどしている動作を表そう','妈妈＿＿做饭。',['正在','已经','明天','还没'],'妈妈正在做饭。','phone-a','今の動作には「正在＋動詞」を使います。','phoneCook'),
 25:order('「ちょっと待ってください。呼んできます。」',['你','等一下','我','去','叫她'],'你等一下，我去叫她。','phone-b','「你等一下」の後に「我去叫她」が続きます。','phoneWait'),
 26:write('「料理をする」を簡体字で書こう','zuòfàn ／ 料理をする','做饭','「饭」の左は食べ物に関係する「饣」です。','phoneCook'),
 27:hear('次に話し手がすることは？','你等一下，我去叫她。','phone-b',['彼女を呼びに行く','電話を切る','料理を始める','家を出る'],'「我去叫她」は私が彼女を呼んでくる、です。','phoneDoor','phoneTalk'),
 28:read('この文で、話し手が相手に頼んでいることは？',['你等一下，我去叫她。'],['phone-b'],['少し待ってほしい','彼女を呼んでほしい','ご飯を作ってほしい','もう一度電話してほしい'],'待つのは你、呼びに行くのは我です。','phoneTalk'),
 29:translate('今していることを伝えよう','母は今、料理をしています。','妈妈正在做饭。','我妈妈正在做饭。','phone-a','「我妈妈」も自然です。「正在」は動作の前に置きます。','phoneCook')
 }},
 6:{hero:'mealAsk',arc:'お昼の食卓へようこそ',intro:'食べた人とこれからの人。食卓で、今までのことと次にしたいことを聞こう。',
 game:['小音食堂のトレー','お客さんのひと言を聞き、今出すものだけをトレーにのせよう。'],glossTip:'「已经」はもう済んだこと、「还没」はまだ済んでいないこと。「先」は先にする動作の前。',
 dialogue:['meal-a','meal-b'],workshop:[['已','yǐ'],['吃','chī'],['喝','hē'],['先','xiān']],
 vocab:[['已经','yǐ jīng','もう・すでに','already'],['吃饭','chī fàn','食事をする'],['还没','hái méi','まだ〜していない'],['先','xiān','先に'],['喝','hē','飲む'],['点儿','diǎnr','少し'],['水','shuǐ','水']],
 scenes:[scene('meal-ask','食事はもう済んだ？','聞き取り・発音・ことば','album',ico.chat,[20,21,22]),scene('tray','先に何をしよう','読む・空欄・語順・漢字','town',ico.place,[23,24,25,26]),scene('meal-note','友だちに一言','聞く・読む・ひと言書く','library',ico.pen,[27,28,29])],
 questions:{
 20:hear('話し手はもう食事をした？','我还没吃，想先喝点儿水。','meal-b',['まだ食べていない','もう食べた','今食べている','食事をしたくない'],'「还没吃」は、まだ食べていないという意味です。','mealTable','mealWater'),
 21:pitch('已经','already',['yǐjīng','yìjīng','yǐjǐng','yījīng'],'已は第3声、经は第1声です。','mealAsk'),
 22:meaning('先にしたいことは？','我还没吃，想先喝点儿水。','meal-b',['水を飲む','ご飯を食べる','料理をする','お茶をいれる'],'「先」の次の動作は「喝点儿水」です。','mealWater'),
 23:read('この文から何がわかる？',['我还没吃早饭。'],['i-not-yet'],['朝ご飯はまだ食べていない','朝ご飯はもう食べた','昼ご飯を作っている','朝ご飯は毎日外で食べる'],'「还没＋動詞」で、まだ済んでいないことを伝えます。','mealTable'),
 24:gap('「まだ朝食を食べていない」になることばは？','我＿＿吃早饭。',['还没','已经','正在','经常'],'我还没吃早饭。','i-not-yet','済んでいないことは「还没＋動詞」で伝えます。','mealTable'),
 25:order('「先にご飯を食べて、それから宿題をします。」',['先','吃饭','再','做作业'],'先吃饭，再做作业。','meal-first','「先…再…」で二つの動作の順番を伝えます。','mealHomework'),
 26:write('「水を飲む」を簡体字で書こう','hē shuǐ ／ 水を飲む','喝水','飲む動作の「喝」は口へんです。','mealWater'),
 27:hear('食事について何を尋ねている？','你已经吃饭了吗？','meal-a',['もう食べたか','何を食べるか','どこで食べるか','誰と食べるか'],'「已经」と「了吗」で、もう済んだか尋ねています。','mealAsk'),
 28:read('食後の小林の様子に合うのは？',['我已经吃饭了。'],['i-ate'],['もう食事を済ませた','まだ食べていない','これから料理する','食事をしているところ'],'「已经…了」はすでに済んでいることです。','mealDone'),
 29:translate('食卓で今のことを伝えよう','私はまだ朝食をとっていません。','我还没吃早饭。','我还没有吃早饭。','i-not-yet','「没」も「没有」も使えます。','mealTable')
 }},
 7:{hero:'meetingPlan',arc:'予定を合わせて広場へ',intro:'授業と待ち合わせが重なった。友だちと時間を調整して、広場で会おう。',
 game:['小音の待ち合わせシアター','中国語のセリフで約束を変えて、二つのエンディングを撮ろう。'],glossTip:'「改到」の後に新しい時刻を置きます。「吧」を添えると提案になります。',
 dialogue:['meeting-a','meeting-b'],workshop:[['改','gǎi'],['星','xīng'],['期','qī'],['两','liǎng']],
 vocab:[['星期六','xīng qī liù','土曜日'],['上午','shàng wǔ','午前'],['有课','yǒu kè','授業がある'],['那就','nà jiù','それなら・では'],['改','gǎi','変える','change'],['改到','gǎi dào','〜に変更する'],['下午','xià wǔ','午後'],['两点','liǎng diǎn','2時']],
 scenes:[scene('class-conflict','授業と約束が重なる','聞き取り・発音・ことば','town',ico.sun,[20,21,22]),scene('choose-time','次に会う時刻を決める','読む・空欄・語順・漢字','album',ico.place,[23,24,25,26]),scene('send-plan','友だちに変更を伝える','聞く・読む・ひと言書く','library',ico.pen,[27,28,29])],
 questions:{
 20:hear('変更後、何時に会う？','那就改到下午两点吧。','meeting-b',['午後2時','午前2時','午後3時','午前10時'],'「改到」の後ろの「下午两点」が変更後です。','meetingPlan'),
 21:pitch('改','change',['gǎi','gāi','gái','gài'],'改は第3声です。','meetingSquare'),
 22:meaning('土曜日の午前にあるのは？','星期六上午我有课。','meeting-a',['授業','仕事','友だちとの食事','買い物'],'「有课」は授業があることです。','meetingClass'),
 23:read('待ち合わせは何曜日？',['我们星期六见。'],['meet-sat'],['土曜日','日曜日','金曜日','月曜日'],'「星期六」は土曜日です。','meetingPlan'),
 24:gap('時刻を変更する表現は？','那就＿＿下午两点吧。',['改到','正在','已经','同班'],'那就改到下午两点吧。','meeting-b','「改到」のすぐ後に新しい時刻が来ます。','meetingPlan'),
 25:{...order('「土曜日の午前は授業があります。」',['星期六','上午','我','有课'],'星期六上午我有课。','meeting-a','曜日の後に「上午」を続けます。','meetingClass'),orderAlternates:[['我','星期六','上午','有课']]},
 26:write('「午後」を簡体字で書こう','xiàwǔ ／ 午後','下午','「午」は「牛」と違い、縦の線が上に突き出ません。','meetingSquare'),
 27:hear('話し手はいつが都合がよい？','明天上午很方便。','easy-morning',['明日の午前','今日の午前','明日の午後','今日の午後'],'「明天上午」は明日の午前、「方便」は都合がよいことです。','meetingPhone'),
 28:read('ボール遊びをするのはいつ？',['我星期三上午考试，星期四下午打球。'],['ball-thursday'],['木曜の午後','水曜の午前','木曜の午前','水曜の午後'],'「星期四下午」が「打球」の時刻です。','meetingSquare'),
 29:translate('約束を変更するメモを書こう','では、午後2時に変更しましょう。','那就改到下午两点吧。','我们改到下午两点吧。','meeting-b','「改到＋時間」で新しい予定が伝わります。','meetingSquare')
 }}
};
for(const route of Object.values(routes))route.clip=clip;
Object.assign(window.KP_G4_NEXT_LESSONS,routes);
})();
