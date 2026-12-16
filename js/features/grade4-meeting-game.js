/* Lesson 8 bonus story. Choices drive scenes; nothing is saved to course records. */
(()=>{
'use strict';
const folder='./games/exam-support/grade4-first/';
const art={
 plan:['meeting-plan-301.802.webp','ノートを見ながら予定を話し合う小音と小林'],
 class:['meeting-class-301.802.webp','教室で授業を受ける小音'],
 phone:['meeting-phone-301.802.webp','約束のメッセージを見る小林'],
 square:['meeting-square-301.802.webp','広場で出会い、手を振る二人']
};
const openings=[
 ['morning','那就星期六上午见吧。'],
 ['sat','那就改到下午两点吧。'],
 ['sun','那就星期天下午见吧。']
];
const times={
 sat:{day:'土曜 14:00',label:'土曜の約束',line:'我们下午两点在广场见。',weak:'我们上午十点在广场见。',subtitle:'授業が終わって、予定どおり広場で会えた。'},
 sun:{day:'日曜 14:00',label:'日曜の約束',line:'我们星期天下午两点在广场见。',weak:'我们星期六下午两点在广场见。',subtitle:'土曜は無理せず、日曜の広場で待ち合わせ。'}
};
function mount(root,route){
 let step='plan', branch='', spoken='', frames=[], note='', audio=null, serial=0;
 const found=new Set();
 root.classList.add('gm-meeting');
 const wordParts={
  '星期六上午我有课。':['星期六','上午','我','有课。'],
  '那就星期六上午见吧。':['那就','星期六','上午','见吧。'],
  '那就改到下午两点吧。':['那就','改到','下午','两点吧。'],
  '那就星期天下午见吧。':['那就','星期天','下午','见吧。'],
  '我们下午两点在广场见。':['我们','下午','两点','在','广场','见。'],
  '我们上午十点在广场见。':['我们','上午','十点','在','广场','见。'],
  '我们星期天下午两点在广场见。':['我们','星期天','下午','两点','在','广场','见。'],
  '我们星期六下午两点在广场见。':['我们','星期六','下午','两点','在','广场','见。']
 };
 const zh=s=>'<span lang="zh-Hans" class="gm-zh">'+(wordParts[s]||[s]).map(w=>'<span class="gm-word g4-cn">'+(window.KP_GRADE4_PINYIN?.rubyHTML(w)||w)+'</span>').join('')+'</span>';
 const button=(id,label,kind='')=>'<button type="button" data-meeting="'+id+'" class="'+kind+'">'+label+'</button>';
 const image=(key)=>'<img src="'+folder+art[key][0]+'" alt="'+art[key][1]+'" width="840" height="420">';
 Object.values(art).forEach(([file])=>{const preload=new Image();preload.src=folder+file;});
 function stop(){if(audio){audio.pause();audio=null;}}
 window.addEventListener('pagehide',stop,{once:true});
 function audioButton(id){return button('listen:'+id,'<span aria-hidden="true">▶</span> 聞く','gm-listen');}
 function commitFrame(key,label){frames.push({key,label});}
 function reset(){step='plan';branch='';spoken='';frames=[];note='';}
 function play(id){
  stop();
  const clip=new Audio('./assets/audio/course-lessons/'+route.clip(id)); audio=clip;
  clip.play().catch(()=>{
   if(audio!==clip)return;
   const status=root.querySelector('.gm-feedback');status.textContent='音声を再生できませんでした。もう一度お試しください。';
  });
 }
 function render(focus){
  const current=times[branch], ending=step==='end';
  const meta={
   plan:['plan','01　予定を相談','星期六上午我有课。','小音が、土曜の午前は授業だと教えてくれた。'],
   clash:['class','撮り直し','星期六上午我有课。','その時間、小音はまだ教室。今度は会える時間を提案しよう。'],
   confirm:['phone','02　待ち合わせを確認',spoken,'「広場に何時？」と聞かれた。約束を伝えよう。'],
   end:['square','03　'+(current?.day||''),'',current?.subtitle||'']
  }[step];
  const choices=step==='plan'||step==='clash'
    ? openings.map(([id,s])=>button(id,zh(s),'gm-choice')).join('')
    :step==='confirm'
      ? (branch==='sat'?[['retry',current.weak],['meet',current.line]]:[['meet',current.line],['retry',current.weak]])
        .map(([id,s])=>button(id,zh(s),'gm-choice')).join('')
      :'';
  const film=Array.from({length:3},(_,i)=>{
   const f=frames[i];
   return '<li'+(f?' class="gm-exposed"':'')+'>'+(f?image(f.key):'<span aria-hidden="true">✦</span>')+'<small>'+(f?f.label:'カット '+(i+1))+'</small></li>';
  }).join('');
  root.innerHTML='<div class="gm-head"><small>おまけゲーム ・ ことばで短編を撮る</small>'+button('reset','最初から','gm-mini')+'</div><h2 class="gm-title">小音の待ち合わせシアター</h2>'+
   '<ol class="gm-film" aria-label="撮影したカット">'+film+'</ol>'+
   '<figure class="gm-shot'+(ending?' gm-ending gm-'+branch:'')+'" data-scene="'+step+'">'+image(meta[0])+
   '<span class="gm-clap">'+meta[1]+'</span>'+(ending?'<span class="gm-stars" aria-hidden="true">✦ ✧ ✦</span>':'')+'</figure>'+
   '<div class="gm-script">'+(meta[2]?'<div class="gm-dialogue">'+zh(meta[2])+
   ((step==='plan'||step==='clash')?audioButton('meeting-a'):(branch==='sat'?audioButton('meeting-b'):''))+'</div>':'')+
   '<p>'+meta[3]+'</p></div>'+
   (choices?'<div class="gm-choices" aria-label="セリフを選ぶ">'+choices+'</div>':'')+
   '<p class="gm-feedback" role="status">'+note+'</p>'+
   '<div class="gm-endings"><span>エンディング '+found.size+' / 2</span>'+
   ['sat','sun'].map(x=>found.has(x)?button('replay:'+x,times[x].label,'gm-mini'):'<span class="gm-locked">'+times[x].label+'</span>').join('')+'</div>'+
   (ending?'<div class="gm-actions">'+button('film','▶ 3カットを再生','gm-primary')+button('reset',found.size===2?'もう一度撮る':'別の結末を撮る','gm-mini')+'</div>':'');
  if(focus)root.querySelector('.gm-shot').setAttribute('tabindex','-1');
  if(focus)root.querySelector('.gm-shot').focus({preventScroll:true});
 }
 function meet(){
  step='end';
  commitFrame('square','待ち合わせ');
  found.add(branch);
  note=found.size===2?'二つのエンディングを撮影できた！':'もう一つの約束も撮ってみよう。';
 }
 function film(){
  const ticket=++serial, shots=[...frames], view=root.querySelector('.gm-shot');
  const picture=view.querySelector('img'),badge=view.querySelector('.gm-clap');
  const control=root.querySelector('[data-meeting="film"]');control.disabled=true;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  shots.forEach((shot,i)=>setTimeout(()=>{
   if(ticket!==serial||!root.isConnected)return;
   picture.src=folder+art[shot.key][0];picture.alt=art[shot.key][1];badge.textContent=(i+1)+' / 3　'+shot.label;
   view.classList.toggle('gm-playing',i%2===0);
   if(i===2){view.classList.remove('gm-playing');control.disabled=false;}
  },i*(reduced?1200:1000)));
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('[data-meeting]')?.dataset.meeting;
  if(!key)return;
  if(key.startsWith('listen:')){play(key.slice(7));return;}
  if(key==='film'){film();return;}
  ++serial;stop();note='';
  if(key==='reset')reset();
  else if(key==='morning'){step='clash';spoken='';frames=[];}
  else if(key==='sat'||key==='sun'){branch=key;spoken=openings.find(([x])=>x===key)[1];frames=[];commitFrame('plan','時間を提案');step='confirm';}
  else if(key==='retry'){note=branch==='sat'?'「上午」だと午前。約束は午後の2時だったね。':'「星期六」は土曜。今回は日曜の約束だね。';render(false);root.querySelector('[data-meeting="retry"]').focus({preventScroll:true});return;}
  else if(key==='meet'){commitFrame('phone','約束を確認');meet();}
  else if(key.startsWith('replay:')){
   const saved=key.slice(7);if(!found.has(saved))return;
   branch=saved;frames=[];commitFrame('plan','時間を提案');commitFrame('phone','約束を確認');meet();render(true);film();return;
  }
  render(true);
 });
 render(false);
}
window.KP_G4_MEETING_GAME={mount};
})();
