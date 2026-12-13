
'use strict';
const $=id=>document.getElementById(id), PI=Math.PI, TAU=2*PI, EPS=1e-8;
const V=(x,y)=>({x,y}), add=(a,b)=>V(a.x+b.x,a.y+b.y), sub=(a,b)=>V(a.x-b.x,a.y-b.y), mul=(a,k)=>V(a.x*k,a.y*k);
const cross=(a,b)=>a.x*b.y-a.y*b.x, dot=(a,b)=>a.x*b.x+a.y*b.y, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>add(a,mul(sub(b,a),t)), mid=(a,b)=>mix(a,b,.5), polar=(c,r,t)=>add(c,V(r*Math.cos(t),r*Math.sin(t))), angle=(c,p)=>Math.atan2(p.y-c.y,p.x-c.x);
const area=pts=>Math.abs(pts.reduce((s,p,i)=>s+cross(p,pts[(i+1)%pts.length]),0))/2;
const intersect=(a,b,c,d)=>{const r=sub(b,a),s=sub(d,c),k=cross(r,s);return Math.abs(k)<EPS?null:add(a,mul(r,cross(sub(c,a),s)/k));};
const project=(p,a,b)=>{const d=sub(b,a);return mix(a,b,clamp(dot(sub(p,a),d)/dot(d,d),0,1));};
const equal=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=EPS*Math.max(1,Math.abs(a),Math.abs(b));
const fmt=n=>typeof n==='string'?n:Number.isFinite(n)?String(Math.round(n*100)/100):'—';
const qPts=o=>Object.fromEntries(Object.entries(o).map(([k,[x,y]])=>[k,V(x,y)]));
const poly=(s,fill='none')=>({pts:s.split(''),fill}), seg=(s,dash=false)=>({a:s[0],b:s[1],dash});
const gold='#fde49a', blue='#a9d9f8', pink='#f5b0ad', mint='#b4ebd4';
const line=(id,a,b)=>({ids:[id],kind:'line',a,b}), slide=(ids,axis,min,max)=>({ids:ids.split(''),kind:'slide',axis,min,max});
const insideBounds=(p,b)=>V(clamp(p.x,b[0],b[2]),clamp(p.y,b[1],b[3]));
function simpleQuad(v){
  const p=[v.A,v.B,v.C,v.D], orient=(a,b,c)=>cross(sub(b,a),sub(c,a));
  if(p.some((x,i)=>Math.abs(orient(x,p[(i+1)%4],p[(i+2)%4]))<20)||area(p)<30)return false;
  const cuts=(a,b,c,d)=>orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0;
  return !cuts(p[0],p[1],p[2],p[3])&&!cuts(p[1],p[2],p[3],p[0]);
}
function movePoints(q, start, h, key, aim){
  const p=start[key], v={...start}; let dest,snappedEnd=false;
  if(h.kind==='slide'){
    const k=h.axis, values=h.ids.map(id=>start[id][k]);
    const delta=clamp(aim[k]-p[k],h.min-Math.min(...values),h.max-Math.max(...values));
    h.ids.forEach(id=>{v[id]={...start[id],[k]:start[id][k]+delta};});
  }else{
    if(h.kind==='line'){
      const point=x=>typeof x==='string'?start[x]:x;
      const a=point(h.a),b=point(h.b);if(!a||!b||dist(a,b)<EPS)return null;
      dest=project(aim,a,b);
      // 吸附到这条允许轨道的端点，不改变原题的拖动范围。
      const da=dist(dest,a),db=dist(dest,b);
       if(Math.min(da,db)<=Math.min(7,dist(a,b)/10)){dest=da<=db?a:b;snappedEnd=true;}
       if(!snappedEnd&&h.snapAt!=null){const target=mix(a,b,h.snapAt);if(dist(dest,target)<=7)dest=target;}
    }else if(h.kind==='arc'){
      const c=start[h.center];if(dist(c,aim)<2)return null;
      let t=angle(c,aim);
      if(h.end-h.start<TAU-EPS){
        while(t<h.start)t+=TAU;
        if(t>h.end)t=dist(aim,polar(c,h.r,h.start))<=dist(aim,polar(c,h.r,h.end))?h.start:h.end;
      }
      dest=polar(c,h.r,t);
    }else{
      const b=h.bounds||[24,28,616,430],x=aim.x-p.x,y=aim.y-p.y;
      if(h.ids.length>1){
        const ps=h.ids.map(id=>start[id]);
        const dx=clamp(x,b[0]-Math.min(...ps.map(a=>a.x)),b[2]-Math.max(...ps.map(a=>a.x)));
        const dy=clamp(y,b[1]-Math.min(...ps.map(a=>a.y)),b[3]-Math.max(...ps.map(a=>a.y)));
        h.ids.forEach(id=>{v[id]=add(start[id],V(dx,dy));});
      }else dest=insideBounds(aim,b);
    }
    if(dest)v[key]=dest;
  }
  if(!snappedEnd)for(const id of h.ids)if(dist(v[id],q.V[id])<=7&&dist(aim,start[key])+dist(start[key],q.V[key])>EPS){
    // 只在原位附近吸附；整组统一回到原坐标。
    if(h.ids.every(k=>dist(v[k],q.V[k])<=7))h.ids.forEach(k=>{v[k]=q.V[k];});
    break;
  }
  return !q.guard||q.guard(v)?v:null;
}
