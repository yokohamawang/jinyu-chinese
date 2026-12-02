/* Shared post-recording assessment. Scores are reference-based estimates, not phoneme diagnoses. */
(function(){'use strict';
 const refs={a:'啊啊啊啊',o:'喔哦哦哦',e:'婀鹅恶饿',i:'衣姨椅意',u:'乌无五物','ü':'迂鱼雨玉',b:'波',p:'坡',m:'摸',f:'佛',d:'嘚',t:'特',n:'呢',l:'勒',g:'哥',k:'科',h:'喝',j:'鸡',q:'七',x:'西',zh:'知',ch:'吃',sh:'诗',r:'日',z:'资',c:'词',s:'思',bo:'波',po:'坡',mo:'摸',ge:'哥',ke:'科',he:'喝',ji:'鸡',qi:'七',xi:'西',le:'勒',zhi:'知',chi:'吃',shi:'诗',ri:'日',zi:'字',ci:'刺',si:'丝'};
 const initials=new Set('b p m f d t n l g k h j q x zh ch sh r z c s'.split(' '));
 const uncertain=new Set(['f','d','t','n','l','r','c','fo','de','te','ne','le','ong','un','ui','iu']);
 const jobs=new WeakMap();
 const tips=['','高く平らに','低いところから上へ','低く下げてから上へ','高いところから下へ'];
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC');
 function tone(s){const n=String(s||'').normalize('NFD');return ['\u0304','\u0301','\u030c','\u0300'].findIndex(m=>n.includes(m))+1;}
 function reference(o){let key=normalize(o.key),t=tone(o.label)||o.tone||1;if(o.reference)return o.reference; if(key==='a')return ['啊','啊','啊','啊'][t-1];if(key==='e')return ['婀','鹅','恶','饿'][t-1];if(['i','u','ü','o'].includes(key))return Array.from(refs[key])[t-1];return refs[key]||'';}
 function encourage(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();if(c.state!=='running'){c.close().catch(()=>{});return;}[660,880].forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.12;o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.06,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.16);});setTimeout(()=>c.close().catch(()=>{}),450);}catch(_){}}
 function verdict(r){if(!r||!r.ok||r.recognitionStatus!=='Success'||r.accuracy==null||r.completeness==null||!Number.isFinite(+r.accuracy)||!Number.isFinite(+r.completeness)||+r.completeness<70)return 'unknown';return +r.accuracy>=85?'good':+r.accuracy<60?'retry':'uncertain';}
 const vowels=new Set(['a','o','e','i','u','ü']);
 // Independent four-tone estimate. Relative semitones remove speaker pitch offset.
 function extractPitch(buf){
  if(!buf||buf.byteLength<46)return {points:[],reason:'empty'};
  const v=new DataView(buf),rate=v.getUint32(24,true),n=Math.floor((v.byteLength-44)/2),s=new Float32Array(n);
  if(rate!==16000)return {points:[],reason:'format'};
  for(let i=0;i<n;i++)s[i]=v.getInt16(44+i*2,true)/32768;
  const hop=Math.round(rate*.01),win=Math.round(rate*.025),maxLag=Math.floor(rate/65),minLag=Math.floor(rate/700),rows=[];
  for(let pos=0;pos+win+maxLag<n;pos+=hop){
   let mean=0,power=0;for(let j=0;j<win;j++)mean+=s[pos+j];mean/=win;for(let j=0;j<win;j++)power+=(s[pos+j]-mean)**2;
   const rms=Math.sqrt(power/win);if(rms<.00025)continue;
   const d=new Float32Array(maxLag+1);let sum=0;
   for(let lag=1;lag<=maxLag;lag++){let e=0;for(let j=0;j<win;j++)e+=(s[pos+j]-s[pos+j+lag])**2;sum+=e;d[lag]=sum?e*lag/sum:1;}
   let best=0;for(let lag=minLag;lag<maxLag;lag++){if(d[lag]<.23&&d[lag]<=d[lag-1]&&d[lag]<d[lag+1]){best=lag;break;}}
   if(!best){for(let lag=minLag;lag<=maxLag;lag++)if(!best||d[lag]<d[best])best=lag;if(d[best]>.45)continue;}
   const den=2*(2*d[best]-d[best-1]-(d[best+1]??d[best]));const shift=den?( (d[best+1]??d[best])-d[best-1])/den:0;
   rows.push({t:(pos+win/2)/rate,rms,hz:rate/(best+Math.max(-.5,Math.min(.5,shift)))});
  }
  const peak=Math.max(0,...rows.map(r=>r.rms)),valid=rows.filter(r=>r.rms>=Math.max(.00025,peak*.035));
  const groups=[];for(const r of valid){let g=groups[groups.length-1];if(!g||r.t-g[g.length-1].t>.36){g=[];groups.push(g);}g.push(r);}
  groups.sort((a,b)=>b.length-a.length);const best=groups[0]||[];
  if(best.length<10||best[best.length-1].t-best[0].t<.10)return {points:[],reason:'short'};
  const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  const f=best.map(r=>12*Math.log2(r.hz));const smooth=f.map((_,i)=>median(f.slice(Math.max(0,i-2),i+3)));
  return {points:best.map((r,i)=>[r.t,2**(smooth[i]/12)]),quality:'usable'};
 }
 function classify(p){
  if(!p||p.points.length<10)return null;const f=p.points.map(x=>12*Math.log2(x[1]));if(!f.every(Number.isFinite))return null;
  const med=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
  const q=Array.from({length:9},(_,i)=>med(f.slice(Math.floor(i*f.length/9),Math.max(Math.floor(i*f.length/9)+1,Math.ceil((i+1)*f.length/9)))));
  const a=med(q.slice(0,2)),b=med(q.slice(-2)),min=Math.min(...q.slice(2,7)),max=Math.max(...q),d=b-a,range=max-Math.min(...q),dip=a-min,rise=b-min;
  let detected=range<3.2?1:dip>1.6&&rise>1.5&&b>a-4?3:d>1.7?2:d< -1.7?4:range<3.5?1:null;
  if(detected===4&&d> -4&&q.slice(-3).every(x=>x<a-1.5)&&Math.abs(q[8]-q[6])<1.2)detected=3;
  return {detected,q,a,b,range,d,dip,rise};
 }
 function pitchResult(p,t){const r=classify(p);return r?.detected?r.detected===t:null;}
 function pitchHint(p,t){const r=classify(p);return !r?.detected||!t?'':' 声調の目安：第'+r.detected+'声。'+(r.detected===t?'お手本に近い動きです。':tips[t]+'。');}
 function localFeedback(p,t){const r=classify(p);if(!r?.detected)return '録音できました。声の高さの変化を十分に読み取れませんでした。少し長めに、声を出してみよう。';return (r.detected===t?'○ いいね！ 第'+t+'声に近い動きです。':'おしい！ 第'+r.detected+'声に近い動きです。今回は第'+t+'声。'+tips[t]+'発音してみよう。')+' 母音の音色はお手本と聞き比べてね。';}
 function drawPitch(el,p,t){const r=classify(p);if(!r||!t||t>4)return;const center=r.q[0],scale=Math.max(6,...r.q.map(x=>Math.abs(x-center))),Y=x=>Math.max(12,Math.min(90,49-35*x/scale)),templates=[[],[0,0,0,0,0],[0,0,1,3,5],[0,-2,-4,-3,1],[0,-1,-3,-5,-6]],path=(a)=>a.map((x,i)=>(i?'L':'M')+(12+256*i/(a.length-1)).toFixed(1)+' '+Y(x).toFixed(1)).join(' ');const first=p.points[0][0],last=p.points[p.points.length-1][0],userPath=p.points.map((pt,i)=>(!i||pt[0]-p.points[i-1][0]>.06?'M':'L')+(12+256*(pt[0]-first)/(last-first)).toFixed(1)+' '+Y(12*Math.log2(pt[1])-center).toFixed(1)).join(' ');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 280 102');svg.setAttribute('role','img');svg.setAttribute('aria-label','お手本と録音の相対的な音高曲線');svg.style.cssText='width:100%;max-width:320px;display:block;margin:8px auto 0';
  for(const [arr,color,dash] of [[templates[t],'#78968a','5 4'],[r.q.map(x=>x-center),'#356fbb','']]){const line=document.createElementNS(ns,'path');line.setAttribute('d',dash?path(arr):userPath);line.setAttribute('fill','none');line.setAttribute('stroke',color);line.setAttribute('stroke-width','3');line.setAttribute('stroke-linecap','round');if(dash)line.setAttribute('stroke-dasharray',dash);svg.appendChild(line);}
  el.appendChild(svg);const legend=document.createElement('small');legend.style.cssText='display:block;font-size:.78em;color:#52675f';legend.textContent='点線：お手本の形　青線：自分の声（相対的な高さ）';el.appendChild(legend);
 }
 async function run(blob,el,o){if(!el)return;let job={};jobs.set(el,job);el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.textContent='発音を確認しています…';const pending=el.textContent;
 const current=()=>jobs.get(el)===job&&el.isConnected&&el.getClientRects().length>0&&el.textContent===pending&&(!o.current||o.current());
 const show=(s,kind)=>{if(!current())return;el.textContent=s;el.style.color=kind==='good'?'#277345':kind==='retry'?'#a45b16':'';};el.style.color='';
 try{const key=normalize(o.key),ref=reference(o),t=tone(o.label)||o.tone||0; if(!blob.size){show('もう一度！ 録音がありません。');return;}
 const wav=await recordedBlobToWav16kMono(blob);if(!current())return;
 let pitch;try{pitch=extractPitch(await wav.arrayBuffer());}catch(_){}
 if(!current())return;
 if(vowels.has(key)&&t){show(localFeedback(pitch,t),pitchResult(pitch,t)===true?'good':pitchResult(pitch,t)===false?'retry':'');drawPitch(el,pitch,t);return;}
 if(!ref||uncertain.has(key)||(key==='a'&&t!==1)||(key==='o'&&t!==1)||(key==='e'&&t===3)){show('自動判定が難しい音です。お手本と聞き比べてね。'+(pitchHint(pitch,t)||(t?' 声調の目安：'+tips[t]+'。':'')));return;}
 const r=await assessWithReference(wav,ref);if(!current())return;const v=verdict(r),h=pitchHint(pitch,t),score=Number.isFinite(+r.accuracy)&&r.accuracy!=null?'（発音の目安 '+Math.round(+r.accuracy)+'/100）':'';
 if(v==='unknown'){show('録音できました。自動評価はできませんでした。発音の誤りとは限りません。お手本と聞き比べてね。'+h);return;}
 const carrier=initials.has(key)?' 呼読音での参考評価です。':'';
 if(v==='good'){show('○ いいね！ お手本に近い発音です。'+score+carrier+h,'good');encourage();}
 else if(v==='retry'){show('おしい！ お手本を聞いてもう一度。'+score+carrier+h,'retry');}
 else show('もう一度聞き比べよう。'+score+carrier+h);
 }catch(_){show('録音できました。音声の解析または評価サービスを利用できませんでした。自分の声は聞き返せます。');}}
 window.KP_PINYIN_ASSESS={run,verdict,reference,pitchResult,localFeedback,extractPitch,classify};
})();
