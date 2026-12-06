// Use the same Mandarin voice selection and isolated-word speed as the live lesson.
export function voiceParts(type, word, line) {
 if (type==='word') return [word.label];
 if (type==='hint') return [word.fill || word.label];
 const [before,after]=line;
 if (type==='full') return [before+(word.fill || word.label)+after];
 const tail=after.replace(/^[，。！？、\s]+/u,'');
 const spoken=[before,tail].filter(p=>/\p{Script=Han}/u.test(p));
 // A silent gap is useful only when there is speech on both sides.
 return spoken.length===2?[spoken[0],null,spoken[1]]:spoken;
}

export function playTownVoice(parts,{speak,pause,rate,onEnd,onError}){
 let alive=true,stop=null;
 function finish(callback){
  if(!alive)return;
  alive=false;stop=null;callback();
 }
 function step(i){
  if(!alive)return;
  if(i===parts.length){finish(onEnd);return;}
  let current=true;
  const next=()=>{if(!current||!alive)return;current=false;step(i+1)};
  const fail=()=>{if(!current||!alive)return;current=false;finish(onError)};
  try {
   const cancel=parts[i]===null?pause(next):speak(parts[i],{rate,onEnd:next,onError:fail});
   if(current&&alive) stop=cancel;
  }catch(_){fail();}
 }
 step(0);
 return options=>{if(!alive)return false;alive=false;return stop?.(options)===true;};
}
