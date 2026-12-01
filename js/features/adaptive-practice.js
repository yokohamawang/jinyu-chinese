/* Shared adaptive selection. No new persistence or UI; course adapters own the bank and renderer. */
(function(root){
 'use strict';
 const time=v=>Number.isFinite(Date.parse(v))?Date.parse(v):0;
 function rank(a,b){return Number(b.wrong_count||0)-Number(a.wrong_count||0)||time(b.last_seen_at)-time(a.last_seen_at)||String(a.item_key).localeCompare(String(b.item_key));}
 function select({fixed=[],rows=[],previous=[],eligible=()=>true,variants=()=>[],key=x=>x,limit=3}){
   const seen=new Set(fixed.map(key)),prior=new Set(previous.map(key)),out=[];
   const put=x=>{if(x==null||out.length>=limit)return;const id=key(x);if(!id||seen.has(id)||!eligible(id))return;seen.add(id);out.push(x);};
   // A mistake remains eligible until mastery; a single correct answer is not enough.
   const wrong=rows.filter(r=>r.wrong_count>0&&!r.mastered_at&&eligible(r.item_key)).sort((a,b)=>Number(prior.has(b.item_key))-Number(prior.has(a.item_key))||rank(a,b));
   // Prefer a validated different exercise over memorizing the previous answer.
   for(const row of wrong){for(const variant of variants(row.item_key)){put(variant);if(out.length>=limit)break;}put(row.item_key);if(out.length>=limit)break;}
   for(const item of previous)put(key(item));
   return out;
 }
 async function rows(course){try{const r=await root.KP_ACCOUNT_API?.getPracticeReviewQueue(course,{includeMastered:true,recentFirst:true});return Array.isArray(r)?r:[];}catch(e){console.warn('[KoePanda] adaptive review unavailable',e);return [];}}
 root.KP_ADAPTIVE_PRACTICE=Object.freeze({select,rows});
})(typeof window!=='undefined'?window:globalThis);
