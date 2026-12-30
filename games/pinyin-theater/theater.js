(function(){
'use strict';
const q=new URLSearchParams(location.search),unit=q.get('unit')||'P2',embedded=q.get('embedded')==='1',qa=q.get('qa')==='1',W=960,H=720;
const $=id=>document.getElementById(id),c=$('stage'),ctx=c.getContext('2d',{alpha:false}),cover=$('cover'),watch=$('watch'),pause=$('pause'),progress=$('progress'),bar=progress.querySelector('i'),note=$('note'),err=$('error');
if(embedded)document.body.classList.add('embedded');
const VALID=new Set(['P2','P3V','P4V','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13','P16','P17','P14','P15','P18','P21']);
const version='301.894',base=new URL('./',location.href),api=(f)=>fetch(new URL(f+'?v='+version,base)).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.json()});
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)},lerp=(a,b,x)=>a+(b-a)*x;
const imgs=new Map(),audioBytes=new Map(),buffers=new Map();let man,sounds,ep,shots=[],lines=[],total=0,ac=null,baseTime=0,started=false,playing=false,finished=false,raf=0,gen=0,sources=[],current=0,preparing=false,ready=false;
function loadImage(f){if(imgs.has(f))return imgs.get(f);let im=new Image();let p=new Promise((res,rej)=>{im.onload=()=>res(im);im.onerror=()=>rej(Error(f+' load error'));im.src=new URL('assets/'+f+'?v='+version,base)});imgs.set(f,p);return p}
function image(ref){return imgs.get(ref.file)._img}
function drawRef(ref,x,y,h,flip=false,deg=0,alpha=1,sx=1,sy=1){if(!ref||alpha<=.003||h<.5)return;let [a,b,w,z]=ref.rect,hh=h*sy,ww=h*w/z*sx;ctx.save();ctx.translate(x,y-hh/2);ctx.rotate(deg*Math.PI/180);ctx.scale(flip?-1:1,1);ctx.globalAlpha=alpha;ctx.drawImage(image(ref),a,b,w,z,-ww/2,-hh/2,ww,hh);ctx.restore()}
function shadow(x,y,rx,ry,strength=.24){if(rx<1||ry<1)return;ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);let g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(38,40,25,'+strength+')');g.addColorStop(.66,'rgba(38,40,25,'+(strength*.55)+')');g.addColorStop(1,'rgba(38,40,25,0)');ctx.fillStyle=g;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore()}
function keySegment(k,t){if(!k||!k.length)return null;if(k.length===1||t<=k[0][0])return {a:k[0],b:k[0],u:0};for(let i=1;i<k.length;i++){let a=k[i-1],b=k[i];if(t<=b[0])return{a,b,u:smooth((t-a[0])/Math.max(.001,b[0]-a[0]))}}return {a:k[k.length-1],b:k[k.length-1],u:0}}
function point(k,t){const s=keySegment(k,t);if(!s)return null;let z=[];for(let i=1;i<Math.max(s.a.length,s.b.length);i++)z.push(lerp(s.a[i]??s.b[i],s.b[i]??s.a[i],s.u));return{v:z,...s}}
function stepPoints(progress,total,L){if(total<.001)return{f:[[0,0,false],[0,0,false]],u:0};let count=Math.max(2,Math.round(total/L)),step=total/count,k=Math.min(count-1,Math.floor(progress/step)),u=clamp((progress-k*step)/step),a=[0,0];for(let i=0;i<k;i++)a[i%2]=i>=count-2?total:Math.min(total,(i+1.5)*step);let swing=k%2,goal=k>=count-2?total:Math.min(total,(k+1.5)*step),f=a.map(x=>[x,0,false]);f[swing]=[lerp(a[swing],goal,smooth(u)),Math.pow(Math.sin(Math.PI*u),1.35),true];return{f,u}}
function gait(who,x,y,h,x0,x1,y0,y1,flip){let r=man.rigs[who],d=x1>=x0?1:-1,tot=Math.abs(x1-x0),s=Math.max(0,Math.min(tot,d*(x-x0))),{f,u}=stepPoints(s,tot,Math.max(9,h*.079)),scale=h/r.originalHeight,slope=tot>.001?(y1-y0)/tot:0;
for(const i of [1,0]){let foot=r.feet[i],offset=foot.offset*scale*(flip?-1:1),[pos,lift,swing]=f[i],fx=x0+d*pos+offset,gy=y+(pos-s)*slope,fy=gy-h*.037*lift;shadow(fx,gy,Math.max(4,foot.width*scale*.45),Math.max(2,h*.025),swing?.15:.34);drawRef(foot.src,fx,fy,foot.height*scale,flip,swing?d*7*Math.sin(Math.PI*u)*Math.cos(Math.PI*u):0)}
drawRef(r.torso,x,y-h*.007*Math.sin(Math.PI*u)**2,h,flip,0)}
function lookupShot(t){for(let i=0;i<shots.length;i++)if(t<shots[i].end||i===shots.length-1)return{...shots[i],local:Math.max(0,Math.min(shots[i].data.s,t-shots[i].start))}}
function voiceAt(t,who){return lines.find(v=>v.actor===who&&t>=v.time&&t<v.time+v.dur)}
function captionAt(t){return lines.find(v=>t>=v.time&&t<v.time+v.dur+(['P9','P10','P11','P12','P13'].includes(unit)?2.1:1.0))}
function expression(t,who){let hit=lines.find(v=>v.actor===who&&t>=v.time-.48&&t<v.time+v.dur+.8);return hit?hit.pose:null}
function mouth(v,t){if(!v)return 0;let rel=(t-v.time),p=rel/Math.max(.001,v.dur),e=v.env;let amp=e?e[Math.min(e.length-1,Math.floor(rel*24))]||0:Math.sin(Math.PI*clamp(p));let lvl=Math.min(4,Math.max(0,Math.round(amp*6)));const s=v.label.normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(/^[bpm]/.test(s)&&p<.22)lvl=0;if(s==='m')lvl=Math.min(lvl,1);if(s==='f'||s==='n'||s==='l')lvl=Math.min(lvl,3);if(/^([bpmf])?([ouwvü])/.test(s))lvl=Math.max(1,lvl);return lvl}
function drawActor(who,a,lt,gt){if(!a)return;let pt=point(a.k,lt);if(!pt)return;let [x,y,h]=pt.v;if(x<-h||x>W+h||h<=0)return;let hop=0;for(let j of a.hop||[])if(lt>=j[0]&&lt<=j[1])hop+=j[2]*Math.sin(Math.PI*clamp((lt-j[0])/(j[1]-j[0])));
let v=voiceAt(gt,who),moving=Math.abs(pt.b[1]-pt.a[1])>4&&pt.u>0.0001&&pt.u<.9999;let facing=a.face===-1;
shadow(x,y,h*.24,h*.054,hop>8?.12:.22);
if(moving&&hop<.5&&!v){gait(who,x,y,h,pt.a[1],pt.b[1],pt.a[2],pt.b[2],pt.b[1]<pt.a[1]);return}
let po=a.pose||'idle';for(let g of a.g||[])if(lt>=g[0]&&lt<=g[1])po=g[2];
let anticip=expression(gt,who);if(v)po=v.pose||'curious';else if(anticip&&po!=='reach'&&hop<3)po=anticip;
const level=mouth(v,gt);let ref=man.characters[who][po+':'+level]||man.characters[who][po+':0']||man.characters[who]['idle:0'];
let angle=po==='wave'?2.8*Math.sin(gt*2.7):po==='reach'?(facing?4:-4):po==='curious'&&!v?1.7*Math.sin(gt*1.35):po==='shock'&&hop>0?(facing?5:-5):0;let squash=po==='joy'||po==='wave'?1+.014*Math.sin(gt*2.8):1;drawRef(ref,x,y-hop,h,facing,angle,1,1,squash)}
const BACK=new Set(['door','mirror','bridge','train','rock','moon','cloud','frame','jar','basket']);
function drawProp(p,lt,gt){let pt=point(p.k,lt);if(!pt)return;let [x,y,h,r=0,a=1]=pt.v;if(a<.005||h<=0)return;let sx=1,sy=1;switch(p.motion){case'float':y+=3*Math.sin(gt*1.8);r+=2*Math.sin(gt*1.4);break;case'flutter':sx=.36+.64*Math.abs(Math.sin(gt*9));y+=2.4*Math.sin(gt*4);break;case'wobble':r+=4*Math.sin(gt*3.0);break;case'pulse':sx=sy=1+.035*Math.sin(gt*2.4);break;case'spin':r+=gt*30;break}
if(y>490&&p.motion!=='float'&&p.motion!=='flutter'&&p.id!=='train'&&p.id!=='bridge')shadow(x,y,h*.25,h*.042,.15*a);drawRef(man.props[p.id],x,y,h,false,r,a,sx,sy);
if(unit==='P2'&&(p.id==='mirror'||p.id==='frame')){let sh=lookupShot(gt)?.data;if(sh){let isMirror=p.id==='mirror';ctx.save();ctx.translate(x,y-h*.54);ctx.rotate(r*Math.PI/180);ctx.beginPath();ctx.ellipse(0,0,h*.24,h*.34,0,0,Math.PI*2);ctx.clip();let pos=isMirror?[['p',0]]:[['p',-.11],['r',.11]];for(let [who,dx] of pos){let vo=voiceAt(gt,who);drawRef(man.characters[who]['idle:'+mouth(vo,gt)],dx*h,h*.42,h*.68,isMirror||who==='r',0,a*.88)}ctx.restore()}}}
function render(t){if(!ready)return;current=t;let sh=lookupShot(t);if(!sh)return;const a=sh.data,lt=sh.local,bg=man.backgrounds[a.background||ep.background],cam=a.camera||[480,395,1.0],z=cam[2]||1,cw=W/z,ch=H/z,xx=Math.max(0,Math.min(W-cw,cam[0]-cw/2)),yy=Math.max(0,Math.min(H-ch,cam[1]-ch/2));ctx.save();ctx.setTransform(z,0,0,z,-xx*z,-yy*z);let [x0,y0,w0,h0]=bg.rect;ctx.drawImage(image(bg),x0,y0,w0,h0,0,0,W,H);
for(let p of a.props||[])if(BACK.has(p.id))drawProp(p,lt,t);
drawActor('p',a.p,lt,t);drawActor('r',a.r,lt,t);
for(let p of a.props||[])if(!BACK.has(p.id))drawProp(p,lt,t);
ctx.restore();
let cap=captionAt(t);if(cap){ctx.font='bold 104px system-ui, sans-serif';let ww=Math.min(W-32,Math.max(200,ctx.measureText(cap.label).width+72));ctx.fillStyle='#fff8de';ctx.beginPath();ctx.roundRect?.(W/2-ww/2,H-148,ww,132,34);if(!ctx.roundRect)ctx.rect(W/2-ww/2,H-148,ww,132);ctx.fill();ctx.fillStyle='#193f38';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(cap.label,W/2,H-82,ww-36)}
let pct=Math.max(0,Math.min(100,t/total*100));bar.style.width=pct+'%';progress.setAttribute('aria-valuenow',String(Math.round(pct)));
}
function fail(e){console.error(e);preparing=false;playing=false;watch.disabled=false;watch.textContent='↻ もう一度';cover.hidden=false;err.hidden=false;err.textContent='音声またはアニメの読み込みに失敗しました。通信環境をご確認ください。';pause.hidden=true}
async function init(){
 if(!VALID.has(unit))throw Error('unsupported lesson');
 [man,sounds,ep]=await Promise.all([api('assets.json'),api('sounds.json'),api('episodes/'+unit+'.json')]);
 $('title').textContent=ep.title;document.title=ep.title+'｜小音のアニメ劇場';let at=0,files=new Set();const use=ref=>{if(!ref)throw Error('asset missing');files.add(ref.file)};
 for(let who of ['p','r']){Object.values(man.characters[who]).forEach(use);use(man.rigs[who].torso);man.rigs[who].feet.forEach(f=>use(f.src))}
 for(let s of ep.shots){shots.push({data:s,start:at,end:at+s.s});use(man.backgrounds[s.background||ep.background]);for(let p of s.props||[])use(man.props[p.id]);
 for(let v of s.voices||[]){let a=sounds[v.sound];if(!a)throw Error('sound missing '+v.sound);lines.push({...v,label:a.label,url:a.url,time:at+v.t,dur:.65,env:null})}at+=s.s}
 total=at; lines.sort((x,y)=>x.time-y.time);note.textContent='小音とお友だちの声を聞きながら、自然にまねしてみよう。約'+Math.round(total)+'秒・録音なし。';
 await Promise.all([...files].map(async f=>{let p=loadImage(f);p._img=await p}));
 ready=true;render(0);watch.disabled=false;watch.textContent='▶ お話を見る';
 // Preload only this film's original recordings. Audio decoding begins inside the user's tap.
 for(let v of lines){if(!audioBytes.has(v.url))audioBytes.set(v.url,fetch(v.url,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('voice '+r.status+' '+v.url);return r.arrayBuffer()}).catch(e=>({error:e})))}
}
async function setupAudio(g){
 if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('audio unavailable');ac=new AC()}
 await ac.resume();if(g!==gen)throw Error('cancelled');
 for(let v of lines)if(!buffers.has(v.url)){let p=audioBytes.get(v.url);if(!p)p=fetch(v.url).then(r=>{if(!r.ok)throw Error('voice '+r.status);return r.arrayBuffer()});let a=await p;if(a.error)throw a.error;let b=await ac.decodeAudioData(a.slice(0));buffers.set(v.url,b)}
 for(let v of lines){let b=buffers.get(v.url),x=b.getChannelData(0),step=Math.max(1,Math.round(b.sampleRate/24)),env=[];for(let i=0;i<x.length;i+=step){let q=0,n=0;for(let j=i;j<Math.min(x.length,i+step);j+=4){q+=x[j]*x[j];n++}env.push(Math.sqrt(q/Math.max(1,n)))}let max=Math.max(1e-8,...env);v.env=env.map(x=>x/max);v.dur=b.duration}
 for(let i=1;i<lines.length;i++)if(lines[i-1].time+lines[i-1].dur>lines[i].time+.001)throw Error('dialogue overlap');
}
function stopSources(){for(let s of sources)try{s.stop()}catch(_){}sources=[];if(raf)cancelAnimationFrame(raf);raf=0}
function tick(){if(!playing||!ac)return;let t=Math.max(0,ac.currentTime-baseTime);if(t>=total){render(total);playing=false;finished=true;pause.hidden=true;cover.hidden=false;watch.textContent='↻ もう一度見る';return}render(t);raf=requestAnimationFrame(tick)}
async function start(){if(!ready){location.reload();return}if(preparing)return;let g=++gen;preparing=true;watch.disabled=true;watch.textContent='音声を準備中…';err.hidden=true;stopSources();try{await setupAudio(g);if(g!==gen)return;baseTime=ac.currentTime+.13;for(let v of lines){let s=ac.createBufferSource();s.buffer=buffers.get(v.url);s.connect(ac.destination);s.start(baseTime+v.time);sources.push(s)}started=true;playing=true;finished=false;preparing=false;cover.hidden=true;pause.hidden=false;pause.textContent='一時停止';watch.disabled=false;render(0);raf=requestAnimationFrame(tick)}catch(e){if(g===gen)fail(e)}}
async function toggle(){if(!started||finished||preparing||!ac)return;if(playing){playing=false;await ac.suspend();if(raf)cancelAnimationFrame(raf);pause.textContent='▶ つづき'}else{await ac.resume();playing=true;pause.textContent='一時停止';raf=requestAnimationFrame(tick)}}
function shutdown(){gen++;playing=false;stopSources();try{ac?.close()}catch(_){}ac=null;buffers.clear();started=false}
watch.addEventListener('click',start);pause.addEventListener('click',toggle);window.addEventListener('pagehide',shutdown);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle().catch(()=>{})});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='kp-theater-stop')shutdown()});
if(qa)window.KPTheaterQA={renderAt:t=>{render(t)},state:()=>({ready,started,playing,total,current,lines:lines.map(({time,label,url,dur,actor})=>({time,label,url,dur,actor})),title:ep?.title,shots:shots.map(s=>({start:s.start,end:s.end}))}),stop:shutdown};
init().catch(fail);
})();
