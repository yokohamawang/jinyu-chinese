// Optional story-based application practice within the existing Scene Theater.
// No learning-record writes or microphone; correct-answer audio uses exact original or supplemental synthesized clips.
(()=>{
'use strict';
const data=window.KP_SCENE_MISSION_DATA||Object.create(null), states=new Map(), voice=window.KP_SCENE_MISSION_VOICE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s??'').normalize('NFKC').replace(/[\s，。！？、；：,.!?;:「」『』“”]/gu,'');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function fresh(d){return {open:false,stage:0,solved:false,wrong:false,chosen:[],typed:'',assisted:0,currentAssisted:false,order:d.tasks.map(t=>shuffle(t.kind==='puzzle'?t.tiles.map((_,i)=>i):t.kind==='produce'?[]:[t.correct,...t.alternatives]))}}
function state(ep,d){if(!states.has(ep.id))states.set(ep.id,fresh(d));return states.get(ep.id)}
const btn=(act,txt,extra='',cls='')=>'<button type="button" data-msa="'+act+'" '+extra+' class="'+cls+'">'+esc(txt)+'</button>';
const rail=(s,n,d)=>'<ol class="kp-ms-rail" aria-label="ミッション進捗">'+Array.from({length:n},(_,i)=>'<li class="'+(i<s.stage||(i===s.stage&&s.solved)?'done':i===s.stage?'current':'')+'"><span>'+(i<s.stage||(i===s.stage&&s.solved)?'✓':i+1)+'</span><small>'+['場面','ことば',d.tasks[2]?.kind==='produce'?'日中訳':'組み立て'][i]+'</small></li>').join('')+'</ol>';
function render(card,ep,d){
 const s=state(ep,d),n=d.tasks.length,ex=ep.shots[d.example];
 if(!s.open){
  card.innerHTML='<div class="kp-ms-intro"><div><span class="kp-ms-kicker">場面から実践へ</span><h3>'+esc(d.title)+'</h3><p>'+esc(d.topic)+' · 3つのミッション</p></div>'+btn('start','挑戦する ›','','kp-ms-main')+'</div><p class="kp-ms-preview">'+esc(d.rule)+'</p>';return
 }
 const last=d.tasks[n-1];
 const close=btn('close','閉じる','aria-label="実践ミッションを閉じる"','kp-ms-close');
 if(s.stage===n){
  card.innerHTML='<div class="kp-ms-head"><span class="kp-ms-kicker">ミッション達成</span>'+close+'</div>'+rail(s,n,d)+'<div class="kp-ms-finish"><span aria-hidden="true">🏆</span><h3>クリア！</h3><p>'+esc(d.goal)+'</p><strong>'+ (n-s.assisted)+' / '+n+'　'+ '★'.repeat(n-s.assisted) + '☆'.repeat(s.assisted) +'</strong><p>'+ (s.assisted?'表現例も確認できました。もう一度挑戦してみましょう。':'場面に合う中国語を、自分で組み立てられました。') +'</p>'+(voice?.has(last.correct)?'<div class="kp-ms-voice">'+btn('final-replay','▶ 最後の文を聞く','','kp-ms-listen')+'<small>'+(voice.kind(last.correct)==='recorded'?'収録音声':'合成音声')+'</small></div><small class="kp-ms-voice-status" role="status"></small>':'')+btn('restart','もう一度挑戦','','kp-ms-main')+'</div>';
  return
 }
 const t=d.tasks[s.stage],img=ep.shots[Math.min(s.stage,ep.shots.length-1)].img;
 let play;
 if(t.kind==='puzzle'){
  const pieces=s.chosen.map((j,k)=>btn('remove',t.tiles[j],'data-pos="'+k+'"'+(s.solved?' disabled':''),'kp-ms-piece filled'));
  play='<div class="kp-ms-assembled" aria-label="組み立てた文">'+(pieces.join('')||'<span class="kp-ms-placeholder">下のピースを順番にタップ</span>')+'</div><div class="kp-ms-pieces">'+s.order[s.stage].map(j=>btn('tile',t.tiles[j],'data-j="'+j+'" '+(s.solved||s.chosen.includes(j)?'disabled':''),'kp-ms-piece')).join('')+'</div><div class="kp-ms-actions">'+btn('undo','一つ戻す',s.solved||!s.chosen.length?'disabled':'')+btn('check','答え合わせ',s.solved||s.chosen.length!==t.tiles.length?'disabled':'','kp-ms-main')+'</div>';
 }else if(t.kind==='produce'){
  play='<div class="kp-ms-production"><label for="kp-ms-writing">中国語で答えましょう（句読点・空白は自由）</label><input id="kp-ms-writing" lang="zh-Hans" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="90" placeholder="ここに中国語を入力" value="'+esc(s.typed)+'" '+(s.solved?'disabled':'')+'><div class="kp-ms-actions">'+btn('check-produce','答え合わせ',s.solved?'disabled':'','kp-ms-main')+'</div></div>';
 }else{
  play='<div class="kp-ms-options">'+s.order[s.stage].map((v,j)=>btn('answer',v,'data-j="'+j+'" '+(s.solved?'disabled':''),s.solved&&v===t.correct?'kp-ms-right':'')).join('')+'</div>'
 }
 let feedback=s.solved?'<div class="kp-ms-feedback success"><strong>'+ (s.currentAssisted?'表現例を確認':'✓ ナイス！') +'</strong><div lang="zh-Hans" class="kp-ms-answer">'+esc(t.correct)+'</div>'+(voice?.has(t.correct)&&s.stage<n-1?'<div class="kp-ms-voice">'+btn('replay','▶ もう一度聞く','','kp-ms-listen')+'<small>'+ (voice.kind(t.correct)==='recorded'?'収録音声':'合成音声') +'</small></div><small class="kp-ms-voice-status" role="status"></small>':'')+'<p>'+esc(t.explain)+'</p></div>'+(s.stage<n-1?btn('next','次の場面へ ›','','kp-ms-main kp-ms-next'):''):s.wrong?'<div class="kp-ms-feedback retry"><strong>もう一度！</strong><p>ヒント：'+esc(d.rule)+'</p>'+ (t.kind==='produce'?'<p>別の自然な表現もあります。入力を見直すか、表現例を確認しましょう。</p>'+btn('review-example','表現例を確認','','kp-ms-example'):'') +'</div>':'<div class="kp-ms-feedback" aria-live="polite"></div>';
 card.innerHTML='<div class="kp-ms-head"><span class="kp-ms-kicker">実践ミッション · '+(s.stage+1)+' / '+n+'</span>'+close+'</div><h3>'+esc(d.title)+'</h3>'+rail(s,n,d)+'<details class="kp-ms-lesson"><summary>文法のヒント · '+esc(d.topic)+'</summary><div lang="zh-Hans">'+esc(ex.zh)+'</div><small>'+esc(ex.ja)+'</small><p>'+esc(d.rule)+'</p></details><div class="kp-ms-scene"><img src="'+esc(img)+'" alt="" loading="lazy"><div><span>'+['出発','トラブル解決','最後のチャレンジ'][s.stage]+'</span><p>'+esc(t.story)+'</p></div></div><div class="kp-ms-exercise"><span class="kp-ms-type">'+(t.kind==='puzzle'?'文のピースを組み立てる':t.kind==='repair'?'自然な表現に直す':t.kind==='produce'?'日本語を見て中国語を書く':'場面に合うことばを選ぶ')+'</span><h4>'+esc(t.prompt)+'</h4>'+play+'<div role="status" aria-live="polite">'+feedback+'</div></div>';
 }
function mount(panel,ep,mode,halt){
 const d=data[ep.id];if(!d||!['subtitle','key'].includes(mode))return;
 const card=document.createElement('section');card.className='kp-ms-card';card.setAttribute('aria-label','場面実践ミッション');
 // Keep the existing expression and transcript views intact; one compact entry after them.
 panel.append(card);state(ep,d).card=card;render(card,ep,d);voice?.prefetch(d.tasks);
 card.addEventListener('input',e=>{if(e.target.id==='kp-ms-writing')state(ep,d).typed=e.target.value});
 card.addEventListener('keydown',e=>{if(e.target.id==='kp-ms-writing'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();card.querySelector('[data-msa=check-produce]')?.click()}});
 card.addEventListener('click',e=>{
  const b=e.target.closest('button[data-msa]');if(!b||b.disabled)return;
  e.preventDefault();e.stopPropagation();const s=state(ep,d),act=b.dataset.msa,t=d.tasks[s.stage];
  if(act==='start'){halt?.();voice?.prime();voice?.prefetch(d.tasks);s.open=true;render(card,ep,d);card.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(act==='close'){s.open=false;voice?.stop();render(card,ep,d);return}
  if(act==='restart'){const z=fresh(d);z.open=true;z.card=card;states.set(ep.id,z);voice?.stop();render(card,ep,d);return}
  if(act==='final-replay'&&s.stage===d.tasks.length){halt?.();voice?.play(d.tasks[d.tasks.length-1].correct,card);return}
  if(act==='next'&&s.solved&&s.stage<d.tasks.length-1){voice?.stop();s.stage++;s.solved=false;s.wrong=false;s.chosen=[];s.typed='';s.currentAssisted=false;render(card,ep,d);card.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(act==='replay'&&t&&s.solved){halt?.();voice?.play(t.correct,card);return}
  if(!t||s.solved)return;
  if(act==='check-produce'&&t.kind==='produce'){const v=normalize(s.typed);s.solved=Boolean(v)&&(t.accepted||[t.correct]).some(x=>normalize(x)===v);s.wrong=!s.solved}
  if(act==='review-example'&&t.kind==='produce'&&s.wrong){s.solved=true;s.assisted++;s.currentAssisted=true;s.wrong=false;}
  if(act==='answer'){s.solved=s.order[s.stage][Number(b.dataset.j)]===t.correct;s.wrong=!s.solved}
  if(act==='tile'){const j=Number(b.dataset.j);if(!s.chosen.includes(j))s.chosen.push(j);s.wrong=false}
  if(act==='remove'){s.chosen.splice(Number(b.dataset.pos),1);s.wrong=false}
  if(act==='undo'){s.chosen.pop();s.wrong=false}
  if(act==='check'){s.solved=s.chosen.length===t.tiles.length&&s.chosen.map(j=>t.tiles[j]).join('')===t.correct;s.wrong=!s.solved}
  render(card,ep,d);
  if(s.solved){
   halt?.();
   if(s.stage<d.tasks.length-1){voice?.play(t.correct,card);return}
   // Complete automatically, after the final correct-answer audio (or a brief
   // feedback dwell if audio is unavailable). Keep state safe across tab changes.
   const since=Date.now();let timer=null,guard=null;
   const finish=()=>{
    if(timer!==null)clearTimeout(timer);if(guard!==null)clearTimeout(guard);
    if(state(ep,d)!==s||s.stage!==d.tasks.length-1||!s.solved)return;
    s.stage=d.tasks.length;s.solved=false;s.wrong=false;s.chosen=[];s.typed='';s.currentAssisted=false;
    const target=s.card;if(s.open&&target?.isConnected){render(target,ep,d);target.scrollIntoView({block:'start',behavior:'smooth'})}
   };
   const done=()=>{if(timer!==null)clearTimeout(timer);timer=setTimeout(finish,Math.max(0,1250-(Date.now()-since)))};
   // Only a stalled loading/playing element can reach this guard.
   guard=setTimeout(()=>{voice?.stop();finish()},25000);
   if(voice?.has(t.correct))voice.play(t.correct,card,done);else done();
  }
 })
}
window.KP_SCENE_MISSIONS={mount,stopAudio:()=>voice?.stop()};
})();
