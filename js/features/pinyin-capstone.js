/* P18 game lifecycle. The final assessment and its results stay in the assessment module. */
(function(){
  'use strict';
  let frame=null, due=[], owner=null, examFocus=[];
  function send(payload){if(frame)frame.contentWindow?.postMessage(payload,location.origin);}
  function details(rows){return [...new Set([...rows.map(x=>x.item_key),...due])].filter(k=>typeof k==='string'&&k.startsWith('pinyin:')).slice(0,36).flatMap(key=>{const q=window.KP_PINYIN_REVIEW?.questionForKey?.(key);return q?[[key,q]]:[]});}
  function close(){if(frame)frame.remove();frame=null;due=[];owner=null;examFocus=[];}
  function open(){
    const focus=examFocus;close();examFocus=focus;const host=document.getElementById('kidsIslandReviewLesson');if(!host)return;
    frame=document.createElement('iframe');
    frame.title='ピンイン総合ミッション';frame.className='kp-capstone-frame';
    frame.setAttribute('allow','autoplay');frame.src='./games/pinyin-capstone/index.html?v=301.551';
    host.appendChild(frame);
  }
  async function getSession(){
    const c=await window.KP_ACCOUNT_API?.getClient?.();
    if(!c)return null;
    const result=await c.auth.getSession();if(result.error)throw result.error;
    return result.data?.session?.user?.id||null;
  }
  // Only the active, same-origin capstone iframe receives this account's review rows.
  window.addEventListener('message',async function(event){
    if(event.origin!==location.origin||!frame||event.source!==frame.contentWindow)return;
    const active=frame,data=event.data;
    if(!data||typeof data!=='object')return;
    if(data.type==='kp-capstone-height'&&Number.isFinite(data.height)&&data.height>=160&&data.height<=1800){
      const height=(Math.ceil(data.height)+1)+'px';
      if(frame.style.height!==height)frame.style.height=height;
    }else if(data.type==='kp-capstone-ready'){
      if(examFocus.length)send({type:'kp-capstone-exam-focus',skills:examFocus});
      try{
        const user=await getSession();
        const rows=user?await window.KP_ACCOUNT_API.getPracticeReviewQueue('pinyin-listening',{recentFirst:true}):[];
        if(active!==frame)return;
        if(await getSession()!==user||active!==frame)return;
        owner=user;send({type:'kp-capstone-history',signedIn:!!user,available:Array.isArray(rows),rows:rows||[],due,legacy:details(rows||[])});
      }catch(_error){if(active===frame)send({type:'kp-capstone-history',signedIn:false,available:false,rows:[],due});}
    }else if(data.type==='kp-capstone-result'&&owner&&Array.isArray(data.results)){
      const user=owner;
      for(const item of data.results.slice(0,24)){
        if(!item||typeof item.correct!=='boolean'||typeof item.key!=='string'||!(/^(?:capstone:[a-z0-9-]{2,45}|pinyin:[\p{L}ü]{1,12}:[\p{L}ü]{1,12})$/u).test(item.key))continue;
        try{if(await getSession()!==user)return;const saved=await window.KP_ACCOUNT_API.recordPracticeAttempt(item.key,'pinyin-listening',item.correct);if(!saved)throw new Error('save_failed');}
        catch(_error){if(active===frame)send({type:'kp-capstone-sync-error'});return;}
      }
      if(active===frame)send({type:'kp-capstone-synced'});
    }
  });
  window.addEventListener('koepandaP18Reset',open);
  window.addEventListener('koepandaP18Stop',close);
  window.addEventListener('koepandaP18ExamFocus',event=>{
    if(!frame||!Array.isArray(event.detail))return;
    examFocus=[...new Set(event.detail.filter(k=>typeof k==='string'&&/^[a-z][a-z0-9-]{1,30}$/.test(k)))].slice(0,12);
    send({type:'kp-capstone-exam-focus',skills:examFocus});
  });
  window.addEventListener('koepandaPinyinDueReview',function(event){
    if(!frame||!Array.isArray(event.detail))return;
    due=event.detail.slice(0,10).filter(x=>x?.question?.answer&&x.choice).map(x=>'pinyin:'+x.question.answer+':'+x.choice);
    send({type:'kp-capstone-due',due,legacy:details([])});
  });
  window.addEventListener('kp-auth-state-changed',function(event){
    if(frame&&owner!==(event.detail?.user?.id||null))open();
  });
})();
