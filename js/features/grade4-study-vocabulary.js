'use strict';
(()=>{
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const g4Ruby=(text,hint)=>window.KP_GRADE4_PINYIN?.rubyHTML(text,hint)??escape(text);
function lessonWords(words,tip,fixedSource){
 return '<hr><section class="g4-study-vocab" aria-labelledby="g4-study-vocab-title">'+
 '<h2 id="g4-study-vocab-title">会話に出てきたことば <small>'+words.length+'項目</small></h2><dl>'+
 words.map(([zh,py,ja,audio])=>'<div><dt><span lang="zh-Hans" data-g4-reading="'+escape(py??'')+'">'+g4Ruby(zh,py)+'</span></dt><dd>'+escape(ja)+'</dd>'+
 (audio?'<button type="button" class="g4-study-word-audio" data-act="word-say-'+encodeURIComponent(zh)+'"'+
  (fixedSource?' data-fixed-file="'+escape(fixedSource(audio))+'" data-icon-only data-resume-label="▶"':'')+
  ' aria-label="'+escape(zh)+'の発音を聞く">▶</button>':'')+'</div>').join('')+
 '</dl><p class="g4-study-word-status" data-course-audio-status role="status"></p><p class="g4-vocab-tip">'+escape(tip)+'</p></section>';
}
window.KP_GRADE4_STUDY_VOCAB=Object.freeze({render:lessonWords});
})();
