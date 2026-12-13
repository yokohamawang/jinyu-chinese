export const dirs={U:[-1,0],D:[1,0],L:[0,-1],R:[0,1]};
export function step(i,k,n){
 const [a,b]=dirs[k],r=Math.floor(i/n)+a,c=i%n+b;
 return r<0||c<0||r>=n||c>=n?-1:r*n+c;
}
export const near=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
export function walkMaze(state,to,map){
 if(!Number.isInteger(to)||to<0||to>=25||!near(state.at,to,5)||map.walls.includes(to))return null;
 return {at:to,next:state.next+Number(map.goals[state.next]===to),trail:[state.at]};
}
export function pour(stacks,from,to,cap){
 const a=stacks[from],b=stacks[to],v=a?.at(-1);
 if(from===to||v==null||!b||b.length===cap||(b.length&&b.at(-1)!==v))return null;
 let count=0;
 while(count<a.length&&count+b.length<cap&&a[a.length-count-1]===v)count++;
 return stacks.map((slot,i)=>i===from?a.slice(0,-count):i===to?[...b,...Array(count).fill(v)]:slot);
}
export const sorted=(stacks,cap)=>stacks.every(s=>!s.length||s.length===cap&&s.every(x=>x===s[0]));
export function mergeTurn(grid,dir,targets){
 const n=Math.sqrt(grid.length),out=grid.slice(),found=[],moves=[],combined=[];
 const vertical=dir==='U'||dir==='D',reverse=dir==='D'||dir==='R';
 const owner=grid.map((_,i)=>i),used=new Set(),motions=new Map();
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const q=reverse?n-1-i:i,from=vertical?q*n+j:j*n+q;
   const v=grid[from];
   if(!v)continue;
   const to=step(from,dir,n);
   if(to<0||used.has(to)){
     motions.set(from,{from,to:from,half:0});continue;
   }
   if(!out[to]){
     out[to]=v;out[from]='';owner[to]=from;
     motions.set(from,{from,to,half:0});continue;
   }
   const peer=out[to],word=targets.find(w=>w===v+peer||w===peer+v);
   if(!word){
     motions.set(from,{from,to:from,half:0});continue;
   }
   const other=owner[to];
   out[from]='';out[to]='';used.add(to);
   found.push(word);combined.push({to,word,contact:[from,to]});
   motions.set(other,{from:other,to,half:-1});motions.set(from,{from,to,half:1});
 }
 moves.push(...motions.values());
 return {grid:out,found,moves,combined,changed:out.some((v,i)=>v!==grid[i])};
}
// Each stage starts with exactly one pair per target. With no spawned tiles,
// clearing the board is equivalent to completing every target.
export function mergeReachability(start,targets){
 const key=grid=>grid.join('|'), initial=key(start), empty=key(start.map(()=>''));
 const parents=new Map([[initial,[]]]),queue=[start];
 for(let i=0;i<queue.length;i++){
   const grid=queue[i],from=key(grid);
   for(const dir of Object.keys(dirs)){
     const move=mergeTurn(grid,dir,targets);
     if(!move.changed)continue;
     const to=key(move.grid);
     if(!parents.has(to)){parents.set(to,[]);queue.push(move.grid);}
     parents.get(to).push(from);
   }
 }
 const winning=new Set(), back=parents.has(empty)?[empty]:[];
 if(back.length)winning.add(empty);
 for(let i=0;i<back.length;i++)for(const prev of parents.get(back[i])){
   if(!winning.has(prev)){winning.add(prev);back.push(prev);}
 }
 return grid=>!parents.has(key(grid))||winning.has(key(grid));
}
export const bfs=(start,expand,done,key=JSON.stringify,limit=50000)=>{
 const q=[[start,[]]],visited=new Set([key(start)]);
 for(let i=0;i<q.length&&i<limit;i++){
   const [a,path]=q[i];if(done(a))return path;
   for(const [b,v] of expand(a)){const k=key(b);if(!visited.has(k)){visited.add(k);q.push([b,[...path,v]]);}}
 }
 return null;
};
