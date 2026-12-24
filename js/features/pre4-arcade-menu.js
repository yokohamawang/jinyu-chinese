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
 function entry(unit,station){
  const t=mode(unit,station);if(!t)return '';
  return '<a class="p4-arcade-entry p4-arcade-entry-'+t.id.toLowerCase()+'" href="'+esc(href(unit,station))+'" aria-label="'+esc(t.label+'でことばを練習')+'"><span aria-hidden="true">'+esc(t.icon)+'</span><span>ことばゲーム <b>'+esc(t.short)+'</b></span><span aria-hidden="true">›</span></a>';
 }
 window.KP_PRE4_ARCADE_MENU=Object.freeze({types,units,ordinal,mode,href,mapHref,lessonHref,entry});
})();
