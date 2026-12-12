export const W=6,H=4;
function make(title,clues,at,lines,groups){
 const board=Array(W*H).fill('-');
 lines.forEach((line,r)=>Array.from(line).forEach((x,c)=>board[(at+r)*W+c]=x));
 const templates=groups.map(group=>{
  const absolute=group.map(v=>[Math.floor(v/10)+at,v%10]);
  const r=Math.min(...absolute.map(p=>p[0])), c=Math.min(...absolute.map(p=>p[1]));
  return {r,c,shape:absolute.map(([y,x])=>({y:y-r,x:x-c,char:board[y*W+x]==='.'?'':board[y*W+x]}))};
 });
 return {title,clues,at,lines,board,templates};
}
export const levels=[
 make('ことばを並べよう',['中国語を話す','字を書く'],1,['说中文..#','写字...#'],[[2,3,12],[0],[4,13,14],[1,11],[10]]),
 make('漢字の組み合わせ',['わたしは本を読む','漢字を書く'],0,['#我读书..','.写汉字.#'],[[3],[1,10,11],[13],[4,5,14],[2,12]]),
 make('文を完成させよう',['わたしは字が書けます','一緒に本を読もう'],2,['我会写字..','..一起读书'],[[3],[1,11],[12,13],[0,10],[4,5],[2],[14,15]])
];
export function empty(){return {cells:Array(W*H).fill(null),used:new Set()};}
export function fit(l,s,p,r,c){
 if(!l.templates[p])return null;
 const cells=l.templates[p].shape.map(v=>({...v,row:r+v.y,col:c+v.x,index:(r+v.y)*W+c+v.x}));
 return cells.every(v=>v.row>=0&&v.row<H&&v.col>=0&&v.col<W&&(s.cells[v.index]==null||s.cells[v.index].p===p)&&
   (v.char? !['-','#','.'].includes(l.board[v.index]): l.board[v.index]==='.')
 )?cells:null;
}
// Prefer the grabbed square. For a tray piece, a legal footprint under
// the release point is also a valid aim, even if grabbed by its other end.
export function aim(l,s,p,row,col,grab){
 const direct={r:row-grab.y,c:col-grab.x};
 if(s.used.has(p)||fit(l,s,p,direct.r,direct.c))return direct;
 const offsets=l.templates[p].shape.slice().sort((a,b)=>
   (a.x-grab.x)**2+(a.y-grab.y)**2-((b.x-grab.x)**2+(b.y-grab.y)**2));
 for(const v of offsets){
   if(v.x===grab.x&&v.y===grab.y)continue;
   const r=row-v.y,c=col-v.x;
   if(fit(l,s,p,r,c))return {r,c,snapped:true};
 }
 return direct;
}
export function place(l,s,p,r,c){
 const filled=fit(l,s,p,r,c);if(!filled)return null;
 if(s.used.has(p)&&filled.every(v=>s.cells[v.index]?.p===p))return s;
 const out={cells:s.cells.map(v=>v?.p===p?null:v),used:new Set([...s.used,p])};
 for(const v of filled)out.cells[v.index]={p,char:v.char};
 return out;
}
export function lift(s,p){
 if(!s.used.has(p))return s;
 const used=new Set(s.used);used.delete(p);
 return {cells:s.cells.map(v=>v?.p===p?null:v),used};
}
export function rows(l,s){return l.lines.map((line,i)=>{
 const n=(l.at+i)*W;
 const full=Array.from(line).every((v,j)=>v==='#'||s.cells[n+j]!=null);
 const correct=full&&Array.from(line).every((v,j)=>v==='#'||v==='.'||s.cells[n+j]?.char===v);
 return {full,correct};
});}
