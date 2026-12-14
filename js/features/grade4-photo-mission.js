(() => {
  'use strict';
  const photo = './games/exam-support/grade4-first/photo-student-301.764.webp';
  const photoAudio = ['你姐姐在哪儿？', '老师旁边那个戴眼镜的人就是她。'];
  const mapAudio = ['学校左边是医院，右边是图书馆。','书店在超市前面，饭馆在超市后面。'];
  const memo = '这是我们班的照片。王老师在中间。王老师左边那个穿红衣服的人是我姐姐。姐姐旁边那个戴眼镜的人是她同学。';
  const tasks = [
    {tag:'聞き取り · 応答', title:'郵便局までの道を案内する', prompt:'聞こえた質問に自然に答えよう。', audio:['不好意思，请问邮局在哪儿？'], options:['在银行旁边。','我买了两张票。','现在九点。','我姓王。'], correct:0, tip:'「邮局在哪儿？」は郵便局の場所を尋ねています。'},
    {tag:'聞き取り · 人物の見分け', title:'別の写真の人物を見分ける', prompt:'今度はお姉さんの目印が違います。何を手がかりにする？', audio:['穿蓝衣服的人是我姐姐。'], options:['赤い帽子','青い服','白い靴','黒いかばん'], correct:1, tip:'「穿蓝衣服」は青い服を着ていること。前の写真とは別の目印です。'},
    {tag:'聞き取り · 二つの案内', title:'地図に二つの目印をつける', prompt:'学校から見た図書館と、スーパーから見た食堂の位置を聞き取ろう。', audio:mapAudio, options:['図書館：左 ／ 食堂：前','図書館：右 ／ 食堂：前','図書館：右 ／ 食堂：後ろ','図書館：左 ／ 食堂：後ろ'], correct:2, tip:'「右边是图书馆」と「饭馆在超市后面」。どこを基準にした位置かにも注目します。'},
    {tag:'声調', title:'音の手がかりを見つける', prompt:'耳で聞いて、声調の組み合わせを選ぼう。', audio:['旁边'], options:['第1声 → 第2声','第2声 → 第4声','第3声 → 第1声','第2声 → 第1声'], correct:3, tip:'旁（páng）は上がる第2声。边（biān）は高く平らな第1声。'},
    {tag:'ピンイン', title:'写真のメモに読み方をつける', text:'旁边', prompt:'正しいピンインは？', options:['pángbiān','pǎngbiān','pángbiàn','pāngbiǎn'], correct:0, tip:'日本語の「そば・隣」に当たる旁边は pángbiān。'},
    {tag:'文法 · 空欄', title:'写真の説明を直す', text:'门口那个穿红衣服＿＿人是我哥哥。', prompt:'抜けた一字は？', options:['地','的','得','了'], correct:1, tip:'「赤い服を着ている」が「人」を修飾します。「説明＋的＋人」の順。'},
    {tag:'語順 · 文を選ぶ', title:'正しいキャプションを選ぶ', prompt:'「姉は先生の隣にいます。」に合う文は？', options:['我姐姐旁边在老师。','老师在我姐姐旁边。','我姐姐在老师旁边。','我姐姐在旁边老师。'], correct:2, tip:'AはBの隣にいる → A在B旁边。「老师」を主語にすると、説明の視点が変わります。'},
    {tag:'語順 · 指定位置', title:'キャプションを組み立てる', prompt:'「あの眼鏡をかけている人は私の姉です。」に並べよう。3番目に来ることばにも注目。', tiles:true, order:[0,1,2,3], display:['那个','戴眼镜','的人','是我姐姐'], tip:'3番目は「的人」。「戴眼镜的」が人を説明します。'},
    {tag:'読解 · 文脈で穴埋め', title:'別のクラスの写真を読む', text:'王老师在中间。照片左边只有一位同学，她穿红衣服。她站在王老师的＿＿。她就是我姐姐。', prompt:'写真のメモを読んで、空欄に合うことばを選ぼう。', options:['后边','右边','中间','左边'], correct:3, tip:'左側は左边。中间は真ん中。'},
    {tag:'読解 · 内容を確認', title:'眼鏡の人は誰？', text:memo, prompt:'メモと一致するのは？', options:['眼鏡の人は姉のクラスメート','眼鏡の人は姉','赤い服の人は王先生','姉は先生の右側にいる'], correct:0, tip:'最後の文の她は姐姐を指します。赤い服の人が姉、眼鏡の人は姉の同級生です。'},
    {tag:'日文中訳 · 記述', title:'自分のことばで写真を説明する', prompt:'「私の姉は先生の隣にいます。」を、ヒントなしで中国語にしよう。簡体字・繁体字どちらでも書けます。', model:['我姐姐在老师旁边。','我的姐姐在老师旁边。','我姊姊在老師旁邊。'], tip:'「誰が → 在 → 誰の隣」の順。答えは自動採点されません。語順と意味を見比べましょう。'}
  ];
  const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const btn = (label, action, value='', extra='') => '<button type="button" data-mission="'+action+'" data-value="'+value+'" '+extra+'>'+escape(label)+'</button>';
  const portrait = view => '<svg class="gm-portrait" viewBox="'+view+'" aria-hidden="true" focusable="false"><image href="'+photo+'" width="830" height="464"/></svg>';
  const markup = '<section class="g4-card g4-mission" aria-label="写真探偵の取材ノート"></section>';
  function mount(root, speak, stop) {
    let step=-1, picked=[], retry=new Set(), watchRun=0;
    const narrate=(lines,callbacks)=>window.KP_COURSE_NARRATION.play(lines,{rate:.9,...callbacks});
    const move=(n)=>{watchRun++;stop();step=n;picked=[];render(true);};
    const render=(focus=false)=>{
      const q=tasks[step];
      if(step===-1)root.innerHTML='<div class="g4-mission-body"><h3 tabindex="-1">写真探偵の取材ノート</h3><p>アニメを見るか、問題から始めるか選べます。</p>'+btn('ミニシーンを見る','watch','','class="gm-primary"')+' '+btn('取材を始める（11問）','begin')+'<p class="gm-sub">既存の練習結果・解放条件には影響しません。</p></div>';
      else if(step===-2)root.innerHTML='<div class="g4-mission-body"><p class="gm-badge">ミニシーン ・ 約5秒</p><h3 tabindex="-1">先生のとなりに誰がいる？</h3><figure class="gm-scene gm-dialogue-stage" data-scene="still" aria-label="小音と友だちの会話と集合写真"><img class="gm-stage-photo" src="'+photo+'" alt="" width="830" height="464"><span class="gm-stage-idle" aria-hidden="true">写真ミッション</span><span class="gm-cast gm-cast-ask" aria-hidden="true">'+portrait('124 214 182 182')+'<b>小音</b></span><span class="gm-cast gm-cast-answer" aria-hidden="true">'+portrait('545 214 182 182')+'<b>友だち</b></span></figure><p class="gm-caption" aria-live="polite">写真を見ながら会話を聞こう。</p><div class="gm-controls">'+btn('▶ シーンを再生','animate','','class="gm-primary"')+btn('▶ まねして言う','echo','','hidden')+'</div><p class="gm-sub" data-echo-note hidden>小音の会話を聞いたあと、同じリズムで言ってみよう。録音はしません。</p><div class="gm-controls">'+btn('取材ノートへ戻る','intro')+btn('問題に進む','begin')+'</div></div>';
      else if(!q)root.innerHTML='<div class="g4-mission-body"><p class="gm-badge">11 / 11 ・ 取材完了</p><h3 tabindex="-1">写真の説明ができました！</h3><p>聞き取り・声調・ピンイン・文法と語順・読解・日文中訳を練習しました。</p><p>'+ (retry.size?'もう一度確認したい問題：'+[...retry].map(i=>String(i+1)).join('、'):'気になる問題は、もう一度やり直せます。')+'</p>'+btn('最初からやり直す','begin')+' '+btn('教習へ戻る','home','','class="gm-primary"')+'</div>';
      else root.innerHTML='<div class="g4-mission-body"><p class="gm-badge">'+(step+1)+' / '+tasks.length+'　・　'+escape(q.tag)+'</p><progress aria-label="練習の進み具合" value="'+(step+1)+'" max="'+tasks.length+'"></progress><h3 tabindex="-1">'+escape(q.title)+'</h3><p>'+escape(q.prompt)+'</p>'+
        (q.text?'<p class="gm-note" lang="zh-Hans">'+escape(q.text)+'</p>':'')+
        (q.audio?btn('▶ 聞く','audio','','class="gm-primary"')+'<p class="gm-audio" role="status"></p>':'')+
        (q.options?'<div class="gm-options">'+q.options.map((a,i)=>btn(a,'choose',i)).join('')+'</div>':
           q.tiles?'<p class="gm-note" data-slot lang="zh-Hans" aria-live="polite">＿＿　＿＿　＿＿　＿＿</p><div class="gm-options gm-tiles">'+[2,0,3,1].map(i=>btn(q.display[i],'tile',i,'lang="zh-Hans"')).join('')+'</div><div class="gm-controls">'+btn('一つ戻す','undo','','disabled')+btn('答え合わせ','check','','disabled class="gm-primary"')+'</div>':
           '<label for="g4-mission-write">中国語で入力</label><textarea id="g4-mission-write" lang="zh" rows="2" autocomplete="off"></textarea>'+btn('解答例と見比べる','reveal','','class="gm-primary"'))+
        '<div class="gm-feedback" aria-live="polite" role="status"></div><div class="gm-controls">'+btn('教習へ戻る','home')+btn(step+1===tasks.length?'取材完了':'次の問題へ','next','','hidden class="gm-primary"')+'</div></div>';
      if(focus){
        const heading=root.querySelector('h3,h2');
        heading.focus({preventScroll:true});
        root.scrollIntoView({block:'start',behavior:'instant'});
      }
    };
    const find=action=>root.querySelector('[data-mission="'+action+'"]');
    const setTiles=()=>{
      const q=tasks[step];
      root.querySelector('[data-slot]').textContent=picked.map(i=>q.display[i]).concat(Array(q.display.length-picked.length).fill('＿＿')).join('　');
      root.querySelectorAll('[data-mission="tile"]').forEach(b=>b.disabled=picked.includes(Number(b.dataset.value)));
      find('undo').disabled=!picked.length;
      find('check').disabled=picked.length!==q.display.length;
    };
    const settle=(ok, explanation, q)=>{
      const status=root.querySelector('.gm-feedback');
      status.className='gm-feedback '+(ok?'gm-good':'gm-retry');
      status.textContent=(ok?'○ 正解！ ':'')+explanation;
      if(!ok){retry.add(step);return;}
      root.querySelectorAll('[data-mission="choose"],[data-mission="tile"],[data-mission="undo"],[data-mission="check"]').forEach(b=>b.disabled=true);
      if(q.audio){
        const transcript=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');
        summary.textContent='聞いた会話を見る';p.lang='zh-Hans';p.textContent=q.audio.join(' ');
        transcript.append(summary,p);status.append(transcript);
      }
      find('next').hidden=false;
    };
    root.addEventListener('click',e=>{
      const b=e.target.closest('[data-mission]');if(!b||b.disabled)return;
      const q=tasks[step], value=Number(b.dataset.value);
      switch(b.dataset.mission){
        case 'watch':move(-2);break;
        case 'intro':move(-1);break;
        case 'animate':{
          const run=++watchRun, scene=root.querySelector('.gm-scene'), caption=root.querySelector('.gm-caption');
          let timer, showedClue=false;
          const current=()=>watchRun===run&&scene.isConnected;
          scene.dataset.scene='still';caption.textContent='音声を準備しています…';find('echo').hidden=true;
          root.querySelector('[data-echo-note]').hidden=true;
          narrate(photoAudio,{
            onStart:()=>{if(!current())return;scene.dataset.scene='ask';caption.textContent='小音：「你姐姐在哪儿？」';
              // The first fixed clip is 1.70s, followed by the narrator’s inter-clip pause.
              timer=setTimeout(()=>{if(current()){
                scene.dataset.scene='answer';caption.textContent='友だち：「老师旁边那个戴眼镜的人就是她。」';showedClue=true;
              }},1800);
            },
            onEnd:()=>{clearTimeout(timer);if(current()&&showedClue){
              find('echo').hidden=false;root.querySelector('[data-echo-note]').hidden=false;
            }},
            onError:()=>{if(current()){caption.textContent='音声を再生できませんでした。もう一度お試しください。';scene.dataset.scene='still';}}
          });break;
        }
        case 'echo':{const caption=root.querySelector('.gm-caption');narrate(photoAudio[1],{onError:()=>{if(caption.isConnected)caption.textContent='音声を再生できませんでした。もう一度お試しください。';}});break;}
        case 'begin':retry=new Set();move(0);break;
        case 'home':stop();step=-1;render();{const lesson=document.getElementById('g4-photo-learn-title')?.closest('section');const button=lesson?.querySelector('[data-act="audio"]');button?.focus({preventScroll:true});lesson?.scrollIntoView({block:'center',behavior:'instant'});}break;
        case 'next':move(step+1);break;
        case 'audio':{
          const status=root.querySelector('.gm-audio');status.textContent='';
          speak(q.audio,()=>{if(status.isConnected)status.textContent='音声を再生できませんでした。もう一度お試しください。';});break;
        }
        case 'choose':{
          const ok=value===q.correct;b.dataset.result=ok?'right':'wrong';b.disabled=true;
          settle(ok,ok?q.tip:'もう一つの手がかりも確認しましょう。',q);break;
        }
        case 'tile':picked.push(value);setTiles();break;
        case 'undo':picked.pop();setTiles();break;
        case 'check':{
          const ok=picked.length===q.order.length&&q.order.every((n,i)=>picked[i]===n);
          settle(ok,ok?q.tip:'文はまず「那个」から始まります。',q);
          if(!ok){picked=[];setTiles();}break;
        }
        case 'reveal':{
          const input=root.querySelector('textarea');
          if(!input.value.trim()){root.querySelector('.gm-feedback').textContent='まず自分の答えを書いてみよう。';input.focus();break;}
          input.readOnly=true;b.disabled=true;
          root.querySelector('.gm-feedback').innerHTML='<strong>解答例</strong><ul lang="zh">'+q.model.map(m=>'<li>'+escape(m)+'</li>').join('')+'</ul><p>'+escape(q.tip)+'</p>';
          find('next').hidden=false;break;
        }
      }
    });
    const fold=root.closest('details');
    fold?.addEventListener('toggle',()=>{if(!fold.open){watchRun++;stop();}});
    render();
  }
  window.KP_GRADE4_PHOTO_MISSION = Object.freeze({markup,mount});
})();