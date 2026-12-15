/* Grade 4 lesson one: short scenes, then an optional classroom memory game. */
(()=>{
 'use strict';
 const friendAudio='./games/exam-support/grade4-friend-lesson/audio/';
 const folder='./games/exam-support/grade4-first/';
 const scenes=[
 {id:'classroom',name:'教室で友だちを紹介',tone:'library',cue:'関係・声調・漢字',types:[0,1,2,3],icon:'<path d="M4 20V7l8-4 8 4v13H4zm5 0v-5h6v5M8 9h2m4 0h2"/>'},
 {id:'morning',name:'朝、いっしょに学校へ',tone:'town',cue:'聞く・ことばをつなぐ',types:[4,8,9,10],icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>'},
 {id:'afterclass',name:'放課後、それぞれの行き先',tone:'album',cue:'行き先を読み取り、メモを書く',types:[11,5],icon:'<path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zm5-2v16m6-14v16"/>'}
 ];
 const reading=['我和小林同班。','放学以后，小林去图书馆。','我回家。'];
 const readingAudio=Object.freeze(Object.fromEntries(reading.map((text,i)=>[text,'grade4-afterclass-'+(i+1)+'-301.795.mp3'])));
 const questions={
  0:{art:'friendsClass',label:'読解',prompt:'小林さんと話し手は、どんな関係？',lines:['这是小林。','我和他同班。'],choices:['同じクラスの友だち','別のクラスの友だち','先生と生徒','兄と妹'],example:'我和他同班。',tip:'「和」は相手をつなぎ、「同班」は同じクラスだと伝えることばです。'},
  1:{label:'声調・ピンイン',prompt:'「同班」のピンインを選ぼう',audio:'同班',fixedListen:friendAudio+'tongban.mp3',choices:['tóngbān','tóngbǎn','tǒngbān','tòngbān'],example:'同班',tip:'同は上がる第2声、班は高く平らな第1声です。'},
  2:{label:'ことばの意味',prompt:'「同班」とは、どういうこと？',choices:['同じクラス','同じ学年でも別のクラス','同じ家に住む','同じ場所で働く'],example:'他们同班。',tip:'「同じクラスにいる」という関係を表します。'},
  3:{label:'漢字を書く',prompt:'「同じクラス」を簡体字で書こう',body:'<p>tóngbān ／ 同じクラス</p>',word:'同班',tip:'「同」と「班」を順番に書きます。「班」の真ん中の形に気をつけましょう。'},
  4:{art:'friendsMorning',label:'聞き取り',prompt:'小音は小林さんをどう紹介した？',audio:'我和小林同班。',fixedListen:friendAudio+'first.mp3',choices:['同じクラスです','別のクラスです','兄です','先生です'],transcript:'我和小林同班。',tip:'誰との関係か、そしてどんな関係かを聞き分けよう。'},
  8:{art:'friendsMorning',label:'文法・空欄',prompt:'「一緒に」に合うことばは？',lines:['我和小林＿＿去学校。'],choiceZh:true,choices:['一起','已经','只','又'],complete:'我和小林一起去学校。',answerListen:'grade4-cloze-school-301.792.mp3',tip:'「一緒に」を表すことばを、「学校へ行く」という動作の前に置きます。'},
  9:{art:'friendsMorning',label:'語順',prompt:'「私たちは毎日一緒に授業を受けます。」',words:['我们','每天','一起','上课'],solution:'我们每天一起上课。',answerListen:friendAudio+'second.mp3',tip:'だれが → いつもどのくらい → 一緒に → 何をする、の順です。'},
  10:{art:'friendsMorning',label:'聞き取り',prompt:'二人はどのくらいの頻度で一緒に授業を受ける？',audio:'我们每天一起上课。',fixedListen:friendAudio+'second.mp3',choices:['毎日','毎週','ときどき','今日だけ'],transcript:'我们每天一起上课。',tip:'「毎日」を表すことばに注目して聞こう。'},
  11:{art:'friendsAfternoon',label:'読解',prompt:'放課後、図書館へ行くのは誰？',lines:reading,lineAudio:readingAudio,choices:['小林さんだけ','話し手だけ','二人とも','どちらも行かない'],example:'小林去图书馆。我回家。',tip:'前半は小林さん、後半は話し手。主語が変わるところに注目します。'},
  5:{label:'日文中訳・記述',handwrite:true,prompt:'クラスの紹介に、一文を添えよう',body:'<p>「私は李さんと毎日一緒に授業を受けます。」を中国語で書きましょう。</p>',
      model:'我和小李每天一起上课。',tip:'相手、頻度、動作の順に組み立てます。「每天我和小李一起上课。」のように、頻度を先に置く言い方もできます。'}
 };
 if(questions[2])questions[2].body='<p class="g4-cn" lang="zh-Hans">同班</p>';
 const words=[
  {zh:'同班',jp:'同じクラス'},{zh:'每天',jp:'毎日'},{zh:'一起',jp:'一緒に'},{zh:'上课',jp:'授業を受ける'}
 ];
 function shuffle(values){
   const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
 }
 function preview(){
   return '<section class="g4-card gh-promo" id="g4-friend-game"><div class="gh-promo-art"><img src="'+folder+'class.webp" width="830" height="464" alt="" loading="lazy"></div>'+
    '<div class="gh-promo-copy"><small>おまけゲーム</small><h2>教室のペア探し</h2><p>カードをめくって、中国語と日本語のペアを見つけよう。</p>'+
    '<a href="?lesson=0&amp;part=pair" class="gh-go">カードをめくる <span aria-hidden="true">›</span></a></div></section>';
 }
 function mount(root){
   let cells=[],up=[],pairs=0,turns=0,wait=false,epoch=0,timeout=null;
   const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const node=s=>root.querySelector(s);
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const say=s=>node('.fg-message').textContent=s;
   function labels(){
     node('.fg-count').textContent=pairs+' / 4';
     node('.fg-turns').textContent=turns+'回の組み合わせ';
   }
   function draw(i){
     const cell=cells[i],b=node('[data-fg-index="'+i+'"]');
     const open=cell.up||cell.done;
     b.setAttribute('aria-pressed',String(open));
     b.setAttribute('aria-label',open?(cell.done?'見つけたペア：':'')+cell.text:(i+1)+'番目のカードをめくる');
     b.classList.toggle('is-flipped',open);b.classList.toggle('is-paired',cell.done);
     b.disabled=cell.done;
     b.innerHTML=open?'<span class="fg-face" lang="'+(cell.zh?'zh-Hans':'ja')+'">'+esc(cell.text)+'</span>':'<span class="fg-back" aria-hidden="true">✧</span>';
   }
   function render(){
     clearTimeout(timeout);epoch++;up=[];pairs=0;turns=0;wait=false;
     cells=shuffle(words.flatMap((entry,i)=>[{id:i,text:entry.zh,zh:true},{id:i,text:entry.jp,zh:false}])).map(cell=>({...cell,up:false,done:false}));
     root.innerHTML='<div class="gh-game fg-game"><div class="gh-mast"><span class="gh-medal" aria-hidden="true">✧</span><div><span class="gh-label">おまけゲーム · 第1課</span><h2>教室のペア探し</h2></div><strong class="gh-progress fg-count"></strong></div>'+
       '<p class="fg-guide">中国語と日本語で同じ意味のカードを、2枚ずつめくろう。</p><div class="fg-deck" aria-label="ペアを探すカード">'+
       cells.map((_,i)=>'<button class="fg-cell" type="button" data-fg-index="'+i+'"></button>').join('')+'</div>'+
       '<p class="gh-status fg-message" role="status">好きなカードからどうぞ。</p><p class="fg-turns"></p>'+
       '<button class="gh-go" data-fg-restart type="button">カードを混ぜ直す <span aria-hidden="true">↻</span></button></div>';
     cells.forEach((_,i)=>draw(i));labels();
   }
   root.addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b||!root.contains(b))return;
     if(b.hasAttribute('data-fg-restart')){render();if(e.detail===0)node('[data-fg-index="0"]').focus();return;}
     if(!b.hasAttribute('data-fg-index')||wait)return;
     const i=Number(b.dataset.fgIndex),a=cells[i];if(a.up||a.done)return;
     a.up=true;up.push(i);draw(i);
     if(up.length===1){say('もう1枚めくろう。');return;}
     const [one,two]=up;
     turns++;
     if(cells[one].id===a.id){
       cells[one].done=a.done=true;up=[];pairs++;draw(one);draw(two);labels();
       say(pairs===4?'4組そろった！ 教室のことばを全部見つけたよ。':'ペア発見！ 次のペアを探そう。');
       if(pairs===4){b.blur();node('[data-fg-restart]').focus({preventScroll:true});}
       else if(e.detail===0)root.querySelector('.fg-cell:not([disabled])').focus({preventScroll:true});
       return;
     }
     wait=true;labels();say('意味が違うね。位置を覚えておこう。');
     const cycle=epoch;
     timeout=setTimeout(()=>{
       if(!root.isConnected||cycle!==epoch)return;
       cells[one].up=cells[two].up=false;up=[];wait=false;draw(one);draw(two);say('次の2枚をめくろう。');
     },reduced.matches?710:1050);
   });
   render();
 }
 window.KP_GRADE4_FRIEND={scenes,questions,types:scenes.flatMap(s=>s.types),workshop:[['同','tóng'],['班','bān'],['每','měi'],['课','kè']],preview,mount};
})();
