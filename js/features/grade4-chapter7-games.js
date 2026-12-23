/* Chapter 7: four independent story missions; no changes to lesson scores. */
(()=>{
'use strict';
const title={
 24:['朝の予定ボード','朝ご飯の状況を聞き分け、二人の今日のメモを完成させよう。'],
 25:['空港行きのきっぷ','会話から行き先と交通手段を聞き取り、改札を通ろう。'],
 26:['小音の喫茶店','友だちの注文を聞いて、ぴったりの飲み物を届けよう。'],
 27:['明日の約束カレンダー','友だちが会える時間に、約束のカードを貼ろう。']
};
const lines=[
 [['我','还没','吃','早饭。'],['他','今天','不','吃','早饭。']],
 [['你','怎么','去','机场？'],['我','坐','地铁','去。']],
 [['你','喝茶','还是','喝','咖啡？'],['我','想','喝','茶。']],
 [['你','明天','方不方便？'],['明天','上午','很','方便。']]
];
const how=[
 '二人の話を聞いて、朝ご飯のメモを一人ずつ貼ろう。',
 '会話を聞こう。きっぷ売り場で行き先と乗り物を選ぶと、きっぷが出るよ。',
 '注文を聞いて、作る飲み物をタップ。トレーから友だちへ届けよう。',
 '会話を聞いて、日付と時間が合うカレンダーのマスをタップしよう。'
];
const finish=[
 ['朝のメモがそろった！','「还没吃」は今はまだ食べていない。「今天不吃」は今日は食べない。'],
 ['空港へ出発！','「去机场」で行き先。「坐地铁去」で交通手段を伝える。'],
 ['お茶をどうぞ！','「还是」は二つの選択肢。「我想喝茶」で希望を伝える。'],
 ['約束ができた！','「明天上午很方便」は、明日の午前中なら都合がいいという意味。']
];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const zh=parts=>'<span class="gc3-zh" lang="zh-Hans">'+parts.map(x=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(x)||esc(x))+'</span>').join('')+'</span>';
const btn=(key,label,k='',attrs='')=>'<button type="button" data-cg7="'+key+'" class="gc3-btn '+k+'" '+attrs+'>'+label+'</button>';
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const primary=(key,label)=>btn(key,label,'gc3-primary');
const paper=(body,k='')=>'<div class="gc3-paper '+k+'">'+body+'</div>';
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-24,init=()=>({phase:0,done:false,note:'',dest:'',mode:'',drink:'',date:''});
 let s=init(),clip,serial=0;
 root.classList.add('gc3','cg7');
 function clearWords(){root.querySelectorAll('.cg7-reading').forEach(x=>x.classList.remove('cg7-reading'));}
 function stop(){serial++;if(clip){clip.pause();clip=null;}clearWords();}
 function play(i){
   stop();const file=route.clip(i===0?'first':'second'),ticket=serial;
   if(!file)return;const a=new Audio('./assets/audio/course-lessons/'+file);clip=a;
   const cues=window.KP_G4_EXTRA_WORD_CUES?.[file]||[];
   const sync=()=>{if(ticket!==serial)return;const words=root.querySelectorAll('[data-cg7-line="'+i+'"] .gc3-word');words.forEach((w,j)=>w.classList.toggle('cg7-reading',!!cues[j]&&a.currentTime>=cues[j][1]&&a.currentTime<cues[j][2]));};
   a.addEventListener('timeupdate',sync);a.addEventListener('ended',()=>{if(ticket===serial)clearWords();});
   a.play().catch(()=>{if(ticket===serial&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
 }
 const win=()=>{s.done=true;s.note='';};
 function breakfast(){
   const tags=['まだ食べていない','今日は食べない'];
   return paper('<strong>朝の予定メモ</strong><div class="cg7-board">'+
     [0,1].map(i=>'<div class="cg7-board-row '+(s.phase===i?'cg7-focus':'')+'"><span>'+(['小音（我）','別の友だち（他）'][i])+'</span><b>'+(s.phase>i?'✓ '+tags[i]:'メモを貼る')+'</b></div>').join('')+'</div><strong>'+(s.phase?'次は、友だちのメモ':'小音のメモを選ぶ')+'</strong>'+
     group(btn('yet',zh(['还没','吃']),'cg7-tag'),btn('skip',zh(['今天','不吃']),'cg7-tag')),'cg7-breakfast');
 }
 function airport(){
   const destination=s.dest==='airport'?'机场':s.dest==='school'?'学校':'―';
   return paper('<div class="cg7-ticket"><small>TRAVEL PASS</small><strong>行き先：'+destination+'</strong><span>乗り物：'+(s.mode==='metro'?'地铁':'―')+'</span><span class="cg7-barcode" aria-hidden="true"></span></div>'+
     (s.phase===0?'<strong>行き先を選ぶ</strong>'+group(btn('airport',zh(['机场'])),btn('school',zh(['学校']))):
      s.phase===1?'<strong>乗り物を選ぶ</strong>'+group(btn('bus',zh(['公共汽车'])),btn('metro',zh(['地铁']))):
      '<div class="cg7-station"><span>🚇</span><span>────────</span><span>✈</span></div>'+primary('gate','きっぷで改札を通る')),'cg7-airport');
 }
 function cafe(){
   return paper((s.phase===0?'<strong>どちらの飲み物を作る？</strong>'+group(
     btn('coffee','<span class="cg7-cup cg7-coffee" aria-hidden="true"><i></i></span>'+zh(['咖啡']),'cg7-drink'),
     btn('tea','<span class="cg7-cup cg7-tea" aria-hidden="true"><i></i></span>'+zh(['茶']),'cg7-drink')):
     '<strong>緑茶ができた！</strong><div class="cg7-tray"><span class="cg7-cup cg7-tea cg7-hot" aria-hidden="true"><i></i></span>'+zh(['茶'])+'</div>'+primary('deliver','友だちに届ける')),'cg7-cafe');
 }
 function calendar(){
   return paper('<strong>空いている時間に約束を貼る</strong><div class="cg7-calendar"><span></span>'+zh(['今天'])+zh(['明天'])+
     zh(['上午'])+btn('today-am','＋','','aria-label="今日の午前"')+btn('tomorrow-am','＋','','aria-label="明日の午前"')+
     zh(['下午'])+btn('today-pm','＋','','aria-label="今日の午後"')+btn('tomorrow-pm','＋','','aria-label="明日の午後"')+'</div><small>＋ をタップして約束を入れよう。</small>','cg7-calendar-paper');
 }
 const panels=[breakfast,airport,cafe,calendar];
 function render(focus=''){
   const alt=s.done||(n===0&&s.phase===1)||(n===1&&s.phase===2);
   const frame=window.KP_G4_DAILY_ART?.[route.hero+(alt?'-detail':'')]||window.KP_G4_DAILY_ART?.[route.hero];
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
     '<div class="cg7-story">'+(frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(frame.alt)+'" width="840" height="420"><figcaption>場面 '+(alt?2:1)+' / 2</figcaption></figure>':'')+
     '<div class="cg7-dialogue">'+lines[n].map((parts,i)=>'<div class="cg7-line" data-cg7-line="'+i+'">'+zh(parts)+btn('listen-'+i,'▶','gc3-listen','aria-label="'+(i+1)+'文目を聞く"')+'</div>').join('')+'</div></div>'+
     (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+finish[n][0]+'</h3>'+ (n===3?'<div class="cg7-appointment">✓ '+zh(['明天','上午'])+'</div>':'')+'<p>'+finish[n][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':'<p class="gc3-directions">'+how[n]+'</p><div class="gc3-actions">'+panels[n]()+'</div>')+
     '<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-cg7="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-cg7]')?.dataset.cg7;if(!key)return;
   if(key==='listen-0'||key==='listen-1'){play(Number(key.slice(-1)));return;}
   if(key==='reset'){stop();s=init();render(key);return;}
   if(s.done)return;s.note='';let focus=key;
   if(n===0){
     if(key==='yet'||key==='skip'){
       if(!s.phase&&key==='yet'){s.phase=1;focus='skip';s.note='一人目のメモができた！';}
       else if(s.phase&&key==='skip')win();
       else s.note=s.phase?'「今天不吃」は、今日は食べない予定。':'「还没吃」は、今はまだ食べていないこと。';
     }
   }else if(n===1){
     if(!s.phase&&(key==='airport'||key==='school')){
       if(key==='airport'){s.dest='airport';s.phase=1;focus='metro';}else s.note='「机场」は空港。行き先をもう一度聞いてみよう。';
     }else if(s.phase===1&&(key==='bus'||key==='metro')){
       if(key==='metro'){s.mode='metro';s.phase=2;focus='gate';}else s.note='「地铁」は地下鉄。乗り物を聞き直そう。';
     }else if(s.phase===2&&key==='gate')win();
   }else if(n===2){
     if(!s.phase&&(key==='coffee'||key==='tea')){
       if(key==='tea'){s.drink='tea';s.phase=1;focus='deliver';}else s.note='友だちの返事をもう一度聞こう。「我想喝…」。';
     }else if(s.phase===1&&key==='deliver')win();
   }else if(n===3){
     if(key==='tomorrow-am')win();
     else if(/^(today|tomorrow)-(am|pm)$/.test(key))s.note=key.startsWith('today')?'「明天」は明日。':'「上午」は午前中。';
   }
   stop();render(focus);
 });
 window.addEventListener('pagehide',stop,{once:true});render();
}
window.KP_G4_CH7_GAMES=Object.freeze({title,mount});
})();
