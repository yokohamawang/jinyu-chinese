(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};
  const KEY='koepanda.learning-records.v1',GOAL_KEY='koepanda.learning-goal-target.v1';
  window.addEventListener('kp-goal-sync-changed',()=>{if(ctxRef)ctxRef.render()});
  const DAY=['日','月','火','水','木','金','土'];
  let cursor=new Date(),days=null,loading=false,loadState='idle',ctxRef=null,loadId=0;
  const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  function localDays(){try{const r=window.readDailyGoal?.();return Array.isArray(r?.days)?r.days:[]}catch(_){return[]}}
  function settings(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return{}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}}
  function streakOf(list){const set=new Set(list),d=new Date();if(!set.has(dateKey(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(dateKey(d))&&n<366){n++;d.setDate(d.getDate()-1)}return n}
  function weekMarkup(set){const now=new Date(),monday=new Date(now);monday.setDate(now.getDate()-((now.getDay()+6)%7));return Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);const done=set.has(dateKey(d));return `<div class="kp-record-weekday${done?' is-done':''}${dateKey(d)===dateKey(now)?' is-today':''}"><small>${DAY[d.getDay()]}</small><b>${done?'✓':d.getDate()}</b></div>`}).join('')}
  function dateRange(cfg){if(!cfg.planStart||!cfg.planEnd)return[];const start=new Date(cfg.planStart+'T12:00:00'),end=new Date(cfg.planEnd+'T12:00:00');if(Number.isNaN(+start)||Number.isNaN(+end)||start>end)return[];const out=[];for(const d=new Date(start);d<=end;d.setDate(d.getDate()+1))out.push(dateKey(d));return out}
  function monthMarkup(set,cfg,required){const first=new Date(cursor.getFullYear(),cursor.getMonth(),1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));const planned=new Set(dateRange(cfg)),today=dateKey(new Date());return Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const key=dateKey(d),inMonth=d.getMonth()===cursor.getMonth(),isPlanned=planned.has(key),atStart=key===cfg.planStart,atEnd=key===cfg.planEnd,prior=new Date(d);prior.setDate(prior.getDate()-1);const next=new Date(d);next.setDate(next.getDate()+1);const canAdd=!planned.size||key===dateKey(prior)||key===dateKey(next);const hasRoom=planned.size<required;const enabled=key>=today;return `<button type="button" class="kp-record-date${inMonth?'':' is-outside'}${set.has(key)?' is-done':''}${isPlanned?' is-planned':''}${atStart?' is-plan-start':''}${atEnd?' is-plan-end':''}${key===today?' is-today':''}" data-action="record-plan-date" data-date="${key}" aria-pressed="${isPlanned}" aria-label="${key}${set.has(key)?' 学習済み':''}${isPlanned?' 目標日':''}" ${enabled?'':'disabled'}>${d.getDate()}</button>`}).join('')}
  function render({head,recordsOrigin='self'}){
    if(loadState==='guest')return `${head('自分の記録','学習記録','ログインすると学習記録を保存・確認できます。')}<section class="kp-section"><p>ゲストでは学習記録をご利用いただけません。</p><button type="button" class="kp-primary" data-action="account">新規登録・ログイン</button></section><button type="button" class="kp-record-back" data-go="${recordsOrigin}">戻る</button>`;
    const local=localDays(),all=days===null?local:days,set=new Set(all),total=set.size,streak=window.KP_GOAL.model(all).streak,cfg=settings(),options=window.KP_GOAL.model(all).options;
    const model=window.KP_GOAL.model(all),goal=model.g.target||0,required=0,planned=dateRange(cfg);const celebration='';
    const weekCount=all.filter(x=>{const d=new Date(x+'T12:00:00'),n=new Date();const monday=new Date(n);monday.setDate(n.getDate()-((n.getDay()+6)%7));monday.setHours(0,0,0,0);const next=new Date(monday);next.setDate(next.getDate()+7);return d>=monday&&d<next}).length;
    const summary=loadState==='error'?`<p role="status">学習記録を取得できませんでした。<button type="button" data-action="record-retry">再読み込み</button></p>`:loadState!=='ready'?'<p role="status">学習記録を読み込んでいます…</p>':`<div class="kp-record-summary"><div><small>累計学習</small><strong>${total}日</strong></div><div><small>現在の連続学習</small><strong>${streak}日</strong></div></div>`;
    if(loadState!=='ready')return `${head('自分の記録','学習記録','学習した日をカレンダーで振り返れます。')}${summary}<button type="button" class="kp-record-back" data-go="${recordsOrigin}">戻る</button>`;
    const backLabel=recordsOrigin==='self'?'自分のページへ戻る':'学習ページへ戻る';
    return `${head('自分の記録','学習記録','学習した日をカレンダーで振り返れます。')}${summary}
      <section class="kp-record-week"><div class="kp-record-section-head"><h2>今週の学習</h2><span>${weekCount} / 7 日</span></div><div class="kp-record-week-grid">${weekMarkup(set)}</div></section>
      <section class="kp-record-month"><div class="kp-record-section-head"><h2>${cursor.getFullYear()}年 ${cursor.getMonth()+1}月</h2><div><button type="button" data-action="record-month" data-step="-1" aria-label="前の月">‹</button><button type="button" data-action="record-month" data-step="1" aria-label="次の月">›</button></div></div><p class="kp-record-plan-help">目標の終了日を選んでください。今日からその日まで、すべての日を連続して選択します。</p><div class="kp-record-month-grid kp-record-week-labels">${['月','火','水','木','金','土','日'].map(x=>`<small>${x}</small>`).join('')}</div><div class="kp-record-month-grid">${monthMarkup(set,cfg,required)}</div><p class="kp-record-plan-status">${planned.length?`${cfg.planSaved?'目標日程を保存しました：':'選択中：'}${planned.length} 日（${cfg.planStart} 〜 ${cfg.planEnd}） <button type="button" data-action="record-plan-clear">クリア</button>`:`目標の終了日を選択してください。`}${loading?'　記録を同期中…':''}</p><button type="button" class="kp-record-plan-save" data-action="record-plan-save" ${planned.length>0?'':'disabled'}>この連続日程で目標を設定</button></section>
      <section class="kp-record-goal"><div class="kp-record-goal-top"><span aria-hidden="true">🎋</span><div><small>連続学習の目標</small><h2>${model.expired?'目標期間が終了しました':goal?(model.remaining?`${goal}日連続まであと ${model.remaining} 日`:'目標達成！'):'目標を設定しよう'}</h2></div><strong>${streak}<small>日連続</small></strong></div><div class="kp-record-goal-track"><i style="width:${Math.min(100,(goal?Math.round(streak/goal*100):0))}%"></i></div><p>${model.expired?'次の目標を選べます。':goal?`終了日：${model.g.end.replaceAll('-','/')}。目標は変更できます。`:'下のボタン、またはカレンダーの終了日から目標を設定できます。'}</p><p role="status">${window.KP_GOAL_STORE.message()}</p><div class="kp-record-goal-options">${options.map(value=>`<button type="button" class="kp-record-goal-option${!model.expired && goal===value?' is-selected':''}" data-action="record-select-goal" data-goal="${value}" aria-pressed="${!model.expired && goal===value}"><b>${value}日</b><small>あと ${Math.max(0,value-streak)} 日</small></button>`).join('')}</div></section>

      <button type="button" class="kp-record-back" data-go="${recordsOrigin}">${backLabel}</button>`;

  }
  const feature=window.KoepandaFeatures.learning_records=render;
  feature.mount=async ctx=>{ctxRef=ctx;if(loadState!=='idle')return;loadState='loading';const id=++loadId;loading=true;try{const client=await window.KP_ACCOUNT_API?.getClient();const session=client&&await client.auth.getSession();const user=session?.data?.session?.user;if(!user){if(id!==loadId)return;days=null;loadState='guest';return}const dates=new Set();
      for(let offset=0;;offset+=500){
        const res=await client.from('learning_days').select('study_date').eq('user_id',user.id).order('study_date').range(offset,offset+499);
        if(id!==loadId)return;
        if(res.error)throw res.error;
        for(const row of res.data||[])dates.add(row.study_date);
        if((res.data||[]).length<500)break;
      }
      days=[...dates].sort();loadState='ready'}catch(e){if(id!==loadId)return;days=[];loadState='error';console.warn('[Koepanda] learning calendar load failed:',e)}finally{if(id===loadId){loading=false;ctx.render()}}};
  window.addEventListener('kp-auth-state-changed',()=>{loadId++;days=null;loadState='idle';if(ctxRef)ctxRef.render()});
  window.addEventListener('kp-learning-activity-recorded',event=>{const day=event.detail?.day;days=[...new Set([...(days||[]),...(day?[day]:[])])].sort();if(ctxRef)ctxRef.render()});
  feature.actions={'record-retry':ctx=>{loadState='idle';ctx.render()},'record-review-start':(ctx,b)=>{location.href='./practice-session.html?reviewLesson='+b.dataset.reviewKind;},'record-month':(ctx,b)=>{cursor.setDate(1);cursor.setMonth(cursor.getMonth()+Number(b.dataset.step));ctx.render()}, 'record-select-goal':(ctx,b)=>{window.KP_GOAL.choose(Number(b.dataset.goal),days===null?localDays():days);const cfg=settings();delete cfg.planStart;delete cfg.planEnd;cfg.planSaved=false;save(cfg);ctx.render()},
    'record-plan-save':ctx=>{const cfg=settings(),all=days===null?localDays():days,m=window.KP_GOAL.model(all),range=dateRange(cfg);if(range.length&&cfg.planStart===dateKey(new Date())){const additional=range.filter(d=>!new Set(all).has(d)).length;window.KP_GOAL.write({base:m.g.base??m.streak,target:m.streak+additional,end:cfg.planEnd});cfg.planSaved=true;save(cfg);ctx.render()}},
    'record-plan-clear':ctx=>{const cfg=settings();delete cfg.planStart;delete cfg.planEnd;cfg.planSaved=false;save(cfg);ctx.render()},
    'record-plan-date':(ctx,b)=>{const cfg=settings(),key=b.dataset.date;if(key<dateKey(new Date()))return;cfg.planStart=dateKey(new Date());cfg.planEnd=key;cfg.planSaved=false;save(cfg);ctx.render()}};
})();
