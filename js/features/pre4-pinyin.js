(()=>{'use strict';
 const map=window.KP_PRE4_PINYIN_DATA||{}, preferred=new Set(window.KP_PRE4_PINYIN_PREFERRED||[]);
 const han=c=>/^\p{Script=Han}$/u.test(c), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const chinese=s=>{s=String(s??'');return /\p{Script=Han}/u.test(s)&&!/[ぁ-ゟ゠-ヿ]/u.test(s)&&Array.from(s).filter(han).every(c=>map[c]);};
 function pairs(text){
  const a=Array.from(String(text??'')), out=[];
  for(let i=0;i<a.length;){
   if(!han(a[i])){out.push({c:a[i++],p:null});continue;}
   let word='';
   for(let n=Math.min(8,a.length-i);n>0;n--){const w=a.slice(i,i+n).join('');if(map[w]&&map[w].length===n){word=w;break;}}
   if(!word){out.push({c:a[i++],p:null});continue;}
   Array.from(word).forEach((c,j)=>out.push({c,p:map[word][j]}));i+=word.length;
  }
  // Resolve reviewed readings in context before 一 / 不 sandhi. Never replace
  // standalone polyphonic characters in the shared dictionary.
  const before=i=>a[i-1]||'';
  const after=(i,n)=>a.slice(i+1,i+1+n).join('');
  for(let i=0;i<out.length;i++){
   const x=out[i], prev=before(i), next=after(i,1);
   if(x.c==='行'&&next==='李')x.p='háng';
   if(x.c==='假'&&prev==='放')x.p='jià';
   if(x.c==='空'&&(prev==='有'||prev==='没'))x.p='kòng';
   if(x.c==='只'&&/[一二两三四五六七八九十百千万零几哪这那]/.test(prev)&&/[猫鸟手]/.test(next))x.p='zhī';
   if(x.c==='过'&&(prev==='通'||prev==='不'||next==='来'||next==='去'||next==='河'||
      after(i,2)==='生日'||after(i,3)==='这条河'||(!han(prev)&&after(i,2)==='几天')))x.p='guò';
  }
  // 一 / 不 before another tone: show the spoken reading in connected speech.
  const tone=p=>/[āēīōūǖ]/.test(p)?1:/[áéíóúǘ]/.test(p)?2:/[ǎěǐǒǔǚ]/.test(p)?3:/[àèìòùǜ]/.test(p)?4:0;
  for(let i=0;i<out.length-1;i++){
   const x=out[i],y=out[i+1],t=tone(y.p||'');
   if(x.c==='不'&&x.p==='bù'&&t===4)x.p='bú';
   if(x.c==='一'&&x.p==='yī'&&t&&out[i-1]?.c!=='第'&&!/[一二三四五六七八九十百千万零]/.test(y.c)&&!(a[i-2]==='星'&&a[i-1]==='期'))x.p=t===4?'yí':'yì';
  }
  return out;
 }
 function html(text,aligned){return (aligned||pairs(text)).map(({c,p})=>p!==null?`<span class="pre4-ruby" lang="zh-CN" data-hanzi="${esc(c)}"><span class="pre4-syllable" aria-hidden="true">${esc(p)||'&#160;'}</span><span class="pre4-hanzi">${esc(c)}</span></span>`:(/[，。！？、；：,.!?;:]/.test(c)?`<span class="pre4-punct">${esc(c)}</span>`:esc(c))).join('');}
 // Mixed Japanese/Chinese targets are separated by an ideographic space in the station data.
 function target(text){const s=String(text??'');if(chinese(s))return html(s);const pos=s.lastIndexOf('　');if(pos>=0&&chinese(s.slice(pos+1)))return esc(s.slice(0,pos))+'<span class="pre4-target-zh">'+html(s.slice(pos+1))+'</span>';return esc(s);}
 // Single-character options need the lesson context that the sentence normally
 // supplies. Keep 只 as zhǐ in adverb use and in unrelated questions.
 function questionPairs(text,q){
  const key=q?.reviewKey||'';
  const classifier=/^pre4-prep:station:(?:pre4-counters:(?:5|13):gap|pre4-extra-16:3:cloze-[012])$/.test(key);
  return text==='只'&&classifier?[{c:'只',p:'zhī'}]:pairs(text);
 }
 function choice(text,q){return chinese(text)?html(text,questionPairs(text,q)):esc(text);}
 // Never infer Japanese kanji readings from the Chinese dictionary. Only annotate explicitly Chinese full fields / quoted phrases known from course data.
 function explanation(text,q){return String(text??'').split('\n').map(line=>{
  if(chinese(line))return html(line);
  const i=line.indexOf('　');if(i>0&&chinese(line.slice(0,i)))return html(line.slice(0,i))+'　'+esc(line.slice(i+1));
  const j=line.indexOf('：');if(j>=0&&/^(あなたの答え|正しい順番|正しい答え|正しい簡体字|正解)$/.test(line.slice(0,j))&&chinese(line.slice(j+1)))return esc(line.slice(0,j+1))+choice(line.slice(j+1),q);
  return esc(line).replace(/「([^」]+)」/g,(all,w,offset)=>{
   if(!preferred.has(w))return all;
   const classifier=w==='只'&&line.slice(0,offset).endsWith('猫は')&&line.includes('量詞');
   return '「'+html(w,classifier?[{c:'只',p:'zhī'}]:null)+'」';
  });
 }).join('<br>');}
 window.KP_PRE4_PINYIN={pairs,html,chinese,target,choice,explanation,questionPairs};
})();
