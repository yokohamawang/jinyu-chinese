/* Grade 4 remaining story games. Dialogues and timings come from the authored course,
   while game state is private to each mount. No study/scoring side effects. */
(()=>{
'use strict';
const title={
 32:['学校公開の名札づくり','小音の話から、家族の名札を完成させよう。'],
 33:['静かな教室の舞台係','授業の様子を聞いて、教室のシーンを動かそう。'],
 34:['聞こえ方の音声レポート','話し手と聞き手を分けて、催しの報告を作ろう。'],
 35:['図書室のふたつの記録','聞いた物語、読んだ記事。それぞれの記録を完成させよう。'],
 36:['教室のドアをくぐろう','話し手の場所を基準に、人を教室へ案内しよう。'],
 37:['黒板が見える席','二人の座席と黒板の見え方を再現しよう。'],
 38:['高さくらべ工房','背の高さと建物の高さを会話どおりに調整。'],
 39:['ぴったり同じに','かばんのサイズと服の値札をそろえよう。'],
 40:['雪の日のことばフェス','雪のことばを集めて、友だちの中国語発表を完成させよう。'],
 41:['机の片付けミッション','机の上を片付け、本を元の場所に戻そう。'],
 42:['なくなった傘・割れたコップ','物に何が起きたか、出来事カードを組み立てよう。'],
 43:['おつかいメッセンジャー','先生とお母さんからの依頼を届けよう。'],
 44:['原因と結果のドミノ','二つの出来事をつないで、理由のドミノを完成させよう。'],
 45:['それでも進む一日','忙しさと寒さ、二つの場面でとった行動を再現しよう。'],
 46:['約束の条件スイッチ','会話の条件に合わせて、二つの約束を動かそう。'],
 47:['ふたつの動作を同時に','中国語を聞いて、二つの動作が重なる場面を完成させよう。']
};
const how={
 32:'会話を聞く。写真の人物を選び、家族の名札を貼ろう。二枚ともそろえよう。',
 33:'まず一人の生徒の聞き方を再現。次に教室全体の様子を再現しよう。',
 34:'説明する人がどんなふうに話したか、小音にどう聞こえたか。二つのメーターを合わせよう。',
 35:'物語を聞いた人と記事を読んだ人に、理解の記録を届けよう。',
 36:'教室にいる話し手の視点で、外から入ってくる人、外に出る人を動かそう。',
 37:'会話を聞く。人を選び、席をタップして座らせよう。',
 38:'＋ と − で左側の高さを調整。まず兄と私、次に二つの建物。',
 39:'左を＋・−で調整して、会話どおりの関係にしよう。',
 40:'音声を聞いて、聞こえたことばを順に集めよう。',
 41:'机の上の物をタップして片付けよう。次に会話どおりに本を戻す。',
 42:'傘とコップ。物に何が起きたか、した人と出来事を記録しよう。',
 43:'依頼を聞いて、届ける相手とお願いの内容を選ぶ。',
 44:'原因のカードをタップして、会話に合う結果につなごう。',
 45:'困難があっても何をしたのか、会話を聞いて道の続きを選ぼう。',
 46:'会話で述べられた条件と、その場合の予定を再現しよう。',
 47:'中国語を聞いて、同時にしていることを二つ選ぼう。'
};
const finish={
 32:['家族の名札がそろった！','「若い先生」と「青い服の人」は人物を説明する言葉。哥哥は兄、姐姐は姉。'],
 33:['教室の場面ができた！','「认真地」「安静地」は、どんなふうに動作をするかを表す。'],
 34:['音声レポートが完成！','「说得」と「听得」では、話す側と聞く側の結果が異なる。'],
 35:['ふたつの記録が届いた！','「听懂了」は聞いて理解できた結果。「没看懂」は読んでも理解できなかった結果。'],
 36:['二人を案内できた！','「进来」は話し手の方へ入る。「出去」は中から外へ出る。'],
 37:['座席の見え方を再現！','「看得见」は見えること、「看不见」は見えないこと。'],
 38:['高さくらべが完成！','「A比B高」はAがBより高いという意味。'],
 39:['ぴったりそろった！','「一样大」は同じ大きさ、「一样贵」は同じ値段。'],
 40:['雪の日の発表会が大成功！','「越来越」は、時間とともに少しずつ変化が進むことを表します。'],
 41:['机がきれいになった！','「把」は対象を先に示して、その対象をどうするか伝える。'],
 42:['出来事を記録できた！','「被」の後ろは行為をした人。文の主語は影響を受けたもの。'],
 43:['二件の依頼を届けた！','「让」の後ろに人と、その人にしてほしい動作が続く。'],
 44:['ドミノがつながった！','「因为」は原因、「所以」は結果を表す。'],
 45:['二つの場面を進めた！','「虽然…但是…」は事情があっても実際はどうだったかを伝える。'],
 46:['二つの約束を再現！','「只要…就…」「如果…就…」は条件とその場合の結果をつなぐ。'],
 47:['二つの場面が完成！','「一边…一边…」は「〜しながら〜する」。同じ人が二つの動作を同時にしています。']
};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const read={'一边':'yì biān','的':'de','地':'de','得':'de','了':'le','吧':'ba','着':'zhe','那个':'nà ge','这个':'zhè ge','哥哥':'gē ge','姐姐':'jiě jie','弟弟':'dì di','老师':'lǎo shī','衣服':'yī fu','清楚':'qīng chu','不太':'bú tài','故事':'gù shi','坐着':'zuò zhe','看得见':'kàn de jiàn','看不见':'kàn bu jiàn','我的':'wǒ de','你的':'nǐ de','她的':'tā de','一样':'yí yàng','桌子':'zhuō zi','不去':'bú qù'};
function ruby(x,next=''){
 const bare=x.replace(/[。！？、，；：]+$/u,'');
 const py=bare==='不'?(next.startsWith('去')?'bú':'bù'):read[bare];const punctuation=x.slice(bare.length);
 return window.KP_GRADE4_PINYIN?.rubyHTML(x,py?py+(punctuation?' '+[...punctuation].join(' '):''):undefined)||esc(x);
}
const word=(x,next='')=>'<span class="gc3-word">'+ruby(x,next)+'</span>';
const zh=parts=>{
 const out=[];for(let i=0;i<parts.length;i++){
   if(i+1<parts.length&&/^[的地得了吧着][。？！]?$/.test(parts[i+1])){out.push('<span class="gcf-word-group">'+word(parts[i],parts[i+1])+word(parts[++i],parts[i+1]||'')+'</span>');}
   else out.push(word(parts[i],parts[i+1]||''));
 }
 return '<span class="gc3-zh" lang="zh-Hans">'+out.join('')+'</span>';
};
const btn=(key,label,k='',attrs='')=>'<button type="button" data-gcf="'+key+'" class="gc3-btn '+k+'" '+attrs+'>'+label+'</button>';
const pressed=v=>'aria-pressed="'+!!v+'"';
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const primary=(key,label,ok=true)=>btn(key,label,'gc3-primary',ok?'':'disabled');
const paper=(body,k='')=>'<div class="gc3-paper '+k+'">'+body+'</div>';
const labeled=(key,text,value)=>btn(key,zh(text),'',pressed(value===key));
function exactParts(route,i){
 const text=route.questions[i===0?20:27].audio;
 const cues=window.KP_G4_EXTRA_WORD_CUES?.[route.clip(i===0?'first':'second')]||[];
 if(!cues.length)return [text];
 let offset=0;const parts=[];
 for(const [w] of cues){
   if(!text.startsWith(w,offset))return [text];
   const start=offset;offset+=w.length;
   while(/[\p{Punctuation}\s]/u.test(text[offset]||'')&&offset<text.length)offset++;
   parts.push(text.slice(start,offset));
 }
 return offset===text.length?parts:[text];
}
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-32;
 const init=()=>({phase:0,done:false,note:'',review:1,selected:'',tags:{teacher:'',blue:''},solo:'',room:'',speaker:'',listener:'',story:'',article:'',position:'',seats:{front:'',back:''},brother:1,tower:1,size:1,price:3,trendTokens:[],trendError:'',trendReady:false,trendHints:0,trendOrder:null,cleaned:[],actor:'',event:'',actorLabel:'未設定',eventLabel:'未設定',recipient:'',request:'',effects:{rain:'',tired:''},choice:'',condition:'',outcome:'',active:[],simReady:false});
 let s=init(),clip,serial=0,raf;
 const parts=[exactParts(route,0),exactParts(route,1)];
 root.classList.add('gc3','gcf');
 function clearWords(){root.querySelectorAll('.gcf-reading').forEach(x=>x.classList.remove('gcf-reading'));}
 function stop(){serial++;cancelAnimationFrame(raf);if(clip){clip.pause();clip=null;}clearWords();}
 function play(i){
   stop();const file=route.clip(i===0?'first':'second'),ticket=serial;if(!file)return;
   const a=new Audio('./assets/audio/course-lessons/'+file);clip=a;
   const cues=window.KP_G4_EXTRA_WORD_CUES?.[file]||[];
   const sync=()=>{if(ticket!==serial)return;root.querySelectorAll('[data-gcf-line="'+i+'"] .gc3-word').forEach((w,j)=>w.classList.toggle('gcf-reading',!!cues[j]&&a.currentTime>=cues[j][1]&&a.currentTime<cues[j][2]));};
   const tick=()=>{if(ticket!==serial||a.paused||a.ended)return;sync();raf=requestAnimationFrame(tick);};
   a.addEventListener('playing',()=>{if(ticket===serial){cancelAnimationFrame(raf);tick();}});
   a.addEventListener('timeupdate',sync);
   const clear=()=>{if(ticket===serial){cancelAnimationFrame(raf);clearWords();}};
   a.addEventListener('pause',clear);a.addEventListener('ended',clear);
   a.play().catch(()=>{if(ticket===serial&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
 }
 const win=()=>{s.done=true;s.note='';};
 function photo(i,caption='',neutral=false){
   const frame=window.KP_G4_DAILY_ART?.[route.hero+(i?'-detail':'')];
   return frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(neutral?route.arc+'の場面':frame.alt)+'" width="840" height="420">'+(caption?'<figcaption>'+esc(caption)+'</figcaption>':'')+'</figure>':'';
 }
 function badge(){
   const person=(id,i,label)=>{const frame=window.KP_G4_DAILY_ART?.[route.hero+(i?'-detail':'')];return btn(id,(frame?'<span class="gcf-portrait-pic"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(label)+'" width="420" height="315"></span>':'')+'<strong>'+label+'</strong><span class="gcf-nameplate">'+(s.tags[id]?zh([s.tags[id]]):'名札を貼る')+'</span>','gcf-portrait',pressed(s.selected===id));};
   return paper('<strong>① 写真を選ぶ</strong>'+group(person('teacher',0,'若い先生'),person('blue',1,'青い服の人'))+
     '<strong>② 名札を貼る</strong>'+group(btn('brother',zh(['哥哥']),'',s.selected?'':'disabled'),btn('sister',zh(['姐姐']),'',s.selected?'':'disabled'))+primary('check-badges','名札を完成',!!s.tags.teacher&&!!s.tags.blue),'gcf-badges');
 }
 function classroom(){
   const chair=(i,mark)=>'<span class="gcf-chair">'+mark+'</span>';
   let pict='<div class="gcf-class"><div class="gcf-board">先生・黒板</div><div class="gcf-seats">'+Array.from({length:6},(_,i)=>chair(i,s.phase? s.room==='quiet'?'○':s.room==='chat'?'💬':'・':i===0?s.solo==='attend'?'👂':s.solo==='play'?'🎮':'？':'・')).join('')+'</div></div>';
   return paper(pict+(!s.phase?'<strong>一人の生徒はどうしている？</strong>'+group(labeled('attend',['认真地','听'],s.solo),labeled('play',['玩'],s.solo))+primary('scene-1','場面を動かす',!!s.solo):
     '<strong>教室のみんなの様子</strong>'+group(labeled('quiet',['安静地','坐着'],s.room),labeled('chat',['说话'],s.room))+primary('scene-2','教室を完成',!!s.room)),'gcf-classroom');
 }
 function audioBoard(){
   const level=(key,label,val)=>'<div class="gcf-meter-row"><strong>'+label+'</strong><div class="gcf-meter '+(val==='clear'?'gcf-high':val==='blur'?'gcf-low':'')+'"><i></i><i></i><i></i><i></i><i></i></div>'+group(
     btn(key+'-clear',zh(['很','清楚']),'',pressed(val==='clear')),btn(key+'-blur',zh(['不太','清楚']),'',pressed(val==='blur')))+'</div>';
   return paper(level('speaker','話し手の発音',s.speaker)+level('listener','聞き手の聞こえ方',s.listener)+primary('check-report','レポートを送る',!!s.speaker&&!!s.listener),'gcf-report');
 }
 function library(){
   const record=(key,label,icon,value)=>btn(key,'<span aria-hidden="true" class="gcf-record-icon">'+icon+'</span><strong>'+label+'</strong><span class="gcf-record-status">'+(value==='understood'?'✓ 理解できた':value==='not'?'？ 理解できない':'記録を届ける')+'</span>','gcf-record',pressed(s.selected===key));
   return paper('<strong>① 記録先を選ぶ</strong>'+group(record('story','小音・聞いた物語','🎧',s.story),record('article','友だち・読んだ記事','📖',s.article))+
     '<strong>② 結果を届ける</strong>'+group(btn('understood',zh(s.selected==='article'?['看懂','了']:['听懂','了']),'',s.selected?'':'disabled'),btn('not',zh(s.selected==='article'?['没','看懂']:['没','听懂']),'',s.selected?'':'disabled'))+
     primary('send-records','二つの記録を届ける',!!s.story&&!!s.article),'gcf-library');
 }
  function direction(){
   const homeSide=s.phase===0?'out':s.position||'in';
   const inside=homeSide==='in';
   return paper('<div class="gcf-roommap"><div class="gcf-zone '+(inside?'gcf-occupied':'')+'"><strong>教室</strong><span>🪑</span>'+(inside?'<span class="gcf-actor">🐼</span>':'')+'</div><span class="gcf-threshold">🚪</span><div class="gcf-zone '+(!inside?'gcf-occupied':'')+'"><strong>廊下</strong>'+(!inside?'<span class="gcf-actor">🐼</span>':'')+'</div></div>'+
    (!s.phase?'<strong>教室の中へ人を招こう</strong>'+group(btn('come',zh(['进来'])),btn('go',zh(['出去']))):
      '<strong>次の生徒は、教室からどちらへ？</strong>'+group(btn('leave-in',zh(['进来'])),btn('leave-out',zh(['出去'])))),'gcf-direction');
 }
 function seats(){
   const front=s.seats.front,back=s.seats.back;
   const seat=(key,label,who)=>btn(key,'<b>'+label+'</b><span class="gcf-seat-who">'+(who?who==='me'?'🐼 小音':'🦊 後ろの生徒':'空席')+'</span>','gcf-seat',pressed(!!who));
   return paper('<div class="gcf-seat-map"><div class="gcf-board">黒板</div>'+seat('front','前の席',front)+'<div class="gcf-obstacle">前の人にさえぎられる</div>'+seat('back','後ろの席',back)+'</div>'+
     '<strong>① 人を選ぶ</strong>'+group(btn('choose-me','小音（我）','',pressed(s.selected==='me')),btn('choose-back','もう一人の同学','',pressed(s.selected==='back')))+
     '<small>② 座席を押して移動</small>'+primary('check-seats','見え方を確かめる',!!front&&!!back),'gcf-seat-game');
 }
 function heights(){
   const isTower=s.phase===1, fixed=isTower?2:2, val=isTower?s.tower:s.brother;
   const names=isTower?['这座楼','那座楼']:['哥哥','我'];
   const bars='<div class="gcf-ruler"><div><span style="--h:'+val+'">'+(isTower?'▥':'🐼')+'</span>'+zh([names[0]])+'</div><div><span style="--h:'+fixed+'">'+(isTower?'▥':'🐼')+'</span>'+zh([names[1]])+'</div></div>';
   return paper('<strong>'+(isTower?'二つの建物':'兄と私')+'の高さを合わせる</strong>'+bars+
   group(btn('lower','− 低く','',val<=1?'disabled':''),btn('raise','＋ 高く','',val>=3?'disabled':''))+primary('check-height','比べて確かめる'),'gcf-height');
 }
 function equality(){
   let price=s.phase===1,val=price?s.price:s.size,fixed=2;
   const visual=price?'<div class="gcf-match-view"><div>👕<b>'+val*100+'元</b></div><div>🧥<b>'+fixed*100+'元</b></div></div>':
     '<div class="gcf-match-view"><div><i class="gcf-bag" style="--bag:'+val+'"></i><b>我的</b></div><div><i class="gcf-bag" style="--bag:'+fixed+'"></i><b>你的</b></div></div>';
   return paper('<strong>'+(price?'値札を合わせる':'かばんの大きさを合わせる')+'</strong>'+visual+
     group(btn('less',price?'− 100元':'− 小さく','',val<=1?'disabled':''),btn('more',price?'＋ 100元':'＋ 大きく','',val>=3?'disabled':''))+primary('check-equal','同じか確かめる'),'gcf-equality');
 }

 function trendWords(phase){
   return phase?[['她的','tā de'],['中文','zhōng wén'],['越来越','yuè lái yuè'],['好了','hǎo le']]:[['天气','tiān qì'],['越来越','yuè lái yuè'],['冷了','lěng le']];
 }
 function trendOrder(){
   const target=trendWords(s.phase),other=s.phase?[['天气','tiān qì'],['冷了','lěng le']]:[['中文','zhōng wén'],['好了','hǎo le']];
   const pool=[...target,...other];
   s.trendOrder=pool.map((x,i)=>({i,z:x[0],py:x[1]}));
   for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.trendOrder[i],s.trendOrder[j]]=[s.trendOrder[j],s.trendOrder[i]];}
 }
 function trendRuby(z,py){return '<span class="gcf-trend-word" lang="zh-Hans" data-g4-native-pinyin>'+window.KP_GRADE4_PINYIN.rubyHTML(z,py)+'</span>';}
 function trends(){
   const phase=s.done?s.review:s.phase,target=trendWords(phase),revealed=s.trendReady||s.done;
   if(!s.trendOrder)trendOrder();
   const count=revealed?target.length:s.trendTokens.length;
   const stage=phase?'発表の台詞を届けよう':'雪玉を集めよう';
   const snow=Array.from({length:phase?Math.min(count*4,16):Math.min(count*9,31)},(_,i)=>'<i style="--x:'+((i*37+13)%100)+'%;--y:'+((i*23+7)%100)+'%;--t:'+((i%7)*.37)+'s;--d:'+(2.8+(i%4)*.65)+'s"></i>').join('');
   const alternate=!revealed&&count<2?(phase?'class.webp':'routine-walk-301.802.webp'):null;
   const frame=alternate?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+alternate+'" alt="'+(phase?'教室で練習する小音と小林':'秋の学校へ向かう小音と小林')+'" width="840" height="378"></figure>':photo(phase);
   const moment=phase?(count<2&&!revealed?'練習中':'発表会'):(count===0&&!revealed?'秋の朝':count===1&&!revealed?'冬の始まり':'雪の朝');
   const line='<div class="gcf-line" data-gcf-line="'+phase+'">'+zh(parts[phase])+btn('listen-'+phase,'▶','gc3-listen','aria-label="文を聞く"')+'</div>';
   return '<section class="gcf-trend-story '+(phase?'gcf-stage-show':'gcf-stage-snow')+'" style="--count:'+count+'"><div class="gcf-trend-head"><span>場面 '+(phase+1)+' / 2</span><b>'+esc(stage)+'</b></div>'+
     '<div class="gcf-trend-picture">'+frame+'<span class="gcf-trend-moment">'+moment+'</span>'+
     '<div class="gcf-trend-particles" aria-hidden="true">'+snow+'</div>'+
     '<div class="gcf-trend-speech"><span>'+ (phase?'小林':'小音')+'</span><div class="gcf-trend-caption">'+(revealed?line:target.map(([z,py],i)=>i<count?trendRuby(z,py):'<span class="gcf-trend-blank">…</span>').join(''))+'</div></div></div>'+
     (revealed?'<div class="gcf-trend-result">✦ '+(phase?'発表が大成功！　中国語がますます上手になったね。':'雪がだんだん増えたね。ますます寒くなった！')+'</div>':
       '<div class="gcf-trend-task"><p>'+(phase?'発表の音声を聞いて、台詞のことばを順にタップ。':'音を聞いて、聞こえたことばの雪玉を順にタップ。')+'</p>'+primary('trend-hear','▶　音を聞く')+
       '<div class="gcf-trend-progress"><b>'+(phase?'台詞':'集めた雪玉')+'</b><span>'+count+' / '+target.length+'</span></div><div class="gcf-trend-pool">'+s.trendOrder.map((p,j)=>{
         const used=s.trendTokens.includes(p.z);return btn('trend-token-'+p.i,trendRuby(p.z,p.py)+(used?'<span aria-hidden="true">✓</span>':''),'gcf-trend-token '+(used?'gcf-trend-used':'')+(s.trendError===p.z?' gcf-trend-wrong':''),used?'disabled':'data-trend-token="'+esc(p.z)+'"');
       }).join('')+'</div></div>')+
     '</section>';
 }
 function renderTrend(focus=''){
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第41課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+trends()+
     (s.done?'<section class="gc3-success" tabindex="-1"><h3>'+finish[lesson][0]+'</h3><p>'+finish[lesson][1]+'</p>'+group(btn('review-0','雪の通学路','',pressed(s.review===0)),btn('review-1','中国語の発表','',pressed(s.review===1)))+primary('reset','もう一度遊ぶ')+'</section>':
       s.trendReady?primary('trend-next',s.phase?'完成':'発表会へ　›'):'')+'<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-gcf="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }

 function tidy(){
   const placed=(id,icon,label)=>btn(id,'<span>'+(s.cleaned.includes(id)?'✓':icon)+'</span><small>'+(s.cleaned.includes(id)?'片付けた':label)+'</small>','gcf-object',s.cleaned.includes(id)?'disabled':pressed(s.selected===id));
   if(!s.phase)return paper('<div class="gcf-desk"><strong>机の上</strong><div class="gcf-object-grid">'+placed('pencil','✏️','鉛筆')+placed('cup','☕','カップ')+placed('paper','📄','紙')+'</div></div>'+
     '<small>片付けたい物をタップして、机をきれいにしよう。'+s.cleaned.length+'/3</small>'+primary('tidy-done','机を見せる',s.cleaned.length===3),'gcf-tidy');
   return paper('<div class="gcf-shelf-scene"><div><span>📕</span><b>书</b></div><span>→</span><div><b>置く場所</b></div></div>'+
     group(btn('desk-book',zh(['桌上'])),btn('shelf-book',zh(['书架','上']))),'gcf-tidy');
 }
 function incidents(){
   const isCup=s.phase===1,object=isCup?'☕ 杯子':'☂ 伞';
   return paper('<div class="gcf-casefile"><small>できごとカード '+(isCup?2:1)+'/2</small><strong>'+object+'</strong><div class="gcf-case-grid"><span>した人</span><span>'+s.actorLabel+'</span><span>起きたこと</span><span>'+s.eventLabel+'</span></div></div>'+
     '<strong>誰が？</strong>'+group(labeled('stranger',['别人'],s.actor),labeled('younger',['弟弟'],s.actor))+
     '<strong>どうなった？</strong>'+group(labeled('take',['拿走'],s.event),labeled('break',['打破'],s.event))+
     primary('check-case','できごとを完成',!!s.actor&&!!s.event),'gcf-case');
 }
 function dispatch(){
   const mom=s.phase===1,who=mom?'お母さん':'先生';
   return paper('<div class="gcf-message"><span class="gcf-sender">'+(mom?'🏠':'🏫')+'</span><b>'+who+'からの依頼</b><small>届ける人：'+(s.recipient==='we'?'私たち':s.recipient==='me'?'私':'未設定')+'</small><small>依頼：'+(s.request==='read'?'教科書を読む':s.request==='milk'?'牛乳を買う':'未設定')+'</small></div>'+
     '<strong>誰に届ける？</strong>'+group(labeled('we',['我们'],s.recipient),labeled('me',['我'],s.recipient))+
     '<strong>何をお願いされた？</strong>'+group(labeled('read',['读课文'],s.request),labeled('milk',['买牛奶'],s.request))+
     primary('dispatch','届ける',!!s.recipient&&!!s.request),'gcf-dispatch');
 }
 function causes(){
   const reason=(key,label,icon)=>btn(key,'<span class="gcf-domino-icon">'+icon+'</span>'+zh([label])+'<small>'+(s.effects[key]=== 'stay'?'没去':s.effects[key]==='sleep'?'早睡':'結果をつなぐ')+'</small>','gcf-domino',pressed(s.selected===key));
   return paper('<strong>原因のドミノ</strong>'+group(reason('rain','下雨','☂'),reason('tired','太累','😴'))+
     '<div class="gcf-connect-arrow">因为 → 所以</div><strong>結果をつなぐ</strong>'+
     group(btn('stay',zh(['没','去']),'',s.selected?'':'disabled'),btn('sleep',zh(['早睡']),'',s.selected?'':'disabled'))+
     primary('check-cause','ドミノを動かす',!!s.effects.rain&&!!s.effects.tired),'gcf-causes');
 }
 function hurdles(){
   const cold=s.phase===1;
   return paper('<div class="gcf-journey"><span>'+ (cold?'🥶 寒い':'📚 忙しい')+'</span><div class="gcf-bridge">虽然 … 但是</div><span class="gcf-target">'+(s.choice?(s.choice==='study'?'📖 勉強':s.choice==='goout'?'🚪 外出':s.choice==='skip'?'休む':'家にいる'):'？')+'</span></div>'+
     '<strong>それでも、どんな行動をした？</strong>'+ (cold?group(labeled('goout',['出门'],s.choice),labeled('stayhome',['在家'],s.choice)):group(labeled('study',['每天','学习'],s.choice),labeled('skip',['不','学习'],s.choice)))+
     primary('cross-hurdle','場面を進める',!!s.choice),'gcf-hurdles');
 }
 function conditions(){
   const rain=s.phase===1;
   return paper('<strong>会話の条件を再現</strong><div class="gcf-condition-card"><span>'+ (rain?'明日の天気':'予定の空き')+'</span><b>'+ (s.condition?(s.condition==='time'?'時間がある':s.condition==='rain'?'雨':s.condition==='sun'?'晴れ':'時間がない'):'？')+'</b></div>'+
     (rain?group(labeled('rain',['下雨'],s.condition),labeled('sun',['天气好'],s.condition)):group(labeled('time',['有','时间'],s.condition),labeled('notime',['没','时间'],s.condition)))+
     '<strong>会話で決めた予定</strong>'+group(labeled('go',['去'],s.outcome),labeled('nog',['不去'],s.outcome))+
     primary('check-condition','条件を実行',!!s.condition&&!!s.outcome),'gcf-conditions');
 }
 function simultaneous(){
   const walking=s.phase===1,opts=walking?[['cook','做饭'],['call','打电话'],['read','看书'],['walk','走']]:[['listen','听音乐'],['walk','走'],['cook','做饭'],['read','看书']];
   const active=s.active;
   const current=s.done?s.review:s.phase;
   const revealed=s.simReady||s.done;
   const line='<div class="gcf-line" data-gcf-line="'+current+'">'+zh(parts[current])+btn('listen-'+current,'▶','gc3-listen','aria-label="中国語を聞く"')+'</div>';
   const header='<div class="gcf-sim-kicker"><span>場面 '+(current+1)+' / 2</span><span>'+ (current?'彼の帰り道':'彼女のひととき')+'</span></div>';
   if(revealed){
     const effects=current?'<div class="gcf-scene-fx gcf-phone-fx" aria-hidden="true"><i></i><i></i></div><span class="gcf-scene-fx gcf-step-fx" aria-hidden="true">✧</span>':'<span class="gcf-scene-fx gcf-music-fx" aria-hidden="true">♪</span><div class="gcf-scene-fx gcf-steam-fx" aria-hidden="true"><i></i><i></i></div>';
     return '<section class="gcf-sim-film">'+header+'<div class="gcf-film-picture">'+photo(current)+effects+'</div><div class="gcf-film-caption">'+line+'<p>'+ (current?'電話をしながら歩いています。':'音楽を聞きながら料理をしています。')+'</p></div></section>';
   }
   return '<section class="gcf-sim-prompt">'+header+line+'<p class="gc3-directions">'+how[lesson]+'</p><div class="gcf-sim-count"><b>動作を選ぶ</b><span aria-live="polite">'+active.length+' / 2</span></div><div class="gcf-sim-options">'+opts.map(([key,t])=>btn(key,zh([t])+'<span class="gcf-sim-check" aria-hidden="true">'+(active.includes(key)?'✓':'')+'</span>','gcf-action-tile',pressed(active.includes(key)))).join('')+'</div>'+(active.length?'<small>選んだ動作をもう一度押すと取り消せます。</small>':'')+'</section>';
 }
 function renderSim(focus=''){
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第48課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
     simultaneous()+
     (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+finish[lesson][0]+'</h3><p>'+finish[lesson][1]+'</p>'+group(btn('review-0','場面 1','',pressed(s.review===0)),btn('review-1','場面 2','',pressed(s.review===1)))+primary('reset','もう一度遊ぶ')+'</section>':s.simReady?'<div class="gcf-sim-result" role="status">✓ 二つの動作が同時にできた！</div>'+primary('sim-next',s.phase?'完成':'次の場面へ'):'')+
     '<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-gcf="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }

 const panels=[badge,classroom,audioBoard,library,direction,seats,heights,equality,trends,tidy,incidents,dispatch,causes,hurdles,conditions,simultaneous];
 function render(focus=''){
   if(n===15){renderSim(focus);return;}
   if(n===8){renderTrend(focus);return;}
   const neutralInitial=[2,8,9,14].includes(n);
   const showing=s.done||s.phase>0||neutralInitial||(n===15&&s.simReady);
   const sceneIndex=s.done?s.review:(n===15&&s.simReady?s.phase:0);
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
    '<div class="gcf-story">'+(showing?photo(sceneIndex,'場面 '+(sceneIndex+1)+' / 2',!s.done&&s.phase===0&&neutralInitial&&!s.simReady):'')+
    (s.done?'<div class="gcf-review">'+group(btn('review-0','場面 1','',pressed(s.review===0)),btn('review-1','場面 2','',pressed(s.review===1)))+'</div>':'')+
    '<div class="gcf-dialogue">'+parts.map((line,i)=>'<div class="gcf-line" data-gcf-line="'+i+'">'+zh(line)+btn('listen-'+i,'▶','gc3-listen','aria-label="'+(i+1)+'文目を聞く"')+'</div>').join('')+'</div></div>'+
    (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+finish[lesson][0]+'</h3><p>'+finish[lesson][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':'<p class="gc3-directions">'+how[lesson]+'</p><div class="gc3-actions">'+panels[n]()+'</div>')+'<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-gcf="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-gcf]')?.dataset.gcf;if(!key)return;
   if(key==='listen-0'||key==='listen-1'){play(Number(key.slice(-1)));return;}
   if(key==='reset'){stop();s=init();render(key);return;}
   if(s.done){if(key==='review-0'||key==='review-1'){s.review=Number(key.slice(-1));stop();render(key);}return;}
   s.note='';let focus=key;
   if(n===0){
     if(key==='teacher'||key==='blue')s.selected=key;
     if((key==='brother'||key==='sister')&&s.selected){s.tags[s.selected]=key==='brother'?'哥哥':'姐姐';s.selected='';}
     if(key==='check-badges'){if(s.tags.teacher==='哥哥'&&s.tags.blue==='姐姐')win();else s.note='先生は「哥哥」、青い服の人は誰？ 名札を付け直せます。';}
   }else if(n===1){
     if(key==='attend'||key==='play')s.solo=key;
     if(key==='scene-1'){if(s.solo==='attend'){s.phase=1;focus='quiet';}else s.note='「认真地听」は真剣に聞いていること。';}
     if(key==='quiet'||key==='chat')s.room=key;
     if(key==='scene-2'){if(s.room==='quiet')win();else s.note='「安静地坐着」は静かに座っていること。';}
   }else if(n===2){
     if(key.startsWith('speaker-'))s.speaker=key.split('-')[1];
     if(key.startsWith('listener-'))s.listener=key.split('-')[1];
     if(key==='check-report'){
       if(s.speaker==='clear'&&s.listener==='blur')win();
       else s.note=s.speaker!=='clear'?'話し手は「说得很清楚」。':'聞き手は「听得不太清楚」。';
     }
   }else if(n===3){
     if(key==='story'||key==='article')s.selected=key;
     if((key==='understood'||key==='not')&&s.selected){s[s.selected]=key;s.selected='';}
     if(key==='send-records'){if(s.story==='understood'&&s.article==='not')win();else s.note='「听懂了」と「没看懂」の結果を聞き直そう。記録先を選び直せます。';}
   }else if(n===4){
     if(!s.phase&&key==='come'){s.phase=1;s.position='in';focus='leave-out';s.note='教室へ入ってきた。次は別の生徒の動き。';}
     else if(!s.phase&&key==='go')s.note='「进来」は話し手のいる教室の中へ。';
     else if(s.phase&&key==='leave-out'){s.position='out';win();}
     else if(s.phase&&key==='leave-in')s.note='「出去」は教室の外へ出ていくこと。';
   }else if(n===5){
     if(key==='choose-me')s.selected='me';
     if(key==='choose-back')s.selected='back';
     if((key==='front'||key==='back')&&s.selected){
       const other=key==='front'?'back':'front';
       if(s.seats[other]===s.selected)s.seats[other]='';
       s.seats[key]=s.selected;s.selected='';
     }
     if(key==='check-seats'){if(s.seats.front==='me'&&s.seats.back==='back')win();else s.note='見える人と見えない人を、会話に合わせて座らせよう。';}
   }else if(n===6){
     const k=s.phase?'tower':'brother';
     if(key==='raise')s[k]=Math.min(3,s[k]+1);
     if(key==='lower')s[k]=Math.max(1,s[k]-1);
     if(key==='check-height'){
       if(s[k]>2){if(s.phase)win();else{s.phase=1;focus='raise';}}
       else s.note='「比…高」は、比べる相手よりも高いこと。';
     }
   }else if(n===7){
     const k=s.phase?'price':'size';
     if(key==='more')s[k]=Math.min(3,s[k]+1);
     if(key==='less')s[k]=Math.max(1,s[k]-1);
     if(key==='check-equal'){
       if(s[k]===2){if(s.phase)win();else{s.phase=1;focus='more';}}
       else s.note='「一样」は二つが等しいこと。ぴったり同じにしよう。';
     }
   }else if(n===8){
     if(key==='trend-hear'){play(s.phase);return;}
     if(key.startsWith('trend-token-')&&!s.trendReady){
       const p=s.trendOrder.find(x=>x.i===Number(key.slice(12))),target=trendWords(s.phase);
       if(!p||s.trendTokens.includes(p.z))return;
       if(p.z!==target[s.trendTokens.length][0]){s.trendError=p.z;s.trendHints++;s.note='音声を聞き直して、次のことばを探そう。';stop();render(key);return;}
       s.trendError='';s.trendTokens.push(p.z);
       const from=e.target.closest('[data-gcf]').getBoundingClientRect();
       const last=s.trendTokens.length===target.length;
       if(last)s.trendReady=true;
       stop();render(last?'trend-next':'');
       if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
         const to=root.querySelector('.gcf-trend-caption')?.getBoundingClientRect();
         if(to){const chip=document.createElement('span');chip.className='gcf-trend-flight';chip.textContent=p.z;chip.style.left=from.left+'px';chip.style.top=from.top+'px';chip.style.width=from.width+'px';chip.style.height=from.height+'px';document.body.append(chip);
           const motion=chip.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+(to.left-from.left)+'px,'+(to.top-from.top)+'px) scale(.45)',opacity:.15}],{duration:380,easing:'ease-out'});motion.onfinish=()=>chip.remove();setTimeout(()=>chip.remove(),550);}
       }
       if(last)play(s.phase);return;
     }
     if(key==='trend-next'&&s.trendReady){
       if(s.phase)win();else{s.phase=1;s.trendTokens=[];s.trendError='';s.trendReady=false;s.trendOrder=null;focus='trend-hear';}
     }
   }else if(n===9){
     if(!s.phase&&['pencil','cup','paper'].includes(key)&&!s.cleaned.includes(key))s.cleaned.push(key);
     if(key==='tidy-done'&&s.cleaned.length===3){s.phase=1;focus='shelf-book';}
     if(s.phase&&key==='desk-book')s.note='「放在书架上」は本棚に置くこと。';
     if(s.phase&&key==='shelf-book')win();
   }else if(n===10){
     if(key==='stranger'||key==='younger'){s.actor=key;s.actorLabel=key==='stranger'?'別の人':'弟';}
     if(key==='take'||key==='break'){s.event=key;s.eventLabel=key==='take'?'持っていった':'割った';}
     if(key==='check-case'){
       if((!s.phase&&s.actor==='stranger'&&s.event==='take')||(s.phase&&s.actor==='younger'&&s.event==='break')){
         if(s.phase)win();else{s.phase=1;s.actor='';s.event='';s.actorLabel='未設定';s.eventLabel='未設定';focus='younger';}
       }else s.note='「被」の後の人と、物に起きたことをもう一度確認しよう。';
     }
   }else if(n===11){
     if(key==='we'||key==='me')s.recipient=key;
     if(key==='read'||key==='milk')s.request=key;
     if(key==='dispatch'){
       if((!s.phase&&s.recipient==='we'&&s.request==='read')||(s.phase&&s.recipient==='me'&&s.request==='milk')){
         if(s.phase)win();else{s.phase=1;s.recipient='';s.request='';focus='me';}
       }else s.note='「让」の後に、誰に何をしてほしいかが続くよ。';
     }
   }else if(n===12){
     if(key==='rain'||key==='tired')s.selected=key;
     if((key==='stay'||key==='sleep')&&s.selected){s.effects[s.selected]=key;s.selected='';}
     if(key==='check-cause'){if(s.effects.rain==='stay'&&s.effects.tired==='sleep')win();else s.note='「因为」の原因と「所以」の結果を聞き直そう。ドミノは何度でもつなぎ直せます。';}
   }else if(n===13){
     if(['study','skip','goout','stayhome'].includes(key))s.choice=key;
     if(key==='cross-hurdle'){
       if((!s.phase&&s.choice==='study')||(s.phase&&s.choice==='goout')){
         if(s.phase)win();else{s.phase=1;s.choice='';focus='goout';}
       }else s.note='「虽然」の事情があっても、「但是」の後の行動をしたことを聞こう。';
     }
   }else if(n===14){
     if(['time','notime','rain','sun'].includes(key))s.condition=key;
     if(key==='go'||key==='nog')s.outcome=key;
     if(key==='check-condition'){
       if((!s.phase&&s.condition==='time'&&s.outcome==='go')||(s.phase&&s.condition==='rain'&&s.outcome==='nog')){
         if(s.phase)win();else{s.phase=1;s.condition='';s.outcome='';focus='rain';}
       }else s.note='会話で実際に述べた条件と、その条件のときの予定を再現しよう。';
     }
   }else if(n===15){
     if(!s.simReady&&['listen','cook','walk','call','read'].includes(key)){
       if(s.active.includes(key))s.active=s.active.filter(x=>x!==key);
       else if(s.active.length<2)s.active.push(key);
       else {s.note='選んだ動作を一つ外して、入れ替えよう。';}
       if(s.active.length===2){
         const ok=s.phase?s.active.includes('walk')&&s.active.includes('call'):s.active.includes('listen')&&s.active.includes('cook');
         if(ok){s.simReady=true;stop();render('sim-next');play(s.phase);return;}
         s.note='もう一度聞いて、二つの動作を選び直そう。';
       }
     }
     if(key==='sim-next'&&s.simReady){if(s.phase)win();else{s.phase=1;s.active=[];s.simReady=false;focus='listen-1';}}
   }
   stop();render(focus);
 });
 window.addEventListener('pagehide',()=>{stop();},{once:true});render();
}
window.KP_G4_FINAL_STORIES=Object.freeze({title,mount});
})();
