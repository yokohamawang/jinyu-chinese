/* Shared, display-only pinyin for the Grade 4 routes. Answer inputs and audio are untouched. */
(() => {
 'use strict';
 const html=document.documentElement, engine=window.pinyinPro;
 const key='koepanda.grade4.pinyin';
 const button=document.querySelector('[data-g4-pinyin-switch]');
 if(!button||!engine)return;
 const han=/\p{Script=Han}/u;
 const chinese=/^[\p{Script=Han}\d\p{Punctuation}\s＋＿]+$/u;
 let enabled=true;
 try{enabled=localStorage.getItem(key)!=='off';}catch(_){}
 const explicit=new Map([['哪儿','nǎr'],['这儿','zhèr'],['那儿','nàr'],['点儿','diǎnr'],['玩儿','wánr'],
  ['同班','tóngbān'],['旁边','pángbiān'],['老师','lǎoshī'],['眼镜','yǎnjìng'],['门口','ménkǒu'],
  ['地图','dìtú'],['图书馆','túshūguǎn'],['小林','Xiǎo Lín'],['小王','Xiǎo Wáng'],['小音','Xiǎoyīn'],['王老师','Wáng lǎoshī'],
  ['认识','rènshi'],['里面','lǐmiàn'],['便宜','piányi'],['时候','shíhou'],['学生','xuésheng'],['睡觉','shuìjiào'],
  ['什么','shénme'],['东西','dōngxi'],['行李','xíngli'],['得','de']]);
 const phrases=[...explicit.keys()].filter(s=>s.length>1).sort((a,b)=>b.length-a.length);
 const er=new Set(['哪儿','这儿','那儿','点儿','玩儿','会儿','块儿','事儿']);
 function read(raw){
   if(explicit.has(raw))return explicit.get(raw);
   const data=engine.pinyin(raw,{type:'array',toneSandhi:false});
   const chars=[...raw], groups=[];
   for(let i=0;i<chars.length;){
     const tail=chars.slice(i).join('');
     const erhua=[...er].find(x=>tail.startsWith(x));
     const phrase=erhua||phrases.find(x=>tail.startsWith(x));
     if(phrase&&(phrase!=='东西'||!tail.startsWith('东西南北'))){
       groups.push(explicit.get(phrase)||data[i]+'r');i+=[...phrase].length;continue;
     }
     const c=chars[i];
     groups.push(han.test(c)?data[i]:c);i++;
   }
   return groups.join(' ').replace(/ +([，。！？、；：,.!?;:)）])/g,'$1').replace(/([（(]) +/g,'$1');
 }
 function set(){
   html.dataset.g4Pinyin=enabled?'on':'off';
   button.setAttribute('aria-pressed',String(enabled));
   const status=button.querySelector('small');
   if(status)status.textContent=enabled?'オン':'オフ';
 }
 button.addEventListener('click',()=>{
   enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off');}catch(_){}
   set();
 });
 set();
 const selector='.g4-cn,[data-g4-chinese],#g4slots button,#g4bank button,#g4write [lang^="zh"],[lang="zh-Hans"],[lang="zh-CN"],.chinese-line,#slots button,.kp-lookup-dialog h2';
 const decorate=(node,s,provided)=>{
   if(!s||!han.test(s)||node.closest('[data-g4-native-pinyin],[data-g4-py-muted]')||node.matches('textarea,input')||node.querySelector('rt,.g4-pinyin-note,[data-g4-chinese],[lang^="zh"]'))return;
   const note=document.createElement('span');
   note.className='g4-pinyin-note';note.lang='zh-Latn-pinyin';note.setAttribute('aria-hidden','true');
   note.textContent=provided||read(s);
   // Keep sentence reading outside the lookup target: its text is also used by the audio player and dictionary.
   if(node.matches('.pre4-lookup-sentence')){
     let next=node.nextElementSibling;
     if(next?.classList.contains('g4-pinyin-note')){next.textContent=note.textContent;return;}
     node.after(note);
   }else node.append(note);
 };
 const autoText=(node)=>{
   if(!node.matches(selector)||node.classList.contains('g4-pinyin-note')||node.closest('[aria-hidden="true"],[data-g4-native-pinyin],[data-g4-py-muted]'))return;
   if(node.querySelector('.g4-pinyin-note,rt'))return;
   const raw=node.dataset.g4Chinese||node.textContent.trim();
   if(!chinese.test(raw))return;
   decorate(node,raw,node.dataset.g4Reading);
 };
 function scan(root){
   if(root.nodeType!==1)return;
   autoText(root);root.querySelectorAll(selector).forEach(autoText);
 }
 scan(document.body);
 const observer=new MutationObserver(records=>{
   const roots=new Set();
   for(const m of records){
     if(m.target.nodeType===1&&m.target.matches(selector))roots.add(m.target);
     for(const n of m.addedNodes)if(n.nodeType===1&&!n.classList.contains('g4-pinyin-note'))roots.add(n);
   }
   roots.forEach(scan);
 });
 observer.observe(document.body,{childList:true,subtree:true});
 window.KP_GRADE4_PINYIN={read,scan,decorate};
})();
