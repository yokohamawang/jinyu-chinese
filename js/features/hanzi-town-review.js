/* Town review lives in the existing course_progress.review_checks object.
 * Its practice rows are separate from graded test mistakes and test recovery. */
(()=>{
 'use strict';
 const first='pre4-u01-l01';
 const lessons={[first]:{ni:'你',hao:'好',xie:'谢'},'pre4-u01-l02':{bu:'不',ke:'客',qi:'气'},'pre4-u01-l03':{dui:'对',qi3:'起',zai:'再'},'pre4-u01-l04':{qi3:'起',zai:'再',jian:'见'}};
 const supports=id=>Object.hasOwn(lessons,id);
 function validate(e,id=first){
   const chars=supports(id)?lessons[id]:null;
   return !!chars&&!!e&&Object.hasOwn(chars,e.word)&&['listen','context'].includes(e.kind)&&
     (e.variant===0||e.kind==='context'&&e.variant===1)&&
     (e.action==='retry'||e.action==='miss'&&Object.hasOwn(chars,e.wrong)&&e.wrong!==e.word);
 }
 const same=(a,b)=>a.word===b.word&&a.kind===b.kind&&a.variant===b.variant;
 function apply(checks,e,now=new Date().toISOString(),id=first){
   if(!validate(e,id))return;
   const key='townMistakes:'+id,chars=lessons[id];
   const rows=Array.isArray(checks[key])?checks[key].map(row=>({...row})):[];
   let row=rows.find(r=>same(r,e));
   if(e.action==='miss'){
     if(!row){row={word:e.word,kind:e.kind,variant:e.variant,char:chars[e.word],correct:e.kind==='context'&&e.word==='xie'?'谢谢':chars[e.word],attempts:0,first_at:now};rows.push(row);}
     row.attempts=(Number(row.attempts)||0)+1;row.wrong=e.kind==='context'&&e.wrong==='xie'?'谢谢':chars[e.wrong];row.last_at=now;row.reviewed_at=null;
   }else if(row&&!row.reviewed_at){row.reviewed_at=now;}
   if(row)checks[key]=rows;
 }
 function pending(checks,id=first){
   if(!supports(id))return [];
   const key='townMistakes:'+id;
   return (Array.isArray(checks[key])?checks[key]:[]).filter(r=>!r.reviewed_at&&validate({...r,action:'retry'},id))
     .map(({word,kind,variant})=>({word,kind,variant}));
 }
 window.KP_HANZI_TOWN_REVIEW={supports,validate,apply,pending};
})();
