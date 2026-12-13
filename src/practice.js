let imported=[],current=null,positions=null,pointer=null;
const all=()=>QUESTIONS.concat(SCREEN_QUESTIONS,HALF_QUESTIONS,lessonQuestions,imported);
function openTab(t){
 for(const s of ['practice','atlas','bank','import'])$('tab-'+s).hidden=s!==t;
 $('sidebar').hidden=t!=='practice';$('sidebar').parentElement.classList.toggle('wide',t!=='practice');
 for(const b of document.querySelectorAll('button[data-tab]'))b.setAttribute('aria-current',String(b.dataset.tab===t));
}
function drawSidebar(){
 const root=$('sidebar');root.replaceChildren();
 const ownModel=lessonMeta.get(current?.id)?.model||(HALF_QUESTIONS.includes(current)?'m-half':null);
 const chapter=ownModel?lessonChapters.get(ownModel).map(questionFor):[];
 const inChapter=new Set(chapter.map(q=>q.id));
 for(const [name,group] of [['我的截图',SCREEN_QUESTIONS],[ownModel?modelNames.get(ownModel)+' · 精选例题':'精选例题',chapter],['一半模型专项练习',HALF_QUESTIONS],['原有演练',QUESTIONS.filter(q=>!inChapter.has(q.id))],['已导入',imported]]){
  if(!group.length)continue;
  root.append(elem('h3',`${name}（${group.length}）`));
  for(const q of group){const b=elem('button',null,'qitem');b.dataset.qid=q.id;b.setAttribute('aria-current',String(q.id===current?.id));b.append(elem('span',q.id,'qnum'),document.createTextNode(q.title));b.onclick=()=>goQ(q.id);root.append(b);}
 }
}
function goQ(id){
 const q=questionFor(id)||imported.find(x=>x.id===id);if(!q)return;
 const entering=$('tab-practice').hidden;
 stopPointer();resetWhiteboardGesture(true);if(exploration)leaveExploration();current=q;positions={...q.V};openTab('practice');
 setWhiteboardMode(q.drag?.length?'move':'line');
 if(entering)window.scrollTo(0,0);
 const h=elem('h2',q.title);h.id='qtitle';
 $('qhead').replaceChildren(elem('span',q.indexOnly?q.ref[1]:q.id,'qnum'),elem('span',q.models.map(id=>modelNames.get(id)||(id==='other'?'其他平面几何':id)).join(' / ')||'自定义模型','pill'),elem('span',q.stars||'','stars'),h);
 $('qdesc').textContent=q.desc;
 $('qguide').textContent=q.indexOnly?'本条为公开索引，未内置原题图或解答。可打开来源看原图，再在下方空白板上作图。':q.caption||(q.drag?.length?'选择「拖动原图」后移动橙色圆环；「复位」只恢复原图，不清除笔迹。':'原图固定，可在图上画辅助线或标注。');
 if(q.shot)$('qguide').append(elem('br'),document.createTextNode(`来源：我的截图 · 第 ${q.shot} 张（按原题重绘）`));
 else if(q.ref){const src=sourceLink(q.ref[0],q.ref[1]);$('qguide').append(elem('br'),document.createTextNode('来源：'+q.badge+(q.indexOnly?' · ':' · 教学重述或重绘 · ')),src);}
 else if(!imported.includes(q))$('qguide').append(elem('br'),document.createTextNode('本地自编例题，非考试原题。'));
 $('qhint').textContent=q.hint||'此题未附提示。';
 const steps=elem('ol');for(const s of q.steps||[])steps.append(elem('li',s));
 $('qsol').replaceChildren(elem('strong','答案：'+(q.ans||'此题未附答案。')),steps);
 expand('qhint','hint-toggle',false);expand('qsol','answer-toggle',false);
 $('hint-toggle').hidden=$('answer-toggle').hidden=q.indexOnly===true;
 $('reset').hidden=!q.drag?.length;
 drawSidebar();repaint();
}
function expand(id,btn,on){$(id).hidden=!on;$(btn).setAttribute('aria-expanded',String(on));}
function sourceLink(key,locator){
 const [name,url]=catalogSources[key];const a=elem('a',name+' · '+locator,'source-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
