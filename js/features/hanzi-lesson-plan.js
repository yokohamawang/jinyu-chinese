/* Draw the small stations for a Hanzi theme. Progress uses the original lesson IDs. */
(()=>{
 'use strict';
 const routeChecks=new Map();
 const COURSE='hanzi-pre4-course';
 const arcadeModule=new URL('./hanzi-station-arcade-launcher.mjs?v=301.855',document.currentScript.src);
 const blocksLauncher=new URL('./hanzi-blocks-launcher.mjs?v=301.752',document.currentScript.src);
 let arcadeAssets;
 function loadArcade(){
   if(!arcadeAssets)arcadeAssets=import(arcadeModule.href).catch(error=>{arcadeAssets=null;throw error;});
   return arcadeAssets;
 }
 // Station entry names match the active games in station-arcade/stations.mjs.
 const ARCADE_TITLES=new Map([
   ["重ね札をほどく","pre4-u01-l01 pre4-u02-l02 pre4-u03-l08 pre4-u04-l01 pre4-u04-l05 pre4-u05-l04 pre4-u06-l02 pre4-u06-l06 pre4-u08-l03 pre4-u09-l01 pre4-u09-l05 pre4-u11-l02"],
   ["ことば回路","pre4-u01-l03 pre4-u02-l01 pre4-u02-l05 pre4-u03-l05 pre4-u03-l09 pre4-u03-l13 pre4-u04-l04 pre4-u06-l01 pre4-u06-l05 pre4-u07-l02 pre4-u09-l02 pre4-u10-l01 pre4-u10-l05 pre4-u11-l04"],
   ["時の三重ダイヤル","pre4-u01-l02 pre4-u03-l01 pre4-u03-l03 pre4-u03-l07 pre4-u08-l01"],
   ["小音のことば迷路","pre4-u02-l04 pre4-u03-l06 pre4-u03-l12 pre4-u04-l03 pre4-u05-l03 pre4-u06-l04 pre4-u07-l03 pre4-u08-l05 pre4-u09-l03 pre4-u10-l04"],
   ["ことばの仕分け棚","pre4-u01-l04 pre4-u03-l02 pre4-u03-l11 pre4-u04-l02 pre4-u05-l01 pre4-u05-l06 pre4-u07-l01 pre4-u08-l02 pre4-u08-l07 pre4-u10-l02 pre4-u11-l01 pre4-u11-l03"],
   ["ことばスライド","pre4-u02-l03 pre4-u03-l04 pre4-u03-l10 pre4-u05-l02 pre4-u05-l05 pre4-u06-l03 pre4-u06-l07 pre4-u08-l06 pre4-u09-l04 pre4-u10-l03"]
 ].flatMap(([name,ids])=>ids.split(" ").map(id=>[id,name])));
 const STATION_GAMES=Object.freeze({
   'pre4-u01-l01':['post/index.html?v=301.593','✉ 小音の郵便局 · 自由にあそぶ'],
   'pre4-u01-l02':['word-rush/index.html?v=301.855','ことばエクスプレス · 自由にあそぶ'],
   'pre4-u01-l03':['post/index.html?station=03&v=301.593','広場のことば橋 · 自由にあそぶ'],
   'pre4-u01-l04':['lantern-meet/index.html?v=301.593','灯りの市 · 自由にあそぶ'],
   'pre4-u02-l01':['photo-studio/index.html?v=301.593','小音の写真館 · 自由にあそぶ'],
   'pre4-u02-l02':['rain-relay/index.html?v=301.593','雨の日リレー · 自由にあそぶ'],
   'pre4-u02-l03':['classroom-stage/index.html?v=301.593','小音の教室シアター · 自由にあそぶ'],
   'pre4-u02-l04':['travel-book/index.html?v=301.593','小音のことば旅行ブック · 自由にあそぶ'],
   'pre4-u02-l05':['mural/index.html?v=301.593','小音のみんなの壁画 · 自由にあそぶ'],
   'pre4-u03-l01':['week-calendar/index.html?v=301.593','小音のことばカレンダー · ことばの練習'],
   'pre4-u03-l02':['cable-trip/index.html?v=301.593','小音のロープウェイ · ことばの練習'],
   'pre4-u03-l03':['snack-shop/index.html?v=301.593','小音のおやつ屋さん · ことばの練習'],
   'pre4-u03-l04':['scene-stories/index.html?station=03-04&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l05':['scene-stories/index.html?station=03-05&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l06':['scene-stories/index.html?station=03-06&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l07':['scene-stories/index.html?station=03-07&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l08':['scene-stories/index.html?station=03-08&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l09':['scene-stories/index.html?station=03-09&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l10':['scene-stories/index.html?station=03-10&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l11':['scene-stories/index.html?station=03-11&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l12':['scene-stories/index.html?station=03-12&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u03-l13':['scene-stories/index.html?station=03-13&v=301.599','小音の時計とカレンダー · 場面練習'],
   'pre4-u04-l01':['scene-stories/index.html?station=04-01&v=301.599','小音のまち歩き · 場面練習'],
   'pre4-u04-l02':['scene-stories/index.html?station=04-02&v=301.599','小音のまち歩き · 場面練習'],
   'pre4-u04-l03':['scene-stories/index.html?station=04-03&v=301.599','小音のまち歩き · 場面練習'],
   'pre4-u04-l04':['scene-stories/index.html?station=04-04&v=301.599','小音のまち歩き · 場面練習'],
   'pre4-u04-l05':['scene-stories/index.html?station=04-05&v=301.599','小音のまち歩き · 場面練習'],
   'pre4-u05-l01':['scene-stories/index.html?station=05-01&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u05-l02':['scene-stories/index.html?station=05-02&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u05-l03':['scene-stories/index.html?station=05-03&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u05-l04':['scene-stories/index.html?station=05-04&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u05-l05':['scene-stories/index.html?station=05-05&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u05-l06':['scene-stories/index.html?station=05-06&v=301.599','小音の買いもの通り · 場面練習'],
   'pre4-u06-l01':['scene-stories/index.html?station=06-01&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l02':['scene-stories/index.html?station=06-02&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l03':['scene-stories/index.html?station=06-03&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l04':['scene-stories/index.html?station=06-04&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l05':['scene-stories/index.html?station=06-05&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l06':['scene-stories/index.html?station=06-06&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u06-l07':['scene-stories/index.html?station=06-07&v=301.599','小音の学校生活 · 場面練習'],
   'pre4-u07-l01':['scene-stories/index.html?station=07-01&v=301.599','小音の暮らし · 場面練習'],
   'pre4-u07-l02':['scene-stories/index.html?station=07-02&v=301.599','小音の暮らし · 場面練習'],
   'pre4-u07-l03':['scene-stories/index.html?station=07-03&v=301.599','小音の暮らし · 場面練習'],
   'pre4-u08-l01':['scene-stories/index.html?station=08-01&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l02':['scene-stories/index.html?station=08-02&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l03':['scene-stories/index.html?station=08-03&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l04':['scene-stories/index.html?station=08-04&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l05':['scene-stories/index.html?station=08-05&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l06':['scene-stories/index.html?station=08-06&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u08-l07':['scene-stories/index.html?station=08-07&v=301.599','小音の一日フィルム · 場面練習'],
   'pre4-u09-l01':['scene-stories/index.html?station=09-01&v=301.599','小音のひとこと日記 · 場面練習'],
   'pre4-u09-l02':['scene-stories/index.html?station=09-02&v=301.599','小音のひとこと日記 · 場面練習'],
   'pre4-u09-l03':['scene-stories/index.html?station=09-03&v=301.599','小音のひとこと日記 · 場面練習'],
   'pre4-u09-l04':['scene-stories/index.html?station=09-04&v=301.599','小音のひとこと日記 · 場面練習'],
   'pre4-u09-l05':['scene-stories/index.html?station=09-05&v=301.599','小音のひとこと日記 · 場面練習'],
   'pre4-u10-l01':['scene-stories/index.html?station=10-01&v=301.599','小音のセリフ工房 · 場面練習'],
   'pre4-u10-l02':['scene-stories/index.html?station=10-02&v=301.599','小音のセリフ工房 · 場面練習'],
   'pre4-u10-l03':['scene-stories/index.html?station=10-03&v=301.599','小音のセリフ工房 · 場面練習'],
   'pre4-u10-l04':['scene-stories/index.html?station=10-04&v=301.599','小音のセリフ工房 · 場面練習'],
   'pre4-u10-l05':['scene-stories/index.html?station=10-05&v=301.599','小音のセリフ工房 · 場面練習'],
   'pre4-u11-l01':['scene-stories/index.html?station=11-01&v=301.599','小音のことばスタジオ · 場面練習'],
   'pre4-u11-l02':['scene-stories/index.html?station=11-02&v=301.599','小音のことばスタジオ · 場面練習'],
   'pre4-u11-l03':['scene-stories/index.html?station=11-03&v=301.599','小音のことばスタジオ · 場面練習'],
   'pre4-u11-l04':['scene-stories/index.html?station=11-04&v=301.599','小音のことばスタジオ · 場面練習']
 });
 async function getStatus(unitId){
   try{const client=await window.KP_ACCOUNT_API?.getClient?.();const auth=client?(await client.auth.getUser()).data:null;if(!auth?.user)return window.KP_HANZI_GUEST?.checks(unitId)||{};
     const {data}=await client.from('course_progress').select('review_checks').eq('user_id',auth.user.id).eq('course_id',COURSE).eq('unit_id',unitId).maybeSingle();
     return data?.review_checks||{};
   }catch(error){
     console.warn('[Koepanda] lesson status unavailable',error);
     // An unavailable auth client must not erase the visitor's verified work.
     return window.KP_HANZI_GUEST?.checks(unitId)||{};
   }
 }
 function split(chars,unitId="pre4-u01"){
   const groups=[];
   for(let i=0;i<chars.length;i+=3){const next=chars.slice(i,i+3);const review=next.length<3?chars.slice(Math.max(0,i-(3-next.length)),i):[];
     groups.push({lessonId:unitId+'-l'+String(groups.length+1).padStart(2,'0'),chars:[...review,...next],newChars:next,reviewChars:review});}
   return groups;
 }
 function stationLabel(group){return (group.newChars || group.chars).join('・')+'の駅';}
 function renderBranches(theme, onSelect){
   const branch=document.createElement('div');branch.className='kp354-theme-branches';
   branch.setAttribute('aria-label',theme.title+' の小さな駅');
   const groups=split(theme.characters,theme.unitId);
   const slots=document.createElement('div');slots.className='kp354-branch-list';branch.append(slots);
   let revision=0;
   const addItems=checks=>{

     slots.replaceChildren();
     groups.forEach((g,i)=>{
       const station=stationLabel(g);
       const stop=document.createElement('div');stop.className='hanzi-small-stop';
       const done=!!checks['unitTest:'+g.lessonId]?.passed_at;
       const previousPassed=i===0||groups.slice(0,i).every(prev=>!!checks['unitTest:'+prev.lessonId]?.passed_at);
       const lessonUnlocked=!theme.previewOnly&&(theme.testUnlocked||previousPassed||done);
       const started=!done&&g.chars.some(ch=>Array.isArray(checks['char:'+ch])&&checks['char:'+ch].length>0);
       const ready=g.chars.every(ch=>{const stages=checks['char:'+ch]||[],verified=checks['charVerified:'+ch]||[];return stages.includes(1)&&verified.includes(2)&&verified.includes(3);});

       const item=document.createElement('button');item.type='button';item.className='kp354-branch-item';
       item.classList.toggle('is-complete',done);
       item.classList.toggle('is-locked',!lessonUnlocked);
       item.disabled=!lessonUnlocked;
       item.setAttribute('aria-disabled',String(!lessonUnlocked));
       item.classList.toggle('is-in-progress',started);
       item.innerHTML='<span class="kp354-branch-marker" aria-hidden="true">'+(!lessonUnlocked?'🔒':done?'✓':started?'▶':'🚩')+'</span>';
       item.setAttribute('aria-label',station+' '+(!lessonUnlocked?(theme.previewOnly?'前の大きな駅をクリアすると進めます':'ひとつ前の駅をクリアすると進めます'):done?'クリア済み':started?'学習中':'未開始'));

       const content=document.createElement('span');content.className='kp354-branch-copy';
       const title=document.createElement('strong');title.textContent=station;
       const hint=document.createElement('small');
       hint.textContent=started?'学習中':'';
       hint.hidden=!hint.textContent;
       content.append(title,hint);item.append(content);
       item.onclick=()=>onSelect({...theme,...g,lessonTitle:station,lessonIndex:i,lessonCount:groups.length});
       stop.append(item);
       const game=STATION_GAMES[g.lessonId];
       if(game&&!theme.previewOnly&&(g.lessonId==='pre4-u01-l01'||lessonUnlocked)){
         const play=document.createElement('a');
         play.className='kp354-branch-review kp557-post-link';
         play.dataset.lessonId=g.lessonId;
         play.href='./games/hanzi-station/'+game[0];
         const [gameName,gameKind]=game[1].split(' · ');
         const gameNameLabel=document.createElement('strong');
         gameNameLabel.className='kp-hanzi-game-name';
         gameNameLabel.textContent=gameName;
         play.append(gameNameLabel);
         if(gameKind){
           const hint=document.createElement('span');
           hint.className='kp-hanzi-game-kind';
           hint.textContent=gameKind;
           play.append(document.createTextNode(' '),hint);
         }
         stop.append(play);
       }
       if(theme.previewOnly){slots.append(stop);return;}
       // The challenge stays accessible at the same station.
       const test=document.createElement('button');test.type='button';
       test.className='kp354-branch-item kp356-lesson-test';
       test.classList.toggle('is-complete',done);
       test.classList.toggle('is-ready',ready&&!done);
       const unlocked=theme.testUnlocked||(ready&&previousPassed)||done;
       test.disabled=!unlocked;
       test.hidden=!unlocked;
       test.setAttribute('aria-disabled',String(!unlocked));
       test.setAttribute('aria-label',station+' チャレンジ・'+(done?'合格済み':unlocked?'受験可能':'学習後に解放'));
       const marker=document.createElement('span');marker.className='kp354-branch-marker';marker.setAttribute('aria-hidden','true');marker.textContent=done?'✓':unlocked?'✎':'🔒';
       const testCopy=document.createElement('span');testCopy.className='kp354-branch-copy';
       const testTitle=document.createElement('strong');testTitle.textContent='チャレンジ';
       const testHint=document.createElement('small');testHint.textContent=done?'合格済み・復習できます':unlocked?'6問':'';
       testCopy.append(testTitle,testHint);test.append(marker,testCopy);
       test.onclick=()=>onSelect({...theme,...g,lessonTitle:station,lessonIndex:i,lessonCount:groups.length,launchTest:true});
       stop.append(test);
       // A station game is independent of instruction, scores and progression.
       // Keep it directly after this station's challenge, including in TEST mode.
       const arcade=document.createElement('button');
       arcade.type='button';arcade.className='kp354-branch-review kp-hanzi-arcade-entry';
       arcade.dataset.arcadeLesson=g.lessonId;
       const isAfterSchool=g.lessonId==='pre4-u08-l04'&&g.newChars.join('')==='说写读';
       const legacy=ARCADE_TITLES.get(g.lessonId);const arcadeName=isAfterSchool?'ことばの放課後パズル':(['重ね札をほどく','時の三重ダイヤル','ことばの仕分け棚'].includes(legacy)?'ことばの三つぞろえ':'ことばの宝石さがし');
       arcade.setAttribute('aria-label',station+' '+arcadeName);
       arcade.disabled=!unlocked;
       const arcadeText='◈ '+arcadeName+'　›';
       arcade.textContent=unlocked?arcadeText:'◈ '+arcadeName+'（チャレンジと同時に解放）';
       arcade.onclick=async()=>{
         arcade.disabled=true;arcade.setAttribute('aria-busy','true');
         arcade.textContent='ゲームを読み込み中…';
         try{
           const game=await (isAfterSchool?import(blocksLauncher.href):loadArcade());
           if(arcade.isConnected&&arcade.getClientRects().length){
             if(isAfterSchool)game.openAfterSchoolPuzzle(arcade);
             else game.openStationArcade({lessonId:g.lessonId,chars:g.chars,title:arcadeName,trigger:arcade});
           }
           arcade.textContent=arcadeText;
         }catch(error){
           console.warn('[KoePanda] optional Hanzi arcade unavailable',error);
           arcade.textContent='ミニゲームをもう一度読み込む　›';
         }finally{arcade.disabled=false;arcade.removeAttribute('aria-busy');}
       };
       stop.append(arcade);
       const records=checks['mistakes:'+g.lessonId]||[];
       const mistakes=records.filter(m=>!m.reviewed_at);
       const canRecover=ready&&previousPassed&&!done&&records.length>0&&!mistakes.length&&
         (checks['testHistory:'+g.lessonId]||[]).some(a=>a.total===6&&a.review!==true);
       if((mistakes.length||canRecover)&&!theme.testUnlocked){
         const review=document.createElement('button');review.type='button';review.className='kp354-branch-review';
         review.textContent=canRecover?'✓ 訂正済み・合格を記録':'↳ まちがい復習 · '+mistakes.length+'件';
         review.onclick=()=>onSelect({...theme,...g,lessonTitle:station,lessonIndex:i,lessonCount:groups.length,launchTest:true,reviewRows:mistakes,resumeCorrected:canRecover});
         stop.append(review);
       }
       const townReviews=window.KP_HANZI_TOWN_REVIEW?.supports(g.lessonId)&&!theme.testUnlocked&&lessonUnlocked?
         window.KP_HANZI_TOWN_REVIEW?.pending(checks,g.lessonId)||[]:[];
       if(townReviews.length){
         const review=document.createElement('button');review.type='button';review.className='kp354-branch-review';
         review.textContent='↳ まちがい復習（'+(g.lessonId==='pre4-u01-l04'?'船着き場':g.lessonId==='pre4-u01-l03'?'ことばの広場':g.lessonId==='pre4-u01-l02'?'案内所':'ことばの町')+'） · '+townReviews.length+'件';
         review.onclick=()=>onSelect({...theme,...g,lessonTitle:station,lessonIndex:i,lessonCount:groups.length,townReviews});
         stop.append(review);
       }
       slots.append(stop);
     });
     if(theme.previewOnly)return;
     const finished=theme.testUnlocked||groups.every(g=>checks['unitTest:'+g.lessonId]?.passed_at);
     const summary=document.createElement('button');summary.type='button';summary.className='kp354-branch-item kp354-summary';
     summary.innerHTML='<span class="kp354-branch-marker" aria-hidden="true">★</span><span class="kp354-branch-copy"><strong>まとめチャレンジ</strong><small></small></span>';
     summary.querySelector('small').textContent=finished?'10問 · まとめテスト':'';
     summary.disabled=!finished;summary.setAttribute('aria-disabled',String(!finished));
     summary.onclick=()=>onSelect({...theme,lessonId:theme.unitId,lessonTitle:'まとめテスト',chars:theme.characters,themeTest:true,launchTest:true});
     slots.append(summary);
   };
   let checks=theme.previewOnly?{}:routeChecks.get(theme.unitId)||{};
   addItems(checks);
   if(theme.previewOnly)return branch;
   const refresh=async()=>{
     const request=++revision;
     const latest=await getStatus(theme.unitId);
     if(request!==revision||!branch.isConnected)return;
     routeChecks.set(theme.unitId,latest);
     if(JSON.stringify(latest)===JSON.stringify(checks))return;
     checks=latest;
     addItems(checks);
   };
   // A guest completing a stage can unlock the test without a route reload.
   const onGuestChange=()=>{
     if(!branch.isConnected){window.removeEventListener?.('kp-hanzi-guest-changed',onGuestChange);return;}
     refresh().catch(error=>console.warn('[Koepanda] guest lesson refresh',error));
   };
   window.addEventListener?.('kp-hanzi-guest-changed',onGuestChange);
   branch.kpRefresh=refresh;
   // renderBranches runs before insertion. Defer the first fetch until the tree exists.
   Promise.resolve().then(()=>refresh().catch(e=>console.warn('[Koepanda] lesson tree progress',e)));
   return branch;
 }
 const routeDrawings=new WeakMap();
 function drawRoute(list){
   const previous=routeDrawings.get(list);
   previous?.disconnect();
   const namespace='http://www.w3.org/2000/svg';
   const svg=document.createElementNS(namespace,'svg');
   const path=document.createElementNS(namespace,'path');
   svg.classList.add('hanzi-route-path');
   svg.setAttribute('aria-hidden','true');
   svg.append(path);
   list.prepend(svg);

   let frame=0;
   const schedule=()=>{
     cancelAnimationFrame(frame);
     frame=requestAnimationFrame(()=>{
       const bounds=list.getBoundingClientRect();
       if(!bounds.width||!bounds.height)return;
       const points=[...list.querySelectorAll(
         '.pre4-route-number, .hanzi-small-stop > .kp354-branch-item:first-child .kp354-branch-marker, .kp354-summary .kp354-branch-marker'
       )].filter(marker=>marker.getClientRects().length).map(marker=>{
         const {left,top,width,height}=marker.getBoundingClientRect();
         return {x:left-bounds.left+width/2,y:top-bounds.top+height/2};
       });
       const curve=points.map(({x,y},index)=>{
         if(!index)return `M ${x} ${y}`;
         const from=points[index-1];
         const mid=(from.y+y)/2;
         const bend=Math.abs(from.x-x)<6?(index%2?22:-22):0;
         return `C ${from.x+bend} ${mid}, ${x+bend} ${mid}, ${x} ${y}`;
       }).join(' ');
       svg.setAttribute('viewBox',`0 0 ${bounds.width} ${bounds.height}`);
       path.setAttribute('d',curve);
     });
   };
   const resize=new ResizeObserver(schedule);
   resize.observe(list);
   const changes=new MutationObserver(schedule);
   changes.observe(list,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
   routeDrawings.set(list,{disconnect(){
     resize.disconnect();
     changes.disconnect();
     cancelAnimationFrame(frame);
   }});
   schedule();
 }
 // Return positioning is view state only. Never use it to unlock or mark a lesson.
 const routeReturnKey='kp.hanzi.route-return.v1';
 function activityKey(address){
   try{
     const url=new URL(address,location.href);
     if(url.origin!==location.origin||!url.pathname.includes('/games/hanzi-station/'))return '';
     return url.pathname+'?station='+(url.searchParams.get('station')||'');
   }catch{return ''}
 }
 function routeReturn(list,expandedUnits){
   const params=new URLSearchParams(location.search);
   const ref=activityKey(document.referrer);
   const kind=performance.getEntriesByType('navigation')[0]?.type;
   const eligible=!params.has('review')&&!params.has('practiceUnit');
   const valid=s=>s&&Object.hasOwn(STATION_GAMES,s.lesson)&&Number.isFinite(s.top)&&Number.isFinite(s.offset)&&Array.isArray(s.open)&&Date.now()-s.when<4*60*60*1000;
   let saved=eligible&&kind==='back_forward'&&valid(history.state?.kpHanziReturn)?history.state.kpHanziReturn:null;
   if(eligible&&!saved&&ref){
     try{
       const snapshot=JSON.parse(sessionStorage.getItem(routeReturnKey)||'null');
       if(valid(snapshot)&&snapshot.activity===ref){saved=snapshot;sessionStorage.removeItem(routeReturnKey);}
     }catch{}
     // A game already open during an update has no snapshot yet.
     if(!saved){
       const lesson=Object.keys(STATION_GAMES).find(k=>activityKey('./games/hanzi-station/'+STATION_GAMES[k][0])===ref);
       if(lesson)saved={lesson,open:[],top:null,offset:Math.min(120,innerHeight*.2)};
     }
   }
   const unitFor=lesson=>lesson.slice(0,lesson.lastIndexOf('-'));
   if(saved){
     for(const pair of saved.open)if(Array.isArray(pair)&&/^pre4-u\d{2}$/.test(pair[0])&&typeof pair[1]==='boolean')expandedUnits.set(pair[0],pair[1]);
     expandedUnits.set(unitFor(saved.lesson),true);
   }
   list.addEventListener('click',event=>{
     const play=event.target.closest('a[data-lesson-id]');
     if(!play||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     const activity=activityKey(play.href);if(!activity)return;
     const open=Array.from(list.querySelectorAll('[data-route-unit]'),stop=>[stop.dataset.routeUnit,stop.querySelector('.pre4-route-item')?.getAttribute('aria-expanded')==='true']);
     const snapshot={activity,lesson:play.dataset.lessonId,top:scrollY,offset:play.getBoundingClientRect().top,open,when:Date.now()};
     try{sessionStorage.setItem(routeReturnKey,JSON.stringify(snapshot));}catch{}
     try{history.replaceState({...history.state,kpHanziReturn:snapshot},'');}catch{}
   });
   function restore(){
     if(!saved)return;
     const snap=saved; saved=null;
     let frame=0,timer=0;
     const stop=()=>{
       cancelAnimationFrame(frame);clearTimeout(timer);observer.disconnect();sizer?.disconnect();
       window.removeEventListener('pointerdown',stop,true);window.removeEventListener('keydown',stop,true);
       window.removeEventListener('wheel',stop,true);window.removeEventListener('pagehide',stop);
     };
     function apply(){
       if(!list.getClientRects().length)return;
       const link=list.querySelector('a[data-lesson-id="'+snap.lesson+'"]');
       const heading=list.querySelector('[data-route-unit="'+unitFor(snap.lesson)+'"] .pre4-route-item');
       const target=link||heading;
       const top=link ? scrollY+link.getBoundingClientRect().top-snap.offset :
         Number.isFinite(snap.top)?snap.top:target?scrollY+target.getBoundingClientRect().top-snap.offset:0;
       if(Math.abs(scrollY-top)>1)window.scrollTo({top:Math.max(0,top),behavior:'instant'});
     }
     const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(apply);};
     const observer=new MutationObserver(queue);
     const sizer=typeof ResizeObserver==='function'?new ResizeObserver(queue):null;
     observer.observe(list,{childList:true,subtree:true});
     sizer?.observe(list);
     window.addEventListener('pointerdown',stop,true);window.addEventListener('keydown',stop,true);
     window.addEventListener('wheel',stop,{capture:true,passive:true});window.addEventListener('pagehide',stop,{once:true});
     timer=setTimeout(stop,2800);
     queue();
   }
   return {restore};
 }

 window.KP_HANZI_LESSON_PLAN={renderBranches,split,stationLabel,drawRoute,routeReturn};
})();
