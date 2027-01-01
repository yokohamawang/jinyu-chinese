(()=>{
'use strict';
const app=document.getElementById('app'),back=document.getElementById('back'),head=document.getElementById('headMode');
const stories=window.KP_PHRASE_STORIES,clips=window.KP_PHRASE_STORY_CLIPS,synth=window.KP_PHRASE_STORY_SYNTH||{},asset='./assets/phrase-stories/';
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const voice=new Audio();voice.playsInline=true;voice.preload='auto';voice.preservesPitch=true;voice.playbackRate=.85;
let story=null,step=0,phase='list',playing=false,token=0,timer=null,quiz=0,answers=[],solved=false,wrong=-1,urls=new Map(),buffers=new Map();
function halt(){token++;clearTimeout(timer);timer=null;voice.onended=null;voice.onerror=null;voice.pause();playing=false;}
function status(s){const n=document.getElementById('status');if(n)n.textContent=s}
function urlMode(){const u=new URL(location.href);story?u.searchParams.set('story',story.id):u.searchParams.delete('story');history.replaceState(null,'',u)}
function setBack(){back.href=phase==='list'?'./practice-routes.html?track=daily&v=301.900':'./phrase-stories.html?v=301.900';back.setAttribute('aria-label',phase==='list'?'日常用語へ戻る':'物語一覧へ戻る')}
function cards(items){return '<div class="ps-list">'+items.map(s=>'<button type="button" class="ps-storycard" data-story="'+esc(s.id)+'"><img src="'+asset+esc(s.cover)+'" alt=""><div class="info"><small>'+esc(s.theme)+'</small><h2>'+esc(s.title)+'</h2><p>'+esc(s.intro)+'</p><span class="badge">'+s.lines.length+' セリフ　›</span></div></button>').join('')+'</div>'}
function list(){halt();story=null;phase='list';head.textContent='実用会話';setBack();urlMode();app.innerHTML='<section class="ps-intro"><h1>よく使うひとことを、物語で。</h1><p>恋人、友だち、仕事仲間。日常のやりとりを楽しみながら、場面に合う中国語を覚えよう。</p><nav class="ps-groupnav" aria-label="テーマ"><a href="#feelings">気持ち・人づきあい</a><a href="#appointments">会う約束・待ち合わせ</a></nav></section><section id="feelings" class="ps-group"><h2>気持ち・人づきあい</h2>'+cards(stories.filter(s=>!s.group))+'</section><section id="appointments" class="ps-group"><h2>会う約束・待ち合わせ</h2>'+cards(stories.filter(s=>s.group==='appointments'))+'</section><p class="ps-note">教材の収録音声を優先し、新しい会話表現は中国語の合成音声を使います。録音課題はありません。</p>';window.scrollTo(0,0)}
function open(id,auto=false){halt();story=stories.find(s=>s.id===id);if(!story){list();return}phase='story';step=0;quiz=0;head.textContent=story.theme;setBack();urlMode();render();window.scrollTo(0,0);if(auto)startAuto()}
function render(){if(phase!=='story')return;const s=story.lines[step],original=Object.hasOwn(clips,s.zh),has=original||Object.hasOwn(synth,s.zh);app.innerHTML='<div class="ps-scene-head"><h1>'+esc(story.title)+'</h1><span>'+esc(story.theme)+'</span></div><div class="ps-scene"><img class="ps-fade" src="'+(s.img.startsWith('games/')?'./':asset)+esc(s.img)+'" alt="'+esc(story.title)+'の場面"><span class="speaker">'+esc(s.who)+'</span><span class="scene-count">'+(step+1)+' / '+story.lines.length+'</span></div><div class="ps-progress" aria-label="物語の進捗">'+story.lines.map((_,i)=>'<i class="'+(i<step?'past':i===step?'now':'')+'"></i>').join('')+'</div><article class="ps-dialogue" aria-live="polite"><span class="label">今日のひとこと</span><div class="zh" lang="zh-Hans">'+esc(s.zh)+'</div><p class="py">'+esc(s.py)+'</p><p class="ja">'+esc(s.ja)+'</p><p class="use">'+esc(s.usage)+'</p><div class="ps-audio">'+(has?'<button type="button" data-act="listen">▶ お手本</button><small>'+ (original?'教材の収録音声':'中国語の合成音声') +'</small>':'<small>文字練習 · 音声は準備中</small>')+'</div></article><div class="ps-controls"><button type="button" data-act="prev" '+(step===0?'disabled':'')+'>‹ 前へ</button><button type="button" class="primary" data-act="toggle">'+(playing?'Ⅱ 一時停止':'▶ 自動で見る')+'</button><button type="button" data-act="next">'+(step===story.lines.length-1?'練習へ ›':'次へ ›')+'</button></div><p class="ps-status" id="status" role="status"></p>';}
async function clipUrl(zh){const [pack,offset,len]=clips[zh];const key=pack+':'+offset+':'+len;if(urls.has(key))return urls.get(key);let p=buffers.get(pack);if(!p){p=fetch('./assets/audio/course-lessons/'+encodeURIComponent(pack)).then(r=>{if(!r.ok)throw Error('pack');return r.arrayBuffer()}).catch(e=>{buffers.delete(pack);throw e});buffers.set(pack,p)}const bytes=await p;if(offset<0||len<1||offset+len>bytes.byteLength)throw Error('range');const u=URL.createObjectURL(new Blob([bytes.slice(offset,offset+len)],{type:'audio/mpeg'}));urls.set(key,u);return u;}
function advanceAfter(my,ms){clearTimeout(timer);timer=setTimeout(()=>{if(my!==token||!playing||phase!=='story')return;if(step===story.lines.length-1){halt();showQuizIntro();return}step++;render();playCurrent(true)},ms)}
async function playCurrent(auto){const my=++token, s=story.lines[step];clearTimeout(timer);voice.pause();voice.onended=null;voice.onerror=null;
 if(!Object.hasOwn(clips,s.zh)&&!Object.hasOwn(synth,s.zh)){status('文字を見て、声に出してみよう。');if(auto)advanceAfter(my,5600);return}
 status('音声を準備中…');
 try{const original=Object.hasOwn(clips,s.zh);const url=original?await clipUrl(s.zh):asset+"audio/"+encodeURIComponent(synth[s.zh]);if(my!==token)return;voice.src=url;voice.playbackRate=original?.85:1;voice.currentTime=0;voice.onended=()=>{if(my!==token)return;status('');if(auto)advanceAfter(my,2200)};voice.onerror=()=>{if(my!==token)return;status('音声を再生できませんでした。文字練習を続けられます。');if(auto)advanceAfter(my,5000)};await voice.play();if(my!==token)return;status('音声を聞いて、まねしてみよう。')}catch(e){if(my!==token)return;status('音声を再生できませんでした。文字練習を続けられます。');if(auto)advanceAfter(my,5000)}
}
function startAuto(){playing=true;render();playCurrent(true)}
function showQuizIntro(){halt();phase='intro';head.textContent='実践';setBack();app.innerHTML='<section class="ps-finish"><span aria-hidden="true">🎬</span><h1>物語を見終わりました</h1><p>'+esc(story.title)+' のひとことを、今度は場面の中で使ってみよう。</p><button type="button" data-act="quiz" class="ps-primary">3つの応答に挑戦</button><button type="button" data-act="again" class="ps-secondary">物語をもう一度見る</button><button type="button" data-act="list" class="ps-secondary">物語一覧へ戻る</button></section>';window.scrollTo(0,0)}
function startQuiz(){halt();phase='quiz';quiz=0;answers=story.questions.map(q=>shuffle([q.correct,...q.wrong]));solved=false;wrong=-1;renderQuiz()}
function renderQuiz(){const q=story.questions[quiz];app.innerHTML='<section class="ps-quiz"><span class="ps-header-tag">応答チャレンジ '+(quiz+1)+' / '+story.questions.length+'</span><div class="ps-progress">'+story.questions.map((_,i)=>'<i class="'+(i<quiz||i===quiz&&solved?'past':i===quiz?'now':'')+'"></i>').join('')+'</div><p class="situation">'+esc(q.situation)+'</p><h2>'+esc(q.ask)+'</h2><div class="ps-opts">'+answers[quiz].map((v,i)=>'<button type="button" data-answer="'+i+'" class="'+(solved&&v===q.correct?'correct':wrong===i?'wrong':'')+'" '+(solved?'disabled':'')+'>'+esc(v)+'</button>').join('')+'</div><div role="status" aria-live="polite">'+(solved?'<div class="ps-feedback"><strong>✓ 正解！</strong><p>'+esc(q.explain)+'</p></div><button type="button" class="ps-primary" data-act="qnext">'+(quiz===story.questions.length-1?'ゴール ›':'次の場面 ›')+'</button>':wrong>=0?'<div class="ps-feedback wrong">場面を考えて、もう一度選んでみよう。</div>':'')+'</div></section>'}
function finish(){phase='done';app.innerHTML='<section class="ps-finish"><span aria-hidden="true">🏆</span><h1>物語クリア！</h1><p>3つの場面で、自然な応答を選べました。実際の会話でも使ってみよう。</p><button type="button" data-act="again" class="ps-primary">物語をもう一度見る</button><button type="button" data-act="list" class="ps-secondary">別の物語を選ぶ</button></section>';window.scrollTo(0,0)}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.story){open(b.dataset.story,true);return}
 if(b.dataset.answer!==undefined&&phase==='quiz'&&!solved){const i=Number(b.dataset.answer);if(answers[quiz][i]===story.questions[quiz].correct){solved=true;wrong=-1}else wrong=i;renderQuiz();return}
 switch(b.dataset.act){
  case 'prev':halt();step=Math.max(0,step-1);render();break;
  case 'next':halt();if(step===story.lines.length-1)showQuizIntro();else{step++;render()}break;
  case 'toggle':if(playing){halt();render()}else startAuto();break;
  case 'listen':halt();render();playCurrent(false);break;
  case 'quiz':startQuiz();break;
  case 'qnext':if(!solved)break;if(quiz===story.questions.length-1)finish();else{quiz++;wrong=-1;solved=false;renderQuiz()}break;
  case 'again':open(story.id,false);break;
  case 'list':list();break;
 }
});
back.addEventListener('click',e=>{if(phase!=='list'){e.preventDefault();list()}});
window.addEventListener('pagehide',()=>{halt();for(const u of urls.values())URL.revokeObjectURL(u);urls.clear();buffers.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();if(phase==='story')render()}});
const id=new URLSearchParams(location.search).get('story');if(id)open(id,false);else list();
})();
