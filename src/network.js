/* Each edge has two readings, from either end. Build only when the atlas opens. */
function atlasRelations(records,groups,home,now,w){
 const graph=new Map();
 function edge(a,b,out,back){
  if(a===b||!records.has(a)||!records.has(b))return;
  function add(id,other,label){
   if(!graph.has(id))graph.set(id,new Map());
   const links=graph.get(id);
   if(!links.has(other))links.set(other,new Set());
   links.get(other).add(label);
  }
  add(a,b,out);add(b,a,back);
 }
 const you=w.get('you');
 for(const {id,e} of groups.animal||[])for(const other of e.familiar)edge(id,other,'recognises','recognised by');
 for(const {id,e} of groups.person){
  if(e===you)continue;
  if(e.faces?.you)edge(id,'you',w.waryOf(e,you)?'wary of':'recognises',w.waryOf(e,you)?'wary of you':'knows your face');
  if(e.sv?.shared)edge(id,'you','ate with','ate with');
  if(e.met)edge(id,'you','met','met');
 }
 for(const {id,e} of groups.person){
  edge(id,e===you?home:e.hid,'lives at','resident');
  for(const other of e.kin||[])edge(id,other,'family','family');
  edge(id,e.pursuit?.pending?.to,'wants to tell','has news for');
  edge(id,e.sv?.lastMeal?.with,'ate with','ate with');
  if(e.sv?.pack)edge(id,'dish/'+e.sv.pack,'packed','carried by');
  edge(id,e.at_wheel,'drives','driver');
  if(e.sv?.job)edge(id,e.sv.job.by,'working for','hired');
 }
 const food=new Map(groups.dish.map(d=>[d.name,d.id]));
 for(const {id,e,home,helper,menu,sub} of groups.shop){
  edge(id,e.owner,'run by','runs');
  edge(id,home||'street/'+sub,'located at','houses');
  edge(id,helper,'helper','helping at');
  for(const k of menu||[])edge(id,'dish/'+k,'serves','served at');
 }
 for(const {id,e} of groups.home)edge(id,'street/'+e.street,'on','address');
 for(const {id,e} of groups.thing){
  edge(id,e.held,'held by','holds');
  if(e.lent?.till>now)edge(id,e.lent.to,'lent to','borrowed');
  if(!e.shop)edge(id,e.owner,'owned by','owns');
 }
 for(const {id,e} of groups.event){
  edge(id,e.who,'actor','did');
  edge(id,e.to,'recipient','involved in');
  edge(id,e.place,'at','site of');
  edge(id,food.get(e.data?.dish),'dish','meal');
  edge(id,e.data?.vendor,'vendor','sold');
  edge(id,e.data?.thing,'object','involved in');
  for(const p of e.wit)edge(id,p,'witness','witnessed');
 }
 for(const {id,e} of groups.person){
  for(const m of e.mem||[]){
   edge(id,m.e,m.how==='told'?'told about':m.how,'remembered by');
   edge(id,m.from,'heard from','told');
  }
  for(const [p,v] of Object.entries(e.bonds||{})){
   if(v&&!(e.kin||[]).includes(p))edge(id,p,v>0?'likes':'distrusts',v>0?'liked by':'distrusted by');
  }
 }
 for(const {id,e} of groups.thing)if(e.shop){
  edge(id,e.owner,'owned by','owns');
  edge(id,e.shop,'from','goods');
 }
 for(const r of groups.place)if(!r.e.line){
  for(const other of [...groups.home,...groups.shop,...groups.person,...(groups.animal||[])]){
   if(other.at&&Math.hypot(r.at[0]-other.at[0],r.at[2]-other.at[2])<=r.e.radius)
    edge(r.id,other.id,'nearby','near');
  }
 }
 return graph;
}

/* A bounded local graph keeps hundreds of witnesses or shop items navigable. */
function atlasNetwork({records,groups,home,now,w,nearby,attr,text,single}){
 const graph=atlasRelations(records,groups,home,now,w);
 const stage=$('netStage'),layer=$('netLayer'),page=$('netPage'),scope=$('netScope');
 let focus,links,filtered,offset=0,size=0,zoom=1,dx=0,dy=0,drag;
 const icons={
  person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 7 0 0 1 16 0',
  animal:'M8 12q4-5 8 0l4 6q0 5-8 2-8 3-8-2ZM4 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4M20 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 2v4M15 2v4',
  dish:'M2 12h20c-1 5-5 8-10 8S3 17 2 12Zm6 10h8M7 9c-3-3 3-4 0-6m5 6c-3-3 3-4 0-6m5 6c-3-3 3-4 0-6',
  home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  shop:'M3 10 5 4h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 13v7h14v-7M9 10l1-6m5 6-1-6',
  place:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  thing:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  body:'M2 9 12 3l10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  event:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 8l4 4-4 4-4-4Z',
  bicikl:'M5.5 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5.5 16l4-8h6l-4 8h-6Zm6 0L8 5H6m9-1h2l1.5 12'
 };
 function reset(){zoom=1;dx=dy=0;move()}
 function move(){layer.style.transform=`translate(${dx}px,${dy}px) scale(${zoom})`}
 function magnify(f,x=0,y=0){
  const next=clamp(zoom*f,.65,2.5);
  dx=x-(x-dx)*next/zoom;dy=y-(y-dy)*next/zoom;zoom=next;move();
 }
 function open(id,prior){
  focus=records.get(id);
  const edges=new Map(graph.get(id));
  // A fresh player has few relationships. Mark spatial context explicitly.
  if(focus.at&&(id==='you'||edges.size<3)){
   const near=nearby(focus.at,id).filter(q=>q.d<=35);
   for(const kind of ['person','shop','thing','place','home','animal','person','thing','person']){
    const hit=near.find(({r})=>r.kind===kind&&!edges.has(r.id));
    if(hit)edges.set(hit.r.id,new Set(['nearby']));
   }
  }
  links=[...edges].map(([key,set])=>({r:records.get(key),labels:[...set]}));
  // Show different kinds before a large family or inventory fills the first ring.
  const kinds=[...new Set(links.map(l=>l.r.kind))];
  const first=kinds.map(k=>links.find(l=>l.r.kind===k));
  links=first.concat(links.filter(l=>!first.includes(l)));
  scope.innerHTML=`<option value="">All links (${links.length})</option>`+kinds.map(k=>
   `<option value="${k}">${single[k]} (${links.filter(l=>l.r.kind===k).length})</option>`).join('');
  scope.value=prior?.kind||'';
  filter(prior?.offset||0);
 }
 function filter(start){
  filtered=links.filter(l=>!scope.value||l.r.kind===scope.value);
  offset=start;reset();draw();
 }
 function draw(){
  const W=stage.clientWidth,H=stage.clientHeight;
  if(!W||!H||!focus)return;
  const narrow=W<540,short=H<370;
  size=short?4:narrow||W<690||H<465?6:8;
  offset=Math.floor(offset/size)*size;
  const cluster=filtered.slice(offset,offset+size),count=cluster.length;
  page.textContent=count?`${offset+1}–${offset+count} of ${filtered.length}`:'No links';
  $('netPrev').disabled=!offset;$('netNext').disabled=offset+count>=filtered.length;
  const cx=W/2,cy=H/2-12;
  const rx=cx-(narrow?57:85),ry=cy-(short?38:57);
  const pos=cluster.map(({r,labels},i)=>{
   const a=(i/count)*2*Math.PI+(count===4?Math.PI/4:count%2?Math.PI/2:0);
   const x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);
   return {x,y,r,labels};
  });
  const path=(d,cls='')=>`<path class="${cls}" d="${d}"/>`;
  let lines='',nodes='',captions='';
  function node({r,x,y,labels},root=false){
   const sub=r.kind==='person'?r.sub.split(' · ')[0]:r.kind==='thing'?r.id:r.kind==='event'?r.e.data?.dish||r.sub.split(' · ').pop():r.sub;
   const icon=icons[r.e.type]||icons[r.kind];
   const title=(root?'Open record':labels.join(', '))+' · '+r.name+' · '+r.sub;
   return `<button class="vertex ${r.kind} ${root?'hub':''}" style="left:${x}px;top:${y}px"
     ${root?'data-record':`data-ref="${attr(r.id)}"`} title="${attr(title)}" aria-label="${attr(title)}">
     <span class="glyph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg></span>
     <span class="vName">${text(r.name)}</span><small>${text(sub)}</small></button>`;
  }
  for(const [i,p] of pos.entries()){
   const {x,y,r,labels}=p,near=labels[0]==='nearby'||labels[0]==='near';
   // Curves on the perimeter show additional ties between immediate neighbours.
   const q=pos[(i+1)%count],side=graph.get(r.id)?.get(q.r.id);
   if(side&&count>2){
    const a=cx+((x+q.x)/2-cx)*1.22,b=cy+((y+q.y)/2-cy)*1.22;
    lines+=`<g><title>${text([r.name,...side,q.r.name].join(' · '))}</title>${path(`M${x} ${y}Q${a} ${b} ${q.x} ${q.y}`,'side')}</g>`;
   }
   lines+=path(`M${cx} ${cy}L${x} ${y}`,near?'near':'');
   const t=y>cy+50?.59:y<cy-50?.43:.5;
   captions+=`<span class="relation" style="left:${cx+(x-cx)*t}px;top:${cy+(y-cy)*t}px">${text(labels[0])}</span>`;
   nodes+=node(p);
  }
  layer.innerHTML=`<svg class="edges" width="100%" height="100%">${lines}</svg>${captions}${nodes}${node({r:focus,x:cx,y:cy},true)}`;
 }
 const events=new AbortController(),on=(el,k,fn)=>el.addEventListener(k,fn,{signal:events.signal});
 on(scope,'change',()=>filter(0));
 on($('netNext'),'click',()=>filter(offset+size));
 on($('netPrev'),'click',()=>filter(offset-size));
 on($('netFit'),'click',reset);
 on($('netIn'),'click',()=>magnify(1.25));
 on($('netOut'),'click',()=>magnify(.8));
 on(stage,'wheel',e=>{
  e.preventDefault();const b=stage.getBoundingClientRect();
  magnify(e.deltaY<0?1.12:1/1.12,e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2);
 });
 on(stage,'pointerdown',e=>{
  if(e.target.closest('button')||e.button!==0)return;
  stage.setPointerCapture(e.pointerId);
  drag={x:e.clientX-dx,y:e.clientY-dy,id:e.pointerId};
 });
 on(stage,'pointermove',e=>{
  if(drag?.id===e.pointerId){dx=e.clientX-drag.x;dy=e.clientY-drag.y;move()}
 });
 on(stage,'lostpointercapture',()=>{drag=null});
 const resize=new ResizeObserver(draw);resize.observe(stage);
 return {open,state:()=>({kind:scope.value,offset}),destroy(){resize.disconnect();events.abort();layer.replaceChildren()}};
}
