(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};

  const CARDS={
    study_together:{icon:'📚',text:'いっしょに勉強しよう！'},
    great_job:{icon:'🌟',text:'今日もがんばったね！'},
    nice_stickers:{icon:'🎟️',text:'シール帳すてきだね！'},
    see_you_soon:{icon:'🌈',text:'またいっしょに遊ぼう！'}
  };
  const TRADE_STATUS={pending:'返事待ち',completed:'交換成立',declined:'お断り',cancelled:'取り消し',expired:'期限切れ'};
  const AVATARS={
    xiaoyin:{image:'./assets/brand/xiaoyin-mascot.png',label:'小音',color:'mint'},
    panda:{emoji:'🐼',label:'パンダ',color:'blue'},
    rabbit:{emoji:'🐰',label:'うさぎ',color:'pink'},
    fox:{emoji:'🦊',label:'きつね',color:'orange'},
    tiger:{emoji:'🐯',label:'とら',color:'gold'},
    frog:{emoji:'🐸',label:'かえる',color:'green'},
    cat:{emoji:'🐱',label:'ねこ',color:'lavender'},
    dog:{emoji:'🐶',label:'いぬ',color:'peach'},
    koala:{emoji:'🐨',label:'コアラ',color:'gray'}
  };
  let loadSequence=0;
  let authSubscription=null;
  let snapshot=null;
  let activeTab='friends';
  let onlineByFriend={};
  let friendPresenceChannels=[];
  let qrScanFrame=0;
  let qrVideoStream=null;
  let qrScanSession=0;
  const qrScriptLoads={};

  function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function shortDate(value){try{return new Date(value).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric'});}catch(_){return '';}}
  function friendName(userId,profiles){return profiles[userId]?.nickname||'Koepanda learner';}
  function avatarMarkup(key,label,extra=''){const avatar=AVATARS[key]||AVATARS.xiaoyin;return `<span class="kp-avatar-art ${esc(avatar.color)} ${extra}" role="img" aria-label="${esc(label||avatar.label)}のアバター">${avatar.image?`<img src="${esc(avatar.image)}" alt="">`:avatar.emoji}</span>`;}
  function clearFriendPresence(){const channels=friendPresenceChannels.splice(0);channels.forEach(channel=>{try{snapshot?.client?.removeChannel(channel);}catch(_){}});onlineByFriend={};}
  function progressRanking(leaderboard){
    const rows=leaderboard?.rows||[];
    const item=(row,self=Boolean(row.is_self),outside=false)=>{
      const place=Number(row.place), units=Number(row.completed_units);
      const nickname=outside?'あなたの順位':esc(row.nickname||'Koepanda learner');
      const tag=outside?'div':'li';
      return `<${tag} class="kp-rank-row${self?' kp-ranking-self':''}">
        <span class="kp-rank-place" data-place="${place}"><b>${place}</b><small>位</small></span>
        <span class="kp-rank-person"><span class="kp-rank-name">${nickname}</span>${self&&!outside?'<small class="kp-rank-you">あなた</small>':''}</span>
        <span class="kp-rank-units"><b>${units}</b><small>単元</small></span>
      </${tag}>`;
    };
    const nearby=Array.isArray(leaderboard?.nearby)?leaderboard.nearby:null;
    const self=leaderboard?.self||rows.find(row=>row.is_self);
    const list=(entries)=>`<div class="kp-rank-columns" aria-hidden="true"><span>順位</span><span>表示名</span><span>完了単元</span></div>
        <ol class="kp-rank-list" role="list">${entries.map(row=>item(row)).join('')}</ol>`;
    const centered=Boolean(self&&nearby?.length);
    const results=!leaderboard?'ランキングを読み込めませんでした。':rows.length?'':'ランキングに表示できる学習記録はまだありません。';
    const standings=centered?`<div class="kp-rank-personal">${item(self,true,true)}</div>
      <fieldset class="kp-rank-switch">
        <legend class="kp-rank-sr">ランキングの表示範囲</legend>
        <input class="kp-rank-sr kp-rank-radio-near" type="radio" name="kp-rank-scope" id="kp-rank-near" checked>
        <input class="kp-rank-sr kp-rank-radio-top" type="radio" name="kp-rank-scope" id="kp-rank-top">
        <div class="kp-rank-options"><label for="kp-rank-near">自分の前後</label><label for="kp-rank-top">全体の上位20人</label></div>
        <div class="kp-rank-near-panel"><p class="kp-rank-range">前後に最大10人ずつ</p>${list(nearby)}</div>
        <div class="kp-rank-top-panel">${rows.length?list(rows):'<p class="kp-rank-message">ランキングに表示できる学習記録はまだありません。</p>'}</div>
      </fieldset>`: 
      `${leaderboard&&nearby&&!self?'<p class="kp-rank-message">あなたの順位はまだ表示できません。</p>':''}
      ${rows.length?list(rows):`<p class="kp-rank-message">${results}</p>`}
      ${self&&!rows.some(row=>row.is_self)?`<div class="kp-rank-outside" aria-label="あなたの順位">${item(self,true,true)}</div>`:''}`;
    return `<section class="kp-friends-card kp-learning-rank" aria-labelledby="kpLearningRankTitle">
      <div class="kp-rank-title"><span class="kp-rank-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8"/></svg></span><h2 id="kpLearningRankTitle">みんなの学習ランキング</h2></div>
      <div class="kp-rank-caption"><p>全学習者の累計完了単元数</p>${centered?'':'<span>上位20人</span>'}</div>
      ${standings}
      ${leaderboard?`<p>プロフィール設定で参加できます。参加すると、表示名と完了単元数がログイン中の学習者に公開されます。</p><button class="kp-secondary" data-action="profile-open">参加設定</button>`:''}
    </section>`;
  }
  function paintPresence(userId){
    const visible=snapshot?.profiles?.[userId]?.online_visible;
    const state=onlineByFriend[userId];
    document.querySelectorAll(`[data-presence-user="${userId}"]`).forEach(el=>{
      el.classList.toggle('is-online',state===true);
      const text=el.querySelector('[data-presence-label]');
      if(text)text.textContent=!visible?'オンライン状態は非公開':state===true?'オンライン':state===false?'オフライン':state==='error'?'状態を取得できません':'確認中';
    });
  }
  function listenForFriendPresence(client,userId){
    onlineByFriend[userId]=null;
    const channel=client.channel(`kp-presence-${userId}`,{config:{private:true,presence:{key:userId}}});
    const sync=()=>{
      if(!friendPresenceChannels.includes(channel))return;
      const states=channel.presenceState()||{};
      onlineByFriend[userId]=Object.values(states).flat().some(item=>item&&item.user_id===userId);
      paintPresence(userId);
    };
    channel.on('presence',{event:'sync'},sync);
    friendPresenceChannels.push(channel);
    channel.subscribe(status=>{
      if(!friendPresenceChannels.includes(channel))return;
      if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
        onlineByFriend[userId]='error';paintPresence(userId);
      }
    });
  }
  function attachFriendPresence(data){
    clearFriendPresence();
    data.accepted.forEach(row=>{
      const id=row.user_low===data.user.id?row.user_high:row.user_low;
      if(data.profiles[id]?.online_visible)listenForFriendPresence(data.client,id);
    });
  }
  function errText(error){
    const msg=String(error&&(error.message||error)||'');
    if(/sign_in_required/i.test(msg))return '先にアカウントへログインしてください。';
    if(/friendship_required/i.test(msg))return '友だちになってから利用できます。';
    if(/not_found/i.test(msg))return '対象が見つかりませんでした。画面を更新してください。';
    if(/both_sides_required/i.test(msg))return '自分が渡すシールと、相手に希望するシールを1枚ずつ選んでください。';
    if(/sticker_unavailable|trade_items_changed/i.test(msg))return '選んだシールは交換できなくなりました。画面を更新してください。';
    return '通信に失敗しました。接続を確認して、もう一度お試しください。';
  }
  function setMessage(main,message,isError){const el=main.querySelector('#kpFriendsMessage');if(el){el.textContent=message||'';el.classList.toggle('is-error',!!isError);}}
  function loadQrScript(url,globalName){
    if(window[globalName])return Promise.resolve();
    if(qrScriptLoads[globalName])return qrScriptLoads[globalName];
    qrScriptLoads[globalName]=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=url;script.async=true;
      script.onload=()=>window[globalName]?resolve():reject(new Error('qr_library_unavailable'));
      script.onerror=()=>reject(new Error('qr_library_unavailable'));
      document.head.appendChild(script);
    });
    return qrScriptLoads[globalName];
  }
  function loadQrGenerator(){return loadQrScript('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js','qrcode');}
  function loadQrReader(){return loadQrScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js','jsQR');}
  function renderInviteQr(main,code){
    const host=main.querySelector('[data-kp-my-friend-qr]');if(!host)return;
    host.textContent='QRコードを準備しています…';
    loadQrGenerator().then(()=>{
      if(!host.isConnected)return;
      const qr=window.qrcode(0,'M');qr.addData(String(code));qr.make();
      host.innerHTML=qr.createSvgTag({cellSize:5,margin:4,scalable:true});
      const svg=host.querySelector('svg');if(svg){svg.setAttribute('role','img');svg.setAttribute('aria-label','あなたの招待コードのQRコード');}
    }).catch(()=>{if(host.isConnected)host.textContent='QRを表示できません。招待コードを使ってください。';});
  }
  function stopQrCamera(){
    qrScanSession++;
    if(qrScanFrame)cancelAnimationFrame(qrScanFrame);qrScanFrame=0;
    if(qrVideoStream){qrVideoStream.getTracks().forEach(track=>track.stop());qrVideoStream=null;}
  }
  function inviteCodeFromQr(raw){
    const value=String(raw||'').trim();
    const valid=code=>/^KP-[A-Z0-9]{4}-[A-Z0-9]{3}$/.test(String(code||'').trim().toUpperCase());
    if(valid(value))return value.toUpperCase();
    try{const url=new URL(value);if(url.origin!==location.origin)return'';const code=(url.searchParams.get('friend')||url.searchParams.get('invite')||'').trim();return valid(code)?code.toUpperCase():'';}catch(_){return'';}
  }
  async function openQrScanner(ctx){
    stopQrCamera();
    const session=qrScanSession;
    ctx.modal('QRコードを読み取る',`<div class="kp-friend-qr-scanner"><div class="kp-friend-qr-camera"><video id="kpFriendQrVideo" playsinline muted aria-label="友だちの招待QRコードを映すカメラ"></video><span aria-hidden="true"></span></div><p id="kpFriendQrStatus" role="status" aria-live="polite">カメラを準備しています…</p><small>QRが枠に入るように、ゆっくり合わせてください。読み取り後、申請内容を確認できます。</small></div>`);
    const dialog=ctx.root.querySelector('#kpModal'),video=ctx.root.querySelector('#kpFriendQrVideo'),status=ctx.root.querySelector('#kpFriendQrStatus');
    const isCurrent=()=>session===qrScanSession && dialog?.open && video?.isConnected;
    dialog?.addEventListener('close',()=>{if(session===qrScanSession)stopQrCamera();},{once:true});
    try{
      await loadQrReader();
      if(!isCurrent())return;
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('camera_unavailable');
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      if(!isCurrent()){stream.getTracks().forEach(track=>track.stop());return;}
      qrVideoStream=stream;
      video.srcObject=stream;await video.play();
      if(!isCurrent())return;
      if(status)status.textContent='QRコードを枠に合わせてください';
      const canvas=document.createElement('canvas'),scanContext=canvas.getContext('2d',{willReadFrequently:true});let lastScan=0;
      const scan=now=>{
        if(!isCurrent()){if(session===qrScanSession)stopQrCamera();return;}
        if(video.readyState>=2&&video.videoWidth&&now-lastScan>140){
          lastScan=now;const scale=Math.min(1,720/video.videoWidth);canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
          scanContext.drawImage(video,0,0,canvas.width,canvas.height);
          const result=window.jsQR(scanContext.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height,{inversionAttempts:'dontInvert'});
          if(result?.data){
            const code=inviteCodeFromQr(result.data);
            if(code){
              const input=ctx.root.querySelector('#kpFriendForm #kpFriendCodeInput');
              stopQrCamera();
              ctx.closeModal();
              if(!input){
                ctx.toast('申請画面を開いて、もう一度QRコードを読み取ってください。');
                return;
              }
              input.value=code;
              setMessage(ctx.root,'QRコードを読み取りました。コードを確認してから友だち申請を送ってください。',false);
              input.focus({preventScroll:true});
              input.scrollIntoView({behavior:'smooth',block:'center'});
              return;
            }
            status.textContent='Koepandaの招待QRではありません。手入力もできます。';
          }
        }
        qrScanFrame=requestAnimationFrame(scan);
      };
      qrScanFrame=requestAnimationFrame(scan);
    }catch(error){
      if(!isCurrent())return;
      stopQrCamera();if(status)status.textContent=/NotAllowed|Permission|denied/i.test(String(error))?'カメラの使用が許可されませんでした。ブラウザの設定を確認するか、招待コードを手入力してください。':'カメラを起動できませんでした。招待コードを手入力してください。';
    }
  }
  function shell({head}){
    return `${head('つながる・応援する','友だち','招待コードでつながり、シールで応援し合えます。')}
      <div class="kp-friends-status" id="kpFriendsMessage" role="status" aria-live="polite">アカウント情報を確認しています…</div>
      <div id="kpFriendsBody"><section class="kp-friends-card kp-friends-loading"><span class="kp-friends-spinner" aria-hidden="true"></span><p>友だち情報を読み込んでいます…</p></section></div>`;
  }
  async function getClientAndUser(){
    const api=window.KP_ACCOUNT_API;
    if(!api||typeof api.getClient!=='function')throw new Error('cloud_client_unavailable');
    const client=await api.getClient();
    if(!client)throw new Error('cloud_not_configured');
    const result=await client.auth.getSession();
    if(result.error)throw result.error;
    return {client,user:result.data.session&&result.data.session.user||null};
  }
  function mount(ctx){
    const sequence=++loadSequence;
    const main=ctx.main;
    clearFriendPresence();
    load(ctx,main,sequence).catch(error=>{
      if(sequence!==loadSequence)return;
      const body=main.querySelector('#kpFriendsBody');
      if(body)body.innerHTML=`<section class="kp-friends-card kp-friends-error"><span aria-hidden="true">☁️</span><b>友だち情報を読み込めませんでした</b><p>${esc(errText(error))}</p><button class="kp-secondary" data-action="friends-retry">もう一度読み込む</button></section>`;
      setMessage(main,'',true);
    });
  }
  async function load(ctx,main,sequence){
    const {client,user}=await getClientAndUser();
    if(sequence!==loadSequence)return;
    if(!authSubscription){
      authSubscription=client.auth.onAuthStateChange((event)=>{
        if(event==='INITIAL_SESSION')return;
        setTimeout(()=>{
          if(document.querySelector('#kpFeatureRoot .kp-feature-nav [data-go="friends"].is-active'))ctx.render();
        },0);
      }).data.subscription;
    }
    const body=main.querySelector('#kpFriendsBody');
    if(!user){
      snapshot=null;
      setMessage(main,'ログインすると友だち機能を使えます。',false);
      body.innerHTML=`<section class="kp-friends-card kp-friends-login"><img class="kp-friends-xiaoyin" src="./assets/brand/xiaoyin-friends.webp" alt="小音"><div class="kp-friends-login-copy"><h2>アカウントで友だちとつながろう</h2><p>招待コード、申請、応援、シール交換はアカウントに保存されます。端末を変えても続けられます。</p><button class="kp-primary" data-action="account">新規登録・ログイン</button></div></section>`;
      return;
    }
    setMessage(main,'データベースと同期しています…',false);
    const relationFilter=`user_low.eq.${user.id},user_high.eq.${user.id}`;
    const participantFilter=`from_user.eq.${user.id},to_user.eq.${user.id}`;
    const [profileRes,relationsRes,greetingsRes,tradesRes,pendingTradesRes,leaderboardRes,onlineCount]=await Promise.all([
      client.from('kp_social_profiles').select('user_id,friend_code,nickname,avatar_key,progress_visible,online_visible').eq('user_id',user.id).maybeSingle(),
      client.from('kp_friendships').select('id,user_low,user_high,requested_by,status,created_at,accepted_at').or(relationFilter).order('created_at',{ascending:false}).limit(100),
      client.from('kp_greeting_cards').select('id,from_user,to_user,card_key,created_at,read_at').or(participantFilter).order('created_at',{ascending:false}).limit(20),
      client.from('kp_sticker_trades').select('id,from_user,to_user,status,created_at,expires_at').or(participantFilter).order('created_at',{ascending:false}).limit(20),
      client.from('kp_sticker_trades').select('id,from_user,to_user,status,created_at,expires_at').or(participantFilter).eq('status','pending').order('created_at',{ascending:false}).limit(20),
      client.rpc('kp_site_learning_leaderboard'),
      window.KP_SITE_ONLINE?.refresh()
    ]);
    for(const result of [profileRes,relationsRes,greetingsRes,tradesRes])if(result.error)throw result.error;
    const relations=relationsRes.data||[];
    const accepted=relations.filter(row=>row.status==='accepted');
    const pending=relations.filter(row=>row.status==='pending');
    const acceptedIds=accepted.map(row=>row.user_low===user.id?row.user_high:row.user_low);
    const relatedIds=pending.map(row=>row.user_low===user.id?row.user_high:row.user_low);
    const greetingIds=(greetingsRes.data||[]).map(row=>row.from_user===user.id?row.to_user:row.from_user);
    const tradeRows=[...new Map([...(tradesRes.data||[]),...(pendingTradesRes.data||[])].map(row=>[row.id,row])).values()];
    const tradeIds=tradeRows.map(row=>row.from_user===user.id?row.to_user:row.from_user);
    const profileIds=[...new Set([...acceptedIds,...relatedIds,...greetingIds,...tradeIds])].filter(id=>id!==user.id);
    let profiles={};
    if(profileIds.length){
      const profilesRes=await client.from('kp_social_profiles').select('user_id,nickname,avatar_key,progress_visible,online_visible').in('user_id',profileIds);
      if(profilesRes.error)throw profilesRes.error;
      profiles=Object.fromEntries((profilesRes.data||[]).map(row=>[row.user_id,row]));
    }
    const progress=await Promise.all(accepted.map(async row=>{
      const id=row.user_low===user.id?row.user_high:row.user_low;
      if(!profiles[id]?.progress_visible)return [id,null];
      const result=await client.rpc('kp_friend_learning_summary',{p_friend:id});
      return [id,result.error?null:(Array.isArray(result.data)?result.data[0]:result.data)||null];
    }));
    let tradeItems=[];
    if(tradeRows.length){
      const result=await client.rpc('kp_list_sticker_trade_items',{p_trade_ids:tradeRows.map(t=>t.id)});
      if(result.error)throw result.error;
      tradeItems=result.data||[];
    }
    if(sequence!==loadSequence)return;
    clearFriendPresence();
    snapshot={client,user,profile:profileRes.data,relations,accepted,pending,profiles,greetings:greetingsRes.data||[],trades:tradeRows,tradeItems,progress:Object.fromEntries(progress),onlineCount,leaderboard:leaderboardRes.error?null:leaderboardRes.data};
    body.innerHTML=renderBody(snapshot,ctx);
    renderInviteQr(body,profileRes.data?.friend_code);
    attachFriendPresence(snapshot);
    setMessage(main,'最新の情報を表示しています。',false);
  }
  function requestRows(rows,user,profiles,incoming){
    if(!rows.length)return `<div class="kp-friends-empty-inline">${incoming?'新しい申請はありません。':'申請中の友だちはいません。'}</div>`;
    return `<div class="kp-friends-list">${rows.map(row=>{
      const other=row.user_low===user.id?row.user_high:row.user_low;
      const name=friendName(other,profiles);
      if(incoming)return `<article class="kp-friend-item">${avatarMarkup(profiles[other]?.avatar_key,name)}<div class="kp-friend-info"><b>${esc(name)}</b><small>あなたに友だち申請を送りました · ${shortDate(row.created_at)}</small></div><div class="kp-friend-actions"><button class="kp-primary kp-friend-action" data-action="friend-response" data-id="${esc(row.id)}" data-accept="true">承認</button><button class="kp-secondary kp-friend-action" data-action="friend-response" data-id="${esc(row.id)}" data-accept="false">断る</button></div></article>`;
      return `<article class="kp-friend-item">${avatarMarkup(profiles[other]?.avatar_key,name)}<div class="kp-friend-info"><b>${esc(name)}</b><small>申請を送信しました · ${shortDate(row.created_at)}</small></div><span class="kp-friends-pill">返事待ち</span></article>`;
    }).join('')}</div>`;
  }
  function renderBody(data,ctx){
    const {user,profile,accepted,pending,profiles,greetings,trades,tradeItems,progress}=data;
    if(!profile)return `<section class="kp-friends-card kp-friends-error"><b>アカウントの友だちプロフィールが見つかりません。</b><p>ログアウトして再度ログインしてください。解消しない場合は管理者に連絡してください。</p></section>`;
    const incoming=pending.filter(row=>row.requested_by!==user.id);
    const outgoing=pending.filter(row=>row.requested_by===user.id);
    const friends=accepted.map(row=>row.user_low===user.id?row.user_high:row.user_low);
    const incomingGreetings=greetings.filter(row=>row.to_user===user.id);
    const incomingTrades=trades.filter(row=>row.to_user===user.id&&row.status==='pending');
    const incomingGreetingsUnread=incomingGreetings.filter(g=>!g.read_at).length;
    const onlineCount=data.onlineCount??'—';
    const tab=(id,label,count)=>`<button class="kp-friends-tab ${activeTab===id?'is-active':''}" role="tab" aria-selected="${activeTab===id}" data-action="friends-tab" data-tab="${id}">${label}${count?`<span>${count}</span>`:''}</button>`;
    const friendsPanel=`<section class="kp-friends-card"><div class="kp-friends-section-heading"><span class="kp-friends-section-icon"><img src="./assets/brand/xiaoyin-friends.webp" alt=""></span><div><h2>友だち一覧</h2><p>学習の様子を見たり、応援を送ったりできます。</p></div></div>
      ${friends.length?`<div class="kp-friends-list">${friends.map(id=>{
        const p=profiles[id]||{};const summary=progress[id];
        const presence=!p.online_visible?'オンライン状態は非公開':onlineByFriend[id]===true?'オンライン':onlineByFriend[id]===false?'オフライン':'確認中';
        const learning=!p.progress_visible?`<div class="kp-learning-private">学習記録は非公開</div>`:summary?`<div class="kp-learning-summary"><span>${summary.studied_today?'今日は学習したよ':'今日はまだ学習していないよ'}</span><span>今週 <b>${Number(summary.weekly_days)||0}</b> 日</span><span><b>${Number(summary.completed_units)||0}</b> 単元完了</span></div>`:`<div class="kp-learning-private">学習記録を読み込めません</div>`;
        return `<article class="kp-friend-item kp-friend-card-row"><div class="kp-friend-identity">${avatarMarkup(p.avatar_key,friendName(id,profiles))}<div class="kp-friend-info"><b>${esc(friendName(id,profiles))}</b><span class="kp-presence ${onlineByFriend[id]===true?'is-online':''}" data-presence-user="${esc(id)}"><i aria-hidden="true"></i><small data-presence-label>${esc(presence)}</small></span></div></div>${learning}<div class="kp-friend-actions"><button class="kp-secondary kp-friend-action" data-action="greet-friend" data-id="${esc(id)}">応援する</button><button class="kp-primary kp-friend-action" data-action="trade-open" data-id="${esc(id)}">シール交換</button></div></article>`;
      }).join('')}</div>`:`<div class="kp-friends-empty"><span aria-hidden="true">🌱</span><b>友だちはまだいません</b><p>「申請」から招待コードを使って、友だちを追加できます。</p><button class="kp-secondary" data-action="friends-tab" data-tab="requests">招待コードでつながる</button></div>`}</section>`;
    const requestsPanel=`<section class="kp-friends-card kp-friend-request-guide" aria-labelledby="kpFriendRequestGuideTitle">
        <h2 id="kpFriendRequestGuideTitle">友だち追加の手順</h2>
        <ul>
          <li><b>申請を受け取る</b>　自分のコードをコピーして、LINEやSMSなどで相手に送ります。相手に友だち申請を送ってもらい、「届いた申請」で承認します。</li>
          <li><b>申請を送る</b>　相手のコードを入力するか、相手のQRコードを読み取ります。「申請を送る」を押し、相手が承認すると友だちになります。</li>
        </ul>
      </section>
      <section class="kp-friends-card kp-my-friend-card"><div class="kp-my-friend-top"><div><span class="kp-eyebrow">自分の招待コード</span><p class="kp-friend-code-value">${esc(profile.friend_code)}</p><small>コピーしたコードは、メッセージに貼り付けて相手に送れます。</small></div><button class="kp-secondary" data-action="copy-friend-code">自分のコードをコピー</button></div><div class="kp-my-friend-qr-row"><div class="kp-my-friend-qr" data-kp-my-friend-qr aria-label="あなたの招待QRコード">QRコードを準備しています…</div><div><b>自分のQRコード</b><p>この画面を相手に見せて、相手のKoePandaで読み取ってもらいましょう。</p></div></div></section>
      <section class="kp-friends-card kp-friend-add-card"><div class="kp-friends-section-heading"><span class="kp-friends-section-icon">🔎</span><div><h2>相手に申請を送る</h2></div></div><button type="button" class="kp-qr-scan-button" data-action="friends-scan-qr"><span aria-hidden="true">▦</span> 相手のQRコードを読み取る</button><div class="kp-manual-code-divider"><span>またはコードを入力・貼り付け</span></div><form class="kp-add-friend-form" id="kpFriendForm"><label for="kpFriendCodeInput">相手の招待コード</label><div class="kp-add-friend-controls"><input id="kpFriendCodeInput" name="code" maxlength="12" placeholder="KP-AB12-XYZ" autocapitalize="characters" autocomplete="off" required><button class="kp-primary">申請を送る</button></div><small>QRコードを読み取ると、相手のコードがここに入ります。</small></form></section>
      <section class="kp-friends-card"><div class="kp-friends-section-heading"><span class="kp-friends-section-icon">💌</span><div><h2>届いた申請</h2><p>承認すると友だちに追加されます。</p></div><span class="kp-friends-count">${incoming.length}件</span></div>${requestRows(incoming,user,profiles,true)}<div class="kp-friends-subheading kp-friends-subheading-spaced">送った申請 <span>${outgoing.length}</span></div>${requestRows(outgoing,user,profiles,false)}</section>`;
    const sentWaiting=trades.filter(row=>row.from_user===user.id&&row.status==='pending');
    const priority=[...incomingTrades,...sentWaiting,...trades.filter(row=>row.status!=='pending')];
    const guideButton='<button type="button" class="kp-secondary kp-trade-guide-link" data-action="trade-guide">交換のやり方を見る</button>';
    const activityPanel=`<section id="kpTradeInbox" class="kp-friends-card"><div class="kp-friends-section-heading"><span class="kp-friends-section-icon">🎟️</span><div><h2>シール交換</h2><p>届いた交換は、渡すシールと受け取るシールを見て返事をします。</p></div></div>${guideButton}
      ${priority.length?`<div class="kp-friends-list kp-trade-inbox-list">${priority.slice(0,Math.max(8,incomingTrades.length+sentWaiting.length)).map(t=>tradeRow(ctx,data,t)).join('')}</div>`:`<div class="kp-friends-empty-inline">交換の申請はまだありません。</div>`}</section>
      <section class="kp-friends-card"><div class="kp-friends-section-heading"><span class="kp-friends-section-icon">💌</span><div><h2>届いた応援</h2><p>友だちからの応援メッセージです。</p></div><span class="kp-friends-count">${incomingGreetingsUnread}件 未読</span></div>${incomingGreetings.length?`<div class="kp-greeting-inbox">${incomingGreetings.slice(0,10).map(g=>`<article class="kp-greeting-item ${g.read_at?'is-read':'is-unread'}"><span aria-hidden="true">${esc(CARDS[g.card_key]?.icon||'💌')}</span><div><b>${esc(friendName(g.from_user,profiles))}</b><p>${esc(CARDS[g.card_key]?.text||'応援が届きました')}</p><small>${shortDate(g.created_at)}</small></div>${!g.read_at?`<button class="kp-secondary kp-friend-action" data-action="greeting-read" data-id="${esc(g.id)}">既読にする</button>`:''}</article>`).join('')}</div>`:`<div class="kp-friends-empty-inline">応援が届いたらここに表示されます。</div>`}</section>`;
    const panel=activeTab==='requests'?requestsPanel:activeTab==='activity'?activityPanel:friendsPanel+progressRanking(data.leaderboard);
    return `<section class="kp-friends-card kp-friends-profile-strip"><div class="kp-friend-identity">${avatarMarkup(profile.avatar_key,profile.nickname)}<div><b>${esc(profile.nickname||'あなた')}</b><small>あなたの友だちプロフィール</small></div></div><button class="kp-secondary" data-action="profile-open">プロフィール設定</button></section>
      <div class="kp-friends-overview" aria-label="友だちの状況"><div><b data-kp-online-count aria-live="polite">${onlineCount}</b><span>全サイトのオンライン人数</span></div><div><b>${friends.length}</b><span>友だち</span></div><div><b>${incoming.length}</b><span>届いた申請</span></div></div>
      <div class="kp-friends-tabs" role="tablist" aria-label="友だちメニュー">${tab('friends','友だち')}${tab('requests','申請',incoming.length)}${tab('activity','交流',incomingTrades.length+incomingGreetingsUnread)}</div>
      ${activeTab==='friends'?`<div class="kp-trade-shortcuts">${incomingTrades.length?`<button type="button" class="kp-primary" data-action="trade-inbox">届いた交換を見る <b>${incomingTrades.length}件</b> ›</button>`:''}${guideButton}</div>`:''}
      ${panel}<p class="kp-friends-safety">オンライン表示と学習記録はプロフィール設定で個別に公開できます。自由入力のチャットやメール検索はありません。</p>`;
  }
  async function safeAction(ctx,fn){try{await fn();}catch(error){ctx.toast(errText(error));}}
  async function refresh(ctx){ctx.render();}
  function openProfile(ctx){
    const p=snapshot.profile||{};
    const choices=Object.entries(AVATARS).map(([key,item])=>`<button type="button" class="kp-avatar-choice ${p.avatar_key===key?'is-selected':''}" data-action="avatar-select" data-avatar="${key}" aria-pressed="${p.avatar_key===key}">${avatarMarkup(key,item.label)}<small>${item.label}</small></button>`).join('');
    ctx.modal('プロフィール設定',`<form id="kpFriendProfileForm" class="kp-profile-editor"><label for="kpFriendNickname">友だちに表示する名前</label><input id="kpFriendNickname" name="nickname" maxlength="24" required value="${esc(p.nickname||'')}" autocomplete="nickname"><input type="hidden" name="avatar_key" value="${esc(AVATARS[p.avatar_key]?p.avatar_key:'xiaoyin')}"><fieldset><legend>自分のアバター</legend><div class="kp-avatar-picker">${choices}</div></fieldset><label class="kp-friend-privacy"><span><b>学習の様子を友だちに見せる</b><small>今日の学習、今週の日数、完了した単元数を表示します。</small></span><input type="checkbox" name="progress_visible" ${p.progress_visible?'checked':''}></label><label class="kp-friend-privacy"><span><b>オンライン状態を友だちに見せる</b><small>使用中はオンラインと表示します。オフライン時刻は公開しません。</small></span><input type="checkbox" name="online_visible" ${p.online_visible?'checked':''}></label>${snapshot.leaderboard?`<label class="kp-friend-privacy"><span><b>みんなの学習ランキングに参加する</b><small>表示名と完了単元数をログイン中の学習者に公開します。</small></span><input type="checkbox" name="leaderboard_visible" ${snapshot.leaderboard.joined?'checked':''}></label>`:''}<button class="kp-primary kp-profile-save">設定を保存</button></form>`);
  }
  async function updateProfile(ctx,form){
    if(!snapshot?.user)throw new Error('sign_in_required');
    const data=new FormData(form);const nickname=String(data.get('nickname')||'').trim();
    if(!nickname||nickname.length>24){ctx.toast('表示名は1〜24文字で入力してください。');return;}
    const avatar_key=String(data.get('avatar_key')||'xiaoyin');
    if(!AVATARS[avatar_key]){ctx.toast('アバターを選び直してください。');return;}
    const values={nickname,avatar_key,progress_visible:form.elements.progress_visible.checked,online_visible:form.elements.online_visible.checked};
    const result=await snapshot.client.from('kp_social_profiles').update(values).eq('user_id',snapshot.user.id);
    if(result.error)throw result.error;
    const leaderboardVisible=form.elements.leaderboard_visible?.checked;
    if(leaderboardVisible!==undefined && leaderboardVisible!==snapshot.leaderboard?.joined){
      const rankingResult=await snapshot.client.rpc('kp_set_leaderboard_visibility',{p_visible:leaderboardVisible});
      if(rankingResult.error)throw rankingResult.error;
    }
    ctx.closeModal();ctx.toast('プロフィール設定を保存しました。');window.KP_PRESENCE_MANAGER?.refresh?.();await refresh(ctx);
  }
  async function sendRequest(ctx,form){
    const code=String(new FormData(form).get('code')||'').trim().toUpperCase();
    if(!/^KP-[A-Z0-9]{4}-[A-Z0-9]{3}$/.test(code)){ctx.toast('KP-AB12-XYZ の形式で入力してください。');return;}
    const result=await snapshot.client.rpc('kp_request_friend',{p_friend_code:code});
    if(result.error)throw result.error;
    const messages={request_sent:'友だち申請を送りました。',already_sent:'この相手には申請済みです。',incoming_request:'相手からの申請が届いています。申請一覧を確認してください。',already_friends:'この相手はすでに友だちです。',not_found:'招待コードが見つかりません。もう一度確認してください。',self:'自分の招待コードは使えません。',unavailable:'この相手には現在申請できません。'};
    ctx.toast(messages[result.data]||'申請を処理しました。');await refresh(ctx);
  }
  async function setPrivacy(ctx,input){
    const result=await snapshot.client.from('kp_social_profiles').update({progress_visible:input.checked}).eq('user_id',snapshot.user.id);
    if(result.error){input.checked=!input.checked;throw result.error;}
    ctx.toast(input.checked?'今週の学習日数を友だちに表示します。':'学習日数を非公開にしました。');
  }
  function greet(ctx,friendId){
    const name=friendName(friendId,snapshot.profiles);
    const cards=Object.entries(CARDS).map(([key,item])=>`<button class="kp-friend-card-choice" data-action="greeting-send" data-friend="${esc(friendId)}" data-card="${esc(key)}"><span>${item.icon}</span><b>${esc(item.text)}</b></button>`).join('');
    ctx.modal('応援を送る',`<p class="kp-modal-copy">${esc(name)}さんに送る応援メッセージをタップしてください。</p><div class="kp-friend-card-choices">${cards}</div><p class="kp-friends-modal-note">送っても、コレクションのシールは減りません。</p>`);
  }
  async function sendGreeting(ctx,button){
    const result=await snapshot.client.rpc('kp_send_greeting',{p_friend:button.dataset.friend,p_card_key:button.dataset.card});
    if(result.error)throw result.error;
    ctx.closeModal();ctx.toast('応援を送りました。');await refresh(ctx);
  }
  async function markGreetingRead(ctx,id){
    const result=await snapshot.client.from('kp_greeting_cards').update({read_at:new Date().toISOString()}).eq('id',id).eq('to_user',snapshot.user.id).is('read_at',null);
    if(result.error)throw result.error;await refresh(ctx);
  }
  async function tradeSession(){
  const client=await window.KP_ACCOUNT_API?.getClient();
  if(!client)throw Error('sign_in_required');
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  if(!data?.session?.user)throw Error('sign_in_required');
  return {client,user:data.session.user};
}
  function tradeArt(ctx,item){
  const sticker=ctx.STICKERS?.find(x=>x.id===item.sticker_key);
  const art=sticker?.art?'assets/stickers/'+sticker.art:String(item.art_path||'').replace(/^\.\//,'');
  return /^assets\/stickers\/[a-z0-9_./-]+$/i.test(art)?`<img src="./${esc(art)}" width="60" height="60" alt="" loading="lazy">`:`<span aria-hidden="true">${esc(item.glyph||'🎟️')}</span>`;
}
  async function beginBookTrade(ctx,instance){
  const run=++partnerSeq;
  const {client,user}=await tradeSession();
  const [mine,relations]=await Promise.all([
    client.from('kp_user_stickers').select('id,sticker_key').eq('user_id',user.id).eq('id',instance).eq('is_favorite',false).is('locked_trade_id',null).maybeSingle(),
    client.from('kp_friendships').select('user_low,user_high').eq('status','accepted').or(`user_low.eq.${user.id},user_high.eq.${user.id}`)
  ]);
  if(run!==partnerSeq)return;
  if(mine.error||relations.error)throw mine.error||relations.error;
  if(!mine.data)throw Error('offered_sticker_unavailable');
  const ids=[...new Set((relations.data||[]).map(row=>row.user_low===user.id?row.user_high:row.user_low))];
  if(!ids.length){ctx.modal('シールを交換',`<p>交換するには、まず友だちを追加してください。</p><button class="kp-primary" type="button" data-action="book-trade-friends">友だちへ</button>`);return;}
  const result=await client.from('kp_social_profiles').select('user_id,nickname,avatar_key').in('user_id',ids);
  if(run!==partnerSeq)return;
  if(result.error)throw result.error;
  const profiles=Object.fromEntries((result.data||[]).map(row=>[row.user_id,row]));
  const own=ctx.STICKERS?.find(x=>x.id===mine.data.sticker_key);
  ctx.modal('シールを交換',`<div class="kp-book-trade"><div class="kp-book-trade-offer">${tradeArt(ctx,mine.data)}<div><small>あなたが渡すシール</small><b>${esc(own?.name||'選んだシール')}</b></div></div><h3>1. 交換する友だちを選ぶ</h3><div class="kp-book-trade-people">${ids.map(id=>`<button type="button" data-action="book-trade-partner" data-offer="${esc(instance)}" data-friend="${esc(id)}" data-name="${esc(friendName(id,profiles))}">${avatarMarkup(profiles[id]?.avatar_key,friendName(id,profiles))}<b>${esc(friendName(id,profiles))}</b><span aria-hidden="true">›</span></button>`).join('')}</div></div>`);
}
  const tradeName=(ctx,item)=>item?.title||ctx.STICKERS?.find(x=>x.id===item?.sticker_key)?.name||'シール';
  function compareTrade(ctx,giving,receiving){
    const col=(label,list,side)=>`<div class="kp-trade-side is-${side}"><b>${label}</b><ul>${list.map(item=>`<li>${tradeArt(ctx,item)}<span>${esc(tradeName(ctx,item))}</span></li>`).join('')}</ul></div>`;
    return `<div class="kp-trade-compare">${col('あなたが渡す',giving,'give')}<span class="kp-trade-swap" aria-hidden="true">⇄</span>${col('あなたが受け取る',receiving,'get')}</div>`;
  }
  function tradeRow(ctx,data,t){
    const {user,profiles,tradeItems}=data;
    const incoming=t.to_user===user.id,pending=t.status==='pending';
    const other=friendName(incoming?t.from_user:t.to_user,profiles);
    const items=tradeItems.filter(x=>x.trade_id===t.id);
    const give=items.filter(x=>x.offered_by===user.id), get=items.filter(x=>x.offered_by===t.from_user||x.offered_by===t.to_user).filter(x=>x.offered_by!==user.id);
    const ok=give.length>0&&get.length>0;
    const details=ok?compareTrade(ctx,give,get):'<p>交換内容を読み込めません。画面を更新して確認してください。</p>';
    const actions=!pending?'':incoming?`<div class="kp-trade-answer"><button type="button" class="kp-primary" data-action="trade-reply" data-id="${esc(t.id)}" data-accept="true" ${ok?'':'disabled'}>この内容で交換する</button><button type="button" class="kp-secondary" data-action="trade-reply" data-id="${esc(t.id)}" data-accept="false">断る</button></div><small class="kp-trade-note">「この内容で交換する」を押すと、すぐに交換されます。</small>`:`<button type="button" class="kp-secondary" data-action="trade-cancel" data-id="${esc(t.id)}">申請を取り消す</button>`;
    return `<article class="kp-friend-item kp-trade-card${incoming&&pending?' is-actionable':''}"><div class="kp-trade-card-head"><div><b>${esc(other)}${pending?(incoming?'さんからの交換':'さんへの交換'):''}</b><small>${shortDate(t.created_at)}</small></div><span class="kp-friends-pill">${incoming&&pending?'返事が必要':esc(TRADE_STATUS[t.status]||t.status)}</span></div>${details}${actions}</article>`;
  }
  let tradeFlow=null,flowSeq=0,partnerSeq=0;
  const replies=new Set();
  const picker=(ctx,list,action)=>`<div class="kp-trade-pick">${list.map(item=>`<button type="button" data-action="${action}" data-value="${esc(item.id||item.sticker_instance_id)}" data-flow="${tradeFlow.serial}">${tradeArt(ctx,item)}<b>${esc(tradeName(ctx,item))}</b></button>`).join('')}</div>`;
  function flowModal(ctx,title,body){
    const box=ctx.root?.querySelector('.kp-modal-body');
    const scroll=[];for(let el=box;el&&el!==ctx.root;el=el.parentElement)scroll.push(el);
    ctx.modal(title,`<div class="kp-trade-flow">${body}</div>`);
    scroll.forEach(el=>{el.scrollTop=0;});
    ctx.root?.querySelector('.kp-trade-flow [data-trade-heading]')?.focus({preventScroll:true});
  }
  const flowHeading=label=>`<h3 tabindex="-1" data-trade-heading>${label}</h3>`;
  function pickOwn(ctx){
    flowModal(ctx,'シール交換',`<small class="kp-trade-note">${esc(tradeFlow.name)}さんと1枚ずつ交換</small>${flowHeading('あなたが渡すシールを1枚選ぶ')}${picker(ctx,tradeFlow.mine,'trade-pick-own')}`);
  }
  function pickOther(ctx){
    const f=tradeFlow;
    const back=f.book?`<button type="button" class="kp-secondary" data-action="book-trade-back" data-offer="${esc(f.give.id)}">友だちを選び直す</button>`:'<button type="button" class="kp-secondary" data-action="trade-pick-own-back">渡すシールを選び直す</button>';
    flowModal(ctx,'シール交換',`<div class="kp-book-trade-offer">${tradeArt(ctx,f.give)}<div><small>あなたが渡す</small><b>${esc(tradeName(ctx,f.give))}</b></div></div>${flowHeading(esc(f.name)+'さんから受け取るシールを1枚選ぶ')}${f.theirs.length?picker(ctx,f.theirs,'trade-pick-other'):'<p>この友だちには交換できるシールがありません。</p>'}<div class="kp-trade-answer">${back}</div>`);
  }
  function closePick(ctx,button){
    const f=tradeFlow;
    if(!f||button.dataset.flow!==String(f.serial))return;
    const want=f.theirs.find(x=>(x.id||x.sticker_instance_id)===button.dataset.value);
    if(!f.give||!want)return;
    flowModal(ctx,'交換内容を確認',`${flowHeading(esc(f.name)+'さんに申し込む')}${compareTrade(ctx,[f.give],[want])}
     <form id="kpTradeCreateForm" data-friend="${esc(f.friend)}" data-book="${f.book}">
     <input type="hidden" name="offer_ids" value="${esc(f.give.id)}"><input type="hidden" name="want_ids" value="${esc(want.sticker_instance_id||want.id)}">
     <p class="kp-trade-note">相手がOKするまでは交換されません。</p><p class="kp-book-trade-error" role="alert"></p>
     <div class="kp-trade-answer"><button type="submit" class="kp-primary">交換を申し込む</button><button type="button" class="kp-secondary" data-action="trade-pick-other-back">選び直す</button></div></form>`);
  }
  async function chooseBookTradePartner(ctx,button){
    if(button.disabled)return;
    const run=++partnerSeq;
    button.disabled=true;const parent=button.closest('dialog');
    try{
      const {client,user}=await tradeSession();
      const instance=button.dataset.offer,friend=button.dataset.friend;
      const [mine,theirs]=await Promise.all([
        client.from('kp_user_stickers').select('id,sticker_key').eq('user_id',user.id).eq('id',instance).eq('is_favorite',false).is('locked_trade_id',null).maybeSingle(),
        client.rpc('kp_list_friend_stickers',{p_friend:friend})
      ]);
      if(run!==partnerSeq||(parent&&!parent.open)||!button.isConnected)return;
      if(mine.error||theirs.error)throw mine.error||theirs.error;
      if(!mine.data)throw Error('offered_sticker_unavailable');
      tradeFlow={serial:++flowSeq,friend,name:button.dataset.name,book:true,give:mine.data,theirs:theirs.data||[]};
      pickOther(ctx);
    }finally{button.disabled=false;}
  }
  async function openTrade(ctx,friendId,button){
    const current=snapshot,run=++partnerSeq;
    if(!current?.user||button.disabled)return;
    button.disabled=true;
    try{
      const [mineRes,theirsRes]=await Promise.all([
        current.client.from('kp_user_stickers').select('id,sticker_key').eq('user_id',current.user.id).eq('is_favorite',false).is('locked_trade_id',null),
        current.client.rpc('kp_list_friend_stickers',{p_friend:friendId})
      ]);
      if(run!==partnerSeq||!button.isConnected)return;
      if(mineRes.error||theirsRes.error)throw mineRes.error||theirsRes.error;
      const mine=mineRes.data||[],theirs=theirsRes.data||[];
      const name=friendName(friendId,current.profiles);
      if(!mine.length||!theirs.length){
        flowModal(ctx,'シール交換',`<p>${!mine.length?'あなたに交換できるシールがありません。':esc(name)+'さんに交換できるシールがありません。'}</p><p class="kp-trade-note">交換の返事を待っているシールや、お気に入りのシールは選べません。</p>`);return;
      }
      tradeFlow={serial:++flowSeq,friend:friendId,name,mine,theirs,book:false,give:null};
      pickOwn(ctx);
    }finally{button.disabled=false;}
  }
  function tradeGuide(ctx,index=0,source='book'){
    const page=Math.min(4,Math.max(0,Math.trunc(Number(index)||0)));
    const isCase=source==='case';
    const selectSource=(key,label)=>`<button type="button" class="kp-secondary" data-action="trade-guide" data-step="0" data-source="${key}" aria-pressed="${source===key}">${label}</button>`;
    const image=(key,version,width,height,alt)=>`<img class="kp-trade-guide-shot" src="./assets/guide/sticker-exchange-${key}-${version}.jpg" width="${width}" height="${height}" alt="${esc(alt)}">`;
    const bookView=`<div class="kp-trade-demo-tabs">${selectSource('book','貼ってあるシール')}${selectSource('case','ケースのシール')}</div>`+
      (isCase?image('case','301.806',708,312,'シールケース右上に「交換するシールを選ぶ」。その下にシールが並ぶ。'):
        image('book','301.806',708,542,'シールをタップすると、ページ下に「このシールを交換」が表示される。'));
    const pages=[
      ['渡すシールを選ぶ',isCase?'「交換するシールを選ぶ」を押してから、渡すシールをタップ。':'① 貼ってあるシールをタップ。② ページ下の「このシールを交換」を押す。',bookView],
      ['交換する友だちを選ぶ','上に渡すシールが表示されます。その下で交換相手をタップ。',image('friend','301.807',628,648,'渡すシールの下に友だち一覧があり、例ではアオイが緑色の枠で示されている。')],
      ['ほしいシールを1枚選ぶ','友だちのシールから、受け取りたい1枚をタップ。',image('want','301.807',628,720,'アオイから受け取れるシールが並び、例では犬のシールが緑色の枠で示されている。')],
      ['2枚を見比べて申し込む','左が渡すシール、右が受け取るシール。よければ「交換を申し込む」。',image('confirm','301.807',628,598,'交換内容を確認する画面。左に渡すシール、右に受け取るシール。下に「交換を申し込む」と「選び直す」。')],
      ['届いた交換に返事する','「友だち」→「交流」で受け取った申請を確認。よければ「この内容で交換する」。',image('accept','301.807',684,610,'届いた交換カード。自分が渡すシールと受け取るシールの下に「この内容で交換する」と「断る」。')]
    ];
    const [title,copy,example]=pages[page];
    const go=(step,label,style)=>`<button type="button" class="kp-${style}" data-action="trade-guide" data-step="${step}" data-source="${isCase?'case':'book'}">${label}</button>`;
    flowModal(ctx,'シール交換のやり方',`<div class="kp-trade-guide-meta"><b>画面例 ${page+1} / ${pages.length}</b><span>例では交換されません</span></div>${flowHeading(title)}<div class="kp-trade-demo is-book-screen">${example}</div><p class="kp-trade-guide-copy">${copy}</p><div class="kp-trade-answer kp-trade-guide-foot">${page<pages.length-1?go(page+1,'次の例を見る ›','primary'):'<button type="button" class="kp-primary" data-action="modal-close">閉じる</button>'}${page?go(page-1,'前の例','secondary'):''}</div>`);
    const step=ctx.root?.querySelector('.kp-trade-guide-meta');
    const dialog=step?.closest('dialog');
    if(dialog){
      dialog.scrollTop=0;
      requestAnimationFrame(()=>{if(step.isConnected&&dialog.open)dialog.scrollTop=0;});
    }
  }
  async function createTrade(ctx,form){
    const data=new FormData(form);const offers=data.getAll('offer_ids').map(String);const wants=data.getAll('want_ids').map(String);
    if(offers.length!==1||wants.length!==1){ctx.toast('渡すシールと受け取るシールを1枚ずつ選んでください。');return;}
    const fromBook=form.dataset.book==='true', submit=form.querySelector('[type="submit"],button:not([type])'), errorBox=form.querySelector('.kp-book-trade-error');
    if(form.dataset.submitting==='yes')return;
    form.dataset.submitting='yes';if(submit)submit.disabled=true;if(errorBox)errorBox.textContent='';
    try{
      const {client}=fromBook?await tradeSession():snapshot;
      const result=await client.rpc('kp_create_sticker_trade',{p_friend:form.dataset.friend,p_offer_ids:offers,p_want_ids:wants});
      if(result.error)throw result.error;
    }catch(error){
      if(!errorBox)throw error;
      errorBox.textContent=errText(error);
      return;
    }finally{delete form.dataset.submitting;if(submit)submit.disabled=false;}
    ctx.closeModal();
    tradeFlow=null;
    if(fromBook){ctx.state.bookReady=false;ctx.state.bookTradeChoosing=false;}
    activeTab='activity';
    ctx.toast('交換を申し込みました。友だちの「交流」で返事を確認できます。');
    await refresh(ctx);
  }
  async function replyTrade(ctx,id,accept,button){
    const row=snapshot?.trades.find(t=>t.id===id&&t.status==='pending'&&t.to_user===snapshot.user.id);
    if(!row||replies.has(id)||button.disabled)return;
    if(accept){
      const items=snapshot.tradeItems.filter(item=>item.trade_id===id);
      if(!items.some(x=>x.offered_by===row.from_user)||!items.some(x=>x.offered_by===row.to_user))return;
    }
    const buttons=[...button.closest('.kp-trade-answer').querySelectorAll('button:not(:disabled)')];
    const label=button.textContent;
    replies.add(id);buttons.forEach(b=>{b.disabled=true;});button.textContent=accept?'交換しています…':'処理しています…';
    try{
      const result=await snapshot.client.rpc('kp_reply_sticker_trade',{p_trade_id:id,p_accept:accept});
      if(result.error)throw result.error;
      if(result.data==='completed')ctx.state.bookReady=false;
      ctx.toast(result.data==='completed'?'交換できました。受け取ったシールはケースに入っています。':result.data==='declined'?'交換を断りました。':result.data==='expired'?'申請の期限が切れています。':'処理しました。');
      await refresh(ctx);
    }finally{replies.delete(id);button.textContent=label;buttons.forEach(b=>{b.disabled=false;});}
  }
  async function cancelTrade(ctx,id){
    const result=await snapshot.client.rpc('kp_cancel_sticker_trade',{p_trade_id:id});
    if(result.error)throw result.error;ctx.toast('交換申請を取り消しました。');await refresh(ctx);
  }
  window.KoepandaFeatures.friends=shell;
  window.KoepandaFeatures.friends.mount=mount;
  window.KoepandaFeatures.friends.openBookTrade=(ctx,id)=>safeAction(ctx,()=>beginBookTrade(ctx,id));
  window.KoepandaFeatures.friends.actions={
    'friends-retry':ctx=>safeAction(ctx,()=>refresh(ctx)),
    'friends-scan-qr':ctx=>safeAction(ctx,()=>openQrScanner(ctx)),
    'copy-friend-code':ctx=>safeAction(ctx,async()=>{
      const code=snapshot?.profile?.friend_code;if(!code)throw new Error('profile_missing');
      try{await navigator.clipboard.writeText(code);ctx.toast('自分のコードをコピーしました。メッセージに貼り付けて相手に送りましょう。');}
      catch(_){ctx.toast(`あなたの招待コード：${code}`);}
    }),
    account:()=>document.getElementById('kpAccountTrigger')?.click(),
    'friends-tab':(ctx,b)=>{activeTab=['friends','requests','activity'].includes(b.dataset.tab)?b.dataset.tab:'friends';ctx.render();},
    'profile-open':ctx=>openProfile(ctx),
    'avatar-select':(ctx,b)=>{const form=b.closest('form');if(!form||!AVATARS[b.dataset.avatar])return;form.elements.avatar_key.value=b.dataset.avatar;form.querySelectorAll('.kp-avatar-choice').forEach(choice=>{const selected=choice===b;choice.classList.toggle('is-selected',selected);choice.setAttribute('aria-pressed',String(selected));});},
    'greet-friend':(ctx,b)=>greet(ctx,b.dataset.id),
    'greeting-send':(ctx,b)=>safeAction(ctx,()=>sendGreeting(ctx,b)),
    'friend-response':(ctx,b)=>safeAction(ctx,async()=>{
      const result=await snapshot.client.rpc('kp_reply_friend',{p_request_id:b.dataset.id,p_accept:b.dataset.accept==='true'});
      if(result.error)throw result.error;ctx.toast(result.data==='accepted'?'友だちになりました。':'申請を断りました。');await refresh(ctx);
    }),
    'book-trade-friends':ctx=>{ctx.closeModal();activeTab='friends';ctx.setPage('friends');ctx.render();},
    'book-trade-partner':(ctx,b)=>safeAction(ctx,()=>chooseBookTradePartner(ctx,b)),
    'book-trade-back':(ctx,b)=>safeAction(ctx,()=>beginBookTrade(ctx,b.dataset.offer)),
    'trade-guide':(ctx,b)=>tradeGuide(ctx,b.dataset.step,b.dataset.source),
    'trade-inbox':ctx=>{activeTab='activity';ctx.setPage('friends');ctx.render();},
    'trade-open':(ctx,b)=>safeAction(ctx,()=>openTrade(ctx,b.dataset.id,b)),
    'trade-pick-own':(ctx,b)=>{const f=tradeFlow;if(!f?.mine||b.dataset.flow!==String(f.serial))return;f.give=f.mine.find(x=>x.id===b.dataset.value);if(f.give)pickOther(ctx);},
    'trade-pick-other':closePick,
    'trade-pick-own-back':ctx=>{if(tradeFlow?.mine)pickOwn(ctx);},
    'trade-pick-other-back':ctx=>{if(tradeFlow?.give)pickOther(ctx);},
    'trade-reply':(ctx,b)=>safeAction(ctx,()=>replyTrade(ctx,b.dataset.id,b.dataset.accept==='true',b)),
    'trade-cancel':(ctx,b)=>safeAction(ctx,()=>cancelTrade(ctx,b.dataset.id)),
    'greeting-read':(ctx,b)=>safeAction(ctx,()=>markGreetingRead(ctx,b.dataset.id))
  };
  window.KoepandaFeatures.friends.submit=(ctx,event)=>{
    const form=event.target;
    if(form.id==='kpFriendForm'){event.preventDefault();safeAction(ctx,()=>sendRequest(ctx,form));return true;}
    if(form.id==='kpFriendProfileForm'){event.preventDefault();safeAction(ctx,()=>updateProfile(ctx,form));return true;}
    if(form.id==='kpTradeCreateForm'){event.preventDefault();safeAction(ctx,()=>createTrade(ctx,form));return true;}
    return false;
  };
  window.KoepandaFeatures.friends.change=(ctx,event)=>{
    if(event.target.dataset.action!=='friend-privacy')return false;
    safeAction(ctx,()=>setPrivacy(ctx,event.target));return true;
  };
})();
