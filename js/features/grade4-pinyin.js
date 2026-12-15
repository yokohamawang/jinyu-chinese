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
  ['同班','tóngbān'],['一起','yìqǐ'],['一下','yíxià'],['旁边','pángbiān'],['老师','lǎoshī'],['眼镜','yǎnjìng'],['门口','ménkǒu'],
  ['地图','dìtú'],['图书馆','túshūguǎn'],['小林','Xiǎo Lín'],['小王','Xiǎo Wáng'],['小音','Xiǎoyīn'],['王老师','Wáng lǎoshī'],
  ['认识','rènshi'],['里面','lǐmiàn'],['便宜','piányi'],['时候','shíhou'],['学生','xuésheng'],['睡觉','shuìjiào'],
  ['什么','shénme'],['东西','dōngxi'],['行李','xíngli'],['小狗','xiǎogǒu'],['沙发','shāfā'],['车票','chēpiào'],['姐姐','jiějie']]);
 const erhua=new Set(['哪儿','这儿','那儿','点儿','玩儿','会儿','块儿','事儿']);
 function syllables(raw,provided){
   const chars=[...raw];
   const result=engine.pinyin(raw,{type:'array',toneSandhi:false});
   const authored=provided?.trim().split(/\s+/);
   if(authored?.length===chars.length)return authored;
   if(chars.length===1&&provided)return [provided];
   for(let i=1;i<chars.length;i++){
     if(erhua.has(chars[i-1]+chars[i]))result[i]='r';
     const word=chars[i-1]+chars[i];
     if(word==='一起'||(word==='一点'&&chars[i+1]==='儿'))result[i-1]='yì';
     else if(word==='一下'||word==='一共')result[i-1]='yí';
   }
   return result;
 }
 function rubyUnits(raw,provided){
   const tones=syllables(raw,provided), glyphs=[...raw], units=[];
   for(let i=0;i<glyphs.length;i++){
     const pair=glyphs[i]+(glyphs[i+1]||'');
     if(erhua.has(pair)){
       const reading=explicit.get(pair)||(tones[i]||'').replace(/r$/,'')+'r';
       units.push([pair,reading]);i++;
     }else units.push([glyphs[i],tones[i]]);
   }
   return units;
 }
 const read=raw=>explicit.get(raw)||rubyUnits(raw).map(([,reading])=>reading).join(' ');
 function rubyFragment(raw,provided){
   const frag=document.createDocumentFragment();
   rubyUnits(raw,provided).forEach(([glyph,reading])=>{
     if(!han.test(glyph)||!reading||reading===glyph){
       const plain=document.createElement('span');plain.dataset.hanzi=glyph;plain.textContent=glyph;frag.append(plain);
       return;
     }
     const ruby=document.createElement('ruby');ruby.className='g4-ruby';ruby.dataset.hanzi=glyph;
     if(erhua.has(glyph))ruby.classList.add('g4-erhua');
     const base=document.createElement('span');base.className='g4-ruby-hanzi';base.textContent=glyph;
     const rt=document.createElement('rt');rt.className='g4-ruby-pinyin';rt.lang='zh-Latn-pinyin';
     rt.textContent=reading;rt.setAttribute('aria-hidden','true');
     ruby.append(base,rt);frag.append(ruby);
   });
   return frag;
 }
 function rubyHTML(raw,provided){
   const box=document.createElement('span');
   box.append(rubyFragment(raw,provided));return box.innerHTML;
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
 const selector='.g4-cn,[data-g4-chinese],#g4slots button,#g4bank button,#g4write [lang^="zh"],[lang="zh-Hans"],[lang="zh-CN"],.chinese-line,#slots button';
 const decorate=(node,raw,provided)=>{
   if(!raw||!han.test(raw)||node.closest('[data-g4-native-pinyin],[data-g4-py-muted]')||node.matches('textarea,input')||node.querySelector('rt,.g4-ruby,[data-g4-chinese],[lang^="zh"]'))return;
   // Shared lookup can decorate before this observer. Keep its buttons and segment full sentences first.
   if(node.matches('.pre4-lookup-sentence')&&node.dataset.lookupReady){
     const tones=syllables(raw,provided);
     const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
     const texts=[];for(let n=walker.nextNode();n;n=walker.nextNode())texts.push(n);
     let cursor=0;
     for(const n of texts){
       const count=[...n.data].length, part=n.data;
       if(han.test(part))n.replaceWith(rubyFragment(part,tones.slice(cursor,cursor+count).join(' ')));
       cursor+=count;
     }
     return;
   }
   const prefix=node.hasAttribute('data-g4-chinese')?node.textContent.match(/^[○×]\s*/)?.[0]||'':'';
   node.replaceChildren(prefix,rubyFragment(raw,provided));
 };
 function autoText(node){
   if(!node.matches(selector)||node.closest('[aria-hidden="true"],[data-g4-native-pinyin],[data-g4-py-muted],.kp-lookup-dialog'))return;
   if(node.querySelector('rt,.g4-ruby'))return;
   const raw=node.dataset.g4Chinese||node.dataset.g4Raw||node.textContent.trim();
   if(!chinese.test(raw))return;
   decorate(node,raw,node.dataset.g4Reading);
 }
 function scan(root){
   if(root.nodeType!==1)return;
   autoText(root);root.querySelectorAll(selector).forEach(autoText);
 }
 scan(document.body);
 const observer=new MutationObserver(records=>{
   const roots=new Set();
   for(const m of records){
     if(m.target.nodeType===1&&m.target.matches(selector))roots.add(m.target);
     for(const n of m.addedNodes)if(n.nodeType===1&&!n.classList.contains('g4-ruby'))roots.add(n);
   }
   roots.forEach(scan);
 });
 observer.observe(document.body,{childList:true,subtree:true});
 window.KP_GRADE4_PINYIN={read,scan,decorate,rubyHTML};
})();
