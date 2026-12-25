import {stations,stepDeadlocks} from './stations.mjs?v=301.723';
import {makeRuleDemo} from './rule-demo.mjs?v=301.853';
import {createMazeQuiz,mazeMove} from './maze-quiz.mjs?v=301.853';
import {armSound,soundButton,chime,sparkAt,gameAudioContext,gameSoundMuted} from './game-feedback.mjs?v=301.743';
import {createGameMusic} from './music.mjs?v=301.752';
import {dirs,step,near,pour,sorted,mergeTurn,mergeReachability} from './engine.mjs?v=5';


const app=document.getElementById('app');
const E=(tag,cls='',s='')=>{const e=document.createElement(tag);e.className=cls;if(s)e.textContent=s;return e};
const B=(s,fn,cls='')=>{const e=E('button',cls,s);e.type='button';e.onclick=fn;return e};
const A=(s,to,cls='')=>{const a=E('a',cls,s);a.href=to;return a};
const zh=s=>{const e=E('span','hanzi',s);e.lang='zh-Hans';return e};
const meta={
 tiles:['重ね札をほどく','読み札めくり','牌を取ると、その下の札が使えるようになる。','表に出ている漢字と、その読みを1枚ずつ選ぼう。下の札はまだ選べない。','「你」と「nǐ」を取ると、隠れていた札が出てくる。',null,tileGame,'▧'],
 paths:['ことば回路','ことばの星つなぎ','漢字とピンインを、指でなぞってつなぐ。','漢字に指を置き、離さずにピンインまでなぞろう。指でなぞる代わりに、漢字から1マスずつタップしてもOK。','',null,pathGame,'⌁'],
 wheels:['時の三重ダイヤル','時間のダイヤル','三つの輪を回すと、文字が入れ替わる。','輪をなぞるか矢印で回し、上の印に外側から順に漢字をそろえよう。','5時半なら「五・点・半」。輪はそれぞれ別に動く。',null,wheelGame,'◉'],
 mazes:['小音のことば迷路','ことばの小路','小音と一歩ずつ進んで、漢字を集めよう。','日本語を見て、空欄に入る漢字を探そう。小音のとなりをタップして1マスずつ進みます。','日本語の意味をヒントに、中国語の文字を順番に集めよう。違う字は取れません。',null,mazeGame,'↪'],
 sorts:['ことばの仕分け棚','ことばクレーン','同じ漢字の荷物を一つの棚へ。','いちばん上の札を、空の棚か同じ漢字の棚へ移そう。タップでもドラッグでも動く。','「本」の荷物を「本」の上に重ね、同じ札だけで棚をいっぱいに。',null,sortGame,'▤'],
 merges:['ことばスライド','漢字ブロック工房','漢字の札をぶつけて、ことばを作ろう。','矢印を押すか、指でスワイプ。動ける札は同じ方向に1マス進みます。お題の2文字がぶつかると、ことばになって消えます。','',null,mergeGame,'◇']
};
const stationId=new URLSearchParams(location.search).get('station');
const station=stations[stationId];
const query=station?.mode;
const goBack=()=>{
 if(window.parent!==window){window.parent.postMessage({type:'kp-station-arcade-close',stationId},location.origin);}
 else location.href='../../../hanzi-practice.html';
};
document.documentElement.dataset.game=query||'menu';
if(!station){
 app.append(E('p','', '学習ロードの駅からミニゲームを開いてね。'),B('学習ロードへ戻る',goBack,'quiet'));
}else{
 const [name,old,,rules,example,,run]=meta[query],levels=station.levels;
 const head=E('header','game-head'),intro=E('section','intro'),field=E('section','field'),message=E('p','status'),play=E('div','play'),actions=E('div','actions'),stage=E('p','eyebrow');
 const rulePanel=E('details','rules');
 const pathMode=query==='paths',mergeMode=query==='merges';
 const demo=makeRuleDemo(query),inGameDemo=makeRuleDemo(query,{onBoard:mergeMode});
 rulePanel.append(E('summary','',pathMode?'ルールと見本':'遊び方と例'),E('p','',rules));
 if(!mergeMode)rulePanel.append(inGameDemo.box);
 const note=pathMode?'上下左右に進めます。しま模様の壁は通れません。線どうしも交差できません。':
   mergeMode?'片方が端で止まり、もう片方がぶつかると合体。縦に並んだら ↑ か ↓ を使おう。':example;
 if(note)rulePanel.append(E('p','rule-extra',note));
 rulePanel.addEventListener('toggle',()=>{
   const showing=rulePanel.open&&!rulePanel.hidden&&!field.hidden&&ctx?.active;
   if(mergeMode)ctx?.showBoardDemo?.(Boolean(showing));
   else if(showing)inGameDemo.start();
   else inGameDemo.stop();
 });
 head.append(stage,E('h1','',name));message.setAttribute('role','status');
 field.hidden=true;
 const pathCue=E('p','path-cue','漢字からピンインまで指でなぞる。1マスずつタップでもOK。');
 if(pathMode)field.append(pathCue);
 field.append(rulePanel,play,message,actions);
 const guide=E('div','intro-copy');guide.append(E('p','',rules));
 if(pathMode)intro.classList.add('path-intro');
 const music=createGameMusic(query,{audioContext:gameAudioContext,isMuted:gameSoundMuted,fallback:()=>chime(true)});
 const sound=soundButton(),soundTools=E('div','game-sound-tools');soundTools.append(sound,music.button);head.append(soundTools);head.classList.add('has-game-sound','has-bgm-tools');
 intro.append(guide,demo.box,B('あそぶ',()=>{armSound();start(0);},'primary'));
 const credit=A('音楽クレジット','../../../assets/audio/completion/credits.html','game-music-credit');credit.target='_blank';credit.rel='noopener';
 app.append(head,intro,field,credit);demo.start();
 let at=0,ctx;
 function start(i){
   demo.stop();inGameDemo.stop();at=i;
   stage.textContent=query==='mazes'?'ステージ '+(i+1)+' / '+levels.length:(i+1)+' / '+levels.length+' · '+levels[i].lesson;
   intro.hidden=true;field.hidden=false;rulePanel.open=false;rulePanel.hidden=false;pathCue.hidden=false;
   play.replaceChildren();actions.replaceChildren();say('');ctx={play,actions,say,win,level:levels[i],redo:()=>start(i),active:true,boardDemo:mergeMode?inGameDemo:null};run(ctx);
   music.start();window.scrollTo(0,0);
 }
 function say(s='',kind=''){message.textContent=s;message.dataset.kind=kind}
 function win(words){
   if(!ctx.active)return;ctx.active=false;inGameDemo.stop();rulePanel.open=false;const last=at===levels.length-1;music.finish(last);if(!last)chime(true);if(pathMode||mergeMode){rulePanel.hidden=true;pathCue.hidden=true;}
   const end=E('div','finish');end.append(E('span','badge splash','✓'),E('h2','',at===levels.length-1?'すべてクリア！':'ステージクリア'),E('p','review',words.join('　')));
   play.replaceChildren(end);actions.replaceChildren(B(at===levels.length-1?'もう一度':'次のステージ',()=>start((at+1)%levels.length),'primary'),B('学習ロードへ戻る',()=>{music.leave();goBack();},'quiet'));say('');
 }
 stage.textContent=query==='mazes'?'ステージ 1 / '+levels.length:levels[0].lesson;document.title=name+' | KoePanda';
}

function tileGame(c){
 const {pairs,layout}=c.level, stacks=layout.map(a=>a.slice());let picked=-1,finishing=false,burstLayer=null;
 const board=E('div','tile-table');c.play.append(E('p','micro','取った組 0 / '+pairs.length),board);
 const tally=c.play.firstChild;
 burstLayer=E('span','tile-bursts');board.append(burstLayer);
 function paint(){
   board.replaceChildren(...stacks.map((s,i)=>{
     const [term,face]=s.at(-1)||[];
     const holder=E('div','tile-pile');
     if(s.length===2)holder.append(E('span','under',''));
     if(s.length){
       const b=B(pairs[term][face],()=>pick(i),'mahjong '+(face?'reading':'')+(picked===i?' selected':''));
       b.lang=face?'zh-Latn':'zh-Hans';b.setAttribute('aria-pressed',String(picked===i));holder.append(b);
     }else holder.append(E('span','vacant','✓'));
     return holder;
   }),burstLayer);
 }
 function pick(i){
   if(!c.active||finishing||!stacks[i].length)return;
   if(picked===i){picked=-1;c.say();paint();return;}
   if(picked<0){picked=i;c.say();paint();return;}
   const first=stacks[picked].at(-1),second=stacks[i].at(-1);
   if(first[0]===second[0]&&first[1]!==second[1]){
     const bounds=board.getBoundingClientRect(),where=[picked,i].map(index=>board.children[index].getBoundingClientRect());
     stacks[picked].pop();stacks[i].pop();picked=-1;
     const left=stacks.reduce((n,s)=>n+s.length,0);tally.textContent='取った組 '+(pairs.length-left/2)+' / '+pairs.length;
     const sparked=where.map(r=>sparkAt(burstLayer,r.left-bounds.left+r.width/2,r.top-bounds.top+r.height/2,'stars')).some(Boolean);
     if(!left){
       finishing=true;paint();c.say('ぴったり！','good');
       if(sparked)window.setTimeout(()=>{if(board.isConnected)c.win(pairs.map(a=>a.join(' ')));},370);
       else c.win(pairs.map(a=>a.join(' ')));
       return;
     }
     chime();c.say('ぴったり！','good');
   }else{picked=i;c.say('同じ字の読みを探そう。');}paint();
 }
 c.actions.append(B('はじめから',c.redo,'quiet'));paint();
}

function pathGame(c){
 const {pairs,starts,ends,walls}=c.level;
 let traces=starts.map(a=>[a]),selected=-1,drag=null,skipPointerClick=false;
 const cells=[], board=E('div','path-board');c.play.append(board);
 const labels=E('div','micro legend','漢字から、同じ読みへ。');c.play.prepend(labels);
 for(let i=0;i<25;i++){
   const b=B('',()=>tap(i),'path-cell');b.dataset.idx=i;board.append(b);cells.push(b);
 }
 function render(){
   for(let i=0;i<25;i++){
     const b=cells[i],start=starts.indexOf(i),end=ends.indexOf(i),p=traces.findIndex(xs=>xs.includes(i)),path=p>=0?traces[p]:null;
     b.className='path-cell'+(walls.includes(i)?' wall':'')+(p>=0&&(path.length>1||selected===p)?' line line-'+p:'')+(p===selected&&p>=0?' active-line':'')+(start>=0||end>=0?' terminal':'');
     if(start>=0)b.textContent=pairs[start][0];else if(end>=0)b.textContent=pairs[end][1];else b.textContent='';
     b.disabled=walls.includes(i);b.setAttribute('aria-label',(b.textContent||((i%5)+1)+'列 '+(Math.floor(i/5)+1)+'行'));
     const j=path?.indexOf(i),adj=[path?.[j-1],path?.[j+1]].filter(x=>x!=null);
     b.dataset.links=adj.map(x=>x===i-1?'l':x===i+1?'r':x===i-5?'u':'d').join('');
   }
   labels.textContent=traces.filter((p,i)=>p.at(-1)===ends[i]).length+' / 3  本つながった';
 }
 function tap(i){
   if(!c.active||walls.includes(i))return;
   const k=starts.indexOf(i);
   if(k>=0){traces[k]=[i];selected=k;c.say();render();return;}
   if(selected<0){c.say('はじめに漢字を選ぼう。');return;}
   extend(i);
 }
 function extend(i){
   if(selected<0||!c.active)return;
   const p=traces[selected],cur=p.at(-1);
   if(cur===i)return;
   if(!near(i,cur,5)){
     if(i%5===cur%5||Math.floor(i/5)===Math.floor(cur/5)){
       const stride=i%5===cur%5?5:1;
       for(let n=cur+Math.sign(i-cur)*stride;n!==i;n+=Math.sign(i-cur)*stride){if(!via(n))return;}
       via(i);
     }
     return;
   }
   via(i);
 }
 function via(i){
   if(selected<0||!c.active)return false;
   const p=traces[selected],j=p.indexOf(i);
   if(j>=0){p.splice(j+1);render();return true;}
   if(walls.includes(i)||starts.includes(i)||traces.some((q,k)=>k!==selected&&q.includes(i))||
     (ends.includes(i)&&ends[selected]!==i)){
       c.say('そこにはつなげられません。');return false;
   }
   p.push(i);c.say();
   if(ends[selected]===i)selected=-1;
   if(traces.every((q,k)=>q.at(-1)===ends[k]))c.win(pairs.map(a=>a.join(' ')));
   else render();
   return true;
 }
 board.addEventListener('click',e=>{
   if(skipPointerClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 board.addEventListener('pointerdown',e=>{
   const b=e.target.closest('[data-idx]');if(!b||b.disabled||!e.isPrimary||e.button!==0)return;
   skipPointerClick=false;
   const i=Number(b.dataset.idx);drag={id:e.pointerId,i,last:i,x:e.clientX,y:e.clientY,moved:false};
 });
 function track(e){
   if(!drag||drag.id!==e.pointerId||!c.active)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
   if(!drag.moved){
     drag.moved=true;skipPointerClick=true;
     if(board.isConnected)board.setPointerCapture(e.pointerId);
     if(starts.includes(drag.i))tap(drag.i);
     else if(selected<0){c.say('漢字に指を置いてから、なぞろう。');}
   }
   const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-idx]');
   if(!b||!board.contains(b))return;
   const i=Number(b.dataset.idx);
   if(i!==drag.last){drag.last=i;extend(i);}
 }
 board.addEventListener('pointermove',track);
 function end(e){
   if(drag?.id!==e.pointerId)return;
   drag=null;if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId);
 }
 board.addEventListener('pointerup',e=>{if(drag?.moved)track(e);end(e);});
 board.addEventListener('pointercancel',end);
 board.addEventListener('lostpointercapture',e=>{
   // Touch initially captures on the pressed cell. Its capture-loss event
   // bubbles here when capture transfers to the board; the drag is still active.
   if(e.target===board)end(e);
 });
 board.addEventListener('pointerleave',e=>{if(drag&&!drag.moved)end(e);});
 c.actions.append(B('選んだ線を消す',()=>{
   if(selected>=0){traces[selected]=[starts[selected]];selected=-1;render();c.say();}
 },'quiet'),B('はじめから',c.redo,'quiet'));render();
}

const arrow={U:'↑',D:'↓',L:'←',R:'→'};
const arrowName={U:'上',D:'下',L:'左',R:'右'};
function directional(board,c,move,onTap){
 let down;
 board.tabIndex=0;board.setAttribute('aria-label',onTap?'となりのマスをタップ、またはスワイプ・矢印キーで1マス移動':'スワイプまたは矢印キーで移動');
 board.addEventListener('keydown',e=>{
   const k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];
   if(k){e.preventDefault();if(c.active)move(k);}
 });
 board.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;down={id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target};board.setPointerCapture(e.pointerId);});
 board.addEventListener('pointerup',e=>{
   if(e.pointerId!==down?.id)return;
   const {x,y,target}=down;const dx=e.clientX-x,dy=e.clientY-y;down=null;
   if(!c.active)return;
   if(Math.max(Math.abs(dx),Math.abs(dy))>=14)move(Math.abs(dx)>Math.abs(dy)?dx>0?'R':'L':dy>0?'D':'U');
   else onTap?.(target);
 });
 board.addEventListener('pointercancel',()=>{down=null;});
 const pad=E('div','keypad');for(const k of ['L','U','D','R']){const b=B(arrow[k],()=>{if(c.active)move(k);},'quiet');b.setAttribute('aria-label',arrowName[k]+'に動かす');pad.append(b);}
 c.actions.prepend(pad);
}

function wheelGame(c){
 const {prompt,word,rings,offset}=c.level, shifts=offset.slice(), history=[];
 let solved=false;
 const dial=E('div','dial'), center=E('div','dial-center','刻'), mark=E('span','dial-notch','▼'), phrase=E('p','wheel-word'), controls=E('div','dial-controls'), choice=E('div','game-prompt',prompt);
 const lanes=rings.map((ring,i)=>{
   const layer=E('div','dial-layer band-'+i);
   const spots=ring.map(()=>{const x=E('span','dial-letter');x.lang='zh-Hans';layer.append(x);return x;});
   dial.append(layer);return spots;
 });
 dial.append(center,mark);c.play.append(choice,dial,phrase,controls);
 const names=['外の輪','中の輪','内の輪'];
 rings.forEach((ring,i)=>{
   // Slots are ordered clockwise, so increasing the offset moves each glyph left at the top.
   const group=E('div','dial-control');const left=B('‹',()=>rotate(i,1),'quiet'),right=B('›',()=>rotate(i,-1),'quiet');
   left.setAttribute('aria-label',names[i]+'を反時計回りに回す');right.setAttribute('aria-label',names[i]+'を時計回りに回す');
   group.append(left,E('span','',names[i]),right);controls.append(group);
 });
 let press;
 function polar(e){
   const r=dial.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.width;
   return {dist:Math.hypot(x,y),angle:Math.atan2(y,x)};
 }
 dial.addEventListener('pointerdown',e=>{
   if(solved||!e.isPrimary||e.button!==0)return;
   const p=polar(e);
   if(p.dist<.095)return;
   press={angle:p.angle,i:p.dist>.365?0:p.dist>.247?1:2,id:e.pointerId};dial.setPointerCapture(e.pointerId);
 });
 dial.addEventListener('pointerup',e=>{
   if(e.pointerId!==press?.id)return;
   let a=polar(e).angle-press.angle;
   if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;
   const i=press.i;press=null;if(Math.abs(a)>.14)rotate(i,a>0?-1:1);
 });
 dial.addEventListener('pointercancel',()=>{press=null});
 function paint(){
   for(const [i,positions] of lanes.entries())for(const [j,b] of positions.entries()){
     const a=j*2*Math.PI/rings[i].length;
     const radius=[43,31,18][i];
     b.style.left=(50+radius*Math.sin(a))+'%';b.style.top=(50-radius*Math.cos(a))+'%';
     b.textContent=rings[i][(j+shifts[i])%positions.length];
     b.classList.toggle('at-mark',j===0);
   }
   phrase.replaceChildren(...shifts.map((s,i)=>zh(rings[i][s])));
 }
 function rotate(i,delta){
   if(solved||!c.active)return;
   history.push(shifts.slice());shifts[i]=(shifts[i]+delta+rings[i].length)%rings[i].length;paint();
   if(shifts.map((s,j)=>rings[j][s]).join('')!==word)return;
   solved=true;
   press=null;
   c.play.classList.add('wheel-solved');
   for(const button of [...controls.querySelectorAll('button'),...c.actions.querySelectorAll('button')])button.disabled=true;
   c.say('✓ 正解','good');
   // Keep the aligned rings and answer visible before opening results.
   window.setTimeout(()=>{
     if(c.active&&dial.isConnected)c.win([word,prompt]);
     c.play.classList.remove('wheel-solved');
   },1250);
 }
 c.actions.append(B('一手戻す',()=>{if(solved)return;const s=history.pop();if(s&&c.active){shifts.splice(0,3,...s);paint();}},'quiet'),B('はじめから',()=>{if(!solved)c.redo();},'quiet'));
 paint();
}

function mazeGame(c){
 const m=c.level,q=createMazeQuiz(m),hist=[];let state={at:q.at,next:0,trail:[],taken:[]},solved=false,wrongAt=-1,wrongTimer=0;
 const goal=E('div','game-prompt maze-prompt'), board=E('div','maze-board'),cells=[];
 const mover=E('span','pawn','小音');mover.setAttribute('aria-hidden','true');
 c.play.append(goal,E('p','micro maze-cue','意味に合う字を順番に集めよう。'),board);
 for(let i=0;i<25;i++){
   const el=B('',e=>{if(e.detail===0)moveTo(i);},'maze-cell');
   el.dataset.mazeIndex=i;
   board.append(el);cells.push(el);
 }
 board.append(mover);
 function paint(){
   const progress=E('span','maze-progress',state.next+' / '+q.target.length);
   const queue=E('div','maze-queue');
   q.target.forEach((ch,i)=>{
     const done=i<state.next,slot=E('b',done?'collected':i===state.next?'queue-next maze-blank':'maze-blank',done?ch:'□');
     slot.setAttribute('aria-label',done?ch:(i+1)+'文字目・空欄');queue.append(slot);
   });
   goal.replaceChildren(E('span','maze-meaning',q.meaning),progress,queue);
   cells.forEach((el,i)=>{
     const letter=state.taken.includes(i)?'':(q.letters.get(i)||''),wall=q.walls.has(i),open=!wall&&near(state.at,i,5);
     el.className='maze-cell'+(wall?' wall':'')+(state.trail.includes(i)?' trail':'')+(letter?' prize':'')+(open?' reachable':'')+(i===wrongAt?' maze-wrong':'');
     el.textContent=letter;
     el.tabIndex=open?0:-1;
     const label=wall?'壁':i===state.at?'小音':(letter||((i%5)+1)+'列 '+(Math.floor(i/5)+1)+'行');
     el.setAttribute('aria-label',label+(open?' に進む':''));
   });
   mover.style.left=(10+20*(state.at%5))+'%';mover.style.top=(10+20*Math.floor(state.at/5))+'%';
 }
 function moveTo(i){
   if(!c.active||solved||i===state.at)return;
   const after=mazeMove(q,state,i);
   if(after.kind==='blocked'){c.say(q.walls.has(i)||i<0?'そちらは通れません。':'小音のとなりのマスを選ぼう。');return;}
   if(after.kind==='wrong'){
     clearTimeout(wrongTimer);wrongAt=i;paint();c.say('ちがう字だよ。意味をもう一度考えよう。','wrong');
     wrongTimer=setTimeout(()=>{wrongAt=-1;if(board.isConnected)paint()},420);return;
   }
   clearTimeout(wrongTimer);wrongAt=-1;hist.push(state);state=after.state;paint();
   if(after.kind==='collected'){
     const ch=q.target[state.next-1];c.say('「'+ch+'」を見つけた！','good');
     const r=cells[i].getBoundingClientRect(),br=board.getBoundingClientRect();sparkAt(board,r.left-br.left+r.width/2,r.top-br.top+r.height/2,'stars');
     if(state.next===q.target.length){solved=true;setTimeout(()=>{if(c.active&&board.isConnected)c.win([m.word,q.meaning])},800);return;}
   }else c.say();
 }
 directional(board,c,k=>moveTo(step(state.at,k,5)),target=>{
   const cell=target.closest('[data-maze-index]');
   if(cell&&board.contains(cell))moveTo(Number(cell.dataset.mazeIndex));
 });
 c.actions.append(B('一手戻す',()=>{if(!solved&&hist.length&&c.active){clearTimeout(wrongTimer);wrongAt=-1;state=hist.pop();paint();c.say();}},'quiet'),B('はじめから',()=>{if(!solved)c.redo()},'quiet'));paint();
}

function sortGame(c){
 const {groups,cap,start}=c.level;let stacks=start.map(s=>s.slice()),selected=-1,undo=[],drag=null;
 const legend=E('div','sort-legend'),shelf=E('div','shelf');
 groups.forEach(([ch,py,word],i)=>{
   const item=E('div','family family-'+i);item.append(zh(ch),E('span','',py),E('small','',word));legend.append(item);
 });
 const cols=stacks.map((_,i)=>{
   const el=B('',()=>tap(i),'stack');el.dataset.stack=i;shelf.append(el);return el;
 });
 c.play.append(legend,shelf);
 function paint(){
   for(const [i,b] of cols.entries()){
     const s=stacks[i];
     b.classList.toggle('selected',selected===i);
     b.setAttribute('aria-pressed',String(selected===i));
     b.setAttribute('aria-label',(i+1)+'番の棚: '+(s.map(g=>groups[g][0]).join('、')||'空き'));
     b.replaceChildren(...Array.from({length:cap},(_,j)=>{
       const v=s[j], top=j===s.length-1&&v!=null;
       return E('span','crate'+(v==null?' empty':' family-'+v)+(top?' crate-top':''),v==null?'':groups[v][0]);
     }).reverse());
   }
 }
 function tap(i){
   if(!c.active)return;
   if(i===selected){selected=-1;paint();return;}
   if(selected<0){if(stacks[i].length){selected=i;c.say();paint();}return;}
   if(!tryMove(selected,i)&&stacks[i].length){selected=i;paint();}
 }
 function tryMove(i,j){
   const proposed=pour(stacks,i,j,cap);
   if(!proposed){c.say('同じ字か空いている棚へ移そう。');return false;}
   undo.push(stacks);stacks=proposed;selected=-1;paint();c.say();
   if(sorted(stacks,cap))c.win(groups.map(g=>g[2]));
   return true;
 }
 shelf.addEventListener('pointerdown',e=>{
   const col=e.target.closest('[data-stack]');
   if(!col||!e.isPrimary||e.button!==0||!stacks[+col.dataset.stack].length)return;
   drag={from:+col.dataset.stack,id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 shelf.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
   if(!drag.ghost){
     const v=stacks[drag.from].at(-1);
     drag.ghost=E('div','flying-crate family-'+v,groups[v][0]);
     drag.ghost.setAttribute('aria-hidden','true');document.body.append(drag.ghost);
     shelf.setPointerCapture(e.pointerId);selected=drag.from;paint();
   }
   drag.ghost.style.transform='translate3d('+e.clientX+'px,'+(e.clientY-20)+'px,0) translate(-50%,-50%)';
 });
 function stop(e,drop){
   if(drag?.id!==e.pointerId)return;
   const d=drag;drag=null;
   if(!d.ghost)return;d.ghost.remove();
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-stack]');
   const swallow=e=>e.stopImmediatePropagation();
   shelf.addEventListener('click',swallow,true);setTimeout(()=>shelf.removeEventListener('click',swallow,true),0);
   if(drop&&target&&shelf.contains(target)&&+target.dataset.stack!==d.from)tryMove(d.from,+target.dataset.stack);
 }
 shelf.addEventListener('pointerup',e=>stop(e,true));shelf.addEventListener('pointercancel',e=>stop(e,false));
 shelf.addEventListener('pointerleave',e=>{if(drag&&!drag.ghost)stop(e,false);});
 c.actions.append(B('一手戻す',()=>{if(undo.length&&c.active){stacks=undo.pop();selected=-1;paint();c.say();}},'quiet'),B('はじめから',c.redo,'quiet'));paint();
}

function mergeGame(c){
 const {targets,grid:start}=c.level,letters=targets.join('');
 const key=grid=>grid.map(ch=>ch?letters.indexOf(ch)+1:0).join('');
 const table=stepDeadlocks.find(t=>t.targets===targets.join('|')&&t.start===key(start));
 const deadKeys=table?new Set(table.dead):null;
 const canClear=deadKeys?grid=>!deadKeys.has(key(grid)):mergeReachability(start,targets);
 let grid=start.slice(),done=new Set(),history=[],busy=false,dead=false,demoOpen=false;
 const orders=E('div','orders'),board=E('div','merge-board');
 const stage=E('div','merge-stage'),overlay=E('div','merge-board-demo');
 stage.append(board,overlay);overlay.hidden=true;
 if(c.boardDemo)overlay.append(c.boardDemo.box);
 c.play.append(orders,E('p','micro merge-cue','1回で1マス。横は ← →、縦は ↑ ↓。'),stage);
 c.showBoardDemo=open=>{
   demoOpen=open;overlay.hidden=!open;
   board.inert=open;board.setAttribute('aria-hidden',String(open));
   if(open)c.boardDemo?.start();else c.boardDemo?.stop();
   showControls();
 };
 const cells=grid.map(()=>{const el=E('span','merge-cell');el.lang='zh-Hans';board.append(el);return el;});
 const family=v=>targets.findIndex(w=>w.includes(v));
 function showTile(el,v){
   el.className='merge-cell'+(v?' family-'+family(v):'');el.textContent=v;
 }
 function paint(){
   orders.replaceChildren(...targets.map(w=>E('span','order'+(done.has(w)?' served':''),(done.has(w)?'✓ ':'')+w)));
   cells.forEach((el,i)=>showTile(el,grid[i]));
 }
 function showControls(){
   board.classList.toggle('merge-dead',dead);
   for(const b of c.actions.querySelectorAll('.keypad button'))b.disabled=busy||dead||demoOpen;
   undo.disabled=busy||demoOpen||!history.length;
   undo.textContent=dead?'手詰まりの前に戻る':'一手戻す';
   undo.classList.toggle('recover',dead);
   reset.disabled=busy||demoOpen;
 }
 function settle(result){
   history.push([grid,done]);grid=result.grid;done=new Set([...done,...result.found]);paint();
   busy=false;board.removeAttribute('aria-busy');
   dead=!canClear(grid);showControls();
   if(dead)c.say('この並びからはクリアできません。手詰まりの前に戻ってみよう。','stuck');
   else c.say(result.found.length?result.found.join('、')+' ができた！':'',result.found.length?'good':'');
   if(targets.every(x=>done.has(x)))c.win(targets);
 }
 async function showMove(result,k){
   busy=true;board.setAttribute('aria-busy','true');
   showControls();
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!reduced&&typeof board.animate==='function'){
     const direction=k==='L'||k==='U'?1:-1,vertical=k==='U'||k==='D';
     const ghosts=result.moves.map(({from,to,half})=>{
       const a=cells[from],b=cells[to],g=E('span','merge-cell merge-ghost family-'+family(grid[from]),grid[from]);
       g.lang='zh-Hans';g.setAttribute('aria-hidden','true');
       Object.assign(g.style,{left:a.offsetLeft+'px',top:a.offsetTop+'px',width:a.offsetWidth+'px',height:a.offsetHeight+'px'});
       const d=half*direction*(vertical?a.offsetHeight:a.offsetWidth)*.23;
       const x=b.offsetLeft-a.offsetLeft+(vertical?0:d),y=b.offsetTop-a.offsetTop+(vertical?d:0);
       return [g,x,y,half];
     });
     cells.forEach(el=>{showTile(el,'');});
     board.append(...ghosts.map(([g])=>g));
     await Promise.allSettled(ghosts.map(([g,x,y,half])=>{
       const arrive=`translate(${x}px,${y}px) scale(${half ? .58 : 1})`;
       // Keep both characters legible as the blocks meet, before snapping into the word.
       const squeeze=`translate(${x}px,${y}px) scale(${vertical ? '.61,.49' : '.49,.61'})`;
       const frames=half
         ? [{transform:'translate(0,0) scale(1)'},{transform:arrive,offset:.72},{transform:squeeze,offset:.87},{transform:arrive}]
         : [{transform:'translate(0,0)'},{transform:arrive,offset:.72},{transform:arrive}];
       return g.animate(frames,{duration:result.found.length?195:125,easing:'linear',fill:'forwards'}).finished;
     }));
     ghosts.forEach(([g])=>g.remove());
   }
   if(!c.active||!board.isConnected)return;
   if(!result.found.length){settle(result);return;}
   for(const {contact:[from,to]} of result.combined){
     const a=cells[from],b=cells[to];
     const x=(a.offsetLeft+b.offsetLeft)/2+(a.offsetWidth+b.offsetWidth)/4;
     const y=(a.offsetTop+b.offsetTop)/2+(a.offsetHeight+b.offsetHeight)/4;
     sparkAt(board,x,y,'chips contact');
   }
   const intermediate=Array(grid.length).fill('');
   for(const {from,to,half} of result.moves)if(!half)intermediate[to]=grid[from];
   cells.forEach((el,i)=>showTile(el,intermediate[i]));
   const combined=result.combined.map(({to,word})=>{
     const el=cells[to];el.className='merge-cell fused-word';el.textContent=word;return el;
   });
   c.say(result.found.join('、')+' ができた！','good');
   await new Promise(resolve=>window.setTimeout(resolve,570));
   if(!c.active||!board.isConnected)return;
   if(!reduced&&typeof board.animate==='function'){
     await Promise.allSettled(combined.map(el=>el.animate(
       [{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.84)'}],
       {duration:150,easing:'ease-out',fill:'forwards'}).finished));
     for(const el of combined)el.getAnimations().forEach(animation=>animation.cancel());
   }
   if(!c.active||!board.isConnected)return;
   const last=targets.every(w=>done.has(w)||result.found.includes(w));
   if(!last)chime();
   if(c.active&&board.isConnected)settle(result);
 }
 directional(board,c,k=>{
   if(busy||dead||demoOpen)return;
   const result=mergeTurn(grid,k,targets);
   if(!result.changed){c.say('その方向には動きません。');return;}
   void showMove(result,k);
 });
 const undo=B('一手戻す',()=>{
   if(busy||demoOpen||!history.length||!c.active)return;
   const wasDead=dead;
   do{[grid,done]=history.pop();}while(wasDead&&history.length&&!canClear(grid));
   dead=!canClear(grid);paint();showControls();
   c.say(wasDead?'手詰まりの前に戻りました。':'');
 },'quiet');
 const reset=B('はじめから',()=>{if(!busy&&!demoOpen)c.redo();},'quiet');
 c.actions.append(undo,reset);paint();showControls();
}
