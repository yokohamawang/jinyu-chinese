(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};
  function syncAccountBox(box,user){if(!box)return;const status=box.querySelector('[data-self-status]'),hint=box.querySelector('[data-self-hint]'),button=box.querySelector('.kp-account-login');if(user){status.textContent='ログイン中';hint.textContent='シール帳の表紙・ページ・貼った位置と、友だち情報はアカウントに保存されます。';button.hidden=true;}else{status.textContent='ゲストとして学習中';hint.textContent='学習記録・シール帳・友だち機能はログイン後に使えます。本名や住所などの登録は不要です。';button.hidden=false;}}
  let trafficGeneration=0;
  async function mountTraffic(box,client,user){
    const panel=box.parentElement.querySelector('[data-traffic-admin]');
    if(!panel)return;
    const generation=++trafficGeneration;
    panel.hidden=true;panel.replaceChildren();
    if(!client||!user)return;
    const valid=()=>generation===trafficGeneration&&panel.isConnected;
    try{
      const membership=await client.from('kp_traffic_admins').select('user_id').eq('user_id',user.id).maybeSingle();
      if(!valid()||membership.error||!membership.data)return;
      const title=document.createElement('h2');title.textContent='管理者メニュー・アクセス統計';
      const note=document.createElement('p');note.textContent='日本時間・管理者のログイン中のアクセスを除外。UVはブラウザ単位の推計です。';
      const period=document.createElement('select');period.setAttribute('aria-label','集計期間');period.className='kp-analytics-period';
      for(const [value,label] of [['today','今日'],['yesterday','昨日'],['week','直近7日間'],['month','直近30日間'],['total','累計']]){const option=document.createElement('option');option.value=value;option.textContent=label;period.append(option);}
      const stats=document.createElement('div');stats.className='kp-account-stats';stats.setAttribute('aria-live','polite');
      const breakdown=document.createElement('div');breakdown.className='kp-analytics-breakdown';
      const legacy=document.createElement('p');legacy.className='kp-analytics-legacy';
      const refresh=document.createElement('button');refresh.type='button';refresh.className='kp-secondary';refresh.textContent='更新';
      const fmt=n=>Number(n||0).toLocaleString('ja-JP');let request=0;
      async function load(){
        const seq=++request;const current=()=>valid()&&seq===request;
        refresh.disabled=true;stats.textContent='集計中…';breakdown.replaceChildren();legacy.textContent='';
        try{
          const {data,error}=await client.rpc('kp_analytics_summary',{p_period:period.value});
          if(!current())return;if(error||!data)throw error||Error('missing summary');
          stats.replaceChildren();
          for(const [key,label] of [['pv','アクセス数（PV）'],['uv','訪問者数（UV・推計）'],['active','アクティブユーザー数'],['registered','登録ユーザー数（累計）'],['new_users','新規登録者数']]){
            const card=document.createElement('div');card.className='kp-account-stat';
            const name=document.createElement('span');name.textContent=label;
            const count=document.createElement('strong');count.textContent=fmt(data[key]);card.append(name,count);stats.append(card);
          }
          const heading=document.createElement('h3');heading.textContent='コンテンツ別アクセス';breakdown.append(heading);
          for(const [key,label] of [['home','ホーム'],['pinyin','ピンイン'],['hanzi','漢字'],['pre4','準4級'],['grade4','4級'],['china','中国探索'],['practice','練習ひろば'],['help','ヘルプ'],['about','Koepandaについて']]){
            const line=document.createElement('div');line.className='kp-analytics-row';const name=document.createElement('span');name.textContent=label;const count=document.createElement('b');count.textContent=fmt(data.sections?.[key])+' PV';line.append(name,count);breakdown.append(line);
          }
          legacy.textContent='旧方式のPV（参考・管理者を含む）：'+fmt(data.legacy_pv)+'。新方式のPV・UVには加算しません。';
        }catch(_){if(current())stats.textContent='アクセス統計を取得できませんでした。';}
        finally{if(current())refresh.disabled=false;}
      }
      period.addEventListener('change',load);refresh.addEventListener('click',load);panel.append(title,note,period,stats,breakdown,legacy,refresh);panel.hidden=false;await load();
    }catch(_){} // A traffic service outage must never interrupt learning.
  }
  window.addEventListener('kp-auth-state-changed',event=>{
    const authGeneration=++trafficGeneration;const box=document.querySelector('.kp-self-account');
    if(!box)return;syncAccountBox(box,event.detail?.user||null);
    const panel=box.parentElement.querySelector('[data-traffic-admin]');if(panel){panel.hidden=true;panel.replaceChildren();}
    if(event.detail?.user)window.KP_ACCOUNT_API?.getClient().then(client=>{if(box.isConnected&&authGeneration===trafficGeneration)mountTraffic(box,client,event.detail.user);}).catch(()=>{});
  });
  const feature=window.KoepandaFeatures.self=function({head,state}){
    return `${head('記録とコレクション','自分のページ','学習記録を保存して、集めたシールを楽しもう。')}<section class="kp-self-account"><img src="./assets/brand/xiaoyin-mascot.png" alt="小音"><div><b data-self-status>アカウントを確認中…</b><small data-self-hint>シール帳の表紙や貼った位置はアカウントに保存されます。学習記録・シール帳・友だち機能はログインして利用できます。</small></div><button class="kp-account-login" data-action="account"><span class="kp-account-login-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="7.5" r="3.1"></circle><path d="M3.4 19c.5-3.2 2.3-4.8 5.6-4.8s5.1 1.6 5.6 4.8M19 14.4v5.2m-2.6-2.6h5.2"></path></svg></span><span class="kp-account-login-copy"><b>新規登録・ログイン</b><small>学習記録を引き継ぐ</small></span><span class="kp-account-login-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13m-5-5 5 5-5 5"></path></svg></span></button></section><section class="kp-section"><div class="kp-section-title"><h2>コレクション</h2><span>${state.selfStickerCountLabel||'確認中…'}</span></div><div class="kp-self-collection"><button data-go="book"><span>📒</span><b>シール帳</b><small>シールを自由に貼って飾ろう</small><strong>開く ›</strong></button><button data-go="rewards"><span>🎁</span><b>ごほうびボックス</b><small>シリーズとお気に入りを管理</small><strong>開く ›</strong></button></div></section><section class="kp-section"><div class="kp-section-title"><h2>学習の記録</h2></div><div class="kp-self-record"><span>🌱</span><p>続けた分だけ、学習ロードとシールが育っていくよ。</p></div><button type="button" class="kp-primary" data-go="records">学習の記録を見る</button></section><section class="kp-section" data-traffic-admin hidden></section>`;
  };
  feature.mount=async ctx=>{
    const box=ctx.root.querySelector('.kp-self-account');if(!box)return;
    const status=box.querySelector('[data-self-status]'),hint=box.querySelector('[data-self-hint]'),button=box.querySelector('.kp-account-login');
    try{
      const api=window.KP_ACCOUNT_API,client=api&&await api.getClient();
      const result=client&&await client.auth.getSession(),user=result?.data?.session?.user;
      if(!box.isConnected)return;syncAccountBox(box,user);
      void mountTraffic(box,client,user);
      if(!user){const guestCount=`${ctx.state.unlocked.length}枚`;ctx.state.selfStickerCountUserId=null;ctx.state.selfStickerCountLoadFailed=false;if(ctx.state.selfStickerCountLabel!==guestCount){ctx.state.selfStickerCountLabel=guestCount;ctx.render();}return;}
      if(ctx.state.selfStickerCountUserId===user.id||ctx.state.selfStickerCountLoadFailed)return;
      ctx.state.selfStickerCountUserId=user.id;
      ctx.state.selfStickerCountLabel='確認中…';
      ctx.render();
      const {data,error}=await client.from('kp_user_stickers').select('id').eq('user_id',user.id);
      if(error)throw error;
      ctx.state.selfStickerCountLabel=`${(data||[]).length}枚`;
      ctx.render();
    }catch(_){
      ctx.state.selfStickerCountLabel='—枚';
      ctx.state.selfStickerCountLoadFailed=true;
      status.textContent='アカウントを確認できません';hint.textContent='通信状態を確認してください。シール帳と友だち機能はログインが必要です。';button.hidden=false;
      ctx.render();
    }
  };
})();
