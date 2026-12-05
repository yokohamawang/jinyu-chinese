import {deck,groups,sections,sameAnswer} from './bank.mjs?v=301.550';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], audio=$('#voice'),confirm=$('#confirm'),exit=$('#exit');
const embedded=window.parent!==window;
let runNo=-1,index=0,session=[],attempts=[],selected=null,heard=false,playing=false,epoch=0,mediaTimer=0,review=false,mode='intro',locked=false,saved=new Map(),editing=false,options=[],leavingRoad=false;
const fmt=n=>String(n).padStart(2,'0');
function stop(){epoch++;clearTimeout(mediaTimer);audio.pause();audio.onended=null;audio.onerror=null;playing=false;}
function tell(data){if(embedded)window.parent.postMessage(data,location.origin);}
function scrollTop(){if(embedded)tell({type:'kp-master-top'});else window.scrollTo(0,0);}
function say(x){$('#status').textContent=x;}
function show(next){mode=next;$('#app').dataset.mode=next;for(const x of ['intro','run','check','record'])$('#'+x).hidden=next!==x;const work=next==='run'||next==='check';$('#close-run').hidden=!work;$('#header-tag').hidden=work;$('#header-tag').textContent=next==='record'?'RESULT':'FINAL';}
function play(url,{finished=null,replay=false}={}){
 stop();const ticket=epoch;playing=true;
 if(!replay){$('#audio').textContent='再生中…';$('#audio').disabled=true;sync();}
 audio.onended=()=>{
  if(ticket!==epoch)return;clearTimeout(mediaTimer);playing=false;
  if(!replay){heard=true;$('#audio').textContent='▶ もう一度聞く';$('#audio').disabled=false;sync();}
  if(finished)finished();
 };
 const fail=()=>{if(ticket!==epoch)return;stop();if(!replay){$('#audio').textContent='▶ もう一度聞く';$('#audio').disabled=false;say('音が再生されませんでした。もう一度押してください。');sync();}else if(finished)finished();};
 audio.onerror=fail;mediaTimer=setTimeout(fail,6500);audio.src=url;
 try{audio.play().catch(fail)}catch(_){fail();}
}
function fmtStage(q){
 const n=$('#stages');n.replaceChildren();
 sections.forEach((s,j)=>{const x=document.createElement('span');x.textContent=(j+1)+' '+['聞き分け','組み立て','つづり'][j];if(j===q.sec){x.className='active';x.setAttribute('aria-current','step');}else if(j<q.sec&&!review)x.className='passed';n.append(x)});
 $('#count').textContent=fmt(index+1)+' / '+fmt(session.length);$('#bar').style.width=((review?index:saved.size)/session.length*100)+'%';
}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function sync(){
 const q=session[index];if(!q)return;
 const ready=heard&&!playing&&!locked;
 const ans=selected;
 all('#options button').forEach(b=>{
   const used=q.parts&&ans.includes(b.dataset.choice);b.disabled=!ready||!!used;
   b.classList.toggle('used',!!used);b.setAttribute('aria-pressed',String(!q.parts&&ans===b.dataset.choice));
 });
 $('#slots').hidden=!q.parts;
 if(q.parts){
  const s=$('#slots');s.replaceChildren();q.parts.forEach((_,i)=>{const x=document.createElement('span');x.textContent=ans[i]||String(i+1);x.className=ans[i]?'filled':'';s.append(x);});
 }
 $('#undo').hidden=!q.parts;$('#undo').disabled=!ready||!q.parts||!ans.length;
 confirm.disabled=!ready||(q.parts?ans.length!==q.parts.length:ans===null);
}
function choose(v){
 if(locked||playing||!heard)return;const q=session[index];
 if(q.parts){if(selected.length>=q.parts.length||selected.includes(v))return;selected.push(v);}else selected=v;
 sync();say(q.parts?(selected.length===q.parts.length?'組み立てた音を確認しよう。':'左から順に選ぼう。'):'選択しました。');
}
function draw(){
 stop();locked=false;const q=session[index];fmtStage(q);const previous=saved.get(index);selected=q.parts?(Array.isArray(previous)?[...previous]:[]):(previous??null);heard=!q.audio||saved.has(index);
 $('#kind').textContent=(review?'復習 / ':'')+q.name;$('#prompt').textContent=q.prompt;
 $('#audio').hidden=!q.audio;$('#audio').disabled=false;$('#audio').textContent='▶ ことばを聞く';
 say(saved.has(index)?'記録済みの回答です。ここで変更できます。':q.audio?'先に録音を聞こう。':'選んだ後で回答を記録します。');
 $('#see-check').hidden=review;
 confirm.innerHTML=(review?'答えを確認する':editing?'保存して見直す':index===session.length-1?'保存して見直す':'回答を記録する')+' <span>›</span>';
 const grid=$('#options');grid.replaceChildren();for(const v of options[index]){const b=document.createElement('button');b.textContent=v;b.dataset.choice=v;if(v.length>6)b.className='long';b.addEventListener('click',()=>choose(v));grid.append(b);}
 sync();
}
function begin(pick=null){
 stop();review=!!pick;
 session=pick||deck(++runNo);index=0;attempts=[];saved=new Map();options=session.map(q=>shuffle(q.opts));editing=false;show('run');draw();scrollTop();
}
function send(){
 if(confirm.disabled||locked||mode!=='run')return;
 const q=session[index],v=q.parts?[...selected]:selected;
 locked=true;stop();sync();
 if(review){
  const ok=sameAnswer(q,v);attempts.push({q,v,ok});
  say(ok?'正解！ '+q.note:'正解は「'+q.ans+'」。'+q.note);
  $('#bar').style.width=((index+1)/session.length*100)+'%';
  const ticket=epoch;setTimeout(()=>{if(ticket!==epoch||mode!=='run')return;if(++index<session.length)draw();else finish()},1450);
  return;
 }
 saved.set(index,v);
 say('回答を記録しました。');
 $('#bar').style.width=(saved.size/session.length*100)+'%';
 const ticket=epoch;setTimeout(()=>{
   if(ticket!==epoch||mode!=='run')return;
   if(editing||index===session.length-1)check();
   else{index++;draw();scrollTop();}
 },260);
}
function check(){
 if(review||!session.length)return;
 stop();locked=false;show('check');
 const grid=$('#check-grid');grid.replaceChildren();
 session.forEach((q,i)=>{
  const b=document.createElement('button'),number=document.createElement('b'),flag=document.createElement('small');
  number.textContent=fmt(i+1);const done=saved.has(i);
  flag.textContent=done?'回答済み':'未回答';
  b.dataset.jump=i;b.className=done?'answered':'unanswered';b.append(number,flag);
  b.addEventListener('click',()=>{index=i;editing=true;show('run');draw();scrollTop();});
  grid.append(b);
 });
 const missing=session.length-saved.size;
 $('#check-count').textContent=saved.size+' / '+session.length+' 回答済み';
 $('#check-note').textContent=missing?'未回答が '+missing+' 問あります。':'提出すると、回答の変更はできません。';
 $('#submit-exam').disabled=!!missing;
 scrollTop();
}
function finish(){
 stop();const isReview=review,result=attempts;
 const points=result.filter(x=>x.ok).length,perfect=points===result.length,miss=result.filter(x=>!x.ok);
 show('record');$('.result-ticket').classList.toggle('crowned',perfect&&!isReview);
 $('#seal').textContent=isReview?'PRACTICE COMPLETE':'MISSION COMPLETE';
 $('#result-title').textContent=isReview?'復習おつかれさま！':perfect?'ピンインマスター！':'チャレンジ完了！';
 $('#score').textContent=points+' / '+result.length;
 $('#result-note').textContent=isReview?'再チャレンジで力を確かめよう。':perfect?'全問正解。修了チャレンジをクリア！':'答えを見直して、次につなげよう。';
 $('#retry').innerHTML='別の問題で再チャレンジ <span>›</span>';
 const stat=$('#stats');stat.replaceChildren();
 for(const [i,n] of sections.entries()){const hits=result.filter(x=>x.q.sec===i);if(!hits.length)continue;const d=document.createElement('div'),b=document.createElement('b');b.textContent=hits.filter(x=>x.ok).length+' / '+hits.length;d.append(b,n);stat.append(d);}
 $('#weak-wrap').hidden=!miss.length;
 const root=$('#mistakes');root.replaceChildren();
 for(const {q,v} of miss){
  const d=document.createElement('details');const s=document.createElement('summary');s.textContent=q.name+'：'+q.ans;
  const note=document.createElement('p');note.textContent='あなたの回答：'+(Array.isArray(v)?v.join(' ＋ '):v)+'。 '+q.note;
  d.append(s,note);
  if(q.audio){const b=document.createElement('button');b.textContent='▶ 音を確かめる';b.onclick=()=>{if(playing)stop();play(q.audio,{replay:true});};d.append(b);}
  root.append(d);
 }
 if(miss.length&&!isReview){
  const b=document.createElement('button');b.className='gold';b.textContent='まちがえた分野を練習する';
  b.onclick=()=>{const replacements=deck(runNo+1);const targets=miss.slice(0,4).map(m=>replacements[m.q.group]);begin(targets);};root.append(b);
 }
 $('#reward').hidden=!embedded||isReview||perfect;
 if(embedded&&!isReview){
  tell({type:'kp-master-score',score:points,total:result.length});
  if(miss.length){
   const b=document.createElement('button');b.type='button';b.textContent='総合練習で重点復習する';
   b.onclick=()=>tell({type:'kp-master-focus',keys:miss.map(m=>m.q.key)});root.append(b);
  }
 }
 scrollTop();
}
$('#start').addEventListener('click',()=>begin());
$('#see-check').addEventListener('click',()=>{if(mode==='run'&&!locked)check();});
$('#resume').addEventListener('click',()=>{if(mode!=='check')return;editing=false;show('run');draw();scrollTop();});
$('#submit-exam').addEventListener('click',()=>{
 if(review||mode!=='check'||saved.size!==session.length)return;
 attempts=session.map((q,i)=>{const v=saved.get(i);return {q,v,ok:sameAnswer(q,v)}});
 finish();
});
$('#retry').addEventListener('click',()=>begin());
$('#back').addEventListener('click',()=>{stop();show('intro');scrollTop();});
$('#audio').addEventListener('click',()=>{const q=session[index];if(q.audio&&!locked)play(q.audio);});
confirm.addEventListener('click',send);
$('#undo').addEventListener('click',()=>{const q=session[index];if(q?.parts&&!locked){selected.pop();sync();}});
function askExit(toRoad=false){
 if(mode!=='run'&&mode!=='check'){if(toRoad)tell({type:'kp-master-leave'});return;}
 if(exit.open){leavingRoad||=toRoad;return;}
 leavingRoad=toRoad;exit.showModal();scrollTop();
}
$('#reward').addEventListener('click',()=>{tell({type:'kp-master-reward'});$('#reward').hidden=true;});
if(embedded){
 const observer=new ResizeObserver(()=>tell({type:'kp-master-height',height:$('#app').getBoundingClientRect().height}));
 observer.observe($('#app'));
 addEventListener('message',e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==='kp-master-request-leave')askExit(true);});
}
$('#close-run').addEventListener('click',()=>askExit());
$('#stay').addEventListener('click',()=>exit.close());
$('#leave').addEventListener('click',()=>{exit.close();stop();if(leavingRoad)tell({type:'kp-master-leave'});else{show('intro');scrollTop();}});
addEventListener('pagehide',stop);show('intro');
