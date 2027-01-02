/* Pre-4 arcade route and mode metadata; no progress or grading mutation. */
(() => {
 'use strict';
 const regions=[
  ['hello',['u01','u02','extra-01','u06','extra-13']],
  ['daily',['u03','extra-02','u08','extra-04','extra-07','extra-08']],
  ['grammar',['u10','u11','particles','counters','prepositions','adverbs','extra-12']],
  ['town',['u05','extra-06','extra-16','extra-19']],
  ['out',['u07','extra-05','u04','extra-03','extra-18','extra-09']],
  ['talk',['u09','extra-10','extra-17','extra-11','extra-14','extra-15']]
 ];
 const types=[
  {id:'SNAKE',label:'ことばスネーク',short:'スネーク',icon:'🐼',desc:'小音を動かして、ことばの宝石を集めよう。'},
  {id:'JIGSAW',label:'ことばジグソー',short:'ジグソー',icon:'🧩',desc:'意味に合うピースで、絵を完成させよう。'},
  {id:'BUBBLE',label:'ことばバブル',short:'バブル',icon:'🫧',desc:'意味が合うことばにバブルを当てよう。'},
  {id:'CUBE',label:'ことばキューブ',short:'キューブ',icon:'🧊',desc:'ピースを回して意味とそろえよう。'},
  {id:'BLOCK',label:'ことばブロック',short:'ブロック',icon:'◆',desc:'意味と形を合わせ、ブロックの列を消そう。'},
  {id:'MATCH',label:'ことばタイル',short:'タイル',icon:'▦',desc:'意味・漢字・ピンインをそろえてタイルを消そう。'}
 ];
 const units=regions.flatMap(([_,ids])=>ids.map(id=>'pre4-'+id));
 function ordinal(unit,station){
  const i=units.indexOf(unit);
  if(i<0||!Number.isInteger(station)||station<1||station>(window.KP_PRE4_STATIONS?.[unit]?.length||0))return -1;
  return units.slice(0,i).reduce((n,id)=>n+(window.KP_PRE4_STATIONS?.[id]?.length||0),0)+station-1;
 }
 function mode(unit,station){const n=ordinal(unit,station);return n<0?null:types[n%types.length]}
 function href(unit,station){return './pre4-arcade.html?unit='+encodeURIComponent(unit)+'&station='+station+'&v=301.850'}
 function mapHref(unit,station){const region=regions.find(([_,ids])=>ids.includes(unit.slice(5)))?.[0];return region?'./pre4.html?stage='+region+'#'+unit+'-lesson-'+station:'./pre4.html'}
 function lessonHref(unit,station){return './pre4.html?unit='+encodeURIComponent(unit)+'&station='+station+'&v=301.850'}
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const theaterStations=new Set(["pre4-u01:1","pre4-u01:2","pre4-u01:4","pre4-u10:2","pre4-u02:1","pre4-u02:2","pre4-u02:3","pre4-extra-01:1","pre4-u03:1","pre4-u03:2","pre4-extra-02:1","pre4-extra-02:2","pre4-u04:1","pre4-u04:2","pre4-extra-09:1","pre4-extra-03:2","pre4-u05:2","pre4-u05:3","pre4-extra-16:1","pre4-extra-16:2","pre4-u05:1","pre4-extra-04:1","pre4-extra-04:2","pre4-extra-19:2","pre4-u06:1","pre4-u06:2","pre4-u11:1","pre4-extra-08:1","pre4-u07:1","pre4-u07:2","pre4-extra-05:1","pre4-extra-03:1","pre4-u08:1","pre4-u08:2","pre4-extra-07:1","pre4-extra-12:2","pre4-u09:1","pre4-u09:2","pre4-extra-10:2","pre4-extra-17:2","pre4-extra-13:1","pre4-extra-13:2","pre4-extra-14:1","pre4-extra-15:1","pre4-u11:3","pre4-extra-06:1","pre4-extra-11:1","pre4-extra-19:1","pre4-extra-18:1","pre4-extra-12:1","pre4-extra-12:3","pre4-extra-15:2","pre4-particles:4","pre4-particles:5","pre4-particles:6","pre4-counters:4","pre4-counters:5","pre4-counters:6","pre4-prepositions:4","pre4-prepositions:5","pre4-prepositions:6","pre4-adverbs:2","pre4-adverbs:5","pre4-adverbs:6","pre4-u01:3","pre4-extra-01:2","pre4-u06:3","pre4-u06:4","pre4-u03:3","pre4-u03:4","pre4-u03:5","pre4-u03:6","pre4-u03:7","pre4-u04:3","pre4-u07:3","pre4-u08:3","pre4-u01:5","pre4-u01:6","pre4-u01:7","pre4-u02:4","pre4-u02:5","pre4-u02:6","pre4-u03:8","pre4-u03:9","pre4-u03:10","pre4-u03:11","pre4-extra-01:3","pre4-extra-01:4","pre4-u06:5","pre4-extra-13:4","pre4-extra-13:6","pre4-extra-13:9","pre4-extra-13:10","pre4-extra-13:3","pre4-extra-13:5","pre4-extra-13:7","pre4-extra-13:8","pre4-extra-13:11","pre4-extra-02:3","pre4-extra-02:4","pre4-u08:4","pre4-extra-04:3","pre4-extra-04:4","pre4-extra-07:2","pre4-extra-07:3","pre4-extra-07:4","pre4-extra-08:2","pre4-extra-08:3","pre4-u10:1","pre4-u10:3","pre4-u10:4","pre4-u10:5","pre4-u10:6","pre4-u11:2","pre4-u11:4","pre4-u11:5","pre4-particles:1","pre4-particles:2","pre4-particles:3","pre4-particles:7","pre4-counters:1","pre4-counters:2","pre4-counters:3","pre4-counters:7","pre4-counters:8","pre4-counters:9","pre4-counters:10","pre4-counters:11","pre4-counters:12","pre4-counters:13","pre4-counters:14","pre4-counters:15","pre4-counters:16","pre4-counters:17","pre4-counters:18","pre4-counters:19","pre4-prepositions:1","pre4-prepositions:2","pre4-prepositions:3","pre4-prepositions:7","pre4-prepositions:8","pre4-adverbs:1","pre4-adverbs:3","pre4-adverbs:4","pre4-adverbs:7","pre4-adverbs:8","pre4-adverbs:9","pre4-adverbs:10","pre4-extra-12:4","pre4-extra-12:5","pre4-extra-12:6","pre4-u05:4","pre4-extra-06:2","pre4-extra-06:3","pre4-extra-16:3","pre4-extra-16:4","pre4-extra-19:3","pre4-extra-19:4","pre4-u07:4","pre4-extra-05:2","pre4-extra-05:3","pre4-extra-05:4","pre4-u04:4","pre4-extra-03:3","pre4-extra-03:4","pre4-extra-18:2","pre4-extra-18:3","pre4-extra-18:4","pre4-extra-18:5","pre4-extra-09:2","pre4-extra-09:3","pre4-extra-09:4","pre4-u09:3","pre4-u09:4","pre4-extra-10:1","pre4-extra-10:3","pre4-extra-10:4","pre4-extra-17:1","pre4-extra-17:3","pre4-extra-17:4","pre4-extra-11:2","pre4-extra-11:3","pre4-extra-11:4","pre4-extra-14:2","pre4-extra-14:3","pre4-extra-14:4","pre4-extra-15:3","pre4-extra-15:4"]);
 function theaterEntry(unit,station,prominent=false){if(!theaterStations.has(unit+':'+station))return '';const id='p-'+unit.slice(5)+'-'+station;const url='./pre4-theater.html?scene='+encodeURIComponent(id)+'&amp;unit='+encodeURIComponent(unit)+'&amp;station='+station+'&amp;v=301.931';if(prominent)return '<nav class="kp-theater-launch kp-theater-launch--lesson" aria-label="実用会話の練習"><a class="kp-theater-card"  href="'+url+'"><span class="kp-theater-icon" aria-hidden="true">🎬</span><span class="kp-theater-text"><strong>この課の場面練習</strong><small>基礎会話 · 文法・実践ミッション</small></span><span class="kp-theater-arrow" aria-hidden="true">›</span></a></nav>';return '<a class="p4-arcade-entry p4-theater-entry" href="'+url+'"><span aria-hidden="true">🎬</span><span>この課の場面 <b>会話練習</b></span><span aria-hidden="true">›</span></a>';}

 function entry(unit,station,includeTheater=true){
  const t=mode(unit,station);if(!t)return '';
  return '<a class="p4-arcade-entry p4-arcade-entry-'+t.id.toLowerCase()+'" href="'+esc(href(unit,station))+'" aria-label="'+esc(t.label+'でことばを練習')+'"><span aria-hidden="true">'+esc(t.icon)+'</span><span>ことばゲーム <b>'+esc(t.short)+'</b></span><span aria-hidden="true">›</span></a>'+(includeTheater?theaterEntry(unit,station):'');
 }
 window.KP_PRE4_ARCADE_MENU=Object.freeze({types,units,ordinal,mode,href,mapHref,lessonHref,entry,theaterEntry});
})();
