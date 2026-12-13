function repaint(){
 const q=current,{v,p}=makeFrame(q,positions),defs=svg('defs'),paint=svg('g'),guides=svg('g'),labels=svg('g');
 const {origin,step}=paper();
 const grid=svg('pattern',{id:'grid',x:origin.x,y:origin.y,width:step,height:step,patternUnits:'userSpaceOnUse'},svg('path',{d:`M${step} 0H0V${step}`,fill:'none',stroke:'#cbd0d8','stroke-width':1,'stroke-dasharray':'3 4'}));defs.append(grid);
 whiteInk=svg('g',{id:'wb-ink',class:'wb-ink'});whiteGhost=svg('g',{id:'wb-ghost',class:'wb-ink','aria-hidden':'true'});
 board.replaceChildren(defs,svg('rect',{width:640,height:460,fill:'#fff'}),svg('rect',{width:640,height:460,fill:'url(#grid)'}),paint,guides,labels,whiteInk,whiteGhost);
 for(const po of q.polys||[]){if(!po.hidden&&po.pts.every(k=>v[k]))paint.append(svg('polygon',{points:po.pts.map(k=>`${v[k].x},${v[k].y}`).join(' '),'data-ex-keys':po.pts.join(' '),fill:po.fill||'none',stroke:'#253852','stroke-width':2}));}
 q.draw?.({defs,paint,guides},v);
 for(const s of q.segs||[])if(v[s.a]&&v[s.b]){const line=svgLine(v[s.a],v[s.b],s.dash);line.setAttribute('data-ex-keys',s.a+' '+s.b);paint.append(line);}
 for(const h of q.drag||[]){
  if(h.kind==='slide')for(const k of h.ids){const p=v[k];guides.append(h.axis==='x'?svgLine(V(h.min,p.y),V(h.max,p.y),true):svgLine(V(p.x,h.min),V(p.x,h.max),true));}
  if(h.kind==='line'){const pt=x=>typeof x==='string'?v[x]:x;guides.append(svgLine(pt(h.a),pt(h.b),true));}
  if(h.kind==='arc'&&h.end-h.start<TAU-EPS){const c=v[h.center];guides.append(svg('path',{d:`M${xy(polar(c,h.r,h.start))} A${h.r} ${h.r} 0 0 1 ${xy(polar(c,h.r,h.end))}`,fill:'none',stroke:'#687a94','stroke-dasharray':'5 5'}));}
 }
 const handles=new Set((q.drag||[]).flatMap(h=>h.ids));
 const list=[...new Set([...Object.keys(q.V),...(q.labels||[]),...(v.O&&!q.V.O?['O']:[])])].filter(id=>v[id]);
  list.sort((a,b)=>Number(handles.has(a))-Number(handles.has(b)));
  const names=coincidentLabels(list,k=>v[k],k=>k);
  for(const k of list){
  const p=v[k],active=handles.has(k),g=svg('g',active?{class:'handle','data-point':k}:{});
  if(active)g.append(svg('circle',{cx:p.x,cy:p.y,r:18,fill:'#fff',opacity:0}));
  g.append(svg('circle',{cx:p.x,cy:p.y,r:active?8:3.7,fill:active?'#fff':'#253852',stroke:active?'#b46908':'none','stroke-width':2.4}));
  if(active)g.append(svg('circle',{cx:p.x,cy:p.y,r:3,fill:'#b46908'}));
   const name=names.get(k);
   if(name){
    const close=active&&list.some(id=>id!==k&&dist(p,v[id])<13),joint=name!==k;
    const margin=joint?Math.min(110,name.length*6):0;
    const x=clamp(p.x,margin,640-margin),y=(joint||close)&&p.y<=435||p.y<16?p.y+25:p.y-13;
    const text=svg('text',{x,y,'text-anchor':'middle','font-size':15,'font-weight':650,'paint-order':'stroke','stroke-width':3,stroke:'#fcfdff',fill:'#203047','pointer-events':'none'});text.textContent=name;g.append(text);
   }
   labels.append(g);
 }
 const metrics=q.read?q.read(v,p):(q.metrics||[]).map(([name,id,fixed])=>[name,fixed??measure(id,v,p)]);
 $('qmetrics').replaceChildren(...metrics.map(([name,value])=>{const c=elem('span',name+'：','metric');c.append(elem('b',fmt(value)));return c;}));
 const checks=q.checks?q.checks(v,p):[];
 $('qinv').replaceChildren(...checks.map(([name,a,b])=>{const pass=equal(a,b);return elem('span',(pass?'成立 · ':'暂不成立 · ')+name,'badge '+(pass?'ok':'no'));}));
 whiteVertices=Object.fromEntries(list.filter(k=>pointInBoard(v[k])).map(k=>[k,v[k]]));lastGeometry={v,defs,paint,guides,labels};paintWhiteMarks();
}
function pointOf(e){const ct=board.getScreenCTM();return ct?new DOMPoint(e.clientX,e.clientY).matrixTransform(ct.inverse()):null;}
function stopPointer(e){
 if(!pointer||(e&&e.pointerId!==pointer.id))return;
 const id=pointer.id;pointer=null;board.classList.remove('dragging');if(board.hasPointerCapture(id))board.releasePointerCapture(id);
}
board.addEventListener('pointerdown',e=>{
 const key=e.target.closest('.handle')?.dataset.point;
 if(whiteMode!=='move'||pointer||e.button!==0||!key)return;
 const h=current.drag.find(x=>x.ids.includes(key)),p=pointOf(e);if(!h||!p)return;
 e.preventDefault();pointer={id:e.pointerId,key,h,start:{...positions},p};board.classList.add('dragging');
 try{board.setPointerCapture(e.pointerId);}catch{/* 合成事件不具备系统级捕获。 */}
});
function dragTo(e){
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=pointOf(e);if(!p)return;
 const {key,h,start,p:origin}=pointer;
 if(dist(p,origin)<EPS&&h.ids.every(k=>dist(positions[k],start[k])<EPS))return;
 const v=movePoints(current,start,h,key,add(start[key],sub(p,origin)));if(!v)return;
 positions=v;repaint();
}
board.addEventListener('pointermove',dragTo);
board.addEventListener('pointerup',e=>{dragTo(e);stopPointer(e);});
board.addEventListener('pointercancel',stopPointer);
board.addEventListener('lostpointercapture',stopPointer);
for(const b of document.querySelectorAll('button[data-tab]'))b.onclick=()=>{stopPointer();resetWhiteboardGesture(true);openTab(b.dataset.tab);if(b.dataset.tab==='bank')drawLibrary();};
const adjacent=n=>{const model=lessonMeta.get(current.id)?.model,qs=current.indexOnly?indexQuestions:HALF_QUESTIONS.includes(current)?HALF_QUESTIONS:lessonMap.has(current.id)?lessonChapters.get(model).map(questionFor):QUESTIONS.includes(current)?QUESTIONS:SCREEN_QUESTIONS.includes(current)?SCREEN_QUESTIONS:imported,i=qs.indexOf(current);goQ(qs[(i+n+qs.length)%qs.length].id);};
$('prev').onclick=()=>adjacent(-1);$('next').onclick=()=>adjacent(1);$('reset').onclick=()=>{stopPointer();resetWhiteboardGesture(true);positions={...current.V};repaint();};
$('hint-toggle').onclick=()=>expand('qhint','hint-toggle',$('qhint').hidden);
$('answer-toggle').onclick=()=>expand('qsol','answer-toggle',$('qsol').hidden);
