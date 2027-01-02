// Optional contextual transfer after station games; no course record or score changes.
const root=new URL('../../../',import.meta.url);
const decks={
 rush:{title:'列車で着いた町で',questions:[
  {place:'01 · おもてなし',cue:'到着した町で、お客さんとしてお茶をごちそうになりました。「お客さん」を表すことばは？',img:'assets/illustrations/pre4-theater-912/p-extra-13-4-1.webp',before:'我是',target:'客人',after:'。',py:['wǒ','shì','kè','rén',''],ja:'私はお客さんです。',options:['客人','空气','不错'],hint:'客人は訪ねてきた人・お客さん。',audio:'games/hanzi-station/word-rush/audio/guest-tap.mp3',audioLabel:'客人'},
  {place:'02 · 散歩',cue:'外に出ると気持ちのよい風。「ここの空気はいいですね」と言おう。',img:'assets/illustrations/pre4-theater-925/p-extra-14-4-3.webp',before:'这里的',target:'空气',after:'很好。',py:['zhè','lǐ','de','kōng','qì','hěn','hǎo',''],ja:'ここの空気はとてもいいです。',options:['不错','客人','空气'],hint:'空气は私たちが呼吸する空気。',audio:'games/hanzi-station/word-rush/audio/air-tap.mp3',audioLabel:'空气'},
  {place:'03 · 思い出',cue:'旅先で撮った写真を見せてもらいました。「この写真、いいね」と感想を伝えよう。',img:'assets/illustrations/pre4-theater-911/p-u03-10-2.webp',before:'这张照片',target:'不错',after:'！',py:['zhè','zhāng','zhào','piàn','bú','cuò',''],ja:'この写真、なかなかいいね！',options:['空气','不错','客人'],hint:'不错は「悪くない」から「いいね」という肯定的な感想に。',audio:'games/hanzi-station/word-rush/audio/good-tap.mp3',audioLabel:'不错'}
 ]},
 photo:{title:'できた写真を紹介しよう',questions:[
  {place:'01 · 友だちを紹介',cue:'アルバムを開いて、仲のいい友だちを紹介しよう。「私の仲のいい友だち」は？',img:'games/hanzi-station/photo-studio/courtyard.webp',cast:'games/hanzi-station/photo-studio/friend.webp',before:'我的好',target:'朋友',after:'',py:['wǒ','de','hǎo','péng','you'],ja:'私の仲のいい友だち。',options:['爸爸','朋友','老师'],hint:'朋友は友だち。友はこのことばでは軽声。',audio:'games/hanzi-station/photo-studio/audio/intro-friend.mp3',audioLabel:'表現'},
  {place:'02 · 家族を紹介',cue:'次はお父さんと撮った一枚。「こちらは私のお父さんです」と伝えよう。',img:'games/hanzi-station/photo-studio/courtyard.webp',cast:'games/hanzi-station/photo-studio/dad.webp',before:'这是我',target:'爸爸',after:'。',py:['zhè','shì','wǒ','bà','ba',''],ja:'こちらは私のお父さんです。',options:['朋友','老师','爸爸'],hint:'爸爸はお父さん。二つめの爸は軽声。',audio:'games/hanzi-station/photo-studio/audio/intro-dad.mp3',audioLabel:'文'},
  {place:'03 · 次の一枚',cue:'もう一枚、友だちとの記念写真を撮りたい。「友だちと写真を撮る」は？',img:'games/hanzi-station/photo-studio/courtyard.webp',cast:'games/hanzi-station/photo-studio/friend.webp',before:'和',target:'朋友',after:'照相。',py:['hé','péng','you','zhào','xiàng',''],ja:'友だちと写真を撮ります。',options:['朋友','爸爸','老师'],hint:'和朋友は「友だちと」という意味。',audio:'games/hanzi-station/photo-studio/audio/result-friend.mp3',audioLabel:'文'}
 ]}
};
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
export function installContextReview(mode,trigger,{stopGameAudio=()=>{},isMuted=()=>false}={}){
 const deck=decks[mode];if(!deck||!trigger)return;
 const dialog=make('dialog','kp-hanzi-context');dialog.setAttribute('aria-label','この駅の場面練習');
 const body=make('div','khc-body'),top=make('header','khc-top'),badge=make('span','khc-badge'),close=make('button','khc-close','閉じる'),title=make('h2','khc-title',deck.title);
 close.type='button';top.append(badge,close);
 const hero=make('div','khc-hero'),art=make('img','khc-art'),cast=make('img','khc-cast');art.alt='';cast.alt='';hero.append(art,cast);
 const cue=make('p','khc-cue'),line=make('div','khc-line'),options=make('div','khc-options'),feedback=make('div','khc-feedback'),actions=make('div','khc-actions'),next=make('button','khc-next','次の場面へ'),voice=make('button','khc-voice');next.type=voice.type='button';feedback.setAttribute('aria-live','polite');line.lang='zh-Hans';actions.append(voice,next);
 const finish=make('div','khc-finish'),again=make('button','khc-next','もう一度挑戦'),finishClose=make('button','khc-voice','ゲームへ戻る');again.type=finishClose.type='button';
 finish.append(make('div','khc-trophy','🏆'),make('h3','','クリア！'),make('p','','覚えた漢字を場面の中で使えました。'),again,finishClose);
 body.append(top,title,hero,cue,line,options,feedback,actions,finish);dialog.append(body);document.body.append(dialog);
 const audio=new Audio();audio.preload='none';let index=0,locked=false,epoch=0,timer;
 function stop(){epoch++;clearTimeout(timer);audio.pause();audio.onended=audio.onerror=null;}
 function play(q,onDone){stop();if(isMuted()){onDone?.();return;}const tag=epoch;let once=false;const end=()=>{if(once||tag!==epoch)return;once=true;clearTimeout(timer);audio.onended=audio.onerror=null;onDone?.();};audio.src=new URL(q.audio,root).href;audio.onended=audio.onerror=end;timer=setTimeout(end,6500);audio.play().catch(end);}
 function words(q,solved){line.replaceChildren();let i=0;
  for(const ch of q.before){appendChar(ch,q.py[i++]);}
  if(solved){for(const ch of q.target)appendChar(ch,q.py[i++]);}
  else{line.append(make('span','khc-blank','？'));i+=q.target.length;}
  for(const ch of q.after)appendChar(ch,q.py[i++]);
 }
 function appendChar(ch,py){const r=make('span','khc-unit');r.append(make('small','khc-py',py||'\u00a0'),make('span','khc-zh',ch));line.append(r);}
 function display(){stop();locked=false;const q=deck.questions[index];
  badge.textContent=(index+1)+' / '+deck.questions.length+' · 場面練習';hero.hidden=cue.hidden=line.hidden=options.hidden=feedback.hidden=actions.hidden=false;finish.hidden=true;
  art.src=new URL(q.img,root).href;cast.hidden=!q.cast;if(q.cast)cast.src=new URL(q.cast,root).href;
  cue.textContent=q.place+'　'+q.cue;words(q,false);options.replaceChildren();feedback.textContent='';feedback.className='khc-feedback';voice.hidden=next.hidden=true;voice.disabled=false;next.disabled=false;
  for(const opt of q.options){const b=make('button','khc-option',opt);b.type='button';b.lang='zh-Hans';b.onclick=()=>choose(b,opt,q);options.append(b);}
  body.scrollTop=0;
 }
 function done(){stop();badge.textContent='3 / 3 · 場面練習';for(const el of [hero,cue,line,options,feedback,actions])el.hidden=true;finish.hidden=false;body.scrollTop=0;again.focus({preventScroll:true});}
 function choose(b,opt,q){if(locked)return;if(opt!==q.target){b.classList.add('khc-wrong');feedback.textContent='もう一度。'+q.hint;feedback.className='khc-feedback khc-bad';return;}
  locked=true;for(const btn of options.children)btn.disabled=true;b.classList.add('khc-correct');words(q,true);feedback.textContent='✓ '+q.ja+'　'+q.hint;feedback.className='khc-feedback khc-good';voice.textContent='🔊 '+q.audioLabel+'を聞く';voice.hidden=isMuted();voice.onclick=()=>play(q);
  if(index===deck.questions.length-1){const t=performance.now();play(q,()=>{const hold=Math.max(0,1250-(performance.now()-t));timer=setTimeout(()=>{if(dialog.open&&locked)done();},hold);});voice.disabled=true;}
  else{next.hidden=false;play(q);}
 }
 next.onclick=()=>{if(locked&&index<deck.questions.length-1){index++;display();}};
 again.onclick=()=>{index=0;display();};close.onclick=finishClose.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{stop();trigger.focus({preventScroll:true});});
 trigger.addEventListener('click',()=>{stopGameAudio();index=0;display();dialog.showModal();close.focus({preventScroll:true});});
}
