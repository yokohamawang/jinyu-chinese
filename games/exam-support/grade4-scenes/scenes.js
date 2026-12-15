'use strict';
(()=>{
 const $=id=>document.getElementById(id), requested=new URLSearchParams(location.search).get('chapter'), data=Object.hasOwn(KP_SCENES,requested)?KP_SCENES[requested]:null;
 if(!data){ $('title').textContent='学習ルートで章を選んでください。';$('bootNote').textContent='学習ルートから場面を選べます。';$('start').hidden=true;return;}
 const back='../../../grade4.html?stage='+requested+'&v=301.607#grade4-chapter-'+requested+'-supplement';
 $('back').href=$('backDone').href=back;$('title').textContent=data.title;
 function showScene(q,showFacts=false,headline=true){const scene=KP_SCENE_ART[q.key];if(!scene)return;$('sceneCaption').textContent=scene[3];if(headline)$('title').textContent=scene[3];window.KP_EXAM_SCENE_ART.draw($('scene'),scene,showFacts);}
 showScene(data.qs[0],false,false);
 document.title=data.title+'｜小音の会話ノート · KoePanda';
 const player=$('voice'), urls=new Map(), bins=new Map();
 const progress=$('progress'), start=$('start'), play=$('play'), slowBtn=$('slow');
 let i=0,solved=false,slow=false,shownPinyin=true,order=[],playing=0,timer;
 const getMedia=key=>{
   if(!urls.has(key))return null;
   return urls.get(key)[slow?1:0];
 };
 async function prepare(){
   start.disabled=true;$('bootNote').textContent='音声を準備しています…';
   try{
    const required=[...new Set(data.qs.map(q=>q.key))];
    const names=[...new Set(required.map(k=>KP_SCENE_AUDIO[k][0]))];
    const queue=[...names];
    await Promise.all(Array.from({length:Math.min(queue.length,4)},async()=>{
      while(queue.length){
       const name=queue.shift();if(bins.has(name))continue;
       const r=await fetch(new URL('../../../assets/audio/course-lessons/'+name,location.href));
       if(!r.ok)throw new Error('missing recording');
       bins.set(name,new Uint8Array(await r.arrayBuffer()));
      }
    }));
    for(const key of required){
     if(urls.has(key))continue;
     const [name,a,al,b,bl]=KP_SCENE_AUDIO[key],src=bins.get(name);
     const cut=(off,len)=>{
       if(!src||len<=0||off<0||off+len>src.length)throw new Error('invalid recording');
       if(!(src[off]===0xff&&(src[off+1]&0xe0)===0xe0 || src[off]===0x49&&src[off+1]===0x44&&src[off+2]===0x33))throw new Error('wrong recording');
       return URL.createObjectURL(new Blob([src.subarray(off,off+len)],{type:'audio/mpeg'}));
     };
     const aUrl=cut(a,al);
     const bUrl=bl?cut(b,bl):aUrl;
     urls.set(key,[{src:aUrl,rate:1},{src:bUrl,rate:bl?1:.76}]);
    }
    bins.clear();$('bootNote').textContent=data.qs.length+'問 ・ 聞く、選ぶ、文を並べる。';start.textContent='▶　音ありではじめる';start.onclick=begin;start.disabled=false;
   }catch(e){$('bootNote').textContent='音声を準備できませんでした。通信を確認して、もう一度お試しください。';start.textContent='もう一度読み込む';start.onclick=prepare;start.disabled=false;}
 }
 function stop(){
   playing++;clearTimeout(timer);player.onended=null;player.onerror=null;player.pause();$('lesson').querySelector('.player').dataset.playing='false';
 }
 function playKey(key){
   stop();
   const clip=getMedia(key);if(!clip)return;
   const run=playing;
   if(player.getAttribute('src')!==clip.src)player.src=clip.src;
   else{try{player.currentTime=0;}catch{}}
   player.playbackRate=clip.rate;player.defaultPlaybackRate=clip.rate;
   player.preservesPitch=true;player.webkitPreservesPitch=true;
   $('audioStatus').textContent='';$('recapAudioStatus').textContent='';const controls=$('lesson').querySelector('.player');controls.dataset.playing='true';if(solved&&!$('lesson').hidden)$('next').disabled=true;
   const end=(fail=false)=>{
    if(run!==playing)return;
    controls.dataset.playing='false';clearTimeout(timer);if(solved)$('next').disabled=false;
    if(fail)$($('lesson').hidden?'recapAudioStatus':'audioStatus').textContent='音声を再生できませんでした。「文を聞く」をもう一度押してください。';
   };
   timer=setTimeout(()=>{player.pause();end(true);},24000);player.onended=()=>end();player.onerror=()=>end(true);try{player.play().catch(()=>end(true));}catch{end(true);}
 }
 function charNodes(arr,d,withPinyin=false){
   for(let j=0;j<arr.length;j++){
    const item=arr[j];
    if(Array.isArray(item)&&!withPinyin){d.append(document.createTextNode(item[0]));}
    else if(Array.isArray(item)){const r=document.createElement('ruby');const erhua=arr[j+1]?.[0]==='儿'&&arr[j+1]?.[1]==='r';r.append(item[0]+(erhua?'儿':''));const rt=document.createElement('rt');rt.textContent=item[1]+(erhua&&!item[1].endsWith('r')?'r':'');if(erhua)j++;r.append(rt);d.append(r);}
    else d.append(document.createTextNode(item));
   }
 }
 function clear(node){node.replaceChildren();return node;}
 const qNow=()=>data.qs[i];
 const Chinese=(t)=>{const b=document.createElement('button');b.type='button';b.lang='zh-CN';b.textContent=t;return b;};
 function selectMsg(t){$('status').textContent=t;}
 function flash(){const card=document.querySelector('.poster');card.classList.remove('lit');void card.offsetWidth;card.classList.add('lit');}
 function answer(){
   if(solved)return;
   const q=qNow();solved=true;showScene(q,true);
   $('choices').hidden=true;$('slots').hidden=true;$('submit').hidden=true;$('prompt').hidden=true;
   $('feedback').hidden=false;
   renderAnswer(q);$('translation').textContent=q.ja;$('tip').textContent=q.tip;$('next').hidden=false;
   $('next').textContent=i+1===data.qs.length?'まとめを見る　›':'次の問題へ　›';
   progress.value=i+1;selectMsg('');flash();playKey(q.key);
 }
 function renderAnswer(q){charNodes(q.py,clear($('answer')),shownPinyin);$('pinyin').setAttribute('aria-pressed',String(shownPinyin));$('pinyin').textContent=shownPinyin?'ピンインを隠す':'ピンインを表示';}
 $('pinyin').onclick=()=>{shownPinyin=!shownPinyin;renderAnswer(qNow());};
 function renderOrder(q){
   const slots=clear($('slots')),c=clear($('choices'));
   const rendered=order.map(x=>q.tokens[x]).join('');
   order.forEach((n,pos)=>{const b=Chinese(q.tokens[n]);b.setAttribute('aria-label',q.tokens[n]+'を外す');b.onclick=()=>{order.splice(pos,1);renderOrder(q);selectMsg('');};slots.append(b);});
   q.shuffle.forEach(n=>{const b=Chinese(q.tokens[n]);const used=order.includes(n);b.setAttribute('aria-disabled',String(used));
    b.onclick=()=>{if(solved||order.includes(n))return;order.push(n);renderOrder(q);selectMsg('');};c.append(b);});
   $('submit').disabled=order.length!==q.tokens.length;
   $('submit').onclick=()=>{ if(!solved&&order.length===q.tokens.length){
    if(rendered===q.tokens.join(''))answer();
    else selectMsg('聞こえた順番を確かめよう。上のことばをタップすると外せます。');
   }};
 }
 function render(){
   const q=qNow();order=[];solved=false;showScene(q);selectMsg('');$('audioStatus').textContent='';
   $('lesson').hidden=false;$('finish').hidden=true;
   $('step').textContent=(i+1)+' / '+data.qs.length+'　・　場面 '+q.lesson+'/4';progress.value=i;progress.max=data.qs.length;
   $('kind').textContent={cloze:'聞く・補う',meaning:'意味を選ぶ',order:'語順を作る'}[q.mode];
   $('task').textContent={cloze:'聞こえたことばを入れよう。',meaning:'聞こえた文の意味を選ぼう。',order:'聞こえた順番に並べよう。'}[q.mode];
   $('feedback').hidden=true;$('next').hidden=true;$('next').disabled=false;$('submit').hidden=q.mode!=='order';
   $('slots').hidden=q.mode!=='order';
   const prompt=clear($('prompt'));prompt.hidden=q.mode==='meaning';prompt.lang=q.mode==='cloze'?'zh-CN':'ja';
   const c=clear($('choices'));c.hidden=false;c.dataset.mode=q.mode;
   if(q.mode==='cloze'){
    charNodes(q.left,prompt,true);const blank=document.createElement('span');blank.className='blank';blank.textContent='？';blank.setAttribute('aria-label','空欄');prompt.append(blank);charNodes(q.right,prompt,true);
   }
   if(q.mode==='order'){prompt.textContent=q.ja;renderOrder(q);}
   if(q.opts)for(const opt of q.opts){
     const b=Chinese(opt);if(q.mode==='meaning')b.lang='ja';b.onclick=()=>{
       if(solved)return;
       if(opt===q.correct)return answer();
       b.classList.add('is-wrong');selectMsg('もう一度聞いて、確かめてみよう。');
     };
     c.append(b);
   }
 }
 function begin(){i=0;$('boot').hidden=true;render();playKey(qNow().key);}
 function done(){
   stop();$('lesson').hidden=true;$('finish').hidden=false;
   $('summary').textContent=data.qs.length+'問の練習が終わりました。もう一度聞きたい文を選べます。';
   const recap=clear($('recap'));
   data.qs.forEach(q=>{const li=document.createElement('li'),div=document.createElement('div'),line=document.createElement('div'),ja=document.createElement('p'),b=document.createElement('button');line.lang='zh-CN';charNodes(q.py,line,shownPinyin);ja.textContent=q.ja;b.type='button';b.textContent='▶ 聞く';b.onclick=()=>{showScene(q,true);playKey(q.key);};div.append(line,ja);li.append(div,b);recap.append(li);});
   $('doneTitle').focus({preventScroll:true});$('finish').scrollIntoView({block:'nearest'});
 }
 play.onclick=()=>playKey(qNow().key);
 slowBtn.onclick=()=>{slow=!slow;slowBtn.setAttribute('aria-pressed',String(slow));playKey(qNow().key);};
 $('next').onclick=()=>{if(!solved)return;if(i+1>=data.qs.length){done();return;}i++;render();playKey(qNow().key);};
 $('again').onclick=begin;
 window.addEventListener('pagehide',()=>stop());
 prepare();
})();
