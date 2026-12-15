(() => {
  'use strict';
  const guestKey = 'koepanda.lesson-passes.v1';
  function testMode() {
    try {
      return typeof window.koepandaDevUnlockEnabled === 'function'
        ? Boolean(window.koepandaDevUnlockEnabled())
        : localStorage.getItem('koepandaDevUnlock12') === '1';
    } catch (_) { return false; }
  }
  async function load(course) {
    const preview = testMode() && (course === 'pre4-lessons' || course === 'grade4-lessons');
    const client = await window.KP_ACCOUNT_API.getClient();
    const session = client && await client.auth.getSession();
    if (session?.error) throw session.error;
    const user = session?.data.session?.user;
    const guestPasses = () => JSON.parse(sessionStorage.getItem(guestKey) || '{}');
    let passed;
    if (user) {
      const result = await client.from('course_progress').select('unit_id')
        .eq('user_id', user.id).eq('course_id', course).eq('status', 'completed');
      if (result.error) throw result.error;
      passed = new Set(result.data.map(row => row.unit_id));
    } else {
      passed = new Set(guestPasses()[course] || []);
    }
    const key = (chapter, number) => chapter + '/' + number;
    function unlocked(chapter, number) {
      if (!Number.isInteger(number) || number < 1) return false;
      if (preview || passed.has(key(chapter, number))) return true;
      for (let i = 1; i < number; i++) if (!passed.has(key(chapter, i))) return false;
      return true;
    }
    async function finish(chapter, number, score, total) {
      if (!unlocked(chapter, number) || !total) throw Error('課時を確認できませんでした。');
      if (preview) return 'テストモード：学習記録には保存されません。';
      const id = key(chapter, number);
      if (passed.has(id)) return '合格済みです。いつでも復習できます。';
      const minimum = Math.ceil(total * 0.8);
      if (score < minimum) return '合格は' + total + '問中' + minimum + '問です。レッスンからもう一度挑戦しましょう。';
      const now = new Date().toISOString();
      if (user) {
        const result = await client.from('course_progress').upsert({
          user_id:user.id, course_id:course, unit_id:id, status:'completed',
          score,total, completed_at:now, updated_at:now
        }, {onConflict:'user_id,course_id,unit_id',ignoreDuplicates:false});
        if (result.error) throw result.error;
      } else {
        const records = guestPasses();
        records[course] = [...new Set([...(records[course] || []), id])];
        sessionStorage.setItem(guestKey, JSON.stringify(records));
      }
      passed.add(id);
      return '合格！ 学習ルートで進み具合を確認できます。';
    }
    return {unlocked,finish,preview,localPracticeScope:preview?'':user?.id||'',done:(chapter,number)=>passed.has(key(chapter,number))};
  }
  window.KP_LESSON_UNLOCK = {load};
  window.addEventListener('pageshow',event=>{if(event.persisted) location.reload();});
})();
