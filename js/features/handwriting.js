/* Stroke medians from hanzi-writer-data, distributed under ARPHICPL.TXT. */
(() => {
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  function samples(line) {
    const lengths = [0];
    for (let i=1;i<line.length;i++) lengths.push(lengths[i-1]+distance(line[i],line[i-1]));
    const total=lengths.at(-1);
    return Array.from({length:12},(_,i)=>{
      const at=total*i/11;
      let j=1;
      while(j<line.length-1 && lengths[j]<at) j++;
      const t=(at-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
      return line[j-1].map((v,k)=>v+t*(line[j][k]-v));
    });
  }
  function bounds(lines) {
    let left=Infinity, top=Infinity, right=-Infinity, bottom=-Infinity;
    for(const line of lines) for(const [x,y] of line){
      left=Math.min(left,x);top=Math.min(top,y);
      right=Math.max(right,x);bottom=Math.max(bottom,y);
    }
    return {x:(left+right)/2,y:(top+bottom)/2,scale:Math.max(right-left,bottom-top,1)};
  }
  function normalized(lines, box) {
    return lines.map(line=>samples(line).map(([x,y])=>[(x-box.x)/box.scale,(y-box.y)/box.scale]));
  }
  function checkWriting(lines, model) {
    if(lines.length>model.length){
      // A brief tap or a split stroke can occur anywhere in the character.
      // Report an order error only if omitting one trace still supports it.
      const candidates=lines.map((_,i)=>checkWriting(lines.filter((_,j)=>j!==i),model));
      const order=candidates.some(result=>result?.type==='order')
        && !candidates.some(result=>result?.type==='correct');
      return {type:'extra',order};
    }
    if(lines.length<model.length) return null;

    const box=bounds(lines);
    if(box.scale<45) return {type:'small'};
    const reference=normalized(model,bounds(model)), attempt=normalized(lines,box);
    const costs=attempt.map(stroke=>reference.map(target=>
      stroke.reduce((sum,p,j)=>sum+distance(p,target[j]),0)/stroke.length
    ));
    const errors=costs.map((row,i)=>row[i]);
    const fits=values=>Math.max(...values)<0.32 && values.reduce((a,b)=>a+b,0)/values.length<0.16;
    const nearest=costs.map(row=>row.indexOf(Math.min(...row)));
    const reordered = nearest.flatMap((target,i)=>target===i?[]:[i]);
    const nearestErrors = costs.map((row,i)=>row[nearest[i]]);
    // A loose shape match can pass even when several strokes are swapped.
    // Require a clear improvement before treating a near tie as an order error.
    const improvement = reordered.reduce((sum,i)=>sum+errors[i]-nearestErrors[i],0);
    if(reordered.length && new Set(nearest).size===model.length &&
       fits(nearestErrors) && improvement>0.045*reordered.length){
      const first = reordered[0];
      if(errors[first]-nearestErrors[first]<=0.045){
        return {type:'order'};
      }
      return {type:'order',stroke:first,expected:reference[first],box};
    }
    // A reversed stroke can obscure a swap in the directional comparison.
    // Require two independently identifiable strokes before reporting an order error.
    const locationCosts=attempt.map((stroke,i)=>reference.map((target,j)=>{
      const reversed=stroke.reduce((sum,p,k)=>sum+distance(p,target[target.length-1-k]),0)/stroke.length;
      return Math.min(costs[i][j],reversed);
    }));
    const displaced=locationCosts.filter((row,i)=>{
      const best=Math.min(...row), target=row.indexOf(best);
      return target!==i && best<0.23
        && row.every((cost,j)=>j===target || cost-best>0.035)
        && locationCosts.every((other,j)=>j===i || other[target]>best);
    });
    if(displaced.length>=2) return {type:'order'};
    if(fits(errors)) return {type:'correct'};
    const worst=errors.indexOf(Math.max(...errors));
    return {type:'shape',stroke:worst,expected:reference[worst],box};
  }
  window.KP_HANDWRITE=(root,word,finish)=>{
    const symbols=Array.from(word);
    const isPunctuation=ch=>/^[，。？！、；：]$/u.test(ch);
    const chars=symbols.filter(ch=>!isPunctuation(ch));
    root.innerHTML='<div class="hw-word" aria-live="polite"></div><canvas class="hw-pad" width="400" height="400" aria-label="指で書くマス"></canvas><small aria-live="polite"></small><div class="hw-actions"><button type="button">一画戻す</button><button type="button">書き直す</button><button type="button">わからない</button></div>';
    root.classList.add('hw-root');
    const [slots,pad,status,actions]=root.children, [undo,clear,skip]=actions.children;
    const ctx=pad.getContext('2d');
    let index=0,lines=[],active=null,done=false,feedback=null;
    function render(){
      let letter=0;
      slots.replaceChildren(...symbols.flatMap(ch=>{
        if(isPunctuation(ch))return [ch];
        const position=letter++;
        if(position!==index)return [position<index?ch+' ':'□ '];
        const current=document.createElement('strong');
        current.textContent='□';
        current.style.borderBottom='3px solid currentColor';
        return [current,' '];
      }));
      ctx.clearRect(0,0,400,400);
      ctx.lineWidth=7;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#215446';
      lines.forEach((stroke,i)=>{
        ctx.strokeStyle=i===feedback?.stroke?'#b44932':'#215446';
        drawStroke(stroke);
      });
      if(feedback?.expected){
        const {expected,box}=feedback;
        const guide=expected.map(([x,y])=>[x*box.scale+box.x,y*box.scale+box.y]);
        ctx.save();
        ctx.strokeStyle='#1b638e';
        ctx.fillStyle=ctx.strokeStyle;
        ctx.lineWidth=5;
        ctx.setLineDash([7,8]);
        drawStroke(guide);
        ctx.beginPath();ctx.arc(...guide[0],6,0,2*Math.PI);ctx.fill();
        ctx.restore();
      }
      undo.disabled=clear.disabled=!lines.length;
    }
    function drawStroke(stroke){
      ctx.beginPath();ctx.moveTo(...stroke[0]);
      for(const p of stroke.slice(1))ctx.lineTo(...p);
      ctx.stroke();
    }
    function hint(){
      const model=window.KP_WRITE_MEDIANS[chars[index]];
      const count=lines.length;
      const progress=model?'（'+count+'／'+model.length+'画）':'';
      const stroke=(feedback?.stroke+1)+'画目';
      switch(feedback?.type){
        case 'extra':
          status.textContent=progress+(feedback.order
            ? ' 画数が多く、筆順にも違いがあります。「書き直す」で最初から書いてみよう。'
            : ' 画数が多いです。途中で線が分かれていないか確認しよう。「書き直す」でやり直せます。');
          break;
        case 'order':
          status.textContent=progress+(feedback.expected
            ? ' '+stroke+'で筆順が違います。青い点から点線の方向へ書こう。'
            : ' 筆順が違います。「書き直す」で最初の一画から書いてみよう。');
          break;
        case 'shape':
          status.textContent=progress+' '+stroke+'の形・向きを確認しよう。青い点が書き始めです。';
          break;
        case 'small':
          status.textContent=progress+' マスの中にもう少し大きく書こう。';
          break;
        default:
          status.textContent=(index+1)+'文字目を指で書こう'+progress;
      }
      status.classList.toggle('hw-feedback',Boolean(feedback));
    }
    function complete(ok){if(done)return;done=true;pad.hidden=actions.hidden=status.hidden=true;finish(ok,chars.slice(0,index).join(''));}
    function point(e){const r=pad.getBoundingClientRect();return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*400/r.height];}
    function cancelStroke(){
      if(active===null)return;
      active=null;
      lines.pop();
      refreshFeedback();
    }
    // Suppress Safari's native long press before it selects nearby prompt text.
    pad.addEventListener('touchstart',event=>{
      if(event.cancelable)event.preventDefault();
      const selection=window.getSelection();
      if(selection && !selection.isCollapsed)selection.removeAllRanges();
    },{passive:false});
    root.onselectstart=e=>e.preventDefault();
    pad.oncontextmenu=e=>e.preventDefault();
    pad.onpointerdown=e=>{
      if(done||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      cancelStroke();
      const model=window.KP_WRITE_MEDIANS[chars[index]];
      if(model && lines.length>model.length)return;
      feedback=null;
      try {pad.setPointerCapture(e.pointerId);} catch {return;}
      active=e.pointerId;
      lines.push([point(e)]);
      render();
    };
    pad.onpointermove=e=>{if(e.pointerId===active){lines.at(-1).push(point(e));render();}};
    pad.onpointercancel=e=>{if(e.pointerId===active)cancelStroke();};
    pad.onlostpointercapture=pad.onpointercancel;
    pad.onpointerup=e=>{
      if(active!==e.pointerId)return;
      active=null;lines.at(-1).push(point(e));
      refreshFeedback();
    };
    function refreshFeedback(){
      const model=window.KP_WRITE_MEDIANS[chars[index]];
      feedback=model?checkWriting(lines,model):null;
      if(feedback?.type==='correct'){
        index++;lines=[];feedback=null;render();
        if(index===chars.length)complete(true);
        else hint();
        return;
      }
      render();hint();
    }
    undo.onclick=()=>{if(active===null){lines.pop();refreshFeedback();}};
    clear.onclick=()=>{if(active===null){lines=[];refreshFeedback();}};
    skip.onclick=()=>complete(false);render();hint();
  };
})();
