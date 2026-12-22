/* Grade4 Chapter 6 story simulations. Existing study progress is not changed. */
(()=>{
'use strict';
const title={
 20:['小音のおかえり支度','友だちの言葉を聞いて、一日の予定を組み直そう。'],
 21:['自転車の今日と明日','ふだんできることと、今日できないことを区別しよう。'],
 22:['図書室の貸し借りノート','辞書の持ち主と借りる人を確かめ、返却まで見届けよう。'],
 23:['天気で変わる休日','雨の日と晴れの日、二つの約束を成立させよう。']
};
const lines=[
 [['我','今天','有点儿','不舒服。'],['你','早点儿','回家','休息','吧。']],
 [['我','会','骑','自行车。'],['可是','今天','腿疼，','不能','骑。']],
 [['小王','向','我','借了','一本','词典。'],['我','借给','他','了，','明天','他','还给','我。']],
 [['如果','明天','下雨，','我们','就','在家','看电影。'],['天气','好的话，','我们','去','公园。']]
];
const how=[
 '会話を聞いて、帰る時間と家での予定を決めよう。',
 '会話を聞こう。ふだんの自転車カードと、今日の予定を別々に更新しよう。',
 '会話を聞いて、辞書を借りる人のところへ移そう。返す日も決めよう。',
 '二つの天気で会話どおりに予定を組もう。一方ができたら、もう一方も試そう。'
];
const done=[
 ['おかえり！','「早点儿回家休息」は、少し早く帰って休むこと。'],
 ['今日の予定を変えられた！','「会骑」は乗る技能があること。「今天不能骑」は今日は乗れないこと。'],
 ['辞書が戻ってきた！','小王は「向我借」。私は「借给他」。明日、小王から私へ「还给我」。'],
 ['どちらの天気も準備できた！','「如果…就…」「…的话」で条件とそれに合った予定をつなげられる。']
];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const zh=parts=>'<span class="gc3-zh" lang="zh-Hans">'+parts.map(x=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(x)||esc(x))+'</span>').join('')+'</span>';
const btn=(key,label,k='',attrs='')=>'<button type="button" data-cg6="'+key+'" class="gc3-btn '+k+'" '+attrs+'>'+label+'</button>';
const pressed=x=>'aria-pressed="'+!!x+'"';
const primary=(key,label,ok=true)=>btn(key,label,'gc3-primary',ok?'':'disabled');
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const paper=body=>'<div class="gc3-paper">'+body+'</div>';
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-20;
 const init=()=>({phase:0,leave:'',home:'',skill:'',today:'',owner:'',book:'',date:'',weather:'rain',plans:{rain:'',sun:''},seen:{rain:false,sun:false},done:false,note:''});
 let s=init(),clip,serial=0;
 root.classList.add('gc3','cg6');
 function stop(){serial++;if(clip){clip.pause();clip=null;}}
 function play(id){stop();const ticket=serial,file=route.clip(id);if(!file)return;const a=new Audio('./assets/audio/course-lessons/'+file);clip=a;
   a.play().catch(()=>{if(ticket===serial&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});}
 function win(){s.done=true;s.note='';}
 function home(){
   if(!s.phase)return paper('<strong>今日の予定を入れ替える</strong><div class="cg6-trail"><span>授業</span><span class="cg6-current">帰る時間</span><span>家</span></div>'+
     group(btn('early',zh(['早点儿','回家']),'',pressed(s.leave==='early')),btn('late',zh(['晚点儿','回家']),'',pressed(s.leave==='late'))))+
     primary('leave','予定を動かす',!!s.leave);
   return paper('<strong>家に着いた</strong><div class="cg6-trail"><span>授業</span><span>帰宅</span><span class="cg6-current">家の予定</span></div>'+
     group(btn('rest',zh(['休息']),'',pressed(s.home==='rest')),btn('study',zh(['学习']),'',pressed(s.home==='study'))))+
     primary('act','家の予定を実行',!!s.home);
 }
 function cycle(){
   return paper('<strong>自転車メモ · ふだんの技能</strong>'+group(btn('can',zh(['会','骑']),'',pressed(s.skill==='can')),btn('cant-skill',zh(['不会','骑']),'',pressed(s.skill==='cant')))+
      '<strong>今日の体調に合わせる</strong>'+group(btn('ride',zh(['骑','自行车']),'',pressed(s.today==='ride')),btn('park','自転車を置いておく '+zh(['不骑']),'',pressed(s.today==='park')))+
      '<div class="cg6-bike">'+(s.today==='ride'?'🚲 出発予定':s.today==='park'?'🚲 今日は駐輪中':'今日の予定：未設定')+'</div>')+
      primary('bike-check','メモを完成する',!!s.skill&&!!s.today);
 }
 function loan(){
   const person=(id,label)=>btn(id,'<strong>'+label+'</strong><span class="cg6-book">'+(s.book===id?'📖 辞書':'―')+'</span>','cg6-person',pressed(s.book===id));
   if(!s.phase)return paper('<strong>辞書の持ち主を選ぶ</strong>'+group(person('me','私（我）'),person('wang','王さん（小王）')))+
      primary('owner','持ち主を確定',!!s.book);
   if(s.phase===1)return paper('<strong>借りる人の方へ辞書を移す</strong>'+group(person('me','私（我）'),person('wang','王さん（小王）')))+primary('lend','貸し出し',!!s.book);
   if(s.phase===2)return paper('<strong>返すのはどの日？</strong>'+group(btn('today-date',zh(['今天']),'',pressed(s.date==='today')),btn('tomorrow',zh(['明天']),'',pressed(s.date==='tomorrow'))))+primary('set-date','返却日を予約',!!s.date);
   return paper('<strong>明日になった · 辞書を返そう</strong>'+group(person('me','私（我）'),person('wang','王さん（小王）')))+primary('return-book','返却を記録');
 }
 function weather(){
   const w=s.weather;
   return paper('<strong>天気のシミュレーター</strong>'+group(btn('rain','☂ 雨 '+(s.seen.rain?'✓':''),'',pressed(w==='rain')),btn('sun','☀ 晴れ '+(s.seen.sun?'✓':''),'',pressed(w==='sun')))+
      '<div class="cg6-weather">'+(w==='rain'?'<span>☂</span> 明日は雨':'<span>☀</span> 明日は晴れ')+'</div>'+
      '<strong>この日の予定を決めよう</strong>'+group(btn('movie',zh(['在家','看电影']),'',pressed(s.plans[w]==='movie')),btn('park',zh(['去','公园']),'',pressed(s.plans[w]==='park'))))+
      primary('weather-go','予定を再現する',!!s.plans[w]);
 }
 const panels=[home,cycle,loan,weather];
 function render(focus=''){
   const alt=s.done||(n===0&&s.phase)||(n===1&&s.today==='park')||(n===2&&s.phase===3);
   const frame=window.KP_G4_DAILY_ART?.[route.hero+(alt?'-detail':'')]||window.KP_G4_DAILY_ART?.[route.hero];
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
    (frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(frame.alt)+'" width="840" height="420"><figcaption>場面 '+(alt?2:1)+' / 2</figcaption></figure>':'')+
    '<div class="gc3-script"><div class="gc3-clue-head"><strong>会話</strong></div>'+lines[n].map((parts,i)=>'<div class="cg6-line">'+zh(parts)+btn('listen-'+i,'▶ 聞く','gc3-listen','aria-label="'+(i+1)+'文目を聞く"')+'</div>').join('')+'</div>'+
    (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+done[n][0]+'</h3><p>'+done[n][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':'<p class="gc3-directions">'+how[n]+'</p><div class="gc3-actions">'+panels[n]()+'</div>')+
    '<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-cg6="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-cg6]')?.dataset.cg6;if(!key)return;
   if(key==='listen-0'||key==='listen-1'){play(key==='listen-0'?'first':'second');return;}
   if(key==='reset'){stop();s=init();render(key);return;}
   if(s.done)return;s.note='';let focus=key;
   if(n===0){
     if(key==='early'||key==='late')s.leave=key;
     if(key==='leave'&&s.leave){if(s.leave==='early'){s.phase=1;focus='rest';}else s.note='「早点儿」は、いつもより早く。';}
     if(key==='rest'||key==='study')s.home=key;
     if(key==='act'&&s.home){if(s.home==='rest')win();else s.note='「休息」は休むこと。会話の提案に合わせよう。';}
   }else if(n===1){
     if(key==='can')s.skill='can';
     if(key==='cant-skill')s.skill='cant';
     if(key==='ride'||key==='park')s.today=key;
     if(key==='bike-check'){
       if(s.skill==='can'&&s.today==='park')win();
       else s.note=s.skill!=='can'?'「会」は技能があること。':'「今天不能骑」は、今日は乗れないこと。';
     }
   }else if(n===2){
     if(key==='me'||key==='wang')s.book=key;
     if(key==='owner'){
       if(s.book==='me'){s.owner='me';s.phase=1;focus='wang';}else s.note='「向我借」では、誰から借りている？';
     }
     if(key==='lend'){
       if(s.book==='wang'){s.phase=2;focus='tomorrow';}else s.note='「我借给他」だから辞書の行き先は王さん。';
     }
     if(key==='today-date')s.date='today';
     if(key==='tomorrow')s.date='tomorrow';
     if(key==='set-date'){
       if(s.date==='tomorrow'){s.phase=3;focus='me';}else s.note='返す日は「明天」。';
     }
     if(key==='return-book'){
       if(s.book===s.owner)win();else s.note='「还给我」。辞書を私のところに戻そう。';
     }
   }else{
     if(key==='rain'||key==='sun')s.weather=key;
     if(key==='movie'||key==='park'){if(s.plans[s.weather]!==key)s.seen[s.weather]=false;s.plans[s.weather]=key;}
     if(key==='weather-go'){
       const w=s.weather,correct=w==='rain'?'movie':'park';
       if(s.plans[w]===correct){
         s.seen[w]=true;
         if(s.seen.rain&&s.seen.sun)win();
         else{s.note='一つ目の約束ができた！もう一つの天気も試そう。';s.weather=w==='rain'?'sun':'rain';focus=s.weather;}
       }else{s.seen[w]=false;s.note='「下雨」と「天气好」で、予定がどう変わるか聞き直そう。';}
     }
   }
   render(focus);
 });
 window.addEventListener('pagehide',stop,{once:true});render();
}
window.KP_G4_CH6_GAMES=Object.freeze({title,mount});
})();
