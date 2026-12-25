import {frames as storyFrames,profiles as storyProfiles} from './story-profiles.mjs?v=301.677';
import {voiceParts,playTownVoice} from './voice-sequence.mjs?v=301.659';
import {judge} from './geometry.mjs';
import {strokes as firstStrokes} from './writing-data.mjs';
import {bank as secondStrokes} from '../workshop/bank-station-two.mjs?v=301.565';
import {words as secondWords,reading as secondReading} from './station-two.mjs?v=301.565';
import {bank as thirdStrokes} from '../workshop/bank-station-three.mjs?v=301.568';
import {words as thirdWords,reading as thirdReading} from './station-three.mjs?v=301.568';
import {words as fourthWords,reading as fourthReading} from './station-four.mjs?v=301.575';
import {bank as fourthStrokes} from '../workshop/bank-station-four.mjs?v=301.575';
const params=new URLSearchParams(location.search);
const station=params.get('station'),requested=params.get('deck')||'';
const custom=/^pre4-u\d{2}-l\d{2}$/.test(requested);
let deckLoaded=false;
const second=station==='02',third=station==='03',fourth=station==='04';
const customVoice=custom||third?new Audio():null;
const strokes=fourth?fourthStrokes:third?thirdStrokes:second?secondStrokes:firstStrokes;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const firstWords={
 ni:{label:'你',meaning:'あなた',py:'nǐ',character:'你',x:23,course:'pre4-001',lines:[['','好！','こんにちは、とあいさつ。'],['','好！欢迎你。','相手に声をかけます。']]},
 hao:{label:'好',meaning:'よい・元気',py:'hǎo',character:'好',x:49,course:'pre4-001',lines:[['你','！','「你好」の後ろの字。'],['你','，很高兴见到你！','会えてうれしい、と続けます。']]},
 xie:{label:'谢',meaning:'お礼を言う字',py:'xiè',character:'谢',x:74.5,course:'pre4-002',fill:'谢谢',lines:[['','你！','「ありがとう」とお礼を言います。'],['','你帮我。','助けてくれたことにお礼。']]}
};
const firstReading={
 ni:[[[],['Nǐ'],['hǎo']],[[],['Nǐ'],['hǎo','Huān','yíng','nǐ']]],
 hao:[[['Nǐ'],['hǎo'],[]],[['Nǐ'],['hǎo'],['hěn','gāo','xìng','jiàn','dào','nǐ']]],
 xie:[[[],['Xiè','xie'],['nǐ']],[[],['Xiè','xie'],['nǐ','bāng','wǒ']]]
};
export let words=fourth?fourthWords:third?thirdWords:second?secondWords:firstWords;
let reading=fourth?fourthReading:third?thirdReading:second?secondReading:firstReading;
// Literal full-sentence Japanese meanings for the original four station decks.
 // Later scene decks already carry the authoritative Japanese sentence.
const originalJapanese=fourth?{
 qi3:['そろそろ起きましょう！','私は7時に起きます。'],
 zai:['また明日！','もう一度言ってください。'],
 jian:['また明日会いましょう！','あなたに会いたいです。']
}:third?{
 dui:['ごめんなさい！','あなたの言うとおりです。'],
 qi3:['ごめんなさい。','私は7時に起きます。'],
 zai:['さようなら！','もう一度言ってください。']
}:second?{
 bu:['どういたしまして！','お礼はいりません！'],
 ke:['お客さん、ようこそ！','あなたはお客さんです。'],
 qi:['どういたしまして！','今日はいい天気です。']
}:{
 ni:['こんにちは！','こんにちは！ようこそ。'],
 hao:['こんにちは！','こんにちは、お会いできてうれしいです！'],
 xie:['ありがとう！','助けてくれてありがとう。']
};
function paintJapaneseMeaning(){
 const q=queue[idx],line=$('#sentence-ja');
 const meaning=q?.type==='context'?(custom?words[q.key]?.scene?.ja:originalJapanese[q.key]?.[q.variant??0]):'';
 line.textContent=meaning?'日本語：'+meaning:'';
 line.hidden=!meaning;
}
let pinyin=true,shownAnswer=false;
try{pinyin=localStorage.getItem('kp-hanzi-town-pinyin')!=='off';}catch{}
function paintPinyin(finalRound=null){
 const btn=$('#pinyin-switch'),sentence=finalRound?$('#final-sentence'):$('#sentence'),q=finalRound||queue[idx];
 btn.setAttribute('aria-pressed',String(pinyin));btn.textContent=pinyin?'ピンイン：入':'ピンイン：切';
 if(!finalRound)btn.hidden=q?.type!=='context';
 sentence.hidden=q?.type!=='context';
 sentence.classList.toggle('no-pinyin',!pinyin);
 sentence.replaceChildren();
 if(sentence.hidden)return;
 const item=words[q.key],v=q.variant??0,[a,b]=item.lines[v],[pa,pfill,pb]=reading[q.key][v];
 const fill=item.fill||item.label;
 let prev=null;
 function append(text,syllables,kind){
  let n=0;
  for(const char of text){
   if(!/\p{Script=Han}/u.test(char)){
    const mark=document.createElement('span');mark.className='sentence-punct';mark.textContent=char;
    (prev||sentence).append(mark);continue;
   }
   const unit=document.createElement('span');unit.className='sentence-unit';
   const ruby=document.createElement('ruby');ruby.className='sentence-ruby'+(kind?' '+kind:'');
   const base=document.createElement('span');base.className='sentence-base';
   const rt=document.createElement('rt');rt.lang='zh-Latn';
   const hide=kind==='blank';
   base.textContent=hide?'　':char;
   if(hide)base.setAttribute('aria-label','空欄');
   rt.textContent=hide?'':(syllables[n]||'');rt.hidden=!pinyin;
   ruby.append(base,rt);unit.append(ruby);sentence.append(unit);prev=unit;n++;
  }
 }
 append(a,pa,'');append(fill,pfill,shownAnswer||finalRound?'answer':'blank');append(b,pb,'');

}
const houses=$$('.house'),board=$('#board'),app=$('#app'),ns='http://www.w3.org/2000/svg';
let order=Object.keys(words);
const picture=k=>'assets/'+k+'.webp';
const pictureHint={bu:'おやつを差し出され、手のひらを見せて断る子',ke:'かばんを持った来訪者を玄関で迎える人',qi:'息を吹きかけて風車を回す子',dui:'積み木を倒してしまい、頭を下げる子',qi3:'朝、ベッドから起き上がる子',zai:'橋のそばで手を振って別れる二人',jian:'川辺で出会い、向かい合ってあいさつする二人'};
if(second){
 document.documentElement.classList.add('station-two');
 document.title='小音の案内所 | KoePanda';
 $('#town').setAttribute('aria-label','小音の案内所');
 $('.brand span').textContent='小音の案内所';
 $('#caption').textContent='準4級 · お客さんを迎える';
 $('#home .eyebrow').textContent='今日のおしごと · ことばの案内所';
 $('#title').textContent='お客さんを迎えよう。';
 $('#home h1 + p').textContent='絵と音から短い会話へ。小音と一緒に返事を届けよう。';
 houses.forEach((h,i)=>h.dataset.stop=order[i]);
 $('#result-title').textContent='三つの字で案内できた！';
}
if(third){
 document.documentElement.classList.add('station-three');
 document.title='小音のことば広場 | KoePanda';
 $('#town').setAttribute('aria-label','小音のことば広場');
 $('.brand span').textContent='小音のことば広場';
 $('#caption').textContent='準4級 · おわびと別れのあいさつ';
 $('#home .eyebrow').textContent='今日のおしごと · 広場のことば';
 $('#title').textContent='広場でひとこと。';
 $('#home h1 + p').textContent='小音と「ごめんね」「またね」のことばを届けよう。';
 houses.forEach((h,i)=>h.dataset.stop=order[i]);
 $('#result-title').textContent='広場にことばがとどいた！';
}
if(fourth){
 document.documentElement.classList.add('station-four');
 document.title='见の駅・ことばの船着き場 | KoePanda';
 $('#town').setAttribute('aria-label','ことばの船着き場');
 $('.brand span').textContent='ことばの船着き場';
 $('#caption').textContent='準4級 · 復習と「见」';
 $('#home .eyebrow').textContent='ことばの船着き場';
 $('#title').textContent='また会おう。';
 $('#home h1 + p').textContent='「起」「再」を思い出し、新しい「见」を使ってみよう。';
 houses.forEach((h,i)=>h.dataset.stop=order[i]);
 $('#result-title').textContent='また会うことばを届けた！';
}
let mode='home',queue=[],idx=0,locked=false,errors=new Map(),results=[],serial=0,voiceTimeout=0,nextId=0,landId=0,run=-1;
let stopSpeech=null,reviewRows=null,voiceReady=false,listenTapAfter=0;
const waitReview=new URLSearchParams(location.search).has('review')&&window.parent!==window;
const profileKey=station||'01';
const story=!custom&&!waitReview&&Object.hasOwn(storyProfiles,profileKey)?storyProfiles[profileKey]:null;
const storyMode=Boolean(story)||custom;
const storyAudio=story?new Audio():null;
let stopStoryAudio=null;
function storyImage(frame){
 if(custom){
  if(!deckLoaded)return;
  const img=$('#first-story-art'),town=$('#town'),tile=$('#kp692-tile');
  // The opening illustration is fixed for a station, never a clue keyed to
  // the current answer. The matching scene is shown only after answering.
  const scene=words[frame==='intro'?order[0]:frame]?.scene;if(!scene)return;
  town.classList.add('kp687-reveal');
  const url=new URL('../../../'+scene.src,location.href).href;
  town.style.setProperty('--scene-art', 'url('+JSON.stringify(url)+')');
  town.style.setProperty('--scene-x',(scene.tile?.[0]||0)*50+'%');
  town.style.setProperty('--scene-y',(scene.tile?.[1]||0)*100/3+'%');
  town.classList.toggle('kp692-tiled',!!scene.tile);
  town.classList.toggle('kp692-mural',scene.src.endsWith('/mural/greet.webp'));
  tile.hidden=!scene.tile;
  img.hidden=!!scene.tile;
  if(!scene.tile&&img.src!==url)img.src=url;
  const cast=$('#kp687-cast');
  cast.hidden=!scene.cast;
  if(scene.cast)cast.src=new URL('../../../'+scene.cast,location.href).href;
  return;
 }
 if(!storyMode)return;
 const img=$('#first-story-art'),[file,scene]=storyFrames[frame];
 img.classList.remove('reveal');
 if(img.dataset.frame!==frame){
  img.src='assets/'+file+'.webp';
  img.dataset.frame=frame;
  if(frame!==story.intro){void img.offsetWidth;img.classList.add('reveal');}
 }
 img.hidden=false;
 $('#town').setAttribute('aria-label',scene);
}
function playStoryWord(word,after){
 const audio=storyAudio,started=performance.now();
 let timer=0,settled=false;
 const clean=()=>{clearTimeout(timer);audio.removeEventListener('ended',end);audio.removeEventListener('error',end);audio.pause();stopStoryAudio=null;};
 const end=()=>{if(settled)return;settled=true;clean();after(started);};
 stopStoryAudio=()=>{if(!settled){settled=true;clean();}};
 audio.addEventListener('ended',end);
 audio.addEventListener('error',end);
 // Existing, fixed Mandarin clips. Advance safely if the browser cannot play one.
 audio.src='../post/audio/'+word.audio;
 timer=setTimeout(end,3500);
 audio.play().catch(end);
}
if(story){
 app.classList.add('first-scene');
 if(profileKey!=='01')app.classList.add('followup-scene');
 $('#town').setAttribute('role','img');
 storyImage(story.intro);
 const assetKeys=new Set([...Object.values(story.cue).map(([frame])=>frame),...Object.values(story.context).flat()]);
 for(const frame of assetKeys){const img=new Image();img.src='assets/'+storyFrames[frame][0]+'.webp';}
 const [eyebrow,title,summary,resultTitle]=story.home;
 $('#home .eyebrow').textContent=eyebrow;
 $('#title').textContent=title;
 $('#home h1 + p').textContent=summary;
 $('#start').textContent='練習をはじめる';
 $('#done .eyebrow').textContent='練習クリア';
 $('#result-title').textContent=resultTitle;
}
const emit=(type,detail={})=>{if(window.parent!==window)window.parent.postMessage({type,...detail},location.origin);};
function reviewEvent(q,action,wrong){
 emit('kp-first-practice',{event:{action,word:q.key,kind:q.type,variant:q.type==='context'?q.variant:0,wrong}});
}
let writing=null,lines=[],draw=null,ghost=true;
function randomize(items){const a=[...items];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a;}
const key=()=>queue[idx]?.key, current=()=>words[key()], phrase=()=>current().lines[queue[idx]?.variant??run%2];
function state(which){
 mode=which;app.dataset.mode=which;
 for(const el of ['home','round','done','write'])$('#'+el).hidden=which!==el;
 $('#back').hidden=which==='home';$('#caption').hidden=which!=='home';
 $('#back').textContent=which==='write'?'結果へ戻る':storyMode?'はじめに戻る':'町へ戻る';
 if(which==='home'&&storyMode)storyImage(custom?'intro':story.intro);
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
function stopAudio(options){
 serial++;stopStoryAudio?.();if(customVoice){customVoice.onplaying=customVoice.onended=customVoice.onerror=null;customVoice.pause();}clearTimeout(voiceTimeout);const draining=stopSpeech?.(options)===true;stopSpeech=null;
 $('#hear').removeAttribute('aria-busy');$('#hint').removeAttribute('aria-busy');
 $('#final-hear').removeAttribute('aria-busy');
 return draining;
}
const isContext=()=>queue[idx]?.type==='context';
const readLabel=(type)=>type==='word'?'ことばを聞く':'文を聞く';
function buttonHear(label){$('#hear').textContent='♪ '+label;}
function resetReadControls(){
 buttonHear(readLabel(isContext()?'full':'word'));
 $('#hint').textContent=isContext()?'ヒントを聞く':'ヒント';
}
function voiceStatus(base,detail){
 return base+(detail?'（音声コード：'+detail+'）':'');
}
function speak(type,{automatic=false,after=null,last=null,answer=false}={}){
 const q=last||queue[idx];
 if(!q||(last?mode!=='done':mode!=='round'))return;
 const draining=stopAudio(answer?{drain:true}:undefined);
 const short=type==='word'||type==='hint';
 const my=serial, btn=last?$('#final-hear'):type==='hint'?$('#hint'):$('#hear');
 if(!last)resetReadControls();
 else{$('#final-voice-status').textContent='';btn.textContent='♪ さいごの文を聞く';}
 let started=false;
 function onStart(){
  if(my!==serial||started)return;
  started=true;voiceReady=true;clearTimeout(voiceTimeout);
  if(custom||!answer&&!last)voiceTimeout=setTimeout(()=>end(true),short?6500:11000);
  btn.setAttribute('aria-busy','true');
  if(last)btn.textContent='♪ 再生中…';
  else if(btn.id==='hint')btn.textContent='単語を再生中…';
  else if(!answer)buttonHear('再生中…');
 }
 function end(failure=false,failurePath=''){
  if(my!==serial)return;
  if(failure)voiceReady=false;
  stopAudio();
  if(last){
   btn.textContent='♪ さいごの文を聞く';
   if(failure)$('#final-voice-status').textContent=voiceStatus('音声を再生できませんでした。もう一度お試しください。',failurePath);
  }else resetReadControls();
  if(!last&&failure&&!locked)$('#hinttext').textContent=automatic?'音声ボタンか、ヒントを使えます。':'中国語音声を再生できません。ヒントで続けられます。';
  after?.({failure,started,failurePath});
 }
 const word=words[q.key];
 const fixedEarlyQi=third&&!reviewRows&&type==='word'&&word.character==='起';
 if(custom||fixedEarlyQi){
  // Town always uses its matching source recording in the adaptable stations.
  // For full sentences use the original complete line, including the blank.
  const full=type!=='word'&&type!=='hint';
  const clip=fixedEarlyQi?'games/hanzi-station/town/assets/qi3-301.709.wav':full?word.scene.audio:word.recordingUrl;
  const href=clip?new URL('../../../'+clip,location.href).href:
    !full&&word.recording?'data:audio/mpeg;base64,'+word.recording:'';
  function playStatic(started,done,failed){
   if(!href){failed();return;}
   customVoice.preload='auto';customVoice.playsInline=true;
   customVoice.onplaying=started;
   customVoice.onended=done;
   customVoice.onerror=failed;
   if(customVoice.src!==href)customVoice.src=href;
   else customVoice.currentTime=0;
   try{customVoice.play().catch(failed);}catch(_){failed();}
   return ()=>{customVoice.onplaying=customVoice.onended=customVoice.onerror=null;customVoice.pause();};
  }
  voiceTimeout=setTimeout(()=>end(true,'recording-timeout'),full?7500:8500);
  // Complete sentence recordings and neutral-tone cues in real words are not
  // substituted. Bare syllables use the very same route as the chapter quiz.
  const shared=!fixedEarlyQi&&!full&&!word.listenPrompt&&!word.fixedRecording&&window.parent!==window
    ? window.parent.KP_HANZI_UNIT_TEST?.playLearningPrompt : null;
  if(shared)stopSpeech=shared({char:word.character,pinyin:word.py},{
    onStart,onEnd:()=>end(),onError:()=>end(true,'single-audio'),playStatic
  });
  else playStatic(onStart,()=>end(),()=>end(true,'recording-play'));
  return;
 }
 const parts=voiceParts(type,word,word.lines[q.variant??0]);
 if(answer||last){
  const session=window.KP_AUDIO_SESSION;
  const voices=window.speechSynthesis?.getVoices?.();
  if(!session?.speakMandarinWithRecovery){end(true,'player-unavailable');return;}
  if(voices?.length&&!voices.some(v=>/^zh([-_]|$)/i.test(v.lang))){end(true,'zh-unavailable');return;}
  const cancel=session.speakMandarinWithRecovery(parts[0],{rate:0.66,queued:draining,onStart,onResult:({failure,failurePath})=>end(failure,failurePath)});
  if(my===serial)stopSpeech=cancel;
  return;
 }
 voiceTimeout=setTimeout(()=>end(true),2200);
 const cancel=playTownVoice(parts,{
  speak:(text,options)=>{
   const speak=window.KP_AUDIO_SESSION?.speakMandarin;
   const voices=window.speechSynthesis?.getVoices?.();
   if(!speak||(voices?.length&&!voices.some(v=>/^zh([-_]|$)/i.test(v.lang))))throw new Error('mandarin_unavailable');
   return speak(text,{...options,onStart,immediate:true});
  },
  rate:short?0.82:0.66,onEnd:()=>end(),onError:()=>end(true)
 });
 if(my===serial)stopSpeech=cancel;
}
function advance(expected,{readFromAnswer=false}={}){
 if(mode!=='round'||!locked||idx!==expected)return;
 stampArrival(queue[idx]);idx++;render({readFromAnswer});
}
function clearStep(){stopAudio();clearTimeout(landId);clearTimeout(nextId);locked=false;$('#flight').classList.remove('run');for(const h of houses)h.classList.remove('hit','active');}
function start(){
 clearStep();$('#final-hear').textContent='♪ さいごの文を聞く';$('#final-voice-status').textContent='';run++;idx=0;errors=new Map();results=[];
 const r=order.map((_,i)=>order[(i+run)%order.length]),s=custom?[...r]:[r[2],r[0],r[1]];
 queue=reviewRows?reviewRows.map(x=>({...x})): [...r.map(key=>({key,type:'listen',variant:0})),...s.map(key=>({key,type:'context',variant:custom?0:run%2}))];
 houses.forEach(h=>h.classList.remove('lit','read'));$('#town').classList.remove('win');
 state('round');render();
}
function visibleProgress(){
 $('#progress').textContent=(idx+1)+' / '+queue.length;
 const strip=$('#pips');strip.replaceChildren();strip.style.gridTemplateColumns='repeat('+queue.length+',1fr)';
 for(let i=0;i<queue.length;i++){const e=document.createElement('i');e.className= i<idx?'done':i===idx?'active':'';strip.append(e);}
}
const listenFeedback=word=>'✓ '+word.label+' '+word.py;
function render({readFromAnswer=false}={}){
 clearStep();listenTapAfter=readFromAnswer?performance.now()+200:0;
 if(idx>=queue.length){finish();return;}
 const q=queue[idx],d=current(),listen=q.type==='listen',pic=$('#clue'),hear=$('#hear');
 shownAnswer=false;paintPinyin();paintJapaneseMeaning();if(storyMode)storyImage(custom?'intro':story.intro);
 $('#prompt').dataset.type=q.type;$('#stage').textContent=reviewRows?'まちがい復習':listen?(storyMode?'音と漢字':'絵と音'):(storyMode?'会話':'会話で届ける');
 $('#round-title').textContent=listen?(custom&&d.listenPrompt?d.listenPrompt:'聞こえた漢字を選ぼう。'):storyMode?'空欄に入る漢字を選ぼう。':'ことばを入れて、カードを届けよう。';
 $('#delivery').textContent='';$('#delivery').classList.remove('good');
 $('#hinttext').textContent=listen?'ことばを一つ選んでね。':'空欄に入ることばを選ぼう。';
 $('#hint').disabled=false;$('#hint').hidden=false;hear.hidden=false;hear.disabled=false;hear.style.visibility='';resetReadControls();
 pic.hidden=!listen||storyMode;
 if(listen&&!storyMode){pic.src=picture(q.key);pic.alt=second||third||fourth?pictureHint[q.key]:'';}
 visibleProgress();const list=$('#choices');list.replaceChildren();
 for(const k of randomize(order)){const b=document.createElement('button');b.type='button';b.lang='zh-Hans';b.dataset.word=k;b.textContent=listen?words[k].label:(words[k].fill||words[k].label);b.onclick=()=>choose(k,b);list.append(b);}
 const h=houses.find(e=>e.dataset.stop===q.key);h?.classList.add('active');
 if(readFromAnswer){
  // Show the previous answer while the new prompt plays, never its target.
  const answered=words[results.at(-1).key];
  $('#delivery').textContent=listenFeedback(answered);$('#delivery').classList.add('good');
 }
 if(readFromAnswer||voiceReady||(custom&&!listen))speak(listen?'word':'full',{automatic:true});
 else if(idx===0)$('#hinttext').textContent=listen?'まず「ことばを聞く」を押してね。':'まず「文を聞く」を押してね。';
}
function stampArrival(q){
 const h=houses.find(x=>x.dataset.stop===q?.key);h?.classList.add('lit','hit');if(q?.type==='context')h?.classList.add('read');
}
function choose(picked,button){
 if(locked||mode!=='round'||performance.now()<listenTapAfter)return;
 if(picked!==key()){
  errors.set(key(),1+(errors.get(key())||0));
  queue[idx].missed=true;reviewEvent(queue[idx],'miss',picked);
  if(custom)$('#delivery').classList.remove('good');
  $('#delivery').textContent='おしい。手がかりを見直そう。';
  button.classList.remove('miss');requestAnimationFrame(()=>button.classList.add('miss'));
  return;
 }
 const q=queue[idx],d=current(),expected=idx,final=expected===queue.length-1;
 const revealStarted=performance.now();
 const cue=story?.cue[q.key];
 const frame=q.type==='context'?story?.context[q.key]?.[q.variant??0]:cue?.[0];
 locked=true;
 // A transition timer is not a reliable playback gesture on mobile.
 // Only adjacent listen questions in main adapted lessons can move now.
 // Keep the same prompt player and show the result on the next question.
 if(custom&&!reviewRows&&q.type==='listen'&&queue[expected+1]?.type==='listen'){
  results.push(q);emit('kp-first-stage',{stage:1,char:d.character});
  advance(expected,{readFromAnswer:true});
  return;
 }
 // Start whole-sentence speech directly in the choice's user gesture, before
 // rendering the answer or launching delivery effects. Last and other replies
 // follow the same speech path.
 if(q.type==='context'){
  speak('full',{answer:true,after:({failure,failurePath})=>{
   if(final&&failure){q.narrationFailed=true;q.narrationFailurePath=failurePath;}
   const ms=performance.now()-revealStarted;
   nextId=setTimeout(()=>advance(expected),Math.max(180,950-ms));
  }});
 }else{
  stopAudio();resetReadControls();
  if(story)playStoryWord(cue[1],started=>{nextId=setTimeout(()=>advance(expected),Math.max(180,1550-(performance.now()-started)));});
  else nextId=setTimeout(()=>advance(expected),1240);
 }
 $('#hear').disabled=true;$('#hint').disabled=true;
 if(q.type==='context')$('#hear').style.visibility='hidden';
 $$('#choices button').forEach(b=>b.disabled=true);button.classList.add('hit');
 results.push(q);
 if(reviewRows){if(!q.missed)reviewEvent(q,'retry');}
 else if(q.type==='listen')emit('kp-first-stage',{stage:1,char:d.character});
 if(q.type==='context'){
  shownAnswer=true;paintPinyin();$('#hint').hidden=true;
  $('#hinttext').textContent=storyMode?'文を聞いてみよう。':final?'さいごの手紙を届けよう。':'配達が終わると、次の手紙へ進みます。';
 }
 $('#delivery').textContent=q.type==='context'?(storyMode?'✓ 正解！':'✓ とどいた！'):listenFeedback(d);$('#delivery').classList.add('good');
 if(custom)storyImage(q.key);
 if(story){
  storyImage(frame);
  if(q.type==='listen'){
   const w=cue[1],span=document.createElement('span');
   span.className='story-word';span.lang='zh-Hans';span.textContent=w.text+' · '+w.py;
   $('#delivery').replaceChildren(document.createTextNode('✓ '+d.label+' '+d.py+'　→'),span);
  }
 }
 const flight=$('#flight');flight.style.setProperty('--to',d.x+'%');flight.classList.add('run');
 landId=setTimeout(()=>stampArrival(q),430);
}
function finish(){
 clearStep();state('done');$('#town').classList.add('win');
 const final=results.at(-1);
 $('#final-replay').hidden=final?.type!=='context';
 $('#final-voice-status').textContent=final?.narrationFailed?voiceStatus('音声を最後まで再生できませんでした。ここから聞き直せます。',final.narrationFailurePath):'';
 $('#final-hear').textContent='♪ さいごの文を聞く';
 if(final?.type==='context')paintPinyin(final);
 if(reviewRows){
  $('#result-title').textContent='復習できた！';
  $('#result-copy').textContent=queue.some(q=>q.missed)?'まちがえた問題は、復習に残ります。':'できた問題は、訂正済みになります。';
  $('#tickets').replaceChildren();return;
 }
 $('#result-copy').textContent=custom?'音とことばを確認できました。次は漢字工房で書いてみよう。':storyMode?story.home[4]:fourth?'「見」ではなく簡体字の「见」。再见を使ってまた会う約束ができたね。':third?'「对不起」や「再见」が言えたね。あいさつで、また会う約束をしよう。':second?'「不客气」や「客人」を使って、案内所のお手伝いができたね。':'三軒に手紙が届きました。絵と音、会話、どちらでもことばを使えたね。';
 const t=$('#tickets');t.replaceChildren();
 for(const k of order){const d=words[k],x=document.createElement('div'),b=document.createElement('b'),p=document.createElement('span');b.lang='zh-Hans';b.textContent=d.label;p.textContent=d.py+' · '+d.meaning;x.append(b,p);t.append(x);}
 writing=[...order].sort((a,b)=>(errors.get(b)||0)-(errors.get(a)||0))[0];
 $('#write-go').textContent=window.parent!==window?'漢字工房へ':errors.has(writing)?'迷った字を一字だけ書く（自由）':'一字だけ書く（自由）';
}
$('#pinyin-switch').onclick=()=>{pinyin=!pinyin;try{localStorage.setItem('kp-hanzi-town-pinyin',pinyin?'on':'off');}catch{}paintPinyin();};
$('#final-hear').onclick=()=>{const last=results.at(-1);if(last?.type==='context')speak('full',{last});};
$('#start').onclick=start;$('#restart').onclick=()=>reviewRows?emit('kp-first-lesson-open',{mode:'route'}):start();
$('#hint').onclick=()=>{
 if(locked||mode!=='round')return;
 if(isContext()){
  $('#hinttext').textContent='文のヒント：'+phrase()[2];
  speak('hint');
 }else $('#hinttext').textContent=(storyMode?'字の意味：':'絵の意味：')+current().meaning;
};
$('#hear').onclick=()=>{
 if(mode!=='round')return;
 if(!locked)speak(isContext()?'full':'word');
};
$('#back').onclick=()=>{if(mode==='write'){draw=null;$('#live').replaceChildren();finish();return;}if(mode==='round'&&!window.confirm(storyMode?'今回の練習をやめて、はじめに戻りますか？':'今回の配達をやめて、町へ戻りますか？'))return;clearStep();houses.forEach(h=>h.classList.remove('lit','read'));$('#town').classList.remove('win');state('home');};
function svg(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;}
const path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
const line=(points,live=false)=>svg('path',{d:path(points),class:'ink'+(live?' live':'')});
function wanted(){return strokes[words[writing].character];}
function drawPaper(){
 const d=wanted();
 $('#model').replaceChildren(...(ghost?d.strokes.map(s=>svg('path',{d:s})):[]));$('#ink').replaceChildren(...lines.map(x=>line(x)));
 $('#count').textContent=lines.length+' / '+d.strokes.length+' 画';
 $('#undo').disabled=!lines.length;
 $('#guide').setAttribute('aria-pressed',String(ghost));$('#guide').textContent=ghost?'下書きあり':'下書きなし';
 $('#stamp').hidden=lines.length<d.strokes.length;
}
$('#write-go').onclick=()=>{
 if(window.parent!==window){window.parent.postMessage({type:'kp-first-lesson-open',mode:'workshop'},location.origin);return;}
 draw=null;lines=[];ghost=true;state('write');
 $('#drawtitle').textContent='配達印 · '+words[writing].character;
 $('#write-status').textContent='指で一画ずつ書こう。下書きは消せます。';drawPaper();
};
$('#guide').onclick=()=>{ghost=!ghost;drawPaper();};
$('#undo').onclick=()=>{if(!draw&&lines.length){lines.pop();drawPaper();$('#write-status').textContent='一画戻しました。';}};
function pos(e,r){return [(e.clientX-r.left)*1024/r.width,(e.clientY-r.top)*1024/r.height];}
board.onpointerdown=e=>{
 if(mode!=='write'||e.button!==0||draw||lines.length===wanted().medians.length)return;
 e.preventDefault();const r=board.getBoundingClientRect();if(!r.width||!r.height)return;
 board.setPointerCapture(e.pointerId);const points=[pos(e,r)],el=line(points,true);$('#live').replaceChildren(el);draw={el,r,points,id:e.pointerId};
};
board.onpointermove=e=>{
 if(draw?.id!==e.pointerId)return;
 const events=e.getCoalescedEvents?.()||[e];
 for(const z of events.length?events:[e]){const p=pos(z,draw.r),last=draw.points.at(-1);if(Math.hypot(p[0]-last[0],p[1]-last[1])>3)draw.points.push(p);}
 draw.el.setAttribute('d',path(draw.points));
};
function cancel(e){if(draw?.id===e.pointerId){draw=null;$('#live').replaceChildren();}}
board.onpointercancel=cancel;board.onlostpointercapture=cancel;
board.onpointerup=e=>{
 if(draw?.id!==e.pointerId)return;
 const {r,points}=draw;points.push(pos(e,r));draw=null;$('#live').replaceChildren();
 const target=wanted().medians,i=lines.length,g=judge(points,target,i);
 const feedback={direction:'線の向きが逆です。',order:'順番を確かめよう。',short:'もう少し長く。',start:'始める位置をもう一度。',shape:'この一画の形をもう一度。'};
 if(g!=='ok'){$('#write-status').textContent=(i+1)+'画目：'+feedback[g];return;}
 lines.push(points);drawPaper();
 $('#write-status').textContent=lines.length===target.length?'配達印ができました！':'✓ '+lines.length+'画目。';
};
addEventListener('pagehide',stopAudio);
if(!storyMode)for(const k of order){const im=new Image();im.src=picture(k);}

if(window.parent!==window){
 document.documentElement.classList.add('embedded');
 addEventListener('message',e=>{
  if(e.source!==window.parent||e.origin!==location.origin)return;
  if(e.data?.type==='kp-first-lesson-review'&&waitReview&&!reviewRows&&Array.isArray(e.data.rows)){
   reviewRows=e.data.rows.filter(r=>Object.hasOwn(words,r.word)&&['listen','context'].includes(r.kind)&&[0,1].includes(r.variant)).slice(0,9)
    .map(({word,kind,variant})=>({key:word,type:kind,variant}));
   if(!reviewRows.length)return;
   document.documentElement.classList.add('kp-town-review');
   $('#restart').textContent='学習ロードへ戻る';start();return;
  }

 });

 if(!waitReview&&!custom){
  const game=$('#arcade-go');game.hidden=false;
  game.href='../post/index.html?v=301.577';
  if(fourth){game.href='../lantern/index.html?v=301.584';game.textContent='灯り舟のゲームへ';}
  else if(third){game.href='../post/index.html?station=03&v=301.587';game.textContent='広場の配達ゲームへ';}
  else if(second){game.href='../word-rush/index.html?v=301.586';game.textContent='ことばエクスプレスへ';}
 }
 const measure=()=>window.parent.postMessage({type:'kp-first-lesson-size',height:Math.ceil(app.getBoundingClientRect().height)},location.origin);
 new ResizeObserver(measure).observe(app);
 if(custom){
  $('#home').hidden=true;
  const rowsValid=rows=>Array.isArray(rows)&&rows.length===3&&rows.every(r=>
    /^\p{Script=Han}$/u.test(r.char)&&typeof r.scene?.zh==='string'&&r.scene.zh.includes(r.char)&&typeof r.scene?.src==='string'&&
    typeof r.scene?.audio==='string'&&Array.from(r.scene.zh).length===r.scene.ruby?.length&&
    Array.from(r.scene.zh).every((c,i)=>!/^\p{Script=Han}$/u.test(c)||r.scene.ruby[i])&&
    !!(r.recordingUrl||r.recording));
  addEventListener('message',e=>{
   const d=e.data;if(deckLoaded||e.source!==parent||e.origin!==location.origin||
      d?.type!=='kp687-deck'||d.lessonId!==requested||!rowsValid(d.rows))return;
   words=Object.create(null);reading=Object.create(null);
   for(const [i,row] of d.rows.entries()){
    const a=Array.from(row.scene.zh),n=a.indexOf(row.char);
    const syllables=row.scene.ruby;
    const take=(start,end)=>a.slice(start,end).flatMap((glyph,j)=>/\p{Script=Han}/u.test(glyph)?[syllables[start+j]||'']:[]);
    const key='c'+i;
    words[key]={label:row.char,character:row.char,meaning:row.meaning,py:row.py,
      x:[23,49,74.5][i],scene:row.scene,recording:row.recording,recordingUrl:row.recordingUrl,listenPrompt:row.listenPrompt,fixedRecording:row.fixedRecording,
      lines:[[a.slice(0,n).join(''),a.slice(n+1).join(''),row.scene.ja]]};
    reading[key]=[[take(0,n),[syllables[n]||row.py],take(n+1,a.length)]];
   }
   order=Object.keys(words);
   houses.forEach((h,i)=>h.dataset.stop=order[i]);
   app.classList.add('kp687-deck','first-scene','followup-scene');
   const tile=document.createElement('div');tile.id='kp692-tile';tile.hidden=true;tile.setAttribute('aria-hidden','true');$('#town').append(tile);
   const cast=document.createElement('img');cast.id='kp687-cast';cast.alt='';cast.hidden=true;$('#town').append(cast);
   $('#result-title').textContent='ことばの練習クリア！';
   $('.brand span').textContent=d.title;
   $('#title').textContent=d.title;
   $('#home h1 + p').textContent='音を聞いてから、ことばを選ぼう。';
   $('#start').textContent='練習をはじめる';
   document.title=d.title+' | KoePanda';
   deckLoaded=true;start();emit('kp687-deck-ready');
  });
  emit('kp687-deck-request',{view:'town',lessonId:requested});
 }else if(waitReview)emit('kp-first-lesson-ready');else start();
}
