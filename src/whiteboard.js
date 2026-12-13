const whiteColors=[['红','#b91c1c'],['蓝','#1d55ba'],['绿','#087443'],['橙','#a74b08'],['紫','#7131a1'],['黑','#243247']];
const whiteHints={move:'拖动橙色圆环可以改变原图。连在原图顶点上的辅助线会随点移动。',line:'依次点两处，或按住拖出线段。靠近原图顶点会吸附；可勾选吸附格点，按 Option/Alt 临时自由落点。Esc 取消。',translate:'按住已画的辅助线拖动，松开后整条线平移。如原来吸附到顶点，平移后不再跟随顶点。按 Esc 取消本次移动。',explore:'接近轨迹上的其他点会吸附重合，按 Option/Alt 可临时关闭。改动只留在探索副本。',label:'在图上点选位置，输入字母或数字，回车确认；Esc 取消。',pen:'按住鼠标或触控板，自由手写字母、数字或记号。',erase:'点击或按住拖动，擦掉整条辅助线、整笔手写或整段标注。不会擦掉原题图。'};
const paperDefault={origin:V(0,10),step:40},whiteMarks=new Map();
let whiteMode='move',whiteColor=whiteColors[0][1],whiteInk=null,whiteGhost=null,whiteVertices={},whiteNodes=[];
let whiteStart=null,whiteHover=null,whiteGesture=null,whiteText=null;
const paper=()=>current?.paper||paperDefault;
const pointInBoard=p=>p&&p.x>=0&&p.x<=640&&p.y>=0&&p.y<=460;
const fitBoard=p=>insideBounds(p,[0,0,640,460]);
const resolvedEnd=e=>e.name&&whiteVertices[e.name]||e.p;
const marksFor=(id=current.id)=>{if(!whiteMarks.has(id))whiteMarks.set(id,[]);return whiteMarks.get(id);};
function whiteEnd(p,e){
 if(e.altKey)return {p};
 const ct=board.getScreenCTM();let name=null,best=9/Math.hypot(ct.a,ct.b);
 for(const [k,v] of Object.entries(whiteVertices)){const d=dist(v,p);if(d<best){name=k;best=d;}}
 if(name)return {name,p:whiteVertices[name]};
 if(!$('wb-snap').checked)return {p};
 const {origin,step}=paper(),snap=(a,zero,edge)=>zero+step*clamp(Math.round((a-zero)/step),Math.ceil(-zero/step-1e-9),Math.floor((edge-zero)/step+1e-9));
 return {p:V(snap(p.x,origin.x,640),snap(p.y,origin.y,460))};
}
function whiteLabel(p,text,color,attrs={}){
 const n=svg('text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'central','font-size':17,'font-weight':650,fill:color,'paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs});n.textContent=text;return n;
}
function whiteLine(a,b,color,style,ghost=false){
 const g=svg('g',ghost?{opacity:.55}:{});g.append(svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:color,'stroke-width':2.8,'stroke-linecap':'round','stroke-dasharray':style==='dashed'?'8 6':'none'}));
 for(const p of [a,b])g.append(svg('circle',{cx:p.x,cy:p.y,r:3.1,fill:color}));
 if($('wb-length').checked&&!ghost)g.append(whiteLabel(add(mid(a,b),V(0,-11)),fmt(dist(a,b)/paper().step),color,{'font-size':13}));
 return g;
}
function whiteStroke(points,color){
 if(points.length===1)return svg('circle',{cx:points[0].x,cy:points[0].y,r:1.55,fill:color});
 return svg('polyline',{points:points.map(p=>`${p.x},${p.y}`).join(' '),fill:'none',stroke:color,'stroke-width':3.1,'stroke-linecap':'round','stroke-linejoin':'round'});
}
function paintWhiteMarks(){
 if(!whiteInk||!current)return;
 whiteNodes=(whiteMarks.get(current.id)||[]).map(m=>m.type==='line'?whiteLine(resolvedEnd(m.a),resolvedEnd(m.b),m.color,m.style):m.type==='label'?whiteLabel(m.p,m.text,m.color):whiteStroke(m.points,m.color));
 whiteInk.replaceChildren(...whiteNodes);
 if(whiteGesture?.mode==='translate'){
  const {index,delta}=whiteGesture;whiteNodes[index].setAttribute('transform',`translate(${xy(delta)})`);
 }
 paintWhiteGhost();
}
function paintWhiteGhost(){
 if(!whiteGhost)return;whiteGhost.replaceChildren();
 if(whiteMode==='line'&&whiteStart){
  const a=resolvedEnd(whiteStart),b=whiteHover?resolvedEnd(whiteHover):a;
  whiteGhost.append(whiteLine(a,b,whiteColor,$('wb-line-style').value,true));
 }
 if(whiteGesture?.mode==='pen')whiteGhost.append(whiteStroke(whiteGesture.points,whiteGesture.color));
}
function whiteHelp(){
 const unit=current?.paper?'沿用题图网格，每格边长 1。':'每格边长为白板单位 1，不等同于题目单位。';
 $('wb-help').textContent=unit+' '+whiteHints[whiteMode];
}
function positionWhiteEditor(){
 if(!whiteText)return;
 const shell=$('canvas-shell'),r=shell.getBoundingClientRect(),ct=board.getScreenCTM();if(!ct)return;
 const a=new DOMPoint(whiteText.p.x,whiteText.p.y).matrixTransform(ct),input=$('wb-editor');
 input.style.left=clamp(a.x-r.left-45,2,Math.max(2,shell.clientWidth-108))+'px';
 input.style.top=clamp(a.y-r.top-14,2,Math.max(2,shell.clientHeight-30))+'px';
}
function finishWhiteText(commit){
 if(!whiteText)return;
 const textState=whiteText,input=$('wb-editor'),text=input.value.trim();whiteText=null;input.hidden=true;
 if(commit&&text){const a=textState.p,half=3+text.length*5.5,p=V(clamp(a.x,half,640-half),clamp(a.y,10,450));marksFor(textState.id).push({type:'label',p,text,color:textState.color});paintWhiteMarks();}
}
function resetWhiteboardGesture(commitText=false){
 cancelExploreDrag();finishWhiteText(commitText);
 if(whiteGesture?.mode==='translate')whiteNodes[whiteGesture.index].removeAttribute('transform');
 whiteGesture=null;whiteStart=null;whiteHover=null;
 paintWhiteGhost();whiteHelp();
}
function setWhiteboardMode(mode){
 stopPointer();resetWhiteboardGesture(true);whiteMode=mode;board.dataset.whiteboard=mode;
 if(exploration&&mode!=='explore'){leaveExploration();repaint();}
 else if(!exploration&&mode==='explore')enterExploration();
 for(const b of document.querySelectorAll('[data-wb-mode]')){b.setAttribute('aria-pressed',String(b.dataset.wbMode===mode));b.disabled=b.dataset.wbMode==='move'&&!current?.drag?.length;}
 whiteHelp();
}
function addWhiteLine(end){
 if(!whiteStart)return;
 if(dist(resolvedEnd(whiteStart),resolvedEnd(end))>0.5){marksFor().push({type:'line',a:whiteStart,b:end,color:whiteColor,style:$('wb-line-style').value});}
 whiteStart=null;whiteHover=null;paintWhiteMarks();whiteHelp();
}
function eraseWhiteAt(p){
 const marks=whiteMarks.get(current.id);if(!marks?.length)return;
 const ct=board.getScreenCTM(),r=8/Math.hypot(ct.a,ct.b);
 for(let i=marks.length-1;i>=0;i--){
  const m=marks[i],onLine=(a,b)=>dist(a,b)<EPS?dist(p,a)<=r:dist(p,project(p,a,b))<=r;
  let hit;
  if(m.type==='line')hit=onLine(resolvedEnd(m.a),resolvedEnd(m.b));
  else if(m.type==='label'){const b=whiteNodes[i].getBBox();hit=p.x>=b.x-r&&p.x<=b.x+b.width+r&&p.y>=b.y-r&&p.y<=b.y+b.height+r;}
  else hit=m.points.length===1?dist(p,m.points[0])<=r:m.points.some((a,j)=>j>0&&onLine(a,m.points[j-1]));
  if(hit){marks.splice(i,1);paintWhiteMarks();break;}
 }
}
function startLineMove(e,p){
 const ct=board.getScreenCTM(),marks=whiteMarks.get(current.id)||[];
 let best=9/Math.hypot(ct.a,ct.b);
 for(let i=marks.length-1;i>=0;i--){
  const line=marks[i];if(line.type!=='line')continue;
  const a=resolvedEnd(line.a),b=resolvedEnd(line.b),near=dist(p,dist(a,b)<EPS?a:project(p,a,b));
  if(near<best){best=near;whiteGesture={id:e.pointerId,mode:'translate',index:i,line,a,b,origin:p,delta:V(0,0),cx:e.clientX,cy:e.clientY,moved:false};}
 }
}
function moveWhiteGesture(event,p){
 const g=whiteGesture;
 if(g.mode==='translate'){
  if(!g.moved&&Math.hypot(event.clientX-g.cx,event.clientY-g.cy)<3)return;
  g.moved=true;
  const d=sub(p,g.origin),{a,b}=g;
  g.delta=V(clamp(d.x,-Math.min(a.x,b.x),640-Math.max(a.x,b.x)),clamp(d.y,-Math.min(a.y,b.y),460-Math.max(a.y,b.y)));
  whiteNodes[g.index].setAttribute('transform',`translate(${xy(g.delta)})`);
 }else if(g.mode==='pen'){
  if(dist(g.points.at(-1),p)>=1.25)g.points.push(p);
  paintWhiteGhost();
 }else if(g.mode==='erase'){
  const d=dist(g.last,p);
  if(d<1)return;
  const ct=board.getScreenCTM(),count=Math.ceil(d*Math.hypot(ct.a,ct.b)/5);
  for(let j=1;j<=count;j++)eraseWhiteAt(mix(g.last,p,j/count));g.last=p;
 }else if(g.mode==='line'){
  whiteHover=whiteEnd(p,event);paintWhiteGhost();
 }
}
function initWhiteboard(){
 for(const [name,color] of whiteColors){const b=elem('button');b.type='button';b.title=name+'色';b.setAttribute('aria-label',name+'色');b.setAttribute('aria-pressed',String(color===whiteColor));b.style.setProperty('--swatch',color);b.onclick=()=>{whiteColor=color;for(const x of $('wb-colors').children)x.setAttribute('aria-pressed',String(x===b));paintWhiteGhost();};$('wb-colors').append(b);}
 for(const b of document.querySelectorAll('[data-wb-mode]'))b.onclick=()=>setWhiteboardMode(b.dataset.wbMode);
 $('wb-line-style').onchange=paintWhiteGhost;
 $('wb-length').onchange=()=>exploration?drawExploration():paintWhiteMarks();
 const input=$('wb-editor');input.onblur=()=>finishWhiteText(true);
 input.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();finishWhiteText(e.key==='Enter');}};
 window.addEventListener('resize',positionWhiteEditor);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('tab-practice').hidden)resetWhiteboardGesture(false);});
 board.addEventListener('pointerdown',e=>{
  if(whiteMode==='move'||whiteMode==='explore'||whiteGesture||e.button!==0||!e.isPrimary)return;
  const p=pointOf(e);if(!pointInBoard(p))return;e.preventDefault();
  if(whiteMode==='translate'){startLineMove(e,p);return;}
  if(whiteMode==='label'){finishWhiteText(true);whiteText={id:current.id,p,color:whiteColor};input.value='';input.hidden=false;positionWhiteEditor();input.focus({preventScroll:true});return;}
  if(whiteMode==='line'){
   const end=whiteEnd(p,e);
   if(whiteStart){addWhiteLine(end);return;}
   whiteStart=end;whiteHover=end;paintWhiteGhost();
  }
  whiteGesture={id:e.pointerId,mode:whiteMode,cx:e.clientX,cy:e.clientY,last:p,points:[p],color:whiteColor};
  if(whiteMode==='erase')eraseWhiteAt(p);if(whiteMode==='pen')paintWhiteGhost();
 });
 window.addEventListener('pointermove',e=>{
  if(!e.isPrimary||whiteGesture&&whiteGesture.id!==e.pointerId||!whiteGesture&&!whiteStart)return;
  const p=pointOf(e);if(!p)return;
  if(whiteGesture)moveWhiteGesture(e,fitBoard(p));
  else if(whiteMode==='line'&&whiteStart){whiteHover=e.target instanceof Node&&board.contains(e.target)&&pointInBoard(p)?whiteEnd(p,e):null;paintWhiteGhost();}
 });
 board.addEventListener('pointerleave',()=>{if(!whiteGesture&&whiteStart){whiteHover=null;paintWhiteGhost();}});
 window.addEventListener('pointerup',e=>{
  const g=whiteGesture;if(!g||g.id!==e.pointerId)return;
  const p=pointOf(e);if(p)moveWhiteGesture(e,fitBoard(p));whiteGesture=null;
  if(g.mode==='translate'){
   if(dist(g.delta,V(0,0))>EPS){g.line.a={p:add(g.a,g.delta)};g.line.b={p:add(g.b,g.delta)};}
   paintWhiteMarks();
  }else if(g.mode==='line'&&p&&Math.hypot(e.clientX-g.cx,e.clientY-g.cy)>=5)addWhiteLine(whiteEnd(fitBoard(p),e));
  else if(g.mode==='pen'){marksFor().push({type:'pen',points:g.points,color:g.color});paintWhiteMarks();}
 });
 window.addEventListener('pointercancel',e=>{if(whiteGesture?.id===e.pointerId)resetWhiteboardGesture(false);});
}
