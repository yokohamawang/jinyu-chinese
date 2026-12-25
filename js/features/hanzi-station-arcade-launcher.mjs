const game=new URL('../../games/hanzi-station/station-arcade/index.html',import.meta.url);
function el(tag,className,txt){
 const node=document.createElement(tag);node.className=className;
 if(txt)node.textContent=txt;return node;
}
function addStyle(){
 if(document.getElementById('kp-station-arcade-style'))return;
 const css=el('style','');css.id='kp-station-arcade-style';
 css.textContent=[
 'dialog.kp-station-arcade[open]{position:fixed;inset:0;margin:auto;padding:0;display:grid;grid-template-rows:auto minmax(0,1fr);width:min(96vw,560px);height:min(95dvh,820px);max-width:none;max-height:none;box-sizing:border-box;overflow:hidden;border:1px solid #899f95;border-radius:16px;background:#f6f8ef;color:#173234}',
 '.kp-station-arcade::backdrop{background:#182b2abd}',
 '.kp-station-arcade .kpsa-head{display:flex;justify-content:space-between;align-items:center;padding:3px 8px 3px 14px;border-bottom:1px solid #b1beb3;gap:8px;font:750 14px/1.3 system-ui,sans-serif}',
 '.kp-station-arcade .kpsa-close{border:1px solid #b1beb3;border-radius:8px;min-width:44px;min-height:44px;background:#e2ebe1;color:#173234;font:750 22px/1 system-ui,sans-serif;touch-action:manipulation;cursor:pointer}',
 '.kp-station-arcade .kpsa-frame{display:block;width:100%;height:100%;border:0}'
 ].join('\n');
 document.head.append(css);
}
export function openStationArcade({lessonId,title,trigger}){
 if(!/^pre4-u\d{2}-l\d{2}$/.test(lessonId))throw Error('Invalid station');
 if(document.querySelector('dialog.kp-station-arcade[open]'))return;
 addStyle();
 const box=el('dialog','kp-station-arcade'), bar=el('div','kpsa-head');
 box.setAttribute('aria-label',title+' 漢字ミニゲーム');
 const close=el('button','kpsa-close','×');close.type='button';close.autofocus=true;
 close.setAttribute('aria-label','ゲームを閉じる');close.onclick=()=>box.close();
 bar.append(el('span','',title),close);
 const frame=el('iframe','kpsa-frame');frame.title=title+' 漢字ミニゲーム';
 const url=new URL(game);url.searchParams.set('station',lessonId);url.searchParams.set('v','301.854');
 frame.src=url.href;
 const onMessage=e=>{
   if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='kp-station-arcade-close'&&e.data?.stationId===lessonId&&box.open)box.close();
 };
 frame.addEventListener('load',()=>frame.contentDocument?.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&box.open){e.preventDefault();box.close();}
 }));
 const x=window.scrollX,y=window.scrollY,body=document.body;
 const style=['position','top','left','width','overflow'].map(k=>[k,body.style.getPropertyValue(k),body.style.getPropertyPriority(k)]);
 const unlock=()=>{
   for(const [k,val,priority] of style)if(val)body.style.setProperty(k,val,priority);else body.style.removeProperty(k);
   window.scrollTo({left:x,top:y,behavior:'instant'});
 };
 box.append(bar,frame);
 box.addEventListener('close',()=>{
   window.removeEventListener('message',onMessage);box.remove();unlock();trigger?.focus({preventScroll:true});
 },{once:true});
 document.body.append(box);
 Object.assign(body.style,{position:'fixed',top:-y+'px',left:-x+'px',width:'100%',overflow:'hidden'});
 try{box.showModal();window.addEventListener('message',onMessage);}
 catch(e){box.remove();unlock();throw e;}
}
