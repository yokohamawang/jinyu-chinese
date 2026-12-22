/* Grade 4 Chapter 5: story activities. No score, unlock, or persistence side effects. */
(()=>{
'use strict';
const title={
 16:['落としもの探偵','会話を聞いて、かぎを見つけて届けよう。'],
 17:['駅から学校へ','小音と一緒に、駅から学校まで歩こう。'],
 18:['乗り換えマスター','地下鉄とバスを乗り継いで、目的地まで進もう。'],
 19:['旅のタイミング','乗る前と着いた後、二つの出来事を再現しよう。']
};
const lines=[
 [['我的','钥匙','在','哪儿？'],['你的','包','里面','有','一把','钥匙。']],
 [['车站','离','学校','远','吗？'],['不远，','走路','只要','五分钟。']],
 [['先','坐','地铁','到','公园站。'],['然后','换','公共汽车，','再','坐','两站。']],
 [['上车','以前，','我','买了','一瓶','水。'],['到了','车站','以后，','我','给','朋友','打了','电话。']]
];
const how=[
 '会話を聞いて、かぎがありそうな場所を調べよう。',
 '会話を聞いて、地図の道を一つずつ押そう。目標の時間で学校に着こう。',
 '案内を聞いて、まず乗り物を選ぼう。',
 '会話を聞いて、旅の一コマを順番に演じよう。'
];
const end=[
 ['かぎを届けた！','「包里面」にあったのは「一把钥匙」。かばんの中のかぎを届けられたね。'],
 ['学校に着いた！','「不远」は遠くないこと。「走路只要五分钟」は、歩いてたった5分という意味。'],
 ['乗り換え成功！','「先」地下鉄で公園駅へ。「然后」バスに乗り換えて「两站」進んだね。'],
 ['旅の記録ができた！','「上车以前」に水を買い、「到了车站以后」に友だちに電話をかけたね。']
];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const zh=words=>'<span class="gc3-zh" lang="zh-Hans">'+words.map(w=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(w)||esc(w))+'</span>').join('')+'</span>';
const btn=(id,label,k='',attrs='')=>'<button type="button" data-cg5="'+id+'" class="gc3-btn '+k+'" '+attrs+'>'+label+'</button>';
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const paper=body=>'<div class="gc3-paper">'+body+'</div>';
const primary=(id,label,yes=true)=>btn(id,label,'gc3-primary',yes?'':'disabled');
const pressed=yes=>'aria-pressed="'+!!yes+'"';
const names={start:'駅',shop:'商店前',park:'公園前',school:'学校'};
const walkGraph={start:[['shop',2],['park',3]],shop:[['school',3]],park:[['school',4]],school:[]};
const pockets={
 table:['机の上','ノート'],outer:['かばんの外ポケット','ハンカチ'],inner:['かばんの中','かぎ']
};
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-16;
 const initial=()=>({view:'',take:false,left:'start',steps:[],minutes:0,stage:0,stopNo:0,water:false,phone:false,done:false,note:''});
 let s=initial(), clip, serial=0;
 root.classList.add('gc3','cg5');
 function stop(){serial++;if(clip){clip.pause();clip=null;}}
 function play(id){stop();const ticket=serial;
   const file=route.clip(id);if(!file)return;
   const audio=new Audio('./assets/audio/course-lessons/'+file);clip=audio;
   audio.play().catch(()=>{if(ticket===serial&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
 }
 function finish(){s.done=true;s.note='';}
 function search(){
   let view=s.view?'<div class="cg5-result"><strong>'+pockets[s.view][0]+'</strong><span>'+pockets[s.view][1]+(s.take&&s.view==='inner'?' · 回収済み':'')+'</span></div>':'<div class="cg5-result">どこを調べる？</div>';
   if(s.view==='inner'&&!s.take)view+=primary('take','かぎを拾う');
   if(s.take)view+=primary('return','小音にかぎを届ける');
   return paper(group(btn('search-table','机の上', '',pressed(s.view==='table')),btn('search-outer','外ポケット','',pressed(s.view==='outer')))+btn('search-inner','かばんの中','',pressed(s.view==='inner'))+view);
 }
 function walking(){
   const nodes=['start',...s.steps.map(x=>x.to)];
   const trail='<ol class="cg5-trail" aria-label="歩いた道">'+nodes.map(x=>'<li>'+names[x]+'</li>').join('')+'</ol>';
   const moves=walkGraph[s.left].map(([to,min])=>btn('walk-'+to,names[to]+'へ · '+min+'分'));
   return paper('<strong>いま：'+names[s.left]+'</strong>'+trail+'<output>歩いた時間 '+s.minutes+' 分</output>')+
     (moves.length?group(...moves):primary('check-walk','この道を確かめる'))+
     btn('back-walk','一つ前の場所に戻る','',s.steps.length?'':'disabled');
 }
 function transit(){
   if(s.stage===0)return paper('<strong>乗り換えメモ · 出発</strong>'+group(btn('train','地下鉄に乗る'),btn('bus-early','バスに乗る')));
   if(s.stage===1)return paper('<strong>地下鉄 · 降りる駅</strong>'+group(btn('park-station',zh(['公园站'])),btn('school-station',zh(['学校站']))));
   if(s.stage===2)return paper('<strong>公園駅 · 次は何に乗る？</strong>'+group(btn('transfer',zh(['换','公共汽车'])),btn('stay','地下鉄に乗り続ける')));
   return paper('<strong>バスに乗り換えた</strong><div class="cg5-stops" aria-label="バスの停留所">'+[0,1,2,3].map(i=>'<span class="'+(i<=s.stopNo?'is-visited':'')+'">'+(i===0?'出発':i)+'</span>').join('')+'</div><output>'+s.stopNo+' / 進んだ停留所</output>'+
     group(btn('bus-minus','一つ戻る','',s.stopNo?'':'disabled'),btn('bus-next','次へ進む','',s.stopNo<3?'':'disabled')))+primary('get-off','ここで降りる',s.stopNo>0);
 }
 function timing(){
   const stageLabel=['乗る前','移動中','駅に着いた後'][s.stage];
   const trail='<ol class="cg5-trail" aria-label="旅の進み具合">'+['乗る前','移動中','到着後'].map((v,i)=>'<li'+(i===s.stage?' aria-current="step"':'')+'>'+v+'</li>').join('')+'</ol>';
   const log='<ul class="cg5-log" aria-label="旅の記録">'+(s.water?'<li>乗る前：水を買った</li>':'')+(s.phone?'<li>到着後：友だちに電話した</li>':'')+'</ul>';
   return paper('<strong>いま：'+stageLabel+'</strong>'+trail+log)+group(btn('buy',zh(['买','一瓶','水']),'',s.water?'disabled':''),btn('call',zh(['打','电话']),'',s.phone?'disabled':''))+
     (s.stage===0?primary('board','乗り物に乗る'):s.stage===1?primary('arrive','駅に到着'):primary('finish','旅の記録を閉じる',s.phone));
 }
 const panels=[search,walking,transit,timing];
 function render(focus=''){
   const alt=s.done||(n===0&&s.take)||(n===1&&s.left==='school')||(n===2&&s.stage>=3)||(n===3&&s.stage===2);
   const frame=window.KP_G4_DAILY_ART?.[route.hero+(alt?'-detail':'')]||window.KP_G4_DAILY_ART?.[route.hero];
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+btn('reset','最初から','gc3-reset')+'</div><h2>'+esc(title[lesson][0])+'</h2>'+
     (frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(frame.alt)+'" width="840" height="420"><figcaption>場面 '+(alt?2:1)+' / 2</figcaption></figure>':'')+
     '<div class="gc3-script"><div class="gc3-clue-head"><strong>会話</strong></div>'+lines[n].map((parts,i)=>'<div class="cg5-line">'+zh(parts)+btn('listen-'+i,'▶ 聞く','gc3-listen','aria-label="'+(i+1)+'文目を聞く"')+'</div>').join('')+'</div>'+
     (s.done?'<section class="gc3-success" tabindex="-1"><h3>✦ '+end[n][0]+'</h3><p>'+end[n][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':'<p class="gc3-directions">'+how[n]+'</p><div class="gc3-actions">'+panels[n]()+'</div>')+
     '<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.done?root.querySelector('.gc3-success'):root.querySelector('[data-cg5="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-cg5]')?.dataset.cg5;if(!key)return;
   if(key==='listen-0'||key==='listen-1'){play(key==='listen-0'?'first':'second');return;}
   if(key==='reset'){stop();s=initial();render('reset');return;}
   if(s.done)return;s.note='';
   let focus=key;
   if(n===0){
     if(key.startsWith('search-')){const v=key.slice(7);if(Object.hasOwn(pockets,v)){s.view=v;if(v!=='inner')s.note='ここにはないね。「里面」はどこかな？';}}
     if(key==='take'&&s.view==='inner'){s.take=true;focus='return';}
     if(key==='return'&&s.take)finish();
   }else if(n===1){
     if(key.startsWith('walk-')){
       const choice=walkGraph[s.left].find(([k])=>k===key.slice(5));
       if(choice){const [to,min]=choice;s.steps.push({from:s.left,to,min});s.left=to;s.minutes+=min;focus=walkGraph[to].length?'walk-'+walkGraph[to][0][0]:'check-walk';}
     }
     if(key==='back-walk'&&s.steps.length){const old=s.steps.pop();s.left=old.from;s.minutes-=old.min;focus='walk-'+old.to;}
     if(key==='check-walk'&&s.left==='school'){
       if(s.minutes===5)finish();else s.note='少し遠回りだったね。「只要」の後ろの時間を聞き直そう。';
     }
   }else if(n===2){
     if(key==='train'&&s.stage===0){s.stage=1;focus='park-station';}
     if(key==='bus-early')s.note='「先」の後ろの乗り物をもう一度聞こう。';
     if(key==='park-station'&&s.stage===1){s.stage=2;focus='transfer';}
     if(key==='school-station')s.note='地下鉄を降りる駅は「学校站」だったかな？';
     if(key==='transfer'&&s.stage===2){s.stage=3;focus='bus-next';}
     if(key==='stay')s.note='「换」が聞こえたら、別の乗り物に乗り換えよう。';
     if(key==='bus-next')s.stopNo=Math.min(3,s.stopNo+1);
     if(key==='bus-minus')s.stopNo=Math.max(0,s.stopNo-1);
     if(key==='get-off'&&s.stage===3){
       if(s.stopNo===2)finish();else s.note='「再坐」の後ろは何駅？ 一つ戻ったり進んだりして調整しよう。';
     }
   }else if(n===3){
     if(key==='buy'){
       if(s.stage===0){s.water=true;focus='board';}
       else s.note='「上车以前」だから、乗る前に買おう。';
     }
     if(key==='call'){
       if(s.stage===2){s.phone=true;focus='finish';}
       else s.note='「到了车站以后」だから、着いてからかけよう。';
     }
     if(key==='board'&&s.stage===0){
       if(s.water){s.stage=1;focus='arrive';}else s.note='乗る前の出来事がまだ残っているよ。';
     }
     if(key==='arrive'&&s.stage===1){s.stage=2;focus='call';}
     if(key==='finish'&&s.stage===2&&s.water&&s.phone)finish();
   }
   render(focus);
 });
 window.addEventListener('pagehide',stop,{once:true});
 render();
}
window.KP_G4_CH5_GAMES=Object.freeze({title,mount});
})();
