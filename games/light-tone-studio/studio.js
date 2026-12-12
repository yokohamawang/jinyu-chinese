'use strict';
const words={
 mama:{han:'妈妈',py:['mā','ma'],gloss:'お母さん',cut:[.20,.56,.92],light:true,note:'後ろの ma は軽声。前の音に短く、軽く続きます。'},
 baba:{han:'爸爸',py:['bà','ba'],gloss:'お父さん',cut:[.24,.49,.69],light:true,note:'後ろの ba が軽声。軽声の高さは前の音によって変わります。'},
 gege:{han:'哥哥',py:['gē','ge'],gloss:'お兄さん',cut:[.53,1.09,1.35],light:true,note:'後ろの ge は軽声。二つの音節をひと続きで聞こう。'},
 pengyou:{han:'朋友',py:['péng','you'],gloss:'友だち',cut:[.20,.60,1.12],light:true,note:'後ろの you が軽声。同じ漢字の繰り返しでなくても軽声はあります。'},
 xuexi:{han:'学习',py:['xué','xí'],gloss:'勉強する',cut:[.17,.68,1.05],light:false,note:'xué も xí も声調を持っています。軽声はありません。'},
 xuexiao:{han:'学校',py:['xué','xiào'],gloss:'学校',cut:[.16,.72,1.13],light:false,note:'xiào は第四声。語の後ろでも、軽声とは限りません。'}
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], root=$('#studio'), gear=$('.instrument'), answers=$$('[data-guess]'), syl=[$('#s1'),$('#s2')];
const audio=$('#voice'),correction=$('#correction'), correctionListen=$('#correction-listen');
audio.playsInline=true;
const sandhiCard=$('#sandhi-card'), sandhiStatus=$('#sandhi-status');
const sandhiClips={
 solo:'../exam-support/pre4-name-lesson/pinyin-human/clean615/ni3.mp3',
 pair:'../hanzi-station/post/audio/sentences-zh/nihao.mp3'
};
let comparing=false;
const namespace='http://www.w3.org/2000/svg';
function art(container,name,attrs){const x=document.createElementNS(namespace,name);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);$(container).append(x);return x;}
for(const cx of [105,315])for(const r of [36,52,68])art('#loops','circle',{cx,cy:90,r,class:'loop'});
const bars=Array.from({length:50},(_,i)=>{const x=12+i*8.04,len=3+Math.abs(Math.sin(i*.71)*Math.cos(i*.21))*25;return art('#bars','line',{x1:x,x2:x,y1:90-len,y2:90+len,class:'bar'});});
const examples=['mama','baba','xuexi'];
const embedded=window.parent!==window;if(embedded)document.documentElement.classList.add('embedded');
let fullAttempt=false, view='learn', phase='idle',key=examples[0],round=[],index=0,mistakes=new Set(),lastMistakes=[],first=0,wrongThis=false,serial=0,frame=0,timer=0,mediaTimer=0,revealed=false;
function setPhase(p){phase=p;root.dataset.phase=p;const locked=['playing','correct'].includes(p);$('#listen').disabled=locked;answers.forEach(b=>b.disabled=p!=='pick');}
function stop(){
 if(comparing){comparing=false;sandhiStatus.textContent='';}
 serial++;clearTimeout(timer);clearTimeout(mediaTimer);cancelAnimationFrame(frame);audio.pause();audio.onended=null;audio.onerror=null;gear.classList.remove('on');
 syl.forEach(x=>x.classList.remove('current'));bars.forEach(b=>b.classList.remove('played'));
}
function count(){const l=n=>String(n).padStart(2,'0');return view==='learn'?l(examples.indexOf(key)+1)+' / 03':l(index+(phase==='done'?0:1))+' / '+l(round.length);}
function refreshRibbon(){
 const row=$('#ribbon');row.style.gridTemplateColumns='repeat('+Math.max(1,round.length)+',1fr)';row.replaceChildren();round.forEach((_,j)=>{const x=document.createElement('span');x.className=j<index?'done':j===index?'active':'';row.append(x);});
}
function draw(){
 const w=words[key],show=view==='learn'||revealed;
 root.dataset.view=view;$('#lesson').setAttribute('aria-pressed',String(view==='learn'));$('#challenge').setAttribute('aria-pressed',String(view!=='learn'));
 gear.classList.toggle('masked',!show);gear.classList.remove('clear','hit');$('#counter').textContent=count();
 $('#win').hidden=true;
 answers.forEach((b,j)=>{b.classList.remove('is-correct');b.textContent=['一つ目','二つ目','なし'][j];});
 $("#word").textContent=show?w.han:'聴きとり';$('#gloss').textContent=show?w.gloss:'まず音だけ';
 syl.forEach((x,j)=>{x.className='syllable'+(j===1&&w.light&&show?' secondary':'');x.textContent=show?w.py[j]:('0'+(j+1));});
 $('#syllables').setAttribute('aria-hidden',String(!show));
 sandhiCard.hidden=view!=='learn';if(view!=='learn')sandhiCard.open=false;
 $('#examples').hidden=view!=='learn';$('#answers').hidden=view==='learn';$('#ribbon').hidden=view==='learn';$('#listen').hidden=false;$('#result-actions').hidden=true;
 $('#listen-label').textContent='ことばを聞く';
 $('#headline').textContent=view==='learn'?(w.light?'後ろの音を、そっと。':'二つとも、声調がある。'):'軽声はどこ？';
 $('#note').textContent=view==='learn'?w.note:'音を聞いて、一つ目・二つ目・なしから選ぼう。';
 $('#status').textContent='';
 $$('#examples button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.word===key)));refreshRibbon();
}
function play({afterPlay=null,again=false}={}){
 stop();const rev=serial, w=words[key];
 setPhase('playing');gear.classList.add('on');$('#listen-label').textContent='再生中…';
 $('#status').textContent=again?'おしい！ 同じことばを、もう一度。':'';
 function paint(){
   if(rev!==serial)return;
   if(view==='learn'||revealed){
    const t=audio.currentTime;
    syl[0].classList.toggle('current',t>=w.cut[0]&&t<w.cut[1]);
    syl[1].classList.toggle('current',t>=w.cut[1]&&t<w.cut[2]);
   }
   const progress=Math.min(1,audio.currentTime/(audio.duration||1.6));
   bars.forEach((b,j)=>b.classList.toggle('played',j/50<progress));
   frame=requestAnimationFrame(paint);
 }
 function ended(){
   if(rev!==serial)return;stop();$('#listen-label').textContent='もう一度聞く';
   setPhase(view==='learn'?'idle':'pick');if(view==='challenge')$('#status').textContent='軽声があった場所を選ぼう。';
   if(afterPlay)afterPlay();
 }
 function fail(){
  if(rev!==serial)return;stop();setPhase(view==='learn'?'idle':'retry');$('#listen-label').textContent='もう一度聞く';
  $('#status').textContent='音声を再生できませんでした。もう一度押してください。';
 }
 audio.onended=ended;audio.onerror=fail;mediaTimer=setTimeout(fail,6500);
 audio.src='audio/'+key+'.mp3';try{audio.play().then(()=>{if(rev===serial)paint();}).catch(fail);}catch(_){fail();}
}
function select(k){
 stop();view='learn';key=k;revealed=true;setPhase('idle');draw();
}
function shuffle(seq){const items=[...seq];for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
function start(tasks=null){
 stop();fullAttempt=!tasks;view='challenge';round=tasks?shuffle(tasks):shuffle(Object.keys(words));index=0;first=0;mistakes=new Set();next();
}
function next(){
 stop();if(index>=round.length){finish();return;}
 key=round[index];wrongThis=false;revealed=false;setPhase('retry');draw();play();
}
function guess(ans){
 if(phase!=='pick')return;const w=words[key],ok=ans===(w.light?2:0);
 if(!ok){wrongThis=true;mistakes.add(key);play({again:true});return;}
 if(!wrongThis)first++;
 revealed=true;setPhase('correct');draw();$('#listen').disabled=true;gear.classList.add('hit');
 const correct=answers.find(b=>Number(b.dataset.guess)===ans);
 if(correct){correct.classList.add('is-correct');correct.textContent='✓ '+correct.textContent;}
 $('#win').hidden=false;
 $('#headline').textContent='正解！';$('#note').textContent=w.note;$('#status').textContent='✓ '+w.py.join(' ');
 $('#ribbon').children[index]?.classList.add('done');
 if(wrongThis){showCorrection(w);return;}
 timer=setTimeout(advance,1550);
}
function finish(){
 stop();setPhase('done');lastMistakes=[...mistakes];gear.classList.remove('masked','hit');gear.classList.add('clear');
 $('#counter').textContent=count();syl[0].textContent='✓';syl[1].textContent=round.length+'/'+round.length;
 $('#syllables').setAttribute('aria-hidden','false');
 syl.forEach(x=>x.className='syllable');$('#word').textContent='クリア！';$('#gloss').textContent='STUDIO SESSION';
 $('#headline').textContent='耳で、軽声を見つけた。';$('#note').textContent='最初の答えで '+first+' / '+round.length+'。';
 $('#status').textContent=lastMistakes.length?'迷ったことばだけ、もう一周できます。':'全部、最初の一回で聞き分けられた！';
 $('#answers').hidden=true;$('#listen').hidden=true;$('#result-actions').hidden=false;$('#redo').hidden=!lastMistakes.length;refreshRibbon();
 if(embedded&&fullAttempt&&first===round.length&&round.length===Object.keys(words).length)window.parent.postMessage({type:'kp-light-studio-complete'},location.origin);
}
for(const k of examples){const x=document.createElement('button');x.textContent=words[k].han;x.lang='zh-Hans';x.dataset.word=k;x.addEventListener('click',()=>{select(k);play()});$('#examples').append(x);}
answers.forEach(b=>b.addEventListener('click',()=>guess(Number(b.dataset.guess))));
$('#lesson').addEventListener('click',()=>select(examples[0]));
$('#challenge').addEventListener('click',()=>{if(view!=='challenge')start();});
$('#again').addEventListener('click',()=>start());
$('#redo').addEventListener('click',()=>{if(lastMistakes.length)start(lastMistakes);});
$('#listen').addEventListener('click',()=>{if(!['playing','correct','done'].includes(phase))play();});
addEventListener('pagehide',()=>select(examples[0]));select(examples[0]);

sandhiCard.addEventListener('toggle',()=>{if(!sandhiCard.open&&comparing)stop();});
sandhiCard.querySelectorAll('[data-sandhi]').forEach(button=>button.addEventListener('click',()=>{
 if(view!=='learn'||phase!=='idle')return;
 const url=sandhiClips[button.dataset.sandhi];
 stop();comparing=true;const rev=serial;
 sandhiStatus.textContent='再生中…';
 const done=(failed)=>{
  if(rev!==serial)return;
  stop();if(failed)sandhiStatus.textContent='再生できませんでした。もう一度押してください。';
 };
 audio.onended=()=>done(false);audio.onerror=()=>done(true);
 mediaTimer=setTimeout(()=>done(true),6500);
 audio.src=url;try{audio.play().catch(()=>done(true));}catch(_){done(true);}
}));
function advance(){index++;next();}
function showCorrection(w){
 $('#correction-han').textContent=w.han;
 const p=$('#correction-pinyin');p.replaceChildren();
 for(const [i,word] of w.py.entries()){const span=document.createElement('span');span.textContent=word;if(w.light&&i===1)span.className='correction-light';p.append(span);}
 $('#correction-where').textContent=w.light?'軽声は、二つ目の「'+w.py[1]+'」':'このことばには軽声がありません。';
 $('#correction-note').textContent=w.note;
 $('#correction-status').textContent='';
 correctionListen.disabled=false;
 if(!correction.open)correction.showModal();
}
function keepGoing(){
 if(!correction.open||phase!=='correct')return;
 stop();correction.close();advance();
}
correctionListen.addEventListener('click',()=>{
 if(!correction.open||correctionListen.disabled)return;
 stop();const rev=serial;
 correctionListen.disabled=true;$('#correction-status').textContent='再生中…';
 const done=(failure)=>{if(rev!==serial||!correction.open)return;stop();correctionListen.disabled=false;$('#correction-status').textContent=failure?'音声を再生できませんでした。':'';
 };
 audio.onended=()=>done(false);audio.onerror=()=>done(true);mediaTimer=setTimeout(()=>done(true),6500);audio.src='audio/'+key+'.mp3';
 try{audio.play().catch(()=>done(true));}catch(_){done(true);}
});
$('#correction-next').addEventListener('click',keepGoing);
correction.addEventListener('cancel',event=>{event.preventDefault();keepGoing();});
addEventListener('pagehide',()=>{if(correction.open)correction.close();});

if(embedded){
 let lastHeight=0;let pending=0;
 const measure=()=>{pending=0;const height=Math.ceil(root.getBoundingClientRect().height);if(height!==lastHeight){lastHeight=height;window.parent.postMessage({type:'kp-light-studio-height',height},location.origin);}};
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(measure);};
 new ResizeObserver(schedule).observe(root);schedule();
}
