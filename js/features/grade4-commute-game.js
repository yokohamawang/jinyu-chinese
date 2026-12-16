/* Grade 4, lesson 5. A turn-based dispatch game; no account writes or real timer. */
(()=>{
'use strict';
const people=[
 ['小音','🐼','#28785d'],['小林','🦊','#b45832'],['ミミ','🐰','#7851a2'],['タオ','🐱','#32738c']
];
const art='./games/exam-support/grade4-first/';
const means={
 walk:{text:'走路',py:'zǒu lù',ja:'歩く',file:'routine-a'},
 bike:{text:'骑自行车',py:'qí zì xíng chē',ja:'自転車',file:'week-bike'},
 bus:{text:'坐公共汽车',py:'zuò gōng gòng qì chē',ja:'バス',file:'routine-b'}
};
const scenes=[
 {title:'晴れの朝、ふたりの通学',intro:'近い家と遠い家。バス券は1枚だけ。',tickets:1,bike:false,rain:[],jam:[],children:[[0,2,4],[0,5,5]],frame:'routine-walk-301.802.webp'},
 {title:'雨雲が来る前に',intro:'雨が降ると自転車で出発できません。先の天気も見ましょう。',tickets:1,bike:true,rain:[1,2,3],jam:[],children:[[0,6,4],[1,5,4],[2,2,7]],frame:'routine-window-301.802.webp'},
 {title:'雨と渋滞の通学路',intro:'バス券1枚、自転車1台。渋滞の時間はバスも遅れます。',tickets:1,bike:true,rain:[2,3],jam:[3,4],children:[[0,6,4],[0,2,4],[2,5,5],[3,2,7]],frame:'routine-bus-301.802.webp'},
 {title:'おまけ：早く来た雨雲',intro:'いつもと違う朝。予報と出発できる順番をもう一度見よう。',tickets:1,bike:true,rain:[1,2],jam:[1,2,3],children:[[0,2,5],[0,5,4],[2,6,7],[3,2,8]],frame:'routine-window-301.802.webp'}
];
const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const ruby=(text,py)=>window.KP_GRADE4_PINYIN?.rubyHTML(text,py)||esc(text);
const clock=t=>'8:'+String(t).padStart(2,'0');
const rainAt=(s,t)=>s.rain.includes(t),jamAt=(s,t)=>s.jam.includes(t);
const endTime=s=>Math.max(...s.children.map(([, ,end])=>end));
const fresh=s=>({time:0,tickets:s.tickets,riders:s.children.map(()=>null)});
const options=(s,m,i)=>{
 const d=s.children[i]?.[1]||1, rain=rainAt(s,m.time);
 return {
  walk:{duration:d+(rain?1:0),blocked:false,help:rain?'雨で＋1分':'券は不要'},
  bike:{duration:Math.ceil(d/2),blocked:!s.bike||rain||m.riders.some(r=>r?.via==='bike'&&r.arrive>m.time),help:rain?'雨で出発できない':m.riders.some(r=>r?.via==='bike'&&r.arrive>m.time)?'今は使用中':'1台を順番に使う'},
  bus:{duration:2+(jamAt(s,m.time)?2:0),blocked:!m.tickets,help:!m.tickets?'バス券がない':jamAt(s,m.time)?'渋滞で＋2分':'券を1枚使う'}
 };
};
const eligible=(s,m,i)=>s.children[i]&&!m.riders[i]&&s.children[i][0]<=m.time&&m.time<s.children[i][2];
const score=(s,m)=>s.children.filter(([, ,end],i)=>m.riders[i]&&m.riders[i].arrive<=end&&m.riders[i].arrive<=m.time).length;
const finished=(s,m)=>m.time>=endTime(s)||m.riders.every(r=>r&&r.arrive<=m.time);
function act(s,m,i,via){
 if(finished(s,m))return m;
 if(via==='wait')return {...m,time:m.time+1};
 if(!eligible(s,m,i)||!means[via])return m;
 const mode=options(s,m,i)[via];if(mode.blocked)return m;
 const riders=m.riders.slice();riders[i]={from:m.time,arrive:m.time+mode.duration,via};
 return {time:m.time+1,tickets:m.tickets-(via==='bus'?1:0),riders};
}
const symbols={
 walk:'<path d="M11 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-1 2 2 4 4 2m-6-6-3 5-4 1m7-6-1 8-4 5m4-5 4 2 2 4"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M8 19v2m8-2v2m-9-6h1m8 0h1M12 4v8"/>',
 bike:'<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="m5.5 17.5 4-7 4 7H5.5m8 0 2.5-10h2m-9.5 3h5.5"/>'
};
const icon=via=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[via]+'</svg>';
function mount(root){
 let level=0,model=fresh(scenes[0]),chosen=0,prior=null,log='',last=null,sound=null,busy=false,timer;
 const button=(id,text,attrs='')=>'<button type="button" data-cm="'+id+'" '+attrs+'>'+text+'</button>';
 const stopSound=()=>{if(sound){const was=sound;sound=null;was.pause();}};
 const finishCleanup=()=>{clearTimeout(timer);stopSound();};
 window.addEventListener('pagehide',finishCleanup,{once:true});
 const reset=(to=level)=>{finishCleanup();level=to;model=fresh(scenes[level]);chosen=0;prior=null;log='';last=null;busy=false;draw();};
 function draw(focus){
  if(!root.isConnected)return;
  const s=scenes[level],m=model,max=endTime(s),ended=finished(s,m),total=score(s,m),won=ended&&total===s.children.length;
  const selected=eligible(s,m,chosen)?chosen:s.children.findIndex((_,i)=>eligible(s,m,i));
  chosen=selected;
  const rain=rainAt(s,m.time),jam=jamAt(s,m.time);
  root.dataset.level=String(level+1);root.dataset.minute=String(m.time);
  root.innerHTML='<div class="cm-top"><div><small>おまけゲーム ・ '+(level===3?'特別ステージ':(level+1)+' / 3')+'</small><h2>小音の通学作戦</h2></div>'+button('reset','やり直す','class="cm-quiet"')+'</div>'+
   '<div class="cm-story"><img src="'+art+(won?'class.webp':last?.frame||s.frame)+'" alt="" width="830" height="465"><div><b>'+esc(won?'みんな、学校に着いた！':s.title)+'</b><small>'+esc(won?'会話のつづき：教室で会えたね。':s.intro)+'</small></div></div>'+
   '<div class="cm-clock"><b class="cm-time">'+clock(m.time)+'</b><span>'+(rain?'🌧️ 雨':'☀️ 晴れ')+(jam?' ・ 渋滞':'')+'</span><span class="cm-pass">券 '+m.tickets+'枚</span></div>'+
   '<div class="cm-forecast" aria-label="時刻ごとの天気">'+Array.from({length:max+1},(_,t)=>'<span class="'+(t===m.time?'is-now':'')+'" title="'+clock(t)+' '+(rainAt(s,t)?'雨':'晴れ')+(jamAt(s,t)?' 渋滞':'')+'"><small>'+clock(t)+'</small>'+(rainAt(s,t)?'🌧️':'☀️')+(jamAt(s,t)?'<i aria-label="渋滞">!</i>':'')+'</span>').join('')+'</div>'+
   '<div class="cm-board" aria-label="通学のようす"><div class="cm-board-label"><b>家から学校へ</b><span>'+total+' / '+s.children.length+'人 到着</span></div>'+
   s.children.map(([ready,distance,limit],i)=>{
    const [name,face,color]=people[i],r=m.riders[i],done=r&&r.arrive<=m.time,onTime=done&&r.arrive<=limit;
    const late=done&&!onTime||!r&&m.time>=limit;
    const pos=r?Math.min(1,(m.time-r.from)/(r.arrive-r.from)):0;
    const old=prior?.model?.riders[i];
    const prev=old?Math.min(1,(prior.model.time-old.from)/(old.arrive-old.from)):0;
    const available=!ended&&eligible(s,m,i);
    const status=done?(onTime?'到着！':'遅刻') : r?'到着 '+clock(r.arrive):late?'間に合わない':ready>m.time?clock(ready)+'に出発可':'締切 '+clock(limit);
    return '<div class="cm-lane'+(selected===i?' is-selected':'')+(onTime?' is-arrived':'')+'" data-rider="'+i+'">'+
     button('rider-'+i,'<span aria-hidden="true">'+face+'</span><b>'+name+'</b>','aria-pressed="'+(selected===i)+'"'+(available?'':' disabled'))+
     '<div class="cm-road"><span class="cm-moving'+(busy&&pos>prev?' is-moving':'')+'" style="--start:'+prev+';--pos:'+pos+';--rider:'+color+'" aria-hidden="true">'+(r?icon(r.via):face)+'</span><span class="cm-goal" aria-hidden="true">🏫</span></div>'+
     '<small class="cm-rider-status">'+status+'</small></div>';
   }).join('')+'</div>';
  if(!ended){
    const o=options(s,m,selected);
    root.innerHTML+='<div class="cm-palette"><b>'+(selected<0?'移動中の仲間を見守ろう':people[selected][0]+'に中国語で指示を出そう')+'</b>'+
     Object.entries(means).filter(([id])=>id!=='bike'||s.bike).map(([id,row])=>{
      const v=o[id], projected=m.time+v.duration, danger=selected>=0&&projected>s.children[selected][2];
      return button('send-'+id,'<span class="cm-transport-icon">'+icon(id)+'</span><span><span lang="zh-Hans">'+ruby(row.text,row.py)+'</span><small>'+v.help+'</small></span><span class="cm-arrive'+(danger&&!v.blocked?' is-late':'')+'">'+(v.blocked?'—':v.duration+'分')+'</span>',(selected<0||v.blocked||busy?'disabled ':'')+'data-via="'+id+'"');
     }).join('')+'</div>';
  }
  if(last){
   root.innerHTML+='<div class="cm-caption"><span lang="zh-Hans">'+ruby(last.text,last.py)+'</span>'+button('audio','▶ 例文を聞く','class="cm-quiet"')+'</div>';
  }
  if(ended){
   const early=s.children.every(([, ,end],i)=>m.riders[i]&&m.riders[i].arrive<end);
   root.innerHTML+='<div class="cm-result'+(won?' is-won':'')+'"><b>'+(won?(early?'★★★　余裕で全員到着！':'★★　全員到着！'):(total+'/'+s.children.length+'人が間に合った'))+'</b><p>'+(won?'物語のひとコマをクリア！':'出す順番や、バス券を使う人を変えてみよう。1手戻すこともできます。')+'</p>'+
    (won&&level<3?button('next',level===2?'特別ステージへ':'次の朝へ ›','class="cm-solid"'):'')+'</div>';
  }
  root.innerHTML+='<div class="cm-controls">'+(!ended?button('wait','1分進める','class="cm-quiet"'+(busy?' disabled':'')):'')+button('undo','1手戻す','class="cm-quiet"'+(!prior||busy?' disabled':''))+'</div>'+
   '<p class="cm-log" role="status">'+esc(log||'押すたびに1分進みます。急いで操作する必要はありません。')+'</p>';
  if(focus)root.querySelector('[data-cm="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
 }
 root.classList.add('cm-game');
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-cm]');if(!el||el.disabled)return;
  const a=el.dataset.cm,s=scenes[level];
  if(a==='reset')return reset();
  if(a==='next'&&finished(s,model)&&score(s,model)===s.children.length&&level<3)return reset(level+1);
  if(a==='audio'&&last){
   if(sound){stopSound();return;}
   if(!last.file)return;const n=new Audio('./assets/audio/course-lessons/g4-daily-'+last.file+'-301.802.mp3');sound=n;
   n.onended=()=>{if(sound===n)sound=null;};
   const failed=()=>{if(sound===n){sound=null;log='音声を再生できませんでした。';draw();}};
   n.onerror=failed;try{n.play().catch(failed);}catch(_){failed();} return;
  }
  if(busy)return;
  if(a.startsWith('rider-')){chosen=Number(a.slice(6));draw(a);return;}
  if(a==='undo'&&prior){
   ({model,chosen,last,log}=prior);prior=null;stopSound();draw('undo');return;
  }
  if(a==='wait'||a.startsWith('send-')){
   const via=a==='wait'?'wait':a.slice(5),next=act(s,model,chosen,via);if(next===model)return;
   prior={model,chosen,last,log};model=next;
   if(via!=='wait'){
    const row=means[via],read={
      walk:{text:'我走路去学校。',file:'walk-school'},
      bike:{text:'我会骑自行车。',file:'week-bike'},
      bus:{text:'下雨的时候，我坐公共汽车。',file:'routine-b'}
    };
    const wet=rainAt(s,prior.model.time);
    const frame=via==='bike'?'routine-bike-301.802.webp':via==='bus'&&wet?'routine-bus-301.802.webp':via==='walk'&&!wet?'routine-walk-301.802.webp':null;
    last={...read[via],frame};log=people[chosen][0]+'が出発。到着予定 '+clock(model.riders[chosen].arrive)+'。';
   }else log=clock(model.time)+'になりました。';
   if(finished(s,model))log=score(s,model)+'人が時間どおりに到着しました。';
   stopSound();busy=true;draw();
   timer=setTimeout(()=>{busy=false;if(!root.isConnected)return;root.querySelectorAll('.cm-moving').forEach(n=>n.classList.remove('is-moving'));draw(a==='wait'?'wait':null);},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:340);
  }
 });
 draw();
}
if(typeof window!=='undefined')window.KP_G4_COMMUTE_GAME={mount};
if(typeof module!=='undefined'&&module.exports)module.exports={scenes,fresh,act,score,eligible,options,finished};
})();
