(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};
  const SERIES_IDS={pinyin:new Set(['a','o','e','n']),hanzi:new Set(['shan','shui','ren','hao'])};
  function seriesItems(catalog,key){const items=Array.isArray(catalog)?catalog:[];if(SERIES_IDS[key])return items.filter(s=>SERIES_IDS[key].has(s.id));if(key==='zodiac-pinyin')return items.filter(s=>s.id.startsWith('zodiac_')&&s.id.endsWith('_pinyin'));if(key==='zodiac-hanzi')return items.filter(s=>s.id.startsWith('zodiac_')&&s.id.endsWith('_kanji'));return [];}
  const SERIES=[
    ['pinyin','拼音小芽','音と文字のシール','a'],
    ['hanzi','汉字探险','漢字のなかまたち','shan'],
    ['zodiac-pinyin','声調果冻','ピンインで楽しむ十二支','zodiac_rabbit_pinyin'],
    ['zodiac-hanzi','生肖印章','漢字で楽しむ十二支','zodiac_dragon_kanji']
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
      <section class="kp-section"><div class="kp-section-title"><h2>シリーズから探す</h2></div><div class="kp-zukan-series-grid">${SERIES.map(seriesCard).join('')}</div></section>
      <details class="kp-zukan-favorites"><summary>お気に入り</summary><div class="kp-favorite-grid">${favorites||`<p class="kp-zukan-empty">${loaded?'シールを集めると、ここからお気に入りを選べます。':'シールの記録を確認できると表示されます。'}</p>`}</div></details>
      <div class="kp-soft-note">ごほうびシールは、ログイン中のアカウントに保存されます。貼って飾るときは「シール帳」へ。</div>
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
        const got=loaded&&owned.has(s.id);
        return `<figure class="kp-zukan-entry ${got?'is-owned':loaded?'is-missing':'is-unknown'}">
          <img src="${ctx.img(s.id)}" alt="" decoding="async">
          <figcaption><b>${ctx.safe(s.name)}</b><small>${!loaded?'記録未確認':got?'✓ 獲得済み':'未獲得'}</small></figcaption></figure>`;
      }).join('');
      ctx.modal(group[1],`<p class="kp-zukan-modal-count">${loaded?count:'—'} / ${items.length}種類</p><div class="kp-zukan-gallery">${cards}</div>`);
    }
  };
})();
