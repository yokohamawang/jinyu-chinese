const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function arc(points,n=25){
 if(points.length<2)return null;
 const L=[0];for(let i=1;i<points.length;i++)L.push(L.at(-1)+dist(points[i],points[i-1]));
 if(L.at(-1)<1)return null;
 let j=1;
 return Array.from({length:n},(_,i)=>{
  const d=L.at(-1)*i/(n-1);
  while(j<L.length-1&&L[j]<d)j++;
  const a=points[j-1],b=points[j],f=(d-L[j-1])/Math.max(.000001,L[j]-L[j-1]);
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
 });
}
function distanceTo(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],ab=dx*dx+dy*dy;
 const t=ab?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/ab)):0;
 return dist(p,[a[0]+t*dx,a[1]+t*dy]);
}
const dev=(a,b)=>a.reduce((s,p)=>s+Math.min(...b.slice(1).map((x,i)=>distanceTo(p,b[i],x))),0)/a.length;
function measure(given,target){
 const a=arc(given),b=arc(target);
 if(!a||!b)return null;
 let rawLength=0,ideal=0,ordered=0;
 for(let i=1;i<a.length;i++){rawLength+=dist(a[i],a[i-1]);ideal+=dist(b[i],b[i-1]);ordered+=dist(a[i],b[i]);}
 const tol=Math.min(112,Math.max(52,ideal*.24));
 const start=dist(a[0],b[0]),end=dist(a.at(-1),b.at(-1));
 const reversed=(dist(a.at(-1),b[0])+dist(a[0],b.at(-1)))+tol*.37<start+end;
 const shape=(dev(a,b)+dev(b,a))/2;
 const ratio=rawLength/ideal;
 const ok=!reversed&&start<tol*1.28&&end<tol*1.35&&shape<tol*.63&&ordered/(a.length-1)<tol*1.08&&ratio>.54&&ratio<1.69;
 return {ok,score:shape+(.27*(start+end)),reversed,start,tol,ratio};
}
export function judge(given,strokes,index){
 const target=strokes[index],a=measure(given,target);
 if(!a||a.ratio<.37)return 'short';
 let another=false;
 for(let i=0;i<strokes.length;i++)if(i!==index){
  const b=measure(given,strokes[i]);
  if(b?.ok&&b.score+18<a.score*.77){another=true;break;}
 }
 if(a.ok&&!another)return 'ok';
 if(a.reversed&&measure([...given].reverse(),target)?.ok)return 'direction';
 if(another)return 'order';
 if(a.start>a.tol*1.28)return 'start';
 return 'shape';
}
