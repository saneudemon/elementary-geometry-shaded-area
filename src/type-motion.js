function curtainTypeMotion(name,items){
  const vertices=i=>items[i][1].trim().split(/\s+/).map(s=>V(...s.split(',').map(Number)));
  const redraw=(patch,extra=[])=>items.map((item,i)=>i in patch?patch[i]:item).filter(Boolean).concat(extra);
  const open=(ps,tone='ink',dash=false)=>['path',ps.map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' '),'none',tone,dash];
  const dot=(p,tone='ink')=>['c',p.x,p.y,2.5,tone,'none'];
  const corner=(p,f,dx=8)=>{
    const dy=Math.sign(p.y-f.y)*8;
    return open([V(f.x,f.y+dy),V(f.x+dx,f.y+dy),V(f.x+dx,f.y)],'gray');
  };
  const S=(...ps)=>fmt(area(ps));

  switch(name){
    case '同侧平行滑点':{
      const [A,B,home]=vertices(0),D=V(items[11][1],home.y),a=V(40,home.y),b=V(254,home.y);
      return {label:'拖动 C，比较同一条底 AB 上的两段高和两块面积',a,b,home,
        draw:p=>{
          const f=V(p.x,A.y),g=V(D.x,A.y),near=Math.abs(p.x-D.x)<25;
          const side=p.x>D.x?1:-1;
          return redraw({0:typePoly([A,B,p],'blue','none'),3:open([A,p,B],'blue'),
            6:typeSeg(p,f,'gray',true),8:corner(p,f,-8*side),
            9:Math.abs(p.x-D.x)<50?null:['arrow',p.x-18*side,p.y,D.x+18*side,D.y,'ink'],
            10:typeText(p,'C',near?10*side:0,-13,'blue'),
            11:typeText(D,'D',near?-10*side:0,-13,'amber'),
            14:typeText(mix(p,f,.52),'h',11*side,0,'gray'),15:typeText(V(D.x,108),'h',near?-11*side:12,0,'gray')
          },Math.abs(p.x-D.x)<1?[]:[corner(D,g,near?-8*side:8)]);
        },
        read:p=>`垂足${p.x<A.x?'在 AB 的延长线上':'在 AB 上'}；高都是 ${fmt(A.y-p.y)}，图示面积各为 ${S(A,B,p)}。`};
    }
    case '异侧等距':{
      const [A,B,C]=vertices(0),[,,home]=vertices(1),a=V(83,home.y),b=V(263,home.y);
      const f=V(C.x,A.y);
      return {label:'拖动 D，观察 AB 两侧的三角形等距、等积',a,b,home,
        draw:p=>{
          const g=V(p.x,A.y);
          return redraw({1:typePoly([A,B,p],'amber','amber'),4:typeSeg(g,p,'gray',true),5:corner(C,f),
            7:typeText(p,'D',0,17,'amber'),11:typeText(mix(g,p,.48),'h',-14,0,'gray')
          },[typeSeg(a,b,'gray',true),corner(p,g,-8)]);
        },
        read:p=>`C、D 到 AB 的距离都是 ${fmt(p.y-A.y)}；图示面积各 ${S(A,B,p)}，拼合为 ${fmt(area([A,B,C])+area([A,B,p]))}。`};
    }
    case '换底反求高':{
      const [A,B,home]=vertices(0),[,,D]=vertices(1),a=V(34,home.y),b=V(111,home.y);
      return {label:'拖动左图 C，验证面积不变，再用右图的 BD 作底求高',a,b,home,
        draw:p=>redraw({0:typePoly([A,B,p],'blue','blue'),2:typeSeg(a,D,'gray',true),
          11:typeText(p,'C',0,-12,'blue')}),
        read:()=>`△ABC 和 △ABD 的题设面积都是 44；以 BD＝8 为底，高是 44×2÷8＝${fmt(44*2/8)}。`};
    }
    case '减去同一公共块':{
      const [A,home]=vertices(0),[B,,D]=vertices(1),a=V(62,home.y),b=V(182,home.y);
      const crossAt=p=>intersect(p,B,D,A);
      return {label:'拖动 C，观察公共块变化后，左右露出的部分是否仍等积',a,b,home,
        draw:p=>{
          const X=crossAt(p);
          return redraw({0:typePoly([A,p,X],'blue','none'),1:typePoly([B,X,D],'amber','none'),
            2:typePoly([A,X,B],'gray','none'),4:open([A,p,B],'blue'),
            7:typeText(mix(mix(A,B,.5),X,.4),'公共块',0,0,'ink',13),
            8:typeText(X,'X',0,-6),9:typeText(p,'C',0,-8,'blue')});
        },
        read:p=>{
          const X=crossAt(p);
          return `图示面积：公共块 ${S(A,X,B)}；左余 ${S(A,p,X)}，右余 ${S(B,X,D)}，两者相等。`;
        }};
    }
    case '凸四边形变三角形':{
      const [A,B,C]=vertices(0),[,,home]=vertices(1),E=V(items[12][1],A.y),a=mix(home,E,-.25);
      return {label:'拖动 D，沿 AC 的平行线把黄块移到 E，再和蓝块拼成大三角形',a,b:E,home,
        draw:p=>redraw({1:typePoly([A,C,p],'amber','amber'),3:typeSeg(a,E,'amber',true),
          11:typeText(p,'D',-10,-5,'amber')}),
        read:p=>`黄块图示面积保持 ${S(A,C,p)}；${dist(p,E)<1e-7?'D 已到 E，蓝黄两块拼成 △EBC':'移到 E 后，蓝黄两块可拼成 △EBC'}，总面积 ${S(E,B,C)}。`};
    }
    case '凹四边形变三角形':{
      const [A,B,C,home]=vertices(0),E=V(items[13][1],A.y),a=mix(home,E,-.75);
      return {label:'拖动凹点 D 到 E，观察扣掉等积黄块后剩下的蓝块',a,b:E,home,
        draw:p=>redraw({0:typePoly([A,B,C,p],'blue','blue'),1:typePoly([A,C,p],'amber','none'),
          3:open([A,p,C]),4:typeSeg(a,E,'amber',true),11:typeText(p,'D',12,3,'amber')}),
        read:p=>`扣除的黄块图示面积保持 ${S(A,C,p)}；${dist(p,E)<1e-7?'剩余蓝块已成为 △EBC':'移到 E 后剩余蓝块成为 △EBC'}，面积仍是 ${S(E,B,C)}。`};
    }
    case '对角线两翼等积':{
      const [A,home,C,D]=vertices(3),a=V(146,home.y),b=V(266,home.y);
      const crossAt=p=>intersect(A,C,p,D);
      return {label:'拖动 B 改变上底长度，比较对角线两侧的两翼',a,b,home,
        draw:p=>{
          const O=crossAt(p);
          return redraw({0:typePoly([A,D,O],'blue','none'),1:typePoly([p,C,O],'amber','none'),
            2:typePoly([A,p,O],'gray','none'),3:typePoly([A,p,C,D]),5:typeSeg(p,D),
            7:typeText(p,'B',0,-11),10:typeText(O,'O',0,19),
            11:typeText(mix(mix(A,p,.5),O,.52),'共用',0,0,'ink',12)});
        },
        read:p=>{
          const O=crossAt(p);
          return `图示面积：共用 △ABO 为 ${S(A,p,O)}；左翼 ${S(A,O,D)}，右翼 ${S(p,O,C)}，两翼始终等积。`;
        }};
    }
    case '整条底平移，四块各自不变':{
      const [home,B,C,D]=vertices(11),a=V(178,home.y),b=V(235,home.y);
      const moved=p=>{
        const q=V(p.x+B.x-home.x,B.y);
        return [q,intersect(p,C,q,D)];
      };
      return {label:'拖动右图 A，让整条上底 AB 平移，再比较四个对应区域',a,b,home,
        draw:p=>{
          const [q,O]=moved(p);
          return redraw({7:typePoly([p,q,O],'amber','none'),8:typePoly([D,C,O],'blue','none'),
            9:typePoly([p,O,D],'green','none'),10:typePoly([q,C,O],'green','none'),
            11:typePoly([p,q,C,D]),12:typeSeg(p,C),13:typeSeg(q,D),
            22:typeText(p,'A',0,-8),23:typeText(q,'B',0,-8),26:typeText(O,'O',0,19)});
        },
        read:p=>{
          const [q,O]=moved(p);
          return `图示面积：上 ${S(p,q,O)}、下 ${S(D,C,O)}、左 ${S(p,O,D)}、右 ${S(q,C,O)}，四块各自不变。`;
        }};
    }
    case '底上滑点，两侧此消彼长':{
      const [D,C,B,A]=vertices(3),[,,home]=vertices(1),a=V(D.x+12,home.y),b=V(C.x-12,home.y);
      return {label:'拖动 E，观察中块不变、两侧一增一减',a,b,home,
        draw:p=>{
          const f=V(p.x,A.y),extension=p.x<A.x?A:p.x>B.x?B:null;
          return redraw({0:typePoly([D,p,A],'amber','none'),1:typePoly([A,B,p],'blue','none'),
            2:typePoly([p,C,B],'green','none'),4:typeSeg(A,p,'blue'),5:typeSeg(B,p,'blue'),
            6:typeSeg(p,f,'gray',true),7:corner(p,f,p.x>B.x?-8:8),
            10:typeText(p,'E',0,-9,'blue'),14:typeText(V(p.x,113),'h',12,0,'gray')
          },extension?[typeSeg(f,extension,'gray',true)]:[]);
        },
        read:p=>`图示面积：左 ${S(D,p,A)}，中 ${S(A,B,p)}，右 ${S(p,C,B)}；两侧的和固定为 ${fmt(area([D,p,A])+area([p,C,B]))}。`};
    }
    case '相对底上的面积反求全图':{
      const [A,B,C,D]=vertices(2),[,,home]=vertices(0),a=V(home.x,A.y+14),b=V(home.x,D.y-14);
      const top=V(home.x,A.y),bottom=V(home.x,D.y);
      return {label:'拖动 P，上下比较两段高与两块面积的和',a,b,home,
        draw:p=>redraw({0:typePoly([A,B,p],'blue','none'),1:typePoly([D,C,p],'amber','none'),
          3:open([A,p,B],'blue'),4:open([D,p,C],'amber'),8:dot(p),13:typeText(p,'P',15,6),
          14:typeText(mix(top,p,.5),'h₁',-13,4,'blue',13),15:typeText(mix(p,bottom,.5),'h₂',-13,4,'amber',13)}),
        read:p=>`两段高之和 ${fmt(dist(top,p)+dist(p,bottom))} 不变。图示面积：蓝 ${S(A,B,p)}，黄 ${S(D,C,p)}；两块之和乘 2 得全图 ${S(A,B,C,D)}。`};
    }
    case '连续两次搬移':{
      const [A,D,home]=vertices(7),left=vertices(0),middle=vertices(4),B=V(items[22][1],A.y);
      return {label:'拖动 E，沿 AD 的平行线退回 B，验证第二次搬移也等积',a:B,b:home,home,
        draw:p=>redraw({7:typePoly([A,D,p],'green','none'),9:open([D,p,A],'green'),
          24:typeText(p,'E',10,1,'green')}),
        read:p=>`第一步固定 AB：${S(...left)}＝${S(...middle)}；第二步固定 AD：${S(...middle)}＝${S(A,D,p)}（图示面积）。`};
    }
    case '由等积反找平行轨道':{
      const [A,B,C]=vertices(0),[,,home]=vertices(1),a=V(home.x,C.y),f=V(home.x,A.y);
      return {label:'拖动 E，上下寻找与 △ABC 等积的两条平行线',a,b:home,home,
        draw:p=>{
          const up=p.y<A.y,h=dist(p,f),target=Math.abs(h-dist(C,V(C.x,A.y)))<1e-7;
          return redraw({1:h<1e-7?null:typePoly([A,B,p],'none','amber'),
            6:typeSeg(f,p,'amber',true),7:corner(C,V(C.x,A.y)),10:dot(p,'amber'),
            13:typeText(p,'E',up?-11:0,up?-10:17,'amber'),
            17:h<18?null:typeText(mix(f,p,.54),target?'h':'h′',-13,4,'amber')
          },h<8?[]:[corner(p,f,-8)]);
        },
        read:p=>{
          const h=dist(p,f),H=A.y-C.y;
          const status=h<1e-7?'在 AB 上，三角形退化':Math.abs(h-H)<1e-7?`到达${p.y<A.y?'同侧':'异侧'}平行轨道，两块等积`:'尚未到达等积轨道';
          return `高 ${fmt(h)}（等积需要 ${fmt(H)}）；图示面积 ${S(A,B,p)} 对 ${S(A,B,C)}。${status}。`;
        }};
    }
    default:return undefined;
  }
}

function halfTypeMotion(name, items) {
  const poly = typePoly, seg = typeSeg, text = typeText;
  let outlines;
  const shape = i => {
    outlines ??= items.filter(item => item[0] === 'p');
    return outlines[i][1].trim().split(/\s+/).map(pair => V(...pair.split(',').map(Number)));
  };
  const mid = (a, b) => mix(a, b, .5);
  const tags = (...labels) => labels.map(([p, label, dx, dy]) => text(p, label, dx, dy));
  const dot = (p, tone = 'ink') => ['c', p.x, p.y, 3, tone, tone];
  const arrow = (a, b, tone) => ['arrow', a.x, a.y, b.x, b.y, tone];
  const pct = (part, whole) => `${fmt(100 * part / whole)}%`;
  const level = (home, left, right, label, draw, read) => ({
    label, a: V(left, home.y), b: V(right, home.y), home, draw, read
  });
  const upright = (home, top, bottom, label, draw, read) => ({
    label, a: V(home.x, top), b: V(home.x, bottom), home, draw, read
  });
  const equal = (a, b) => Math.abs(a - b) < 1e-7;
  const balance = (a, b) => equal(a, b) ? '两块一样大' : '两块暂不一样大';
  const ticks = (a, b, count = 1) => {
    const d = dist(a, b), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    const dx = 2.7 * ux + 4.5 * uy, dy = 2.7 * uy - 4.5 * ux;
    const m = mid(a, b);
    return (count === 1 ? [0] : [-3, 3]).map(s => {
      const x = m.x + s * ux, y = m.y + s * uy;
      return seg(V(x - dx, y - dy), V(x + dx, y + dy));
    });
  };
  const height = (a, y) => [
    seg(a, V(a.x, y), 'gray', true),
    ['path', `M${a.x} ${y - 9} H${a.x + 9} V${y}`, 'none', 'gray']
  ];
  const trapTags = (a, b, c, d) => tags([a, 'A', -4, -9], [b, 'B', 4, -9], [d, 'D', -3, 18], [c, 'C', 3, 18]);

  switch (name) {
    case '中线切半，也能反求中点': {
      const [A, B, P] = shape(0), [, , C] = shape(1);
      return level(P, B.x + 25, C.x - 25, '拖动 P，看看两块什么时候一样大。', p => [
        poly([A, B, p], 'blue'), poly([A, p, C], 'amber'), ...height(A, B.y),
        ...(equal(dist(B, p), dist(p, C)) ? [...ticks(B, p), ...ticks(p, C)] : []),
        ...tags([A, 'A', 0, -7], [B, 'B', 0, 19], [p, 'P', 0, 19], [C, 'C', 0, 19])
      ], p => {
        const left = dist(B, p), right = dist(p, C), whole = left + right;
        return `蓝块占 ${pct(left, whole)}，黄块占 ${pct(right, whole)}；${balance(left, right)}。`;
      });
    }
    case '延续中线：四分之一或更多份': {
      const [A, B] = shape(0), [, , C] = shape(2);
      return level(C, 228, 300, '拖动底边右端 C，看看连取两次一半会怎样。', c => {
        const P = mid(B, c), N = mid(B, P);
        return [
          poly([A, B, N], 'amber'), poly([A, N, P], 'blue'), poly([A, P, c]),
          ...tags([A, 'A', 0, -7], [B, 'B', 0, 19], [N, 'N', 0, 19], [P, 'P', 0, 19], [c, 'C', 0, 19]),
          text(mix(A, mid(B, N), .84), '¼', 0, 4, 'amber', 18)
        ];
      }, () => 'P 平分 BC，N 平分 BP；黄块一直占全图的四分之一。');
    }
    case '同底半高与补块': {
      const [A, B, C] = shape(0), [P] = shape(1), [L, R] = [mid(A, B), mid(A, C)];
      return level(P, L.x + 9, R.x - 9, '拖动左图蓝色顶点，比较同底半高和半底半高。', p => [
        poly([A, B, C]), poly([p, B, C], 'blue', 'blue'),
        seg(A, V(A.x, P.y), 'gray', true), seg(p, V(p.x, B.y), 'gray', true),
        seg(L, R, 'gray', true), ...items.slice(4)
      ], () => '左图蓝块一直占一半；右图黄块只有四分之一，因为底也减半。');
    }
    case '平行四边形的对角线': {
      const [A, B, C] = shape(0), [, , D] = shape(1);
      return level(A, 49, 111, '拖动 A，上边一起平移，观察对角线两侧。', a => {
        const b = V(a.x + B.x - A.x, B.y);
        return [
          poly([a, b, C], 'blue'), poly([a, C, D], 'amber'), seg(V(184, a.y), V(184, D.y), 'gray', true),
          ...tags([a, 'A', -8, -9], [b, 'B', 5, -9], [C, 'C', 4, 19], [D, 'D', -4, 19]),
          text(mid(a, b), 'AB', 0, 21, 'blue'), text(mid(D, C), 'DC', 0, -13, 'amber')
        ];
      }, () => '两块的底一样长，高一样长，所以各占全图的一半。');
    }
    case '相对两三角形加起来占一半': {
      const [A, B, C, D] = shape(0), [, , P] = shape(1);
      return upright(P, A.y + 17, D.y - 17, '拖动 P 上下移动，比较两块各自的面积和它们的和。', p => {
        const top = V(p.x, A.y), base = V(p.x, D.y);
        return [
          poly([A, B, C, D]), poly([A, B, p], 'blue'), poly([D, C, p], 'amber'),
          seg(top, p, 'blue', true), seg(p, base, 'amber', true),
          ...tags([A, 'A', -6, -5], [B, 'B', 7, -5], [C, 'C', 6, 16], [D, 'D', -5, 16], [p, 'P', 16, 5]),
          text(mid(top, p), 'h₁', -12, 4, 'blue'), text(mid(p, base), 'h₂', -12, 4, 'amber')
        ];
      }, p => {
        const whole = area([A, B, C, D]);
        return `蓝块占 ${pct(area([A, B, p]), whole)}，黄块占 ${pct(area([D, C, p]), whole)}；合起来总是一半。`;
      });
    }
    case '对角线两侧各取一半': {
      const [A, B, C, D] = shape(0), M = mid(A, C);
      return upright(B, 19, 70, '拖动 B，改变上面的三角形，看看左边两块合占多少。', b => [
        poly([A, b, C, D]), poly([A, b, M], 'blue'), poly([A, M, D], 'amber'), seg(M, C),
        ...ticks(A, M), ...ticks(M, C),
         ...tags([A, 'A', -14, 5], [b, 'B', 13, 5], [C, 'C', 15, 5], [D, 'D', -3, 17], [M, 'M', 14, 18])
      ], b => {
        const whole = area([A, b, C, D]);
        return `蓝块占 ${pct(area([A, b, M]), whole)}，黄块占 ${pct(area([A, M, D]), whole)}；各取一半，合起来也是一半。`;
      });
    }
    case '四边中点嵌套': {
      const [A, , C] = shape(0);
      const mids = points => points.map((p, i) => mid(p, points[(i + 1) % points.length]));
      return {
        label: '拖动右下角改变正方形大小，观察两层中点图形。',
        a: mix(A, C, .62), b: mix(A, C, 1.125), home: C,
        draw: c => {
          const outer = [A, V(c.x, A.y), c, V(A.x, c.y)];
          const first = mids(outer), second = mids(first);
          const left = first[3], corner = second[1];
          return [
            poly(outer), poly(first, 'blue', 'blue'), poly(second, 'amber', 'amber'),
            ...first.map(p => dot(p, 'blue')),
            arrow(V(58, left.y - 2), V(left.x - 6, left.y), 'blue'),
            arrow(V(261, corner.y + 6), V(corner.x + 5, corner.y), 'amber'),
            text(V(48, left.y), '第一层', 0, -13, 'blue'),
            text(V(269, corner.y), '第二层', 0, -5, 'amber')
          ];
        },
        read: () => '第一层占外框的一半；第二层又取一半，占外框的四分之一。'
      };
    }
    case '两个底中点相连': {
      const [A, , , D] = shape(0), [, B, C] = shape(1), E = mid(A, B);
      return level(C, 235, 305, '拖动长底右端 C，看看两个底的中点怎样把梯形分成两半。', c => {
        const F = mid(D, c);
        return [
          poly([A, E, F, D], 'amber'), poly([E, B, c, F], 'blue'),
          ...ticks(A, E), ...ticks(E, B), ...ticks(D, F, 2), ...ticks(F, c, 2),
          ...trapTags(A, B, c, D), ...tags([E, 'E', 0, -9], [F, 'F', 0, 20])
        ];
      }, () => 'E、F 一直是两条底的中点；左右两块各占一半。');
    }
    case '两底任意分点，反求面积平分线': {
      const [A, E, F, D] = shape(0), [, B, C] = shape(1), unit = dist(A, E) / 3;
      const length = (a, b) => dist(a, b) / unit;
      return level(F, D.x + 22, C.x - 22, '拖动下底上的 F，让黄、蓝两块面积一样大。', p => [
        poly([A, E, p, D], 'amber'), poly([E, B, C, p], 'blue'),
        ...trapTags(A, B, C, D), ...tags([E, 'E', 0, -7], [p, 'F', 0, 18]),
        text(mix(mid(A, E), mid(D, p), .16), fmt(length(A, E)), 0, 4, 'amber'),
        text(mix(mid(E, B), mid(p, C), .16), fmt(length(E, B)), 0, 4, 'blue'),
        text(mix(mid(D, p), mid(A, E), .14), fmt(length(D, p)), 0, 4, 'amber'),
        text(mix(mid(p, C), mid(E, B), .14), fmt(length(p, C)), 0, 4, 'blue')
      ], p => {
        const left = length(A, E) + length(D, p), right = length(E, B) + length(p, C);
        return `DF＝${fmt(length(D, p))}；黄块占 ${pct(left, left + right)}，蓝块占 ${pct(right, left + right)}；${balance(left, right)}。`;
      });
    }
    case '短底顶点连到长底': {
      const [A, B, C, D] = shape(0);
      const cut = c => (dist(A, B) + dist(D, c)) / 2;
      return level(C, 219, 302, '拖动长底右端 C，看看 F 怎样跟着移动，让黄块保持一半。', c => {
        const F = V(D.x + cut(c), D.y);
        return [
          poly([A, B, c, F], 'blue'), poly([A, F, D], 'amber'), ...height(A, D.y),
          ...trapTags(A, B, c, D), ...tags([F, 'F', 0, 19])
        ];
      }, () => 'DF 始终等于两底长度之和的一半；黄三角形和整个梯形同高，所以黄块占一半。');
    }
    case '一个腰中点连对面两个顶点': {
      const [A, B, C, D] = shape(0);
      return level(D, 23, 109, '拖动长底左端 D，观察左腰中点 M 和黄三角形。', d => {
        const M = mid(A, d);
        return [
          poly([A, B, C, d]), poly([M, B, C], 'amber'), dot(M),
          ...ticks(A, M), ...ticks(M, d), ...trapTags(A, B, C, d), ...tags([M, 'M', -15, 5])
        ];
      }, () => 'M 一直是左腰中点；外侧两块合占一半，中间黄三角形占另一半。');
    }
    case '中位线上一点组成两块': {
      const [A, B, C, D] = shape(0), [, , P] = shape(1), M = mid(A, D), N = mid(B, C);
      const whole = area([A, B, C, D]);
      return level(P, 88, 225, '拖动 P 沿中位线移动，看看上蓝、下黄的面积会不会变。', p => {
        const atTop = V(p.x, A.y);
        const beyond = p.x < A.x ? A : p.x > B.x ? B : null;
        return [
          poly([A, B, C, D]), poly([A, B, p], 'blue'), poly([D, C, p], 'amber'),
          seg(M, N, 'gray', true), seg(atTop, V(p.x, D.y), 'gray', true),
          ...(beyond ? [seg(beyond, atTop, 'gray', true)] : []), dot(p),
          ...trapTags(A, B, C, D), ...tags([M, 'M', -13, 5], [N, 'N', 13, 5], [p, 'P', -12, 18])
        ];
      }, p => `蓝块占 ${pct(area([A, B, p]), whole)}，黄块占 ${pct(area([D, C, p]), whole)}；两块面积都不变，合起来是一半。`);
    }
    case '中位线本身通常不平分面积': {
      const [A, B, N, M] = shape(0), [, , C, D] = shape(1);
      const shares = c => {
        const n = mid(B, c), whole = area([A, B, c, D]);
        return [pct(area([A, B, n, M]), whole), pct(area([M, n, c, D]), whole)];
      };
      return level(C, 155, 305, '拖动长底右端，比较半高线上下两块的面积。', c => {
        const n = mid(B, c), [top, bottom] = shares(c);
        return [
          poly([A, B, n, M], 'blue', 'none'), poly([M, n, c, D], 'amber', 'none'),
          poly([A, B, c, D]), seg(M, n, 'ink', true), ...tags([M, 'M', -12, 5], [n, 'N', 12, 5]),
          text(mid(mid(A, B), mid(M, n)), top, 0, 5, 'blue', 18),
          text(mid(mid(M, n), mid(D, c)), bottom, 0, 5, 'amber', 18),
          text(mid(A, B), '短底', 0, -8, 'blue'), text(mid(D, c), '长底', 0, 19, 'amber')
        ];
      }, c => {
        const [top, bottom] = shares(c);
        return `上蓝占 ${top}，下黄占 ${bottom}；两块一样高，但下面更宽。`;
      });
    }
    case '与底平行的面积平分线': {
      const [A, B] = shape(0), [, , C, D] = shape(1);
      const upper = dist(A, B);
      const cut = c => {
        const lower = dist(D, c), width = Math.hypot(upper, lower) / Math.SQRT2;
        return (upper + lower) / (2 * (upper + width));
      };
      return level(C, 89, 305, '拖动长底右端，看看平分面积的实线怎样跟着移动。', c => {
        const t = cut(c), L = mix(A, D, t), R = mix(B, c, t), M = mid(A, D), N = mid(B, c);
        const top = mid(mid(A, B), mid(L, R)), bottom = mid(mid(L, R), mid(D, c));
        const x = Math.max(N.x, R.x) + 14;
        const gap = R.y - N.y;
        return [
          poly([A, B, R, L], 'blue'), poly([L, R, c, D], 'amber'), seg(M, N, 'gray', true),
          text(mid(A, B), '短底', 0, -8, 'blue'), text(mid(D, c), '长底', 0, 19, 'amber'),
          text(top, R.x - L.x < 75 ? '一半' : '上半面积', 0, 5, 'blue', 12),
          text(bottom, R.x - L.x < 75 ? '一半' : '下半面积', 0, 5, 'amber', 12),
          ...(gap >= 14 ? [arrow(V(x, N.y + 1), V(x, R.y - 1), 'gray')] : [])
        ];
      }, c => `实线两边各占一半；从短底到实线的高度占全高的 ${pct(cut(c), 1)}，比半高多。`);
    }
  }
}

function crossingTypeMotion(id,name,items){
  const dot=(p,tone='ink',r=3,fill=tone)=>['c',p.x,p.y,r,fill,tone];
  const center=(a,b,c)=>mix(mix(a,b,.5),c,1/3);
  const pct=n=>`${fmt(n*100)}%`;
  const shift=(p,dx,dy=0)=>V(p.x+dx,p.y+dy);
  const angleMark=(p,dx,dy,tone='gray')=>[
    typeSeg(shift(p,dx),shift(p,dx,dy),tone),
    typeSeg(shift(p,dx,dy),shift(p,0,dy),tone)
  ];
  const tick=(p,q,tone='ink',r=5)=>{
    const m=mix(p,q,.5),k=r/dist(p,q),dx=(q.y-p.y)*k,dy=(p.x-q.x)*k;
    return typeSeg(shift(m,-dx,-dy),shift(m,dx,dy),tone);
  };
  const motion=(label,a,b,home,draw,read)=>({
    label:`拖动 ${label}`,a,b,home,
    draw:p=>items?.length&&dist(p,home)<1e-8?items:draw(p),
    read
  });
  const horizontal=(label,home,left,right,draw,read)=>motion(label,V(left,home.y),V(right,home.y),home,draw,read);
  const along=(label,home,p,q,lo,hi,draw,read)=>motion(label,mix(p,q,lo),mix(p,q,hi),home,draw,read);
  const four=(A,B,C,D,O,upper='blue',right='amber',lower='green',left='rose')=>[
    typePoly([A,B,O],upper,upper),typePoly([B,C,O],right,right),
    typePoly([C,D,O],lower,lower),typePoly([D,A,O],left,left),
    typeSeg(A,C),typeSeg(B,D),dot(O)
  ];
  const bowl=(A,B,C,G)=>[
    typePoly([A,B,G],'blue','blue'),typePoly([A,G,C],'amber','amber'),typePoly([B,C,G],'green','green')
  ];

  if(id==='m-bird'){
    switch(name){
      case '同射线上的共角': {
        const A=V(62,40),B=V(199,40),C=V(154,138),D=V(260,40),home=V(108,89);
        return along('E，沿 AC 改变黄框大小，两块始终共用 A 角',home,A,C,.28,.78,E=>[
          typePoly([A,B,C],'blue','none'),typePoly([A,D,E],'none','amber'),
          typeSeg(B,C,'blue'),typeSeg(A,D),typeSeg(A,C),dot(B,'blue',2.5),dot(E,'amber',2.5),
          typeText(A,'A',-13,-1),typeText(B,'B',0,-10,'blue'),typeText(C,'C',0,19,'blue'),
          typeText(D,'D',0,-10,'amber'),typeText(E,'E',-13,9,'amber')
        ],E=>`黄框面积 ÷ 蓝块面积＝(AD÷AB)×(AE÷AC)＝${pct(area([A,D,E])/area([A,B,C]))}`);
      }
      case '一边反向：互补角': {
        const A=V(142,132),B=V(263,132),C=V(210,34),D=V(48,132),home=V(176,83);
        return along('E，沿 AC 滑动，D、A、B 的顺序不变',home,A,C,.23,.77,E=>[
          typePoly([A,B,C],'blue','blue'),typePoly([A,D,E],'amber','amber'),
          typeSeg(D,B),typeSeg(A,C),typeSeg(B,E,'gray',true),dot(E,'ink',2.5),
          typeText(D,'D',0,20,'amber'),typeText(A,'A',0,20),typeText(B,'B',0,20,'blue'),
          typeText(C,'C',0,-10,'blue'),typeText(E,'E',-9,-8,'amber')
        ],E=>`两个夹角互补；黄块面积 ÷ 蓝块面积＝(AD÷AB)×(AE÷AC)＝${pct(area([A,D,E])/area([A,B,C]))}`);
      }
      case '两边反向：对顶角': {
        const A=V(160,87),B=V(269,87),C=V(223,147),D=V(79,87),home=V(118,47);
        const u=mix(A,C,23/dist(A,C)),v=mix(A,u,-1);
        const arcs=['path',`M183 87 A23 23 0 0 1 ${u.x} ${u.y} M137 87 A23 23 0 0 1 ${v.x} ${v.y}`,'none','rose'];
        return along('E，沿 AC 的反向射线滑动，两只 A 角始终是对顶角',home,A,C,-.9,-.44,E=>[
          typePoly([A,B,C],'blue','blue'),typePoly([A,D,E],'amber','amber'),
          typeSeg(D,B),typeSeg(E,C),arcs,
          typeText(A,'A',-4,20),typeText(B,'B',13,5,'blue'),typeText(C,'C',0,17,'blue'),
          typeText(D,'D',-14,5,'amber'),typeText(E,'E',-5,-10,'amber')
        ],E=>`绕 A 转半圈，两边的方向分别重合；黄块面积 ÷ 蓝块面积＝${pct(area([A,D,E])/area([A,B,C]))}`);
      }
      case '单角块反求母三角形': {
        const A=V(46,38),B=V(262,38),D=mix(A,B,.5),home=V(136,146);
        return horizontal('C，保持高度不变，D、E 始终是对应边的中点',home,99,208,C=>{
          const E=mix(A,C,.5);
          return [typePoly([A,B,C],'none','gray'),typePoly([A,D,E],'blue','blue'),
            typeText(A,'A',0,-10),typeText(B,'B',0,-10),typeText(C,'C',5,-2),
            typeText(D,'D',0,-10,'blue'),typeText(E,'E',-12,8,'blue'),
            typeText(center(A,D,E),'面积 6',0,4,'blue',13),
            typeText(V(86,164),'AD∶AB＝1∶2',0,0,'blue',13),typeText(V(229,164),'AE∶AC＝1∶2',0,0,'blue',13)];
        },()=> '两段都是原边的一半，小块始终占全图的 1/4；小块面积为 6。');
      }
    }
  }

  if(id==='m-butterfly'){
    switch(name){
      case '两条对角线都给分段比': {
        const A=V(80,32),C=V(260,152),O=V(152,80),home=V(236,44);
        return along('B，沿 OB 移动，D 联动以保持 BO∶OD＝3∶4',home,O,home,.74,1.17,B=>{
          const D=mix(O,B,-4/3);
          return [...four(A,B,C,D,O),
            typeText(A,'A',-5,-8),typeText(B,'B',6,-8),typeText(C,'C',10,5),typeText(D,'D',-11,13),typeText(O,'O',-2,19),
            typeText(center(A,B,O),'6份',0,-2,'blue'),typeText(center(B,C,O),'9份',4,4,'amber'),
            typeText(center(C,D,O),'12份',-8,9,'green'),typeText(center(D,A,O),'8份',-8,9,'rose'),
            typeText(V(108,164),'AO∶OC＝2∶3',0,0,'ink',13),typeText(V(217,164),'BO∶OD＝3∶4',0,0,'ink',13)];
        },()=> '两条对角线的分段比分别为 2∶3、3∶4；绕 O 一圈，四色面积比始终是 6∶9∶12∶8。');
      }
      case '相邻块等积，找对角线中点': {
        const A=V(68,30),C=V(232,134),O=mix(A,C,.5),home=V(240,37);
        return horizontal('B，让 BD 始终通过 AC 的中点 O',home,210,250,B=>{
          const D=mix(O,B,(138-O.y)/(B.y-O.y));
          return [typePoly([A,B,C,D]),typePoly([A,B,O],'blue','none'),typePoly([B,C,O],'amber','none'),
            typeSeg(A,C),typeSeg(B,D),tick(A,O,'ink',7),tick(O,C,'ink',7),dot(O),
            typeText(A,'A',-3,-8),typeText(B,'B',7,-6),typeText(C,'C',7,17),typeText(D,'D',-7,16),typeText(O,'O',-3,20),
            typeText(center(A,B,O),'等积',6,2,'blue'),typeText(center(B,C,O),'等积',0,3,'amber')];
        },()=> 'AO＝OC，两块又共用从 B 到 AC 的高，所以蓝、黄两块始终等积。');
      }
      case '两翼等积反判平行': {
        const A=V(68,64),B=V(212,64),D=V(32,144),home=V(248,144);
        const H=V(D.x,A.y),K=V(home.x,A.y),parallel=C=>Math.abs(C.y-D.y)<1e-8;
        return motion('C，上下改变右侧的高，比较 CD 是否平行于 AB',V(248,112),V(248,154),home,C=>{
          const O=intersect(A,C,B,D),eq=parallel(C);
          return [typePoly([A,B,O],'blue','blue'),typePoly([A,D,O],'amber','amber'),typePoly([B,C,O],'amber','amber'),
            typeSeg(D,C),typeSeg(A,C),typeSeg(B,D),typeSeg(A,H,'gray',true),typeSeg(B,K,'gray',true),
            typeSeg(H,D,'gray',true),typeSeg(K,C,'gray',true),...angleMark(H,11,11),...angleMark(K,-11,11),dot(O),
            typeText(A,'A',0,-9),typeText(B,'B',0,-9),typeText(C,'C',0,16),typeText(D,'D',0,16),typeText(O,'O',0,20),
            typeText(mix(H,D,.5),eq?'h':'左高',-13,5,'gray',12),typeText(mix(K,C,.5),eq?'h':'右高',17,5,'gray',12),
            typeText(V(140,40),eq?'两翼等积':'两翼不等积',0,0,'amber'),typeText(center(A,B,O),'共加',0,7,'blue')];
        },C=>parallel(C)?'两侧同高 → 两翼等积；此时 CD ∥ AB。':
          `右高比左高${C.y>D.y?'长':'短'}，所以右翼比左翼${C.y>D.y?'大':'小'}；此时 CD 不平行于 AB。`);
      }
      case '从长方形里识别局部梯形': {
        const A=V(38,30),B=V(282,30),C=V(282,150),D=V(38,150),Q=V(221,30),home=V(99,30);
        return horizontal('P，沿 AB 滑动且不越过 Q，只观察 PQCD 内的四色块',home,66,151,P=>{
          const O=intersect(P,C,Q,D);
          return [typePoly([A,B,C,D],'none','gray'),...four(P,Q,C,D,O,'blue','amber','green','amber'),
            typePoly([P,Q,C,D]),typeText(A,'A',0,-8),typeText(P,'P',0,-8),typeText(Q,'Q',0,-8),
            typeText(B,'B',0,-8),typeText(C,'C',0,16),typeText(D,'D',0,16),typeText(O,'O',0,19),
            typeText(center(P,Q,O),'上底',0,6,'blue'),typeText(mix(D,C,.5),'下底',0,-16,'green')];
        },P=>`PQ ∥ CD，所以上下底长之比 PQ÷CD＝${pct(dist(P,Q)/dist(C,D))}，左右两翼仍等积。`);
      }
    }
  }

  if(id==='m-sandglass'){
    switch(name){
      case '一道平行截线': {
        const A=V(143,31),B=V(51,141),C=V(269,141),home=V(97,86),H=V(A.x,B.y);
        return along('D，沿 AB 滑动，E 联动使 DE 始终平行于 BC',home,A,B,.25,.78,D=>{
          const E=mix(A,C,(D.y-A.y)/(B.y-A.y)),K=V(A.x,D.y);
          return [typePoly([A,D,E],'blue','none'),typePoly([A,B,C]),typeSeg(D,E,'blue'),
            typeSeg(A,H,'gray',true),...angleMark(K,8,-8),...angleMark(H,8,-8),
            typeText(A,'A'),typeText(B,'B',0,18),typeText(C,'C',0,18),typeText(D,'D',-13,3,'blue'),
            typeText(E,'E',14,3,'blue'),typeText(V(262,58),'DE ∥ BC',0,0,'blue',13)];
        },D=>{const k=dist(A,D)/dist(A,B);return `小三角形的底和高都缩为原来的 ${pct(k)}，面积占全图的 ${pct(k*k)}。`;});
      }
      case '多道平行截线切色带': {
        const A=V(136,28),C=V(274,139),home=V(46,139);
        return horizontal('B，改变外框宽度，从 A 量起的三段累计高度仍为 1∶2∶3',home,25,99,B=>{
          const D=mix(A,B,1/3),E=mix(A,C,1/3),F=mix(A,B,2/3),G=mix(A,C,2/3);
          return [typePoly([A,D,E],'blue','none'),typePoly([D,E,G,F],'amber','none'),typePoly([F,G,C,B],'green','none'),
            typePoly([A,B,C]),typeSeg(D,E,'blue'),typeSeg(F,G,'amber'),
            typeSeg(E,V(C.x,E.y),'gray',true),typeSeg(G,V(C.x,G.y),'gray',true),
            typeText(A,'A',0,-7),typeText(B,'B',0,19),typeText(C,'C',0,19),
            typeText(V(260,29),'离 A 的高',0,0,'gray',13),typeText(V(293,E.y),'1份',0,4,'blue',13),
            typeText(V(293,G.y),'2份',0,4,'amber',13),typeText(V(293,C.y),'3份',0,4,'green',13)];
        },()=> '从 A 量起的累计面积比是 1∶4∶9；相邻累计面积相减，三条色带面积比是 1∶3∶5。');
      }
      case '过交点的平行截线长': {
        const C=V(262,143),D=V(46,143),home=V(82,35);
        return horizontal('A，整条上底一起平移，过 O 的截线仍平行于两底',home,52,113,A=>{
          const B=shift(A,108),O=intersect(A,C,B,D),t=(O.y-A.y)/(C.y-A.y),H=V(O.x,A.y);
          const E=mix(A,D,t),F=mix(B,C,t);
          return [typePoly([A,B,O],'blue','none'),typePoly([D,C,O],'gray','none'),typePoly([A,B,C,D]),
            typeSeg(A,C),typeSeg(B,D),typeSeg(H,O,'gray',true),...angleMark(H,-8,8),
            typeSeg(E,O,'green'),typeSeg(O,F,'blue'),tick(E,O,'green'),tick(O,F,'blue'),dot(O,'ink',2.5),
            typeText(A,'A',0,-10),typeText(B,'B',0,-10),typeText(C,'C',0,18),typeText(D,'D',0,18),
            typeText(E,'E',-15,4,'green'),typeText(F,'F',14,4,'blue'),typeText(O,'O',0,20),
            typeText(mix(H,O,.5),'h',11,1,'gray',13),typeText(mix(A,B,.5),'6',0,-10,'ink',13),
            typeText(mix(D,C,.5),'12',0,18,'ink',13)];
        },()=> '两底仍长 6 和 12；O 离上底是全高的 1/3，截线的两半各长 4。');
      }
      case '指定面积倒推剪线': {
        const A=V(149,29),B0=V(44,143),C0=V(278,143),home=V(79,105);
        return along('D，沿 AB 缩放整图，平行剪线始终切出 4/9 的面积',home,A,home,.73,1.1,D=>{
          const k=(D.y-A.y)/(home.y-A.y),B=mix(A,B0,k),C=mix(A,C0,k),E=mix(A,C,2/3);
          return [typePoly([A,D,E],'blue','none'),typePoly([A,B,C]),typeSeg(D,E,'blue',true),
            dot(D,'blue',2.5),dot(E,'blue',2.5),typeText(A,'A',0,-8),typeText(B,'B',0,15),typeText(C,'C',0,15),
            typeText(D,'D',-13,0,'blue'),typeText(E,'E',13,0,'blue'),typeText(mix(D,E,.5),'占全图 4/9',-4,-16,'blue',13)];
        },()=> 'DE ∥ BC，AD∶AB＝AE∶AC＝2∶3；蓝块面积占全图 (2/3)²＝4/9。');
      }
    }
  }

  if(id==='m-bowl'){
    switch(name){
      case '按底边比分两翼余块': {
        const A=V(140,30),B=V(35,144),C=V(260,144),D=mix(B,C,2/5),home=V(130,106);
        return along('G，沿 AD 改变底块大小，余下两翼仍按 2∶3 分配',home,A,D,.38,.78,G=>[
          ...bowl(A,B,C,G),typeSeg(G,D,'ink',true),dot(G),dot(D),
          typeText(A,'A',0,-8),typeText(B,'B',-7,13),typeText(C,'C',7,13),typeText(D,'D',0,18),typeText(G,'G',13,-3),
          typeText(center(B,C,G),'已知',0,3,'green'),typeText(mix(B,D,.5),'2份',0,19,'blue'),typeText(mix(D,C,.5),'3份',0,19,'amber')
        ],G=>`绿块占全图 ${pct(dist(G,D)/dist(A,D))}；扣去它以后，蓝、黄两翼仍按 BD∶DC＝2∶3 分。`);
      }
      case '重心连三顶点': {
        const B=V(40,142),C=V(280,142),D=mix(B,C,.5),home=V(136,28);
        return horizontal('A，三条中线联动，G 始终是重心',home,88,193,A=>{
          const E=mix(A,C,.5),F=mix(A,B,.5),G=mix(A,D,2/3);
          return [...bowl(A,B,C,G),typeSeg(G,D,'gray',true),typeSeg(G,E,'gray',true),typeSeg(G,F,'gray',true),
            dot(G),dot(D,'gray'),dot(E,'gray'),dot(F,'gray'),
            typeText(A,'A',0,-7),typeText(B,'B',-7,13),typeText(C,'C',6,13),typeText(G,'G',-12,-1),
            typeText(D,'D',0,18),typeText(E,'E',12,-2),typeText(F,'F',-12,-2),
            typeText(center(A,B,G),'⅓',0,5,'blue'),typeText(center(A,G,C),'⅓',0,3,'amber'),typeText(center(B,C,G),'⅓',14,5,'green')];
        },()=> 'D、E、F 都是边的中点，G 在三条中线上；三个彩色三角形各占全图的 1/3。');
      }
      case '沿顶点连线求底部面积': {
        const A=V(122,28),B=V(40,143),C=V(274,143),H=V(A.x,B.y),home=V(197,143);
        return horizontal('D，沿 BC 滑动，G 始终按 AG∶GD＝3∶2 分割 AD',home,156,238,D=>{
          const G=mix(A,D,3/5),K=V(G.x,B.y);
          return [typePoly([B,C,G],'blue','blue'),typePoly([A,B,C]),typeSeg(A,D),
            typeSeg(A,H,'gray',true),typeSeg(G,K,'blue',true),...angleMark(H,10,-10),...angleMark(K,10,-10),dot(G),dot(D),
            typeText(A,'A',0,-7),typeText(B,'B',-6,15),typeText(C,'C',6,15),typeText(D,'D',0,17),typeText(G,'G',15,0),
            typeText(V(234,52),'AG∶GD＝3∶2',0,0,'ink',13),typeText(V(100,105),'全高',0,0,'gray',12),
            typeText(mix(G,K,.5),'蓝块的高',27,4,'blue',12)];
        },()=> '共用底 BC；蓝块的高 ÷ 全高＝GD÷AD＝2/5，所以蓝块占全图的 2/5。');
      }
      case '补线拆角上的四边形': {
        const A=V(128,26),B=V(34,152),C=V(278,152),E=V(188,76.4),home=V(156,152);
        return horizontal('D，沿 BC 滑动，交点 G 与拆分线 CG 同步更新',home,104,214,D=>{
          const G=intersect(A,D,B,E);
          return [typePoly([D,C,G],'blue','none'),typePoly([C,E,G],'amber','none'),typePoly([A,B,C]),
            typeSeg(A,D),typeSeg(B,E),typeSeg(G,C,'ink',true),dot(G),dot(D),dot(E),
            typeText(A,'A',0,-5),typeText(B,'B',-7,10),typeText(C,'C',7,13),typeText(D,'D',0,15),
            typeText(E,'E',12,-3),typeText(G,'G',-14,-7),
            typeText(center(D,C,G),'①',0,6,'blue',18),typeText(center(C,E,G),'②',0,-3,'amber',18)];
        },D=>{
          const G=intersect(A,D,B,E),total=area([A,B,C]);
          return `虚线 CG 将阴影拆成①、②，分别占全图的 ${pct(area([D,C,G])/total)}、${pct(area([C,E,G])/total)}。`;
        });
      }
    }
  }
}

function shapeTypeMotion(id,name,items){
 const motion=(label,a,b,home,draw,read,step)=>({
  label:'拖动 '+label,a,b,home,draw:p=>dist(p,home)<1e-8?items:draw(p),
  ...(read?{read}:{}),...(step?{step}:{})
 });
 const path=(d,fill='none',stroke='ink',dash=false)=>['path',d,fill,stroke,dash];
 const dot=(p,tone='ink',r=2.5)=>['c',p.x,p.y,r,tone,'none'];
 const txt=(x,y,label,tone='ink',size=14)=>typeText(V(x,y),label,0,0,tone,size);
 const patch=changes=>items.map((item,i)=>changes[i]??item);
 const rect=(l,t,r,b,fill='none',stroke='ink')=>typePoly([V(l,t),V(r,t),V(r,b),V(l,b)],fill,stroke);
 const moveX=(p,dx)=>V(p.x+dx,p.y);
 const centroid=pts=>V(pts.reduce((s,p)=>s+p.x,0)/pts.length,pts.reduce((s,p)=>s+p.y,0)/pts.length);
 const circle=(o,r,sweep=1)=>`M ${o.x+r} ${o.y} A ${r} ${r} 0 1 ${sweep} ${o.x-r} ${o.y} A ${r} ${r} 0 1 ${sweep} ${o.x+r} ${o.y} Z`;
 const quarter=(o,r,tone)=>path(`M ${o.x} ${o.y} V ${o.y-r} A ${r} ${r} 0 0 1 ${o.x+r} ${o.y} Z`,tone,tone);
 const intersectionArea=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*
  Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 const rectArea=([l,t,r,b])=>(r-l)*(b-t);
 const snap=(x,start,step)=>start+step*Math.round((x-start)/step);
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const reached=(x,target)=>Math.abs(x-target)<1e-8;

 switch(id+'|'+name){
  case 'm-arc-tr|同心圆环及半径反求':{
   const o=V(83,87),R=62;
   return motion('内圆上端，沿半径改变内圆，外圆不动',V(83,72),V(83,36),V(83,54),p=>{
    const r=o.y-p.y;
    return patch({0:path(`${circle(o,R)} ${circle(o,r,0)}`,'blue','blue'),1:typeSeg(o,p),
     5:txt(94,(o.y+p.y)/2,'r')});
   },p=>`内半径 r＝${fmt(o.y-p.y)}；外半径 R＝${R}；环带面积为 ${fmt(R*R-(o.y-p.y)**2)}π（图示平方单位）`);
  }
  case 'm-arc-tr|扇环或缺口圆环':{
   const o=V(95,88),R=60;
   return motion('内弧上端，改变内半径，保留角始终是 270°',V(95,69),V(95,40),V(95,54),p=>{
    const r=o.y-p.y;
    return patch({
     0:path(`M 95 28 A 60 60 0 1 0 155 88 H ${o.x+r} A ${r} ${r} 0 1 1 95 ${p.y} Z`,'green','green'),
     1:path(`M 95 28 A 60 60 0 0 1 155 88 M 95 ${p.y} A ${r} ${r} 0 0 1 ${o.x+r} 88`,'none','gray',true),
     2:typeSeg(o,p,'gray',true),3:typeSeg(o,V(o.x+r,o.y),'gray',true)
    });
   },p=>`内半径 r＝${fmt(o.y-p.y)}；270° 扇环面积为 ${fmt(.75*(R*R-(o.y-p.y)**2))}π（图示平方单位）`);
  }
  case 'm-arc-tr|短弧、长弧围成的单弓形':{
   const o1=V(80,84),o2=V(235,84),r=50;
   const offset=p=>p.x-o1.x;
   return motion('左图弦 AB 的中点，两图的弦一起平移，仍分别取短弧和长弧',V(98,84),V(121,84),V(110,84),p=>{
    const d=offset(p),h=Math.sqrt(r*r-d*d);
    const a=V(p.x,o1.y-h),b=V(p.x,o1.y+h),c=moveX(a,o2.x-o1.x),e=moveX(b,o2.x-o1.x);
    return patch({2:typePoly([o1,a,b],'none','gray'),
     3:path(`M ${a.x} ${a.y} A 50 50 0 0 1 ${b.x} ${b.y} Z`,'amber','amber'),
     4:path(`M ${e.x} ${e.y} A 50 50 0 1 1 ${c.x} ${c.y} Z`,'blue','blue'),
     5:typeSeg(a,b),6:typeSeg(c,e),9:typeText(a,'A',4,-6),10:typeText(b,'B',4,14),
     11:typeText(c,'A',4,-6),12:typeText(e,'B',4,14)});
   },p=>`弦长＝${fmt(2*Math.sqrt(r*r-offset(p)**2))}（图示单位）；短、长弓形合起来是一个整圆`);
  }
  case 'm-arc-tr|同角扇形比面积或反求半径':{
   const o=V(179,128),r=42;
   const ratio=p=>(p.x-o.x)/r;
   return motion('右扇形的水平半径端点，两个圆心角都保持 90°',V(235,128),V(282,128),V(263,128),p=>{
    const r2=p.x-o.x;
    return patch({1:quarter(o,r2,'green'),4:txt(o.x+r2*.46,o.y-r2*.32,`${fmt(ratio(p)**2)} 份`,'green',13),
     6:txt(o.x+r2/2,151,`r₂＝${fmt(ratio(p))}r`)});
   },p=>`半径比 r₂∶r 约为 ${fmt(ratio(p))}∶1；面积比约为 ${fmt(ratio(p)**2)}∶1`);
  }
  case 'm-banzheng|平移补缺':{
   const piece=[V(22,60),V(78,60),V(78,84),V(61,84),V(61,111),V(22,111)];
   return motion('①的左上角，顺箭头水平移入缺口',piece[0],V(198,60),piece[0],p=>{
    const dx=p.x-22;
    return [items[1],items[2],['arrow',97,42,156,42,'amber'],txt(126,30,'平移','amber'),
     ...(dx>12?[path('M 22 60 H 78 V 84 H 61 V 111 H 22 Z','none','gray',true)]:[]),
     typePoly(piece.map(q=>moveX(q,dx)),'amber','amber'),items[6],items[8],dot(p),dot(V(61+dx,111)),
     txt(43+dx,93,'①','amber'),...(dx<130?[items[10]]:[]),items[11],items[12]];
   },p=>reached(p.x,198)?'①的两个标点与缺口完全对齐':'①只平移，不旋转、不变形');
  }
  case 'm-banzheng|曲边搬移配对':{
   return motion('半圆剪块的圆心 O，沿箭头平移到半圆缺口',V(67,63),V(243,63),V(67,63),p=>{
    const l=p.x-39,r=p.x+39;
    return [items[1],items[2],items[4],
     ['arrow',114,36,163,36,'amber'],txt(138,24,'平移','amber'),
     ...(p.x>79?[path(items[0][1],'none','gray',true)]:[]),
     path(`M ${l} 63 H ${r} A 39 39 0 0 1 ${l} 63 Z`,'amber','amber'),
     typeSeg(p,V(p.x,102),'amber',true),items[6],items[9],items[10],dot(p),dot(V(l,63)),dot(V(r,63)),
     txt(p.x,52,'O'),txt(p.x+10,86,'r'),...(p.x<219?[items[12],items[14]]:[]),items[17],items[18]];
   },p=>reached(p.x,243)?'圆心、直径端点与半圆弧都已重合':'半径始终不变，剪块的弧仍朝下');
  }
  case 'm-banzheng|三角形滑顶换形':{
   const a=V(28,125),b=V(125,125);
   return motion('左图顶点 P，沿平行线滑动，底 AB 和高 h 不变',V(36,55),V(115,55),V(53,55),p=>
    patch({0:typePoly([a,b,p],'blue','blue'),5:typeSeg(p,V(p.x,125),'ink',true),
     7:path(`M ${p.x} 117 H ${p.x+8} V 125 M 274 117 H 266 V 125`),8:typeText(p,'P',0,-6),
     10:txt(p.x+10,96,'h')}),p=>`底和高不变，三角形面积始终是 ${fmt(area([a,b,p]))}（图示平方单位）`);
  }
  case 'm-banzheng|动点改变分界，总覆盖不变':{
   const q=V(63,126),r=V(101,126),tl=V(24,48),tr=V(134,48),bl=V(24,126),br=V(134,126);
   return motion('左图 P 沿外框上边滑动，三块仍正好铺满外框',V(36,48),V(122,48),V(61,48),p=>{
    const left=[tl,p,q,bl],middle=[p,q,r],right=[p,tr,br,r];
    return patch({0:typePoly(left,'blue','none'),1:typePoly(middle,'amber','none'),2:typePoly(right,'green','none'),
     8:typeSeg(p,q),9:typeSeg(p,r),12:dot(p),14:typeText(p,'P',0,-8),
     16:typeText(centroid(left),'①',0,5,'blue'),17:typeText(mix(mix(q,r,.5),p,.25),'②',0,4,'amber'),
     18:typeText(centroid(right),'③',0,5,'green')});
   },p=>`① ${fmt(area([tl,p,q,bl]))}，② ${fmt(area([p,q,r]))}，③ ${fmt(area([p,tr,br,r]))}；总面积＝8580（图示平方单位）`);
  }
  case 'm-sub|补不同形状但等积的块':{
   const a=V(204,41),b=V(270,41);
   return motion('②的尖顶，沿平行于底边的线滑动，①和②仍等积',V(211,81),V(261,81),V(217,81),p=>
    patch({1:typePoly([V(180,41),a,p,b,V(282,41),V(282,117),V(180,117)],'green','green'),
     3:typePoly([a,b,p],'rose','rose'),6:typeSeg(V(p.x,41),p,'ink',true),
     7:path(`M 70 49 H 78 V 41 M ${p.x} 49 H ${p.x+8} V 41`),
     10:typeText(mix(mix(a,b,.5),p,.43),'②',0,4,'rose',12)}),
   p=>`两个补块同底同高，各是 ${fmt(area([a,b,p]))}（图示平方单位）`);
  }
  case 'm-sub|重叠随移动变化，露出差固定':{
   const h=34,baseL=80,baseR=180,initial=148,width=70;
   return motion('下图乙的左上角，水平移动乙，观察露出面积之差',V(124,102),V(148,102),V(128,102),p=>{
    const l=p.x,r=l+width,dx=initial-l;
    const changed=dx>1e-8;
    return [rect(baseL,36,l,70,'blue','blue'),rect(initial,36,baseR,70,'rose','rose'),
     rect(baseR,36,r,70,'green','green'),
     ...(changed?[rect(l,36,initial,70,'amber','amber'),rect(r,36,218,70,'amber','amber')]:[]),
     items[5],items[6],items[7],txt((baseL+l)/2,58,'甲','blue'),items[10],txt((baseR+r)/2,58,'乙','green',12),
     ...(dx>=13?[txt((initial+l)/2,58,'①','amber',12),txt((218+r)/2,58,'①','amber',12)]:[]),
     rect(baseL,102,l,136,'blue','blue'),rect(l,102,baseR,136,'rose','rose'),rect(baseR,102,r,136,'green','green'),
     ...(changed?[path(`M ${r} 102 H 218 V 136 H ${r}`,'none','gray',true)]:[]),
     items[17],rect(l,102,r,136,'none','green'),items[19],
     txt((baseL+l)/2,124,'甲','blue'),txt((l+baseR)/2,124,'叠','rose'),txt((baseR+r)/2,124,'乙','green',12),
     ...(changed?[items[23],items[24]]:[txt(265,124,'乙未移动','green')]),
     txt(160,157,changed?'两块露出区各少一个等大的①':'两块露出区尚未变化')];
   },p=>`甲露出 ${fmt((p.x-baseL)*h)}，乙露出 ${fmt((p.x+width-baseR)*h)}；差始终为 ${(baseR-baseL-width)*h}（图示平方单位）`);
  }
  case 'm-congruent|两块重叠求覆盖':{
   const a=[29,36,173,108],w=174,h=73;
   const paper=p=>[p.x,69,p.x+w,69+h];
   return motion('乙纸片的左上角，保持纸片尺寸不变，重算交集与并集',V(76,69),V(137,69),V(111,69),p=>{
    const [l,t,r,b]=paper(p),[al,at,ar,ab]=a;
    return [items[0],rect(l,t,r,b,'amber','none'),rect(l,t,ar,ab,'green','none'),items[3],rect(l,t,r,b,'none','amber'),
     typePoly([V(al,at),V(ar,at),V(ar,t),V(r,t),V(r,b),V(l,b),V(l,ab),V(al,ab)]),
     txt((al+l)/2,79,'甲独有','blue',13),txt((l+ar)/2,94,'交集','green',13),
     txt((ar+r)/2,112,'乙独有','amber',13),items[9]];
   },p=>{
    const b=paper(p),overlap=intersectionArea(a,b);
    return `交集＝${fmt(overlap)}；并集＝${fmt(rectArea(a)+rectArea(b)-overlap)}（图示平方单位）`;
   });
  }
  case 'm-congruent|覆盖物伸出边框':{
   const a=[60,45,202,103],b=p=>[p.x,45,260,132];
   return motion('乙与实线框上边的交点，平移乙，只重算框内的覆盖面积',V(86,45),V(136,45),V(110,45),p=>{
    const l=p.x;
    return patch({1:path(`M ${l} 12 H ${l+179} V 132 H ${l} Z`,'none','gray',true),
     3:rect(...b(p),'amber','amber'),4:rect(l,45,202,103,'green','none'),
     5:typeSeg(p,V(l,103),'amber'),6:typeSeg(V(l,103),V(202,103),'blue'),
     9:txt((l+202)/2,35,'框外交叠','gray',12),10:txt((60+l)/2,80,'甲','blue'),
     11:txt((l+202)/2,80,'框内交集','green',13)});
   },p=>{
    const clipped=b(p),overlap=intersectionArea(a,clipped);
    return `框内交集＝${fmt(overlap)}；框内覆盖＝${fmt(rectArea(a)+rectArea(clipped)-overlap)}（图示平方单位）`;
   });
  }
  case 'm-euler|斜边三角形逐行数点':{
   const s=22,a=V(53,46),c=V(53,134),h=4;
   const stats=p=>{
    const x=snap(p.x,a.x,s),w=(x-a.x)/s;
    const boundary=w+h+gcd(w,h),inside=(w*h-boundary)/2+1;
    return {x,w,boundary,inside};
   };
   return motion('三角形右上顶点，只能落在同一行的格点上',V(97,46),V(207,46),V(185,46),p=>{
    const {x,w,boundary,inside}=stats(p),tri=[a,V(x,46),c],dots=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const d=i*h+j*w-w*h;
     if(d<=0)dots.push(dot(V(a.x+i*s,a.y+j*s),i===0||j===0||d===0?'amber':'green',3));
    }
    return [typePoly(tri,'blue','none'),items[1],typePoly(tri),...dots,
     txt(257,75,`内部 I＝${inside}`,'green'),txt(257,103,`边界 B＝${boundary}`,'amber')];
   },p=>{
    const {w,boundary,inside}=stats(p);
    return `内部点 ${inside} 个，边界点 ${boundary} 个；I＋B÷2－1＝${w*h/2} 格`;
   },s);
  }
  case 'm-euler|横纵跨格数互质的斜边':{
   const s=22,a=V(51,134),h=3;
   const stats=p=>{
    const x=snap(p.x,a.x,s),w=(x-a.x)/s;
    return {b:V(x,68),w,n:gcd(w,h)};
   };
   return motion('斜边右上端点，按整格移动，观察斜边格点何时不止两个',V(95,68),V(183,68),V(161,68),p=>{
    const {b,w,n}=stats(p),foot=V(b.x,a.y),tri=[a,foot,b];
    const dots=Array.from({length:n+1},(_,i)=>dot(mix(a,b,i/n),'rose',3.5));
    return [typePoly(tri,'blue','none'),items[1],typePoly(tri),typeSeg(a,b,'rose'),
     typeSeg(a,foot,'blue'),typeSeg(b,foot,'amber'),...dots,items[8],
     txt(250,94,`横跨 ${w} 格`,'blue'),txt(250,125,n===1?'斜边仅两端有点':`斜边共有 ${n+1} 个格点`,'rose',13)];
   },p=>{
    const {w,n}=stats(p);
    return `横跨 ${w} 格，纵跨 ${h} 格，最大公因数为 ${n}；斜边有 ${n+1} 个格点（含端点）`;
   },s);
  }
  case 'm-pig|旋转四翼求总面积':{
   const o=V(104,87),top=V(104,27),h=o.y-top.y;
   const turn=q=>V(o.x-(q.y-o.y),o.y+q.x-o.x);
   return motion('①翼底边的右端，其余三翼依次旋转 90° 跟着变',V(125,27),V(155,27),V(141,27),p=>{
    const wings=[[o,top,p]];
    for(let i=0;i<3;i++)wings.push(wings[i].map(turn));
    return [...wings.map(w=>typePoly(w,'blue','blue')),...items.slice(4,8),
     ...wings.map((w,i)=>typeText(centroid(w),'①②③④'[i],0,4,'blue')),
     txt((top.x+p.x)/2,20,'底','ink',12),...items.slice(13)];
   },p=>{
    const one=area([o,top,p]);
    return `四翼全等；高＝${h}，一翼面积＝${fmt(one)}，四翼面积＝${fmt(4*one)}（图示平方单位）`;
   });
  }
  case 'm-pig|给斜放正方形补外框':{
   const s=16,left=32,right=160,top=24,bottom=152;
   const legs=p=>{
    const x=snap(p.x,left,s),v=x-left;
    return {x,v,u:right-x};
   };
   return motion('上边的格点 A，点 B 联动，外框始终是 8 格见方',V(64,24),V(128,24),V(112,24),p=>{
    const {x,v,u}=legs(p),a=V(x,top),b=V(right,top+v),c=V(right-v,bottom),d=V(left,bottom-v);
    const sq=[a,b,c,d],corners=[V(left,top),V(right,top),V(right,bottom),V(left,bottom)];
    return [typePoly(sq,'amber','none'),...corners.map((q,i)=>typePoly([q,sq[i],sq[(i+3)%4]],'blue','none')),
     items[5],items[6],typePoly(sq,'none','amber'),dot(a),dot(b),typeText(a,'A',-5,-5,'ink',12),
     typeText(b,'B',13,5,'ink',12),txt((x+right)/2,39,`${u/s}格`,'ink',11),
     path(`M 167 24 H 174 V ${b.y} H 167`,'none','gray'),txt(190,(top+b.y)/2+4,`${v/s}格`,'ink',12),
     ...items.slice(15)];
   },p=>{
    const {u,v}=legs(p),a=u/s,b=v/s;
    return `横跨 ${a} 格、纵跨 ${b} 格；斜放正方形面积＝64－4×${a}×${b}÷2＝${a*a+b*b} 格`;
   },s);
  }
 }
}

function birdSandMoreMotion(id,name,items){
  if(id!=='m-bird'&&id!=='m-sandglass')return;
  const poly=typePoly,seg=typeSeg,text=typeText;
  const mid=(a,b)=>mix(a,b,.5);
  const center=(a,b,c)=>mix(mid(a,b),c,1/3);
  const tags=(...labels)=>labels.map(args=>text(...args));
  const dot=(p,tone='ink',fill=tone)=>['c',p.x,p.y,2.5,fill,tone];
  const pct=n=>`${fmt(n*100)}%`;
  const motion=(label,a,b,home,draw,read)=>({
    label:`拖动 ${label}`,a,b,home,
    draw:p=>items?.length&&dist(p,home)<1e-8?items.map(item=>item.slice()):draw(p),
    read
  });
  const level=(label,home,lo,hi,draw,read)=>motion(label,V(lo,home.y),V(hi,home.y),home,draw,read);
  const along=(label,home,a,b,lo,hi,draw,read)=>motion(label,mix(a,b,lo),mix(a,b,hi),home,draw,read);

  if(id==='m-bird'){
    switch(name){
      case '只剪一角': {
        const A=V(65,40),B=V(248,40),C=V(145,144),E=mix(A,C,.4),home=V(135,40);
        return along('D，沿 AB 移动，只剪下 A 角',home,A,B,.24,.66,D=>[
          poly([A,D,E],'amber','none'),poly([D,B,C,E],'blue','none'),poly([A,B,C]),seg(D,E,'amber'),
          ...tags([A,'A',0,-12],[B,'B',0,-12],[C,'C',0,19],[D,'D',0,-11,'amber'],[E,'E',-12,8,'amber'])
        ],D=>{
          const k=dist(A,D)/dist(A,B)*.4;
          return `黄角占 ${pct(k)}，蓝块占 ${pct(1-k)}。`;
        });
      }
      case '三角都剪，内块反推全图': {
        const A=V(143,31),B=V(49,140),C=V(273,140),F=mix(A,C,.6),home=mid(A,B),E0=V(173,140);
        const share=area([home,E0,F])/area([A,B,C]);
        return along('D，沿 AB 移动，E 联动让蓝块面积不变',home,A,B,.29,.55,D=>{
          const d=dist(A,D)/dist(A,B),f=.6;
          const E=mix(B,C,(share-f*(1-d))/(d-f));
          return [poly([A,D,F],'amber','none'),poly([B,E,D],'green','none'),poly([C,F,E],'rose','none'),
            poly([D,E,F],'blue','blue'),poly([A,B,C]),text(center(D,E,F),'已知',0,4,'blue',13),
            ...tags([A,'A',0,-9],[B,'B',0,19],[C,'C',0,19],[D,'D',-12,0],[E,'E',0,19],[F,'F',12,-2])];
        },()=>`三个角块的面积会重新分配，蓝块始终占全图的 ${pct(share)}。`);
      }
      case '三边循序外延': {
        const A=V(130,56),B=V(82,116),C=V(216,116),E=V(283,116),F=V(87,26),home=V(53.2,152);
        return along('D，沿 AB 的延长线移动，三个外角块仍与原三角形拼成外框',home,A,B,1.24,1.64,D=>[
          poly([F,A,D],'amber','none'),poly([D,B,E],'blue','none'),poly([E,C,F],'green','none'),poly([A,B,C],'gray','none'),
          poly([D,E,F]),seg(A,D,'amber'),seg(B,E,'blue'),seg(C,F,'green'),dot(A),dot(B),dot(C),
          ...tags([A,'A',11,-3],[B,'B',-7,-7],[C,'C',-2,17],[D,'D',-10,13,'amber'],[E,'E',13,4,'blue'],[F,'F',-6,-4,'green'])
        ],D=>`外框仍由原三角形和三个外块拼成；黄块面积是原三角形的 ${pct(area([F,A,D])/area([A,B,C]))}。`);
      }
      case '一伸一缩，反求延长段': {
        const A=V(46,42),B=V(171,42),C0=V(142,150),P=V(246,42),home=mid(A,C0);
        return along('Q，沿 AC 移动，C 跟随且 Q 始终是 AC 的中点',home,A,C0,.34,.53,Q=>{
          const C=mix(A,Q,2);
          return [poly([A,B,C],'blue','blue'),poly([A,P,Q],'none','amber'),seg(A,B,'blue'),dot(B,'blue'),dot(Q,'amber'),
            text(mid(A,B),'10',0,-12,'blue'),text(mid(B,P),'？',0,-12,'amber'),
            text(V(229,115),'面积比 4∶5',0,0,'ink',13),text(V(229,137),'AQ 是 AC 的一半',0,0,'ink',13),
            ...tags([A,'A',-13,-1],[B,'B',0,-9,'blue'],[C,'C',0,15,'blue'],[P,'P',11,1,'amber'],[Q,'Q',-12,8,'amber'])];
        },()=> 'AQ÷AC＝1/2，面积比仍是 4∶5；AP＝16，减去 AB＝10，得 BP＝6。');
      }
      case '等面积的两条剪线': {
        const A=V(52,42),C=V(145,146),E=mid(A,C),home=V(208,42);
        return level('D，沿 AB 的方向移动，B 跟随且 AD 始终是 AB 的两倍',home,171,251,D=>{
          const B=mid(A,D);
          return [poly([A,B,C],'blue','none'),poly([A,D,E],'none','amber'),seg(B,C,'blue'),seg(A,D),seg(A,C),dot(E,'amber','none'),
            text(V(229,107),'两块等积',0,0,'ink',13),text(V(229,130),'AD＝2AB',0,0,'ink',13),
            ...tags([A,'A',-12,-1],[B,'B',0,-11,'blue'],[C,'C',0,18,'blue'],[D,'D',0,-11,'amber'],[E,'E？',-17,5,'amber'])];
        },()=> 'AD 是 AB 的两倍，AE 是 AC 的一半；两条夹边的长度乘积仍相同。');
      }
      case '夹角等大但不共顶点': {
        const A=V(32,132),B=V(134,132),C=V(86,60),D=V(285,55),F0=V(249,103),home=V(217,55);
        return along('E，沿 DE 移动，只缩放黄块，A、D 两角保持相等',home,D,home,.65,1.3,E=>{
          const F=mix(D,F0,dist(D,E)/dist(D,home));
          return [poly([A,B,C],'blue','blue'),poly([D,E,F],'amber','amber'),
            ['path','M45.2 114.4 A22 22 0 0 1 54 132 M271.8 72.6 A22 22 0 0 1 263 55','none','rose'],
            text(V(161,89),'∠A＝∠D',0,0,'rose',13),
            ...tags([A,'A',0,19,'blue'],[B,'B',0,19,'blue'],[C,'C',0,-12,'blue'],[D,'D',13,-3,'amber'],[E,'E',0,-11,'amber'],[F,'F',0,19,'amber'])];
        },E=>`夹角相等，黄块面积是蓝块的 ${pct((dist(D,E)/dist(A,B))**2)}。`);
      }
      case '嵌套鸟头，换顶点接力': {
        const A=V(120,31),B=V(47,145),C=V(271,145),home=mid(A,B),inner=.5*13/32;
        return along('D，沿 AB 移动，让两级角块联动',home,A,B,.34,.73,D=>{
          const E=mix(A,C,(D.y-A.y)/(B.y-A.y)),F=mid(D,A),G=mix(D,E,13/32);
          return [poly([A,B,C],'none','blue'),poly([A,D,E],'amber','none'),poly([D,F,G],'rose','none'),
            seg(A,B,'blue'),seg(A,C,'blue'),seg(D,E,'amber'),seg(F,G,'rose'),dot(F,'rose'),dot(G,'rose'),
            ...tags([A,'A',0,-8],[B,'B',0,19],[C,'C',0,19],[D,'D',-13,2],[E,'E',11,3,'amber'],[F,'F',-11,-3,'rose'],[G,'G',0,18,'rose'])];
        },D=>{
          const k=((D.y-A.y)/(B.y-A.y))**2;
          return `黄块占全图 ${pct(k)}，粉块占黄块 ${pct(inner)}，两级相乘得 ${pct(k*inner)}。`;
        });
      }
    }
  }

  if(id==='m-sandglass'){
    switch(name){
      case '夹层梯形反求整图': {
        const B=V(40,141),C=V(265,141),home=V(140,31);
        return level('A，保持全高，D、E 联动使 AD∶AB＝2∶5',home,94,190,A=>{
          const D=mix(A,B,.4),E=mix(A,C,.4);
          return [poly([A,D,E],'blue','none'),poly([D,E,C,B],'amber','none'),poly([A,B,C]),seg(D,E,'blue'),
            text(mid(mid(D,E),mid(B,C)),'面积 84',0,8,'amber'),text(V(153,162),'AD∶AB＝2∶5',0,0,'ink',13),
            ...tags([A,'A',0,-9],[B,'B',0,18],[C,'C',0,18],[D,'D',-14,1,'blue'],[E,'E',16,1,'blue'])];
        },()=> '蓝块占全图 4/25，黄梯形占 21/25；全图面积为 84÷(21/25)＝100。');
      }
      case '两底长度比换面积比': {
        const B=V(212,38),O=V(160,74),home=V(108,38),D=mix(O,B,-2);
        return level('A，C 关于 O 反向联动，两底始终是 1∶2',home,94,128,A=>{
          const C=mix(O,A,-2);
          return [poly([A,B,O],'blue','none'),poly([D,C,O],'amber','none'),poly([A,B,C,D]),seg(A,C),seg(B,D),
            seg(V(O.x,A.y),V(O.x,C.y),'gray',true),text(mid(A,B),'1 份',0,-10,'blue',13),text(mid(D,C),'2 份',0,17,'amber',13),
            ...tags([A,'A',0,-9],[B,'B',0,-9],[C,'C',0,17],[D,'D',0,17],[O,'O',-11,3])];
        },()=> '两底和上下两段高都是 1∶2；蓝、黄两块面积比始终是 1∶4。');
      }
      case '两块面积反求交点的高': {
        const A=V(96,38),B=V(224,38),home=V(160,78),bottom=V(160,138);
        return level('O，水平移动，下底联动而面积与全高不变',home,145,166,O=>{
          const x=bottom.x+(O.x-home.x)*5/2,C=V(x+96,bottom.y),D=V(x-96,bottom.y);
          return [poly([A,B,O],'blue','none'),poly([D,C,O],'amber','none'),poly([A,B,C,D]),seg(A,C),seg(B,D),
            seg(O,V(282,O.y),'gray',true),['path','M275 38 H282 V138 H275 M275 78 H289','none','gray'],
            text(center(A,B,O),'4',0,4,'blue'),text(center(D,C,O),'9',0,4,'amber'),text(V(273,25),'全高 15',0,0,'ink',13),
            text(V(298,63),'？',0,0,'blue'),text(V(298,112),'？',0,0,'amber'),
            ...tags([A,'A',0,-10],[B,'B',0,-10],[C,'C',0,20],[D,'D',0,20],[O,'O',-14,4])];
        },()=> '面积比 4∶9 对应高度比 2∶3，全高 15 分成上段 6、下段 9。');
      }
      case '延长两腰补成金字塔': {
        const P=V(143,30),C=V(275,141),D=V(45,141),home=mid(P,D);
        return along('A，沿 PD 移动，B 联动让短底平行于长底',home,P,D,.31,.72,A=>{
          const B=mix(P,C,(A.y-P.y)/(D.y-P.y));
          return [poly([A,B,C,D],'amber','ink'),poly([P,A,B],'blue','none'),seg(A,P,'gray',true),seg(P,B,'gray',true),seg(A,B),
            text(mid(A,B),'短底',0,-7,'blue',13),text(mid(D,C),'长底',0,18,'ink',13),
            ...tags([P,'P',0,-8],[A,'A',-12,-2],[B,'B',13,-2],[C,'C',0,19],[D,'D',0,19])];
        },A=>{
          const k=dist(P,A)/dist(P,D);
          return `短底是长底的 ${pct(k)}；扣去蓝块，黄梯形占大三角形的 ${pct(1-k*k)}。`;
        });
      }
      case '中点截线下放长方形': {
        const B=V(48,138),C=V(272,138),home=V(138,30);
        return level('A，两腰中点与垂足跟随，黄块始终是长方形',home,94,191,A=>{
          const D=mid(A,B),E=mid(A,C),F=V(D.x,B.y),G=V(E.x,B.y);
          return [poly([A,D,E],'blue','none'),poly([D,E,G,F],'amber','amber'),poly([B,D,F],'rose','none'),
            poly([E,C,G],'rose','none'),poly([A,B,C]),dot(D),dot(E),
            ['path',`M${F.x} ${F.y-8} H${F.x+8} V${F.y} M${G.x} ${G.y-8} H${G.x-8} V${G.y}`,'none','ink'],
            text(mid(mid(D,E),mid(F,G)),'长方形',0,5,'amber',13),
            ...tags([A,'A',0,-8],[B,'B',0,20],[C,'C',0,20],[D,'D',-13,0],[E,'E',13,0],[F,'F',0,20],[G,'G',0,20])];
        },()=> '蓝色尖顶占 1/4，黄色长方形占 1/2，两块粉色余角合占 1/4。');
      }
      case '短底两侧：A 字接 X 字': {
        const C=V(270,144),D=V(54,144),home=V(162,24);
        return motion('P，上下移动，两底仍长 6 和 12',V(162,14),V(162,44),home,P=>{
          const A=mid(P,D),B=mid(P,C),O=intersect(A,C,B,D);
          return [poly([P,A,B],'blue','none'),poly([A,B,O],'rose','none'),
            seg(A,P,'blue',true),seg(P,B,'blue',true),poly([A,B,C,D]),seg(A,C),seg(B,D),
            seg(P,V(P.x,A.y),'gray',true),dot(O),text(V(67,59),'AB＝6',0,0,'ink',13),text(mid(D,C),'CD＝12',0,18,'ink',13),
            ...tags([P,'P',13,1,'blue'],[A,'A',-10,-4],[B,'B',10,-4],[C,'C',0,18],[D,'D',0,18],[O,'O',0,19,'rose'])];
        },()=> '蓝、粉两块共用 AB；蓝块的高是粉块的 3 倍，面积比始终是 3∶1。');
      }
    }
  }
}

function crossingGridMoreMotion(id,name,items){
  const shift=(p,dx=0,dy=0)=>V(p.x+dx,p.y+dy);
  const motion=(label,a,b,home,draw,read,step)=>({
    label:`拖动 ${label}`,a,b,home,
    draw:p=>dist(p,home)<1e-8?items:draw(p),read,...(step?{step}:{})
  });
  const horizontal=(label,home,left,right,draw,read)=>
    motion(label,V(left,home.y),V(right,home.y),home,draw,read);
  const points=s=>s.trim().split(/\s+/).map(q=>V(...q.split(',').map(Number)));
  const remap=(item,point)=>{
    const [kind,x,y,u,v,tone,dash]=item;
    switch(kind){
      case 'p': return typePoly(points(x).map(p=>point(p.x,p.y)),y,u);
      case 'l': return typeSeg(point(x,y),point(u,v),tone,dash);
      case 'arrow': {
        const a=point(x,y),b=point(u,v);
        return ['arrow',a.x,a.y,b.x,b.y,tone];
      }
      case 'c':
      case 't': {
        const p=point(x,y);
        return [kind,p.x,p.y,...item.slice(3)];
      }
      default: return item;
    }
  };
  const deform=(origin,next,anchors,overrides={})=>{
    const after={...origin,...next};
    const vertices=new Map(Object.entries(origin).map(([k,p])=>[`${p.x},${p.y}`,after[k]]));
    return items.map((item,i)=>{
      if(overrides[i])return overrides[i];
      if(item[0]!=='t')return remap(item,(x,y)=>vertices.get(`${x},${y}`)??V(x,y));
      const keys=anchors[i]??(Object.hasOwn(origin,item[3])?item[3]:'');
      if(!keys)return item;
      let dx=0,dy=0;
      for(const k of keys){dx+=after[k].x-origin[k].x;dy+=after[k].y-origin[k].y;}
      return remap(item,(x,y)=>V(x+dx/keys.length,y+dy/keys.length));
    });
  };
  const lattice=(label,home,axis,lo,hi,gridIndex,moves,read,finish)=>{
    const step=items[gridIndex][5];
    const offset=n=>axis==='x'?shift(home,n*step):shift(home,0,n*step);
    const draw=p=>{
      const n=Math.min(hi,Math.max(lo,Math.round((p[axis]-home[axis])/step)));
      if(!n)return items;
      const end=offset(n),point=(x,y)=>shift(V(x,y),end.x-home.x,end.y-home.y);
      const art=items.map((item,i)=>moves(i)?remap(item,point):item);
      if(finish)finish(art);
      return art;
    };
    return motion(label,offset(lo),offset(hi),home,draw,()=>read,step);
  };

  switch(id+'|'+name){
    case 'm-butterfly|三块已知，补第四块': {
      const A=V(80,34),B=V(242,46),C=V(248,146),D=V(32,130),O=V(152,82);
      const origin={A,B,C,D,O};
      const at=dx=>shift(B,dx,2*dx/3);
      return motion('B，沿平行于 AC 的方向移动，D 联动保持四块面积不变',at(-27),at(12),B,p=>
        deform(origin,{B:p,D:mix(O,p,-4/3)},{12:'ABO',13:'BCO',14:'CDO',15:'DAO'}),
      ()=> 'B、D 到 AC 的高不变；两对相对色块的面积乘积始终相等。');
    }
    case 'm-butterfly|一翼加一底旁，补齐四块': {
      const A=V(96,34),B=V(216,34),C=V(276,142),D=V(36,142),O=V(156,70);
      const origin={A,B,C,D,O};
      return horizontal('A，整条上底左右平移，两底长度和高度不变',A,70,125,p=>{
        const b=shift(p,120),o=intersect(p,C,b,D);
        return deform(origin,{A:p,B:b,O:o},{12:'ABO',13:'DAO',14:'BCO',15:'CDO'});
      },()=> '两翼等积；上、下底旁面积的乘积等于一翼面积的平方。');
    }
    case 'm-butterfly|只给两块底旁，反求一翼': {
      const A=V(81,26),B=V(171,26),C=V(225,146),D=V(45,146),O=V(129,66);
      const origin={A,B,C,D,O};
      return horizontal('A，改变上底宽度，下底宽度和梯形高度联动',A,63,85,p=>{
        const w=B.x-p.x,h=10800/w,d=V(D.x,A.y+h),c=shift(d,2*w),o=mix(p,c,1/3);
        return deform(origin,{A:p,C:c,D:d,O:o},{12:'ABO',13:'DAO',14:'BCO',15:'CDO'});
      },()=> '两底仍平行；蓝块 1800、绿块 7200 不变，两翼始终等积。');
    }
    case 'm-butterfly|底长比分四区': {
      const A=V(96,30),B=V(204,30),C=V(282,150),D=V(30,150),O=V(151.8,66);
      const origin={A,B,C,D,O};
      return motion('A，上底整体升降，两底仍平行且长度比为 3∶7',V(96,27),V(96,58),A,p=>{
        const b=shift(p,108),o=mix(p,C,3/10);
        return deform(origin,{A:p,B:b,O:o},{12:'AB',14:'ABO',15:'DAO',16:'BCO',17:'CDO'});
      },()=> '梯形的高在变，四块面积比仍是 9∶21∶21∶49（上、左、右、下）。');
    }
    case 'm-butterfly|给相邻块的和与比': {
      const A=V(91,49),B=V(223,49),C=V(251,145),D=V(43,139),O=V(151,85);
      const origin={A,B,C,D,O};
      const at=dx=>shift(A,dx,-dx/2);
      return motion('A，沿平行于 BD 的方向滑动，C 联动保持 AO∶OC＝3∶5',at(-21),at(12),A,p=>
        deform(origin,{A:p,C:mix(O,p,-5/3)},{13:'ABO',14:'BCO',15:'DAO',16:'CDO'}),
      ()=> '蓝色两块的面积和不变，仍按 3∶5 分；另一侧也按 3∶5 分。');
    }
    case 'm-butterfly|用同一分点比分配差额': {
      const A=V(84,36),B=V(238,31),C=V(244,136),D=V(28,136),O=V(148,76);
      const origin={A,B,C,D,O};
      const at=x=>V(x,O.y+(O.x-x)/2);
      return motion('D，沿 BD 所在直线滑动，保持 OD 大于 OB',at(18),at(46),D,p=>
        deform(origin,{D:p},{13:'DAO',15:'CDO'}),p=>{
        const blue=area([A,p,O])-area([A,B,O]),amber=area([C,p,O])-area([C,B,O]);
        return `蓝差 ${fmt(blue)}，黄差 ${fmt(amber)}；差额比仍为 2∶3。`;
      });
    }

    case 'm-bowl|两处分点比分三块': {
      const A=V(140,24),B=V(35,144),C=V(275,144),D=V(115,144),E=V(185,64),G=V(125,96);
      const origin={A,B,C,D,E,G};
      return horizontal('A，沿平行于 BC 的方向滑动，D、E 的分点比都保持 1∶2',A,104,171,p=>{
        const e=mix(p,C,1/3),g=intersect(p,D,B,e);
        return deform(origin,{A:p,E:e,G:g},{14:'ABG',15:'ACG',16:'BCG'});
      },()=> '两处分点比都不变；蓝、黄、绿三块仍按 1∶2∶2 分。');
    }
    case 'm-bowl|反求第三处分点比': {
      const A=V(144,25),B=V(40,145),C=V(280,145),D=V(200,145),E=V(198.4,73),F=V(118,55),G=V(172,85);
      const origin={A,B,C,D,E,F,G};
      return horizontal('C，沿 BC 所在直线滑动，D、E 按原比联动',C,232,288,p=>{
        const d=mix(B,p,2/3),e=mix(A,p,2/5),g=intersect(A,d,B,e),f=intersect(p,g,A,B);
        return deform(origin,{C:p,D:d,E:e,F:f,G:g},{19:'BD'});
      },()=> 'D、E 仍按 2∶1、2∶3 分边；CF 始终经过 G，AF∶FB 等于黄、绿面积比。');
    }
    case 'm-bowl|两翼面积反求底的内分点': {
      const A=V(130,32),B=V(40,144),C=V(280,144),D=V(130,144),G=V(130,96);
      const origin={A,B,C,D,G};
      return horizontal('G，水平滑动，A 联动，使 AG 的延长线仍通过 D',G,108,153,p=>
        deform(origin,{A:mix(D,p,7/3),G:p},{11:'ABG',12:'ACG'}),
      ()=> 'BC 仍是 240，两翼面积不变；BD∶DC＝2880∶4800＝3∶5。');
    }
    case 'm-bowl|三块面积反求 AG∶GD': {
      const A=V(145,28),B=V(40,148),C=V(270,148),D=V(165,148),G=V(157,100);
      const origin={A,B,C,D,G};
      return horizontal('D，带动底边 BC 水平平移，G 始终在 AD 上',D,144,185,p=>{
        const dx=p.x-D.x;
        return deform(origin,{B:shift(B,dx),C:shift(C,dx),D:p,G:mix(A,p,3/5)},
          {12:'ABG',13:'ACG',14:'BCG'});
      },()=> '三块面积不变；蓝黄面积和与绿色面积之比就是 AG∶GD。');
    }
    case 'm-bowl|底边延长线上的外分点': {
      const A=V(178,28),B=V(36,144),C=V(196,144),D=V(276,144),G=V(227,86);
      const origin={A,B,C,D,G};
      return horizontal('A，保持到 BC 的高不变，G 联动而 D 仍在 C 外侧',A,148,207,p=>{
        const g=mix(p,D,.5);
        return deform(origin,{A:p,G:g},{14:'ABG'},
          {16:['arrow',237,54,202+(p.x-A.x)/2,74,'amber']});
      },()=> '蓝、黄两块面积仍为 6960、2320；BD∶DC＝3∶1，BC＝BD－DC。');
    }

    case 'm-euler|凹口逐段数':
      return lattice('凹口图形的左上顶点，整图按格左右平移，网格不动',V(50,44),'x',-1,1,1,
        i=>i!==1&&i<=17,'平移后，蓝虚线仍穿过两个内部区间，凹口里的空处不数。',art=>{
          const [,x,,nx,,s]=items[1],line=art[3];
          art[3]=typeSeg(V(Math.max(x,line[1]),line[2]),V(Math.min(x+nx*s,line[3]),line[4]),'blue',true);
        });
    case 'm-euler|沿格点线段拆成两块':
      return lattice('外框左上顶点，沿横格线平移两块及切线',V(51,43),'x',-1,1,2,
        i=>i!==2&&i<=11,'切线两端仍在外框上；中间 5 个格点切开后在两块的边界上各数一次。',art=>{
          for(let i=12;i<=14;i++)art[i]=remap(items[i],(x,y)=>V(x+10,y));
        });
    case 'm-euler|多孔格点区域（进阶）':
      return lattice('多孔区域的外框左上顶点，外框、两个孔和示例点一起按格平移',V(40,37),'x',-1,0,1,
        i=>i>=2&&i<=22,'两个孔仍完全封闭；灰圈留在孔中不计，内外轮廓上的格点都属于边界。',art=>{
          const d=[2,3,4].map((i)=>{
            const ps=points(art[i][1]);
            return 'M'+(i===2?ps:ps.reverse()).map(p=>`${p.x} ${p.y}`).join(' L')+' Z';
          }).join(' ');
          art[0]=['path',d,'blue','none'];
        });
    case 'm-euler|由面积反求内部点':
      return lattice('梯形的左上顶点，梯形与黄色边界点一起按格平移',V(55,42),'x',-1,1,1,
        i=>i!==1&&i<=17,'面积 18、边界点 14 个均不变；仍用 I＝S－B÷2＋1。');
    case 'm-euler|由面积反求边界点':
      return lattice('多边形的左上顶点，多边形与绿色内部点一起按格上下移动',V(54,43),'y',-1,1,1,
        i=>i!==1&&i<=14,'面积 17.5、内部点 12 个均不变；仍用 B＝2×(S－I＋1)。');
    case 'm-euler|小格不是单位面积':
      return lattice('黄格的左上顶点，带动阴影图和单位示例格一起平移',V(50,43),'x',-1,1,1,
        i=>i!==1&&i<=3,'阴影仍占 17 格；每格的实际面积仍是 4 平方厘米。');
    case 'm-euler|比较同尺度的面积':
      return lattice('甲的左上顶点，只把甲及其格点按格上下移动',V(36,46),'y',-1,2,2,
        i=>i===0||i===4||(i>=6&&i<26),'两张网格的格距不变；甲多 1 个内部点，乙多 2 个边界点，所以两图等积。');
  }
}

function curveMoreMotion(id,name,items){
 const motion=(label,a,b,home,draw,read)=>({
  label:'拖动 '+label,a,b,home,draw:p=>dist(p,home)<1e-8?items:draw(p),read
 });
 const horizontal=(label,home,x1,x2,draw,read)=>motion(label,V(x1,home.y),V(x2,home.y),home,draw,read);
 const vertical=(label,home,y1,y2,draw,read)=>motion(label,V(home.x,y1),V(home.x,y2),home,draw,read);
 const path=(d,fill='none',stroke='ink',dash=false)=>['path',d,fill,stroke,dash];
 const dot=(p,tone='ink')=>['c',p.x,p.y,2.5,tone,'none'];
 const txt=(x,y,label,tone='ink',size=14)=>typeText(V(x,y),label,0,0,tone,size);
 const poly=(coords,fill='none',stroke='ink')=>typePoly(coords.map(([x,y])=>V(x,y)),fill,stroke);
 const rect=(l,t,r,b,fill='none',stroke='ink')=>poly([[l,t],[r,t],[r,b],[l,b]],fill,stroke);
 const box=(l,t,r,b)=>`M ${l} ${t} H ${r} V ${b} H ${l} Z`;
 const patch=changes=>items.map((item,i)=>changes[i]??item);
 const xy=p=>`${p.x} ${p.y}`;
 const arc=(r,p,sweep=1,large=0)=>`A ${r} ${r} 0 ${large} ${sweep} ${xy(p)}`;
 const circle=(o,r,sweep=1)=>`M ${o.x+r} ${o.y} ${arc(r,V(o.x-r,o.y),sweep,1)} ${arc(r,V(o.x+r,o.y),sweep,1)} Z`;
 const semi=(o,r,tone)=>path(`M ${o.x-r} ${o.y} ${arc(r,V(o.x+r,o.y))} Z`,tone,tone);
 const quarter=(o,r,tone)=>path(`M ${xy(o)} V ${o.y-r} ${arc(r,V(o.x+r,o.y))} Z`,tone,tone);
 const reached=(p,target)=>dist(p,target)<1e-8;

 switch(id+'|'+name){
  case 'm-arc-tr|半圆或四分之一圆':{
   const o=V(82,108),q=V(205,108);
   return horizontal('半圆的右端，两图用同一半径，仍分别是半圆和四分之一圆',V(132,108),116,140,p=>{
    const r=p.x-o.x;
    return patch({2:semi(o,r,'blue'),3:quarter(q,r,'amber'),9:txt(o.x+r/2,101,'r','blue'),
     10:txt(q.x+r/2,101,'r','amber'),11:path(`M ${o.x-r} 132 V 139 H ${p.x} V 132`,'none','gray')});
   },p=>`共同半径 r＝${fmt(p.x-o.x)}（图示单位）；半圆的面积是四分之一圆的 2 倍`);
  }
  case 'm-arc-tr|由扇形面积反求圆心角':{
   const o=V(94,91),theta0=Math.atan2(48,-36),s=60**2*theta0/2;
   const theta=r=>2*s/(r*r);
   const at=(r,t)=>V(o.x+r*Math.cos(t),o.y-r*Math.sin(t));
   return horizontal('扇形右端改变半径，S 不变，观察圆心角如何改变',V(154,91),148,166,p=>{
    const r=p.x-o.x,t=theta(r),u=at(r,t),m=at(18,t);
    return patch({0:path(circle(o,r),'none','gray',true),1:path(`M ${xy(o)} L ${xy(u)} ${arc(r,p)} Z`,'amber','amber'),
     2:path(`M ${xy(m)} ${arc(18,at(18,0))}`),5:typeText(at(33,t/2),'?',0,4),
     6:txt(o.x+r*.55,105,'r'),7:typeText(at(r*.78,t/2),'S',0,4,'amber')});
   },p=>`S 不变；圆心角约 ${fmt(theta(p.x-o.x)*180/Math.PI)}°，占整圆约 ${fmt(theta(p.x-o.x)*50/Math.PI)}%`);
  }
  case 'm-arc-tr|两弓拼叶形':{
   const a=V(124,52),home=V(196,124);
   return motion('公共弦的 B 端，两个圆心随正方形变化，仍各取一个弓形',V(179,107),V(212,140),home,b=>{
    const s=b.x-a.x,o1=V(a.x,b.y),o2=V(b.x,a.y);
    const u=V(a.x+s*.67,a.y+s*.30),v=V(a.x+s*.33,a.y+s*.70);
    return [path(box(a.x,a.y,b.x,b.y),'none','gray',true),path(`M ${xy(a)} ${arc(s,b)} Z`,'green','green'),
     path(`M ${xy(b)} ${arc(s,a)} Z`,'blue','blue'),typeSeg(a,b),dot(o1),dot(o2),items[6],
     typeText(b,'B',10,15),typeText(o1,'O₁',-14,15,'ink',13),typeText(o2,'O₂',14,-5,'ink',13),
     path(`M ${xy(u)} L 226 68 H 236`,'none','green'),items[11],
     path(`M ${xy(v)} L 101 107 H 84`,'none','blue'),items[13]];
   },()=> '两个等半径的四分之一圆共用弦 AB；弦两侧的弓形始终全等');
  }
  case 'm-arc-tr|直角三角形双月牙':{
   const a=V(44,106),c=V(124,106);
   return vertical('顶点 B 改变一条直角边，两个月牙之和始终等于直角三角形面积',V(124,46),35,56,b=>{
    const r=dist(b,c)/2,R=dist(a,b)/2;
    const d1=R-r,d2=R-40,y=b.y+r;
    return patch({0:path(`M ${xy(a)} ${arc(40,c,0)} ${arc(R,a)} Z`,'amber','amber'),
     1:path(`M ${xy(c)} ${arc(r,b,0)} ${arc(R,c)} Z`,'rose','rose'),
     2:path(`M ${xy(a)} ${arc(R,c,0)} Z`,'blue','blue'),3:path(`M ${xy(c)} ${arc(R,b,0)} Z`,'blue','blue'),
     4:typePoly([a,c,b],'green','ink'),6:txt(84,106+(40+d1)/2+5,'①','amber'),
     7:txt(124+(r+d2)/2,y+5,'②','rose'),8:txt(84,106+d1/2+4,'③','blue',12),
     9:txt(124+d2/2,y+3,'④','blue',10),11:typeText(b,'B',1,-7)});
   },b=>`∠C＝90°；①＋②＝△ABC＝${fmt(area([a,c,b]))}（图示平方单位）`);
  }
  case 'm-arc-tr|直边外接圆弧件':{
   const o=V(160,92);
   return horizontal('直径右端 B，半圆与长方形始终共用整条 AB',V(224,92),213,237,b=>{
    const r=b.x-o.x,a=V(o.x-r,o.y);
    return patch({0:rect(a.x,o.y,b.x,145,'green','green'),1:semi(o,r,'blue'),2:typeSeg(a,b),
     6:typeText(a,'A',-12,5),7:typeText(b,'B',12,5),9:path(`M ${xy(b)} H 256`,'none','gray')});
   },b=>`接边 AB＝${fmt(2*(b.x-o.x))}（图示单位），两块内部不重叠`);
  }
  case 'm-arc-tr|外框减内切圆':{
   const o=V(96,89);
   return horizontal('右侧切点，正方形随圆缩放，四边仍与圆相切',V(154,89),139,168,p=>{
    const r=p.x-o.x,l=o.x-r,t=o.y-r,b=o.y+r;
    const y=o.y-r*.84;
    return patch({0:path(`${box(l,t,p.x,b)} ${circle(o,r,0)}`,'rose','rose'),1:rect(l,t,p.x,b),
     2:typeSeg(o,p),4:dot(V(l,o.y)),5:dot(p),6:dot(V(o.x,t)),7:dot(V(o.x,b)),
     9:txt(o.x+r*.49,83,'r'),10:path(`M ${o.x+r*.87} ${y} H 185`,'none','rose'),
     11:txt(232,y+5,'角上余块','rose'),12:path(`M ${xy(p)} H 185`,'none','gray')});
   },p=>`方边＝2r；四角总面积为 (4－π)r²，约 ${fmt((4-Math.PI)*(p.x-o.x)**2)}（图示平方单位）`);
  }
  case 'm-banzheng|绕点旋转拼整':{
   const o=V(77,109),home=V(29,109),end=V(77,61);
   const angle=p=>Math.atan2(o.y-p.y,o.x-p.x);
   return motion('①左下角的控制点，沿虚线让①绕 O 顺时针转 90°',home,end,home,p=>{
    const t=angle(p),cos=Math.cos(t),sin=Math.sin(t);
    const turn=q=>V(o.x+(q.x-o.x)*cos-(q.y-o.y)*sin,o.y+(q.x-o.x)*sin+(q.y-o.y)*cos);
    const u=turn(home),v=turn(V(29,61)),middle=mix(mix(u,v,.5),o,1/3);
    return [items[1],items[2],typeSeg(home,end,'gray',true),typePoly([o,u,v],'amber','amber'),
     typeSeg(o,u,'amber',true),dot(u,'amber'),typeText(middle,'①',0,4,'amber'),
     ...items.slice(5,14),...items.slice(15,18),txt(77,153,reached(p,end)?'已拼成正方形':'旋转中'),items[19]];
   },p=>reached(p,end)?'①绕 O 顺时针转了 90°，与②恰好拼成正方形':`①已绕 O 顺时针转 ${fmt(angle(p)*180/Math.PI)}°，边长不变`);
  }
  case 'm-banzheng|斜推或剪拼成等积长方形':{
   const home=V(58,48),end=V(127,48);
   return horizontal('左图①的上顶点，把剪下的三角形水平搬到右边',home,home.x,end.x,p=>{
    const x=p.x;
    const fitted=reached(p,end);
    return [items[0],path('M 28 118 L 58 48 H 127 L 97 118 Z','none','gray',true),items[3],items[4],
     poly([[x-30,118],[x,48],[x,118]],'amber','amber'),path(box(58,48,127,118),'none',fitted?'ink':'gray',!fitted),
     txt(x-10,100,'①','amber',13),...items.slice(5,11),items[12],txt(49,93,'h'),...items.slice(14)];
   },p=>reached(p,end)?'①填满右端，拼成的长方形仍是原底 × 原高':'①只平移，剪下的三角形大小不变');
  }
  case 'm-banzheng|两个全等梯形拼平行四边形':{
   const home=V(229,108);
   return vertical('②的腰下端，移开再贴回，核对转半圈后的两条腰',home,73,108,p=>{
    const d=p.y-home.y;
    return [items[0],items[1],path('M 160 52 H 298 L 283 108 H 145 Z','none','gray',true),items[4],
     poly([[214,52+d],[298,52+d],[283,108+d],[229,108+d]],'amber','amber'),items[5],
     ...items.slice(6,10),txt(258,88+d,'②','amber'),...items.slice(11)];
   },p=>reached(p,home)?'两条腰完全贴合，拼成平行四边形':'②已经转过半圈；平移不改变它的两底、腰或高');
  }
  case 'm-banzheng|补成外框后再扣':{
   const home=V(176,40);
   return horizontal('①缺口的右上角，把①移出外框再放回，②不动',home,176,221,p=>[
    items[0],path(box(50,40,176,136),'none','ink',true),items[1],items[3],items[4],
    rect(p.x-42,40,p.x,78,'amber','amber'),txt(p.x-21,64,'①','amber'),
    txt(252,98,'两个缺口互不重叠','ink',13),txt(252,121,'外框减去①、②','gray',13)
   ],()=> '外框面积减去两个缺口，阴影面积始终不变');
  }
  case 'm-banzheng|由拼成面积反求缺片':{
   const home=V(198,126);
   return horizontal('右边②的左下角，取出再放回，与左边②核对',home,198,259,p=>[
    items[0],items[1],items[2],items[4],items[5],...items.slice(6,9),
    rect(p.x,76,p.x+55,126,'amber','amber'),txt(p.x+27.5,106,'②','amber'),
    txt(159,25,'剩余面积由两个全等的②平分','ink',13)
   ],()=> '减去已知甲、乙后的面积，恰好是一个②的两倍');
  }
  case 'm-sub|有公共区：补回去再比':{
   return horizontal('公共区的左上角，乙水平滑动，右图各补回同一个公共区',V(67,65),54,84,p=>{
    const l=p.x,r=l+68,w=102-l,u=206+l-20,v=206+w;
    return [rect(20,65,l,107,'blue','blue'),rect(l,65,102,107,'amber','amber'),rect(102,65,r,107,'green','green'),
     rect(20,65,r,107),...items.slice(4,7),
     rect(206,36,u,78,'blue','blue'),rect(u,36,288,78,'amber','amber'),
     rect(206,91,v,133,'amber','amber'),rect(v,91,274,133,'green','green'),
     rect(206,36,288,78),rect(206,91,274,133),
     txt((20+l)/2,91,'甲','blue'),txt((l+102)/2,91,'①','amber'),txt((102+r)/2,91,'乙','green'),
     txt((206+u)/2,62,'甲','blue'),txt((u+288)/2,62,'①','amber'),
     txt((206+v)/2,117,'①','amber'),txt((v+274)/2,117,'乙','green'),items[18]];
   },p=>`公共区面积＝${fmt((102-p.x)*42)}；甲比乙多 588（图示平方单位），补前补后都一样`);
  }
  case 'm-sub|从两块扣同一个量':{
   return horizontal('甲的扣块左下角，两个①同步变宽或变窄',V(100,82),85,113,p=>{
    const x=p.x,y=x+147;
    return patch({0:poly([[23,44],[x,44],[x,82],[135,82],[135,116],[23,116]],'blue','none'),
     1:poly([[192,44],[y,44],[y,82],[282,82],[282,116],[192,116]],'green','none'),
     2:rect(x,44,135,82,'amber','none'),3:rect(y,44,282,82,'amber','none'),
     6:path(`M ${x} 44 V 82 H 135 M ${y} 44 V 82 H 282`,'none','ink',true),
     7:txt((x+135)/2,69,'①','amber'),8:txt((y+282)/2,69,'①','amber')});
   },p=>`各扣 ${fmt((135-p.x)*38)}；甲余比乙余仍多 1584（图示平方单位）`);
  }
  case 'm-sub|等大整体，余量差反向':{
   return horizontal('甲的共同扣块右上角，两图同步调整，①的大小不变',V(66,42),53,80,p=>{
    const x=p.x,y=x+160;
    return patch({0:rect(28,42,x,110,'amber','amber'),1:rect(188,42,y,110,'amber','amber'),
     2:rect(x,42,x+26,110,'rose','rose'),3:rect(y,42,y+26,110,'green','green'),
     4:rect(x+26,42,132,110,'blue','blue'),5:rect(y+26,42,292,110,'blue','blue'),
     10:txt((28+x)/2,81,'扣','amber'),11:txt((188+y)/2,81,'扣','amber'),
     12:txt(x+13,81,'①','rose'),13:txt(y+13,81,'①','green'),
     14:txt((x+158)/2,81,'余','blue'),15:txt((y+318)/2,81,'余','blue')});
   },()=> '两外框等大；甲多扣一个①，乙就多余一个①（1768 图示平方单位）');
  }
  case 'm-sub|同高条带，宽度差固定':{
   return horizontal('右上①的左上角，两条同高条带同步加宽',V(185,47),171,194,p=>{
    const x=p.x;
    return patch({3:rect(x,47,209,79,'amber','amber'),4:rect(x,96,209,128,'amber','amber'),
     15:txt((x+209)/2,68,'①','amber',12),16:txt((x+209)/2,117,'①','amber',12)});
   },p=>`各加宽 ${fmt(209-p.x)}，宽度仍差 26，面积仍差 832（图示单位）`);
  }
  case 'm-sub|不同扣量，先消去等量部分':{
   return horizontal('甲的①左下角，同时调整两个①，红色多扣块等宽平移',V(110,76),97,124,p=>{
    const x=p.x,y=x+140,z=x-42;
    return patch({0:poly([[24,42],[z,42],[z,76],[144,76],[144,117],[24,117]],'blue','none'),
     1:poly([[180,42],[y,42],[y,76],[284,76],[284,117],[180,117]],'green','none'),
     2:rect(x,42,144,76,'amber','amber'),3:rect(y,42,284,76,'amber','amber'),
     4:rect(z,42,x,76,'rose','rose'),7:txt(z+21,64,'多扣','rose',12),
     8:txt((x+144)/2,64,'①','amber'),9:txt((y+284)/2,64,'①','amber')});
   },p=>`同样的①各扣 ${fmt((144-p.x)*34)}，抵消后仍要计入多扣的 1428；乙余始终比甲余多 228`);
  }
 }
}

function overlapMoreMotion(id,name,items){
 const motion=(label,a,b,home,draw,read,step)=>({
  label:'拖动 '+label,a,b,home,draw:p=>dist(p,home)<1e-8?items:draw(p),read,...(step?{step}:{})
 });
 const horizontal=(label,home,l,r,draw,read,step)=>motion(label,V(l,home.y),V(r,home.y),home,draw,read,step);
 const vertical=(label,home,t,b,draw,read,step)=>motion(label,V(home.x,t),V(home.x,b),home,draw,read,step);
 const at=(o,x,y)=>V(o.x+x,o.y+y);
 const txt=(x,y,label,tone='ink',size=14)=>typeText(V(x,y),label,0,0,tone,size);
 const path=(d,tone='ink')=>['path',d,'none',tone];
 const poly=(points,fill='none',stroke='ink')=>typePoly(points,fill,stroke);
 const xy=(coords,fill,stroke)=>poly(coords.map(([x,y])=>V(x,y)),fill,stroke);
 const rect=([l,t,r,b],fill='none',stroke='ink')=>xy([[l,t],[r,t],[r,b],[l,b]],fill,stroke);
 const midText=([l,t,r,b],label,tone='ink',size=13)=>txt((l+r)/2,(t+b)/2+4,label,tone,size);
 const center=pts=>V(pts.reduce((s,p)=>s+p.x,0)/pts.length,pts.reduce((s,p)=>s+p.y,0)/pts.length);
 const numbered=(triangles,tones)=>triangles.map((tri,i)=>typeText(center(tri),'①②③④'[i],0,4,tones[i],12));
 const blues=['blue','blue','blue','blue'];
 const patch=changes=>items.map((item,i)=>changes[i]??item);
 const overlap=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
 const rectArea=([l,t,r,b])=>Math.max(0,r-l)*Math.max(0,b-t);
 const triple=(a,b,c)=>{
  const ab=overlap(a,b),ac=overlap(a,c),bc=overlap(b,c),abc=overlap(ab,c);
  return {ab,ac,bc,abc,pairs:[ab,ac,bc].reduce((s,r)=>s+rectArea(r),0),three:rectArea(abc)};
 };
 const rightMark=(p,x,y,s=7)=>`M ${p.x+x*s} ${p.y} L ${p.x+x*s} ${p.y+y*s} L ${p.x} ${p.y+y*s}`;
 const marks=(corners,dirs)=>path(corners.map((p,i)=>rightMark(p,...dirs[i])).join(' '));
 const square=(x,y,s)=>[V(x,y),V(x+s,y),V(x+s,y+s),V(x,y+s)];
 const straightFrame=(x,y,a,b)=>{
  const s=a+b,o=V(x,y),outer=square(x,y,s);
  const inner=[at(o,a,0),at(o,s,a),at(o,b,s),at(o,0,b)];
  return {outer,inner,wings:outer.map((q,i)=>[q,inner[i],inner[(i+3)%4]])};
 };
 const slantFrame=(x,y,a,b)=>{
  const o=V(x,y),d=a-b,inner=square(x,y,d);
  const outer=[at(o,0,-b),at(o,a,0),at(o,d,a),at(o,-b,d)];
  return {outer,inner,wings:inner.map((q,i)=>[outer[i],outer[(i+1)%4],q])};
 };
 const paint=(g,fill='amber',tones=blues)=>[
  poly(g.inner,fill,fill==='none'?'ink':fill),...g.wings.map((tri,i)=>poly(tri,tones[i],tones[i])),poly(g.outer)
 ];
 const turn=(q,o)=>at(o,o.y-q.y,q.x-o.x);

 switch(id+'|'+name){
  case 'm-pig|外角是直角，中央方的边是斜边':{
   const scale=p=>(p.x-38)/98;
   return horizontal('上边分点，四片等比例联动，外角仍为直角',V(136,20),104,143,p=>{
    const k=scale(p),g=straightFrame(38,20,98*k,42*k);
    return [...paint(g),marks(g.outer,[[1,1],[-1,1],[-1,-1],[1,-1]]),...numbered(g.wings,blues),
     typeText(center(g.inner),'中央斜方',0,5,'amber'),...items.slice(12)];
   },p=>`外方边＝${fmt(140*scale(p))}；内方边＝四片共同的斜边 ${fmt(Math.hypot(98,42)*scale(p))}（图示单位）`);
  }
  case 'm-pig|外边是斜边，中央方的边是腿差':{
   const scale=p=>(61-p.y)/36;
   return vertical('外斜方的上顶点，四片等比例联动，中央方边始终是腿差',V(78,25),20,37,p=>{
    const a=90*scale(p),b=36*scale(p),g=slantFrame(78,61,a,b),c=center(g.inner);
    const l=201,m=l+b,r=l+a;
    return [...paint(g),marks(g.inner,[[1,-1],[1,1],[-1,1],[-1,-1]]),...numbered(g.wings,blues),
     typeText(c,'余方',0,-2,'amber'),typeText(c,'腿差',0,15,'amber',12),items[13],items[14],
     typeSeg(V(l,83),V(r,83),'blue'),path([l,m,r].map(x=>`M ${x} 77 V 89`).join(' ')),
     typeSeg(V(l,96),V(m,96),'gray',true),typeSeg(V(m,96),V(r,96),'amber'),
     txt((l+m)/2,117,'短腿','gray',12),txt((m+r)/2,117,'腿差','amber',12),items[21]];
   },p=>`余方边＝长腿－短腿＝${fmt(54*scale(p))}（图示单位）；四片斜边围成外方`);
  }
  case 'm-pig|方环四块各剪一半':{
   const outer=square(34,22,132),o=V(100,88);
   return motion('内方左上角，沿对角线改变方环宽度，四块仍各取一半',V(54,42),V(76,64),V(64,52),p=>{
    const h=o.x-p.x,inside=square(o.x-h,o.y-h,2*h);
    const e=[V(o.x+h,22),V(166,o.y+h),V(o.x-h,154),V(34,o.y-h)];
    const halves=outer.map((q,i)=>[q,e[i],inside[(i+1)%4]]);
    return [...halves.map(tri=>poly(tri,'blue','blue')),poly(outer),poly(inside),
     ...e.map((q,i)=>typeSeg(q,inside[(i+1)%4])),...halves.map(tri=>typeText(center(tri),'½',0,4,'blue')),
     ...items.slice(14)];
   },p=>`四个半块合计＝（外方－内方）÷2＝${fmt((132**2-(2*(o.x-p.x))**2)/2)}（图示平方单位）`);
  }
  case 'm-pig|同外框换拼，留白等积':{
   const scale=p=>(p.x-25)/75;
   return horizontal('左图上边分点，两种拼法用同样大小的框和四片全等三角形',V(100,34),77,103,p=>{
    const k=scale(p),a=75*k,b=41*k,s=a+b,l=straightFrame(25,34,a,b);
    const x=179,y=34,r=x+s,d=y+s,m=x+a,n=y+a;
    const right=[[V(m,y),V(r,y),V(r,n)],[V(m,y),V(m,n),V(r,n)],
     [V(x,n),V(m,n),V(m,d)],[V(x,n),V(x,d),V(m,d)]];
    return [...l.wings.map(tri=>poly(tri,'blue','blue')),poly(l.outer),
     ...right.map(tri=>poly(tri,'blue','blue')),poly(square(x,y,s)),
     txt(25+s/2,23,'留出一大方'),txt(x+s/2,23,'留出两个小方'),...numbered(l.wings,blues),...numbered(right,blues),
     typeText(center(l.inner),'c²',0,5,'ink',18),txt(x+a/2,y+a/2+5,'a²','ink',18),
     txt(m+b/2,n+b/2+5,'b²','ink',16),txt((25+s+x)/2,y+s/2+5,'＝','ink',15),items[24]];
   },p=>`两边各减去同样的四片；c²＝a²＋b²＝${fmt((75**2+41**2)*scale(p)**2)}（图示平方单位）`);
  }
  case 'm-pig|由总面积反求一翼的高':{
   const o=V(100,89),foot=V(40,89),height=p=>(foot.y-p.y)/10,tones=['amber','blue','blue','blue'];
   return vertical('①翼高 h 的上端，底固定为 6 cm，四翼一起改变',V(40,49),29,69,p=>{
    const wings=[[o,foot,p]];
    for(let i=1;i<4;i++)wings.push(wings[i-1].map(q=>turn(q,o)));
    return [...wings.map((tri,i)=>poly(tri,tones[i],tones[i])),path(rightMark(foot,1,-1)),
     path(`M 34 ${p.y} H 27 V 89 H 34 M 40 96 V 103 H 100 V 96`,'gray'),
     txt(18,(p.y+89)/2+5,'h'),items[7],...numbered(wings,tones),
     txt(243,47,`四翼共 ${fmt(12*height(p))} cm²`),...items.slice(13)];
   },p=>`四翼共 ${fmt(12*height(p))} cm²；一翼面积÷6×2＝${fmt(height(p))} cm`,2);
  }
  case 'm-pig|由内外方差反求一翼':{
   const scale=p=>(p.x-32)/140,tones=['green','blue','blue','blue'];
   return horizontal('外方右上角，内外两方同步缩放，四翼保持全等',V(172,20),126,180,p=>{
    const k=scale(p),g=straightFrame(32,20,80*k,60*k);
    return [...paint(g,'none',tones),poly(g.inner),...numbered(g.wings,tones),typeText(center(g.inner),'内方',0,5),
     txt(244,49,`外方边 ${fmt(7*k)} cm`),txt(244,83,`内方边 ${fmt(5*k)} cm`),items[14]];
   },p=>`一翼＝（外方面积－内方面积）÷4＝${fmt(6*scale(p)**2)} cm²`,2);
  }
  case 'm-pig|用两种弦图反推两腿':{
   const pivot=V(236,92),home=V(228,36),scale=p=>(92-p.y)/56;
   return motion('右图外斜方的上顶点，两种弦图等比例联动',mix(pivot,home,.68),mix(pivot,home,1.12),home,p=>{
    const k=scale(p),a=64*k,b=48*k,l=straightFrame(84-(a+b)/2,92-(a+b)/2,a,b),
     r=slantFrame(pivot.x-(a-b)/2,pivot.y-(a-b)/2,a,b);
    return [...paint(l),...paint(r),...items.slice(12,14),...numbered(l.wings,blues),...numbered(r.wings,blues),
     txt(84,97,'斜方','amber',13),txt(236,96,'差','amber',10),...items.slice(24)];
   },p=>{
    const sum=112*scale(p),diff=16*scale(p);
    return `腿和 ${fmt(sum)}，腿差 ${fmt(diff)}；两腿分别是 ${fmt((sum+diff)/2)} 和 ${fmt((sum-diff)/2)}（图示单位）`;
   });
  }
  case 'm-congruent|交叉小路外的空地':{
   const ground=[32,24,288,146],road=[32,68,288,103],upright=p=>[114,24,p.x,146];
   return horizontal('竖路右边与横路上边的交点，改变竖路宽度，重算四块空地',V(169,68),145,196,p=>{
    const v=upright(p),m=(114+p.x)/2,hit=overlap(road,v);
    return patch({1:rect(v,'amber','none'),2:rect(hit,'rose','rose'),4:rect(v,'none','amber'),
     7:txt((p.x+288)/2,50,'空地'),9:txt((p.x+288)/2,130,'空地'),
     10:txt((p.x+288)/2,91,'横路','blue'),11:txt(m,51,'竖路','amber'),12:txt(m,91,'交叉','rose')});
   },p=>{
    const v=upright(p),hit=rectArea(overlap(road,v));
    return `交叉区＝${fmt(hit)}；空地＝${fmt(rectArea(ground)-rectArea(road)-rectArea(v)+hit)}（图示平方单位）`;
   });
  }
  case 'm-congruent|已知并集反求重叠':{
   const a=[20,28,132,98],paper=p=>{
    const t=98-9*196/(132-p.x);
    return [p.x,t,p.x+98,t+56];
   };
   return horizontal('乙左边与甲下边的交点，乙随动，甲、乙与并集的面积都不变',V(90,98),73,98,p=>{
    const b=paper(p),[l,t,r,d]=b,hit=overlap(a,b);
    return patch({1:rect(b,'amber','amber'),2:rect(hit,'green','green'),
     3:xy([[20,28],[132,28],[132,t],[r,t],[r,d],[l,d],[l,98],[20,98]]),
     4:txt((20+l)/2,69,'甲','blue'),5:midText(hit,'？','green',17),6:midText([132,t,r,d],'乙','amber')});
   },p=>`交集的宽和高变了，但面积仍是 40＋28－59＝${fmt(rectArea(overlap(a,paper(p)))/196)}`);
  }
  case 'm-congruent|正方形对角扇形的叶形':{
   const side=p=>p.x-35;
   return horizontal('右上角 B，边长和扇形半径一起变，圆心仍在 A、C',V(171,20),117,175,p=>{
    const s=side(p),x=p.x,y=20+s,arc=`A ${s} ${s} 0 0 1`,bd=`M ${x} 20 ${arc} 35 ${y}`,db=`M 35 ${y} ${arc} ${x} 20`;
    return patch({0:['path',`M 35 20 H ${x} ${arc} 35 ${y} Z`,'blue','blue'],
     1:['path',`M ${x} ${y} H 35 ${arc} ${x} 20 Z`,'amber','amber'],
     2:['path',`${bd} ${arc} ${x} 20 Z`,'green','none'],3:path(bd,'blue'),4:path(db,'amber'),
     5:poly(square(35,20,s)),6:typeSeg(p,V(35,y),'gray',true),8:typeText(p,'B',13,5,'ink',12),
     9:txt(x+13,y+4,'C','ink',12),10:txt(23,y+4,'D','ink',12),11:txt(35+.55*s,20+.65*s,'叶形','green')});
   },p=>`方边＝半径 ${fmt(side(p))}；叶形面积＝（π÷2－1）×方边²`);
  }
  case 'm-congruent|只求甲的露出区':{
   const a=[30,29,178,116],paper=p=>[p.x,p.y,p.x+177,p.y+78];
   return motion('乙的左上角，乙只平移，沿甲框重算露出区',V(88,55),V(130,76),V(112,67),p=>{
    const b=paper(p),[l,t,r]=b,hit=overlap(a,b),m=(l+178)/2,y=(t+116)/2;
    return patch({0:xy([[30,29],[178,29],[178,t],[l,t],[l,116],[30,116]],'blue','none'),
     1:rect(hit,'rose','none'),3:rect(b,'none','amber'),4:txt((30+l)/2,83,'甲独有','blue'),
     5:txt(m,y-4,'交集','rose',13),6:txt(m,y+11,'不计','rose',12),7:txt((178+r)/2,113,'乙独有不计')});
   },p=>`甲露出＝整块甲－交集＝${fmt(rectArea(a)-rectArea(overlap(a,paper(p))))}（图示平方单位）`);
  }
  case 'm-congruent|求两块露出区之和':{
   const a=[31,60,289,110],paper=p=>[119,p.y,201,p.y+129];
   return vertical('乙的左上角，乙上下平移，交集仍不计入',V(119,21),12,29,p=>{
    const b=paper(p),top=[119,b[1],201,60],bottom=[119,110,201,b[3]];
    return patch({2:rect(top,'amber','none'),3:rect(bottom,'amber','none'),5:rect(b,'none','amber'),
     8:midText(top,'乙独有','amber'),9:midText(bottom,'乙独有','amber')});
   },p=>`恰盖一次＝甲＋乙－2×交集＝${fmt(rectArea(a)+rectArea(paper(p))-2*rectArea(overlap(a,paper(p))))}（图示平方单位）`);
  }
  case 'm-congruent|折叠后反求原面积':{
   const edge=p=>2*p.x-144;
   return horizontal('折线的上端，折线始终竖直，右片关于折线镜像',V(104,47),94,117,p=>{
    const x=p.x,l=edge(p),after1=[193,47,l+169,119],after2=[l+169,47,x+169,119];
    const source=(x+144)/2,target=2*x-source;
    return patch({0:rect([24,47,l,119],'blue','none'),1:rect([x,47,144,119],'amber','none'),
     3:typeSeg(p,V(x,119),'ink',true),4:['arrow',source,78,target,78,'ink'],6:txt(x,139,'虚线是折线','ink',12),
     8:rect(after1,'blue','blue'),9:rect(after2,'amber','amber'),10:rect([193,47,x+169,119]),
     12:midText(after1,'1层','blue'),13:midText(after2,'2层','amber')});
   },p=>`单层 ${fmt((edge(p)-24)*72)}，双层 ${fmt((144-p.x)*72)}；按层计回原面积 8640（图示平方单位）`);
  }
  case 'm-congruent|三块并集':{
   const a=[22,24,181,106],b=[110,42,296,121],paper=p=>[66,p.y,241,p.y+77];
   return vertical('丙的左上角，丙只上下平移，联动两两交集、三重区和外轮廓',V(66,72),60,83,p=>{
    const c=paper(p),{ab,ac,bc,abc}=triple(a,b,c),[l,t,r,d]=c;
    const abOnly=[ab[0],ab[1],ab[2],t],acOnly=[ac[0],ac[1],abc[0],ac[3]];
    return patch({2:rect(c,'green','none'),3:rect(abOnly,'rose','none'),4:rect(acOnly,'rose','none'),
     5:xy([[181,t],[bc[2],t],[bc[2],bc[3]],[bc[0],bc[3]],[bc[0],106],[181,106]],'rose','none'),
     6:rect(abc,'gray','none'),9:rect(c,'none','green'),
     10:xy([[22,24],[181,24],[181,42],[296,42],[296,121],[r,121],[r,d],[l,d],[l,106],[22,106]]),
     13:midText([l,121,r,d],'丙独有','green'),14:midText(abOnly,'甲乙','rose'),15:midText(acOnly,'甲丙','rose'),
     16:midText([181,t,r,106],'乙丙','rose'),17:midText(abc,'三重')});
   },p=>{
    const c=paper(p),{pairs,three}=triple(a,b,c);
    return `并集＝三块面积和－两两交集和＋三重区＝${fmt(rectArea(a)+rectArea(b)+rectArea(c)-pairs+three)}（图示平方单位）`;
   });
  }
  case 'm-congruent|恰被两块盖住':{
   const a=[29,43,171,124],c=[71,74,247,151],paper=p=>[p.x,20,p.x+178,100];
   return horizontal('乙的左上角，乙只水平平移，三重区始终不计入',V(104,20),85,119,p=>{
    const b=paper(p),{ab,ac,bc,abc}=triple(a,b,c),[l,t,r,d]=abc;
    const abOnly=[ab[0],ab[1],ab[2],t],bcOnly=[r,bc[1],bc[2],bc[3]];
    return patch({0:rect(abOnly,'green','none'),1:xy([[ac[0],t],[l,t],[l,d],[r,d],[ac[2],ac[3]],[ac[0],ac[3]]],'green','none'),
     2:rect(bcOnly,'green','none'),3:rect(abc,'gray','none'),5:rect(b,'none','amber'),
     8:midText([171,20,b[2],74],'乙独有','amber',12),10:midText(abOnly,'甲乙','green'),
     12:midText(bcOnly,'乙丙','green'),13:midText(abc,'三重不计','ink',12)});
   },p=>{
    const {pairs,three}=triple(a,paper(p),c);
    return `恰盖两次＝两两交集和－3×三重区＝${fmt(pairs-3*three)}（图示平方单位）`;
   });
  }
 }
}

const typePoly=(points,fill='none',stroke='ink')=>['p',points.map(p=>`${p.x},${p.y}`).join(' '),fill,stroke];
const typeSeg=(a,b,tone='ink',dash=false)=>['l',a.x,a.y,b.x,b.y,tone,dash];
const typeText=(p,label,dx=0,dy=-9,tone='ink',size=14)=>['t',p.x+dx,p.y+dy,label,tone,size];

function remainingTypeMotion(id,name){
 const rect=(l,t,r,b,fill='none',stroke='ink')=>typePoly([V(l,t),V(r,t),V(r,b),V(l,b)],fill,stroke);
 const text=(x,y,s,c='ink',z=14)=>typeText(V(x,y),s,0,0,c,z);
 if(id==='m-banzheng'&&name==='镜像翻折补缺'){
  return {label:'拖动左边①的右上角，观察两边的对应点和折痕。',a:V(101,62),b:V(136,62),home:V(121,62),draw:p=>{
   const x=p.x,y=320-x,m=(160+x)/2,n=(160+y)/2;
   return [typePoly([V(x-49,62),p,V(x,116)],'rose','rose'),
    typePoly([V(y+49,62),V(284,62),V(284,137),V(y,137),V(y,116)],'blue'),
    ['path',`M${y+49} 62 H${y} V116 Z`,'none','rose',true],typeSeg(V(160,41),V(160,141),'ink',true),
    typeSeg(p,V(y,62),'gray',true),typeSeg(V(x,116),V(y,116),'gray',true),
    typeSeg(V(m,112),V(m,120)),typeSeg(V(n,112),V(n,120)),['path','M160 107 H169 V116','none','ink'],
    ...[p,V(y,62),V(x,116),V(y,116)].map(q=>['c',q.x,q.y,2.5,'ink','none']),
    text(160,30,'折痕'),text(x-14,82,'①','rose'),text(y+14,82,'①','rose'),text(x-24,154,'翻折前'),text(y+35,154,'翻折后')];
  },read:p=>`对应点到折痕都是 ${fmt(160-p.x)}（图示长度）；两块形状和大小相同。`};
 }
 if(id==='m-sub'&&name==='已知差反求边或高'){
  return {label:'拖动左边甲的右上角。两个黄色补片不变，比较两块露出面积。',a:V(109,48),b:V(143,48),home:V(120,48),draw:p=>[rect(24,48,p.x-32,112,'blue','blue'),rect(p.x-32,48,p.x,112,'amber','amber'),
   rect(177,48,209,112,'amber','amber'),rect(209,48,257,112,'green','green'),rect(24,48,p.x,112),rect(177,48,257,112),
   text((p.x-8)/2,85,'甲露出','blue'),text(p.x-16,85,'①','amber'),text(193,85,'①','amber'),text(233,85,'乙露出','green'),
   ['path',`M266 48 H274 V112 H266 M24 119 V125 H${p.x} V119 M177 119 V125 H257 V119`,'none','gray'],
   text(291,85,'高 4','ink',13),text((24+p.x)/2,143,'宽？'),text(217,143,'宽 5'),text(160,163,`露出面积的差为 ${fmt((p.x-104)/4)}`,'ink',13)],
   read:p=>`两块的高度都是 4，甲比乙宽 ${fmt((p.x-104)/16)}，面积相差 ${fmt((p.x-104)/4)}。`};
 }
 if(id==='m-sub'&&name==='已知两面积的和与差'){
  return {label:'拖动总条上红色差额的左端；总长不变，两条绿色的乙一起改变。',a:V(180,116),b:V(248,116),home:V(230,116),draw:p=>{
    const e=(p.x+70)/2, end=340-e;
    return [rect(70,29,e,57,'blue','blue'),rect(e,29,end,57,'rose','rose'),rect(70,66,e,94,'green','green'),
     typeSeg(V(e,57),V(e,66),'gray',true),text(49,48,'甲'),text(49,85,'乙'),text((e+end)/2,48,'差','rose'),
    text(247,77,'把两条接起来','ink',13),['arrow',247,83,247,108,'ink'],
    rect(70,116,e,144,'green','green'),rect(e,116,p.x,144,'green','green'),rect(p.x,116,270,144,'rose','rose'),
    typeSeg(V(e,116),V(e,144),'ink',true),text(49,135,'和'),text((70+e)/2,135,'乙','green'),text((e+p.x)/2,135,'乙','green'),text((p.x+270)/2,135,'差','rose',12)];
  },read:p=>`总条长 200，差段长 ${fmt(270-p.x)}；去掉差段后，两段乙各长 ${fmt((p.x-70)/2)}（图示长度）。`};
 }
}

function typeMotion(id,name,items){
 return (id==='m-curtain'?curtainTypeMotion(name,items):id==='m-half'?halfTypeMotion(name,items):null)
  ||crossingTypeMotion(id,name,items)||shapeTypeMotion(id,name,items)||birdSandMoreMotion(id,name,items)
  ||crossingGridMoreMotion(id,name,items)||curveMoreMotion(id,name,items)||overlapMoreMotion(id,name,items)||remainingTypeMotion(id,name);
}

function typeFigure(id,name,[caption,items]){
 const motion=typeMotion(id,name,items),fig=elem('figure',null,'type-figure'),key=elem('figcaption');
 const {a,b,home,draw,read,label,step}=motion, length=dist(a,b), interval=step||Math.max(3,length/24);
 const board=svg('svg',{viewBox:'0 0 320 176',role:'group','aria-label':'题型图例：'+name});
 const picture=svg('g',{'aria-hidden':'true'}),track=svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,class:'type-track'});
 const handle=svg('g',{class:'type-knob',tabindex:0,role:'slider','aria-label':label,'aria-valuemin':0,'aria-valuemax':100,
  'aria-orientation':Math.abs(b.y-a.y)>Math.abs(b.x-a.x)?'vertical':'horizontal'});
 handle.append(svg('circle',{r:15,fill:'transparent'}),svg('circle',{r:7,class:'type-knob-ring'}),svg('circle',{r:2.6,class:'type-knob-center'}));
 board.append(picture,track,handle);
 const tip=elem('div',label,'type-drag-tip'),row=elem('div',null,'type-controls'),reset=elem('button','复位图例'),status=elem('span',null,'type-drag-status');
 reset.type='button';row.append(reset,status);
 key.append(elem('strong','看原图：'),document.createTextNode(caption));
 fig.append(board,tip,row,key);
 let current=home,gesture=null;
 function paint(p){
  current=p;
  const source=dist(p,home)<EPS?items:draw(p);
  const art=geometryArt(source,'0 0 320 176',name,true);
  picture.replaceChildren(...art.children);
  handle.setAttribute('transform',`translate(${p.x} ${p.y})`);
  handle.setAttribute('aria-valuenow',String(Math.round(100*dist(a,p)/length)));
  const message=read?.(p)||'';
  if(status.textContent!==message)status.textContent=message;
  handle.setAttribute('aria-valuetext',message||`轨道位置 ${handle.getAttribute('aria-valuenow')}%`);
 }
 const seek=d=>{
  const along=clamp(step?Math.round(d/step)*step:d,0,length);
  const homeAt=dist(a,home);
  return Math.abs(along-homeAt)<= (step?EPS:2.5)?home:mix(a,b,along/length);
 };
 const pointerPoint=e=>{
  const m=board.getScreenCTM();
  return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null;
 };
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||gesture)return;
  const p=pointerPoint(e);if(!p)return;
  e.preventDefault();handle.focus({preventScroll:true});
  gesture={id:e.pointerId,offset:sub(current,p)};
  try{board.setPointerCapture(e.pointerId);}catch{/* 合成事件不能取得系统级捕获。 */}
 });
 function move(e){
  if(gesture?.id!==e.pointerId)return;
  const p=pointerPoint(e);if(!p)return;
  const next=seek(dist(a,project(add(p,gesture.offset),a,b)));
  if(dist(current,next)>EPS)paint(next);
 }
 function stop(e){if(gesture?.id===e.pointerId)gesture=null;}
 board.addEventListener('pointermove',move);
 board.addEventListener('pointerup',e=>{move(e);stop(e);});
 board.addEventListener('pointercancel',stop);
 board.addEventListener('lostpointercapture',stop);
 handle.addEventListener('keydown',e=>{
  const direction={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(!direction&&e.key!=='Home'&&e.key!=='End'&&e.key!=='Escape')return;
  e.preventDefault();
  paint(e.key==='Escape'?home:e.key==='Home'?a:e.key==='End'?b:seek(dist(a,current)+direction*interval*(e.shiftKey?4:1)));
 });
 reset.onclick=()=>paint(home);
 paint(home);
 return fig;
}
