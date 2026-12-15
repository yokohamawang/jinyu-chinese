/* Supplemental stroke medians from hanzi-writer-data (ARPHICPL.TXT). */
window.KP_GRADE4_EXTRA_MEDIANS={"們":[[[278,-818],[304,-794],[315,-767],[285,-702],[245,-629],[163,-503],[102,-425],[47,-371]],[[230,-550],[238,-493],[239,-416],[229,-204],[216,-97],[222,-32]],[[357,-683],[386,-652],[396,-591],[395,-310],[379,-135],[384,-64]],[[418,-668],[431,-662],[518,-692],[548,-668],[540,-600],[538,-488],[531,-466],[517,-465]],[[424,-559],[444,-575],[483,-576]],[[425,-453],[428,-462],[511,-483]],[[628,-746],[650,-722],[662,-695],[665,-543],[675,-483]],[[676,-734],[687,-725],[705,-723],[812,-752],[831,-745],[859,-717],[861,-76],[839,-28],[726,-72]],[[690,-612],[738,-633],[789,-632]],[[696,-508],[707,-517],[730,-522],[806,-531],[825,-522]]],"邊":[[[628,-835],[596,-833],[560,-774],[550,-767]],[[461,-756],[494,-717],[505,-599],[521,-531]],[[508,-742],[523,-738],[681,-778],[714,-768],[732,-745],[719,-709],[689,-555]],[[520,-679],[637,-702],[653,-697]],[[531,-611],[537,-620],[627,-640],[657,-637]],[[538,-544],[547,-555],[658,-570],[669,-577]],[[574,-542],[618,-510],[627,-494]],[[396,-483],[405,-445],[373,-364],[370,-336]],[[431,-427],[445,-435],[566,-462],[661,-475],[747,-495],[809,-498],[835,-488],[852,-465],[791,-390]],[[518,-434],[531,-413],[520,-386],[475,-333],[446,-314]],[[631,-456],[647,-442],[650,-388],[672,-368],[700,-363],[748,-374],[772,-370]],[[572,-365],[617,-332]],[[427,-271],[477,-267],[719,-316],[773,-312]],[[616,-242],[632,-246],[673,-240],[706,-222],[712,-212],[690,-144],[658,-87],[633,-66],[561,-110]],[[605,-258],[584,-245],[552,-197],[519,-166],[472,-134],[413,-112]],[[195,-691],[282,-642],[301,-613]],[[82,-415],[138,-415],[226,-441],[247,-435],[261,-421],[253,-377],[219,-301],[225,-270],[269,-194],[271,-162],[255,-126]],[[86,-89],[132,-79],[208,-106],[266,-107],[318,-95],[606,1],[724,29],[801,28],[950,-5]]],"售":[[[352,-797],[368,-781],[381,-748],[359,-707],[305,-632],[220,-533],[147,-463],[101,-430]],[[318,-595],[318,-572],[331,-547],[327,-386],[317,-307],[323,-249]],[[522,-829],[599,-789],[622,-760]],[[413,-674],[443,-667],[507,-670],[600,-686],[699,-712],[754,-711]],[[457,-540],[488,-541],[667,-583],[715,-578]],[[446,-436],[479,-435],[687,-476],[730,-471]],[[557,-653],[584,-636],[591,-625],[586,-375],[570,-351]],[[356,-307],[364,-300],[401,-297],[541,-322],[727,-344],[758,-344],[813,-328]],[[316,-180],[317,-172],[360,-127],[396,48]],[[317,-183],[389,-164],[540,-185],[644,-211],[684,-212],[712,-193],[725,-176],[695,-79],[668,-60]],[[413,-16],[435,-3],[657,-29],[706,-29],[736,-18]]],"裡":[[[303,-795],[390,-746],[409,-717]],[[89,-500],[145,-487],[298,-532],[334,-529],[338,-524],[323,-475],[221,-313],[138,-215],[43,-135]],[[288,-369],[301,-323],[297,-185],[285,-63],[290,2]],[[424,-435],[441,-409],[401,-359],[391,-359]],[[361,-350],[434,-296],[453,-262]],[[472,-646],[501,-623],[512,-596],[564,-356]],[[531,-643],[547,-634],[632,-655],[799,-683],[832,-682],[858,-671],[881,-642],[860,-574],[843,-477],[818,-402],[824,-367]],[[593,-508],[734,-539],[768,-533]],[[583,-374],[594,-388],[615,-394],[720,-416],[775,-421]],[[635,-631],[672,-611],[678,-583],[674,-162],[673,-145],[653,-124]],[[561,-242],[583,-236],[633,-238],[764,-267],[813,-267]],[[402,-81],[453,-71],[682,-102],[878,-119],[918,-114],[966,-97]]]};
/* Open-answer handwriting: local suggestions by default, optional one-character online lookup. */
(() => {
 'use strict';
 const N=10, D=260;
 const onlineEndpoint='https://inputtools.google.com/request?ime=handwriting&app=demopage&cs=1&oe=UTF-8';
 let reference;
 const el=(p,tag,label)=>{const x=document.createElement(tag);if(label)x.textContent=label;if(tag==='button')x.type='button';p.append(x);return x;};
 function normalize(lines,flex=0){
  const pts=lines.flat();
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);
  const dim=Math.max(hiX-loX,hiY-loY,1), cx=(loX+hiX)/2,cy=(loY+hiY)/2;
  const dx=dim*(1-flex)+Math.max(hiX-loX,1)*flex,dy=dim*(1-flex)+Math.max(hiY-loY,1)*flex;
  return lines.map(line=>{
   const measure=[0];
   for(let i=1;i<line.length;i++)measure.push(measure[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
   const total=measure.at(-1);
   return Array.from({length:N},(_,i)=>{
    const t=total*i/(N-1);
    let a=0;while(a+1<line.length-1&&measure[a+1]<t)a++;
    const b=Math.min(a+1,line.length-1), w=(t-measure[a])/(measure[b]-measure[a]||1);
    return [(line[a][0]+w*(line[b][0]-line[a][0])-cx)/dx,(line[a][1]+w*(line[b][1]-line[a][1])-cy)/dy];
   });
  });
 }
 function shapeCost(a,b,reversed=false){let d=0;for(let i=0;i<N;i++){const v=b[reversed?N-1-i:i];d+=Math.hypot(a[i][0]-v[0],a[i][1]-v[1]);}return d/N;}

 const simplified=Object.freeze({"並":"并","來":"来","係":"系","個":"个","側":"侧","傘":"伞","備":"备","冊":"册","別":"别","動":"动","務":"务","員":"员","問":"问","園":"园","報":"报","場":"场","寧":"宁","尋":"寻","師":"师","庫":"库","張":"张","強":"强","後":"后","復":"复","態":"态","慣":"惯","掃":"扫","掛":"挂","採":"采","換":"换","時":"时","書":"书","業":"业","機":"机","欄":"栏","決":"决","涼":"凉","準":"准","漢":"汉","潔":"洁","熱":"热","現":"现","異":"异","確":"确","種":"种","筆":"笔","節":"节","範":"范","簡":"简","約":"约","紅":"红","紙":"纸","級":"级","細":"细","紹":"绍","終":"终","組":"组","結":"结","緒":"绪","練":"练","習":"习","聞":"闻","職":"职","華":"华","葉":"叶","複":"复","見":"见","計":"计","記":"记","許":"许","評":"评","詞":"词","試":"试","話":"话","該":"该","誌":"志","認":"认","誕":"诞","誘":"诱","語":"语","誰":"谁","調":"调","謝":"谢","議":"议","護":"护","貝":"贝","財":"财","買":"买","貸":"贷","資":"资","質":"质","贈":"赠","車":"车","較":"较","連":"连","週":"周","進":"进","遊":"游","運":"运","過":"过","達":"达","違":"违","遠":"远","選":"选","郵":"邮","鉛":"铅","銀":"银","録":"录","鍵":"键","鏡":"镜","長":"长","門":"门","閉":"闭","開":"开","間":"间","陽":"阳","階":"阶","際":"际","離":"离","難":"难","電":"电","韻":"韵","響":"响","順":"顺","頑":"顽","領":"领","頭":"头","頻":"频","題":"题","額":"额","願":"愿","類":"类","風":"风","飛":"飞","飯":"饭","飲":"饮","飼":"饲","飾":"饰","館":"馆","魚":"鱼","鮮":"鲜","鳥":"鸟","紀":"纪","預":"预","論":"论","構":"构","補":"补","婦":"妇","線":"线","購":"购","孫":"孙","親":"亲","絡":"络","減":"减","極":"极","請":"请","敗":"败","諾":"诺","捨":"舍","釣":"钓","煩":"烦","恥":"耻","測":"测","導":"导","鳴":"鸣","誤":"误","協":"协","積":"积","緊":"紧","鍛":"锻","們":"们","邊":"边","裡":"里"});
 // Common free-writing form: connected vertical in 走 and a shallow rising final stroke.
 const inkVariants=[['起',[[[25,10],[24,28],[25,52],[28,69]],[[11,29],[24,26],[39,27]],[[13,47],[26,44],[39,41]],[[37,56],[47,57],[54,53]],[[16,57],[12,73],[4,88]],[[15,73],[18,79],[49,80],[78,79],[91,78],[96,73]],[[55,25],[67,22],[78,18],[84,18],[84,23],[74,41]],[[63,43],[76,42],[87,41]],[[69,43],[64,49],[65,57],[71,61],[80,61],[91,55],[91,48]]]]];
 const gridSize=23;
 function inkRaster(strokes){
  const n=gridSize, cells=new Uint8Array(n*n);
  function dot(x,y){let i=Math.max(0,Math.min(n-1,Math.round((x+.5)*(n-1)))),j=Math.max(0,Math.min(n-1,Math.round((y+.5)*(n-1))));cells[j*n+i]=1;}
  for(const stroke of strokes){
   let [x,y]=stroke[0];dot(x,y);
   for(const [a,b] of stroke.slice(1)){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))*n*1.5));
    for(let i=1;i<=steps;i++)dot(x+(a-x)*i/steps,y+(b-y)*i/steps);
    x=a;y=b;
   }
  }
  const points=[];
  const d=new Float32Array(n*n);
  for(let i=0;i<cells.length;i++){d[i]=cells[i]?0:2*n;if(cells[i])points.push(i);}
  for(let pass=0;pass<2;pass++){
   const sign=pass?-1:1;
   for(let k=0;k<d.length;k++){
    const j=pass?d.length-k-1:k,x=j%n,y=(j-x)/n;
    if(x*sign>=(pass?-(n-2):1))d[j]=Math.min(d[j],1+d[j-sign]);
    const above=y-sign;
    if(above<0||above>=n)continue;
    const t=above*n+x;
    d[j]=Math.min(d[j],1+d[t],x?1.414+d[t-1]:Infinity,x<n-1?1.414+d[t+1]:Infinity);
   }
  }
  return {points,d};
 }
 function layoutCost(a,b){
   const directed=(p,d)=>p.reduce((sum,i)=>sum+Math.min(8,d[i]),0)/p.length;
   return (directed(a.points,b.d)+directed(b.points,a.d))*.5/gridSize;
 }
 function signatures(lines){
  return lines.map(points=>{
   const [a,b]=[points[0],points.at(-1)],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
   const path=points.slice(1).reduce((v,p,i)=>v+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
   const norm=Math.max(path,.08);
   return {x,y,path,curve:points.map(p=>[(p[0]-x)/norm,(p[1]-y)/norm])};
  });
 }
 function signatureCost(a,b){
   const angle=Math.min(shapeCost(a.curve,b.curve),shapeCost(a.curve,b.curve,true)+.038);
   const place=Math.hypot(a.x-b.x,a.y-b.y);
   const length=Math.abs(a.path-b.path);
   return angle*.43+place*.36+length*.16;
 }
 function orderedCost(a,b){
   const n=b.length,d=Array.from({length:n+1},(_,i)=>i*.135);
   for(let i=1;i<=a.length;i++){
     let prev=d[0];d[0]=i*.135;
     for(let j=1;j<=n;j++){
       const left=d[j];
       d[j]=Math.min(d[j]+.135,d[j-1]+.135,prev+signatureCost(a[i-1],b[j-1]));
       prev=left;
     }
   }
   return d[n]/Math.max(a.length,b.length);
 }
 function pairCost(a,b){
   const edges=[];
   for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
    edges.push([signatureCost(a[i],b[j])+Math.min(.016,Math.abs(i-j)*.003),i,j]);
   }
   edges.sort((a,b)=>a[0]-b[0]);
   const usedA=new Uint8Array(a.length),usedB=new Uint8Array(b.length);
   let sum=0;
   for(const [d,i,j] of edges)if(!usedA[i]&&!usedB[j]){usedA[i]=usedB[j]=1;sum+=d;}
   return (sum+Math.abs(a.length-b.length)*.135)/Math.max(a.length,b.length);
 }
 function candidates(lines){
  if(!reference)reference=Object.entries({...window.KP_WRITE_MEDIANS,...window.KP_GRADE4_EXTRA_MEDIANS}).concat(inkVariants)
   .filter(([,v])=>Array.isArray(v)&&v.length&&v.every(x=>x.length))
   .map(([char,v])=>{
    const strokes=normalize(v), flex=normalize(v,.75);
    return {char,sig:signatures(strokes),flexSig:signatures(flex),raster:inkRaster(strokes),flexRaster:inkRaster(flex)};
   });
  const strokes=normalize(lines), flexible=normalize(lines,.75);
  const sig=signatures(strokes),flexSig=signatures(flexible),ink=inkRaster(strokes),flexInk=inkRaster(flexible);
  const ranked=reference.flatMap(ref=>{
   const diff=Math.abs(strokes.length-ref.sig.length);
   if(diff>Math.min(6,Math.max(2,Math.round(ref.sig.length*.45))))return [];
   const shape=layoutCost(ink,ref.raster),flex=layoutCost(flexInk,ref.flexRaster);
   const layout=Math.min(shape,flex+.002);
   const rank=layout+diff*.007;
   return [{ref,diff,layout,rank}];
  }).sort((a,b)=>a.rank-b.rank).slice(0,160);
  for(const item of ranked){
   const {ref,diff}=item;
   const inOrder=Math.min(orderedCost(sig,ref.sig),orderedCost(flexSig,ref.flexSig));
   const freeOrder=Math.min(pairCost(sig,ref.sig),pairCost(flexSig,ref.flexSig));
   const structure=Math.min(freeOrder+.006,inOrder);
   item.rank=item.layout*.24+structure*.76+diff*.004;
  }
  return [...new Set(ranked.sort((a,b)=>a.rank-b.rank).map(x=>simplified[x.ref.char]||x.ref.char))].slice(0,8);
 }
 function mount(input){
  if(!input||input.dataset.inkReady)return;
  const wrap=document.createElement('div');wrap.className='g4-ink-answer';input.before(wrap);
  const mode=el(wrap,'button','✎ 手書きで入力');mode.className='g4-ink-mode';mode.setAttribute('aria-expanded','false');
  const panel=el(wrap,'section');panel.hidden=true;panel.setAttribute('aria-label','手書き入力');
  const answer=el(panel,'div');answer.className='g4-ink-draft';
  const draft=el(answer,'div');draft.lang='zh-Hans';draft.setAttribute('aria-label','入力した文');
  const back=el(answer,'button','⌫');back.setAttribute('aria-label','入力した文字を一つ消す');
  const pad=el(panel,'canvas');pad.width=pad.height=D;pad.setAttribute('aria-label','手書きするマス');
  const status=el(panel,'p');status.setAttribute('role','status');
  const list=el(panel,'div');list.className='g4-ink-candidates';list.setAttribute('aria-label','手書きの候補');list.hidden=true;
  const action=el(panel,'div');action.className='g4-ink-actions';
  const undo=el(action,'button','一画戻す'),clear=el(action,'button','書き直す'),finish=el(action,'button','入力を終える');
  finish.className='g4-ink-finish';
  const extra=el(panel,'details');extra.className='g4-ink-extra';extra.hidden=true;
  el(extra,'summary','文字が見つからないとき');
  el(extra,'p','書いた1文字の筆跡だけをGoogleに送って候補を探します。入力済みの文は送信しません。');
  const online=el(extra,'button','オンラインで候補を探す');
  const ctx=pad.getContext('2d');if(!ctx){wrap.remove();return;}
  input.dataset.inkReady='1';
  const idle='一文字ずつ書くと、候補が出ます。';
  let active=null, lines=[], timer=0, caret=[input.value.length,input.value.length];
  let search=null, localChoices=[];
  const canSuggest=()=>lines.length>0&&active===null&&!panel.hidden&&!input.readOnly&&!input.disabled&&wrap.isConnected;
  function stopSearch(){
   if(search)search.abort();
   search=null;online.disabled=false;
  }
  function updateDraft(){
   draft.textContent=input.value||'ここに文字が入ります';
   draft.lang=input.value?'zh-Hans':'ja';
   draft.classList.toggle('g4-ink-placeholder',!input.value);
   back.disabled=!caret[0]&&caret[0]===caret[1];
  }
  function draw(){
   ctx.clearRect(0,0,D,D);ctx.lineWidth=4.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#254d44';
   for(const line of lines){
    ctx.beginPath();ctx.moveTo(...line[0]);for(const point of line.slice(1))ctx.lineTo(...point);
    if(line.length===1)ctx.lineTo(line[0][0]+.2,line[0][1]);ctx.stroke();
   }
   undo.disabled=clear.disabled=!lines.length||input.readOnly||input.disabled;
  }
  function hideCandidates(){
   stopSearch();localChoices=[];list.hidden=true;list.replaceChildren();extra.hidden=true;extra.open=false;
  }
  function reset(message=idle){clearTimeout(timer);lines=[];hideCandidates();status.textContent=message;draw();}
  function modeTo(ink,focus=false){
   clearTimeout(timer);stopSearch();
   if(ink){
    caret=[input.selectionStart??input.value.length,input.selectionEnd??input.value.length];
    input.blur();input.inputMode='none';wrap.dataset.inkOpen='1';
   }else{
    delete wrap.dataset.inkOpen;input.inputMode='text';
    if(focus&&!input.readOnly&&!input.disabled){input.focus();input.setSelectionRange(...caret);}
   }
   panel.hidden=!ink;mode.setAttribute('aria-expanded',String(ink));mode.textContent=ink?'キーボードで入力':'✎ 手書きで入力';
   if(ink){updateDraft();draw();if(lines.length)queueCandidates();}
  }
  function coord(e){const r=pad.getBoundingClientRect();return [(e.clientX-r.x)*D/r.width,(e.clientY-r.y)*D/r.height];}
  function replaceDraft(text,start=caret[0],end=caret[1]){
   input.setRangeText(text,start,end,'end');
   caret=[input.selectionStart,input.selectionEnd];updateDraft();
   input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function queueCandidates(){
   clearTimeout(timer);
   if(!lines.length||active!==null||panel.hidden||input.readOnly||input.disabled)return;
   timer=setTimeout(showCandidates,480);
  }
  function showCandidates(){
   if(!canSuggest())return;
   try{localChoices=candidates(lines);}catch(err){localChoices=[];console.warn('Grade 4 handwriting suggestions unavailable',err);}
   renderChoices(localChoices);
  }
  function renderChoices(choices,message){
   extra.hidden=false;
   list.replaceChildren();
   for(const char of choices){
    const b=el(list,'button',char);b.lang='zh-Hans';b.setAttribute('aria-label',char+'を入力');
    b.onclick=()=>{
     if(input.readOnly||input.disabled)return;
     const fromKeyboard=document.activeElement===b;
     replaceDraft(char);reset(char+' を入力しました。続けて書けます。');
     if(fromKeyboard)pad.focus({preventScroll:true});
    };
   }
   list.hidden=!choices.length;
   status.textContent=message||(choices.length?'タップして文字を選ぶ':'候補が見つかりません。書き直すか、キーボードで入力してください。');
  }
  online.onclick=async()=>{
   if(!canSuggest()||search)return;
   const request=new AbortController();search=request;online.disabled=true;
   const timeout=setTimeout(()=>request.abort(),4500);
   status.textContent='候補を探しています…';
   const clamp=value=>Math.max(0,Math.min(D,Math.round(value)));
   const ink=lines.map(stroke=>[stroke.map(p=>clamp(p[0])),stroke.map(p=>clamp(p[1])),stroke.map((_,i)=>i*12)]);
   // Do not send the exercise, typed text, real timing, or account identifiers.
   const payload={app_version:.4,api_level:'537.36',input_type:0,options:'enable_pre_space',requests:[{
    writing_guide:{writing_area_width:D,writing_area_height:D},pre_context:'',max_num_results:16,max_completions:0,language:'zh',ink
   }]};
   try{
    const response=await fetch(onlineEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),signal:request.signal});
    if(!response.ok)throw new Error('Lookup unavailable');
    const data=await response.json();
    if(!canSuggest()||search!==request)return;
    const entries=data?.[1]?.[0]?.[1];
    const onlineChoices=Array.isArray(entries)?entries.filter(c=>typeof c==='string'&&/^\p{Script=Han}$/u.test(c)).map(c=>simplified[c]||c):[];
    if(!onlineChoices.length){renderChoices(localChoices,'オンラインの候補は見つかりませんでした。');return;}
    const combined=[...new Set([...onlineChoices,...localChoices])].slice(0,12);
    extra.open=false;
    renderChoices(combined,'タップして文字を選ぶ');
   }catch(_){
    if(search===request&&canSuggest())renderChoices(localChoices,'オンラインで見つけられませんでした。手書き候補はそのまま使えます。');
   }finally{
    clearTimeout(timeout);
    if(search===request){search=null;online.disabled=false;}
   }
  };
  mode.onclick=()=>{if(!input.readOnly&&!input.disabled)modeTo(panel.hidden,!panel.hidden);};
  finish.onclick=()=>{
   if(active!==null)return;
   if(lines.length){status.textContent='書いた文字はまだ入っていません。候補を選ぶか、書き直してください。';return;}
   modeTo(false);
   mode.focus({preventScroll:true});
   const rect=input.getBoundingClientRect(),view=window.visualViewport?.height||innerHeight;
   if(rect.bottom>view-64||rect.top<0)input.scrollIntoView({block:'center',behavior:'instant'});
  };
  back.onclick=()=>{
   if(input.readOnly||input.disabled)return;
   const [start,end]=caret;
   replaceDraft('',start===end?start-(Array.from(input.value.slice(0,start)).at(-1)?.length||0):start,end);
   if(!lines.length)status.textContent=input.value?'文字を一つ消しました。':idle;
  };
  pad.tabIndex=0;
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  pad.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  pad.onpointerdown=e=>{if(active!==null||!e.isPrimary||e.button!==0||input.readOnly||input.disabled||lines.length>=29)return;
   e.preventDefault();pad.setPointerCapture(e.pointerId);active=e.pointerId;lines.push([coord(e)]);clearTimeout(timer);hideCandidates();status.textContent='書き終わると候補が出ます。';draw();};
  pad.onpointermove=e=>{if(active!==e.pointerId)return;const stroke=lines.at(-1);if(stroke.length<512)stroke.push(coord(e));draw();};
  pad.onpointerup=e=>{if(active!==e.pointerId)return;lines.at(-1).push(coord(e));active=null;draw();queueCandidates();};
  pad.onpointercancel=pad.onlostpointercapture=e=>{if(active===e.pointerId){active=null;lines.pop();if(!lines.length)reset();else{draw();queueCandidates();}}};
  undo.onclick=()=>{if(active!==null)return;lines.pop();if(!lines.length)reset();else{hideCandidates();status.textContent='候補を探しています…';draw();queueCandidates();}};
  clear.onclick=()=>{if(active===null)reset();};
  input.addEventListener('blur',()=>{caret=[input.selectionStart??input.value.length,input.selectionEnd??input.value.length];});
  new MutationObserver(()=>{
   if(input.readOnly||input.disabled){modeTo(false);wrap.hidden=true;}
   else wrap.hidden=false;
  }).observe(input,{attributes:true,attributeFilter:['readonly','disabled']});
  reset();
 }
 window.KP_GRADE4_INK={mount};
})();
