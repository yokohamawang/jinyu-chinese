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
 // A local pitch result is a tone-only estimate, never an articulation score.
 function pitchResult(p,t){if(!t||p?.quality!=='experimental'||p.groups>2||p.points.length<26)return null;const f=p.points.map(x=>12*Math.log2(x[1]));if(!f.every(Number.isFinite))return null;const median=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};let k=Math.max(3,Math.floor(f.length/5)),a=median(f.slice(0,k)),b=median(f.slice(-k)),m=median(f.slice(Math.floor(f.length*.4),Math.ceil(f.length*.6)));let d=b-a;let match=t===1?Math.abs(d)<2.5&&Math.abs(m-a)<2.5:t===2?d>3:t===3?m<Math.min(a,b)-1.5:t===4?d< -3:false;return match;}
 function pitchHint(p,t){const match=pitchResult(p,t);return match===null?'':match?' 声の高さの動きはお手本に近いです。':' 声調の目安：'+tips[t]+'。';}
 function localFeedback(p,t){const match=pitchResult(p,t);if(match===true)return '○ 声調の動きはいいね！ 母音の音色はお手本と聞き比べてね。';if(match===false)return '声調の練習：'+tips[t]+'。母音の音色はお手本と聞き比べてね。';return '録音できました。声調は判定できませんでした。自分の声とお手本を聞き比べてね。';}
 async function run(blob,el,o){if(!el)return;let job={};jobs.set(el,job);el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.textContent='発音を確認しています…';const pending=el.textContent;
 const current=()=>jobs.get(el)===job&&el.isConnected&&el.getClientRects().length>0&&el.textContent===pending&&(!o.current||o.current());
 const show=(s,kind)=>{if(!current())return;el.textContent=s;el.style.color=kind==='good'?'#277345':kind==='retry'?'#a45b16':'';};el.style.color='';
 try{const key=normalize(o.key),ref=reference(o),t=tone(o.label)||o.tone||0; if(!blob.size){show('もう一度！ 録音がありません。');return;}
 const wav=await recordedBlobToWav16kMono(blob);if(!current())return;
 let pitch;try{pitch=analyzeVoicedPitch(await wav.arrayBuffer());}catch(_){}
 if(!current())return;
 if(vowels.has(key)&&t){show(localFeedback(pitch,t),pitchResult(pitch,t)===true?'good':'');return;}
 if(!ref||uncertain.has(key)||(key==='a'&&t!==1)||(key==='o'&&t!==1)||(key==='e'&&t===3)){show('自動判定が難しい音です。お手本と聞き比べてね。'+(pitchHint(pitch,t)||(t?' 声調の目安：'+tips[t]+'。':'')));return;}
 const r=await assessWithReference(wav,ref);if(!current())return;const v=verdict(r),h=pitchHint(pitch,t),score=Number.isFinite(+r.accuracy)&&r.accuracy!=null?'（発音の目安 '+Math.round(+r.accuracy)+'/100）':'';
 if(v==='unknown'){show('録音できました。自動評価はできませんでした。発音の誤りとは限りません。お手本と聞き比べてね。'+h);return;}
 const carrier=initials.has(key)?' 呼読音での参考評価です。':'';
 if(v==='good'){show('○ いいね！ お手本に近い発音です。'+score+carrier+h,'good');encourage();}
 else if(v==='retry'){show('おしい！ お手本を聞いてもう一度。'+score+carrier+h,'retry');}
 else show('もう一度聞き比べよう。'+score+carrier+h);
 }catch(_){show('録音できました。音声の解析または評価サービスを利用できませんでした。自分の声は聞き返せます。');}}
 window.KP_PINYIN_ASSESS={run,verdict,reference,pitchResult,localFeedback};
})();
