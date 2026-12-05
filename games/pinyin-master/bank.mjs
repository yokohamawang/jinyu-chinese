export const sections=['音を聞き分ける','音を組み立てる','声調とつづり'];
const toneNotes=['一声は高く平らに、二声は上がる。','三声は低くおさえて、四声は高いところから下がる。'];
const origins={
 initial:['b','p','z','zh'],final:['an','ang','in','ing'],whole:['yin','ying','zhi','chi'],
 p16:['bo1','po1','mo1','fo1'],'p17-merged':['gua','huo','jia','qiao']
};
const clips=Object.fromEntries(Object.entries(origins).flatMap(([dir,keys])=>keys.map(key=>[key,'../../assets/audio/'+(dir.startsWith('p')?dir:'recorded/'+dir)+'/'+key+'.wav'])));
const audioFor=(key,ext='wav')=>ext==='mp3'?'../light-tone-studio/audio/'+key+'.mp3':clips[key];
const row=(key,ans,opts,note,ext='wav')=>({key,audio:audioFor(key,ext),ans,opts,note});
const listen=(keys,labels,note)=>keys.map((k,i)=>row(k,labels[i],labels,note));
const pair=(key,parts,opts,ans)=>({key,audio:audioFor(key),parts,opts,ans,note:parts.join(' ＋ ')+' → '+ans});
const rule=(key,prompt,ans,opts,note)=>({key,prompt,ans,opts,note});
const light=[['mama','妈妈 māma',1],['xuexi','学习 xuéxí',0],['baba','爸爸 bàba',1],['xuexiao','学校 xuéxiào',0]].map(([key,label,v])=>row(key,v?'二つ目':'なし',['一つ目','二つ目','なし'],label+'。'+(v?'後ろの音節は軽く続き、声調符号を付けません。':'どちらの音節にも声調があります。'),'mp3'));
export const groups=[
 {name:'声母',sec:0,items:listen(['b','p','z','zh'],['b','p','z','zh'],'b / p は息の強さ、z / zh は舌の位置に注目。')},
 {name:'韻母',sec:0,items:listen(['an','ang','in','ing'],['an','ang','in','ing'],'-n と -ng の、最後の鼻の響きを聞き分けよう。')},
 {name:'整体認読',sec:0,items:listen(['yin','ying','zhi','chi'],['yīn','yīng','zhī','chī'],'整体認読音節は、分けずに一つのまとまりとして聞こう。')},
 {name:'軽声',sec:0,prompt:'軽声はどの音節？',items:light},
 {name:'二拼',sec:1,items:[pair('bo1',['b','o'],['b','a','p','o'],'bō'),pair('po1',['p','o'],['b','a','p','o'],'pō')]},
 {name:'二拼',sec:1,items:[pair('mo1',['m','o'],['f','u','m','o'],'mō'),pair('fo1',['f','o'],['f','u','m','o'],'fō')]},
 {name:'三拼',sec:1,items:[pair('gua',['g','u','a'],['a','o','u','g','i','h'],'guā'),pair('huo',['h','u','o'],['a','o','u','g','i','h'],'huǒ')]},
 {name:'三拼',sec:1,items:[pair('jia',['j','i','a'],['j','i','u','q','ao','a'],'jiā'),pair('qiao',['q','i','ao'],['j','i','u','q','ao','a'],'qiáo')]},
 {name:'声調',sec:2,items:[rule('tone2','第二声の形はどれ？','↗',['―','↗','∨','↘'],toneNotes[0]),rule('tone3','第三声の形はどれ？','∨',['―','↗','∨','↘'],toneNotes[1])]},
 {name:'声調符号',sec:2,items:[rule('xu','x ＋ üe。第二声で、正しいつづりは？','xué',['xúe','xüé','xué'],'x の後ろは ü の点を省き、声調符号は e に。'),rule('qu','q ＋ ü ＋ an。第一声で、正しいつづりは？','quān',['qüān','quān','qiān'],'q の後ろは ü の点を省き、声調符号は a に。')]},
 {name:'つづり',sec:2,items:[rule('liu','liu に第二声を付けると？','liú',['líu','liù','liú'],'iu は後ろの u に声調符号を付けます。'),rule('gui','gui に第四声を付けると？','guì',['gùi','guí','guì'],'ui は後ろの i に声調符号を付けます。')]},
 {name:'連読',sec:2,items:[rule('nihao','「你好」nǐ hǎo。続けて言うと最初の音は？','第二声に近い',['そのまま第三声','第二声に近い','軽声'],'第三声が続くと、発音では前が第二声に近くなります。表記は nǐ hǎo のまま。'),rule('henhao','「很好」。実際の音に引きずられず、正しく書くと？','hěn hǎo',['hén hǎo','hěn hǎo','hěn hào'],'発音では前が上がっても、表記は hěn hǎo です。')]}
];
export function deck(run=0){return groups.map((g,i)=>({
 ...g.items[(run+(i%2))%g.items.length],group:i,name:g.name,sec:g.sec,prompt:g.items[(run+(i%2))%g.items.length].prompt||g.prompt|| (g.sec===1?'聞いた音を、左から組み立てよう。':'聞こえた音を選ぼう。')
}));}
export function sameAnswer(q,v){return q.parts?Array.isArray(v)&&v.join('|')===q.parts.join('|'):v===q.ans;}
