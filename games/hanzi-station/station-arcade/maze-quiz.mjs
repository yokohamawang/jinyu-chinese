/* Practice maze: all characters look alike; a connected blank road adjoins
   every letter. Every correct occurrence of a repeated Hanzi can be used. */
import {step,near} from './engine.mjs?v=5';
const dirs=['U','D','L','R'];
const all=Array.from({length:25},(_,i)=>i);
const entries={
 '日本人':['にほんのひと','中 国 月 日 大 天 我 他'],
 '中国人':['ちゅうごくのひと','日 本 天 月 大 我 他 你'],
 '几点':['何時','几 天 月 分 半 号 时 日'],
 '明天':['あした','今 昨 日 月 号 早 晚 年'],
 '几月几号':['何月何日','日 年 天 点 时 分 半 里'],
 '小时':['〜時間（時間の長さ）','分 半 点 日 大 年 天 号'],
 '北京':['ペキン（中国の首都）','南 东 西 上 海 国 城 口'],
 '开车':['車を運転する','坐 买 走 门 火 飞 去 到'],
 '苹果':['りんご','梨 桃 米 菜 饭 花 水 瓜'],
 '吃饭':['食事をする','喝 水 茶 看 读 菜 米 玩'],
 '日本':['にほん（国の名前）','中 国 月 木 人 大 天 明'],
 '中国':['ちゅうごく（国の名前）','日 本 人 门 外 大 山 东'],
 '手机':['携帯電話','机 电 话 眼 木 书 包 车'],
 '书包':['通学かばん','手 机 本 笔 纸 衣 帽 门'],
 '经常':['よく、しばしば','每 天 有 时 很 不 过 少'],
 '买东西':['買い物をする','卖 南 北 书 看 吃 去 水'],
 '刮风':['風が吹く','下 雨 冷 热 天 雪 刀 云'],
 '我累了':['私は疲れた','你 他 忙 好 吗 在 很 想'],
 '你的':['あなたのもの','我 他 她 是 也 有 了 吗'],
 '也是':['〜もそうです','不 有 他 你 的 在 了 对']
};
const shuffle=(a,rng)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function reachable(start,walls,blocked){
 const seen=new Set([start]),q=[start];
 for(let j=0;j<q.length;j++)for(const d of dirs){let n=step(q[j],d,5);if(n>=0&&!seen.has(n)&&!walls.has(n)&&!blocked.has(n)){seen.add(n);q.push(n)}}
 return seen;
}
function valid(start,walls,letters){
 const empty=reachable(start,walls,new Set(letters));
 return letters.every(i=>dirs.some(d=>empty.has(step(i,d,5))));
}
// Each letter borders the same connected blank network. This makes all
// candidates approachable, while even repeated characters are freely interchangeable.
export function createMazeQuiz(level,rng=Math.random){
 const target=Array.from(level.word);
 const [meaning,raw]=entries[level.word]||[level.meaning,'你 我 他 日 月 天 人 好 大 小'];
 const distractors=shuffle([...new Set(raw.split(/\s+/))].filter(x=>!target.includes(x)),rng);
 const walls=new Set(level.walls),cells=[...reachable(level.at,walls,new Set())].filter(x=>x!==level.at);
 let loc=null,count=0;
 for(let n=Math.min(target.length+5,cells.length,distractors.length+target.length);n>=target.length+3&&!loc;n--){
  for(let i=0;i<1600;i++){const test=shuffle(cells,rng).slice(0,n);if(valid(level.at,walls,test)){loc=test;count=n-target.length;break}}
 }
 // Deterministic fallback (never hide the answer behind a blocked tile).
 if(!loc){
  for(let n=target.length+3;n>=target.length+1&&!loc;n--){
   const find=(from,taken)=>{if(taken.length===n)return valid(level.at,walls,taken)?taken:null;for(let i=from;i<=cells.length-(n-taken.length);i++){const hit=find(i+1,[...taken,cells[i]]);if(hit)return hit}return null};
   loc=find(0,[]);if(loc)count=loc.length-target.length;
  }
 }
 if(!loc)throw Error('Maze has insufficient reachable clue cells');
 const labels=shuffle([...target,...distractors.slice(0,count)],rng);
 const letters=new Map(loc.map((x,i)=>[x,labels[i]]));
 return {at:level.at,walls,letters,target,meaning};
}
export function mazeMove(q,state,to){
 if(!Number.isInteger(to)||to<0||to>=25||!near(state.at,to,5)||q.walls.has(to))return {kind:'blocked',state};
 const letter=!state.taken.includes(to)?q.letters.get(to):undefined;
 if(letter&&letter!==q.target[state.next])return {kind:'wrong',state};
 const collected=!!letter;
 return {kind:collected?'collected':'walked',state:{at:to,next:state.next+Number(collected),trail:[state.at],taken:collected?[...state.taken,to]:state.taken}};
}
