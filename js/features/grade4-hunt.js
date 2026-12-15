/* Optional photo hunt. No assessment writes, timer, or external dependencies. */
(() => {
 'use strict';
 const folder='./games/exam-support/grade4-first/';
 const scenes=[
  {name:'図書館の入口',file:'mission-library-301.777.webp',intro:'待ち合わせの手がかりを探そう。',alt:'夕暮れの図書館。入口に三人が集まっています。',
   items:[
    {id:'map',name:'地图',clue:'拿着地图的人',ja:'地図を持っている人',zone:[50,62,28,61]},
    {id:'book',name:'书',clue:'老师手里的书',ja:'先生が手に持っている本',zone:[86,48,15,21]},
    {id:'lantern',name:'灯笼',clue:'门口的灯笼',ja:'入口のちょうちん',zone:[67,13,25,26]}
   ]},
  {name:'雨宿りの店',file:'mission-umbrella-301.780.webp',intro:'雨が降ってきた。出発前に忘れ物を確認。',alt:'雨の町に面した店。入口のそばに荷物と家具があります。',
   items:[
    {id:'umbrella',name:'雨伞',clue:'椅子旁边的雨伞',ja:'椅子のそばの傘',zone:[45,51,16,83]},
    {id:'chair',name:'椅子',clue:'雨伞旁边的椅子',ja:'傘のそばの椅子',zone:[63,56,22,72]},
    {id:'bag',name:'书包',clue:'小音背着的包',ja:'小音が背負っているかばん',zone:[11,68,20,32]}
   ]},
  {name:'駅の切符売り場',file:'mission-station-301.780.webp',intro:'まもなく出発。入口と窓口を見比べよう。',alt:'駅舎。左側に入口があり、右側には切符売り場があります。',
   items:[
    {id:'green',name:'绿衣服',clue:'穿绿衣服的人',ja:'緑の服を着ている人',zone:[14,61,20,44]},
    {id:'tickets',name:'车票',clue:'正在找车票的人',ja:'切符を探している人',zone:[79,64,21,45]},
    {id:'clock',name:'钟',clue:'墙上的钟',ja:'壁の時計',zone:[71,15,18,23]}
   ]}
 ];
 const icon='<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11.5" cy="11.5" r="6.5"/><path d="m16.5 16.5 6.3 6.3M9 13.5l2-4 3 4"/></svg>';
 function preview(){
   return '<section class="g4-card gh-promo" id="g4-hunt-entry"><div class="gh-promo-art" aria-hidden="true"><img src="'+folder+scenes[1].file+'" width="720" height="405" alt="" loading="lazy"><span>'+icon+'</span></div>'+
    '<div class="gh-promo-copy"><small>おまけゲーム</small><h2>小音の写真探偵</h2><p>写真の中をタップして、中国語の手がかりを集めよう。</p>'+
    '<a href="?lesson=1&amp;part=hunt" class="gh-go">写真の中を探す <span aria-hidden="true">›</span></a></div></section>';
 }
 function shuffle(list){
   const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
 }
 function mount(root){
   let level=0,count=0,pair=[],found=[],collected=[],pending=false,cycle=0,locked=false,tick,toneTimer;
   const [f0,f1,f2]=scenes;
   let plan=[f0.items.slice(0,2),f1.items.slice(0,2),f2.items.slice(0,2)];
   const html=(selector)=>root.querySelector(selector);
   const art=()=>scenes[level];
   const target=()=>pair[found.length];
   const chapterMark=()=> (level+1)+' / '+scenes.length;
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
   function progress(){
     const p=html('.gh-progress');
     p.textContent=count+' / 6';p.setAttribute('aria-label','見つけた手がかり '+count+' 件、全 6 件');
     html('.gh-notches').innerHTML=Array.from({length:6},(_,i)=>'<i'+(i<count?' class="is-found"':'')+'></i>').join('');
   }
   function notify(text){
     html('.gh-status').textContent=text;
   }
   function paintClue(){
     const current=target();
     const row=html('.gh-clue');
     row.innerHTML=current?
       '<span class="gh-key" lang="zh-Hans">'+current.clue+'</span><small class="gh-ja" hidden>'+current.ja+'</small>':
       '<strong>この写真の手がかりを発見！</strong>';
     const helper=html('.gh-meaning');helper.disabled=!current;helper.setAttribute('aria-expanded','false');helper.textContent='日本語のヒント';
   }
   function hotspots(){
     const board=html('.gh-board');
     for(const item of art().items){
       const b=document.createElement('button');b.type='button';b.lang='zh-Hans';b.className='gh-hit';
       b.setAttribute('aria-label',item.name);b.dataset.hit=item.id;
       ['--left','--top','--wide','--tall'].forEach((p,i)=>b.style.setProperty(p,item.zone[i]+'%'));
       board.append(b);
     }
   }
   function showGame(){
     clearTimeout(tick);clearTimeout(toneTimer);locked=false;pending=false;found=[];pair=plan[level];
     root.innerHTML='<div class="gh-game" data-scene="'+level+'">'+
       '<div class="gh-mast"><span class="gh-medal">'+icon+'</span><div><span class="gh-label">写真探偵 · '+chapterMark()+'</span><h2>'+art().name+'</h2></div><strong class="gh-progress"></strong></div>'+
       '<div class="gh-notches" aria-hidden="true"></div><p class="gh-intro">'+art().intro+'</p>'+
       '<div class="gh-slip"><span class="gh-label">探す手がかり</span><div class="gh-clue"></div></div>'+
       '<div class="gh-view"><div class="gh-board"><img width="720" height="405" src="'+folder+art().file+'" alt="'+art().alt+'"></div></div>'+
       '<div class="gh-controls"><button type="button" class="gh-hint" data-hunt="hint">◎ 場所のヒント</button><button type="button" class="gh-meaning" data-hunt="meaning" aria-expanded="false">日本語のヒント</button></div>'+
       '<p class="gh-status" role="status">写真の中で、手がかりをタップ。</p>'+
       '<button type="button" class="gh-go gh-next" data-hunt="next" hidden>'+(level+1===scenes.length?'探偵ノートを見る':'次の写真へ')+' <span aria-hidden="true">›</span></button>'+
       '</div>';
     hotspots();paintClue();progress();
     const sceneIndex=level;
     const img=html('.gh-board img');
     img.onerror=()=>{
       if(!img.isConnected||level!==sceneIndex)return;
       pending=true;notify('写真を読み込めませんでした。');
       const retry=html('.gh-next');retry.hidden=false;retry.dataset.hunt='reload-img';retry.textContent='写真を読み直す';
     };
     if(img.complete&&img.naturalWidth===0)img.onerror();
   }
   function mark(hit){
     if(pending||locked)return;
     const current=target(),b=html('[data-hit="'+hit+'"]');
     if(!b)return;
     if(found.includes(hit)){notify('この手がかりは見つかっています。');return;}
     if(!current||hit!==current.id){
       b.classList.remove('is-miss');void b.offsetWidth;b.classList.add('is-miss');
       notify('別の場所も見てみよう。');return;
     }
     pending=true;count++;
     b.classList.remove('is-hint','is-miss');b.classList.add('is-found');
     b.setAttribute('aria-label',current.name+' · 発見済み');
     found.push(hit);collected.push(current);progress();notify('見つけた！');
     html('.gh-hint').disabled=true;html('.gh-meaning').disabled=true;
     const once=cycle;
     tick=setTimeout(()=>{
       if(!root.isConnected||cycle!==once)return;
       paintClue();pending=false;
       if(target()){
         html('.gh-hint').disabled=false;notify('次の手がかりも見つけよう。');
       }else{
         locked=true;
         html('.gh-next').hidden=false;notify('この写真で 2 つ見つけました。');
       }
     },reduced.matches?1:720);
   }
   function hint(){
     if(pending||locked||!target())return;
     const b=html('[data-hit="'+target().id+'"]');if(!b)return;
     clearTimeout(toneTimer);b.classList.remove('is-hint');void b.offsetWidth;b.classList.add('is-hint');
     notify('光ったあたりを見てみよう。');toneTimer=setTimeout(()=>b.classList.remove('is-hint'),1600);
   }
   function finish(){
     cycle++;clearTimeout(tick);clearTimeout(toneTimer);
     root.innerHTML='<div class="gh-finish"><span class="gh-label">PHOTO FILE · 6 / 6</span><h2 tabindex="-1">探偵ノートが完成！</h2>'+
       '<div class="gh-album">'+scenes.map((scene,i)=>'<figure><img src="'+folder+scene.file+'" alt="" width="720" height="405"><figcaption>'+scene.name+
        '<strong class="gh-words"><span lang="zh-Hans">'+collected[i*2].name+'</span><span lang="zh-Hans">'+collected[i*2+1].name+'</span></strong></figcaption></figure>').join('')+'</div>'+
       '<p>次の調査では、探す手がかりが変わります。</p>'+
       '<button type="button" class="gh-go" data-hunt="replay">もう一度探す <span aria-hidden="true">↻</span></button></div>';
     html('.gh-finish h2').focus({preventScroll:true});window.scrollTo(0,0);
   }
   function restart(){
     const order=scenes.map(s=>shuffle(s.items).slice(0,2));
     // At least one different object, not merely a different display order.
     if(order.every((p,i)=>p.every(x=>plan[i].includes(x)))){
       order[0][1]=scenes[0].items.find(e=>!order[0].includes(e));
     }
     level=0;count=0;collected=[];cycle++;plan=order;
     showGame();window.scrollTo(0,0);
   }
   root.addEventListener('click',e=>{
     const b=e.target.closest('button');
     if(!b||!root.contains(b))return;
     if(b.dataset.hit){mark(b.dataset.hit);return;}
     switch(b.dataset.hunt){
       case 'hint':hint();break;
       case 'meaning':{
         const ja=html('.gh-ja');if(!ja)return;
         ja.hidden=!ja.hidden;b.setAttribute('aria-expanded',String(!ja.hidden));b.textContent=ja.hidden?'日本語のヒント':'ヒントを閉じる';break;
       }
       case 'next':
         if(!locked)return;
         if(level+1===scenes.length)finish();
         else{level++;cycle++;showGame();window.scrollTo(0,0);}
         break;
       case 'replay':restart();break;
       case 'reload-img':{
         const im=html('.gh-board img');im.onerror=()=>{
           pending=true;notify('写真を読み込めませんでした。');b.hidden=false;
         };
         im.onload=()=>{pending=false;b.hidden=true;notify('写真の中で、手がかりをタップ。');};
         const u=new URL(folder+art().file,location.href);u.searchParams.set('reload',Date.now());im.src=u.href;
         b.hidden=true;notify('写真を読み込み中…');break;
       }
     }
   });
   root.addEventListener('click',e=>{
     if(e.target.matches('.gh-board img')&&!pending&&!locked)notify('写真をよく見て、手がかりそのものをタップ。');
   });
   showGame();
 }
 window.KP_GRADE4_HUNT={preview,mount};
})();
