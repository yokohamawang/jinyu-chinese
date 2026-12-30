(function(){
'use strict';
const bank=window.KP_PINYIN_CUMULATIVE_BANK, $=id=>document.getElementById(id), scene=$('scene'), theater=$('theater');
if(!bank)return;
const row=(unit,label)=>bank.data.find(x=>x.unit===unit&&x.answer===label);
const ep=(title,plot,end,theme,steps)=>({title,plot,end,theme,steps});
const s=(unit,label,expr,prop,line,vis)=>({row:row(unit,label),label,expr,prop,line,vis});
const episodes={
 P1:ep('第1話　おやつはどこ？','おやつの箱を開けた小音。','あれれ？ おやつじゃなくて、鏡の中の自分だった！ おなかがグー。','picnic',[
 s('P1','ā','glad','🍪','「わあ！」 おいしそう。','a'),
 s('P1','ō','surprise','🎁','箱の中から、もう一つの箱が。','o'),
 s('P1','ǎ','sneaky','🔍','おかしいぞ？ のぞいてみると…','a'),
 s('P1','à','surprise','🪞','あっ！ 自分の顔だった！','a')]),
 P2:ep('第2話　カメラマン小音','今日は記念写真。小音は、いい顔をしようと大張り切り。','できた写真は変顔ばっかり。でも、いちばん楽しそう！','studio',[
 s('P2','ē','sneaky','📷','ちょっとすました顔で、はい。','e'),
 s('P2','ī','glad','😄','にっこり！ 横に口を開いて。','i'),
 s('P2','é','silly','💡','あれ、フラッシュが光った？','e'),
 s('P2','ì','surprise','🖼️','撮れたのは、まさかの変顔！','i')]),
 P3V:ep('第3話　風船と小音','小音が黄色い風船をふくらませるよ。','風船は飛んだのに、なぜか小音だけが誇らしげ。','balloon',[
 s('P3V','ū','silly','🎈','まんまるにふくらませよう。','u'),
 s('P3V','ǖ','sneaky','🎈','今度はちいさくすぼめた口で。','v'),
 s('P3V','ú','surprise','💨','わっ、風船が逃げた！','u'),
 s('P3V','ǜ','glad','☁️','空の雲がそっくりな形だ。','v')]),
 P3:ep('第4話　お手製ドラム','小音の音楽会。おやつの箱が今日の楽器。','最後はドラムではなく、おなら？ 小音は知らんぷり。','music',[
 s('P3','b','silly','🥁','ドラムを一回たたくつもりで。','b'),
 s('P3','p','surprise','🎊','勢いよく！ 紙吹雪が飛んだ。','p'),
 s('P3','m','glad','🍯','いい音。おいしい顔になった。','m'),
 s('P3','f','sneaky','💨','あれ？ 何の音だろう。知らんぷり。','f')]),
 P9:ep('第6話　あやしいアイス屋','小音がアイス屋さんに寄り道。','アイスは帽子の上！ 先に気づいた人の勝ち。','shop',[
 s('P9','ai','glad','🍦','おいしそう！ 大きな口からにっこり。','ai'),
 s('P9','ei','sneaky','💰','お金はどこ？ ポケットを探して…','ei'),
 s('P9','ui','surprise','🍦','あれっ、アイスが消えちゃった。','ui')]),
 P4:ep('第5話　お店の合言葉','小音が秘密のお店へ。合言葉をまねしてドアを開けよう。','ドアが開いた！ 中は…パンダだらけの休憩室。','door',[
 s('P4','d','sneaky','🔒','ひとつ目の合言葉。','d'),
 s('P4','t','silly','🔑','カギがくるっと回った！','t'),
 s('P4','n','surprise','✨','あと少しで開きそう。','n'),
 s('P4','l','glad','🐼','やった！ 仲間たちが待っていた。','l')]),
 P16:ep('第7話　小音のパン屋さん','お手伝いの小音。音をつなげると、パンが出る不思議な機械！','できたパンに小音そっくりの顔が！ 食べるのがもったいない？','bakery',[
 s('P16','bō','sneaky','🥐','最初の音をつないで、くるくるパン。','bo'),
 s('P16','pō','silly','🍞','今度は勢いよく、食パン！','po'),
 s('P16','dē','surprise','⏰','タイマーが鳴った！ 最後のパンは？','de'),
 s('P16','jī','glad','🐼','やった、パンダパンのできあがり！','ji')])
};
const art={
 '🍪':'<circle r="28" fill="#d69b51" stroke="#925c36" stroke-width="3"/><circle cx="-10" cy="-11" r="5" fill="#7c492e"/><circle cx="11" cy="6" r="5" fill="#7c492e"/><circle cx="-10" cy="12" r="4" fill="#7c492e"/><circle cx="14" cy="-14" r="4" fill="#7c492e"/>',
 '🎁':'<path d="M-29 -12h58v42h-58z" fill="#edbc6e" stroke="#b87d46" stroke-width="3"/><path d="M-31 -20h62v15h-62z" fill="#efaa94" stroke="#b87d46" stroke-width="3"/><path d="M-5 -20h10v50H-5z" fill="#b66059"/><path d="M0 -19Q-34 -45 -18 -47 0 -45 0 -19Q33 -45 18 -47 0 -45 0 -19" fill="#f18b85" stroke="#b66059" stroke-width="2"/>',
 '🔍':'<circle cx="-7" cy="-7" r="23" fill="#b5e2e0" stroke="#477b7a" stroke-width="6"/><path d="m10 10 22 22" stroke="#a9703c" stroke-width="10" stroke-linecap="round"/><path d="M-19 -12q3-9 12-10" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/>',
 '🪞':'<rect x="-27" y="-37" width="54" height="70" rx="25" fill="#afe0dc" stroke="#c88150" stroke-width="7"/><ellipse cy="-4" rx="17" ry="16" fill="#fff7dd"/><ellipse cx="-11" cy="-9" rx="6" ry="7" fill="#314740"/><ellipse cx="11" cy="-9" rx="6" ry="7" fill="#314740"/><ellipse cy="4" rx="6" ry="5" fill="#724d45"/><path d="M-15 -25 14 -32" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
 '📷':'<rect x="-31" y="-22" width="62" height="45" rx="8" fill="#5b8d86" stroke="#345c56" stroke-width="3"/><rect x="-19" y="-31" width="23" height="10" rx="3" fill="#476e66"/><circle r="17" fill="#273f43" stroke="#b4d3c1" stroke-width="4"/><circle r="9" fill="#76b9d1"/><circle cx="21" cy="-12" r="4" fill="#fff1a5"/>',
 '😄':'<circle r="29" fill="#f4d681" stroke="#c7954d" stroke-width="3"/><path d="M-15 -4q5-10 10 0m10 0q5-10 10 0" fill="none" stroke="#785032" stroke-width="4" stroke-linecap="round"/><path d="M-15 7Q0 33 15 7Z" fill="#955646"/><path d="M-13 7h26v6h-26" fill="#fff9de"/>',
 '💡':'<circle cy="-10" r="24" fill="#ffda73" stroke="#ce9847" stroke-width="3"/><rect x="-11" y="9" width="22" height="19" rx="4" fill="#8aa69c"/><path d="M-9 15h18M-9 21h18" stroke="#f2f6df" stroke-width="2"/><path d="M0-43v8M-34-26l7 5M34-26l-7 5" stroke="#f9b74a" stroke-width="4" stroke-linecap="round"/>',
 '🖼️':'<rect x="-30" y="-32" width="60" height="63" rx="4" fill="#e7ae78" stroke="#a46f47" stroke-width="4"/><rect x="-24" y="-26" width="48" height="46" fill="#fff9df"/><circle cx="-12" cy="-14" r="7" fill="#34453d"/><circle cx="12" cy="-14" r="7" fill="#34453d"/><ellipse cy="-1" rx="19" ry="17" fill="#dbd4bb"/><ellipse cx="-9" cy="-4" rx="5" ry="7" fill="#39463e"/><ellipse cx="9" cy="-4" rx="5" ry="7" fill="#39463e"/><ellipse cy="8" rx="9" ry="4" fill="#c27672"/>',
 '🎈':'<path d="M0 20q15 18 1 34" stroke="#8f9071" fill="none" stroke-width="2"/><ellipse cy="-9" rx="26" ry="34" fill="#f0b965" stroke="#b88142" stroke-width="3"/><ellipse cx="-9" cy="-20" rx="5" ry="12" fill="#fff4ba" opacity=".8"/><path d="m-5 23 5-7 5 7" fill="#ac7b43"/>',
 '💨':'<path d="M-27 2q24 8 36-4t-4-15M-21 14q30 7 46-3t5-13M-18-10q4-12 15-12" fill="none" stroke="#82b7bb" stroke-width="6" stroke-linecap="round"/>',
 '☁️':'<path d="M-31 12Q-44-2-28-10Q-25-31-5-23Q12-42 24-20Q44-14 30 7Q35 20-31 12Z" fill="#fffdf0" stroke="#9ec4bb" stroke-width="3"/>',
 '🥁':'<ellipse cy="20" rx="27" ry="10" fill="#b87f59"/><rect x="-27" y="-14" width="54" height="34" fill="#d88f6f" stroke="#8b6250" stroke-width="3"/><ellipse cy="-14" rx="29" ry="12" fill="#fff0c2" stroke="#8b6250" stroke-width="3"/><path d="m-27-2 20 22 14-22 20 22" stroke="#fbdb89" fill="none" stroke-width="3"/><path d="m-12-19 25-25" stroke="#aa6940" stroke-width="5" stroke-linecap="round"/>',
 '🎊':'<path d="m-27 27 13-39 32 21Z" fill="#e6a563" stroke="#a87443" stroke-width="3"/><path d="m-8-5 9-28M3-5 24-24M12 1 35-3" stroke="#78aba9" stroke-width="4" stroke-linecap="round"/><circle cx="-10" cy="-24" r="5" fill="#c17a9a"/><circle cx="19" cy="-12" r="5" fill="#f2ce65"/>',
 '🍯':'<rect x="-24" y="-12" width="48" height="36" rx="12" fill="#e8b04f" stroke="#b37d41" stroke-width="3"/><rect x="-25" y="-22" width="50" height="13" rx="4" fill="#d9916c" stroke="#b37d41" stroke-width="3"/><rect x="-17" y="-4" width="34" height="19" rx="5" fill="#fff5c7"/><path d="M-8 6Q0 -4 8 6Q0 17-8 6" fill="#d9a14e"/>',
 '🍦':'<path d="m-17 0 17 35 17-35z" fill="#dbaf6a" stroke="#a77f4c" stroke-width="3"/><path d="M-17 3q-13-9-5-18q-3-19 13-21q13-14 25 2q13 7 10 22q8 16-15 17Z" fill="#f5b5b1" stroke="#bc8780" stroke-width="3"/><path d="m-10 9 19 10m-14-14 12 21" stroke="#bb8b51" stroke-width="2"/>',
 '💰':'<ellipse cx="-12" cy="-3" rx="17" ry="22" fill="#f5d26a" stroke="#c49648" stroke-width="3"/><ellipse cx="12" cy="11" rx="15" ry="20" fill="#f9d67e" stroke="#c49648" stroke-width="3"/><path d="m-13-12 0 20m25-6v18" stroke="#b68945" stroke-width="3"/>',
 '🔒':'<rect x="-24" y="-4" width="48" height="36" rx="8" fill="#e0b963" stroke="#ad873e" stroke-width="3"/><path d="M-14-4v-13a14 14 0 0 1 28 0v13" fill="none" stroke="#858d75" stroke-width="8"/><circle cy="10" r="5" fill="#846442"/><path d="M0 12v9" stroke="#846442" stroke-width="5"/>',
 '🔑':'<circle cx="-9" cy="-13" r="17" fill="none" stroke="#e1b65e" stroke-width="9"/><path d="m5 0 25 25m-5-5 9-8m-17 1 8-8" stroke="#e1b65e" stroke-width="9" stroke-linecap="round"/>',
 '✨':'<path d="M0-38 7-11 34-5 8 3 0 30-8 3-34-5-7-11Z" fill="#ffdf72" stroke="#cfa247" stroke-width="3"/><path d="m25-28 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fff7cb"/>',
 '🥐':'<path d="M-29 6Q-37-17-12-27Q1-35 16-25Q38-16 29 6L12 22Q11 6 0 8Q-12 6-12 22Z" fill="#e3ac66" stroke="#a96d3f" stroke-width="3"/><path d="M-24-6q10 1 14 11m-6-23q12 2 16 17m12-17q-10 3-12 17m23-5q-10 1-13 12" fill="none" stroke="#bd8549" stroke-width="3"/>',
 '🍞':'<path d="M-25 28V-9Q-33-26-12-30h24Q33-26 25-9V28Z" fill="#d39455" stroke="#9b663b" stroke-width="3"/><path d="M-18 21V-9Q-23-21-10-22h20Q23-21 18-9V21Z" fill="#fff0c6"/><path d="M-13-14h25" stroke="#f9df9d" stroke-width="3"/>',
 '⏰':'<circle r="27" fill="#f3d08a" stroke="#a77e46" stroke-width="4"/><circle r="19" fill="#fff8e3"/><path d="M0-11V0l12 8" fill="none" stroke="#755843" stroke-width="4" stroke-linecap="round"/><path d="m-16-25-8-8m40 8 8-8" stroke="#aa8e67" stroke-width="6" stroke-linecap="round"/>',
 '🐼':'<circle cx="-18" cy="-22" r="12" fill="#37453e"/><circle cx="18" cy="-22" r="12" fill="#37453e"/><ellipse rx="27" ry="28" fill="#fff7dc" stroke="#52665a" stroke-width="2"/><ellipse cx="-11" cy="-6" rx="9" ry="11" fill="#37453e"/><ellipse cx="11" cy="-6" rx="9" ry="11" fill="#37453e"/><circle cx="-10" cy="-7" r="4" fill="#fff"/><circle cx="10" cy="-7" r="4" fill="#fff"/><path d="M-6 9q6 8 12 0" stroke="#805745" stroke-width="3" fill="none" stroke-linecap="round"/>'
};
const query=new URLSearchParams(location.search);
let activeKey=episodes[query.get('unit')]?query.get('unit'):'P1', current=episodes[activeKey], index=0;
const keys=bank.order.filter(key=>episodes[key]), embedded=query.get('embedded')==='1';
if(embedded)document.body.classList.add('embedded');
if(!embedded){
 const header=document.querySelector('header'), choose=document.createElement('select');choose.id='choose';choose.setAttribute('aria-label','試遊する話を選ぶ');
 for(const key of keys){let o=document.createElement('option');o.value=key;o.textContent=bank.names[key]+'｜'+episodes[key].title.split('　')[1];choose.appendChild(o)}
 choose.value=activeKey;choose.addEventListener('change',()=>{stop();activeKey=choose.value;current=episodes[activeKey];index=0;setup();history.replaceState(null,'','?unit='+activeKey)});
 header.insertAdjacentElement('afterend',choose);
}
const audio=document.createElement('audio');audio.id='followVoice';audio.preload='none';audio.setAttribute('playsinline','');document.body.append(audio);
let serial=0,timer=0,raf=0,phase='ready';
const shapes={closed:[15,1],a:[21,13],o:[13,15],e:[17,7],i:[25,4],u:[9,10],v:[10,9],f:[17,3],neutral:[14,3],n:[15,4],l:[15,6]};
function form(shape){
 const [rx,ry]=shapes[shape]||shapes.neutral;
 $('mouth').setAttribute('rx',rx);$('mouth').setAttribute('ry',Math.max(1,ry-2));
 $('lips').setAttribute('d','M '+(148-rx-1)+' 149 Q 148 '+(149-ry)+' '+(148+rx+1)+' 149 Q 148 '+(149+ry*2)+' '+(148-rx-1)+' 149Z');
 $('tongue').setAttribute('rx',Math.max(2,rx*.55));$('tongue').setAttribute('ry',Math.max(1,ry*.27));$('tongue').setAttribute('cy',149+ry*.5);
 $('tongue').setAttribute('opacity',ry>5?'1':'0');
 $('teeth').setAttribute('opacity',shape==='i'||shape==='f'?'0.9':'0');
}
function viseme(v,t){
 if(t<.055||t>.98)return 'neutral';
 if(v==='b'||v==='p'||v==='m')return t<.55?'closed':'neutral';
 if(v==='f')return 'f';
 if(v==='d'||v==='t')return t<.3?'neutral':'e';
 if(v==='n')return 'n';if(v==='l')return 'l';
 if(v==='ai')return t<.53?'a':'i';
 if(v==='ei')return t<.53?'e':'i';
 if(v==='ui')return t<.34?'u':t<.65?'e':'i';
 if(/^[bp]o$/.test(v))return t<.20?'closed':'o';
 if(v==='de')return t<.15?'neutral':'e';
 if(v==='ji')return 'i';
 return v;
}
function stop(){
 serial++;clearTimeout(timer);cancelAnimationFrame(raf);audio.pause();audio.onplaying=audio.onended=audio.onerror=null;
 scene.classList.remove('playing','mimic');theater.classList.remove('mimic');$('meter').hidden=true;form('neutral');
}
function bars(){
 $('bars').replaceChildren();current.steps.forEach((x,i)=>{let b=document.createElement('i');if(i<index)b.className='done';if(i===index)b.className='current';$('bars').append(b)});
}
function setup(){
 stop();phase='ready';theater.classList.remove('ended');$('finish').hidden=true;const x=current.steps[index];
 scene.className='scene '+x.expr+' '+current.theme;
 $('episode').textContent=current.title;$('count').textContent=(index+1)+' / '+current.steps.length;bars();
 $('plot').textContent=current.plot;$('line').textContent=x.line;
 $('propIcon').innerHTML=art[x.prop]||art['✨']; scene.dataset.prop=x.prop;$('caption').textContent='音を聞いて、まねしてみよう';
 $('sound').textContent=x.label;$('speechSound').textContent=x.label;$('speechCue').textContent='♪';
 $('phase').textContent='まずはお手本';$('hint').textContent='口の動きと音に注目！';
 $('play').textContent='▶ お手本を聞く';$('play').disabled=false;$('next').disabled=false;
 $('next').textContent=index===current.steps.length-1?'おしまい ›':'次へ ›';$('prev').hidden=index===0;
 form('neutral');
}
function animate(g,x){
 if(g!==serial||phase!=='playing')return;
 const dur=audio.duration;if(Number.isFinite(dur)&&dur>0)form(viseme(x.vis,Math.max(0,Math.min(1,audio.currentTime/dur))));
 raf=requestAnimationFrame(()=>animate(g,x));
}
function endSound(g,x){
 if(g!==serial)return;cancelAnimationFrame(raf);scene.classList.remove('playing');phase='mimic';
 theater.classList.add('mimic');scene.classList.add('mimic');form(viseme(x.vis,.55));
 $('caption').textContent='こんどはあなた！';$('speechCue').textContent='↗';$('phase').textContent='あなたの番！';$('hint').textContent='小音と同じ音を声に出してみよう。';$('meter').hidden=false;
 $('play').disabled=false;$('play').textContent='↻ もう一度聞く';
 timer=setTimeout(()=>{if(g!==serial)return;phase='done';theater.classList.remove('mimic');scene.classList.remove('mimic');form('neutral');$('meter').hidden=true;$('caption').textContent='できたら次へ';$('phase').textContent='いいね！';$('hint').textContent='何度まねしてもOK。';$('speechCue').textContent='✦'},2700);
}
function play(){
 stop();const x=current.steps[index],g=serial;if(!x.row){fail(g);return;}
 let src=x.row.audio;const ownP16=/^\.\.\/\.\.\/assets\/audio\/p16\/(bo1|po1|de1|ji1)\.wav\?v=301\.499$/.test(src);if(!src.startsWith('../../assets/audio/recorded/')&&!ownP16){fail(g);return}
 phase='loading';$('phase').textContent='お手本を準備…';$('hint').textContent='しばらくお待ちください。';$('play').disabled=true;$('caption').textContent='お手本を聞こう';$('speechCue').textContent='♪';
 audio.src=src;audio.load();
 audio.onplaying=()=>{if(g!==serial)return;phase='playing';scene.classList.add('playing');$('phase').textContent='小音の番';$('hint').textContent='よく見て、聞いてね。';animate(g,x);};
 audio.onended=()=>endSound(g,x);audio.onerror=()=>fail(g);
 audio.play().catch(()=>fail(g));
}
function fail(g){
 if(g!==serial)return;stop();phase='ready';$('phase').textContent='音声を再生できません';$('hint').textContent='もう一度聞くを押してください。';$('play').disabled=false;$('play').textContent='↻ もう一度聞く';$('caption').textContent='もう一度試そう';
}
function finish(){
 stop();theater.classList.add('ended');scene.classList.add('mimic');$('caption').textContent='小音のオチ！';$('speechCue').textContent='✦';$('finish').hidden=false;$('ending').textContent=current.end;$('again').focus({preventScroll:true});
}
$('play').addEventListener('click',play);$('next').addEventListener('click',()=>{if(index===current.steps.length-1){finish();return}index++;setup();play()});
$('prev').addEventListener('click',()=>{if(index>0){index--;setup();}});$('again').addEventListener('click',()=>{index=0;setup();play()});
$('return').addEventListener('click',()=>{stop();if(embedded){window.parent.postMessage({type:'kp-follow-close'},location.origin)}else{let next=keys[(keys.indexOf(activeKey)+1)%keys.length];activeKey=next;current=episodes[next];$('choose').value=next;index=0;setup();history.replaceState(null,'','?unit='+next)}});
if(!embedded)$('return').textContent='次のお話へ ›';
window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();$('play').disabled=false;$('play').textContent='▶ お手本を聞く';$('phase').textContent='まずはお手本';$('hint').textContent='もう一度聞こう。'}});
setup();
})();
