function showModelTypes(id,trigger,scroll=true){
 const panel=$('model-types'),groups=modelTypes[id],head=elem('div',null,'principle-head');
 const title=elem('h2',modelNames.get(id)+'：题型分类');title.id='type-title';title.tabIndex=-1;
 const close=elem('button','收起分类');close.type='button';
 close.onclick=()=>{panel.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus();};
 head.append(title,close);
 const list=elem('div',null,'type-groups');
 for(const [group,types] of groups){
  const card=elem('section',null,'type-group'),items=elem('ol');
  for(const [name,recognize,start,ref] of types){
    const item=elem('li');item.append(elem('strong',name,'type-name'),typeFigure(id,name,typeDiagrams[id][name]));
    for(const [label,text] of [['识别条件',recognize],['解题入口',start]]){
    const p=elem('p');p.append(elem('strong',label+'：'),document.createTextNode(text));item.append(p);
   }
   if(ref){
    const q=questionFor(typeof ref==='number'?lessonChapters.get(id)[ref-1]:ref),b=elem('button','练例题：'+q.title);
    b.type='button';b.dataset.typePractice=q.id;b.onclick=()=>goQ(q.id);item.append(b);
   }
   items.append(item);
  }
  card.append(elem('h3',group),items);list.append(card);
 }
 $('model-principle').hidden=true;
 for(const b of document.querySelectorAll('[data-principle-model],[data-type-model]'))b.setAttribute('aria-expanded',String(b===trigger));
 panel.replaceChildren(head,elem('p',`${groups.length} 组 · ${groups.reduce((n,[,types])=>n+types.length,0)} 种典型题型。拖动图中的橙色圆点（也可选中后按方向键），观察变化；点击「复位图例」可回到原图。`,'guide'),list);
 panel.hidden=false;
 if(scroll){title.focus({preventScroll:true});panel.scrollIntoView({block:'start'});}
}
function showModelPrinciple(id,trigger){
 const index=MODELS.findIndex(row=>row[0]===id),[,name,formula]=MODELS[index];
 const text=modelPrinciples[id],q=questionFor(lessonChapters.get(id)[text.example-1]);
 const panel=$('model-principle'),head=elem('div',null,'principle-head'),heading=elem('div'),title=elem('h2',name+'：为什么这样算？');
 title.id='principle-title';title.tabIndex=-1;heading.append(elem('div',`原理讲解 ${index+1} / ${MODELS.length}`,'principle-kicker'),title);
 const close=elem('button','收起原理');close.type='button';
 close.onclick=()=>{panel.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus();};head.append(heading,close);
 const body=elem('div',null,'principle-body'),copy=elem('div',null,'principle-copy'),steps=elem('ol');
 for(const step of text.why)steps.append(elem('li',step));
 copy.append(elem('h3','怎么认出这个模型'),elem('p',text.identify),elem('h3','为什么成立'),steps);
 if(text.advanced){const details=elem('details',null,'principle-advanced'),more=elem('ol');for(const step of text.advanced)more.append(elem('li',step));details.append(elem('summary','展开进阶推导（课外）'),more);copy.append(details);}
 const pit=elem('p',null,'principle-pitfall');pit.append(elem('strong','易错提醒：'),document.createTextNode(text.trap));copy.append(elem('h3','用配图算一遍'),elem('p',text.worked.replaceAll('右图','配图')),pit);
 const fig=elem('figure',null,'principle-figure'),practice=elem('button','打开这道配套例题');
 practice.type='button';practice.dataset.principlePractice=q.id;practice.onclick=()=>goQ(q.id);
 fig.append(elem('strong',q.title),principleFigure(q),elem('figcaption',text.figure),practice);body.append(copy,fig);
 $('model-types').hidden=true;
 panel.replaceChildren(head,elem('p',formula,'formula'),proofDiagram(id,name),body);panel.hidden=false;
 for(const b of document.querySelectorAll('[data-principle-model],[data-type-model]'))b.setAttribute('aria-expanded',String(b===trigger));
 title.focus({preventScroll:true});panel.scrollIntoView({block:'start'});
}
const lessonPages=new Map((/* GEOMETRY_LESSONS */[]).map(([id,filename,title])=>[id,{filename,title}]));
const lessonModel=document.body.dataset.lessonModel;
const activeLesson=lessonPages.get(lessonModel);
if(lessonModel!==undefined&&!activeLesson)throw new Error('未知专题模型：'+lessonModel);
function lessonLink(label,href){
 const a=elem('a',label,'lesson-link');a.href=href;return a;
}
function initLessonNav(){
 const nav=elem('nav',null,'lesson-nav');nav.setAttribute('aria-label','专题导航');
 const more=elem('details',null,'lesson-menu'),links=elem('div',null,'lesson-menu-links');
 for(const [id,{filename,title}] of lessonPages){if(id!==lessonModel)links.append(lessonLink(title,filename));}
 more.append(elem('summary','其他专题'),links);
  nav.append(lessonLink('返回首页','index.html'),more);
  document.querySelector('header .top').append(nav);
}
function drawAtlas(){
 let total=0;
 const nav=$('chapter-nav');
 if(activeLesson){
  const intro=nav.parentElement;
  intro.querySelector('h2').textContent=activeLesson.title;
  intro.querySelector('.guide').textContent='拖动分类图例观察变化，或切换到详细原理，再做本专题的精选练习。';
  nav.setAttribute('aria-label','专题内容');
  initLessonNav();
 }
 for(const [id,name,formula,desc] of MODELS){
  if(activeLesson&&id!==lessonModel)continue;
  const c=elem('article',null,'card chapter-card');c.id='chapter-'+id;
  if(!activeLesson){const jump=elem('a',name.split('（')[0]);jump.href='#'+c.id;nav.append(jump);}
  c.append(elem('h3',name),elem('p',formula,'formula'),elem('p',desc),elem('p',modelTips[id],'guide'));
  if(id==='m-euler'||id==='m-pig')c.append(elem('p','课外拓展 · 先看懂图，再挑战。','context-note'));
   const actions=elem('div',null,'model-actions'),principle=elem('button','详细讲解原理','principle-btn'),types=elem('button','查看题型分类','principle-btn');
   principle.type=types.type='button';principle.dataset.principleModel=id;types.dataset.typeModel=id;
   principle.setAttribute('aria-expanded','false');principle.setAttribute('aria-controls','model-principle');principle.onclick=()=>showModelPrinciple(id,principle);
   types.setAttribute('aria-expanded','false');types.setAttribute('aria-controls','model-types');types.onclick=()=>showModelTypes(id,types);
   actions.append(principle,types);
   if(activeLesson){
    nav.append(actions,lessonLink('精选例题','#'+c.id));
   }else{
    actions.append(lessonLink('打开独立专题页',lessonPages.get(id).filename));
    c.append(actions);
   }
  const list=elem('div',null,'model-list');
  for(const [i,qid] of lessonChapters.get(id).entries()){
   const q=questionFor(qid),b=elem('button');b.dataset.practice=q.id;
   b.append(elem('span',String(i+1).padStart(2,'0'),'exercise-num'),document.createTextNode(q.title));
   if(q.drag?.length)b.append(elem('small',' · 可拖动'));
   b.onclick=()=>goQ(q.id);list.append(b);total++;
  }
   c.append(list);
   if(id==='m-half'){
    const section=elem('section',null,'special-list'),special=elem('div',null,'model-list');
    if(activeLesson){section.id='lesson-special';nav.append(lessonLink('专项练习','#'+section.id));}
    section.append(elem('h4','一半模型专项练习'),special);
    for(const q of HALF_QUESTIONS){
     const b=elem('button');b.type='button';b.dataset.specialPractice=q.id;
     b.append(elem('span',q.id,'exercise-num'),document.createTextNode(q.title));
     if(q.drag?.length)b.append(elem('small',' · 可拖动'));
     b.onclick=()=>goQ(q.id);special.append(b);
    }
    c.append(section);
   }
   $('atlasGrid').append(c);
   if(activeLesson){
    const typeCount=modelTypes[id].reduce((n,[,types])=>n+types.length,0);
    $('lesson-count').textContent=typeCount+' 种典型题型 · '+total+' 道精选例题'+(id==='m-half'?' · '+HALF_QUESTIONS.length+' 道专项题':'');
    showModelTypes(id,types,false);
    return;
   }
  }
  const typeCount=Object.values(modelTypes).flat().reduce((n,[,types])=>n+types.length,0);
  $('lesson-count').textContent=`${MODELS.length} 个模型 · ${typeCount} 种典型题型 · ${total} 道精选例题 · ${HALF_QUESTIONS.length} 道一半模型专项题`;
}
const libraryRows=()=>[
  ...indexQuestions.map(q=>({...q,qid:q.id,kind:'index'})),
 ...all().map(q=>{const m=lessonMeta.get(q.id);return {qid:q.id,title:q.title,desc:q.desc,models:q.models,level:q.stars?.length>=4?'挑战':q.stars?.length>=2?'进阶':'基础',badge:q.shot?`我的截图 · 第 ${q.shot} 张`:m?.badge||(imported.includes(q)?'本地导入':'本地自编'),region:q.shot?'shot':m?.region||'built',ref:q.ref,kind:q.drag?.length?'interactive':'full'};})
].sort((a,b)=>({shot:-1,bj:0,national:1,built:2}[a.region]-{shot:-1,bj:0,national:1,built:2}[b.region])||Number(a.kind==='index')-Number(b.kind==='index'));
function initLibrary(){
 const select=$('bank-model');for(const [id,name] of [['all','全部模型'],...MODELS,['other','其他平面几何']]){const o=elem('option',name);o.value=id;select.append(o);}
 if(activeLesson)select.value=lessonModel;
 $('bank-search').addEventListener('input',drawLibrary);
 for(const id of ['bank-model','bank-source','bank-kind'])$(id).addEventListener('change',drawLibrary);
 drawLibrary();
}
function drawLibrary(){
 const allRows=libraryRows(),words=$('bank-search').value.trim().toLowerCase().split(/\s+/).filter(Boolean),m=$('bank-model').value,s=$('bank-source').value,k=$('bank-kind').value;
 const rows=allRows.filter(r=>{
  const keywords=[r.title,r.desc,r.badge,r.level,...r.models.map(x=>modelNames.get(x)||'其他平面几何'),...(r.ref?[catalogSources[r.ref[0]][0],r.ref[1]]:[])].join(' ').toLowerCase();
  return (m==='all'||r.models.includes(m))&&(s==='all'||s===r.region)&&(k==='all'||k===r.kind||(k==='full'&&r.kind==='interactive'))&&words.every(w=>keywords.includes(w));
 });
 const bj=allRows.filter(r=>r.region==='bj').length,index=allRows.filter(r=>r.kind==='index').length;
 $('bank-count').textContent=`显示 ${rows.length} / ${allRows.length} 条 · 全库北京题源 ${bj} 条 · 独立公开索引 ${index} 条，其余为内置图解或本地导入`;
 const frag=document.createDocumentFragment();
 for(const r of rows){
  const c=elem('article',null,'bank-row');
  c.append(elem('h3',r.title),elem('p',`${r.badge} · ${r.models.map(x=>modelNames.get(x)||'其他平面几何').join(' / ')} · ${r.level} · ${{interactive:'可拖动',full:'图解',index:'公开索引'}[r.kind]}`,'metadata'),elem('p',r.desc));
   const b=elem('button',r.kind==='index'?'打开空白板':'打开题目');b.dataset.openQuestion=r.qid;b.onclick=()=>goQ(r.qid);c.append(b);
  if(r.ref)c.append(sourceLink(...r.ref));
  frag.append(c);
 }
 if(!rows.length)frag.append(elem('p','没有匹配的题目。可以更换关键词或放宽筛选条件。','guide'));
 $('bank-list').replaceChildren(frag);
}
