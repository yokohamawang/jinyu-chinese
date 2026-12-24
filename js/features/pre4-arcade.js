/* Pre4 optional arcade: exact existing word or explicit recorded example, no score writes. */
(() => {
 'use strict';
 const menu=window.KP_PRE4_ARCADE_MENU,main=document.getElementById('p4GameMain'),back=document.getElementById('p4GameBack'),q=new URLSearchParams(location.search);
 const unit=q.get('unit')||'',station=Number(q.get('station')),ordinal=menu?.ordinal(unit,station)??-1,t=menu?.mode(unit,station),data=window.KP_PRE4_ARCADE_DATA?.[unit]?.[station-1];
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const lessonHref=ordinal>=0?menu.lessonHref(unit,station):'./pre4.html';
 const mapHref=ordinal>=0?menu.mapHref(unit,station):'./pre4.html';
 back.href=mapHref;
 let dead=false,finished=false,soundOn=true,teardown=null,active=null,serial=0,context=null,resolveActive=null,timeout=0,packCache=new Map(),voiceCache=new Map();
 const clips=window.KP_COURSE_CLIPS||{};
 function error(message){
  main.removeAttribute('aria-busy');main.innerHTML='<div class="pre4-card"><h1>ことばゲーム</h1><p role="alert">'+esc(message)+'</p><a href="'+esc(mapHref)+'" class="pre4-button">学習ロードに戻る</a></div>';
 }
 function mount(){
  const words=data.words,art='./'+data.art,kind=t.id.toLowerCase(),module=window[( ['CUBE','MATCH','SNAKE'].includes(t.id)?'KP_PRE4_ARCADE_':'KP_G4_ARCADE_')+t.id];
  if(!module?.mount){error('ゲームを読み込めませんでした。もう一度お試しください。');return}
  main.innerHTML='<div class="p4-game-heading"><div><small>レッスン '+station+' ／ '+window.KP_PRE4_STATIONS[unit].length+' · ことばゲーム</small><h1>'+esc(data.title)+'</h1></div><a href="'+esc(lessonHref)+'" class="p4-lesson-return">レッスンへ ›</a></div>'+
  '<div class="p4-audio-strip" id="p4Voice" role="status" aria-live="polite"><b>音声</b><span>ことば・例文の音声を聞けます</span></div>'+
  '<div id="p4Game" class="g4-arcade g4-arcade-'+kind+'" data-arcade-mode="'+t.id+'" data-arcade-lesson="'+ordinal+'" data-pre4-native-pinyin></div>'+
  '<nav class="p4-game-footer"><a href="'+esc(mapHref)+'">‹　学習ロードへ戻る</a></nav>';
  main.removeAttribute('aria-busy');
  const root=main.querySelector('#p4Game'),voice=main.querySelector('#p4Voice');
  const inlineTitle=['SNAKE','CUBE','MATCH'].includes(t.id);
  root.innerHTML=(inlineTitle?'':'<div class="arcade-top"><div class="arcade-title">'+esc(t.label)+'</div><button type="button" class="arcade-sfx" aria-label="音声" aria-pressed="true">♪</button></div>')+'<div class="arcade-body"></div><div class="arcade-result" hidden></div>';
  const body=root.querySelector('.arcade-body'),result=root.querySelector('.arcade-result'),toggle=root.querySelector('.arcade-sfx');
  function clearHighlight(){root.querySelectorAll('.arcade-speaking').forEach(el=>el.classList.remove('arcade-speaking'));voice.classList.remove('is-speaking')}
  function stop(){
   serial++;clearTimeout(timeout);timeout=0;
   if(active){try{if(active instanceof HTMLAudioElement){active.onended=active.onerror=active.onplaying=null;active.pause()}else {active.onended=null;active.stop()}}catch(_){}active=null}
   clearHighlight();
   if(resolveActive){const resolve=resolveActive;resolveActive=null;resolve()}
  }
  function showVoice(w,type,text){
   const label=type==='word'?'単語音声':type==='example'?'例文音声':'音声';
   const v=type==='example'&&w.example?String(w.example.zh):w.zh;
   const i=type==='example'?v.indexOf(w.zh):-1;
   const html=i>=0?esc(v.slice(0,i))+'<mark>'+esc(w.zh)+'</mark>'+esc(v.slice(i+w.zh.length)):esc(v);
   voice.innerHTML='<b>'+label+'</b><span lang="zh-CN">'+html+'</span>'+(text?'<small>'+esc(text)+'</small>':'');
  }
  let prefetched=false;
  function warm(){
   if(dead||prefetched||navigator.connection?.saveData)return;prefetched=true;
   for(const w of words){
    if(w.audio)recordedFile(w.audio).catch(()=>{});
    else{const entry=clips[w.clip]||clips[w.example?.clip];if(entry)pack(entry[0]).catch(()=>{})}
   }
  }
  function prime(){
   if(dead||!soundOn)return;
   try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(Ctx){context??=new Ctx();if(context.state!=='running')context.resume().catch(()=>{})}
   }catch(_){}
   warm();
  }
  // Unlock speech on a real pointer/touch/key gesture before physics or delayed
  // match callbacks run. Safari must not rely on an asynchronous gesture.
  for(const event of ['pointerdown','pointerup','touchend','keydown','click'])root.addEventListener(event,prime,{capture:true,passive:true});
  function recordedFile(file){
   if(voiceCache.has(file))return voiceCache.get(file);
   const pending=fetch('./'+file).then(r=>{if(!r.ok)throw Error('missing recording');return r.arrayBuffer()}).catch(e=>{voiceCache.delete(file);throw e});
   voiceCache.set(file,pending);if(voiceCache.size>8)voiceCache.delete(voiceCache.keys().next().value);return pending;
  }
  function pack(name){
   if(packCache.has(name)){const x=packCache.get(name);packCache.delete(name);packCache.set(name,x);return x}
   const req=fetch('./assets/audio/course-lessons/'+encodeURIComponent(name)).then(r=>{if(!r.ok)throw Error('missing recording');return r.arrayBuffer()}).catch(e=>{packCache.delete(name);throw e});
   packCache.set(name,req);if(packCache.size>5)packCache.delete(packCache.keys().next().value);return req;
  }
  function play(i){
   if(dead||!words[i])return Promise.resolve();
   stop();const w=words[i],file=w.audio,clip=w.clip&&clips[w.clip]?w.clip:(w.example?.clip&&clips[w.example.clip]?w.example.clip:null),type=file||w.clip&&clips[w.clip]?'word':clip?'example':'none';
   if(!soundOn){showVoice(w,type,'音声オフ');return Promise.resolve()}
   if(!file&&!clip){showVoice(w,'none','音声は準備中です');return Promise.resolve()}
   showVoice(w,type,'');const stamp=serial;
   try{window.KP_AUDIO_SESSION?.preparePlayback()}catch(_){}
   return new Promise(resolve=>{
    resolveActive=resolve;let ended=false;
    const highlight=()=>{if(stamp!==serial||dead||ended)return;voice.classList.add('is-speaking');root.querySelectorAll('[data-arcade-word="'+i+'"]').forEach(el=>el.classList.add('arcade-speaking'))};
    const done=(failed=false)=>{
     if(stamp!==serial||dead||ended)return;ended=true;
     clearTimeout(timeout);timeout=0;active=null;resolveActive=null;clearHighlight();
     if(failed)showVoice(w,type,'再生できませんでした。もう一度お試しください。');
     resolve();
    };
    timeout=setTimeout(()=>{if(stamp===serial){if(active)try{active.pause?active.pause():active.stop()}catch(_){}done(true)}},12000);
    try{
     const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){done(true);return}
     context??=new Ctx();
     const resume=context.state==='running'?Promise.resolve():context.resume();
     let source;
     if(file){source=recordedFile(file).then(bytes=>bytes.slice(0))}
     else{
      const [name,start,len]=clips[clip];
      source=pack(name).then(bytes=>{if(start<0||len<1||start+len>bytes.byteLength)throw Error('bad recording range');return bytes.slice(start,start+len)});
     }
     Promise.all([resume,source]).then(([,bytes])=>{
      if(stamp!==serial||dead||ended)return null;
      return context.decodeAudioData(bytes);
     }).then(buffer=>{
      if(!buffer||stamp!==serial||dead||ended)return;
      const src=context.createBufferSource();src.buffer=buffer;src.connect(context.destination);active=src;src.onended=()=>{try{src.disconnect()}catch(_){}done()};src.start();highlight();
     }).catch(()=>done(true));
    }catch(_){done(true)}
   })
  }
  // Reuse existing recorded pronunciation only. Game reactions use visuals/haptics.
  function fx(ok=true){if(!dead)try{navigator.vibrate?.(ok?16:28)}catch(_){}}
  function finish(options={}){
   if(finished||dead)return;finished=true;
   root.dataset.arcadeComplete='true';
   if(options?.native)return;
   result.hidden=false;
   result.innerHTML='<div class="arcade-confetti" aria-hidden="true">'+Array.from({length:26},(_,i)=>'<i style="--n:'+i+';--x:'+((i*37)%99)+'%;--c:'+['#fbd776','#7aedc4','#e9bcfa','#ffa18f'][i%4]+'"></i>').join('')+'</div><div class="arcade-win"><img src="./assets/hanzi/xiaoyin/xiaoyin-cheer.webp" alt=""><h2>大成功！</h2><b>'+words.length+' / '+words.length+'</b><p>ことばをクリアしたよ！</p><button type="button" data-arcade-replay>もう一度</button><a href="'+esc(lessonHref)+'" class="arcade-return">レッスンに戻る</a></div>';
   result.querySelector('[data-arcade-replay]').onclick=restart;
  }
  function restart(){
   if(dead)return;teardown?.();teardown=null;stop();finished=false;delete root.dataset.arcadeComplete;
   result.hidden=true;result.innerHTML='';body.innerHTML='';body.className='arcade-body';
   teardown=module.mount(body,{words,art,lesson:ordinal,unit,station,play,stop,fx,finish,escape:esc,shuffle})||null;
  }
  if(toggle)toggle.onclick=()=>{soundOn=!soundOn;toggle.setAttribute('aria-pressed',String(soundOn));toggle.textContent=soundOn?'♪':'×';if(!soundOn)stop();else prime()};
  window.addEventListener('pagehide',()=>{dead=true;teardown?.();stop();context?.close().catch(()=>{});packCache.clear();voiceCache.clear()},{once:true});
  restart();
  // Fetch only the present lesson, without playing audio automatically.
  setTimeout(warm,700);
 }
 (async()=>{
  if(!data||!t||!Array.isArray(data.words)||data.words.length<2||data.title!==window.KP_PRE4_STATIONS?.[unit]?.[station-1]?.title){error('レッスンが見つかりません。');return}
  try{
   const progress=await window.KP_LESSON_UNLOCK.load('pre4-lessons');
   if(!progress.unlocked(unit,station)){error('このレッスンはまだ開いていません。');return}
   mount()
  }catch(e){error('レッスンを確認できませんでした。もう一度お試しください。')}
 })();
})();
