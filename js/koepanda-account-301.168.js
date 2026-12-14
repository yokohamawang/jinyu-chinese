/* 10.108.301.168 — isolated Supabase account and read-only cloud record view.
   Existing lesson flows and local progress keys are intentionally untouched. */
(function () {
  'use strict';

  var config = window.KP_CLOUD_CONFIG || {};
  var clientPromise = null;
  var client = null;
  var currentUser = null;
  var activeTab = 'signin';
  var dialog;
  var trigger;
  var content;
  var status;
  var renderVersion = 0;
  var recoveryUserId = null;
  var incomingHash = new URLSearchParams(window.location.hash.slice(1));
  var incomingQuery = new URLSearchParams(window.location.search);
  var resetRoute = incomingQuery.get('reset-password') === '1';
  var resetRequest = resetRoute;
  var returnType = incomingHash.get('type') || incomingQuery.get('type');
  var recoveryLinkOpened = returnType === 'recovery' || (resetRoute && !returnType);
  var incomingRecoveryToken = recoveryLinkOpened ? (incomingHash.get('access_token') || incomingQuery.get('access_token')) : null;
  var incomingRecoveryCode = recoveryLinkOpened && (incomingQuery.has('code') || incomingHash.has('code'));
  var tryingRecovery = Boolean(incomingRecoveryToken || incomingRecoveryCode);
  var emailLinkExpired = [incomingHash, incomingQuery].some(function (p) { return p.get('error_code') === 'otp_expired'; });
  var expiredLinkMessage = 'メールのリンクは期限切れか、すでに使用されています。パスワード再設定メールをもう一度送信してください。';

  function configured() {
    return Boolean(config.url && config.publishableKey);
  }

  function getClient() {
    if (!clientPromise) {
      clientPromise = (async function () {
        if (!configured()) return null;
        var module = await import('https://esm.sh/@supabase/supabase-js@2');
        client = module.createClient(config.url, config.publishableKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
        });
        return client;
      })();
    }
    return clientPromise;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setStatus(message, kind) {
    if (!status) return;
    status.textContent = message || '';
    status.dataset.kind = kind || 'info';
    if (message && dialog.open) {
      var bounds = status.getBoundingClientRect();
      var panel = dialog.getBoundingClientRect();
      if (bounds.top < panel.top || bounds.bottom > panel.bottom) {
        status.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }

  function friendlyError(error) {
    var message = String(error && (error.message || error) || '');
    if (/Invalid login credentials/i.test(message)) return 'メールアドレスまたはパスワードを確認してください。';
    if (/already registered|User already registered/i.test(message)) return 'このメールアドレスは登録済みです。ログインしてください。';
    if (/Password should be|password.*(characters|length)/i.test(message)) return 'パスワードは8文字以上で入力してください。';
    if (/Email not confirmed/i.test(message)) return '確認メールのリンクを開いてからログインしてください。';
    if (/Failed to fetch|NetworkError/i.test(message)) return '通信できませんでした。接続とSupabase設定を確認してください。';
    return '処理に失敗しました。入力内容とSupabase設定を確認してください。';
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function makeTrigger() {
    var home = document.getElementById('kpFeatureRoot');
    if (!home || document.getElementById('kpAccountTrigger')) return;
    trigger = el('button', 'kp-account-trigger', 'ログインして学習記録を見る');
    trigger.id = 'kpAccountTrigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', openDialog);
    home.insertAdjacentElement('afterend', trigger);
  }

  function createDialog() {
    if (dialog) return;
    dialog = el('dialog', 'kp-account-dialog');
    dialog.id = 'kpAccountDialog';
    dialog.setAttribute('aria-labelledby', 'kpAccountTitle');
    var shell = el('section', 'kp-account-shell');
    var header = el('header', 'kp-account-header');
    var titleWrap = el('div');
    titleWrap.append(el('p', 'kp-account-eyebrow', 'KOEPANDA ACCOUNT'));
    var heading = el('h2', '', '学習記録');
    heading.id = 'kpAccountTitle';
    titleWrap.append(heading);
    var close = el('button', 'kp-account-close', '閉じる');
    close.type = 'button';
    close.setAttribute('aria-label', '閉じる');
    close.addEventListener('click', function () { dialog.close(); });
    header.append(titleWrap, close);
    content = el('div', 'kp-account-content');
    status = el('p', 'kp-account-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    shell.append(header, content, status);
    dialog.append(shell);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    document.body.append(dialog);
  }

  function openDialog() {
    createDialog();
    render();
    if (!dialog.open) dialog.showModal();
    if (configured()) refreshSession();
  }

  function addLabel(form, labelText, input) {
    var wrap = el('label', 'kp-account-field');
    wrap.append(el('span', '', labelText), input);
    form.append(wrap);
  }

  function input(type, name, autocomplete, placeholder) {
    var field = document.createElement('input');
    field.type = type;
    field.name = name;
    field.autocomplete = autocomplete;
    field.placeholder = placeholder || '';
    field.required = type !== 'text';
    if (type === 'password') field.minLength = 8;
    return field;
  }

  function renderAuth() {
    renderVersion += 1;
    clear(content);
    var form = el('form', 'kp-account-form');
    form.noValidate = true;
    form.append(el('p', 'kp-account-empty', '登録はメールアドレスとパスワードだけ。本名・住所・電話番号などは不要です。ゲストでは学習記録とシール帳を利用できません。'));
    if (activeTab === 'signup') {
      var name = input('text', 'display_name', 'name', '例：パンダ');
      name.required = false;
      addLabel(form, '表示名（任意）', name);
    }
    addLabel(form, 'メールアドレス', input('email', 'email', 'email', 'name@example.com'));
    addLabel(form, 'パスワード（8文字以上）', input('password', 'password', activeTab === 'signup' ? 'new-password' : 'current-password'));
    var submit = el('button', 'kp-account-primary', activeTab === 'signup' ? 'アカウントを作成' : 'ログイン');
    submit.type = 'submit';
    var switcher = el('button', 'kp-account-link', activeTab === 'signup' ? 'すでに登録済みの方はこちら' : '初めての方はこちらから登録');
    switcher.type = 'button';
    switcher.addEventListener('click', function () {
      activeTab = activeTab === 'signup' ? 'signin' : 'signup';
      setStatus('');
      renderAuth();
    });
    form.append(status, submit, switcher);
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var email = String(data.get('email') || '').trim();
      var password = String(data.get('password') || '');
      if (!email || form.elements.email.validity.typeMismatch) {
        setStatus('メールアドレスを正しく入力してください。', 'error');
        return;
      }
      if (password.length < 8) {
        setStatus('パスワードは8文字以上で入力してください。', 'error');
        return;
      }
      setStatus(activeTab === 'signup' ? 'アカウントを作成しています…' : 'ログインしています…');
      submit.disabled = true;
      try {
        var c = await getClient();
        if (!c) throw new Error('cloud_not_configured');
        var result = activeTab === 'signup'
          ? await c.auth.signUp({
              email: email,
              password: password,
              options: { emailRedirectTo: window.location.origin, data: { display_name: String(data.get('display_name') || '').trim(), timezone: 'Asia/Tokyo' } }
            })
          : await c.auth.signInWithPassword({ email: email, password: password });
        if (result.error) throw result.error;
        if (activeTab === 'signup' && result.data && result.data.user && !result.data.session) {
          activeTab = 'signin';
          renderAuth();
          setStatus('確認メールを送信しました。メール内のリンクを開いてからログインしてください。', 'success');
          return;
        }
        currentUser = result.data.user || null;
        if (trigger) trigger.textContent = '学習記録を開く';
        window.dispatchEvent(new CustomEvent('kp-auth-state-changed', { detail: { user: currentUser } }));
        if (dialog && dialog.open) dialog.close();
        setStatus('ログインしました。', 'success');
      } catch (error) {
        if (activeTab === 'signup' && (['user_already_exists','email_exists'].includes(error?.code) || /already registered/i.test(String(error?.message)))) {
          activeTab = 'signin';
          resetRequest = true;
          renderResetRequest(email);
          setStatus('同じメールアドレスでパスワードの再設定ができます。', 'info');
        } else setStatus(friendlyError(error), 'error');
      } finally {
        submit.disabled = false;
      }
    });
    content.append(form);
    var reset = el('button', 'kp-account-link kp-account-reset', 'パスワードを忘れた場合');
    reset.type = 'button';
    reset.addEventListener('click', function () {
      resetRequest = true;
      renderResetRequest(form.elements.email.value.trim());
    });
    form.insertBefore(reset, status);
    if (!configured()) {
      setStatus('SupabaseのProject URLと公開用キーを設定すると利用できます。', 'error');
    }
  }

  function statCard(label, value) {
    var card = el('div', 'kp-account-stat');
    card.append(el('span', '', label), el('strong', '', String(value)));
    return card;
  }

  function listSection(title, rows, formatter, emptyText) {
    var section = el('section', 'kp-account-list-section');
    section.append(el('h3', '', title));
    if (!rows || !rows.length) {
      section.append(el('p', 'kp-account-empty', emptyText));
      return section;
    }
    var list = el('ul', 'kp-account-list');
    rows.forEach(function (row) {
      var item = el('li', '', formatter(row));
      list.append(item);
    });
    section.append(list);
    return section;
  }

  function renderAccount() {
    content.after(status);
    var requestVersion = ++renderVersion;
    clear(content);
    if (!currentUser) { renderAuth(); return; }
    var top = el('div', 'kp-account-user');
    top.append(el('p', 'kp-account-greeting', 'ログイン中'));
    top.append(el('strong', '', currentUser.email || ''));
    content.append(top);
    var loading = el('p', 'kp-account-loading', '学習記録を読み込んでいます…');
    content.append(loading);
    loadAccountData().then(function (result) {
      if (requestVersion !== renderVersion || result.userId !== (currentUser && currentUser.id)) return;
      loading.remove();
      var profileName = result.profile && result.profile.display_name || currentUser.user_metadata && currentUser.user_metadata.display_name || '学習者';
      top.insertBefore(el('h3', '', profileName), top.firstChild);
      var profileForm = el('form', 'kp-account-profile-form');
      var profileInput = input('text', 'display_name', 'nickname', '表示名');
      profileInput.required = false;
      profileInput.value = result.profile && result.profile.display_name || '';
      addLabel(profileForm, '表示名を変更', profileInput);
      var saveProfile = el('button', 'kp-account-secondary', '表示名を保存');
      saveProfile.type = 'submit';
      profileForm.append(saveProfile);
      profileForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        var displayName = profileInput.value.trim().slice(0, 60);
        if (!displayName) { setStatus('表示名を入力してください。', 'error'); return; }
        saveProfile.disabled = true;
        setStatus('表示名を保存しています…');
        try {
          var c = await getClient();
          var saved = await c.from('profiles').update({ display_name: displayName }).eq('user_id', currentUser.id).select('user_id').maybeSingle();
          if (saved.error) throw saved.error;
          if (!saved.data) throw new Error('profile_not_found');
          top.querySelector('h3').textContent = displayName;
          setStatus('表示名を保存しました。', 'success');
        } catch (error) { setStatus(friendlyError(error), 'error'); }
        finally { saveProfile.disabled = false; }
      });
      content.insertBefore(profileForm, top.nextSibling);
      var stats = el('div', 'kp-account-stats');
      stats.append(statCard('学習日数', result.dayCount), statCard('修了した単元', result.completedCount), statCard('ごほうび', result.rewardCount));
      content.insertBefore(stats, profileForm.nextSibling);
      content.append(listSection('最近の学習', result.progress.slice(0, 6), function (row) {
        return row.course_id + ' / ' + row.unit_id + '　' + (row.status === 'completed' ? '修了' : '学習中') + (row.score != null && row.total ? '　' + row.score + '/' + row.total : '');
      }, '学習記録はまだありません。'), listSection('ごほうび', result.rewards.slice(0, 6), function (row) {
        return row.reward_id + '　' + new Date(row.earned_at).toLocaleDateString('ja-JP');
      }, '獲得したごほうびはまだありません。'));
      setStatus('このアカウントの記録を表示しています。', 'success');
    }).catch(function (error) {
      if (requestVersion !== renderVersion) return;
      loading.textContent = friendlyError(error);
      setStatus('記録を読み込めませんでした。データベースのRLSと列名を確認してください。', 'error');
    });
    var signout = el('button', 'kp-account-secondary', 'ログアウト');
    signout.type = 'button';
    signout.addEventListener('click', async function () {
      try {
        var c = await getClient();
        var result = await c.auth.signOut();
        if (result.error) throw result.error;
        currentUser = null;
        if (trigger) trigger.textContent = 'ログインして学習記録を見る';
        window.dispatchEvent(new CustomEvent('kp-auth-state-changed', { detail: { user: null } }));
        activeTab = 'signin';
        setStatus('ログアウトしました。', 'success');
        renderAuth();
      } catch (error) { setStatus(friendlyError(error), 'error'); }
    });
    content.append(signout);
  }

  async function loadAccountData() {
    var c = await getClient();
    var user = currentUser;
    if (!c || !user) throw new Error('sign_in_required');
    var results = await Promise.all([
      c.from('profiles').select('display_name,timezone').eq('user_id', user.id).maybeSingle(),
      c.from('learning_days').select('study_date', { count: 'exact', head: true }).eq('user_id', user.id),
      c.from('course_progress').select('unit_id', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'completed'),
      c.from('course_progress').select('course_id,unit_id,status,score,total,updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(30),
      c.from('earned_rewards').select('reward_id', { count: 'exact', head: true }).eq('user_id', user.id),
      c.from('earned_rewards').select('reward_id,earned_at').eq('user_id', user.id).order('earned_at', { ascending: false }).limit(30)
    ]);
    var failed = results.find(function (item) { return item.error; });
    if (failed) throw failed.error;
    return { userId: user.id, profile: results[0].data, dayCount: results[1].count || 0, completedCount: results[2].count || 0, progress: results[3].data || [], rewardCount: results[4].count || 0, rewards: results[5].data || [] };
  }

  function updateSessionUser(session) {
    var previousId = currentUser && currentUser.id;
    currentUser = session && session.user || null;
    if (dialog && dialog.open && previousId !== (currentUser && currentUser.id)) {
      render();
    }
  }

  async function refreshSession() {
    try {
      var c = await getClient();
      if (!c) return;
      var result = await c.auth.getSession();
      if (result.error) throw result.error;
      updateSessionUser(result.data.session);
      if (currentUser && trigger) trigger.textContent = '学習記録を開く';
      else if (trigger) trigger.textContent = 'ログインして学習記録を見る';
    } catch (error) {
      if (dialog && dialog.open) setStatus(friendlyError(error), 'error');
    }
  }

  window.KP_ACCOUNT_API = {
    open: openDialog,
    getClient: getClient,
    getSession: async function () {
      var c = await getClient();
      if (!c) return null;
      var result = await c.auth.getSession();
      if (result.error) throw result.error;
      return result.data.session || null;
    },
    recordLearningCompletion: async function (source, unitId) {
      var now = new Date(), day = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
      try {
        if (typeof window.completeDailyGoal === 'function') window.completeDailyGoal();
        else {
          var state = JSON.parse(localStorage.getItem('toneCoachDailyGoalV1') || '{}');
          var days = Array.isArray(state.days) ? state.days.filter(function(d){return /^\d{4}-\d{2}-\d{2}$/.test(d);}) : [];
          if(state.lastDay && !days.includes(state.lastDay))days.push(state.lastDay);
          if(state.lastDay !== day){
            var previous = new Date(now); previous.setDate(now.getDate()-1);
            var yesterday = previous.getFullYear()+'-'+String(previous.getMonth()+1).padStart(2,'0')+'-'+String(previous.getDate()).padStart(2,'0');
            state.streak = state.lastDay === yesterday ? (Number(state.streak)||0)+1 : 1;
            state.best = Math.max(Number(state.best)||0,state.streak);state.lastDay=day;
          }
          state.days=Array.from(new Set(days.concat(day))).sort().slice(-30);
          localStorage.setItem('toneCoachDailyGoalV1',JSON.stringify(state));
        }
        window.dispatchEvent(new CustomEvent('kp-learning-activity-recorded',{detail:{day:day,source:source,unitId:unitId}}));
      } catch(error) { console.warn('[Koepanda] local completion unavailable:',error); }
      try {
        var c=await getClient();if(!c)return false;
        var session=await c.auth.getSession();if(session.error)throw session.error;
        var user=session.data.session&&session.data.session.user;if(!user)return false;
        var result=await c.from('learning_days').insert({user_id:user.id,study_date:day,source:'completed_practice'});
        if(result.error&&result.error.code!=='23505')throw result.error;
        return true;
      } catch(error) { console.warn('[Koepanda] completion sync unavailable:',error);return false; }
    },
    recordPracticeAttempt: async function (itemKey, courseKey, isCorrect) {
      var c = await getClient();
      if (!c) return false;
      var sessionResult = await c.auth.getSession();
      if (sessionResult.error) throw sessionResult.error;
      if (!sessionResult.data.session) return false;
      var result = await c.rpc('kp_record_practice_attempt', {
        p_item_key: String(itemKey),
        p_course_key: String(courseKey),
        p_correct: Boolean(isCorrect)
      });
      if (result.error) throw result.error;
      window.dispatchEvent(new CustomEvent('kp-practice-state-changed'));
      return true;
    },
    getPracticeReviewQueue: async function (courseKey, options) {
      var c = await getClient();
      if (!c) return null;
      var sessionResult = await c.auth.getSession();
      if (sessionResult.error) throw sessionResult.error;
      if (!sessionResult.data.session) return null;
      var query = c.from('kp_item_mastery')
        .select('item_key,course_key,correct_streak,wrong_count,interval_days,due_at,last_seen_at,mastered_at')
        .order(options?.recentFirst ? 'last_seen_at' : 'due_at', { ascending: !options?.recentFirst })
        .limit(options?.recentFirst ? 500 : 100);
      if (!options?.includeMastered) query = query.is('mastered_at', null);
      if (courseKey) query = query.eq('course_key', String(courseKey));
      if (options?.excludeCourse) query = query.neq('course_key', options.excludeCourse);
      if (options?.dueOnly) query = query.lte('due_at', new Date().toISOString());
      var result = await query;
      if (result.error) throw result.error;
      return result.data || [];
    }
  };

  function renderResetRequest(previousEmail) {
    ++renderVersion;
    content.after(status);
    setStatus('');
    clear(content);
    document.getElementById('kpAccountTitle').textContent = 'パスワードの再設定';
    var form = el('form', 'kp-account-form kp-account-reset-request');
    form.append(el('p', 'kp-account-empty', '登録に使ったメールアドレスを入力してください。すでに使っているアドレスで再設定できます。'));
    var email = input('email', 'email', 'email', 'name@example.com');
    email.value = previousEmail || '';
    addLabel(form, 'メールアドレス', email);
    var send = el('button', 'kp-account-primary', '再設定メールを送る');
    send.type = 'submit';
    var back = el('button', 'kp-account-link', 'ログインに戻る');
    back.type = 'button';
    back.addEventListener('click', function () {
      if (resetRoute) {
        var url = new URL(window.location.href);
        url.searchParams.delete('reset-password');
        history.replaceState(null, '', url.pathname + url.search);
        resetRoute = false;
      }
      resetRequest = false;
      setStatus('');
      render();
    });
    form.append(send, back);
    content.append(form);
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!email.value.trim() || !email.validity.valid || send.disabled) return;
      send.disabled = true;
      setStatus('再設定メールを送信しています…');
      try {
        var c = await getClient();
        if (!c) throw new Error('cloud_not_configured');
        var redirect = new URL('/?reset-password=1', window.location.origin);
        var result = await c.auth.resetPasswordForEmail(email.value.trim(), { redirectTo: redirect.href });
        if (result.error) throw result.error;
        setStatus('メールが届いたら、最新のメールにあるリンクを開いてください。届かない場合は迷惑メールも確認してください。', 'success');
      } catch (error) {
        setStatus(error && (error.status === 429 || error.code === 'over_email_send_rate_limit') ?
          '送信回数の上限に達しました。少し待ってから、もう一度お試しください。' : friendlyError(error), 'error');
      } finally { send.disabled = false; }
    });
  }

  function openVerifiedRecovery(session) {
    if (!session?.user?.id || !tryingRecovery || recoveryUserId) return false;
    tryingRecovery = false;
    incomingRecoveryToken = null;
    recoveryUserId = session.user.id;
    updateSessionUser(session);
    setStatus('');
    render();
    if (!dialog.open) dialog.showModal();
    return true;
  }

  function renderRecovery() {
    var expectedUserId = recoveryUserId;
    ++renderVersion;
    content.after(status);
    clear(content);
    var form = el('form', 'kp-account-form kp-account-recovery');
    form.noValidate = true;
    form.append(el('p', 'kp-account-empty', '新しいパスワードを2回入力してください。学習記録やシールはそのまま使えます。'));
    var password = input('password', 'new_password', 'new-password');
    var confirmation = input('password', 'confirm_password', 'new-password');
    addLabel(form, '新しいパスワード（8文字以上）', password);
    addLabel(form, '新しいパスワード（確認）', confirmation);
    var save = el('button', 'kp-account-primary', '新しいパスワードを保存');
    save.type = 'submit';
    form.append(save);
    content.append(form);
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (save.disabled || !expectedUserId || expectedUserId !== recoveryUserId) return;
      if (password.value.length < 8) {
        setStatus('パスワードは8文字以上で入力してください。', 'error');
        password.focus();
        return;
      }
      if (password.value !== confirmation.value) {
        setStatus('2回入力したパスワードが一致していません。', 'error');
        confirmation.focus();
        return;
      }
      var newPassword = password.value;
      save.disabled = true;
      setStatus('新しいパスワードを保存しています…');
      try {
        var c = await getClient();
        var authState = await c.auth.getSession();
        if (authState.error || authState.data.session?.user?.id !== expectedUserId || recoveryUserId !== expectedUserId) {
          recoveryUserId = null;
          render();
          setStatus(expiredLinkMessage, 'error');
          return;
        }
        var result = await c.auth.updateUser({ password: newPassword });
        if (result.error) throw result.error;
        password.value = confirmation.value = '';
        recoveryUserId = null;
        resetRequest = resetRoute = false;
        var url = new URL(window.location.href);
        url.searchParams.delete('reset-password');
        history.replaceState(null, '', url.pathname + url.search);
        render();
        setStatus('');
        var notice = el('p', 'kp-account-empty kp-account-recovery-success', 'パスワードを変更しました。このまま学習を続けられます。');
        notice.setAttribute('role', 'status');
        content.prepend(notice);
      } catch (error) {
        setStatus(error?.code === 'same_password' ? '以前と異なるパスワードを入力してください。' : friendlyError(error), 'error');
      } finally { save.disabled = false; }
    });
  }

  function render() {
    var isRecovery = recoveryUserId && recoveryUserId === currentUser?.id;
    document.getElementById('kpAccountTitle').textContent = isRecovery ? 'パスワードの再設定' : '学習記録';
    if (isRecovery) renderRecovery();
    else if (resetRequest) renderResetRequest();
    else if (currentUser) renderAccount();
    else renderAuth();
  }

  function boot() {
    makeTrigger();
    createDialog();
    if (configured()) {
      getClient().then(function (c) {
        if (!c) return;
        c.auth.onAuthStateChange(function (event, session) {
          var wasRecovery = recoveryUserId;
          if (wasRecovery && session?.user?.id !== wasRecovery) recoveryUserId = null;
          if (event !== 'PASSWORD_RECOVERY' || !openVerifiedRecovery(session)) updateSessionUser(session);
          if (wasRecovery && !recoveryUserId && dialog.open) setStatus(expiredLinkMessage, 'error');
          window.dispatchEvent(new CustomEvent('kp-auth-state-changed', { detail: { user: currentUser } }));
          if (trigger) trigger.textContent = currentUser ? '学習記録を開く' : 'ログインして学習記録を見る';
        });
        return c.auth.getSession().then(async function (result) {
          var session = result.data?.session;
          if (!recoveryUserId) updateSessionUser(session);
          if (currentUser && trigger) trigger.textContent = '学習記録を開く';
          // Confirm the URL session even if an SDK init notification arrived before subscription.
          if (!recoveryUserId && session?.access_token && session.access_token === incomingRecoveryToken) {
            var verified = await c.auth.getUser(incomingRecoveryToken);
            if (!verified.error && verified.data?.user?.id === session.user?.id) openVerifiedRecovery(session);
          }
          if (!recoveryUserId && (resetRoute || emailLinkExpired || tryingRecovery)) {
            resetRequest = true;
            render();
            if (!dialog.open) dialog.showModal();
            if (emailLinkExpired || tryingRecovery) setStatus(expiredLinkMessage, 'error');
          }
        });
      }).catch(function () {
        if (trigger) trigger.textContent = 'アカウント設定を確認';
        if (resetRoute || tryingRecovery || emailLinkExpired) {
          resetRequest = true;
          render();
          if (!dialog.open) dialog.showModal();
          setStatus('通信できませんでした。接続を確認してから、もう一度リンクを開いてください。', 'error');
        }
      });
    }
  }

  window.KPCloud = window.KPCloud || {};
  window.KPCloud.configured = configured;
  window.KPCloud.client = getClient;
  window.KPCloud.loadAccountData = loadAccountData;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
