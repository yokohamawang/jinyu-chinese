import {bank} from './hanzi-arcade-bank.mjs?v=301.720';

const modes={
 flip:['◈','読み札めくり','漢字と読みの札を一枚ずつめくって、組を見つけよう。','#206358','#d5a659'],
 wire:['✦','ことばの星つなぎ','左の漢字と右の読みをつなぐと、星座が光るよ。','#353c76','#d091d2'],
 dial:['◷','時間のダイヤル','文字盤を回して、ことばの空欄に合う字を合わせよう。','#7b4c24','#ebbc65'],
 maze:['⌖','ことばの小路','小音を一歩ずつ動かして、順番に文字を集めよう。','#37616a','#a5c37e'],
 crane:['♜','ことばクレーン','クレーンを横に動かし、荷札に合う文字をつかもう。','#844230','#edb179'],
 forge:['▦','漢字ブロック工房','字をタップするか空いている枠へドラッグして、左から並べよう。','#344e77','#78b8ba']
};
const themes=[
 ['あいさつ広場','flip','wire','forge'],['家族のアルバム','wire','flip','forge'],
 ['時計とカレンダー','dial','forge','wire'],['まちの小路','maze','wire','crane'],
 ['買いもの横丁','crane','forge','flip'],['放課後の工房','forge','wire','flip'],
 ['忘れもの倉庫','crane','wire','maze'],['小音の一日','maze','crane','forge'],
 ['空もよう観測所','dial','flip','maze'],['ことばの組み立て室','forge','dial','wire'],
 ['ことばの星空','wire','crane','forge']
];
const $=(n,c='',t='')=>{const e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;return e};
const button=(text,fn,c='')=>{const b=$('button',c,text);b.type='button';b.onclick=fn;return b};
const zh=(text,c='')=>{const b=$('b',c,text);b.lang='zh-Hans';return b};
const shuffle=values=>{const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const unique=xs=>[...new Set(xs)];
const masked=row=>row.word.replace(row.ch,'□');
const syllables=(rows,row)=>{const py=row.py||row.ja;const clue=masked(row);return rows.some(r=>r!==row&&r.py===row.py&&masked(r)===clue)?py+' · '+row.ja:row.word===row.ch?py:py+' · '+clue};
let active=null;
function lockForgePage(){
 const body=document.body, html=document.documentElement, x=window.scrollX,y=window.scrollY;
 const props=['position','top','left','width','overflow'];
 const copy=props.map(k=>[k,body.style.getPropertyValue(k),body.style.getPropertyPriority(k)]);
 const overscroll=[html.style.getPropertyValue('overscroll-behavior'),html.style.getPropertyPriority('overscroll-behavior')];
 Object.assign(body.style,{position:'fixed',top:-y+'px',left:-x+'px',width:'100%',overflow:'hidden'});
 html.style.setProperty('overscroll-behavior','none');
 return ()=>{
  for(const [k,v,p] of copy){if(v)body.style.setProperty(k,v,p);else body.style.removeProperty(k);}
  if(overscroll[0])html.style.setProperty('overscroll-behavior',...overscroll);else html.style.removeProperty('overscroll-behavior');
  window.scrollTo({left:x,top:y,behavior:'instant'});
 };
}


export function profile(lessonId){
 const m=/^pre4-u(\d{2})-l(\d{2})$/.exec(lessonId);
 if(!m||+m[2]<1)return null;
 const [theme,...pattern]=themes[+m[1]-1]||[];
 if(!theme)return null;
 return {theme,mode:pattern[(+m[2]-1)%pattern.length],key:m[1]+'-'+m[2]};
}

export function openStationArcade({lessonId,chars,title,trigger}){
 const p=profile(lessonId),unit=bank[lessonId.slice(0,8)];
 const rows=unique(chars).map(ch=>unit?.rows[ch]).filter(Boolean);
 if(!p||rows.length<2)throw new Error('Missing station cards');
 if(active?.open){active.close();active.remove();}
 const d=$('dialog','khg-dialog');
 active=d;d.dataset.mode=p.mode;
 const [icon,name,guide,accent,gold]=modes[p.mode];
 d.style.setProperty('--khg-ink',accent);d.style.setProperty('--khg-gold',gold);
 d.setAttribute('aria-labelledby','khg-title');
 const shell=$('div','khg-shell'),head=$('header','khg-head'),titles=$('div');
 const kicker=$('span','khg-kicker','漢字ミニゲーム · '+p.theme);
 const heading=$('h2','',''+icon+' '+name);heading.id='khg-title';
 const closer=button('×',()=>d.close(),'khg-close');closer.setAttribute('aria-label','閉じる');
 titles.append(kicker,heading);head.append(titles,closer);
 const room=$('div','khg-room'),hud=$('div','khg-hud'),stage=$('span'),combo=$('span'),meter=$('progress');
 meter.setAttribute('aria-label','ゲームの進みぐあい');hud.append(stage,combo,meter);
 const info=$('p','khg-guide',guide),prompt=$('div','khg-prompt'),view=$('div','khg-board'),bar=$('div','khg-controls'),status=$('p','khg-status');
 status.setAttribute('role','status');
 const art=Object.values(window.KP_HANZI_MAIN_STORY_MAP?.[p.key]||{}).find(x=>x.src&&!x.tile)?.src;
 if(art&&/^(assets|games)\/[\w./-]+\.webp$/.test(art)&&!art.includes('..')){
  const im=$('img','khg-art');im.alt='';im.src='./'+art;im.decoding='async';
  im.addEventListener('error',()=>im.remove(),{once:true});room.append(im);
 }
 room.append(prompt,view);shell.append(head,info,hud,room,bar,status);d.append(shell);document.body.append(d);
 let ticket=0,timers=new Set(),score=0,streak=0,best=0,index=0,processed=0,scheduled=[],locked=false,keys=()=>{},dead=false;
 const pending=(fn,ms)=>{const v=ticket,id=setTimeout(()=>{timers.delete(id);if(!dead&&v===ticket)fn()},ms);timers.add(id)};
 const clear=()=>{ticket++;for(const id of timers)clearTimeout(id);timers.clear()};
 const announce=(t,kind='')=>{status.textContent=t;status.dataset.kind=kind};
 const stats=()=>{stage.textContent=processed+' / '+rows.length;combo.textContent='✦ '+score+(streak>1?' · '+streak+' コンボ':'');meter.max=rows.length;meter.value=processed};
 const cue=(a,b)=>{prompt.replaceChildren($('span','khg-task',a),$('strong','',b));};
 const fail=(t)=>{streak=0;stats();announce(t,'retry')};
 function award(text){
  streak++;best=Math.max(best,streak);score+=10+Math.max(0,streak-1)*3;processed++;stats();
  announce(text,'good');
  const fx=$('span','khg-glow','✦');fx.setAttribute('aria-hidden','true');room.append(fx);pending(()=>fx.remove(),560);
 }
 function forward(t){locked=true;award(t);pending(()=>{index++;draw();},580)}
 function finish(){
  keys=()=>{};view.replaceChildren();prompt.replaceChildren();
  const awardCard=$('section','khg-trophy');
  awardCard.append($('div','khg-medal','✦'),$('h3','','ミッション達成！'),$('p','',title),$('strong','','✦ '+score+'　／　最大 '+best+' コンボ'));
  const letters=$('div','khg-summary');for(const r of rows){const chip=$('span');chip.append(zh(r.ch),$('small','',r.py));letters.append(chip)}awardCard.append(letters);view.append(awardCard);
  bar.replaceChildren(button('もう一度',start,'khg-action'),button('学習ロードへ戻る',()=>d.close(),'khg-quiet'));
  announce('練習記録やチャレンジの結果には反映されません。');
  bar.querySelector('button')?.focus();
 }
 function resetBoard(){view.replaceChildren();bar.replaceChildren();room.querySelectorAll('.khg-glow').forEach(e=>e.remove());view.className='khg-board';keys=()=>{};locked=false;}
 function start(){clear();score=streak=best=index=processed=0;scheduled=shuffle(rows);stats();draw();}
 function draw(){
  resetBoard();announce('');
  if(index>=rows.length){finish();return;}
  if(p.mode==='flip')return flip();
  if(p.mode==='wire')return wire();
  if(p.mode==='maze')return maze();
  const row=scheduled[index];
  if(p.mode==='forge')return forge(row);
  if(p.mode==='dial')return dial(row);
  return crane(row);
 }
 function flip(){
  cue('字の札と、ことばの中での読み札','2枚をめくって組にしよう');
  view.classList.add('khg-flip-grid');
  const deck=shuffle(rows.flatMap(row=>[{row,side:'zh',face:row.ch},{row,side:'ja',face:syllables(rows,row)}]));
  const matched=new Set();
  let first=null;
  const make=card=>{
   const b=button('◈',()=>{
    if(locked||matched.has(card)||first?.card===card)return;
    reveal(b,card);
    if(!first){first={card,b};return;}
    const prev=first;first=null;locked=true;
    if(prev.card.row===card.row){
     matched.add(card);matched.add(prev.card);b.dataset.state=prev.b.dataset.state='match';
     award(card.row.ch+' · '+card.row.py);
     pending(()=>{b.disabled=prev.b.disabled=true;locked=false;if(matched.size===deck.length){index=rows.length;draw();}},520);
    }else{
     fail('見えた札を覚えて、次の組を探そう。');
     pending(()=>{hide(prev.b);hide(b);locked=false},680);
    }
   },'khg-card');
   hide(b);return b;
  };
  const hide=b=>{b.textContent='◈';b.dataset.state='back';b.removeAttribute('lang');b.setAttribute('aria-label','伏せた札をめくる');};
  const reveal=(b,c)=>{b.textContent=c.face;b.dataset.state=c.side;b.lang=c.side==='zh'?'zh-Hans':'ja';b.setAttribute('aria-label',c.face);};
  deck.forEach(c=>view.append(make(c)));
 }
 function wire(){
  cue('星座パネル','左の字 → ことばの中での読み');
  view.classList.add('khg-wire');
  const left=$('div'),right=$('div'),links=$('div','khg-lines');
  const l=shuffle(rows),r=shuffle(rows);const glow=['#ffe3a7','#e0bbff','#a9f2e4'];
  let selected=null;const done=new Set();
  l.forEach((item,i)=>{const b=button(item.ch,()=>{
   if(done.has(item)||locked)return;
   selected=item;for(const n of left.children)n.setAttribute('aria-pressed',String(n===b));announce('');
  },'khg-star');b.lang='zh-Hans';b.setAttribute('aria-pressed','false');left.append(b)});
  r.forEach((item,j)=>{const b=button(syllables(rows,item),()=>{
   if(done.has(item)||locked)return;
   if(!selected){announce('まず左の漢字を選ぼう。');return}
   if(item!==selected){fail('読みをよく見て、もう一度つなごう。');return}
   done.add(item);const i=l.indexOf(item);b.disabled=left.children[i].disabled=true;selected=null;
   const line=$('span');line.style.cssText='--khg-from:'+((i+.5)*100/l.length)+'%;--khg-to:'+((j+.5)*100/r.length)+'%;--khg-line:'+glow[(done.size-1)%glow.length];links.append(line);
   award(item.ch+' · '+item.py);
   if(done.size===rows.length){locked=true;pending(()=>{index=rows.length;draw()},650);}
  },'khg-star');right.append(b)});
  view.append(left,links,right);
 }
 function fillCue(row,lead){
  const a=Array.from(row.word),n=a.indexOf(row.ch);
  if(n>=0)a[n]='□';
  cue(lead,row.ja);prompt.append(zh(a.join(''),'khg-blank'));
 }
 function forge(row){
  cue('ブロックを左から',row.ja);view.classList.add('khg-forge');
  const word=Array.from(row.word);
  const tiles=$('div','khg-slots'),stock=$('div','khg-stock');
  const choices=shuffle([...word,...unique(rows.map(r=>r.ch)).filter(x=>!word.includes(x)).slice(0,2)]);
  const picked=[];
  let held=null;
  const undo=button('一つ戻す',()=>{if(!locked&&picked.length){const b=picked.pop();b.disabled=false;renderTiles();announce('') }},'khg-quiet');
  const help=button('読みのヒント',()=>announce(row.wordPy),'khg-quiet');
  function renderTiles(){tiles.replaceChildren(...word.map((_,j)=>zh(picked[j]?.textContent||'','khg-slot'+(j===picked.length?' khg-slot-next':''))));undo.disabled=!picked.length||locked;}
  function choose(b){
    if(locked||b.disabled)return;
    if(b.textContent!==word[picked.length]){fail('次の場所に入る字を選び直そう。');return;}
    picked.push(b);b.disabled=true;renderTiles();
    if(picked.length===word.length){undo.disabled=true;help.disabled=true;forward(row.word+' · '+row.wordPy);}
  }
  function inSlot(x,y){
   const r=tiles.children[picked.length]?.getBoundingClientRect();
   return !!r&&x>=r.left-8&&x<=r.right+8&&y>=r.top-9&&y<=r.bottom+9;
  }
  function stopHolding(){
   if(!held)return;
   const h=held;held=null;
   h.b.classList.remove('khg-source');h.ghost?.remove();
   tiles.classList.remove('khg-forge-over');
   if(h.b.hasPointerCapture(h.id))h.b.releasePointerCapture(h.id);
  }
  choices.forEach(ch=>{
   const b=button(ch,()=>choose(b),'khg-block');b.lang='zh-Hans';stock.append(b);
   b.addEventListener('pointerdown',e=>{
    if(held||locked||b.disabled||!e.isPrimary||e.button!==0)return;
    held={b,id:e.pointerId,x:e.clientX,y:e.clientY};
    b.setPointerCapture(e.pointerId);
   });
   b.addEventListener('pointermove',e=>{
    const h=held;if(h?.id!==e.pointerId||h.b!==b)return;
    if(!h.ghost){
     if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<5)return;
     h.ghost=zh(ch,'khg-forge-ghost');h.ghost.setAttribute('aria-hidden','true');
     d.append(h.ghost);b.classList.add('khg-source');
    }
    h.ghost.style.transform='translate3d('+e.clientX+'px,'+(e.clientY-17)+'px,0) translate(-50%,-50%)';
    tiles.classList.toggle('khg-forge-over',inSlot(e.clientX,e.clientY));
   });
   b.addEventListener('pointerup',e=>{
    if(held?.id!==e.pointerId||held.b!==b)return;
    const dragged=!!held.ghost,ok=dragged&&inSlot(e.clientX,e.clientY);
    stopHolding();
    if(!dragged)return;
    const swallow=ev=>ev.stopImmediatePropagation();
    b.addEventListener('click',swallow,true);setTimeout(()=>b.removeEventListener('click',swallow,true),0);
    if(ok)choose(b);else announce('光っている枠に置こう。');
   });
   const cancel=e=>{if(held?.id===e.pointerId&&held.b===b)stopHolding();};
   b.addEventListener('pointercancel',cancel);b.addEventListener('lostpointercapture',cancel);
   b.addEventListener('contextmenu',e=>e.preventDefault());
  });
  view.append(tiles,stock);bar.append(undo,help);renderTiles();
 }
 function dial(row){
  fillCue(row,'文字盤の上のマークに合わせる');
  view.classList.add('khg-dial-view');
  const order=shuffle(rows);let position=0,turns=0;
  const disc=$('div','khg-dial'),pointer=$('span','khg-pointer','▼'),labels=order.map(r=>zh(r.ch,'khg-dial-glyph'));
  disc.append(...labels,$('span','khg-hub','輪'));
  view.append(disc,pointer);
  const drawDial=()=>{
   disc.style.setProperty('--khg-turn',turns*360/order.length+'deg');
   labels.forEach((cell,i)=>cell.dataset.current=String(i===position));
  };
  labels.forEach((cell,i)=>cell.style.setProperty('--khg-angle',i*360/order.length+'deg'));
  const move=step=>{if(locked)return;position=(position-step+order.length)%order.length;turns+=step;drawDial();};
  const confirm=()=>{if(locked)return;if(order[position]===row){view.classList.add('khg-landed');forward(row.word+' · '+row.wordPy)}else fail('文字盤を回して、もう一度。')};
  bar.append(button('↶ 回す',()=>move(-1),'khg-quiet'),button('合わせる',confirm,'khg-action'),button('回す ↷',()=>move(1),'khg-quiet'));
  keys=k=>{if(k==='ArrowLeft')move(-1);if(k==='ArrowRight')move(1);};
  drawDial();
 }
 function crane(row){
  fillCue(row,'つかむ字を選ぼう');
  view.classList.add('khg-crane');
  const options=shuffle(rows),rack=$('div','khg-rack'),hook=$('div','khg-hook','⌄');
  hook.setAttribute('aria-hidden','true');view.prepend(hook);
  let x=Math.floor(options.length/2);
  const move=i=>{if(!locked&&i>=0&&i<options.length){x=i;drawCrane()}};
  const cells=options.map((r,i)=>button(r.ch,()=>move(i),'khg-crate'));
  const grab=button('つかむ',()=>{
   if(locked)return;locked=true;grab.disabled=true;view.classList.add('khg-grab');
   pending(()=>{
    view.classList.remove('khg-grab');
    if(options[x]===row){cells[x].classList.add('khg-picked');forward(row.word+' · '+row.wordPy)}
    else{locked=false;grab.disabled=false;fail('ちがう荷物だ。横に動かしてもう一度。')}
   },370);
  },'khg-action');
  const drawCrane=()=>{view.style.setProperty('--khg-x',((x+.5)/options.length*100)+'%');cells.forEach((b,i)=>b.setAttribute('aria-pressed',String(x===i)));};
  cells.forEach(b=>{b.lang='zh-Hans';rack.append(b)});rack.style.setProperty('--khg-count',String(cells.length));view.append(rack);
  bar.append(button('←',()=>move(x-1),'khg-quiet'),grab,button('→',()=>move(x+1),'khg-quiet'));
  keys=k=>{if(k==='ArrowLeft')move(x-1);if(k==='ArrowRight')move(x+1);};
  drawCrane();
 }
 function maze(){
  cue('一歩ずつ進む','次の字：'+syllables(rows,scheduled[0]));
  view.classList.add('khg-maze');
  const walls=new Set([6,7,12,16,17]),seeds=shuffle([2,9,15,22,24]).slice(0,rows.length);
  const board=$('div','khg-maze-grid'),remaining=new Map(seeds.map((cell,i)=>[cell,scheduled[i]]));
  let pos=20,step=0;
  const mover=$('span','khg-pawn');mover.setAttribute('aria-hidden','true');
  const avatar=$('img');avatar.alt='';avatar.src='./games/hanzi-station/town/assets/xiaoyin-courier.webp';
  avatar.addEventListener('error',()=>mover.replaceChildren('◆'),{once:true});mover.append(avatar);
  const cells=Array.from({length:25},(_,i)=>{
   if(walls.has(i)){const mark=$('span','khg-wall');mark.setAttribute('aria-hidden','true');board.append(mark);return mark;}
   const b=button('',()=>walk(i),'khg-cell');
   b.lang='zh-Hans';board.append(b);return b;
  });
  const neighbor=(i,j)=>Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1;
  function paint(){
   cells.forEach((cell,i)=>{
    if(walls.has(i))return;const token=remaining.get(i);cell.textContent=token?.ch||'';
    cell.dataset.has=String(!!token);cell.dataset.pos=String(i===pos);
    cell.disabled=!neighbor(i,pos);
    cell.setAttribute('aria-label',token?token.ch:'道 '+(i+1));
   });
   mover.style.setProperty('--khg-col',pos%5);mover.style.setProperty('--khg-row',Math.floor(pos/5));
   if(step<rows.length)cue('一歩ずつ進む','次の字：'+syllables(rows,scheduled[step]));
  }
  function walk(i){
   if(locked||i<0||i>=25||walls.has(i)||!neighbor(i,pos))return;
   const item=remaining.get(i);
   pos=i;
   if(item&&item!==scheduled[step])announce('この字はあとで集めます。');
   if(item&&item===scheduled[step]){remaining.delete(i);step++;award(item.ch+' · '+item.py);}
   paint();
   if(step===rows.length){locked=true;pending(()=>{index=rows.length;draw()},620)}
  }
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5};
  keys=k=>{if(k in delta)walk(pos+delta[k]);};
  bar.append(...[['↑','ArrowUp'],['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight']].map(([glyph,key])=>button(glyph,()=>keys(key),'khg-quiet')));
  board.append(mover);view.append(board);paint();
  announce('隣のマスか矢印で移動できます。');
 }
 d.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){e.preventDefault();keys(e.key)}});
 const unlockPage=p.mode==='forge'?lockForgePage():()=>{};
 d.addEventListener('close',()=>{unlockPage();dead=true;clear();d.remove();if(active===d)active=null;if(trigger?.isConnected)trigger.focus({preventScroll:true});},{once:true});
 d.showModal();start();closer.focus();
 return d;
}
