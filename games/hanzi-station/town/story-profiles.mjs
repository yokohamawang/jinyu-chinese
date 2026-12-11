/* Core lesson scenes only. The pictures appear after the answer; review and free play keep their own UI. */
const phrase=(text,py,audio)=>({text,py,audio});
const thanks=phrase('谢谢你','xièxie nǐ','sentences-zh/xiexieni.mp3');
const hello=phrase('你好','nǐ hǎo','sentences-zh/nihao.mp3');
const welcome=phrase('欢迎客人','huānyíng kèrén','sentences-zh/huanyingkeren.mp3');
const youreWelcome=phrase('不客气','bú kèqi','sentences-zh/bukeqi.mp3');
const apology=phrase('对不起','duìbuqǐ','bridge-zh/duibuqi.mp3');
const tomorrow=phrase('明天再见','míngtiān zàijiàn','bridge-zh/mingtian-zaijian.mp3');
const wake=phrase('我七点起床','wǒ qī diǎn qǐchuáng','bridge-zh/wo-qidian-qichuang.mp3');
export const frames={
 arrival:['first-story/arrival','校門で小音と友だちが出会います。'],
 greeting:['first-story/greeting','二人が手を振ってあいさつします。'],
 thanks:['first-story/thanks','ノートを受け取った小音がお礼を言います。'],
 reception:['core-story/reception','案内所で小音と友だちが向かい合っています。'],
 guest:['core-story/guest','小音が入口を示してお客さんを迎えます。'],
 welcomeReply:['core-story/welcome-reply','お礼を言われた小音が、笑顔で返事をします。'],
 sunny:['core-story/sunny','二人が日差しの明るい校庭で空を見上げます。'],
 hall:['core-story/hall','小音と友だちが学校の廊下にいます。'],
 apology:['core-story/apology','ぶつかった小音が、落とした本のそばで頭を下げて謝ります。'],
 repeat:['core-story/repeat','小音が耳に手を添え、友だちにもう一度言ってもらいます。'],
 agree:['core-story/agree','友だちの説明を聞いた小音がうなずきます。'],
 bridge:['core-story/bridge','夕暮れの橋で二人が向かい合っています。'],
 farewell:['core-story/farewell','二人が手を振り、また会う約束をします。'],
 wake:['core-story/wake','朝、ベッドの上で小音が起き上がって伸びをします。'],
 miss:['core-story/miss','小音が友だちの写真を手に取り、また会いたいと思います。']
};
const secondHome=['小音の一日 · 案内所で','お客さんを迎えよう。','案内所でお客さんに声をかけ、お礼に返事をしてみよう。','案内所でことばを使えた！','「客人」と「不客气」を、お客さんを迎える場面で練習しました。'];
const thirdHome=['小音の一日 · 学校で','友だちにひとこと。','学校でのやりとりを聞いて、ぴったりの漢字を選ぼう。','友だちに気持ちを伝えられた！','「对不起」と「再见」を、友だちとの会話で練習しました。'];
const fourthHome=['小音の一日 · 帰り道で','また明日、会おう。','友だちと別れるときや、次に会う約束で使うことばを聞こう。','また会う約束ができた！','「再见」の「见」は「見」の簡体字。会う約束で使ってみましょう。'];
export const profiles={
 '01':{intro:'arrival',home:['小音の一日 · 校門で','友だちに会ったよ。','音を聞いて漢字を選ぼう。小音と一緒にあいさつしたり、お礼を言ったりしよう。','あいさつとお礼ができた！','「你好」と「谢谢」を、友だちに会ったときのことばとして使えたね。'],cue:{ni:['greeting',hello],hao:['greeting',hello],xie:['thanks',thanks]},context:{ni:['greeting','greeting'],hao:['greeting','greeting'],xie:['thanks','thanks']}},
 '02':{intro:'reception',home:secondHome,cue:{bu:['welcomeReply',youreWelcome],ke:['guest',welcome],qi:['welcomeReply',youreWelcome]},context:{bu:['welcomeReply','welcomeReply'],ke:['guest','guest'],qi:['welcomeReply','sunny']}},
 '03':{intro:'hall',home:thirdHome,cue:{dui:['apology',apology],qi3:['apology',apology],zai:['farewell',tomorrow]},context:{dui:['apology','agree'],qi3:['apology','wake'],zai:['farewell','repeat']}},
 '04':{intro:'bridge',home:fourthHome,cue:{qi3:['wake',wake],zai:['farewell',tomorrow],jian:['farewell',tomorrow]},context:{qi3:['wake','wake'],zai:['farewell','repeat'],jian:['farewell','miss']}}
};
