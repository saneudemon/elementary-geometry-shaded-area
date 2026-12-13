const proofColors={ink:['#253852','#e1e8ef'],blue:['#1f58af','#dbeafe'],amber:['#925412','#fde7b0'],green:['#176847','#cef0dd'],violet:['#67388d','#e8dbf8'],rose:['#a13650','#fbdce4'],gray:['#748195','#e8edf3'],white:['#fff','#fff'],none:['none','none']};
function geometryArt(items,viewBox,label,compact=false){
 const textSize=compact?14:18;
 const art=svg('svg',{viewBox,role:'img','aria-label':label});
 const stroke=(tone='ink')=>proofColors[tone][0],fill=(tone='none')=>proofColors[tone][1];
 const segment=(x1,y1,x2,y2,tone,dashed=false)=>svg('line',{x1,y1,x2,y2,stroke:stroke(tone),'stroke-width':2,'stroke-linecap':'round','stroke-dasharray':dashed?'5 5':'none'});
 for(const [type,...a] of items){
  if(type==='l')art.append(segment(...a));
  else if(type==='arrow'){
   const [x,y,u,v,tone]=a,d=Math.hypot(u-x,v-y),dx=(u-x)/d,dy=(v-y)/d;
   art.append(segment(x,y,u,v,tone),svg('path',{d:`M${u-10*dx-4.5*dy} ${v-10*dy+4.5*dx} L${u} ${v} L${u-10*dx+4.5*dy} ${v-10*dy-4.5*dx}`,fill:'none',stroke:stroke(tone),'stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}));
  }else if(type==='t'){
   const [x,y,label,tone,size=textSize,anchor='middle']=a;
   const t=svg('text',{x,y,'text-anchor':anchor,'font-size':size,fill:stroke(tone),'font-weight':600});t.textContent=label;art.append(t);
  }else if(type==='grid'){
   const [x,y,nx,ny,s]=a;let path='';
   for(let i=0;i<=nx;i++)path+=`M${x+i*s} ${y}v${ny*s}`;
   for(let i=0;i<=ny;i++)path+=`M${x} ${y+i*s}h${nx*s}`;
   art.append(svg('path',{d:path,fill:'none',stroke:'#bbc6d4','stroke-width':1,'stroke-dasharray':'3 3'}));
  }else{
   let tag,attrs,color,line,dashed=false;
   if(type==='p'){tag='polygon';attrs={points:a[0]};[,color,line]=a;}
   else if(type==='r'){tag='rect';attrs={x:a[0],y:a[1],width:a[2],height:a[3]};[color,line]=a.slice(4);}
   else if(type==='c'){tag='circle';attrs={cx:a[0],cy:a[1],r:a[2]};[color,line]=a.slice(3);}
   else {tag='path';attrs={d:a[0]};[,color,line,dashed]=a;}
    const dot=compact&&type==='c'&&attrs.r<=4&&color&&color!=='none';
    art.append(svg(tag,{...attrs,fill:dot?stroke(color):fill(color),stroke:stroke(line),'stroke-width':2,'stroke-linejoin':'round','stroke-dasharray':dashed?'5 5':'none'}));
   }
  }
  return art;
}
function proofDiagram(id,name){
 const data=modelProofDiagrams[id],fig=elem('figure',null,'proof-figure'),frame=elem('div',null,'proof-svg-wrap');
 frame.tabIndex=0;frame.setAttribute('aria-label','原理示意图，窄屏可横向滑动');
 frame.append(geometryArt(data.items,'0 0 600 260',name+'原理图'));
 fig.append(elem('h3','原理示意图'),frame,elem('figcaption',data.caption));return fig;
}
function principleFigure(q){
 const {v}=makeFrame(q,q.V),preview=svg('svg',{viewBox:'0 0 640 460',role:'img','aria-label':q.title+'示意图'});
 const defs=svg('defs'),paint=svg('g'),guides=svg('g');preview.append(defs);
 if(q.paper){
  const {origin,step}=q.paper;
  defs.append(svg('pattern',{id:'principle-grid',x:origin.x,y:origin.y,width:step,height:step,patternUnits:'userSpaceOnUse'},svg('path',{d:`M${step} 0H0V${step}`,fill:'none',stroke:'#cbd0d8','stroke-width':1,'stroke-dasharray':'3 4'})));
  preview.append(svg('rect',{width:640,height:460,fill:'url(#principle-grid)'}));
 }
 preview.append(paint,guides);
 for(const po of q.polys||[])if(!po.hidden&&po.pts.every(k=>v[k]))paint.append(svg('polygon',{points:po.pts.map(k=>`${v[k].x},${v[k].y}`).join(' '),fill:po.fill||'none',stroke:'#253852','stroke-width':2}));
 q.draw?.({defs,paint,guides},v);
 for(const seg of q.segs||[])if(v[seg.a]&&v[seg.b])paint.append(svgLine(v[seg.a],v[seg.b],seg.dash));
 for(const k of new Set([...Object.keys(q.V),...(q.labels||[]),...(v.O?['O']:[])])){
  const p=v[k];if(!p)continue;
  const l=svg('text',{x:p.x,y:p.y-10,'text-anchor':'middle','font-size':20,'font-weight':650,fill:'#203047','paint-order':'stroke',stroke:'#fff','stroke-width':3});l.textContent=k;
  preview.append(svg('circle',{cx:p.x,cy:p.y,r:3.3,fill:'#253852'}),l);
 }
 return preview;
}
