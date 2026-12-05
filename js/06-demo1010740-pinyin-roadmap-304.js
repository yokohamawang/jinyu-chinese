/* DEMO 10.108.302 — preserve test-mode unlocks when vowel progress refreshes.
   Based on the 10.108.301 roadmap; normal completion locks are unchanged. */
(function(){
  var course=window.KOEPANDA_PINYIN_COURSE;
  if(!course)return;
  var root=null, detail=null;
  var lastStageId=null, lastStageEntry=null, lastStageTop=0, lastStageStatus=null;
  var lessonState=null;
  var lessonMarker=null;


  function devUnlockEnabled(){
    try{return typeof window.koepandaDevUnlockEnabled==='function' && window.koepandaDevUnlockEnabled();}catch(e){return false}
  }

  function allSingleVowelsComplete(){
    return chapterComplete('P1')&&chapterComplete('P2')&&chapterComplete('P3V');
  }

  function allInitialsComplete(){return ['P3','P4','P5','P6','P7','P8'].every(chapterComplete)}

  function islandComplete(island){
    if(island===1)return allSingleVowelsComplete();
    if(island===2)return allInitialsComplete();
    return false;
  }

  function refreshIslandCompletion(){
    if(!root)return;
    root.querySelectorAll('.kp197-hotspot[data-island]').forEach(function(button){
      var island=Number(button.dataset.island),complete=islandComplete(island),title=button.dataset.islandTitle||'',fallback=button.dataset.incompleteLabel||'';
      var state=complete?'クリア':fallback;
      button.setAttribute('aria-label','島'+island+' '+title+' '+state);
      var sr=button.querySelector('.kp197-screenreader');if(sr)sr.textContent=title+' '+state;
      var badge=button.querySelector('.kp197-clear');
      if(complete&&!badge){badge=document.createElement('span');badge.className='kp197-clear';badge.textContent='✓ クリア';badge.setAttribute('aria-hidden','true');button.appendChild(badge)}
      else if(!complete&&badge)badge.remove();
    });
  }

  function effectiveStageStatus(stage){
    if(devUnlockEnabled())return 'next';
    if(stage && stage.id==='P3-P8' && allSingleVowelsComplete())return 'next';
    /* Each learning island is an independent entry point: keep its first unit open.
       P10–P13 still unlock sequentially through unitLocked() after the prior lesson. */
    if(stage && stage.id==='P9-P13')return 'next';
    if(stage && stage.id==='P14-P18' && ['P9','P10','P11','P12','P13'].every(chapterComplete))return 'next';
    return stage ? stage.status : 'locked';
  }

  function iconFor(id){
    if(id==='P0-U1')return '🎵'; if(id==='P1')return '🌼'; if(id==='P2')return '🫧'; if(id==='P3V')return '🐟'; if(id==='P4V')return '🏆';
    if(/^P[3-8]$/.test(id))return '🌳'; if(/^P(9|10|11|12|13)$/.test(id))return '💧';
    if(/^P(14|15|16|17|18)$/.test(id))return '🏠'; if(/^P(19|20|21)$/.test(id))return '⭐'; return '●';
  }

  function targetForUnit(id){
    if(id==='P0-U1')return document.getElementById('p0ToneAdventure');
    if(id==='P1'||id==='P2'||id==='P3V'||id==='P4V'){
      var grid=document.getElementById('kidsVowelGrid');
      return grid?grid.closest('.kids-lesson-card'):null;
    }
    if(id==='P3')return document.getElementById('kidsInitialsLesson');
    if(id==='P4')return document.getElementById('kidsInitialsDTNLLesson');
    if(id==='P5')return document.getElementById('kidsInitialsGKHLesson');
    if(id==='P6')return document.getElementById('kidsInitialsJQXLesson');
    if(id==='P7')return document.getElementById('kidsInitialsZHRLesson');
    if(id==='P8')return document.getElementById('kidsInitialsZCSLesson');
    if(id==='P9')return document.getElementById('kidsCompoundAIEIUILesson');
    if(id==='P10')return document.getElementById('kidsCompoundAOOUIULesson');
    if(id==='P11')return document.getElementById('kidsCompoundIEUEERLesson');
    if(id==='P12')return document.getElementById('kidsFrontNasalLesson');
    if(id==='P13')return document.getElementById('kidsBackNasalLesson');
    if(id==='P14')return document.getElementById('kidsWholeSyllableLesson');
    if(id==='P15')return document.getElementById('kidsWholeSyllableP15');
    if(id==='P16')return document.getElementById('kidsTwoSpellingP16');
    if(id==='P18')return document.getElementById('kidsIslandReviewLesson');
    if(id==='P17')return document.getElementById('kidsThreeSpellingLesson');
    if(id==='P19')return document.getElementById('kidsNeutralToneLesson');
    if(id==='P21')return document.getElementById('kidsFinalPinyinExam');
    return null;
  }

  function courseChrome(){
    return {
      map: document.querySelector('.kids-map'),
      intro: document.querySelector('.pinyin-roadmap-intro'),
      note: document.querySelector('.pinyin-roadmap-note'),
      finish: document.getElementById('kidsFinishLesson'),
      finishNote: document.getElementById('kidsFinishNote'),
      head: document.querySelector('.kids-course-head')
    };
  }

  function allLessonCards(){
    return Array.prototype.slice.call(document.querySelectorAll('#kidsCourse > .kids-lesson-card'));
  }

  function setLessonBodiesHidden(){
    allLessonCards().forEach(function(card){ if(!card.hidden)card.hidden=true; card.classList.remove('is-roadmap-lesson-active'); });
    var c=courseChrome();
    if(c.finish)c.finish.hidden=true;
    if(c.finishNote)c.finishNote.hidden=true;
  }

  function showRoadmapChrome(show){
    var c=courseChrome();
    [c.head,c.map,c.intro,root,c.note].forEach(function(el){ if(el)el.hidden=!show; });
  }

  function closeLesson(){
    if(!lessonState)return;
    var returnToOwnDirectory=!!lessonState.returnToOwnDirectory;
    var returnToDock=lessonState.returnToDock;
    var returnY=lessonState.returnY;
    var target=lessonState.target;
    var returnUnitId=lessonState.returnUnitId;
    if(target?.id==='p0ToneAdventure')window.dispatchEvent(new Event('koepandaToneGuideClose'));
    if(target){
      target.hidden=true; target.classList.remove('is-roadmap-lesson-active');
      if(lessonState.p19PaddingTop!==undefined){if(lessonState.p19PaddingTop)target.style.paddingTop=lessonState.p19PaddingTop;else target.style.removeProperty('padding-top')}
      if(lessonMarker&&lessonMarker.parentNode){ lessonMarker.parentNode.insertBefore(target,lessonMarker); lessonMarker.remove(); }
    }
    lessonMarker=null;
    var lessonBack=document.getElementById('pinyinLessonBack');
    if(lessonBack)lessonBack.remove();var header=document.querySelector('.kp148-lesson-header');if(header)header.remove();
    if(typeof window.koepandaResetVowelGroup==='function')window.koepandaResetVowelGroup();
    window.dispatchEvent(new Event('koepandaP14Close'));
    window.dispatchEvent(new Event('koepandaP15Close'));
    window.dispatchEvent(new Event('koepandaP16Close'));
    window.dispatchEvent(new Event('koepandaP17Close'));
    window.dispatchEvent(new Event('koepandaP18Stop'));
    showRoadmapChrome(true);
    lessonState=null;
    if(window.KP_PINYIN_CHAPTER_STATE)window.KP_PINYIN_CHAPTER_STATE.refresh();
    if(returnToOwnDirectory){
      /* Keep the active consonant/finals stage directory open on return. */
      root.classList.add('is-stage-detail-open');
      detail.hidden=false;
      refreshStageStations();
      requestAnimationFrame(function(){
        window.scrollTo({top:returnY,left:0,behavior:'auto'});
        detail.querySelector('[data-unit-id="'+returnUnitId+'"]')?.focus({preventScroll:true});
      });
    }else{
      restoreRoadmap();
      if(returnToDock){
        requestAnimationFrame(function(){
          window.scrollTo({top:returnY,left:0,behavior:'auto'});
          returnToDock.focus({preventScroll:true});
        });
      }
    }
  }

  function openLesson(unit,button){
    var target=targetForUnit(unit.id);
    if(!target){
      console.error('[Koepanda roadmap] Missing lesson body:',unit.id);
      if(unit.id==='P15')window.alert('整体認読②の読み込みに失敗しました。ページを再読み込みしてください。');
      return false;
    }
    if(lessonState)closeLesson();
    if(window.KP_PINYIN_CHAPTER_STATE)window.KP_PINYIN_CHAPTER_STATE.enter(unit.id);
    var rect=(button||detail||root).getBoundingClientRect();
    var fromInitialsDirectory=!!(detail&&!detail.hidden&&lastStageId==='P3-P8'&&/^P[3-8]$/.test(unit.id));
    var fromFinalsDirectory=!!(detail&&!detail.hidden&&lastStageId==='P9-P13'&&/^P(9|1[0-3])$/.test(unit.id));
    var fromVowelDirectory=!!(detail&&!detail.hidden&&lastStageId==='P1-P2');
    var returnToOwnDirectory=fromInitialsDirectory||fromFinalsDirectory||fromVowelDirectory;
    lessonState={target:target,returnY:window.scrollY,returnOffset:rect.top,returnToDock:button&&button.classList.contains('kp197-tone-dock')?button:null,returnToOwnDirectory:returnToOwnDirectory,returnUnitId:unit.id,p19PaddingTop:unit.id==='P19'?target.style.paddingTop:undefined};
    showRoadmapChrome(false);
    setLessonBodiesHidden();

    /* Put the active lesson at the front of the course instead of leaving it
       at its original lower-page position. This makes the transition feel
       like opening one lesson screen, not expanding content behind the map. */
    if(!lessonMarker){
      lessonMarker=document.createComment('koepanda-lesson-origin');
      target.parentNode.insertBefore(lessonMarker,target);
    }
    var courseRoot=document.getElementById('kidsCourse');
    var head=document.querySelector('#kidsCourse > .kids-course-head');
    if(courseRoot){
      if(head&&head.nextSibling)courseRoot.insertBefore(target,head.nextSibling);
      else courseRoot.insertBefore(target,courseRoot.firstChild);
    }
    target.hidden=false;
    target.style.removeProperty('display');
    target.classList.add('is-roadmap-lesson-active');
    /* Do not let any older accordion or hidden-style rule bury an opened P15. */
    if(unit.id==='P15'){
      target.removeAttribute('aria-hidden');
      target.setAttribute('data-roadmap-open','true');
    }
    if(unit.id==='P1'||unit.id==='P2'||unit.id==='P3V'||unit.id==='P4V'){
      if(typeof window.koepandaOpenVowelGroup==='function'){
        window.koepandaOpenVowelGroup(unit.lessons||[],unit.title,unit.id);
      }
    }else if(typeof window.koepandaResetVowelGroup==='function'){
      window.koepandaResetVowelGroup();
    }
    if(unit.id==='P14')window.dispatchEvent(new Event('koepandaP14Open'));
    if(unit.id==='P15')window.dispatchEvent(new Event('koepandaP15Open'));
    if(unit.id==='P16')window.dispatchEvent(new Event('koepandaP16Open'));
    if(unit.id==='P17')window.dispatchEvent(new Event('koepandaP17Open'));
    if(unit.id==='P18')window.dispatchEvent(new Event('koepandaP18Reset'));

    var existing=document.getElementById('pinyinLessonBack');
    if(existing)existing.remove();
    var back=document.createElement('button');
    back.type='button'; back.id='pinyinLessonBack'; back.className='pinyin-lesson-back';
    back.textContent=fromVowelDirectory?'← 戻る　声のお花畑':fromInitialsDirectory?'← 戻る　声母の森':fromFinalsDirectory?'← 戻る　韻母の湖':'← 戻る　学習ロード';
    back.addEventListener('click',closeLesson);
    var previousHeader=document.querySelector('.kp148-lesson-header');if(previousHeader)previousHeader.remove();var header=document.createElement('div');header.className='kp148-lesson-header';header.appendChild(back);var lessonName=document.createElement('span');lessonName.className='kp148-lesson-name';lessonName.textContent=unit.title;header.appendChild(lessonName);target.parentNode.insertBefore(header,target);
    requestAnimationFrame(function(){if(unit.id==='P0-U1'){window.scrollTo({top:0,left:0,behavior:'auto'});return}if(unit.id==='P16'){var p16Anchor=target.querySelector('.kp192-title')||target;var p16Header=document.querySelector('.kp148-lesson-header');var p16HeaderBottom=p16Header&&getComputedStyle(p16Header).display!=='none'?p16Header.getBoundingClientRect().bottom:0;var p16Top=window.scrollY+p16Anchor.getBoundingClientRect().top-p16HeaderBottom-12;window.scrollTo({top:Math.max(0,p16Top),left:0,behavior:'auto'});return}if(unit.id==='P17'){var p17Anchor=target;var p17Header=document.querySelector('.kp148-lesson-header');var p17HeaderBottom=p17Header&&getComputedStyle(p17Header).display!=='none'?p17Header.getBoundingClientRect().bottom:0;var p17Top=window.scrollY+p17Anchor.getBoundingClientRect().top-p17HeaderBottom-12;window.scrollTo({top:Math.max(0,p17Top),left:0,behavior:'auto'});return}if(unit.id==='P14'){var p14Anchor=target.querySelector('.kp240-head')||target;var p14Header=document.querySelector('.kp148-lesson-header');var p14HeaderBottom=p14Header&&getComputedStyle(p14Header).display!=='none'?p14Header.getBoundingClientRect().bottom:0;var p14Top=window.scrollY+p14Anchor.getBoundingClientRect().top-p14HeaderBottom-12;window.scrollTo({top:Math.max(0,p14Top),left:0,behavior:'auto'});return}if(unit.id==='P18'){var p18Anchor=target.querySelector('h2')||target;var p18Header=document.querySelector('.kp148-lesson-header');var p18HeaderBottom=p18Header&&getComputedStyle(p18Header).display!=='none'?p18Header.getBoundingClientRect().bottom:0;var p18Top=window.scrollY+p18Anchor.getBoundingClientRect().top-p18HeaderBottom-12;window.scrollTo({top:Math.max(0,p18Top),left:0,behavior:'auto'});return}if(unit.id==='P19'){var p19Anchor=target.querySelector('h2'),p19Header=document.querySelector('.kp148-lesson-header');if(p19Anchor&&p19Header&&getComputedStyle(p19Header).display!=='none'){var p19Gap=12,p19HeaderBottom=p19Header.getBoundingClientRect().bottom,p19HeadingTop=p19Anchor.getBoundingClientRect().top,p19Shortfall=p19HeaderBottom+p19Gap-p19HeadingTop;if(p19Shortfall>0){var p19CurrentPadding=parseFloat(getComputedStyle(target).paddingTop)||0;target.style.paddingTop=(p19CurrentPadding+p19Shortfall)+'px'}}return}if(unit.id==='P1'||unit.id==='P2'||unit.id==='P3V'||unit.id==='P4V'){if(typeof window.koepandaPlaceVowelEntry==='function')window.koepandaPlaceVowelEntry(document.getElementById('kidsVowelGrid'));return}var grid=target.querySelector('[id$="LetterGrid"]');if(grid){var y=grid.getBoundingClientRect().top+window.scrollY-58;window.scrollTo({top:Math.max(0,y),left:0,behavior:'auto'})}else back.scrollIntoView({block:'start',behavior:'auto'})});
    // Like the single-vowel drill, play after the lesson is mounted, still in the original click.
    if(/^P(?:[3-9]|1[0-3])$/.test(unit.id)&&typeof target.kpPlayCurrentModel==='function')target.kpPlayCurrentModel();
    return true;
  }

  function chapterComplete(id){
    if(['P1','P2','P3V','P4V'].includes(id)){if(window.koepandaIsUnitComplete?.(id))return true;var old=window.KP_PINYIN_CHAPTER_STATE;if(id==='P1')return !!old?.isComplete('P1');if(id==='P2')return !!(old?.isComplete('P1')&&old?.isComplete('P2'));if(id==='P3V')return !!old?.isComplete('P2');return false;}
    if(window.KP_PINYIN_CHAPTER_STATE?.isComplete(id))return true;
    try{
      if(id==='P1'||id==='P2'||id==='P3V'||id==='P4V')return !!window.koepandaIsUnitComplete?.(id);
      var n=Number(id.slice(1));
      var prefix=n<=8?'koepandaInitial':n<=13?'koepandaCompound':n<=15?'koepandaWhole':null;
      var other={P16:'koepandaCompoundP16Complete',P17:'koepandaThreeP17Complete',P19:'koepandaNeutralP19Complete',P21:'koepandaFinalP21Complete'};
      return localStorage.getItem(prefix?prefix+id+'Complete':other[id])==='1';
    }catch(_){return false;}
  }
  function unitLocked(unit,stageStatus){
    if(devUnlockEnabled())return false;
    if(unit.id==='P15'||unit.id==='P16')return false;
    if(stageStatus==='locked')return true;
    var prerequisite={P2:'P1',P3V:'P2',P4V:'P3V',P4:'P3',P5:'P4',P6:'P5',P7:'P6',P8:'P7',P10:'P9',P11:'P10',P12:'P11',P13:'P12'}[unit.id];
    if(prerequisite)return !chapterComplete(prerequisite);
    /* P14 completion belongs to unitButton, not unitLocked. */
    if(unit.id==='P15')return !chapterComplete('P14');
    return false;
  }

  function unitButton(unit,stageStatus){
    var b=document.createElement('button'); b.type='button'; b.className='pinyin-node'; b.dataset.unitId=unit.id; b.dataset.stageStatus=stageStatus||'';
    var isCurrent=(unit.id==='P0-U1'||unit.id==='P1');
    var locked=unitLocked(unit,stageStatus),hasBody=!!targetForUnit(unit.id);
    if(isCurrent)b.classList.add('is-current'); if(locked)b.classList.add('is-locked'); if(!locked&&!hasBody)b.classList.add('is-upcoming');
    b.disabled=locked||(!hasBody&&!isCurrent);
    var note=locked&&unit.id==='P2'?'a・o をクリアすると開く':(locked&&unit.id==='P3V'?'e・i をクリアすると開く':(locked&&unit.id==='P4V'?'u・ü をクリアすると開く':(locked&&unit.id==='P4'?'b・p・m・f をクリアすると開く':(locked&&unit.id==='P5'?'d・t・n・l をクリアすると開く':(locked&&unit.id==='P6'?'g・k・h をクリアすると開く':(locked&&unit.id==='P7'?'j・q・x をクリアすると開く':(locked&&unit.id==='P8'?'zh・ch・sh・r をクリアすると開く':(!locked&&!hasBody?'次に学ぶレッスン':(unit.reward?'クリアで「'+unit.reward+'」':'音・口・声調をいっしょに練習')))))))));
    var completedNotes={P1:'a・o の音をもう一度遊ぼう',P2:'e・i の音をもう一度遊ぼう',P3V:'u・ü の聞き分けをもう一度遊ぼう',P4V:'6つの単母音をまとめて遊ぼう',P5:'舌の奥と息の違いを復習しよう',P6:'舌の前面と息の違いを復習しよう',P7:'舌先と息・声の違いを復習しよう',P8:'歯の裏と息の違いを復習しよう',P9:'ai・ei・ui のつながりを復習しよう',P10:'ao・ou・iu のつながりを復習しよう',P11:'ie・üe・er の音色を復習しよう',P12:'前鼻韻母の音色を復習しよう',P13:'舌の後ろ側と鼻の響きを復習しよう',P14:'7つの音を聞き分けよう',P15:'9つの音を聞き分けよう'};
    var lockedNotes={P2:'a・o をクリアすると開く',P3V:'e・i をクリアすると開く',P4V:'u・ü をクリアすると開く',P10:'ai・ei・ui をクリアすると開く',P11:'ao・ou・iu をクリアすると開く',P12:'ie・üe・er をクリアすると開く',P13:'前鼻韻母をクリアすると開く',P15:'zhi〜si をクリアすると開く'};
    if(chapterComplete(unit.id)){b.classList.add('is-complete');if(completedNotes[unit.id])note='クリア！ '+completedNotes[unit.id]}
    else if(locked&&lockedNotes[unit.id])note=lockedNotes[unit.id];
    b.innerHTML='<span class="pinyin-node-icon" aria-hidden="true">'+iconFor(unit.id)+'</span><span class="pinyin-node-copy"><b>'+unit.title+'</b><small>'+note+'</small></span><span class="pinyin-node-go">'+(locked?'🔒':(!hasBody?'○':'›'))+'</span>';
    if(!locked&&hasBody)b.addEventListener('click',function(){openLesson(unit,b)});
    return b;
  }

  function restoreRoadmap(){
    if(!root)return;
    root.classList.remove('is-stage-detail-open');
    detail.hidden=true;
    root.querySelectorAll('.pinyin-world').forEach(function(w){w.hidden=false});
    var target=lastStageEntry;
    requestAnimationFrame(function(){
      if(target){
        var y=target.getBoundingClientRect().top+window.scrollY-lastStageTop;
        window.scrollTo({top:Math.max(0,y),left:0,behavior:'auto'});
        target.focus({preventScroll:true});
      }
    });
  }

  function openStage(stage,entry,stageStatus){
    lastStageEntry=entry;
    lastStageTop=entry.getBoundingClientRect().top;
    lastStageId=stage.id;
    lastStageStatus=stageStatus||effectiveStageStatus(stage);
    if(root)root.classList.add('is-stage-detail-open');
    root.querySelectorAll('.pinyin-world').forEach(function(w){w.hidden=true});
    detail.replaceChildren();
    detail.hidden=false;

    var head=document.createElement('div'); head.className='pinyin-stage-detail-head';
    var back=document.createElement('button'); back.type='button'; back.className='pinyin-stage-back'; back.textContent='← 戻る　学習ロード'; back.addEventListener('click',restoreRoadmap);
    var copy=document.createElement('div'); copy.className='pinyin-stage-detail-copy';
    copy.innerHTML='<span>'+stage.world+'</span><strong>'+stage.title+'</strong><small>'+stage.subtitle+'</small>';
    head.appendChild(back); head.appendChild(copy);

    var path=document.createElement('div'); path.className='pinyin-path pinyin-stage-detail-path';
    stageStatus=lastStageStatus;
    if(stage.id==='P1-P2'||stage.id==='P3-P8'||stage.id==='P9-P13'){
      detail.classList.add('pinyin-island-detail');
      path.classList.add('pinyin-island-trail');
      path.setAttribute('aria-label',stage.title+'の学習ルート');
      path.setAttribute('role','group');
    }else{
      detail.classList.remove('pinyin-island-detail');
    }
    stage.units.forEach(function(unit){path.appendChild(unitButton(unit,stageStatus))});
    detail.appendChild(head); detail.appendChild(path);

    if(stageStatus==='locked' && !(stage.units||[]).some(function(u){return u.id==='P15'||u.id==='P16'})){
      var note=document.createElement('div'); note.className='pinyin-stage-locked-note'; note.textContent='🔒 ここは前のステージを進めると開くよ。'; detail.appendChild(note);
    }
    requestAnimationFrame(function(){detail.scrollIntoView({block:'start',behavior:'auto'})});
  }

  function refreshStageStations(){
    var path=detail?.querySelector('.pinyin-stage-detail-path');
    var stage=course.stages.find(function(item){return item.id===lastStageId});
    if(!path||!stage)return;
    var focusedUnit=path.contains(document.activeElement)?document.activeElement.dataset.unitId:null;
    path.replaceChildren(...stage.units.map(function(unit){return unitButton(unit,lastStageStatus)}));
    if(focusedUnit)path.querySelector('[data-unit-id="'+focusedUnit+'"]')?.focus({preventScroll:true});
  }

  function stageCard(stage,index){
    var stageStatus=effectiveStageStatus(stage);
    var world=document.createElement('section');
    world.className='pinyin-world'+(stageStatus==='locked'?' is-locked':'');
    if(index===0)world.classList.add('is-current-route');
    else if(index===1)world.classList.add('is-next-route');
    world.dataset.stageId=stage.id;

    var open=document.createElement('button'); open.type='button'; open.className='pinyin-world-open';
    open.setAttribute('aria-label',stage.title+' を開く');

    var node=document.createElement('span'); node.className='pinyin-route-node';
    node.textContent=stageStatus==='locked'?'🔒':String(index+1);

    var copy=document.createElement('span'); copy.className='pinyin-route-copy';
    var label=document.createElement('span'); label.textContent='LESSON '+(index+1);
    var title=document.createElement('strong'); title.textContent=stage.title;
    var sub=document.createElement('small'); sub.textContent=stage.subtitle;
    copy.appendChild(label); copy.appendChild(title); copy.appendChild(sub);
    if(stageStatus==='locked'){
      var reward=document.createElement('span'); reward.className='pinyin-route-reward'; reward.textContent='🔒 前のレッスンをクリアすると開く'; copy.appendChild(reward);
    }

    open.appendChild(copy); open.appendChild(node);
    open.addEventListener('click',function(){
      var liveStatus=effectiveStageStatus(stage);
      if(liveStatus==='locked' && !(stage.units||[]).some(function(u){return u.id==='P15'||u.id==='P16'}))return;
      if(stage.id==='P0' && stage.units && stage.units.length===1){
        openLesson(stage.units[0],open);
        return;
      }
      openStage(stage,open,liveStatus);
    });
    world.appendChild(open);
    return world;
  }

  function render(){
    root=document.getElementById('pinyinRoadmap'); if(!root)return; root.replaceChildren();
    course.stages.forEach(function(stage,index){root.appendChild(stageCard(stage,index))});
    /* 234: Nine-island status is derived from persisted lesson completion. */
    var map=document.createElement('section');map.className='kp196-archipelago';map.setAttribute('aria-label','10の島をめぐるピンインコース');
    makeExtraLessons();
    var islandSpecs=[
      {n:1,title:'単韻母',sample:'a · o · e · i · u · ü',unit:'P1'},
      {n:2,title:'声母',sample:'b · p · m · f …',unit:'P3'},
      {n:3,title:'複韻母',sample:'ai · ei · ui · ao · ou · iu · ie · üe · er',unit:'P9'},
      {n:4,title:'二拼',sample:'声母 ＋ 韻母',unit:'P16'},
      {n:5,title:'三拼',sample:'拼読ステップアップ',unit:'P17'},
      {n:6,title:'整体認読①',sample:'zhi · chi · shi …',unit:'P14'},
      {n:7,title:'整体認読②',sample:'yi · wu · yu …',unit:'P15'},
      {n:8,title:'軽声のひみつ',sample:'短く、軽く、自然に',unit:'P19'},
      {n:9,title:'総合練習',sample:'これまでの音を復習',kind:'practice'},
      {n:10,title:'最終テスト',sample:'ピンインマスターへ！',kind:'exam'}
    ];
    function getUnit(id){var result=null;course.stages.forEach(function(st){(st.units||[]).forEach(function(u){if(u.id===id)result=u})});return result}
    var artwork=document.createElement('div');artwork.className='kp197-artwork';
    var picture=document.createElement('img');picture.alt='';picture.className='kp197-map-image';picture.width=749;picture.height=2348;picture.loading='eager';picture.decoding='async';picture.fetchPriority='high';
    var mapRetry=document.createElement('button');mapRetry.type='button';mapRetry.className='kp197-map-retry';mapRetry.textContent='マップをもう一度読み込む';mapRetry.hidden=true;
    picture.addEventListener('load',function(){artwork.classList.remove('is-image-failed');mapRetry.hidden=true});
    picture.addEventListener('error',function(){
      if(picture.dataset.recoveryAttempt==='1'){artwork.classList.add('is-image-failed');mapRetry.hidden=false;return;}
      picture.dataset.recoveryAttempt='1';
      picture.src='./assets/pinyin/roadmap-ten-islands-unlocked.svg?v=301.307&kp_image_retry='+Date.now();
    });
    mapRetry.addEventListener('click',function(){picture.dataset.recoveryAttempt='0';picture.src='./assets/pinyin/roadmap-ten-islands-unlocked.svg?v=301.307&kp_image_retry='+Date.now()});
    picture.src='./assets/pinyin/roadmap-ten-islands-unlocked.svg?v=301.307';artwork.appendChild(picture);artwork.appendChild(mapRetry);
    var dock=document.createElement('button');
    dock.type='button';
    dock.className='kp197-tone-dock';
    dock.setAttribute('aria-label','出発の桟橋：四声のしくみを学ぶ');
    dock.innerHTML='<span>出発の桟橋<br>四声を聞く ›</span>';
    dock.addEventListener('click',function(){
      openLesson(getUnit('P0-U1'),dock);
    });
    artwork.appendChild(dock);
    /* Hitboxes follow artwork island centers. Keep targets inside each island, never on connecting bridges. */
    var positions=[{x:6,y:6,w:60,h:5.5},{x:35,y:13,w:60,h:5.5},{x:5,y:21.5,w:60,h:5.5},{x:35,y:29.5,w:60,h:5.5},{x:5,y:37.5,w:60,h:5.5},{x:35,y:46,w:60,h:5.5},{x:5,y:54.5,w:60,h:5.5},{x:35,y:64,w:60,h:5.5},{x:5,y:74,w:60,h:5.5},{x:30,y:86,w:60,h:5.5}];
    islandSpecs.forEach(function(spec,index){
      var unit=spec.unit?getUnit(spec.unit):null;
      var available=!!((unit&&targetForUnit(unit.id))||(spec.unit&&targetForUnit(spec.unit))||spec.kind==='exam');
      var fallback=spec.kind==='practice'?'練習へ':available?'レッスンへ':'準備中';
      var state=islandComplete(spec.n)?'クリア':fallback;
      var button=document.createElement('button');button.type='button';button.className='kp197-hotspot';
      var loc=positions[index];button.style.left=loc.x+'%';button.style.top=((250+2098*loc.y/100)/2348*100)+'%';button.style.width=loc.w+'%';button.style.height=(loc.h*2098/2348)+'%';button.style.boxSizing='border-box';button.style.padding='0';button.style.margin='0';
      button.dataset.island=String(spec.n);button.dataset.islandTitle=spec.title;button.dataset.incompleteLabel=fallback;
      button.setAttribute('aria-label','島'+spec.n+' '+spec.title+' '+state);
      var sr=document.createElement('span');sr.className='kp197-screenreader';sr.textContent=spec.title+' '+state;button.appendChild(sr);
      if(islandComplete(spec.n)){var clear=document.createElement('span');clear.className='kp197-clear';clear.textContent='✓ クリア';clear.setAttribute('aria-hidden','true');button.appendChild(clear)}
      /* The original 197 WebP has NO green clear badges; CSS owns exactly one per completed island. */
      if(available&&spec.kind==='exam'){button.addEventListener('click',function(){openLesson({id:'P21',title:'最終テスト'},button)})}
      else if(spec.n===2){
        /* 240: the consonant island opens the full P3–P8 unit picker, not only b·p·m·f. */
        button.addEventListener('click',function(){
          var stage=course.stages.find(function(item){return item.id==='P3-P8'});
          if(!stage)return;
          /* Island 2 has always been an entry point; preserve that access while keeping per-unit progression locks. */
          openStage(stage,button,'next');
        });
      }
      else if(spec.n===1){button.addEventListener('click',function(){var stage=course.stages.find(function(item){return item.id==='P1-P2'});if(stage)openStage(stage,button,'next')})}
      else if(spec.n===3){button.addEventListener('click',function(){var stage=course.stages.find(function(item){return item.id==='P9-P13'});if(!stage)return;openStage(stage,button,effectiveStageStatus(stage))})}
      else if(spec.n===7){
        /* P15 is already a finished lesson. Resolve its node at CLICK time, not
           during the roadmap render, to avoid a permanently dead sixth island
           when the separately bundled P15 script initializes later. */
        button.disabled=false;button.removeAttribute('aria-disabled');
        button.addEventListener('click',function(){
          try{openLesson({id:'P15',title:'整体認読②'},button)}
          catch(err){console.error('[Koepanda P15 island entry]',err);window.alert('整体認読②を開けませんでした。再読み込みしてください。')}
        });
      }
      else if(available&&spec.kind!=='practice'){button.addEventListener('click',function(){try{openLesson(unit||{id:spec.unit,title:spec.title},button)}catch(err){console.error('Koepanda island '+spec.n,err);alert('レッスンを開けません。もう一度お試しください。')}})}
      else if(spec.kind==='practice'){button.addEventListener('click',function(){openLesson({id:'P18',title:'総合練習'},button)})}
      else{button.disabled=true;button.setAttribute('aria-disabled','true')}
      artwork.appendChild(button);
    });
    map.appendChild(artwork);
    /* P18 is an independent mixed review, not a shortcut back into completed lessons. */
    var review=document.getElementById('kidsIslandReviewLesson');
    if(!review){
      review=document.createElement('section');review.id='kidsIslandReviewLesson';review.className='kids-lesson-card kp198-review kp240-whole';review.hidden=true;
      review.innerHTML='<header class="kp240-head"><span class="kp240-kicker">総合練習 · MIX</span><h2>いろいろな音をまとめて練習</h2><p>整体認読・二拼・三拼・声調・軽声をまぜて聞き分けよう。</p></header><a class="kp240-action" href="./pronunciation-clinic.html" style="display:block;text-align:center;text-decoration:none;margin:8px 0">聞き分けクリニック ›</a><div class="kp18-modes" role="group" aria-label="練習方法"><button type="button" class="kp240-action primary" data-mode="practice" aria-pressed="true">自由練習</button><button type="button" class="kp240-action" data-mode="test" aria-pressed="false">小テスト</button></div><div class="kp240-progress"><span class="kp18-count">1 / 10</span><div class="kp240-track"><i class="kp18-progress"></i></div></div><section class="kp18-question" aria-live="polite"><span class="kp18-category">整体認読</span><p class="kp18-prompt">聞こえた音はどれ？</p><button type="button" class="kp240-action primary kp18-hear">▶ 音を聞く</button></section><div class="kp240-options kp18-options"></div><p class="kp240-status kp18-feedback" role="status" aria-live="polite">音を聞いて、答えを選ぼう。</p><button type="button" class="kp240-action primary kp18-next" disabled>次の問題 →</button>';
      var style=document.createElement('style');style.id='kp198-review-style';style.textContent=`
#kidsCourse > #kidsIslandReviewLesson{box-sizing:border-box;width:min(100%,760px);max-width:760px;margin:0 auto;padding:clamp(16px,4vw,26px) clamp(14px,4vw,24px) 80px!important;color:#385f53;background:#fffdf8;border:1px solid #e2e9dd;border-radius:26px;box-shadow:0 8px 24px rgba(54,91,72,.08);overflow:hidden}
#kidsIslandReviewLesson .kp240-head{margin:0 0 16px}#kidsIslandReviewLesson .kp240-head h2{margin:8px 0 4px;color:#345b50;font-size:clamp(24px,6vw,32px);line-height:1.25;font-weight:900}#kidsIslandReviewLesson .kp240-head p{margin:0;color:#78867e;font-size:14px;line-height:1.6;font-weight:650}
#kidsIslandReviewLesson .kp18-modes{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0 16px}#kidsIslandReviewLesson .kp18-modes button,#kidsIslandReviewLesson .kp18-next,#kidsIslandReviewLesson .kp18-hear{min-height:50px;border-radius:16px;transition:transform .12s ease,box-shadow .12s ease}#kidsIslandReviewLesson button:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #dce4d8}
#kidsIslandReviewLesson .kp18-question{display:grid;justify-items:center;gap:10px;margin:12px 0;padding:20px 15px;border:1px solid #e2e9dd;border-radius:22px;background:radial-gradient(ellipse at 50% 15%,#fff 0,#fffdf8 68%,#f7f8ef 100%);box-shadow:0 5px 0 #e8e9dd;text-align:center}
#kidsIslandReviewLesson .kp18-category{display:inline-flex;padding:5px 11px;border-radius:99px;background:#edf3e8;color:#627d65;font-size:13px;font-weight:850}.kp18-prompt{margin:0;color:#345b50;font-size:clamp(19px,5vw,25px);font-weight:900;line-height:1.45}.kp18-hear[hidden]{display:none!important}
#kidsIslandReviewLesson .kp18-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:15px 0 6px}#kidsIslandReviewLesson .kp18-options button{min-height:60px;padding:10px 8px;border:1.5px solid #dce5d8;border-radius:17px;background:#fffefa;color:#456b5a;font-size:clamp(17px,4.5vw,22px);font-weight:900;box-shadow:0 4px 0 #e3e8df;touch-action:manipulation;transition:transform .12s ease,box-shadow .12s ease,border-color .12s ease}#kidsIslandReviewLesson .kp18-options button:disabled{opacity:1}#kidsIslandReviewLesson .kp18-options button.is-correct{border-color:#79b49a;background:#eaf6ee;color:#376d55}#kidsIslandReviewLesson .kp18-options button.is-wrong{border-color:#e4b7bd;background:#fff0f1;color:#9a5964}
#kidsIslandReviewLesson .kp18-feedback{min-height:28px;margin:10px 2px 12px;text-align:center;font-size:15px}#kidsIslandReviewLesson .kp18-next{display:block;width:100%;margin:5px 0 0}#kidsIslandReviewLesson .kp18-next:disabled{opacity:.48;box-shadow:none}
#kidsIslandReviewLesson .kp18-next{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom));z-index:6;box-shadow:0 5px 12px #203c2a24}#kidsIslandReviewLesson{padding-bottom:calc(28px + env(safe-area-inset-bottom))}
@media(max-width:390px){#kidsIslandReviewLesson .kp18-question{padding:17px 12px}#kidsIslandReviewLesson .kp18-options{gap:8px}#kidsIslandReviewLesson .kp18-options button{min-height:56px}}
@media(prefers-reduced-motion:reduce){#kidsIslandReviewLesson button{transition:none!important}}
`;
      document.head.appendChild(style);
      document.getElementById('kidsCourse').appendChild(review);
      (function initMixedReview(card){
        var bank=[
          {type:'整体認読①',prompt:'聞こえた音はどれ？',audio:'p14-sequence-177/zhi.wav',answer:'zhī',choices:['zhī','chī','shī','rì'],hint:'「zhi」は声母と韻母に分けず、ひとまとまりで聞こう。'},
          {type:'整体認読②',prompt:'聞こえた音はどれ？',audio:'p15-staged-177/yu.wav',answer:'yú',choices:['yī','wǔ','yú','yuè'],hint:'「yu」は整体認読音節。ü の点は y の後で省略するよ。'},
          {type:'二拼',prompt:'声母と韻母がつながった音はどれ？',audio:'p16-sequence/qi.wav',answer:'qī',choices:['qī','bō','jī','xī'],hint:'声母 q と韻母 i をつなげて「qi」。'},
          {type:'二拼',prompt:'声母と韻母がつながった音はどれ？',audio:'p16-sequence/bo.wav',answer:'bō',choices:['pō','bō','mō','fō'],hint:'声母 b と韻母 o をつなげて「bo」。'},
          {type:'三拼',prompt:'三つの音がつながった音節はどれ？',audio:'p17-merged/gua.wav',answer:'guā',choices:['guā','guǒ','gāo','guó'],hint:'声母 g ＋介音 u ＋韻母 a がつながって「guā」。'},
          {type:'三拼',prompt:'三つの音がつながった音節はどれ？',audio:'p17-merged/qiao.wav',answer:'qiáo',choices:['qiāo','qiáo','qiǎo','jiāo'],hint:'声母 q ＋介音 i ＋韻母 ao がつながって「qiáo」。'},
          {type:'四声',prompt:'聞こえた声調は？',audio:'course-134/a1.wav',answer:'第一声',choices:['第一声','第二声','第三声','第四声'],hint:'第一声は高く平らに伸びる音。'},
          {type:'四声',prompt:'聞こえた声調は？',audio:'course-134/a3.wav',answer:'第三声',choices:['第一声','第二声','第三声','第四声'],hint:'第三声は低く下がってから上がる音。'},
          {type:'軽声',prompt:'「妈妈（māma）」の二つ目の ma は？',answer:'軽声',choices:['第一声','第三声','第四声','軽声'],hint:'後ろの ma は短く軽く続く軽声。'},
          {type:'軽声',prompt:'「好吗（hǎo ma）」の ma は？',answer:'軽声',choices:['第二声','第三声','第四声','軽声'],hint:'疑問を表す ma は短く軽い軽声。'}
        ];
        var practice=card.querySelector('[data-mode="practice"]'),test=card.querySelector('[data-mode="test"]'),count=card.querySelector('.kp18-count'),bar=card.querySelector('.kp18-progress'),category=card.querySelector('.kp18-category'),prompt=card.querySelector('.kp18-prompt'),hear=card.querySelector('.kp18-hear'),answers=card.querySelector('.kp18-options'),feedback=card.querySelector('.kp18-feedback'),next=card.querySelector('.kp18-next');
        var mode='practice',session=[],index=0,score=0,answered=false,finished=false,audio=null,token=0;
        function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
        function stop(){token++;if(audio){audio.pause();audio.currentTime=0;audio=null}}
        function play(q){if(!q.audio)return;stop();var t=token;var hasNewRecording=/^(?:p16-sequence\/|p17-merged\/|p15-staged-177\/yu\.wav$)/.test(q.audio);audio=new Audio('./assets/audio/'+q.audio+'?v='+(hasNewRecording?'301.499':'301.290'));audio.preload='auto';audio.playsInline=true;hear.textContent='再生中…';audio.onended=function(){if(t===token){audio=null;hear.textContent='▶ もう一度聞く'}};audio.onerror=function(){if(t===token){audio=null;hear.textContent='▶ 音声をもう一度聞く';feedback.textContent='音声を読み込めませんでした。通信状態を確認してください。'}};var result;try{result=audio.play()}catch(e){result=Promise.reject(e)}if(result&&result.catch)result.catch(function(){if(t===token){audio=null;hear.textContent='▶ タップして音を聞く';feedback.textContent='音声を再生できませんでした。もう一度押してください。'}})}
        function render(){stop();answered=false;finished=false;var q=session[index];count.textContent=(index+1)+' / '+session.length+(mode==='test'?'　正解 '+score+'問':'');bar.style.width=((index+1)/session.length*100)+'%';category.textContent=q.type;prompt.textContent=q.prompt;hear.hidden=!q.audio;hear.textContent='▶ 音を聞く';answers.replaceChildren();shuffle(q.choices.slice()).forEach(function(choice){var b=document.createElement('button');b.type='button';b.textContent=choice;b.addEventListener('click',function(){if(answered)return;answered=true;var correct=choice===q.answer;if(correct)score++;answers.querySelectorAll('button').forEach(function(x){x.disabled=true;if(x.textContent===q.answer)x.classList.add('is-correct');else if(x===b)x.classList.add('is-wrong')});feedback.textContent=correct?'正解！ '+q.hint:'選んだ答えは「'+choice+'」。正解は「'+q.answer+'」。'+q.hint;next.disabled=false;if(mode==='test')count.textContent=(index+1)+' / '+session.length+'　正解 '+score+'問'});answers.appendChild(b)});feedback.textContent=q.audio?'音を聞いて、答えを選ぼう。':'問題を読んで、答えを選ぼう。';next.disabled=true;next.textContent=index===session.length-1?(mode==='test'?'結果を見る →':'練習を終える →'):'次の問題 →'}
        function begin(newMode){stop();mode=newMode;practice.classList.toggle('primary',mode==='practice');practice.setAttribute('aria-pressed',String(mode==='practice'));test.classList.toggle('primary',mode==='test');test.setAttribute('aria-pressed',String(mode==='test'));session=shuffle(bank.slice());index=0;score=0;render()}
        practice.addEventListener('click',function(){begin('practice')});test.addEventListener('click',function(){begin('test')});hear.addEventListener('click',function(){if(session[index]&&session[index].audio)play(session[index])});next.addEventListener('click',function(){if(finished){begin(mode);return}if(next.disabled)return;if(index<session.length-1){index++;render();return}stop();finished=true;answers.replaceChildren();hear.hidden=true;bar.style.width='100%';count.textContent=mode==='test'?'テスト結果　'+score+' / '+session.length:'練習完了　10問';category.textContent=mode==='test'?'小テスト結果':'自由練習';prompt.textContent=mode==='test'?(score===session.length?'全問正解！':'よくがんばりました！'):'いろいろな音を練習できたね！';feedback.textContent=mode==='test'?'正解 '+score+' / '+session.length+'問。もう一度挑戦してみよう。':'おつかれさま！小テストで聞き分けを確認しよう。';next.textContent=mode==='test'?'もう一度テスト':'もう一度練習';next.disabled=false});
        // The test uses the same celebration -> reward hook as the other course tests.
        // Only the first result action can issue a claim; restarting is a new attempt.
        var awardedThisAttempt=false;
        next.addEventListener('click',function(){
          if(mode!=='test'||!finished||awardedThisAttempt)return;
          awardedThisAttempt=true;
          if(typeof window.koepandaShowResultCelebration==='function'){
            window.koepandaShowResultCelebration({score:score,total:session.length,
              title:'総合テスト完了！',kicker:'学習の成果',
              __kpRewardActivityKey:'pinyin.integrated-test'});
          }
        });
        var originalBegin=begin;
        begin=function(newMode){awardedThisAttempt=false;originalBegin(newMode)};
        window.addEventListener('koepandaP18Reset',function(){begin('practice')});window.addEventListener('koepandaP18Stop',stop);begin('practice');
      })(review);
    }
    root.insertBefore(map,root.firstChild);
    detail=document.createElement('section'); detail.id='pinyinStageDetail'; detail.className='pinyin-stage-detail'; detail.hidden=true; root.appendChild(detail);
    setLessonBodiesHidden();
  }



  /* 198 supplemental learning screens: real entries, not placeholders. */
  function makeExtraLessons(){
    var courseRoot=document.getElementById('kidsCourse');if(!courseRoot)return;
    function make(id,title,lead){
      var el=document.getElementById(id);if(el)return el;
      el=document.createElement('section');el.id=id;el.className='kids-lesson-card kp198-exercise';el.hidden=true;
      var h=document.createElement('h2');h.textContent=title;el.appendChild(h);
      var p=document.createElement('p');p.textContent=lead;el.appendChild(p);
      courseRoot.appendChild(el);return el;
    }
    function question(el,questions,storageKey){
      if(el.querySelector('.kp198-quiz'))return;
      var wrap=document.createElement('div');wrap.className='kp198-quiz';el.appendChild(wrap);
      var prompt=document.createElement('div');prompt.className='kp198-question';wrap.appendChild(prompt);
      var answers=document.createElement('div');answers.className='kp198-answers';wrap.appendChild(answers);
      var feedback=document.createElement('p');feedback.className='kp198-feedback';feedback.setAttribute('aria-live','polite');wrap.appendChild(feedback);
      var score=document.createElement('p');score.className='kp198-score';wrap.appendChild(score);if(el.id==='kidsFinalPinyinExam'){var examHeading=el.querySelector(':scope > h2');if(examHeading){var examTitleRow=document.createElement('div');examTitleRow.className='kp198-exam-title-row';examHeading.parentNode.insertBefore(examTitleRow,examHeading);examTitleRow.appendChild(examHeading);examTitleRow.appendChild(score)}}
      var next=document.createElement('button');next.type='button';next.className='kp198-next';next.textContent='次へ →';next.hidden=true;wrap.appendChild(next);
      var index=0,correct=0,answered=false,chapterReview=el.id==='kidsNeutralToneLesson';
      if(chapterReview)window.KP_CHAPTER_CORRECTION.reset(wrap,wrap);
      function draw(){
        var q=questions[index];answered=false;if(chapterReview)window.KP_CHAPTER_CORRECTION.clear(wrap);var oldReplay=wrap.querySelector('.koepanda-result-reopen');if(oldReplay)oldReplay.remove();prompt.textContent=q.q;feedback.textContent='';next.hidden=true;
        score.textContent=(index+1)+' / '+questions.length;answers.replaceChildren();
        if(chapterReview&&q.voice){
          var listen=document.createElement('button');listen.type='button';
          listen.textContent='▶ '+q.voice+' を聞く';listen.setAttribute('class','kp198-next');listen.style.marginBottom='8px';
          listen.onclick=function(){window.KP_CHAPTER_CORRECTION.example(q.voice,feedback)};
          answers.appendChild(listen);
        }
        q.a.forEach(function(val,i){var b=document.createElement('button');b.type='button';b.textContent=val;b.dataset.choice='';
          b.addEventListener('click',function(){if(answered)return;answered=true;
            if(i===q.ok){correct++;feedback.textContent='正解！ '+(q.note||'')}else{feedback.textContent='もう一度覚えよう。正解：'+q.a[q.ok]+'。 '+(q.note||'')}
            Array.prototype.forEach.call(answers.querySelectorAll('[data-choice]'),function(x,j){x.disabled=true;if(j===q.ok)x.classList.add('is-answer')});
            if(chapterReview&&i!==q.ok)window.KP_CHAPTER_CORRECTION.wrong(wrap,wrap,{label:q.a[q.ok],tip:q.note,voice:q.voice},{label:val},q.q);
            next.hidden=false;next.textContent=index===questions.length-1?'結果を見る':'次へ →';
          });answers.appendChild(b)});
      }
      next.addEventListener('click',function(){if(next.dataset.restart==='1'){delete next.dataset.restart;index=0;correct=0;if(chapterReview)window.KP_CHAPTER_CORRECTION.reset(wrap,wrap);draw();return}if(index<questions.length-1){index++;draw();return}
        var isFinalExam=el.id==='kidsFinalPinyinExam',perfect=correct===questions.length;
        prompt.textContent=isFinalExam&&perfect?'ピンインマスター認定！':'結果：'+correct+' / '+questions.length;answers.replaceChildren();feedback.textContent=isFinalExam?(perfect?'全問正解おめでとう！拼音・声調・拼読・軽声をすべてマスターしたね。':'よくがんばりました！ 間違えた問題を確認して、もう一度挑戦しよう。'):(perfect?'やった！ 全問正解！':'間違えたところをもう一度練習しよう。');score.textContent=isFinalExam?'結果':'';next.textContent='もう一度チャレンジ';next.hidden=false;
        try{if(perfect&&storageKey)localStorage.setItem(storageKey,'1')}catch(e){}
        next.dataset.restart='1';
        if(chapterReview)window.KP_CHAPTER_CORRECTION.finish(wrap,wrap);
        if(isFinalExam&&typeof window.koepandaQueueResultCelebration==='function'){
          var resultConfig={score:correct,total:questions.length,title:perfect?'ピンインマスター！':'あと一歩！',kicker:perfect?'全問正解！ おめでとう！':correct>=questions.length-1?'あと1問！ おしい！':'最後までよくがんばったね！',message:perfect?'拼音・声調・拼読・軽声を全部クリア。小音と一緒にピンインマスターになったよ！':correct>=questions.length-1?'あと少しで満点。もう一度チャレンジして、ピンインマスターを目指そう！':'間違えた問題を見直して、もう一度挑戦しよう。'};
          if(typeof window.koepandaAttachResultReplay==='function')window.koepandaAttachResultReplay(wrap,resultConfig);
          window.koepandaQueueResultCelebration(resultConfig,120);
        }
      });draw();
    }
    var three=make('kidsThreeSpellingLesson','三拼 · 音をつなごう','声母・介音・韻母を順につなげて、一つの音節を作ろう。');
    three.classList.add('kp223-three-spelling');
    three.querySelectorAll(':scope > h2, :scope > p').forEach(function(el){el.remove()});
    if(!three.querySelector('.kp223-game')){
      var questions=[
        {parts:['g','u','a'],syllable:'guā',word:'瓜',cue:'瓜の「瓜」',audioKey:'gua',durations:[650, 950, 730],motionCues:[190, 1130, 2090, 2900],options:[{text:'guā',word:'瓜'},{text:'gāo',word:'高'},{text:'guǒ',word:'果'}],ok:0},
        {parts:['h','u','o'],syllable:'huǒ',word:'火',cue:'火の「火」',audioKey:'huo',durations:[570, 950, 860],motionCues:[190, 1500, 2660, 3930],options:[{text:'hóu',word:'猴'},{text:'huǒ',word:'火'},{text:'hǎo',word:'好'}],ok:1},
        {parts:['j','i','a'],syllable:'jiā',word:'家',cue:'家の「家」',audioKey:'jia',durations:[450, 980, 730],motionCues:[190, 1420, 2600, 3710],options:[{text:'jiā',word:'家'},{text:'jiǎ',word:'假'},{text:'jiāo',word:'交'}],ok:0},
        {parts:['q','i','ao'],syllable:'qiáo',word:'桥',cue:'橋の「橋」',audioKey:'qiao',durations:[710, 980, 790],motionCues:[190, 1500, 2820, 3980],options:[{text:'qiáo',word:'桥'},{text:'qiāo',word:'悄'},{text:'qiǎo',word:'巧'}],ok:0}
      ];
      var game=document.createElement('div');game.className='kp223-game';
      game.innerHTML='<div class="kp223-title"><span>三拼 · 三つの音をつなごう</span><h2>三拼・音をつなごう</h2><p>声母・介音・韻母を順につないで、一つの音節にしよう。</p></div><div class="kp223-progress"><span class="kp223-count"></span><div class="kp223-track"><i></i></div></div><details class="kp223-picker"><summary><span>音節をえらぶ</span><strong class="kp223-current-choice"></strong><small><span class="kp223-picker-label">一覧をひらく</span><span class="kp223-chevron" aria-hidden="true">⌄</span></small></summary><div class="kp223-list" aria-label="三拼の音節"></div></details><article class="kp223-lesson"><div class="kp223-practice-core"><div class="kp223-reading"><div><strong class="kp223-syllable"></strong><button type="button" class="kp223-hear" aria-label="お手本を聞く">▶</button></div><p class="kp223-cue"></p><small class="kp223-parts-label"></small><img class="kp223-cue-art" alt=""></div><div class="kp223-hero"><img class="kp223-art" src="./assets/pinyin/lesson-illustrations/p17-three-part-panda.webp" alt="小音が声母、介音、韻母の三つを順につなぐ"><div class="kp223-board" aria-label="三つの音を順につなぐ動き"><strong class="kp223-part kp223-part-1"></strong><strong class="kp223-part kp223-part-2"></strong><strong class="kp223-part kp223-part-3"></strong><strong class="kp223-result"></strong></div></div><p class="kp223-status" role="status" aria-live="polite">音を聞きながら、三つの音のつながりを見よう。</p><div class="kp223-controls"><button type="button" class="kp223-prev">← 前の音</button><button type="button" class="kp223-next-practice">次の音 →</button></div><div class="kp223-actions"><button type="button" class="kp223-record">● 録音する</button><button type="button" class="kp223-replay-record" disabled>▶ 自分の声を聞く</button></div><p class="kp223-record-state" role="status" aria-live="polite"></p><div class="kp223-test-entry"><button type="button" class="kp223-test-go">ミニテストへ →</button></div></div><section class="kp223-test" hidden><div class="kp223-test-head"><span class="kp223-test-label">三拼のミニテスト</span><h3 class="kp223-test-question"></h3></div><button type="button" class="kp223-test-hear">▶ 音を聞く</button><div class="kp223-test-options"></div><p class="kp223-test-feedback" role="status" aria-live="polite"></p><div class="kp223-test-selected" aria-live="polite">選んだ音：？</div><button type="button" class="kp223-test-next" hidden>次へ →</button><button type="button" class="kp223-test-back">練習に戻る</button></section></article>';
      three.appendChild(game);
      var count=game.querySelector('.kp223-count'),progress=game.querySelector('.kp223-track i'),picker=game.querySelector('.kp223-picker'),pickerLabel=game.querySelector('.kp223-picker-label'),currentChoice=game.querySelector('.kp223-current-choice'),list=game.querySelector('.kp223-list'),practice=game.querySelector('.kp223-practice-core'),syllable=game.querySelector('.kp223-syllable'),cue=game.querySelector('.kp223-cue'),partsLabel=game.querySelector('.kp223-parts-label'),cueArt=game.querySelector('.kp223-cue-art'),board=game.querySelector('.kp223-board'),status=game.querySelector('.kp223-status'),hear=game.querySelector('.kp223-hear'),prev=game.querySelector('.kp223-prev'),nextPractice=game.querySelector('.kp223-next-practice'),record=game.querySelector('.kp223-record'),replayRecord=game.querySelector('.kp223-replay-record'),recordState=game.querySelector('.kp223-record-state'),testGo=game.querySelector('.kp223-test-go'),test=game.querySelector('.kp223-test'),testQuestion=game.querySelector('.kp223-test-question'),testHear=game.querySelector('.kp223-test-hear'),testOptions=game.querySelector('.kp223-test-options'),testFeedback=game.querySelector('.kp223-test-feedback'),testSelected=game.querySelector('.kp223-test-selected'),testNext=game.querySelector('.kp223-test-next'),testBack=game.querySelector('.kp223-test-back');
      var current=0,playToken=0,audio=null,timers=[],motionRaf=0,recordTimer=null,clips={},clipUrls={},recorder=null,stream=null,quiz=[],quizIndex=0,quizScore=0,answered=false,playOwner=null;
      function timer(fn,ms){timers.push(window.setTimeout(fn,ms))}
      function stopPlayback(){playToken++;timers.forEach(function(id){window.clearTimeout(id)});timers=[];if(motionRaf){window.cancelAnimationFrame(motionRaf);motionRaf=0}if(audio){audio.pause();audio.onended=null;audio.onerror=null;audio=null}playOwner=null;window.dispatchEvent(new CustomEvent('koepandaP17MotionPhase',{detail:{phase:0}}));hear.disabled=false;hear.textContent='▶';hear.classList.remove('is-playing');testHear.disabled=false;testHear.textContent='▶ 音を聞く'}
      function stopRecording(){if(recordTimer){window.clearTimeout(recordTimer);recordTimer=null}if(recorder&&recorder.state==='recording')try{recorder.stop()}catch(e){} }
      function audioUrl(q){var url=new URL('/assets/audio/p17-sequence/'+q.audioKey+'.wav',window.location.origin);url.searchParams.set('v','301.499');return url.href}
      function setPlaybackState(owner,on){if(owner==='practice'){hear.disabled=on;hear.textContent=on?'再生中…':'▶';hear.classList.toggle('is-playing',on)}else if(owner==='test'){testHear.disabled=on;testHear.textContent=on?'再生中…':'▶ 音を聞く'}}
      function finishPlayback(token,owner){if(token!==playToken)return;if(motionRaf){window.cancelAnimationFrame(motionRaf);motionRaf=0}audio=null;playOwner=null;if(owner==='practice')window.dispatchEvent(new CustomEvent('koepandaP17MotionPhase',{detail:{phase:0}}));setPlaybackState(owner,false)}
      function animate(q,token){var index=0,labels=['is-part-1','is-part-2','is-part-3'],cues=q.motionCues||[200,1450,2600,3500];board.className='kp223-board';function tick(){if(token!==playToken||playOwner!=='practice'||!audio){motionRaf=0;return}var now=audio.currentTime*1000;while(index<cues.length&&now>=cues[index]){board.classList.remove('is-part-1','is-part-2','is-part-3','is-complete');if(index<3){board.classList.add(labels[index]);status.textContent=['声母「'+q.parts[0]+'」の音を聞こう。','介音「'+q.parts[1]+'」の音を聞こう。','韻母「'+q.parts[2]+'」の音を聞こう。'][index]}else{board.classList.add('is-complete');status.textContent='拼合音「'+q.syllable+'」を聞こう。'}window.dispatchEvent(new CustomEvent('koepandaP17MotionPhase',{detail:{phase:index+1}}));index++}if(!audio.ended)motionRaf=window.requestAnimationFrame(tick);else motionRaf=0}motionRaf=window.requestAnimationFrame(tick)}
      function play(q,animatePractice,owner){stopPlayback();var token=playToken;playOwner=owner;setPlaybackState(owner,true);audio=new Audio(audioUrl(q));if(owner==='practice'){audio.preservesPitch=true;audio.webkitPreservesPitch=true;audio.playbackRate=0.75;}if(animatePractice){status.textContent='声母 → 介音 → 韻母。順番に聞いてみよう。';audio.addEventListener('playing',function(){if(token===playToken)animate(q,token)},{once:true})}audio.preload='auto';audio.playsInline=true;audio.onended=function(){if(token!==playToken)return;if(owner==='practice')status.textContent='三つの音がつながった音節「'+q.syllable+'」まで聞けたね。';else testFeedback.textContent='三つの音と拼合音を最後まで再生しました。';board.classList.remove('is-part-1','is-part-2','is-part-3');board.classList.add('is-complete');finishPlayback(token,owner)};audio.onerror=function(){if(token!==playToken)return;if(owner==='practice')status.textContent='三つの音を読み込めませんでした。通信状態を確認してください。';else testFeedback.textContent='三つの音を読み込めませんでした。通信状態を確認してください。';finishPlayback(token,owner)};var promise;try{promise=audio.play()}catch(e){promise=Promise.reject(e)}if(promise&&promise.catch)promise.catch(function(){if(token!==playToken)return;if(owner==='practice')status.textContent='もう一度お手本を聞いてね。';else testFeedback.textContent='もう一度「音を聞く」を押してください。';finishPlayback(token,owner)})}
      function selectPractice(index,autoplay){stopPlayback();if(index<0||index>=questions.length)return;current=index;var q=questions[current];count.textContent=(current+1)+' / '+questions.length;progress.style.width=((current+1)/questions.length*100)+'%';currentChoice.textContent=q.syllable;syllable.textContent=q.syllable;cue.textContent=q.cue;if(cueArt){cueArt.src='./assets/pinyin/p17-illustrations/'+q.audioKey+'.svg?v=10.108.230';cueArt.alt=q.cue+'のイラスト'}partsLabel.textContent='声母 '+q.parts[0]+' ＋ 介音 '+q.parts[1]+' ＋ 韻母 '+q.parts[2];var partEls=board.querySelectorAll('.kp223-part');q.parts.forEach(function(part,i){partEls[i].textContent=part});board.querySelector('.kp223-result').textContent=q.syllable;board.className='kp223-board';status.textContent='音を聞きながら、三つの音のつながりを見よう。';list.querySelectorAll('button').forEach(function(button,i){button.classList.toggle('is-selected',i===current);button.setAttribute('aria-pressed',String(i===current))});prev.disabled=current===0;nextPractice.disabled=current===questions.length-1;replayRecord.disabled=!clips[q.audioKey];recordState.textContent='';if(autoplay)play(q,true,'practice')}
      questions.forEach(function(q,index){var button=document.createElement('button');button.type='button';button.textContent=q.syllable;button.setAttribute('aria-pressed','false');button.addEventListener('click',function(){picker.open=false;selectPractice(index,true)});list.appendChild(button)});
      picker.addEventListener('toggle',function(){pickerLabel.textContent=picker.open?'一覧を閉じる':'一覧をひらく'});
      hear.addEventListener('click',function(){play(questions[current],true,'practice')});prev.addEventListener('click',function(){if(!prev.disabled)selectPractice(current-1,true)});nextPractice.addEventListener('click',function(){if(!nextPractice.disabled)selectPractice(current+1,true)});
      var recordRequest=0,recordPending=false;
      record.addEventListener('click',async function(){if(recordPending)return;if(recorder&&recorder.state==='recording'){stopRecording();return}if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){recordState.textContent='この環境では録音できません。';return}stopPlayback();var request=recordRequest;recordPending=true;record.disabled=true;try{stream=await window.KP_AUDIO_SESSION.getMicrophone({audio:true});if(request!==recordRequest){window.KP_AUDIO_SESSION.releaseMicrophone(stream);stream=null;return}var chunks=[],key=questions[current].audioKey;recorder=window.KP_AUDIO_SESSION.createRecorder(stream);recorder.ondataavailable=function(event){if(event.data&&event.data.size)chunks.push(event.data)};recorder.onstop=function(){var blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});if(clipUrls[key])URL.revokeObjectURL(clipUrls[key]);clipUrls[key]=URL.createObjectURL(blob);clips[key]=clipUrls[key];replayRecord.disabled=false;record.textContent='● 録音する';window.KP_PINYIN_ASSESS.run(blob,recordState,{key:key,label:questions.find(function(i){return i.audioKey===key}).syllable,reference:questions.find(function(i){return i.audioKey===key}).word,current:function(){return request===recordRequest&&questions[current].audioKey===key}});if(stream)stream.getTracks().forEach(function(track){track.stop()});stream=null};recorder.start();record.textContent='■ 録音を止める';recordState.textContent='録音中…';recordTimer=window.setTimeout(function(){recordTimer=null;if(recorder&&recorder.state==='recording')stopRecording()},5000)}catch(e){window.KP_AUDIO_SESSION.releaseMicrophone(stream);stream=null;recordState.textContent=window.KP_AUDIO_SESSION.microphoneErrorMessage(e)}finally{recordPending=false;record.disabled=false}});
      replayRecord.addEventListener('click',function(){var clip=clips[questions[current].audioKey];if(!clip)return;stopPlayback();audio=new Audio(clip);audio.onended=function(){audio=null};var p;try{p=audio.play()}catch(e){p=Promise.reject(e)}if(p&&p.catch)p.catch(function(){recordState.textContent='録音を再生できません。'})});
      function shuffle(array){for(var i=array.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),temp=array[i];array[i]=array[j];array[j]=temp}return array}
      function quizSound(q){return window.KP_CHAPTER_CORRECTION.sound(q.syllable,'./assets/audio/p17-merged/'+q.audioKey+'.wav?v=301.499','声母・介音・韻母：'+q.parts.join(' → '));}
      function choiceSound(option){
        var motion={'gāo':'ao で終わる。','guǒ':'uo に第三声をつける。','hóu':'ou に第二声をつける。','hǎo':'ao に第三声をつける。','jiǎ':'ia に第三声をつける。','jiāo':'iao で終わる。','qiāo':'高さを保つ第一声。','qiǎo':'いったん低くする第三声。'};
        // Quiet (悄) is polyphonic; a device voice may choose the wrong reading.
        return {label:option.text,tip:motion[option.text],voice:option.word==='悄'?null:option.word};
      }
      function quizListen(q){window.KP_CHAPTER_CORRECTION.listen(quizSound(q).url,testFeedback,testOptions,!answered);}
      function askTestQuestion(){window.KP_CHAPTER_CORRECTION.clear(test);answered=false;testHear.hidden=false;var q=quiz[quizIndex];testQuestion.textContent=(quizIndex+1)+' / '+quiz.length+'　聞こえた三拼はどれ？';testFeedback.textContent='';testSelected.textContent='選んだ音：？';testNext.hidden=true;testNext.textContent=quizIndex===quiz.length-1?'結果を見る':'次へ →';testOptions.replaceChildren();var choices=shuffle(q.options.slice());choices.forEach(function(option){var button=document.createElement('button');button.type='button';button.textContent=option.text;button.addEventListener('click',function(){if(answered)return;answered=true;stopPlayback();var correct=option.text===q.syllable;if(correct)quizScore++;else window.KP_CHAPTER_CORRECTION.wrong(test,test,quizSound(q),choiceSound(option));testSelected.textContent='選んだ音：'+option.text+'（'+option.word+'）';testFeedback.textContent=correct?'正解！':'もう一度覚えよう。正解は「'+q.syllable+'」（'+q.word+'）だよ。';testOptions.querySelectorAll('button').forEach(function(item){item.disabled=true;if(item.textContent===q.syllable)item.classList.add('is-correct');if(item===button&&!correct)item.classList.add('is-wrong')});testNext.hidden=false});testOptions.appendChild(button)});quizListen(q)}
      function hideOldTestReplay(){test.querySelectorAll('.koepanda-result-reopen').forEach(function(button){button.hidden=true})}
      function startTest(){window.KP_CHAPTER_CORRECTION.reset(test,test);stopPlayback();stopRecording();hideOldTestReplay();delete testNext.dataset.restart;picker.open=false;picker.hidden=true;practice.hidden=true;test.hidden=false;testGo.setAttribute('aria-expanded','true');quiz=shuffle(questions.slice());quizIndex=0;quizScore=0;askTestQuestion();test.scrollIntoView({block:'nearest',behavior:'smooth'})}
      testGo.addEventListener('click',startTest);testHear.addEventListener('click',function(){if(quiz[quizIndex])quizListen(quiz[quizIndex])});
      testNext.addEventListener('click',function(){if(testNext.dataset.restart==='1'){delete testNext.dataset.restart;window.KP_CHAPTER_CORRECTION.reset(test,test);hideOldTestReplay();quiz=shuffle(questions.slice());quizIndex=0;quizScore=0;askTestQuestion();return}quizIndex++;if(quizIndex<quiz.length){askTestQuestion();return}stopPlayback();testQuestion.textContent='ミニテスト結果　'+quizScore+' / '+quiz.length;testOptions.replaceChildren();testFeedback.textContent=quizScore===quiz.length?'全問正解！ 小音も大よろこび！':'よくがんばりました！';testSelected.textContent='';testHear.hidden=true;testNext.hidden=false;testNext.textContent='もう一度テスト';testNext.dataset.restart='1';window.KP_CHAPTER_CORRECTION.finish(test,test);if(quizScore>=Math.ceil(quiz.length*.6)){try{localStorage.setItem('koepandaThreeP17Complete','1')}catch(e){}window.dispatchEvent(new Event('koepandaCompoundProgressChanged'))}});
      testBack.addEventListener('click',function(){stopPlayback();test.hidden=true;testHear.hidden=false;picker.hidden=false;practice.hidden=false;testGo.setAttribute('aria-expanded','false');selectPractice(current,false)});
      window.addEventListener('koepandaSpellingArcadePause',function(e){if(e.detail!=='p17')return;++recordRequest;stopPlayback();stopRecording()});
      window.addEventListener('koepandaP17Open',function(){test.hidden=true;picker.hidden=false;practice.hidden=false;testGo.hidden=false;testGo.setAttribute('aria-expanded','false');testNext.hidden=true;delete testNext.dataset.restart;testOptions.replaceChildren();testFeedback.textContent='';testSelected.textContent='選んだ音：？';testHear.hidden=false;hideOldTestReplay();quiz=[];quizIndex=0;quizScore=0;answered=false;selectPractice(0,true)});
      window.addEventListener('koepandaP17Close',function(){recordRequest++;stopPlayback();stopRecording();test.hidden=true;picker.hidden=false;practice.hidden=false;testGo.hidden=false;testGo.setAttribute('aria-expanded','false');testNext.hidden=true;delete testNext.dataset.restart;testOptions.replaceChildren();testFeedback.textContent='';testSelected.textContent='選んだ音：？';testHear.hidden=false;hideOldTestReplay();quiz=[];quizIndex=0;quizScore=0;answered=false;selectPractice(0,false)});
      selectPractice(0,false);
    }
    var neutral=make('kidsNeutralToneLesson','軽声のひみつ','軽声は「第五声」ではなく、前の音節に続く短く軽い音。音の高さは前の音節により変わるよ。');
    question(neutral,[
      {voice:'妈妈',q:'「妈妈（māma）」の二つ目の ma は？',a:['第一声','軽声','第四声'],ok:1,note:'短く、軽く発音するよ。'},
      {voice:'爸爸',q:'「爸爸（bàba）」の二つ目の ba は？',a:['軽声','第二声','第三声'],ok:0,note:'bà のあとに自然に続けよう。'},
      {q:'軽声の音の高さは？',a:['常に高い','前の音節によって変わる','必ず低い'],ok:1,note:'第五声として固定しないよ。'},
      {voice:'好吗',q:'「好吗（hǎo ma）」の ma は？',a:['第三声','第四声','軽声'],ok:2,note:'疑問を表す ma は軽声。'}
    ],'koepandaNeutralP19Complete');
    var exam=make('kidsFinalPinyinExam','最終テスト','これまでの拼音、声調、拼読、軽声をまとめて確認しよう。');
    question(exam,[
      {q:'「xiě（写）」と同じ声調の音節は？',a:['jiě（姐）','jié（节）','jiē（街）','jiè（借）'],ok:0,note:'xiě と jiě はどちらも第三声。'},
      {q:'「nǐ hǎo」を続けて発音すると、自然な声調の組み合わせは？',a:['nǐ hǎo','ní hǎo','nì hǎo','nǐ hào'],ok:1,note:'第三声が続くと、前の音節は第二声に変わるよ。'},
      {q:'「q ＋ ü ＋ an」を拼読した正しい書き方は？',a:['quān','qüān','qiān','qǖan'],ok:0,note:'j・q・x の後では ü の点を省くよ。'},
      {q:'「guā（瓜）」と声調だけが違う音節は？',a:['guǎ','kuā','guō','guāng'],ok:0,note:'guā は第一声、guǎ は第三声。ほかは韻母や声母も違うよ。'},
      {q:'「sh + u + ang」を第一声でつないだ音節は？',a:['shuāng','suāng','shāng','shuǎng'],ok:0,note:'声母 sh、介音 u、韻母 ang をつなぎ、第一声を付けるよ。'},
      {q:'「b」と「p」の違いを正しく説明しているのは？',a:['b は無気音、p は有気音','b は有気音、p は無気音','どちらも有気音','どちらも同じ音'],ok:0,note:'口の形は似ているけれど、p は息を強く出すよ。'},
      {q:'「māma（妈妈）」の二つ目の ma は？',a:['第一声','第二声','第三声','軽声'],ok:3,note:'軽声は固定した第五声ではなく、短く軽く発音するよ。'},
      {q:'「jué（觉）」のつづりについて正しいのは？',a:['j の後の ü は点を省く','j の後も ü の点を書く','j の後では u を ü と読む'],ok:0,note:'j・q・x の後の ü は、点を省いて u と書くよ。'},
      {q:'「xué（学）」を声母・韻母に分けると？',a:['x ＋ üe','x ＋ ue（別々の母音）','sh ＋ uei','s ＋ ü'],ok:0,note:'x の後の üe は、点を省いて xue と書くよ。'},
      {q:'「zhōng（中）」の声母はどれ？',a:['z','zh','j','ch'],ok:1,note:'zh はそり舌音。z・j・ch とは舌の位置と息の出し方が違うよ。'}
    ],'koepandaFinalP21Complete');
  }

  function refreshRoadmapLocks(){
    if(!root)return;
    course.stages.forEach(function(stage,index){
      var world=root.querySelector('.pinyin-world[data-stage-id="'+stage.id+'"]');if(!world)return;
      var status=effectiveStageStatus(stage),locked=status==='locked';
      world.classList.toggle('is-locked',locked);
      var node=world.querySelector('.pinyin-route-node');if(node)node.textContent=locked?'🔒':String(index+1);
      var reward=world.querySelector('.pinyin-route-reward');
      if(locked&&!reward){reward=document.createElement('span');reward.className='pinyin-route-reward';reward.textContent='🔒 前のレッスンをクリアすると開く';var copy=world.querySelector('.pinyin-route-copy');if(copy)copy.appendChild(reward)}
      if(!locked&&reward)reward.remove();
    });
  }

  window.addEventListener('kp-pinyin-chapter-state-changed',function(){
    if(!root)return;
    refreshIslandCompletion();
    refreshRoadmapLocks();
    if(lessonState||!detail||detail.hidden)return;
    refreshStageStations();
  });

  window.addEventListener('koepandaDevModeChanged',function(){
    if(lessonState)return;
    render();
  });


  window.addEventListener('koepandaInitialProgressChanged',function(){
    if(!root)return;
    refreshIslandCompletion();
    refreshRoadmapLocks();
    if(!lessonState && detail && !detail.hidden)refreshStageStations();
  });

  window.addEventListener('koepandaVowelProgressChanged',function(){
    refreshIslandCompletion();
    refreshRoadmapLocks();
    if(!detail||detail.hidden)return;
    if(!lessonState)refreshStageStations();
  });

  window.koepandaOpenPinyinUnit=function(id){
    if(id==='P18')return openLesson({id:'P18',title:'総合練習'},null)===true;
    var stage=null,unit=null;
    course.stages.some(function(candidate){var found=candidate.units.find(function(item){return item.id===id});if(found){stage=candidate;unit=found;return true}return false});
    if(!unit||!targetForUnit(id)||unitLocked(unit,effectiveStageStatus(stage)))return false;
    return openLesson(unit,null)===true;
  };
  function startRoadmap(){
    render();
    window.KP_PINYIN_READY=true;
    window.dispatchEvent(new Event('kp-pinyin-ready'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startRoadmap,{once:true}); else startRoadmap();
})();
