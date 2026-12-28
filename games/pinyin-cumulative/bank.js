/* Cumulative pinyin curriculum, mapped to the live island order, not the legacy numeric IDs.
   Uses only KoePanda's existing lesson / capstone recordings. */
(function(){
'use strict';
const data=[], order=['P0-U1','P1','P2','P3V','P4V','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13','P16','P17','P14','P15','P19','P18','P21'];
const names={'P0-U1':'四声',P1:'a・o',P2:'e・i',P3V:'u・ü',P4V:'単韻母チャレンジ',P3:'b・p・m・f',P4:'d・t・n・l',P5:'g・k・h',P6:'j・q・x',P7:'zh・ch・sh・r',P8:'z・c・s',P9:'ai・ei・ui',P10:'ao・ou・iu',P11:'ie・üe・er',P12:'an・en・in・un・ün',P13:'ang・eng・ing・ong',P16:'二拼',P17:'三拼',P14:'整体認読①',P15:'整体認読②',P19:'軽声',P18:'総合ミッション',P21:'卒業チャレンジ'};
const base='../../assets/audio/';
const rec=(dir,key)=>base+'recorded/'+dir+'/'+key+'.wav?v='+(dir==='initial'&&key==='x'?'301.499':dir==='initial'&&key==='m'?'301.484':'301.483');
const append=(unit,kind,answer,audio,choices,clue)=>data.push({id:unit+':'+kind+':'+answer+':'+data.length,unit,kind,answer,audio,choices,clue});
const marks={a:'āáǎà',o:'ōóǒò',e:'ēéěè',i:'īíǐì',u:'ūúǔù',v:'ǖǘǚǜ'};
function tones(unit,key){const all=[...marks[key]];all.forEach((label,i)=>append(unit,'tone',label,rec('final',key+(i+1)),all,'声調の音を聞き分けよう'));}
tones('P0-U1','a');
for(const [unit,letters] of [['P1',['a','o']],['P2',['e','i']],['P3V',['u','v']]])letters.forEach(letter=>tones(unit,letter));
const initials={P3:'b p m f',P4:'d t n l',P5:'g k h',P6:'j q x',P7:'zh ch sh r',P8:'z c s'};
for(const [unit,letters] of Object.entries(initials))letters.split(' ').forEach(letter=>append(unit,'initial',letter,rec('initial',letter),null,'声母の音を聞き分けよう'));
const finals={P9:'ai ei ui',P10:'ao ou iu',P11:'ie ve er',P12:'an en in un vn',P13:'ang eng ing ong'};
for(const [unit,letters] of Object.entries(finals))letters.split(' ').forEach(letter=>append(unit,'final',letter.replaceAll('v','ü'),(letter==='er'?base+'course-134/er2.wav?v=301.880':rec('final',letter)),null,'韻母の音を聞き分けよう'));
// Some user-supplied whole-syllable clips are unmarked articulation
// recordings. Do not attach lexical tone marks to those clips. Use the
// already recorded exact readings or clearly cut final syllables instead.
const exactWhole={
 ri:'../../games/hanzi-station/town/assets/ri4-301.691.mp3?v=301.877',
 zi:'./audio/zi4-301.877.wav',
 ci:'./audio/ci4-301.877.wav',
 yu:base+'course-134/yu2.wav?v=301.877'
};
for(const [unit,rows,dir,kind] of [
 ['P16',[['bo1','bō'],['po1','pō'],['mo1','mō'],['fo1','fō'],['de1','dē'],['te1','tē'],['ne1','nē'],['le1','lē'],['ge1','gē'],['ke1','kē'],['he1','hē'],['ji1','jī'],['qi1','qī'],['xi1','xī']],'p16','two'],
 ['P17',[['gua','guā'],['huo','huǒ'],['jia','jiā'],['qiao','qiáo']],'p17-merged','three'],
 ['P14',[['zhi','zhī'],['chi','chī'],['shi','shī'],['ri','rì'],['zi','zì'],['ci','cì'],['si','sī']],'recorded/whole','whole'],
 ['P15',[['yi','yī'],['wu','wū'],['yu','yú'],['ye','yē'],['yue','yuē'],['yuan','yuān'],['yin','yīn'],['yun','yūn'],['ying','yīng']],'recorded/whole','whole']
]){
 for(const [key,label] of rows)append(unit,kind,label,(kind==='whole'&&exactWhole[key])||base+dir+'/'+key+'.wav?v='+(unit==='P16'||unit==='P17'?'301.499':'301.545'),null,'音節を聞き分けよう')
}
for(const [key,answer] of [['mama','2つ目'],['baba','2つ目'],['gege','2つ目'],['pengyou','2つ目'],['xuexi','なし'],['xuexiao','なし']])
 append('P19','light',answer,'../light-tone-studio/audio/'+key+'.mp3?v=301.719',['2つ目','なし'],'軽声はどこ？');
const shuffle=values=>{const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function available(unit){let end=order.indexOf(unit);if(end<0)end=0;return data.filter(row=>order.indexOf(row.unit)<=end)}
function safeChoices(row,pool){
 if(row.choices)return [...row.choices];
 // Distractors must themselves belong to the eligible chapter range; never future sounds.
 let same=pool.filter(x=>x.kind===row.kind).map(x=>x.answer),rest=pool.filter(x=>x.kind!=='light'&&x.kind!==row.kind).map(x=>x.answer);
 let choices=[row.answer,...shuffle([...new Set(same.filter(x=>x!==row.answer))]).slice(0,3)];
 if(choices.length<3)choices.push(...shuffle([...new Set(rest.filter(x=>!choices.includes(x)))]).slice(0,3-choices.length));
 return choices;
}
function decorate(row,pool){return {...row,choices:shuffle(safeChoices(row,pool))}}
function draft(unit){
 const pool=available(unit),groups=order.filter(u=>pool.some(x=>x.unit===u));
 // One representative from EVERY prior teaching unit; then extra recent/current rounds.
 // A chapter with no new recordings (summary / exam) reuses the eligible taught pool.
 let seen=new Set(),rows=[];
 for(const g of groups){let choices=pool.filter(x=>x.unit===g&&!seen.has(x.audio));if(!choices.length)choices=pool.filter(x=>x.unit===g);const q=shuffle(choices)[0];if(q){rows.push(q);seen.add(q.audio)}}
 const cap=Math.max(8,groups.length+3),last=groups.at(-1);
 for(const q of [...shuffle(pool.filter(x=>x.unit===last)),...shuffle(pool)]){if(rows.length>=cap)break;if(!seen.has(q.audio)){seen.add(q.audio);rows.push(q)}}
 while(rows.length<8)rows.push(shuffle(pool)[0]);
 return shuffle(rows).map(row=>decorate(row,pool));
}
window.KP_PINYIN_CUMULATIVE_BANK=Object.freeze({data,order,names,available,draft,safeChoices});
})();
