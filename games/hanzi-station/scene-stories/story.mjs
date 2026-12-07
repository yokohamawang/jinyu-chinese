import catalog from './questions.mjs?v=301.597';
const $=id=>document.getElementById(id);
const param=new URLSearchParams(location.search).get('station')||'';
const station=/^\d{2}-\d{2}$/.test(param)?catalog[param]:null;
const chapters={
 '03':['小音の時刻シアター','時計と街の一日','time','../week-calendar/painting.webp','../cable-trip/finished.webp'],
 '04':['小音のまちマップ','切符を手に、街へ出よう','../cable-trip/greet.webp','../cable-trip/tools.webp','../cable-trip/finished.webp'],
 '05':['小音の買いもの通り','店先で、ほしいものを伝える','../snack-shop/greet.webp','../snack-shop/tools.webp','../snack-shop/painting.webp'],
 '06':['小音の放課後教室','学校で使える中国語','../classroom-stage/classroom.webp','../classroom-stage/globe.webp','../classroom-stage/birthday.webp'],
 '07':['小音の忘れものカウンター','持ちものを見つけて話そう','../photo-studio/friend.webp','../cable-trip/tools.webp','../photo-studio/dad.webp'],
 '08':['小音の一日フィルム','ふだんの行動をことばに','../week-calendar/tools.webp','../snack-shop/painting.webp','../week-calendar/painting.webp'],
 '09':['小音と空のことば','天気と気持ちを伝えよう','../rain-relay/lane.webp','../rain-relay/clearing.webp','../lantern-meet/night.webp'],
 '10':['小音のセリフ工房','ひとことずつ、文をつないで','../mural/greet.webp','../mural/tools.webp','../mural/finished.webp'],
 '11':['小音のことばスタジオ','疑問・助詞・量詞を使ってみよう','../cable-trip/tools.webp','../snack-shop/greet.webp','../mural/painting.webp']
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
if(!station){
 $('title').textContent='この駅は見つかりませんでした';
 $('intro-title').textContent='学習ロードから駅を選んでください。';$('start').hidden=true;
} else main(station,chapters[param.slice(0,2)]);
function main({chars,questions},[title,setting,...art]){
 const scene=$('scene'),img=$('art'),audio=$('voice'),opts=$('options'),target=$('prompt');
 const loaded=art.map(src=>{const i=new Image();i.src=src==='time'?'time.webp':src;return i;});
 const samples=questions.map(q=>'./audio/'+q.audio+'.mp3?v=301.597');
 let generation=0,stopAudio=()=>{},slow=false,idx=0,phase='intro',progress=0,fellBack=false,miss=0,run=0;
 const punc=s=>!/[\p{Script=Han}]/u.test(s);
 $('title').textContent=title;$('intro-title').textContent=chars.join('・')+'の駅';$('setting').textContent=setting;document.title=title+' | KoePanda';
 $('stamp').textContent=chars.join(' · ');img.src=loaded[0].src;
 document.querySelector('main').dataset.chapter=param.slice(0,2);
 const film=questions.map(()=>document.createElement('i'));$('film').replaceChildren(...film);
 const spoken=(src,rate)=>new Promise(resolve=>{
  stopAudio();
  let done=false,timer=0;
  const complete=ok=>{if(done)return;done=true;clearTimeout(timer);audio.removeEventListener('ended',ended);audio.removeEventListener('error',error);stopAudio=()=>{};if(!ok)audio.pause();resolve(ok);};
  const ended=()=>complete(true),error=()=>complete(false);
  stopAudio=error;
  audio.addEventListener('ended',ended);audio.addEventListener('error',error);
  timer=setTimeout(error,11000);
  try {
   const href=new URL(src,location.href).href;
   if(audio.src!==href)audio.src=href;
   audio.currentTime=0;audio.preservesPitch=true;audio.webkitPreservesPitch=true;audio.playbackRate=rate;
   audio.play().catch(error);
  } catch {error();}
 });
 const arranging=()=>idx===2;
 function msg(s,bad=false){$('status').textContent=s;$('status').classList.toggle('bad',bad);}
 function ruby(text,py){
  const g=document.createElement('span');g.className='group';g.lang='zh-Hans';
  Array.from(text).forEach((ch,i)=>{
   if(!py[i]){g.append(document.createTextNode(ch));return;}
   const r=document.createElement('ruby'),t=document.createElement('rt');r.append(document.createTextNode(ch));t.textContent=py[i];r.append(t);g.append(r);
  });return g;
 }
 function blank(len=2){const x=document.createElement('span');x.className='blank';x.style.setProperty('--w',Math.min(101,28*len)+'px');x.textContent='＋';x.setAttribute('aria-label','空欄');return x;}
 function parts(q){
  const exact=[
    [q.before,q.py.slice(0,q.before.length)],
    [q.target,q.py.slice(q.before.length,q.before.length+q.target.length)],
    [q.after,q.py.slice(q.before.length+q.target.length)]
  ].filter(a=>a[0]);
  for(let i=exact.length-1;i>=0;i--)if(i&&punc(exact[i][0])){exact[i-1][0]+=exact[i][0];exact[i-1][1]=exact[i-1][1].concat(exact[i][1]);exact.splice(i,1);}
  return exact;
 }
 function full(q){
  const r=ruby(q.line,q.py);r.classList.add('solved');r.style.whiteSpace='normal';r.style.flexWrap='wrap';return r;
 }
 function chipParts(text,py){return text.length>7?[[text.slice(0,5),py.slice(0,5)],[text.slice(5),py.slice(5)]]:[[text,py]];}
 function paint(q){
  if(arranging()){
   const line=parts(q);
   target.replaceChildren(...line.map(([t,py],i)=>i<progress?ruby(t,py):blank(Math.min(3,t.length))));
  }else{
   const left=chipParts(q.before,q.py.slice(0,q.before.length)),right=chipParts(q.after,q.py.slice(q.before.length+q.target.length));
   target.replaceChildren(...left.filter(([t])=>t).map(([t,p])=>ruby(t,p)),blank(q.target.length),...right.filter(([t])=>t).map(([t,p])=>ruby(t,p)));
  }
 }
 function showing(q){
  const arr=arranging()?parts(q):[[q.target,q.py.slice(q.before.length,q.before.length+q.target.length)],...q.distractors];
  if(arranging()&&arr.length<3)arr.push(q.distractors.find(([t])=>!arr.some(([v])=>v===t))||q.distractors[0]);
  const shift=(run+idx)%arr.length;
  return arr.slice(shift+1).concat(arr.slice(0,shift+1));
 }
 function fly(button,box){
   if(reduce||!box||!button.animate)return;
   const a=button.getBoundingClientRect(),z=box.getBoundingClientRect(),n=document.createElement('span');n.className='fly';n.setAttribute('aria-hidden','true');n.textContent=button.dataset.word;
   n.style.left=a.left+'px';n.style.top=a.top+'px';document.body.append(n);
   n.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(z.left-a.left)+'px,'+(z.top-a.top)+'px) scale(.8)',opacity:.1}],{duration:285,easing:'cubic-bezier(.16,.67,.38,1)'}).finished.then(()=>n.remove(),()=>n.remove());
 }
 async function hintVoice(){
   if(phase!=='question')return;
   let tag=++generation;$('replay').setAttribute('aria-busy','true');
   const ok=await spoken(samples[idx],slow ? .78 : 1);
   if(tag!==generation)return;
   $('replay').removeAttribute('aria-busy');
   if(!ok)msg('音が出ないときは、もう一度。空欄の前後もヒントになります。',true);
   else if(!$('status').classList.contains('bad'))msg(arranging()?'左から順番に入れよう。':'聞こえたことばを一つ選ぼう。');
 }
 function render(){
  if(idx>=questions.length){finish();return;}
  generation++;stopAudio();progress=0;miss=0;phase='question';scene.classList.remove('hit');scene.dataset.act=idx;
  img.src=loaded[idx].src;
  $('intro').hidden=true;$('game').hidden=false;$('done').hidden=true;
  $('counter').textContent=String(idx+1).padStart(2,'0')+' / 03';
  $('tip').textContent=arranging()?'聞こえた順に、文をつなごう。':'聞いて、空欄にことばを入れよう。';
  $('replay').disabled=false;$('slow').disabled=false;
  const q=questions[idx];paint(q);msg('よく聞こう。');
  const arr=showing(q);opts.style.setProperty('--count',arr.length);
  opts.replaceChildren(...arr.map(([t,py])=>{
   const b=document.createElement('button');b.type='button';b.className='choice';b.dataset.word=t;b.setAttribute('aria-label',t);b.append(ruby(t,py));b.onclick=()=>select(b,q);
   return b;
  }));
  hintVoice();
 }
 async function select(button,q){
  if(phase!=='question'||button.disabled)return;
  const expected=arranging()?parts(q)[progress]?.[0]:q.target;
  if(button.dataset.word!==expected){
   miss++;button.classList.remove('wrong');void button.offsetWidth;button.classList.add('wrong');
   msg(miss>1?'文の最初からもう一度聞いてみよう。':'おしい。もう一度聞いてみよう。',true);
   hintVoice();return;
  }
  fly(button,target.querySelector('.blank'));button.disabled=true;button.classList.add('ok');
  if(arranging()&&++progress<parts(q).length){button.classList.add('used');paint(q);msg('いいね。次のことばを入れよう。');return;}
  phase='answer';const tag=++generation;
  [...opts.children].forEach(el=>el.disabled=true);$('replay').disabled=true;$('slow').disabled=true;$('replay').removeAttribute('aria-busy');
  target.replaceChildren(full(q));msg(q.meaning);
  const stamp=film[idx];stamp.classList.add('filled');stamp.textContent='✓';stamp.title=q.target;scene.classList.add('hit');
  const [ok]=await Promise.all([spoken(samples[idx],slow ? .78 : 1),wait(2600)]);
  if(tag!==generation)return;
  if(!ok)fellBack=true;
  idx++;render();
 }
 function finish(){
  generation++;stopAudio();phase='done';$('game').hidden=true;$('done').hidden=false;
  $('recap').replaceChildren(...questions.map((q,i)=>{
   const row=document.createElement('div');row.className='recap';const text=document.createElement('div'),cn=document.createElement('strong'),j=document.createElement('small');cn.lang='zh-Hans';cn.textContent=q.line;j.textContent=q.meaning;text.append(cn,j);
   const b=document.createElement('button');b.textContent='♪ 聞く';b.setAttribute('aria-label',q.line+'を聞く');b.onclick=async()=>{const ok=await spoken(samples[i],slow ? .78 : 1);if(!ok&&phase==='done'){const title=$('done').querySelector('h2');title.textContent='音が出ないときは、もう一度押してね。';}};
   row.append(text,b);return row;
  }));
  if(fellBack)$('done').querySelector('h2').textContent='三つの場面を確認して聞き直そう。';
 }
 function begin(){idx=0;run++;fellBack=false;$('done').querySelector('h2').textContent='三つの場面がつながったよ！';film.forEach(i=>{i.classList.remove('filled');i.textContent='';i.removeAttribute('title');});render();}
 $('start').onclick=$('restart').onclick=begin;
 $('replay').onclick=hintVoice;
 $('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',String(slow));hintVoice();};
 addEventListener('pagehide',()=>{generation++;stopAudio();audio.pause();});
}
