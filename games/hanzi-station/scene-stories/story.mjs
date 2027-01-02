import catalog from './questions.mjs?v=301.929';
const updatedVoice = new Set(["04-04-3", "04-05-3", "09-04-3", "10-05-3"]);
const $=id=>document.getElementById(id);
const param=new URLSearchParams(location.search).get('station')||'';
const station=/^\d{2}-\d{2}$/.test(param)?catalog[param]:null;
const chapters={"03":"小音の時計とカレンダー","04":"小音のまち歩き","05":"小音の買いもの通り","06":"小音の学校生活","07":"小音の暮らし","08":"小音の一日フィルム","09":"小音のひとこと日記","10":"小音のセリフ工房","11":"小音のことばスタジオ"};
const atlasIndex=Object.keys(catalog).indexOf(param);
const clocks={'03-07-3':[10.5,20.5,15.5,3,0],'03-08-2':[50.5,31.4,31.5,5,0],'04-03-3':[89.6,23.2,18.4,9,0],'04-05-3':[88.4,13.9,13.4,7,0],'03-12-3':[79.1,30.2,29.9,9,10],'03-13-2':[49.9,23.4,24.6,3,0],'08-02-2':[69.1,21,20.2,6,0]};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
if(!station){
 $('title').textContent='この駅は見つかりませんでした';
 $('intro-title').textContent='学習ロードから駅を選んでください。';$('start').hidden=true;
} else main(station,chapters[param.slice(0,2)]);
function main({chars,questions},title){
 const scene=$('scene'),img=$('art'),audio=$('voice'),opts=$('options'),target=$('prompt');
 const atlasFile=String(Math.floor(atlasIndex/4)+1).padStart(2,'0');
 const setFrame=i=>{
   scene.style.setProperty('--art-x',String(i));
   $('setting').textContent='場面 '+String(i+1).padStart(2,'0');
   const clock=$('scene-clock'), data=clocks[questions[i].audio];
   clock.hidden=!data;
   if(data){
     const [x,y,d,h,m]=data;
     clock.style.cssText='left:'+x+'%;top:'+y+'%;width:'+d+'%';
     const ticks=Array.from({length:12},(_,n)=>'<path d="M50 14v'+(n%3===0?8:4)+'" transform="rotate('+(n*30)+' 50 50)"/>').join('');
     clock.innerHTML='<svg width="100%" height="100%" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#553018"/><circle cx="50" cy="50" r="46" fill="#c88c49"/><circle cx="50" cy="50" r="41" fill="#f6e5bc"/><g stroke="#6c4626" stroke-width="2.1" stroke-linecap="round">'+ticks+'</g><g stroke="#432c1c" stroke-linecap="round"><path d="M50 50V29" stroke-width="5" transform="rotate('+(h*30+m/2)+' 50 50)"/><path d="M50 50V19" stroke-width="3" transform="rotate('+(m*6)+' 50 50)"/></g><circle cx="50" cy="50" r="3.4" fill="#432c1c"/></svg>';
   }

 };
 scene.style.setProperty('--art-y',String(atlasIndex%4));
 img.addEventListener('load',()=>{img.hidden=false;});
 img.addEventListener('error',()=>{img.hidden=true;});
 img.src='./scenes/reel-'+atlasFile+'.webp?v=301.598';
 const samples=questions.map(q=>'./audio/'+q.audio+'.mp3?v='+(updatedVoice.has(q.audio)?'301.599':'301.597'));
 let generation=0,stopAudio=()=>{},slow=false,idx=0,phase='intro',progress=0,fellBack=false,miss=0,run=0;
 const punc=s=>!/[\p{Script=Han}]/u.test(s);
 $('title').textContent=title;$('intro-title').textContent=chars.join('・')+'の駅';setFrame(0);document.title=title+' | KoePanda';
 $('stamp').textContent=chars.join(' · ');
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
  const chars=Array.from(text);
  for(let i=0;i<chars.length;i++){
   let ch=chars[i],reading=py[i];
   if(reading&&chars[i+1]==='儿'&&py[i+1]===''&&reading.endsWith('r')){ch+='儿';i++;}
   if(!reading){g.append(document.createTextNode(ch));continue;}
   const r=document.createElement('ruby'),t=document.createElement('rt');r.append(document.createTextNode(ch));t.textContent=reading;r.append(t);g.append(r);
  }return g;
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
 function chipParts(text,py){if(text.length<=7)return [[text,py]];const cut=text[5]==='儿'&&py[5]===''&&py[4]?.endsWith('r')?6:5;return [[text.slice(0,cut),py.slice(0,cut)],[text.slice(cut),py.slice(cut)]];}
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
  setFrame(idx);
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
   const b=document.createElement('button');b.textContent='♪ 聞く';b.setAttribute('aria-label',q.line+'を聞く');b.onclick=async()=>{setFrame(i);const ok=await spoken(samples[i],slow ? .78 : 1);if(!ok&&phase==='done'){const title=$('done').querySelector('h2');title.textContent='音が出ないときは、もう一度押してね。';}};
   row.append(text,b);return row;
  }));
  if(fellBack)$('done').querySelector('h2').textContent='三つの場面を確認して聞き直そう。';
 }
 function begin(){idx=0;run++;fellBack=false;$('done').querySelector('h2').textContent='三つの場面を練習できたよ！';film.forEach(i=>{i.classList.remove('filled');i.textContent='';i.removeAttribute('title');});render();}
 $('start').onclick=$('restart').onclick=begin;
 $('replay').onclick=hintVoice;
 $('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',String(slow));hintVoice();};
 addEventListener('pagehide',()=>{generation++;stopAudio();audio.pause();});
}
