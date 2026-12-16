/* Grade 4 lesson 6: local switchboard puzzle; no real calls or course writes. */
(()=>{
'use strict';
const art='./games/exam-support/grade4-first/';
const scenes=[
 {title:'お母さんへの電話',goal:'電話に出て、お母さんにつなごう。',lines:['mom']},
 {title:'ふたつの着信',goal:'お母さんと小音への電話を、間違えずにつなごう。',lines:['mom','self']},
 {title:'保留中の電話と伝言',goal:'一本はお母さんへ。もう一本は伝言を預かろう。',lines:['mom','memo']}
];
const callers={
 mom:{avatar:'🐰',label:'お母さんあて',phrase:'请问，你妈妈在吗？',hint:'お母さんを呼んでほしいようです。'},
 self:{avatar:'🦊',label:'小音あて',phrase:'喂，是小音吗？',hint:'この電話は小音本人にかかってきました。'},
 memo:{avatar:'🐻',label:'伝言を頼みたい人',phrase:'我可以留个口信吗？',hint:'相手は伝言を残したいと言っています。'}
};
const say={
 hold:['等一下。','děng yí xià','少し待ってもらう','⏸'],
 own:['我就是小音。','wǒ jiù shì xiǎo yīn','自分で話す','💬'],
 note:['请留言。','qǐng liú yán','伝言を預かる','✎'],
 pass:['请接电话。','qǐng jiē diàn huà','お母さんに渡す','↗']
};
const pictures={ring:'phone-door-301.802.webp',cook:'phone-cook-301.802.webp',wait:'phone-wait-301.802.webp',talk:'phone-talk-301.802.webp'};
const labels={ring:'着信中',live:'通話中',hold:'保留中',done:'対応済み'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zh=(s,py)=>'<span class="g4-cn" lang="zh-Hans">'+(window.KP_GRADE4_PINYIN?.rubyHTML(s,py)||esc(s))+'</span>';
function mount(root){
 if(!root)return;
 root.classList.add('gp-game');
 let stage=0,lines,active=-1,momReady=false,shot='ring',notice='',speech='',audio=null,lastResult='';
 const button=(id,t,attrs='')=>'<button type="button" data-phone="'+id+'" '+attrs+'>'+t+'</button>';
 const stop=()=>{if(audio){audio.pause();audio=null;}};
 function reset(next=stage){
   stop();stage=next;lines=scenes[stage].lines.map(kind=>({kind,state:'ring'}));active=-1;momReady=false;shot='ring';notice='';speech='';lastResult='';draw();
 }
 const finished=()=>lines.every(l=>l.state==='done');
 function draw(focus){
  const s=scenes[stage],complete=finished(),l=lines[active],caller=l&&callers[l.kind];
  const progress=lines.filter(x=>x.state==='done').length;
  const first=active<0&&lines.every(x=>x.state==='ring');
  const direction=first?'着信カードを押して電話に出よう':active>=0?'相手に合う中国語のセリフを押そう':complete?'対応できた！':momReady?'保留中の回線に戻り、お母さんに渡そう':'もう一本の着信に出よう';
  const board=lines.map((line,i)=>{
    const c=callers[line.kind],tag=String.fromCharCode(65+i),disabled=line.state==='done'||i===active;
    const verb=line.state==='ring'?'電話に出る':line.state==='hold'?'保留に戻る':labels[line.state];
    return button('line'+i,'<span aria-hidden="true">'+c.avatar+'</span><span><b>'+tag+' ・ '+verb+'</b><small>'+c.label+'</small></span>',
      'class="gp-line gp-'+line.state+'" aria-label="'+esc(tag+' '+verb+' '+c.label)+'"'+(disabled?' disabled':''));
  }).join('');
  const choices=l?(l.kind==='mom'&&momReady?['pass','note']:stage===0?['hold','own']:['hold','own','note']):[];
  const controls=choices.map(id=>{
   const [text,py,ja,icon]=say[id];
   return button(id,'<span class="gp-symbol" aria-hidden="true">'+icon+'</span><span>'+zh(text,py)+'<small>'+ja+'</small></span>','class="gp-say" aria-label="'+esc(ja)+'"');
  }).join('');
  const artfile=complete&&lastResult==='note'?pictures.wait:pictures[shot];
  root.innerHTML='<header class="gp-head"><div><small>おまけゲーム ・ '+(stage+1)+' / 3</small><h2>小音の電話当番</h2></div>'+button('reset','やり直す','class="gp-quiet"')+'</header>'+
   '<div class="gp-goal"><strong>'+s.title+'</strong><span>'+s.goal+'</span></div>'+
   '<figure class="gp-picture" data-shot="'+shot+'"><img alt="" src="'+art+artfile+'" width="840" height="420">'+
   '<span class="gp-caption">'+(shot==='ring'?'☎ 着信':shot==='cook'?'台所':shot==='wait'?'別の回線': '電話がつながった')+'</span></figure>'+
   '<div class="gp-guide"><b>'+direction+'</b><span>'+progress+' / '+lines.length+'件</span></div>'+
   '<div class="gp-board">'+board+'</div>'+
   (caller?'<div class="gp-incoming"><small>電話の相手</small>'+zh(caller.phrase)+'</div><div class="gp-actions">'+controls+'</div>':'')+
   (notice?'<p class="gp-notice" role="status">'+esc(notice)+'</p>':'')+
   (speech?'<div class="gp-spoken">'+zh(speech)+(speech==='你等一下，我去叫她。'?button('listen','▶ この文を聞く','class="gp-quiet"'):'')+'</div>':'')+
   (complete?'<div class="gp-finish"><b>✦ '+(stage===2?'すべての電話に対応できた！':'ステージクリア！')+'</b>'+button('next',stage===2?'最初から遊ぶ':'次のステージ ›','class="gp-main"')+'</div>':'');
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 function claim(key){
  const l=lines[active];if(!l)return;
  speech='';
  if(key==='hold'&&l.kind==='mom'&&!momReady){
   l.state='hold';active=-1;shot='cook';speech='你等一下，我去叫她。';momReady=lines.length===1;
   notice=momReady?'お母さんが来ました。保留中の回線に戻ろう。':'お母さんを呼びに行きます。その間に、もう一本の着信に出よう。';
  }else if(key==='pass'&&l.kind==='mom'&&momReady){
   l.state='done';active=-1;shot='talk';notice='お母さんと電話の相手が話し始めました。';lastResult='pass';
  }else if((key==='own'&&l.kind==='self')||(key==='note'&&l.kind==='memo')){
   l.state='done';active=-1;momReady=true;shot='wait';lastResult=key;
   notice=key==='own'?'小音への用事が済みました。お母さんも来ました。A回線に戻ろう。':'伝言をメモしました。お母さんも来ました。A回線に戻ろう。';
  }else{
   notice=callers[l.kind].hint;
   draw('[data-phone="'+key+'"]');return;
  }
  draw(finished()?'[data-phone="next"]':'[data-phone^="line"]:not(:disabled)');
 }
 root.addEventListener('click',event=>{
  const b=event.target.closest('[data-phone]');if(!b||b.disabled||!root.contains(b))return;
  const key=b.dataset.phone;
  if(key==='listen'){
   stop();window.KP_AUDIO_SESSION?.preparePlayback?.();
   const sample=audio=new Audio('./assets/audio/course-lessons/g4-daily-phone-b-301.802.mp3');
   sample.play().catch(()=>{if(sample===audio){notice='音声を再生できませんでした。';draw();}});return;
  }
  stop();
  if(key==='reset'){reset();return;}
  if(key==='next'){
   reset((stage+1)%scenes.length);root.querySelector('.gp-head')?.scrollIntoView({block:'start'});return;
  }
  if(key.startsWith('line')){
   const n=Number(key.slice(4)),l=lines[n];
   if(active>=0){notice='いまの通話を終えるか、少し待ってもらってから、別の回線に出よう。';draw('[data-phone="line'+n+'"]');return;}
   if(l.kind!=='mom'&&lines[0].state==='ring'){notice='先に鳴ったAの着信から出よう。';draw('[data-phone="line0"]');return;}
   if(l.state==='hold'&&!momReady){notice='お母さんはまだ台所。先にもう一本の着信に出よう。';draw('[data-phone="line1"]');return;}
   active=n;l.state='live';shot=l.kind==='mom'?(momReady?'cook':'ring'):'wait';notice='';speech='';
   draw('[data-phone="'+(momReady&&l.kind==='mom'?'pass':l.kind==='mom'?'hold':l.kind==='self'?'own':'note')+'"]');return;
  }
  if(Object.hasOwn(say,key))claim(key);
 });
 window.addEventListener('pagehide',stop,{once:true});
 reset();
}
window.KP_G4_PHONE_GAME={mount};
})();
