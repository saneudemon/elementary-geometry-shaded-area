const KEY='geoImported';
function normalize(data){
 const assert=(valid,msg)=>{if(!valid)throw new Error(msg);};
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), text=(x,len=500)=>typeof x==='string'?x.slice(0,len).replace(/<\/?(?:b|strong|em)>/gi,''):'';
 const name=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,19}$/.test(x)&&!['constructor','prototype'].includes(x);
 const pt=p=>obj(p)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=640&&p.y>=0&&p.y<=460;
 const arr=(a,max=60)=>{if(a==null)return [];assert(Array.isArray(a)&&a.length<=max,'列表格式或长度不符合要求');return a;};
 assert(obj(data)&&text(data.id)&&text(data.title),'缺少 id 或 title');
 const id=text(data.id,80), title=text(data.title,120);assert(!questionFor(id),'题号与内置题冲突，请更换 id');
 if(data.template!=null){const template=questionFor(data.template);assert(template,'未知的内置题模板');return {...template,id,title,template:template.id};}
 assert(obj(data.V)&&Object.keys(data.V).length>0&&Object.keys(data.V).length<=80,'V 必须为顶点字典');
 const V0=Object.create(null);for(const [k,p] of Object.entries(data.V)){assert(name(k)&&(pt(p)||p===null),'顶点 '+k+' 无效');V0[k]=p&&V(p.x,p.y);}
 const base=k=>name(k)&&!!V0[k], setup=data.setup||{};let derive,labels=[];
 if(setup.computeO){const ns=arr(setup.computeO,4);assert(ns.length===4&&ns.every(base)&&intersect(...ns.map(n=>V0[n])),'对角线交点无效');derive=v=>({O:intersect(...ns.map(n=>v[n]))});labels=['O'];}
 if(setup.midpoints||setup.centroidG){assert(!derive&&['A','B','C',...(setup.midpoints?['D']:[])].every(base),'中点或重心缺少基础顶点');if(setup.midpoints){derive=QUESTIONS[9].derive;labels=['E','F','G','H'];}else{derive=QUESTIONS[8].derive;labels=['G'];}}
 const resolved={...V0,...(derive?derive(V0):{})}, ref=k=>name(k)&&Object.hasOwn(resolved,k)&&!!resolved[k];
 const polys=arr(data.polys).map(p=>{assert(obj(p)&&Array.isArray(p.pts)&&p.pts.length>=3&&p.pts.length<=80&&p.pts.every(ref),'多边形引用了缺失顶点');return {pts:p.pts,fill:typeof p.fill==='string'&&/^#[0-9a-f]{3,8}$/i.test(p.fill)?p.fill:'none',hidden:p.hidden===true};});
 const segs=arr(data.segs).map(s=>{assert(obj(s)&&ref(s.a)&&ref(s.b),'线段引用了缺失顶点');return {a:s.a,b:s.b,dash:s.dash===true};});
 const circs=arr(data.circs,20).map(c=>{assert(obj(c)&&ref(c.center)&&Number.isFinite(c.r)&&c.r>0&&c.r<=640&&(!c.arcA&&!c.arcB||ref(c.arcA)&&ref(c.arcB)),'圆或圆弧参数无效');return c;});
 const drag=arr(data.drag,30).map(h=>{
  assert(obj(h)&&Array.isArray(h.ids)&&h.ids.length&&h.ids.every(k=>base(k)&&!labels.includes(k)),'拖点必须引用固定定义的顶点');
  const ids=[...new Set(h.ids)], track=h.track||{};
  if(h.constrain==='y'||h.kind==='slide'||track.line==='all'){
   const axis=h.axis==='y'?'y':'x',lim=axis==='x'?640:460,min=Number.isFinite(h.min)?h.min:20,max=Number.isFinite(h.max)?h.max:lim-20;
   assert(min>=0&&max<=lim&&ids.every(k=>V0[k][axis]>=min&&V0[k][axis]<=max),'水平或垂直轨道范围无效');return {ids,kind:'slide',axis,min,max};
  }
  if(h.kind==='line'||typeof track.line==='string'){
   let a=h.a,b=h.b;if(h.kind!=='line'){const s=track.line.replace(/^seg:/,'');[a,b]=s.includes('-')?s.split('-'):s.length===2?s.split(''):[];}
   const resolve=k=>typeof k==='string'&&base(k)?V0[k]:pt(k)?k:null,A=resolve(a),B=resolve(b);
   assert(ids.length===1&&A&&B&&dist(A,B)>EPS&&a!==ids[0]&&b!==ids[0],'拖动线段端点无效');V0[ids[0]]=project(V0[ids[0]],A,B);return {ids,kind:'line',a,b};
  }
  if(track.circle||h.kind==='arc'){
   const c=circs.find(c=>c.id===track.circle)||(track.circle==='all'?circs[0]:null),center=c?.center??h.center,r=c?.r??h.r;
   let start=h.start??-PI,end=h.end??PI;
   if(c?.arcA){start=angle(V0[center],resolved[c.arcA]);end=angle(V0[center],resolved[c.arcB]);let sweep=(end-start+TAU)%TAU;if(sweep>PI){[start,end]=[end,start];sweep=TAU-sweep;}end=start+sweep;}
   assert(ids.length===1&&base(center)&&center!==ids[0]&&Number.isFinite(r)&&r>0&&r<=640&&Number.isFinite(start)&&Number.isFinite(end)&&start>=-TAU&&end<=2*TAU&&end>start&&end-start<=TAU+EPS,'圆弧拖动参数无效');return {ids,kind:'arc',center,r,start,end};
  }
  const bounds=h.bounds;if(bounds!=null)assert(Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)&&bounds[0]<=bounds[2]&&bounds[1]<=bounds[3]&&bounds[0]>=0&&bounds[1]>=0&&bounds[2]<=640&&bounds[3]<=460,'自由拖动范围无效');
  return {ids,kind:'free',bounds};
 });
 assert(new Set(drag.flatMap(h=>h.ids)).size===drag.flatMap(h=>h.ids).length,'同一个点不能属于多个拖动组');
 const metrics=arr(data.metrics).filter(obj).map(m=>[text(m.name,100),m.id,typeof m.fixed==='number'||typeof m.fixed==='string'?m.fixed:undefined]);
 const inv=arr(data.inv).filter(x=>obj(x)&&x.a!=='none'&&x.a!==x.b);
 return {id,title,desc:text(data.desc,2000),stars:text(data.stars,8),models:arr(data.models,12).map(x=>text(x,80)).filter(Boolean),V:V0,polys,segs,drag,labels,derive,unit:Number.isFinite(data.unit)&&data.unit>0?data.unit:1,metrics,
  checks:(v,p)=>inv.map(x=>[text(x.name,100),measure(x.a,v,p),measure(x.b,v,p)]),
  draw:circs.length?(g,v)=>{for(const c of circs){const o=v[c.center],a=v[c.arcA],b=v[c.arcB],s={fill:'none',stroke:'#27589c','stroke-width':2};if(a&&b){const delta=(angle(o,b)-angle(o,a)+TAU)%TAU;g.paint.append(svg('path',{...s,d:`M${xy(a)} A${c.r} ${c.r} 0 0 ${delta<=PI?1:0} ${xy(b)}`}));}else g.paint.append(svg('circle',{...s,cx:o.x,cy:o.y,r:c.r,'data-ex-center':c.center}));}}:undefined,
  hint:text(data.hint,1000),ans:text(data.ans,1000),steps:arr(data.steps,30).map(x=>text(x,1000)).filter(Boolean)};
}
let stored=[];
try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))stored=raw;}catch{/* 损坏或不可读的存储不会阻止内置题加载。 */}
for(const data of stored)try{const q=normalize(data);if(!imported.some(x=>x.id===q.id))imported.push(q);}catch{/* 原存储保留；只跳过无法解析的个别旧题。 */}
const message=(text,err=false)=>{const p=$('io-status');p.className=err?'err':'';p.textContent=text;};
const importDemo={id:'Q-D1',title:'示例 · 拖动体验等积',models:['m-curtain'],desc:'水平拖动 C，观察三角形面积。',V:qPts({A:[200,340],B:[480,340],C:[340,120]}),polys:[poly('ABC',gold)],unit:20,metrics:[{name:'S△ABC',id:'P:0'}],inv:[{name:'三角形面积不变',a:'P:0',b:77}],drag:[{ids:['C'],constrain:'y'}],hint:'底和高都不变。',ans:'面积为 77 平方单位。',steps:['底 14、高 11，所以面积＝14×11÷2＝77。']};
$('import-demo').onclick=()=>{$('ioText').value=JSON.stringify(importDemo,null,2);message('示例已填入。');};
$('import-go').onclick=()=>{try{const data=JSON.parse($('ioText').value),q=normalize(data);const next=stored.filter(x=>x?.id!==q.id).concat(data);localStorage.setItem(KEY,JSON.stringify(next));stored=next;imported=imported.filter(x=>x.id!==q.id).concat(q);message('已导入「'+q.title+'」。');goQ(q.id);}catch(e){message('未能导入：'+e.message,true);}};
$('export').onclick=()=>{if(current.indexOnly){message('公开索引没有内置题图，不能导出为题目。',true);return;}const data=stored.find(x=>x?.id===current.id)||{id:'副本-'+current.id,title:current.title,template:current.id};$('ioText').value=JSON.stringify(data,null,2);message('已导出原始题目配置，不包含临时拖动位置。');};
$('clear').onclick=()=>{if(!stored.length){message('没有导入题目。');return;}if(!window.confirm('确定清空本浏览器导入的题目？内置题库不会受影响。'))return;try{localStorage.removeItem(KEY);stored=[];imported=[];if(!QUESTIONS.includes(current))goQ(QUESTIONS[0].id);else drawSidebar();openTab('import');message('已清空导入题目。');}catch(e){message('未能清空：'+e.message,true);}};
window.addEventListener('blur',()=>{stopPointer();resetWhiteboardGesture(true);});
initWhiteboard();initExploration();drawAtlas();initLibrary();goQ(activeLesson?lessonChapters.get(lessonModel)[0]:QUESTIONS[0].id);openTab('atlas');
