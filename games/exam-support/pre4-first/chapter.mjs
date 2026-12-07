const rows=[
 {scene:'meet',episode:'1 · 名前を聞こう',mode:'order',guide:'聞こえた順に、ことばをタップ',clip:'name',result:'name',pool:['名字','叫','你','什么','去'],answer:['你','叫','什么','名字'],line:[['你','Nǐ'],['叫','jiào'],['什么','shénme'],['名字？','míngzi']],ja:'お名前は何ですか？',tip:'名前を聞くときは「你叫什么名字？」。'},
 {scene:'meet',episode:'2 · 名前を伝えよう',mode:'type',guide:'空欄のことばをピンインで入力',prompt:'我 ＿＿ 小音。',clip:'xiaoyin',result:'xiaoyin',keys:['á','j','i','à','o','a','q','ǐ'],answer:'jiào',line:[['我','Wǒ'],['叫','jiào'],['小音。','Xiǎoyīn']],ja:'小音といいます。',tip:'「叫」のつづりは j-i-a-o。第四声は a の上です。'},
 {scene:'books',episode:'3 · 本のお礼を言おう',mode:'order',guide:'聞こえた順に、ことばをタップ',clip:'thanks',result:'thanks',pool:['你的书','请','谢谢','我的书'],answer:['谢谢','你的书'],line:[['谢谢','Xièxie'],['你的','nǐ de'],['书！','shū']],ja:'本をありがとう！',tip:'「谢谢＋相手・もの」でお礼を伝えます。'},
 {scene:'books',episode:'4 · お礼に返事をしよう',mode:'reply',guide:'お礼に何と返す？',clip:'reply',result:'welcome',pool:['对不起','不客气','再见'],answer:['不客气'],line:[['不客气！','Bú kèqi']],ja:'どういたしまして！',tip:'「对不起」は謝る言葉。「谢谢」への返事は「不客气」。'},
 {scene:'bye',episode:'5 · また会おう',mode:'type',guide:'日本語を中国語にして、ピンインで入力',prompt:'さようなら',clip:null,result:'again',keys:['z','a','à','i','j','á','n','ā'],answer:'zàijiàn',line:[['再见！','Zàijiàn']],ja:'さようなら！',tip:'「再」と「见」はどちらも第四声。声調符号は a の上。'}
];
const pronunciation={'名字':'míngzi','叫':'jiào','你':'nǐ','什么':'shénme','去':'qù','你的书':'nǐ de shū','我的书':'wǒ de shū','请':'qǐng','谢谢':'xièxie','对不起':'duìbuqǐ','不客气':'bú kèqi','再见':'zàijiàn'};
const vowels={a:'āáǎà',o:'ōóǒò',e:'ēéěè',i:'īíǐì',u:'ūúǔù','ü':'ǖǘǚǜ'};
function compact(raw){return raw.normalize('NFKC').toLowerCase().replace(/[\s'’\-]/g,'').normalize('NFC')}
function strip(s){return s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC')}
function fromNumber(piece,n){
 const a=piece.includes('a')?piece.indexOf('a'):piece.includes('e')?piece.indexOf('e'):piece.includes('ou')?piece.indexOf('ou'):Math.max(...Array.from(piece,(v,i)=>v in vowels?i:-1));
 return n>=1&&n<=4&&a>=0?piece.slice(0,a)+vowels[piece[a]][n-1]+piece.slice(a+1):piece;
}
function normalize(raw){return compact(raw).replace(/([a-zü]+)([1-5])/g,(_,p,n)=>fromNumber(p,+n))}
const $=id=>document.getElementById(id),voice=$('voice'),wait=ms=>new Promise(r=>setTimeout(r,ms));let turn=0,index=0,selected=[],locked=false,cancel=()=>{};
function audio(clip,rate=1){
 cancel();if(!clip)return Promise.resolve(false);
 return new Promise(resolve=>{let timer,done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);voice.removeEventListener('ended',end);voice.removeEventListener('error',fail);resolve(ok)};const end=()=>finish(true),fail=()=>finish(false);
 cancel=()=>{finish(false);voice.pause()};voice.addEventListener('ended',end,{once:true});voice.addEventListener('error',fail,{once:true});voice.src='./audio/'+clip+'.mp3?v=zh4';voice.playbackRate=rate;timer=setTimeout(()=>{voice.pause();finish(false)},9500);
 try{voice.play().catch(fail)}catch{fail()}
 })
}
function chip(el,t){const sm=document.createElement('small'),sp=document.createElement('span');sm.textContent=pronunciation[t];sp.lang='zh-Hans';sp.textContent=t;el.replaceChildren(sm,sp)}
function sync(){
 const q=rows[index];$('check').disabled=locked||!(q.mode==='type'?$('answer').value.trim():selected.length===q.answer.length);
 $('undo').hidden=q.mode==='type'||!selected.length;
 if(q.mode!=='type'){
  const slots=q.answer.map((_,i)=>{const el=document.createElement('span'),v=selected[i]?.value;el.className='slot'+(v?' filled':'');if(v)chip(el,v);else el.textContent='＋';return el});
  $('slots').replaceChildren(...slots);
  Array.from($('choices').children).forEach((b,i)=>{b.disabled=locked||selected.some(x=>x.pos===i);b.classList.toggle('used',selected.some(x=>x.pos===i));});
 }
}
function message(text='',bad=false){$('hint').textContent=text;$('hint').classList.toggle('bad',bad)}
async function hear(rate=1){
 if(locked)return;const mark=++turn,q=rows[index];if(!q.clip)return;message('よく聞こう。');
 const ok=await audio(q.clip,rate);if(mark===turn&&!locked)message(ok?'':'音が聞こえないときは「もう一度」を押してください。',!ok);
}
function render(){
 turn++;cancel();selected=[];locked=false;const q=rows[index];
 $('scene').dataset.scene=q.scene;$('scene').setAttribute('aria-label',q.scene==='books'?'図書室で本を受け取る小音':'図書室の前にいる小音と友達');$('episode').textContent=q.episode;$('spark').hidden=true;
 $('bar').value=index;$('count').textContent=(index+1)+' / '+rows.length;
 $('guide').textContent=q.guide;$('prompt').textContent=q.prompt??'';$('prompt').lang=index===1?'zh-Hans':'ja';
 $('intro').hidden=true;$('play').hidden=false;$('done').hidden=true;$('listen').hidden=!q.clip;$('typing').hidden=q.mode!=='type';$('answer').value='';$('answer').disabled=false;$('slots').hidden=q.mode==='type';$('choices').hidden=q.mode==='type';$('answerCard').hidden=true;$('actions').hidden=false;
 $('slots').replaceChildren();$('choices').replaceChildren(...(q.pool??[]).map((value,pos)=>{const b=document.createElement('button');b.type='button';b.className='word';chip(b,value);b.onclick=()=>{if(locked)return;message('');if(selected.length<q.answer.length)selected.push({value,pos});sync()};return b}));
 $('keys').replaceChildren(...(q.keys??[]).concat('⌫').map(k=>{const b=document.createElement('button');b.type='button';b.className='key';b.textContent=k;if(k==='⌫')b.setAttribute('aria-label','一文字消す');b.onclick=()=>{if(locked)return;const input=$('answer'),old=input.value,a=input.selectionStart??old.length,z=input.selectionEnd??a;if(k==='⌫'){const start=a===z?Math.max(0,a-1):a;input.setRangeText('',start,z,'end')}else input.setRangeText(k,a,z,'end');message('');sync()};return b}));
 message(q.mode==='type'?'下のキーで声調つきの文字を入れられます。':'');sync();if(q.clip)hear();
}
async function check(){
 if($('check').disabled||locked)return;const q=rows[index],entered=q.mode==='type'?normalize($('answer').value):selected.map(x=>x.value);
 if(q.mode==='type'?entered!==q.answer:entered.join('|')!==q.answer.join('|')){
   if(q.mode==='type'){
     const onlyTone=strip(entered)===strip(q.answer);
     message((onlyTone?'つづりは合っています。声調を確認しよう。':'つづりを確認しよう。')+' '+q.tip,true);
   }else{message(q.tip,true);selected=[];sync()}return;
 }
 locked=true;turn++;sync();$('answer').disabled=true;$('actions').hidden=true;$('listen').hidden=true;message('');
 $('answerCard').hidden=false;$('solution').replaceChildren(...q.line.map(([z,p])=>{const r=document.createElement('ruby'),t=document.createElement('rt');r.append(z);t.textContent=p;r.append(t);return r}));$('meaning').textContent=q.ja;$('spark').hidden=false;$('bar').value=index+1;
 await Promise.all([audio(q.result,1),wait(3200)]);
 if(index+1<rows.length){index++;render();$('guide').focus({preventScroll:true})}
 else{$('play').hidden=true;$('done').hidden=false;$('episode').textContent='ことばの図書室 · 完了';$('restart').focus({preventScroll:true})}
}
$('start').onclick=$('restart').onclick=()=>{index=0;render()};$('replay').onclick=()=>hear();$('slow').onclick=()=>hear(.73);$('undo').onclick=()=>{selected.pop();message('');sync()};$('answer').addEventListener('input',()=>{message('');sync()});$('answer').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});$('check').onclick=check;
