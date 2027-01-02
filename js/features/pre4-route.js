(() => {
  'use strict';
  const main = document.getElementById('pre4Main');
  const lookup = window.KP_PRE4_LOOKUP;
  let dictionary = lookup.words();
  lookup.mount(main,()=>dictionary);
  const back = document.getElementById('pre4Back');
  const params = new URLSearchParams(location.search);
  const practiceReviewFrame=params.get('reviewFrame')==='1'&&window.parent!==window;
  const escape = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

  function route(unit) {
    const query = new URLSearchParams({unit});
    return './pre4.html?' + query.toString();
  }

  function quiz(unit, mode, lesson) {
    const illustratedStation=mode==='station'&&window.KP_PRE4_STORY?.has(unit,window.KP_PRE4_STATIONS[unit]?.[lesson-1]?.title);
    const query = new URLSearchParams({track:'pre4', unit, mode, v:illustratedStation?'301.674':'301.607'});
    if (lesson) query.set('lesson', lesson);
    return './practice-session.html?' + query.toString();
  }

  function node(href, marker, title, description) {
    return `<li><a class="pr-node" href="${href}"><span class="pr-node-marker" aria-hidden="true">${escape(marker)}</span>
      <span class="pr-node-copy"><b>${escape(title)}</b><small>${escape(description)}</small></span>
      <span class="pr-node-arrow" aria-hidden="true">›</span></a></li>`;
  }

  function heading(title, subtitle) {
    return `<h1 class="pr-track-title">${escape(title)}</h1><p class="pr-track-subtitle">${escape(subtitle)}</p>`;
  }

  function setBack(href, label) {
    back.href = href;
    back.setAttribute('aria-label', label);
  }

  const stages = [
    {id:'hello', title:'あいさつと自己紹介', preview:'名前・家族・学校', units:['u01','u02','extra-01','u06','extra-13']},
    {id:'daily', title:'時刻・日付と毎日の生活', preview:'曜日・予定・食事・習慣', units:['u03','extra-02','u08','extra-04','extra-07','extra-08']},
    {id:'grammar', title:'文の組み立て', preview:'基本文・疑問・助詞・量詞・介詞・副詞', units:['u10','u11','particles','counters','prepositions','adverbs','extra-12']},
    {id:'town', title:'買い物と食事', preview:'注文・値段・色・会計', units:['u05','extra-06','extra-16','extra-19']},
    {id:'out', title:'場所とお出かけ', preview:'持ち物・乗り物・道案内', units:['u07','extra-05','u04','extra-03','extra-18','extra-09']},
    {id:'talk', title:'気持ち・体調・お願い', preview:'天気・体調・趣味・誘い方', units:['u09','extra-10','extra-17','extra-11','extra-14','extra-15']}
  ];

  const chapterGoals = {
    "u01":["あいさつ・お礼・名前", "会ったときのあいさつ、お礼と返事、名前の聞き方を学びます。"],
    "u02":["友だちと家族の紹介", "家族や友だちが誰か、どこの国の人かを伝えます。"],
    "u06":["学校と使うことば", "授業や宿題のことばを覚え、学んでいる言語や話せる言語を伝えます。"],
    "extra-01":["家族の仕事ときょうだい", "家族の仕事と、きょうだいがいるかを話します。"],
    "extra-13":["迎える・指示する・頼む", "あいさつ、聞き直し、お願い、指示や禁止の伝え方を学びます。"],
    "u03":["時刻・日付・前後の日", "時刻、何月何日か、きのう・あしたなど前後の日を伝えます。"],
    "extra-02":["予定を合わせる", "曜日と午前・午後を使って、集まる予定を決めます。"],
    "u08":["いつもすること", "朝起きる時間や、読む・書く・運動するなどの習慣を伝えます。"],
    "extra-07":["一日の流れ", "何かをしたあとにすることや、寝る時間を話します。"],
    "extra-08":["勉強と仕事の一日", "勉強する場所や、仕事が終わる時刻を伝えます。"],
    "extra-04":["朝ごはんと飲み物", "食べる物と飲む物を言い、飲み物を何杯頼むか伝えます。"],
    "u10":["文の土台「是・有・在」", "「这・那」で人や物を示し、「是・有・在」で文を作ります。"],
    "u11":["質問のしかた", "疑問詞・選択疑問文・正反疑問文を使って質問します。"],
    "particles":["助詞「的・吗・了」", "持ち主を示す、はい・いいえで聞く、変化を伝えるという三つの使い方を学びます。"],
    "counters":["ものの数え方（量詞）", "人・物・動物・乗り物・食べ物を数え、重さ・金額・回数を伝えます。"],
    "prepositions":["介詞「在・用・从」", "どこで、何を使って、どこから、誰と行動するかを文に加えます。"],
    "adverbs":["副詞と感嘆の言い方", "「也・都・已经」の置き方と、「真・太〜了」で強い気持ちを伝える言い方を学びます。"],
    "extra-12":["「もうした」と「今している」", "終わった行動と、今している行動を区別して話します。"],
    "u05":["注文と値段", "欲しい飲み物を頼み、本や服などの値段を尋ねます。"],
    "extra-06":["色を選ぶ・売り買いする", "欲しい色を伝え、声調で「买」と「卖」を聞き分けます。"],
    "extra-16":["買う量と合計金額", "重さを量って買い、会計の合計を聞き取ります。"],
    "u07":["持ち主と置き場所", "携帯電話などの持ち主と、本や持ち物の置き場所を尋ねます。"],
    "extra-05":["道具を探す・使う", "傘のありかを聞き、何を使うかを伝えます。"],
    "u04":["行き先と乗り物", "どこへ、どうやって行くかを伝えます。"],
    "extra-03":["道を聞く・道順を伝える", "近くの建物を目印に場所を聞き、進む方向や順番を伝えます。"],
    "extra-09":["空港と乗り降り", "空港への交通手段や、どこで降りるかを伝えます。"],
    "extra-18":["所要時間と二択", "目的地までの時間を聞き、二つの選択肢から選んでもらいます。"],
    "extra-19":["食事の感想とお会計", "料理の辛さを尋ね、食後に会計を頼みます。"],
    "u09":["天気と今日の様子", "暑い、冷たい、疲れたなど、天気や自分の様子を伝えます。"],
    "extra-10":["外の寒さと体調", "外が寒いことや、体のどこが痛いかを伝えます。"],
    "extra-11":["味と気持ち", "料理がおいしいことや、自分の気持ちを伝えます。"],
    "extra-14":["休日の誘いと趣味", "休日の遊びに誘い、好きな音楽や活動を話します。"],
    "extra-15":["借りる・手伝いを頼む", "辞書を借りたり、困ったときに手伝いを頼んだりします。"],
    "extra-17":["薬と体の部位", "薬を探し、右手・左手など痛い場所を伝えます。"]
  };

  const landscapes = {
    hello:   {icon:'🏡', name:'出会いの広場'},
    daily:   {icon:'🌤️', name:'朝日の丘'},
    grammar: {icon:'🪵', name:'ことばの森'},
    town:    {icon:'🧺', name:'にぎわい市場'},
    out:     {icon:'🚋', name:'旅の停車場'},
    talk:    {icon:'🌷', name:'おしゃべりの庭'},
  };

  function mapHeader(title, description, icon) {
    return `<header class="pre4-map-heading">
      <div><h1>${escape(title)}</h1><p>${escape(description)}</p></div>
      ${icon ? `<span class="pre4-map-heading-icon" aria-hidden="true">${icon}</span>` :
        '<img src="./assets/hanzi/teacher-avatar.webp" alt="" width="92" height="92">'}
    </header>`;
  }

  function landmark({href, anchor, palette, icon, title, note, topic, locked, done}) {
    return `<li${anchor ? ` id="${escape(anchor)}"` : ''} data-landscape="${palette}">
      <a class="pre4-landmark" ${locked?'aria-disabled="true"':'href="'+href+'"'}>
        <span class="pre4-landmark-pin" aria-hidden="true">${locked?'🔒':done?'✓':icon}</span>
        <span class="pre4-landmark-label">
          <strong>${escape(title)}</strong>
          ${topic ? `<span>${escape(topic)}</span>` : ''}
          ${locked?'<small>前のレッスンに合格すると開きます</small>':note ? `<small>${escape(note)}</small>` : ''}
        </span>
      </a>
    </li>`;
  }

  function trailMap(level, label, stops) {
    return `<section class="pre4-trail pre4-trail--${level}" aria-label="${escape(label)}">
      ${window.KP_LONG_TRAIL.pathMarkup()}
      <ol class="pre4-trail-stops" role="list">${stops.map(landmark).join('')}</ol>
    </section>`;
  }



  function returnToStop(stopId) {
    if (stopId) document.getElementById(stopId)?.scrollIntoView({block:'center'});
  }

  let progress;
  function mapHref(stage, stop) {
    return './pre4.html?stage='+stage.id+(stop?'#'+stop:'');
  }

  function stationHref(unitId, index) {
    return route(unitId)+'&station='+(index+1)+'&v=301.674';
  }

  let progressPromise=null;
  const getProgress=()=>progressPromise||(progressPromise=window.KP_LESSON_UNLOCK.load('pre4-lessons').catch(error=>{progressPromise=null;throw error;}));
  const currentView=()=>{
    const q=new URLSearchParams(location.search),anchor=location.hash.slice(1);
    const stage=stages.find(item=>item.units.some(id=>anchor==='pre4-'+id||anchor==='pre4-'+id+'-supplement'||anchor.startsWith('pre4-'+id+'-lesson-')))||
      stages.find(item=>item.id===q.get('stage'));
    return {stage,anchor};
  };
  function nextChapter(progress,areas){
    const chapters=areas.flatMap(stage=>stage.units.map(unit=>{
      const id='pre4-'+unit,lessons=window.KP_PRE4_STATIONS[id];
      const passes=lessons.reduce((n,_l,i)=>n+Number(progress.done(id,i+1)),0);
      return {stage,id,passes,total:lessons.length};
    }));
    // Prefer a chapter with real work in progress, then the next unfinished chapter.
    return chapters.findLast(c=>c.passes>0&&c.passes<c.total)||
      chapters.find(c=>c.passes<c.total)||chapters.at(-1);
  }
  async function showMap() {
    main.classList.add('pre4-journey');
    const regions=stages.map(item=>({
      href:mapHref(item),anchor:'region-'+item.id,palette:item.id,
      icon:landscapes[item.id].icon,title:landscapes[item.id].name,topic:item.title,note:item.preview,
    }));
    main.innerHTML=mapHeader('準4級 ことばの旅','小音と、毎日の場面で使える中国語を話そう。')+
      (window.KP_COURSE_OVERVIEW?.markup('pre4')||'')+
      trailMap('world','学習コース',regions)+
      `<nav class="pre4-journey-links" aria-label="会話学習"><a href="./practice-routes.html?track=scenario&amp;learn=pre4">基礎会話 · 場面で学ぼう <span aria-hidden="true">›</span></a><a href="./pre4-theater.html?v=301.931" data-kp-theater-catalog>場面シアター一覧（全188場面） <span aria-hidden="true">›</span></a></nav>
      <nav class="pre4-journey-links" aria-label="学んだことを確かめる">
        <a href="${route('practice')}">出題別練習 <span aria-hidden="true">›</span></a>
        <a href="${route('exam')}">模擬試験 <span aria-hidden="true">›</span></a>
      </nav>`;
    const world=main.querySelector('.pre4-trail--world');
    world.classList.add('kp-pre4-world-inline');
    setBack('./index.html','トップの学習マップへ戻る');
    const regionsById=new Map(stages.map(stage=>{
      const link=document.querySelector('#region-'+stage.id+' > .pre4-landmark');
      const panel=document.createElement('section');
      panel.id='pre4StagePanel-'+stage.id;
      panel.className='kp-pre4-stage-panel';panel.dataset.kpRegionPanel=stage.id;panel.hidden=true;
      link.after(panel);
      link.dataset.kpRegion=stage.id;link.setAttribute('aria-controls',panel.id);link.setAttribute('aria-expanded','false');
      return [stage.id,{stage,link,panel,rendered:false,cleanup:null,ticket:0}];
    }));
    const openIds=()=>[...regionsById].filter(([,r])=>!r.panel.hidden).map(([id])=>id);
    const stateFor=ids=>({...history.state,kpPre4Open:ids});
    let viewTicket=0;
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    window.KP_LONG_TRAIL.mount(main);

    async function setOpen(region,open,stop=''){
      const {stage,link,panel}=region;
      const ticket=++region.ticket;
      panel.hidden=!open;
      link.setAttribute('aria-expanded',String(open));
      if(!open){
        panel.removeAttribute('aria-busy');
        return;
      }
      // Keep the actual DOM of an already visited region, including its inner chapter toggles.
      if(region.rendered&&!stop)return;
      if(!region.rendered){
        panel.setAttribute('aria-busy','true');
        panel.textContent='学習ロードを読み込んでいます…';
      }
      try{
        progress=await getProgress();
        if(ticket!==region.ticket||panel.hidden)return;
        region.cleanup?.();
        region.cleanup=renderStage(panel,stage,stop);
        region.rendered=true;
      }catch(error){
        if(ticket===region.ticket)panel.textContent='学習ロードを読み込めませんでした。いったん閉じて、開き直してください。';
      }finally{
        if(ticket===region.ticket)panel.removeAttribute('aria-busy');
      }
    }
    async function requestView(initial=false){
      const ticket=++viewTicket;
      let {stage,anchor}=currentView();
      const stored=history.state?.kpPre4Open;
      if(initial===true&&!anchor&&(stage||!Array.isArray(stored))){
        try{
          progress=await getProgress();
          if(ticket!==viewTicket)return;
          const current=nextChapter(progress,stage?[stage]:stages);
          if(current){stage=current.stage;anchor=current.id;}
        }catch(_){ /* Leave the map usable when saved progress is unavailable. */ }
      }
      const ids=new Set(Array.isArray(stored)?stored:[]);
      if(stage)ids.add(stage.id);
      await Promise.all([...regionsById].map(([id,r])=>setOpen(r,ids.has(id))));
      // Wait until any open panels above this stop have finished laying out.
      if(ticket!==viewTicket)return;
      if(stage&&anchor&&!anchor.startsWith('region-')){
        await setOpen(regionsById.get(stage.id),true,anchor);
      }else if(initial===true){
        if(stage)requestAnimationFrame(()=>returnToStop('region-'+stage.id));
        else returnToStop(anchor);
      }
    }
    main.addEventListener('click',event=>{
      if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      const lessonLink=event.target.closest('.kp-pre4-stage-panel a[href]');
      const stop=lessonLink?.classList.contains('p4-chapter-review-entry')?lessonLink.id:
        (lessonLink?.closest('.kp-trail-lesson')?.id||'');
      const owner=regionsById.get(lessonLink?.closest('[data-kp-region-panel]')?.dataset.kpRegionPanel);
      // Browser Back keeps the active lesson and the other expanded regions.
      if(stop&&owner)history.replaceState(stateFor(openIds()),'',mapHref(owner.stage,stop));
      const link=event.target.closest('[data-kp-region]');
      const region=regionsById.get(link?.dataset.kpRegion);
      if(!region)return;
      event.preventDefault();
      const ticket=++viewTicket;
      const start=performance.now(),anchorY=link.getBoundingClientRect().top;
      const keepAnchor=()=>{
        if(ticket!==viewTicket||performance.now()-start>320)return;
        const dy=link.getBoundingClientRect().top-anchorY;
        if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'});
      };
      const open=region.panel.hidden;
      const ids=open?openIds().concat(region.stage.id):openIds().filter(id=>id!==region.stage.id);
      const last=regionsById.get(ids.at(-1));
      history.pushState(stateFor(ids),'',open?mapHref(region.stage):last?mapHref(last.stage):'./pre4.html');
      const update=setOpen(region,open);
      keepAnchor();
      update.then(()=>requestAnimationFrame(keepAnchor));
    });
    window.addEventListener('popstate',requestView);
    await requestView(true);
  }

  function renderStage(panel,stage,stopId){
    const previousChapters=stages.slice(0,stages.indexOf(stage)).reduce((total,area)=>total+area.units.length,0);
    const chapters=stage.units.map((id,index)=>{
      const unitId='pre4-'+id,[title,goal]=chapterGoals[id];
      return {id:unitId,number:index+1,colorIndex:previousChapters+index+1,title,goal,chapterReview:{title:window.KP_EXAM_SCENE_TITLES?.pre4[id]||title,href:id==='u01'?'./games/exam-support/pre4-first/index.html?v=301.607':'./games/exam-support/pre4-scenes/index.html?unit='+encodeURIComponent(id)+'&v=301.607'},lessons:window.KP_PRE4_STATIONS[unitId].map((item,i)=>({
        id:unitId+'-lesson-'+(i+1),title:item.title,icon:item.sentences?'💬':'◈',href:stationHref(unitId,i),
        locked:!progress.unlocked(unitId,i+1),done:progress.done(unitId,i+1)
      }))};
    });
    const target=chapters.find(c=>stopId===c.id||stopId===c.id+'-supplement'||c.lessons.some(l=>l.id===stopId));
    const current=target||chapters.find(c=>c.lessons.some(l=>l.done)&&c.lessons.some(l=>!l.done))||chapters.find(c=>c.lessons.some(l=>!l.done));
    panel.innerHTML=window.KP_LONG_TRAIL.markup(stage.title,chapters,stage.id,{accordion:true,opened:current?.id||''});
    // Independent optional word games use the same lesson unlock state.
    // Add sibling links, leaving the path pins and scored lesson links untouched.
    chapters.forEach(chapter=>chapter.lessons.forEach((lesson,index)=>{
      if(lesson.locked)return;
      const row=panel.querySelector('[id="'+lesson.id+'"]');
      const game=window.KP_PRE4_ARCADE_MENU?.entry(chapter.id,index+1);
      if(row&&game)row.insertAdjacentHTML('beforeend',game);
    }));
    // Chapter-wide recap is supplementary, not an extra scored lesson.
    // Place it after the last lesson's own optional activities, never in the heading.
    chapters.forEach(chapter=>{
      const last=chapter.lessons.at(-1),review=chapter.chapterReview;
      if(!last||!review)return;
      const row=panel.querySelector('[id="'+last.id+'"]');
      if(row)row.insertAdjacentHTML('beforeend','<a class="p4-arcade-entry p4-theater-entry p4-chapter-review-entry" id="'+escape(chapter.id)+'-supplement" href="'+escape(review.href)+'"><span aria-hidden="true">📚</span><span>第'+escape(chapter.number)+'章のまとめ <b>'+escape(review.title)+'</b></span><span aria-hidden="true">›</span></a>');
    });
    return window.KP_LONG_TRAIL.mount(panel,target?stopId:undefined);
  }

  function showExam() {
    setBack('./pre4.html','準4級のルートへ戻る');
    main.innerHTML = heading('模擬試験', '聞き取りと筆記を50分で解き、提出後に採点・解説を確認できます。') +
      `<ol class="pr-map-list">${[1,2,3].map(round =>
        node(quiz('mock','paper',round), round, '模擬試験 第'+round+'回', '聞き取り25問・筆記22解答 · 100点満点')).join('')}</ol>
      <nav class="pre4-tools" aria-label="試験の復習">
        <a class="pre4-button" href="${route('practice')}">出題別練習</a>
        <a class="pre4-button" href="${route('past')}">公式過去問を見る</a>
      </nav>`;
  }

  function showPractice() {
    setBack('./pre4.html','準4級のルートへ戻る');
    main.innerHTML = heading('出題別練習', '気になる出題形式を選んで練習できます。') +
      `<p><a class="pre4-button" href="./practice-session.html?reviewLesson=pre4">まちがいレッスン</a></p>
      <h2>聞き取り</h2><ul class="pr-map-list">${window.KP_PRE4_MOCK.listeningGroups.map(([id,title,description]) =>
        node(quiz('mock',id), '›',title,description)).join('')}</ul>
      <h2>筆記</h2><ul class="pr-map-list">${window.KP_PRE4_MOCK.writtenGroups.map(([id,title,description]) =>
        node(quiz('mock',id), '›',title,description)).join('')}</ul>`;
  }

  function sentenceTokens(text, words) {
    const tokens = [];
    for (let i=0; i<text.length;) {
      let length = Math.min(12,text.length-i);
      while (length>1 && !words.has(text.slice(i,i+length))) length--;
      tokens.push(text.slice(i,i+length));
      i += length;
    }
    return tokens;
  }

  function showStation(unit,number,item){
    const stage=stages.find(item=>item.units.includes(unit.unit_id.slice(5)));
    setBack(mapHref(stage,unit.unit_id+'-lesson-'+number),'学習ルートへ戻る');
    if(practiceReviewFrame)back.target='_top';
    const glosses=dictionary;
    const supportingExamples = item.supportingExamples || [];
    const sentences=item.sentences&&unit.unit_id==='pre4-u01'&&number===5&&item.sentences[0]?.[0]==='你好，我姓陈。'&&item.sentences[1]?.[0]==='您好，请问您贵姓？'?[item.sentences[1],item.sentences[0],...item.sentences.slice(2)]:item.sentences;
    const lines = sentences ? sentences.map(([text])=>sentenceTokens(text,glosses)) :
      [item.ask,item.reply,...supportingExamples.map(([text])=>sentenceTokens(text,glosses))];
    const translations = sentences ? sentences.map(([,translation])=>translation) : [item.jaAsk,item.jaReply,...supportingExamples.map(([,translation])=>translation)];
    const endings = item.sentences ? lines.map(()=>'') : item.endings ||[item.ask.some(w=>['谁','什么','吗','几','哪儿','几本','几口','几杯','几斤','几点','几月','几号','是不是','哪','多久','多少','怎么','怎么样','星期几','呢','还是','哪只'].includes(w))?'？':'。','。'];
    const texts=lines.map((line,i)=>line.join('')+(endings[i]||''));
    const sections=lines.map((line,i)=>{
      const py=window.KP_PRE4_PINYIN;
      return '<div class="station-line"><div class="station-utterance"><p lang="zh-CN">'+py.html(line.join(''))+py.html(endings[i]||'')+
        '</p><button type="button" class="line-play" aria-label="文 '+(i+1)+' を聞く" data-play="'+i+'">▶</button></div><details><summary>日本語</summary>'+
        escape(translations[i])+'</details></div>';
    });
    // Reuse reviewed standalone files only. Entries without a checked clip stay readable
    // as pinyin and meaning; a system voice is not substituted for a word.
    const wordClips={"下午好":"checked-word-4e0b-5348-597d.mp3","八":"checked-word-516b.mp3","六":"checked-word-516d.mp3","再见":"checked-word-518d-89c1.mp3","咱们":"checked-word-54b1-4eec.mp3","哥哥":"checked-word-54e5-54e5.mp3","多大":"checked-word-591a-5927.mp3","姐姐":"checked-word-59d0-59d0.mp3","岁":"checked-word-5c81.mp3","已经":"checked-word-5df2-7ecf.mp3","护士":"checked-word-62a4-58eb.mp3","早上好":"checked-word-65e9-4e0a-597d.mp3","明天见":"checked-word-660e-5929-89c1.mp3","晚上好":"checked-word-665a-4e0a-597d.mp3","晚安":"checked-word-665a-5b89.mp3","爸爸":"checked-word-7238-7238.mp3","老师":"checked-word-8001-5e08.mp3","不小心":"excerpt-word-4e0d-5c0f-5fc3.mp3","外公":"excerpt-word-5916-516c.mp3","姨妈":"yima-mandarin-rising.wav","弄坏":"excerpt-word-5f04-574f.mp3","拿错":"nacuo-clear-v1.mp3","男孩":"nanhai-clear-v1.mp3"};
    const sharedWordClips=window.KP_PRE4_WORD_RECORDINGS||{};
    const terms=[...new Set(lines.flat().filter(w=>glosses.has(w)))];
    const wordAvailable=word=>Object.hasOwn(wordClips,word)||Object.hasOwn(sharedWordClips,word);
    const recordedCount=terms.filter(wordAvailable).length;
    const wordList=terms.map((word,i)=>{
      const [pinyin,meaning]=glosses.get(word);
      const ruby='<ruby lang="zh-CN">'+escape(word)+'<rt>'+escape(pinyin)+'</rt></ruby>';
      return '<div data-word-audio="'+(Object.hasOwn(wordClips,word)?'existing':Object.hasOwn(sharedWordClips,word)?'recording':'none')+'"><dt>'+(wordAvailable(word)?
        '<button type="button" class="pre4-button" aria-label="'+escape(word)+'の発音を聞く" data-station-word="'+i+'">'+ruby+' <span aria-hidden="true">▶</span></button>':ruby)+
        '</dt><dd>'+escape(meaning)+(wordAvailable(word)?'':' <small>（文字のみ）</small>')+'</dd></div>';
    }).join('');
    main.innerHTML=heading(item.title,'レッスン '+number+' ／ '+window.KP_PRE4_STATIONS[unit.unit_id].length+'　·　約5分')+(window.KP_PRE4_STORY?.teaching(unit.unit_id,item.title)||'')+
      '<section class="pre4-card station-card">'+sections.join('')+
      '<div class="station-controls"><button type="button" class="pre4-button pre4-primary" id="stationDialogue">▶ 会話を聞く</button>'+
      '</div>'+
      (terms.length||!practiceReviewFrame?'<div class="pre4-lesson-actions">'+
        (terms.length?'<button type="button" class="pre4-button" id="stationGlossary">ことばの意味</button>':'')+
        (practiceReviewFrame?'':'<a class="pre4-button pre4-lesson-start" href="'+quiz(unit.unit_id,'station',number)+'&amp;autolisten=1&amp;stationReview=1">練習へ</a>')+'</div>':'')+
      (terms.length?'<dialog class="station-word-dialog" aria-labelledby="stationWordTitle"><header><h2 id="stationWordTitle">ことばの意味</h2>'+
      '<form method="dialog"><button class="pre4-button" autofocus>閉じる</button></form></header>'+
      '<div class="pre4-word-scroll" tabindex="0" role="region" aria-label="ことば一覧"><p class="pre4-word-audio-note">発音音声 '+recordedCount+' / '+terms.length+' 語 · ▶ で聞く。音声のないことばは意味・ピンインで確認できます。</p><dl>'+wordList+
      '</dl><p class="pre4-word-audio-note"><a href="./assets/audio/pre4-glossary/checked-credits.html" target="_blank" rel="noopener">既存音声の出典</a> · <a href="./assets/audio/course-lessons/grade4-vocab-recordings-credits.html" target="_blank" rel="noopener">共通録音の出典</a></p><p id="stationWordStatus" role="status" hidden></p></div><audio preload="none" playsinline></audio></dialog>':'')+
      '<label>再生速度 <select id="stationRate"><option value=".88">ふつう</option><option value=".65">ゆっくり</option></select></label>'+
      (item.tip?'<details><summary>ことばのヒント</summary>'+window.KP_PRE4_PINYIN.explanation(item.tip)+'</details>':'')+
      '<p id="stationAudioStatus" role="status" hidden></p></section>'+(!practiceReviewFrame?((window.KP_PRE4_ARCADE_MENU?.theaterEntry(unit.unit_id,number,true)||'')+(window.KP_PRE4_ARCADE_MENU?.entry(unit.unit_id,number,false)||'')):'');
    const narration=window.KP_COURSE_NARRATION;
    const status=main.querySelector('#stationAudioStatus');
    const whole=main.querySelector('#stationDialogue');
    const rate=main.querySelector('#stationRate');
    const setError=el=>{el.hidden=false;el.textContent='音声を再生できませんでした。もう一度お試しください。';};
    if(texts[0])narration.prefetch(texts[0]);
    whole.onclick=()=>{
      status.hidden=true;
      narration.play(texts,{
        rate:Number(rate.value),
        onStart:()=>whole.textContent='↻ 最初から聞く',
        onEnd:()=>whole.textContent='▶ 会話を聞く',
        onError:()=>setError(status)
      });
    };
    main.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.play);
      status.hidden=true;
      const line=b.closest('.station-line');const glyphs=Array.from(line.querySelectorAll('.pre4-ruby'));
      const clear=()=>{line.classList.remove('is-speaking');glyphs.forEach(el=>el.classList.remove('is-reading'));};
      narration.play(texts[i],{
        rate:Number(rate.value),
        onStart:()=>line.classList.add('is-speaking'),
        onBoundary:(event,words)=>{const offset=Array.from(words.slice(0,event.charIndex)).filter(c=>/\p{Script=Han}/u.test(c)).length;glyphs.forEach((el,j)=>el.classList.toggle('is-reading',j===offset));},
        onEnd:clear,
        onError:()=>setError(status)
      });
    });
    const glossary=main.querySelector('.station-word-dialog');
    if(glossary){
      const open=main.querySelector('#stationGlossary');
      const audio=glossary.querySelector('audio');
      const wordStatus=glossary.querySelector('#stationWordStatus');
      let wordAttempt=0;
      const stopWord=()=>{++wordAttempt;audio.onerror=null;audio.pause();narration.stop();};
      open.onclick=()=>{narration.stop();stopWord();wordStatus.hidden=true;glossary.showModal();};
      glossary.onclose=()=>{stopWord();open.focus({preventScroll:true});};
      window.addEventListener('pagehide',stopWord);
      glossary.querySelectorAll('[data-station-word]').forEach(b=>b.onclick=()=>{
        stopWord();
        window.KP_AUDIO_SESSION?.preparePlayback();
        const attempt=wordAttempt;
        wordStatus.hidden=true;
        const word=terms[Number(b.dataset.stationWord)];
        const failed=()=>{if(attempt===wordAttempt&&glossary.open)setError(wordStatus);};
        if(!Object.hasOwn(wordClips,word)){
          if(!Object.hasOwn(sharedWordClips,word)){failed();return;}
          narration.play(word,{recordingOnly:true,recordingRate:rate.value==='.65'?.8:1,
            onStart:()=>{if(attempt===wordAttempt)b.setAttribute('aria-pressed','true');},
            onEnd:()=>b.removeAttribute('aria-pressed'),
            onError:failed});
          return;
        }
        const file='./assets/audio/pre4-glossary/'+wordClips[word];
        if(audio.getAttribute('src')!==file)audio.setAttribute('src',file);
        else if(audio.error)audio.load();
        else audio.currentTime=0;
        audio.playbackRate=rate.value==='.65'?.8:1;
        audio.onerror=failed;
        audio.play().catch(failed);
      });
    }
  }

  async function start() {
    try {
      const unitId = params.get('unit');
      if (unitId === 'past') {
        setBack('./pre4.html','準4級のルートへ戻る');
        window.KP_PRE4_PAST.render(main,heading);
        const selected=params.get('edition');
        const picker=document.getElementById('pre4PastEdition');
        if(Array.from(picker.options).some(option=>option.value===selected)){
          picker.value=selected;
          picker.onchange();
        }
        return;
      }
      if (unitId === 'exam') { showExam(); return; }
      if (unitId === 'practice') { showPractice(); return; }
      if (!unitId) { await showMap(); return; }
      const mappedStage=stages.find(item=>item.units.includes(unitId.slice(5)));
      if(mappedStage && !params.has('station') && !params.has('lesson')) {
        const oldHash=location.hash.slice(1);
        const anchor=/^lesson-\d+$/.test(oldHash)?unitId+'-'+oldHash:unitId;
        location.replace(mapHref(mappedStage,anchor));return;
      }
      const response = await fetch('./data/pre4-content-package-0.1.json');
      if (!response.ok) throw Error('教材が読み込めませんでした。');
      const data = await window.KP_PRE4.extend(await response.json());
      dictionary = lookup.words(data.vocabulary_entries);
      setBack('./pre4.html', '準4級のルートへ戻る');
      const unit = data.units.find(item => item.unit_id === unitId);
      if (!unit) throw Error('単元が見つかりません。');
      const stage=stages.find(item=>item.units.includes(unitId.slice(5)));
      if(stage)setBack(mapHref(stage,unitId),'学習ルートへ戻る');
      const stations=window.KP_PRE4_STATIONS[unitId];
      progress=await window.KP_LESSON_UNLOCK.load('pre4-lessons');
      if(params.has('station')){
        const i=Number(params.get('station'));
        if(!stations[i-1])throw Error('レッスンが見つかりません。');
        if(!progress.unlocked(unitId,i)){location.replace(mapHref(stage,unitId+'-lesson-'+i));return;}
        if(unitId==='pre4-u01' && i===1 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-name-lesson/index.html?v=301.674');return;
        }
        if(unitId==='pre4-u01' && i===2 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-thanks-lesson/index.html?v=301.674');return;
        }
        if(unitId==='pre4-u01' && i===3 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-day-lesson/index.html?v=301.674');return;
        }
        if(unitId==='pre4-u01' && i===4 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-apology-lesson/index.html?v=301.674');return;
        }
        if(unitId==='pre4-u01' && i>=5 && i<=7 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-context/lesson-'+i+'.html?v='+(i===5?301.927:301.674)+'');return;
        }
        if(unitId==='pre4-u02' && i>=1 && i<=6 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-family/lesson-'+i+'.html?v=301.674');return;
        }
        if(unitId==='pre4-u06' && i>=1 && i<=5 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-school/lesson-'+i+'.html?v=301.674');return;
        }
        if(unitId==='pre4-extra-01' && i>=1 && i<=4 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-family-talk/lesson-'+i+'.html?v=301.674');return;
        }
        if(unitId==='pre4-extra-13' && i>=1 && i<=2 && params.get('layout')!=='classic'){
          location.replace('./games/exam-support/pre4-requests/lesson-'+i+'.html?v=301.674');return;
        }
        showStation(unit,i,stations[i-1]);return;
      }
      // Old vocabulary-card URLs now open the corresponding sentence lesson.
      const legacyLesson = Number(params.get('lesson'));
      if (stations[legacyLesson - 1]) {
        location.replace(stationHref(unitId, legacyLesson - 1));
        return;
      }
      location.replace(mapHref(stage,unitId));
    } catch (error) {
      main.innerHTML = '<p class="pr-empty" role="alert"></p><a class="pre4-button" href="./pre4.html">準4級のルートへ戻る</a>';
      main.querySelector('p').textContent = error.message;
    } finally {
      main.removeAttribute('aria-busy');
    }
  }
  start();
})();
