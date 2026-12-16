/* Grade 4 module cards. IDs 20–29 are new items, distinct from the original review bank. */
(() => {
 'use strict';
 const icons={
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  town:'<path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6M8 10h8"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  book:'<path d="M12 6v14m0-14C9 4 5 4 3 5v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-2-1-6-1-9 1Z"/>',
  chat:'<path d="M21 4H3v13h4v4l5-4h9V4ZM7 9h10M7 12h7"/>',
  pen:'<path d="m4 20 4-1 12-12-3-3L5 16l-1 4Zm11-14 3 3M4 22h16"/>'
 };
 const a=(n,id,name,cue,tone,icon,types)=>({id,name,cue,tone,icon:icons[icon],types});
 const f=(name)=>'g4-next-'+name+'-301.798.mp3';
 const listen=(label,prompt,zh,file,choices,tip,art)=>({label,prompt,audio:zh,fixedListen:f(file),choices,tip,art,transcript:zh,lineAudio:{[zh]:f(file)}});
 const read=(prompt,lines,files,choices,tip,art)=>({label:'読解',prompt,lines,lineAudio:Object.fromEntries(lines.map((s,i)=>[s,f(files[i])])),choices,tip,art});
 const gap=(prompt,zh,choices,answer,file,tip,art)=>({label:'文法・空欄',prompt,lines:[zh],choices,choiceZh:true,grammarParticles:choices[0]==='的',complete:answer,answerListen:f(file),tip,art});
 const order=(prompt,words,solution,file,tip)=>({label:'語順',prompt,words,solution,answerListen:f(file),tip});
 const write=(prompt,pinyin,zh,tip)=>({label:'漢字を書く',prompt,hint:pinyin,word:zh,tip});
 const translate=(prompt,ja,model,example,tip,file,art)=>({label:'日文中訳・記述',prompt,translation:ja,handwrite:true,model,example,tip,art,lineAudio:{[model]:f(file)}});
 const routes={
  2:{
   arc:'小音の町で、仕事の一日を追う',intro:'出勤から待ち合わせまで。三つの小さな場面で練習しよう。',hero:'workDawn',
   game:['通勤ルート探し','分かれ道をつないで目的地へ。'],glossTip:'「在＋場所」は動作の前。上班は勤務すること、下班は勤務を終えることです。',
   workshop:[['上','shàng'],['班','bān'],['银','yín'],['医','yī'],['院','yuàn']],
   vocab:[['上班','shàng bān','働く・出勤する','work-shift'],['下班','xià bān','仕事を終える','work-off'],['银行','yín háng','銀行','work-bank'],['医院','yī yuàn','病院','work-hospital'],['工作','gōng zuò','働く・仕事','work-job'],['妹妹','mèi mei','妹','work-sister'],['哪儿','nǎr','どこ','work-where']],
   dialogue:['work-q','work-a'],
   scenes:[
    a(2,'commute','朝の出勤','聞き取り・発音・ことば','town','sun',[20,21,22]),
    a(2,'workplaces','二人の職場','読む・場所を表す・語順','library','town',[23,24,25,26]),
    a(2,'afterwork','退勤後の待ち合わせ','聞く・読む・メモを書く','album','pin',[27,28,29])
   ],
   questions:{
    20:listen('聞き取り','彼女は何に乗って出勤する？','她坐公共汽车上班，我骑自行车。','work-bus',['バス','自転車','地下鉄','タクシー'],'「她」が乗るのは公共汽车（バス）。自転車に乗るのは話し手です。','workDawn'),
    21:{...(listen('声調・ピンイン','聞こえたことばのピンインは？','上班','work-shift',['shàngbān','shǎngbān','shàngbǎn','shāngbān'],'上は第4声、班は第1声です。')),art:"workDawn"},
    22:{...({label:'ことばの意味',prompt:'仕事が終わるときに使うのは？',choiceZh:true,choices:['下班','上班','上课','回家'],tip:'下班は勤務を終えること。回家は家に帰る動作です。'}),art:"workEvening"},
    23:{...(read('銀行で働いているのは誰？',['我姐姐在银行上班。','我妹妹在医院工作。'],['work-bank-line','work-hospital-line'],['姉','妹','二人とも','どちらでもない'],'「在银行上班」なのは姐姐。妹が働く場所は医院です。')),art:"workSisters",revealArt:"workPlaces"},
    24:{...(gap('働く場所を表すことばを選ぼう','我妹妹＿＿医院工作。',['在','从','离','把'],'我妹妹在医院工作。','work-hospital-line','「在＋場所」を「工作」の前に置きます。')),art:"workHospital"},
    25:{...(order('「私は銀行で働いています。」',['我','在','银行','上班'],'我在银行上班。','work-order','場所を示す「在银行」は、動作「上班」の前です。')),art:"workBank"},
    26:{...(write('「出勤する」を簡体字で書こう','shàngbān ／ 出勤する','上班','「班」の真ん中に気をつけましょう。漢字工房で筆順を確認できます。')),art:"workDawn"},
    27:listen('聞き取り','話し手は何時に仕事を終える？','我六点下班。','work-six',['6時','5時','7時','8時'],'六点は6時。下班は仕事を終えることです。','workEvening'),
    28:{...(read('妹は仕事が終わったら、どこへ行く？',['妹妹今天五点下班。','下班以后，她去书店。'],['work-five','work-books'],['本屋','銀行','病院','自宅'],'下班以后は「仕事が終わったあと」。书店は本屋です。')),art:"workEvening",revealArt:"workBookshop"},
    29:translate('待ち合わせのメモに、勤務先を書こう','妹は病院で働いています。','我妹妹在医院工作。','妹妹在医院上班。','「上班」でも伝わります。場所の「在医院」は動作の前に置きます。','work-hospital-line','workEvening')
   }
  },
  3:{
   arc:'アルバムから、出会いの記憶へ',intro:'場所と時期をたどって、アルバムに一言を添えよう。',hero:'memoryAlbum',
   game:['思い出フィルム編集室','中国語の手がかりから本物のカットを探して、三本の思い出を上映しよう。'],glossTip:'「是…的」は、すでに起きた出来事の時や場所を取り出して伝える言い方です。',
   workshop:[['认','rèn'],['识','shí'],['去','qù'],['年','nián'],['春','chūn']],
   vocab:[['认识','rèn shi','知り合う・知っている','memory-know'],['去年','qù nián','去年','memory-lastyear'],['春天','chūn tiān','春','memory-spring'],['什么时候','shén me shí hou','いつ','memory-when'],['在哪儿','zài nǎr','どこで','memory-where']],
   dialogue:['memory-q','memory-a'],
   scenes:[
    a(3,'album-open','アルバムを開く','読む・発音・ことば','album','book',[20,21,22]),
    a(3,'ask-friend','友だちに聞いてみる','聞き取り・文法・語順','library','chat',[23,24,25,26]),
    a(3,'write-memory','思い出に一言添える','返事・漢字・メモ','town','pen',[27,28,29])
   ],
   questions:{
    20:{...(read('二人はどこで知り合った？',['小林是我的同学。','我们是在图书馆认识的。'],['memory-classmate','memory-library'],['図書館','公園','銀行','駅'],'「是在图书馆认识的」の「在图书馆」が場所です。','memoryAlbum')),revealArt:"memoryLibrary"},
    21:{...(listen('声調・ピンイン','聞こえたことばのピンインは？','认识','memory-know',['rènshi','rénshi','rěnshi','rènshí'],'「认识」では、认が第4声で、识は軽く読みます。')),art:"memoryAlbum"},
    22:{...(read('話し手と彼女の関係は？',['我认识她。'],['memory-her'],['私は彼女を知っている','彼女が私を知っている','私は彼女を待っている','私は彼女と働いている'],'主語は我。她は知っている相手です。')),art:"memoryAlbum"},
    23:{...listen('聞き取り','二人が知り合ったのはいつ？','我们是去年春天认识的。','memory-a',['去年の春','去年の秋','今年の春','今年の秋'],'去年は昨年、春天は春。二つ合わせると「去年の春」です。','memoryAlbum'),revealArt:'memorySpring'},
    24:{...(gap('上海で知り合ったことを伝えよう','我们是在上海认识＿＿。',['的','得','地'],'我们是在上海认识的。','memory-gap','場所を取り出して伝える「是…的」。最後は「的」です。')),art:"memoryAlbum"},
    25:{...(order('「あなたたちはどこで知り合ったのですか。」',['你们','是','在哪儿','认识','的'],'你们是在哪儿认识的？','memory-order','「在哪儿」が場所を尋ねる部分です。')),art:"memoryAlbum"},
    26:{...(read('学校で知り合ったのはいつ？',['我和小王是前年在学校认识的。'],['memory-before'],['おととし','去年','今年','来年'],'前年は「おととし」。在学校は出会った場所です。')),art:"memoryAlbum"},
    27:listen('聞き取り・返事','質問に合う返事を選ぼう','你们是什么时候认识的？','memory-q',['去年の春に知り合いました','図書館で知り合いました','彼女は私の同級生です','私は小林です'],'什么时候は時期を尋ねます。場所を答える質問とは違います。','memoryAlbum'),
    28:{...(write('「知り合う」を簡体字で書こう','rènshi ／ 知り合う','认识','「认」と「识」は、どちらも左に「讠」があります。')),art:"memorySpring"},
    29:translate('アルバムに出会いを書こう','私たちは去年、学校で知り合いました。','我们是去年在学校认识的。','我们去年在学校认识的。','「去年」は時期、「在学校」は場所です。「是」を省いても自然です。','memory-model','memorySpring')
   }
  }
 };
 window.KP_G4_NEXT_LESSONS=routes;
})();
