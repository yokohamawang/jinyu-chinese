/* Shared standalone lesson result presentation, independent of network writes. */
(()=>{'use strict';
 function present({root,score,total,rewardScore=score,rewardTotal=total,activityKey,completion,reward=true}){
   const card=root.querySelector('.ps-finish-card,.g4-card');if(!card||card.dataset.kpCompletion)return;
   card.dataset.kpCompletion='1';
   const summary=document.createElement('p');summary.className='kp-practice-summary';summary.textContent=`正解 ${score}問 · 不正解 ${Math.max(0,total-score)}問 · 正答率 ${Math.round(score/Math.max(1,total)*100)}%`;
   card.querySelector('h2')?.after(summary);
   if(rewardTotal!==total){const base=document.createElement('p');base.textContent=`レッスン本編 ${rewardScore} / ${rewardTotal}問（おさらいは合格判定に含みません）`;summary.after(base);}
   const button=document.createElement('button');button.type='button';button.className='kp-practice-celebrate';button.textContent='🎉 お祝いを見る';summary.after(button);
   let shown=false,claimed=false,musicPlayed=false;
   const pose=score===total?'cheer':score*5>=total*4?'heart':'try-again';
   function open(){if(shown||!card.isConnected)return;shown=true;
     const dialog=document.createElement('dialog');dialog.className='kp-practice-celebration';dialog.setAttribute('aria-label','学習完了のお祝い');
     dialog.innerHTML='<div class="kp-practice-celebration-inner"><div class="kp-practice-stars" aria-hidden="true">✦　✨　✦</div><img src="./assets/brand/xiaoyin-results/'+pose+'.webp" alt="小音"><h2>よくがんばったね！</h2><p>レッスンおつかれさま！</p><button type="button" data-continue>結果に戻る</button>'+(reward?'<button type="button" data-reward>ごほうびを見る</button>':'')+'</div>';
     document.body.append(dialog);
     const close=()=>{window.KoepandaRewardReveal?.stopCompletionClip?.();dialog.close();dialog.remove();shown=false;};
     dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
     dialog.querySelector('[data-continue]').onclick=close;
     const rb=dialog.querySelector('[data-reward]');if(rb){rb.disabled=claimed;rb.onclick=()=>{if(claimed)return;claimed=true;close();window.KPStandaloneReward?.show({activityKey,score:rewardScore,total:rewardTotal});};}
     if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
     if(reward&&!musicPlayed){musicPlayed=true;try{window.KoepandaRewardReveal?.playCompletionFanfare?.();}catch{}}
   }
   button.onclick=open;setTimeout(open,900);
   Promise.resolve(completion).catch(error=>console.warn('[Koepanda] completion sync:',error));
 }
 window.KP_PRACTICE_COMPLETE={present};
})();
