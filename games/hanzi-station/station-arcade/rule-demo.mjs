const el=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const shape=(x,y,w,h,fill='#e2eeeb',stroke='#9fbbb4')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'" stroke="'+stroke+'"/>';
const text=(x,y,s,size=23,fill='#19373b')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" font-weight="800" fill="'+fill+'" font-size="'+size+'">'+s+'</text>';
const face=(x,y,s,fill,w=54)=>shape(x,y,w,40,fill)+text(x+w/2,y+20,s,s.length>2?18:22);
const finger=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff7d3" fill-opacity=".9" stroke="#7e5424" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#7e5424"/>';
const good='#c0e4d2',paper='#fff5d4',lilac='#e5d6ee',warm='#ffdd9c';
const clip=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
const lerp=(a,b,p)=>a+(b-a)*p;
const translate=(x,y,html)=>'<g transform="translate('+x+' '+y+')">'+html+'</g>';
const alpha=(a,html)=>'<g opacity="'+a+'">'+html+'</g>';
const pawn=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="18" fill="#29635c" stroke="#d3fff1" stroke-width="2"/>'+text(x,y,'小音',13,'white');
export const demos={
 tiles:{
  steps:['表に出ている「你」をタップ。','次に、読みの「nǐ」をタップ。','ペアが消えて、下の札が出てくる。'],
  art:(p,i)=>face(36,52,'好',good)+face(109,28,'谢',paper)+alpha(1-clip(p,.67,.78),face(30,34,'你',i>0?good:paper)+face(183,34,'nǐ',i>1?good:paper))+
   (p<.72?finger(p<.4?74:224,66):text(64,99,'↑',18,'#32645b'))
 },
 paths:{
  steps:['「你」に指を置く。','壁をよけて、指を離さずになぞる。','「nǐ」まで線がつながった！'],
  art:(p)=>{
   const t=clip(p,.16,.80)*151,x=t<43?59+t:t<82?102:102+t-82,y=t<43?34:t<82?34+t-43:73;
   const line='<path d="M59 34h43v39h69" fill="none" stroke="#257f70" stroke-width="5" stroke-linecap="round" pathLength="151" stroke-dasharray="'+t+' 151"/>';
   const grid=[0,1,2,3,4,5].map(i=>shape(30+i%3*57,14+Math.floor(i/3)*39,56,38,i===2?'#425c67':i===0||i===5?paper:'#e0ecee')).join('');
   return translate(22,4,grid+line+text(58,34,'你',21)+text(171,73,'nǐ',19)+text(172,32,'╱╱',17,'#d9e9ec')+finger(x,y));
  }
 },
 wheels:{
  steps:['外の輪だけ回して、上の印に「五」を。','次に、中の輪だけ回して「点」を。','最後に、内の輪だけ回して「半」を。','上の印を外から読むと「五点半」。'],
  beats:[0,.26,.52,.80],
  still:[.23,.49,.75,1],
  duration:7800,
  art:(p,i)=>{
   const angles=[
     Math.PI/2*(1-clip(p,.05,.20)),
     -Math.PI/2*(1-clip(p,.31,.46)),
     Math.PI/2*(1-clip(p,.57,.72))
   ];
   const cx=83,cy=63,radii=[48,32,16];
   const rings=[['五','三','一','六'],['点','日','分','月'],['半','整','刻','钟']];
   const colors=['#efcf9f','#fbdfb2','#fff1ce'];
   const ring=(r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="#aa8254" stroke-width="1.5"/>';
   const discs=colors.map((fill,j)=>ring(56-j*16,fill)).join('');
   const active=i<3?'<circle cx="'+cx+'" cy="'+cy+'" r="'+radii[i]+'" fill="none" stroke="#ffefab" stroke-width="13"/>':'';
   const letters=rings.map((items,k)=>'<g data-demo-ring="'+k+'">'+items.map((ch,j)=>{
     const t=angles[k]+j*Math.PI/2;
     return text(cx+Math.sin(t)*radii[k],cy-Math.cos(t)*radii[k],ch,16-k*2);
   }).join('')+'</g>').join('');
   const aligned=['五','点','半'].map((ch,j)=>text(172+j*27,77,angles[j]===0?ch:'○',20,angles[j]===0?'#326454':'#805a34')).join('');
   return discs+active+letters+text(cx,5,'▼',12,'#976027')+text(199,29,'5時半',20)+
      (i===3?text(199,78,'五点半',28,'#326454'):text(199,52,['外の輪','中の輪','内の輪'][i],17,'#795331')+aligned);
  }
 },
 mazes:{
  steps:['日本語を見て、入る字を考えよう。','意味に合う字のマスへ、1マスずつ進む。','取った字だけ空欄に入る。'],
  art:(p,i)=>{
   const x=lerp(41,101,clip(p,.30,.62));
   return shape(12,42,57,53)+shape(73,42,57,53,paper,'#9b7a46')+shape(134,42,57,53,paper,'#9b7a46')+
    (i<2?text(101,68,'回',21):'')+text(162,68,'去',21)+text(208,14,'家に帰る',15)+
    text(232,39,i===2?'回　□':'□　□',19,'#326454')+pawn(x,68)+(i===0?finger(112,84):'');
  }
 },
 sorts:{
  steps:['いちばん上の「本」を選ぶ。','空の棚か、同じ「本」の上へ動かす。','同じ漢字が一つの棚にそろう。'],
  art:(p,i)=>{
   const t=clip(p,.31,.70),x=lerp(36,163,t);
   return shape(28,16,80,96,'#776350','#9c825e')+shape(155,16,80,96,'#776350','#9c825e')+
    face(36,65,'杯',paper,64)+face(163,65,'本',good,64)+face(x,23,'本',good,64)+
    (i===0?finger(91,52):i===1?text(132,31,'→',18):text(232,18,'✓',16,'#376e54'));
  }
 },
 merges:{
  steps:['「买」は左の端。「书」はとなりのマス。','←を押すと「书」が1マス動いて、ぶつかる。','「买书」になり、光って消える。'],
  art:(p,i)=>{
   const t=clip(p,.30,.59),shine=clip(p,.78,.90);
   const row=[15,77,139,201].map(x=>shape(x,43,58,47,'#685b70','#7d6e87')).join('');
   const tiles=alpha(1-clip(p,.62,.69),face(17,46,'买',good)+face(lerp(80,49,t),46,'书',good));
   const fused=alpha(clip(p,.62,.69)*(1-clip(p,.82,.93)),face(29,46,'买书',warm,79));
   return row+tiles+fused+(i===1?text(211,29,'←',24):'')+alpha(shine,text(132,107,'✓ 买书',18,'#29634f'));
  }
 }
};

function mergeBoardArt(p,i){
 const back=shape(2,2,264,264,'#3d3046','#3d3046');
 const grid=Array.from({length:16},(_,j)=>shape(8+j%4*64,8+Math.floor(j/4)*64,61,61,'#685b70','#685b70')).join('');
 const tile=(x,y,word,fill)=>shape(x,y,61,61,fill,fill)+text(x+30.5,y+30.5,word,word.length===2?23:31);
 const moving=lerp(72,42,clip(p,.30,.60)),made=clip(p,.61,.68);
 const two=alpha(1-made,tile(8,72,'买',good)+tile(moving,72,'书',good));
 const flash=clip(p,.57,.63)*(1-clip(p,.67,.78));
 const rays=Array.from({length:8},(_,j)=>{
   const a=j*Math.PI/4,r=26+clip(p,.57,.78)*18,x=60+Math.cos(a)*r,y=101+Math.sin(a)*r;
   return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="#ffdd99"/>';
 }).join('');
 const word=alpha(made*(1-clip(p,.81,.93)),tile(8,72,'买书',warm));
 return back+grid+two+word+alpha(flash,rays)+(i===1?text(161,102,'←',39,'#fff3d0'):'')+
   alpha(clip(p,.84,.97),text(133,158,'✓ 买书',28,'#e0ffdf'));
}

export function makeRuleDemo(mode,{onBoard=false}={}){
 const {steps,art,beats=[0,.29,.64],still=[0,.48,.89],duration=5300}=demos[mode];
 const box=el('section','rule-demo'),head=el('div','rule-demo-head'),button=el('button','rule-demo-button','もう一度見る'), screen=el('div','rule-demo-screen'),note=el('p','rule-demo-note'),body=el('ol','rule-demo-accessible');
 head.append(el('strong','',onBoard?'お手本を再生中':'動きで見る'),button);button.type='button';
 screen.setAttribute('aria-hidden','true');note.setAttribute('aria-hidden','true');
 steps.forEach(s=>body.append(el('li','',s)));
 box.append(head,screen,note,body);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let raf=0,started=0,last=-1,manual=0,painted=0;
 function draw(p,i){
   if(i!==last){last=i;note.textContent=(i+1)+' / '+steps.length+'　'+steps[i];}
   screen.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 268 '+(onBoard?268:121)+'" focusable="false">'+(onBoard?mergeBoardArt(p,i):art(p,i))+'</svg>';
 }
 function stop(){if(raf)window.cancelAnimationFrame(raf);raf=0;}
 function tick(now){
   const p=Math.min(1,(now-started)/duration);
   if(now-painted>=33||p===1){painted=now;draw(p,beats.reduce((step,beat,i)=>p>=beat?i:step,0));}
   raf=p<1&&box.isConnected?window.requestAnimationFrame(tick):0;
 }
 function start(){stop();if(reduced){draw(still[0],0);return;}started=performance.now();draw(0,0);raf=window.requestAnimationFrame(tick);}
 if(reduced)button.textContent='次の動き';
 button.onclick=()=>{if(reduced){manual=(manual+1)%steps.length;draw(still[manual],manual);}else start();};
 draw(0,0);
 return {box,start,stop};
}
