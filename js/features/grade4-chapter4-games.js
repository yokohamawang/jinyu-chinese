/* Four story interactions, separate from graded exercises and from future vocabulary games. */
(()=>{
'use strict';
const title={
 12:['靴屋のフィッティング','店で話を聞いて、少し大きい一足を探そう。'],
 13:['シャツ屋の値札帳','青と白の値札を付けて、値段の差を確かめよう。'],
 14:['試着室のスタイリスト','値段も着心地も見比べて、ぴったりの服を選ぼう。'],
 15:['食堂の注文プリンター','明細に注文を書き足して、厨房へ届けよう。']
};
const lines=[
 [['我','想','买','一双','鞋。'],['这双','太小，','请','给我','大一点儿的。']],
 [['蓝衬衫','八十块，','白衬衫','六十块。'],['白的','比','蓝的','便宜','二十块。']],
 [['这件','和','那件','一样贵。'],['不过，','这件','更合适。']],
 [['请','给我','一碗','面。'],['再来','一杯','热茶，','不要','糖。']]
];
const rules=[
 '会話を聞こう。左と右の靴をそろえたら、試し履きをしよう。',
 '会話を聞こう。青と白のシャツに値札を付けよう。',
 '会話を聞こう。二つの値札を比べてから服を選ぼう。',
 '会話を聞こう。最初の注文を伝票に入れて、次の注文も聞こう。'
];
const result=[
 ['ちょうどいい一足が見つかった！','「大一点儿」は「もう少し大きい」。同じ靴の左右をそろえると「一双」。'],
 ['値札を付けられた！','白は60元。青の80元より20元安いね。'],
 ['ぴったりの服が見つかった！','「一样贵」は同じ値段。「更合适」は、よりぴったり。'],
 ['注文を厨房へ届けた！','「再来」は追加。「不要糖」だから、お茶に砂糖は入れない。']
];
const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[c]);
const zh=words=>'<span class="gc3-zh" lang="zh-Hans">'+words.map(w=>'<span class="gc3-word">'+(window.KP_GRADE4_PINYIN?.rubyHTML(w)||esc(w))+'</span>').join('')+'</span>';
const button=(key,label,kind='',attrs='')=>'<button type="button" data-cg4="'+key+'" class="gc3-btn '+kind+'" '+attrs+'>'+label+'</button>';
const group=(...items)=>'<div class="gc3-grid">'+items.join('')+'</div>';
const primary=(key,label,on=true)=>button(key,label,'gc3-primary',on?'':'disabled');
const pressed=on=>'aria-pressed="'+!!on+'"';
const paper=(content)=>'<div class="gc3-paper">'+content+'</div>';
function mount(root,lesson,route){
 if(!root||!route||!title[lesson])return;
 const n=lesson-12;
 let s,clip,seq;
 const start=()=>({leg:0,size:0,pair:0,prices:{blue:0,white:0},color:'blue',gap:0,outfit:'',list:[],add:true,sugar:true,finish:false,note:''});
 const names=['左の靴','右の靴'];
 const sized=['21.5','22.0','22.5','23.0','23.5'];
 root.classList.add('gc3');
 s=start();s.size=1;seq=0;
 function stop(){seq++;if(clip){clip.pause();clip=null;}}
 function play(k,ticket){
   if(ticket!==seq||!root.isConnected)return;
   const file=route.clip(k);if(!file)return;
   const a=new Audio('./assets/audio/course-lessons/'+file);clip=a;
   a.play().catch(()=>{if(ticket===seq&&root.isConnected)root.querySelector('.gc3-note').textContent='音声を再生できませんでした。もう一度お試しください。';});
   return a;
 }
 function listen(){
   stop();const ticket=seq, a=play('first',ticket);
   a?.addEventListener('ended',()=>play('second',ticket),{once:true});
 }
 function finish(){s.finish=true;s.note='';}
 function shoes(){
   if(!s.leg)return paper('<strong>一双をそろえる</strong>'+group(...names.map((v,i)=>button('shoe-'+i,'👟 '+v,'',pressed(s.pair&(1<<i))))))+primary('fit','試し履きをする',s.pair===3);
   return paper('<strong>試着サイズ</strong><output aria-live="polite">'+sized[s.size]+' cm</output>'+group(button('smaller','− 小さく','',s.size===0?'disabled':''),button('bigger','＋ 大きく','',s.size===4?'disabled':'')))+
     primary('fit','このサイズを試す');
 }
 function shirts(){
   if(!s.leg)return paper('<strong>値札を付けるシャツ</strong>'+group(button('blue','青 '+(s.prices.blue?s.prices.blue+' 元':'—'),'',pressed(s.color==='blue')),button('white','白 '+(s.prices.white?s.prices.white+' 元':'—'),'',pressed(s.color==='white')))+
     group(button('60','60 元の札'),button('80','80 元の札')))+primary('prices','値札を確かめる',s.prices.blue&&s.prices.white);
   return paper('<strong>青 80 元 − 白 60 元</strong><output aria-live="polite">差額 '+s.gap+' 元</output>'+group(button('less','− 10 元','',s.gap<=0?'disabled':''),button('more','＋ 10 元','',s.gap>=50?'disabled':'')))+
     primary('difference','差額を記録する',s.gap>0);
 }
 function fitting(){
   if(!s.leg)return paper('<strong>二着の値札</strong>'+group(button('same','同じ値段として並べる','',pressed(s.outfit==='same')),button('different','別々の値段に並べる','',pressed(s.outfit==='different'))))+primary('compare','値札を確かめる',!!s.outfit);
   return paper('<strong>値段は同じ。どちらを選ぶ？</strong>'+group(button('near',zh(['这件']),'',pressed(s.outfit==='near')),button('far',zh(['那件']),'',pressed(s.outfit==='far'))))+primary('wear','試着して決める',!!s.outfit);
 }
 function restaurant(){
   const receipt='<strong>注文伝票</strong><ul aria-label="注文の内容">'+(s.list.length?s.list.map(a=>'<li>'+(a==='noodles'?'麺 1 杯':a==='rice'?'ご飯 1 杯':'温かいお茶 1 杯'+(s.sugar?'・砂糖あり':'・砂糖なし'))+'</li>').join(''):'<li>まだ注文なし</li>')+'</ul>';
   if(!s.leg)return paper(receipt+group(button('noodles',zh(['一碗','面']),'',pressed(s.list.includes('noodles'))),button('rice',zh(['一碗','米饭']),'',pressed(s.list.includes('rice')))))+primary('next','次の注文を聞く',s.list.length>0);
   return paper(receipt+group(button('append','明細に追加','',pressed(s.add)),button('replace','明細を入れ替え','',pressed(!s.add)))+
     group(button('tea',zh(['热茶'])),button('sugar',s.sugar?'砂糖あり · 切り替える':'砂糖なし · 切り替える','',pressed(!s.sugar))))+primary('send','厨房へ送る',s.list.includes('tea'));
 }
 function render(focus){
   const alt=s.finish||s.leg===1;
   const frame=window.KP_G4_DAILY_ART?.[route.hero+(alt?'-detail':'')]||window.KP_G4_DAILY_ART?.[route.hero];
   const panel=[shoes,shirts,fitting,restaurant][n];
   root.innerHTML='<div class="gc3-head"><small>おまけゲーム ・ 第'+(lesson+1)+'課</small>'+button('reset','最初から','gc3-reset')+
     '</div><h2>'+esc(title[lesson][0])+'</h2>'+(frame?'<figure class="gc3-scene"><img src="./games/exam-support/grade4-first/'+esc(frame.file)+'" alt="'+esc(frame.alt)+'" width="840" height="420"><figcaption>場面 '+(alt?'2':'1')+' / 2</figcaption></figure>':'')+
     '<div class="gc3-script"><div class="gc3-clue-head"><strong>会話</strong>'+button('listen','▶ 会話を聞く','gc3-listen')+'</div>'+
     lines[n].map(w=>'<div>'+zh(w)+'</div>').join('')+'</div>'+
     (s.finish?'<section class="gc3-success" tabindex="-1"><h3>✦ '+result[n][0]+'</h3><p>'+result[n][1]+'</p>'+primary('reset','もう一度遊ぶ')+'</section>':
       '<p class="gc3-directions">'+(s.leg?['今の靴は小さすぎた。少し大きいサイズを試そう。','二着の差額を出そう。','より合う服を試して決めよう。','次の注文を入れて、砂糖の指定も確認しよう。'][n]:rules[n])+
       '</p><div class="gc3-actions">'+panel()+'</div>')+'<p class="gc3-note" role="status">'+esc(s.note)+'</p>';
   if(focus)(s.finish?root.querySelector('.gc3-success'):root.querySelector('[data-cg4="'+focus+'"]:not(:disabled)'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
   const key=e.target.closest('[data-cg4]')?.dataset.cg4;
   if(!key)return;
   if(key==='listen'){listen();return;}
   if(key==='reset'){stop();s=start();s.size=1;render(key);return;}
   if(s.finish)return;
   s.note='';
   if(n===0){
     if(key==='shoe-0'||key==='shoe-1')s.pair^=1<<Number(key.slice(-1));
     if(key==='smaller')s.size=Math.max(0,s.size-1);
     if(key==='bigger')s.size=Math.min(4,s.size+1);
     if(key==='fit'&&!s.leg&&s.pair===3){s.leg=1;render('bigger');return;}
     if(key==='fit'&&s.leg){
       if(s.size===2)finish();
       else s.note=s.size<2?'まだ小さいね。「大一点儿」をもう一度聞こう。':'大きすぎたね。「一点儿」は少しだけ。';
     }
   }
   if(n===1){
     if(key==='blue'||key==='white')s.color=key;
     if(key==='60'||key==='80')s.prices[s.color]=Number(key);
     if(key==='prices'){
       if(s.prices.blue===80&&s.prices.white===60){s.leg=1;render('more');return;}
       s.note='青と白、会話ではどちらの値段が高かった？';
     }
     if(key==='more')s.gap=Math.min(50,s.gap+10);
     if(key==='less')s.gap=Math.max(0,s.gap-10);
     if(key==='difference'){
       if(s.gap===20)finish();else s.note='「便宜」のあとの数字を聞いてみよう。';
     }
   }
   if(n===2){
     if(['same','different','near','far'].includes(key))s.outfit=key;
     if(key==='compare'){
       if(s.outfit==='same'){s.leg=1;s.outfit='';render('near');return;}
       s.note='「一样贵」は、値段が同じという意味だよ。';
     }
     if(key==='wear'){
       if(s.outfit==='near')finish();
       else s.note='「更合适」の前では、どちらの服を指していた？';
     }
   }
   if(n===3){
     if(key==='noodles'||key==='rice')s.list=[key];
     if(key==='next'){
       if(s.list[0]==='noodles'){s.leg=1;stop();play('second',seq);render('append');return;}
       s.note='一つ目の注文を聞こう。「面」は麺だよ。';
     }
     if(key==='append')s.add=true;
     if(key==='replace')s.add=false;
     if(key==='tea')s.list=s.add?['noodles','tea']:['tea'];
     if(key==='sugar')s.sugar=!s.sugar;
     if(key==='send'){
       if(!s.list.includes('noodles'))s.note='「再来」は追加。麺の明細を残そう。';
       else if(s.sugar)s.note='「不要糖」を聞き直して、砂糖の指定を直そう。';
       else finish();
     }
   }
   render(key);
 });
 window.addEventListener('pagehide',stop,{once:true});render();
}
window.KP_G4_CH4_GAMES=Object.freeze({title,mount});
})();
