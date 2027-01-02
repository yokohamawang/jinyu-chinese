(()=>{'use strict';
const episodes=window.KP_SCENE_THEATER,config=window.KP_SCENE_THEATER_CONFIG||null, $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search);let ep=episodes.find(e=>e.id===params.get('scene'))||episodes[0],index=0,mode='subtitle',running=false,single=false,loop=false,rate=.85,showPy=true,showJa=true,started=false,token=0,answers={},wrong={},recording=null,stream=null,recordURL=null,recordPlayer=null,recordVersion=0,micPending=false,meter=null;
const audioSession=window.KP_AUDIO_SESSION;const a=new Audio();a.preload='auto';a.preservesPitch=true;a.playsInline=true;const screen=document.querySelector('.screen');
let sourceLoading=false,sourceError=false,sourceSerial=0;const clipURLs=new Map(),packPromises=new Map();
function clipKey(s){return s.audio+'@'+s.pack.join(':')}
function packURL(s){
 if(!s.pack)return Promise.resolve(s.audio);
 const key=clipKey(s);if(clipURLs.has(key))return Promise.resolve(clipURLs.get(key));
 let wait=packPromises.get(s.audio);if(!wait){wait=fetch(s.audio).then(resp=>{if(!resp.ok)throw Error('audio pack unavailable');return resp.arrayBuffer()}).catch(err=>{packPromises.delete(s.audio);throw err});packPromises.set(s.audio,wait);if(packPromises.size>12)packPromises.delete(packPromises.keys().next().value)}
 return wait.then(buf=>{if(clipURLs.has(key))return clipURLs.get(key);const [start,len]=s.pack;if(start<0||len<1||start+len>buf.byteLength)throw Error('invalid clip range');const url=URL.createObjectURL(new Blob([buf.slice(start,start+len)],{type:'audio/mpeg'}));clipURLs.set(key,url);return url});
}
function refreshAudioControls(){
 for(const b of document.querySelectorAll('#coverPlay,#play,#loop,[data-act=listen]'))b.setAttribute('aria-disabled',String(micBusy()||sourceLoading));
 for(const b of document.querySelectorAll('#prev,#next,[data-act=nextline]'))b.setAttribute('aria-disabled',String(micBusy()));
}
function refreshSceneMask(){screen.classList.toggle('answer-masked',mode==='blank'&&!answers[index]&&!!shot().maskArt)}

const say=s=>$('status').textContent=s,shot=()=>ep.shots[index],time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),speechIndices=()=>ep.shots.map((s,i)=>s.zh?i:-1).filter(i=>i>=0);
function blankText(s){const pos=s.zh.indexOf(s.blank);return esc(s.zh.slice(0,pos))+'<span class="blank">　</span>'+esc(s.zh.slice(pos+s.blank.length))}
function cnText(s,key=false){if(mode==='blank'&&!answers[index]&&s.zh)return blankText(s);return esc(s.zh)}
// Keep each pronunciation directly above its Chinese character as a single wrapping unit.
// 儿化 finals (nǎr, zhèr, wánr, diǎnr...) belong to the two-character base.
function alignedText(s,displayPy,raw=esc(s.zh)){
 if(!displayPy||!s.py||!s.zh)return '<div class="cn" lang="zh-Hans">'+raw+'</div>';
 const chars=Array.from(s.zh), syllables=s.py.normalize('NFC').match(/[\p{Script=Latin}\p{M}]+/gu)||[],han=/\p{Script=Han}/u;
 let i=0,units=[],leading='';
 for(let j=0;j<chars.length;j++){
  const ch=chars[j];
  if(!han.test(ch)){
   if(/^[“‘（《「『【〔〈]$/u.test(ch)||!units.length)leading+=ch;
   else units[units.length-1].after+=ch;
   continue;
  }
  if(i>=syllables.length)return '<div class="pinyin">'+esc(s.py)+'</div><div class="cn" lang="zh-Hans">'+raw+'</div>';
  const py=syllables[i++];let z=ch;
  if(chars[j+1]==='儿'&&/r$/i.test(py)&&!/^e?r$/i.test(py.normalize('NFD').replace(/\p{M}/gu,''))){z+=chars[++j];}
  units.push({py,z,before:leading,after:''});leading='';
 }
 if(i!==syllables.length||!units.length)return '<div class="pinyin">'+esc(s.py)+'</div><div class="cn" lang="zh-Hans">'+raw+'</div>';
 if(leading)units[units.length-1].after+=leading;
 return '<div class="cn kp-annotated" lang="zh-Hans" aria-label="'+esc(s.zh)+'">'+units.map(u=>'<span class="kp-py-unit" aria-hidden="true"><span class="kp-py-reading">'+esc(u.py)+'</span>'+(u.before?'<span class="kp-py-prefix">'+esc(u.before)+'</span>':'')+'<span class="kp-hanzi">'+esc(u.z)+'</span>'+(u.after?'<span class="kp-py-suffix">'+esc(u.after)+'</span>':'')+'</span>').join('')+'</div>';
}

function sync(){const s=shot(),t=s.start+(Number.isFinite(a.currentTime)?a.currentTime:0);$('seek').value=Math.min(ep.duration,t);$('time').textContent=time(t)+' / '+time(ep.duration);$('play').textContent=running?'Ⅱ':'▶';$('play').setAttribute('aria-label',running?'一時停止':'再生');$('coverPlay').hidden=started||running;$('count').textContent=(index+1)+' / '+ep.shots.length;}
function subtitle(s){if(!s.zh)return '<div class="jp">'+esc(s.ja)+'</div>';const hide=mode==='blank'&&!answers[index];return alignedText(s,showPy&&!hide,cnText(s))+(showJa&&!hide?'<div class="jp">'+esc(s.ja)+'</div>':'')}
function sceneImage(){const s=shot();screen.classList.toggle("kp-photo-story",!!s.photoBackdrop);$('picture').src=s.img;$('picture').alt=s.speaker?ep.title+' · '+s.speaker:ep.title;$('title').textContent=ep.title;$('caption').innerHTML=subtitle(s);refreshSceneMask();window.KP_SCENE_LIPS?.setScene(screen,ep,index,a);screen.classList.remove('running');void screen.offsetWidth;if(running)screen.classList.add('running');const next=ep.shots[index+1];if(next){const im=new Image();im.src=next.img}sync()}
function setLine(){document.querySelectorAll('.line[data-i]').forEach(el=>{const active=+el.dataset.i===index;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')})}
function micBusy(){return micPending||recording!==null}
function guardMic(){if(!micBusy())return false;say(micPending?'マイクの準備中です。少しお待ちください。':'録音を止めてから操作してください。');return true}
function releaseMic(st){if(st){if(audioSession?.releaseMicrophone)audioSession.releaseMicrophone(st);else st.getTracks().forEach(t=>t.stop())}}
function discardRecording(){recordVersion++;micPending=false;closeMeter();const old=recording;recording=null;if(old){old.ondataavailable=old.onstop=old.onerror=null;try{if(old.state!=='inactive')old.stop()}catch(_){}}releaseMic(stream);stream=null;if(recordPlayer){recordPlayer.pause();recordPlayer=null}if(recordURL){URL.revokeObjectURL(recordURL);recordURL=null}}
function stop(){window.KP_SCENE_LIPS?.stop();window.KP_SCENE_MISSIONS?.stopAudio();token++;a.pause();running=false;screen.classList.remove('running');sync()}
function prepare(i,seek=0){
 stop();if(i!==index)discardRecording();index=i;const my=++sourceSerial,s=shot();sourceLoading=false;sourceError=false;
 const assign=url=>{a.src=url;a.playbackRate=rate;if(seek)a.currentTime=seek;sync()};
 if(!s.pack)assign(s.audio);
 else if(ep.shots.every(q=>!q.pack||clipURLs.has(clipKey(q))))assign(clipURLs.get(clipKey(s)));
 else{
  sourceLoading=true;a.removeAttribute('src');a.load();
  Promise.all(ep.shots.map(packURL)).then(urls=>{if(sourceSerial!==my)return;sourceLoading=false;assign(urls[i]);refreshAudioControls();if(!micBusy())say('')}).catch(()=>{if(sourceSerial!==my)return;sourceLoading=false;sourceError=true;refreshAudioControls();say('音声を読み込めませんでした。▶ を押して再試行してください。')})
 }
 sceneImage();renderPanel();if(sourceLoading)say('音声を準備中…');
}
async function play({one=false}={}){if(guardMic())return;window.KP_SCENE_MISSIONS?.stopAudio();if(sourceLoading){say('音声を準備中です。少しお待ちください。');return}if(sourceError){prepare(index);return}const my=++token;single=one;started=true;recordPlayer?.pause();audioSession?.preparePlayback();a.playbackRate=rate;if(a.ended)a.currentTime=0;try{await a.play();if(my!==token)return;running=true;screen.classList.add('running');window.KP_SCENE_LIPS?.start();say('');sync()}catch(e){if(my!==token)return;running=false;say('音声を再生できませんでした。もう一度 ▶ を押してください。');sync()}}
function go(i,one=false,auto=true){if(i<0||i>=ep.shots.length)return;prepare(i);if(auto)play({one})}
function move(dir){if(guardMic())return;let i=index+dir;if(mode==='blank'||mode==='shadow'){const indices=speechIndices();const p=indices.indexOf(index);i=indices[p+dir]}if(i>=0&&i<ep.shots.length)go(i,mode!=='subtitle',running)}
a.addEventListener('timeupdate',sync);a.addEventListener('ended',()=>{if(!running)return;if(loop){a.currentTime=0;play({one:single});return}if(!single&&mode==='subtitle'&&index<ep.shots.length-1){go(index+1,false,true);return}running=false;screen.classList.remove('running');window.KP_SCENE_LIPS?.stop();sync();if(mode==='subtitle'&&index===ep.shots.length-1)say('短編を見終わりました！ 次は穴埋めやまねして話す練習へ。')});
a.addEventListener('error',()=>{if(running){stop();say('音声を読み込めません。再生ボタンから再試行できます。')}})
// Recording stays entirely local. Web Audio measures the live mic signal without monitoring it through the speaker.
const SILENCE_MS=1700, WAIT_VOICE_MS=12000, MAX_TAKE_MS=30000, WAVE_BARS=32;
function closeMeter(){
 const m=meter;meter=null;if(!m)return;clearInterval(m.interval);clearTimeout(m.limit);try{m.source?.disconnect();m.analyser?.disconnect();m.silent?.disconnect()}catch(_){}try{m.ctx?.close()?.catch(()=>{})}catch(_){}
}
function recordControls(){
 if(micPending)return '<div class="record-meter"><div class="meter-head"><span class="record-dot"></span><strong>マイクを準備中…</strong></div><p>マイクの使用を許可してください。</p></div>';
 if(recording){const saving=recording.state!=='recording';return '<div class="record-meter" data-record-meter><div class="meter-head"><span class="record-dot"></span><strong id="meter-label">'+(saving?'録音を保存中…':'録音中')+'</strong><span id="meter-time">0:00</span></div><div class="live-wave" role="img" aria-label="マイク音量の波形">'+Array.from({length:WAVE_BARS},()=>'<i style="--amp:3px"></i>').join('')+'</div><p id="meter-note">'+(saving?'少しお待ちください。':'話し終わると自動で止まります。')+'</p><button data-act="record" class="record-stop" '+(saving?'disabled':'')+'>■ 録音を止める</button></div>'}
 return '<div class="actionbar"><button data-act="record" class="primary">● 録音する</button><button data-act="recordplay" '+(!recordURL?'disabled':'')+'>▶ 自分の声</button></div>';
}
function stopTake(reason='manual'){
 const rec=recording;if(rec?.state!=='recording')return;
 if(meter)meter.reason=reason;
 try{rec.stop();renderPanel();say('録音を保存しています…')}catch(_){say('録音を停止できませんでした。')}
}
function createMeter(){
 const m={ctx:null,source:null,analyser:null,silent:null,interval:null,limit:null,reason:'manual',t0:0,lastVoice:0,lastTick:0,speechMs:0,noise:.003,history:Array(WAVE_BARS).fill(3),lastEnergy:0};
 try{const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){m.ctx=new Ctx();m.ctx.resume()?.catch(()=>{})}}catch(_){}
 meter=m;return m;
}
function monitor(m,st,rec){
 const ctx=m.ctx;
 try{if(ctx){m.source=ctx.createMediaStreamSource(st);m.analyser=ctx.createAnalyser();m.analyser.fftSize=2048;m.silent=ctx.createGain();m.silent.gain.value=0;m.source.connect(m.analyser);m.analyser.connect(m.silent);m.silent.connect(ctx.destination);ctx.resume()?.catch(()=>{})}}catch(_){m.analyser=null}
 const samples=m.analyser?new Uint8Array(m.analyser.fftSize):null;
 m.t0=m.lastVoice=m.lastTick=performance.now();m.limit=setTimeout(()=>{if(meter===m&&recording===rec)stopTake('limit')},MAX_TAKE_MS);
 m.interval=setInterval(()=>{
  if(meter!==m||recording!==rec||rec.state!=='recording')return;
  const now=performance.now(),dt=Math.min(100,Math.max(0,now-m.lastTick));m.lastTick=now;
  const live=!!(m.analyser&&ctx.state==='running'&&samples);
  let voiced=false,rms=0;
  if(live){m.analyser.getByteTimeDomainData(samples);let mean=0;for(const b of samples)mean+=(b-128)/128;mean/=samples.length;let sum=0;for(const b of samples){const v=(b-128)/128-mean;sum+=v*v}rms=Math.sqrt(sum/samples.length);
   const threshold=Math.max(.009,Math.min(.035,m.noise*2.8));voiced=rms>=threshold;
   if(voiced){m.speechMs+=dt;m.lastVoice=now}else if(now-m.lastVoice>200){m.noise=Math.max(.001,Math.min(.02,m.noise*.96+rms*.04))}
  }
  m.history.shift();m.history.push(Math.round(Math.max(3,Math.min(46,3+Math.sqrt(rms)*100))));
  const bars=document.querySelectorAll('.live-wave i');bars.forEach((bar,i)=>bar.style.setProperty('--amp',m.history[i]+'px'));
  const timer=$('meter-time');if(timer)timer.textContent=time((now-m.t0)/1000);
  const label=$('meter-label'),note=$('meter-note');if(label)label.textContent=live?(voiced?'録音中 · 話し声を検出':'録音中'):'録音中';
  if(note)note.textContent=live?(m.speechMs>=220?'話し終わると自動で止まります。':'マイクに向かって話してください。'):'波形を取得できない場合は停止ボタンで終了できます。';
  if(live&&m.speechMs>=220&&now-m.lastVoice>=SILENCE_MS&&now-m.t0>=800)stopTake('silence');
  else if(live&&m.speechMs<220&&now-m.t0>=WAIT_VOICE_MS)stopTake('no-voice');
 },50);
}
function buttons(){return '<div class="actionbar"><button data-act="listen">▶ お手本を聞く</button><button data-act="nextline">次の文 ›</button></div>'}
function renderPanel(){window.KP_SCENE_MISSIONS?.stopAudio();const s=shot(),p=$('panel'),ids=speechIndices();
 if(mode==='subtitle'){p.innerHTML='<p class="note">'+esc(ep.subtitle)+'　文をタップするとその場面から再生できます。</p><div class="transcript" aria-label="字幕一覧">'+ep.shots.map((q,i)=>q.zh?'<article class="line" data-i="'+i+'"><div><div class="stamp">'+time(q.start)+' – '+time(q.start+q.duration)+' · '+esc(q.speaker)+'</div>'+alignedText(q,showPy)+(showJa?'<div class="jp">'+esc(q.ja)+'</div>':'')+'</div><div class="actions"><button data-line="'+i+'" aria-label="この文を聞く">▶</button><button data-repeat="'+i+'" aria-label="この文を繰り返す">↻</button></div></article>':'').join('')+'</div>';setLine();const list=p.querySelector('.transcript'),active=list?.querySelector('.line.active');if(list&&active)list.scrollTop=Math.max(0,active.offsetTop-list.offsetTop-4)}
 if(mode==='blank'){const solved=!!answers[index],completed=ids.filter(i=>answers[i]).length;p.innerHTML='<p class="note">音声を聞いて、空欄に入ることばを選ぼう。　'+completed+' / '+ids.length+' 文</p><div class="practice">'+alignedText(s,solved&&showPy,solved?esc(s.zh):blankText(s))+(solved&&showJa?'<div class="jp">'+esc(s.ja)+'</div>':'')+'<div class="actionbar"><button data-act="listen">▶ 文を聞く</button></div><div class="opts">'+s.options.map(o=>'<button data-answer="'+esc(o)+'" '+(solved?'disabled class="'+(o===s.blank?'right':'')+'"':wrong[index]===o?'class="wrong"':'')+'>'+esc(o)+'</button>').join('')+'</div><div class="response" role="status">'+(solved?'✓ 正解！ '+esc(s.hint):wrong[index]?'もう一度聞いてみよう。':'')+'</div>'+(solved?'<div class="actionbar"><button class="primary" data-act="nextline">'+(completed===ids.length?'もう一度練習':'次の文 ›')+'</button></div>':'')+'</div>'}
 if(mode==='shadow'){p.innerHTML='<p class="note">お手本を聞き、同じリズムで声に出そう。録音して聞き比べられます。　'+(ids.indexOf(index)+1)+' / '+ids.length+' 文</p><div class="practice">'+alignedText(s,showPy)+(showJa?'<div class="jp">'+esc(s.ja)+'</div>':'')+buttons()+recordControls()+'</div>'}
 if(mode==='key'){p.innerHTML='<p class="note">日常で使いたい表現。▶ で元の例文を聞けます。</p><div class="keylist">'+ids.map(i=>{const q=ep.shots[i];return '<article class="line" data-i="'+i+'"><div><div class="keymark">'+esc(q.key)+'</div><div class="jp">'+esc(q.hint)+'</div>'+alignedText(q,showPy)+(showJa?'<div class="jp">'+esc(q.ja)+'</div>':'')+'</div><div class="actions"><button data-line="'+i+'" aria-label="例文を聞く">▶</button></div></article>'}).join('')+'</div>';setLine()}
 window.KP_SCENE_MISSIONS?.mount(p,ep,mode,stop);
 $('caption').innerHTML=subtitle(s);
 refreshAudioControls();refreshSceneMask();
}
// Course entry is intentionally local. Only the large map-level entry opens
// the complete catalog. A lesson card never repeats all chapter choices.
const localEpisodes=config
 ?(params.has('unit')&&params.has('station')?episodes.filter(e=>e.unit===params.get('unit')&&e.station===Number(params.get('station'))):[])
 :(params.has('lesson')?episodes.filter(e=>e.lessons.includes(Number(params.get('lesson'))+1)):[]);
const lessonScope=localEpisodes.length>0;
if(lessonScope&&!localEpisodes.includes(ep))ep=localEpisodes[0];
const chapterThemes=config?.themes||['出会い・学校・仕事','通学・電話・食事・約束','旅・宿題・趣味','買い物・注文','道案内・移動','体調・貸し借り・天気','日常・交通・予定','状態・経験・到着','人物・教室・理解','方向・見え方・比較','変化・頼みごと','理由・条件・同時動作'];
const featured=config?config.featured.map(id=>episodes.find(e=>e.id===id)).filter(Boolean):episodes.slice(0,4);
function chapterOf(n){return Math.ceil(n/4)}
function groupEpisodes(g){if(lessonScope)return localEpisodes;if(g==='featured')return featured;if(config)return episodes.filter(e=>e.group===g);const n=Number(g);return episodes.filter(e=>e.lessons.some(x=>chapterOf(x)===n)).sort((a,b)=>Math.min(...a.lessons.filter(x=>chapterOf(x)===n))-Math.min(...b.lessons.filter(x=>chapterOf(x)===n)))}
const originLesson=params.has('lesson')?Number(params.get('lesson'))+1:0;
let group=params.get('group');if(!group||!groupEpisodes(group).includes(ep))group=config?(params.has('unit')?ep.group:featured.includes(ep)?'featured':ep.group):(originLesson&&ep.lessons.includes(originLesson)?String(chapterOf(originLesson)):featured.includes(ep)?'featured':String(chapterOf(ep.lessons[0])));
$('chapterPicker').innerHTML='<option value="featured">おすすめの4場面</option>'+chapterThemes.map((name,i)=>'<option value="'+(i+1)+'">'+(config?'':'第'+(i+1)+'章 · ')+esc(name)+'</option>').join('');
const displayEpisodes=lessonScope?localEpisodes:episodes;
$('sceneTotal').textContent=(lessonScope?'この課 · ':'全')+displayEpisodes.length+'場面 / '+displayEpisodes.reduce((n,e)=>n+e.shots.filter(s=>s.zh).length,0)+'文';
if(lessonScope){
 document.body.classList.add('kp-lesson-theater');
 $('chapterPicker').hidden=true;
 const row=document.querySelector('.scene-picker');
 if(localEpisodes.length===1){row.hidden=true;$('episodes').hidden=true;}
 else{const label=row.querySelector('label');label.firstChild.textContent='この課の場面 ';label.removeAttribute('for');}
}
function episodeCards(){const list=groupEpisodes(group);$('chapterPicker').value=group;$('episodes').innerHTML=list.map(e=>'<button class="episode" data-ep="'+e.id+'" aria-pressed="'+String(e===ep)+'"><img src="'+e.shots[0].img+'" alt="" loading="lazy"><span>'+esc(e.title)+'<small>'+(config?'生活会話 · ':'第'+e.lessons.filter(n=>group==='featured'||chapterOf(n)===Number(group)).join('・')+'課 · ')+e.shots.filter(s=>s.zh).length+'文</small></span></button>').join('')}
function choose(e){discardRecording();ep=e;index=0;answers={};wrong={};started=false;loop=false;$('loop').setAttribute('aria-pressed','false');mode='subtitle';tabs();$('seek').max=e.duration;episodeCards();prepare(0);if(!sourceLoading)say('');const u=new URL(location.href);u.searchParams.set('scene',e.id);u.searchParams.set('group',group);history.replaceState(null,'',u)}
function tabs(){document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.mode===mode)))}
$('chapterPicker').onchange=()=>{group=$('chapterPicker').value;const list=groupEpisodes(group);if(list.length)choose(list[0])};
$('episodes').onclick=e=>{const b=e.target.closest('[data-ep]');if(b){const selected=displayEpisodes.find(q=>q.id===b.dataset.ep);if(selected)choose(selected)}};

document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b||mode===b.dataset.mode)return;stop();discardRecording();mode=b.dataset.mode;loop=false;$('loop').setAttribute('aria-pressed','false');tabs();if(!shot().zh&&mode!=='subtitle')prepare(speechIndices()[0]);else renderPanel();say('')};
$('play').onclick=()=>running?stop():play({one:mode!=='subtitle'});$('coverPlay').onclick=()=>play({one:mode!=='subtitle'});$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('loop').onclick=()=>{if(guardMic()||sourceLoading)return;loop=!loop;$('loop').setAttribute('aria-pressed',String(loop));if(loop&&!running)play({one:true});};$('speed').onclick=()=>{rate=rate===.85?1:rate===1?.7:.85;a.playbackRate=rate;$('speed').textContent=rate+'×'};
$('py').onclick=()=>{showPy=!showPy;$('py').setAttribute('aria-pressed',String(showPy));$('py').textContent='ピンイン '+(showPy?'✓':'–');renderPanel()};$('ja').onclick=()=>{showJa=!showJa;$('ja').setAttribute('aria-pressed',String(showJa));$('ja').textContent='日本語 '+(showJa?'✓':'–');renderPanel()};
$('seek').onchange=()=>{if(guardMic()||sourceLoading){sync();return}const v=+$('seek').value;let i=ep.shots.findIndex(s=>v<s.start+s.duration);if(i<0)i=ep.shots.length-1;if(mode!=='subtitle'&&!ep.shots[i].zh)i=speechIndices().find(j=>j>=i)??speechIndices().at(-1);const was=running;prepare(i,Math.max(0,Math.min(ep.shots[i].duration-.02,v-ep.shots[i].start)));if(was)play({one:mode!=='subtitle'})};
function recordFailure(error,stage){
 if(error?.name==='NotReadableError'||error?.name==='TrackStartError')return 'マイクを開始できませんでした。他のアプリでの録音を止めて、もう一度お試しください。';
 if(error?.name==='NotAllowedError'||error?.name==='NotFoundError')return audioSession?.microphoneErrorMessage(error)||'マイクの使用許可を確認してください。';
 if(stage==='recorder')return '録音形式の準備に失敗しました。もう一度録音ボタンを押してください。';
 return audioSession?.microphoneErrorMessage(error)||'録音を開始できませんでした。もう一度お試しください。';
}
async function record(){
 if(recording?.state==='recording'){stopTake();return}
 if(guardMic())return;
 if(!audioSession||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){say('このブラウザでは録音できません。Safariなどの対応ブラウザでお試しください。');return}
 stop();discardRecording();const v=recordVersion;micPending=true;
 let m=null,acquired=null,stage='mic';
 try{
  // Set Safari's play-and-record category BEFORE creating/resuming the waveform context.
  // Request the microphone synchronously in the user's tap, just like the original lessons.
  const pending=audioSession.getMicrophone({audio:true});
  m=createMeter();renderPanel();say('マイクの使用を許可してください。');
  acquired=await pending;
  if(v!==recordVersion||mode!=='shadow'||document.hidden){releaseMic(acquired);if(v===recordVersion){micPending=false;closeMeter();renderPanel();say('録音を中止しました。')}return}
  stream=acquired;stage='recorder';
  const rec=audioSession.createRecorder(acquired),chunks=[];recording=rec;micPending=false;
  rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
  rec.onstop=()=>{if(v!==recordVersion){releaseMic(acquired);return}const reason=m.reason;closeMeter();releaseMic(acquired);recording=null;stream=null;
   const mime=rec.mimeType||chunks.find(x=>x.type)?.type||'';
   if(chunks.length){const blob=new Blob(chunks,mime?{type:mime}:{});if(blob.size)recordURL=URL.createObjectURL(blob)}renderPanel();
   say(!recordURL?'録音できませんでした。もう一度お試しください。':reason==='silence'?'✓ 録音を自動で終了しました。自分の声を聞いてみよう。':reason==='no-voice'?'声を検出できなかったため終了しました。聞き直すか、もう一度録音してください。':reason==='limit'?'録音時間の上限に達しました。自分の声を聞いてみよう。':'録音しました。自分の声を聞いてみよう。');
  };
  rec.onerror=e=>{if(v!==recordVersion)return;const message=recordFailure(e.error,'recorder');discardRecording();renderPanel();say(message)};
  rec.start();renderPanel();say('録音中。話し終わると自動で停止します。');monitor(m,acquired,rec);
 }catch(e){if(v!==recordVersion){releaseMic(acquired);return}const message=recordFailure(e,stage);discardRecording();renderPanel();say(message);console.warn('[KoePanda] Scene Theater recording:',stage,e?.name||e?.message)}
}

$('panel').onclick=e=>{const b=e.target.closest('button'),line=e.target.closest('[data-i]');if(!b){if(line&&mode==='subtitle'){loop=false;$('loop').setAttribute('aria-pressed','false');go(+line.dataset.i,false,true)}return}if(b.dataset.line!==undefined){loop=false;$('loop').setAttribute('aria-pressed','false');go(+b.dataset.line,true,true);return}if(b.dataset.repeat!==undefined){loop=true;$('loop').setAttribute('aria-pressed','true');go(+b.dataset.repeat,true,true);return}if(b.dataset.answer!==undefined){if(b.dataset.answer===shot().blank){answers[index]=true;delete wrong[index];renderPanel();sceneImage();if(!running){a.currentTime=0;play({one:true})}}else{wrong[index]=b.dataset.answer;renderPanel()}return}
 switch(b.dataset.act){case 'listen':if(guardMic()||sourceLoading)break;a.currentTime=0;play({one:true});break;case 'nextline':{if(guardMic())break;const ids=speechIndices();if(mode==='blank'&&ids.every(i=>answers[i])){answers={};wrong={};go(ids[0],true,true)}else{let i=ids.find(i=>i>index&&(mode!=='blank'||!answers[i]));if(i===undefined&&mode==='blank')i=ids.find(i=>!answers[i]);if(i!==undefined)go(i,true,true);else say(lessonScope?'最後の文です。この課の練習をもう一度聞いてみよう。':'最後の文です。別の場面も練習してみよう。')}break}case 'record':record();break;case 'recordplay':if(guardMic())break;if(recordURL){stop();recordPlayer?.pause();audioSession?.preparePlayback();recordPlayer=new Audio(recordURL);recordPlayer.playsInline=true;recordPlayer.play().catch(()=>say('録音を再生できませんでした。もう一度録音してください。'))}break;}
};
const from=Number(params.get('lesson'));if(config){const origin=episodes.find(e=>e.unit===params.get('unit')&&e.station===Number(params.get('station')));$('back').href=origin?(origin.returnPath?'./'+origin.returnPath:'./pre4.html?unit='+encodeURIComponent(origin.unit)+'&station='+origin.station):config.back;}else if(params.has('lesson')&&Number.isInteger(from)&&from>=0&&from<48)$('back').href='./grade4.html?lesson='+from;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording?.state==='recording')stopTake('manual')});window.addEventListener('pagehide',()=>{stop();discardRecording();sourceSerial++;for(const url of clipURLs.values())URL.revokeObjectURL(url);clipURLs.clear()});window.addEventListener('pageshow',e=>{if(e.persisted&&config)location.reload()});choose(ep);
})();
