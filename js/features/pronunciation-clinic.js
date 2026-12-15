(()=>{'use strict';
const root=document.getElementById('clinic'),api=()=>window.KP_ACCOUNT_API;
const C='course-134/',F='front-nasal-133/',B='back-nasal-129/';
// Retain the original prompt IDs for saved review records; use the approved human clips at playback.
const humanClips={ [C+'ne1.wav']:'p16/ne1.wav', [C+'le1.wav']:'p16/le1.wav' };
// Every discrimination prompt uses an existing, fixed reference recording, not TTS.
const groups=[
['息の強さを聞き分ける','有気音・無気音','口の前にティッシュを置こう。音を出した直後に強い息が出るほうが有気音。日本語の濁音・清音の区別とは違うよ。',[
['zhī','chī',C+'zhi1.wav',C+'chi1.wav','知 / 吃','知る / 食べる'],['zī','cī',C+'zi1.wav',C+'ci1.wav','资 / 疵','資源の資 / 傷'],['jī','qī',C+'ji1.wav',C+'qi1.wav','鸡 / 七','鶏 / 七'],['bō','pō',C+'bo1.wav',C+'po1.wav','波 / 坡','波 / 坂'],['dē','tē',C+'de1.wav',C+'te1.wav','搭 / 他','乗る / 彼（dā / tā）'],['gē','kē',C+'ge1.wav',C+'ke1.wav','哥 / 科','兄 / 科']]],
['舌の位置を聞き分ける','そり舌音・平舌音','zh・ch・sh は舌先を上の歯ぐきの後ろへ近づける。z・c・s は舌先を前の歯ぐき付近へ。舌を強く巻きすぎないように。',[
['zhī','zī',C+'zhi1.wav',C+'zi1.wav','知 / 资','知る / 資源の資'],['chī','cī',C+'chi1.wav',C+'ci1.wav','吃 / 疵','食べる / 傷'],['shī','sī',C+'shi1.wav',C+'si1.wav','诗 / 丝','詩 / 糸']]],
['舌と息の通り道','似た声母','n は舌先で口の通り道を閉じて鼻に息を通す。l は舌の両側から息を通す。x は舌の前の面、sh は舌先を使う。',[
['nē','lē',C+'ne1.wav',C+'le1.wav','脑 / 老','脳 / 老いた（nǎo / lǎo）'],['xī','shī',C+'xi1.wav',C+'shi1.wav','西 / 诗','西 / 詩']]],
['唇と舌の形','u・ü','u は舌を後ろ寄りに、ü は i の舌の位置を保ったまま唇を丸める。yu の母音は ü だよ。',[
['wū','yū',C+'wu1.wav',C+'yu1.wav','路 / 绿','道 / 緑（lù / lǜ）']]],
['鼻に響く音','前鼻音・後鼻音','n は舌先を上の歯ぐきにつけて終わる。ng は舌の奥を軟口蓋につける。最後に余分な母音を入れないように。',[
['ān','āng',F+'an1.wav',B+'ang1.wav','安 / 肮','安らか / 汚い（肮脏）'],['ēn','ēng',F+'en1.wav',B+'eng1.wav','盆 / 棚','たらい / 棚（pén / péng）'],['īn','īng',F+'in1.wav',B+'ing1.wav','金 / 京','金 / 都（jīn / jīng）']]],
['声調の上がり下がり','四声','第一声は高く平ら。第二声は上昇。第三声は低く、単独では下がって上がることがある。第四声は高いところから下げる。',[
['ā','á',C+'a1.wav',C+'a2.wav','妈 / 麻','母 / 麻（mā / má）'],['á','ǎ',C+'a2.wav',C+'a3.wav','麻 / 马','麻 / 馬（má / mǎ）'],['ǎ','à',C+'a3.wav',C+'a4.wav','马 / 骂','馬 / ののしる（mǎ / mà）']]]];
let audio=null,rec=null,g=null,index=0,questions=[],score=0,locked=false,heard=false,serial=0,writes=[];
const $=id=>document.getElementById(id),button=(id,t,cls='fx-button')=>`<button type="button" id="${id}" class="${cls}">${t}</button>`;
function stop(){if(audio){audio.pause();audio=null}serial++}function dispose(){stop();if(rec){rec.dispose();rec=null}}
function play(path,done){stop();const token=serial;const human=humanClips[path];audio=new Audio('./assets/audio/'+(human||path)+(path===C+'ci1.wav'?'?v=301.788':human?'?v=301.755':'?v=301.483'));audio.onended=()=>{if(token===serial)done?.()};audio.onerror=()=>{if($('clinicStatus'))$('clinicStatus').textContent='音声を再生できません。もう一度試してください。'};audio.play().catch(()=>{if(token===serial&&$('clinicStatus'))$('clinicStatus').textContent='音声を再生できません。もう一度試してください。'})}
const titles=['息の強さ','舌の位置','舌と息の通り道','唇と舌の形','鼻にぬける音','声の上がり下がり'];
const labels=['zh / ch ・ z / c ・ j / q','zh / z ・ ch / c ・ sh / s','n / l ・ x / sh','u / ü','an / ang ・ en / eng ・ in / ing','四声の聞き分け'];
const drawings=[
'<path d="M4 22h29q14 0 10-11Q37 1 30 9M4 30h43q14 0 9 11-6 8-13 1M10 39h16q12 0 10 10" fill="none" stroke="#79ba94" stroke-width="4" stroke-linecap="round"/>',
'<path d="M8 21Q32 7 56 21L48 35H16Z" fill="#acd4a6"/><path d="M22 26h21v18q-10 18-21 0Z" fill="#efa8a1" stroke="#cb827e" stroke-width="2"/><path d="M32 28v13" stroke="#cb827e" stroke-width="2"/>',
'<path d="M49 56V37Q61 18 42 9 24 0 14 15L7 28l8 4-3 9 10 4v11" fill="#c7e1cc" stroke="#81af94" stroke-width="2"/><path d="M17 35q17-8 22 14M17 35l7-6m-7 6 8 4" fill="none" stroke="#639e80" stroke-width="3" stroke-linecap="round"/>',
'<path d="M5 31Q18 15 31 25Q43 15 59 31 32 56 5 31Z" fill="#e9a09b"/><path d="M6 31q26 9 52 0" stroke="#c97873" stroke-width="2" fill="none"/>',
'<path d="M23 9Q22 26 12 38 6 48 22 48q10 9 20 0 17 0 10-10Q43 27 41 9" fill="#f2e9c9" stroke="#77b293" stroke-width="3" stroke-linecap="round"/>',
'<path d="M8 51v-9m15 9V32m15 19V22m15 29V9" stroke="#a6cd73" stroke-width="5" stroke-linecap="round"/><path d="M5 38Q27 36 39 23L57 7m-12 1 12-1-1 12" fill="none" stroke="#73a78d" stroke-width="4" stroke-linecap="round"/>' ];
const icon=i=>`<svg class="clinic-icon" viewBox="0 0 64 64" aria-hidden="true">${drawings[i]}</svg>`;
const speaker='<svg class="speaker" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M15 8q5 4 0 8m3-11q8 7 0 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
function heading(t,s,sub=''){return `<div class="clinic-heading"><img src="./assets/clinic/teacher.webp?v=301.471" alt="小音先生"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div></div>`}
function progress(n,total){$('progressFill').style.width=(total?100*n/total:0)+'%';$('questionCount').textContent=total?`${n} / ${total}`:'';document.body.classList.toggle('clinic-in-lesson',!!total);window.scrollTo(0,0)}
function openGroup(i){g=groups[i];index=0;teach()}
function menu(){dispose();progress(0,0);root.innerHTML=heading('聞き分けクリニック','ピンイン・自由練習','似ている音の違いを知って、<br>耳と口で練習しよう。')+'<div class="clinic-menu">'+groups.map((x,i)=>`<button class="clinic-tile" data-group="${i}"><span class="tile-title">${titles[i]}</span>${icon(i)}<span class="tile-sounds">${labels[i]}<b aria-hidden="true">›</b></span></button>`).join('')+'</div>'+button('recommended','▶ おすすめからはじめる','fx-primary clinic-recommended');root.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>openGroup(+b.dataset.group));$('recommended').onclick=()=>openGroup(0)}
function teach(){dispose();const p=g[3][index],gi=groups.indexOf(g);progress(index+1,g[3].length);root.innerHTML=heading('聞き分けクリニック','ピンイン・自由練習')+`<section class="fx-card clinic-lesson"><div class="lesson-title"><div><h2>${g[1]}</h2><p>${titles[gi]}をくらべよう</p></div>${icon(gi)}</div><div class="clinic-pair">${button('a',p[0]+speaker,'sound-card')}${button('b',p[1]+speaker,'sound-card')}</div>${button('both','▶ 聞きくらべる','fx-primary clinic-compare')}<div class="clinic-tip"><span class="tip-bulb" aria-hidden="true">💡</span><div><p>${g[2]}</p><span class="clinic-word">${p[4]} ・ ${p[5]}</span></div></div><div class="clinic-record">${button('record','● 録音してまねる','fx-primary')}${button('replay','▷ 自分の声を聞く','fx-button fx-light')}</div><p id="clinicStatus" class="clinic-feedback" role="status">録音は保存・採点されません。</p></section><nav class="clinic-nav" aria-label="音の切り替え">${button('menu','一覧へ','fx-button fx-light')}${button('prev','‹ 前の音','fx-button fx-light')}${button('next',index+1===g[3].length?'テストへ ›':'次の音へ ›','fx-primary')}</nav>`;$('a').onclick=()=>play(p[2]);$('b').onclick=()=>play(p[3]);$('both').onclick=()=>play(p[2],()=>play(p[3]));$('menu').onclick=menu;$('prev').disabled=index===0;$('prev').onclick=()=>{if(index>0){index--;teach()}};$('next').onclick=()=>{if(++index<g[3].length)teach();else start()};rec=window.KoepandaPracticeRecorder.create({button:$('record'),replay:$('replay'),note:$('clinicStatus'),beforeRecord:stop,beforeReplay:stop,listenButtons:[$('a'),$('b'),$('both')]})}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(){dispose();questions=shuffle(g[3].flatMap(p=>[0,1].map(i=>({p,i}))));score=0;index=0;writes=[];quiz()}
function quiz(){dispose();if(index===questions.length){finish();return}locked=false;heard=false;const {p,i}=questions[index];progress(index+1,questions.length);root.innerHTML=heading('聞こえた音はどれ？','聞き分けテスト')+`<section class="fx-card">${button('hear','▶ 音を聞く','fx-primary')}<div class="clinic-pair">${shuffle([0,1]).map(j=>`<button type="button" class="fx-choice" data-choice="${j}" disabled>${p[j]}</button>`).join('')}</div><p id="clinicStatus" class="clinic-feedback" role="status">音を聞いてから答えよう。</p><div id="compare" class="clinic-pair" hidden>${button('ca',p[0]+' 🔊')}${button('cb',p[1]+' 🔊')}</div></section>${button('next','次へ','fx-primary clinic-next')}${button('menu','一覧へ','fx-button fx-light')}`;$('next').disabled=true;$('compare').hidden=true;$('hear').onclick=()=>play(p[i+2],()=>{heard=true;if(!locked)root.querySelectorAll('[data-choice]').forEach(b=>b.disabled=false)});$('ca').onclick=()=>play(p[2]);$('cb').onclick=()=>play(p[3]);$('menu').onclick=menu;$('next').onclick=()=>{index++;quiz()};root.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(locked||!heard)return;locked=true;const ok=+b.dataset.choice===i;if(ok)score++;root.querySelectorAll('[data-choice]').forEach(x=>{x.disabled=true;if(+x.dataset.choice===i)x.classList.add('is-right');else if(x===b)x.classList.add('is-wrong')});$('clinicStatus').textContent=ok?'○ できた！':'おしい！ 正解は '+p[i]+'。'+g[2];$('compare').hidden=false;$('next').disabled=false;const key='chapter-sound:'+JSON.stringify([p[i],p[1-i],p[i+2]]);if(api()?.recordPracticeAttempt)writes.push(Promise.resolve(api().recordPracticeAttempt(key,'practice-clinic',ok)).catch(()=>false));})}
function finish(){dispose();progress(questions.length,questions.length);root.innerHTML=heading('おつかれさま！','聞き分けテスト')+`<section class="fx-card fx-finish"><h2>${score} / ${questions.length} 問</h2><p>似ている音は繰り返し聞いて覚えよう。</p><p id="saved" role="status">学習結果を確認中…</p>${button('retry','もう一度','fx-primary')}${button('menu','別の音へ','fx-button fx-light')}</section>`;$('retry').onclick=start;$('menu').onclick=menu;Promise.all(writes).then(r=>{if($('saved'))$('saved').textContent=r.length===questions.length&&r.every(Boolean)?'学習結果を復習に登録しました。':'学習結果の保存はログインと通信が必要です。'})}
let pressing=null;
function clearPress(e){
 if(!pressing||(e?.pointerId!=null&&e.pointerId!==pressing.id))return;
 pressing.el.classList.remove('is-clinic-pressed');pressing=null;
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 const el=e.target.closest('button:not(:disabled),.ps-back');
 if(!el)return;
 clearPress();pressing={el,id:e.pointerId,x:e.clientX,y:e.clientY};el.classList.add('is-clinic-pressed');
},{passive:true});
document.addEventListener('pointermove',e=>{
 if(pressing&&e.pointerId===pressing.id&&Math.hypot(e.clientX-pressing.x,e.clientY-pressing.y)>10)clearPress(e);
},{passive:true});
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,clearPress,{capture:true,passive:true});
window.addEventListener('blur',clearPress);
window.addEventListener('pagehide',clearPress);
document.querySelector('.ps-back').addEventListener('click',e=>{if(document.body.classList.contains('clinic-in-lesson')){e.preventDefault();menu()}});window.addEventListener('pagehide',dispose);menu();})();
