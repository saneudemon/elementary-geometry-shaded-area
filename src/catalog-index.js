const diagramPaint={gold,blue,pink,mint,white:'#fcfdff',none:'none'};
function lessonShape(row){
 const f=row.fig, initial=f.v||{}, layers=f.layer||[...(f.p||[]).map(x=>['p',...x]),...(f.c||[]).map(x=>['c',...x]),...(f.s||[]).map(x=>['s',...x]),...(f.l||[]).map(x=>['l',x])];
 const extent=Object.values(initial).slice();
 for(const [kind,x,y,r] of layers)if(kind==='c'||kind==='s')extent.push([x-r,y-r],[x+r,y+r]);
 const lowX=Math.min(...extent.map(p=>p[0])), highX=Math.max(...extent.map(p=>p[0])), lowY=Math.min(...extent.map(p=>p[1])), highY=Math.max(...extent.map(p=>p[1]));
 const scale=Math.min(520/Math.max(1,highX-lowX),340/Math.max(1,highY-lowY)),sign=f.grid?-1:1;
 const pos=(x,y)=>V(320+(x-(lowX+highX)/2)*scale,230+sign*(y-(lowY+highY)/2)*scale);
 const V0=Object.fromEntries(Object.entries(initial).map(([id,[x,y]])=>[id,pos(x,y)]));
 const drag=row.move?[line(...row.move)]:[];
 function draw(g,v){
  for(const [kind,...a] of layers){
   if(kind==='p'){
    const [names,color]=a;g.paint.append(svg('polygon',{points:[...names].map(k=>`${v[k].x},${v[k].y}`).join(' '),'data-ex-keys':[...names].join(' '),fill:diagramPaint[color]||'none','fill-opacity':(f.grid||row.live)&&color!=='none' ? .54 : 1,stroke:'#253852','stroke-width':2}));
   }else if(kind==='l'){const line=svgLine(v[a[0][0]],v[a[0][1]],true);line.setAttribute('data-ex-keys',[...a[0]].join(' '));g.paint.append(line);}
   else if(kind==='c'){
    const [x,y,r,color]=a,p=pos(x,y);g.paint.append(svg('circle',{cx:p.x,cy:p.y,r:r*scale,fill:diagramPaint[color]||'none',stroke:'#253852','stroke-width':2}));
   }else if(kind==='s'){
    const [x,y,r,start,end,color]=a,c=pos(x,y),radius=r*scale,p=polar(c,radius,sign*start*PI/180),q=polar(c,radius,sign*end*PI/180);
    g.paint.append(svg('path',{d:`M${xy(c)} L${xy(p)} A${radius} ${radius} 0 ${end-start>180?1:0} ${sign>0?1:0} ${xy(q)} Z`,fill:diagramPaint[color]||'none',stroke:'#253852','stroke-width':2}));
   }
  }
 }
 const read=row.live?(v)=>{const p=n=>[...n].map(k=>v[k]),a=n=>area(p(n));return row.live.map(([label,top,den,num])=>[label,a(top)/a(den)*num]);}:undefined;
 return {V:V0,draw,drag,read,paper:f.grid?{origin:pos(0,0),step:scale}:undefined};
}
function screenshotNote(g,p,text){
 const n=svg('text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'middle','font-size':16,'font-weight':650,fill:'#203047','paint-order':'stroke','stroke-width':3,stroke:'#fcfdff','pointer-events':'none'});n.textContent=text;g.guides.append(n);
}
const SCREEN_QUESTIONS=[
 {id:'S-1',title:'20 厘米正方形中的直角折线',models:['m-banzheng','m-half'],stars:'★★★',shot:1,unit:16,
  desc:'正方形 ABCD 的边长为 20 厘米（A 左上、C 右下）。P 在左边 AD 上，DP＝8 厘米。折线 P–Q–C 在 Q 处成直角，QC 与底边 CD 的夹角为 45°。求折线上方黄色部分的面积。',
  caption:'拖动 P 可改变左边截点，直角和 45° 保持不变。「复位」恢复 DP＝8 厘米的原题。',
  V:qPts({A:[150,60],B:[470,60],C:[470,380],D:[150,380],P:[150,252]}),labels:['Q'],drag:[slide('P','y',100,358)],
  derive:v=>{const d=(v.P.y-v.A.y)/2;return {Q:V(v.A.x+d,v.A.y+d)};},
  polys:[poly('ABCQP',gold),poly('ABCD')],segs:[seg('AQ',true)],
  draw:(g,v)=>{const a=mul(sub(v.P,v.Q),12/dist(v.P,v.Q)),b=mul(sub(v.C,v.Q),12/dist(v.C,v.Q));g.guides.append(svg('path',{d:`M${xy(add(v.Q,a))} L${xy(add(add(v.Q,a),b))} L${xy(add(v.Q,b))}`,fill:'none',stroke:'#253852','stroke-width':1.8}));screenshotNote(g,V(104,mid(v.D,v.P).y),fmt(dist(v.D,v.P)/16)+' cm');screenshotNote(g,V(310,407),'20 cm');screenshotNote(g,V(431,360),'45°');},
  read:(v,p)=>[['左边下段 DP（厘米）',dist(v.D,v.P)/16],['黄色面积（平方厘米）',p[0]]],
  hint:'把 CQ 延长：它会经过正方形的哪个顶点？',ans:'复位时黄色面积为 236 平方厘米。',
  steps:['QC 和底边成 45°，所以把 CQ 延长恰好经过左上角 A。对角线 AC 把正方形平分，右上方的 △ABC 面积为 20×20÷2＝200。','剩下的黄色是 △APQ。它在 Q 处是直角，在 A 处是 45°，且斜边 AP＝20−8＝12 厘米。','等腰直角三角形从直角顶点向斜边作高，高等于斜边的一半，即 6 厘米。△APQ 面积是 12×6÷2＝36。','把两块相加：200＋36＝236 平方厘米。']},
 {id:'S-2',title:'两个正方形拼接，蓝色面积不变',models:['m-curtain','m-banzheng'],stars:'★★',shot:2,unit:32,
  desc:'大正方形 ABCD 边长为 8，右侧紧贴小正方形 EFGC，两个下边齐平。E 在 BC 上，连接 AE 和 BG。求蓝色 △ABE 与 △BCG 的总面积。右侧蓝色包括小正方形上方的一段。',
  caption:'拖动 E 改变小正方形的边长，可移到 B 或 C 再拖回；到 C 时小正方形收为一点。',
  V:qPts({A:[100,70],B:[356,70],C:[356,326],D:[100,326],E:[356,166]}),labels:['F','G'],drag:[line('E','B','C')],
  derive:v=>{const s=v.C.y-v.E.y;return {F:V(v.C.x+s,v.E.y),G:V(v.C.x+s,v.C.y)};},
  polys:[poly('ABE',blue),poly('BCG',blue),poly('ABCD'),poly('EFGC')],
  draw:(g,v)=>{screenshotNote(g,V(76,198),'8');screenshotNote(g,V(mid(v.C,v.D).x,350),'8');},
  read:(v,p)=>[['小正方形边长',dist(v.E,v.C)/32],['左侧蓝块',p[0]],['右侧蓝块',p[1]],['蓝色面积和',p[0]+p[1]]],
  checks:(v,p)=>[['两蓝块之和等于大正方形的一半',p[0]+p[1],p[2]/2]],
  hint:'两块蓝色各选一条长为 8 的底；比较两条高的和。',ans:'32 平方单位，与小正方形边长无关。',
  steps:['左块以 AB 为底，底长 8，高是 BE。','右块以 BC 为底，底长也是 8，高是 CG。右块是整个 △BCG，不要只算落在小正方形里面的部分。','小正方形的 CG＝CE，两个高的和 BE＋CG＝BE＋CE＝BC＝8。','蓝色总面积为 8×8÷2＝32 平方单位。']},
 {id:'S-3',title:'两块黄色分别为 8 和 3，求长方形面积',models:['m-half','m-curtain'],stars:'★★★',shot:3,unit:30,
  desc:'长方形 ABCD 中，A 在左上、B 在左下。对角线 AC、BD 交于 G。E 在 AD 上，BE 与 AC 交于 F。两块黄色 △ABF、△EFG 的面积分别为 8 和 3，求长方形 ABCD 的面积。',
  caption:'拖动 D 可以改变长方形的长宽比例。画板保持两块黄色的已知面积，验证答案与长宽比例无关。',
  V:qPts({A:[120,105],D:[520,105]}),labels:['B','C','E','F','G'],drag:[slide('D','x',365,585)],
  derive:v=>{const h=72000/(v.D.x-v.A.x),B=V(v.A.x,v.A.y+h),C=V(v.D.x,v.D.y+h),E=mix(v.A,v.D,1/4);return {B,C,E,F:intersect(v.A,C,B,E),G:mid(v.A,C)};},
  polys:[poly('ABCD'),poly('ABF',gold),poly('EFG',gold)],segs:[seg('AC'),seg('BD'),seg('BE'),seg('EG')],
  draw:(g,v)=>{for(const [ns,n] of [['ABF','8'],['EFG','3']])screenshotNote(g,mul([...ns].map(k=>v[k]).reduce(add),1/3),n);},
  read:(v,p)=>[['左侧黄色 △ABF',p[1]],['上方黄色 △EFG',p[2]]],checks:(v,p)=>[['两块黄色始终分别为 8 和 3',equal(p[1],8)&&equal(p[2],3)?1:0,1]],
  hint:'△ABE 和 △AEG 共用 AE 作底，从 B 和 G 量出的高有什么关系？',ans:'80 平方单位。',
  steps:['G 是长方形的中心，到上边 AD 的距离是长方形高度的一半。△ABE 和 △AEG 共底 AE，因此 △ABE 的面积是 △AEG 的 2 倍。','把 △AEF 的面积当作一块。△ABE 由这块加 8 组成；△AEG 由这块加 3 组成。所以从「8＋一块＝2×(3＋一块)」可得这块面积是 8−6＝2。','以 BF 和 EF 作底，△ABF 与 △AEF 等高，面积比 8∶2＝4∶1，所以 BF∶EF＝4∶1。△BFG 与 △EFG 也同高，因此 △BFG 的面积是 3×4＝12。','△ABG 的面积是 8＋12＝20。它的底 AB 是长方形一整边，对应的高是长方形宽的一半，所以 △ABG 占长方形的四分之一。答案是 20×4＝80。']},
 {id:'S-4',title:'三个边长 3 的正方形，求绿色总面积',models:['m-sandglass','m-banzheng'],stars:'★★★',shot:4,unit:40,
  desc:'三个边长都是 3 的正方形从上到下排成一列。由右上角 P 连向每格的左下角 B、D、F，再连接最下方一格的左下角 F 和右上角 E。绿色区域如图，求其总面积。',
  V:qPts({A:[260,50],P:[380,50],B:[260,170],C:[380,170],D:[260,290],E:[380,290],F:[260,410],G:[380,410],X:[320,170],Y:[340,170],Z:[300,290]}),
  polys:[poly('APCB'),poly('BCED'),poly('DEGF'),poly('PBX',mint),poly('PYC',mint),poly('XYZD',mint),poly('ZEF',mint)],segs:[seg('PD'),seg('PF')],
  hint:'看 PD 和 PF：两条线都从右上角连向左边，但分别下降了两格和三格。每降一格，横向各移动多少？',ans:'9 平方单位。',
  steps:['PD 下降两格横向左移 3，每格左移 1.5；PF 下降三格横向左移 3，每格左移 1。','顶格有两个绿色三角形。它们的底 BX＝3−1.5＝1.5、YC＝1，高均为 3，所以两块合计 (1.5＋1)×3÷2＝3.75。','中格绿色梯形的两底 XY、DZ 分别长 1.5−1＝0.5 和 3−2＝1，高为 3，面积为 (0.5＋1)×3÷2＝2.25。','底格绿色 △ZEF 的底 ZE＝2，高为 3，面积为 3。三层合计 3.75＋2.25＋3＝9。']}
];
const HALF_QUESTIONS=[
 {id:'H-1',title:'连两底中点，平分梯形',models:['m-half'],section:'一半模型专项',stars:'★★',unit:24,
  desc:'梯形 ABCD 上底 AB＝8，下底 DC＝12，高＝6。E、F 分别是 AB、DC 的中点。连 EF，求黄色梯形 AEFD 的面积。',
  V:qPts({A:[200,118],B:[392,118],C:[488,262],D:[200,262],E:[296,118],F:[344,262]}),polys:[poly('AEFD',gold),poly('EBCF',blue)],
  metrics:[['黄色面积','P:0'],['蓝色面积','P:1'],['全图面积','P:0+1']],
  hint:'把 EF 两边分别看作两个梯形，分别比较上底和下底。',ans:'30 平方单位。',
  steps:['E、F 是两条底的中点，所以 AE＝EB＝4，DF＝FC＝6。','两边梯形的上底、下底分别相等，高同为 6，面积相等。','黄色面积是 (4＋6)×6÷2＝30，也就是全图的一半。']},
 {id:'H-2',title:'腰中点连线上的动点：两块三角形占一半',models:['m-half'],section:'一半模型专项',stars:'★★★',unit:24,
  desc:'梯形上底 AB＝6、下底 DC＝14、高＝8。M、N 分别是腰 AD、BC 的中点，P 在 MN 上。求以 AB 和 DC 各作底、以 P 作顶点的两个阴影三角形面积之和。',
  V:qPts({A:[228,108],B:[372,108],C:[492,300],D:[156,300],M:[192,204],N:[432,204],P:[300,204]}),polys:[poly('ABCD'),poly('ABP',gold),poly('DCP',blue)],segs:[seg('MN',true)],drag:[line('P','M','N')],
  metrics:[['全梯形','P:0'],['顶端黄块','P:1'],['下端蓝块','P:2'],['阴影面积和','P:1+2']],checks:(v,p)=>[['两块和等于全图一半',p[1]+p[2],p[0]/2]],
  hint:'P 到 AB 和 DC 的距离分别是多少？',ans:'40 平方单位。',
  steps:['M、N 在两腰的正中间，MN 上的 P 到上下底的垂直距离都等于半高 4。','黄块面积为 6×4÷2＝12，蓝块面积为 14×4÷2＝28。','两块之和为 40，等于整个梯形面积 (6＋14)×8÷2＝80 的一半；P 沿 MN 移动时两块各自也不变。']},
 {id:'H-3',title:'上底分点不在中点，求下底上的等积分点',models:['m-half'],section:'一半模型专项',stars:'★★★',unit:24,
  desc:'梯形上底 AB＝8，下底 DC＝16，高＝6。上底上的 E 满足 AE＝3。拖动下底上的 F，让 EF 将梯形等分。此时 DF 多长？接近等积位置时，F 会自动吸附。',
  V:qPts({A:[216,120],B:[408,120],C:[520,264],D:[136,264],E:[288,120],F:[280,264]}),polys:[poly('ABCD'),poly('AEFD',gold),poly('EBCF',blue)],drag:[{...line('F','D','C'),snapAt:9/16}],
  metrics:[['黄色面积','P:1'],['蓝色面积','P:2']],read:(v,p)=>[['DF',dist(v.D,v.F)/24],['黄色面积',p[1]],['蓝色面积',p[2]]],checks:(v,p)=>[['当前位置两边等积',p[1],p[2]]],
  hint:'左右两块始终同高；要等积，两块各自的「上底＋下底」必须相等。',ans:'DF＝9。',
  steps:['整个梯形上下底之和是 8＋16＝24。左右两块同高，所以平分面积时，每边的上下底之和是 12。','黄色梯形上下底之和为 AE＋DF＝3＋DF，因此 DF＝12−3＝9。','核对：两块面积同为 12×6÷2＝36。E 不在中点，F 也不必在中点，关键是上下底之和。']},
 {id:'H-4',title:'连两腰中点，面积为什么不是一半',models:['m-half'],section:'一半模型专项',stars:'★★★',unit:24,
  desc:'梯形上底 AB＝6，下底 DC＝14，高＝8。M、N 分别是两腰的中点。连中位线 MN，求上下两块面积，并判断它是否平分梯形。',
  V:qPts({A:[228,108],B:[372,108],C:[492,300],D:[156,300],M:[192,204],N:[432,204]}),polys:[poly('ABNM',gold),poly('MNCD',blue)],
  metrics:[['上方面积','P:0'],['下方面积','P:1'],['总面积','P:0+1']],
  hint:'两块虽然高相等，但比较它们的「上底＋下底」。',ans:'上方 32，下方 48，不平分；上方占 2/5。',
  steps:['MN 平行于两底，长度为 (6＋14)÷2＝10，两块的高都是 4。','上方面积为 (6＋10)×4÷2＝32，下方面积为 (10＋14)×4÷2＝48。','两块虽同高，底长之和却不同，所以不等积。不要把「连两腰中点」和「连两底中点」弄混。']},
 {id:'H-5',title:'任意凸四边形：沿对角线两边各取一半',models:['m-half'],section:'一半模型专项',stars:'★★★',unit:24,
  desc:'凸四边形 ABCD 的对角线 AC＝12。B、D 到 AC 的垂直距离分别为 5、4。M 是 AC 的中点，连 BM、DM，求 A 一侧两块黄色三角形面积之和。',
  V:qPts({A:[160,216],B:[354,96],C:[448,216],D:[240,312],M:[304,216]}),polys:[poly('ABCD'),poly('ABM',gold),poly('ADM',gold)],segs:[seg('MC',true)],
  metrics:[['四边形','P:0'],['上方黄三角形','P:1'],['下方黄三角形','P:2'],['黄色面积和','P:1+2']],
  hint:'AC 不一定平分四边形；但可在 AC 的每一侧分别用中点平分。',ans:'27 平方单位。',
  steps:['以 AC 为底，上下两个大三角形面积分别是 12×5÷2＝30、12×4÷2＝24，并不相等。','M 把底 AC 平分成 AM、MC。在上方用同高等底，下方也用同高等底，所以黄色分别是 15、12。','黄块合计 15＋12＝27，是四边形总面积 54 的一半。这里真正起作用的是中点 M，不是 AC 单独平分。']},
 {id:'H-6',title:'平行四边形内点：相对两块的和占一半',models:['m-half','m-curtain'],section:'一半模型专项',stars:'★★★',unit:20,
  desc:'平行四边形 ABCD 的面积为 72。P 在图中，连 P 与四个顶点。初始图中 △PAB 面积为 16，求当时 △PCD 的面积；再拖动 P 观察两块的面积和。',
  V:qPts({A:[140,120],B:[380,120],C:[460,240],D:[220,240],P:[140+320*4/9,120+120*4/9]}),polys:[poly('ABCD'),poly('ABP',gold),poly('CDP',blue)],segs:[seg('PB'),seg('PD')],drag:[line('P','A','C')],
  metrics:[['全图面积','P:0'],['黄色面积','P:1'],['蓝色面积','P:2'],['两块面积之和','P:1+2']],checks:(v,p)=>[['相对两块之和等于全图一半',p[1]+p[2],p[0]/2]],
  hint:'分别用 AB、CD 作底，观察两段高加起来等于什么。',ans:'初始蓝块面积 20；黄、蓝的和始终为 36 平方单位。',
  steps:['AB 和 CD 等长。以它们作底，从 P 量出的两段垂直高之和等于整个平行四边形的高。','两块面积相加是「同一底长×全高÷2」，即 72÷2＝36。','初始黄块为 16，蓝块为 36−16＝20。拖动后单块一般会变，但总和不变；P 到端点时有一块面积为零。']}
];
const baseMap=new Map(QUESTIONS.concat(SCREEN_QUESTIONS,HALF_QUESTIONS).map(q=>[q.id,q]));
const catalogSources=CATALOG.sources;
const lessonChapters=new Map();
const lessonMeta=new Map();
const indexedByKey=new Map(CATALOG.index.map(row=>[row[0]+'|'+row[1],row]));
const linkedOriginals=new Set();
const lessonQuestions=[];
for(const [i,[model]] of MODELS.entries()){
 const qids=CATALOG.lessons[model].map((r,j)=>{
  const key=r.origin?.join('|'),row=key?indexedByKey.get(key):null;
  const badge=r.ref?(r.region||row?.[6]||'全国专题·来源改编'):'本地自编';
  if(r.q){lessonMeta.set(r.q,{model,badge:'本地自编'});return r.q;}
  if(r.merge&&row)linkedOriginals.add(key);
  const q={id:`M-${i+1}-${j+1}`,models:[model],stars:['★','★★','★★','★★★','★★★★'][j],title:r.title.replace(/（教学改编）$/,''),desc:r.desc,hint:r.hint||'先按本模型找共同的底、高、夹角或可搬移的图形，再看解答。',ans:r.ans,steps:r.steps,ref:r.ref,badge,...lessonShape(r)};
  lessonQuestions.push(q);lessonMeta.set(q.id,{model,badge,region:badge.startsWith('北京')?'bj':r.ref?'national':'built'});return q.id;
 });
 lessonChapters.set(model,qids);
}
const lessonMap=new Map(lessonQuestions.map(q=>[q.id,q]));
const indexQuestions=CATALOG.index.filter(([s,k])=>!linkedOriginals.has(s+'|'+k)).map(([source,loc,title,desc,model,level,badge])=>({id:`索引:${source}:${loc}`,title,desc,models:[model],level,badge,region:badge.startsWith('北京')?'bj':'national',ref:[source,loc],V:{},indexOnly:true}));
const indexMap=new Map(indexQuestions.map(q=>[q.id,q]));
const questionFor=id=>baseMap.get(id)||lessonMap.get(id)||indexMap.get(id);
