const NS='http://www.w3.org/2000/svg', board=$('board');
function svg(tag,attrs,child){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,v);if(child)e.append(child);return e;}
const xy=p=>`${p.x} ${p.y}`;
const svgLine=(a,b,dash=false)=>svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:dash?'#687a94':'#253852','stroke-width':dash?1.35:2,'stroke-dasharray':dash?'5 5':'none'});
const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
function makeFrame(q,base){
 const v={...base,...(q.derive?q.derive(base):{})},polys=q.polys||[];
 const p=polys.map(poly=>poly.pts.every(k=>v[k])?area(poly.pts.map(k=>v[k]))/(q.unit||1)**2:NaN);
 return {v,p};
}
function measure(code,v,p){
 if(typeof code==='number')return code;
 if(typeof code!=='string'||!code.trim())return NaN;
 if(Number.isFinite(Number(code)))return Number(code);
 let m;
 if(/^P:\d+(?:\+\d+)*$/.test(code))return code.slice(2).split('+').reduce((s,i)=>s+p[+i],0);
 if((m=/^X:(\d+)\*(\d+)$/.exec(code)))return p[+m[1]]*p[+m[2]];
 if((m=/^X:P(\d+)\/P(\d+)$/.exec(code)))return p[+m[2]]?p[+m[1]]/p[+m[2]]:NaN;
 if((m=/^dist:([\w]+)-([\w]+)$/.exec(code))&&v[m[1]]&&v[m[2]])return dist(v[m[1]],v[m[2]]);
 return NaN;
}
