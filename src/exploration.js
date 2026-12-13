let lastGeometry=null,exploration=null,exploreDrag=null;
function makeExploration(){
 const {v,defs,paint,guides,labels}=lastGeometry, nodes=new Map(),locations=new Map(),edges=new Map(),shapes=[],radii=new Map(),followers=new Map();
 const aliases=current.exploreAliases||{};
 let counter=0;
 const location=p=>`${Math.round(p.x*1e6)},${Math.round(p.y*1e6)}`;
 const node=(p,label,key,scope='shape')=>{
  if(key==null){key=locations.get(location(p));if(key!=null)return key;key='shape:'+ ++counter;}
  nodes.set(key,{p:V(p.x,p.y),label:label||`图形点 ${counter}`,scope});
  if(scope==='shape'&&!locations.has(location(p)))locations.set(location(p),key);
  return key;
 };
 for(const [k,p] of Object.entries(v))if(p&&!Object.hasOwn(aliases,k))node(p,k,'named:'+k);
 const position=k=>nodes.get(k).p;
 const edge=(a,b,name,id=[a,b].sort().join('|'))=>{
  if(a!==b&&!edges.has(id))edges.set(id,{a,b,label:name||`原图 ${nodes.get(a).label}–${nodes.get(b).label}`});
 };
 const named=k=>'named:'+(Object.hasOwn(aliases,k)?aliases[k]:k);
 const fromPair=(x,y,k)=>k&&nodes.has(named(k))?named(k):node(V(+x,+y));
 function circle(el){
  const c=fromPair(el.getAttribute('cx'),el.getAttribute('cy'),el.getAttribute('data-ex-center')),r=+el.getAttribute('r'),p=position(c),id=c+'|'+r;
  if(!radii.has(id)){
   const ps=[0,Math.PI/2,Math.PI,3*Math.PI/2,Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4].map(t=>polar(p,r,t));
   const point=ps.find(pointInBoard)||ps[0],k=node(point,`${nodes.get(c).label} 的圆周点`,'radius:'+id,'radius');radii.set(id,k);
   if(!followers.has(c))followers.set(c,[]);followers.get(c).push(k);
  }
  const radius=radii.get(id);
  shapes.push(()=>{const p=position(c);el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);el.setAttribute('r',dist(p,position(radius)));});
 }
 for(const c of defs.querySelectorAll('clipPath circle'))circle(c);
 for(const el of paint.children){
  const names=el.getAttribute('data-ex-keys')?.split(' ')||[];
  if(el.localName==='polygon'){
   const ks=el.getAttribute('points').trim().split(/\s+/).map((p,i)=>fromPair(...p.split(','),names[i]));
   ks.forEach((k,i)=>edge(k,ks[(i+1)%ks.length]));
   shapes.push(()=>el.setAttribute('points',ks.map(k=>{const p=position(k);return `${p.x},${p.y}`;}).join(' ')));
  }else if(el.localName==='line'){
   const ks=['1','2'].map((n,i)=>fromPair(el.getAttribute('x'+n),el.getAttribute('y'+n),names[i]));edge(...ks);
   shapes.push(()=>ks.forEach((k,i)=>{const p=position(k);el.setAttribute('x'+(i+1),p.x);el.setAttribute('y'+(i+1),p.y);}));
  }else if(el.localName==='circle')circle(el);
  else if(el.localName==='path'){
   // 原题画板的曲线由绝对坐标 M/L/A/Z 构成；只替换端点，不改原题弧参数。
   const tokens=el.getAttribute('d').match(/[MLAZ]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi),parts=[];
   let start=null,prev=null;
   for(let i=0;i<tokens.length;){
    const cmd=tokens[i++];
    if(cmd==='Z'){if(start&&prev)edge(prev,start);parts.push({cmd});prev=start;continue;}
    const arc=cmd==='A'?tokens.slice(i,i+=5):[];
    const x=tokens[i++],y=tokens[i++],k=fromPair(x,y);
    if(cmd==='M')start=k;
    else if(cmd==='L'&&prev)edge(prev,k);
    parts.push({cmd,arc,k});prev=k;
   }
   shapes.push(()=>el.setAttribute('d',parts.map(p=>p.k?`${p.cmd} ${[...p.arc,xy(position(p.k))].join(' ')}`:p.cmd).join(' ')));
  }
 }
 const marks=(whiteMarks.get(current.id)||[]).map((m,i)=>{
  if(m.type!=='line')return m;
  const a=node(resolvedEnd(m.a),`辅助线 ${i+1} · 端点 1`,`aux:${i}:1`,'aux'),b=node(resolvedEnd(m.b),`辅助线 ${i+1} · 端点 2`,`aux:${i}:2`,'aux');
  for(const [k,e] of [[a,m.a],[b,m.b]])if(e.name&&nodes.has(named(e.name)))nodes.get(k).link=named(e.name);
  edge(a,b,`辅助线 ${i+1}`,`aux:${i}`);return {...m,a,b};
 });
 guides.replaceChildren();labels.replaceChildren();
 return {nodes,edges,shapes,marks,guides,labels,followers,selected:'',rules:new Map(),hintWasOpen:!$('qhint').hidden,answerWasOpen:!$('qsol').hidden};
}
function exploreOptions(select,placeholder,items){
 const options=[["",placeholder],...items].map(([key,label])=>{const o=elem('option',label);o.value=key;return o;});select.replaceChildren(...options);
}
const relativeDirection=mode=>mode==='parallel'||mode==='perpendicular';
const exploreRule=()=>exploration.rules.get(exploration.selected)||{mode:'free',ref:''};
function exploreAxis(rule){
 if(rule.mode==='horizontal')return V(1,0);
 if(rule.mode==='vertical')return V(0,1);
 if(!relativeDirection(rule.mode))return null;
 const e=exploration.edges.get(rule.ref);if(!e)return null;
 const d=sub(exploration.nodes.get(e.b).p,exploration.nodes.get(e.a).p),length=Math.hypot(d.x,d.y);
 if(length<EPS)return null;
 return mul(rule.mode==='parallel'?d:V(-d.y,d.x),1/length);
}
function exploreSpan(p,d){
 let min=-Infinity,max=Infinity;
 for(const [axis,limit] of [['x',640],['y',460]])if(Math.abs(d[axis])>EPS){
  const a=-p[axis]/d[axis],b=(limit-p[axis])/d[axis];min=Math.max(min,Math.min(a,b));max=Math.min(max,Math.max(a,b));
 }
 return [min,max];
}
function refreshExploreControls(){
 const rule=exploreRule(),need=relativeDirection(rule.mode),has=!!exploration.selected;
 $('ex-node').value=exploration.selected;$('ex-direction').value=rule.mode;$('ex-direction').disabled=!has;
 $('ex-reference-wrap').hidden=!need;$('ex-reference').value=rule.ref;
 $('ex-note').textContent=!has?(exploration.nodes.size?'点击或从名单选择一个节点，初始为自由移动。':'没有题图节点。先退出探索，画一条辅助线后再进入。'):need?(!exploreAxis(rule)?'请选一条有长度的参考线，再拖动此点。':'紫线是参照，绿虚线是轨迹。以开始拖动时的参考方向为准。'):'拖动选中的点；Esc 可取消当前拖动，退出后恢复原题。';
}
function coincidentLabels(keys,point,name){
 const groups=new Map();
 for(const key of keys){const p=point(key),xy=`${Math.round(p.x*1e6)},${Math.round(p.y*1e6)}`;if(!groups.has(xy))groups.set(xy,[]);groups.get(xy).push(key);}
 return new Map([...groups.values()].map(group=>[group.at(-1),group.map(name).sort().join('＝')]));
}
function drawExploration(){
 const s=exploration,rule=exploreRule(),e=relativeDirection(rule.mode)?s.edges.get(rule.ref):null;
 for(const n of s.nodes.values())if(n.link)n.p=s.nodes.get(n.link).p;
 s.shapes.forEach(draw=>draw());s.guides.replaceChildren();
 if(e){const line=svgLine(s.nodes.get(e.a).p,s.nodes.get(e.b).p);line.setAttribute('stroke','#7131a1');line.setAttribute('stroke-width','4');line.setAttribute('opacity','.7');s.guides.append(line);}
 const axis=exploreDrag?.axis||exploreAxis(rule),sel=s.nodes.get(s.selected);
 if(axis&&sel&&pointInBoard(sel.p)){
  const [min,max]=exploreSpan(sel.p,axis),line=svgLine(add(sel.p,mul(axis,min)),add(sel.p,mul(axis,max)),true);line.setAttribute('stroke','#087443');s.guides.append(line);
 }
 whiteInk.replaceChildren(...s.marks.map(m=>m.type==='line'?whiteLine(s.nodes.get(m.a).p,s.nodes.get(m.b).p,m.color,m.style):m.type==='label'?whiteLabel(m.p,m.text,m.color):whiteStroke(m.points,m.color)));
 const keys=[...s.nodes.keys()].filter(k=>k!==s.selected);if(sel)keys.push(s.selected);
 const names=coincidentLabels(keys.filter(k=>k===s.selected||k.startsWith('named:')&&s.nodes.get(k).label.length<=3),k=>s.nodes.get(k).p,k=>s.nodes.get(k).label);
 s.labels.replaceChildren(...keys.map(k=>{
  const n=s.nodes.get(k),p=n.p,chosen=k===s.selected,aux=n.scope==='aux',g=svg('g',{class:'ex-handle','data-ex-key':k,'data-selected':String(chosen)});
  const title=svg('title');title.textContent=n.label;
  g.append(title,svg('circle',{cx:p.x,cy:p.y,r:12,fill:'transparent'}),svg('circle',{cx:p.x,cy:p.y,r:chosen?6.5:4.5,fill:'#fff',stroke:aux?'#7131a1':'#146049','stroke-width':chosen?3:2}));
   const name=names.get(k);
   if(name){const margin=Math.max(30,name.length*5),x=clamp(p.x,margin,640-margin),y=p.y<18?p.y+16:p.y-12;g.append(whiteLabel(V(x,y),name,aux?'#7131a1':'#146049',{'font-size':chosen?15:13,'pointer-events':'none'}));}
  return g;
 }));
}
function startExploreDrag(e){
 if(!exploration||e.button!==0||!e.isPrimary||exploreDrag)return;
 const p=pointOf(e);if(!pointInBoard(p))return;
 const s=exploration,ct=board.getScreenCTM(),selected=s.nodes.get(s.selected);
 const key=selected&&dist(selected.p,p)<9/Math.hypot(ct.a,ct.b)?s.selected:e.target.closest('.ex-handle')?.dataset.exKey;if(!key)return;
 e.preventDefault();s.selected=key;
 const rule=exploreRule(),axis=exploreAxis(rule);
 if(!relativeDirection(rule.mode)||axis){
  const n=s.nodes.get(key),followers=(s.followers.get(key)||[]).map(k=>[k,s.nodes.get(k).p]);
  exploreDrag={id:e.pointerId,key,origin:p,start:n.p,link:n.link,axis,followers};
 }else refreshExploreControls();
 drawExploration();
}
function moveExploreDrag(e){
 const g=exploreDrag;if(!g||g.id!==e.pointerId)return;
 const p=pointOf(e);if(!p)return;
 const target=add(g.start,sub(p,g.origin));let next;
 if(g.axis){const [min,max]=exploreSpan(g.start,g.axis),t=clamp(dot(sub(target,g.start),g.axis),min,max);next=add(g.start,mul(g.axis,t));}
 else next=fitBoard(target);
 if(!e.altKey&&dist(p,g.origin)>2){
  const ct=board.getScreenCTM(),base=next;let nearest=9/Math.hypot(ct.a,ct.b);
  for(const [key,n] of exploration.nodes){
   if(key===g.key||n.link===g.key||g.followers.some(([id])=>id===key)||!pointInBoard(n.p))continue;
   if(g.axis&&Math.abs(cross(g.axis,sub(n.p,g.start)))>EPS)continue;
   const d=dist(base,n.p);if(d<nearest){nearest=d;next=n.p;}
  }
 }
 const n=exploration.nodes.get(g.key),delta=sub(next,g.start);
 n.link=dist(next,g.start)>EPS?undefined:g.link;n.p=next;
 for(const [key,start] of g.followers)exploration.nodes.get(key).p=add(start,delta);
 drawExploration();
}
function cancelExploreDrag(){
 if(!exploreDrag)return;
 const {key,start,link,followers}=exploreDrag;exploreDrag=null;const n=exploration.nodes.get(key);n.p=start;n.link=link;
 for(const [k,p] of followers)exploration.nodes.get(k).p=p;
 refreshExploreControls();drawExploration();
}
function enterExploration(){
 exploration=makeExploration();
 // 提升节点交互层：显示在用户批注上方，但不改原题数据。
 board.append(exploration.labels);
 exploreOptions($('ex-node'),'选择一个点',[...exploration.nodes].map(([k,n])=>[k,n.label]));
 exploreOptions($('ex-reference'),'选择一条边或辅助线',[...exploration.edges].map(([k,e])=>[k,e.label]));
 $('ex-controls').hidden=false;
 for(const id of ['qmetrics','qinv','reset','hint-toggle','answer-toggle'])$(id).hidden=true;
 expand('qhint','hint-toggle',false);expand('qsol','answer-toggle',false);
 refreshExploreControls();drawExploration();
}
function leaveExploration(){
 const s=exploration;exploration=null;$('ex-controls').hidden=true;
 $('qmetrics').hidden=$('qinv').hidden=false;
 $('reset').hidden=!current.drag?.length;$('hint-toggle').hidden=$('answer-toggle').hidden=current.indexOnly===true;
 if(s){expand('qhint','hint-toggle',s.hintWasOpen);expand('qsol','answer-toggle',s.answerWasOpen);}
}
function initExploration(){
 $('ex-node').onchange=()=>{cancelExploreDrag();exploration.selected=$('ex-node').value;refreshExploreControls();drawExploration();};
 $('ex-direction').onchange=()=>{cancelExploreDrag();exploration.rules.set(exploration.selected,{...exploreRule(),mode:$('ex-direction').value});refreshExploreControls();drawExploration();};
 $('ex-reference').onchange=()=>{cancelExploreDrag();exploration.rules.set(exploration.selected,{...exploreRule(),ref:$('ex-reference').value});refreshExploreControls();drawExploration();};
 $('ex-exit').onclick=()=>setWhiteboardMode(current.drag?.length?'move':'line');
 board.addEventListener('pointerdown',e=>{if(whiteMode==='explore')startExploreDrag(e);});
 window.addEventListener('pointermove',moveExploreDrag);
 window.addEventListener('pointerup',e=>{if(exploreDrag?.id===e.pointerId){moveExploreDrag(e);exploreDrag=null;refreshExploreControls();drawExploration();}});
 window.addEventListener('pointercancel',e=>{if(exploreDrag?.id===e.pointerId)cancelExploreDrag();});
}
