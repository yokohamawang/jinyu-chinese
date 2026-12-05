const roots={final:'recorded/final',initial:'recorded/initial',whole:'recorded/whole',two:'p16',three:'p17-merged'};
const clip=(dir,key)=>'../../assets/audio/'+roots[dir]+'/'+key+'.wav';
const toneNames=['第一声','第二声','第三声','第四声'];
const tone=(v,t,cons)=>({id:v+t,kind:'tone',focus:'tone-'+(t===2||t===3?'23':'14'),audio:clip('final',v+t),target:cons,answer:toneNames[t-1],choices:toneNames,note:toneNames[t-1]+'の音の動きを確かめよう。'});
const contrast=(kind,dir,a,b,aLabel=a,bLabel=b)=>[
  {id:dir+'-'+a,kind,focus:dir+'-'+a+'-'+b,audio:clip(dir,a),answer:aLabel,choices:[aLabel,bLabel],other:clip(dir,b),note:aLabel+' と '+bLabel+' を聞き比べよう。'},
  {id:dir+'-'+b,kind,focus:dir+'-'+a+'-'+b,audio:clip(dir,b),answer:bLabel,choices:[bLabel,aLabel],other:clip(dir,a),note:bLabel+' と '+aLabel+' を聞き比べよう。'}
];
const build=(kind,key,parts,alts,target,focus)=>({id:key,kind,focus,audio:clip(kind,key),target,parts,alts,note:parts.join(' ＋ ')+' → '+target});
const phrase=(id,focus,prompt,answer,choices,note)=>({id,kind:'speech',focus,prompt,answer,choices,note});
export const kinds=['tone','sound','two','three','whole','speech'];
export const titles={tone:'極光・四声',sound:'音の分岐線',two:'二拼ドック',three:'三拼ドック',whole:'音節ゲート',speech:'軽声・連読'};
export const bank=[
 ...Object.entries({a:'āáǎà',o:'ōóǒò',e:'ēéěè',i:'īíǐì',u:'ūúǔù',v:'ǖǘǚǜ'}).flatMap(([v,marks])=>[...marks].map((p,j)=>tone(v,j+1,p))),
 ...contrast('sound','initial','b','p'),...contrast('sound','initial','z','zh'),
 ...contrast('sound','final','an','ang'),...contrast('sound','final','in','ing'),...contrast('sound','final','ai','ei'),
 ...[
  ['bo1',['b','o'],[['p','m'],['e','a']],'bō'],
  ['po1',['p','o'],[['b','m'],['e','a']],'pō'],
  ['mo1',['m','o'],[['f','p'],['e','a']],'mō'],
  ['fo1',['f','o'],[['m','p'],['e','a']],'fō']
 ].map(v=>build('two',...v,'two-onset')),
 build('three','gua',['g','u','a'],[['k','h'],['i','ü'],['o','ang']],'guā','three-medial'),
 build('three','huo',['h','u','o'],[['k','g'],['i','ü'],['a','e']],'huǒ','three-medial'),
 build('three','jia',['j','i','a'],[['q','x'],['u','ü'],['ou','ao']],'jiā','three-medial'),
 build('three','qiao',['q','i','ao'],[['j','x'],['u','ü'],['an','ang']],'qiáo','three-final'),
 ...contrast('whole','whole','yin','ying','yīn','yīng'),...contrast('whole','whole','zhi','zi','zhī','zì'),
 ...contrast('whole','whole','chi','ci','chī','cì'),...contrast('whole','whole','shi','si','shī','sī'),
 ...contrast('whole','whole','yue','ye','yuē','yē'),...contrast('whole','whole','yu','wu','yú','wū'),
 ...contrast('whole','whole','yuan','yun','yuān','yūn'),...contrast('whole','whole','yi','ri','yī','rì'),
 phrase('mama','neutral','「妈妈」māma：後ろの ma は？','軽声',['第一声','第四声','軽声'],'後ろの ma は軽声。ピンインでは声調記号を付けない。'),
 phrase('baba','neutral','「爸爸」bàba：後ろの ba は？','軽声',['第三声','軽声','第四声'],'前の bà に短く軽く続く。高さを固定した「第五声」ではない。'),
 phrase('nihao','sandhi','「你好」nǐ hǎo：続けて言うと、最初の音は？','第二声に近い',['そのまま第三声','第二声に近い','軽声になる'],'第三声が続くと、前の音は第二声に近くなる。つづりは nǐ hǎo のまま。'),
 phrase('henhao','sandhi','「很好」hěn hǎo：書くときの声調記号は？','hěn hǎo',['hén hǎo','hěn hǎo','hěn hào'],'発音では前が上がっても、表記は hěn hǎo。')
];
const moreInitial=[['m','f'],['d','t'],['n','l'],['g','k'],['k','h'],['j','q'],['q','x'],['ch','c'],['sh','s'],['r','l']];
const moreFinal=[['a','o'],['e','i'],['u','v','u','ü'],['ao','ou'],['iu','ui'],['ie','ve','ie','üe'],['er','e'],['en','eng'],['un','ong'],['vn','in','ün','in']];
for(const [dir,pairs] of [['initial',moreInitial],['final',moreFinal]]){
 for(const [a,b,al,bl] of pairs){
  const batch=contrast('sound',dir,a,b,al,bl);
  for(const q of batch){q.id=q.focus+'-'+q.answer.normalize('NFD').replace(/[^a-z]/g,'');if(bank.some(x=>x.id===q.id))q.id+='-alt';bank.push(q);}
 }
}
for(const [onset,rime,marked,other] of [
 ['d','e','ē','t'],['t','e','ē','d'],['n','e','ē','l'],['l','e','ē','n'],
 ['g','e','ē','k'],['k','e','ē','g'],['h','e','ē','k'],['j','i','ī','q'],['q','i','ī','x'],['x','i','ī','j']
 ]) bank.push(build('two',onset+rime+'1',[onset,rime],[[other,onset==='m'?'b':'m'],[rime==='i'?'e':'i','a']],onset+marked,'two-'+rime));
const rule=(id,prompt,answer,choices,note)=>({id,kind:'three',focus:'spelling',prompt,answer,choices,note});
bank.push(rule('quan-write','q ＋ ü ＋ an。第一声の正しいつづりは？','quān',['quān','qüān','qiān'],'q の後では ü の点を省き、声調記号は a に。'));
bank.push(rule('xue-write','x ＋ üe。第二声の正しいつづりは？','xué',['xué','xüé','xúe'],'x の後では ü の点を省き、声調記号は e に。'));
export const focusLabels={'tone-23':'二声・三声','tone-14':'一声・四声','initial-b-p':'b / p','initial-z-zh':'z / zh','final-an-ang':'an / ang','final-in-ing':'in / ing','final-ai-ei':'ai / ei','two-onset':'二拼の声母','three-medial':'三拼の介音','three-final':'三拼の韻母','whole-yin-ying':'yīn / yīng','whole-zhi-zi':'zhī / zì','whole-chi-ci':'chī / cì','whole-shi-si':'shī / sī','whole-yue-ye':'yuē / yē','whole-yu-wu':'yú / wū','whole-yuan-yun':'yuān / yūn','whole-yi-ri':'yī / rì',neutral:'軽声',sandhi:'第三声の連読'};
for(const [dir,pairs] of [['initial',moreInitial],['final',moreFinal]])for(const [a,b,al,bl] of pairs)focusLabels[dir+'-'+a+'-'+b]=(al||a)+' / '+(bl||b);
Object.assign(focusLabels,{'two-i':'二拼：i','two-e':'二拼：e',spelling:'つづり・声調記号'});
const oldTargets={zhī:{zī:'whole-zhi-zi',chī:'whole-chi-ci',shī:'whole-shi-si'},bō:{mō:'two-onset',pō:'two-onset',fō:'two-onset'},wǔ:{wū:'tone-14',wú:'tone-23',wù:'tone-14'},yuē:{yē:'whole-yue-ye',yū:'whole-yu-wu',yuān:'whole-yuan-yun'},yì:{yī:'tone-14',yí:'tone-23',yǐ:'tone-23'}};
export function keyToFocus(key){
 if(typeof key!=='string')return null;
 const [prefix,answer,wrong]=key.split(':');
 if(prefix==='capstone'&&Object.hasOwn(focusLabels,answer))return answer;
 if(prefix==='pinyin'&&Object.hasOwn(oldTargets,answer))return oldTargets[answer][wrong]||null;
 return null;
}
export function historyFor(rows=[],force=[],now=Date.now()){
 const weights=Object.create(null), links=Object.create(null);
 for(const row of rows){
  const group=keyToFocus(row?.item_key), wrong=Number(row?.wrong_count)||0, streak=Number(row?.correct_streak)||0;
  if(!group||wrong<1||row.mastered_at)continue;
  const due=Date.parse(row.due_at)<=now;
  if(streak>=2&&!due)continue;
  const recent=Date.parse(row.last_seen_at)>=now-14*86400000;
  weights[group]=Math.max(weights[group]||0,1+Math.min(wrong,6)*2+(due?6:0)+(recent?3:0)-Math.min(streak,2));
  if(row.item_key.startsWith('pinyin:'))(links[group]??=[]).push(row.item_key);
 }
 for(const key of force){const group=keyToFocus(key);if(!group)continue;weights[group]=50;(links[group]??=[]).push(key);}
 return {weights,links};
}
export function draft(history={},offset=0,legacy=[]){
  const taken=new Set(), rows=[],weak=new Set();let nFocus=0;
  const ordered=(array)=>{const turn=((offset%array.length)+array.length)%array.length;return [...array.slice(turn),...array.slice(0,turn)]};
  const strength=q=>Math.max(0,Number(history[q.focus])||0);
  const take=(q,isFocus=false)=>{if(!q)return;taken.add(q.id);if(isFocus){nFocus++;weak.add(q.focus)}rows.push({...q,review:isFocus})};
  const old=(kind,group)=>legacy.find(q=>q.kind===kind&&q.focus===group&&!taken.has(q.id));
  // One guaranteed station for each skill; use a personal contrast here when available.
  for(const kind of kinds){
    const subset=ordered(bank.filter(q=>q.kind===kind));
    const q=subset.sort((a,b)=>strength(b)-strength(a))[0];
    take(strength(q)>0?(old(kind,q.focus)||q):q,strength(q)>0);
  }
  // Leave at least two intervening missions before revisiting a weak sound.
  const revisit=[...weak].sort((a,b)=>rows.findIndex(q=>q.focus===a)-rows.findIndex(q=>q.focus===b));
  while(rows.length<12){
    const eligible=revisit.findIndex(g=>rows.length-rows.findIndex(q=>q.focus===g)>=3);
    let q;
    const needSpeech=!rows.some(q=>q.focus==='neutral')?'neutral':!rows.some(q=>q.focus==='sandhi')?'sandhi':null;
    if(needSpeech&&rows.length===11){take(ordered(bank.filter(q=>q.focus===needSpeech&&!taken.has(q.id)))[0],false);continue;}
    if(eligible>=0&&nFocus<6){
      const group=revisit.splice(eligible,1)[0];
      q=ordered(bank.filter(q=>q.focus===group&&!taken.has(q.id)))[0];
      if(q){take(q,true);continue;}
    }
    const extras=ordered(bank.filter(q=>!taken.has(q.id)));
    const balance=[...kinds].sort((a,b)=>rows.filter(q=>q.kind===a).length-rows.filter(q=>q.kind===b).length);
    take(balance.flatMap(k=>extras.filter(q=>q.kind===k&&q.kind!==rows.at(-1).kind&&!weak.has(q.focus)))[0]||extras[0],false);
  }
  return rows;
}
