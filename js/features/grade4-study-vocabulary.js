'use strict';
(()=>{
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const g4Ruby=(text,hint)=>window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)??escape(text);
const supplementary=Object.freeze({"2":{"姐姐":"g4-lesson-2-vocab-1-301.816.mp3","老师":"g4-lesson-2-vocab-2-301.816.mp3","那个":"g4-lesson-2-vocab-3-301.816.mp3","眼镜":"g4-lesson-2-vocab-4-301.816.mp3","戴眼镜":"g4-lesson-2-vocab-5-301.816.mp3","就是":"g4-lesson-2-vocab-6-301.816.mp3"},"5":{"走路":"g4-lesson-5-vocab-1-301.816.mp3","学校":"g4-lesson-5-vocab-2-301.816.mp3","下雨":"g4-lesson-5-vocab-3-301.816.mp3","时候":"g4-lesson-5-vocab-4-301.816.mp3","坐":"g4-lesson-5-vocab-5-301.816.mp3","公共汽车":"g4-lesson-5-vocab-6-301.816.mp3"},"6":{"妈妈":"g4-lesson-6-vocab-1-301.816.mp3","做饭":"g4-lesson-6-vocab-2-301.816.mp3","等":"g4-lesson-6-vocab-3-301.816.mp3","一下":"g4-lesson-6-vocab-4-301.816.mp3","叫":"g4-lesson-6-vocab-5-301.816.mp3"},"7":{"吃饭":"g4-lesson-7-vocab-1-301.816.mp3","还没":"g4-lesson-7-vocab-2-301.816.mp3","先":"g4-lesson-7-vocab-3-301.816.mp3","喝":"g4-lesson-7-vocab-4-301.816.mp3","点儿":"g4-lesson-7-vocab-5-301.816.mp3","水":"g4-lesson-7-vocab-6-301.816.mp3"},"8":{"星期六":"g4-lesson-8-vocab-1-301.816.mp3","上午":"g4-lesson-8-vocab-2-301.816.mp3","有课":"g4-lesson-8-vocab-3-301.816.mp3","那就":"g4-lesson-8-vocab-4-301.816.mp3","改到":"g4-lesson-8-vocab-5-301.816.mp3","下午":"g4-lesson-8-vocab-6-301.816.mp3","两点":"g4-lesson-8-vocab-7-301.816.mp3"}});
function lessonWords(words,tip,fixedSource,lessonNumber){
 return '<hr><section class="g4-study-vocab" aria-labelledby="g4-study-vocab-title">'+
 '<h2 id="g4-study-vocab-title">会話に出てきたことば <small>'+words.length+'項目</small></h2><dl>'+
 words.map(([zh,py,ja,audio])=>{
 const fixed=audio&&fixedSource?fixedSource(audio):supplementary[lessonNumber]?.[zh];
 return '<div><dt><span lang="zh-Hans" data-g4-reading="'+escape(py??'')+'">'+g4Ruby(zh,py)+'</span></dt><dd>'+escape(ja)+'</dd>'+
 (audio||fixed?'<button type="button" class="g4-study-word-audio" data-act="word-say-'+encodeURIComponent(zh)+'"'+
  (fixed?' data-fixed-file="'+escape(fixed)+'" data-icon-only data-resume-label="▶"':'')+
  ' aria-label="'+escape(zh)+'の発音を聞く">▶</button>':'')+'</div>';}).join('')+
 '</dl><p class="g4-study-word-status" data-course-audio-status role="status"></p><p class="g4-vocab-tip">'+escape(tip)+'</p></section>';
}
window.KP_GRADE4_STUDY_VOCAB=Object.freeze({render:lessonWords});
})();
