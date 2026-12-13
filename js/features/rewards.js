(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};
  const SERIES_IDS={pinyin:new Set(['a','o','e','n']),hanzi:new Set(['shan','shui','ren','hao'])};
  function seriesItems(catalog,key){const items=Array.isArray(catalog)?catalog:[];if(SERIES_IDS[key])return items.filter(s=>SERIES_IDS[key].has(s.id));if(key==='faces')return items.filter(s=>s.id.startsWith('pose_'));if(key==='hearts')return items.filter(s=>s.id.startsWith('heart_'));if(key==='winter')return items.filter(s=>s.id.startsWith('winter_'));if(key==='zodiac-pinyin')return items.filter(s=>s.id.startsWith('zodiac_')&&s.id.endsWith('_pinyin'));if(key==='zodiac-hanzi')return items.filter(s=>s.id.startsWith('zodiac_')&&s.id.endsWith('_kanji'));return [];}
  const SERIES=[
    ['pinyin','拼音小芽','音と文字のシール','a'],
    ['hanzi','汉字探险','漢字のなかまたち','shan'],
    ['zodiac-pinyin','声調果冻','ピンインで楽しむ十二支','zodiac_rabbit_pinyin'],
    ['zodiac-hanzi','生肖印章','漢字で楽しむ十二支','zodiac_dragon_kanji'],
    ['winter','小音の冬さんぽ','冬のことばと小音','winter_scarf'],
    ['faces','小音の表情','きもちを中国語で','pose_joy'],
    ['hearts','小音のハート','気持ちを贈る','heart_letter']
  ];
  function collection(state,catalog){
    const loaded=Boolean(state.rewardStickerCountLabel)&&state.rewardStickerCountLabel!=='確認中…'&&!state.rewardStickerLoadFailed;
    const ids=Array.isArray(state.rewardStickerKeys)?state.rewardStickerKeys:(state.unlocked||[]);
    const owned=new Set(loaded?ids:[]);
    return {loaded,owned,count:catalog.filter(s=>owned.has(s.id)).length};
  }
  function fridayLabel(now=Date.now()){
    // The award rule runs on the calendar day in Japan, including Friday itself.
    const jst=new Date(now+9*3600000);
    jst.setUTCDate(jst.getUTCDate()+(5-jst.getUTCDay()+7)%7);
    return (jst.getUTCMonth()+1)+'/'+jst.getUTCDate()+'（金）';
  }
  function releaseLabel(date){
    const jst=new Date(Date.parse(date)+9*3600000);
    return (jst.getUTCMonth()+1)+'/'+jst.getUTCDate()+'（'+'日月火水木金土'[jst.getUTCDay()]+'）';
  }
  function dropPreview(catalog,img,safe){
    const upcoming=catalog.filter(s=>s.releaseAt&&Date.parse(s.releaseAt)>Date.now());
    const next=upcoming.reduce((value,s)=>!value||Date.parse(s.releaseAt)<Date.parse(value)?s.releaseAt:value,'');
    if(!next)return '';
    const batch=upcoming.filter(s=>s.releaseAt===next);
    const title=batch[0].dropTitle||batch[0].series;
    return `<section class="kp-zukan-drop">
      <div class="kp-section-title"><h2>新作シールの予告</h2><span>${releaseLabel(next)} から</span></div>
      <p>「${safe(title)}」がごほうびに仲間入り。どれが出るかはお楽しみ。</p>
      <div class="kp-zukan-drop-grid">${batch.map(s=>`<figure><img src="${img(s.id)}" alt=""><figcaption>${safe(s.name)}</figcaption></figure>`).join('')}</div>
    </section>`;
  }
  function progress(count,total){
    return `<div class="kp-zukan-progress" aria-label="全${total}種類中${count}種類を獲得"><span style="width:${total?Math.round(100*count/total):0}%"></span></div>`;
  }
  window.KoepandaFeatures.rewards = function({head,state,safe,img,STICKERS}){
    const {loaded,owned,count}=collection(state,STICKERS);
    const seriesCard=([key,title,caption,cover])=>{
      const items=seriesItems(STICKERS,key),earned=items.filter(s=>owned.has(s.id)).length;
      return `<button type="button" class="kp-zukan-series" data-action="show-series" data-series="${key}" data-tone="${key}">
        <span class="kp-zukan-cover"><img src="${img(cover)}" alt="" decoding="async"></span>
        <span class="kp-zukan-series-text"><b>${safe(title)}</b><small>${safe(caption)}</small><span>${loaded?earned:'—'} / ${items.length}種類　›</span></span>
      </button>`;
    };
    const favorites=STICKERS.filter(s=>owned.has(s.id)).map(s=>{
      const marked=state.favorites.includes(s.id);
      return `<button type="button" data-action="favorite" data-id="${safe(s.id)}" class="${marked?'is-favorite':''}" aria-pressed="${marked}" aria-label="${safe(s.name)}のお気に入り"><img src="${img(s.id)}" alt="" loading="lazy"><span>${marked?'★':'☆'} ${safe(s.glyph)}</span></button>`;
    }).join('');
    return `<div class="kp-zukan">
      ${head('MY STICKER COLLECTION','シール図鑑','集めたシールも、まだ出会っていないシールも。')}
      <section class="kp-zukan-overview" aria-label="コレクションの進み具合">
        <div><small>集めたシール</small><p><b>${loaded?count:'—'}</b><span> / ${STICKERS.length}種類</span></p>
        ${loaded?progress(count,STICKERS.length):`<small role="status">${state.rewardStickerLoadFailed?'シールの記録を読み込めませんでした。':'シールの記録を確認中…'}</small>`}</div>
        <button type="button" data-go="book" class="kp-primary">シール帳を開く</button>
      </section>
      <section class="kp-zukan-next" aria-labelledby="kpZukanNext">
        <div class="kp-zukan-date">${fridayLabel()}</div>
        <div><h2 id="kpZukanNext">次のごほうび</h2><p><b>金曜はシール2枚</b><br>対象の練習やクイズをクリアしよう。シールの種類はお楽しみ。</p></div>
      </section>
      ${dropPreview(STICKERS,img,safe)}
      <section class="kp-section"><div class="kp-section-title"><h2>シリーズから探す</h2></div><div class="kp-zukan-series-grid">${SERIES.map(seriesCard).join('')}</div></section>
      <details class="kp-zukan-favorites"><summary>お気に入り</summary><div class="kp-favorite-grid">${favorites||`<p class="kp-zukan-empty">${loaded?'シールを集めると、ここからお気に入りを選べます。':'シールの記録を確認できると表示されます。'}</p>`}</div></details>
      <div class="kp-soft-note">ごほうびシールは、ログイン中のアカウントに保存されます。貼って飾るときは「シール帳」へ。<br><a href="./assets/audio/completion/credits.html" target="_blank" rel="noopener">音楽クレジット</a></div>
    </div>`;
  };
  window.KoepandaFeatures.rewards.mount=async ctx=>{
    try{
      const api=window.KP_ACCOUNT_API,client=api&&await api.getClient();
      const session=client&&await client.auth.getSession(),user=session?.data?.session?.user;
      if(!user){const ids=[...new Set(ctx.state.unlocked)];ctx.state.rewardStickerKeys=ids;const label=`${ids.length} 種類`;if(ctx.state.rewardStickerCountLabel!==label){ctx.state.rewardStickerCountLabel=label;ctx.render();}return;}
      if(ctx.state.rewardStickerUserId===user.id||ctx.state.rewardStickerLoadFailed)return;
      ctx.state.rewardStickerUserId=user.id;
      ctx.state.rewardStickerCountLabel='確認中…';
      ctx.render();
      const {data,error}=await client.from('kp_user_stickers').select('sticker_key').eq('user_id',user.id);
      if(error)throw error;
      const ids=[...new Set((data||[]).map(row=>row.sticker_key).filter(Boolean))];
      ctx.state.rewardStickerKeys=ids;
      ctx.state.rewardStickerCountLabel=`${ids.length} 種類`;
      ctx.render();
    }catch(_){
      ctx.state.rewardStickerCountLabel='— 種類';
      ctx.state.rewardStickerLoadFailed=true;
      ctx.render();
    }
  };
  window.KoepandaFeatures.rewards.actions={
    favorite:(ctx,b)=>{const id=b.dataset.id;ctx.state.favorites=ctx.state.favorites.includes(id)?ctx.state.favorites.filter(x=>x!==id):ctx.state.favorites.concat(id);ctx.save();ctx.render();const list=ctx.root?.querySelector('.kp-zukan-favorites');if(list){list.open=true;[...list.querySelectorAll('[data-action=favorite]')].find(el=>el.dataset.id===id)?.focus({preventScroll:true});}},
    'show-series':(ctx,b)=>{
      const group=SERIES.find(x=>x[0]===b.dataset.series);
      if(!group)return;
      const catalog=Array.isArray(window.KoepandaCatalog?.STICKERS)?window.KoepandaCatalog.STICKERS:ctx.STICKERS;
      const items=seriesItems(catalog,group[0]),{loaded,owned}=collection(ctx.state,catalog);
      const count=items.filter(s=>owned.has(s.id)).length;
      const cards=items.map(s=>{
        const got=loaded&&owned.has(s.id),soon=s.releaseAt&&Date.parse(s.releaseAt)>Date.now()&&!got;
        return `<figure class="kp-zukan-entry ${got?'is-owned':soon?'is-upcoming':loaded?'is-missing':'is-unknown'}">
          <img src="${ctx.img(s.id)}" alt="" decoding="async">
          <figcaption><b>${ctx.safe(s.name)}</b><small>${got?'✓ 獲得済み':soon?releaseLabel(s.releaseAt)+'から':!loaded?'記録未確認':'未獲得'}</small></figcaption></figure>`;
      }).join('');
      ctx.modal(group[1],`<p class="kp-zukan-modal-count">${loaded?count:'—'} / ${items.length}種類</p><div class="kp-zukan-gallery">${cards}</div>`);
    }
  };
})();
