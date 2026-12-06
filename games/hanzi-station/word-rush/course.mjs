export const rounds=[
  {given:"人",answer:"客",target:0,tiles:["客","气"],audio:"guest",pinyin:["kè","rén"]},
  {given:"空",answer:"气",target:1,tiles:["不","气"],audio:"air",pinyin:["kōng","qì"]},
  {given:"错",answer:"不",target:0,tiles:["不","客"],audio:"good",pinyin:["bú","cuò"]},
];
export function makeRun(){return {index:0,phase:"ready",hits:0,completed:new Set()};}
export function fire(run,tile){
  if(run.phase!=="ready")return null;
  const round=rounds[run.index]; if(!round.tiles.includes(tile))return null;
  run.phase="flight";
  return {round,tile,hit:round.answer===tile};
}
export function land(run,shot){
  if(run.phase!=="flight"||shot.round!==rounds[run.index])return false;
  if(!shot.hit){run.phase="ready";return true;}
  run.completed.add(run.index);run.hits=run.completed.size;run.phase="locked";return true;
}
export function select(run,index){
  if(run.phase!=="ready" || !rounds[index] || run.completed.has(index))return false;
  run.index=index;return true;
}
export function release(run){
  if(run.phase!=="locked")return false;
  run.phase=run.hits===rounds.length?"finished":"ready";
  return true;
}
export const word=r=>r.target===0?r.answer+r.given:r.given+r.answer;
