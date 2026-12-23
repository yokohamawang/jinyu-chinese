/* Original Grade 4 vocabulary games; no course progress or scoring side effects. */
(()=>{
"use strict";
const WORDS=[[["同班","tóng bān","同じクラスにいる","games/exam-support/grade4-friend-lesson/audio/tongban.mp3"],["和","hé","〜と（人や物をつなぐ）","games/exam-support/grade4-friend-lesson/audio/he.mp3"],["每天","měi tiān","毎日","games/exam-support/grade4-friend-lesson/audio/meitian.mp3"],["一起","yì qǐ","一緒に","games/exam-support/grade4-friend-lesson/audio/yiqi.mp3"],["上课","shàng kè","授業を受ける","games/exam-support/grade4-friend-lesson/audio/shangke.mp3"]],[["姐姐","jiě jie","お姉さん","assets/audio/course-lessons/g4-lesson-2-vocab-1-301.816.mp3"],["哪儿","nǎ r","どこ","assets/audio/course-lessons/grade4-photo-where-301.769.wav"],["老师","lǎo shī","先生","assets/audio/course-lessons/g4-lesson-2-vocab-2-301.816.mp3"],["旁边","páng biān","すぐそば・隣","assets/audio/course-lessons/grade4-photo-listen-pangbian-301.773.mp3"],["那个","nà ge","あの・その","assets/audio/course-lessons/g4-lesson-2-vocab-3-301.816.mp3"],["眼镜","yǎn jìng","眼鏡","assets/audio/course-lessons/g4-lesson-2-vocab-4-301.816.mp3"],["戴眼镜","dài yǎn jìng","眼鏡をかける","assets/audio/course-lessons/g4-lesson-2-vocab-5-301.816.mp3"],["就是","jiù shì","まさに〜です","assets/audio/course-lessons/g4-lesson-2-vocab-6-301.816.mp3"]],[["上班","shàng bān","働く・出勤する","assets/audio/course-lessons/g4-next-work-shift-301.798.mp3"],["下班","xià bān","仕事を終える","assets/audio/course-lessons/g4-next-work-off-301.798.mp3"],["银行","yín háng","銀行","assets/audio/course-lessons/g4-next-work-bank-301.798.mp3"],["医院","yī yuàn","病院","assets/audio/course-lessons/g4-next-work-hospital-301.798.mp3"],["工作","gōng zuò","働く・仕事","assets/audio/course-lessons/g4-next-work-job-301.798.mp3"],["妹妹","mèi mei","妹","assets/audio/course-lessons/g4-next-work-sister-301.798.mp3"],["哪儿","nǎr","どこ","assets/audio/course-lessons/g4-next-work-where-301.798.mp3"]],[["认识","rèn shi","知り合う・知っている","assets/audio/course-lessons/g4-next-memory-know-301.798.mp3"],["去年","qù nián","去年","assets/audio/course-lessons/g4-next-memory-lastyear-301.798.mp3"],["春天","chūn tiān","春","assets/audio/course-lessons/g4-next-memory-spring-301.798.mp3"],["什么时候","shén me shí hou","いつ","assets/audio/course-lessons/g4-next-memory-when-301.798.mp3"],["在哪儿","zài nǎr","どこで","assets/audio/course-lessons/g4-next-memory-where-301.798.mp3"]],[["经常","jīng cháng","よく・しばしば","assets/audio/course-lessons/g4-daily-often-301.802.mp3"],["走路","zǒu lù","歩く","assets/audio/course-lessons/g4-lesson-5-vocab-1-301.816.mp3"],["学校","xué xiào","学校","assets/audio/course-lessons/g4-lesson-5-vocab-2-301.816.mp3"],["下雨","xià yǔ","雨が降る","assets/audio/course-lessons/g4-lesson-5-vocab-3-301.816.mp3"],["时候","shí hou","とき","assets/audio/course-lessons/g4-lesson-5-vocab-4-301.816.mp3"],["坐","zuò","（乗り物に）乗る","assets/audio/course-lessons/g4-lesson-5-vocab-5-301.816.mp3"],["公共汽车","gōng gòng qì chē","バス","assets/audio/course-lessons/g4-lesson-5-vocab-6-301.816.mp3"]],[["妈妈","mā ma","お母さん","assets/audio/course-lessons/g4-lesson-6-vocab-1-301.816.mp3"],["正在","zhèng zài","ちょうど〜している","assets/audio/course-lessons/g4-daily-ongoing-301.802.mp3"],["做饭","zuò fàn","料理をする","assets/audio/course-lessons/g4-lesson-6-vocab-2-301.816.mp3"],["等","děng","待つ","assets/audio/course-lessons/g4-lesson-6-vocab-3-301.816.mp3"],["一下","yí xià","ちょっと・少し","assets/audio/course-lessons/g4-lesson-6-vocab-4-301.816.mp3"],["叫","jiào","呼ぶ","assets/audio/course-lessons/g4-lesson-6-vocab-5-301.816.mp3"]],[["已经","yǐ jīng","もう・すでに","assets/audio/course-lessons/g4-daily-already-301.802.mp3"],["吃饭","chī fàn","食事をする","assets/audio/course-lessons/g4-lesson-7-vocab-1-301.816.mp3"],["还没","hái méi","まだ〜していない","assets/audio/course-lessons/g4-lesson-7-vocab-2-301.816.mp3"],["先","xiān","先に","assets/audio/course-lessons/g4-lesson-7-vocab-3-301.816.mp3"],["喝","hē","飲む","assets/audio/course-lessons/g4-lesson-7-vocab-4-301.816.mp3"],["点儿","diǎnr","少し","assets/audio/course-lessons/g4-lesson-7-vocab-5-301.816.mp3"],["水","shuǐ","水","assets/audio/course-lessons/g4-lesson-7-vocab-6-301.816.mp3"]],[["星期六","xīng qī liù","土曜日","assets/audio/course-lessons/g4-lesson-8-vocab-1-301.816.mp3"],["上午","shàng wǔ","午前","assets/audio/course-lessons/g4-lesson-8-vocab-2-301.816.mp3"],["有课","yǒu kè","授業がある","assets/audio/course-lessons/g4-lesson-8-vocab-3-301.816.mp3"],["那就","nà jiù","それなら・では","assets/audio/course-lessons/g4-lesson-8-vocab-4-301.816.mp3"],["改","gǎi","変える","assets/audio/course-lessons/g4-daily-change-301.802.mp3"],["改到","gǎi dào","〜に変更する","assets/audio/course-lessons/g4-lesson-8-vocab-5-301.816.mp3"],["下午","xià wǔ","午後","assets/audio/course-lessons/g4-lesson-8-vocab-6-301.816.mp3"],["两点","liǎng diǎn","2時","assets/audio/course-lessons/g4-lesson-8-vocab-7-301.816.mp3"]],[["去过","qù guo","行ったことがある","assets/audio/course-lessons/g4-l9-word-301.824.mp3"],["北京","běi jīng","北京","assets/audio/course-lessons/g4-l9-vocab-1-301.825.mp3"],["没去过","méi qù guo","行ったことがない","assets/audio/course-lessons/g4-l9-vocab-2-301.825.mp3"],["但是","dàn shì","しかし","assets/audio/course-lessons/g4-l9-vocab-3-301.825.mp3"],["上海","shàng hǎi","上海","assets/audio/course-lessons/g4-l9-vocab-4-301.825.mp3"]],[["作业","zuò yè","宿題","assets/audio/course-lessons/g4-l10-vocab-1-301.825.mp3"],["写完","xiě wán","書き終える","assets/audio/course-lessons/g4-l10-word-301.824.mp3"],["还没","hái méi","まだ〜していない","assets/audio/course-lessons/g4-l10-vocab-2-301.825.mp3"],["还有","hái yǒu","まだ〜がある","assets/audio/course-lessons/g4-l10-vocab-3-301.825.mp3"],["两道题","liǎng dào tí","二問","assets/audio/course-lessons/g4-l10-vocab-4-301.825.mp3"]],[["妹妹","mèi mei","妹","assets/audio/course-lessons/g4-l11-vocab-1-301.825.mp3"],["喜欢","xǐ huan","好きだ","assets/audio/course-lessons/g4-l11-vocab-2-301.825.mp3"],["游泳","yóu yǒng","泳ぐ","assets/audio/course-lessons/g4-l11-word-301.824.mp3"],["比","bǐ","〜より","assets/audio/course-lessons/g4-l11-vocab-3-301.825.mp3"],["快","kuài","速い","assets/audio/course-lessons/g4-l11-vocab-4-301.825.mp3"]],[["录音","lù yīn","録音","assets/audio/course-lessons/g4-l12-vocab-1-301.825.mp3"],["遍","biàn","全体を通して行う回数","assets/audio/course-lessons/g4-l12-word-301.824.mp3"],["一共","yí gòng","合わせて","assets/audio/course-lessons/g4-l12-vocab-2-301.825.mp3"],["分钟","fēn zhōng","分（時間）","assets/audio/course-lessons/g4-l12-vocab-3-301.825.mp3"]],[["双","shuāng","対になったものを数える量詞","assets/audio/course-lessons/g4-l13-word-301.826.mp3"],["一双鞋","yì shuāng xié","靴一足","assets/audio/course-lessons/g4-l13-v1-301.826.mp3"],["太小","tài xiǎo","小さすぎる","assets/audio/course-lessons/g4-l13-v2-301.826.mp3"],["大一点儿","dà yì diǎnr","もう少し大きい","assets/audio/course-lessons/g4-l13-v3-301.826.mp3"]],[["衬衫","chèn shān","シャツ","assets/audio/course-lessons/g4-l14-v1-301.826.mp3"],["六十块","liù shí kuài","六十元","assets/audio/course-lessons/g4-l14-v2-301.826.mp3"],["便宜","pián yi","安い","assets/audio/course-lessons/g4-l14-word-301.826.mp3"],["二十块","èr shí kuài","二十元","assets/audio/course-lessons/g4-l14-v3-301.826.mp3"]],[["一样贵","yí yàng guì","同じ値段","assets/audio/course-lessons/g4-l15-v1-301.826.mp3"],["更合适","gèng hé shì","よりぴったり","assets/audio/course-lessons/g4-l15-v2-301.826.mp3"],["不过","bú guò","でも","assets/audio/course-lessons/g4-l15-v3-301.826.mp3"],["合适","hé shì","ちょうどよい","assets/audio/course-lessons/g4-l15-word-301.826.mp3"]],[["一碗面","yì wǎn miàn","麺一杯","assets/audio/course-lessons/g4-l16-v1-301.826.mp3"],["再","zài","さらに・もう一度","assets/audio/course-lessons/g4-l16-word-301.826.mp3"],["热茶","rè chá","温かいお茶","assets/audio/course-lessons/g4-l16-v2-301.826.mp3"],["不要糖","bú yào táng","砂糖は入れないで","assets/audio/course-lessons/g4-l16-v3-301.826.mp3"]],[["我的钥匙","wǒ de yào shi","私の鍵","assets/audio/course-lessons/g4-l17-v1-301.827.mp3"],["在哪儿","zài nǎr","どこにある","assets/audio/course-lessons/g4-l17-v2-301.827.mp3"],["里面","lǐ miàn","中・内側","assets/audio/course-lessons/g4-l17-word-301.827.mp3"],["一把钥匙","yì bǎ yào shi","鍵一本","assets/audio/course-lessons/g4-l17-v3-301.827.mp3"]],[["不远","bù yuǎn","遠くない","assets/audio/course-lessons/g4-l18-v1-301.827.mp3"],["离","lí","〜から（距離）","assets/audio/course-lessons/g4-l18-word-301.827.mp3"],["走路","zǒu lù","歩く","assets/audio/course-lessons/g4-l18-v2-301.827.mp3"],["五分钟","wǔ fēn zhōng","五分（時間）","assets/audio/course-lessons/g4-l18-v3-301.827.mp3"]],[["地铁","dì tiě","地下鉄","assets/audio/course-lessons/g4-l19-v1-301.827.mp3"],["换","huàn","乗り換える","assets/audio/course-lessons/g4-l19-word-301.827.mp3"],["公共汽车","gōng gòng qì chē","バス","assets/audio/course-lessons/g4-l19-v2-301.827.mp3"],["两站","liǎng zhàn","二駅・二停留所","assets/audio/course-lessons/g4-l19-v3-301.827.mp3"]],[["以前","yǐ qián","〜する前","assets/audio/course-lessons/g4-l20-word-301.827.mp3"],["买了一瓶水","mǎi le yì píng shuǐ","水を一本買った","assets/audio/course-lessons/g4-l20-v1-301.827.mp3"],["上车以前","shàng chē yǐ qián","乗る前","assets/audio/course-lessons/g4-l20-v2-301.827.mp3"],["打了电话","dǎ le diàn huà","電話をかけた","assets/audio/course-lessons/g4-l20-v3-301.827.mp3"]],[["舒服","shū fu","心地よい・具合がよい","assets/audio/course-lessons/g4-l21-word-301.828.mp3"],["有点儿","yǒu diǎnr","少し（好ましくない状態に）","assets/audio/course-lessons/g4-l21-v1-301.828.mp3"],["不舒服","bù shū fu","具合が悪い","assets/audio/course-lessons/g4-l21-v2-301.828.mp3"],["早点儿","zǎo diǎnr","少し早めに","assets/audio/course-lessons/g4-l21-v3-301.828.mp3"]],[["会","huì","習ってできる","assets/audio/course-lessons/g4-l22-word-301.828.mp3"],["骑自行车","qí zì xíng chē","自転車に乗る","assets/audio/course-lessons/g4-l22-v1-301.828.mp3"],["腿疼","tuǐ téng","脚が痛い","assets/audio/course-lessons/g4-l22-v2-301.828.mp3"],["不能骑","bù néng qí","乗れない","assets/audio/course-lessons/g4-l22-v3-301.828.mp3"]],[["借给","jiè gěi","〜に貸す","assets/audio/course-lessons/g4-l23-word-301.828.mp3"],["一本词典","yì běn cí diǎn","辞書一冊","assets/audio/course-lessons/g4-l23-v1-301.828.mp3"],["明天","míng tiān","明日","assets/audio/course-lessons/g4-l23-v2-301.828.mp3"],["还给我","huán gěi wǒ","私に返す","assets/audio/course-lessons/g4-l23-v3-301.828.mp3"]],[["如果","rú guǒ","もし〜なら","assets/audio/course-lessons/g4-l24-word-301.828.mp3"],["明天下雨","míng tiān xià yǔ","明日雨が降る","assets/audio/course-lessons/g4-l24-v1-301.828.mp3"],["看电影","kàn diàn yǐng","映画を見る","assets/audio/course-lessons/g4-l24-v2-301.828.mp3"],["天气好","tiān qì hǎo","天気がよい","assets/audio/course-lessons/g4-l24-v3-301.828.mp3"]],[["还","hái","まだ","assets/audio/course-lessons/g4-l25-word-301.829.mp3"],["还没","hái méi","まだ～していない","assets/audio/course-lessons/g4-l25-v1-301.829.mp3"],["吃早饭","chī zǎo fàn","朝ご飯を食べる","assets/audio/course-lessons/g4-l25-v2-301.829.mp3"],["今天","jīn tiān","今日","assets/audio/course-lessons/g4-l25-v3-301.829.mp3"]],[["怎么","zěn me","どうやって","assets/audio/course-lessons/g4-l26-word-301.829.mp3"],["机场","jī chǎng","空港","assets/audio/course-lessons/g4-l26-v1-301.829.mp3"],["坐地铁","zuò dì tiě","地下鉄に乗る","assets/audio/course-lessons/g4-l26-v2-301.829.mp3"],["地铁","dì tiě","地下鉄","assets/audio/course-lessons/g4-l26-v3-301.829.mp3"]],[["还是","hái shi","それとも","assets/audio/course-lessons/g4-l27-word-301.829.mp3"],["喝茶","hē chá","お茶を飲む","assets/audio/course-lessons/g4-l27-v1-301.829.mp3"],["喝咖啡","hē kā fēi","コーヒーを飲む","assets/audio/course-lessons/g4-l27-v2-301.829.mp3"],["想喝茶","xiǎng hē chá","お茶を飲みたい","assets/audio/course-lessons/g4-l27-v3-301.829.mp3"]],[["方便","fāng biàn","都合がよい","assets/audio/course-lessons/g4-l28-word-301.829.mp3"],["明天","míng tiān","明日","assets/audio/course-lessons/g4-l28-v1-301.829.mp3"],["方不方便","fāng bu fāng biàn","都合がよいですか","assets/audio/course-lessons/g4-l28-v2-301.829.mp3"],["明天上午","míng tiān shàng wǔ","明日の午前","assets/audio/course-lessons/g4-l28-v3-301.829.mp3"]],[["完成","wán chéng","仕上げる・完成する","assets/audio/course-lessons/g4-l29-word-301.830.mp3"],["完成了","wán chéng le","仕上げた","assets/audio/course-lessons/g4-l29-v1-301.830.mp3"],["工作","gōng zuò","仕事","assets/audio/course-lessons/g4-l29-v2-301.830.mp3"],["作业","zuò yè","宿題","assets/audio/course-lessons/g4-l29-v3-301.830.mp3"]],[["开着","kāi zhe","開いている","assets/audio/course-lessons/g4-l30-word-301.830.mp3"],["门","mén","ドア","assets/audio/course-lessons/g4-l30-v1-301.830.mp3"],["放着一本书","fàng zhe yì běn shū","本が一冊置いてある","assets/audio/course-lessons/g4-l30-v2-301.830.mp3"],["一本书","yì běn shū","本一冊","assets/audio/course-lessons/g4-l30-v3-301.830.mp3"]],[["尝","cháng","味見する","assets/audio/course-lessons/g4-l31-word-301.830.mp3"],["尝过","cháng guo","味見したことがある","assets/audio/course-lessons/g4-l31-v1-301.830.mp3"],["这种菜","zhè zhǒng cài","この種類の料理","assets/audio/course-lessons/g4-l31-v2-301.830.mp3"],["没尝过","méi cháng guo","味見したことがない","assets/audio/course-lessons/g4-l31-v3-301.830.mp3"]],[["快要","kuài yào","まもなく","assets/audio/course-lessons/g4-l32-word-301.830.mp3"],["火车","huǒ chē","列車","assets/audio/course-lessons/g4-l32-v1-301.830.mp3"],["准备下车吧","zhǔn bèi xià chē ba","降りる準備をしよう","assets/audio/course-lessons/g4-l32-v2-301.830.mp3"],["快要到了","kuài yào dào le","もうすぐ着く","assets/audio/course-lessons/g4-l32-v3-301.830.mp3"]],[["年轻","nián qīng","若い","assets/audio/course-lessons/g4-l33-word-301.831.mp3"],["年轻的老师","nián qīng de lǎo shī","若い先生","assets/audio/course-lessons/g4-l33-v1-301.831.mp3"],["穿蓝衣服","chuān lán yī fu","青い服を着る","assets/audio/course-lessons/g4-l33-v2-301.831.mp3"],["我姐姐","wǒ jiě jie","私の姉","assets/audio/course-lessons/g4-l33-v3-301.831.mp3"]],[["认真","rèn zhēn","真剣に","assets/audio/course-lessons/g4-l34-word-301.831.mp3"],["听老师讲课","tīng lǎo shī jiǎng kè","先生の授業を聞く","assets/audio/course-lessons/g4-l34-v1-301.831.mp3"],["安静","ān jìng","静かだ","assets/audio/course-lessons/g4-l34-v2-301.831.mp3"],["坐着","zuò zhe","座っている","assets/audio/course-lessons/g4-l34-v3-301.831.mp3"]],[["清楚","qīng chu","はっきり","assets/audio/course-lessons/g4-l35-word-301.831.mp3"],["说得很清楚","shuō de hěn qīng chu","とてもはっきり話す","assets/audio/course-lessons/g4-l35-v1-301.831.mp3"],["不太清楚","bú tài qīng chu","あまりはっきりしない","assets/audio/course-lessons/g4-l35-v2-301.831.mp3"],["听得不太清楚","tīng de bú tài qīng chu","あまりはっきり聞こえない","assets/audio/course-lessons/g4-l35-v3-301.831.mp3"]],[["听懂了","tīng dǒng le","聞いて理解できた","assets/audio/course-lessons/g4-l36-word-301.831.mp3"],["这篇文章","zhè piān wén zhāng","この記事","assets/audio/course-lessons/g4-l36-v1-301.831.mp3"],["故事","gù shi","物語","assets/audio/course-lessons/g4-l36-v2-301.831.mp3"],["没看懂","méi kàn dǒng","読んでも理解できなかった","assets/audio/course-lessons/g4-l36-v3-301.831.mp3"]],[["进来","jìn lái","入ってくる","assets/audio/course-lessons/g4-l37-word-301.832.mp3"],["坐吧","zuò ba","どうぞ座って","assets/audio/course-lessons/g4-l37-v1-301.832.mp3"],["从教室","cóng jiào shì","教室から","assets/audio/course-lessons/g4-l37-v2-301.832.mp3"],["走出去了","zǒu chū qù le","歩いて出ていった","assets/audio/course-lessons/g4-l37-v3-301.832.mp3"]],[["看得见","kàn de jiàn","見える","assets/audio/course-lessons/g4-l38-word-301.832.mp3"],["黑板","hēi bǎn","黒板","assets/audio/course-lessons/g4-l38-v1-301.832.mp3"],["后面的同学","hòu miàn de tóng xué","後ろの生徒","assets/audio/course-lessons/g4-l38-v2-301.832.mp3"],["看不见","kàn bu jiàn","見えない","assets/audio/course-lessons/g4-l38-v3-301.832.mp3"]],[["高","gāo","高い","assets/audio/course-lessons/g4-l39-word-301.832.mp3"],["哥哥","gē ge","兄","assets/audio/course-lessons/g4-l39-v1-301.832.mp3"],["比我高","bǐ wǒ gāo","私より背が高い","assets/audio/course-lessons/g4-l39-v2-301.832.mp3"],["这座楼","zhè zuò lóu","この建物","assets/audio/course-lessons/g4-l39-v3-301.832.mp3"]],[["一样","yí yàng","同じ","assets/audio/course-lessons/g4-l40-word-301.832.mp3"],["书包","shū bāo","通学かばん","assets/audio/course-lessons/g4-l40-v1-301.832.mp3"],["一样大","yí yàng dà","同じ大きさ","assets/audio/course-lessons/g4-l40-v2-301.832.mp3"],["一样贵","yí yàng guì","同じ値段","assets/audio/course-lessons/g4-l40-v3-301.832.mp3"]],[["越来越","yuè lái yuè","ますます","assets/audio/course-lessons/g4-l41-word-301.833.mp3"],["天气","tiān qì","天気","assets/audio/course-lessons/g4-l41-v1-301.833.mp3"],["越来越冷了","yuè lái yuè lěng le","ますます寒くなった","assets/audio/course-lessons/g4-l41-v2-301.833.mp3"],["越来越好了","yuè lái yuè hǎo le","ますます上手になった","assets/audio/course-lessons/g4-l41-v3-301.833.mp3"]],[["整理","zhěng lǐ","片付ける","assets/audio/course-lessons/g4-l42-word-301.833.mp3"],["桌子","zhuō zi","机","assets/audio/course-lessons/g4-l42-v1-301.833.mp3"],["整理干净","zhěng lǐ gān jìng","きれいに片付ける","assets/audio/course-lessons/g4-l42-v2-301.833.mp3"],["书架上","shū jià shàng","本棚に","assets/audio/course-lessons/g4-l42-v3-301.833.mp3"]],[["拿走","ná zǒu","持っていく","assets/audio/course-lessons/g4-l43-word-301.833.mp3"],["我的伞","wǒ de sǎn","私の傘","assets/audio/course-lessons/g4-l43-v1-301.833.mp3"],["被别人","bèi bié rén","他の人に","assets/audio/course-lessons/g4-l43-v2-301.833.mp3"],["打破了","dǎ pò le","割った","assets/audio/course-lessons/g4-l43-v3-301.833.mp3"]],[["让","ràng","～させる、～するよう言う","assets/audio/course-lessons/g4-l44-word-301.833.mp3"],["读课文","dú kè wén","本文を読む","assets/audio/course-lessons/g4-l44-v1-301.833.mp3"],["让我","ràng wǒ","私に～させる","assets/audio/course-lessons/g4-l44-v2-301.833.mp3"],["买牛奶","mǎi niú nǎi","牛乳を買う","assets/audio/course-lessons/g4-l44-v3-301.833.mp3"]],[["所以","suǒ yǐ","だから","assets/audio/course-lessons/g4-l45-word-301.834.mp3"],["因为下雨","yīn wèi xià yǔ","雨が降ったので","assets/audio/course-lessons/g4-l45-v1-301.834.mp3"],["太累","tài lèi","疲れすぎている","assets/audio/course-lessons/g4-l45-v2-301.834.mp3"],["早睡了","zǎo shuì le","早く寝た","assets/audio/course-lessons/g4-l45-v3-301.834.mp3"]],[["虽然","suī rán","～だけれど","assets/audio/course-lessons/g4-l46-word-301.834.mp3"],["很忙","hěn máng","とても忙しい","assets/audio/course-lessons/g4-l46-v1-301.834.mp3"],["每天学习","měi tiān xué xí","毎日勉強する","assets/audio/course-lessons/g4-l46-v2-301.834.mp3"],["出门了","chū mén le","出かけた","assets/audio/course-lessons/g4-l46-v3-301.834.mp3"]],[["只要","zhǐ yào","～さえすれば","assets/audio/course-lessons/g4-l47-word-301.834.mp3"],["有时间","yǒu shí jiān","時間がある","assets/audio/course-lessons/g4-l47-v1-301.834.mp3"],["明天下雨","míng tiān xià yǔ","明日雨になる","assets/audio/course-lessons/g4-l47-v2-301.834.mp3"],["就不去了","jiù bú qù le","それなら行かない","assets/audio/course-lessons/g4-l47-v3-301.834.mp3"]],[["一边","yì biān","～しながら","assets/audio/course-lessons/g4-l48-word-301.834.mp3"],["听音乐","tīng yīn yuè","音楽を聞く","assets/audio/course-lessons/g4-l48-v1-301.834.mp3"],["做饭","zuò fàn","料理する","assets/audio/course-lessons/g4-l48-v2-301.834.mp3"],["打电话","dǎ diàn huà","電話する","assets/audio/course-lessons/g4-l48-v3-301.834.mp3"]]];
const META=[
 ['block','教室のことばブロック','漢字を組み合わせて、ことばの列を完成させよう。','class.webp'],
 ['sound','声のレール','聞こえたことばの線路へ、小音の列車を進めよう。','photo-student-301.764.webp'],
 ['hand','お仕事カード便','依頼に合う中国語のカードを届けよう。','work-dawn-301.798.webp'],
 ['logic','ことばの記憶パズル','意味を手がかりに、ことばのピースを整理しよう。'],
 ['merge','通学ことば合成ラボ','二つのピースを合わせ、ことばを作ろう。'],
 ['block','台所ことばブロック','こま切れの漢字を並べ、ことばの列を消そう。'],
 ['sound','ことばの音レース','音を聞いて、正しいレーンへ進もう。'],
 ['hand','約束カード工房','手札を使って、ことばのメモを仕上げよう。'],
 ['merge','旅のことば合成ラボ','経験・地名を表すことばを組み合わせよう。'],
 ['logic','宿題のことばロック','意味に合うことばで、ロックを一つずつ開けよう。'],
 ['sound','声のスイムレース','聞こえた中国語のレーンを選んで進もう。'],
 ['block','録音ことばブロック','漢字のピースで、録音にまつわることばを完成。'],
 ['memory','靴屋の神経衰弱','中国語と意味をめくって、四つのペアを見つけよう。'],
 ['sound','値札の声レール','六十と二十を耳で区別して、正しいレールへ。'],
 ['hand','コーディネートことば便','似たことばから、依頼にぴったりのカードを届けよう。'],
 ['logic','お茶屋のことばロック','注文の意味に合う鍵を選ぼう。'],
 ['path','鍵のことば迷路','ことばの扉を開いて、小音を出口まで案内しよう。'],
 ['memory','散歩のことばペア','ことばと意味のペアをすべて見つけよう。'],
 ['sound','声の乗り換えレール','中国語の音を聞き分けてゴールへ。'],
 ['block','旅支度ことばブロック','ことばのかけらをつないで、出発のメモを完成。'],
 ['merge','元気ことば合成ラボ','似たことばのピースを合成して覚えよう。'],
 ['path','ことばの扉チャレンジ','能力や体調の意味を考え、扉を開こう。'],
 ['memory','図書室のことばペア','貸す・返すことばのペアを探そう。'],
 ['hand','週末のことばカード便','予定を決めることばを正しく届けよう。']
,
 ['connect','朝ご飯ことばリンク','同じ意味を線でつなぎ、ことばを消していこう。'],
 ['sound','空港のことばレール','聞こえた中国語を選んで、音の線路へ。'],
 ['memory','カフェのことばペア','注文に使うことばと意味のペアを探そう。'],
 ['logic','予定のことばロック','都合や日時のことばでロックを開こう。'],
 ['hand','お仕事ことばカード便','完成・仕事・宿題のカードを依頼へ届けよう。'],
 ['path','部屋のことばの扉','部屋にある物と状態の意味を考えて扉を開こう。'],
 ['block','味見ことばブロック','経験を表す漢字のかけらをつなげよう。'],
 ['sound','列車の声レール','到着・下車に関することばを聞き分けよう。'],
 ['connect','人物ことばリンク','人物を説明する中国語と意味を線でつなごう。'],
 ['memory','教室ことばの神経衰弱','授業の動作と意味をめくってそろえよう。'],
 ['hand','音声ことばカード便','話し方と聞こえ方のことばを区別して届けよう。'],
 ['merge','図書室のことば合成','理解した結果を表すことばを組み合わせよう。'],
 ['path','教室のことばの扉','方向の意味が合う扉を開こう。'],
 ['sound','黒板の声レール','見える・見えないのことばを聞き分けよう。'],
 ['memory','くらべることばペア','高さを比べる語と意味のペアを探そう。'],
 ['merge','おそろいことば合成','同じ大きさ・同じ値段を表すことばを作ろう。'],
 ['block','冬のことばブロック','変化を表すことばを漢字のかけらでつなごう。'],
 ['hand','片付けのことばカード便','片付けの依頼に合うカードを届けよう。'],
 ['connect','できごとリンクパズル','起きたできごとのことばと意味をつなごう。'],
 ['path','おつかいことばの扉','お願いを表す中国語の扉を開こう。'],
 ['sound','理由のことばレール','原因と結果のことばを聞き分けよう。'],
 ['memory','ことばの一日ペア','生活の行動や譲歩を表すことばのペアをそろえよう。'],
 ['merge','約束のことば合成','条件と予定のことばを組み合わせよう。'],
 ['logic','ふたつの動作ことばロック','同時に行う動作の意味でロックを開こう。']

];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ruby=(z,p)=>'<span class="wg-zh" lang="zh-Hans" data-g4-native-pinyin>'+ (window.KP_GRADE4_PINYIN?.rubyHTML(z,p)||esc(z))+'</span>';
const phraseGroups={'什么时候':['什么','时候'],'公共汽车':['公共','汽车'],'我的钥匙':['我的','钥匙'],'一把钥匙':['一把','钥匙'],'骑自行车':['骑','自行车'],'买了一瓶水':['买了','一瓶水'],'上车以前':['上车','以前'],'打了电话':['打了','电话'],'这种菜':['这种','菜'],'没尝过':['没','尝过'],'越来越':['越','来','越'],'越来越冷了':['越来越','冷了'],'越来越好了':['越来越','好了'],'一本词典':['一本','词典'],'明天下雨':['明天','下雨'],'方不方便':['方不','方便'],'明天上午':['明天','上午'],'放着一本书':['放着','一本书'],'准备下车吧':['准备','下车吧'],'快要到了':['快要','到了'],'年轻的老师':['年轻的','老师'],'穿蓝衣服':['穿','蓝衣服'],'听老师讲课':['听','老师','讲课'],'说得很清楚':['说得','很清楚'],'不太清楚':['不太','清楚'],'听得不太清楚':['听得','不太','清楚'],'这篇文章':['这篇','文章'],'走出去了':['走出去','了'],'后面的同学':['后面的','同学'],'越来越冷了':['越来越','冷了'],'越来越好了':['越来越','好了'],'整理干净':['整理','干净'],'因为下雨':['因为','下雨'],'每天学习':['每天','学习'],'就不去了':['就','不去了']};
const zh=w=>{
 const parts=phraseGroups[w[0]],syllables=w[1].split(/\s+/);
 if(!parts||syllables.length!==[...w[0]].length)return ruby(w[0],w[1]);
 let offset=0;return '<span class="wg-phrase">'+parts.map(z=>{let n=[...z].length,p=syllables.slice(offset,offset+n).join(' ');offset+=n;return ruby(z,p)}).join('')+'</span>';
};
const raw=z=>'<span class="wg-char" data-g4-py-muted lang="zh-Hans">'+esc(z)+'</span>';
const button=(key,body,cls='',attrs='')=>'<button type="button" data-wg="'+key+'" class="wg-btn '+cls+'" '+attrs+'>'+body+'</button>';
const pressed=v=>'aria-pressed="'+!!v+'"';
const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;};
const art=lesson=>{
 const f=META[lesson]?.[3]||window.KP_G4_DAILY_ART?.[window.KP_G4_NEXT_LESSONS?.[lesson]?.hero]?.file||window.KP_G4_STUDY_STORIES?.[lesson]?.frames?.[0]?.file;
 return f?'./games/exam-support/grade4-first/'+f:'';
};
function entry(lesson){
 if(!META[lesson])return '';
 const [mode,title,desc]=META[lesson],img=art(lesson);
 return '<section id="g4-word-game-entry" class="g4-card wg-entry">'+(img?'<img src="'+esc(img)+'" alt="" width="100" height="100">':'')+'<div><small>ことばゲーム</small><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><a class="wg-entry-link" href="?lesson='+lesson+'&amp;part=words-game">遊ぶ　›</a></div></section>';
}
const blockParts={'买了一瓶水':['买了','一瓶','水'],'上车以前':['上车','以前'],'打了电话':['打了','电话'],'这种菜':['这种','菜'],'没尝过':['没','尝过'],'越来越':['越','来','越'],'越来越冷了':['越来越','冷了'],'越来越好了':['越来越','好了']};
const chunks=(z)=>blockParts[z]||[...z];
const mergeRecipes={
 4:[[['经','常'],0],[['走','路'],1],[['学','校'],2],[['下','雨'],3],[['时','候'],4],[['公共','汽车'],6],[['坐','公共汽车'],5]],
 8:[[['去','过'],0],[['北','京'],1],[['没','去过'],2],[['但','是'],3],[['上','海'],4]],
 20:[[['舒','服'],0],[['有','点儿'],1],[['不','舒服'],2],[['早','点儿'],3]],
 35:[[['听','懂了'],0],[['这篇','文章'],1],[['故','事'],2],[['没','看懂'],3]],
 39:[[['一','样'],0],[['书','包'],1],[['一样','大'],2],[['一样','贵'],3]],
 46:[[['只','要'],0],[['有','时间'],1],[['明天','下雨'],2],[['就','不去了'],3]]
};
function mount(root,lesson){
 if(!root||!META[lesson])return;
 const [mode,title,desc]=META[lesson],words=WORDS[lesson],size=words.length;
 let s, audio, audioSerial=0, timer=null, drag=null;
 root.classList.add('wg','wg-'+mode);root.dataset.wgLesson=lesson+1;
 function soundStop(){audioSerial++;if(audio){audio.onended=null;audio.onpause=null;audio.pause();audio=null;}root.querySelectorAll('.wg-speaking').forEach(x=>x.classList.remove('wg-speaking'));}
 function sound(i){
   if(!words[i])return;
   soundStop();const seq=audioSerial;const a=new Audio('./'+words[i][3]);audio=a;
   a.playbackRate=s.slow?.83:1;
   const highlight=()=>root.querySelectorAll('[data-wg-spoken="'+i+'"]').forEach(x=>x.classList.add('wg-speaking'));
   const clear=()=>{if(seq===audioSerial){root.querySelectorAll('.wg-speaking').forEach(x=>x.classList.remove('wg-speaking'));audio=null;}};
   a.onplaying=()=>{if(seq===audioSerial)highlight()};a.onended=clear;a.onpause=clear;
   const error=()=>{if(seq===audioSerial){clear();const n=root.querySelector('.wg-audio-status');if(n)n.textContent='音声を再生できません。もう一度お試しください。';}};
   a.onerror=error;try{window.KP_AUDIO_SESSION?.preparePlayback?.();a.play()?.catch(error)}catch(_){error()}
 }
 function stopTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
 function reset(){
   stopTimer();soundStop();s={done:false,stage:0,selected:null,filled:{},cleared:new Set(),solved:new Set(),mistakes:0,note:'',last:null,slow:false,heard:false,showing:false,attempt:0};
   const order=shuffle(words.map((_,i)=>i));
   s.order=order;s.deck=shuffle(order);s.rounds=[];
   if(mode==='block'){
     // Keep short rows; all pieces same geometry, so no shape-based answer shortcut.
     if(size===5){s.rounds=[order.slice(0,2),order.slice(2)];}else if(size===4){s.rounds=[order.slice(0,2),order.slice(2)];}else for(let i=0;i<size;i+=3)s.rounds.push(order.slice(i,i+3));
     buildBoard();
   }else if(mode==='sound')buildLanes();
   else if(mode==='logic'){s.slots=shuffle(order);s.deck=shuffle(order);}
   else if(mode==='hand'){s.requests=order;s.hand=shuffle([...order.slice(0,2),...shuffle(order.slice(2)).slice(0,Math.min(2,size-2))]);s.rest=order.filter(i=>!s.hand.includes(i));}
   else if(mode==='merge'){s.recipes=shuffle(mergeRecipes[lesson]);buildMerge();}
   else if(mode==='memory'){s.memory=shuffle(order.flatMap(i=>[{id:'c'+i,i,kind:'zh'},{id:'j'+i,i,kind:'ja'}]));s.open=[];s.matched=new Set();s.waiting=false;}
   else if(mode==='path'){s.pos=4;s.gates=Object.fromEntries([0,2,6,8].map((k,i)=>[k,order[i]]));s.opened=new Set();s.goal=shuffle(order);s.last=null;}
   else if(mode==='connect'){s.connectRemoved=new Set();s.connectSelected=null;s.connectTrail=null;s.connectBoard=makeConnect();}
   render();
 }
 function buildBoard(){
   s.filled={};s.cleared=new Set();s.selected=null;
   s.pieces=shuffle(s.rounds[s.stage].flatMap(i=>chunks(words[i][0]).map((z,j)=>({id:i+'-'+j,z,owner:i}))));
 }
 function buildLanes(){
   const i=s.order[s.stage];s.lanes=shuffle([i,...shuffle(s.order.filter(x=>x!==i)).slice(0,Math.min(2,size-1))]);s.heard=false;s.showing=false;s.last=null;
 }
 function buildMerge(){
   s.selected=null;s.merge=[];s.showing=false;s.last=null;
   const [parts,i]=s.recipes[s.stage];
   const other=s.recipes.flatMap(([p,j])=>j!==i?p:[]).filter(z=>!parts.includes(z));
   s.mergePool=shuffle([...parts.map((z,j)=>({id:'t'+j,z})),...shuffle([...new Set(other)]).slice(0,4).map((z,j)=>({id:'d'+j,z}))]);
 }
 function done(){s.done=true;s.note='';s.selected=null;s.showing=false;render();}
 const replay=i=>button('replay-'+i,'▶','wg-audio','aria-label="'+esc(words[i][0])+'を聞く"');
 const solvedWord=i=>'<span class="wg-complete-word" data-wg-spoken="'+i+'">'+zh(words[i])+'</span>'+replay(i);
 function block(){
   const ids=s.rounds[s.stage],all=ids.every(i=>s.cleared.has(i));
   return '<p class="wg-guide">漢字を選んで、意味に合うマスへ。ドラッグでもOK。</p><div class="wg-board">'+ids.map(i=>{
     if(s.cleared.has(i))return '<div class="wg-row wg-cleared"><strong>'+esc(words[i][2])+'</strong><div class="wg-cleared-inner">'+solvedWord(i)+'<b aria-hidden="true">✓</b></div></div>';
     const slots=chunks(words[i][0]).map((_,j)=>{const key=i+'-'+j,p=s.pieces.find(v=>v.id===s.filled[key]);return button('cell-'+key,p?raw(p.z):'<span class="wg-empty">＋</span>','wg-cell '+(p?'wg-filled':''),'data-wg-cell="'+key+'" aria-label="'+(j+1)+'番目のマス"');});
     return '<div class="wg-row '+(chunks(words[i][0]).some(z=>z.length>1)?'wg-wide-row':'')+'"><strong>'+esc(words[i][2])+'</strong><div class="wg-cells" style="--n:'+slots.length+'">'+slots.join('')+'</div></div>';
   }).join('')+'</div><div class="wg-tray-label">漢字ピース <small>'+ (all?'完成！':'選んで置く')+'</small></div><div class="wg-pieces">'+s.pieces.map(p=>{
     const used=Object.values(s.filled).includes(p.id);return button('piece-'+p.id,raw(p.z),'wg-piece', 'data-wg-piece="'+p.id+'" '+pressed(s.selected===p.id)+(used?' disabled':''));
   }).join('')+'</div>'+(all?button('advance',s.stage===s.rounds.length-1?'結果を見る':'次のステージへ','wg-primary'):button('clear','このステージをやり直す','wg-quiet'));
 }
 function lane(){
   const i=s.order[s.stage],correct=s.showing;
   return '<div class="wg-listening"><div class="wg-guide">音を聞いて、合うことばのレーンをタップ。</div><div class="wg-listen-actions">'+button('hear','▶ 音を聞く','wg-primary')+button('slow','ゆっくり','wg-quiet',pressed(s.slow))+'</div></div>'+
   '<div class="wg-lanes">'+s.lanes.map((x,j)=>'<div class="wg-lane '+(correct&&x===i?'wg-winning':'')+'"><div class="wg-track"><span class="wg-racer" aria-hidden="true">'+(lesson===10?'🏊':lesson===1||lesson===18?'🚃':lesson===13?'🛒':'🐼')+'</span><i></i><span aria-hidden="true">⚑</span></div>'+button('lane-'+x,'<span data-wg-spoken="'+x+'">'+zh(words[x])+'</span>','wg-lane-label',(!s.heard||correct?'disabled ':'')+' aria-label="'+esc(words[x][0])+'"')+'</div>').join('')+'</div>'+
   (correct?'<div class="wg-reveal">'+solvedWord(i)+'<span>'+esc(words[i][2])+'</span></div>'+button('advance',s.stage===size-1?'結果を見る':'次の音へ','wg-primary'):'<div class="wg-sound-hint">'+(s.heard?'聞こえたレーンを選ぼう。':'まず「音を聞く」を押そう。')+'</div>');
 }
 function hand(){
   const pending=s.requests.filter(i=>!s.solved.has(i)), board=pending.slice(0,2);
   return '<p class="wg-guide">依頼を一つ選んで、手札から合う中国語のカードを届けよう。</p><div class="wg-requests">'+board.map(i=>button('request-'+i,'<small>依頼</small><b>'+esc(words[i][2])+'</b><span>'+ (s.selected===i?'カードを選ぶ':'タップして選ぶ')+'</span>','wg-request',pressed(s.selected===i))).join('')+'</div><div class="wg-tray-label">手札 <small>'+s.hand.length+'枚</small></div><div class="wg-hand-tray">'+s.hand.map(i=>button('hand-'+i,zh(words[i]),'wg-card','aria-label="'+esc(words[i][0])+'"')).join('')+'</div>'+
    (s.last!==null?'<div class="wg-reveal">'+solvedWord(s.last)+'<span>'+esc(words[s.last][2])+'　✓ 届けた</span></div>':'')+
    '<div class="wg-stamps" aria-label="届けたカード">'+Array.from({length:size},(_,j)=>'<i class="'+(j<s.solved.size?'collected':'')+'">'+(j<s.solved.size?'✓':'·')+'</i>').join('')+'</div>'+
    (s.solved.size===size?button('finish','結果を見る','wg-primary'):'');
 }
 function logic(){
   const all=s.solved.size===size;
   return '<p class="wg-guide">ことばのピースを選び、意味が合う場所へ。すべてのロックを開けよう。</p><div class="wg-logic-board">'+s.slots.map(i=>{
   const solved=s.solved.has(i);
   return solved?'<div class="wg-lock wg-unlocked"><b>✦ '+esc(words[i][2])+'</b><div class="wg-lock-word">'+solvedWord(i)+'</div></div>':button('lock-'+i,'<span class="wg-lock-icon" aria-hidden="true">🔒</span><b>'+esc(words[i][2])+'</b><small>＋</small>','wg-lock wg-lock-slot','aria-label="'+esc(words[i][2])+'のマス"');
   }).join('')+'</div><div class="wg-tray-label">ことばピース <small>残り '+(size-s.solved.size)+'</small></div><div class="wg-logic-tray">'+s.deck.map(i=>button('logic-'+i,zh(words[i]),'wg-card',pressed(s.selected===i)+(s.solved.has(i)?' disabled':''))).join('')+'</div>'+(all?button('finish','結果を見る','wg-primary'):'');
 }
 function merge(){
   const [parts,i]=s.recipes[s.stage];
   const target=lesson===4&&i===5?'バスに乗る':words[i][2];
   return '<p class="wg-guide">意味に合う二つのピースを合成しよう。順番も大切！</p><div class="wg-merge-machine"><span class="wg-target">'+esc(target)+'</span><div class="wg-merge-slots">'+[0,1].map(j=>{let p=s.mergePool.find(v=>v.id===s.merge[j]);return button('remove-'+j,p?raw(p.z):'＋','wg-merge-slot',s.showing?'disabled':'aria-label="'+(j+1)+'番目のピースを外す"')}).join('<span>＋</span>')+'</div><div class="wg-merge-glow '+(s.showing?'wg-merged':'')+'">'+(s.showing?(lesson===4&&i===5?ruby('坐公共汽车','zuò gōng gòng qì chē'):zh(words[i])):'<span>合成すると…</span>')+'</div></div>'+
   '<div class="wg-pieces wg-merge-pieces">'+s.mergePool.map(p=>button('merge-'+p.id,raw(p.z),'wg-piece',(s.merge.includes(p.id)||s.showing?'disabled ':'')+pressed(s.merge.includes(p.id)))).join('')+'</div>'+
   (s.showing?'<div class="wg-reveal">'+solvedWord(i)+(lesson===4&&i===5?replay(6):'')+'<span>'+esc(target)+'</span></div>'+button('advance',s.stage===s.recipes.length-1?'結果を見る':'次の合成へ','wg-primary'):'');
 }
 function linkPath(board,removed,from,to){
   const start=[Math.floor(from/2),from%2],end=[Math.floor(to/2),to%2],dirs=[[0,1],[1,0],[0,-1],[-1,0]];
   const open=(y,x)=>y<0||y>3||x<0||x>1||(y===end[0]&&x===end[1])||removed.has(y*2+x);
   const queue=[{y:start[0],x:start[1],d:-1,turns:0,path:[start]}],seen=new Map();
   while(queue.length){const a=queue.shift();if(a.y===end[0]&&a.x===end[1])return a.path;
     dirs.forEach(([dy,dx],d)=>{const y=a.y+dy,x=a.x+dx,t=a.turns+(a.d>=0&&a.d!==d?1:0);if(y< -1||y>4||x< -1||x>2||t>2||!open(y,x))return;
       const key=y+':'+x+':'+d;if((seen.get(key)??99)<=t)return;seen.set(key,t);queue.push({y,x,d,turns:t,path:[...a.path,[y,x]]});});
   }return null;
 }
 function makeConnect(){
   const cards=words.flatMap((_,i)=>[{i,kind:'zh'},{i,kind:'ja'}]);
   for(let attempt=0;attempt<100;attempt++){
     const board=shuffle(cards),removed=new Set();
     while(removed.size<board.length){let found=false;
       for(let i=0;i<size;i++){const a=board.findIndex(c=>c.i===i&&c.kind==='zh'),b=board.findIndex(c=>c.i===i&&c.kind==='ja');if(removed.has(a))continue;
         if(linkPath(board,removed,a,b)){removed.add(a);removed.add(b);found=true;break;}}
       if(!found)break;
     }if(removed.size===board.length)return board;
   }
   return cards;
 }
 function connect(){
   return '<p class="wg-guide">中国語と意味のペアをタップ。線は空いた道を通り、２回まで曲がれます。</p><div class="wg-connect-board">'+s.connectBoard.map((c,j)=>{
     const cleared=s.connectRemoved.has(j);
     return button('connect-'+j,cleared?'<span aria-hidden="true">✧</span>':c.kind==='zh'?zh(words[c.i]):'<span>'+esc(words[c.i][2])+'</span>','wg-connect-card '+(cleared?'wg-connect-cleared':c.kind==='zh'?'wg-connect-zh':'wg-connect-ja'),pressed(s.connectSelected===j)+(cleared?' disabled':'')+' data-connect-cell="'+j+'" aria-label="'+esc(c.kind==='zh'?words[c.i][0]:words[c.i][2])+'"');
   }).join('')+'</div>'+(s.last!==null?'<div class="wg-reveal">'+solvedWord(s.last)+'<span>'+esc(words[s.last][2])+'</span></div>':'')+(s.solved.size===size?button('finish','結果を見る','wg-primary'):'');
 }
 function drawLink(path){
   const board=root.querySelector('.wg-connect-board');if(!board||!path)return;
   const rect=board.getBoundingClientRect(),cells=[...board.querySelectorAll('[data-connect-cell]')].map(c=>c.getBoundingClientRect());
   const xs=[cells[0].left+cells[0].width/2-rect.left,cells[1].left+cells[1].width/2-rect.left],ys=[0,2,4,6].map(j=>cells[j].top+cells[j].height/2-rect.top);
   const pt=path.map(([y,x])=>[(x<0?4:x>1?rect.width-4:xs[x]),(y<0?4:y>3?rect.height-4:ys[y])].join(',')).join(' ');
   const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);el.classList.add('wg-connect-line');el.setAttribute('aria-hidden','true');const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');line.setAttribute('points',pt);el.append(line);board.append(el);setTimeout(()=>el.remove(),750);
 }
 function memory(){
   return '<p class="wg-guide">２枚めくって、中国語と意味のペアを見つけよう。</p><div class="wg-memory-board">'+s.memory.map(card=>{
     const matched=s.matched.has(card.id),open=matched||s.open.includes(card.id);
     return button('mem-'+card.id,open?(card.kind==='zh'?'<span data-wg-spoken="'+card.i+'">'+zh(words[card.i])+'</span>':'<span>'+esc(words[card.i][2])+'</span>'):'<span class="wg-cardback" aria-hidden="true">✦</span>','wg-memory-card '+(matched?'wg-memory-matched':open?'wg-memory-open':'wg-memory-closed'),(matched||s.waiting?'disabled ':'')+'aria-label="'+(open?esc(words[card.i][card.kind==='zh'?0:2]):'カードをめくる')+'"');
   }).join('')+'</div><div class="wg-stamps" aria-label="そろったペア">'+Array.from({length:size},(_,j)=>'<i class="'+(j<s.solved.size?'collected':'')+'">'+(j<s.solved.size?'✓':'·')+'</i>').join('')+'</div>'+
   (s.last!==null?'<div class="wg-reveal">'+solvedWord(s.last)+'<span>'+esc(words[s.last][2])+'</span></div>':'')+(s.solved.size===size?button('finish','結果を見る','wg-primary'):'');
 }
 const pathWord=w=>{const split={'我的钥匙':[['我的','wǒ de'],['钥匙','yào shi']],'一把钥匙':[['一把','yì bǎ'],['钥匙','yào shi']],'骑自行车':[['骑','qí'],['自行车','zì xíng chē']]}[w[0]];return split?'<span class="wg-path-term">'+split.map(([z,p])=>ruby(z,p)).join('')+'</span>':zh(w);};
 const adjacent=(a,b)=>Math.abs(Math.floor(a/3)-Math.floor(b/3))+Math.abs(a%3-b%3)===1;
 function path(){
   const i=s.goal.find(i=>!s.solved.has(i)),finished=i===undefined;
   return '<p class="wg-guide">小音の隣のマスを押して移動。意味が合う中国語の扉を開けよう。</p>'+
   '<div class="wg-path-clue"><small>次の扉</small><b>'+ (finished?'全部開いた！':esc(words[i][2]))+'</b></div><div class="wg-path-board">'+Array.from({length:9},(_,j)=>{
     const g=s.gates[j],isGate=g!==undefined,opened=s.opened.has(j),near=adjacent(s.pos,j),here=s.pos===j;
     const arrow=j===s.pos-3?'↑':j===s.pos+3?'↓':j===s.pos-1?'←':'→';
     const content=(here?'<span class="wg-path-panda">🐼</span>':isGate?'<span class="wg-door-icon" aria-hidden="true">'+(opened?'✦':'🚪')+'</span>':'<span class="wg-path-step" aria-hidden="true">'+(near?arrow:'·')+'</span>')+(isGate?'<span data-wg-spoken="'+g+'">'+pathWord(words[g])+'</span>':'');
     return button('step-'+j,content,'wg-path-cell '+(here?'wg-path-here ':near?'wg-path-near ':'')+(isGate?'wg-path-door ':'')+(opened?'wg-path-open':''),(!near||finished?'disabled ':'')+'aria-label="'+(isGate?esc(words[g][0]):'移動マス')+'"');
   }).join('')+'</div>'+(s.last!==null?'<div class="wg-reveal">'+solvedWord(s.last)+'<span>'+esc(words[s.last][2])+'　✓ 開いた</span></div>':'')+
   (finished?button('finish','結果を見る','wg-primary'):'');
 }
 function render(){
   const progress=s.solved.size;
   const img=art(lesson);
   root.innerHTML='<div class="wg-head"><small>ことばゲーム ・ 第'+(lesson+1)+'課</small>'+button('reset','最初から','wg-quiet')+'</div>'+
   '<div class="wg-banner">'+(img?'<img src="'+esc(img)+'" alt="">':'')+'<div><h2>'+esc(title)+'</h2></div></div>'+
   '<div class="wg-progress"><span>集めたことば</span><b>'+progress+' / '+size+'</b><div class="wg-progress-track"><i style="width:'+100*progress/size+'%"></i></div></div>'+
   (s.done?'<section class="wg-result"><h3>✦ ことばコンプリート！</h3><p>'+size+'個のことばを集めました。</p><div class="wg-stars" aria-label="'+(s.mistakes===0?3:s.mistakes<=3?2:1)+'つ星">'+(s.mistakes===0?'✦ ✦ ✦':s.mistakes<=3?'✦ ✦ ☆':'✦ ☆ ☆')+'</div><div class="wg-review">'+words.map((w,i)=>'<div>'+solvedWord(i)+'<small>'+esc(w[2])+'</small></div>').join('')+'</div>'+button('reset','もう一度遊ぶ','wg-primary')+'</section>':({block, sound:lane, hand, logic, merge,memory,path,connect}[mode])())+
   '<div class="wg-note" role="status">'+esc(s.note)+'</div><div class="wg-audio-status" role="status"></div>';
 }
 function note(msg){s.note=msg;render();}
 function dropBlock(pid,key){
   const i=Number(key.split('-')[0]),p=s.pieces.find(v=>v.id===pid);
   if(!p||s.cleared.has(i)||!s.rounds[s.stage].includes(i))return;
   const old=Object.keys(s.filled).find(k=>s.filled[k]===pid);
   if(old)delete s.filled[old];
   s.filled[key]=pid;s.selected=null;s.note='';
   const letters=chunks(words[i][0]),placed=letters.map((_,j)=>s.pieces.find(p=>p.id===s.filled[i+'-'+j])?.z);
   if(placed.every(Boolean)){
     if(placed.join('')===words[i][0]){s.cleared.add(i);s.solved.add(i);s.last=i;render();sound(i);return;}
     s.note='漢字の順番を確かめよう。マスを押すとピースを戻せるよ。';s.mistakes++;
   }
   render();
 }
 function advance(){
   soundStop();s.note='';s.last=null;
   if(mode==='block'){if(s.stage===s.rounds.length-1){done();return;}s.stage++;buildBoard();}
   if(mode==='sound'){if(s.stage===size-1){done();return;}s.stage++;buildLanes();}
   if(mode==='merge'){if(s.stage===s.recipes.length-1){done();return;}s.stage++;buildMerge();}
   render();
 }
 function handle(key){
   if(key==='reset'){reset();return;}
   if(key.startsWith('replay-')){sound(Number(key.slice(7)));return;}
   if(s.done)return;
   s.note='';
   if(key==='finish'){if(s.solved.size===size)done();return;}
   if(key==='advance'){advance();return;}
   if(mode==='block'){
     if(key==='clear'){for(const k of Object.keys(s.filled))if(!s.cleared.has(Number(k.split('-')[0])))delete s.filled[k];s.selected=null;render();return;}
     if(key.startsWith('piece-')){const p=key.slice(6);s.selected=s.selected===p?null:p;render();return;}
     if(key.startsWith('cell-')){const k=key.slice(5);if(s.selected){dropBlock(s.selected,k);return;}if(s.filled[k])delete s.filled[k];render();return;}
   }
   if(mode==='sound'){
     if(key==='hear'){s.heard=true;render();sound(s.order[s.stage]);return;}
     if(key==='slow'){s.slow=!s.slow;s.heard=true;render();sound(s.order[s.stage]);return;}
     if(key.startsWith('lane-')&&s.heard&&!s.showing){
       const i=Number(key.slice(5));if(i===s.order[s.stage]){s.solved.add(i);s.showing=true;render();sound(i);}
       else{s.mistakes++;note('もう一度音を聞いてみよう。');sound(s.order[s.stage]);}return;
     }
   }
   if(mode==='hand'){
     if(key.startsWith('request-')){s.selected=Number(key.slice(8));render();return;}
     if(key.startsWith('hand-')){
       const i=Number(key.slice(5));
       if(s.selected===null){note('先に依頼を一つ選んでね。');return;}
       if(i!==s.selected){s.mistakes++;note('この依頼とは意味が違うよ。別のカードを届けよう。');sound(i);return;}
       s.solved.add(i);s.last=i;s.selected=null;s.hand=s.hand.filter(x=>x!==i);
       // Every visible request must be fulfillable from the remaining hand.
       const pending=s.requests.filter(x=>!s.solved.has(x));
       for(const j of pending.slice(0,2))if(!s.hand.includes(j)){s.hand.push(j);s.rest=s.rest.filter(x=>x!==j);}
       while(s.hand.length<Math.min(4,pending.length)&&s.rest.length)s.hand.push(s.rest.shift());
       s.hand=shuffle(s.hand);render();sound(i);return;
     }
   }
   if(mode==='logic'){
     if(key.startsWith('logic-')){const i=Number(key.slice(6));s.selected=s.selected===i?null:i;render();return;}
     if(key.startsWith('lock-')){const i=Number(key.slice(5));if(s.selected===null){note('先にことばのピースを選ぼう。');return;}
       if(s.selected!==i){s.mistakes++;note('このことばの意味を考えて、別のロックを試そう。');sound(s.selected);return;}
       s.solved.add(i);s.selected=null;render();sound(i);return;}
   }
   if(mode==='connect'&&key.startsWith('connect-')){
     const j=Number(key.slice(8)),board=s.connectBoard;
     if(s.connectRemoved.has(j))return;
     if(s.connectSelected===null||s.connectSelected===j){s.connectSelected=s.connectSelected===j?null:j;render();return;}
     const k=s.connectSelected,a=board[k],b=board[j];
     if(a.i!==b.i||a.kind===b.kind){s.mistakes++;s.connectSelected=j;note('意味が合うペアを探そう。');return;}
     const path=linkPath(board,s.connectRemoved,k,j);
     if(!path){s.connectSelected=null;note('道がふさがっているよ。別のペアを先に消そう。');return;}
     s.connectRemoved.add(k);s.connectRemoved.add(j);s.solved.add(a.i);s.last=a.i;s.connectSelected=null;render();drawLink(path);sound(a.i);return;
   }
   if(mode==='memory'&&key.startsWith('mem-')&&!s.waiting){
     const id=key.slice(4);if(s.matched.has(id)||s.open.includes(id))return;
     s.open.push(id);
     if(s.open.length===2){
       const [a,b]=s.open.map(id=>s.memory.find(c=>c.id===id));s.waiting=true;
       if(a.i===b.i&&a.kind!==b.kind){s.solved.add(a.i);s.matched.add(a.id);s.matched.add(b.id);s.last=a.i;s.open=[];s.waiting=false;render();sound(a.i);return;}
       s.mistakes++;s.note='違うペアだったね。位置を覚えよう。';render();
       timer=setTimeout(()=>{timer=null;if(!root.isConnected)return;s.open=[];s.waiting=false;s.note='';render();},950);return;
     }
     render();return;
   }
   if(mode==='path'&&key.startsWith('step-')){
     const j=Number(key.slice(5)),i=s.gates[j],goal=s.goal.find(i=>!s.solved.has(i));
     if(!adjacent(s.pos,j)||goal===undefined)return;
     if(i!==undefined&&!s.opened.has(j)){
       if(i!==goal){s.mistakes++;note('意味が違う扉だよ。別の道を探そう。');sound(i);return;}
       s.pos=j;s.opened.add(j);s.solved.add(i);s.last=i;render();sound(i);return;
     }
     s.pos=j;render();return;
   }
   if(mode==='merge'&&!s.showing){
     if(key.startsWith('remove-')){s.merge.splice(Number(key.slice(7)),1);render();return;}
     if(key.startsWith('merge-')){
       if(s.merge.length===2){note('上のピースを押して外そう。');return;}
       s.merge.push(key.slice(6));const [parts,i]=s.recipes[s.stage];
       if(s.merge.length===2){
         const z=s.merge.map(id=>s.mergePool.find(p=>p.id===id)?.z).join('');
         if(z===parts.join('')){s.showing=true;s.solved.add(i);render();sound(i);return;}
         s.mistakes++;s.note='組み合わせを考えよう。上のピースをタップして外せるよ。';
       }
       render();return;
     }
   }
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-wg]');if(!b||b.disabled)return;if(root.dataset.dragClick==='1'){delete root.dataset.dragClick;return;}handle(b.dataset.wg);});
 // Single-tile adaptation of the approved tolerant block controller: a release near a cell snaps,
 // pointer cancellation never changes the board; tap also works with a keyboard or screen reader.
 root.addEventListener('pointerdown',e=>{
   if(mode!=='block'||e.button!==0||!e.isPrimary)return;
   const b=e.target.closest('[data-wg-piece]:not(:disabled)');if(!b)return;
   drag={id:e.pointerId,pid:b.dataset.wgPiece,b,x:e.clientX,y:e.clientY,moving:false};b.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
   if(!drag.moving){drag.moving=true;drag.clone=drag.b.cloneNode(true);drag.clone.removeAttribute('data-wg');drag.clone.classList.add('wg-drag');drag.clone.setAttribute('aria-hidden','true');document.body.append(drag.clone);}
   drag.clone.style.transform='translate3d('+(e.clientX-28)+'px,'+(e.clientY-28)+'px,0)';
 });
 function finishDrag(e,cancel=false){
   if(!drag||drag.id!==e.pointerId)return;
   const d=drag;drag=null;d.clone?.remove();
   if(!d.moving||cancel)return;
   const cells=[...root.querySelectorAll('[data-wg-cell]')].map(b=>{const r=b.getBoundingClientRect();return {b,d:Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom))}}).sort((a,b)=>a.d-b.d);
   root.dataset.dragClick='1';setTimeout(()=>delete root.dataset.dragClick,250);
   if(cells[0]?.d<=15)dropBlock(d.pid,cells[0].b.dataset.wgCell);
 }
 root.addEventListener('pointerup',e=>finishDrag(e));root.addEventListener('pointercancel',e=>finishDrag(e,true));
 window.addEventListener('pagehide',()=>{soundStop();stopTimer();drag?.clone?.remove();},{once:true});
 reset();
 // Ensure both active requests always exist in the initial hand.
}
window.KP_G4_WORD_GAMES=Object.freeze({entry,mount,has:i=>!!META[i],vocab:WORDS});
})();
