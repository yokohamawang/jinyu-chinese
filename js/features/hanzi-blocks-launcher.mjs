const puzzle=new URL('../../games/hanzi-station/after-school-blocks/index.html?v=301.721',import.meta.url);
function element(tag,className,text){
 const el=document.createElement(tag);el.className=className;
 if(text)el.textContent=text;
 return el;
}
function addStyle(){
 if(document.getElementById('kp-after-school-style'))return;
 const css=element('style','');
 css.id='kp-after-school-style';
 css.textContent=`
 dialog.kp-after-school[open]{position:fixed;inset:0;margin:auto;padding:0;display:grid;grid-template-rows:auto minmax(0,1fr);width:min(96vw,560px);height:min(95dvh,850px);max-width:none;max-height:none;box-sizing:border-box;overflow:hidden;border:1px solid #41616d;border-radius:16px;background:#152a33;color:#f3f4e3}
 .kp-after-school::backdrop{background:#0a1d24bd}
 .kp-after-school .kp-after-school-head{display:flex;justify-content:space-between;align-items:center;padding:3px 9px 3px 14px;border-bottom:1px solid #41616d;gap:8px;font:750 14px/1.3 system-ui,sans-serif}
 .kp-after-school .kp-after-school-close{border:1px solid #41616d;border-radius:9px;min-width:44px;min-height:42px;background:#234754;color:#f3f4e3;font:750 23px/1 system-ui,sans-serif;touch-action:manipulation;cursor:pointer}
 .kp-after-school .kp-after-school-frame{display:block;width:100%;height:100%;border:0;background:#152a33}
 `;
 document.head.append(css);
}
export function openAfterSchoolPuzzle(trigger){
 if(document.querySelector('dialog.kp-after-school[open]'))return;
 addStyle();
 const box=element('dialog','kp-after-school');
 box.setAttribute('aria-label','ことばの放課後パズル');
 const bar=element('div','kp-after-school-head');
 const close=element('button','kp-after-school-close','×');
 close.type='button';close.autofocus=true;close.setAttribute('aria-label','ゲームを閉じる');
 close.onclick=()=>box.close();
 bar.append(element('span','','说・写・读の駅'),close);
 const frame=element('iframe','kp-after-school-frame');
 frame.title='ことばの放課後パズル';frame.src=puzzle.href;
 frame.addEventListener('load',()=>{
   frame.contentDocument?.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&!frame.contentDocument.querySelector('dialog[open]')){
       e.preventDefault();box.close();
     }
   });
 });
 box.append(bar,frame);
 box.addEventListener('close',()=>{
   box.remove();
   trigger?.focus({preventScroll:true});
 },{once:true});
 document.body.append(box);box.showModal();
}
